-- Surat untuk Ayah & Ibu. Hanya pemilik akun yang bisa membacanya, wali pun tidak.
-- Tidak ada fitur kirim di database: berbagi selalu dilakukan sendiri oleh pengguna dari perangkatnya.

create table public.parent_letters (
  -- Dibuat aplikasi sebelum surat pertama kali tersimpan, supaya simpan otomatis tidak membuat surat ganda.
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  recipient text not null check (recipient in ('ibu', 'ayah', 'keduanya', 'wali', 'keluarga')),
  title text not null default '' check (char_length(title) <= 100),
  -- Isi beserta tebal, miring, garis bawah, dan daftar. Bentuknya ada di src/features/letters/content.ts.
  content jsonb not null default '[]' check (jsonb_typeof(content) = 'array' and octet_length(content::text) <= 200000),
  -- Isi yang sama sebagai teks biasa.
  body text not null default '' check (char_length(body) <= 6000),
  search_text text not null generated always as (title || ' ' || body) stored,
  status text not null default 'draft' check (status in ('draft', 'saved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index parent_letters_user_idx on public.parent_letters (user_id, updated_at desc);

create trigger limit_parent_letters before insert on public.parent_letters
  for each row execute function private.limit_rows('300');

alter table public.parent_letters enable row level security;
revoke all on public.parent_letters from anon, authenticated;
grant select, delete, insert (id, recipient, title, content, body, status),
  update (recipient, title, content, body, status, updated_at) on public.parent_letters to authenticated;

create policy "Surat sendiri" on public.parent_letters for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
