-- Menguji hak akses dan aturan XP. Semua data uji dibatalkan di akhir (rollback).
-- Jalankan: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/security.sql
begin;

create function pg_temp.login(p_user uuid, p_session uuid default null) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_user, 'role', 'authenticated', 'session_id', p_session)::text, true);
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

-- Bhakti Care, tantangan, dan Academy: hanya pemilik yang bisa membaca atau mengubah.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
insert into public.care_reminders (kind, title, at_time, repeats, starts_on) values ('medicine', 'Obat pagi', '08:00', 'daily', current_date - 1);
insert into public.care_contacts (label, phone) values ('Ibu', '081234567890');
insert into public.care_notes (body) values ('Suka teh hangat');
insert into public.lesson_progress (lesson_id, step) values ('adab-sehari-hari', 1);
select set_config('uji.pengingat', (select id::text from public.care_reminders), true);
insert into public.care_logs (reminder_id, day) values (current_setting('uji.pengingat')::uuid, current_date - 1);
select pg_temp.expect_error(format('insert into public.care_logs (reminder_id, day) values (%L, current_date + 3)', current_setting('uji.pengingat')), 'row-level security');
select pg_temp.expect_error($$insert into public.care_notes (user_id, body) values ('00000000-0000-4000-8000-00000000000c', 'Titipan')$$, 'permission denied');
select pg_temp.expect_error($$insert into public.care_contacts (label, phone) select 'Kontak', '0812345678' || n from generate_series(10, 20) n$$, 'row_limit');

select pg_temp.expect_error($$select public.complete_challenge_day()$$, 'challenge_not_started');
select public.start_challenge();
select public.start_challenge();
select pg_temp.expect((select count(*) = 1 from public.challenge_runs) and (select count(*) = 1 from public.challenge_days), 'tantangan tidak ganda');
select set_config('uji.misi_tantangan', (select template_id from public.challenge_days), true);
select public.swap_challenge_mission();
select pg_temp.expect((select template_id <> current_setting('uji.misi_tantangan') from public.challenge_days), 'misi tantangan berganti');
select pg_temp.expect(public.complete_challenge_day() = 1, 'hari pertama selesai');
select pg_temp.expect_error($$select public.complete_challenge_day()$$, 'challenge_done_today');
select pg_temp.expect((select count(*) = 1 from public.xp_ledger where source like 'challenge:%'), 'XP tantangan sekali');
select pg_temp.expect((select challenge_days = 1 and challenges_completed = 0 from public.get_progress()), 'angka perjalanan');
select pg_temp.expect_error($$update public.challenge_days set done_on = current_date$$, 'permission denied');
select pg_temp.expect_error($$insert into public.challenge_runs (user_id, started_on) values (auth.uid(), current_date)$$, 'permission denied');

-- Wali dan orang lain sama-sama tidak melihat apa pun.
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.care_reminders) and (select count(*) = 0 from public.care_logs)
  and (select count(*) = 0 from public.care_contacts) and (select count(*) = 0 from public.care_notes)
  and (select count(*) = 0 from public.lesson_progress) and (select count(*) = 0 from public.challenge_runs)
  and (select count(*) = 0 from public.challenge_days), 'wali tidak membaca Bhakti Care anak');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect((select count(*) = 0 from public.care_reminders) and (select count(*) = 0 from public.care_notes), 'Bhakti Care orang lain tertutup');
select pg_temp.expect_error(format('insert into public.care_logs (reminder_id, day) values (%L, current_date)', current_setting('uji.pengingat')), 'foreign key');

-- Kebiasaan dan Jurnal: hanya pemilik, wali pun tidak.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
insert into public.habits (kind, title, remind_at) values ('quran', 'Membaca Al-Qur’an', '18:30');
select set_config('uji.kebiasaan', (select id::text from public.habits), true);
insert into public.habit_logs (habit_id, day) values (current_setting('uji.kebiasaan')::uuid, (select today from public.get_journey()));
select pg_temp.expect_error(format('insert into public.habit_logs (habit_id, day) values (%L, current_date + 3)', current_setting('uji.kebiasaan')), 'row-level security');
select pg_temp.expect_error(format('insert into public.habit_logs (habit_id, day) values (%L, current_date - 20)', current_setting('uji.kebiasaan')), 'row-level security');
select pg_temp.expect_error($$insert into public.habits (kind, title, days) values ('adab', 'Hari salah', '{7}')$$, 'check constraint');
select pg_temp.expect_error($$insert into public.habits (kind, title, days) values ('adab', 'Tanpa hari', '{}')$$, 'check constraint');
select pg_temp.expect_error($$insert into public.habits (kind, title) select 'adab', 'Kebiasaan ' || n from generate_series(1, 25) n$$, 'row_limit');
insert into public.journals (day, body, mood) values ((select today from public.get_journey()), 'Rahasia hatiku', 'tenang');
insert into public.journal_drafts (body) values ('Belum selesai');
select pg_temp.expect_error($$insert into public.journals (day, body) values (current_date + 3, 'Besok')$$, 'row-level security');
select pg_temp.expect_error($$insert into public.journals (user_id, day, body) values ('00000000-0000-4000-8000-00000000000c', current_date, 'Titipan')$$, 'permission denied');
select pg_temp.expect_error($$update public.journals set user_id = '00000000-0000-4000-8000-00000000000c'$$, 'permission denied');
select pg_temp.expect_error($$update public.user_preferences set weekly_target = 8$$, 'check constraint');
-- Pintasan Beranda: 3 sampai 8, hanya kunci yang dikenal.
select pg_temp.expect_error($$update public.user_preferences set shortcuts = '{quran,letters}'$$, 'shortcuts');
select pg_temp.expect_error($$update public.user_preferences set shortcuts = '{quran,letters,curang}'$$, 'shortcuts');
select pg_temp.expect_error($$update public.user_preferences set shortcuts = '{quran,letters,null}'$$, 'shortcuts');
update public.user_preferences set shortcuts = '{letters,quran,journal}';
update public.user_preferences set shortcuts = null;
select pg_temp.expect((select missions = 1 and initiatives = 2 and challenges = 1 and habits = 1 and xp > 0
  from public.get_activity(current_date - 7) where day = (select today from public.get_journey())), 'angka statistik');
select pg_temp.expect((select total_xp = (select sum(xp) from public.get_activity(current_date - 7)) from public.get_journey()), 'kebiasaan tanpa XP');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.habits) and (select count(*) = 0 from public.habit_logs)
  and (select count(*) = 0 from public.journals) and (select count(*) = 0 from public.journal_drafts), 'wali tidak membaca jurnal dan kebiasaan anak');
select pg_temp.expect((select count(*) = 0 from public.get_activity(current_date - 7)), 'catatan anak yang dibagikan tidak masuk statistik wali');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
update public.journals set body = 'Diubah';
delete from public.journals;
delete from public.habits;
select pg_temp.expect_error(format('insert into public.habit_logs (habit_id, day) values (%L, (now() at time zone ''Asia/Jakarta'')::date - 1)', current_setting('uji.kebiasaan')), 'foreign key');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select body = 'Rahasia hatiku' from public.journals) and (select count(*) = 1 from public.habits), 'jurnal tidak bisa diubah orang lain');

-- Notifikasi HP. Sesi 1 dan 2 milik anak (dua HP), sesi 3 milik orang lain.
select set_config('role', 'postgres', true);
insert into auth.sessions (id, user_id) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000b'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000b'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000c');
update private.push_config set public_key = 'uji', private_key = 'uji', secret = 'uji';
create function pg_temp.subscribe(p_endpoint text) returns void language sql as $$
  select public.save_push_subscription(p_endpoint, repeat('a', 87), repeat('b', 22));
$$;
-- Jumlah pengingat yang akan dikirim jika pengingat uji diubah menjadi seperti ini.
create function pg_temp.due_when(p_change text) returns bigint language plpgsql as $$
declare v_count bigint;
begin
  begin
    execute p_change;
    select count(*) into v_count from private.due_pushes();
    raise exception 'batalkan_uji';
  exception when raise_exception then
    if sqlerrm <> 'batalkan_uji' then raise; end if;
  end;
  return v_count;
end $$;

select pg_temp.login('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-000000000001');
select pg_temp.expect_error($$select pg_temp.subscribe('https://jahat.example/fcm.googleapis.com/')$$, 'push_subscriptions_endpoint_check');
select pg_temp.expect_error($$select pg_temp.subscribe('http://fcm.googleapis.com/a')$$, 'push_subscriptions_endpoint_check');
select pg_temp.expect_error($$select pg_temp.subscribe('https://fcm.googleapis.com.jahat.example/a')$$, 'push_subscriptions_endpoint_check');
select pg_temp.subscribe('https://fcm.googleapis.com/hp-1');
select pg_temp.subscribe('https://fcm.googleapis.com/hp-1');
select pg_temp.expect((select count(*) = 1 from (select show_details from public.push_subscriptions) s), 'satu baris per perangkat');
select pg_temp.expect_error($$select endpoint from public.push_subscriptions$$, 'permission denied');
select pg_temp.expect_error($$select * from private.push_config$$, 'permission denied');
select pg_temp.expect_error($$select private.due_pushes()$$, 'permission denied');
select pg_temp.expect_error($$select public.push_claim('uji')$$, 'permission denied');
select pg_temp.expect_error($$select public.push_set_keys('a', 'b')$$, 'permission denied');
select pg_temp.expect_error($$select public.push_finish('[]', '{}')$$, 'permission denied');
select pg_temp.login('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-000000000002');
select pg_temp.expect((select count(*) = 0 from (select show_details from public.push_subscriptions) s), 'HP kedua belum menyala');
select pg_temp.subscribe('https://web.push.apple.com/hp-2');
select pg_temp.login('00000000-0000-4000-8000-00000000000c', '00000000-0000-4000-8000-000000000003');
select pg_temp.expect((select count(*) = 0 from (select show_details from public.push_subscriptions) s), 'perangkat orang lain tertutup');

