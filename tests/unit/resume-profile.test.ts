import { describe, expect, it } from "vitest";
import { parseResumeProfile } from "@/features/resumes/profile";

describe("resume profile review", () => {
  it("normalizes skills and line-separated projects", () => {
    expect(parseResumeProfile({ skills: "React, react, SQL", education: "B.Tech", experience: "Intern at Acme", projects: "Portfolio site\nExpense tracker" })).toEqual({
      skills: ["React", "SQL"],
      education: "B.Tech",
      experience: "Intern at Acme",
      projects: ["Portfolio site", "Expense tracker"],
    });
  });

  it("requires at least one useful profile detail", () => {
    expect(() => parseResumeProfile({ skills: "", education: "", experience: "", projects: "" })).toThrow("Add at least one skill, project, education detail, or experience");
  });
});
