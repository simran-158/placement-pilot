import { describe, expect, it } from "vitest";
import { normalizeJob, matchesStudentRole } from "@/features/jobs/feed";
import { applicationInputSchema, applicationStageSchema } from "@/features/applications/schema";

describe("job feed", () => {
  const listing = { id: "job-1", title: "Software Engineer Intern", company: "Acme", city: "Bengaluru", country: "IN", apply_url: "https://acme.example/jobs/1", posted_at: "2026-09-17T00:00:00Z", last_verified_at: "2026-09-17T12:00:00Z", remote: "on_site", employment_type: "Internship" };

  it("normalizes a Bangalore listing with a safe employer URL", () => {
    expect(normalizeJob(listing)?.title).toBe("Software Engineer Intern");
    expect(normalizeJob({ ...listing, apply_url: "javascript:alert(1)" })).toBeNull();
    expect(normalizeJob({ ...listing, city: "Mumbai" })).toBeNull();
  });

  it("matches early career roles to the selected track", () => {
    expect(matchesStudentRole(normalizeJob(listing)!, "software-engineering")).toBe(true);
    expect(matchesStudentRole(normalizeJob(listing)!, "data-analysis")).toBe(false);
    expect(matchesStudentRole(normalizeJob({ ...listing, title: "Senior Software Engineer" })!, "software-engineering")).toBe(false);
    expect(matchesStudentRole(normalizeJob({ ...listing, title: "Software Engineer", employment_type: "Full-time" })!, "software-engineering")).toBe(false);
    expect(matchesStudentRole(normalizeJob({ ...listing, title: "Analog Design Engineer Intern" })!, "ui-ux-design")).toBe(false);
    expect(matchesStudentRole(normalizeJob({ ...listing, title: "Building Operations Intern" })!, "ui-ux-design")).toBe(false);
  });
});

describe("application input", () => {
  it("accepts a manual application and rejects unsafe URLs", () => {
    expect(applicationInputSchema.safeParse({ company: "Acme", title: "Data Analyst", sourceUrl: "", stage: "applied", deadline: "", notes: "" }).success).toBe(true);
    expect(applicationInputSchema.safeParse({ company: "Acme", title: "Data Analyst", sourceUrl: "javascript:alert(1)", stage: "applied", deadline: "", notes: "" }).success).toBe(false);
  });

  it("rejects unknown stages", () => {
    expect(applicationStageSchema.safeParse("interview").success).toBe(true);
    expect(applicationStageSchema.safeParse("hired").success).toBe(false);
  });
});
