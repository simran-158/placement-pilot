"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/guards";
import { parseOnboarding } from "@/features/onboarding/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type OnboardingState = { message: string };

function splitList(value: FormDataEntryValue | null) {
  return String(value ?? "").split(",").map((part) => part.trim()).filter(Boolean);
}

export async function saveOnboardingProfile(_previous: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const user = await requireUser();
  let profile;
  try {
    profile = parseOnboarding({
      fullName: formData.get("fullName"),
      college: formData.get("college"),
      degree: formData.get("degree"),
      graduationYear: Number(formData.get("graduationYear")),
      careerTrack: formData.get("careerTrack"),
      targetRole: formData.get("targetRole"),
      weeklyMinutes: Number(formData.get("weeklyHours")) * 60,
      existingSkills: splitList(formData.get("existingSkills")),
      targetCompanies: splitList(formData.get("targetCompanies")),
    });
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Check your profile details" };
  }

  const supabase = await createServerSupabaseClient();
  const { data: previousProfile } = await supabase.from("profiles").select("onboarding_status").eq("user_id", user.id).maybeSingle();
  const wasComplete = previousProfile?.onboarding_status === "complete";
  const { error: profileError } = await supabase.from("profiles").upsert({
    user_id: user.id,
    full_name: profile.fullName,
    college: profile.college,
    degree: profile.degree,
    graduation_year: profile.graduationYear,
    career_track: profile.careerTrack,
    target_role: profile.targetRole,
    weekly_minutes: profile.weeklyMinutes,
    target_companies: profile.targetCompanies,
    onboarding_status: wasComplete ? "complete" : "profile",
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });
  if (profileError) return { message: "We couldn't save your profile. Please try again." };

  const { error: deleteError } = await supabase.from("profile_skills").delete().eq("user_id", user.id).eq("source", "self");
  if (deleteError) return { message: "Your profile was saved, but skills need another try." };
  if (profile.existingSkills.length) {
    const { error: skillsError } = await supabase.from("profile_skills").insert(profile.existingSkills.map((name) => ({ user_id: user.id, name, source: "self" })));
    if (skillsError) return { message: "Your profile was saved, but skills need another try." };
  }

  if (wasComplete) redirect("/dashboard");
  const { error: statusError } = await supabase.from("profiles").update({ onboarding_status: "resume" }).eq("user_id", user.id);
  if (statusError) return { message: "Your profile was saved. Please try continuing again." };
  redirect("/onboarding?step=resume");
}
