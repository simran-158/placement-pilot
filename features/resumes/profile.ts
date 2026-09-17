import { z } from "zod";

const resumeProfileSchema = z.object({
  skills: z.array(z.string().min(1).max(80)).max(30),
  education: z.string().max(2000),
  experience: z.string().max(5000),
  projects: z.array(z.string().min(1).max(500)).max(20),
});

export type ResumeProfile = z.infer<typeof resumeProfileSchema>;

function splitUnique(value: string) {
  const seen = new Set<string>();
  return value.split(",").map((item) => item.trim()).filter((item) => {
    if (!item || seen.has(item.toLocaleLowerCase())) return false;
    seen.add(item.toLocaleLowerCase());
    return true;
  });
}

export function parseResumeProfile(input: { skills: unknown; education: unknown; experience: unknown; projects: unknown }): ResumeProfile {
  const result = resumeProfileSchema.safeParse({
    skills: splitUnique(String(input.skills ?? "")),
    education: String(input.education ?? "").trim(),
    experience: String(input.experience ?? "").trim(),
    projects: String(input.projects ?? "").split("\n").map((item) => item.trim()).filter(Boolean),
  });
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? "Check your résumé details");
  const profile = result.data;
  if (!profile.skills.length && !profile.education && !profile.experience && !profile.projects.length) {
    throw new Error("Add at least one skill, project, education detail, or experience");
  }
  return profile;
}
