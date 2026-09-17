import { z } from "zod";

const credentialSchema = z.object({
  email: z.email("Enter a valid email address").transform((value) => value.trim().toLowerCase()),
  password: z.string().min(8, "Use at least 8 characters"),
});

export type Credentials = z.infer<typeof credentialSchema>;

export function parseCredentials(input: { email: unknown; password: unknown }): Credentials {
  const result = credentialSchema.safeParse({
    email: typeof input.email === "string" ? input.email.trim() : input.email,
    password: input.password,
  });
  if (!result.success) {
    throw new Error(result.error.issues[0]?.message ?? "Check your email and password");
  }
  return result.data;
}
