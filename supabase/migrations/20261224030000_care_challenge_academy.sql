-- Bhakti Care, 30 Hari Berbakti, dan Bhakti Academy.
-- Semua isi di sini pribadi: hanya pemilik akun yang bisa membacanya, termasuk untuk akun anak.

create table public.care_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  kind text not null check (kind in ('medicine', 'checkup', 'contact', 'visit', 'prayer')),
  title text not null check (char_length(title) between 2 and 80),
  note text check (char_length(note) <= 300),
  at_time time not null,
  repeats text not null check (repeats in ('once', 'daily', 'weekly')),
  starts_on date not null,
  ends_on date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on),
  unique (id, user_id)
);
create index care_reminders_user_idx on public.care_reminders (user_id);

-- Satu baris per pengingat per hari berarti sudah tercatat.
create table public.care_logs (
  reminder_id uuid not null,
  user_id uuid not null default auth.uid(),
  day date not null,
  created_at timestamptz not null default now(),
  primary key (reminder_id, day),
  -- Pasangan kunci ini menjamin pengingatnya memang milik pengguna yang sama.
  foreign key (reminder_id, user_id) references public.care_reminders (id, user_id) on delete cascade
);
create index care_logs_user_idx on public.care_logs (user_id, day);

create table public.care_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  label text not null check (char_length(label) between 2 and 40),
  phone text not null check (phone ~ '^\+?[0-9]{6,15}$'),
  created_at timestamptz not null default now()
);
create index care_contacts_user_idx on public.care_contacts (user_id);

create table public.care_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  body text not null check (char_length(body) between 3 and 1000),
  created_at timestamptz not null default now()
);
create index care_notes_user_idx on public.care_notes (user_id, created_at desc);

create table public.lesson_progress (
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  lesson_id text not null check (lesson_id ~ '^[a-z-]{2,60}$'),
  step smallint not null check (step between 1 and 30),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- Tantangan maju per hari yang diselesaikan, bukan per tanggal, sehingga hari yang terlewat tidak menggagalkan apa pun.
create table public.challenge_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  started_on date not null,
  completed_at timestamptz
);
create unique index challenge_runs_active_idx on public.challenge_runs (user_id) where completed_at is null;
create index challenge_runs_user_idx on public.challenge_runs (user_id);

create table public.challenge_days (
  run_id uuid not null references public.challenge_runs (id) on delete cascade,
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  day_no smallint not null check (day_no between 1 and 30),
  template_id text not null references public.mission_templates (id),
  done_on date,
  primary key (run_id, day_no),
  -- Paling banyak satu hari tantangan per tanggal, juga jika pengguna mengulang dari awal.
  unique (user_id, done_on)
);
create index challenge_days_template_idx on public.challenge_days (template_id);

insert into public.xp_rules (kind, xp) values ('challenge', 10);

-- Batas wajar jumlah baris per pengguna, agar database tidak bisa dibanjiri.
create function private.limit_rows() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || ':' || new.user_id::text, 0));
  execute format('select count(*) from public.%I where user_id = $1', tg_table_name) into v_count using new.user_id;
  if v_count >= tg_argv[0]::integer then
    raise exception 'row_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;

create trigger limit_care_reminders before insert on public.care_reminders
  for each row execute function private.limit_rows('60');
create trigger limit_care_contacts before insert on public.care_contacts
  for each row execute function private.limit_rows('10');
create trigger limit_care_notes before insert on public.care_notes
  for each row execute function private.limit_rows('500');

alter table public.care_reminders enable row level security;
alter table public.care_logs enable row level security;
alter table public.care_contacts enable row level security;
alter table public.care_notes enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.challenge_runs enable row level security;
alter table public.challenge_days enable row level security;

revoke all on public.care_reminders, public.care_logs, public.care_contacts, public.care_notes,
  public.lesson_progress, public.challenge_runs, public.challenge_days from anon, authenticated;

grant select, delete,
  insert (kind, title, note, at_time, repeats, starts_on, ends_on),
  update (title, note, at_time, repeats, starts_on, ends_on, is_active) on public.care_reminders to authenticated;
grant select, delete, insert (reminder_id, day) on public.care_logs to authenticated;
grant select, delete, insert (label, phone) on public.care_contacts to authenticated;
grant select, delete, insert (body) on public.care_notes to authenticated;
grant select, insert (lesson_id, step, completed_at, updated_at), update (lesson_id, step, completed_at, updated_at)
  on public.lesson_progress to authenticated;
grant select on public.challenge_runs, public.challenge_days to authenticated;

