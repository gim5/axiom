-- Run once in the existing Sborka project. Fail closed on missing/ambiguous class.
begin;
create table sborka_private.axiom_class (
  singleton boolean primary key default true check(singleton),
  id uuid not null references public.classes on delete cascade
);
insert into sborka_private.axiom_class(id)
values ((select id from public.classes where upper(trim(name))='9Б'));

create table sborka_private.axiom_progress (
  learner uuid primary key references sborka_private.learners on delete cascade,
  revision bigint not null default 0,
  state jsonb not null default '{}'
);
create table sborka_private.axiom_sessions (
  digest bytea primary key,
  learner uuid not null references sborka_private.learners on delete cascade,
  expires timestamptz not null default now()+interval '2 hours'
);
revoke all on sborka_private.axiom_class,sborka_private.axiom_progress,sborka_private.axiom_sessions from public,anon,authenticated;
alter table sborka_private.axiom_class enable row level security;
alter table sborka_private.axiom_progress enable row level security;
alter table sborka_private.axiom_sessions enable row level security;

create function sborka_private.axiom(op text, credential text, version_no bigint, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  pupil uuid; token text; attempts_now int; result jsonb;
  minute_id bigint := floor(extract(epoch from now())/60);
begin
  if credential is null or credential !~ '^[0-9a-f]{64}$' then return null; end if;
  if op='login' then
    delete from sborka_private.attempts where bucket < minute_id-2;
    insert into sborka_private.attempts values(minute_id,1)
      on conflict(bucket) do update set count=sborka_private.attempts.count+1 returning count into attempts_now;
    if attempts_now>90 then return '{"limited":true}'; end if;
    select l.id into pupil from sborka_private.learners l
      join sborka_private.axiom_class c on c.id=l.class_id where l.fingerprint=credential;
    if pupil is null then return null; end if;
    token := encode(extensions.gen_random_bytes(32),'hex');
    delete from sborka_private.axiom_sessions where expires<=now();
    insert into sborka_private.axiom_sessions(digest,learner) values(extensions.digest(token,'sha256'),pupil);
    insert into sborka_private.axiom_progress(learner) values(pupil) on conflict do nothing;
  else
    select l.id into pupil from sborka_private.axiom_sessions s
      join sborka_private.learners l on l.id=s.learner
      join sborka_private.axiom_class c on c.id=l.class_id
      where s.digest=extensions.digest(credential,'sha256') and s.expires>now();
    if pupil is null then return null; end if;
    if op='logout' then
      delete from sborka_private.axiom_sessions where digest=extensions.digest(credential,'sha256');
      return '{}';
    elsif op='save' then
      if jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>1000000
        or exists(select from jsonb_each(payload) e where jsonb_typeof(e.value)<>'string'
          or e.key not in ('axiom.study.v1','axioma.geometry.v1','axioma.credit.v1','pixel.planimetry-course.v1'))
        then raise exception 'invalid state'; end if;
      update sborka_private.axiom_progress set state=payload,revision=revision+1
        where learner=pupil and revision=version_no returning jsonb_build_object('revision',revision) into result;
      return coalesce(result,'{"conflict":true}'::jsonb);
    elsif op is distinct from 'read' then return null;
    end if;
  end if;
  select jsonb_build_object('token',token,'revision',revision,'state',state) into result
    from sborka_private.axiom_progress where learner=pupil;
  return result;
end $$;
create function public.axiom(op text, credential text, version_no bigint, payload jsonb)
returns jsonb language sql security invoker set search_path='' as
'select sborka_private.axiom(op,credential,version_no,payload)';
revoke all on function sborka_private.axiom(text,text,bigint,jsonb),public.axiom(text,text,bigint,jsonb) from public,anon,authenticated;
grant execute on function sborka_private.axiom(text,text,bigint,jsonb),public.axiom(text,text,bigint,jsonb) to anon;
commit;
