"use server";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { authenticateWithPassword } from "@/features/auth/service";

export type AuthFormState = { message: string; success?: boolean };

export async function signIn(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const supabase = await createServerSupabaseClient();
  const result = await authenticateWithPassword("login", {
    email: formData.get("email"),
    password: formData.get("password"),
  }, (credentials) => supabase.auth.signInWithPassword(credentials));
  if (!result.ok) return { message: result.message };
  redirect("/dashboard");
}

export async function signUp(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const supabase = await createServerSupabaseClient();
  let hasSession = false;
  const result = await authenticateWithPassword("signup", {
    email: formData.get("email"),
    password: formData.get("password"),
  }, async (credentials) => {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const response = await supabase.auth.signUp({ email: credentials.email, password: credentials.password, options: { emailRedirectTo: siteUrl } });
    hasSession = Boolean(response.data.session);
    if (response.error) console.warn("Supabase signup rejected", { code: response.error.code, status: response.error.status });
    return { error: response.error };
  });
  if (!result.ok) return { message: result.message };
  if (!hasSession) return { message: "Check your email for a confirmation link, then sign in.", success: true };
  redirect("/onboarding");
}

export async function signInWithGoogle(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const next = formData.get("next") === "/onboarding" ? "/onboarding" : "/dashboard";
  const redirectTo = new URL(`/auth/callback?next=${next}`, siteUrl).toString();
  const { data, error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/");
}
