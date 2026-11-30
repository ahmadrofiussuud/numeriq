-- Fresh NUMERIQ demo project only. Run once in Supabase SQL Editor.
-- Transaction prevents partial setup if any statement fails.
begin;
-- Phase 1, local synthetic development only.
create extension if not exists pgcrypto with schema extensions;
create table public.institutions(id uuid primary key default gen_random_uuid(),name text not null,capacity integer not null check(capacity>=0));
create table public.profiles(id uuid primary key references auth.users(id),display_name text not null,role text not null check(role in('school','teacher','parent')),institution_id uuid references public.institutions(id),active boolean not null default true,check(role='parent' or institution_id is not null));
create table public.students(id uuid primary key default gen_random_uuid(),display_name text not null,institution_id uuid references public.institutions(id));
create table public.teacher_students(teacher_id uuid references public.profiles(id),student_id uuid references public.students(id),primary key(teacher_id,student_id));
create table public.guardian_students(guardian_id uuid references public.profiles(id),student_id uuid references public.students(id),verified boolean not null default false,active boolean not null default true,primary key(guardian_id,student_id));
create table public.guardian_invites(id uuid primary key default gen_random_uuid(),student_id uuid references public.students(id) not null,recipient_id uuid references public.profiles(id) not null,token_hash text unique not null,expires_at timestamptz not null,used_at timestamptz);
create table public.consents(id bigint generated always as identity primary key,guardian_id uuid references public.profiles(id) not null,student_id uuid references public.students(id) not null,version text not null,status text not null check(status in('granted','withdrawn')),recorded_at timestamptz not null default now());
create table public.entitlements(id uuid primary key default gen_random_uuid(),student_id uuid references public.students(id) not null,source text not null check(source in('school','home')),starts_at timestamptz not null,ends_at timestamptz not null,active boolean not null default true,check(ends_at>starts_at));
create table public.child_sessions(id uuid primary key default gen_random_uuid(),adult_id uuid references public.profiles(id) not null,student_id uuid references public.students(id) not null,token_hash text unique not null,expires_at timestamptz not null,revoked_at timestamptz);
create table public.audit_events(id bigint generated always as identity primary key,actor uuid references public.profiles(id),action text not null,target uuid,created_at timestamptz not null default now());
create index on public.students(institution_id);
create index on public.consents(student_id,version,id desc);
create index on public.entitlements(student_id,ends_at);
create index on public.guardian_students(student_id);
create index on public.child_sessions(adult_id,student_id);

-- Explicit search paths and no anonymous execute on privileged helpers.
create function public.can_read_child(p_student uuid) returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select exists(select 1 from profiles p join students s on s.id=p_student where p.id=auth.uid() and p.active and (
 (p.role='teacher' and p.institution_id=s.institution_id and exists(select 1 from teacher_students t where t.teacher_id=p.id and t.student_id=s.id))
 or (p.role='parent' and exists(select 1 from guardian_students g where g.guardian_id=p.id and g.student_id=s.id and g.verified and g.active))));
$$;
create function public.valid_consent(p_student uuid) returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select coalesce((select c.status='granted' from consents c join guardian_students g on g.guardian_id=c.guardian_id and g.student_id=c.student_id join profiles p on p.id=g.guardian_id and p.active where c.student_id=p_student and c.version='demo-v1' and g.verified and g.active order by c.id desc limit 1),false);
$$;
create function public.access_source(p_student uuid) returns text language sql stable security definer set search_path=public,pg_temp as $$
 select e.source from entitlements e where e.student_id=p_student and e.active and e.starts_at<=now() and e.ends_at>now() order by case when e.source='school' then 0 else 1 end limit 1;
$$;
create function public.list_my_children() returns jsonb language sql stable security definer set search_path=public,pg_temp as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'display_name',s.display_name,'consent',valid_consent(s.id),'access',access_source(s.id)) order by s.display_name),'[]'::jsonb) from students s where can_read_child(s.id);
$$;
create function public.school_summary() returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare tenant uuid; cap integer;
begin
 select institution_id into tenant from profiles where id=auth.uid() and role='school' and active;
 if tenant is null then raise exception 'Forbidden'; end if;
 select capacity into cap from institutions where id=tenant;
 return jsonb_build_object('capacity',cap,'teachers',(select count(*) from profiles where institution_id=tenant and role='teacher' and active),'students',(select count(*) from students where institution_id=tenant),'active_seats',(select count(*) from students s where s.institution_id=tenant and access_source(s.id)='school'));
