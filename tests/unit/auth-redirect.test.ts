import { describe, expect, it } from "vitest";
import { safeAuthNextPath } from "@/features/auth/redirect";

describe("authentication redirect", () => {
  it("accepts only known internal pages", () => {
    expect(safeAuthNextPath("/onboarding?step=resume")).toBe("/onboarding?step=resume");
    expect(safeAuthNextPath("/dashboard")).toBe("/dashboard");
  });

  it.each(["https://example.com", "//example.com", "/\\example.com", "/admin", "/dashboard%0aevil"])("rejects unsafe path %s", (path) => {
    expect(safeAuthNextPath(path)).toBe("/dashboard");
  });
});
