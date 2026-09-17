import { describe, expect, it } from "vitest";
import { buildWeekPlan } from "@/features/roadmap/plan";

describe("seven-day plan", () => {
  it.each(["software-engineering", "ui-ux-design", "data-analysis"] as const)("builds a plan for %s within available time", (track) => {
    const plan = buildWeekPlan(track, [], 180, "2026-09-21");
    expect(plan.length).toBeGreaterThan(0);
    expect(plan.reduce((sum, task) => sum + task.minutes, 0)).toBeLessThanOrEqual(180);
    expect(plan.every((task) => task.dueDate >= "2026-09-21" && task.dueDate <= "2026-09-27")).toBe(true);
    expect(new Set(plan.map((task) => task.key)).size).toBe(plan.length);
  });

  it("prioritizes skills the student has not listed", () => {
    const plan = buildWeekPlan("software-engineering", ["Git"], 60, "2026-09-21");
    expect(plan.some((task) => task.skill.toLowerCase() === "git")).toBe(false);
  });

  it("keeps the minimum one-hour schedule achievable", () => {
    const plan = buildWeekPlan("data-analysis", [], 60, "2026-09-21");
    expect(plan.length).toBeGreaterThanOrEqual(1);
    expect(plan.reduce((sum, task) => sum + task.minutes, 0)).toBeLessThanOrEqual(60);
  });
});
