"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/guards";
import { buildWeekPlan, type CareerTrack } from "@/features/roadmap/plan";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type PlanActionState = { message: string };

function bangaloreDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export async function createWeekPlan(): Promise<PlanActionState> {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();
  const { data: profile } = await supabase.from("profiles").select("career_track, weekly_minutes, onboarding_status").eq("user_id", user.id).maybeSingle();
  if (!profile || profile.onboarding_status !== "complete") return { message: "Complete your profile before creating a plan." };

  const startDate = bangaloreDate();
  const { data: existing, error: existingError } = await supabase.from("student_tasks").select("id").eq("user_id", user.id).eq("week_start", startDate).limit(1);
  if (existingError) return { message: "We couldn't check your current plan. Please try again." };
  if (existing?.length) redirect("/roadmap");

  const { data: skills, error: skillsError } = await supabase.from("profile_skills").select("name").eq("user_id", user.id);
  if (skillsError) return { message: "We couldn't read your skills. Please try again." };
  const tasks = buildWeekPlan(profile.career_track as CareerTrack, skills?.map((skill) => skill.name) ?? [], profile.weekly_minutes, startDate);
  if (!tasks.length) return { message: "We couldn't create a plan for your availability. Update your profile and try again." };
  const { error } = await supabase.from("student_tasks").insert(tasks.map((task) => ({
    user_id: user.id,
    week_start: startDate,
    due_date: task.dueDate,
    template_key: task.key,
    title: task.title,
    description: task.description,
    skill: task.skill,
    minutes: task.minutes,
  })));
  if (error) return { message: "We couldn't save your plan. Please try again." };
  revalidatePath("/dashboard");
  redirect("/roadmap");
}

export async function toggleTask(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("taskId") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const supabase = await createServerSupabaseClient();
  const { data: task } = await supabase.from("student_tasks").select("completed_at").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!task) return;
  await supabase.from("student_tasks").update({ completed_at: task.completed_at ? null : new Date().toISOString() }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/roadmap");
  revalidatePath("/dashboard");
}
