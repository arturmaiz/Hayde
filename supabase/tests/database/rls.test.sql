-- Proves that users can only ever reach their own rows.
begin;
create extension if not exists pgtap with schema extensions;
select plan(22);

-- Two users (the new-user trigger creates their profiles + entitlements).
insert into auth.users (id, email, raw_user_meta_data)
values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.com', '{"display_name":"Alice"}'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.com', '{"display_name":"Bob"}');

select is((select count(*)::int from public.profiles), 2, 'trigger created profiles');
select is((select tier from public.entitlements where user_id = '11111111-1111-1111-1111-111111111111'), 'free', 'trigger created free entitlement');

-- Server-side fixtures (as postgres): a plan for each user.
insert into public.plans (user_id, version, source, plan) values
  ('11111111-1111-1111-1111-111111111111', 1, 'rules', '{"title":"A"}'),
  ('22222222-2222-2222-2222-222222222222', 1, 'rules', '{"title":"B"}');
insert into public.notification_log (user_id, kind) values ('22222222-2222-2222-2222-222222222222', 'nudge_3');

-- ── Act as Alice ──
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

select is((select count(*)::int from public.profiles), 1, 'Alice sees only her profile');
select is((select display_name from public.profiles), 'Alice', 'and it is hers');
select is((select count(*)::int from public.plans), 1, 'Alice sees only her plan');
select is((select count(*)::int from public.entitlements), 1, 'Alice sees only her entitlement');

-- Cannot modify another user's profile (silently 0 rows under RLS).
update public.profiles set display_name = 'hacked' where id = '22222222-2222-2222-2222-222222222222';
select is((select count(*)::int from public.profiles where display_name = 'hacked'), 0, 'cannot update other profile (visible rows)');

-- Cannot write plans or entitlements at all.
select throws_ok($$insert into public.plans (user_id, version, source, plan) values ('11111111-1111-1111-1111-111111111111', 2, 'ai', '{}')$$, '42501', null, 'client cannot insert plans');
select throws_ok($$update public.entitlements set tier = 'premium'$$, '42501', null, 'client cannot upgrade itself');
select throws_ok($$select stripe_customer_id from public.entitlements$$, '42501', null, 'stripe ids are not readable');

-- Workout logs: own rows only.
select lives_ok($$insert into public.workout_logs (id, activity, title, performed_at, duration_min) values (gen_random_uuid(), 'strength', 'Full Body A', now(), 45)$$, 'Alice can log a workout');
select throws_ok($$insert into public.workout_logs (id, user_id, activity, title, performed_at, duration_min) values (gen_random_uuid(), '22222222-2222-2222-2222-222222222222', 'strength', 'x', now(), 10)$$, '42501', null, 'cannot log for Bob');
select throws_ok($$insert into public.workout_logs (id, activity, title, performed_at, duration_min) values (gen_random_uuid(), 'strength', 'x', now(), 9999)$$, '23514', null, 'check constraints reject absurd values');

-- Push subscriptions: own only, https only.
select lives_ok($$insert into public.push_subscriptions (endpoint, p256dh, auth) values ('https://push.example.com/abc', 'k', 'a')$$, 'Alice can register a device');
select throws_ok($$insert into public.push_subscriptions (endpoint, p256dh, auth) values ('http://evil.example.com/x', 'k', 'a')$$, '23514', null, 'non-https endpoints rejected');

-- Server-only tables are invisible.
select throws_ok($$select * from public.notification_log$$, '42501', null, 'notification_log not readable');
select throws_ok($$insert into public.ai_requests (user_id, kind, status) values ('11111111-1111-1111-1111-111111111111', 'generate_plan', 'ok')$$, '42501', null, 'ai_requests not writable');

-- Catalog is readable but not writable.
select ok((select count(*) from public.exercises) >= 0, 'catalog readable');
select throws_ok($$insert into public.exercises (id, name, activity, difficulty, measure) values ('x', 'x', 'strength', 1, 'reps')$$, '42501', null, 'catalog not writable');

-- ── Act as Bob ──
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);
select is((select count(*)::int from public.workout_logs), 0, 'Bob cannot see Alice''s workouts');
select is((select count(*)::int from public.push_subscriptions), 0, 'Bob cannot see Alice''s devices');

-- ── Anonymous ──
reset role;
set local role anon;
select throws_ok($$select * from public.profiles$$, '42501', null, 'anon has no table access');

select * from finish();
rollback;
