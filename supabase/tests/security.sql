-- Menguji hak akses dan aturan XP. Semua data uji dibatalkan di akhir (rollback).
-- Jalankan: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/security.sql
begin;

create function pg_temp.login(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

-- Lulus hanya jika perintah gagal dengan pesan yang memuat p_expected.
create function pg_temp.expect_error(p_sql text, p_expected text) returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if position(p_expected in sqlerrm) = 0 then
      raise exception 'Kesalahan berbeda untuk [%]: %', p_sql, sqlerrm;
    end if;
    return;
  end;
  raise exception 'Seharusnya ditolak: %', p_sql;
end $$;

create function pg_temp.expect(p_ok boolean, p_label text) returns void language plpgsql as $$
begin
  if p_ok is not true then raise exception 'GAGAL: %', p_label; end if;
end $$;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-00000000000a', 'wali@uji.test', '{"full_name":"Wali Uji"}'),
  ('00000000-0000-4000-8000-00000000000b', 'anak@uji.test', '{"full_name":"Anak Uji"}'),
  ('00000000-0000-4000-8000-00000000000c', 'lain@uji.test', '{"full_name":"Orang Lain"}');

-- Wali dan orang lain, keduanya dewasa.
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
insert into public.profiles (user_id, mode, age_group) values ('00000000-0000-4000-8000-00000000000a', 'guardian', 'adult');
insert into public.user_preferences (user_id) values ('00000000-0000-4000-8000-00000000000a');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
insert into public.profiles (user_id, mode, age_group) values ('00000000-0000-4000-8000-00000000000c', 'individual', 'adult');
select pg_temp.expect_error($$insert into public.profiles (user_id, mode, age_group) values ('00000000-0000-4000-8000-00000000000b', 'individual', 'adult')$$, 'row-level security');

-- Anak yang belum disetujui tidak bisa apa-apa.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
insert into public.profiles (user_id, mode, age_group) values ('00000000-0000-4000-8000-00000000000b', 'child', 'under_13');
select pg_temp.expect_error($$insert into public.user_preferences (user_id) values ('00000000-0000-4000-8000-00000000000b')$$, 'row-level security');
select pg_temp.expect_error($$select public.get_today_missions()$$, 'account_not_active');
select pg_temp.expect_error($$select public.add_initiative('Menyapu', 'membantu', '', current_date, false)$$, 'account_not_active');
select pg_temp.expect_error($$update public.profiles set age_group = 'adult'$$, 'permission denied');
select pg_temp.expect_error($$insert into public.guardian_links values ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-00000000000a')$$, 'permission denied');
select pg_temp.expect_error($$select * from public.guardian_invites$$, 'permission denied');
update public.profiles set display_name = 'Curang';
select pg_temp.expect((select display_name is null from public.profiles), 'profil anak tidak berubah sebelum disetujui');
select set_config('uji.kode', (select code from public.create_guardian_code()), true);
select pg_temp.expect(current_setting('uji.kode') ~ '^[A-HJKMNP-Z2-9]{8}$', 'bentuk kode');
select pg_temp.expect_error(format('select public.approve_guardian_code(%L, %L)', current_setting('uji.kode'), 'uji'), 'account_not_active');

-- Wali menyetujui. Kode hanya berlaku sekali.
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.preview_guardian_code('AAAAAAAA')), 'kode salah tidak menampilkan apa pun');
select pg_temp.expect((select child_name = 'Anak Uji' from public.preview_guardian_code(current_setting('uji.kode'))), 'nama anak tampil');
select public.approve_guardian_code(current_setting('uji.kode'), 'uji');
select pg_temp.expect_error(format('select public.approve_guardian_code(%L, %L)', current_setting('uji.kode'), 'uji'), 'code_invalid');

