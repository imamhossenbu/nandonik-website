-- Tables. Money is whole taka. Product and variant ids are text so ids from the first
-- version of the site (and carts saved with them) keep working.

create type public.order_status as enum ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');

create table public.categories (
  id text primary key default gen_random_uuid()::text,
  name text not null check (length(trim(name)) between 1 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  image text not null default '',
  position integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id text primary key default gen_random_uuid()::text,
  name text not null check (length(trim(name)) between 1 and 150),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id text not null references public.categories (id) on delete restrict,
  description text not null default '',
  images text[] not null default '{}',
  base_price integer not null check (base_price > 0),
  compare_at_price integer check (compare_at_price > base_price),
  variant_type text check (variant_type in ('size', 'color')),
  -- Used only when the product has no variants.
  stock integer not null default 0 check (stock >= 0),
  is_featured boolean not null default false,
  is_new boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.products (category_id);

create table public.product_variants (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references public.products (id) on delete cascade,
  label text not null check (length(trim(label)) between 1 and 40),
  color_hex text check (color_hex ~ '^#[0-9a-fA-F]{6}$'),
  price integer not null check (price > 0),
  compare_at_price integer check (compare_at_price > price),
  stock integer not null default 0 check (stock >= 0),
  image text,
  position integer not null default 0,
  unique (product_id, label)
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (length(name) <= 100),
  phone text not null default '' check (phone = '' or phone ~ '^01[3-9][0-9]{8}$'),
  gender text not null default '' check (gender in ('', 'male', 'female', 'other')),
  birth_date date,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'বাসা' check (length(label) <= 30),
  name text not null check (length(name) between 1 and 100),
  phone text not null check (phone ~ '^01[3-9][0-9]{8}$'),
  district text not null check (length(district) <= 60),
  upazila text not null default '' check (length(upazila) <= 60),
  address text not null check (length(address) between 5 and 500),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.addresses (user_id);
create unique index one_default_address on public.addresses (user_id) where is_default;

create table public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin'))
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  -- An account can be deleted; its orders stay for the shop's records.
  user_id uuid references auth.users (id) on delete set null,
  checkout_key uuid not null unique,
  customer_name text not null,
  phone text not null,
  district text not null,
  upazila text not null default '',
  address text not null,
  note text not null default '',
  delivery_zone text not null check (delivery_zone in ('inside_dhaka', 'outside_dhaka')),
  delivery_charge integer not null check (delivery_charge >= 0),
  subtotal integer not null check (subtotal >= 0),
  total integer not null check (total = subtotal + delivery_charge),
  status public.order_status not null default 'pending',
  cancel_reason text,
  created_at timestamptz not null default now()
);
create index on public.orders (user_id);
create index on public.orders (status, created_at desc);
create index on public.orders (created_at desc);
create index on public.orders (phone);

-- The shop's own note, in its own table so a customer reading their order can never receive it.
create table public.order_private (
  order_id uuid primary key references public.orders (id) on delete cascade,
  admin_note text not null default ''
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  -- Plain text, not foreign keys: name, price and picture are kept as they were when ordered.
  product_id text not null,
  variant_id text,
  slug text not null default '',
  name text not null,
  variant_label text,
  image text not null default '',
  price integer not null check (price >= 0),
  qty integer not null check (qty > 0)
);
create index on public.order_items (order_id);
create index on public.order_items (product_id);

create table public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  at timestamptz not null default now(),
  actor uuid references auth.users (id) on delete set null
);
create index on public.order_status_history (order_id);

create table public.store_settings (
  id boolean primary key default true check (id),
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  whatsapp text not null default '',
  facebook_page text not null default '',
  delivery_inside integer not null default 60 check (delivery_inside >= 0),
  delivery_outside integer not null default 120 check (delivery_outside >= 0)
);
insert into public.store_settings default values;

create table public.private_settings (
  id boolean primary key default true check (id),
  alert_email text not null default ''
);
insert into public.private_settings default values;

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 100),
  phone text not null check (length(phone) <= 20),
  message text not null check (length(message) between 1 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.contact_messages (created_at desc);

create table public.rate_limits (
  key text not null,
  at timestamptz not null default now()
);
create index on public.rate_limits (key, at);

create function public.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, phone)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'name', ''), 100),
    case when new.raw_user_meta_data ->> 'phone' ~ '^01[3-9][0-9]{8}$' then new.raw_user_meta_data ->> 'phone' else '' end
  );
  return new;
end $$;
create trigger on_account_created after insert on auth.users for each row execute function public.create_profile();
