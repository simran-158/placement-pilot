import Link from "next/link";
import { EmailConfirmation } from "@/components/auth/email-confirmation";

export default function Home() {
  return (
    <main className="site-shell">
      <EmailConfirmation />
      <header className="site-header">
        <Link className="brand" href="/" aria-label="PlacementPilot home"><span className="brand-mark">P</span>PlacementPilot</Link>
        <nav aria-label="Main navigation" className="header-actions"><Link href="/login">Log in</Link><Link className="button button-small" href="/signup">Get started</Link></nav>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <p className="intro-line">A clearer path from college to career</p>
          <h1>Placement preparation that knows where you&apos;re going.</h1>
          <p className="hero-description">Build a practical weekly plan for your career goal, track each step, and prepare with more confidence.</p>
          <div className="hero-actions"><Link className="button" href="/signup">Create your free account <span aria-hidden="true">→</span></Link><a href="#how-it-works">See how it works</a></div>
          <p className="quiet-note">Free for students at any college.</p>
        </div>
        <div className="preview" aria-label="Illustrative PlacementPilot dashboard preview">
          <div className="preview-top"><span className="brand-mark">P</span><span>Today&apos;s focus</span><span className="preview-date">Monday, 14 Sep</span></div>
          <div className="preview-main">
            <p className="preview-greeting">Good morning, Aisha</p><h2>Keep your momentum going.</h2>
            <p>Three small steps for a stronger application this week.</p>
            <div className="preview-progress"><span>Weekly preparation</span><strong>4 of 7 tasks</strong></div><div className="progress-track"><span /></div>
            <div className="preview-task"><span className="task-check">✓</span><span>Review your portfolio case study</span><span>Done</span></div>
            <div className="preview-task"><span className="task-circle" /><span>Practice a user interview</span><span>Today</span></div>
            <div className="preview-task"><span className="task-circle" /><span>Save two relevant internships</span><span>Today</span></div>
          </div>
          <div className="preview-footer">Illustrative dashboard preview</div>
        </div>
      </section>
      <section id="how-it-works" className="how-section">
        <div className="section-intro"><h2>Know what to work on next.</h2><p>Start with a clear weekly plan tailored to your direction and available time.</p></div>
        <div className="how-grid">
          <div><h3>Know what to work on</h3><p>Choose a career track, share your goals, and get a seven-day preparation plan you can actually follow.</p></div>
          <div><h3>Build from your strengths</h3><p>Add the skills and projects you already have so your first plan starts in the right place.</p></div>
          <div><h3>See your progress</h3><p>Mark tasks done as you go and keep your preparation moving each week.</p></div>
        </div>
      </section>
      <section className="tracks-section"><div><h2>Start with your direction.</h2><p>PlacementPilot currently supports three career paths.</p></div><ul>{["Software engineering", "UI/UX design", "Data analysis"].map((track) => <li key={track}>{track}<span aria-hidden="true">↗</span></li>)}</ul></section>
      <section className="closing-section"><h2>Take the next step with a plan.</h2><p>Small, focused actions for the career you want.</p><Link className="button button-light" href="/signup">Get started for free <span aria-hidden="true">→</span></Link></section>
      <footer className="site-footer"><span>© {new Date().getFullYear()} PlacementPilot</span><span>Built for students finding their way forward.</span></footer>
    </main>
  );
}