end; $$;
create function public.claim_guardian_invite(p_token text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare invitation guardian_invites;
begin
 if not exists(select 1 from profiles where id=auth.uid() and role='parent' and active) then raise exception 'Forbidden';end if;
 select * into invitation from guardian_invites where token_hash=encode(extensions.digest(p_token,'sha256'),'hex') and recipient_id=auth.uid() and used_at is null and expires_at>now() for update;
 if invitation.id is null then raise exception 'Invalid invite';end if;
 insert into guardian_students(guardian_id,student_id,verified,active) values(auth.uid(),invitation.student_id,true,true) on conflict(guardian_id,student_id) do update set verified=true,active=true;
 update guardian_invites set used_at=now() where id=invitation.id;
 insert into audit_events(actor,action,target) values(auth.uid(),'guardian_link_verified',invitation.student_id);
end; $$;
create function public.record_consent(p_student uuid,p_status text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if p_status not in('granted','withdrawn') then raise exception 'Invalid status';end if;
 if not exists(select 1 from profiles where id=auth.uid() and role='parent' and active) or not can_read_child(p_student) then raise exception 'Forbidden';end if;
 perform 1 from students where id=p_student for update;
 insert into consents(guardian_id,student_id,version,status) values(auth.uid(),p_student,'demo-v1',p_status);
 if p_status='withdrawn' then update child_sessions set revoked_at=now() where student_id=p_student and revoked_at is null;end if;
 insert into audit_events(actor,action,target) values(auth.uid(),'consent_'||p_status,p_student);
end; $$;
create function public.start_child_session(p_student uuid) returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare secret text;
begin
 perform 1 from students where id=p_student for update;
 if not can_read_child(p_student) or not valid_consent(p_student) or access_source(p_student) is null then raise exception 'Access blocked';end if;
 secret=encode(extensions.gen_random_bytes(32),'hex');
 update child_sessions set revoked_at=now() where adult_id=auth.uid() and revoked_at is null;
 insert into child_sessions(adult_id,student_id,token_hash,expires_at) values(auth.uid(),p_student,encode(extensions.digest(secret,'sha256'),'hex'),now()+interval '15 minutes');
 insert into audit_events(actor,action,target) values(auth.uid(),'child_session_started',p_student);
 return secret;
end; $$;
create function public.read_child_session(p_token text) returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare child uuid;
begin
 select student_id into child from child_sessions where adult_id=auth.uid() and token_hash=encode(extensions.digest(p_token,'sha256'),'hex') and revoked_at is null and expires_at>now();
 if child is null or not can_read_child(child) or not valid_consent(child) or access_source(child) is null then raise exception 'Access blocked';end if;
 return (select jsonb_build_object('id',id,'display_name',display_name) from students where id=child);
end; $$;
create function public.end_child_session(p_token text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 update child_sessions set revoked_at=now() where adult_id=auth.uid() and token_hash=encode(extensions.digest(p_token,'sha256'),'hex');
 insert into audit_events(actor,action) values(auth.uid(),'child_session_ended');
end; $$;

alter table public.institutions enable row level security;
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.teacher_students enable row level security;
alter table public.guardian_students enable row level security;
alter table public.guardian_invites enable row level security;
alter table public.consents enable row level security;
alter table public.entitlements enable row level security;
alter table public.child_sessions enable row level security;
alter table public.audit_events enable row level security;
-- No direct writes from authenticated/anon. RPCs enforce actor and relationships.
revoke all on public.institutions,public.profiles,public.students,public.teacher_students,public.guardian_students,public.guardian_invites,public.consents,public.entitlements,public.child_sessions,public.audit_events from anon,authenticated;
grant select on public.profiles,public.students to authenticated;
create policy self_profile on public.profiles for select to authenticated using(id=auth.uid());
create policy related_student on public.students for select to authenticated using(public.can_read_child(id));
revoke execute on function public.can_read_child(uuid),public.valid_consent(uuid),public.access_source(uuid),public.list_my_children(),public.school_summary(),public.claim_guardian_invite(text),public.record_consent(uuid,text),public.start_child_session(uuid),public.read_child_session(text),public.end_child_session(text) from public,anon;
grant execute on function public.can_read_child(uuid),public.list_my_children(),public.school_summary(),public.claim_guardian_invite(text),public.record_consent(uuid,text),public.start_child_session(uuid),public.read_child_session(text),public.end_child_session(text) to authenticated;

-- Versioned content metadata; no student responses in Phase 2.
create table public.module_versions (
 module_id text not null check(module_id ~ '^(NS|PV|AR)-0[1-4]$'),
 version integer not null check(version>0),
 domain text not null check(domain in('Number Sense','Place Value','Arithmetic')),
 title text not null,
 status text not null default 'draft' check(status in('draft','reviewed','published')),
 review_status text not null default 'NEEDS_REVIEW' check(review_status in('NEEDS_REVIEW','APPROVED')),
 public_content jsonb not null,
 reviewer_id uuid references public.profiles(id),
 reviewed_at timestamptz,
 primary key(module_id,version),
 check(status='draft' or (review_status='APPROVED' and reviewer_id is not null and reviewed_at is not null))
);
create table public.item_scoring_versions (
 module_id text not null,
 module_version integer not null,
 item_id text not null,
 scoring_rule jsonb not null,
 error_mapping jsonb not null,
 primary key(module_id,module_version,item_id),
 foreign key(module_id,module_version) references public.module_versions(module_id,version)
);
create function public.protect_content_version() returns trigger language plpgsql set search_path=public,pg_temp as $$
begin
 if old.status='published' then raise exception 'Published content is immutable; create a new version';end if;
 if old.status='reviewed' then
  if tg_op='DELETE' then raise exception 'Reviewed content is immutable';end if;
  if new.status<>'published' or (to_jsonb(new)-'status') is distinct from (to_jsonb(old)-'status') then raise exception 'Only publication of unchanged reviewed content is allowed';end if;
 end if;
 if tg_op='UPDATE' and (new.module_id<>old.module_id or new.version<>old.version) then raise exception 'Create a new row for a new version';end if;
 if tg_op='DELETE' then return old;end if;
 return new;
end; $$;
create trigger content_immutable before update or delete on public.module_versions for each row execute function public.protect_content_version();
alter table public.module_versions enable row level security;
alter table public.item_scoring_versions enable row level security;
revoke all on public.module_versions,public.item_scoring_versions from anon,authenticated;
-- No direct content client SELECT: server authorizes access and uses an explicit DTO.
-- Authoring remains internal; no fake reviewer or automatic publication.
-- Phase 3: immutable item versions, transactional sessions and server scoring.
create table public.assessment_config(id boolean primary key default true check(id),allow_synthetic boolean not null default false);
insert into public.assessment_config values(true,false);
create table public.assessment_sets(id text not null,version integer not null check(version>0),title text not null,review_status text not null check(review_status in('NEEDS_REVIEW','APPROVED')),synthetic boolean not null default false,primary key(id,version));
create table public.assessment_items(set_id text not null,set_version integer not null,item_id text not null,item_version integer not null check(item_version>0),position integer not null check(position>0),kc_id text not null,prompt text not null,options jsonb not null check(jsonb_typeof(options)='array'),correct_option text not null,hint text,primary key(set_id,set_version,item_id,item_version),unique(set_id,set_version,position),foreign key(set_id,set_version) references public.assessment_sets(id,version));
create table public.assessment_sessions(id uuid primary key default gen_random_uuid(),assignment_key uuid unique not null,student_id uuid not null references public.students(id),institution_id uuid references public.institutions(id),assigned_by uuid not null references public.profiles(id),set_id text not null,set_version integer not null,status text not null default 'created' check(status in('created','in_progress','completed','expired')),created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '7 days',completed_at timestamptz,foreign key(set_id,set_version) references public.assessment_sets(id,version));
create table public.assessment_session_items(session_id uuid references public.assessment_sessions(id) not null,set_id text not null,set_version integer not null,item_id text not null,item_version integer not null,position integer not null,hint_used boolean not null default false,primary key(session_id,item_id),unique(session_id,position),foreign key(set_id,set_version,item_id,item_version) references public.assessment_items(set_id,set_version,item_id,item_version));
create table public.assessment_responses(id uuid primary key,session_id uuid not null,item_id text not null,item_version integer not null,answer text not null,correct boolean not null,hint_used boolean not null,sequence integer not null,created_at timestamptz not null default now(),unique(session_id,item_id),unique(session_id,sequence),foreign key(session_id,item_id) references public.assessment_session_items(session_id,item_id));
create index on public.assessment_sessions(student_id,created_at desc);
create index on public.assessment_responses(session_id,sequence);
create function public.reject_assessment_change() returns trigger language plpgsql set search_path=public,pg_temp as $$ begin raise exception 'Immutable evidence/content: create a new version instead';end;$$;
create trigger response_immutable before update or delete on public.assessment_responses for each row execute function public.reject_assessment_change();
create trigger item_immutable before update or delete on public.assessment_items for each row execute function public.reject_assessment_change();
create trigger set_immutable before update or delete on public.assessment_sets for each row execute function public.reject_assessment_change();

create function public.assign_assessment(p_student uuid,p_set text,p_version integer,p_key uuid) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare learner students; actor_role text; existing assessment_sessions; content assessment_sets; result uuid;
begin
 select * into learner from students where id=p_student for update;
 select role into actor_role from profiles where id=auth.uid() and active;
 if learner.id is null or not can_read_child(p_student) or not valid_consent(p_student) or access_source(p_student) is null then raise exception 'Assignment blocked';end if;
 if actor_role<>'teacher' and not(actor_role='parent' and access_source(p_student)='home') then raise exception 'Teacher or Home guardian required';end if;
 select * into existing from assessment_sessions where assignment_key=p_key;
 if existing.id is not null then
  if existing.student_id<>p_student or existing.assigned_by<>auth.uid() or existing.set_id<>p_set or existing.set_version<>p_version then raise exception 'Idempotency conflict';end if;
  return existing.id;
 end if;
 select * into content from assessment_sets where id=p_set and version=p_version;
 if content.id is null or not exists(select 1 from assessment_items where set_id=p_set and set_version=p_version) then raise exception 'Content unavailable';end if;
 if content.review_status<>'APPROVED' and not(content.synthetic and (select allow_synthetic from assessment_config where id)) then raise exception 'Content needs review';end if;
 insert into assessment_sessions(assignment_key,student_id,institution_id,assigned_by,set_id,set_version) values(p_key,p_student,learner.institution_id,auth.uid(),p_set,p_version) returning id into result;
 insert into assessment_session_items(session_id,set_id,set_version,item_id,item_version,position) select result,set_id,set_version,item_id,item_version,position from assessment_items where set_id=p_set and set_version=p_version;
 insert into audit_events(actor,action,target) values(auth.uid(),'assessment_assigned',result);
 return result;
end;$$;

-- All session mutations lock student then session, matching consent withdrawal order.
create function public.guard_assessment(p_session uuid,p_token text) returns public.assessment_sessions language plpgsql security definer set search_path=public,pg_temp as $$
declare sess assessment_sessions; child uuid; current_tenant uuid;
begin
 select student_id into child from assessment_sessions where id=p_session;
 if child is null then raise exception 'Session unavailable';end if;
 select institution_id into current_tenant from students where id=child for update;
 select * into sess from assessment_sessions where id=p_session for update;
 if (read_child_session(p_token)->>'id')::uuid<>child or sess.institution_id is distinct from current_tenant then raise exception 'Session unavailable';end if;
 if sess.expires_at<=now() and sess.status<>'completed' then
  update assessment_sessions set status='expired' where id=p_session;
  sess.status='expired';
 end if;
 return sess;
end;$$;
create function public.list_assessments(p_student uuid,p_token text default null) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare tenant uuid;
begin
 if p_token is not null then
  if (read_child_session(p_token)->>'id')::uuid<>p_student then raise exception 'Forbidden';end if;
 elsif not can_read_child(p_student) then raise exception 'Forbidden';end if;
 select institution_id into tenant from students where id=p_student;
 return coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'title',a.title,'status',case when s.expires_at<=now() and s.status<>'completed' then 'expired' else s.status end,'answered',(select count(*) from assessment_responses r where r.session_id=s.id),'total',(select count(*) from assessment_session_items i where i.session_id=s.id),'synthetic',a.synthetic,'created_at',s.created_at) order by s.created_at desc) from assessment_sessions s join assessment_sets a on a.id=s.set_id and a.version=s.set_version where s.student_id=p_student and s.institution_id is not distinct from tenant),'[]'::jsonb);
