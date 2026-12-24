-- Pengalaman per usia: kelompok Lansia, peran dan tujuan opsional, aksesibilitas,
-- ganti kelompok usia, dan misi yang lebih pas untuk tiap usia.
--
-- Data lama tidak diubah. Pengguna 18+ yang sudah terdaftar tetap 'adult' sampai memilih sendiri 'senior'.

-- ---------------------------------------------------------------------------
-- Kolom baru
-- ---------------------------------------------------------------------------

alter table public.profiles
  drop constraint profiles_age_group_check,
  drop constraint profiles_mode_check,
  drop constraint profiles_check,
  drop constraint profiles_check1,
  add constraint profiles_age_group_check check (age_group in ('under_13', 'teen', 'adult', 'senior')),
  add constraint profiles_mode_check check (mode in
    ('individual', 'child', 'guardian', 'student', 'santri', 'university', 'worker', 'educator')),
  -- Aturan yang sama ada di validateModeForAge (src/features/profile/options.ts).
  add constraint profiles_mode_age_check check (case mode
    when 'child' then age_group in ('under_13', 'teen')
    when 'guardian' then age_group in ('adult', 'senior')
    when 'educator' then age_group in ('adult', 'senior')
    when 'university' then age_group <> 'under_13'
    when 'worker' then age_group <> 'under_13'
    else true end);

-- Peran tidak memberi hak akses apa pun, jadi boleh diganti sendiri. Kelompok usia tetap tidak.
grant update (mode) on public.profiles to authenticated;

alter table public.user_preferences
  -- null = belum pernah ditanya, '{}' = dilewati.
  add column goals text[] check (goals <@ '{bakti,akhlak,ibadah,keluarga,tantangan}'::text[] and cardinality(goals) <= 5),
  -- null = mengikuti bawaan kelompok usia.
  add column text_size text check (text_size in ('normal', 'large', 'xlarge')),
  add column motion text check (motion in ('normal', 'minimal', 'reduced'));

-- ---------------------------------------------------------------------------
-- Siapa yang dianggap dewasa
-- ---------------------------------------------------------------------------

