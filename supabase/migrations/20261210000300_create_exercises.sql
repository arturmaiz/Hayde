-- Public exercise catalog (generated from packages/domain by scripts/seed-catalog.ts).
create table public.exercises (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  activity text not null check (activity in ('strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility')),
  patterns text[] not null default '{}',
  primary_muscles text[] not null default '{}',
  secondary_muscles text[] not null default '{}',
  equipment text[] not null default '{}',
  difficulty smallint not null check (difficulty between 1 and 3),
  joint_load jsonb not null default '{}'::jsonb,
  impact smallint not null default 0 check (impact between 0 and 3),
  measure text not null check (measure in ('reps', 'time', 'distance')),
  is_premium boolean not null default false,
  summary text not null default '',
  regression_id text references public.exercises (id),
  progression_id text references public.exercises (id),
  updated_at timestamptz not null default now()
);

alter table public.exercises enable row level security;
alter table public.exercises force row level security;

create policy "exercises: readable by signed-in users" on public.exercises
  for select to authenticated using (true);
-- Writes only via migrations / service role.

grant select on public.exercises to authenticated;