end;$$;
create function public.read_assessment(p_session uuid,p_token text) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare sess assessment_sessions; question jsonb; answered integer; total integer;
begin
 sess=guard_assessment(p_session,p_token);
 select count(*) into answered from assessment_responses where session_id=p_session;
 select count(*) into total from assessment_session_items where session_id=p_session;
 if sess.status in('created','in_progress') then
  select jsonb_build_object('id',i.item_id,'version',i.item_version,'prompt',i.prompt,'options',i.options,'hint_available',i.hint is not null,'hint_used',si.hint_used,'hint',case when si.hint_used then i.hint else null end)
  into question from assessment_session_items si join assessment_items i using(set_id,set_version,item_id,item_version)
  where si.session_id=p_session and not exists(select 1 from assessment_responses r where r.session_id=p_session and r.item_id=si.item_id) order by si.position limit 1;
 end if;
 return jsonb_build_object('id',sess.id,'status',sess.status,'answered',answered,'total',total,'item',question,'title',(select title from assessment_sets where id=sess.set_id and version=sess.set_version),'synthetic',(select synthetic from assessment_sets where id=sess.set_id and version=sess.set_version));
end;$$;
create function public.assessment_hint(p_session uuid,p_token text,p_item text) returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare sess assessment_sessions; pending text; result text;
begin
 sess=guard_assessment(p_session,p_token);
 if sess.status not in('created','in_progress') then raise exception 'Session closed';end if;
 select si.item_id into pending from assessment_session_items si where si.session_id=p_session and not exists(select 1 from assessment_responses r where r.session_id=p_session and r.item_id=si.item_id) order by si.position limit 1;
 if pending is distinct from p_item then raise exception 'Item not current';end if;
 select i.hint into result from assessment_session_items si join assessment_items i using(set_id,set_version,item_id,item_version) where si.session_id=p_session and si.item_id=p_item;
 if result is null then raise exception 'No hint';end if;
 update assessment_session_items set hint_used=true where session_id=p_session and item_id=p_item;
 insert into audit_events(actor,action,target) values(auth.uid(),'assessment_hint',p_session);
 return result;
