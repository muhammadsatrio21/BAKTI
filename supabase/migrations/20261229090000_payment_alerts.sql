-- Notifikasi ke HP pemeriksa setiap ada bukti pembayaran sungguhan yang baru.
-- Memakai jalur yang sama dengan pengingat: push_tick() -> send-reminders -> push_claim() dan push_finish().

-- Akun yang mencocokkan uang masuk. Diisi pengelola di SQL Editor (docs/pembayaran.md), dan hanya memberi
-- notifikasi. Hak memeriksa pesanan tetap di SQL Editor.
create table private.payment_reviewers (
  user_id uuid primary key references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.payment_reviewers enable row level security;
revoke all on private.payment_reviewers from public, anon, authenticated;

create function private.active_payment_reviewers() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select r.user_id from private.payment_reviewers r where private.is_active(r.user_id);
$$;

-- Bukti yang masih menunggu diperiksa dan belum diberitahukan. Simulasi tidak ikut, karena tidak ada uang yang masuk.
-- Batasnya 24 jam, bukan 15 menit seperti pengingat, supaya gangguan sesaat tidak menghilangkan kabarnya.
create function private.due_payment_pushes() returns table (reminder_id uuid, occurs_at timestamp)
language sql stable security definer set search_path = '' as $$
  select p.id, p.submitted_at at time zone 'UTC'
  from public.payment_proofs p join public.orders o on o.id = p.order_id
  where o.status = 'under_review' and not o.is_simulation
    and p.submitted_at > now() - interval '24 hours'
    -- Setelah ditolak lalu dikirim ulang, hanya bukti terbaru yang perlu diperiksa.
    and not exists (select 1 from public.payment_proofs n where n.order_id = p.order_id and n.submitted_at > p.submitted_at)
    and exists (select 1 from public.push_subscriptions s where s.user_id in (select private.active_payment_reviewers()))
    and not exists (
      select 1 from private.push_deliveries x
      where x.reminder_id = p.id and (x.sent_at is not null or x.claimed_at > now() - interval '2 minutes'));
$$;
revoke all on function private.active_payment_reviewers(), private.due_payment_pushes() from public, anon, authenticated;

create or replace function private.push_tick() returns void
language plpgsql security definer set search_path = '' as $$
declare v_config private.push_config;
begin
  select * into v_config from private.push_config;
  if v_config.function_url is null or not (exists (select 1 from private.due_pushes())
    or exists (select 1 from private.due_payment_pushes())) then return; end if;
  perform net.http_post(
    url := v_config.function_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', v_config.secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
end $$;

create or replace function public.push_claim(p_secret text) returns jsonb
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
        select due.reminder_id, due.occurs_at from (
          select * from private.due_pushes() union all select * from private.due_payment_pushes()
        ) due order by due.occurs_at limit 200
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
        from public.push_subscriptions s
        where s.user_id = r.user_id or (r.kind = 'payment' and s.user_id in (select private.active_payment_reviewers())))))
    into v_messages
    from claimed c
    join (
      select id, user_id, kind, title from public.care_reminders
      union all
      select id, user_id, 'habit', title from public.habits
      union all
      select id, user_id, 'capsule', title from public.time_capsules
      union all
      select sahur_id, user_id, 'sahur', '' from public.ramadan_goals
      union all
      select iftar_id, user_id, 'iftar', '' from public.ramadan_goals
      union all
      -- Tanpa pemilik, karena dikirim ke pemeriksa. Nama pembeli sengaja tidak ikut.
      select p.id, null, 'payment', 'Bukti Rp' || replace(to_char(o.total, 'FM999,999,999,999'), ',', '.') || ', ' || o.code
        from public.payment_proofs p join public.orders o on o.id = p.order_id
    ) r on r.id = c.reminder_id;
  end if;

  return jsonb_build_object('public_key', v_config.public_key, 'private_key', v_config.private_key,
    'messages', coalesce(v_messages, '[]'));
end $$;
