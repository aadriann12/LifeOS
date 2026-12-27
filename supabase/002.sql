-- Bind erasure to the caller's current login. Refreshing a token does not reset session age.
create function public.erase_account(confirmation text) returns boolean language plpgsql
security definer set search_path='' as $$
declare u uuid := auth.uid();
begin
 if u is null or confirmation is distinct from 'DELETE' or not exists (
   select 1 from auth.sessions s where s.user_id=u
     and s.id=(auth.jwt()->>'session_id')::uuid
     and s.created_at >= now()-interval '10 minutes'
 ) then return false; end if;
 delete from auth.users where id=u;
 return found;
end $$;
revoke all on function public.erase_account(text) from public,anon;
grant execute on function public.erase_account(text) to authenticated;

-- One transaction-scoped counter per owner. Only successful mutations count.
create schema if not exists lifeos_private;
revoke all on schema lifeos_private from public,anon,authenticated;
create table lifeos_private.write_limits(
 owner uuid primary key references auth.users(id) on delete cascade,
 bucket timestamptz not null,
 hits int not null
);
create function lifeos_private.limit_writes() returns trigger language plpgsql
security definer set search_path='' as $$
declare attempts int;
begin
 insert into lifeos_private.write_limits as w values(new.owner,date_trunc('minute',now()),1)
 on conflict(owner) do update set
 hits=case when w.bucket=excluded.bucket then w.hits+1 else 1 end,
 bucket=excluded.bucket returning hits into attempts;
 if attempts>120 then raise exception 'write limit exceeded' using errcode='P0429'; end if;
 return new;
end $$;
create trigger throttle after insert or update on public.profiles
for each row execute function lifeos_private.limit_writes();
