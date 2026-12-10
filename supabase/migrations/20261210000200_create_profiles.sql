-- One row per user: display preferences + the training profile (goals, schedule, equipment, health).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 40),
  units text not null default 'metric' check (units in ('metric', 'imperial')),
  timezone text not null default 'UTC' check (char_length(timezone) <= 64),
  -- Validated against trainingProfileSchema (packages/domain) by the client and by Edge Functions.
  training jsonb check (training is null or (jsonb_typeof(training) = 'object' and pg_column_size(training) < 16384)),
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: insert own" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- No delete policy: profiles are removed with the auth user (cascade) via delete-account.

grant select, insert, update on public.profiles to authenticated;
