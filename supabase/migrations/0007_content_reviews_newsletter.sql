-- What the owner writes on the home page, reviews from real buyers, and newsletter sign-ups.
-- All three are read and written only on the server, after its own checks.

create table public.site_content (
  section text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null,
  product_name text not null,
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  name text not null,
  district text not null,
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 3 and 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  on_home boolean not null default true,
  created_at timestamptz not null default now(),
  unique (order_id, product_id)
);
create index reviews_product on public.reviews (product_id, created_at desc) where status = 'approved';
create index reviews_status on public.reviews (status, created_at desc);

create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and char_length(email) <= 200),
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['site_content', 'reviews', 'subscribers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- Only a product that was delivered in this very order, by the account that owns it. A guest order is proved by its
-- secret id, which only the device that ordered holds. Writing again replaces the text and waits for approval again.
create function public.add_review(p_user uuid, p_order uuid, p_product text, p_rating integer, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  o public.orders;
  v_name text;
begin
  select * into o from public.orders where id = p_order and status = 'delivered' and (user_id is null or user_id = p_user);
  if not found then return jsonb_build_object('ok', false, 'reason', 'order'); end if;
  select name into v_name from public.order_items where order_id = p_order and product_id = p_product limit 1;
  if not found then return jsonb_build_object('ok', false, 'reason', 'order'); end if;
  insert into public.reviews (product_id, product_name, order_id, user_id, name, district, rating, body)
  values (p_product, v_name, p_order, o.user_id, o.customer_name, o.district, p_rating, p_body)
  on conflict (order_id, product_id) do update
    set rating = excluded.rating, body = excluded.body, status = 'pending', created_at = now();
  return jsonb_build_object('ok', true);
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
grant execute on function public.is_admin() to anon, authenticated;
