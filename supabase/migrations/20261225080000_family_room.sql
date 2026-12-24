-- Ruang Keluarga: anggota, undangan, agenda, target bersama, dan apresiasi.
--
-- Aturan yang dijaga di sini, bukan hanya di tampilan:
-- 1. Akun hanya terhubung lewat kode undangan yang disetujui penerimanya, tidak pernah lewat nama atau email.
-- 2. Akun di bawah 18 tahun hanya bisa dimasukkan oleh walinya, dan keluar otomatis jika walinya keluar.
-- 3. Yang terlihat antaranggota hanya nama, avatar, hubungan, dan isi ruang ini. Jurnal, ibadah, kebiasaan,
--    dan misi tetap pribadi.
-- 4. Semua isi ruang terlihat oleh seluruh anggota. Tidak ada pesan rahasia kepada anak.

create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 40),
  created_at timestamptz not null default now()
);

-- Satu akun berada di paling banyak satu keluarga.
create table public.family_members (
  user_id uuid primary key references public.profiles (user_id) on delete cascade,
  family_id uuid not null references public.families (id) on delete cascade,
  relation text not null default 'lainnya'
    check (relation in ('ayah', 'ibu', 'anak', 'saudara', 'kakek', 'nenek', 'lainnya')),
  -- Pengelola: mengundang, mengganti nama ruang, dan mengeluarkan anggota.
  is_owner boolean not null default false,
  joined_at timestamptz not null default clock_timestamp()
);
create index family_members_family_idx on public.family_members (family_id);

-- Kode sekali pakai. Membuat kode baru membatalkan kode sebelumnya.
create table public.family_invites (
  family_id uuid primary key references public.families (id) on delete cascade,
  invited_by uuid not null references public.profiles (user_id) on delete cascade,
  code text not null unique,
  expires_at timestamptz not null
);
create index family_invites_invited_by_idx on public.family_invites (invited_by);

-- ---------------------------------------------------------------------------
-- Fungsi pembantu
-- ---------------------------------------------------------------------------

-- Keluarga pengguna yang sedang masuk. Kosong jika belum bergabung atau akunnya tidak aktif.
create function private.my_family() returns uuid
language sql stable security definer set search_path = '' as $$
  select m.family_id from public.family_members m
  where m.user_id = auth.uid() and private.is_active(m.user_id);
$$;

create function private.is_in_my_family(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.family_members m
    where m.user_id = p_user and m.family_id = private.my_family());
$$;

create function private.is_grown_up_user(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.user_id = p_user and private.is_grown_up(p.age_group));
$$;

create function private.is_family_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.family_members m
    where m.user_id = auth.uid() and m.family_id = private.my_family() and m.is_owner);
$$;

revoke all on function private.my_family(), private.is_in_my_family(uuid), private.is_grown_up_user(uuid),
  private.is_family_owner() from public;
grant execute on function private.my_family(), private.is_in_my_family(uuid), private.is_grown_up_user(uuid),
  private.is_family_owner() to authenticated;

-- ---------------------------------------------------------------------------
-- Isi ruang keluarga
-- ---------------------------------------------------------------------------

create table public.family_activities (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null default private.my_family() references public.families (id) on delete cascade,
  -- Agenda tetap ada walau pembuatnya sudah tidak punya akun.
  created_by uuid default auth.uid() references public.profiles (user_id) on delete set null,
  kind text not null check (kind in ('kumpul', 'makan', 'ibadah', 'jalan', 'bantu', 'lainnya')),
  title text not null check (char_length(title) between 2 and 80),
  note text check (char_length(note) <= 300),
  day date not null,
  at_time time,
  done_at timestamptz,
  created_at timestamptz not null default now()
);
create index family_activities_family_idx on public.family_activities (family_id, day);
create index family_activities_created_by_idx on public.family_activities (created_by);

-- Target dihitung bersama. Siapa yang menambah hitungan sengaja tidak dicatat, supaya tidak menjadi perbandingan.
create table public.family_goals (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null default private.my_family() references public.families (id) on delete cascade,
  created_by uuid default auth.uid() references public.profiles (user_id) on delete set null,
  title text not null check (char_length(title) between 2 and 80),
  target smallint not null check (target between 1 and 100),
  progress smallint not null default 0 check (progress between 0 and target),
  created_at timestamptz not null default now()
);
create index family_goals_family_idx on public.family_goals (family_id);
create index family_goals_created_by_idx on public.family_goals (created_by);

