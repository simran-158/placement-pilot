import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { signInWithGoogle } from "@/features/auth/actions";

export default function SignUpPage() {
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true";
  return <main className="auth-page"><div className="auth-panel"><Link className="brand" href="/"><span className="brand-mark">P</span>PlacementPilot</Link><div className="auth-heading"><h1>Start moving toward your next opportunity.</h1><p>Create your free account to build a plan for your career track.</p></div>{googleEnabled && <><form action={signInWithGoogle}><input type="hidden" name="next" value="/onboarding" /><button className="google-button" type="submit">Continue with Google</button></form><div className="auth-divider">or sign up with email</div></>}<AuthForm mode="signup" /></div><aside className="auth-aside"><div><p>Prepare with purpose</p><h2>Small steps today.<br />Stronger applications tomorrow.</h2><span>One clear place for your preparation and weekly progress.</span></div></aside></main>;
}
