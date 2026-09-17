"use client";

import { useActionState } from "react";
import { saveOnboardingProfile } from "@/features/onboarding/actions";

const tracks = [
  { value: "software-engineering", label: "Software engineering", detail: "Build applications and solve technical problems" },
  { value: "ui-ux-design", label: "UI/UX design", detail: "Design useful and intuitive experiences" },
  { value: "data-analysis", label: "Data analysis", detail: "Turn data into clear decisions" },
];

export type OnboardingDefaults = {
  full_name: string;
  college: string;
  degree: string;
  graduation_year: number;
  career_track: string;
  target_role: string;
  weekly_minutes: number;
  target_companies: string[];
  existing_skills: string[];
};

export function OnboardingForm({ defaults }: { defaults?: OnboardingDefaults }) {
  const [state, action, pending] = useActionState(saveOnboardingProfile, { message: "" });
  return <form action={action} className="onboarding-form">
    <div className="field-pair"><div><label htmlFor="fullName">Full name</label><input id="fullName" name="fullName" autoComplete="name" required placeholder="Your name" defaultValue={defaults?.full_name} /></div><div><label htmlFor="college">College</label><input id="college" name="college" required placeholder="Your college name" defaultValue={defaults?.college} /></div></div>
    <div className="field-pair"><div><label htmlFor="degree">Degree</label><input id="degree" name="degree" required placeholder="For example, B.Tech" defaultValue={defaults?.degree} /></div><div><label htmlFor="graduationYear">Graduation year</label><input id="graduationYear" name="graduationYear" type="number" min={new Date().getFullYear()} max={new Date().getFullYear() + 8} required placeholder="2027" defaultValue={defaults?.graduation_year} /></div></div>
    <fieldset className="track-fieldset"><legend>Which career path are you preparing for?</legend><div className="track-options">{tracks.map((track) => <label key={track.value} className="track-option"><input type="radio" name="careerTrack" value={track.value} required defaultChecked={defaults?.career_track === track.value} /><span><strong>{track.label}</strong><small>{track.detail}</small></span></label>)}</div></fieldset>
    <div className="field-pair"><div><label htmlFor="targetRole">Target role</label><input id="targetRole" name="targetRole" required placeholder="For example, Frontend intern" defaultValue={defaults?.target_role} /></div><div><label htmlFor="weeklyHours">Hours available per week</label><input id="weeklyHours" name="weeklyHours" type="number" min="1" max="40" required placeholder="7" defaultValue={defaults ? defaults.weekly_minutes / 60 : undefined} /></div></div>
    <div><label htmlFor="existingSkills">Skills you already have <span className="optional">Optional</span></label><input id="existingSkills" name="existingSkills" placeholder="React, Figma, SQL" defaultValue={defaults?.existing_skills.join(", ")} /><p className="field-help">Separate skills with commas. You can edit these later.</p></div>
    <div><label htmlFor="targetCompanies">Companies you&apos;re interested in <span className="optional">Optional</span></label><input id="targetCompanies" name="targetCompanies" placeholder="Atlassian, Razorpay" defaultValue={defaults?.target_companies.join(", ")} /><p className="field-help">Separate company names with commas.</p></div>
    {state.message && <p role="alert" className="form-error">{state.message}</p>}
    <button className="button onboarding-submit" type="submit" disabled={pending}>{pending ? "Saving your profile…" : "Continue to résumé"}<span aria-hidden="true">→</span></button>
  </form>;
}
