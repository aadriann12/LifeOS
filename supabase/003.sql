begin;
-- Resolve session ownership from signed Auth claims, including for direct PostgREST reads.
create function public.has_active_session() returns boolean language sql stable
security definer set search_path='' as $$
 select coalesce(auth.jwt()->'app_metadata'->>'provider'='google',false)
 and exists (
   select 1 from auth.sessions s where s.user_id=auth.uid()
    and s.id=(auth.jwt()->>'session_id')::uuid
    and (s.not_after is null or s.not_after>now())
 );
$$;
revoke all on function public.has_active_session() from public,anon;
grant execute on function public.has_active_session() to authenticated;
create policy live_session on public.profiles as restrictive for select to authenticated
 using ((select public.has_active_session()));
create policy live_session on public.entries as restrictive for select to authenticated
 using ((select public.has_active_session()));

-- Preserve RPC signatures while keeping unchecked definer functions outside exposed schemas.
alter function public.save_workspace(bigint,jsonb) set schema lifeos_private;
alter function public.erase_account(text) set schema lifeos_private;
revoke all on function lifeos_private.save_workspace(bigint,jsonb),lifeos_private.erase_account(text) from public,anon,authenticated;
create function public.save_workspace(expected bigint,data jsonb) returns bigint language plpgsql
security definer set search_path='' as $$
begin
 if not public.has_active_session() then raise exception 'inactive session' using errcode='42501'; end if;
 if octet_length(data::text)>5000000 then raise exception 'workspace too large' using errcode='22001'; end if;
 return lifeos_private.save_workspace(expected,data);
end $$;
create function public.erase_account(confirmation text) returns boolean language plpgsql
security definer set search_path='' as $$
begin
 if not public.has_active_session() then return false; end if;
 return lifeos_private.erase_account(confirmation);
end $$;
revoke all on function public.save_workspace(bigint,jsonb),public.erase_account(text) from public,anon;
grant execute on function public.save_workspace(bigint,jsonb),public.erase_account(text) to authenticated;
commit;