end;$$;
create function public.submit_assessment_response(p_session uuid,p_token text,p_response uuid,p_item text,p_version integer,p_answer text) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare sess assessment_sessions; prior assessment_responses; slot assessment_session_items; item assessment_items; pending text; n integer; total integer;
begin
 sess=guard_assessment(p_session,p_token);
 if sess.status='expired' then return jsonb_build_object('status','expired','accepted',false);end if;
 select * into prior from assessment_responses where id=p_response;
 if prior.id is not null then
  if prior.session_id<>p_session or prior.item_id<>p_item or prior.item_version<>p_version or prior.answer<>p_answer then raise exception 'Idempotency conflict';end if;
  return jsonb_build_object('accepted',true,'response_id',prior.id,'duplicate',true);
 end if;
 select * into prior from assessment_responses where session_id=p_session and item_id=p_item;
 if prior.id is not null then
  if prior.answer<>p_answer or prior.item_version<>p_version then raise exception 'Response immutable';end if;
  return jsonb_build_object('accepted',true,'response_id',prior.id,'duplicate',true);
 end if;
 if sess.status not in('created','in_progress') then raise exception 'Session closed';end if;
 select si.item_id into pending from assessment_session_items si where si.session_id=p_session and not exists(select 1 from assessment_responses r where r.session_id=p_session and r.item_id=si.item_id) order by si.position limit 1;
 if pending is distinct from p_item then raise exception 'Item not current';end if;
 select * into slot from assessment_session_items where session_id=p_session and item_id=p_item;
 if slot.item_version<>p_version then raise exception 'Version mismatch';end if;
 select * into item from assessment_items where set_id=slot.set_id and set_version=slot.set_version and item_id=slot.item_id and item_version=slot.item_version;
 if p_answer is null or not exists(select 1 from jsonb_array_elements(item.options) opt where opt->>'id'=p_answer) then raise exception 'Invalid option';end if;
 select count(*)+1 into n from assessment_responses where session_id=p_session;
 select count(*) into total from assessment_session_items where session_id=p_session;
 insert into assessment_responses(id,session_id,item_id,item_version,answer,correct,hint_used,sequence) values(p_response,p_session,p_item,p_version,p_answer,p_answer=item.correct_option,slot.hint_used,n);
 update assessment_sessions set status=case when n=total then 'completed' else 'in_progress' end,completed_at=case when n=total then now() else null end where id=p_session;
 insert into audit_events(actor,action,target) values(auth.uid(),'assessment_response_saved',p_session);
 return jsonb_build_object('accepted',true,'response_id',p_response,'duplicate',false);
