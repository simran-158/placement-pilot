import Link from "next/link";
import { AddApplicationForm } from "@/components/applications/add-application-form";
import { deleteApplication, updateApplication } from "@/features/applications/actions";
import { requireUser } from "@/features/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const stages = ["saved", "applied", "assessment", "interview", "offer", "rejected"] as const;
const stageLabels: Record<string, string> = { saved: "Saved", applied: "Applied", assessment: "Assessment", interview: "Interview", offer: "Offer", rejected: "Rejected" };
const notices: Record<string, string> = { saved: "Job added to your board.", added: "Application added.", updated: "Application updated.", removed: "Application removed.", invalid: "Check the application details and try again.", missing: "That application was not found.", "save-error": "We couldn't save your change. Please try again." };

function dateLabel(value: string | null) {
  if (!value) return null;
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const user = await requireUser();
  const { notice } = await searchParams;
  const supabase = await createServerSupabaseClient();
  const { data: applications, error } = await supabase.from("applications").select("id, company, title, source_url, source_kind, stage, deadline, notes, applied_at, created_at").eq("user_id", user.id).order("updated_at", { ascending: false });
  const list = applications ?? [];
  return <main className="applications-page"><div className="feature-heading"><div><p className="eyebrow">Your applications</p><h1>Keep every opportunity moving.</h1><p>Save roles, record where you applied, and keep important dates in one place.</p></div><Link href="/jobs" className="text-link">Explore Bangalore jobs <span aria-hidden="true">→</span></Link></div>
    {notice && notices[notice] && <p role="status" className={notices[notice].startsWith("We") || notice === "invalid" || notice === "missing" ? "form-error" : "form-success"}>{notices[notice]}</p>}
    {error && <p role="alert" className="form-error">We couldn&apos;t load your applications. Please refresh the page.</p>}
    <div className="pipeline-summary">{stages.map((stage) => <div key={stage}><strong>{list.filter((item) => item.stage === stage).length}</strong><span>{stageLabels[stage]}</span></div>)}</div>
    {list.length ? <div className="pipeline-list">{stages.map((stage) => { const group = list.filter((item) => item.stage === stage); return group.length ? <section key={stage} aria-label={`${stageLabels[stage]} applications`}><div className="pipeline-stage-heading"><h2>{stageLabels[stage]}</h2><span>{group.length}</span></div><div className="application-grid">{group.map((item) => <article className="application-card" key={item.id}><div className="application-card-header"><div><p>{item.company}</p><h3>{item.title}</h3></div><span className="application-source">{item.source_kind === "feed" ? "From jobs" : "Added by you"}</span></div><div className="application-card-meta">{item.deadline && <span>Deadline: {dateLabel(item.deadline)}</span>}{item.applied_at && <span>Applied: {new Date(item.applied_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>}</div>{item.source_url && <a className="original-link" href={item.source_url} target="_blank" rel="noopener noreferrer">Open original listing ↗</a>}{item.notes && <p className="application-note">{item.notes}</p>}<details className="application-edit"><summary>Update application</summary><form action={updateApplication}><input type="hidden" name="id" value={item.id} /><label>Stage<select name="stage" defaultValue={item.stage}>{stages.map((value) => <option value={value} key={value}>{stageLabels[value]}</option>)}</select></label><label>Deadline<input name="deadline" type="date" defaultValue={item.deadline ?? ""} /></label><label>Notes<textarea name="notes" maxLength={2000} rows={3} defaultValue={item.notes} /></label><button type="submit" className="button button-small">Save changes</button></form><form action={deleteApplication} className="delete-application"><input type="hidden" name="id" value={item.id} /><button type="submit">Remove from board</button></form></details></article>)}</div></section> : null; })}</div> : !error && <section className="feature-empty"><h2>Your board is ready</h2><p>Save a job from the Bangalore feed, or add one you found elsewhere.</p><Link href="/jobs" className="button">Explore jobs</Link></section>}
    <section id="add" className="add-application"><div><p className="eyebrow">Add it yourself</p><h2>Found a role elsewhere?</h2><p>Keep it here even if it is not in our job feed.</p></div><AddApplicationForm /></section>
  </main>;
}
