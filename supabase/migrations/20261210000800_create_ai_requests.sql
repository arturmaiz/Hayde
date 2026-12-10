-- Audit log + per-user rate limiting for AI generations and other expensive actions. Server-only.
create table public.ai_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('generate_plan', 'swap', 'adapt')),
  status text not null check (status in ('ok', 'fallback', 'error', 'rate_limited')),
  model text,
  input_tokens integer,
  output_tokens integer,
  created_at timestamptz not null default now()
);
create index ai_requests_user_kind_created on public.ai_requests (user_id, kind, created_at desc);

alter table public.ai_requests enable row level security;
alter table public.ai_requests force row level security;
-- No policies: only the service role reads/writes.
