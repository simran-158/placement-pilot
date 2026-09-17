create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  external_job_id text,
  source_kind text not null check (source_kind in ('feed', 'manual')),
  source_url text check (source_url is null or (length(source_url) <= 1000 and source_url ~* '^https?://')),
  company text not null check (length(trim(company)) between 2 and 160),
  title text not null check (length(trim(title)) between 2 and 160),
  location text not null default 'Bengaluru' check (length(location) <= 160),
  career_track public.career_track,
  stage text not null default 'saved' check (stage in ('saved', 'applied', 'assessment', 'interview', 'offer', 'rejected')),
  deadline date,
  notes text not null default '' check (length(notes) <= 2000),
  applied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, source_url),
  check (source_kind <> 'feed' or (source_url is not null and external_job_id is not null))
);

create index applications_user_stage_idx on public.applications (user_id, stage, updated_at desc);
create index applications_user_deadline_idx on public.applications (user_id, deadline) where deadline is not null;

alter table public.applications enable row level security;
revoke all on public.applications from anon, authenticated;
grant select, insert, update, delete on public.applications to authenticated;
grant select, insert, update, delete on public.applications to service_role;

create policy applications_select on public.applications for select to authenticated using ((select auth.uid()) = user_id);
create policy applications_insert on public.applications for insert to authenticated with check ((select auth.uid()) = user_id);
create policy applications_update on public.applications for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy applications_delete on public.applications for delete to authenticated using ((select auth.uid()) = user_id);
