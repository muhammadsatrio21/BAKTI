-- Kelas dan Sedekah, dengan satu sistem pembayaran manual untuk keduanya.
--
-- Prinsip:
-- 1. Harga, status, dan mode simulasi ditentukan database. Browser hanya mengirim pilihan dan jumlahnya.
-- 2. Selama `programs.accepts_payments` false atau rekeningnya belum dikonfirmasi, pesanan adalah SIMULASI
--    dan rekening tidak pernah dikirim ke browser.
-- 3. Pembayaran hanya bisa dinyatakan berhasil lewat private.review_order(), yang tidak terbuka untuk aplikasi.
--    Pengelola menjalankannya di SQL Editor Supabase setelah mencocokkan uang yang masuk.
-- 4. Hanya akun 18 tahun ke atas yang bisa membuat pesanan.

-- ---------------------------------------------------------------------------
-- Katalog. Diubah di Table Editor Supabase, bukan dari aplikasi.
-- ---------------------------------------------------------------------------

create table public.organizers (
  id text primary key check (id ~ '^[a-z0-9-]{2,60}$'),
  name text not null
);

create table public.programs (
  id text primary key check (id ~ '^[a-z0-9-]{2,60}$'),
  organizer_id text not null references public.organizers (id),
  kind text not null check (kind in ('class', 'charity')),
  category text check (category in ('parenting', 'akhlak', 'tahfizh', 'keluarga', 'pengembangan-diri', 'kemandirian')),
  title text not null,
  summary text not null,
  description text not null,
  position smallint not null default 0,
  is_published boolean not null default false,
  -- Nyalakan hanya setelah pengelola mengonfirmasi nominal, rekening, dan cara verifikasinya.
  accepts_payments boolean not null default false,
  check ((kind = 'class') = (category is not null)),
  unique (id, kind)
);
create index programs_organizer_idx on public.programs (organizer_id);

create table public.program_options (
  id text primary key check (id ~ '^[a-z0-9-]{2,60}$'),
  program_id text not null references public.programs (id) on delete cascade,
  title text not null,
  description text not null,
  -- Rupiah utuh, tanpa pecahan.
  price integer not null check (price between 1000 and 100000000),
  unit text not null,
  max_quantity integer not null default 100 check (max_quantity between 1 and 1000),
  image text,
  position smallint not null default 0,
  is_available boolean not null default true,
  unique (id, program_id)
);
create index program_options_program_idx on public.program_options (program_id);

create table public.program_posters (
  program_id text not null references public.programs (id) on delete cascade,
  position smallint not null,
  title text not null,
  -- Uraian singkat isi poster, untuk pembaca layar.
  alt text not null,
  src text not null,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  primary key (program_id, position)
);

create table public.class_sessions (
  program_id text not null references public.programs (id) on delete cascade,
  position smallint not null,
  topics text[] not null,
  speaker text not null,
  speaker_role text not null,
  -- Kosong berarti "Jadwal menyusul".
  starts_at timestamptz,
  primary key (program_id, position)
);

-- Tautan masuk kelas. Hanya terbaca lewat get_class_access() oleh peserta yang pembayarannya sudah berhasil.
create table public.class_access (
  program_id text not null,
  position smallint not null,
  url text not null check (url ~ '^https://'),
  primary key (program_id, position),
  foreign key (program_id, position) references public.class_sessions (program_id, position) on delete cascade
);

-- Rekening dan QRIS resmi. Baris yang belum dikonfirmasi tidak terbaca oleh aplikasi.
create table public.payment_accounts (
  organizer_id text not null references public.organizers (id) on delete cascade,
  method text not null check (method in ('qris', 'bank_transfer')),
  holder text not null,
  bank_name text,
  account_number text check (account_number ~ '^[0-9]{6,20}$'),
  -- Gambar QRIS asli dari pengelola, di folder public/assets.
  qris_image text check (qris_image ~ '^/assets/'),
  confirmed_at timestamptz,
  primary key (organizer_id, method),
  check (confirmed_at is null
    or (method = 'qris' and qris_image is not null)
    or (method = 'bank_transfer' and bank_name is not null and account_number is not null))
);

