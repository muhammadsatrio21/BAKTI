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
  and (select count(*) = 0 from public.story_progress where user_id = '00000000-0000-4000-8000-00000000000b')
  and (select count(*) = 0 from auth.users where id = '00000000-0000-4000-8000-00000000000b'), 'data terhapus');

rollback;
\echo 'Semua pengujian keamanan lulus.'
