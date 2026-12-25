-- Persiapan pembayaran sungguhan. Tidak membuka pembayaran: itu tetap langkah pengelola di docs/pembayaran.md.

-- Metode yang bisa dipakai membayar sungguhan. Kosong berarti programnya masih simulasi.
create function public.get_payment_methods(p_program text) returns setof text
language sql stable security definer set search_path = '' as $$
  select a.method from public.programs p join public.payment_accounts a on a.organizer_id = p.organizer_id
  where p.id = p_program and p.accepts_payments and a.confirmed_at is not null order by a.method desc;
$$;
revoke all on function public.get_payment_methods(text) from public, anon;
grant execute on function public.get_payment_methods(text) to authenticated;

-- Dibanding versi sebelumnya: metode yang belum dikonfirmasi ditolak begitu programnya dibuka, bukan diam-diam
-- menjadi simulasi, dan pendaftaran kelas sungguhan menggantikan percobaan simulasinya.
create or replace function public.save_order(p_id uuid, p_option text, p_quantity integer, p_dedication text,
  p_dedication_name text, p_method text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_payer();
  v_option public.program_options;
  v_program public.programs;
  v_methods text[];
  v_is_simulation boolean;
  v_name text := case when p_dedication = 'other' then nullif(btrim(regexp_replace(p_dedication_name, '\s+', ' ', 'g')), '') end;
begin
  select * into v_option from public.program_options where id = p_option and is_available;
  select * into v_program from public.programs where id = v_option.program_id and is_published;
  if v_program.id is null then raise exception 'option_missing' using errcode = 'P0001'; end if;
  if p_quantity is null or p_quantity not between 1 and v_option.max_quantity then
    raise exception 'order_quantity' using errcode = 'P0001';
  end if;
  if p_dedication = 'other' and (v_name is null or char_length(v_name) not between 2 and 100) then
    raise exception 'order_dedication' using errcode = 'P0001';
  end if;

  v_methods := array(select public.get_payment_methods(v_program.id));
  v_is_simulation := cardinality(v_methods) = 0;
  if not v_is_simulation and not coalesce(p_method = any (v_methods), false) then
    raise exception 'method_unavailable' using errcode = 'P0001';
  end if;

  -- Permintaan dari akun yang sama diproses bergantian.
  perform 1 from public.profiles where user_id = v_user for update;

  update public.orders set program_id = v_program.id, kind = v_program.kind, option_id = v_option.id,
      quantity = p_quantity, unit_price = v_option.price, dedication = p_dedication, dedication_name = v_name,
      method = p_method, is_simulation = v_is_simulation, updated_at = now()
    where id = p_id and user_id = v_user and status = 'pending_payment';
  if found then return; end if;
  if exists (select 1 from public.orders where id = p_id) then
    raise exception 'order_locked' using errcode = 'P0001';
  end if;

  -- Percobaan simulasi tidak menghalangi pendaftaran sungguhan.
  if not v_is_simulation then
    update public.orders set status = 'cancelled', updated_at = now()
      where user_id = v_user and program_id = v_program.id and kind = 'class' and is_simulation and status <> 'cancelled';
  end if;
  if v_program.kind = 'class' and exists (select 1 from public.orders
    where user_id = v_user and program_id = v_program.id and status <> 'cancelled') then
    raise exception 'already_enrolled' using errcode = 'P0001';
  end if;
  if (select count(*) from public.orders where user_id = v_user and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'order_limit' using errcode = 'P0001';
  end if;
  insert into public.orders (id, user_id, program_id, kind, option_id, quantity, unit_price, dedication, dedication_name,
      method, is_simulation)
    values (p_id, v_user, v_program.id, v_program.kind, v_option.id, p_quantity, v_option.price, p_dedication, v_name,
      p_method, v_is_simulation);
end $$;

-- Untuk pengelola: pesanan sungguhan yang sudah lunas, lengkap dengan niatnya, untuk penyaluran dan daftar peserta.
create view private.paid_orders as
  select o.code, o.kind, p.title as program, t.title as option, o.quantity, o.total, u.display_name as buyer,
    case o.dedication when 'self' then u.display_name when 'father' then 'Ayah' when 'mother' then 'Ibu'
      when 'parents' then 'Ayah & Ibu' when 'other' then o.dedication_name end as dedicated_to,
    (select max(e.created_at) from public.order_events e where e.order_id = o.id and e.status = 'verified') as paid_at,
    o.distribution, o.distributed_on
  from public.orders o join public.programs p on p.id = o.program_id
    join public.program_options t on t.id = o.option_id join public.profiles u on u.user_id = o.user_id
  where o.status = 'verified' and not o.is_simulation order by paid_at;
revoke all on private.paid_orders from public, anon, authenticated;