end;$$;
create function public.assessment_report(p_session uuid) returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare sess assessment_sessions; tenant uuid;
begin
 select * into sess from assessment_sessions where id=p_session;
 select institution_id into tenant from students where id=sess.student_id;
 if sess.id is null or not can_read_child(sess.student_id) or sess.institution_id is distinct from tenant or not exists(select 1 from profiles where id=auth.uid() and role='teacher' and active) then raise exception 'Forbidden';end if;
 return jsonb_build_object('id',sess.id,'status',sess.status,'set_version',sess.set_version,'responses',coalesce((select jsonb_agg(jsonb_build_object('response_id',r.id,'item_id',r.item_id,'item_version',r.item_version,'kc_id',i.kc_id,'prompt',i.prompt,'answer',r.answer,'correct',r.correct,'hint_used',r.hint_used,'sequence',r.sequence,'created_at',r.created_at) order by r.sequence) from assessment_responses r join assessment_session_items si on si.session_id=r.session_id and si.item_id=r.item_id join assessment_items i using(set_id,set_version,item_id,item_version) where r.session_id=p_session),'[]'::jsonb));
end;$$;

alter table public.assessment_config enable row level security;
alter table public.assessment_sets enable row level security;
alter table public.assessment_items enable row level security;
alter table public.assessment_sessions enable row level security;
alter table public.assessment_session_items enable row level security;
alter table public.assessment_responses enable row level security;
revoke all on public.assessment_config,public.assessment_sets,public.assessment_items,public.assessment_sessions,public.assessment_session_items,public.assessment_responses from anon,authenticated;
revoke execute on function public.assign_assessment(uuid,text,integer,uuid),public.guard_assessment(uuid,text),public.list_assessments(uuid,text),public.read_assessment(uuid,text),public.assessment_hint(uuid,text,text),public.submit_assessment_response(uuid,text,uuid,text,integer,text),public.assessment_report(uuid) from public,anon;
grant execute on function public.assign_assessment(uuid,text,integer,uuid),public.list_assessments(uuid,text),public.read_assessment(uuid,text),public.assessment_hint(uuid,text,text),public.submit_assessment_response(uuid,text,uuid,text,integer,text),public.assessment_report(uuid) to authenticated;

-- Synthetic data only. Run only through local Supabase db reset.
insert into public.institutions(id,name,capacity) values
('10000000-0000-4000-8000-000000000001','Sekolah Demo Tumbuh',20),
('10000000-0000-4000-8000-000000000002','Sekolah Demo Pelita',20);
-- Adults provisioned by scripts/seed-users.mjs after reset; no real children.
insert into public.students(id,display_name,institution_id) values
('20000000-0000-4000-8000-000000000001','Nara Demo','10000000-0000-4000-8000-000000000001'),
('20000000-0000-4000-8000-000000000002','Bima Demo','10000000-0000-4000-8000-000000000001'),
('20000000-0000-4000-8000-000000000003','Rani Demo','10000000-0000-4000-8000-000000000002');
insert into public.entitlements(student_id,source,starts_at,ends_at) select id,'school',now()-interval '1 day',now()+interval '30 days' from public.students;


commit;

