-- Notifikasi pengingat ke HP (Web Push).
--
-- Alur: penjadwal (berkas push_schedule) memeriksa private.due_pushes() setiap menit, lalu memanggil
-- Edge Function send-reminders. Function itu mengambil kiriman lewat push_claim() dan melapor lewat push_finish().

-- Satu baris per perangkat yang mengizinkan notifikasi.
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  -- Terikat pada sesi login: begitu perangkat keluar dari akun, notifikasinya ikut berhenti.
  session_id uuid not null unique references auth.sessions (id) on delete cascade,
  -- Hanya layanan push resmi milik browser, supaya server tidak bisa disuruh menghubungi alamat lain.
  endpoint text not null unique check (char_length(endpoint) <= 1000 and endpoint ~
    '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)/'),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{80,100}=*$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{20,30}=*$'),
  -- false = judul pengingat tidak pernah dikirim, jadi tidak muncul di layar kunci.
  show_details boolean not null default false,
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

create trigger limit_push_subscriptions before insert on public.push_subscriptions
  for each row execute function private.limit_rows('10');

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
-- Alamat dan kunci perangkat sengaja tidak bisa dibaca dari aplikasi.
grant select (user_id, show_details), update (show_details), delete on public.push_subscriptions to authenticated;

create policy "Perangkat ini saja" on public.push_subscriptions for all to authenticated
  using (user_id = (select auth.uid()) and session_id = (select (auth.jwt() ->> 'session_id')::uuid))
  with check (user_id = (select auth.uid()) and session_id = (select (auth.jwt() ->> 'session_id')::uuid));

