import { z } from "zod";

export const applicationStageSchema = z.enum(["saved", "applied", "assessment", "interview", "offer", "rejected"]);
export type ApplicationStage = z.infer<typeof applicationStageSchema>;

const optionalUrl = z.string().trim().max(1000).refine((value) => {
  if (!value) return true;
  try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; }
}, "Enter a valid http or https link.");

export const applicationInputSchema = z.object({
  company: z.string().trim().min(2).max(160),
  title: z.string().trim().min(2).max(160),
  sourceUrl: optionalUrl,
  stage: applicationStageSchema,
  deadline: z.union([z.literal(""), z.iso.date()]),
  notes: z.string().trim().max(2000),
});
