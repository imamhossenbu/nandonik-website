-- Product editing, stock history and timed offers.

alter table public.products
  add column low_at integer not null default 5 check (low_at between 0 and 9999),
  add column offer_kind text check (offer_kind in ('percent', 'amount')),
  add column offer_value integer check (offer_value > 0),
  add column offer_starts timestamptz,
  add column offer_ends timestamptz,
  add column offer_countdown boolean not null default true,
  add constraint offer_is_whole check (num_nonnulls(offer_kind, offer_value, offer_starts, offer_ends) in (0, 4)),
  add constraint offer_has_length check (offer_ends > offer_starts),
  add constraint offer_percent check (offer_kind <> 'percent' or offer_value <= 90);

-- Checked at the end of a save, so two variants can swap names.
alter table public.product_variants drop constraint product_variants_product_id_label_key;
alter table public.product_variants add constraint product_variants_label_key unique (product_id, label) deferrable initially deferred;

-- The price at a moment. The site has the same rule in src/lib/utils/offer.ts; a test compares them.
create function public.sale_price(p_price integer, p_kind text, p_value integer, p_starts timestamptz, p_ends timestamptz, p_at timestamptz) returns integer
language sql immutable set search_path = '' as $$
  select case
    when p_kind is null or p_at < p_starts or p_at >= p_ends then p_price
    when p_kind = 'percent' then greatest(1, round(p_price * (100 - p_value) / 100.0)::integer)
    when p_value < p_price then p_price - p_value
    else p_price end
$$;

-- Stock history -------------------------------------------------------------

create table public.stock_moves (
  id bigint generated always as identity primary key,
  -- Plain text, so the history stays when a product or variant is deleted.
  product_id text not null,
  variant_id text,
  name text not null,
  label text,
  delta integer not null,
  stock_after integer not null,
  reason text not null check (reason in ('new', 'order', 'cancel', 'edit', 'restock', 'return', 'damage', 'correct')),
  note text not null default '',
  order_number text,
  actor uuid references auth.users (id) on delete set null,
  at timestamptz not null default now()
);
create index on public.stock_moves (product_id, id desc);
alter table public.stock_moves enable row level security;
revoke all on public.stock_moves from anon, authenticated;
grant all on public.stock_moves to service_role;

-- Says why stock is about to change, for the rest of the transaction.
create function public.stock_note(p_reason text, p_note text, p_order text, p_actor uuid) returns void
language sql security definer set search_path = '' as $$
  select set_config('shop.reason', p_reason, true), set_config('shop.note', coalesce(p_note, ''), true),
         set_config('shop.order', coalesce(p_order, ''), true), set_config('shop.actor', coalesce(p_actor::text, ''), true);
$$;

-- A trigger, so no way of changing stock can skip the history.
create function public.log_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_old integer := case when tg_op = 'UPDATE' then old.stock else 0 end;
  v_reason text := coalesce(nullif(current_setting('shop.reason', true), ''), case when tg_op = 'INSERT' then 'new' else 'correct' end);
  v_product text; v_variant text; v_name text; v_label text;
begin
  if new.stock = v_old then return null; end if;
  if tg_table_name = 'products' then
    v_product := new.id; v_name := new.name;
  else
    v_product := new.product_id; v_variant := new.id; v_label := new.label;
    select name into v_name from public.products where id = v_product;
  end if;
  insert into public.stock_moves (product_id, variant_id, name, label, delta, stock_after, reason, note, order_number, actor)
  values (v_product, v_variant, v_name, v_label, new.stock - v_old, new.stock, case when tg_op = 'INSERT' then 'new' else v_reason end,
    coalesce(current_setting('shop.note', true), ''), nullif(current_setting('shop.order', true), ''), nullif(current_setting('shop.actor', true), '')::uuid);
  return null;
end $$;
create trigger log_stock after insert or update of stock on public.products for each row execute function public.log_stock();
create trigger log_stock after insert or update of stock on public.product_variants for each row execute function public.log_stock();

