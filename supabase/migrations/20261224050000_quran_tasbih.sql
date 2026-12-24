-- Al-Qur'an dan tasbih digital.
-- Riwayat ibadah bersifat pribadi: hanya pemilik akun yang bisa membacanya, wali anak pun tidak.

-- Satu baris per surah. Baris terbaru adalah bacaan terakhir.
create table public.quran_reading_progress (
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  surah smallint not null check (surah between 1 and 114),
  ayah smallint not null check (ayah between 1 and 286),
  read_at timestamptz not null default now(),
  primary key (user_id, surah)
);
create index quran_reading_progress_recent_idx on public.quran_reading_progress (user_id, read_at desc);

create table public.quran_bookmarks (
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  surah smallint not null check (surah between 1 and 114),
  ayah smallint not null check (ayah between 1 and 286),
  created_at timestamptz not null default now(),
  primary key (user_id, surah, ayah)
);

create table public.quran_settings (
  user_id uuid primary key default auth.uid() references public.profiles (user_id) on delete cascade,
  font_size smallint not null default 2 check (font_size between 1 and 5),
  show_translation boolean not null default true
);

create table public.tasbih_counters (
  user_id uuid primary key default auth.uid() references public.profiles (user_id) on delete cascade,
  count integer not null default 0 check (count between 0 and 1000000),
  -- Kosong berarti menghitung tanpa target.
  target integer default 33 check (target between 1 and 10000),
  vibrate boolean not null default true,
  updated_at timestamptz not null default now()
);

create trigger limit_quran_bookmarks before insert on public.quran_bookmarks
  for each row execute function private.limit_rows('500');

alter table public.quran_reading_progress enable row level security;
alter table public.quran_bookmarks enable row level security;
alter table public.quran_settings enable row level security;
alter table public.tasbih_counters enable row level security;

revoke all on public.quran_reading_progress, public.quran_bookmarks, public.quran_settings, public.tasbih_counters
  from anon, authenticated;

grant select, delete, insert (surah, ayah, read_at), update (surah, ayah, read_at)
  on public.quran_reading_progress to authenticated;
grant select, delete, insert (surah, ayah) on public.quran_bookmarks to authenticated;
grant select, insert (font_size, show_translation), update (font_size, show_translation)
  on public.quran_settings to authenticated;
grant select, insert (count, target, vibrate, updated_at), update (count, target, vibrate, updated_at)
  on public.tasbih_counters to authenticated;

create policy "Bacaan sendiri" on public.quran_reading_progress for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Penanda sendiri" on public.quran_bookmarks for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Tampilan bacaan sendiri" on public.quran_settings for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Tasbih sendiri" on public.tasbih_counters for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
