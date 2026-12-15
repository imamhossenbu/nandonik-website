-- Figures for the admin dashboard. Days are counted by the clock in Dhaka.

create function public.low_stock() returns table (product_id text, name text, label text, image text, stock integer)
language sql stable security definer set search_path = '' as $$
  select p.id, p.name, v.label, coalesce(v.image, p.images[1], ''), coalesce(v.stock, p.stock)
  from public.products p
  left join public.product_variants v on v.product_id = p.id
  where p.is_visible and coalesce(v.stock, p.stock) <= 5
  order by 5, 2, v.position
$$;

create function public.admin_stats(p_days integer, p_now timestamptz default now()) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_local timestamp := p_now at time zone 'Asia/Dhaka';
  v_first timestamp := date_trunc('day', v_local) - make_interval(days => p_days - 1);
  v_start timestamptz := v_first at time zone 'Asia/Dhaka';
  v_period interval := make_interval(days => p_days);
  v_step interval := case when p_days = 1 then interval '1 hour' else interval '1 day' end;
  v_unit text := case when p_days = 1 then 'hour' else 'day' end;
begin
  if p_days not between 1 and 366 then raise exception 'bad range'; end if;
  return (
    with sold as (
      select id, total, created_at from public.orders
      where status <> 'cancelled' and created_at >= v_start and created_at <= p_now
    ),
    earlier as (
      select total from public.orders
      where status <> 'cancelled' and created_at >= v_start - v_period and created_at <= p_now - v_period
    ),
    series as (
      select s.at, coalesce(sum(o.total), 0)::int total, count(o.id)::int orders
      from generate_series(v_first, v_first + v_period - v_step, v_step) s(at)
      left join sold o on date_trunc(v_unit, o.created_at at time zone 'Asia/Dhaka') = s.at
      group by s.at
    ),
    best as (
      select i.product_id, (array_agg(i.name order by o.created_at desc))[1] name, (array_agg(i.image order by o.created_at desc))[1] image,
             sum(i.qty)::int qty, sum(i.qty * i.price)::int sales
      from public.order_items i join sold o on o.id = i.order_id
      group by i.product_id order by qty desc, sales desc limit 5
    )
    select jsonb_build_object(
      'sales', (select coalesce(sum(total), 0) from sold),
      'orders', (select count(*) from sold),
      'previousSales', (select coalesce(sum(total), 0) from earlier),
      'previousOrders', (select count(*) from earlier),
      'pending', (select count(*) from public.orders where status = 'pending'),
      'unread', (select count(*) from public.contact_messages where not is_read),
      'series', (select jsonb_agg(jsonb_build_object('key', to_char(at, case when p_days = 1 then 'HH24' else 'YYYY-MM-DD' end), 'total', total, 'orders', orders) order by at) from series),
      'best', (select coalesce(jsonb_agg(jsonb_build_object('productId', product_id, 'name', name, 'image', image, 'qty', qty, 'sales', sales) order by qty desc, sales desc), '[]') from best),
      'low', (select coalesce(jsonb_agg(jsonb_build_object('productId', product_id, 'name', name, 'label', label, 'image', image, 'stock', stock)), '[]') from (select * from public.low_stock() limit 6) l),
      'lowCount', (select count(*) from public.low_stock())
    )
  );
end $$;

revoke execute on function public.low_stock(), public.admin_stats(integer, timestamptz) from public, anon, authenticated;
grant execute on function public.low_stock(), public.admin_stats(integer, timestamptz) to service_role;
