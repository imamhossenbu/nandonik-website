-- Everything that creates or changes an order. Called by the server with the secret key,
-- after it has checked who is asking. Browsers cannot call these.

-- Records a hit and says whether it is within the limit.
create function public.hit_rate_limit(p_key text, p_max integer, p_window interval) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
  if random() < 0.01 then
    delete from public.rate_limits where at < now() - interval '1 day';
  end if;
  if (select count(*) from public.rate_limits where key = p_key and at > now() - p_window) >= p_max then
    return false;
  end if;
  insert into public.rate_limits (key) values (p_key);
  return true;
end $$;

-- An order in the shape the site uses (src/types Order).
create function public.order_json(p_order uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', o.id, 'orderNumber', o.order_number, 'customerName', o.customer_name, 'phone', o.phone,
    'district', o.district, 'upazila', o.upazila, 'address', o.address, 'note', o.note,
    'deliveryZone', o.delivery_zone, 'deliveryCharge', o.delivery_charge, 'subtotal', o.subtotal, 'total', o.total,
    'status', o.status, 'cancelReason', o.cancel_reason, 'createdAt', o.created_at,
    'items', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', i.id, 'productId', i.product_id, 'variantId', i.variant_id, 'slug', i.slug, 'name', i.name,
        'variantLabel', i.variant_label, 'image', i.image, 'price', i.price, 'qty', i.qty, 'stock', i.qty
      ) order by i.name, i.variant_label, i.id), '[]') from public.order_items i where i.order_id = o.id),
    'statusHistory', (
      select coalesce(jsonb_agg(jsonb_build_object('status', h.status, 'at', h.at) order by h.id), '[]')
      from public.order_status_history h where h.order_id = o.id)
  ) from public.orders o where o.id = p_order
$$;

create function public.delivery_charge(p_district text) returns integer
language sql stable security definer set search_path = '' as $$
  select case when p_district = 'ঢাকা' then delivery_inside else delivery_outside end from public.store_settings
$$;

-- Moves stock by p_delta units; false when there is not enough.
create function public.move_stock(p_product text, p_variant text, p_delta integer) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_variant is null then
    update public.products set stock = stock + p_delta where id = p_product and stock + p_delta >= 0;
  else
    update public.product_variants set stock = stock + p_delta where id = p_variant and product_id = p_product and stock + p_delta >= 0;
  end if;
  return found;
end $$;

