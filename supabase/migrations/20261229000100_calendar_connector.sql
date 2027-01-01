-- One revocable, write-only ChatGPT connection per owner. No service key required.
create table lifeos_private.calendar_grants (
 owner uuid primary key references public.profiles(owner) on delete cascade,
 code_hash bytea unique, challenge text, callback text not null,
 code_until timestamptz, access_hash bytea unique, refresh_hash bytea unique,
 access_until timestamptz, valid_until timestamptz not null
);
create table lifeos_private.calendar_receipts (
 owner uuid references public.profiles(owner) on delete cascade,
 fingerprint bytea not null, created_at timestamptz default now(),
 primary key(owner,fingerprint)
);
alter table lifeos_private.calendar_grants enable row level security;
alter table lifeos_private.calendar_receipts enable row level security;
revoke all on lifeos_private.calendar_grants, lifeos_private.calendar_receipts from public,anon,authenticated;

create function public.calendar_consent(challenge_value text, callback_uri text)
returns text language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); code text:=gen_random_uuid()::text||gen_random_uuid()::text;
begin
 if not public.has_active_session() then raise exception 'inactive' using errcode='42501'; end if;
 if challenge_value is null and callback_uri is null then
  delete from lifeos_private.calendar_grants where owner=u;
  return 'revoked';
 end if;
 if challenge_value is null or challenge_value !~ '^[A-Za-z0-9_-]{43}$'
 or callback_uri is null or callback_uri !~ '^https://chatgpt[.]com/(connector_platform_oauth_redirect|connector/oauth/[a-zA-Z0-9_-]{1,160})$'
 then raise exception 'invalid request'; end if;
 if not exists(select 1 from public.profiles where owner=u) then return null; end if;
 insert into lifeos_private.calendar_grants(owner,code_hash,challenge,callback,code_until,valid_until)
 values(u,sha256(convert_to(code,'UTF8')),challenge_value,callback_uri,now()+interval '3 minutes',now()+interval '90 days')
 on conflict(owner) do update set code_hash=excluded.code_hash,challenge=excluded.challenge,callback=excluded.callback,
 code_until=excluded.code_until,valid_until=excluded.valid_until,access_hash=null,refresh_hash=null,access_until=null;
 return code;
end $$;
revoke all on function public.calendar_consent(text,text) from public,anon;
grant execute on function public.calendar_consent(text,text) to authenticated;

create function public.calendar_exchange(credential text, verifier text, callback_uri text, refreshing boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare fingerprint bytea:=sha256(convert_to(credential,'UTF8'));
 access_value text:=gen_random_uuid()::text||gen_random_uuid()::text;
 refresh_value text:=gen_random_uuid()::text||gen_random_uuid()::text;
begin
 if refreshing is null or not refreshing and (verifier is null or verifier !~ '^[A-Za-z0-9._~-]{43,128}$') then return null; end if;
 update lifeos_private.calendar_grants set code_hash=null,challenge=null,access_hash=sha256(convert_to(access_value,'UTF8')),
 refresh_hash=sha256(convert_to(refresh_value,'UTF8')),access_until=now()+interval '1 hour'
 where valid_until>now() and callback=callback_uri and
 ((refreshing and refresh_hash=fingerprint) or
 (not refreshing and code_until>now() and code_hash=fingerprint and
 challenge=translate(rtrim(encode(sha256(convert_to(verifier,'UTF8')),'base64'),'='),'+/','-_')));
 if not found then return null; end if;
 return jsonb_build_object('token_type','Bearer','access_token',access_value,'refresh_token',refresh_value,'expires_in',3600,'scope','calendar.write');
end $$;
revoke all on function public.calendar_exchange(text,text,text,boolean) from public,authenticated;
grant execute on function public.calendar_exchange(text,text,text,boolean) to anon;

-- A null batch checks the access token without returning user data.
create function public.calendar_append(credential text, batch jsonb)
returns int language plpgsql security definer set search_path='' as $$
declare u uuid; v jsonb; k text; d text; tm text; title text; body text; duration int;
 n int:=0; fingerprint bytea; row_count_before int; bytes bigint;
begin
 select owner into u from lifeos_private.calendar_grants
 where access_hash=sha256(convert_to(credential,'UTF8')) and access_until>now() and valid_until>now() for share;
 if u is null then return null; end if;
 if batch is null then return 0; end if;
 if jsonb_typeof(batch)<>'array' or jsonb_array_length(batch) not between 1 and 31 or octet_length(batch::text)>100000 then raise exception 'invalid batch'; end if;
 perform 1 from public.profiles where owner=u for update;
 select count(*),coalesce(sum(octet_length(payload::text)+100),0) into row_count_before,bytes from public.entries where owner=u;
 for v in select value from jsonb_array_elements(batch) loop
  k:=v->>'kind'; d:=v->>'date'; title:=btrim(v->>'title'); tm:=coalesce(v->>'time','');
  body:=coalesce(v->>'body',''); duration:=coalesce((v->>'duration')::int,30);
  if k is null or k not in ('workout','task','event','study','habit','routine')
   or d is null or d !~ '^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$' or d::date is null
   or tm !~ '^$|^([01][0-9]|2[0-3]):[0-5][0-9]$'
   or title is null or title !~ '[^[:space:]]' or length(title)>120 or length(body)>4000
   or duration not between 1 and 1440 then raise exception 'invalid activity'; end if;
  fingerprint:=sha256(convert_to(jsonb_build_array(k,d,tm,lower(title))::text,'UTF8'));
  insert into lifeos_private.calendar_receipts(owner,fingerprint) values(u,fingerprint) on conflict do nothing;
  if not found then continue; end if;
  n:=n+1;
  v:=jsonb_build_object('date',d,'time',tm,'title',title,'body',body,'duration',duration,'created',floor(extract(epoch from clock_timestamp())*1000));
  bytes:=bytes+octet_length(v::text)+500;
  if row_count_before+n>25000 or bytes>3500000 then raise exception 'calendar limit'; end if;
  insert into public.entries(owner,id,kind,payload) values(u,gen_random_uuid(),k,v);
 end loop;
 if n>0 then update public.profiles set revision=revision+1,updated_at=now() where owner=u; end if;
 return n;
end $$;
revoke all on function public.calendar_append(text,jsonb) from public,authenticated;
grant execute on function public.calendar_append(text,jsonb) to anon;