-- p_mode: add | remove | set. For "set", p_seen is the stock on the admin's screen; if it changed since, nothing happens.
create function public.adjust_stock(p_product text, p_variant text, p_mode text, p_qty integer, p_seen integer, p_reason text, p_note text, p_actor uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_stock integer; v_new integer;
begin
  if p_qty is null or p_qty not between 0 and 99999 or p_mode not in ('add', 'remove', 'set') then raise exception 'invalid change'; end if;
  perform 1 from public.products where id = p_product for update;
  if p_variant is null then
    select stock into v_stock from public.products p where id = p_product and not exists (select 1 from public.product_variants v where v.product_id = p.id);
  else
    select stock into v_stock from public.product_variants where id = p_variant and product_id = p_product for update;
  end if;
  if v_stock is null then return jsonb_build_object('ok', false, 'reason', 'not_found'); end if;
  if p_mode = 'set' and v_stock is distinct from p_seen then return jsonb_build_object('ok', false, 'reason', 'stale', 'stock', v_stock); end if;
  v_new := case p_mode when 'add' then v_stock + p_qty when 'remove' then v_stock - p_qty else p_qty end;
  if v_new < 0 then return jsonb_build_object('ok', false, 'reason', 'stock', 'stock', v_stock); end if;
  perform public.stock_note(p_reason, p_note, null, p_actor);
  perform public.move_stock(p_product, p_variant, v_new - v_stock);
  return jsonb_build_object('ok', true, 'stock', v_new);
end $$;

drop function public.low_stock();
create function public.low_stock() returns table (product_id text, name text, label text, image text, stock integer)
language sql stable security definer set search_path = '' as $$
  select p.id, p.name, v.label, coalesce(v.image, p.images[1], ''), coalesce(v.stock, p.stock)
  from public.products p
  left join public.product_variants v on v.product_id = p.id
  where p.is_visible and coalesce(v.stock, p.stock) <= p.low_at
  order by 5, 2, v.position
$$;

-- One row for each thing that has its own stock. As one JSON value, because the API cuts long row lists.
create function public.inventory() returns jsonb
language sql stable security definer set search_path = '' as $$
  with sold as (
    select i.product_id, i.variant_id, sum(i.qty)::integer qty
    from public.order_items i join public.orders o on o.id = i.order_id
    where o.status <> 'cancelled' and o.created_at > now() - interval '30 days' group by 1, 2
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'productId', p.id, 'variantId', v.id, 'name', p.name, 'label', v.label, 'image', coalesce(v.image, p.images[1], ''), 'category', c.name,
    'stock', coalesce(v.stock, p.stock), 'lowAt', p.low_at, 'price', coalesce(v.price, p.base_price), 'visible', p.is_visible, 'sold', coalesce(s.qty, 0)
  ) order by p.name, p.id, v.position), '[]')
  from public.products p
  join public.categories c on c.id = p.category_id
  left join public.product_variants v on v.product_id = p.id
  left join sold s on s.product_id = p.id and s.variant_id is not distinct from v.id
$$;

-- Products ------------------------------------------------------------------

