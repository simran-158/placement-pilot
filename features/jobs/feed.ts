import type { CareerTrack } from "@/features/roadmap/plan";

export type Job = {
  id: string;
  title: string;
  company: string;
  city: string;
  applyUrl: string;
  postedAt: string | null;
  verifiedAt: string | null;
  workplace: string;
  employmentType: string;
};

const trackTerms: Record<CareerTrack, string[]> = {
  "software-engineering": ["software", "developer", "frontend", "backend", "full stack", "full-stack", "web engineer", "qa engineer"],
  "ui-ux-design": ["product design", "product designer", "visual designer", "interaction designer"],
  "data-analysis": ["data", "analyst", "analytics", "business intelligence"],
};

function safeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch { return null; }
}

export function normalizeJob(value: unknown): Job | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const applyUrl = safeUrl(row.apply_url);
  const city = typeof row.city === "string" ? row.city.trim() : "";
  if (row.country !== "IN" || !/^(bengaluru|bangalore)$/i.test(city) || !applyUrl) return null;
  if (![row.id, row.title, row.company].every((part) => typeof part === "string" && part.trim())) return null;
  return {
    id: String(row.id), title: String(row.title).trim(), company: String(row.company).trim(), city,
    applyUrl,
    postedAt: typeof row.posted_at === "string" ? row.posted_at : null,
    verifiedAt: typeof row.last_verified_at === "string" ? row.last_verified_at : null,
    workplace: typeof row.remote === "string" ? row.remote : "unknown",
    employmentType: typeof row.employment_type === "string" ? row.employment_type : "Role",
  };
}

export function matchesStudentRole(job: Job, track: CareerTrack): boolean {
  const title = job.title.toLowerCase();
  if (/\b(senior|staff|principal|lead|manager|director|head)\b/.test(title)) return false;
  if (!/\b(intern|junior|graduate|associate|trainee|entry|fresher|apprentice)\b/.test(title) && !/intern/i.test(job.employmentType)) return false;
  if (track === "ui-ux-design" && /\b(analog|circuit|vlsi|mechanical|electrical|hardware)\b/.test(title)) return false;
  if (track === "ui-ux-design" && /\b(ui|ux)\b/.test(title)) return true;
  return trackTerms[track].some((term) => title.includes(term));
}

export async function fetchBangaloreJobs(track: CareerTrack, keyword = ""): Promise<{ jobs: Job[]; unavailable: boolean }> {
  const queries = keyword.trim() ? [keyword.trim().slice(0, 60)] : ["intern", "junior"];
  try {
    const responses = await Promise.all(queries.map(async (query) => {
      const params = new URLSearchParams({ country: "IN", city: "Bengaluru", q: query, limit: "50" });
      const response = await fetch(`https://api.jobopportunitiesapi.org/public/jobs?${params}`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error(`Job feed returned ${response.status}`);
      const body: unknown = await response.json();
      return body && typeof body === "object" && Array.isArray((body as { data?: unknown }).data) ? (body as { data: unknown[] }).data : [];
    }));
    const seen = new Set<string>();
    const jobs = responses.flat().map(normalizeJob).filter((job): job is Job => !!job && matchesStudentRole(job, track))
      .filter((job) => { if (seen.has(job.applyUrl)) return false; seen.add(job.applyUrl); return true; })
      .sort((a, b) => (b.postedAt ?? "").localeCompare(a.postedAt ?? ""));
    return { jobs, unavailable: false };
  } catch {
    return { jobs: [], unavailable: true };
  }
}
