import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { signInWithGoogle } from "@/features/auth/actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true";
  return <main className="auth-page"><div className="auth-panel"><Link className="brand" href="/"><span className="brand-mark">P</span>PlacementPilot</Link><div className="auth-heading"><h1>Welcome back.</h1><p>Pick up where you left off and keep your placement plan moving.</p></div>{error && <p role="alert" className="form-error">Sign in could not be completed. Please try again.</p>}{googleEnabled && <><form action={signInWithGoogle}><input type="hidden" name="next" value="/dashboard" /><button className="google-button" type="submit">Continue with Google</button></form><div className="auth-divider">or log in with email</div></>}<AuthForm mode="login" /></div><aside className="auth-aside"><div><p>Your journey, organized</p><h2>Know what matters next.</h2><span>Your roadmap is waiting in one clear view.</span></div></aside></main>;
}
