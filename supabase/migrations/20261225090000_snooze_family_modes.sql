-- Tunda pengingat untuk hari ini, serta misi tambahan untuk pengguna yang berjauhan dan yang orang tuanya sudah wafat.

-- ---------------------------------------------------------------------------
-- Tunda pengingat
-- ---------------------------------------------------------------------------

-- Jam baru sebuah pengingat, hanya untuk satu hari. Jadwal aslinya tidak berubah.
create table public.care_snoozes (
  reminder_id uuid not null,
  user_id uuid not null,
  day date not null,
  at_time time not null,
  primary key (reminder_id, day),
  foreign key (reminder_id, user_id) references public.care_reminders (id, user_id) on delete cascade
);
create index care_snoozes_user_idx on public.care_snoozes (user_id, day);

alter table public.care_snoozes enable row level security;
revoke all on public.care_snoozes from anon, authenticated;
-- Menambah hanya lewat snooze_reminder(). Menghapus berarti membatalkan penundaan.
grant select, delete on public.care_snoozes to authenticated;
create policy "Lihat penundaan sendiri" on public.care_snoozes for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));
create policy "Batalkan penundaan sendiri" on public.care_snoozes for delete to authenticated
  using (user_id = (select auth.uid()) and (select private.is_active((select auth.uid()))));

-- Menunda pengingat hari ini, dihitung dari sekarang atau dari jamnya jika belum tiba.
create function public.snooze_reminder(p_reminder uuid, p_minutes integer) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_now timestamp;
  v_at time;
  v_new timestamp;
begin
  if p_minutes is null or p_minutes not in (15, 60, 180) then
    raise exception 'snooze_invalid' using errcode = 'P0001';
  end if;
  select date_trunc('minute', now() at time zone p.timezone) into v_now
    from public.user_preferences p where p.user_id = v_user;

  -- Penundaan kemarin dan sebelumnya sudah tidak berguna.
  delete from public.care_snoozes where user_id = v_user and day < v_now::date;

  select coalesce(s.at_time, r.at_time) into v_at
    from public.care_reminders r
    left join public.care_snoozes s on s.reminder_id = r.id and s.day = v_now::date
    where r.id = p_reminder and r.user_id = v_user and r.is_active
    for update of r;
  if v_at is null then
    raise exception 'reminder_missing' using errcode = 'P0001';
  end if;

  v_new := greatest(v_now, v_now::date + v_at) + make_interval(mins => p_minutes);
  if v_new::date > v_now::date then
    raise exception 'snooze_too_late' using errcode = 'P0001';
  end if;
  insert into public.care_snoozes (reminder_id, user_id, day, at_time)
    values (p_reminder, v_user, v_now::date, v_new::time)
    on conflict (reminder_id, day) do update set at_time = excluded.at_time;
end $$;

revoke all on function public.snooze_reminder(uuid, integer) from public, anon;
grant execute on function public.snooze_reminder(uuid, integer) to authenticated;

-- Jadwal yang diubah berlaku apa adanya, jadi penundaan lamanya dihapus.
create function private.clear_snoozes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.care_snoozes where reminder_id = new.id;
  return null;
end $$;
revoke all on function private.clear_snoozes() from public;
create trigger clear_snoozes after update of at_time, repeats, starts_on, ends_on on public.care_reminders
  for each row when ((old.at_time, old.repeats, old.starts_on, old.ends_on)
    is distinct from (new.at_time, new.repeats, new.starts_on, new.ends_on))
  execute function private.clear_snoozes();

