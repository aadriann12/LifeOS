-- Keep both the session and the verified identity check on direct REST calls.
create or replace function public.has_active_session() returns boolean
language sql stable security definer set search_path='' as $$
 select exists (
   select 1 from auth.sessions s
   join auth.users u on u.id = s.user_id
   where s.user_id = auth.uid()
     and s.id = (auth.jwt()->>'session_id')::uuid
     and (s.not_after is null or s.not_after > now())
     and (
       auth.jwt()->'app_metadata'->>'provider' = 'google'
       or (auth.jwt()->'app_metadata'->>'provider' = 'email'
           and u.email_confirmed_at is not null and u.email is not null)
     )
 );
$$;
revoke all on function public.has_active_session() from public, anon;
grant execute on function public.has_active_session() to authenticated;