-- Diisi pengelola setelah penyaluran benar-benar terjadi.
create table public.distribution_reports (
  id bigint generated always as identity primary key,
  program_id text not null references public.programs (id) on delete cascade,
  distributed_on date not null,
  recipient text not null,
  mushaf_count integer not null default 0 check (mushaf_count >= 0),
  book_count integer not null default 0 check (book_count >= 0),
  package_count integer not null default 0 check (package_count >= 0),
  note text,
  created_at timestamptz not null default now()
);
create index distribution_reports_program_idx on public.distribution_reports (program_id, distributed_on desc);

-- ---------------------------------------------------------------------------
-- Pesanan
-- ---------------------------------------------------------------------------

create table public.orders (
  id uuid primary key,
  -- Nomor pendek untuk dicocokkan dengan pengelola.
  code text not null unique default 'BH-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  program_id text not null,
  kind text not null,
  option_id text not null,
  quantity integer not null check (quantity between 1 and 1000),
  -- Harga saat pesanan dibuat, supaya perubahan katalog tidak mengubah pesanan lama.
  unit_price integer not null check (unit_price > 0),
  total bigint not null generated always as (quantity::bigint * unit_price) stored,
  dedication text not null default 'none' check (dedication in ('none', 'self', 'father', 'mother', 'parents', 'other')),
  dedication_name text check (char_length(dedication_name) between 2 and 100),
  method text not null check (method in ('qris', 'bank_transfer')),
  status text not null default 'pending_payment' check (status in
    ('pending_payment', 'proof_submitted', 'under_review', 'verified', 'rejected', 'cancelled')),
  is_simulation boolean not null,
  -- Alasan dari pengelola saat bukti perlu diperbaiki.
  review_note text check (char_length(review_note) <= 300),
  -- Penyaluran terpisah dari pembayaran, dan hanya untuk sedekah.
  distribution text check (distribution in ('awaiting_distribution', 'distributed')),
  distributed_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (program_id, kind) references public.programs (id, kind),
  foreign key (option_id, program_id) references public.program_options (id, program_id),
  check ((dedication = 'other') = (dedication_name is not null)),
  check (kind = 'charity' or dedication = 'none'),
  check (distribution is null or (kind = 'charity' and status = 'verified' and not is_simulation)),
  check ((distribution = 'distributed') = (distributed_on is not null))
);
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_program_idx on public.orders (program_id, kind);
create index orders_option_idx on public.orders (option_id, program_id);
-- Satu kelas cukup didaftar sekali.
create unique index orders_one_class_idx on public.orders (user_id, program_id)
  where kind = 'class' and status <> 'cancelled';

create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status text not null,
  created_at timestamptz not null default now()
);
create index order_events_order_idx on public.order_events (order_id, id);

create table public.payment_proofs (
  id uuid primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  path text not null unique,
  mime text not null check (mime in ('image/webp', 'image/jpeg')),
  size_bytes integer check (size_bytes > 0),
  -- Kosong selama berkasnya belum selesai diunggah dan diperiksa.
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);
create index payment_proofs_order_idx on public.payment_proofs (order_id);
create index payment_proofs_user_idx on public.payment_proofs (user_id);

create trigger limit_orders before insert on public.orders
  for each row execute function private.limit_rows('500');

-- Setiap perubahan status tercatat sendiri, dari mana pun asalnya.
create function private.log_order_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status <> old.status then
    insert into public.order_events (order_id, status) values (new.id, new.status);
  end if;
  if tg_op = 'UPDATE' and new.distribution = 'distributed' and old.distribution is distinct from 'distributed' then
    insert into public.order_events (order_id, status) values (new.id, 'distributed');
  end if;
  return null;
end $$;
create trigger log_order_status after insert or update on public.orders
  for each row execute function private.log_order_status();

-- ---------------------------------------------------------------------------
-- Hak akses
-- ---------------------------------------------------------------------------

alter table public.organizers enable row level security;
alter table public.programs enable row level security;
alter table public.program_options enable row level security;
alter table public.program_posters enable row level security;
alter table public.class_sessions enable row level security;
alter table public.class_access enable row level security;
alter table public.payment_accounts enable row level security;
alter table public.distribution_reports enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;
alter table public.payment_proofs enable row level security;

revoke all on public.organizers, public.programs, public.program_options, public.program_posters, public.class_sessions,
  public.class_access, public.payment_accounts, public.distribution_reports, public.orders, public.order_events,
  public.payment_proofs from anon, authenticated;

-- Aplikasi hanya membaca. class_access sengaja tanpa izin sama sekali.
grant select on public.organizers, public.programs, public.program_options, public.program_posters, public.class_sessions,
  public.payment_accounts, public.distribution_reports, public.orders, public.order_events to authenticated;
