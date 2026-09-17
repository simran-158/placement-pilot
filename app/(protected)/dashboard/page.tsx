import Link from "next/link";
import { requireUser } from "@/features/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();
  const { data: profile } = await supabase.from("profiles").select("full_name, college, career_track, target_role, onboarding_status").eq("user_id", user.id).maybeSingle();
  const { data: latestTask } = await supabase.from("student_tasks").select("id").eq("user_id", user.id).limit(1).maybeSingle();
  const name = profile?.full_name?.split(" ")[0] ?? "there";
  const completed = profile?.onboarding_status === "complete";
  const continueHref = profile?.onboarding_status === "resume" || profile?.onboarding_status === "review" ? "/onboarding?step=resume" : "/onboarding";
  return <main className="dashboard-page">
    <div className="dashboard-welcome"><p>Your workspace</p><h1>Welcome, {name}.</h1><span>{profile?.college ?? user.email}</span></div>
    {completed ? <>
      <section className="dashboard-next"><div><p className="eyebrow">Your next step</p><h2>{latestTask ? "Keep your preparation moving." : "Build your first seven-day plan."}</h2><p>{latestTask ? "Check off a task whenever you finish it. Your progress updates as you go." : "Get a practical set of tasks chosen for your career path and available time."}</p></div><Link className="button" href="/roadmap">{latestTask ? "Open roadmap" : "Create a plan"} <span aria-hidden="true">→</span></Link></section>
      <div className="dashboard-grid"><section className="dashboard-card"><span className="dashboard-card-number">01</span><h3>Career direction</h3><p>{profile.target_role}</p></section><section className="dashboard-card"><span className="dashboard-card-number">02</span><h3>Preparation plan</h3><p>{latestTask ? "In progress" : "Ready to create"}</p></section><Link className="dashboard-card dashboard-card-link" href="/jobs"><span className="dashboard-card-number">03</span><h3>Bangalore jobs →</h3><p>Explore current opportunities for your track.</p></Link></div>
    </> : <section className="dashboard-next"><div><p className="eyebrow">Get started</p><h2>Let&apos;s make your workspace personal.</h2><p>Add your goal and experience so PlacementPilot can guide your preparation.</p></div><Link className="button" href={continueHref}>{profile ? "Continue setup" : "Start setup"} <span aria-hidden="true">→</span></Link></section>}
  </main>;
}
