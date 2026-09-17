create type public.career_track as enum ('software-engineering', 'ui-ux-design', 'data-analysis');
create type public.onboarding_status as enum ('profile', 'resume', 'review', 'complete');
create type public.resume_status as enum ('uploaded', 'queued', 'processing', 'review', 'confirmed', 'failed');

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (length(trim(full_name)) between 2 and 120),
  college text not null check (length(trim(college)) between 2 and 160),
  degree text not null check (length(trim(degree)) between 2 and 120),
  graduation_year integer not null check (graduation_year between 2020 and 2100),
  career_track public.career_track not null,
  target_role text not null check (length(trim(target_role)) between 2 and 120),
  weekly_minutes integer not null check (weekly_minutes between 60 and 2400),
  target_companies text[] not null default '{}',
  onboarding_status public.onboarding_status not null default 'profile',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text unique,
  original_filename text,
  mime_type text check (mime_type in ('application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')),
  status public.resume_status not null default 'uploaded',
  extracted_profile jsonb,
  confirmed_profile jsonb,
  error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint resume_file_fields check (
    (storage_path is null and original_filename is null and mime_type is null)
    or (storage_path is not null and original_filename is not null and mime_type is not null)
  )
);

create table public.profile_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  source text not null check (source in ('self', 'resume')),
  created_at timestamptz not null default now(),
  unique (user_id, name, source)
);

create index resumes_user_id_idx on public.resumes (user_id, created_at desc);
create index profile_skills_user_id_idx on public.profile_skills (user_id);

alter table public.profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.profile_skills enable row level security;

revoke all on public.profiles, public.resumes, public.profile_skills from anon, authenticated;
grant select, insert, update, delete on public.profiles, public.resumes, public.profile_skills to authenticated;
grant select, insert, update, delete on public.profiles, public.resumes, public.profile_skills to service_role;

create policy profiles_select on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy profiles_insert on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy profiles_update on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy profiles_delete on public.profiles for delete to authenticated using ((select auth.uid()) = user_id);

create policy resumes_select on public.resumes for select to authenticated using ((select auth.uid()) = user_id);
create policy resumes_insert on public.resumes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy resumes_update on public.resumes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy resumes_delete on public.resumes for delete to authenticated using ((select auth.uid()) = user_id);

create policy profile_skills_select on public.profile_skills for select to authenticated using ((select auth.uid()) = user_id);
create policy profile_skills_insert on public.profile_skills for insert to authenticated with check ((select auth.uid()) = user_id);
create policy profile_skills_update on public.profile_skills for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy profile_skills_delete on public.profile_skills for delete to authenticated using ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 5242880, array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;

create policy resume_objects_select on storage.objects for select to authenticated
using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy resume_objects_insert on storage.objects for insert to authenticated
with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy resume_objects_delete on storage.objects for delete to authenticated
using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);

create function public.complete_resume_onboarding(
  p_resume_id uuid,
  p_profile jsonb,
  p_skills text[]
) returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null or not exists (select 1 from public.profiles where user_id = v_user_id) then
    return false;
  end if;
  if p_profile is null or jsonb_typeof(p_profile) <> 'object' or pg_column_size(p_profile) > 16000
     or p_skills is null or cardinality(p_skills) > 30 then
    return false;
  end if;

  if p_resume_id is null then
    insert into public.resumes (user_id, status, confirmed_profile)
    values (v_user_id, 'confirmed', p_profile);
  else
    update public.resumes
       set confirmed_profile = p_profile, status = 'confirmed', error_code = null, updated_at = now()
     where id = p_resume_id and user_id = v_user_id;
    if not found then return false; end if;
  end if;

  delete from public.profile_skills where user_id = v_user_id and source = 'resume';
  insert into public.profile_skills (user_id, name, source)
  select v_user_id, skill, 'resume' from unnest(p_skills) as skill;

  update public.profiles
     set onboarding_status = 'complete', updated_at = now()
   where user_id = v_user_id;
  return true;
end;
$$;

revoke all on function public.complete_resume_onboarding(uuid, jsonb, text[]) from public, anon;
grant execute on function public.complete_resume_onboarding(uuid, jsonb, text[]) to authenticated;
