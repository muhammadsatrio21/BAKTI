-- Poster buku "Pintar Saja Tidak Cukup" pindah dari Kelas ke Sedekah, atas permintaan pengelola.
update public.program_posters
  set program_id = 'sedekah-penghafal-quran', position = 2
  where program_id = 'quranic-parenting' and src = '/assets/posters/pintar-saja-tidak-cukup.jpeg';