grant select, delete on public.payment_proofs to authenticated;

create policy "Baca penyelenggara" on public.organizers for select to authenticated using (true);
-- Program yang sudah ditutup tetap terbaca oleh orang yang pernah memesannya, supaya riwayatnya utuh.
create policy "Baca program terbit atau yang pernah dipesan" on public.programs for select to authenticated
  using (is_published or exists (select 1 from public.orders o where o.program_id = programs.id and o.user_id = (select auth.uid())));
create policy "Baca pilihan program" on public.program_options for select to authenticated
  using (exists (select 1 from public.programs p where p.id = program_id));
create policy "Baca poster program" on public.program_posters for select to authenticated
  using (exists (select 1 from public.programs p where p.id = program_id));
create policy "Baca sesi kelas" on public.class_sessions for select to authenticated
  using (exists (select 1 from public.programs p where p.id = program_id));
create policy "Baca laporan penyaluran" on public.distribution_reports for select to authenticated
  using (exists (select 1 from public.programs p where p.id = program_id));

-- Rekening hanya terbaca oleh orang yang sedang membayar pesanan sungguhan kepada penyelenggara itu.
create policy "Baca rekening untuk pesanan sendiri" on public.payment_accounts for select to authenticated
  using (confirmed_at is not null and exists (
    select 1 from public.orders o join public.programs p on p.id = o.program_id
    where o.user_id = (select auth.uid()) and not o.is_simulation and o.method = payment_accounts.method
      and o.status in ('pending_payment', 'rejected') and p.organizer_id = payment_accounts.organizer_id));

create policy "Baca pesanan sendiri" on public.orders for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Baca riwayat pesanan sendiri" on public.order_events for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));
create policy "Baca bukti sendiri" on public.payment_proofs for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
-- Bukti yang sudah dikirim tidak bisa ditarik.
create policy "Buang unggahan yang gagal" on public.payment_proofs for delete to authenticated
  using (user_id = (select auth.uid()) and submitted_at is null);

-- ---------------------------------------------------------------------------
-- Fungsi untuk aplikasi
-- ---------------------------------------------------------------------------

create function private.require_payer() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  if not exists (select 1 from public.profiles p where p.user_id = v_user and private.is_grown_up(p.age_group)) then
    raise exception 'order_needs_adult' using errcode = 'P0001';
  end if;
  return v_user;
end $$;