-- Anak aktif: tiga misi, XP hanya sekali walau diminta berulang.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
insert into public.user_preferences (user_id, content) values ('00000000-0000-4000-8000-00000000000b', 'universal');
select pg_temp.expect((select count(*) = 3 from public.get_today_missions()), 'tiga misi');
select pg_temp.expect((select count(*) = 3 from public.get_today_missions()), 'tetap tiga misi saat dibuka lagi');
select pg_temp.expect((select count(*) = 0 from public.get_today_missions() m join public.mission_templates t on t.id = m.template_id where t.content = 'islamic'), 'preferensi universal dihormati');
select set_config('uji.misi', (select id::text from public.get_today_missions() limit 1), true);
select public.set_mission_done(current_setting('uji.misi')::uuid, true);
select public.set_mission_done(current_setting('uji.misi')::uuid, true);
select pg_temp.expect((select count(*) = 1 from public.xp_ledger), 'XP misi tidak ganda');
select public.set_mission_done(current_setting('uji.misi')::uuid, false);
select pg_temp.expect((select total_xp = 0 from public.get_journey()), 'pembatalan mengembalikan XP');
select public.set_mission_done(current_setting('uji.misi')::uuid, true);
select pg_temp.expect_error(format('select public.swap_mission(%L)', current_setting('uji.misi')), 'mission_not_available');
select public.swap_mission((select id from public.get_today_missions() where status = 'assigned' limit 1));
select pg_temp.expect((select count(*) = 3 from public.get_today_missions()), 'tetap tiga misi setelah diganti');
select pg_temp.expect_error($$insert into public.xp_ledger (user_id, source, xp, earned_on) values (auth.uid(), 'curang', 999, current_date)$$, 'permission denied');
select pg_temp.expect_error($$update public.mission_assignments set status = 'completed'$$, 'permission denied');
select pg_temp.expect_error($$select private.pick_template(auth.uid(), current_date)$$, 'permission denied');

select public.add_initiative('Rahasia', 'membantu', 'Pribadi', (select today from public.get_journey()), false);
select pg_temp.expect(public.add_initiative('Dibagikan', 'membantu', null, (select today from public.get_journey()), true) = 0, 'XP inisiatif sekali per hari');
select pg_temp.expect_error($$select public.add_initiative('Besok', 'membantu', null, current_date + 3, false)$$, 'date_out_of_range');

-- Wali hanya melihat ringkasan dan catatan yang dibagikan.
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select completed_today = 1 and active_days = 1 from public.list_my_children()), 'ringkasan wali');
select pg_temp.expect((select array_agg(title) = '{Dibagikan}' from public.initiative_logs), 'wali hanya membaca yang dibagikan');
select pg_temp.expect((select count(*) = 0 from public.mission_assignments), 'wali tidak membaca judul misi');
delete from public.initiative_logs;

-- Orang lain tidak melihat apa pun.
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect((select count(*) = 1 from public.profiles), 'hanya profil sendiri');
select pg_temp.expect((select count(*) = 0 from public.initiative_logs), 'catatan orang lain tertutup');
select pg_temp.expect((select count(*) = 0 from public.guardian_links), 'hubungan wali tertutup');
select pg_temp.expect((select count(*) = 0 from public.list_my_children()), 'anak orang lain tertutup');
select pg_temp.expect_error($$select public.withdraw_guardian_consent('00000000-0000-4000-8000-00000000000b')$$, 'not_guardian');
select pg_temp.expect_error(format('select public.set_mission_done(%L, true)', current_setting('uji.misi')), 'mission_not_available');

-- Pencabutan langsung mengunci akun anak, dan tercatat.
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.withdraw_guardian_consent('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select array_agg(action order by id) = '{granted,withdrawn}' from public.consent_records), 'riwayat persetujuan');
select pg_temp.expect((select count(*) = 0 from public.initiative_logs), 'akses wali tertutup setelah dicabut');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select count(*) = 2 from public.initiative_logs), 'catatan anak tidak bisa dihapus wali');
select pg_temp.expect_error($$select public.get_today_missions()$$, 'account_not_active');

-- Pengunjung tanpa login.
select set_config('role', 'anon', true), set_config('request.jwt.claims', '', true);
select pg_temp.expect_error($$select * from public.profiles$$, 'permission denied');
select pg_temp.expect_error($$select public.get_journey()$$, 'permission denied');
select pg_temp.expect_error($$select public.delete_my_account()$$, 'permission denied');

-- Penghapusan akun membersihkan seluruh data.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select public.delete_my_account();
select set_config('role', 'postgres', true);
select pg_temp.expect((select count(*) = 0 from public.initiative_logs where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.xp_ledger where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from auth.users where id = '00000000-0000-4000-8000-00000000000b'), 'data terhapus');

rollback;
\echo 'Semua pengujian keamanan lulus.'