-- Pengingat uji jatuh tepat sekarang menurut jam Jakarta.
select set_config('role', 'postgres', true);
delete from public.care_logs;
update public.care_reminders set at_time = date_trunc('minute', now() at time zone 'Asia/Jakarta')::time,
  starts_on = (now() at time zone 'Asia/Jakarta')::date, created_at = now() - interval '30 days';
select pg_temp.expect(pg_temp.due_when('select 1') = 1, 'pengingat tepat waktu');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set at_time = at_time + interval '2 minutes'$$) = 0, 'belum waktunya');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set at_time = at_time - interval '16 minutes', starts_on = starts_on - 1$$) = 0, 'terlalu terlambat');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set is_active = false$$) = 0, 'dimatikan');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set starts_on = starts_on + 1$$) = 0, 'belum mulai');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set starts_on = starts_on - 2, ends_on = starts_on - 1$$) = 0, 'sudah berakhir');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set starts_on = starts_on - 7, repeats = 'weekly'$$) = 1, 'mingguan di hari yang sama');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set starts_on = starts_on - 6, repeats = 'weekly'$$) = 0, 'mingguan di hari lain');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set repeats = 'once'$$) = 1, 'sekali hari ini');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set repeats = 'once', starts_on = starts_on - 1$$) = 0, 'sekali kemarin');
select pg_temp.expect(pg_temp.due_when($$update public.user_preferences set timezone = 'Asia/Jayapura'$$) = 0, 'mengikuti zona waktu pengguna');
select pg_temp.expect(pg_temp.due_when($$insert into public.care_logs select id, user_id, starts_on from public.care_reminders$$) = 0, 'sudah ditandai');
select pg_temp.expect(pg_temp.due_when($$update public.user_preferences set family_context = 'passed'$$) = 0, 'orang tua sudah wafat');
select pg_temp.expect(pg_temp.due_when($$update public.care_reminders set kind = 'prayer'$$) = 0, 'doa tidak dikirim untuk konten umum');
select pg_temp.expect(pg_temp.due_when($$delete from public.guardian_links$$) = 0, 'terkunci tanpa wali');
select pg_temp.expect(pg_temp.due_when($$delete from auth.sessions where user_id = '00000000-0000-4000-8000-00000000000b'$$) = 0, 'berhenti setelah keluar dari akun');

-- Tunda pengingat: hanya pemilik, hanya hari ini, dan notifikasinya pindah ke jam baru.
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
insert into public.user_preferences (user_id) values ('00000000-0000-4000-8000-00000000000c') on conflict do nothing;
select pg_temp.expect_error(format('select public.snooze_reminder(%L, 15)', current_setting('uji.pengingat')), 'reminder_missing');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error(format('select public.snooze_reminder(%L, 7)', current_setting('uji.pengingat')), 'snooze_invalid');
select pg_temp.expect_error(format('select public.snooze_reminder(%L, null)', current_setting('uji.pengingat')), 'snooze_invalid');
select pg_temp.expect_error(format('insert into public.care_snoozes values (%L, auth.uid(), current_date, ''08:00'')', current_setting('uji.pengingat')), 'permission denied');
select set_config('role', 'postgres', true);
-- Pengingat uji dimundurkan 10 menit, lalu ditunda ke p_shift dari sekarang.
create function pg_temp.snooze_to(p_shift text) returns text language sql as $$
  select format('update public.care_reminders set at_time = at_time - interval ''10 minutes'';
    insert into public.care_snoozes select id, user_id, starts_on,
      date_trunc(''minute'', now() at time zone ''Asia/Jakarta'' + interval %L)::time from public.care_reminders;', p_shift) $$;
select pg_temp.expect((now() at time zone 'Asia/Jakarta')::time between '00:12' and '23:40', 'uji penundaan dijalankan antara 00.12 dan 23.40 WIB');
select pg_temp.expect(pg_temp.due_when(pg_temp.snooze_to('5 minutes')) = 0, 'yang ditunda menunggu jam barunya');
select pg_temp.expect(pg_temp.due_when(pg_temp.snooze_to('-1 minute')) = 1, 'yang ditunda terkirim sekali di jam barunya');
select pg_temp.expect(pg_temp.due_when(pg_temp.snooze_to('-1 minute') || $$update public.user_preferences set family_context = 'passed'$$) = 0, 'penundaan ikut aturan orang tua wafat');
select pg_temp.expect(pg_temp.due_when(pg_temp.snooze_to('-1 minute') || $$insert into public.care_logs select id, user_id, starts_on from public.care_reminders$$) = 0, 'yang ditunda lalu ditandai tidak dikirim');
select pg_temp.expect(pg_temp.due_when(pg_temp.snooze_to('5 minutes') || $$update public.care_reminders set repeats = 'weekly'$$) = 1, 'jadwal yang diubah menghapus penundaan');
insert into public.care_snoozes select id, user_id, starts_on, '23:59' from public.care_reminders;
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.care_snoozes), 'wali tidak melihat penundaan anak');
delete from public.care_snoozes;
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select count(*) = 1 from public.care_snoozes), 'orang lain tidak bisa membatalkan penundaan');
update public.care_reminders set title = 'Obat pagi hari';
select pg_temp.expect((select count(*) = 1 from public.care_snoozes), 'ganti judul tidak menghapus penundaan');
select pg_temp.expect_error(format('select public.snooze_reminder(%L, 15)', current_setting('uji.pengingat')), 'snooze_too_late');
delete from public.care_snoozes;
select pg_temp.expect((select count(*) = 0 from public.care_snoozes), 'pemilik membatalkan penundaan');
select public.snooze_reminder(current_setting('uji.pengingat')::uuid, 15);
select pg_temp.expect((select at_time = date_trunc('minute', now() at time zone 'Asia/Jakarta')::time + interval '15 minutes'
  from public.care_snoozes), 'ditunda 15 menit dari sekarang');
delete from public.care_snoozes;
select set_config('role', 'postgres', true);

-- Pengingat kebiasaan. Hari ini sudah ditandai di atas, jadi catatannya dihapus dulu.
select pg_temp.expect(pg_temp.due_when($$update public.habits set remind_at = (select at_time from public.care_reminders), created_at = now() - interval '30 days'$$) = 1, 'kebiasaan yang sudah ditandai tidak diingatkan');
delete from public.habit_logs;
update public.habits set remind_at = (select at_time from public.care_reminders), created_at = now() - interval '30 days';
select pg_temp.expect(pg_temp.due_when('select 1') = 2, 'kebiasaan ikut diingatkan');
select pg_temp.expect(pg_temp.due_when($$update public.habits set is_active = false$$) = 1, 'kebiasaan diistirahatkan');
select pg_temp.expect(pg_temp.due_when($$update public.habits set remind_at = null$$) = 1, 'kebiasaan tanpa pengingat');
select pg_temp.expect(pg_temp.due_when($$update public.habits set days = array[extract(isodow from (now() at time zone 'Asia/Jakarta'))::integer % 7]::smallint[]$$) = 1, 'bukan hari kebiasaan ini');
select pg_temp.expect(pg_temp.due_when($$update public.habits set days = array[extract(isodow from (now() at time zone 'Asia/Jakarta'))::integer - 1]::smallint[]$$) = 2, 'tepat hari kebiasaan ini');

