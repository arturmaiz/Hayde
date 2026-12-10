-- Versioned training plans. Written ONLY by Edge Functions after validation (no client write policies).
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  version integer not null check (version > 0),
  status text not null default 'active' check (status in ('active', 'archived')),
  source text not null check (source in ('ai', 'rules')),
  block_start date not null default current_date,
  plan jsonb not null check (jsonb_typeof(plan) = 'object' and pg_column_size(plan) < 131072),
  created_at timestamptz not null default now(),
  unique (user_id, version)
);

create unique index plans_one_active_per_user on public.plans (user_id) where status = 'active';
create index plans_user_created on public.plans (user_id, created_at desc);

alter table public.plans enable row level security;
alter table public.plans force row level security;

create policy "plans: read own" on public.plans
  for select to authenticated using (user_id = (select auth.uid()));

grant select on public.plans to authenticated;

-- Exercises a user flagged as painful: excluded from future plans and swaps.
create table public.excluded_exercises (
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null references public.exercises (id),
  reason text not null default 'pain' check (reason in ('pain', 'dislike')),
  created_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);

alter table public.excluded_exercises enable row level security;
alter table public.excluded_exercises force row level security;

create policy "excluded: read own" on public.excluded_exercises
  for select to authenticated using (user_id = (select auth.uid()));

grant select on public.excluded_exercises to authenticated;
