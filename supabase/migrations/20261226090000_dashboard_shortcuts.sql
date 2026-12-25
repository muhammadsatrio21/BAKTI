-- Pintasan Beranda yang bisa dipilih dan diurutkan sendiri.
-- Kosong (null) = mengikuti bawaan kelompok usia, jadi data lama tidak berubah.
--
-- Daftar kuncinya harus sama dengan TileId di src/features/personalization/config.ts.
-- Diperiksa oleh tests/personalization.test.ts.

alter table public.user_preferences
  add column shortcuts text[] constraint user_preferences_shortcuts_check check (
    cardinality(shortcuts) between 3 and 8
    and array_position(shortcuts, null) is null
    and shortcuts <@ '{quran,prayerTimes,prayers,parentPrayers,dhikr,tasbih,worship,adab,stories,academy,care,challenge,reminders,family,contacts,initiative,letters,memories,capsule,journal,habits,companion}'::text[]
  );