-- Membuat pesanan, atau mengubah pesanan sendiri yang belum dibayar. p_id dibuat browser satu kali,
-- jadi tombol yang tertekan dua kali tidak menghasilkan dua pesanan.
create function public.save_order(p_id uuid, p_option text, p_quantity integer, p_dedication text,
  p_dedication_name text, p_method text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_payer();
  v_option public.program_options;
  v_program public.programs;
  v_is_simulation boolean;
  v_name text := case when p_dedication = 'other' then nullif(btrim(regexp_replace(p_dedication_name, '\s+', ' ', 'g')), '') end;
begin
  select * into v_option from public.program_options where id = p_option and is_available;
  select * into v_program from public.programs where id = v_option.program_id and is_published;
  if v_program.id is null then raise exception 'option_missing' using errcode = 'P0001'; end if;
  if p_quantity is null or p_quantity not between 1 and v_option.max_quantity then
    raise exception 'order_quantity' using errcode = 'P0001';
  end if;
  if p_dedication = 'other' and (v_name is null or char_length(v_name) not between 2 and 100) then
    raise exception 'order_dedication' using errcode = 'P0001';
  end if;

  v_is_simulation := not (v_program.accepts_payments and exists (
    select 1 from public.payment_accounts a
    where a.organizer_id = v_program.organizer_id and a.method = p_method and a.confirmed_at is not null));

  -- Permintaan dari akun yang sama diproses bergantian.
  perform 1 from public.profiles where user_id = v_user for update;

  update public.orders set program_id = v_program.id, kind = v_program.kind, option_id = v_option.id,
      quantity = p_quantity, unit_price = v_option.price, dedication = p_dedication, dedication_name = v_name,
      method = p_method, is_simulation = v_is_simulation, updated_at = now()
    where id = p_id and user_id = v_user and status = 'pending_payment';
  if found then return; end if;
  if exists (select 1 from public.orders where id = p_id) then
    raise exception 'order_locked' using errcode = 'P0001';
  end if;

  if v_program.kind = 'class' and exists (select 1 from public.orders
    where user_id = v_user and program_id = v_program.id and status <> 'cancelled') then
    raise exception 'already_enrolled' using errcode = 'P0001';
  end if;
  if (select count(*) from public.orders where user_id = v_user and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'order_limit' using errcode = 'P0001';
  end if;
  insert into public.orders (id, user_id, program_id, kind, option_id, quantity, unit_price, dedication, dedication_name,
      method, is_simulation)
    values (p_id, v_user, v_program.id, v_program.kind, v_option.id, p_quantity, v_option.price, p_dedication, v_name,
      p_method, v_is_simulation);
end $$;

create function public.cancel_order(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  -- Bukti sungguhan yang sedang diperiksa tidak bisa dibatalkan sepihak, karena uangnya mungkin sudah dikirim.
  update public.orders set status = 'cancelled', updated_at = now()
    where id = p_id and user_id = v_user and status <> 'cancelled'
      and (is_simulation or status = 'pending_payment');
  if not found then raise exception 'order_locked' using errcode = 'P0001'; end if;
end $$;

-- Langkah pertama mengunggah bukti: mencatat lokasi berkasnya.
create function public.create_payment_proof(p_id uuid, p_order uuid, p_mime text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_payer();
  v_path text := v_user || '/' || p_order || '/' || p_id || case p_mime when 'image/webp' then '.webp' else '.jpg' end;
begin
  perform 1 from public.orders where id = p_order and user_id = v_user and status in ('pending_payment', 'rejected') for update;
  if not found then raise exception 'order_locked' using errcode = 'P0001'; end if;
  if (select count(*) from public.payment_proofs where order_id = p_order) >= 10 then
    raise exception 'proof_limit' using errcode = 'P0001';
  end if;
  insert into public.payment_proofs (id, order_id, user_id, path, mime) values (p_id, p_order, v_user, v_path, p_mime);
  return v_path;
end $$;

-- Langkah terakhir: berkasnya harus benar-benar sampai. Statusnya menjadi "sedang diverifikasi", BUKAN berhasil.
create function public.submit_payment_proof(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_payer();
  v_order uuid;
begin
  select order_id into v_order from public.payment_proofs where id = p_id and user_id = v_user and submitted_at is null;
  perform 1 from public.orders where id = v_order and status in ('pending_payment', 'rejected') for update;
  if not found then raise exception 'order_locked' using errcode = 'P0001'; end if;

  update public.payment_proofs p set size_bytes = (o.metadata ->> 'size')::integer, submitted_at = now()
    from storage.objects o
    where p.id = p_id and o.bucket_id = 'bukti-pembayaran' and o.name = p.path
      and split_part(o.metadata ->> 'mimetype', ';', 1) = p.mime;
  if not found then raise exception 'proof_upload' using errcode = 'P0001'; end if;

  -- Dua langkah, supaya riwayatnya mencatat kapan bukti dikirim dan kapan antre diperiksa.
  update public.orders set status = 'proof_submitted', review_note = null, updated_at = now() where id = v_order;
  update public.orders set status = 'under_review' where id = v_order;
end $$;

create function public.get_class_access(p_program text) returns table (session smallint, url text)
language sql stable security definer set search_path = '' as $$
  select a.position, a.url from public.class_access a
  where a.program_id = p_program and exists (
    select 1 from public.orders o where o.user_id = private.require_active() and o.program_id = p_program
      and o.kind = 'class' and o.status = 'verified' and not o.is_simulation)
  order by a.position;
$$;

-- Dipakai sebelum menghapus akun. Diambil per 1000 berkas.
create function public.list_my_payment_files(p_after text default '') returns table (path text)
language sql stable security definer set search_path = '' as $$
  select p.path from public.payment_proofs p where p.user_id = auth.uid() and p.path > p_after order by p.path limit 1000;
$$;

-- ---------------------------------------------------------------------------
-- Penyimpanan bukti
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('bukti-pembayaran', 'bukti-pembayaran', false, 5242880, array['image/webp', 'image/jpeg']);

create function private.owns_payment_file(p_path text, p_is_pending boolean default false) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.payment_proofs p
    where p.path = p_path and p.user_id = auth.uid() and (not p_is_pending or p.submitted_at is null));
$$;

create policy "Unggah bukti sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'bukti-pembayaran' and private.owns_payment_file(name, true)
    and (select private.is_active((select auth.uid()))));
create policy "Buka bukti sendiri" on storage.objects for select to authenticated
  using (bucket_id = 'bukti-pembayaran' and private.owns_payment_file(name));
-- Diperlukan saat unggahan gagal dan saat akun dihapus. Tombol hapus bukti tidak disediakan setelah dikirim.
create policy "Hapus bukti sendiri" on storage.objects for delete to authenticated
  using (bucket_id = 'bukti-pembayaran' and private.owns_payment_file(name));

-- ---------------------------------------------------------------------------
-- Untuk pengelola, hanya dari SQL Editor Supabase. Panduannya ada di docs/pembayaran.md.
-- ---------------------------------------------------------------------------

create view private.orders_to_review as
  select o.code, o.is_simulation, o.kind, t.title as option, o.quantity, o.total, o.method, o.updated_at,
    (select p.path from public.payment_proofs p where p.order_id = o.id and p.submitted_at is not null
      order by p.submitted_at desc limit 1) as proof_path
  from public.orders o join public.program_options t on t.id = o.option_id
  where o.status = 'under_review' order by o.updated_at;

create function private.review_order(p_code text, p_is_paid boolean, p_note text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare v_status text := case when p_is_paid then 'verified' else 'rejected' end;
begin
  if p_is_paid is null then raise exception 'Isi true jika uangnya sudah masuk, atau false jika buktinya perlu diperbaiki.'; end if;
  if not p_is_paid and coalesce(btrim(p_note), '') = '' then raise exception 'Tulis alasannya, supaya pengguna tahu apa yang perlu diperbaiki.'; end if;
  update public.orders set status = v_status, review_note = case when p_is_paid then null else btrim(p_note) end, updated_at = now(),
      distribution = case when p_is_paid and kind = 'charity' and not is_simulation then 'awaiting_distribution' end
    where code = p_code and status = 'under_review';
  if not found then raise exception 'Pesanan % tidak ditemukan atau tidak sedang diperiksa.', p_code; end if;
  return p_code || ': ' || v_status;
end $$;

create function private.mark_distributed(p_code text, p_date date) returns text
language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set distribution = 'distributed', distributed_on = p_date, updated_at = now()
    where code = p_code and distribution = 'awaiting_distribution';
  if not found then raise exception 'Pesanan % belum menunggu penyaluran.', p_code; end if;
  return p_code || ': distributed';
end $$;

revoke all on private.orders_to_review from public, anon, authenticated;
revoke all on function private.require_payer(), private.log_order_status(), private.owns_payment_file(text, boolean),
  private.review_order(text, boolean, text), private.mark_distributed(text, date) from public, anon, authenticated;
grant execute on function private.owns_payment_file(text, boolean) to authenticated;
revoke all on function public.save_order(uuid, text, integer, text, text, text), public.cancel_order(uuid),
  public.create_payment_proof(uuid, uuid, text), public.submit_payment_proof(uuid), public.get_class_access(text),
  public.list_my_payment_files(text) from public, anon;
grant execute on function public.save_order(uuid, text, integer, text, text, text), public.cancel_order(uuid),
  public.create_payment_proof(uuid, uuid, text), public.submit_payment_proof(uuid), public.get_class_access(text),
  public.list_my_payment_files(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Isi awal, disalin dari poster penyelenggara
-- ---------------------------------------------------------------------------

insert into public.organizers (id, name) values ('saudagar-tahfidz-20', 'Saudagar Tahfidz 20');

insert into public.programs (id, organizer_id, kind, category, title, summary, description, position, is_published) values
  ('quranic-parenting', 'saudagar-tahfidz-20', 'class', 'parenting', 'Qur’anic Parenting',
    'Membangun rutinitas anak cinta Al-Qur’an yang kuat mentalnya.',
    'Dua sesi kelas lanjutan lewat Zoom untuk orang tua. Kelas ini adalah bonus bagi pembeli paket buku.', 1, true),
  ('sedekah-penghafal-quran', 'saudagar-tahfidz-20', 'charity', null, 'Sedekah untuk Penghafal Al-Qur’an',
    'Mushaf hafalan dan buku untuk para santri.',
    'Sedekahmu disalurkan penyelenggara dalam bentuk mushaf hafalan dan buku motivasi untuk santri penghafal Al-Qur’an.', 1, true);

insert into public.program_options (id, program_id, title, description, price, unit, max_quantity, image, position) values
  ('paket-buku-miliki', 'quranic-parenting', 'Miliki paket bukunya',
    '2 buku untukmu, termasuk akses 2 kelas lanjutan.', 100000, 'paket', 1, '/assets/programs/buku.webp', 1),
  ('paket-buku-donasikan', 'quranic-parenting', 'Donasikan paket bukunya',
    '2 buku untuk Program Sedekah 1 Juta Buku untuk Santri Indonesia, termasuk akses 2 kelas lanjutan.', 100000, 'paket', 1,
    '/assets/programs/buku.webp', 2),
  ('quran-hafalan', 'sedekah-penghafal-quran', 'Al-Qur’an Hafalan',
    'Satu mushaf hafalan untuk satu santri.', 100000, 'mushaf', 100, '/assets/programs/mushaf.webp', 1),
  ('buku-inspirasi', 'sedekah-penghafal-quran', 'Buku Inspirasi Santri',
    'Satu buku motivasi untuk menyemangati santri.', 50000, 'buku', 100, '/assets/programs/buku.webp', 2),
  ('paket-lengkap', 'sedekah-penghafal-quran', 'Paket Lengkap',
    '1 Al-Qur’an dan 1 buku.', 150000, 'paket', 100, '/assets/programs/paket-lengkap.webp', 3);

insert into public.program_posters (program_id, position, title, alt, src, width, height) values
  ('quranic-parenting', 1, '2 Kelas Lanjutan Qur’anic Parenting',
    'Poster kelas: dua sesi lewat Zoom bersama Hariyadi Nurwanto dan Ustadz Muh. Ishaq Rifqul Adib, paket buku Rp100.000.',
    '/assets/posters/kelas-quranic-parenting.jpeg', 1080, 1350),
  ('quranic-parenting', 2, 'Pintar Saja Tidak Cukup',
    'Poster buku Tahfizhul Qur’an dan Muda Kaya Itu Nyunnah, Rp50.000 per buku.',
    '/assets/posters/pintar-saja-tidak-cukup.jpeg', 1131, 1600),
  ('sedekah-penghafal-quran', 1, 'Dahsyatnya Sedekah untuk Penghafal Al-Qur’an',
    'Poster sedekah: Al-Qur’an Hafalan Rp100.000, buku Rp50.000, dan paket lengkap Rp150.000.',
    '/assets/posters/sedekah-penghafal-quran.jpeg', 1080, 1350);

insert into public.class_sessions (program_id, position, topics, speaker, speaker_role) values
  ('quranic-parenting', 1, array[
    'Memahami jiwa anak, mendidik tanpa drama dan bentakan',
    'Akar emosi di balik anak malas dan mudah menyerah',
    'Cara orang tua menjaga emosi tetap tenang, karena anak meniru suasana hati rumah',
    'Membangun mental baja anak selagi masa emasnya belum lewat'], 'Hariyadi Nurwanto', 'Psikolog'),
  ('quranic-parenting', 2, array[
    'Cara membuat anak betah dan semangat dekat dengan Al-Qur’an tanpa paksaan',
    'Mulai dari cinta, dengan harapan tumbuh menjadi penghafal',
    'Menjaga semangat dan hafalan anak di rumah',
    'Menyusun rutinitas harian keluarga cinta Al-Qur’an yang realistis'],
    'Ustadz Muh. Ishaq Rifqul Adib', '10 tahun praktisi tahfizh, pengajar Tahfizh Imshus Isy Karima');

-- Disalin dari poster dan BELUM dikonfirmasi pengelola, jadi tidak terbaca oleh aplikasi.
insert into public.payment_accounts (organizer_id, method, holder, bank_name, account_number) values
  ('saudagar-tahfidz-20', 'bank_transfer', 'Muhammad Rifa’i', 'BSI', '7080400122'),
  ('saudagar-tahfidz-20', 'qris', 'Imshus Berkah', null, null);

-- ---------------------------------------------------------------------------
-- Pintasan Beranda baru
-- ---------------------------------------------------------------------------

alter table public.user_preferences drop constraint user_preferences_shortcuts_check;
alter table public.user_preferences add constraint user_preferences_shortcuts_check check (
  cardinality(shortcuts) between 3 and 8
  and array_position(shortcuts, null) is null
  and shortcuts <@ '{quran,prayerTimes,prayers,parentPrayers,dhikr,tasbih,worship,adab,stories,academy,care,challenge,reminders,family,contacts,initiative,letters,memories,capsule,journal,habits,companion,classes,charity}'::text[]
);
