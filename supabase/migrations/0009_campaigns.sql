-- Emails the owner writes once and sends to everyone on the newsletter list.

-- In the "no more emails" link, so nobody can take someone else off the list by knowing their address.
alter table public.subscribers add column token uuid not null default gen_random_uuid() unique;

create table public.campaigns (
  id uuid primary key,
  subject text not null check (char_length(subject) between 3 and 120),
  body text not null check (char_length(body) between 1 and 5000),
  products text[] not null default '{}',
  actor uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- One line per receiver. The address is read from the list when sending, so it is gone once someone leaves the list.
create table public.campaign_mails (
  id bigint generated always as identity primary key,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  subscriber_id uuid references public.subscribers (id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'failed')),
  error text not null default '',
  sent_at timestamptz,
  unique (campaign_id, subscriber_id)
);
create index campaign_mails_next on public.campaign_mails (campaign_id, id) where status = 'pending';
create index campaign_mails_sent on public.campaign_mails (sent_at);
create index campaign_mails_subscriber on public.campaign_mails (subscriber_id);

do $$
declare t text;
begin
  foreach t in array array['campaigns', 'campaign_mails'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- The form brings the id, so pressing twice makes one campaign. Demo addresses (example.com) are never written to.
create function public.create_campaign(p_id uuid, p_subject text, p_body text, p_products text[], p_actor uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  insert into public.campaigns (id, subject, body, products, actor) values (p_id, p_subject, p_body, p_products, p_actor) on conflict (id) do nothing;
  if found then
    insert into public.campaign_mails (campaign_id, subscriber_id)
    select p_id, s.id from public.subscribers s where s.email not like '%@example.com' order by s.created_at;
  end if;
  select count(*) into v_count from public.campaign_mails where campaign_id = p_id;
  if v_count = 0 then delete from public.campaigns where id = p_id; end if;
  return v_count;
end $$;

-- Takes the next receiver. The line is marked before the email goes out, so two open tabs or a broken connection never send it twice.
create function public.next_campaign_mail(p_campaign uuid, p_limit integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v record;
begin
  perform pg_advisory_xact_lock(hashtext('campaign mail'));
  select m.id, s.email, s.token into v
  from public.campaign_mails m join public.subscribers s on s.id = m.subscriber_id
  where m.campaign_id = p_campaign and m.status = 'pending' order by m.id limit 1;
  if not found then return jsonb_build_object('state', 'done'); end if;
  if (select count(*) from public.campaign_mails where sent_at > now() - interval '24 hours' and status in ('sending', 'sent')) >= p_limit then
    return jsonb_build_object('state', 'limit');
  end if;
  update public.campaign_mails set status = 'sending', sent_at = now(), error = '' where id = v.id;
  return jsonb_build_object('state', 'send', 'id', v.id, 'email', v.email, 'token', v.token);
end $$;

-- Someone who left the list before their turn is not waiting any more.
create function public.campaign_stats() returns table (id uuid, subject text, created_at timestamptz, sent integer, failed integer, waiting integer)
language sql stable security definer set search_path = '' as $$
  select c.id, c.subject, c.created_at,
    count(*) filter (where m.status in ('sent', 'sending'))::integer,
    count(*) filter (where m.status = 'failed')::integer,
    count(*) filter (where m.status = 'pending' and m.subscriber_id is not null)::integer
  from public.campaigns c left join public.campaign_mails m on m.campaign_id = c.id
  group by c.id order by c.created_at desc
$$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
grant execute on function public.is_admin() to anon, authenticated;
