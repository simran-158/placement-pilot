# PlacementPilot Foundation and Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a deployable PlacementPilot foundation where a student can sign up, complete a private profile, upload and confirm a parsed resume, and reach an authenticated dashboard.

**Architecture:** Use a single Next.js App Router application with feature folders and server actions. Supabase provides cookie-based authentication, PostgreSQL, private object storage, and Row Level Security; resume extraction is accessed through a narrow provider interface with a deterministic test implementation and a manual fallback.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind CSS, Supabase Auth/PostgreSQL/Storage, Zod, Vitest, Testing Library, Playwright, Supabase CLI

**Spec:** `docs/superpowers/specs/2026-09-16-placement-pilot-design.md`

## Global Constraints

- The MVP is free and open to students from any college.
- The only MVP tracks are `software-engineering`, `ui-ux-design`, and `data-analysis`.
- All authenticated routes are dynamic and must never be cached across users.
- Every user-owned table must enable Row Level Security and enforce `auth.uid() = user_id`.
- Resume objects must live in a private bucket under `<user-id>/<resume-id>/<filename>`.
- Resume-derived data must not affect personalization until the student confirms it.
- Resume parsing failure must preserve the uploaded file and provide manual entry.
- Never log resume text, extracted profile content, or Supabase service credentials.
- The current workspace cannot create `.git`; run commit steps only after Git metadata becomes writable.

---

## File structure

```text
app/
  (auth)/login/page.tsx
  (auth)/signup/page.tsx
  (protected)/layout.tsx
  (protected)/dashboard/page.tsx
  (protected)/onboarding/page.tsx
  auth/callback/route.ts
  globals.css
  layout.tsx
  page.tsx
components/
  auth/auth-form.tsx
  onboarding/onboarding-form.tsx
  onboarding/resume-review-form.tsx
  shell/app-nav.tsx
features/
  auth/actions.ts
  auth/guards.ts
  onboarding/actions.ts
  onboarding/schema.ts
  onboarding/types.ts
  resumes/actions.ts
  resumes/extractor.ts
  resumes/schema.ts
  resumes/types.ts
lib/
  env.ts
  supabase/admin.ts
  supabase/client.ts
  supabase/proxy.ts
  supabase/server.ts
supabase/
  migrations/202609160001_foundation.sql
  tests/foundation_rls.test.sql
tests/
  e2e/onboarding.spec.ts
  setup.ts
  unit/onboarding-schema.test.ts
  unit/resume-extractor.test.ts
proxy.ts
.env.example
playwright.config.ts
vitest.config.ts
```

### Task 1: Application shell and test harness

**Files:**
- Create: `package.json`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `tests/unit/smoke.test.tsx`
- Create: `playwright.config.ts`
- Create: `.env.example`

**Interfaces:**
- Consumes: none
- Produces: Next.js App Router application; `npm run test`, `npm run test:e2e`, `npm run lint`, and `npm run typecheck`

- [ ] **Step 1: Scaffold the application**

Run:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias='@/*' --use-npm
npm install @supabase/supabase-js @supabase/ssr zod
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @playwright/test
```

Expected: Next.js files exist and dependency installation succeeds.

- [ ] **Step 2: Add exact package scripts**

Set these entries in `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  }
}
```

- [ ] **Step 3: Write the smoke test**

Create `tests/unit/smoke.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

it("explains the product", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { name: /placement preparation/i })).toBeInTheDocument();
});
```

- [ ] **Step 4: Run the test to verify it fails**

Run: `npm test -- tests/unit/smoke.test.tsx`

Expected: FAIL because the generated page lacks the heading.

- [ ] **Step 5: Implement the minimum landing page and test config**

Configure Vitest with the React plugin, `jsdom`, `@/` alias resolution, and `tests/setup.ts` loading `@testing-library/jest-dom/vitest`. Replace `app/page.tsx` with a server component containing an `h1` whose text is `Placement preparation, from roadmap to offer` and links to `/signup` and `/login`.

- [ ] **Step 6: Verify the foundation**

Run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: all commands exit 0.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json app tests vitest.config.ts playwright.config.ts .env.example
git commit -m "feat: scaffold PlacementPilot web app"
```

### Task 2: Supabase SSR authentication boundary

