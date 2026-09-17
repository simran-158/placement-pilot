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
    if (mode === "login") return { ok: false, message: "Email or password is incorrect" };
    const code = "code" in error && typeof error.code === "string" ? error.code : "";
    const signupMessages: Record<string, string> = {
      email_address_not_authorized: "Email signup is limited to this project's team addresses until email delivery is configured.",
      email_address_invalid: "Use a real email address rather than a test or example domain.",
      over_email_send_rate_limit: "Too many confirmation emails have been sent. Please wait and try again.",
      weak_password: "Choose a stronger password and try again.",
      email_exists: "An account with this email already exists. Log in instead.",
    };
    return { ok: false, message: signupMessages[code] ?? "Could not create your account. Please try again." };
  }
  return { ok: true };
}
