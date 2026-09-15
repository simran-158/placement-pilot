# PlacementPilot MVP Design

## Product summary

PlacementPilot is a free placement-preparation SaaS for college students seeking internships and entry-level roles in Bangalore. It combines a personalized preparation roadmap, relevant job discovery, application tracking, reminders, and progress reporting in one account-based product.

The MVP supports three career tracks:

- Software engineering
- UI/UX design
- Data analysis

The initial positioning is: **Your personal placement dashboard, from preparation to offer.**

## Goals

- Help a student understand what to prepare next for a chosen career track.
- Turn a student's resume and goals into a practical seven-day preparation plan.
- Surface current Bangalore internships and entry-level jobs for the supported tracks.
- Keep application stages, deadlines, notes, and resume versions in one place.
- Give students a clear weekly view of their preparation and application progress.
- Launch a usable free product that can be tested with students from any college.

## Non-goals for the MVP

- Supporting AI/ML, product management, or HR career tracks
- Automatically submitting job applications
- Building a recruiter or employer portal
- Paid subscriptions
- Native mobile applications
- A peer-to-peer mock interview marketplace
- Generating an unrestricted roadmap solely from an AI response

## Users and access

Any college student can create an account. The product does not require a college-specific invitation or domain. Students can sign in with Google or email and password.

Each student's profile, resume, roadmap, tasks, applications, and progress are private. Public job records are shared across users.

## Core user journey

### 1. Signup and onboarding

The student creates an account and provides:

- Name
- College and degree
- Graduation year
- Career track
- Target role
- Existing skills
- Weekly preparation availability
- Optional target companies
- Resume upload

Resume upload is part of the intended onboarding flow. If parsing fails or an AI provider is unavailable, the student can enter skills, education, projects, and experience manually and continue.

### 2. Resume review

The system extracts structured education, experience, projects, and skills from the uploaded resume. The student reviews and edits every extracted field before confirming it. Only confirmed information affects roadmap personalization.

### 3. Personalized dashboard

The signed-in home page displays:

- Today's preparation tasks
- Weekly task progress
- Upcoming application deadlines and reminders
- Recommended Bangalore jobs
- Preparation streak
- A prompt to finish incomplete onboarding or resume review

### 4. Career roadmap

Each career track has a curated template made of phases, skills, and task templates. The system uses the confirmed resume profile, student goal, and available study time to choose task difficulty, order tasks, and create a seven-day plan.

Students can complete tasks and optionally attach evidence, such as a project link, portfolio link, or written reflection. Completing tasks updates skill coverage and progress.

### 5. Job discovery

Students browse Bangalore internships and entry-level jobs filtered by career track, workplace type, skills, and experience level. Every listing displays its source and links to the employer or original provider for application.

Saving a listing creates a saved application record. Marking it as applied moves it to the application pipeline.

### 6. Application tracking

Applications move through these stages:

1. Saved
2. Applied
3. Assessment
4. Interview
5. Offer
6. Rejected

An application stores the job, important dates, notes, resume version, and follow-up reminders. Students may also add applications manually when a job is not in the PlacementPilot feed.

### 7. Weekly review

At the end of each week, PlacementPilot summarizes:

- Completed and missed tasks
- Skills covered
- Applications submitted
- Application-stage changes
- Interviews and outcomes
- Priorities for the next week

The next seven-day plan uses these results while remaining within the curated track template.

## Career-track content

### Software engineering

- Programming foundations
- Data structures and algorithms
- Projects and code quality
- Databases, operating systems, and networking fundamentals
- Technical and behavioral interviews

### UI/UX design

- User research
- Problem definition and user flows
- Interaction and visual design
- Prototyping and usability testing
- Portfolio case studies and interviews

### Data analysis

- Spreadsheets
- SQL
- Statistics
- Python for analysis
- Data visualization and business case studies

Track templates are versioned product content. AI personalization can select, order, and adjust template tasks but cannot create unrelated requirements or mark skills as verified without student input.

## Application structure

PlacementPilot is a single Next.js and TypeScript application with clear internal modules:

- Marketing and authentication
- Onboarding and profiles
- Resumes and structured extraction
- Career tracks and roadmaps
- Job ingestion and discovery
- Application tracking and reminders
- Progress and weekly reviews

The initial deployment uses:

- Next.js for the web interface and server endpoints
- Supabase Auth for Google and email/password login
- Supabase PostgreSQL for application data
- Supabase Storage for private resume files
- Supabase Row Level Security for ownership enforcement
- A background-job mechanism for resume analysis, roadmap generation, job imports, reminders, and weekly reviews
- A server-side AI provider for schema-constrained resume extraction and plan personalization
- Vercel for hosting and scheduled invocations

The background-job mechanism must provide durable job state and safe retries. The specific provider will be selected during implementation planning based on operational fit with Vercel and Supabase.

## Data model

### Private user-owned entities

- `profiles`: account identity, education, track, target role, preferences, and onboarding state
- `resumes`: private storage reference, version, processing state, and confirmed structured content
- `profile_skills`: self-reported or resume-derived skills and proficiency
- `roadmaps`: active track-template version and personalization metadata
- `weekly_plans`: date range and generation state
- `student_tasks`: assigned task, state, due date, effort, and evidence
- `applications`: source job or manual entry, pipeline stage, dates, notes, and resume version
- `reminders`: application, due time, delivery state, and retry state
- `weekly_reviews`: computed progress summary and next-week inputs

