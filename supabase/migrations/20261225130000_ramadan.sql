-- Mode Ramadan: tanggal pilihan pengguna, target tilawah opsional, catatan harian, dan pengingat sahur serta berbuka.
-- Puasa sengaja tidak dicatat, karena alasan tidak berpuasa bisa sangat pribadi. Tidak ada XP di sini.

create table public.ramadan_goals (
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  hijri_year smallint not null check (hijri_year between 1440 and 1600),
  -- 1 Ramadan menurut pengumuman yang diikuti pengguna.
  starts_on date not null,
  days smallint not null default 30 check (days in (29, 30)),
  -- Halaman mushaf per hari. Kosong berarti tanpa target.
  pages_per_day smallint check (pages_per_day between 1 and 100),
  -- Jam setempat untuk setiap hari, dihitung aplikasi dari kota dan metode pengguna. Kosong berarti pengingatnya mati.
  sahur_lead smallint check (sahur_lead in (30, 45, 60, 90)),
  sahur_times time[] check (cardinality(sahur_times) = 30),
  iftar_times time[] check (cardinality(iftar_times) = 30),
  -- Pengenal kiriman notifikasi.
  sahur_id uuid not null default gen_random_uuid() unique,
  iftar_id uuid not null default gen_random_uuid() unique,
  updated_at timestamptz not null default now(),
  primary key (user_id, hijri_year)
);
create index ramadan_goals_push_idx on public.ramadan_goals (starts_on);

create table public.ramadan_activity_logs (
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  hijri_year smallint not null,
  day date not null,
  kind text not null check (kind in ('tilawah', 'sahur-bersama', 'siapkan-berbuka', 'salat-bersama', 'hubungi', 'silaturahmi', 'doakan', 'berbagi')),
  -- Jumlah halaman untuk tilawah, selalu 1 untuk yang lain.
  amount smallint not null default 1 check (amount between 1 and 604 and (kind = 'tilawah' or amount = 1)),
  primary key (user_id, day, kind),
  foreign key (user_id, hijri_year) references public.ramadan_goals (user_id, hijri_year) on delete cascade
);

create trigger limit_ramadan_goals before insert on public.ramadan_goals
  for each row execute function private.limit_rows('60');

alter table public.ramadan_goals enable row level security;
alter table public.ramadan_activity_logs enable row level security;
revoke all on public.ramadan_goals, public.ramadan_activity_logs from anon, authenticated;
grant select, delete, insert (hijri_year, starts_on, days, pages_per_day, sahur_lead, sahur_times, iftar_times, updated_at),
  update (hijri_year, starts_on, days, pages_per_day, sahur_lead, sahur_times, iftar_times, updated_at)
  on public.ramadan_goals to authenticated;
grant select, delete, insert (hijri_year, day, kind, amount), update (hijri_year, day, kind, amount)
  on public.ramadan_activity_logs to authenticated;

create policy "Ramadan sendiri" on public.ramadan_goals for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));

create policy "Catatan Ramadan sendiri" on public.ramadan_activity_logs for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (
    user_id = (select auth.uid()) and (select private.is_active((select auth.uid())))
    -- Hanya hari Ramadan yang sudah tiba.
    and exists (
      select 1 from public.ramadan_goals g
      where g.user_id = (select auth.uid()) and g.hijri_year = ramadan_activity_logs.hijri_year
        and day >= g.starts_on and day < g.starts_on + g.days
        and day <= (now() at time zone (select timezone from public.user_preferences p where p.user_id = g.user_id))::date
    )
  );

-- Pertanyaan pemandu jurnal untuk Ramadan.
alter table public.journals drop constraint journals_prompt_check;
alter table public.journals add constraint journals_prompt_check
  check (prompt in ('kebaikan', 'syukur', 'perbaikan', 'keluarga', 'kenangan', 'ramadan'));

-- ---------------------------------------------------------------------------
-- Notifikasi HP: sahur dan berbuka
-- ---------------------------------------------------------------------------
-- Sama dengan versi di time_capsules, ditambah jenis 'sahur' dan 'iftar'. Edge Function harus dipasang lebih dulu.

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
    union all
    select g.sahur_id, g.user_id, t.at_time, g.updated_at, g.starts_on + t.nth::integer - 1, null, 'once', 'sahur', null
      from public.ramadan_goals g cross join lateral unnest(g.sahur_times) with ordinality t (at_time, nth)
      where current_date between g.starts_on - 2 and g.starts_on + 31 and t.nth <= g.days
    union all
    select g.iftar_id, g.user_id, t.at_time, g.updated_at, g.starts_on + t.nth::integer - 1, null, 'once', 'iftar', null
      from public.ramadan_goals g cross join lateral unnest(g.iftar_times) with ordinality t (at_time, nth)
      where current_date between g.starts_on - 2 and g.starts_on + 31 and t.nth <= g.days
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
    and not (p.content <> 'islamic' and r.kind in ('prayer', 'sahur', 'iftar'))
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
      union all
      select sahur_id, user_id, 'sahur', '' from public.ramadan_goals
      union all
      select iftar_id, user_id, 'iftar', '' from public.ramadan_goals
    ) r on r.id = c.reminder_id;
  end if;

  return jsonb_build_object('public_key', v_config.public_key, 'private_key', v_config.private_key,
    'messages', coalesce(v_messages, '[]'));
end $$;