create function private.is_grown_up(p_age_group text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(p_age_group in ('adult', 'senior'), false);
$$;
revoke all on function private.is_grown_up(text) from public;

create or replace function private.is_active(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = p_user
      and (private.is_grown_up(p.age_group)
        or exists (select 1 from public.guardian_links g where g.child_id = p.user_id))
  );
$$;

create or replace function public.create_guardian_code() returns table (code text, expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  -- Tanpa huruf dan angka yang mirip (0/O, 1/I/L).
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code text := '';
begin
  if not exists (select 1 from public.profiles p where p.user_id = v_user and not private.is_grown_up(p.age_group))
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

create or replace function public.preview_guardian_code(p_code text) returns table (child_name text, age_group text)
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  if not exists (select 1 from public.profiles p where p.user_id = v_user and private.is_grown_up(p.age_group)) then
    raise exception 'guardian_must_be_adult' using errcode = 'P0001';
  end if;
  return query
    select coalesce(u.raw_user_meta_data ->> 'full_name', 'Tanpa nama'), p.age_group
    from public.guardian_invites g
    join public.profiles p on p.user_id = g.child_id
    join auth.users u on u.id = g.child_id
    where g.code = p_code and g.expires_at > now();
end $$;

create or replace function public.approve_guardian_code(p_code text, p_consent_version text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_age text;
  v_child uuid;
begin
  -- Baris dikunci supaya usia wali tidak bisa berganti di tengah persetujuan.
  select p.age_group into v_age from public.profiles p where p.user_id = v_user for update;
  if not private.is_grown_up(v_age) then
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

-- ---------------------------------------------------------------------------
-- Ganti kelompok usia
-- ---------------------------------------------------------------------------

-- Dipakai dua fungsi di bawah. XP, riwayat, catatan, dan pengaturan tidak tersentuh.
create function private.apply_age_group(p_user uuid, p_age_group text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('missions:' || p_user::text, 0));
  update public.profiles set
    age_group = p_age_group,
    -- Peran yang tidak cocok dengan usia baru kembali ke pilihan umum.
    mode = case
      when mode = 'child' and private.is_grown_up(p_age_group) then 'individual'
      when mode in ('guardian', 'educator') and not private.is_grown_up(p_age_group) then 'individual'
      when mode in ('university', 'worker') and p_age_group = 'under_13' then 'individual'
      else mode end
    where user_id = p_user;
  -- Misi hari ini yang belum dikerjakan dipilih ulang. Yang sudah selesai tetap ada.
  delete from public.mission_assignments
    where user_id = p_user and day = private.today(p_user) and status = 'assigned';
end $$;
revoke all on function private.apply_age_group(uuid, text) from public;

-- Mengganti usia akun sendiri. Akun anak tidak bisa memakai ini untuk melewati persetujuan wali.
create function public.set_my_age_group(p_age_group text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_age text;
begin
  select p.age_group into v_age from public.profiles p where p.user_id = v_user for update;
  if v_age is null then
    raise exception 'account_not_active' using errcode = 'P0001';
  end if;
  if v_age = p_age_group then return; end if;

  if not private.is_grown_up(v_age) and (private.is_grown_up(p_age_group)
    or exists (select 1 from public.guardian_links g where g.child_id = v_user)) then
    raise exception 'guardian_required' using errcode = 'P0001';
  end if;
  -- Akun di bawah 18 tahun tidak boleh menjadi wali.
  if not private.is_grown_up(p_age_group)
    and exists (select 1 from public.guardian_links g where g.guardian_id = v_user) then
    raise exception 'has_children' using errcode = 'P0001';
  end if;

  perform private.apply_age_group(v_user, p_age_group);
end $$;

alter table public.consent_records
  drop constraint consent_records_action_check,
  -- 'released' = wali menyatakan anak sudah berusia 18 tahun ke atas.
  add constraint consent_records_action_check check (action in ('granted', 'withdrawn', 'released'));

-- Mengganti usia anak. Hanya wali yang terhubung.
create function public.set_child_age_group(p_child uuid, p_age_group text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  perform 1 from public.guardian_links where child_id = p_child and guardian_id = v_user for update;
  if not found then
    raise exception 'not_guardian' using errcode = 'P0001';
  end if;
  if p_age_group is null or p_age_group not in ('under_13', 'teen', 'adult') then
    raise exception 'age_invalid' using errcode = 'P0001';
  end if;

  perform private.apply_age_group(p_child, p_age_group);
  -- Akun dewasa berdiri sendiri, jadi wali tidak lagi melihat ringkasan dan catatannya.
  if p_age_group = 'adult' then
    delete from public.guardian_links where child_id = p_child;
    insert into public.consent_records (child_id, guardian_id, action, consent_version)
      select p_child, v_user, 'released', c.consent_version
      from public.consent_records c where c.child_id = p_child and c.action = 'granted'
      order by c.id desc limit 1;
  end if;
end $$;

-- Ditambah kelompok usia, supaya wali bisa melihat dan memperbaruinya.
drop function public.list_my_children();
create function public.list_my_children() returns table (
  child_id uuid, child_name text, avatar text, age_group text, completed_today integer, active_days integer)
language sql stable security definer set search_path = '' as $$
  select g.child_id,
    coalesce(p.display_name, u.raw_user_meta_data ->> 'full_name', 'Tanpa nama'),
    p.avatar,
    p.age_group,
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

revoke all on function public.set_my_age_group(text), public.set_child_age_group(uuid, text), public.list_my_children()
  from public, anon;
grant execute on function public.set_my_age_group(text), public.set_child_age_group(uuid, text), public.list_my_children()
  to authenticated;

-- ---------------------------------------------------------------------------
-- Pemilihan misi
-- ---------------------------------------------------------------------------

-- Misi yang cocok dengan usia, kondisi keluarga, dan pilihan konten.
create function private.suitable_templates(p_user uuid) returns setof public.mission_templates
language sql stable security definer set search_path = '' as $$
  select t.*
  from public.mission_templates t
  join public.profiles p on p.user_id = p_user
  left join public.user_preferences pref on pref.user_id = p_user
  where t.is_active
    and p.age_group = any (t.age_groups)
    and (t.content = 'universal' or t.content = coalesce(pref.content, 'islamic'))
    and coalesce(pref.family_context, 'unspecified') = any (t.family_contexts)
    -- Lansia yang tidak menjawab keadaan keluarganya hanya menerima misi yang juga pas
    -- jika orang tuanya sudah wafat.
    and (p.age_group <> 'senior' or coalesce(pref.family_context, 'unspecified') <> 'unspecified'
      or 'passed' = any (t.family_contexts));
$$;

-- Kategori misi yang didahulukan untuk tujuan pilihan pengguna.
create function private.goal_categories(p_goals text[]) returns text[]
language sql immutable set search_path = '' as $$
  select coalesce(array_agg(distinct g.category), '{}') from (values
    ('bakti', 'adab'), ('bakti', 'membantu'), ('bakti', 'mendoakan'), ('bakti', 'empati'),
    ('akhlak', 'adab'), ('akhlak', 'lisan'), ('akhlak', 'tanggung-jawab'),
    ('ibadah', 'mendoakan'),
    ('keluarga', 'kebersamaan'), ('keluarga', 'empati'), ('keluarga', 'membantu')
  ) as g (goal, category) where g.goal = any (p_goals);
$$;

create or replace function private.pick_template(p_user uuid, p_day date) returns text
language sql volatile security definer set search_path = '' as $$
  select t.id
  from private.suitable_templates(p_user) t
  left join public.user_preferences pref on pref.user_id = p_user
  where not exists (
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
    -- Acak berbobot: misi khusus usia ini dan yang sesuai tujuan pengguna tiga kali lebih sering terpilih.
    -ln(1 - random()) / (1
      + case when cardinality(t.age_groups) = 1 then 2 else 0 end
      + case when t.category = any (private.goal_categories(pref.goals)) then 2 else 0 end)
  limit 1;
$$;

create or replace function private.pick_challenge_template(p_user uuid, p_run uuid) returns text
language sql volatile security definer set search_path = '' as $$
  select t.id from private.suitable_templates(p_user) t
  order by
    (select count(*) from public.challenge_days d where d.run_id = p_run and d.template_id = t.id),
    random()
  limit 1;
$$;

create or replace function public.get_today_missions() returns table (
  id uuid, template_id text, title text, description text, benefit text,
  category text, minutes integer, xp integer, status text)
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_day date := private.today(v_user);
  v_template text;
  -- Lansia mendapat dua misi supaya layarnya lebih ringkas. Angka yang sama ada di
  -- src/features/personalization/config.ts.
  v_count integer := (select case p.age_group when 'senior' then 2 else 3 end
    from public.profiles p where p.user_id = v_user);
begin
  -- Mencegah dua permintaan bersamaan membuat misi ganda.
  perform pg_advisory_xact_lock(hashtextextended('missions:' || v_user::text, 0));

  -- Mengisi tempat yang kosong, juga setelah kelompok usia berganti di tengah hari.
  for i in 1..v_count loop
    continue when exists (select 1 from public.mission_assignments a
      where a.user_id = v_user and a.day = v_day and a.position = i and a.status <> 'swapped');
    v_template := private.pick_template(v_user, v_day);
    exit when v_template is null;
    insert into public.mission_assignments (user_id, template_id, day, position)
      values (v_user, v_template, v_day, i);
  end loop;

  return query
    select a.id, t.id, t.title, t.description, t.benefit, t.category, t.minutes, r.xp, a.status
    from public.mission_assignments a
    join public.mission_templates t on t.id = a.template_id
    join public.xp_rules r on r.kind = t.xp_rule
    where a.user_id = v_user and a.day = v_day and a.status <> 'swapped'
    order by a.position;
end $$;

revoke all on function private.suitable_templates(uuid), private.goal_categories(text[]) from public;

-- ---------------------------------------------------------------------------
-- Katalog misi
-- ---------------------------------------------------------------------------

alter table public.mission_templates alter column age_groups set default '{under_13,teen,adult,senior}';

-- Misi lama yang juga pas untuk Lansia. Kondisi keluarganya tetap mengikuti family_contexts.
update public.mission_templates set age_groups = age_groups || '{senior}'::text[]
  where id in ('doakan-orang-tua', 'ucapkan-terima-kasih', 'tanya-kabar', 'bicara-lembut', 'makan-bersama',
    'dengar-cerita', 'telepon-orang-tua', 'cek-kesehatan', 'sambung-kerabat', 'lanjutkan-kebaikan',
    'tulis-kenangan', 'sedekah-kecil');

-- Teks umum, tanpa kutipan ayat atau hadis.
insert into public.mission_templates
  (id, title, description, benefit, category, xp_rule, minutes, content, age_groups, family_contexts) values
  -- Anak
  ('rapikan-mainan', 'Rapikan mainan', 'Kumpulkan mainanmu, lalu simpan di tempatnya.', 'Rumah jadi rapi dan mainanmu tidak hilang.', 'kemandirian', 'simple', 10, 'universal', '{under_13}', '{together,apart,passed,unspecified}'),
  ('ucap-salam', 'Ucapkan salam', 'Ucapkan salam saat masuk rumah dan saat bertemu keluargamu.', 'Salam membuat orang di rumah merasa disapa.', 'adab', 'simple', 5, 'islamic', '{under_13}', '{together,apart,passed,unspecified}'),
  ('minta-izin-dulu', 'Minta izin dulu', 'Sebelum memakai barang orang lain, tanya dulu: “Boleh aku pinjam?”', 'Minta izin berarti menghargai milik orang lain.', 'adab', 'simple', 5, 'universal', '{under_13}', '{together,apart,passed,unspecified}'),
  ('kata-baik', 'Pakai kata yang baik', 'Hari ini, pakai kata “tolong” dan “terima kasih” saat berbicara.', 'Kata yang baik membuat orang lain senang.', 'lisan', 'simple', 5, 'universal', '{under_13}', '{together,apart,passed,unspecified}'),
  ('bantu-siapkan-meja', 'Bantu siapkan meja makan', 'Bawa piring atau sendok ke meja sebelum makan bersama.', 'Pekerjaan rumah terasa ringan kalau dikerjakan bersama.', 'membantu', 'simple', 10, 'universal', '{under_13}', '{together,unspecified}'),
  -- Remaja
  ('jaga-lisan', 'Jaga lisan', 'Tahan satu kata kasar atau keluhan hari ini. Ganti dengan diam atau kalimat yang tenang.', 'Kamu belajar mengendalikan diri saat sedang kesal.', 'lisan', 'medium', 5, 'universal', '{teen}', '{together,apart,passed,unspecified}'),
  ('seimbangkan-waktu', 'Bagi waktu belajar dan keluarga', 'Selesaikan belajarmu, lalu sisihkan 15 menit untuk mengobrol dengan keluarga tanpa HP.', 'Belajar tetap jalan dan hubungan di rumah tetap dekat.', 'kebersamaan', 'medium', 15, 'universal', '{teen}', '{together,apart,passed,unspecified}'),
  ('siapkan-besok', 'Siapkan keperluan besok', 'Siapkan pakaian, buku, dan perlengkapanmu untuk besok tanpa diingatkan.', 'Pagi hari jadi lebih tenang untuk semua orang di rumah.', 'kemandirian', 'simple', 10, 'universal', '{teen}', '{together,apart,passed,unspecified}'),
  -- Dewasa
  ('luangkan-waktu', 'Luangkan waktu bersama', 'Pilih satu waktu hari ini untuk menemani orang tuamu, meski hanya minum teh bersama.', 'Kehadiranmu sering lebih berarti daripada hadiah.', 'kebersamaan', 'medium', 30, 'universal', '{adult}', '{together,unspecified}'),
  ('dengar-dengan-sabar', 'Dengarkan dengan sabar', 'Dengarkan cerita orang tuamu tanpa memotong, walau pernah kamu dengar.', 'Mereka merasa dihargai dan ditemani.', 'empati', 'simple', 15, 'universal', '{adult,senior}', '{together,apart}'),
  ('rencanakan-kunjungan', 'Rencanakan kunjungan', 'Pilih tanggal yang memungkinkan untuk pulang, lalu kabari orang tuamu.', 'Rencana yang jelas memberi mereka sesuatu untuk dinantikan.', 'kebersamaan', 'medium', 15, 'universal', '{adult}', '{apart}'),
  ('doakan-keluarga', 'Doakan keluarga', 'Luangkan waktu sejenak untuk mendoakan keluargamu, dengan bahasamu sendiri.', 'Mendoakan membuat kita ingat pada orang yang kita sayangi.', 'mendoakan', 'simple', 5, 'islamic', '{adult,senior}', '{together,apart,passed,unspecified}'),
  -- Lansia
  ('jaga-silaturahmi', 'Jaga silaturahmi', 'Sapa atau telepon satu saudara, tetangga, atau sahabat lama.', 'Kabar singkat menjaga hubungan tetap hangat.', 'kebersamaan', 'medium', 10, 'universal', '{senior}', '{together,apart,passed,unspecified}'),
  ('hubungi-keluarga', 'Hubungi keluarga', 'Telepon anak, cucu, atau saudara, lalu tanyakan harinya.', 'Mendengar suara keluarga menghangatkan hati.', 'empati', 'simple', 10, 'universal', '{senior}', '{together,apart,passed,unspecified}'),
  ('bagikan-cerita', 'Bagikan satu cerita baik', 'Ceritakan satu pengalaman berharga kepada keluarga atau orang di sekitar.', 'Pengalaman yang dibagikan bisa menjadi bekal bagi yang lebih muda.', 'kebersamaan', 'simple', 15, 'universal', '{senior}', '{together,apart,passed,unspecified}'),
  ('terima-kasih-keluarga', 'Ucapkan terima kasih', 'Sampaikan terima kasih kepada seseorang yang membantu hari ini.', 'Ucapan yang tulus membuat orang lain merasa dihargai.', 'lisan', 'simple', 5, 'universal', '{senior}', '{together,apart,passed,unspecified}'),
  ('syukuri-hal-baik', 'Syukuri satu hal baik', 'Ingat satu hal baik yang terjadi hari ini, lalu ceritakan atau tuliskan.', 'Mengingat hal baik membuat hari terasa lebih ringan.', 'empati', 'simple', 5, 'universal', '{senior}', '{together,apart,passed,unspecified}'),
  ('baca-quran-semampunya', 'Baca Al-Qur’an semampunya', 'Baca beberapa ayat hari ini. Tidak perlu terburu-buru.', 'Sedikit demi sedikit lebih mudah menjadi kebiasaan.', 'kemandirian', 'simple', 10, 'islamic', '{senior}', '{together,apart,passed,unspecified}');