create table public.family_appreciations (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null default private.my_family() references public.families (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  recipient_id uuid not null references public.profiles (user_id) on delete cascade,
  message text not null check (char_length(message) between 2 and 200),
  created_at timestamptz not null default now(),
  check (user_id <> recipient_id)
);
create index family_appreciations_family_idx on public.family_appreciations (family_id, created_at desc);
create index family_appreciations_user_idx on public.family_appreciations (user_id, created_at desc);
create index family_appreciations_recipient_idx on public.family_appreciations (recipient_id);

create function private.limit_family_rows() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || ':' || new.family_id::text, 0));
  execute format('select count(*) from public.%I where family_id = $1', tg_table_name) into v_count using new.family_id;
  if v_count >= tg_argv[0]::integer then
    raise exception 'row_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;

create function private.limit_appreciations() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.family_appreciations a
    where a.user_id = new.user_id and a.created_at > now() - interval '1 day') >= 20 then
    raise exception 'appreciation_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function private.limit_family_rows(), private.limit_appreciations() from public;

create trigger limit_family_activities before insert on public.family_activities
  for each row execute function private.limit_family_rows('300');
create trigger limit_family_goals before insert on public.family_goals
  for each row execute function private.limit_family_rows('20');
create trigger limit_family_appreciations before insert on public.family_appreciations
  for each row execute function private.limit_family_rows('1000');
create trigger limit_family_appreciations_daily before insert on public.family_appreciations
  for each row execute function private.limit_appreciations();

-- ---------------------------------------------------------------------------
-- Hak akses
-- ---------------------------------------------------------------------------

alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.family_invites enable row level security;
alter table public.family_activities enable row level security;
alter table public.family_goals enable row level security;
alter table public.family_appreciations enable row level security;

revoke all on public.families, public.family_members, public.family_invites, public.family_activities,
  public.family_goals, public.family_appreciations from anon, authenticated;

-- family_members dan family_invites sengaja tanpa policy: hanya bisa disentuh lewat fungsi di bawah.
grant select, update (name) on public.families to authenticated;
grant select, delete, insert (kind, title, note, day, at_time), update (kind, title, note, day, at_time)
  on public.family_activities to authenticated;
grant select, delete, insert (title, target) on public.family_goals to authenticated;
grant select, delete, insert (recipient_id, message) on public.family_appreciations to authenticated;

create policy "Lihat keluarga sendiri" on public.families for select to authenticated
  using (id = (select private.my_family()));
create policy "Pengelola mengganti nama" on public.families for update to authenticated
  using (id = (select private.my_family()) and (select private.is_family_owner()))
  with check (id = (select private.my_family()));

create policy "Lihat agenda keluarga" on public.family_activities for select to authenticated
  using (family_id = (select private.my_family()));
create policy "Tambah agenda keluarga" on public.family_activities for insert to authenticated
  with check (family_id = (select private.my_family()) and created_by = (select auth.uid()));
-- Anak hanya bisa mengubah agenda buatannya. Orang dewasa bisa mengubah semuanya.
create policy "Ubah agenda keluarga" on public.family_activities for update to authenticated
  using (family_id = (select private.my_family())
    and (created_by = (select auth.uid()) or (select private.is_grown_up_user((select auth.uid())))))
  with check (family_id = (select private.my_family()));
create policy "Hapus agenda keluarga" on public.family_activities for delete to authenticated
  using (family_id = (select private.my_family())
    and (created_by = (select auth.uid()) or (select private.is_grown_up_user((select auth.uid())))));

create policy "Lihat target keluarga" on public.family_goals for select to authenticated
  using (family_id = (select private.my_family()));
create policy "Tambah target keluarga" on public.family_goals for insert to authenticated
  with check (family_id = (select private.my_family()) and created_by = (select auth.uid()));
create policy "Hapus target keluarga" on public.family_goals for delete to authenticated
  using (family_id = (select private.my_family())
    and (created_by = (select auth.uid()) or (select private.is_grown_up_user((select auth.uid())))));

create policy "Lihat apresiasi keluarga" on public.family_appreciations for select to authenticated
  using (family_id = (select private.my_family()));
create policy "Beri apresiasi" on public.family_appreciations for insert to authenticated
  with check (family_id = (select private.my_family()) and user_id = (select auth.uid())
    and private.is_in_my_family(recipient_id));
