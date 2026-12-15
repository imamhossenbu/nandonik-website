-- Colour and size on one product, and lists of sizes and colours the owner makes once and uses on every product.

alter table public.products drop constraint products_variant_type_check;
alter table public.products add constraint products_variant_type_check check (variant_type in ('size', 'color', 'both'));

-- `label` stays the full name ("কালো / M") that carts, orders and stock history show.
-- The two parts are filled only for products that have both.
alter table public.product_variants drop constraint product_variants_label_check;
alter table public.product_variants add constraint product_variants_label_check check (length(trim(label)) between 1 and 80);
alter table public.product_variants add column color text, add column size text;

create table public.option_sets (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('size', 'color')),
  name text not null check (length(trim(name)) between 1 and 40),
  -- [{"name": "কালো", "hex": "#111827"}]; hex is null for sizes.
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  created_at timestamptz not null default clock_timestamp(),
  unique (kind, name)
);
alter table public.option_sets enable row level security;
revoke all on public.option_sets from anon, authenticated;
grant all on public.option_sets to service_role;

-- A start; the owner can change or delete them.
insert into public.option_sets (kind, name, items) values
  ('size', 'জামার সাইজ', '[{"name":"S","hex":null},{"name":"M","hex":null},{"name":"L","hex":null},{"name":"XL","hex":null},{"name":"XXL","hex":null}]'),
  ('size', 'আতর', '[{"name":"3ml","hex":null},{"name":"6ml","hex":null},{"name":"12ml","hex":null}]'),
  ('size', 'ওজন', '[{"name":"250g","hex":null},{"name":"500g","hex":null},{"name":"1kg","hex":null}]'),
  ('color', 'সাধারণ রং', '[{"name":"কালো","hex":"#111827"},{"name":"সাদা","hex":"#ffffff"},{"name":"লাল","hex":"#dc2626"},{"name":"নীল","hex":"#2563eb"},{"name":"সবুজ","hex":"#15803d"},{"name":"হলুদ","hex":"#f4c430"},{"name":"গোলাপি","hex":"#f9a8d4"},{"name":"বাদামি","hex":"#7c4a21"}]');

-- As in 0006, and it keeps the colour and size of each variant.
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
        insert into public.product_variants (product_id, label, color, size, color_hex, price, compare_at_price, stock, image, position)
        values (v_id, x.e ->> 'label', x.e ->> 'color', x.e ->> 'size', x.e ->> 'colorHex', (x.e ->> 'price')::integer, (x.e ->> 'compareAtPrice')::integer, (x.e ->> 'stock')::integer, x.e ->> 'image', x.n);
      else
        update public.product_variants set
          label = x.e ->> 'label', color = x.e ->> 'color', size = x.e ->> 'size', color_hex = x.e ->> 'colorHex', price = (x.e ->> 'price')::integer, compare_at_price = (x.e ->> 'compareAtPrice')::integer,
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

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
grant execute on function public.is_admin() to anon, authenticated;
