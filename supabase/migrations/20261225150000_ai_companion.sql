-- Sahabat Bhakti AI. Jawaban dibuat di server aplikasi; database menjaga izin, batas pemakaian, dan riwayat.

-- Pilihan setiap pengguna. Riwayat hanya disimpan jika dinyalakan sendiri.
create table public.ai_settings (
  user_id uuid primary key default auth.uid() references public.profiles (user_id) on delete cascade,
  accepted_at timestamptz not null default now(),
  save_history boolean not null default false
);

create table public.ai_conversations (
  id uuid primary key,
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ai_conversations_user_idx on public.ai_conversations (user_id, updated_at desc);

create table public.ai_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 8000),
  created_at timestamptz not null default now()
);
create index ai_messages_conversation_idx on public.ai_messages (conversation_id, id);
create index ai_messages_user_idx on public.ai_messages (user_id);

-- Catatan waktu bertanya untuk batas pemakaian. Isi pertanyaan tidak disimpan di sini.
create table public.ai_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now()
);
create index ai_requests_user_idx on public.ai_requests (user_id, created_at);
create index ai_requests_time_idx on public.ai_requests (created_at);

create trigger limit_ai_conversations before insert on public.ai_conversations
  for each row execute function private.limit_rows('100');

-- Akun di bawah 13 tahun tidak memakai AI. Usia 13 sampai 17 tahun menunggu izin wali.
alter table public.guardian_links add column allow_ai boolean not null default false;

create function private.can_use_ai(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.user_id = p_user and (p.age_group in ('adult', 'senior')
    or (p.age_group = 'teen' and exists (select 1 from public.guardian_links g where g.child_id = p_user and g.allow_ai))));
$$;

create function public.set_child_ai(p_child uuid, p_allow boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  update public.guardian_links set allow_ai = p_allow where child_id = p_child and guardian_id = v_user;
  if not found then raise exception 'not_guardian' using errcode = 'P0001'; end if;
end $$;

alter table public.ai_settings enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_requests enable row level security;
revoke all on public.ai_settings, public.ai_conversations, public.ai_messages, public.ai_requests from anon, authenticated;
grant select, insert (save_history), update (save_history) on public.ai_settings to authenticated;
grant select, delete on public.ai_conversations to authenticated;
grant select on public.ai_messages to authenticated;

create policy "Pilihan AI sendiri" on public.ai_settings for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Percakapan sendiri" on public.ai_conversations for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Pesan sendiri" on public.ai_messages for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));

-- Dipanggil server sebelum setiap pertanyaan. Batas seluruh aplikasi menjaga biaya tetap terkendali.
create function public.claim_ai_request() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_daily integer := 30;
begin
  if not private.can_use_ai(v_user) then raise exception 'ai_not_allowed' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.ai_settings where user_id = v_user) then
    raise exception 'ai_not_accepted' using errcode = 'P0001';
  end if;
  -- Permintaan bersamaan dari akun yang sama dihitung bergantian.
  perform 1 from public.profiles where user_id = v_user for update;
  delete from public.ai_requests where user_id = v_user and created_at < now() - interval '2 days';
  if (select count(*) from public.ai_requests where user_id = v_user and created_at > now() - interval '1 minute') >= 5 then
    raise exception 'ai_too_fast' using errcode = 'P0001';
  end if;
  if (select count(*) from public.ai_requests where user_id = v_user and created_at > now() - interval '24 hours') >= v_daily then
    raise exception 'ai_daily' using errcode = 'P0001';
  end if;
  if (select count(*) from public.ai_requests where created_at > now() - interval '24 hours') >= 2000 then
    raise exception 'ai_busy' using errcode = 'P0001';
  end if;
  insert into public.ai_requests (user_id) values (v_user);
end $$;

-- Menyimpan satu tanya jawab, hanya jika pengguna menyalakan riwayat.
create function public.save_ai_turn(p_conversation uuid, p_question text, p_answer text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  if not private.can_use_ai(v_user)
    or not exists (select 1 from public.ai_settings where user_id = v_user and save_history) then
    return false;
  end if;
  if not exists (select 1 from public.ai_conversations where id = p_conversation) then
    insert into public.ai_conversations (id, user_id, title) values (p_conversation, v_user, left(btrim(p_question), 80));
  end if;
  update public.ai_conversations set updated_at = now() where id = p_conversation and user_id = v_user;
  if not found then raise exception 'not_owner' using errcode = 'P0001'; end if;
  if (select count(*) from public.ai_messages where conversation_id = p_conversation) >= 200 then return false; end if;
  insert into public.ai_messages (conversation_id, user_id, role, content)
    values (p_conversation, v_user, 'user', p_question), (p_conversation, v_user, 'assistant', p_answer);
  return true;
end $$;

revoke all on function private.can_use_ai(uuid) from public;
revoke all on function public.set_child_ai(uuid, boolean), public.claim_ai_request(), public.save_ai_turn(uuid, text, text)
  from public, anon;
grant execute on function public.set_child_ai(uuid, boolean), public.claim_ai_request(), public.save_ai_turn(uuid, text, text)
  to authenticated;
