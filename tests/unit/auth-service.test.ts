import { describe, expect, it } from "vitest";
import { authenticateWithPassword } from "@/features/auth/service";

describe("password authentication", () => {
  it("does not call the provider for invalid input", async () => {
    let calls = 0;
    const result = await authenticateWithPassword("login", { email: "bad", password: "short" }, async () => { calls++; return { error: null }; });
    expect(calls).toBe(0);
    expect(result.ok).toBe(false);
  });

  it("returns a safe message for rejected credentials", async () => {
    const result = await authenticateWithPassword("login", { email: "student@example.com", password: "strongpass123" }, async () => ({ error: new Error("internal provider details") }));
    expect(result).toEqual({ ok: false, message: "Email or password is incorrect" });
  });

  it("reports successful signup", async () => {
    const result = await authenticateWithPassword("signup", { email: "student@example.com", password: "strongpass123" }, async () => ({ error: null }));
    expect(result).toEqual({ ok: true });
  });

  it("explains when the project cannot email the signup address", async () => {
    const error = Object.assign(new Error("provider details"), { code: "email_address_not_authorized" });
    const result = await authenticateWithPassword("signup", { email: "student@example.com", password: "strongpass123" }, async () => ({ error }));
    expect(result).toEqual({ ok: false, message: "Email signup is limited to this project's team addresses until email delivery is configured." });
  });
});