-- Sama dengan versi di habits_journal, ditambah pengingat yang ditunda.
create or replace function private.due_pushes() returns table (reminder_id uuid, occurs_at timestamp)
language sql stable security definer set search_path = '' as $$
  with candidates as (
    select r.id, r.user_id, r.at_time, r.created_at, r.starts_on, r.ends_on, r.repeats, r.kind, null::smallint[] as days
      from public.care_reminders r where r.is_active
    union all
    select h.id, h.user_id, h.remind_at, h.created_at, null, null, 'habit', 'habit', h.days
      from public.habits h where h.is_active and h.remind_at is not null
    union all
    select r.id, r.user_id, s.at_time, r.created_at, s.day, null, 'once', r.kind, null
      from public.care_snoozes s join public.care_reminders r on r.id = s.reminder_id where r.is_active
  )
  select r.id, d.day + r.at_time
  from candidates r
  join public.user_preferences p on p.user_id = r.user_id
  cross join lateral (select now() at time zone p.timezone as local_now) n
  -- Kemarin ikut diperiksa untuk pengingat menjelang tengah malam.
  cross join lateral (values (n.local_now::date), (n.local_now::date - 1)) as d (day)
  where d.day + r.at_time between n.local_now - interval '15 minutes' and n.local_now
    and case r.repeats
      when 'habit' then (extract(isodow from d.day)::smallint - 1) = any (r.days)
      when 'once' then d.day = r.starts_on
      when 'daily' then d.day >= r.starts_on and (r.ends_on is null or d.day <= r.ends_on)
      else d.day >= r.starts_on and (d.day - r.starts_on) % 7 = 0 and (r.ends_on is null or d.day <= r.ends_on)
    end
    -- Pengingat yang ditunda hanya dikirim pada jam barunya.
    and not exists (
      select 1 from public.care_snoozes s where s.reminder_id = r.id and s.day = d.day and s.at_time > r.at_time)
    -- Pengingat yang dibuat setelah jamnya lewat baru mulai besok.
    and d.day + r.at_time >= date_trunc('minute', r.created_at at time zone p.timezone)
    -- Sama dengan getAvailableKinds() di src/features/care/config.ts. Penting agar tidak ada ajakan
    -- menelepon orang tua yang sudah wafat.
    and not (p.family_context = 'passed' and r.kind in ('medicine', 'checkup', 'contact'))
    and not (p.content <> 'islamic' and r.kind = 'prayer')
    and exists (select 1 from public.push_subscriptions s where s.user_id = r.user_id)
    and private.is_active(r.user_id)
    and not exists (select 1 from public.care_logs l where l.reminder_id = r.id and l.day = d.day)
    and not exists (select 1 from public.habit_logs l where l.habit_id = r.id and l.day = d.day)
    -- Kiriman yang gagal di tengah jalan dicoba lagi setelah 2 menit.
    and not exists (
      select 1 from private.push_deliveries x
      where x.reminder_id = r.id and x.occurs_at = d.day + r.at_time
        and (x.sent_at is not null or x.claimed_at > now() - interval '2 minutes'));
$$;

-- ---------------------------------------------------------------------------
-- Katalog misi
-- ---------------------------------------------------------------------------

-- Teks umum, tanpa kutipan ayat atau hadis.
insert into public.mission_templates
  (id, title, description, benefit, category, xp_rule, minutes, content, age_groups, family_contexts) values
  -- Tinggal berjauhan. Sebagian bisa dikerjakan tanpa HP, misalnya oleh santri di pondok.
  ('kabar-singkat', 'Kirim kabar singkat', 'Tulis satu atau dua kalimat tentang harimu untuk keluarga. Kalau sedang tidak memegang HP, tulis dulu di kertas.', 'Kabar sederhana sudah cukup untuk membuat keluarga merasa dekat.', 'lisan', 'simple', 5, 'universal', '{under_13,teen,adult}', '{apart}'),
  ('cerita-untuk-nanti', 'Simpan cerita untuk nanti', 'Catat satu hal menarik hari ini untuk kamu ceritakan saat menelepon atau pulang.', 'Obrolan jadi lebih hangat karena ada cerita yang dibawa.', 'kebersamaan', 'simple', 5, 'universal', '{under_13,teen,adult}', '{apart}'),
  ('jaga-diri-di-rantau', 'Jaga dirimu di rantau', 'Makan teratur dan istirahat yang cukup hari ini.', 'Merawat diri juga cara menenangkan keluarga yang jauh.', 'kemandirian', 'simple', 10, 'universal', '{under_13,teen,adult}', '{apart}'),
  -- Orang tua sudah wafat.
  ('rawat-peninggalan', 'Rawat satu peninggalan', 'Rapikan satu foto, buku, atau barang peninggalan orang tuamu.', 'Menjaga barang kenangan membuat ceritanya tidak hilang.', 'tanggung-jawab', 'simple', 10, 'universal', '{under_13,teen,adult,senior}', '{passed}'),
  ('ceritakan-tentang-mereka', 'Ceritakan tentang mereka', 'Bagikan satu cerita baik tentang orang tuamu kepada saudara atau orang yang kamu percaya.', 'Mengenang bersama terasa lebih ringan daripada sendirian.', 'kebersamaan', 'simple', 10, 'universal', '{under_13,teen,adult,senior}', '{passed}');
