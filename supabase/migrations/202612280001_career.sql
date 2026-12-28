-- Single-owner career workspace. Run once in a dedicated Supabase Free project.
begin;
create table public.career_profiles (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 name text not null check(length(name) between 1 and 120),
 cv_summary text not null check(length(cv_summary)<=4000),
 skills text[] not null default '{}',
 education text not null default '',
 portfolio_url text not null default '',
 github_url text not null default '',
 linkedin_url text not null default '',
 verified boolean not null default false,
 updated_at timestamptz not null default now()
);
create table public.career_preferences (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 titles text[] not null default array['Frontend Developer','React Developer','Next.js Developer','Full Stack Developer','Web Developer','PHP Developer','Software Developer','Software Engineering Intern','Junior Developer','IT Intern','Remote Developer'],
 locations text[] not null default array['Nepal','Kathmandu','Remote'],
 types text[] not null default array['internship','entry-level','full-time'],
 excluded_companies text[] not null default '{}',
 salary_note text not null default '',
 remote_ok boolean not null default true
);
create table public.career_settings (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 enabled boolean not null default false,
 emergency_stop boolean not null default true,
 mode text not null default 'manual' check(mode in ('manual','approval','autonomous')),
 min_score integer not null default 80 check(min_score between 0 and 100),
 daily_limit integer not null default 20 check(daily_limit between 1 and 20),
 send_enabled boolean not null default false,
 ai_enabled boolean not null default false,
 monitor_enabled boolean not null default false,
 summary_enabled boolean not null default false,
 updated_at timestamptz not null default now(),
 check(not send_enabled or enabled and not emergency_stop and mode <> 'manual')
);
create table public.career_sources (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('greenhouse','lever','remotive')),
 token text not null check(length(token)<=80),
 company text not null check(length(company)<=120),
 enabled boolean not null default true,
 last_success timestamptz,
 unique(owner_id,kind,token), unique(owner_id,id)
);
create table public.career_jobs (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 source_id uuid, source text not null, external_id text not null,
 title text not null, company text not null, description text not null default '',
 location text not null default '', employment_type text not null default '',
 salary text, deadline date, published_at timestamptz, url text not null,
 status text not null default 'new' check(status in ('new','saved','rejected','expired')),
 last_seen_at timestamptz not null default now(), created_at timestamptz not null default now(),
 unique(owner_id,url), unique(owner_id,id),
 foreign key(owner_id,source_id) references public.career_sources(owner_id,id)
);
create table public.career_matches (
 owner_id uuid not null references auth.users(id) on delete cascade, job_id uuid not null,
 score integer not null check(score between 0 and 100), explanation text not null,
 matched text[] not null default '{}', missing text[] not null default '{}',
 flags text[] not null default '{}', fingerprint text not null,
 ai_requirements text[] not null default '{}', updated_at timestamptz not null default now(),
 primary key(owner_id,job_id), foreign key(owner_id,job_id) references public.career_jobs(owner_id,id) on delete cascade
);
create table public.career_cvs (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 label text not null, storage_path text not null, active boolean not null default false, created_at timestamptz not null default now(),
 unique(owner_id,id), unique(owner_id,storage_path), check(storage_path like owner_id::text || '/%')
);
create unique index career_one_active_cv on public.career_cvs(owner_id) where active;
create table public.career_applications (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 job_id uuid not null, cv_id uuid,
 status text not null default 'draft' check(status in ('draft','approved','sending','submitted','uncertain','manual_submitted','cancelled')),
 recipient text, verified_source_url text, verified_at timestamptz,
 attempt_at timestamptz, submitted_at timestamptz, gmail_id text, thread_id text,
 created_at timestamptz not null default now(), follow_up_on date,
 unique(owner_id,job_id), unique(owner_id,id), unique(owner_id,gmail_id),
 foreign key(owner_id,job_id) references public.career_jobs(owner_id,id),
 foreign key(owner_id,cv_id) references public.career_cvs(owner_id,id)
);
create table public.career_documents (
 owner_id uuid not null references auth.users(id) on delete cascade, application_id uuid not null,
 subject text not null, body text not null, cover_letter text not null, created_at timestamptz not null default now(),
 primary key(owner_id,application_id), foreign key(owner_id,application_id) references public.career_applications(owner_id,id) on delete cascade
);
create table public.career_messages (
 owner_id uuid not null references auth.users(id) on delete cascade, application_id uuid not null,
 gmail_id text not null, thread_id text not null, direction text not null check(direction in ('outbound','inbound')),
 snippet text not null default '', created_at timestamptz not null default now(),
 primary key(owner_id,gmail_id), foreign key(owner_id,application_id) references public.career_applications(owner_id,id)
);
create table public.career_responses (
 owner_id uuid not null references auth.users(id) on delete cascade, application_id uuid not null,
 gmail_id text not null, classification text not null, snippet text not null, suggested_reply text not null,
 received_at timestamptz not null default now(), primary key(owner_id,gmail_id),
 foreign key(owner_id,application_id) references public.career_applications(owner_id,id)
);
create table public.career_runs (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 run_key text not null, status text not null default 'running', started_at timestamptz not null default now(), finished_at timestamptz,
 discovered integer not null default 0, prepared integer not null default 0, sent integer not null default 0, errors integer not null default 0,
 unique(owner_id,run_key), unique(owner_id,id)
);
create table public.career_notifications (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 kind text not null, message text not null, created_at timestamptz not null default now(), seen boolean not null default false
);
create table public.career_errors (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 stage text not null, code text not null, created_at timestamptz not null default now()
);
create table public.career_usage (
 owner_id uuid not null references auth.users(id) on delete cascade,
 service text not null, day date not null, count integer not null default 0 check(count>=0),
 paused boolean not null default false, primary key(owner_id,service,day)
);
create index career_jobs_recent on public.career_jobs(owner_id,last_seen_at desc);
create index career_app_attempt on public.career_applications(owner_id,attempt_at);
create index career_match_score on public.career_matches(owner_id,score desc);
create index career_responses_recent on public.career_responses(owner_id,received_at desc);

