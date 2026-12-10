-- Web Push subscriptions (one per device).
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null unique check (endpoint ~ '^https://' and char_length(endpoint) <= 1024),
  p256dh text not null check (char_length(p256dh) <= 256),
  auth text not null check (char_length(auth) <= 128),
  user_agent text check (char_length(user_agent) <= 200),
  created_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
alter table public.push_subscriptions force row level security;

create policy "push: read own" on public.push_subscriptions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "push: insert own" on public.push_subscriptions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "push: update own" on public.push_subscriptions
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "push: delete own" on public.push_subscriptions
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.push_subscriptions to authenticated;

create table public.notification_prefs (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  enabled boolean not null default false,
  reminders boolean not null default true,
  weekly_recap boolean not null default true,
  milestones boolean not null default true,
  quiet_start smallint not null default 22 check (quiet_start between 0 and 23),
  quiet_end smallint not null default 8 check (quiet_end between 0 and 23),
  updated_at timestamptz not null default now()
);

create trigger notification_prefs_updated_at before update on public.notification_prefs
  for each row execute function public.set_updated_at();

alter table public.notification_prefs enable row level security;
alter table public.notification_prefs force row level security;

create policy "prefs: read own" on public.notification_prefs
  for select to authenticated using (user_id = (select auth.uid()));
create policy "prefs: insert own" on public.notification_prefs
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "prefs: update own" on public.notification_prefs
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select, insert, update on public.notification_prefs to authenticated;

-- What we sent and when: de-duplication + frequency caps. Server-only.
create table public.notification_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('nudge_3', 'nudge_7', 'nudge_14', 'weekly_recap', 'milestone', 'plan_ready')),
  sent_at timestamptz not null default now()
);
create index notification_log_user_kind on public.notification_log (user_id, kind, sent_at desc);

alter table public.notification_log enable row level security;
alter table public.notification_log force row level security;
-- No policies: only the service role reads/writes.