create function public.place_order(p jsonb, p_user uuid, p_ip text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_key uuid := (p ->> 'checkoutKey')::uuid;
  v_items jsonb := p -> 'items';
  v_order uuid;
  v_district text := p ->> 'district';
  v_charge integer;
  v_subtotal integer;
  v_lines jsonb;
  v_bad boolean;
  v_line record;
begin
  if v_key is null then raise exception 'invalid checkout key'; end if;
  if jsonb_typeof(v_items) is distinct from 'array' or jsonb_array_length(v_items) not between 1 and 50 then
    raise exception 'invalid items';
  end if;
  if exists (select 1 from jsonb_array_elements(v_items) i where coalesce(i ->> 'qty', '') !~ '^[1-9][0-9]{0,3}$') then
    raise exception 'invalid quantity';
  end if;

  -- A double click or a retry waits here, then gets the order the first request made.
  perform pg_advisory_xact_lock(hashtextextended(v_key::text, 1));
  select id into v_order from public.orders where checkout_key = v_key;
  if found then return jsonb_build_object('ok', true, 'repeat', true, 'order', public.order_json(v_order)); end if;

  -- Always lock in id order so two carts with the same products cannot block each other.
  perform 1 from public.products where id in (select i ->> 'productId' from jsonb_array_elements(v_items) i) order by id for update;
  perform 1 from public.product_variants where id in (select i ->> 'variantId' from jsonb_array_elements(v_items) i) order by id for update;

  create temp table if not exists _lines (
    product_id text, variant_id text, qty integer, seen integer, available boolean,
    price integer, stock integer, name text, slug text, label text, image text
  ) on commit drop;
  delete from pg_temp._lines where true;

  insert into pg_temp._lines
  select i.product_id, i.variant_id, i.qty, i.seen,
    pr.id is not null and pr.is_visible and c.is_visible
      and case when i.variant_id is null
        then not exists (select 1 from public.product_variants x where x.product_id = pr.id)
        else v.id is not null end,
    case when i.variant_id is null then pr.base_price else v.price end,
    case when i.variant_id is null then pr.stock else v.stock end,
    pr.name, pr.slug, v.label, coalesce(v.image, pr.images[1], '')
  from (
    select e ->> 'productId' as product_id, e ->> 'variantId' as variant_id, sum((e ->> 'qty')::integer)::integer as qty,
      case when min((e ->> 'seenPrice')::numeric) = max((e ->> 'seenPrice')::numeric) then min((e ->> 'seenPrice')::numeric)::integer end as seen
    from jsonb_array_elements(v_items) e group by 1, 2
  ) i
  left join public.products pr on pr.id = i.product_id
  left join public.categories c on c.id = pr.category_id
  left join public.product_variants v on v.id = i.variant_id and v.product_id = pr.id;

  select bool_or(not l.available or l.price is distinct from l.seen or l.qty > l.stock), coalesce(sum(l.price * l.qty), 0),
    jsonb_agg(jsonb_build_object('productId', l.product_id, 'variantId', l.variant_id, 'price', l.price, 'stock', l.stock, 'available', l.available))
      filter (where not l.available or l.price is distinct from l.seen or l.qty > l.stock)
  into v_bad, v_subtotal, v_lines from pg_temp._lines l;
  if v_bad then return jsonb_build_object('ok', false, 'reason', 'changed', 'lines', v_lines); end if;

  if not public.hit_rate_limit('order-phone:' || (p ->> 'phone'), 5, interval '1 hour')
     or not public.hit_rate_limit('order-ip:' || p_ip, 10, interval '1 hour') then
    return jsonb_build_object('ok', false, 'reason', 'rate_limited');
  end if;

  v_charge := public.delivery_charge(v_district);
  loop
    insert into public.orders (order_number, user_id, checkout_key, customer_name, phone, district, upazila, address, note, delivery_zone, delivery_charge, subtotal, total)
    values ('NDK-' || (100000 + floor(random() * 900000))::integer, p_user, v_key, p ->> 'customerName', p ->> 'phone', v_district,
      coalesce(p ->> 'upazila', ''), p ->> 'address', coalesce(p ->> 'note', ''),
      case when v_district = 'ঢাকা' then 'inside_dhaka' else 'outside_dhaka' end, v_charge, v_subtotal, v_subtotal + v_charge)
    on conflict (order_number) do nothing returning id into v_order;
    exit when v_order is not null;
  end loop;

  for v_line in select * from pg_temp._lines loop
    if not public.move_stock(v_line.product_id, v_line.variant_id, -v_line.qty) then raise exception 'stock changed'; end if;
    insert into public.order_items (order_id, product_id, variant_id, slug, name, variant_label, image, price, qty)
    values (v_order, v_line.product_id, v_line.variant_id, v_line.slug, v_line.name, v_line.label, v_line.image, v_line.price, v_line.qty);
  end loop;
  insert into public.order_status_history (order_id, status, actor) values (v_order, 'pending', p_user);
  return jsonb_build_object('ok', true, 'order', public.order_json(v_order));
end $$;

create function public.track_order(p_number text, p_phone text, p_ip text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.hit_rate_limit('track:' || p_ip, 20, interval '10 minutes') then
    return jsonb_build_object('ok', false, 'reason', 'rate_limited');
  end if;
  return jsonb_build_object('ok', true, 'order', (select public.order_json(id) from public.orders where order_number = p_number and phone = p_phone));
end $$;

create function public.claim_orders(p_user uuid, p_pairs jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  if p_user is null or jsonb_typeof(p_pairs) is distinct from 'array' or jsonb_array_length(p_pairs) > 50 then return 0; end if;
  if not public.hit_rate_limit('claim:' || p_user, 20, interval '1 hour') then return 0; end if;
  update public.orders o set user_id = p_user
  from jsonb_array_elements(p_pairs) x
  where o.user_id is null and o.order_number = x ->> 'orderNumber' and o.phone = x ->> 'phone';
  get diagnostics v_count = row_count;
  return v_count;
end $$;

create function public.set_order_status(p_order uuid, p_from text, p_to text, p_actor uuid, p_reason text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_status text;
  v_item record;
begin
  select status::text into v_status from public.orders where id = p_order for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'not_found'); end if;
  if v_status <> p_from then return jsonb_build_object('ok', false, 'reason', 'stale', 'status', v_status); end if;
  if (p_from, p_to) not in (('pending', 'confirmed'), ('confirmed', 'shipped'), ('shipped', 'delivered'),
                            ('pending', 'cancelled'), ('confirmed', 'cancelled'), ('shipped', 'cancelled')) then
    return jsonb_build_object('ok', false, 'reason', 'not_allowed');
  end if;
  update public.orders set status = p_to::public.order_status, cancel_reason = case when p_to = 'cancelled' then p_reason end where id = p_order;
  insert into public.order_status_history (order_id, status, actor) values (p_order, p_to::public.order_status, p_actor);
  if p_to = 'cancelled' then
    for v_item in select product_id, variant_id, qty from public.order_items where order_id = p_order order by product_id, variant_id loop
      perform public.move_stock(v_item.product_id, v_item.variant_id, v_item.qty);
    end loop;
  end if;
  return jsonb_build_object('ok', true, 'order', public.order_json(p_order));
end $$;

-- p_patch: any of customerName, phone, district, upazila, address, and items [{id, qty}] where qty 0 removes the line.
create function public.edit_order(p_order uuid, p_patch jsonb, p_actor uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  o public.orders%rowtype;
  v_change record;
  v_district text;
  v_charge integer;
  v_subtotal integer;
begin
  select * into o from public.orders where id = p_order for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'not_found'); end if;
  if o.status not in ('pending', 'confirmed') then return jsonb_build_object('ok', false, 'reason', 'stale', 'status', o.status); end if;
  if exists (select 1 from jsonb_array_elements(coalesce(p_patch -> 'items', '[]')) i where coalesce(i ->> 'qty', '') !~ '^[0-9]{1,4}$') then
    raise exception 'invalid quantity';
  end if;

  -- This inner block undoes every line if one of them fails.
  begin
    for v_change in
      select i.id, i.product_id, i.variant_id, i.name, i.qty as old_qty, (e ->> 'qty')::integer as new_qty
      from jsonb_array_elements(coalesce(p_patch -> 'items', '[]')) e
      join public.order_items i on i.id = (e ->> 'id')::uuid and i.order_id = p_order
      order by i.product_id, i.variant_id
    loop
      if not public.move_stock(v_change.product_id, v_change.variant_id, v_change.old_qty - v_change.new_qty) and v_change.new_qty > v_change.old_qty then
        raise exception using errcode = 'NK001', message = v_change.name;
      end if;
      if v_change.new_qty = 0 then delete from public.order_items where id = v_change.id;
      else update public.order_items set qty = v_change.new_qty where id = v_change.id;
      end if;
    end loop;
    if not exists (select 1 from public.order_items where order_id = p_order) then raise exception using errcode = 'NK002'; end if;
  exception
    when sqlstate 'NK001' then return jsonb_build_object('ok', false, 'reason', 'stock', 'name', sqlerrm);
    when sqlstate 'NK002' then return jsonb_build_object('ok', false, 'reason', 'empty');
  end;

  v_district := coalesce(p_patch ->> 'district', o.district);
  v_charge := case when v_district = o.district then o.delivery_charge else public.delivery_charge(v_district) end;
  select sum(price * qty) into v_subtotal from public.order_items where order_id = p_order;
  update public.orders set
    customer_name = coalesce(p_patch ->> 'customerName', customer_name), phone = coalesce(p_patch ->> 'phone', phone),
    district = v_district, upazila = coalesce(p_patch ->> 'upazila', upazila), address = coalesce(p_patch ->> 'address', address),
    delivery_zone = case when v_district = 'ঢাকা' then 'inside_dhaka' else 'outside_dhaka' end,
    delivery_charge = v_charge, subtotal = v_subtotal, total = v_subtotal + v_charge
  where id = p_order;
  return jsonb_build_object('ok', true, 'order', public.order_json(p_order));
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
grant execute on function public.is_admin() to anon, authenticated;
