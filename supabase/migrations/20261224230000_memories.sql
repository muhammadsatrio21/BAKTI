-- Ruang Kenangan: foto, rekaman suara, dan catatan yang hanya bisa dibuka pemiliknya.
--
-- Berkas disimpan di bucket pribadi `kenangan`. Alurnya:
--   1. create_memory() mencatat kenangan dan lokasi berkasnya,
--   2. browser mengunggah ke alamat sekali pakai yang dibuat server,
--   3. finish_memory() memeriksa berkas yang benar-benar sampai, baru kenangannya tampil.
-- Berkas dihapus lewat Storage API oleh aplikasi, bukan lewat SQL.

create table public.memory_entries (
  id uuid primary key,
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  kind text not null check (kind in ('foto', 'suara', 'catatan')),
  category text not null default 'keluarga' check (category in ('keluarga', 'nasihat', 'cerita')),
  title text not null default '' check (char_length(title) <= 100),
  body text not null default '' check (char_length(body) <= 5000),
  search_text text not null generated always as (title || ' ' || body) stored,
  happened_on date not null,
  is_favorite boolean not null default false,
  -- false selama berkasnya belum selesai diunggah.
  is_ready boolean not null default false,
  -- Pengguna menyatakan orang di foto atau rekaman tidak keberatan disimpan.
  consented_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (kind = 'catatan' or consented_at is not null)
);
create index memory_entries_user_idx on public.memory_entries (user_id, happened_on desc);

create table public.memory_attachments (
  entry_id uuid not null references public.memory_entries (id) on delete cascade,
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  -- 'kecil' = gambar kecil untuk daftar.
  role text not null check (role in ('utama', 'kecil')),
  path text not null unique,
  mime text not null check (mime in ('image/webp', 'image/jpeg', 'audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg')),
  -- Ukuran berkas yang benar-benar tersimpan, diisi finish_memory().
  size_bytes integer check (size_bytes > 0),
  width smallint,
  height smallint,
  duration_ms integer check (duration_ms between 1 and 1800000),
  -- Tinggi gelombang suara, 0 sampai 100.
  peaks smallint[] check (cardinality(peaks) <= 80),
  primary key (entry_id, role)
);
create index memory_attachments_user_idx on public.memory_attachments (user_id);

create trigger limit_memory_entries before insert on public.memory_entries
  for each row execute function private.limit_rows('1000');

-- Akun anak di bawah 13 tahun hanya bisa menyimpan foto dan suara jika walinya mengizinkan.
alter table public.guardian_links add column allow_media boolean not null default false;

create function private.can_store_media(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.user_id = p_user
    and (p.age_group <> 'under_13'
      or exists (select 1 from public.guardian_links g where g.child_id = p_user and g.allow_media)));
$$;

