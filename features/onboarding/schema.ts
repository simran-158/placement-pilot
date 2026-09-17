import { z } from "zod";

const currentYear = new Date().getFullYear();
const trimmed = (message: string, max: number) => z.string().trim().min(2, message).max(max);
const list = z.array(z.string().trim().min(1).max(80)).max(20).transform((values) => {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
});

export const onboardingSchema = z.object({
  fullName: trimmed("Enter your name", 120),
  college: trimmed("Enter your college", 160),
  degree: trimmed("Enter your degree", 120),
  graduationYear: z.number().int().min(currentYear, "Choose a valid graduation year").max(currentYear + 8, "Choose a valid graduation year"),
  careerTrack: z.enum(["software-engineering", "ui-ux-design", "data-analysis"], { error: "Choose a supported career track" }),
  targetRole: trimmed("Enter a target role", 120),
  weeklyMinutes: z.number().int().min(60, "Choose between 1 and 40 hours per week").max(2400, "Choose between 1 and 40 hours per week"),
  existingSkills: list,
  targetCompanies: list,
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

export function parseOnboarding(input: unknown): OnboardingInput {
  const result = onboardingSchema.safeParse(input);
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? "Check your profile details");
  return result.data;
}