-- Pengirim, penerima, dan wali penerima bisa menghapusnya.
create policy "Hapus apresiasi" on public.family_appreciations for delete to authenticated
  using (family_id = (select private.my_family())
    and (user_id = (select auth.uid()) or recipient_id = (select auth.uid())
      or private.is_guardian_of((select auth.uid()), recipient_id)));

-- ---------------------------------------------------------------------------
-- Merapikan keluarga setelah ada yang keluar
-- ---------------------------------------------------------------------------

create function private.tidy_family(p_family uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_family is null or not exists (select 1 from public.families where id = p_family) then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('family:' || p_family::text, 0));

  -- Anak tidak boleh berada di ruang yang tidak ada walinya.
  delete from public.family_members m
    where m.family_id = p_family and not private.is_grown_up_user(m.user_id)
      and not exists (select 1 from public.guardian_links g
        join public.family_members w on w.user_id = g.guardian_id and w.family_id = p_family
        where g.child_id = m.user_id);

  if not exists (select 1 from public.family_members where family_id = p_family) then
    delete from public.families where id = p_family;
  elsif not exists (select 1 from public.family_members where family_id = p_family and is_owner) then
    -- Pengelola keluar: diteruskan orang dewasa yang paling lama bergabung.
    update public.family_members set is_owner = true where user_id = (
      select m.user_id from public.family_members m
      where m.family_id = p_family and private.is_grown_up_user(m.user_id)
      order by m.joined_at limit 1);
  end if;
end $$;

create function private.on_family_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'family_members' then
    -- Apresiasi untuk atau dari anggota yang keluar ikut terhapus.
    delete from public.family_appreciations a
      where a.family_id = old.family_id and old.user_id in (a.user_id, a.recipient_id);
    delete from public.family_invites i where i.family_id = old.family_id and i.invited_by = old.user_id;
    perform private.tidy_family(old.family_id);
  elsif tg_table_name = 'guardian_links' then
    perform private.tidy_family((select family_id from public.family_members where user_id = old.child_id));
  else
    perform private.tidy_family((select family_id from public.family_members where user_id = new.user_id));
  end if;
  return null;
end $$;
revoke all on function private.tidy_family(uuid), private.on_family_change() from public;

-- Dijalankan di akhir transaksi, setelah usia dan hubungan wali sama-sama selesai diubah.
create constraint trigger tidy_after_member after delete on public.family_members
  deferrable initially deferred for each row execute function private.on_family_change();
create constraint trigger tidy_after_guardian after delete on public.guardian_links
  deferrable initially deferred for each row execute function private.on_family_change();
create constraint trigger tidy_after_age after update of age_group on public.profiles
  deferrable initially deferred for each row when (old.age_group is distinct from new.age_group)
  execute function private.on_family_change();

-- ---------------------------------------------------------------------------
-- Fungsi untuk aplikasi
-- ---------------------------------------------------------------------------

-- Memastikan pemanggil orang dewasa yang aktif dan belum punya keluarga.
create function private.require_free_adult() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  if not private.is_grown_up_user(v_user) then
    raise exception 'family_needs_guardian' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.family_members m where m.user_id = v_user) then
    raise exception 'already_in_family' using errcode = 'P0001';
  end if;
  return v_user;
end $$;

create function private.add_family_member(p_family uuid, p_user uuid, p_relation text, p_is_owner boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('family:' || p_family::text, 0));
  if (select count(*) from public.family_members where family_id = p_family) >= 20 then
    raise exception 'family_full' using errcode = 'P0001';
  end if;
  insert into public.family_members (user_id, family_id, relation, is_owner)
    values (p_user, p_family, p_relation, p_is_owner);
exception when unique_violation then
  raise exception 'already_in_family' using errcode = 'P0001';
end $$;
revoke all on function private.require_free_adult(), private.add_family_member(uuid, uuid, text, boolean) from public;

