-- Subscription state. Users can READ their row; only the Stripe webhook (service role) writes it.
create table public.entitlements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  tier text not null default 'free' check (tier in ('free', 'premium')),
  status text not null default 'none' check (status in ('none', 'active', 'trialing', 'past_due', 'canceled')),
  current_period_end timestamptz,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  updated_at timestamptz not null default now()
);

create trigger entitlements_updated_at before update on public.entitlements
  for each row execute function public.set_updated_at();

alter table public.entitlements enable row level security;
alter table public.entitlements force row level security;

create policy "entitlements: read own" on public.entitlements
  for select to authenticated using (user_id = (select auth.uid()));

-- Column-level: clients never see Stripe identifiers.
grant select (user_id, tier, status, current_period_end, updated_at) on public.entitlements to authenticated;

-- Single source of truth for "is this user premium right now?" (used by RLS and functions).
create or replace function public.is_premium(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.entitlements e
    where e.user_id = uid
      and e.tier = 'premium'
      and e.status in ('active', 'trialing')
      and (e.current_period_end is null or e.current_period_end > now())
  );
$$;
revoke execute on function public.is_premium(uuid) from public, anon;
grant execute on function public.is_premium(uuid) to authenticated, service_role;
