-- Penjadwal notifikasi. Dijalankan di Supabase karena paket gratis Vercel paling cepat setiap 15 menit.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- Edge Function hanya dipanggil jika memang ada yang harus dikirim.
create function private.push_tick() returns void
language plpgsql security definer set search_path = '' as $$
declare v_config private.push_config;
begin
  select * into v_config from private.push_config;
  if v_config.function_url is null or not exists (select 1 from private.due_pushes()) then return; end if;
  perform net.http_post(
    url := v_config.function_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', v_config.secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
end $$;
revoke all on function private.push_tick() from public;

select cron.schedule('bhakti-kirim-pengingat', '* * * * *', 'select private.push_tick()');
select cron.schedule('bhakti-bersihkan-catatan-kiriman', '17 19 * * *', $$
  delete from private.push_deliveries where occurs_at < now() - interval '7 days';
  delete from cron.job_run_details where end_time < now() - interval '7 days';
$$);
