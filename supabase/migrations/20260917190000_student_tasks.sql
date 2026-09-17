create table public.student_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  due_date date not null,
  template_key text not null check (length(template_key) between 1 and 80),
  title text not null check (length(title) between 1 and 160),
  description text not null check (length(description) between 1 and 500),
  skill text not null check (length(skill) between 1 and 80),
  minutes integer not null check (minutes between 15 and 180),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, week_start, template_key),
  check (due_date >= week_start and due_date < week_start + 7)
);

create index student_tasks_user_week_idx on public.student_tasks (user_id, week_start desc, due_date);
alter table public.student_tasks enable row level security;
revoke all on public.student_tasks from anon, authenticated;
grant select, insert, update, delete on public.student_tasks to authenticated;
grant select, insert, update, delete on public.student_tasks to service_role;

create policy student_tasks_select on public.student_tasks for select to authenticated using ((select auth.uid()) = user_id);
create policy student_tasks_insert on public.student_tasks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy student_tasks_update on public.student_tasks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy student_tasks_delete on public.student_tasks for delete to authenticated using ((select auth.uid()) = user_id);
