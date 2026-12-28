-- Portfolio contact inbox. Additive; no existing career records are modified.
begin;
create table public.portfolio_contact_messages (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null check(char_length(name) between 2 and 100),
 email text not null check(char_length(email) between 3 and 254),
 subject text not null check(char_length(subject) between 3 and 120),
 message text not null check(char_length(message) between 10 and 3000),
 created_at timestamptz not null default now(),
 read_at timestamptz
);
create index portfolio_contact_recent on public.portfolio_contact_messages(owner_id,created_at desc);
create index portfolio_contact_sender on public.portfolio_contact_messages(owner_id,lower(email),created_at desc);
alter table public.portfolio_contact_messages enable row level security;
revoke all on public.portfolio_contact_messages from public, anon, authenticated;
grant select on public.portfolio_contact_messages to authenticated;
grant update(read_at) on public.portfolio_contact_messages to authenticated;
create policy portfolio_contact_owner_read on public.portfolio_contact_messages for select to authenticated
 using ((select auth.uid()) = owner_id);
create policy portfolio_contact_owner_mark_read on public.portfolio_contact_messages for update to authenticated
 using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

-- Anonymous callers can submit validated text only. They cannot read messages,
-- change ownership, choose recipients, or insert directly into the table.
create function public.portfolio_submit_contact(p_name text,p_email text,p_subject text,p_message text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
 target uuid;
 name_value text := trim(p_name);
 email_value text := lower(trim(p_email));
 subject_value text := trim(p_subject);
 message_value text := trim(p_message);
begin
 if name_value is null or email_value is null or subject_value is null or message_value is null
 or char_length(name_value) not between 2 and 100
 or char_length(email_value) not between 3 and 254
 or email_value !~ '^[a-z0-9._%+-]+@[a-z0-9.-]+[.][a-z]{2,}$'
 or position('..' in email_value)>0
 or char_length(subject_value) not between 3 and 120
 or char_length(message_value) not between 10 and 3000
 or name_value ~ '[[:cntrl:]]' or subject_value ~ '[[:cntrl:]]'
 then raise exception using errcode='22023',message='portfolio_contact_invalid'; end if;
 -- Single initialized owner only. Fail closed on ambiguity.
 if (select count(*) from public.career_settings) <> 1 then
  raise exception using errcode='P0001',message='portfolio_contact_unavailable';
 end if;
 select owner_id into target from public.career_settings limit 1;
 -- Serialize reservations across server instances and direct RPC calls.
 perform pg_catalog.pg_advisory_xact_lock(105729, 231114);
 if (select count(*) from public.portfolio_contact_messages where owner_id=target) >= 2000
 or (select count(*) from public.portfolio_contact_messages where owner_id=target and created_at >= now()-interval '24 hours') >= 40
 or (select count(*) from public.portfolio_contact_messages where owner_id=target and lower(email)=email_value and created_at >= now()-interval '1 hour') >= 3
 then raise exception using errcode='P0001',message='portfolio_contact_limit'; end if;
 insert into public.portfolio_contact_messages(owner_id,name,email,subject,message)
 values(target,name_value,email_value,subject_value,message_value);
 return true;
end;
$$;
revoke all on function public.portfolio_submit_contact(text,text,text,text) from public, anon, authenticated;
grant execute on function public.portfolio_submit_contact(text,text,text,text) to anon;
commit;