create function public.set_child_media(p_child uuid, p_allow boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  update public.guardian_links set allow_media = p_allow where child_id = p_child and guardian_id = v_user;
  if not found then raise exception 'not_guardian' using errcode = 'P0001'; end if;
end $$;

alter table public.memory_entries enable row level security;
alter table public.memory_attachments enable row level security;
revoke all on public.memory_entries, public.memory_attachments from anon, authenticated;
grant select, delete, update (category, title, body, happened_on, is_favorite, updated_at) on public.memory_entries to authenticated;
grant select on public.memory_attachments to authenticated;

create policy "Kenangan sendiri" on public.memory_entries for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Berkas kenangan sendiri" on public.memory_attachments for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));

-- Batas penyimpanan setiap akun: 50 MB.
create function private.memory_quota() returns bigint language sql immutable set search_path = '' as $$ select 52428800::bigint $$;

create function public.get_memory_usage() returns table (used_bytes bigint, quota_bytes bigint, can_store_media boolean)
language sql stable security definer set search_path = '' as $$
  select coalesce((select sum(a.size_bytes) from public.memory_attachments a where a.user_id = u.id), 0)::bigint,
    private.memory_quota(), private.can_store_media(u.id)
  from (select private.require_active() as id) u;
$$;

-- p_files = [{role, mime, width, height, duration_ms, peaks}]. Mengembalikan lokasi unggahan setiap berkas.
create function public.create_memory(p_id uuid, p_kind text, p_category text, p_title text, p_body text, p_happened_on date,
  p_has_consent boolean, p_files jsonb) returns table (role text, path text)
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_roles text[] := array(select f ->> 'role' from jsonb_array_elements(p_files) f order by 1);
  v_expected text[] := case p_kind when 'foto' then '{kecil,utama}'::text[] when 'suara' then '{utama}'::text[] else '{}'::text[] end;
begin
  if v_roles is distinct from v_expected then raise exception 'memory_files' using errcode = 'P0001'; end if;
  if p_happened_on > private.today(v_user) then raise exception 'memory_date' using errcode = 'P0001'; end if;
  if p_kind <> 'catatan' then
    if not private.can_store_media(v_user) then raise exception 'media_not_allowed' using errcode = 'P0001'; end if;
    if p_has_consent is not true then raise exception 'media_consent' using errcode = 'P0001'; end if;
    if exists (select 1 from jsonb_array_elements(p_files) f
      where (f ->> 'mime') not like case p_kind when 'foto' then 'image/%' else 'audio/%' end) then
      raise exception 'memory_files' using errcode = 'P0001';
    end if;
    if (select coalesce(sum(a.size_bytes), 0) from public.memory_attachments a where a.user_id = v_user) >= private.memory_quota() then
      raise exception 'memory_quota' using errcode = 'P0001';
    end if;
    -- Unggahan yang belum selesai belum dihitung ukurannya, jadi jumlahnya dibatasi.
    if (select count(*) from public.memory_entries e where e.user_id = v_user and not e.is_ready) >= 10 then
      raise exception 'memory_pending' using errcode = 'P0001';
    end if;
  end if;

  insert into public.memory_entries (id, user_id, kind, category, title, body, happened_on, is_ready, consented_at)
    values (p_id, v_user, p_kind, p_category, p_title, p_body, p_happened_on, p_kind = 'catatan',
      case when p_kind <> 'catatan' then now() end);
  return query
    insert into public.memory_attachments as a (entry_id, user_id, role, path, mime, width, height, duration_ms, peaks)
      select p_id, v_user, f.role, v_user || '/' || p_id || '/' || f.role || '.' ||
          case f.mime when 'image/webp' then 'webp' when 'image/jpeg' then 'jpg' when 'audio/webm' then 'webm'
            when 'audio/mp4' then 'm4a' when 'audio/mpeg' then 'mp3' else 'ogg' end,
        f.mime, f.width, f.height, f.duration_ms, f.peaks
      from jsonb_to_recordset(p_files) as f (role text, mime text, width smallint, height smallint, duration_ms integer, peaks smallint[])
      returning a.role, a.path;
end $$;

-- Mencatat ukuran sebenarnya dan menampilkan kenangan. Gagal jika ada berkas yang belum sampai atau batas terlampaui.
create function public.finish_memory(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_active();
begin
  -- Dua unggahan yang selesai bersamaan dihitung bergantian, supaya batasnya tidak terlewati.
  perform 1 from public.profiles where user_id = v_user for update;
  update public.memory_attachments a set size_bytes = (o.metadata ->> 'size')::integer
    from storage.objects o
    where a.entry_id = p_id and a.user_id = v_user and o.bucket_id = 'kenangan' and o.name = a.path
      and split_part(o.metadata ->> 'mimetype', ';', 1) = a.mime;
  if not exists (select 1 from public.memory_attachments where entry_id = p_id and user_id = v_user)
    or exists (select 1 from public.memory_attachments where entry_id = p_id and user_id = v_user and size_bytes is null) then
    raise exception 'memory_upload' using errcode = 'P0001';
  end if;
  if (select sum(size_bytes) from public.memory_attachments where user_id = v_user) > private.memory_quota() then
    raise exception 'memory_quota' using errcode = 'P0001';
  end if;
  update public.memory_entries set is_ready = true where id = p_id and user_id = v_user;
end $$;

-- Semua berkas milik akun ini. Dipakai sebelum menghapus akun, jadi juga berlaku untuk akun anak yang terkunci.
-- Diambil per 1000 berkas: p_after = lokasi terakhir dari pengambilan sebelumnya.
create function public.list_my_memory_files(p_after text default '') returns table (path text)
language sql stable security definer set search_path = '' as $$
  select a.path from public.memory_attachments a where a.user_id = auth.uid() and a.path > p_after order by a.path limit 1000;
$$;

-- ---------------------------------------------------------------------------
-- Penyimpanan berkas
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('kenangan', 'kenangan', false, 10485760,
    array['image/webp', 'image/jpeg', 'audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg']);

create function private.owns_memory_file(p_path text, p_is_pending boolean default null) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.memory_attachments a join public.memory_entries e on e.id = a.entry_id
    where a.path = p_path and a.user_id = auth.uid() and (p_is_pending is null or e.is_ready <> p_is_pending));
$$;

-- Hanya lokasi yang sudah dicatat create_memory() dan belum selesai yang bisa diisi. Berkas tidak bisa ditimpa.
create policy "Unggah kenangan sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'kenangan' and private.owns_memory_file(name, true) and (select private.is_active((select auth.uid()))));
create policy "Buka kenangan sendiri" on storage.objects for select to authenticated
  using (bucket_id = 'kenangan' and private.owns_memory_file(name));
create policy "Hapus kenangan sendiri" on storage.objects for delete to authenticated
  using (bucket_id = 'kenangan' and private.owns_memory_file(name));

revoke all on function private.can_store_media(uuid), private.memory_quota(), private.owns_memory_file(text, boolean) from public;
grant execute on function private.owns_memory_file(text, boolean) to authenticated;
revoke all on function public.set_child_media(uuid, boolean), public.get_memory_usage(),
  public.create_memory(uuid, text, text, text, text, date, boolean, jsonb), public.finish_memory(uuid), public.list_my_memory_files(text)
  from public, anon;
grant execute on function public.set_child_media(uuid, boolean), public.get_memory_usage(),
  public.create_memory(uuid, text, text, text, text, date, boolean, jsonb), public.finish_memory(uuid), public.list_my_memory_files(text)
  to authenticated;
