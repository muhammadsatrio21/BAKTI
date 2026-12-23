-- BHAKTI: profil, persetujuan wali, misi, Bhakti Tanpa Disuruh, dan XP.
--
-- Prinsip keamanan:
-- 1. Semua tabel memakai Row Level Security (RLS): setiap baris hanya terbaca oleh pemiliknya.
-- 2. Hal yang tidak boleh dicurangi (XP, misi, izin wali) hanya bisa diubah lewat fungsi di bawah.
-- 3. Akun di bawah 18 tahun tidak bisa menyimpan data apa pun sebelum wali menyetujui.
--    Aturan ini dijaga di database, bukan hanya di tampilan.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------------------------

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  mode text not null check (mode in ('individual', 'child', 'guardian', 'student', 'educator')),
  age_group text not null check (age_group in ('under_13', 'teen', 'adult')),
  display_name text check (char_length(display_name) between 2 and 40),
  avatar text not null default 'leaf' check (avatar in ('leaf', 'star', 'moon', 'heart', 'sun', 'flower')),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  check (mode <> 'child' or age_group <> 'adult'),
  check (mode not in ('guardian', 'educator') or age_group = 'adult')
);

create table public.user_preferences (
  user_id uuid primary key references public.profiles (user_id) on delete cascade,
  content text not null default 'islamic' check (content in ('universal', 'islamic')),
  -- Kondisi orang tua, supaya misi terasa pas. 'unspecified' = memilih tidak menjawab.
  family_context text not null default 'unspecified'
    check (family_context in ('together', 'apart', 'passed', 'unspecified')),
  -- Hanya kode kota pilihan pengguna, bukan koordinat GPS.
  city text check (city ~ '^[a-z-]{2,40}$'),
  prayer_method text not null default 'kemenag' check (prayer_method in ('kemenag', 'muhammadiyah', 'mwl')),
  timezone text not null default 'Asia/Jakarta'
    check (timezone in ('Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'))
);

-- Kode sekali pakai yang ditunjukkan anak kepada walinya.
create table public.guardian_invites (
  child_id uuid primary key references public.profiles (user_id) on delete cascade,
  code text not null unique,
  expires_at timestamptz not null
);

create table public.guardian_links (
  child_id uuid primary key references public.profiles (user_id) on delete cascade,
  guardian_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  check (child_id <> guardian_id)
);
create index guardian_links_guardian_idx on public.guardian_links (guardian_id);

-- Catatan persetujuan yang hanya bertambah dan tidak bisa diubah lewat aplikasi.
create table public.consent_records (
  id bigint generated always as identity primary key,
  child_id uuid not null references auth.users (id) on delete cascade,
  guardian_id uuid references auth.users (id) on delete set null,
  action text not null check (action in ('granted', 'withdrawn')),
  consent_version text not null,
  created_at timestamptz not null default now()
);
create index consent_records_child_idx on public.consent_records (child_id);
create index consent_records_guardian_idx on public.consent_records (guardian_id);

-- Besar XP diatur di sini, bukan di kode aplikasi.
create table public.xp_rules (
  kind text primary key,
  xp integer not null check (xp between 0 and 1000)
);

create table public.mission_templates (
  id text primary key,
  title text not null,
  description text not null,
  benefit text not null,
  category text not null check (category in
    ('adab', 'membantu', 'mendoakan', 'empati', 'kemandirian', 'tanggung-jawab', 'lisan', 'kebersamaan')),
  xp_rule text not null references public.xp_rules (kind),
  minutes integer not null check (minutes between 1 and 240),
  content text not null default 'universal' check (content in ('universal', 'islamic')),
  age_groups text[] not null default '{under_13,teen,adult}',
  family_contexts text[] not null default '{together,apart,unspecified}',
  is_active boolean not null default true
);
create index mission_templates_xp_rule_idx on public.mission_templates (xp_rule);

create table public.mission_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  template_id text not null references public.mission_templates (id),
  day date not null,
  position smallint not null,
  status text not null default 'assigned' check (status in ('assigned', 'completed', 'swapped')),
  completed_at timestamptz,
  unique (user_id, day, template_id)
);
create index mission_assignments_template_idx on public.mission_assignments (template_id);