**Files:**
- Create: `lib/env.ts`
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/admin.ts`
- Create: `lib/supabase/proxy.ts`
- Create: `proxy.ts`
- Create: `features/auth/guards.ts`
- Test: `tests/unit/env.test.ts`

**Interfaces:**
- Consumes: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SECRET_KEY`
- Produces: `createBrowserSupabaseClient()`, async `createServerSupabaseClient()`, `createAdminSupabaseClient()`, async `requireUser()` returning verified `User`

- [ ] **Step 1: Write environment validation tests**

Test that `readPublicEnv()` returns `{ supabaseUrl, supabasePublishableKey }` for valid URL/nonempty key values and throws `Invalid environment configuration` when either value is absent.

- [ ] **Step 2: Run the environment test to verify it fails**

Run: `npm test -- tests/unit/env.test.ts`

Expected: FAIL because `readPublicEnv` does not exist.

- [ ] **Step 3: Implement environment parsing**

In `lib/env.ts`, define Zod schemas and export:

```ts
export type PublicEnv = {
  supabaseUrl: string;
  supabasePublishableKey: string;
};

export function readPublicEnv(source: NodeJS.ProcessEnv = process.env): PublicEnv;
export function readServerEnv(source: NodeJS.ProcessEnv = process.env): PublicEnv & {
  supabaseSecretKey: string;
};
```

Do not include secret values in thrown errors.

- [ ] **Step 4: Implement Supabase clients from current official SSR guidance**

Use `createBrowserClient` for `client.ts`, `createServerClient` plus `cookies()` for `server.ts`, and base `createClient` with `auth.persistSession = false` for `admin.ts`. `proxy.ts` must call `supabase.auth.getClaims()` and apply all refreshed cookies and cache headers to the response.

- [ ] **Step 5: Implement the route guard**

`requireUser()` calls the server client's `auth.getUser()`, redirects to `/login` when no verified user exists, and otherwise returns the verified user.

- [ ] **Step 6: Verify authentication utilities**

Run: `npm test -- tests/unit/env.test.ts && npm run typecheck && npm run lint`

Expected: all commands exit 0.

- [ ] **Step 7: Commit**

```bash
git add lib features/auth/guards.ts proxy.ts tests/unit/env.test.ts .env.example
git commit -m "feat: add Supabase SSR authentication boundary"
```

### Task 3: Foundation database, storage policies, and RLS tests

**Files:**
- Create: `supabase/config.toml`
- Create: `supabase/migrations/202609160001_foundation.sql`
- Create: `supabase/tests/foundation_rls.test.sql`
- Create: `features/onboarding/types.ts`

**Interfaces:**
- Consumes: Supabase `auth.users`
- Produces: `profiles`, `resumes`, and `profile_skills` tables; private `resumes` bucket; TypeScript `CareerTrack`, `OnboardingStatus`, `ResumeStatus`, and `StudentProfile`

- [ ] **Step 1: Initialize local Supabase configuration**

Run: `npx supabase init`

Expected: `supabase/config.toml` exists.

- [ ] **Step 2: Write failing pgTAP ownership tests**

Create two test users and assert that:

```sql
select is(
  (select count(*)::integer from public.profiles),
  1,
  'authenticated users see only their profile'
);

select throws_ok(
  $$ insert into public.profiles (user_id, full_name, college, degree, graduation_year, career_track, target_role, weekly_minutes)
     values ('00000000-0000-0000-0000-000000000002', 'Other', 'X', 'B', 2027, 'data-analysis', 'Analyst', 300) $$,
  '42501',
  null,
  'users cannot insert a profile for another user'
);
```

Also assert equivalent select/insert ownership for `resumes`, `profile_skills`, and `storage.objects` in the `resumes` bucket.

- [ ] **Step 3: Run database tests to verify they fail**

Run: `npx supabase start && npx supabase test db`

Expected: FAIL because the tables and policies do not exist.

- [ ] **Step 4: Create enums and tables**

The migration must create:

```sql
create type public.career_track as enum ('software-engineering', 'ui-ux-design', 'data-analysis');
create type public.onboarding_status as enum ('profile', 'resume', 'review', 'complete');
create type public.resume_status as enum ('uploaded', 'queued', 'processing', 'review', 'confirmed', 'failed');
```

