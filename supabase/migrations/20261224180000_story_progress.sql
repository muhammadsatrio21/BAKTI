-- Kisah teladan: penanda dan riwayat baca.
-- Pribadi seperti riwayat Al-Qur'an: hanya pemilik akun yang bisa membacanya, wali pun tidak. Tanpa XP.

-- Satu baris per kisah. Teks kisahnya ada di kode aplikasi (src/features/stories/stories.ts).
create table public.story_progress (
  user_id uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  story_id text not null check (story_id ~ '^[a-z0-9-]{3,60}$'),
  -- Kosong berarti belum selesai dibaca, atau tidak ditandai.
  read_at timestamptz,
  bookmarked_at timestamptz,
  primary key (user_id, story_id)
);

create trigger limit_story_progress before insert on public.story_progress
  for each row execute function private.limit_rows('300');

alter table public.story_progress enable row level security;
revoke all on public.story_progress from anon, authenticated;
grant select, delete, insert (story_id, read_at, bookmarked_at), update (story_id, read_at, bookmarked_at)
  on public.story_progress to authenticated;

create policy "Riwayat kisah sendiri" on public.story_progress for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))))
  with check (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