create table public.initiative_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  title text not null check (char_length(title) between 3 and 80),
  category text not null check (category in
    ('adab', 'membantu', 'mendoakan', 'empati', 'kemandirian', 'tanggung-jawab', 'lisan', 'kebersamaan')),
  note text check (char_length(note) <= 300),
  happened_on date not null,
  -- Pribadi secara bawaan. Jika true, wali yang terhubung bisa membacanya.
  is_shared boolean not null default false,
  created_at timestamptz not null default now()
);
create index initiative_logs_user_idx on public.initiative_logs (user_id, happened_on desc);

-- Buku besar XP. Kunci unik (user_id, source) membuat XP tidak mungkin tercatat dua kali.
create table public.xp_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  source text not null,
  xp integer not null,
  earned_on date not null,
  created_at timestamptz not null default now(),
  unique (user_id, source)
);

-- ---------------------------------------------------------------------------
-- Fungsi pembantu (tidak bisa dipanggil langsung dari aplikasi)
-- ---------------------------------------------------------------------------

-- Akun aktif = dewasa, atau di bawah 18 tahun yang sudah disetujui wali.
create function private.is_active(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = p_user
      and (p.age_group = 'adult' or exists (select 1 from public.guardian_links g where g.child_id = p.user_id))
  );
$$;

create function private.is_guardian_of(p_guardian uuid, p_child uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.guardian_links where guardian_id = p_guardian and child_id = p_child);
$$;

create function private.today(p_user uuid) returns date
language sql stable security definer set search_path = '' as $$
  select (now() at time zone coalesce(
    (select timezone from public.user_preferences where user_id = p_user), 'Asia/Jakarta'))::date;
$$;

-- Memastikan pemanggil sudah login dan akunnya aktif, lalu mengembalikan id-nya.
create function private.require_active() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null or not private.is_active(v_user) then
    raise exception 'account_not_active' using errcode = 'P0001';
  end if;
  return v_user;
end $$;

create function private.pick_template(p_user uuid, p_day date) returns text
language sql volatile security definer set search_path = '' as $$
  select t.id
  from public.mission_templates t
  join public.profiles p on p.user_id = p_user
  left join public.user_preferences pref on pref.user_id = p_user
  where t.is_active
    and p.age_group = any (t.age_groups)
    and coalesce(pref.family_context, 'unspecified') = any (t.family_contexts)
    and (t.content = 'universal' or t.content = coalesce(pref.content, 'islamic'))
    and not exists (
      select 1 from public.mission_assignments a
      where a.user_id = p_user and a.day = p_day and a.template_id = t.id)
  order by
    -- Dahulukan kategori yang belum ada hari ini, lalu misi yang tidak muncul dua hari terakhir.
    exists (
      select 1 from public.mission_assignments a join public.mission_templates x on x.id = a.template_id
      where a.user_id = p_user and a.day = p_day and a.status <> 'swapped' and x.category = t.category),
    exists (
      select 1 from public.mission_assignments a
      where a.user_id = p_user and a.day between p_day - 2 and p_day - 1 and a.template_id = t.id),
    random()
  limit 1;
$$;

