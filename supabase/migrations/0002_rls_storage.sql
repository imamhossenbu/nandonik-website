-- Who may read and write what. Browsers hold the publishable key, so these rules are the
-- last lock even if a page or action forgets a check.

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin')
$$;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
grant usage on schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to service_role;

-- Catalogue
grant select on public.categories, public.products, public.product_variants, public.store_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_variants to authenticated;
grant update on public.store_settings to authenticated;

create policy "read visible" on public.categories for select using (is_visible or (select public.is_admin()));
create policy "admin writes" on public.categories for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "read visible" on public.products for select using (is_visible or (select public.is_admin()));
create policy "admin writes" on public.products for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "read visible" on public.product_variants for select
  using (exists (select 1 from public.products p where p.id = product_id and p.is_visible) or (select public.is_admin()));
create policy "admin writes" on public.product_variants for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "read" on public.store_settings for select using (true);
create policy "admin writes" on public.store_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- A customer's own account
grant select on public.profiles to authenticated;
grant update (name, phone, gender, birth_date, avatar_url) on public.profiles to authenticated;
create policy "own or admin" on public.profiles for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
create policy "own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select, insert, update, delete on public.addresses to authenticated;
create policy "own" on public.addresses for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select on public.user_roles to authenticated;
create policy "own" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

-- Orders: readable by their owner and the admin, written only by database functions.
grant select on public.orders, public.order_items, public.order_status_history, public.order_private to authenticated;
create policy "own or admin" on public.orders for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "own or admin" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = (select auth.uid()) or (select public.is_admin()))));
create policy "own or admin" on public.order_status_history for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = (select auth.uid()) or (select public.is_admin()))));
create policy "admin" on public.order_private for select to authenticated using ((select public.is_admin()));

-- Shop only
grant select, update on public.private_settings, public.contact_messages to authenticated;
create policy "admin reads" on public.private_settings for select to authenticated using ((select public.is_admin()));
create policy "admin writes" on public.private_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin reads" on public.contact_messages for select to authenticated using ((select public.is_admin()));
create policy "admin writes" on public.contact_messages for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- New functions are closed unless a migration opens them.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Live order updates in the admin; the select policy above still applies.
alter publication supabase_realtime add table public.orders;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('products', 'products', true, 5242880, '{image/jpeg,image/png,image/webp}'),
  ('avatars', 'avatars', true, 5242880, '{image/jpeg,image/png,image/webp}');

create policy "admin manages product pictures" on storage.objects for all to authenticated
  using (bucket_id = 'products' and (select public.is_admin())) with check (bucket_id = 'products' and (select public.is_admin()));
create policy "own avatar" on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