-- Stock is applied as a change from what the form showed (seenStock), so a sale made while the form was open is kept.
create function public.save_product(p jsonb, p_actor uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id text := p ->> 'id';
  v_variants jsonb := coalesce(p -> 'variants', '[]');
  v_many boolean := jsonb_array_length(coalesce(p -> 'variants', '[]')) > 0;
  v_price integer;
  v_constraint text;
  x record;
begin
  perform public.stock_note('correct', '', null, p_actor);
  v_price := case when v_many then (select min((e ->> 'price')::integer) from jsonb_array_elements(v_variants) e) else (p ->> 'basePrice')::integer end;
  begin
    if v_id is null then
      insert into public.products (name, slug, category_id, description, images, base_price, compare_at_price, variant_type, stock, low_at, is_featured, is_new, is_visible)
      values (p ->> 'name', p ->> 'slug', p ->> 'categoryId', p ->> 'description', array(select jsonb_array_elements_text(p -> 'images')), v_price,
        case when not v_many then (p ->> 'compareAtPrice')::integer end, case when v_many then p ->> 'variantType' end,
        case when v_many then 0 else (p ->> 'stock')::integer end, (p ->> 'lowAt')::integer,
        (p ->> 'isFeatured')::boolean, (p ->> 'isNew')::boolean, (p ->> 'isVisible')::boolean)
      returning id into v_id;
    else
      update public.products set
        name = p ->> 'name', slug = p ->> 'slug', category_id = p ->> 'categoryId', description = p ->> 'description',
        images = array(select jsonb_array_elements_text(p -> 'images')), base_price = v_price,
        compare_at_price = case when not v_many then (p ->> 'compareAtPrice')::integer end, variant_type = case when v_many then p ->> 'variantType' end,
        stock = case when v_many then 0 else greatest(0, stock + (p ->> 'stock')::integer - (p ->> 'seenStock')::integer) end,
        low_at = (p ->> 'lowAt')::integer, is_featured = (p ->> 'isFeatured')::boolean, is_new = (p ->> 'isNew')::boolean,
        is_visible = (p ->> 'isVisible')::boolean, updated_at = now()
      where id = v_id;
      if not found then raise exception using errcode = 'NK003'; end if;
    end if;

    delete from public.product_variants where product_id = v_id and id not in (select e ->> 'id' from jsonb_array_elements(v_variants) e where e ->> 'id' is not null);
    for x in select e, n from jsonb_array_elements(v_variants) with ordinality as t(e, n) loop
      if x.e ->> 'id' is null then
        insert into public.product_variants (product_id, label, color_hex, price, compare_at_price, stock, image, position)
        values (v_id, x.e ->> 'label', x.e ->> 'colorHex', (x.e ->> 'price')::integer, (x.e ->> 'compareAtPrice')::integer, (x.e ->> 'stock')::integer, x.e ->> 'image', x.n);
      else
        update public.product_variants set
          label = x.e ->> 'label', color_hex = x.e ->> 'colorHex', price = (x.e ->> 'price')::integer, compare_at_price = (x.e ->> 'compareAtPrice')::integer,
          stock = greatest(0, stock + (x.e ->> 'stock')::integer - (x.e ->> 'seenStock')::integer), image = x.e ->> 'image', position = x.n
        where id = x.e ->> 'id' and product_id = v_id;
        if not found then raise exception using errcode = 'NK003'; end if;
      end if;
    end loop;
    set constraints public.product_variants_label_key immediate;
    set constraints public.product_variants_label_key deferred;
  exception
    when unique_violation then
      get stacked diagnostics v_constraint = constraint_name;
      return jsonb_build_object('ok', false, 'reason', case when v_constraint = 'products_slug_key' then 'slug' else 'label' end);
    when foreign_key_violation then return jsonb_build_object('ok', false, 'reason', 'category');
    when sqlstate 'NK003' then return jsonb_build_object('ok', false, 'reason', 'stale');
  end;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- Orders keep their own copy of a product, but its page should still open from them; so a sold product is only hidden.
create function public.remove_product(p_id text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.products where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'not_found'); end if;
  if exists (select 1 from public.order_items where product_id = p_id) then
    update public.products set is_visible = false, updated_at = now() where id = p_id;
    return jsonb_build_object('ok', true, 'hidden', true);
  end if;
  delete from public.products where id = p_id;
  return jsonb_build_object('ok', true, 'hidden', false);
end $$;

-- p: {products: [id], kind, value, starts, ends, countdown}; kind null ends the offer.
create function public.set_offer(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_name text; v_ids text[] := array(select jsonb_array_elements_text(p -> 'products'));
begin
  if p ->> 'kind' is null then
    update public.products set offer_kind = null, offer_value = null, offer_starts = null, offer_ends = null, updated_at = now() where id = any (v_ids);
    return jsonb_build_object('ok', true);
  end if;
  if p ->> 'kind' = 'amount' then
    select pr.name into v_name from public.products pr
    where pr.id = any (v_ids) and coalesce((select min(v.price) from public.product_variants v where v.product_id = pr.id), pr.base_price) <= (p ->> 'value')::integer
    order by pr.name limit 1;
    if found then return jsonb_build_object('ok', false, 'reason', 'amount', 'name', v_name); end if;
  end if;
  update public.products set offer_kind = p ->> 'kind', offer_value = (p ->> 'value')::integer, offer_starts = (p ->> 'starts')::timestamptz,
    offer_ends = (p ->> 'ends')::timestamptz, offer_countdown = (p ->> 'countdown')::boolean, updated_at = now()
  where id = any (v_ids);
  return jsonb_build_object('ok', true);
end $$;

create function public.sort_categories(p_ids text[]) returns void
language sql security definer set search_path = '' as $$
  update public.categories c set position = t.n from unnest(p_ids) with ordinality as t(id, n) where c.id = t.id
$$;

-- Orders: the same functions as in 0003, now with offer prices and stock notes ---------

create or replace function public.place_order(p jsonb, p_user uuid, p_ip text) returns jsonb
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
    public.sale_price(case when i.variant_id is null then pr.base_price else v.price end,
      pr.offer_kind, pr.offer_value, pr.offer_starts, pr.offer_ends, now()),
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

  perform public.stock_note('order', '', (select order_number from public.orders where id = v_order), null);
  for v_line in select * from pg_temp._lines loop
    if not public.move_stock(v_line.product_id, v_line.variant_id, -v_line.qty) then raise exception 'stock changed'; end if;
    insert into public.order_items (order_id, product_id, variant_id, slug, name, variant_label, image, price, qty)
    values (v_order, v_line.product_id, v_line.variant_id, v_line.slug, v_line.name, v_line.label, v_line.image, v_line.price, v_line.qty);
  end loop;
  insert into public.order_status_history (order_id, status, actor) values (v_order, 'pending', p_user);
  return jsonb_build_object('ok', true, 'order', public.order_json(v_order));
end $$;

create or replace function public.set_order_status(p_order uuid, p_from text, p_to text, p_actor uuid, p_reason text) returns jsonb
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
    perform public.stock_note('cancel', '', (select order_number from public.orders where id = p_order), p_actor);
    for v_item in select product_id, variant_id, qty from public.order_items where order_id = p_order order by product_id, variant_id loop
      perform public.move_stock(v_item.product_id, v_item.variant_id, v_item.qty);
    end loop;
  end if;
  return jsonb_build_object('ok', true, 'order', public.order_json(p_order));
end $$;

create or replace function public.edit_order(p_order uuid, p_patch jsonb, p_actor uuid) returns jsonb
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

  perform public.stock_note('edit', '', o.order_number, p_actor);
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
