begin;
create schema if not exists mimi_private;
revoke all on schema mimi_private from public, anon, authenticated;
create table mimi_private.active_sessions(
 token uuid primary key, seen timestamptz not null
);
alter table mimi_private.active_sessions enable row level security;
revoke all on mimi_private.active_sessions from public, anon, authenticated;

create function mimi_private.record_ping(session_token uuid)
returns void language sql security definer set search_path = '' as $$
 insert into mimi_private.active_sessions(token,seen)
 values(session_token,now())
 on conflict(token) do update set seen=excluded.seen
 where mimi_private.active_sessions.seen < now() - interval '20 seconds';
$$;
revoke all on function mimi_private.record_ping(uuid) from public, anon, authenticated;
grant usage on schema mimi_private to anon;
grant execute on function mimi_private.record_ping(uuid) to anon;
create function public.mimi_ping(session_token uuid)
returns void language sql security invoker set search_path = '' as $$
 select mimi_private.record_ping(session_token);
$$;
revoke all on function public.mimi_ping(uuid) from public, anon, authenticated;
grant execute on function public.mimi_ping(uuid) to anon;

create view mimi_private.aktif_oyuncular with (security_invoker=true) as
 select count(*) as aktif from mimi_private.active_sessions
 where seen > now() - interval '90 seconds';
revoke all on mimi_private.aktif_oyuncular from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.schedule('mimi-expire','* * * * *',
 $$delete from mimi_private.active_sessions where seen <= now() - interval '90 seconds'$$);
commit;