-- Pengiriman: rahasia wajib benar, tidak ganda, dan yang gagal dicoba lagi.
select set_config('role', 'service_role', true);
select pg_temp.expect_error($$select public.push_claim('salah')$$, 'push_forbidden');
select pg_temp.expect_error($$select public.push_claim(null)$$, 'push_forbidden');
select set_config('uji.kiriman', public.push_claim('uji')::text, true);
select pg_temp.expect(jsonb_array_length(current_setting('uji.kiriman')::jsonb #> '{messages,0,devices}') = 2, 'terkirim ke dua HP');
select pg_temp.expect(current_setting('uji.kiriman')::jsonb @> '{"messages":[{"kind":"habit"},{"kind":"medicine"}]}', 'pengingat dan kebiasaan sama-sama terkirim');
select pg_temp.expect(public.push_claim('uji') -> 'messages' = '[]', 'tidak terkirim ganda');
select set_config('role', 'postgres', true);
update private.push_deliveries set claimed_at = now() - interval '3 minutes';
select pg_temp.expect((select count(*) = 2 from private.due_pushes()), 'yang gagal dicoba lagi');
select set_config('role', 'service_role', true);
select public.push_finish(current_setting('uji.kiriman')::jsonb -> 'messages',
  array[(current_setting('uji.kiriman')::jsonb #>> '{messages,0,devices,0,id}')::uuid]);
select public.push_set_keys('baru', 'baru');
select set_config('role', 'postgres', true);
select pg_temp.expect((select count(*) = 0 from private.due_pushes()), 'yang terkirim tidak diulang');
select pg_temp.expect((select count(*) = 1 from public.push_subscriptions), 'perangkat yang mencabut izin dihapus');
select pg_temp.expect((select public_key = 'uji' from private.push_config), 'kunci push tidak bisa diganti');
-- Al-Qur'an dan tasbih: hanya pemilik, wali pun tidak.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
insert into public.quran_reading_progress (surah, ayah) values (2, 5);
insert into public.quran_reading_progress (surah, ayah) values (2, 255) on conflict (user_id, surah) do update set ayah = excluded.ayah;
insert into public.quran_bookmarks (surah, ayah) values (2, 255);
insert into public.quran_settings (font_size) values (3);
insert into public.tasbih_counters (count, target) values (12, null);
select pg_temp.expect((select ayah = 255 from public.quran_reading_progress), 'posisi bacaan tersimpan');
select pg_temp.expect_error($$insert into public.quran_bookmarks (surah, ayah) values (115, 1)$$, 'check constraint');
select pg_temp.expect_error($$update public.tasbih_counters set count = -1$$, 'check constraint');
select pg_temp.expect_error($$insert into public.quran_bookmarks (user_id, surah, ayah) values ('00000000-0000-4000-8000-00000000000c', 1, 1)$$, 'permission denied');
select pg_temp.expect_error($$update public.tasbih_counters set user_id = '00000000-0000-4000-8000-00000000000c'$$, 'permission denied');
select pg_temp.expect_error($$insert into public.quran_bookmarks (surah, ayah) select 1 + n / 200, 1 + n % 200 from generate_series(0, 520) n$$, 'row_limit');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.quran_reading_progress) and (select count(*) = 0 from public.quran_bookmarks)
  and (select count(*) = 0 from public.quran_settings) and (select count(*) = 0 from public.tasbih_counters), 'wali tidak membaca riwayat ibadah anak');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
update public.tasbih_counters set count = 99;
delete from public.quran_reading_progress;
delete from public.quran_bookmarks;
select pg_temp.expect((select count(*) = 0 from public.quran_bookmarks), 'penanda orang lain tertutup');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select count = 12 from public.tasbih_counters) and (select count(*) = 1 from public.quran_reading_progress)
  and (select count(*) = 1 from public.quran_bookmarks), 'riwayat ibadah tidak bisa diubah orang lain');

-- Kisah teladan: penanda dan riwayat baca hanya milik pemilik akun, wali pun tidak.
insert into public.story_progress (story_id, bookmarked_at) values ('sulaiman-dan-semut', now());
insert into public.story_progress (story_id, read_at) values ('sulaiman-dan-semut', now())
  on conflict (user_id, story_id) do update set read_at = excluded.read_at;
select pg_temp.expect((select count(*) = 1 from public.story_progress where read_at is not null and bookmarked_at is not null), 'penanda dan riwayat kisah tidak saling menimpa');
select pg_temp.expect_error($$insert into public.story_progress (story_id) values ('Bukan Kisah!')$$, 'check constraint');
select pg_temp.expect_error($$insert into public.story_progress (user_id, story_id) values ('00000000-0000-4000-8000-00000000000c', 'abc')$$, 'permission denied');
select pg_temp.expect_error($$insert into public.story_progress (story_id) select 'kisah-' || n from generate_series(1, 310) n$$, 'row_limit');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.story_progress), 'wali tidak membaca riwayat kisah anak');
delete from public.story_progress;
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select count(*) = 1 from public.story_progress), 'riwayat kisah tidak bisa dihapus orang lain');

-- Kelompok usia: anak tidak bisa melewati wali, dan riwayat tidak hilang saat usia berganti.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error($$select public.set_my_age_group('adult')$$, 'guardian_required');
select pg_temp.expect_error($$select public.set_my_age_group('senior')$$, 'guardian_required');
select pg_temp.expect_error($$select public.set_my_age_group('teen')$$, 'guardian_required');
select pg_temp.expect_error($$select public.set_child_age_group(auth.uid(), 'adult')$$, 'not_guardian');
select pg_temp.expect_error($$select private.apply_age_group(auth.uid(), 'adult')$$, 'permission denied');
select pg_temp.expect_error($$update public.profiles set mode = 'guardian'$$, 'profiles_mode_age_check');
select pg_temp.expect_error($$update public.profiles set mode = 'worker'$$, 'profiles_mode_age_check');
update public.profiles set mode = 'santri';
select pg_temp.expect_error($$update public.user_preferences set goals = '{curang}'$$, 'goals');
update public.user_preferences set goals = '{akhlak}', text_size = 'large', motion = 'minimal';
select set_config('uji.xp', (select total_xp::text from public.get_journey()), true);

select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect_error($$select public.set_child_age_group('00000000-0000-4000-8000-00000000000b', 'adult')$$, 'not_guardian');

select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect_error($$select public.set_my_age_group('teen')$$, 'has_children');
select public.set_my_age_group('senior');
select pg_temp.expect((select count(*) = 2 from public.get_today_missions()), 'lansia mendapat dua misi');
select pg_temp.expect((select age_group = 'under_13' from public.list_my_children()), 'usia anak tampil untuk wali');
select pg_temp.expect_error($$select public.set_child_age_group('00000000-0000-4000-8000-00000000000b', 'senior')$$, 'age_invalid');
select pg_temp.expect_error($$select public.set_child_age_group('00000000-0000-4000-8000-00000000000b', null)$$, 'age_invalid');
select public.set_child_age_group('00000000-0000-4000-8000-00000000000b', 'teen');

select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select age_group = 'teen' and mode = 'santri' from public.profiles), 'wali mengganti usia anak');
select pg_temp.expect((select total_xp::text = current_setting('uji.xp') from public.get_journey()), 'XP tetap setelah usia berganti');
select pg_temp.expect((select count(*) = 3 from public.get_today_missions()), 'misi terisi lagi setelah usia berganti');
select pg_temp.expect((select count(*) = 1 from public.get_today_missions() where status = 'completed'), 'misi selesai tidak hilang');
select pg_temp.expect((select bool_and('teen' = any (t.age_groups)) from public.get_today_missions() m
  join public.mission_templates t on t.id = m.template_id where m.status = 'assigned'), 'misi baru sesuai usia');

-- Surat hanya milik penulisnya. Wali, orang lain, dan pengunjung tidak bisa membacanya.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
insert into public.parent_letters (id, recipient, title, content, body) values
  ('00000000-0000-4000-8000-0000000000e1', 'ibu', 'Rahasia', '[{"type":"paragraph","spans":[{"text":"Rindu"}]}]', 'Rindu');
select pg_temp.expect((select search_text = 'Rahasia Rindu' and status = 'draft' from public.parent_letters), 'surat tersimpan sebagai draf');
select pg_temp.expect_error($$insert into public.parent_letters (recipient, user_id) values ('ibu', '00000000-0000-4000-8000-00000000000c')$$, 'permission denied');
select pg_temp.expect_error($$insert into public.parent_letters (recipient) values ('orang lain')$$, 'check constraint');
select pg_temp.expect_error($$update public.parent_letters set user_id = '00000000-0000-4000-8000-00000000000c'$$, 'permission denied');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.parent_letters), 'wali tidak bisa membaca surat anak');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
update public.parent_letters set title = 'Diganti';
delete from public.parent_letters;
select pg_temp.expect_error($$insert into public.parent_letters (id, recipient) values ('00000000-0000-4000-8000-0000000000e1', 'ibu')$$, 'duplicate key');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select title = 'Rahasia' from public.parent_letters), 'surat tidak bisa diubah atau dihapus orang lain');

-- Kapsul waktu: isi terkunci tidak bisa dibaca siapa pun, dan tanggalnya diperiksa server.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select public.save_capsule('00000000-0000-4000-8000-0000000000e2', 'diri', '', '', null, true);
select pg_temp.expect_error($$select public.lock_capsule('00000000-0000-4000-8000-0000000000e2')$$, 'capsule_empty');
select public.save_capsule('00000000-0000-4000-8000-0000000000e2', 'diri', 'Nanti', 'Isi rahasia', private_day.day, true) from (select (now() at time zone 'Asia/Jakarta')::date as day) private_day;
select pg_temp.expect_error($$select public.lock_capsule('00000000-0000-4000-8000-0000000000e2')$$, 'capsule_date');
select public.save_capsule('00000000-0000-4000-8000-0000000000e2', 'diri', 'Nanti', 'Isi rahasia', (now() at time zone 'Asia/Jakarta')::date + 1, true);
select pg_temp.expect((select body = 'Isi rahasia' from public.read_capsules()), 'draf bisa dibaca');
select pg_temp.expect_error($$select body from public.time_capsules$$, 'permission denied');
select pg_temp.expect_error($$insert into public.time_capsules (recipient) values ('diri')$$, 'permission denied');
select public.lock_capsule('00000000-0000-4000-8000-0000000000e2');
select pg_temp.expect((select count(*) = 0 from public.read_capsules()), 'isi kapsul terkunci tidak bisa dibaca pemilik');
select pg_temp.expect_error($$select public.save_capsule('00000000-0000-4000-8000-0000000000e2', 'diri', '', 'ganti', null, true)$$, 'capsule_not_draft');
select pg_temp.expect_error($$select public.open_capsule('00000000-0000-4000-8000-0000000000e2')$$, 'capsule_not_ready');
select pg_temp.expect_error($$update public.time_capsules set opens_on = current_date - 1$$, 'permission denied');
select pg_temp.expect_error($$update public.time_capsules set status = 'opened'$$, 'permission denied');
update public.time_capsules set remind = true;
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from (select id from public.time_capsules) s) and (select count(*) = 0 from public.read_capsules()), 'wali tidak bisa melihat kapsul anak');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect_error($$select public.save_capsule('00000000-0000-4000-8000-0000000000e2', 'diri', '', 'curang', null, true)$$, 'capsule_not_draft');
select pg_temp.expect_error($$select public.open_capsule('00000000-0000-4000-8000-0000000000e2')$$, 'capsule_not_ready');
delete from public.time_capsules;
-- Hari pembukaan tiba. Jam 08.00 diganti jam sekarang supaya notifikasinya bisa diuji kapan saja.
select set_config('role', 'postgres', true);
update public.time_capsules set opens_on = opens_on - 1, locked_at = now() - interval '30 days';
do $$ begin
  execute replace(pg_get_functiondef('private.due_pushes()'::regprocedure), '''08:00''',
    quote_literal(date_trunc('minute', now() at time zone 'Asia/Jakarta')::time));