-- Owner-only RLS. No anonymous data access. Auth account creation must be disabled.
do $$ declare t text;
begin
 foreach t in array array['career_profiles','career_preferences','career_settings','career_sources','career_jobs','career_matches','career_cvs','career_applications','career_documents','career_messages','career_responses','career_runs','career_notifications','career_errors','career_usage']
 loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon',t);
  execute format('grant select,insert,update,delete on public.%I to authenticated,service_role',t);
  execute format('create policy owner_rows on public.%I for all to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id)',t);
 end loop;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('career-cvs','career-cvs',false,2097152,array['application/pdf'])
 on conflict(id) do nothing;
create policy career_cv_read on storage.objects for select to authenticated
 using(bucket_id='career-cvs' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy career_cv_insert on storage.objects for insert to authenticated
 with check(bucket_id='career-cvs' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy career_cv_delete on storage.objects for delete to authenticated
 using(bucket_id='career-cvs' and (storage.foldername(name))[1]=(select auth.uid())::text);

create function public.career_activate_cv(p_id uuid) returns void language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.career_cvs where owner_id=auth.uid() and id=p_id) then raise exception 'CV not found'; end if;
 -- Serialize concurrent activation for this user.
 perform 1 from public.career_profiles where owner_id=auth.uid() for update;
 update public.career_cvs set active=false where owner_id=auth.uid() and active;
 update public.career_cvs set active=true where owner_id=auth.uid() and id=p_id;
end $$;
revoke all on function public.career_activate_cv(uuid) from public,anon;
grant execute on function public.career_activate_cv(uuid) to authenticated;

-- Atomic quota reservation. Called only by the scheduled worker.
create function public.career_reserve_usage(p_owner uuid,p_service text,p_day date,p_limit integer)
 returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if p_limit<1 or p_limit>1000 then return false; end if;
 insert into public.career_usage(owner_id,service,day,count) values(p_owner,p_service,p_day,0) on conflict do nothing;
 update public.career_usage set count=count+1 where owner_id=p_owner and service=p_service and day=p_day and not paused and count<p_limit returning count into n;
 return n is not null;
end $$;
revoke all on function public.career_reserve_usage(uuid,text,date,integer) from public,anon,authenticated;
grant execute on function public.career_reserve_usage(uuid,text,date,integer) to service_role;

-- Atomically claim a single application; an ambiguous send is never retried.
create function public.career_claim_application(p_owner uuid,p_id uuid) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare s public.career_settings%rowtype; a public.career_applications%rowtype;
 j public.career_jobs%rowtype; m public.career_matches%rowtype; d public.career_documents%rowtype;
 c public.career_cvs%rowtype; today date := (now() at time zone 'Asia/Kathmandu')::date;
begin
 select * into s from public.career_settings where owner_id=p_owner for update;
 if not found or not s.enabled or s.emergency_stop or not s.send_enabled or s.mode='manual' then return null; end if;
 select * into a from public.career_applications where owner_id=p_owner and id=p_id for update;
 if not found or a.attempt_at is not null or a.verified_at is null or a.recipient is null or
 (s.mode='approval' and a.status<>'approved') or (s.mode='autonomous' and a.status not in ('approved','draft')) then return null; end if;
 select * into j from public.career_jobs where owner_id=p_owner and id=a.job_id;
 if not found or j.status in ('rejected','expired') or (j.deadline is not null and j.deadline<today) or
 j.last_seen_at<now()-interval '7 days' or (a.verified_source_url is distinct from j.url) or a.verified_at<now()-interval '7 days' then return null; end if;
 select * into m from public.career_matches where owner_id=p_owner and job_id=j.id;
 if not found or m.score<s.min_score or cardinality(m.flags)>0 then return null; end if;
 select * into d from public.career_documents where owner_id=p_owner and application_id=a.id;
 if not found then return null; end if;
 select * into c from public.career_cvs where owner_id=p_owner and id=a.cv_id and active;
 if not found then return null; end if;
 if not exists(select 1 from public.career_profiles where owner_id=p_owner and verified) then return null; end if;
 if (select count(*) from public.career_applications where owner_id=p_owner and (attempt_at at time zone 'Asia/Kathmandu')::date=today)>=s.daily_limit then return null; end if;
 if exists(select 1 from public.career_applications other join public.career_jobs oj on oj.owner_id=other.owner_id and oj.id=other.job_id where other.owner_id=p_owner and other.id<>a.id and other.attempt_at>now()-interval '24 hours' and (lower(oj.company)=lower(j.company) or lower(other.recipient)=lower(a.recipient))) then return null; end if;
 update public.career_applications set status='sending',attempt_at=now() where owner_id=p_owner and id=p_id;
 return jsonb_build_object('application',to_jsonb(a),'job',to_jsonb(j),'document',to_jsonb(d),'cv',to_jsonb(c));
end $$;
revoke all on function public.career_claim_application(uuid,uuid) from public,anon,authenticated;
grant execute on function public.career_claim_application(uuid,uuid) to service_role;
commit;
