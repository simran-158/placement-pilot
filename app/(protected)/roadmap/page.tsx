import Link from "next/link";
import { CreatePlanForm } from "@/components/roadmap/create-plan-form";
import { requireUser } from "@/features/auth/guards";
import { toggleTask } from "@/features/roadmap/actions";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function displayDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
}

export default async function RoadmapPage() {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();
  const { data: profile } = await supabase.from("profiles").select("target_role, onboarding_status, weekly_minutes").eq("user_id", user.id).maybeSingle();
  const { data: latest } = await supabase.from("student_tasks").select("week_start").eq("user_id", user.id).order("week_start", { ascending: false }).limit(1).maybeSingle();
  const { data: tasks } = latest ? await supabase.from("student_tasks").select("id, week_start, due_date, title, description, skill, minutes, completed_at").eq("user_id", user.id).eq("week_start", latest.week_start).order("due_date") : { data: [] };
  const completed = tasks?.filter((task) => task.completed_at).length ?? 0;
  const total = tasks?.length ?? 0;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const nextWeekStart = latest ? new Date(new Date(`${latest.week_start}T00:00:00Z`).getTime() + 7 * 86_400_000).toISOString().slice(0, 10) : null;
  const canStartNewWeek = Boolean(nextWeekStart && today >= nextWeekStart);
  return <main className="roadmap-page">
    <div className="roadmap-top"><div><p className="eyebrow">Your preparation</p><h1>One clear step at a time.</h1><p>{profile?.target_role ? `A focused week for your ${profile.target_role} goal.` : "Build your profile to get a plan that fits your goal."}</p></div>{profile?.onboarding_status === "complete" && (!total || canStartNewWeek) && <CreatePlanForm />}</div>
    {!profile || profile.onboarding_status !== "complete" ? <section className="roadmap-empty"><h2>Start with your profile</h2><p>Tell us your goal and experience so we can pick useful tasks.</p><Link className="button" href="/onboarding">Complete profile <span aria-hidden="true">→</span></Link></section> : total ? <>
      <div className="roadmap-summary"><div><span>Week of {tasks?.[0]?.week_start}</span><strong>{completed} of {total} tasks done</strong></div><div className="progress-track"><span style={{ width: `${Math.round(completed / total * 100)}%` }} /></div><small>Set aside about {Math.round((tasks?.reduce((sum, task) => sum + task.minutes, 0) ?? 0) / 60 * 10) / 10} hours this week. Your availability is {profile.weekly_minutes / 60} hours.</small></div>
      <div className="roadmap-list">{tasks?.map((task, index) => <article className={`roadmap-task ${task.completed_at ? "is-complete" : ""}`} key={task.id}><div className="roadmap-task-index">{String(index + 1).padStart(2, "0")}</div><div><div className="roadmap-task-meta"><span>{task.skill}</span><span>{task.minutes} min</span><span>{displayDate(task.due_date)}</span></div><h2>{task.title}</h2><p>{task.description}</p></div><form action={toggleTask}><input type="hidden" name="taskId" value={task.id} /><button type="submit">{task.completed_at ? "Mark as not done" : "Mark done"}</button></form></article>)}</div>
    </> : <section className="roadmap-empty"><h2>Your first week is ready to create</h2><p>We&apos;ll choose a short list of tasks for your track and the time you have available.</p><CreatePlanForm /></section>}
  </main>;
}
