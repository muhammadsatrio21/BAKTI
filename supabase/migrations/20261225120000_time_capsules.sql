-- Kapsul Waktu Bhakti: pesan yang terkunci sampai tanggal pilihan pengguna.
--
-- Kunci ini diatur server: selama terkunci, isi pesan tidak diberikan kepada siapa pun lewat aplikasi, termasuk
-- pemiliknya. Ini BUKAN enkripsi. Pengelola database tetap bisa membacanya, dan halaman kapsul menjelaskannya.

create table public.time_capsules (
  -- Dibuat aplikasi sebelum kapsul pertama kali tersimpan, supaya simpan otomatis tidak membuat kapsul ganda.
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  recipient text not null check (recipient in ('diri', 'ibu', 'ayah', 'keduanya', 'wali', 'keluarga')),
  title text not null default '' check (char_length(title) <= 100),
  body text not null default '' check (char_length(body) <= 6000),
  opens_on date,
  -- Notifikasi HP pada pagi hari pembukaan.
  remind boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'locked', 'opened')),
  locked_at timestamptz,
  opened_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or (opens_on is not null and body <> '' and locked_at is not null))
);
create index time_capsules_user_idx on public.time_capsules (user_id, opens_on);
create index time_capsules_push_idx on public.time_capsules (opens_on) where status = 'locked' and remind;

create trigger limit_time_capsules before insert on public.time_capsules
  for each row execute function private.limit_rows('100');

alter table public.time_capsules enable row level security;
revoke all on public.time_capsules from anon, authenticated;
-- Kolom body sengaja tidak bisa dibaca langsung. Menulis dan mengunci hanya lewat fungsi di bawah.
grant select (id, user_id, recipient, title, opens_on, remind, status, locked_at, opened_at, created_at, updated_at),
  update (remind), delete on public.time_capsules to authenticated;

create policy "Kapsul sendiri" on public.time_capsules for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));