create policy "Pengingat sendiri" on public.care_reminders for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Catatan pengingat sendiri" on public.care_logs for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  -- Batas tanggal memakai zona waktu paling timur di Indonesia. Hari esok tidak bisa dicentang.
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid())))
    and day <= (now() at time zone 'Asia/Jayapura')::date);
create policy "Kontak sendiri" on public.care_contacts for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Catatan perhatian sendiri" on public.care_notes for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Kemajuan belajar sendiri" on public.lesson_progress for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Baca tantangan sendiri" on public.challenge_runs for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Baca hari tantangan sendiri" on public.challenge_days for select to authenticated
  using (user_id = (select auth.uid()));

-- Memilih misi yang paling jarang muncul di tantangan ini dan sesuai kondisi keluarga.
create function private.pick_challenge_template(p_user uuid, p_run uuid) returns text
language sql volatile security definer set search_path = '' as $$
  select t.id
  from public.mission_templates t
  join public.profiles p on p.user_id = p_user
  left join public.user_preferences pref on pref.user_id = p_user
  where t.is_active
    and p.age_group = any (t.age_groups)
    and coalesce(pref.family_context, 'unspecified') = any (t.family_contexts)
    and (t.content = 'universal' or t.content = coalesce(pref.content, 'islamic'))
  order by
    (select count(*) from public.challenge_days d where d.run_id = p_run and d.template_id = t.id),
    random()
  limit 1;
$$;

create function public.start_challenge() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_run uuid;
begin
  insert into public.challenge_runs (user_id, started_on) values (v_user, private.today(v_user))
    on conflict (user_id) where completed_at is null do nothing
    returning id into v_run;
  -- Sudah ada tantangan yang berjalan, misalnya karena tombol diketuk dua kali.
  if v_run is null then return; end if;
  insert into public.challenge_days (run_id, user_id, day_no, template_id)
    values (v_run, v_user, 1, private.pick_challenge_template(v_user, v_run));
end $$;

create function public.complete_challenge_day() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_day date := private.today(v_user);
  v_run uuid;
  v_no smallint;
begin
  select id into v_run from public.challenge_runs where user_id = v_user and completed_at is null for update;
  if v_run is null then
    raise exception 'challenge_not_started' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.challenge_days where user_id = v_user and done_on >= v_day) then
    raise exception 'challenge_done_today' using errcode = 'P0001';
  end if;

  update public.challenge_days set done_on = v_day where run_id = v_run and done_on is null returning day_no into v_no;
  insert into public.xp_ledger (user_id, source, xp, earned_on)
    select v_user, 'challenge:' || v_run || ':' || v_no, r.xp, v_day from public.xp_rules r where r.kind = 'challenge'
    on conflict (user_id, source) do nothing;

  if v_no = 30 then
    update public.challenge_runs set completed_at = now() where id = v_run;
  else
    insert into public.challenge_days (run_id, user_id, day_no, template_id)
      values (v_run, v_user, v_no + 1, private.pick_challenge_template(v_user, v_run));
  end if;
  return v_no;
end $$;

create function public.swap_challenge_mission() returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  -- Baris yang sekarang ikut dihitung, sehingga misi yang sama tidak langsung terpilih lagi.
  update public.challenge_days d set template_id = private.pick_challenge_template(v_user, d.run_id)
    from public.challenge_runs r
    where r.id = d.run_id and r.user_id = v_user and r.completed_at is null and d.done_on is null;
  if not found then
    raise exception 'challenge_not_started' using errcode = 'P0001';
  end if;
end $$;

-- Angka untuk halaman Perjalanan Bhakti dan badge.
create function public.get_progress() returns table (
  active_days integer, missions integer, initiatives integer, challenge_days integer,
  challenges_completed integer, lessons_completed integer)
language sql stable security definer set search_path = '' as $$
  select
    count(distinct x.earned_on)::integer,
    (count(*) filter (where x.source like 'mission:%' or x.source like 'challenge:%'))::integer,
    (count(*) filter (where x.source like 'initiative:%'))::integer,
    (count(*) filter (where x.source like 'challenge:%'))::integer,
    (select count(*)::integer from public.challenge_runs r where r.user_id = auth.uid() and r.completed_at is not null),
    (select count(*)::integer from public.lesson_progress l where l.user_id = auth.uid() and l.completed_at is not null)
  from public.xp_ledger x where x.user_id = auth.uid();
$$;

revoke all on function private.limit_rows(), private.pick_challenge_template(uuid, uuid) from public;
revoke all on function public.start_challenge(), public.complete_challenge_day(), public.swap_challenge_mission(),
  public.get_progress() from public, anon;
grant execute on function public.start_challenge(), public.complete_challenge_day(), public.swap_challenge_mission(),
  public.get_progress() to authenticated;