Create `profiles` keyed by `user_id`, `resumes` keyed by UUID with `user_id`, storage path, original filename, MIME type, status, structured JSON, and error code, plus normalized `profile_skills`. Add timestamps, checks for graduation year and weekly minutes, and indexes on every RLS ownership column.

- [ ] **Step 5: Add grants and RLS policies**

Revoke all `anon` access from private tables. Grant only required CRUD operations to `authenticated`. Enable RLS and create explicit select/insert/update/delete policies using `(select auth.uid()) = user_id`. Create a private `resumes` bucket restricted to PDF and DOCX, 5 MB maximum, and policies that require the first storage path segment to equal `auth.uid()::text`.

- [ ] **Step 6: Run database tests to verify they pass**

Run: `npx supabase db reset && npx supabase test db`

Expected: all pgTAP assertions pass.

- [ ] **Step 7: Generate database types**

Run: `npx supabase gen types typescript --local > database.types.ts`

Then define `CareerTrack`, `OnboardingStatus`, `ResumeStatus`, and `StudentProfile` in `features/onboarding/types.ts` from the generated database types rather than duplicating string unions.

- [ ] **Step 8: Commit**

```bash
git add supabase database.types.ts features/onboarding/types.ts
git commit -m "feat: add private student profile and resume schema"
```

### Task 4: Signup, login, callback, and protected shell

**Files:**
- Create: `features/auth/actions.ts`
- Create: `components/auth/auth-form.tsx`
- Create: `app/(auth)/signup/page.tsx`
- Create: `app/(auth)/login/page.tsx`
- Create: `app/auth/callback/route.ts`
- Create: `app/(protected)/layout.tsx`
- Create: `components/shell/app-nav.tsx`
- Create: `app/(protected)/dashboard/page.tsx`
- Test: `tests/unit/auth-actions.test.ts`

**Interfaces:**
- Consumes: Supabase server client and `requireUser()`
- Produces: `signUp(formData)`, `signIn(formData)`, `signInWithGoogle()`, and `signOut()` server actions

- [ ] **Step 1: Write failing action tests**

Mock the Supabase client and assert that invalid email/password input never calls Supabase, successful email login redirects to `/dashboard`, and rejected credentials return `{ fieldErrors: {}, formError: "Email or password is incorrect" }` without exposing the provider error.

- [ ] **Step 2: Run the action tests to verify they fail**

Run: `npm test -- tests/unit/auth-actions.test.ts`

Expected: FAIL because auth actions do not exist.

- [ ] **Step 3: Implement auth actions**

Validate email with Zod and require a password of at least eight characters. Use Supabase password auth and OAuth with a callback URL of `${origin}/auth/callback?next=/dashboard`. The callback exchanges the PKCE code and redirects only to an allowlisted internal `next` path.

- [ ] **Step 4: Implement auth pages and protected layout**

Create accessible labeled forms with pending and error states. The protected layout exports `dynamic = "force-dynamic"`, calls `requireUser()`, and renders navigation for Dashboard, Roadmap, Jobs, Applications, Progress, and Profile. Dashboard displays the verified user's email and an onboarding call to action.

- [ ] **Step 5: Verify auth UI**

Run: `npm test -- tests/unit/auth-actions.test.ts && npm run typecheck && npm run lint && npm run build`

Expected: all commands exit 0.

- [ ] **Step 6: Commit**

```bash
git add app components/auth components/shell features/auth
git commit -m "feat: add student authentication and protected shell"
```

### Task 5: Student profile onboarding

**Files:**
- Create: `features/onboarding/schema.ts`
- Create: `features/onboarding/actions.ts`
- Create: `components/onboarding/onboarding-form.tsx`
- Create: `app/(protected)/onboarding/page.tsx`
- Test: `tests/unit/onboarding-schema.test.ts`

**Interfaces:**
- Consumes: `CareerTrack`, verified user, and `profiles` table
- Produces: `onboardingSchema`, `OnboardingInput`, and async `saveOnboardingProfile(input: OnboardingInput)`

- [ ] **Step 1: Write failing schema tests**

Cover a valid profile and reject empty college, unsupported career track, graduation year outside current year through current year plus eight, weekly preparation below 60 or above 2400 minutes, and an empty target role.