end $$;
select pg_temp.expect((select count(*) = 1 from private.due_pushes() where reminder_id = '00000000-0000-4000-8000-0000000000e2'), 'kapsul siap dibuka diingatkan');
select pg_temp.expect((select count(*) = 0 from public.time_capsules where not remind) and pg_temp.due_when($$update public.time_capsules set remind = false$$) = (select count(*) - 1 from private.due_pushes()), 'tanpa pengingat tidak dikirim');
select pg_temp.expect(public.push_claim('uji') -> 'messages' @> '[{"kind":"capsule","title":"Nanti"}]', 'isi kiriman kapsul');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select public.open_capsule('00000000-0000-4000-8000-0000000000e2');
select pg_temp.expect((select body = 'Isi rahasia' from public.read_capsules('00000000-0000-4000-8000-0000000000e2')), 'kapsul terbuka bisa dibaca');

-- Mode Ramadan: catatan pribadi, hanya untuk hari Ramadan yang sudah tiba.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error($$insert into public.ramadan_activity_logs (hijri_year, day, kind) values (1448, current_date, 'doakan')$$, 'row-level security');
insert into public.ramadan_goals (hijri_year, starts_on, pages_per_day, sahur_lead, sahur_times, iftar_times)
  select 1448, (now() at time zone 'Asia/Jakarta')::date - 2, 4, 30, array_fill(t, array[30]), array_fill(t, array[30]) from (select date_trunc('minute', now() at time zone 'Asia/Jakarta')::time) n (t);
insert into public.ramadan_activity_logs (hijri_year, day, kind, amount) values (1448, (now() at time zone 'Asia/Jakarta')::date, 'tilawah', 4);
insert into public.ramadan_activity_logs (hijri_year, day, kind, amount) values (1448, (now() at time zone 'Asia/Jakarta')::date, 'tilawah', 6)
  on conflict (user_id, day, kind) do update set amount = excluded.amount;
select pg_temp.expect((select amount = 6 from public.ramadan_activity_logs), 'tilawah diperbarui');
select pg_temp.expect_error($$insert into public.ramadan_activity_logs (hijri_year, day, kind) values (1448, (now() at time zone 'Asia/Jakarta')::date + 1, 'doakan')$$, 'row-level security');
select pg_temp.expect_error($$insert into public.ramadan_activity_logs (hijri_year, day, kind) values (1448, (now() at time zone 'Asia/Jakarta')::date - 3, 'doakan')$$, 'row-level security');
select pg_temp.expect_error($$insert into public.ramadan_activity_logs (hijri_year, day, kind, amount) values (1448, (now() at time zone 'Asia/Jakarta')::date, 'doakan', 5)$$, 'check constraint');
insert into public.journals (day, prompt, body) values (current_date - 1, 'ramadan', 'Tenang');
delete from public.journals where prompt = 'ramadan';
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.ramadan_goals) and (select count(*) = 0 from public.ramadan_activity_logs), 'wali tidak bisa melihat catatan Ramadan anak');
select set_config('role', 'postgres', true);
update public.ramadan_goals set updated_at = now() - interval '3 days';
-- Akun uji memakai konten umum, jadi pengingat ibadahnya tidak boleh terkirim.
select pg_temp.expect((select count(*) = 0 from private.due_pushes() d join public.ramadan_goals g on d.reminder_id in (g.sahur_id, g.iftar_id)), 'pengingat Ramadan tidak untuk konten umum');
update public.user_preferences set content = 'islamic' where user_id = '00000000-0000-4000-8000-00000000000b';
select pg_temp.expect((select count(*) = 2 from private.due_pushes() d join public.ramadan_goals g on d.reminder_id in (g.sahur_id, g.iftar_id)), 'sahur dan berbuka diingatkan');
select pg_temp.expect(pg_temp.due_when($$update public.ramadan_goals set starts_on = (now() at time zone 'Asia/Jakarta')::date - 29, days = 29$$) = pg_temp.due_when($$update public.ramadan_goals set sahur_times = null, iftar_times = null$$), 'berhenti setelah hari terakhir');
select pg_temp.expect(public.push_claim('uji') -> 'messages' @> '[{"kind":"sahur"},{"kind":"iftar"}]', 'isi kiriman Ramadan');

-- Ruang Kenangan: hanya pemilik, media anak menunggu izin wali, dan berkas hanya di lokasi yang dicatat.
select set_config('role', 'postgres', true);
select set_config('uji.usia', (select age_group from public.profiles where user_id = '00000000-0000-4000-8000-00000000000b'), true);
update public.profiles set age_group = 'under_13' where user_id = '00000000-0000-4000-8000-00000000000b';
select pg_temp.expect((select not public and file_size_limit = 10485760 and cardinality(allowed_mime_types) > 0 from storage.buckets where id = 'kenangan'), 'bucket kenangan pribadi dan terbatas');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error($$select * from public.create_memory('00000000-0000-4000-8000-0000000000e5', 'foto', 'keluarga', 'Pulang', '', current_date - 2, true, '[{"role":"utama","mime":"image/webp","width":10,"height":10},{"role":"kecil","mime":"image/webp","width":5,"height":5}]')$$, 'media_not_allowed');
select pg_temp.expect_error($$select public.set_child_media('00000000-0000-4000-8000-00000000000b', true)$$, 'not_guardian');
select pg_temp.expect_error($$update public.guardian_links set allow_media = true$$, 'permission denied');
select public.create_memory('00000000-0000-4000-8000-0000000000e6', 'catatan', 'nasihat', 'Pesan', 'Saling menjaga', current_date - 2, false, '[]');
select pg_temp.expect((select is_ready from public.memory_entries), 'catatan langsung tersimpan');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect_error($$select public.set_child_media('00000000-0000-4000-8000-00000000000b', true)$$, 'not_guardian');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.set_child_media('00000000-0000-4000-8000-00000000000b', true);
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error($$select * from public.create_memory('00000000-0000-4000-8000-0000000000e5', 'foto', 'keluarga', 'Pulang', '', current_date - 2, false, '[{"role":"utama","mime":"image/webp","width":10,"height":10},{"role":"kecil","mime":"image/webp","width":5,"height":5}]')$$, 'media_consent');
select pg_temp.expect_error($$select * from public.create_memory('00000000-0000-4000-8000-0000000000e5', 'foto', 'keluarga', 'Pulang', '', current_date - 2, true, '[]')$$, 'memory_files');
select pg_temp.expect_error($$select * from public.create_memory('00000000-0000-4000-8000-0000000000e5', 'foto', 'keluarga', 'Pulang', '', current_date - 2, true, '[{"role":"utama","mime":"audio/mpeg","width":10,"height":10},{"role":"kecil","mime":"audio/mpeg","width":5,"height":5}]')$$, 'memory_files');
select pg_temp.expect_error($$select * from public.create_memory('00000000-0000-4000-8000-0000000000e5', 'foto', 'keluarga', 'Pulang', '', current_date - 2, true, '[{"role":"utama","mime":"image/svg+xml","width":10,"height":10},{"role":"kecil","mime":"image/svg+xml","width":5,"height":5}]')$$, 'memory_attachments_mime_check');
select pg_temp.expect_error($$select * from public.create_memory('00000000-0000-4000-8000-0000000000e5', 'foto', 'keluarga', 'Pulang', '', current_date + 5, true, '[{"role":"utama","mime":"image/webp","width":10,"height":10},{"role":"kecil","mime":"image/webp","width":5,"height":5}]')$$, 'memory_date');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name, metadata) values ('kenangan', '00000000-0000-4000-8000-00000000000b/00000000-0000-4000-8000-0000000000e5/utama.webp', '{"size": 100, "mimetype": "image/webp"}')$$, 'row-level security');
select * from public.create_memory('00000000-0000-4000-8000-0000000000e5', 'foto', 'keluarga', 'Pulang', '', current_date - 2, true, '[{"role":"utama","mime":"image/webp","width":10,"height":10},{"role":"kecil","mime":"image/webp","width":5,"height":5}]');
select pg_temp.expect((select not is_ready from public.memory_entries where kind = 'foto'), 'foto menunggu unggahan');
select pg_temp.expect_error($$update public.memory_entries set is_ready = true$$, 'permission denied');
select pg_temp.expect_error($$insert into public.memory_attachments (entry_id, role, path, mime) values ('00000000-0000-4000-8000-0000000000e5', 'utama', 'x', 'image/webp')$$, 'permission denied');
select pg_temp.expect_error($$select public.finish_memory('00000000-0000-4000-8000-0000000000e5')$$, 'memory_upload');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name, metadata) values ('kenangan', '00000000-0000-4000-8000-00000000000b/00000000-0000-4000-8000-0000000000e5/lain.webp', '{"size": 100, "mimetype": "image/webp"}')$$, 'row-level security');
insert into storage.objects (bucket_id, name, metadata) values ('kenangan', '00000000-0000-4000-8000-00000000000b/00000000-0000-4000-8000-0000000000e5/utama.webp', '{"size": 100, "mimetype": "image/webp"}');
insert into storage.objects (bucket_id, name, metadata) values ('kenangan', '00000000-0000-4000-8000-00000000000b/00000000-0000-4000-8000-0000000000e5/kecil.webp', '{"size": 50, "mimetype": "image/webp"}');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name, metadata) values ('kenangan', '00000000-0000-4000-8000-00000000000b/00000000-0000-4000-8000-0000000000e6/utama.webp', '{"size": 100, "mimetype": "image/webp"}')$$, 'row-level security');
select pg_temp.expect_error($$select public.finish_memory('00000000-0000-4000-8000-0000000000e5')$$, 'memory_upload');
select pg_temp.expect((select count(*) = 0 from storage.objects where bucket_id = 'kenangan') and (select count(*) = 0 from public.memory_entries) and (select count(*) = 0 from public.memory_attachments) and (select count(*) = 0 from public.list_my_memory_files()), 'akun lain tidak melihat kenangan');
delete from storage.objects where bucket_id = 'kenangan';
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from storage.objects where bucket_id = 'kenangan') and (select count(*) = 0 from public.memory_entries), 'wali tidak melihat kenangan anak');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select public.finish_memory('00000000-0000-4000-8000-0000000000e5');
select pg_temp.expect((select used_bytes = 150 and can_store_media from public.get_memory_usage()), 'ukuran asli dihitung');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name, metadata) values ('kenangan', '00000000-0000-4000-8000-00000000000b/00000000-0000-4000-8000-0000000000e5/utama.webp', '{"size": 100, "mimetype": "image/webp"}')$$, 'row-level security');
-- Batas penyimpanan dihitung dari ukuran berkas sebenarnya.
select * from public.create_memory('00000000-0000-4000-8000-0000000000e7', 'foto', 'keluarga', 'Pulang', '', current_date - 2, true, '[{"role":"utama","mime":"image/webp","width":10,"height":10},{"role":"kecil","mime":"image/webp","width":5,"height":5}]');
insert into storage.objects (bucket_id, name, metadata) values ('kenangan', '00000000-0000-4000-8000-00000000000b/00000000-0000-4000-8000-0000000000e7/utama.webp', '{"size": 52428800, "mimetype": "image/webp"}');
insert into storage.objects (bucket_id, name, metadata) values ('kenangan', '00000000-0000-4000-8000-00000000000b/00000000-0000-4000-8000-0000000000e7/kecil.webp', '{"size": 50, "mimetype": "image/webp"}');
select pg_temp.expect_error($$select public.finish_memory('00000000-0000-4000-8000-0000000000e7')$$, 'memory_quota');
delete from storage.objects where name like '%e7/%';
delete from public.memory_entries where id = '00000000-0000-4000-8000-0000000000e7';
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.set_child_media('00000000-0000-4000-8000-00000000000b', false);
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error($$select * from public.create_memory('00000000-0000-4000-8000-0000000000e8', 'foto', 'keluarga', 'Pulang', '', current_date - 2, true, '[{"role":"utama","mime":"image/webp","width":10,"height":10},{"role":"kecil","mime":"image/webp","width":5,"height":5}]')$$, 'media_not_allowed');
select pg_temp.expect((select count(*) = 2 from storage.objects where bucket_id = 'kenangan'), 'media lama tetap milik anak');
delete from storage.objects where bucket_id = 'kenangan';
select pg_temp.expect((select count(*) = 0 from storage.objects where bucket_id = 'kenangan'), 'pemilik bisa menghapus berkas');
select set_config('role', 'postgres', true);
update public.profiles set age_group = current_setting('uji.usia') where user_id = '00000000-0000-4000-8000-00000000000b';

