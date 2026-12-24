-- Pelacak kebiasaan, Jurnal, dan data untuk Statistik.
-- Semua isinya pribadi: hanya pemilik akun yang bisa membacanya, wali pun tidak.
-- Kebiasaan sengaja tanpa XP, karena ibadah bukan sesuatu yang dinilai dengan angka.

-- ---------------------------------------------------------------------------
-- Kebiasaan
-- ---------------------------------------------------------------------------

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  kind text not null check (kind in ('salat', 'quran', 'doa', 'zikir', 'keluarga', 'adab', 'belajar', 'lainnya')),
  title text not null check (char_length(title) between 2 and 60),
  -- 0 = Senin sampai 6 = Minggu, sama dengan getWeekdayIndex() di src/lib/dates.ts.
  days smallint[] not null default '{0,1,2,3,4,5,6}'
    check (days <@ '{0,1,2,3,4,5,6}'::smallint[] and cardinality(days) between 1 and 7),
  -- Kosong berarti tanpa pengingat.
  remind_at time,
  -- false = diistirahatkan. Riwayatnya tetap ada.
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create index habits_user_idx on public.habits (user_id);

-- Satu baris per kebiasaan per hari berarti sudah dilakukan.
create table public.habit_logs (
  habit_id uuid not null,
  user_id uuid not null default auth.uid(),
  day date not null,
  primary key (habit_id, day),
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade
);
create index habit_logs_user_idx on public.habit_logs (user_id, day);

-- ---------------------------------------------------------------------------
-- Jurnal
-- ---------------------------------------------------------------------------

create table public.journals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  day date not null,
  -- Pertanyaan pemandu dan suasana hati boleh kosong.
  prompt text check (prompt in ('kebaikan', 'syukur', 'perbaikan', 'keluarga', 'kenangan')),
  mood text check (mood in ('senang', 'tenang', 'biasa', 'lelah', 'sedih')),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index journals_user_idx on public.journals (user_id, day desc, created_at desc);

-- Tulisan yang belum disimpan. Satu per akun, hanya untuk jurnal baru. Disimpan di sini, bukan di browser,
-- supaya tidak tertinggal di HP yang dipakai bersama.
create table public.journal_drafts (
  user_id uuid primary key default auth.uid() references public.profiles (user_id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  updated_at timestamptz not null default now()
);

create trigger limit_habits before insert on public.habits
  for each row execute function private.limit_rows('20');
create trigger limit_journals before insert on public.journals
  for each row execute function private.limit_rows('3000');

-- Target pribadi: berapa hari dalam sepekan ingin berkegiatan. Kosong berarti tanpa target.
alter table public.user_preferences add column weekly_target smallint check (weekly_target between 1 and 7);

-- ---------------------------------------------------------------------------
-- Hak akses
-- ---------------------------------------------------------------------------

alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.journals enable row level security;
alter table public.journal_drafts enable row level security;

revoke all on public.habits, public.habit_logs, public.journals, public.journal_drafts from anon, authenticated;

grant select, delete, insert (kind, title, days, remind_at), update (kind, title, days, remind_at, is_active)
  on public.habits to authenticated;
grant select, delete, insert (habit_id, day) on public.habit_logs to authenticated;
grant select, delete, insert (day, prompt, mood, body), update (day, prompt, mood, body, updated_at)
  on public.journals to authenticated;
grant select, delete, insert (body, updated_at), update (body, updated_at) on public.journal_drafts to authenticated;

create policy "Kebiasaan sendiri" on public.habits for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Catatan kebiasaan sendiri" on public.habit_logs for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  -- Boleh melengkapi sampai 7 hari ke belakang. Batasnya memakai zona waktu paling barat dan paling timur.
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid())))
    and day between (now() at time zone 'Asia/Jakarta')::date - 7 and (now() at time zone 'Asia/Jayapura')::date);
create policy "Jurnal sendiri" on public.journals for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid())))
    and day <= (now() at time zone 'Asia/Jayapura')::date);
create policy "Draf jurnal sendiri" on public.journal_drafts for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));

-- ---------------------------------------------------------------------------
-- Statistik
-- ---------------------------------------------------------------------------

-- Jumlah kegiatan per hari sejak p_from. Berjalan dengan hak akses pemanggil, jadi tetap dibatasi RLS.
create function public.get_activity(p_from date) returns table (
  day date, missions integer, initiatives integer, challenges integer, habits integer, xp integer)
language sql stable set search_path = '' as $$
  select a.day, sum(a.missions)::integer, sum(a.initiatives)::integer, sum(a.challenges)::integer,
    sum(a.habits)::integer, sum(a.xp)::integer
  from (
    select x.earned_on as day, (x.source like 'mission:%')::integer as missions, 0 as initiatives,
      (x.source like 'challenge:%')::integer as challenges, 0 as habits, x.xp
      from public.xp_ledger x where x.user_id = (select auth.uid())
    union all
    -- Dihitung dari catatannya, sebab XP catatan hanya sekali sehari. Catatan anak yang dibagikan tidak ikut.
    select i.happened_on, 0, 1, 0, 0, 0 from public.initiative_logs i where i.user_id = (select auth.uid())
    union all
    select l.day, 0, 0, 0, 1, 0 from public.habit_logs l where l.user_id = (select auth.uid())
  ) a
  -- Paling lama setahun, supaya hasilnya tidak pernah terpotong batas 1000 baris.
  where a.day >= greatest(p_from, current_date - 370)
  group by a.day order by a.day;
$$;
revoke all on function public.get_activity(date) from public, anon;
grant execute on function public.get_activity(date) to authenticated;

-- ---------------------------------------------------------------------------
-- Pengingat kebiasaan lewat notifikasi HP
-- ---------------------------------------------------------------------------

-- Kolom ini sekarang memuat id pengingat atau id kebiasaan. Catatan lama dibersihkan penjadwal setelah 7 hari.
alter table private.push_deliveries drop constraint push_deliveries_reminder_id_fkey;

create or replace function private.due_pushes() returns table (reminder_id uuid, occurs_at timestamp)
language sql stable security definer set search_path = '' as $$
  with candidates as (
    select r.id, r.user_id, r.at_time, r.created_at, r.starts_on, r.ends_on, r.repeats, r.kind, null::smallint[] as days
      from public.care_reminders r where r.is_active
    union all
    select h.id, h.user_id, h.remind_at, h.created_at, null, null, 'habit', 'habit', h.days
      from public.habits h where h.is_active and h.remind_at is not null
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
    ) r on r.id = c.reminder_id;
  end if;

  return jsonb_build_object('public_key', v_config.public_key, 'private_key', v_config.private_key,
    'messages', coalesce(v_messages, '[]'));
end $$;
