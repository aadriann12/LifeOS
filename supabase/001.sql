create table public.profiles (
 owner uuid primary key references auth.users(id) on delete cascade,
 prefs jsonb not null check(jsonb_typeof(prefs)='object'),
 revision bigint not null default 1,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.entries (
 owner uuid references public.profiles(owner) on delete cascade,
 id uuid not null,
 kind text not null,
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=500000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 primary key(owner,id)
);
create index entries_kind on public.entries(owner,kind);
alter table public.entries enable row level security;
alter table public.profiles enable row level security;
create policy own on public.entries for all to authenticated using(owner=(select auth.uid())) with check(owner=(select auth.uid()));
create policy own on public.profiles for all to authenticated using(owner=(select auth.uid())) with check(owner=(select auth.uid()));
grant select on public.entries,public.profiles to authenticated;
revoke insert,update,delete,truncate on public.entries,public.profiles from anon,authenticated;
create function public.workspace() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('revision',revision,'prefs',prefs,'items',coalesce(
 (select jsonb_agg(payload||jsonb_build_object('id',id,'kind',kind) order by created_at desc,id) from public.entries where owner=auth.uid()),'[]'::jsonb))
 from public.profiles where owner=auth.uid()
$$;
create function public.save_workspace(expected bigint, data jsonb) returns bigint language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); result bigint;
begin
 if u is null or jsonb_typeof(data->'items') is distinct from 'array' or jsonb_array_length(data->'items')>25000 then raise exception 'invalid request'; end if;
 if expected=0 then
 insert into public.profiles(owner,prefs) values(u,data->'prefs') on conflict do nothing returning revision into result;
 else
 update public.profiles set revision=revision+1,prefs=data->'prefs',updated_at=now() where owner=u and revision=expected returning revision into result;
 end if;
 if result is null then return null; end if;
 delete from public.entries where owner=u and id not in (select (v->>'id')::uuid from jsonb_array_elements(data->'items') v);
 insert into public.entries(owner,id,kind,payload) select u,(v->>'id')::uuid,v->>'kind',v-'id'-'kind' from jsonb_array_elements(data->'items') v
 on conflict(owner,id) do update set kind=excluded.kind,payload=excluded.payload,updated_at=now() where (entries.kind,entries.payload) is distinct from (excluded.kind,excluded.payload);
 return result;
end $$;
revoke all on function public.save_workspace(bigint,jsonb),public.workspace() from public,anon;
grant execute on function public.save_workspace(bigint,jsonb),public.workspace() to authenticated;