-- Sahabat Bhakti AI: anak tidak bisa memakainya, remaja menunggu izin wali, pemakaian dibatasi, riwayat milik sendiri.
select set_config('role', 'postgres', true);
select set_config('uji.usia', (select age_group from public.profiles where user_id = '00000000-0000-4000-8000-00000000000b'), true);
update public.profiles set age_group = 'under_13' where user_id = '00000000-0000-4000-8000-00000000000b';
update public.guardian_links set allow_ai = true where child_id = '00000000-0000-4000-8000-00000000000b';
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
insert into public.ai_settings (save_history) values (true);
select pg_temp.expect_error($$select public.claim_ai_request()$$, 'ai_not_allowed');
select set_config('role', 'postgres', true);
update public.profiles set age_group = 'teen' where user_id = '00000000-0000-4000-8000-00000000000b';
update public.guardian_links set allow_ai = false where child_id = '00000000-0000-4000-8000-00000000000b';
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error($$select public.claim_ai_request()$$, 'ai_not_allowed');
select pg_temp.expect_error($$select public.set_child_ai('00000000-0000-4000-8000-00000000000b', true)$$, 'not_guardian');
select pg_temp.expect(not public.save_ai_turn('00000000-0000-4000-8000-0000000000f1', 'Tanya', 'Jawab'), 'tanpa izin tidak tersimpan');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.set_child_ai('00000000-0000-4000-8000-00000000000b', true);
select pg_temp.expect_error($$select public.claim_ai_request()$$, 'ai_not_accepted');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select public.claim_ai_request() from generate_series(1, 5);
select pg_temp.expect_error($$select public.claim_ai_request()$$, 'ai_too_fast');
select pg_temp.expect_error($$select * from public.ai_requests$$, 'permission denied');
select pg_temp.expect_error($$delete from public.ai_requests$$, 'permission denied');
select set_config('role', 'postgres', true);
update public.ai_requests set created_at = now() - interval '2 hours';
insert into public.ai_requests (user_id, created_at) select '00000000-0000-4000-8000-00000000000b', now() - interval '3 hours' from generate_series(1, 25);
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error($$select public.claim_ai_request()$$, 'ai_daily');
select pg_temp.expect(public.save_ai_turn('00000000-0000-4000-8000-0000000000f1', 'Tanya', 'Jawab'), 'riwayat tersimpan');
select pg_temp.expect((select count(*) = 2 from public.ai_messages), 'pertanyaan dan jawaban tersimpan');
select pg_temp.expect_error($$insert into public.ai_messages (conversation_id, user_id, role, content) values ('00000000-0000-4000-8000-0000000000f1', auth.uid(), 'assistant', 'palsu')$$, 'permission denied');
select pg_temp.expect_error($$update public.ai_conversations set title = 'x'$$, 'permission denied');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.ai_conversations) and (select count(*) = 0 from public.ai_messages) and (select count(*) = 0 from public.ai_settings), 'wali tidak melihat percakapan');
insert into public.ai_settings (save_history) values (true);
select pg_temp.expect_error($$select public.save_ai_turn('00000000-0000-4000-8000-0000000000f1', 'Tanya', 'Jawab')$$, 'not_owner');
delete from public.ai_conversations;
update public.ai_settings set save_history = false;
select pg_temp.expect(not public.save_ai_turn('00000000-0000-4000-8000-0000000000f2', 'Tanya', 'Jawab'), 'riwayat mati berarti tidak disimpan');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select count(*) = 1 from public.ai_conversations), 'akun lain tidak bisa menghapus percakapan');
delete from public.ai_conversations;
select pg_temp.expect((select count(*) = 0 from public.ai_messages), 'pesan ikut terhapus');
select pg_temp.expect(public.save_ai_turn('00000000-0000-4000-8000-0000000000f1', 'Tanya', 'Jawab'), 'untuk uji hapus akun');
select set_config('role', 'postgres', true);
update public.profiles set age_group = current_setting('uji.usia') where user_id = '00000000-0000-4000-8000-00000000000b';

-- Setiap gabungan usia, keluarga, dan konten punya cukup misi untuk sehari beserta penggantinya.
select set_config('role', 'postgres', true);
do $$
declare v record; v_count integer;
begin
  for v in select a, f, c from unnest('{under_13,teen,adult,senior}'::text[]) a,
    unnest('{together,apart,passed,unspecified}'::text[]) f, unnest('{islamic,universal}'::text[]) c loop
    update public.profiles set age_group = v.a, mode = 'individual' where user_id = '00000000-0000-4000-8000-00000000000b';
    update public.user_preferences set family_context = v.f, content = v.c where user_id = '00000000-0000-4000-8000-00000000000b';
    select count(*) into v_count from private.suitable_templates('00000000-0000-4000-8000-00000000000b');
    if v_count < 5 then raise exception 'GAGAL: hanya % misi untuk %', v_count, v; end if;
  end loop;
  update public.profiles set age_group = 'teen' where user_id = '00000000-0000-4000-8000-00000000000b';
end $$;

-- Pencabutan langsung mengunci akun anak, dan tercatat.
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.withdraw_guardian_consent('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select array_agg(action order by id) = '{granted,withdrawn}' from public.consent_records), 'riwayat persetujuan');
select pg_temp.expect((select count(*) = 0 from public.initiative_logs), 'akses wali tertutup setelah dicabut');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select count(*) = 2 from public.initiative_logs), 'catatan anak tidak bisa dihapus wali');
select pg_temp.expect_error($$select public.get_today_missions()$$, 'account_not_active');
select pg_temp.expect((select count(*) = 0 from public.care_notes), 'Bhakti Care terkunci tanpa wali');
select pg_temp.expect((select count(*) = 0 from public.journals) and (select count(*) = 0 from public.habits), 'jurnal terkunci tanpa wali');
select pg_temp.expect((select count(*) = 0 from public.quran_bookmarks), 'penanda terkunci tanpa wali');
select pg_temp.expect((select count(*) = 0 from public.story_progress), 'riwayat kisah terkunci tanpa wali');
select pg_temp.expect_error($$insert into public.tasbih_counters (count) values (1)$$, 'row-level security');
select pg_temp.expect_error($$select public.start_challenge()$$, 'account_not_active');

