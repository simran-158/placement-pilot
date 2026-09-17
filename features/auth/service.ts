import { parseCredentials } from "@/features/auth/schema";

export type AuthResult = { ok: true } | { ok: false; message: string };

export async function authenticateWithPassword(
  mode: "login" | "signup",
  input: { email: unknown; password: unknown },
  provider: (credentials: { email: string; password: string }) => Promise<{ error: Error | null }>,
): Promise<AuthResult> {
  let credentials;
  try {
    credentials = parseCredentials(input);
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Check your email and password" };
  }

  const { error } = await provider(credentials);
  if (error) {
    return { ok: false, message: mode === "login" ? "Email or password is incorrect" : "Could not create your account. Please try again." };
  }
  return { ok: true };
}