- [ ] **Step 2: Run schema tests to verify they fail**

Run: `npm test -- tests/unit/onboarding-schema.test.ts`

Expected: FAIL because `onboardingSchema` does not exist.

- [ ] **Step 3: Implement the onboarding schema**

Export:

```ts
export const onboardingSchema: z.ZodType<{
  fullName: string;
  college: string;
  degree: string;
  graduationYear: number;
  careerTrack: CareerTrack;
  targetRole: string;
  weeklyMinutes: number;
  existingSkills: string[];
  targetCompanies: string[];
}>;
```

Trim text, deduplicate case-insensitively, and cap skills and companies at 20 entries each.

- [ ] **Step 4: Implement profile persistence**

`saveOnboardingProfile` verifies the user, validates input, upserts only that user's profile, replaces only that user's self-reported skills, advances onboarding status to `resume`, and redirects to `/onboarding?step=resume`.

- [ ] **Step 5: Implement the onboarding form**

Render inputs for every schema field and fixed cards for the three career tracks. Preserve values on validation errors, show errors beside fields, and disable submission while pending.

- [ ] **Step 6: Verify profile onboarding**

Run: `npm test -- tests/unit/onboarding-schema.test.ts && npm run typecheck && npm run lint`

Expected: all commands exit 0.

- [ ] **Step 7: Commit**

```bash
git add features/onboarding components/onboarding app/'(protected)'/onboarding
git commit -m "feat: add student profile onboarding"
```

### Task 6: Private resume upload

**Files:**
- Create: `features/resumes/schema.ts`
- Create: `features/resumes/actions.ts`
- Modify: `components/onboarding/onboarding-form.tsx`
- Test: `tests/unit/resume-upload.test.ts`

**Interfaces:**
- Consumes: private `resumes` bucket and verified user
- Produces: `resumeFileSchema` and async `uploadResume(formData: FormData): Promise<ActionResult<{ resumeId: string }>>`

- [ ] **Step 1: Write failing upload validation tests**

Assert acceptance of PDF and DOCX files up to 5 MB; reject empty, oversized, executable, image, and MIME/extension mismatch inputs with a field-level message.

- [ ] **Step 2: Run upload tests to verify they fail**

Run: `npm test -- tests/unit/resume-upload.test.ts`

Expected: FAIL because upload validation does not exist.

- [ ] **Step 3: Implement file validation and storage**

Validate filename, declared MIME type, size, and magic bytes. Generate a UUID first, store at `${user.id}/${resumeId}/${sanitizedFilename}`, then insert the matching `resumes` record as `queued`. If the database insert fails, delete the uploaded object before returning a generic error.

- [ ] **Step 4: Add the resume step UI**

Add a drag-and-drop input with a standard file picker fallback, accepted formats, 5 MB limit, upload progress, retry, and a `Enter details manually` action. Do not expose a public object URL.

- [ ] **Step 5: Verify private uploads**

Run: `npm test -- tests/unit/resume-upload.test.ts && npx supabase test db && npm run typecheck && npm run lint`

Expected: all commands exit 0.

- [ ] **Step 6: Commit**

```bash
git add features/resumes components/onboarding supabase/tests
git commit -m "feat: add private resume upload"
```

### Task 7: Resume extraction, confirmation, and manual fallback

**Files:**
- Create: `features/resumes/types.ts`
- Create: `features/resumes/extractor.ts`
- Modify: `features/resumes/actions.ts`
- Create: `components/onboarding/resume-review-form.tsx`
- Modify: `app/(protected)/onboarding/page.tsx`
- Test: `tests/unit/resume-extractor.test.ts`

**Interfaces:**
- Consumes: confirmed profile, private resume object, and `resumes` record
- Produces: `ResumeProfile`, `ResumeExtractor.extract(text): Promise<ResumeProfile>`, `processResume(resumeId)`, and `confirmResumeProfile(resumeId, profile)`

- [ ] **Step 1: Write failing extractor contract tests**

Use a fake provider and assert that valid structured data is normalized, unknown keys are stripped, skills are deduplicated, descriptions are length-limited, and invalid output produces `ResumeExtractionError` with code `invalid_provider_output`.

- [ ] **Step 2: Run extractor tests to verify they fail**

Run: `npm test -- tests/unit/resume-extractor.test.ts`