create function public.create_family(p_name text, p_relation text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_free_adult();
  v_family uuid;
begin
  insert into public.families (name) values (trim(p_name)) returning id into v_family;
  perform private.add_family_member(v_family, v_user, p_relation, true);
end $$;

create function public.get_family_members() returns table (
  user_id uuid, name text, avatar text, relation text, is_owner boolean, is_me boolean, is_my_child boolean)
language sql stable security definer set search_path = '' as $$
  select m.user_id, coalesce(p.display_name, 'Tanpa nama'), p.avatar, m.relation, m.is_owner,
    m.user_id = auth.uid(), private.is_guardian_of(auth.uid(), m.user_id)
  from public.family_members m join public.profiles p on p.user_id = m.user_id
  where m.family_id = private.my_family()
  order by m.joined_at;
$$;

create function public.set_family_relation(p_relation text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.family_members set relation = p_relation
    where user_id = private.require_active() and family_id = private.my_family();
end $$;

create function public.create_family_code() returns table (code text, expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  -- Tanpa huruf dan angka yang mirip (0/O, 1/I/L).
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code text := '';
begin
  if not private.is_family_owner() then
    raise exception 'not_family_owner' using errcode = 'P0001';
  end if;
  v_bytes := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex');
  for i in 0..7 loop
    v_code := v_code || substr(v_alphabet, 1 + get_byte(v_bytes, case when i = 7 then 0 else 9 + i end) % 31, 1);
  end loop;
  return query
    insert into public.family_invites as f (family_id, invited_by, code, expires_at)
    values (private.my_family(), v_user, v_code, now() + interval '24 hours')
    on conflict (family_id) do update
      set code = excluded.code, expires_at = excluded.expires_at, invited_by = excluded.invited_by
    returning f.code, f.expires_at;
end $$;

create function public.get_family_code() returns table (code text, expires_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select f.code, f.expires_at from public.family_invites f
  where f.family_id = private.my_family() and private.is_family_owner() and f.expires_at > now();
$$;

create function public.cancel_family_code() returns void
language sql security definer set search_path = '' as $$
  delete from public.family_invites where family_id = private.my_family() and private.is_family_owner();
$$;

-- Penerima undangan melihat nama keluarga dan pengundangnya sebelum menyetujui.
create function public.preview_family_code(p_code text) returns table (family_name text, invited_by text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_free_adult();
  return query
    select f.name, coalesce(p.display_name, 'Tanpa nama')
    from public.family_invites i
    join public.families f on f.id = i.family_id
    join public.profiles p on p.user_id = i.invited_by
    where i.code = p_code and i.expires_at > now();
end $$;

create function public.join_family(p_code text, p_relation text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_free_adult();
  v_family uuid;
begin
  -- Kode langsung dihapus sehingga hanya bisa dipakai sekali.
  delete from public.family_invites where code = p_code and expires_at > now() returning family_id into v_family;
  if v_family is null then
    raise exception 'family_code_invalid' using errcode = 'P0001';
  end if;
  perform private.add_family_member(v_family, v_user, p_relation, false);
end $$;

-- Anak dimasukkan langsung oleh walinya, tanpa kode.
create function public.add_child_to_family(p_child uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  if not private.is_guardian_of(v_user, p_child) then
    raise exception 'not_guardian' using errcode = 'P0001';
  end if;
  if private.my_family() is null then
    raise exception 'no_family' using errcode = 'P0001';
  end if;
  perform private.add_family_member(private.my_family(), p_child, 'anak', false);
end $$;

-- Keluar sendiri, dikeluarkan pengelola, atau dikeluarkan walinya.
create function public.remove_family_member(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  delete from public.family_members m
    where m.user_id = p_user and m.family_id = private.my_family()
      and (m.user_id = v_user or private.is_family_owner() or private.is_guardian_of(v_user, m.user_id));
  if not found then
    raise exception 'member_not_found' using errcode = 'P0001';
  end if;
end $$;

create function public.set_family_activity_done(p_activity uuid, p_done boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.family_activities set done_at = case when p_done then coalesce(done_at, now()) end
    where id = p_activity and family_id = private.my_family();
  if not found then
    raise exception 'family_item_missing' using errcode = 'P0001';
  end if;
end $$;

create function public.add_family_goal_progress(p_goal uuid, p_amount integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.family_goals
    set progress = greatest(0, least(target, progress + case when p_amount > 0 then 1 else -1 end))
    where id = p_goal and family_id = private.my_family();
  if not found then
    raise exception 'family_item_missing' using errcode = 'P0001';
  end if;
end $$;

do $$
declare f text;
begin
  foreach f in array array['create_family(text, text)', 'get_family_members()', 'set_family_relation(text)',
    'create_family_code()', 'get_family_code()', 'cancel_family_code()', 'preview_family_code(text)',
    'join_family(text, text)', 'add_child_to_family(uuid)', 'remove_family_member(uuid)',
    'set_family_activity_done(uuid, boolean)', 'add_family_goal_progress(uuid, integer)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
