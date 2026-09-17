"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthFormState } from "@/features/auth/actions";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [state, action, pending] = useActionState(mode === "login" ? signIn : signUp, { message: "" } satisfies AuthFormState);
  const isSignup = mode === "signup";

  return (
    <form action={action} className="auth-form">
      <label htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@college.edu" />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} minLength={8} required placeholder={isSignup ? "At least 8 characters" : "Your password"} />
      {state.message && <p role={state.success ? "status" : "alert"} className={state.success ? "form-success" : "form-error"}>{state.message}</p>}
      <button className="button auth-submit" type="submit" disabled={pending}>{pending ? "Please wait…" : isSignup ? "Create free account" : "Log in"}</button>
      <p className="auth-switch">{isSignup ? "Already have an account?" : "New to PlacementPilot?"} <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></p>
    </form>
  );
}