Expected: FAIL because the extractor contract does not exist.

- [ ] **Step 3: Define and implement the extraction boundary**

Define:

```ts
export type ResumeProfile = {
  education: Array<{ institution: string; qualification: string; graduationYear?: number }>;
  experience: Array<{ organization: string; title: string; summary: string }>;
  projects: Array<{ name: string; summary: string; url?: string }>;
  skills: string[];
};

export interface ResumeExtractor {
  extract(text: string): Promise<ResumeProfile>;
}
```

Validate the returned object with Zod. Keep provider-specific calls behind this interface and redact all content from thrown errors.

- [ ] **Step 4: Implement processing state transitions**

`processResume` uses a compare-and-set update from `queued` or `failed` to `processing`, downloads through the authenticated storage API, extracts text with a format-specific parser, calls the extractor, and stores validated data with status `review`. Store only stable error codes on failure and set status `failed`. Use `resumeId` as the idempotency key.

- [ ] **Step 5: Implement review and confirmation**

The review form allows editing education, experience, projects, and skills. `confirmResumeProfile` verifies ownership, validates the edited structure, updates the resume to `confirmed`, merges confirmed skills into `profile_skills` with source `resume`, and advances onboarding to `complete` in one database transaction.

- [ ] **Step 6: Implement manual fallback**

The same review form must render an empty `ResumeProfile` when parsing fails or the student chooses manual entry. Confirmation must work without successful AI output and without requiring another upload.

- [ ] **Step 7: Verify resume onboarding**

Run: `npm test -- tests/unit/resume-extractor.test.ts && npx supabase test db && npm run typecheck && npm run lint && npm run build`

Expected: all commands exit 0.

- [ ] **Step 8: Commit**

```bash
git add features/resumes features/onboarding components/onboarding app/'(protected)'/onboarding supabase
git commit -m "feat: add reviewable resume extraction"
```

### Task 8: Onboarding end-to-end acceptance

**Files:**
- Create: `tests/e2e/onboarding.spec.ts`
- Create: `tests/e2e/fixtures/student.ts`
- Modify: `playwright.config.ts`
- Create: `README.md`

**Interfaces:**
- Consumes: completed signup, profile, upload, extraction, review, and dashboard flow
- Produces: repeatable local setup and an end-to-end onboarding acceptance test

- [ ] **Step 1: Write the failing happy-path browser test**

The test signs up a unique student, completes a software-engineering profile, uploads `tests/fixtures/resume.pdf`, reviews extracted content, confirms it, reaches `/dashboard`, and sees `Your roadmap is being prepared`.

- [ ] **Step 2: Write the failing fallback browser test**

Force the fake extractor to fail, assert the failure state is visible, choose manual entry, add one skill and project, confirm them, and reach the dashboard without re-uploading.

- [ ] **Step 3: Run both browser tests**

Run: `npm run test:e2e -- tests/e2e/onboarding.spec.ts`

Expected: FAIL at the first incomplete integration or accessibility selector.

- [ ] **Step 4: Fix only acceptance gaps**

Connect the existing actions and components needed for the two flows. Add stable accessible names rather than test-only selectors. Ensure authenticated pages export `dynamic = "force-dynamic"` and preserve user input across recoverable errors.

- [ ] **Step 5: Document local operation**

`README.md` must include prerequisites, `.env.local` keys without values, local Supabase startup/reset, development server command, test commands, Google OAuth callback configuration, private bucket behavior, and the manual resume fallback.

- [ ] **Step 6: Run the complete phase gate**

Run:

```bash
npm test
npx supabase test db
npm run test:e2e
npm run lint
npm run typecheck
npm run build
```

Expected: every command exits 0.

- [ ] **Step 7: Commit**

```bash
git add tests README.md playwright.config.ts app components features lib supabase
git commit -m "test: verify PlacementPilot onboarding flow"
```

## Phase completion

This plan is complete when a new student can authenticate, create a private profile, upload and confirm a resume or use manual fallback, and reach an authenticated dashboard. The next plan adds curated career templates, seven-day plan generation, task completion, and progress calculations. The third plan adds Bangalore job ingestion, job discovery, the application pipeline, reminders, weekly reviews, account deletion, monitoring, and deployment.
