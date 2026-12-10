-- Completed workouts. Client-generated UUIDs make offline sync idempotent (upsert).
create table public.workout_logs (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plan_session_day smallint check (plan_session_day between 0 and 6),
  activity text not null check (activity in ('strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility')),
  title text not null check (char_length(title) between 1 and 80),
  performed_at timestamptz not null check (performed_at <= now() + interval '1 day'),
  duration_min integer not null check (duration_min between 1 and 600),
  perceived_exertion numeric(3, 1) check (perceived_exertion between 1 and 10),
  mood smallint check (mood between 1 and 5),
  notes text check (char_length(notes) <= 500),
  sets jsonb not null default '[]'::jsonb check (jsonb_typeof(sets) = 'array' and pg_column_size(sets) < 65536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workout_logs_user_performed on public.workout_logs (user_id, performed_at desc);

create trigger workout_logs_updated_at before update on public.workout_logs
  for each row execute function public.set_updated_at();

alter table public.workout_logs enable row level security;
alter table public.workout_logs force row level security;

create policy "logs: read own" on public.workout_logs
  for select to authenticated using (user_id = (select auth.uid()));
create policy "logs: insert own" on public.workout_logs
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "logs: update own" on public.workout_logs
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "logs: delete own" on public.workout_logs
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.workout_logs to authenticated;
