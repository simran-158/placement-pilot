# PlacementPilot

PlacementPilot helps students from any college prepare for software engineering, UI/UX design, or data analysis roles. It includes a responsive landing page, student signup and login, a private career profile, résumé upload or manual experience entry, an authenticated dashboard, a seven-day task plan, live Bengaluru job discovery, and private application tracking.

## Local setup

1. Install Node.js 20.9+ and pnpm.
2. Run `pnpm install`.
3. Create a Supabase project or start local Supabase with Docker and the project CLI: `pnpm exec supabase start`.
4. Apply the files in `supabase/migrations` in filename order. For local Supabase, use `pnpm exec supabase db reset`.
5. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key. `SUPABASE_SECRET_KEY` is reserved for server-only jobs and is not needed for the current student flow.
6. Set `NEXT_PUBLIC_SITE_URL` to the app origin, then run `pnpm dev` and open `http://localhost:3000`.

Email confirmation redirects to `NEXT_PUBLIC_SITE_URL`, where the browser stores the confirmed session and continues to onboarding. Set the hosted project's Auth Site URL to your deployed app origin before launch. Google login is hidden by default because it is disabled on the connected project. To enable it later, configure Google in Supabase Auth, allow `${NEXT_PUBLIC_SITE_URL}/auth/callback` as a redirect URL, and set `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true`.

The current Vercel production URL is [placement-pilot-hazel.vercel.app](https://placement-pilot-hazel.vercel.app). The Vercel project uses the Next.js preset and production environment variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL`. The hosted Supabase Auth Site URL and allowed redirects include this domain. The `simran-158/placement-pilot` GitHub repository is connected to Vercel, with `main` as the production branch; pushing to `main` triggers a production deployment.

The connected hosted project currently uses Supabase's default email sender. It only sends confirmation emails to addresses on the project's Supabase team. Email confirmation is temporarily disabled on that project so signup can be tested with any address. Configure a custom SMTP provider and re-enable email confirmation in Supabase Auth before opening signup to students from any college.

To connect this repository to an existing hosted Supabase project, run `pnpm exec supabase login` in your own terminal, then `pnpm exec supabase projects list` to verify login. The CLI is pinned to version 2.117.0 in this project. The login token stays in your local Supabase CLI settings; do not put it in `.env.local` or commit it.

## Student flow

A student signs up, enters their college, degree, career goal, target role, and weekly availability, then uploads a PDF or DOCX résumé or enters experience manually. Résumé files are stored in a private bucket with a 5 MB limit. Uploaded files are **not automatically parsed yet**; students enter the details to use and confirm them. They can then create a seven-day plan from curated tasks for their chosen track and mark tasks done.

The Jobs page shows current Bengaluru internships and early-career roles from the public [Job Opportunities API](https://jobopportunitiesapi.org/docs/endpoints/public), filtered to the student's track. It links to the original employer listing. The free keyless feed exposes at most 50 results per search and has no pagination, so it is a useful initial discovery source rather than an exhaustive search. If it is unavailable or has no matching jobs, students can still add applications manually. Saving a feed job places it on the private Applications board. Students can move applications through Saved, Applied, Assessment, Interview, Offer, and Rejected, store a deadline and notes, or remove an entry. Automatic reminders are not built yet.

## Checks

Run `pnpm test`, `pnpm typecheck`, `pnpm lint`, and `pnpm build`. All three migrations were applied to the linked hosted project. Local database tests require a running Supabase stack; this workspace does not have Docker.

## Security model

The migration enables row-level security for user-owned tables, limits access to each authenticated student's rows, and stores résumés in a private bucket under the user's ID. The résumé confirmation function commits the résumé profile, skills, and onboarding status in one transaction. Never put the Supabase secret key in a `NEXT_PUBLIC_` variable.