-- Pengaturan pengirim. Schema private tidak terbuka lewat API, dan tidak ada peran aplikasi yang diberi izin.
create table private.push_config (
  singleton boolean primary key default true check (singleton),
  function_url text,
  -- Kunci pengenal BHAKTI di layanan push. Dibuat sendiri oleh Edge Function saat pertama kali dipanggil.
  public_key text,
  private_key text,
  -- Hanya penjadwal yang tahu, supaya orang lain tidak bisa menjalankan pengirim.
  secret text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
insert into private.push_config default values;

-- Catatan kiriman, agar satu pengingat tidak terkirim dua kali.
create table private.push_deliveries (
  reminder_id uuid not null references public.care_reminders (id) on delete cascade,
  occurs_at timestamp not null,
  claimed_at timestamptz not null default now(),
  sent_at timestamptz,
  primary key (reminder_id, occurs_at)
);
create index push_deliveries_occurs_idx on private.push_deliveries (occurs_at);

alter table private.push_config enable row level security;
alter table private.push_deliveries enable row level security;
revoke all on private.push_config, private.push_deliveries from public, anon, authenticated;

-- Pengingat yang jamnya baru lewat (paling lama 15 menit) dan belum terkirim, menurut jam setempat pengguna.
-- Aturan tanggalnya harus sama dengan occursOn() di src/features/care/agenda.ts.
create function private.due_pushes() returns table (reminder_id uuid, occurs_at timestamp)
language sql stable security definer set search_path = '' as $$
  select r.id, d.day + r.at_time
  from public.care_reminders r
  join public.user_preferences p on p.user_id = r.user_id
  cross join lateral (select now() at time zone p.timezone as local_now) n
  -- Kemarin ikut diperiksa untuk pengingat menjelang tengah malam.
  cross join lateral (values (n.local_now::date), (n.local_now::date - 1)) as d (day)
  where r.is_active
    and d.day + r.at_time between n.local_now - interval '15 minutes' and n.local_now
    and d.day >= r.starts_on
    and case r.repeats
      when 'once' then d.day = r.starts_on
      when 'daily' then r.ends_on is null or d.day <= r.ends_on
      else (d.day - r.starts_on) % 7 = 0 and (r.ends_on is null or d.day <= r.ends_on)
    end
    -- Pengingat yang dibuat setelah jamnya lewat baru mulai besok.
    and d.day + r.at_time >= date_trunc('minute', r.created_at at time zone p.timezone)
    -- Sama dengan getAvailableKinds() di src/features/care/config.ts. Penting agar tidak ada ajakan
    -- menelepon orang tua yang sudah wafat.
    and not (p.family_context = 'passed' and r.kind in ('medicine', 'checkup', 'contact'))
    and not (p.content <> 'islamic' and r.kind = 'prayer')
    and exists (select 1 from public.push_subscriptions s where s.user_id = r.user_id)
    and private.is_active(r.user_id)
    and not exists (select 1 from public.care_logs l where l.reminder_id = r.id and l.day = d.day)
    -- Kiriman yang gagal di tengah jalan dicoba lagi setelah 2 menit.
    and not exists (
      select 1 from private.push_deliveries x
      where x.reminder_id = r.id and x.occurs_at = d.day + r.at_time
        and (x.sent_at is not null or x.claimed_at > now() - interval '2 minutes'));
$$;

-- ---------------------------------------------------------------------------
-- Fungsi untuk aplikasi
-- ---------------------------------------------------------------------------

create function public.get_push_key() returns text
language sql stable security definer set search_path = '' as $$
  select public_key from private.push_config;
$$;

create function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_active();
  v_session uuid := (auth.jwt() ->> 'session_id')::uuid;
begin
  -- Satu perangkat hanya milik satu akun: yang terakhir menyalakan.
  delete from public.push_subscriptions where endpoint = p_endpoint or session_id = v_session;
  insert into public.push_subscriptions (user_id, session_id, endpoint, p256dh, auth)
    values (v_user, v_session, p_endpoint, p_p256dh, p_auth);
end $$;

-- ---------------------------------------------------------------------------
-- Fungsi untuk Edge Function send-reminders (hanya service_role)
-- ---------------------------------------------------------------------------

create function public.push_claim(p_secret text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_config private.push_config;
  v_messages jsonb;
begin
  select * into v_config from private.push_config;
  if p_secret is distinct from v_config.secret then
    raise exception 'push_forbidden' using errcode = 'P0001';
  end if;

  -- Tanpa kunci belum ada yang bisa dikirim, jadi jangan tandai apa pun.
  if v_config.public_key is not null then
    with claimed as (
      insert into private.push_deliveries as x (reminder_id, occurs_at)
        select due.reminder_id, due.occurs_at from private.due_pushes() due order by due.occurs_at limit 200
        on conflict (reminder_id, occurs_at) do update set claimed_at = now()
          where x.sent_at is null and x.claimed_at <= now() - interval '2 minutes'
        returning x.reminder_id, x.occurs_at
    )
    select jsonb_agg(jsonb_build_object(
      'reminder_id', c.reminder_id,
      'occurs_at', c.occurs_at,
      'kind', r.kind,
      'title', r.title,
      'devices', (
        select jsonb_agg(jsonb_build_object('id', s.id, 'endpoint', s.endpoint, 'p256dh', s.p256dh,
          'auth', s.auth, 'show_details', s.show_details))
        from public.push_subscriptions s where s.user_id = r.user_id)))
    into v_messages
    from claimed c join public.care_reminders r on r.id = c.reminder_id;
  end if;

  return jsonb_build_object('public_key', v_config.public_key, 'private_key', v_config.private_key,
    'messages', coalesce(v_messages, '[]'));
end $$;

-- Kunci hanya bisa diisi sekali, karena menggantinya mematikan notifikasi di semua perangkat.
create function public.push_set_keys(p_public_key text, p_private_key text) returns void
language sql security definer set search_path = '' as $$
  update private.push_config set public_key = p_public_key, private_key = p_private_key
    where singleton and public_key is null;
$$;

-- p_sent = [{reminder_id, occurs_at}], p_gone = perangkat yang sudah mencabut izin.
create function public.push_finish(p_sent jsonb, p_gone uuid[]) returns void
language sql security definer set search_path = '' as $$
  update private.push_deliveries x set sent_at = now()
    from jsonb_to_recordset(p_sent) as s (reminder_id uuid, occurs_at timestamp)
    where x.reminder_id = s.reminder_id and x.occurs_at = s.occurs_at;
  delete from public.push_subscriptions where id = any (p_gone);
$$;

revoke all on function private.due_pushes() from public;
revoke all on function public.get_push_key(), public.save_push_subscription(text, text, text),
  public.push_claim(text), public.push_set_keys(text, text), public.push_finish(jsonb, uuid[])
  from public, anon, authenticated;
grant execute on function public.get_push_key(), public.save_push_subscription(text, text, text) to authenticated;
grant execute on function public.push_claim(text), public.push_set_keys(text, text), public.push_finish(jsonb, uuid[])
  to service_role;
