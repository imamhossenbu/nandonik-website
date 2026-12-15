-- A save whose reply was lost on a weak connection is sent again. The second time must change nothing.

create table private.stock_requests (key uuid primary key, at timestamptz not null default now());

-- p_key names one request of the admin; the same key twice counts once.
drop function public.adjust_stock(text, text, text, integer, integer, text, text, uuid);
create function public.adjust_stock(p_product text, p_variant text, p_mode text, p_qty integer, p_seen integer, p_reason text, p_note text, p_actor uuid, p_key uuid default null) returns jsonb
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
  -- The product is locked, so a repeat of the same request sees what the first one wrote.
  if exists (select 1 from private.stock_requests where key = p_key) then return jsonb_build_object('ok', true, 'stock', v_stock); end if;
  if p_mode = 'set' and v_stock is distinct from p_seen then return jsonb_build_object('ok', false, 'reason', 'stale', 'stock', v_stock); end if;
  v_new := case p_mode when 'add' then v_stock + p_qty when 'remove' then v_stock - p_qty else p_qty end;
  if v_new < 0 then return jsonb_build_object('ok', false, 'reason', 'stock', 'stock', v_stock); end if;
  if p_key is not null then
    delete from private.stock_requests where at < now() - interval '7 days';
    insert into private.stock_requests (key) values (p_key);
  end if;
  perform public.stock_note(p_reason, p_note, null, p_actor);
  perform public.move_stock(p_product, p_variant, v_new - v_stock);
  return jsonb_build_object('ok', true, 'stock', v_new);
end $$;

-- As in 0005, and: an existing product needs the `version` (updated_at) the form was opened with, a new one brings its own id.
-- Sales change stock but not updated_at, so they never make an open form out of date.
create or replace function public.save_product(p jsonb, p_actor uuid) returns jsonb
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
      if exists (select 1 from public.products where id = p ->> 'newId') then return jsonb_build_object('ok', false, 'reason', 'saved'); end if;
      insert into public.products (id, name, slug, category_id, description, images, base_price, compare_at_price, variant_type, stock, low_at, is_featured, is_new, is_visible)
      values (coalesce(p ->> 'newId', gen_random_uuid()::text), p ->> 'name', p ->> 'slug', p ->> 'categoryId', p ->> 'description', array(select jsonb_array_elements_text(p -> 'images')), v_price,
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
        is_visible = (p ->> 'isVisible')::boolean, updated_at = clock_timestamp()
      where id = v_id and updated_at = (p ->> 'version')::timestamptz;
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
      return jsonb_build_object('ok', false, 'reason', case v_constraint when 'products_slug_key' then 'slug' when 'products_pkey' then 'saved' else 'label' end);
    when foreign_key_violation then return jsonb_build_object('ok', false, 'reason', 'category');
    when sqlstate 'NK003' then return jsonb_build_object('ok', false, 'reason', 'stale');
  end;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- By the order's secret id, which only the device that ordered holds. The mobile may have been corrected by the shop since.
drop function public.claim_orders(uuid, jsonb);
create function public.claim_orders(p_user uuid, p_ids uuid[]) returns integer
language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  if p_user is null or coalesce(cardinality(p_ids), 0) not between 1 and 50 then return 0; end if;
  if not public.hit_rate_limit('claim:' || p_user, 20, interval '1 hour') then return 0; end if;
  update public.orders set user_id = p_user where user_id is null and id = any (p_ids);
  get diagnostics v_count = row_count;
  return v_count;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
grant execute on function public.is_admin() to anon, authenticated;