create function public.save_capsule(p_id uuid, p_recipient text, p_title text, p_body text, p_opens_on date, p_remind boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  insert into public.time_capsules as c (id, user_id, recipient, title, body, opens_on, remind)
    values (p_id, v_user, p_recipient, p_title, p_body, p_opens_on, p_remind)
    on conflict (id) do update set recipient = excluded.recipient, title = excluded.title, body = excluded.body,
      opens_on = excluded.opens_on, remind = excluded.remind, updated_at = now()
    where c.user_id = v_user and c.status = 'draft';
  if not found then raise exception 'capsule_not_draft' using errcode = 'P0001'; end if;
end $$;

-- Tanggal selalu memakai jam server di zona waktu pengguna, bukan jam perangkat.
create function public.lock_capsule(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_capsule public.time_capsules;
begin
  select * into v_capsule from public.time_capsules where id = p_id and user_id = v_user and status = 'draft' for update;
  if not found then raise exception 'capsule_not_draft' using errcode = 'P0001'; end if;
  if btrim(v_capsule.body) = '' then raise exception 'capsule_empty' using errcode = 'P0001'; end if;
  if v_capsule.opens_on is null or v_capsule.opens_on <= private.today(v_user)
    or v_capsule.opens_on > private.today(v_user) + interval '50 years' then
    raise exception 'capsule_date' using errcode = 'P0001';
  end if;
  update public.time_capsules set status = 'locked', locked_at = now(), updated_at = now() where id = p_id;
end $$;

create function public.open_capsule(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  update public.time_capsules set status = 'opened', opened_at = now(), updated_at = now()
    where id = p_id and user_id = v_user and status = 'locked' and opens_on <= private.today(v_user);
  if not found then raise exception 'capsule_not_ready' using errcode = 'P0001'; end if;
end $$;

-- Isi draf dan kapsul yang sudah dibuka. Kapsul terkunci tidak pernah ikut.
create function public.read_capsules(p_id uuid default null) returns table (id uuid, body text)
language sql stable security definer set search_path = '' as $$
  select c.id, c.body from public.time_capsules c
  where c.user_id = private.require_active() and c.status <> 'locked' and (p_id is null or c.id = p_id);
$$;

revoke all on function public.save_capsule(uuid, text, text, text, date, boolean), public.lock_capsule(uuid),
  public.open_capsule(uuid), public.read_capsules(uuid) from public, anon;
grant execute on function public.save_capsule(uuid, text, text, text, date, boolean), public.lock_capsule(uuid),
  public.open_capsule(uuid), public.read_capsules(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Notifikasi HP: kapsul siap dibuka, pukul 08.00 waktu setempat
-- ---------------------------------------------------------------------------
-- Sama dengan versi di habits_journal, ditambah kapsul waktu. Edge Function send-reminders harus dipasang ulang
-- lebih dulu, karena versi lamanya belum mengenal jenis 'capsule'.

create or replace function private.due_pushes() returns table (reminder_id uuid, occurs_at timestamp)
language sql stable security definer set search_path = '' as $$
  with candidates as (
    select r.id, r.user_id, r.at_time, r.created_at, r.starts_on, r.ends_on, r.repeats, r.kind, null::smallint[] as days
      from public.care_reminders r where r.is_active
    union all
    select h.id, h.user_id, h.remind_at, h.created_at, null, null, 'habit', 'habit', h.days
      from public.habits h where h.is_active and h.remind_at is not null
    union all
    select r.id, r.user_id, s.at_time, r.created_at, s.day, null, 'once', r.kind, null
      from public.care_snoozes s join public.care_reminders r on r.id = s.reminder_id where r.is_active
    union all
    select c.id, c.user_id, time '08:00', c.locked_at, c.opens_on, null, 'once', 'capsule', null
      from public.time_capsules c where c.status = 'locked' and c.remind
  )
  select r.id, d.day + r.at_time
  from candidates r
  join public.user_preferences p on p.user_id = r.user_id
  cross join lateral (select now() at time zone p.timezone as local_now) n
  -- Kemarin ikut diperiksa untuk pengingat menjelang tengah malam.
  cross join lateral (values (n.local_now::date), (n.local_now::date - 1)) as d (day)
  where d.day + r.at_time between n.local_now - interval '15 minutes' and n.local_now
    and case r.repeats
      when 'habit' then (extract(isodow from d.day)::smallint - 1) = any (r.days)
      when 'once' then d.day = r.starts_on
      when 'daily' then d.day >= r.starts_on and (r.ends_on is null or d.day <= r.ends_on)
      else d.day >= r.starts_on and (d.day - r.starts_on) % 7 = 0 and (r.ends_on is null or d.day <= r.ends_on)
    end
    -- Pengingat yang ditunda hanya dikirim pada jam barunya.
    and not exists (
      select 1 from public.care_snoozes s where s.reminder_id = r.id and s.day = d.day and s.at_time > r.at_time)
    -- Pengingat yang dibuat setelah jamnya lewat baru mulai besok.
    and d.day + r.at_time >= date_trunc('minute', r.created_at at time zone p.timezone)
    -- Sama dengan getAvailableKinds() di src/features/care/config.ts. Penting agar tidak ada ajakan
    -- menelepon orang tua yang sudah wafat.
    and not (p.family_context = 'passed' and r.kind in ('medicine', 'checkup', 'contact'))
    and not (p.content <> 'islamic' and r.kind = 'prayer')
    and exists (select 1 from public.push_subscriptions s where s.user_id = r.user_id)
    and private.is_active(r.user_id)
    and not exists (select 1 from public.care_logs l where l.reminder_id = r.id and l.day = d.day)
    and not exists (select 1 from public.habit_logs l where l.habit_id = r.id and l.day = d.day)
    -- Kiriman yang gagal di tengah jalan dicoba lagi setelah 2 menit.
    and not exists (
      select 1 from private.push_deliveries x
      where x.reminder_id = r.id and x.occurs_at = d.day + r.at_time
        and (x.sent_at is not null or x.claimed_at > now() - interval '2 minutes'));
$$;

create or replace function public.push_claim(p_secret text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_config private.push_config;
  v_messages jsonb;
begin
  select * into v_config from private.push_config;
  if p_secret is distinct from v_config.secret then
    raise exception 'push_forbidden' using errcode = 'P0001';
  end if;

  -- Tanpa kunci belum ada yang bisa dikirim, jadi jangan tandai apa pun.
  if v_config.public_key is not null then
    with claimed as (
      insert into private.push_deliveries as x (reminder_id, occurs_at)
        select due.reminder_id, due.occurs_at from private.due_pushes() due order by due.occurs_at limit 200
        on conflict (reminder_id, occurs_at) do update set claimed_at = now()
          where x.sent_at is null and x.claimed_at <= now() - interval '2 minutes'
        returning x.reminder_id, x.occurs_at
    )
    select jsonb_agg(jsonb_build_object(
      'reminder_id', c.reminder_id,
      'occurs_at', c.occurs_at,
      'kind', r.kind,
      'title', r.title,
      'devices', (
        select jsonb_agg(jsonb_build_object('id', s.id, 'endpoint', s.endpoint, 'p256dh', s.p256dh,
          'auth', s.auth, 'show_details', s.show_details))
        from public.push_subscriptions s where s.user_id = r.user_id)))
    into v_messages
    from claimed c
    join (
      select id, user_id, kind, title from public.care_reminders
      union all
      select id, user_id, 'habit', title from public.habits
      union all
      select id, user_id, 'capsule', title from public.time_capsules
    ) r on r.id = c.reminder_id;
  end if;

  return jsonb_build_object('public_key', v_config.public_key, 'private_key', v_config.private_key,
    'messages', coalesce(v_messages, '[]'));
end $$;