### Shared product entities

- `career_tracks`: supported track definitions
- `skills`: normalized skills associated with tracks
- `roadmap_templates`: versioned phases and selection rules
- `task_templates`: curated tasks, difficulty, effort, and prerequisite skills
- `jobs`: normalized public opportunity data and source metadata
- `job_skills`: normalized relationship between jobs and skills
- `job_import_runs`: source, execution state, counts, and errors

Every user-owned table includes a user identifier and an explicit Row Level Security policy. Shared authoring and ingestion tables are writable only from trusted server-side code.

## Job ingestion

Job records come only from permitted public feeds, approved APIs, and selected company career pages whose terms allow the chosen ingestion method. Each record retains its canonical source URL and attribution.

An import run performs:

1. Fetch from an approved source.
2. Validate required fields and source URL.
3. Normalize company, title, Bangalore location, workplace type, deadline, and experience level.
4. Classify the opportunity into one or more supported tracks.
5. Associate normalized skills.
6. Deduplicate by canonical URL and a company-title-location fingerprint.
7. Upsert valid jobs and expire stale records.

Students can report an expired or misleading listing. Reports hide nothing automatically; they enter an administrative review queue.

## AI behavior

AI is used for two constrained operations:

### Resume extraction

The provider receives resume text and returns a validated schema containing education, experience, projects, and skills. Invalid output is rejected and retried once. The student must confirm the result.

### Roadmap personalization

The provider receives the student's confirmed profile, selected track, availability, and eligible curated task templates. It returns a ranked selection with short explanations. Server-side validation enforces task eligibility, estimated weekly effort, prerequisites, and supported template identifiers.

The product continues to work with manual profile entry and default track plans when AI processing fails.

## Security and privacy

- Supabase Row Level Security restricts private records to their owner.
- Resume objects use private storage buckets and short-lived signed access URLs.
- File type, file size, and ownership are validated before processing.
- Resume text and all external content are treated as untrusted input.
- AI responses are accepted only after schema validation.
- Service-role credentials and AI secrets remain server-side.
- Authentication, upload, and AI endpoints are rate-limited.
- Logs exclude resume text and sensitive profile fields.
- A student can delete a resume version or request deletion of the complete account and associated private data.

## Reliability and user-facing states

Resume analysis, plan generation, job imports, reminders, and weekly reviews use explicit states: queued, processing, completed, or failed. Jobs carry stable idempotency keys so retries do not create duplicate plans, reminders, or imports.

The interface shows a meaningful recovery action for every failure:

- Resume failure: retry or enter information manually
- Roadmap failure: retry or use the default track plan
- Empty job feed: adjust filters or add an application manually
- Reminder failure: keep the reminder visible in the dashboard and retry delivery
- Offline or transient request failure: preserve form input and allow retry

## Main routes

- `/`: product landing page
- `/login` and `/signup`: authentication
- `/onboarding`: profile, goals, track, availability, and resume upload
- `/dashboard`: daily overview
- `/roadmap`: phases, skills, weekly plan, and task completion
- `/jobs`: job discovery and filters
- `/applications`: application board and reminders
- `/progress`: weekly reports and skill progress
- `/profile`: profile, resume versions, preferences, and account deletion

## Testing strategy

### Unit tests

- Roadmap eligibility and effort rules
- Job normalization and deduplication
- Application-stage transitions
- Progress and streak calculations
- Input and AI-output schemas

### Integration tests

- Supabase Row Level Security ownership boundaries
- Private resume upload and access
- Resume-processing state transitions
- Roadmap generation and retry idempotency
- Application reminders
- Scheduled job imports and expiration

### End-to-end tests

- Signup and onboarding
- Resume upload, review, correction, and confirmation
- Seven-day roadmap creation and task completion
- Job search, save, and application creation
- Application-stage movement and reminder creation
- Progress updates and account deletion

### Usability validation

Five to ten students from different colleges will complete onboarding and use the primary dashboard without coaching. Their completion rate, time to first plan, job-save behavior, and qualitative feedback will inform the next iteration.

## MVP launch criteria

The MVP is ready for initial student use when:

- A student can create an account and complete onboarding.
- Resume extraction has a manual fallback and requires student confirmation.
- Each supported track produces a coherent seven-day plan within the student's stated availability.
- Current Bangalore opportunities can be found, filtered, saved, and opened at their original sources.
- Manual applications and imported jobs share one functioning pipeline.
- Deadline reminders and weekly reviews run reliably and expose failure states.
- Task completion immediately updates visible progress.
- Row Level Security tests prevent cross-user access.
- A student can delete private files and account data.
- Production monitoring captures failed background tasks, parsing errors, empty searches, and onboarding abandonment without logging sensitive content.

## Deferred capabilities

After validating the MVP, likely additions include AI/ML, product-management, and HR tracks; peer mock-interview matching; richer resume tailoring; employer accounts; native mobile experiences; and an optional paid tier. Each addition requires its own validated product design.
