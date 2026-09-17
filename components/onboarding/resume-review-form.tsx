"use client";

import { useActionState } from "react";
import { confirmResumeProfile } from "@/features/resumes/actions";
import type { ResumeProfile } from "@/features/resumes/profile";

export function ResumeReviewForm({ resumeId = "", defaults }: { resumeId?: string; defaults?: ResumeProfile | null }) {
  const [state, action, pending] = useActionState(confirmResumeProfile, { message: "" });
  return <form action={action} className="onboarding-form resume-review-form"><input type="hidden" name="resumeId" value={resumeId} /><div><label htmlFor="skills">Skills</label><input id="skills" name="skills" placeholder="React, SQL, Figma" defaultValue={defaults?.skills.join(", ")} /><p className="field-help">Separate skills with commas.</p></div><div><label htmlFor="education">Education</label><textarea id="education" name="education" rows={3} placeholder="Your degree, college, and relevant coursework" defaultValue={defaults?.education} /></div><div><label htmlFor="experience">Experience</label><textarea id="experience" name="experience" rows={4} placeholder="Internships, volunteering, or part-time work" defaultValue={defaults?.experience} /></div><div><label htmlFor="projects">Projects</label><textarea id="projects" name="projects" rows={5} placeholder="One project per line" defaultValue={defaults?.projects.join("\n")} /><p className="field-help">Include what you made and the result if you can.</p></div>{state.message && <p role="alert" className="form-error">{state.message}</p>}<button type="submit" className="button onboarding-submit" disabled={pending}>{pending ? "Saving your details…" : "Finish onboarding"}<span aria-hidden="true">→</span></button></form>;
}
