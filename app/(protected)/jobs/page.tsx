import Link from "next/link";
import { saveFeedJob } from "@/features/applications/actions";
import { requireUser } from "@/features/auth/guards";
import { fetchBangaloreJobs } from "@/features/jobs/feed";
import type { CareerTrack } from "@/features/roadmap/plan";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const notices: Record<string, string> = {
  invalid: "That job could not be saved.", unavailable: "This listing is no longer available. Try another role.",
  "save-error": "We couldn't save this job. Please try again.",
};

function dateLabel(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ q?: string; notice?: string }> }) {
  const user = await requireUser();
  const { q, notice } = await searchParams;
  const keyword = typeof q === "string" ? q.trim().slice(0, 60) : "";
  const supabase = await createServerSupabaseClient();
  const { data: profile } = await supabase.from("profiles").select("career_track, target_role").eq("user_id", user.id).maybeSingle();
  const track = (profile?.career_track ?? "software-engineering") as CareerTrack;
  const [{ jobs, unavailable }, { data: saved }] = await Promise.all([
    fetchBangaloreJobs(track, keyword),
    supabase.from("applications").select("source_url").eq("user_id", user.id).not("source_url", "is", null),
  ]);
  const savedUrls = new Set(saved?.map((item) => item.source_url));
  return <main className="jobs-page">
    <div className="feature-heading"><div><p className="eyebrow">Bangalore opportunities</p><h1>Find your next opportunity.</h1><p>Fresh employer listings for {profile?.target_role ?? "your career track"}. Check the original post before applying.</p></div><Link href="/applications" className="text-link">View application board <span aria-hidden="true">→</span></Link></div>
    {notice && notices[notice] && <p role="alert" className="form-error">{notices[notice]}</p>}
    <form action="/jobs" className="job-search"><label htmlFor="job-keyword">Search roles</label><div><input id="job-keyword" name="q" defaultValue={keyword} maxLength={60} placeholder="Try intern, React, SQL, or product design" /><button className="button" type="submit">Search</button>{keyword && <Link href="/jobs" className="clear-search">Clear</Link>}</div><p>Showing Bengaluru roles matched to your career track. Search the feed by skill or title.</p></form>
    <div className="result-line"><strong>{jobs.length} {jobs.length === 1 ? "role" : "roles"} found</strong><span>Source: <a href="https://jobopportunitiesapi.org/" target="_blank" rel="noopener noreferrer">Job Opportunities API</a> · Updated from employer sources</span></div>
    {unavailable ? <section className="feature-empty"><h2>Jobs are temporarily unavailable</h2><p>The feed could not load. You can still track an application from any company.</p><Link className="button" href="/applications#add">Add an application</Link></section> : jobs.length ? <div className="job-grid">{jobs.map((job) => <article className="job-card" key={job.id}><div className="job-card-top"><span className="job-company-mark" aria-hidden="true">{job.company[0]?.toUpperCase()}</span><span className="job-location">{job.city}</span></div><p className="job-company">{job.company}</p><h2>{job.title}</h2><div className="job-tags"><span>{job.employmentType}</span><span>{job.workplace.replaceAll("_", " ")}</span>{dateLabel(job.postedAt) && <span>Posted {dateLabel(job.postedAt)}</span>}</div><div className="job-card-actions"><a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="button button-small">Original listing ↗</a>{savedUrls.has(job.applyUrl) ? <Link href="/applications" className="saved-label">On your board ✓</Link> : <form action={saveFeedJob}><input type="hidden" name="jobId" value={job.id} /><button type="submit">Save job</button></form>}</div></article>)}</div> : <section className="feature-empty"><h2>No matching roles right now</h2><p>Try a broader term such as “intern” or “analyst”. You can also add a job you found elsewhere to your board.</p><Link className="button" href="/applications#add">Add an application</Link></section>}
    <p className="feed-note">Listings come from employers and can change. Opening the original listing is the best way to confirm availability and apply.</p>
  </main>;
}
