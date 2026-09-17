import Link from "next/link";
import { signOut } from "@/features/auth/actions";

export function AppNav() {
  return <header className="app-header"><Link className="brand" href="/dashboard"><span className="brand-mark">P</span>PlacementPilot</Link><nav aria-label="Student navigation"><Link href="/dashboard">Dashboard</Link><Link href="/roadmap">Roadmap</Link><Link href="/jobs">Jobs</Link><Link href="/applications">Applications</Link><Link href="/onboarding">Your profile</Link></nav><form action={signOut}><button type="submit" className="sign-out">Sign out</button></form></header>;
}