-- Pengunjung tanpa login.
select set_config('role', 'anon', true), set_config('request.jwt.claims', '', true);
select pg_temp.expect_error($$select * from public.profiles$$, 'permission denied');
select pg_temp.expect_error($$select public.get_journey()$$, 'permission denied');
select pg_temp.expect_error($$select * from public.care_notes$$, 'permission denied');
select pg_temp.expect_error($$select * from public.journals$$, 'permission denied');
select pg_temp.expect_error($$select * from public.habits$$, 'permission denied');
select pg_temp.expect_error($$select public.get_activity(current_date)$$, 'permission denied');
select pg_temp.expect_error($$select * from public.quran_reading_progress$$, 'permission denied');
select pg_temp.expect_error($$select * from public.tasbih_counters$$, 'permission denied');
select pg_temp.expect_error($$select public.start_challenge()$$, 'permission denied');
select pg_temp.expect_error($$select public.claim_ai_request()$$, 'permission denied');
select pg_temp.expect_error($$select * from public.ai_messages$$, 'permission denied');
select pg_temp.expect_error($$select * from public.ai_settings$$, 'permission denied');
select pg_temp.expect_error($$select * from public.memory_entries$$, 'permission denied');
select pg_temp.expect_error($$select public.get_memory_usage()$$, 'permission denied');
select pg_temp.expect_error($$select public.finish_memory('00000000-0000-4000-8000-0000000000e5')$$, 'permission denied');
select pg_temp.expect_error($$select public.list_my_memory_files()$$, 'permission denied');
select pg_temp.expect_error($$select * from public.ramadan_goals$$, 'permission denied');
select pg_temp.expect_error($$select * from public.ramadan_activity_logs$$, 'permission denied');
select pg_temp.expect_error($$select id from public.time_capsules$$, 'permission denied');
select pg_temp.expect_error($$select public.read_capsules()$$, 'permission denied');
select pg_temp.expect_error($$select * from public.parent_letters$$, 'permission denied');
select pg_temp.expect_error($$select public.get_push_key()$$, 'permission denied');
select pg_temp.expect_error($$select public.push_claim('uji')$$, 'permission denied');
select pg_temp.expect_error($$select public.delete_my_account()$$, 'permission denied');
select pg_temp.expect_error($$select * from public.families$$, 'permission denied');
select pg_temp.expect_error($$select public.join_family('AAAAAAAA', 'ibu')$$, 'permission denied');

-- Anak yang sudah 18 tahun dilepas oleh walinya, lalu akunnya berdiri sendiri.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select set_config('uji.kode', (select code from public.create_guardian_code()), true);
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.approve_guardian_code(current_setting('uji.kode'), 'uji');
select public.set_child_age_group('00000000-0000-4000-8000-00000000000b', 'adult');
select pg_temp.expect((select count(*) = 0 from public.list_my_children()), 'wali tidak lagi terhubung');
select pg_temp.expect((select count(*) = 0 from public.initiative_logs), 'catatan yang dibagikan ikut tertutup');
select pg_temp.expect((select count(*) = 1 from public.consent_records where action = 'released'), 'pelepasan tercatat');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select count(*) = 3 from public.get_today_missions()), 'akun dewasa tetap aktif');
select public.set_my_age_group('under_13');
select pg_temp.expect_error($$select public.get_today_missions()$$, 'account_not_active');
select pg_temp.expect_error($$select public.set_my_age_group('adult')$$, 'guardian_required');

-- Ruang Keluarga. Pengguna: wali (a), anaknya (b), orang dewasa lain (c), dan orang luar (d).
select set_config('role', 'postgres', true);
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-00000000000d', 'luar@uji.test', '{"full_name":"Orang Luar"}');
insert into public.profiles (user_id, mode, age_group, display_name) values
  ('00000000-0000-4000-8000-00000000000d', 'individual', 'adult', 'Luar');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error($$select public.create_family('Keluarga Anak', 'anak')$$, 'account_not_active');
select set_config('uji.kode', (select code from public.create_guardian_code()), true);
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.approve_guardian_code(current_setting('uji.kode'), 'uji');
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error($$select public.create_family('Keluarga Anak', 'anak')$$, 'family_needs_guardian');

select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect_error($$select public.add_child_to_family('00000000-0000-4000-8000-00000000000b')$$, 'no_family');
select pg_temp.expect_error($$insert into public.family_goals (title, target) values ('Tanpa keluarga', 3)$$, 'row-level security');
select public.create_family(' Keluarga Uji ', 'ayah');
select pg_temp.expect_error($$select public.create_family('Kedua', 'ayah')$$, 'already_in_family');
select pg_temp.expect_error($$select * from public.family_members$$, 'permission denied');
select pg_temp.expect_error($$select * from public.family_invites$$, 'permission denied');
select set_config('uji.keluarga', (select code from public.create_family_code()), true);
select pg_temp.expect(current_setting('uji.keluarga') ~ '^[A-HJKMNP-Z2-9]{8}$', 'bentuk kode keluarga');
select pg_temp.expect_error($$select public.add_child_to_family('00000000-0000-4000-8000-00000000000c')$$, 'not_guardian');

-- Anak tidak bisa bergabung sendiri memakai kode. Hanya walinya yang bisa memasukkan.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect_error(format('select public.preview_family_code(%L)', current_setting('uji.keluarga')), 'family_needs_guardian');
select pg_temp.expect_error(format('select public.join_family(%L, %L)', current_setting('uji.keluarga'), 'anak'), 'family_needs_guardian');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.add_child_to_family('00000000-0000-4000-8000-00000000000b');

select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect((select family_name = 'Keluarga Uji' from public.preview_family_code(current_setting('uji.keluarga'))), 'nama keluarga terlihat sebelum setuju');
select pg_temp.expect((select count(*) = 0 from public.families), 'keluarga belum terbaca sebelum bergabung');
select pg_temp.expect_error($$select public.join_family('AAAAAAAA', 'ibu')$$, 'family_code_invalid');
select public.join_family(current_setting('uji.keluarga'), 'ibu');
select pg_temp.expect((select count(*) = 3 from public.get_family_members()), 'tiga anggota');
select pg_temp.expect((select count(*) = 0 from public.get_family_code()), 'kode hanya untuk pengelola');
select pg_temp.expect_error($$select public.create_family_code()$$, 'not_family_owner');
select pg_temp.expect_error($$select public.remove_family_member('00000000-0000-4000-8000-00000000000a')$$, 'member_not_found');
update public.families set name = 'Diganti';
select pg_temp.expect((select name = 'Keluarga Uji' from public.families), 'nama hanya diganti pengelola');
insert into public.family_activities (kind, title, day) values ('makan', 'Makan malam bersama', current_date);
insert into public.family_goals (title, target) values ('Salat berjamaah', 2);
insert into public.family_appreciations (recipient_id, message) values ('00000000-0000-4000-8000-00000000000b', 'Terima kasih sudah membantu.');
select pg_temp.expect_error($$insert into public.family_appreciations (recipient_id, message) values ('00000000-0000-4000-8000-00000000000d', 'Halo orang luar')$$, 'row-level security');
select pg_temp.expect_error($$insert into public.family_appreciations (recipient_id, message, user_id) values ('00000000-0000-4000-8000-00000000000b', 'Menyamar', '00000000-0000-4000-8000-00000000000a')$$, 'permission denied');
select pg_temp.expect_error($$update public.family_goals set progress = 2$$, 'permission denied');

-- Keluarga tidak membuka data pribadi anggotanya.
select pg_temp.expect((select count(*) = 0 from public.journals where user_id <> auth.uid())
  and (select count(*) = 0 from public.habits where user_id <> auth.uid())
  and (select count(*) = 0 from public.initiative_logs where user_id <> auth.uid())
  and (select count(*) = 0 from public.mission_assignments where user_id <> auth.uid())
  and (select count(*) = 0 from public.quran_reading_progress where user_id <> auth.uid())
  and (select count(*) = 0 from public.profiles where user_id <> auth.uid()), 'data pribadi anggota tetap tertutup');

-- Kode sudah terpakai, dan orang luar tidak melihat apa pun.
select pg_temp.login('00000000-0000-4000-8000-00000000000d');
select pg_temp.expect_error(format('select public.join_family(%L, %L)', current_setting('uji.keluarga'), 'ayah'), 'family_code_invalid');
select pg_temp.expect((select count(*) = 0 from public.family_activities) and (select count(*) = 0 from public.family_goals)
  and (select count(*) = 0 from public.family_appreciations) and (select count(*) = 0 from public.get_family_members()), 'orang luar tidak melihat isi');

-- Anak bisa menandai, tetapi tidak bisa mengubah agenda buatan orang lain.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select count(*) = 1 from public.family_appreciations), 'anak melihat apresiasi');
select public.set_family_activity_done((select id from public.family_activities), true);
select public.add_family_goal_progress((select id from public.family_goals), 1);
select public.add_family_goal_progress((select id from public.family_goals), 50);
select public.add_family_goal_progress((select id from public.family_goals), 1);
select pg_temp.expect((select progress = 2 from public.family_goals), 'hitungan berhenti di target');
update public.family_activities set title = 'Diubah anak';
delete from public.family_activities;
select pg_temp.expect((select title = 'Makan malam bersama' and done_at is not null from public.family_activities), 'agenda orang lain tidak berubah');

