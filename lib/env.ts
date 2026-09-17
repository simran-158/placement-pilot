import { z } from "zod";

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

const serverSchema = publicSchema.extend({
  SUPABASE_SECRET_KEY: z.string().min(1),
});

export type PublicEnv = {
  supabaseUrl: string;
  supabasePublishableKey: string;
};

export function readPublicEnv(source: Record<string, string | undefined> = process.env): PublicEnv {
  const result = publicSchema.safeParse(source);
  if (!result.success) throw new Error("Invalid environment configuration");
  return {
    supabaseUrl: result.data.NEXT_PUBLIC_SUPABASE_URL,
    supabasePublishableKey: result.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

export function readServerEnv(source: Record<string, string | undefined> = process.env): PublicEnv & { supabaseSecretKey: string } {
  const result = serverSchema.safeParse(source);
  if (!result.success) throw new Error("Invalid environment configuration");
  return {
    supabaseUrl: result.data.NEXT_PUBLIC_SUPABASE_URL,
    supabasePublishableKey: result.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    supabaseSecretKey: result.data.SUPABASE_SECRET_KEY,
  };
}
