import { describe, expect, it } from "vitest";
import { readPublicEnv, readServerEnv } from "@/lib/env";

describe("Supabase environment", () => {
  const valid = {
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
    SUPABASE_SECRET_KEY: "sb_secret_example",
  };

  it("returns only public values to the browser client", () => {
    expect(readPublicEnv(valid)).toEqual({
      supabaseUrl: "https://example.supabase.co",
      supabasePublishableKey: "sb_publishable_example",
    });
  });

  it("rejects missing public configuration without exposing values", () => {
    expect(() => readPublicEnv({ ...valid, NEXT_PUBLIC_SUPABASE_URL: "" })).toThrow("Invalid environment configuration");
  });

  it("requires the secret only on the server", () => {
    expect(() => readServerEnv({ ...valid, SUPABASE_SECRET_KEY: "" })).toThrow("Invalid environment configuration");
  });
});