revoke all on all functions in schema private from public;
-- Dipakai di dalam aturan RLS, jadi pengguna yang login perlu izin menjalankannya.
grant execute on function private.is_active(uuid), private.is_guardian_of(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Hak akses dan RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.guardian_invites enable row level security;
alter table public.guardian_links enable row level security;
alter table public.consent_records enable row level security;
alter table public.xp_rules enable row level security;
alter table public.mission_templates enable row level security;
alter table public.mission_assignments enable row level security;
alter table public.initiative_logs enable row level security;
alter table public.xp_ledger enable row level security;

revoke all on public.profiles, public.user_preferences, public.guardian_invites, public.guardian_links,
  public.consent_records, public.xp_rules, public.mission_templates, public.mission_assignments,
  public.initiative_logs, public.xp_ledger from anon, authenticated;

-- Mode dan kelompok usia hanya bisa diisi sekali: kolomnya tidak termasuk izin update.
grant select, insert (user_id, mode, age_group), update (display_name, avatar, onboarding_completed_at)
  on public.profiles to authenticated;
grant select, insert, update on public.user_preferences to authenticated;
grant select on public.guardian_links, public.consent_records, public.xp_rules, public.mission_templates,
  public.mission_assignments, public.xp_ledger to authenticated;
grant select, delete on public.initiative_logs to authenticated;

create policy "Baca profil sendiri" on public.profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Buat profil sendiri" on public.profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Ubah profil sendiri jika aktif" on public.profiles for update to authenticated
  using (user_id = (select auth.uid()) and private.is_active(user_id))
  with check (user_id = (select auth.uid()));

create policy "Baca preferensi sendiri" on public.user_preferences for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Isi preferensi jika aktif" on public.user_preferences for insert to authenticated
  with check (user_id = (select auth.uid()) and private.is_active(user_id));
create policy "Ubah preferensi jika aktif" on public.user_preferences for update to authenticated
  using (user_id = (select auth.uid()) and private.is_active(user_id))
  with check (user_id = (select auth.uid()));

create policy "Baca hubungan wali sendiri" on public.guardian_links for select to authenticated
  using ((select auth.uid()) in (child_id, guardian_id));
create policy "Baca catatan persetujuan sendiri" on public.consent_records for select to authenticated
  using ((select auth.uid()) in (child_id, guardian_id));

create policy "Baca aturan XP" on public.xp_rules for select to authenticated using (true);
create policy "Baca katalog misi" on public.mission_templates for select to authenticated using (true);
create policy "Baca misi sendiri" on public.mission_assignments for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Baca XP sendiri" on public.xp_ledger for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Baca kebaikan sendiri atau yang dibagikan anak" on public.initiative_logs
  for select to authenticated
  using (user_id = (select auth.uid())
    or (is_shared and private.is_guardian_of((select auth.uid()), user_id)));
create policy "Hapus kebaikan sendiri" on public.initiative_logs for delete to authenticated
  using (user_id = (select auth.uid()));

-- guardian_invites sengaja tanpa policy: hanya bisa disentuh lewat fungsi di bawah.

-- ---------------------------------------------------------------------------
-- Fungsi untuk aplikasi: persetujuan wali
-- ---------------------------------------------------------------------------

create function public.create_guardian_code() returns table (code text, expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  -- Tanpa huruf dan angka yang mirip (0/O, 1/I/L).
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code text := '';
begin
  if not exists (select 1 from public.profiles p where p.user_id = v_user and p.age_group <> 'adult')
    or private.is_active(v_user) then
    raise exception 'code_not_needed' using errcode = 'P0001';
  end if;

  -- gen_random_uuid() memakai pembangkit acak yang aman untuk kode rahasia.
  v_bytes := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex');
  for i in 0..7 loop
    -- Bait ke-6 dan ke-8 uuid tidak sepenuhnya acak, jadi ambil dari bait 9 sampai 15 dan 0.
    v_code := v_code || substr(v_alphabet, 1 + get_byte(v_bytes, case when i = 7 then 0 else 9 + i end) % 31, 1);
  end loop;

  return query
    insert into public.guardian_invites as g (child_id, code, expires_at)
    values (v_user, v_code, now() + interval '24 hours')
    on conflict (child_id) do update set code = excluded.code, expires_at = excluded.expires_at
    returning g.code, g.expires_at;
end $$;

create function public.get_guardian_code() returns table (code text, expires_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select g.code, g.expires_at from public.guardian_invites g
  where g.child_id = auth.uid() and g.expires_at > now();
$$;

-- Menampilkan milik siapa kode ini, sebelum wali menyetujui.
create function public.preview_guardian_code(p_code text) returns table (child_name text, age_group text)
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  if (select p.age_group from public.profiles p where p.user_id = v_user) <> 'adult' then
    raise exception 'guardian_must_be_adult' using errcode = 'P0001';
  end if;
  return query
    select coalesce(u.raw_user_meta_data ->> 'full_name', 'Tanpa nama'), p.age_group
    from public.guardian_invites g
    join public.profiles p on p.user_id = g.child_id
    join auth.users u on u.id = g.child_id
    where g.code = p_code and g.expires_at > now();
end $$;

create function public.approve_guardian_code(p_code text, p_consent_version text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_child uuid;
begin
  if (select age_group from public.profiles where user_id = v_user) <> 'adult' then
    raise exception 'guardian_must_be_adult' using errcode = 'P0001';
  end if;

  -- Kode langsung dihapus sehingga hanya bisa dipakai sekali.
  delete from public.guardian_invites where code = p_code and expires_at > now() returning child_id into v_child;
  if v_child is null then
    raise exception 'code_invalid' using errcode = 'P0001';
  end if;

  insert into public.guardian_links (child_id, guardian_id) values (v_child, v_user);
  insert into public.consent_records (child_id, guardian_id, action, consent_version)
    values (v_child, v_user, 'granted', left(p_consent_version, 40));
end $$;

create function public.withdraw_guardian_consent(p_child uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  delete from public.guardian_links where child_id = p_child and guardian_id = v_user;
  if not found then
    raise exception 'not_guardian' using errcode = 'P0001';
  end if;
  insert into public.consent_records (child_id, guardian_id, action, consent_version)
    select p_child, v_user, 'withdrawn', c.consent_version
    from public.consent_records c where c.child_id = p_child and c.action = 'granted'
    order by c.id desc limit 1;
end $$;

-- Ringkasan untuk wali: hanya angka, tanpa judul misi atau catatan pribadi anak.
create function public.list_my_children() returns table (
  child_id uuid, child_name text, avatar text, completed_today integer, active_days integer)
language sql stable security definer set search_path = '' as $$
  select g.child_id,
    coalesce(p.display_name, u.raw_user_meta_data ->> 'full_name', 'Tanpa nama'),
    p.avatar,
    (select count(*)::integer from public.mission_assignments a
      where a.user_id = g.child_id and a.status = 'completed' and a.day = private.today(g.child_id)),
    (select count(distinct x.earned_on)::integer from public.xp_ledger x
      where x.user_id = g.child_id and x.earned_on > private.today(g.child_id) - 7)
  from public.guardian_links g
  join public.profiles p on p.user_id = g.child_id
  join auth.users u on u.id = g.child_id
  where g.guardian_id = auth.uid()
  order by g.created_at;
$$;

create function public.get_my_guardian() returns table (guardian_name text)
language sql stable security definer set search_path = '' as $$
  select coalesce(p.display_name, 'Wali')
  from public.guardian_links g join public.profiles p on p.user_id = g.guardian_id
  where g.child_id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Fungsi untuk aplikasi: misi dan XP
-- ---------------------------------------------------------------------------

create function public.get_today_missions() returns table (
  id uuid, template_id text, title text, description text, benefit text,
  category text, minutes integer, xp integer, status text)
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_day date := private.today(v_user);
  v_template text;
begin
  -- Mencegah dua permintaan bersamaan membuat enam misi.
  perform pg_advisory_xact_lock(hashtextextended('missions:' || v_user::text, 0));

  if not exists (select 1 from public.mission_assignments a where a.user_id = v_user and a.day = v_day) then
    for i in 1..3 loop
      v_template := private.pick_template(v_user, v_day);
      exit when v_template is null;
      insert into public.mission_assignments (user_id, template_id, day, position)
        values (v_user, v_template, v_day, i);
    end loop;
  end if;

  return query
    select a.id, t.id, t.title, t.description, t.benefit, t.category, t.minutes, r.xp, a.status
    from public.mission_assignments a
    join public.mission_templates t on t.id = a.template_id
    join public.xp_rules r on r.kind = t.xp_rule
    where a.user_id = v_user and a.day = v_day and a.status <> 'swapped'
    order by a.position;
end $$;

-- p_done = false membatalkan centang yang tidak sengaja, hanya di hari yang sama.
create function public.set_mission_done(p_assignment uuid, p_done boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_day date := private.today(v_user);
  v_xp integer;
begin
  select r.xp into v_xp
    from public.mission_assignments a
    join public.mission_templates t on t.id = a.template_id
    join public.xp_rules r on r.kind = t.xp_rule
    where a.id = p_assignment and a.user_id = v_user and a.day = v_day and a.status <> 'swapped'
    for update of a;
  if v_xp is null then
    raise exception 'mission_not_available' using errcode = 'P0001';
  end if;

  if p_done then
    update public.mission_assignments set status = 'completed', completed_at = coalesce(completed_at, now())
      where id = p_assignment;
    insert into public.xp_ledger (user_id, source, xp, earned_on)
      values (v_user, 'mission:' || p_assignment, v_xp, v_day)
      on conflict (user_id, source) do nothing;
  else
    update public.mission_assignments set status = 'assigned', completed_at = null where id = p_assignment;
    delete from public.xp_ledger where user_id = v_user and source = 'mission:' || p_assignment;
  end if;
end $$;

create function public.swap_mission(p_assignment uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_day date := private.today(v_user);
  v_position smallint;
  v_template text;
  v_new uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('missions:' || v_user::text, 0));

  select position into v_position from public.mission_assignments
    where id = p_assignment and user_id = v_user and day = v_day and status = 'assigned' for update;
  if v_position is null then
    raise exception 'mission_not_available' using errcode = 'P0001';
  end if;

  v_template := private.pick_template(v_user, v_day);
  if v_template is null then
    raise exception 'no_replacement' using errcode = 'P0001';
  end if;

  update public.mission_assignments set status = 'swapped' where id = p_assignment;
  insert into public.mission_assignments (user_id, template_id, day, position)
    values (v_user, v_template, v_day, v_position) returning id into v_new;
  return v_new;
end $$;

-- Boleh mencatat banyak kebaikan, tetapi XP hanya diberikan sekali per hari
-- supaya mencatat tidak berubah menjadi mengejar angka.
create function public.add_initiative(
  p_title text, p_category text, p_note text, p_happened_on date, p_is_shared boolean
) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_day date := private.today(v_user);
  v_xp integer;
begin
  if p_happened_on is null or p_happened_on > v_day or p_happened_on < v_day - 7 then
    raise exception 'date_out_of_range' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('initiative:' || v_user::text, 0));
  if (select count(*) from public.initiative_logs
      where user_id = v_user and created_at > now() - interval '1 day') >= 20 then
    raise exception 'daily_limit' using errcode = 'P0001';
  end if;

  insert into public.initiative_logs (user_id, title, category, note, happened_on, is_shared)
    values (v_user, btrim(p_title), p_category, nullif(btrim(p_note), ''), p_happened_on, coalesce(p_is_shared, false));

  insert into public.xp_ledger (user_id, source, xp, earned_on)
    select v_user, 'initiative:' || v_day, r.xp, v_day from public.xp_rules r where r.kind = 'initiative'
    on conflict (user_id, source) do nothing
    returning xp into v_xp;
  return coalesce(v_xp, 0);
end $$;

create function public.get_journey() returns table (total_xp integer, today date, active_dates date[])
language sql stable security definer set search_path = '' as $$
  select
    coalesce((select sum(xp)::integer from public.xp_ledger where user_id = auth.uid()), 0),
    private.today(auth.uid()),
    coalesce((select array_agg(distinct earned_on) from public.xp_ledger
      where user_id = auth.uid() and earned_on > private.today(auth.uid()) - 7), '{}');
$$;

-- Menghapus akun beserta seluruh datanya. Aplikasi meminta kata sandi lebih dulu.
create function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function
  public.create_guardian_code(), public.get_guardian_code(), public.preview_guardian_code(text),
  public.approve_guardian_code(text, text), public.withdraw_guardian_consent(uuid), public.list_my_children(),
  public.get_my_guardian(), public.get_today_missions(), public.set_mission_done(uuid, boolean),
  public.swap_mission(uuid), public.add_initiative(text, text, text, date, boolean), public.get_journey(),
  public.delete_my_account()
  from public, anon;
grant execute on function
  public.create_guardian_code(), public.get_guardian_code(), public.preview_guardian_code(text),
  public.approve_guardian_code(text, text), public.withdraw_guardian_consent(uuid), public.list_my_children(),
  public.get_my_guardian(), public.get_today_missions(), public.set_mission_done(uuid, boolean),
  public.swap_mission(uuid), public.add_initiative(text, text, text, date, boolean), public.get_journey(),
  public.delete_my_account()
  to authenticated;
