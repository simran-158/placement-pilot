import { describe, expect, it } from "vitest";
import { parseOnboarding } from "@/features/onboarding/schema";

const valid = {
  fullName: "Aisha Rao",
  college: "Bangalore University",
  degree: "B.Tech",
  graduationYear: new Date().getFullYear() + 1,
  careerTrack: "software-engineering",
  targetRole: "Frontend engineer",
  weeklyMinutes: 420,
  existingSkills: ["React", " react ", "TypeScript"],
  targetCompanies: ["Atlassian"],
};

describe("student onboarding", () => {
  it("normalizes duplicate skills", () => {
    expect(parseOnboarding(valid).existingSkills).toEqual(["React", "TypeScript"]);
  });

  it("rejects unsupported tracks", () => {
    expect(() => parseOnboarding({ ...valid, careerTrack: "hr" })).toThrow("Choose a supported career track");
  });

  it("rejects unrealistic preparation time", () => {
    expect(() => parseOnboarding({ ...valid, weeklyMinutes: 30 })).toThrow("Choose between 1 and 40 hours per week");
  });

  it("rejects empty college", () => {
    expect(() => parseOnboarding({ ...valid, college: " " })).toThrow("Enter your college");
  });
});