-- Wali keluar: anaknya ikut keluar, apresiasinya terhapus, dan pengelola diteruskan.
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.remove_family_member('00000000-0000-4000-8000-00000000000a');
set constraints all immediate;
set constraints all deferred;
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select pg_temp.expect((select count(*) = 0 from public.family_activities), 'anak ikut keluar bersama walinya');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect((select count(*) = 1 and bool_and(is_owner) from public.get_family_members()), 'pengelola diteruskan');
select pg_temp.expect((select count(*) = 0 from public.family_appreciations), 'apresiasi anggota yang keluar terhapus');

-- Izin wali dicabut: anak langsung keluar dari ruang.
select set_config('uji.keluarga', (select code from public.create_family_code()), true);
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select public.join_family(current_setting('uji.keluarga'), 'ayah');
select public.add_child_to_family('00000000-0000-4000-8000-00000000000b');
select public.withdraw_guardian_consent('00000000-0000-4000-8000-00000000000b');
set constraints all immediate;
set constraints all deferred;
select pg_temp.expect((select count(*) = 2 from public.get_family_members()), 'anak keluar saat izin dicabut');

-- Orang dewasa yang mengubah usianya menjadi anak juga keluar, dan ruang kosong terhapus.
select public.set_my_age_group('teen');
set constraints all immediate;
set constraints all deferred;
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect((select count(*) = 1 from public.get_family_members()), 'akun yang menjadi anak keluar');
select public.remove_family_member('00000000-0000-4000-8000-00000000000c');
set constraints all immediate;
set constraints all deferred;
select set_config('role', 'postgres', true);
select pg_temp.expect((select count(*) = 0 from public.families where name = 'Keluarga Uji')
  and (select count(*) = 0 from public.family_goals where title = 'Salat berjamaah'), 'ruang kosong terhapus');

-- Kelas dan Sedekah: katalog hanya bisa dibaca, dan rekening yang belum dikonfirmasi tidak terlihat.
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect((select count(*) = 2 from public.programs) and (select count(*) = 5 from public.program_options), 'katalog terbaca');
select pg_temp.expect_error($$update public.program_options set price = 1000$$, 'permission denied');
select pg_temp.expect_error($$update public.programs set accepts_payments = true$$, 'permission denied');
select pg_temp.expect_error($$select * from public.class_access$$, 'permission denied');
select pg_temp.expect((select count(*) = 0 from public.payment_accounts), 'rekening belum dikonfirmasi tersembunyi');

-- Pesanan: harga dari database, jumlah dan nama diperiksa, dan tombol dobel tidak membuat dua pesanan.
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f1', 'tidak-ada', 1, 'none', null, 'qris')$$, 'option_missing');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f1', 'quran-hafalan', 0, 'none', null, 'qris')$$, 'order_quantity');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f1', 'quran-hafalan', -2, 'none', null, 'qris')$$, 'order_quantity');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f1', 'quran-hafalan', 101, 'none', null, 'qris')$$, 'order_quantity');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f1', 'quran-hafalan', 1, 'other', '   ', 'qris')$$, 'order_dedication');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f1', 'quran-hafalan', 1, 'none', null, 'tunai')$$, 'check constraint');
select public.save_order('00000000-0000-4000-8000-0000000000f1', 'paket-lengkap', 3, 'other', '  Kakek   dan Nenek ', 'qris');
select public.save_order('00000000-0000-4000-8000-0000000000f1', 'paket-lengkap', 3, 'other', 'Kakek dan Nenek', 'qris');
select pg_temp.expect((select count(*) = 1 and bool_and(total = 450000 and dedication_name = 'Kakek dan Nenek' and is_simulation and status = 'pending_payment') from public.orders), 'satu pesanan simulasi dengan total yang benar');
select public.save_order('00000000-0000-4000-8000-0000000000f1', 'quran-hafalan', 2, 'none', 'diabaikan', 'bank_transfer');
select pg_temp.expect((select total = 200000 and dedication_name is null from public.orders), 'pesanan yang belum dibayar bisa diubah');
select pg_temp.expect_error($$update public.orders set status = 'verified'$$, 'permission denied');
select pg_temp.expect_error($$insert into public.order_events (order_id, status) values ('00000000-0000-4000-8000-0000000000f1', 'verified')$$, 'permission denied');
select pg_temp.expect_error($$select private.review_order('X', true)$$, 'permission denied');
select pg_temp.expect_error($$select private.mark_distributed('X', current_date)$$, 'permission denied');
select pg_temp.expect_error($$select * from private.orders_to_review$$, 'permission denied');

-- Kelas cukup didaftar sekali, dan tidak memuat niat sedekah.
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f2', 'paket-buku-miliki', 2, 'none', null, 'qris')$$, 'order_quantity');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f2', 'paket-buku-miliki', 1, 'father', null, 'qris')$$, 'check constraint');
select public.save_order('00000000-0000-4000-8000-0000000000f2', 'paket-buku-miliki', 1, 'none', null, 'qris');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f3', 'paket-buku-donasikan', 1, 'none', null, 'qris')$$, 'already_enrolled');

-- Bukti: tidak bisa dikirim sebelum berkasnya sampai, dan mengirim bukti bukan berarti berhasil.
select pg_temp.expect_error($$insert into public.payment_proofs (id, order_id, user_id, path, mime) values (gen_random_uuid(), '00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000c', 'x', 'image/webp')$$, 'permission denied');
select set_config('uji.bukti', public.create_payment_proof('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000f1', 'image/webp'), true);
select pg_temp.expect_error($$select public.submit_payment_proof('00000000-0000-4000-8000-0000000000d1')$$, 'proof_upload');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('bukti-pembayaran', '00000000-0000-4000-8000-00000000000c/lain.webp')$$, 'row-level security');
insert into storage.objects (bucket_id, name, metadata) values ('bukti-pembayaran', current_setting('uji.bukti'), '{"size": 100, "mimetype": "image/webp"}');
select public.submit_payment_proof('00000000-0000-4000-8000-0000000000d1');
select pg_temp.expect((select status = 'under_review' from public.orders where id = '00000000-0000-4000-8000-0000000000f1'), 'menunggu diperiksa');
select pg_temp.expect((select array_agg(status order by id) = '{pending_payment,proof_submitted,under_review}' from public.order_events where order_id = '00000000-0000-4000-8000-0000000000f1'), 'riwayat status lengkap');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f1', 'buku-inspirasi', 1, 'none', null, 'qris')$$, 'order_locked');
select pg_temp.expect_error($$select public.create_payment_proof('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000f1', 'image/webp')$$, 'order_locked');
delete from public.payment_proofs;
select pg_temp.expect((select count(*) = 1 from public.payment_proofs), 'bukti yang sudah dikirim tidak bisa ditarik');

-- Akun lain tidak melihat apa pun dan tidak bisa mengambil alih pesanan. Akun di bawah 18 tahun tidak bisa memesan.
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f9', 'quran-hafalan', 1, 'none', null, 'qris')$$, 'account_not_active');
select set_config('role', 'postgres', true);
insert into public.guardian_links (child_id, guardian_id) values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-00000000000c');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f9', 'quran-hafalan', 1, 'none', null, 'qris')$$, 'order_needs_adult');
select set_config('role', 'postgres', true);
update public.profiles set age_group = 'adult' where user_id = '00000000-0000-4000-8000-00000000000a';
delete from public.guardian_links where child_id = '00000000-0000-4000-8000-00000000000a';
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.orders) and (select count(*) = 0 from public.order_events)
  and (select count(*) = 0 from public.payment_proofs) and (select count(*) = 0 from public.list_my_payment_files())
  and (select count(*) = 0 from storage.objects where bucket_id = 'bukti-pembayaran'), 'akun lain tidak melihat transaksi');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f1', 'quran-hafalan', 1, 'none', null, 'qris')$$, 'order_locked');
select pg_temp.expect_error($$select public.cancel_order('00000000-0000-4000-8000-0000000000f2')$$, 'order_locked');
select pg_temp.expect_error($$select public.create_payment_proof('00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-0000000000f2', 'image/webp')$$, 'order_locked');
select pg_temp.expect_error($$select public.submit_payment_proof('00000000-0000-4000-8000-0000000000d1')$$, 'order_locked');

-- Pengelola menolak, pengguna mengirim ulang, lalu pengelola menerima.
select set_config('role', 'postgres', true);
select set_config('uji.pesanan', (select r.code from private.orders_to_review r join public.orders o using (code) where o.id = '00000000-0000-4000-8000-0000000000f1'), true);
select pg_temp.expect_error($$select private.review_order(current_setting('uji.pesanan'), false)$$, 'Tulis alasannya');
select private.review_order(current_setting('uji.pesanan'), false, 'Nominalnya belum terlihat.');
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect((select status = 'rejected' and review_note is not null from public.orders where id = '00000000-0000-4000-8000-0000000000f1'), 'alasan penolakan terbaca');
select set_config('uji.bukti', public.create_payment_proof('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000f1', 'image/jpeg'), true);
insert into storage.objects (bucket_id, name, metadata) values ('bukti-pembayaran', current_setting('uji.bukti'), '{"size": 100, "mimetype": "image/jpeg"}');
select public.submit_payment_proof('00000000-0000-4000-8000-0000000000d2');
select set_config('role', 'postgres', true);
select private.review_order(current_setting('uji.pesanan'), true);
select pg_temp.expect((select status = 'verified' and distribution is null from public.orders where code = current_setting('uji.pesanan')), 'simulasi tidak pernah masuk antrean penyaluran');
select pg_temp.expect_error($$select private.mark_distributed(current_setting('uji.pesanan'), current_date)$$, 'belum menunggu penyaluran');

