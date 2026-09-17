import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { ResumeUploadForm } from "@/components/onboarding/resume-upload-form";
import { ResumeReviewForm } from "@/components/onboarding/resume-review-form";
import { requireUser } from "@/features/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ step?: string; resume?: string }> }) {
  const user = await requireUser();
  const { step, resume } = await searchParams;
  const supabase = await createServerSupabaseClient();
  const { data: profile } = await supabase.from("profiles").select("full_name, college, degree, graduation_year, career_track, target_role, weekly_minutes, target_companies, onboarding_status").eq("user_id", user.id).maybeSingle();
  if ((step === "resume" || step === "review") && !profile) redirect("/onboarding");

  if (step === "resume") return <main className="onboarding-page"><div className="onboarding-heading"><p>Step 2 of 2 · Your experience</p><h1>Add your résumé.</h1><span>Save a copy of your résumé, or enter your experience yourself.</span></div><ResumeUploadForm /></main>;
  if (step === "review") {
    let confirmedProfile = null;
    if (resume) {
      const { data } = await supabase.from("resumes").select("id, confirmed_profile").eq("id", resume).eq("user_id", user.id).maybeSingle();
      if (!data) redirect("/onboarding?step=resume");
      confirmedProfile = data.confirmed_profile;
    }
    return <main className="onboarding-page"><div className="onboarding-heading"><p>Final step · Your experience</p><h1>What have you already done?</h1><span>Add the details you want PlacementPilot to use. You can review everything before saving.</span></div><ResumeReviewForm resumeId={resume} defaults={confirmedProfile} /></main>;
  }

  const { data: skills } = await supabase.from("profile_skills").select("name").eq("user_id", user.id).eq("source", "self");
  const defaults = profile ? { ...profile, existing_skills: skills?.map((skill) => skill.name) ?? [] } : undefined;
  return <main className="onboarding-page"><div className="onboarding-heading"><p>{profile?.onboarding_status === "complete" ? "Your profile" : "Step 1 of 2 · Your direction"}</p><h1>{profile?.onboarding_status === "complete" ? "Keep your goals up to date." : "Let's build a plan that fits you."}</h1><span>Tell us a little about your goals. It takes about two minutes.</span></div><OnboardingForm defaults={defaults} /></main>;
}
