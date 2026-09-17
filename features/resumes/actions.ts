"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/guards";
import { parseResumeProfile } from "@/features/resumes/profile";
import { validateResumeBytes } from "@/features/resumes/validation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type ResumeActionState = { message: string };

export async function uploadResume(_previous: ResumeActionState, formData: FormData): Promise<ResumeActionState> {
  const user = await requireUser();
  const file = formData.get("resume");
  if (!(file instanceof File)) return { message: "Choose a PDF or DOCX résumé." };
  if (file.size === 0 || file.size > 5 * 1024 * 1024) return { message: "Choose a résumé of 5 MB or smaller." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const problem = validateResumeBytes(file.name, file.type, file.size, bytes.subarray(0, 5));
  if (problem) return { message: problem };

  const supabase = await createServerSupabaseClient();
  const resumeId = randomUUID();
  const extension = file.type === "application/pdf" ? "pdf" : "docx";
  const storagePath = `${user.id}/${resumeId}/resume.${extension}`;
  const { error: uploadError } = await supabase.storage.from("resumes").upload(storagePath, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (uploadError) return { message: "We couldn't upload your résumé. Please try again." };

  const { error: recordError } = await supabase.from("resumes").insert({
    id: resumeId,
    user_id: user.id,
    storage_path: storagePath,
    original_filename: file.name.slice(0, 255),
    mime_type: file.type,
    status: "uploaded",
  });
  if (recordError) {
    await supabase.storage.from("resumes").remove([storagePath]);
    return { message: "We couldn't save your résumé. Please try again." };
  }
  redirect(`/onboarding?step=review&resume=${resumeId}`);
}

export async function confirmResumeProfile(_previous: ResumeActionState, formData: FormData): Promise<ResumeActionState> {
  await requireUser();
  let profile;
  try {
    profile = parseResumeProfile({
      skills: formData.get("skills"),
      education: formData.get("education"),
      experience: formData.get("experience"),
      projects: formData.get("projects"),
    });
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Check your résumé details" };
  }

  const supabase = await createServerSupabaseClient();
  const resumeId = String(formData.get("resumeId") ?? "");
  if (resumeId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(resumeId)) {
    return { message: "This résumé link is invalid. Go back and try again." };
  }
  const { data, error } = await supabase.rpc("complete_resume_onboarding", {
    p_resume_id: resumeId || null,
    p_profile: profile,
    p_skills: profile.skills,
  });
  if (error || !data) return { message: "We couldn't save your details. Please try again." };
  redirect("/dashboard");
}
