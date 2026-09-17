import { describe, expect, it } from "vitest";
import { parseCredentials } from "@/features/auth/schema";

describe("credential validation", () => {
  it("accepts a valid email and password", () => {
    expect(parseCredentials({ email: " Student@Example.com ", password: "strongpass123" })).toEqual({
      email: "student@example.com",
      password: "strongpass123",
    });
  });

  it("rejects malformed email", () => {
    expect(() => parseCredentials({ email: "not-an-email", password: "strongpass123" })).toThrow("Enter a valid email address");
  });

  it("rejects a short password", () => {
    expect(() => parseCredentials({ email: "student@example.com", password: "short" })).toThrow("Use at least 8 characters");
  });
});