-- Setelah dikonfirmasi pengelola, pesanan baru menjadi sungguhan dan rekeningnya hanya terlihat oleh pembayarnya.
insert into public.class_access values ('quranic-parenting', 1, 'https://zoom.us/j/uji');
select pg_temp.expect_error($$update public.payment_accounts set confirmed_at = now() where method = 'qris'$$, 'check constraint');
update public.payment_accounts set confirmed_at = now() where method = 'bank_transfer';
update public.programs set accepts_payments = true;
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect((select count(*) = 0 from public.payment_accounts), 'pesanan simulasi tidak membuka rekening');
select pg_temp.expect((select array_agg(m) = '{bank_transfer}' from public.get_payment_methods('sedekah-penghafal-quran') m), 'hanya metode yang dikonfirmasi');
select pg_temp.expect_error($$select public.save_order('00000000-0000-4000-8000-0000000000f4', 'quran-hafalan', 1, 'parents', null, 'qris')$$, 'method_unavailable');
select public.save_order('00000000-0000-4000-8000-0000000000f4', 'quran-hafalan', 1, 'parents', null, 'bank_transfer');
select pg_temp.expect((select not is_simulation from public.orders where id = '00000000-0000-4000-8000-0000000000f4')
  and (select count(*) = 1 from public.payment_accounts), 'pesanan sungguhan membuka rekening');
select public.save_order('00000000-0000-4000-8000-0000000000f5', 'paket-buku-donasikan', 1, 'none', null, 'bank_transfer');
select pg_temp.expect((select status = 'cancelled' from public.orders where id = '00000000-0000-4000-8000-0000000000f2'), 'simulasi digantikan pendaftaran sungguhan');
select pg_temp.expect((select count(*) = 0 from public.get_class_access('quranic-parenting')), 'tautan kelas tertutup sebelum lunas');
select pg_temp.expect_error($$select * from private.paid_orders$$, 'permission denied');
select public.create_payment_proof('00000000-0000-4000-8000-0000000000d4', '00000000-0000-4000-8000-0000000000f4', 'image/webp');
select public.create_payment_proof('00000000-0000-4000-8000-0000000000d5', '00000000-0000-4000-8000-0000000000f5', 'image/webp');
insert into storage.objects (bucket_id, name, metadata)
  select 'bukti-pembayaran', path, '{"size": 100, "mimetype": "image/webp"}' from public.payment_proofs where submitted_at is null;
select public.submit_payment_proof('00000000-0000-4000-8000-0000000000d4');
select public.submit_payment_proof('00000000-0000-4000-8000-0000000000d5');
select pg_temp.expect_error($$select public.cancel_order('00000000-0000-4000-8000-0000000000f4')$$, 'order_locked');

-- Notifikasi bukti baru: hanya ke pemeriksa, hanya pesanan sungguhan, dan satu kali per bukti.
select pg_temp.expect_error($$select * from private.payment_reviewers$$, 'permission denied');
select pg_temp.expect_error($$select private.due_payment_pushes()$$, 'permission denied');
select set_config('role', 'postgres', true);
create function pg_temp.payments_due_when(p_change text) returns bigint language plpgsql as $$
declare v_count bigint;
begin
  begin
    execute p_change;
    select count(*) into v_count from private.due_payment_pushes();
    raise exception 'batalkan_uji';
  exception when raise_exception then
    if sqlerrm <> 'batalkan_uji' then raise; end if;
  end;
  return v_count;
end $$;
delete from public.push_subscriptions;
insert into auth.sessions (id, user_id) values
  ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-00000000000a'),
  ('00000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-00000000000c');
select pg_temp.login('00000000-0000-4000-8000-00000000000c', '00000000-0000-4000-8000-000000000013');
select pg_temp.subscribe('https://fcm.googleapis.com/hp-pembeli');
select set_config('role', 'postgres', true);
select pg_temp.expect(pg_temp.payments_due_when('select 1') = 0, 'belum ada pemeriksa');
insert into private.payment_reviewers (user_id) values ('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect(pg_temp.payments_due_when('select 1') = 0, 'menunggu pemeriksa menyalakan notifikasi');
select pg_temp.login('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000011');
select pg_temp.subscribe('https://fcm.googleapis.com/hp-pemeriksa');
select set_config('role', 'postgres', true);
select pg_temp.expect(pg_temp.payments_due_when('select 1') = 2, 'dua bukti baru');
select pg_temp.expect(pg_temp.payments_due_when($$update public.orders set is_simulation = true$$) = 0, 'simulasi tidak diberitahukan');
select pg_temp.expect(pg_temp.payments_due_when($$select private.review_order(code, true) from public.orders where status = 'under_review'$$) = 0, 'yang sudah diperiksa tidak diberitahukan');
select pg_temp.expect(pg_temp.payments_due_when($$update public.payment_proofs set submitted_at = submitted_at - interval '25 hours'$$) = 0, 'terlalu lama');
select pg_temp.expect(pg_temp.payments_due_when($$insert into public.payment_proofs (id, order_id, user_id, path, mime, submitted_at)
  select gen_random_uuid(), order_id, user_id, path || '-lama', mime, submitted_at - interval '1 hour' from public.payment_proofs where submitted_at is not null$$) = 2, 'hanya bukti terbaru');
select set_config('role', 'service_role', true);
select set_config('uji.kiriman', (select jsonb_agg(m) from jsonb_array_elements(public.push_claim('uji') -> 'messages') m where m ->> 'kind' = 'payment')::text, true);
select pg_temp.expect(jsonb_array_length(current_setting('uji.kiriman')::jsonb) = 2
  and (select bool_and(m ->> 'title' ~ '^Bukti Rp[0-9.]+, BH-[0-9A-F]{8}$' and jsonb_array_length(m -> 'devices') = 1
    and m #>> '{devices,0,endpoint}' = 'https://fcm.googleapis.com/hp-pemeriksa')
    from jsonb_array_elements(current_setting('uji.kiriman')::jsonb) m), 'bukti hanya terkirim ke HP pemeriksa');
select set_config('role', 'postgres', true);
select pg_temp.expect(pg_temp.payments_due_when('select 1') = 0, 'bukti tidak terkirim ganda');
select pg_temp.expect(pg_temp.payments_due_when($$update private.push_deliveries set claimed_at = now() - interval '3 minutes'$$) = 2, 'bukti yang gagal terkirim dicoba lagi');
select set_config('role', 'service_role', true);
select public.push_finish(current_setting('uji.kiriman')::jsonb, '{}');
select set_config('role', 'postgres', true);
select pg_temp.expect(pg_temp.payments_due_when($$update private.push_deliveries set claimed_at = now() - interval '3 minutes'$$) = 0, 'bukti yang terkirim tidak diulang');
select private.review_order(code, true) from public.orders where status = 'under_review';
select pg_temp.expect((select count(*) = 2 and count(*) filter (where dedicated_to = 'Ayah & Ibu') = 1 and bool_and(paid_at is not null)
  from private.paid_orders r join public.orders o using (code) where o.user_id = '00000000-0000-4000-8000-00000000000c'), 'niat terbaca pengelola');
select private.mark_distributed(code, current_date) from public.orders where distribution = 'awaiting_distribution';
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select pg_temp.expect((select distribution = 'distributed' from public.orders where id = '00000000-0000-4000-8000-0000000000f4')
  and (select distribution is null from public.orders where id = '00000000-0000-4000-8000-0000000000f5'), 'penyaluran hanya untuk sedekah');
select pg_temp.expect((select count(*) = 1 from public.get_class_access('quranic-parenting')), 'peserta sah melihat tautan kelas');
select pg_temp.login('00000000-0000-4000-8000-00000000000a');
select pg_temp.expect((select count(*) = 0 from public.get_class_access('quranic-parenting'))
  and (select count(*) = 0 from public.payment_accounts), 'akun lain tidak melihat tautan dan rekening');

-- Akun yang dihapus membawa pesanannya.
select pg_temp.login('00000000-0000-4000-8000-00000000000c');
select public.delete_my_account();
select set_config('role', 'postgres', true);
select pg_temp.expect((select count(*) = 0 from public.orders where user_id = '00000000-0000-4000-8000-00000000000c')
  and (select count(*) = 0 from public.order_events where order_id::text like '00000000-0000-4000-8000-0000000000f%')
  and (select count(*) = 0 from public.payment_proofs where user_id = '00000000-0000-4000-8000-00000000000c'), 'pesanan ikut terhapus');

-- Penghapusan akun membersihkan seluruh data.
select pg_temp.login('00000000-0000-4000-8000-00000000000b');
select public.delete_my_account();
select set_config('role', 'postgres', true);
select pg_temp.expect((select count(*) = 0 from public.initiative_logs where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.xp_ledger where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.care_reminders where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.care_snoozes where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.habits where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.habit_logs where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.journals where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.journal_drafts where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.push_subscriptions where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.challenge_runs where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.quran_reading_progress where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.quran_bookmarks where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.quran_settings where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.tasbih_counters where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.parent_letters where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.time_capsules where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.story_progress where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.ramadan_goals where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.ramadan_activity_logs where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.memory_entries where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.memory_attachments where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.ai_settings where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.ai_conversations where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.ai_messages where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from public.ai_requests where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from auth.users where id = '00000000-0000-4000-8000-00000000000b'), 'data terhapus');

rollback;
\echo 'Semua pengujian keamanan lulus.'
