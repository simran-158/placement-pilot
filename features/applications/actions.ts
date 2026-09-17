"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/guards";
import { applicationInputSchema, applicationStageSchema } from "@/features/applications/schema";
import { matchesStudentRole, normalizeJob } from "@/features/jobs/feed";
import type { CareerTrack } from "@/features/roadmap/plan";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type ApplicationActionState = { message: string };

function refresh() {
  revalidatePath("/jobs");
  revalidatePath("/applications");
  revalidatePath("/dashboard");
}

export async function saveFeedJob(formData: FormData) {
  const user = await requireUser();
  const jobId = String(formData.get("jobId") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(jobId)) redirect("/jobs?notice=invalid");
  const supabase = await createServerSupabaseClient();
  const { data: profile } = await supabase.from("profiles").select("career_track").eq("user_id", user.id).maybeSingle();
  if (!profile) redirect("/onboarding");
  let job;
  try {
    const response = await fetch(`https://api.jobopportunitiesapi.org/public/jobs/${jobId}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Job unavailable");
    const body: unknown = await response.json();
    const value = body && typeof body === "object" && "data" in body ? (body as { data: unknown }).data : body;
    job = normalizeJob(value);
  } catch { redirect("/jobs?notice=unavailable"); }
  if (!job || !matchesStudentRole(job, profile.career_track as CareerTrack)) redirect("/jobs?notice=unavailable");
  const { error } = await supabase.from("applications").insert({
    user_id: user.id, external_job_id: job.id, source_kind: "feed", source_url: job.applyUrl,
    company: job.company, title: job.title, location: job.city, career_track: profile.career_track, stage: "saved",
  });
  if (error && error.code !== "23505") redirect("/jobs?notice=save-error");
  refresh();
  redirect("/applications?notice=saved");
}

export async function addApplication(_previous: ApplicationActionState, formData: FormData): Promise<ApplicationActionState> {
  const user = await requireUser();
  const parsed = applicationInputSchema.safeParse({
    company: formData.get("company"), title: formData.get("title"), sourceUrl: formData.get("sourceUrl") ?? "",
    stage: formData.get("stage") ?? "saved", deadline: formData.get("deadline") ?? "", notes: formData.get("notes") ?? "",
  });
  if (!parsed.success) return { message: "Check the company, role, link, and deadline, then try again." };
  const supabase = await createServerSupabaseClient();
  const { data: profile } = await supabase.from("profiles").select("career_track").eq("user_id", user.id).maybeSingle();
  const input = parsed.data;
  const { error } = await supabase.from("applications").insert({
    user_id: user.id, source_kind: "manual", source_url: input.sourceUrl || null,
    company: input.company, title: input.title, location: "Bengaluru", career_track: profile?.career_track ?? null,
    stage: input.stage, deadline: input.deadline || null, notes: input.notes,
    applied_at: input.stage === "saved" ? null : new Date().toISOString(),
  });
  if (error?.code === "23505") return { message: "This link is already on your board." };
  if (error) return { message: "We couldn't save this application. Please try again." };
  refresh();
  redirect("/applications?notice=added");
}

export async function updateApplication(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const stage = applicationStageSchema.safeParse(formData.get("stage"));
  const deadline = String(formData.get("deadline") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(id) || !stage.success || (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) || notes.length > 2000) redirect("/applications?notice=invalid");
  const supabase = await createServerSupabaseClient();
  const { data: current } = await supabase.from("applications").select("applied_at").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!current) redirect("/applications?notice=missing");
  const { error } = await supabase.from("applications").update({
    stage: stage.data, deadline: deadline || null, notes,
    applied_at: stage.data === "saved" ? null : current.applied_at ?? new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("id", id).eq("user_id", user.id);
  if (error) redirect("/applications?notice=save-error");
  refresh();
  redirect("/applications?notice=updated");
}

export async function deleteApplication(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/applications?notice=invalid");
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("applications").delete().eq("id", id).eq("user_id", user.id);
  if (error) redirect("/applications?notice=save-error");
  refresh();
  redirect("/applications?notice=removed");
}
