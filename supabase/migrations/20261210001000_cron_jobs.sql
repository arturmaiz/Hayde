-- Scheduled automation: plan adaptation (daily, acts on users whose week/block rolled over)
-- and notifications (hourly, so each user is reached in their own local morning).
-- The function URL and shared secret are read from Supabase Vault (set them once, see docs/SETUP.md):
--   select vault.create_secret('https://<project>.supabase.co/functions/v1', 'functions_url');
--   select vault.create_secret('<random 32+ chars>', 'cron_secret');
create extension if not exists pg_cron;
create extension if not exists pg_net;

create or replace function public.invoke_function(fn text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_url text := (select decrypted_secret from vault.decrypted_secrets where name = 'functions_url');
  secret text := (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret');
begin
  if base_url is null or secret is null then
    raise warning 'invoke_function: functions_url / cron_secret not configured in vault';
    return;
  end if;
  perform net.http_post(
    url := base_url || '/' || fn,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
end;
$$;
revoke execute on function public.invoke_function(text) from public, anon, authenticated;

select cron.schedule('adapt-plans-daily', '17 3 * * *', $$select public.invoke_function('adapt-plans')$$);
select cron.schedule('send-notifications-hourly', '5 * * * *', $$select public.invoke_function('send-notifications')$$);
