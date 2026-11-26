# Note Of MU — Engineering Learning Hub

A production-oriented learning platform for engineering students of **Mid-West University (MU)**, Nepal, with first-class support for other Nepali universities (TU-IOE, PU, KU, Purbanchal, …).

Notes & study materials · Past questions & solutions · In-browser PDF reader · Courses & video lessons · Notices & exam routines · AI tutor / summarizer / quiz generator · Configurable SGPA/CGPA calculator · NEC licence practice · Student community · Student contributions with moderation · Full admin panel with audit logs.

---

## 1. Stack (as implemented)

| Layer | Implementation |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide icons, react-markdown |
| Backend | Next.js route handlers (`src/app/api/**`) with Zod validation, server-side role checks on every privileged call |
| Database | PostgreSQL via **Drizzle ORM** (`src/db/schema.ts`), ~45 normalised tables, UUID PKs, FK cascades, indexes, soft-delete |
| Auth | Email/password with bcrypt, httpOnly session cookies (`sessions` table), roles `student / contributor / admin / super_admin` |
| Storage | Local-disk adapter (`src/lib/storage`) kept **outside** `public/`; every download goes through `/api/files/*` which authorises against the DB (equivalent of private buckets + signed URLs) |
| AI | Configurable OpenAI-compatible provider (`src/lib/ai/provider.ts`) with per-user daily quota, rate limits, token logging. Clearly reports *Not connected* without a key |
| Search | PostgreSQL full-text search unioned across notes, papers, subjects, courses, notices and forum posts |

> **Why not Supabase?** The provided runtime is a plain PostgreSQL + Next.js sandbox, so the Supabase SDK, RLS and Storage buckets are not available here. The architecture isolates these concerns (`lib/auth`, `lib/storage`, `services/*`) so they can be swapped — see §7 for the migration path. Authorisation is enforced in server code (`requireUser`, `requireRole`, ownership checks) rather than RLS.

## 2. Quick start

```bash
cp .env.example .env            # edit values
npm install
npm run db:push                 # create tables (drizzle-kit push)
npm run db:seed                 # academic structure + labelled demo data + admin
npm run dev
```

Seed output prints the admin login (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, default `admin@noteofmu.local / ChangeMe123!`) and a demo student (`student@noteofmu.local / Student123!`). **Change the admin password after first login.**

### Scripts
| Command | Purpose |
| --- | --- |
| `npm run db:push` | Apply schema (`src/db/schema.ts`) to the database |
| `npm run db:seed` | Idempotent seed (skips if universities already exist) |
| `npm test` | Unit tests (GPA maths, permissions, validation, utils) |
| `npm run build && npm start` | Production build/serve |

## 3. Environment variables

See `.env.example`. Secrets are **server-only** and never shipped to the browser.

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NEXT_PUBLIC_SITE_URL` | prod | Used for metadata, sitemap and reset links |
| `STORAGE_ROOT` | – | Upload directory (default `./storage`). Mount a persistent volume in production |
| `AI_API_KEY` | – | Enables AI tutor, summarizer and quiz generator |
| `AI_BASE_URL`, `AI_MODEL`, `AI_PROVIDER_LABEL`, `AI_DAILY_LIMIT` | – | Any OpenAI-compatible endpoint (OpenAI, Groq, OpenRouter, Ollama `/v1`, …) |
| `EMAIL_WEBHOOK_URL`, `EMAIL_WEBHOOK_TOKEN` | – | JSON webhook for password-reset mail. Without it, reset tokens are logged server-side only and the UI says so |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | – | Used by the seed on an empty DB |

## 4. Project structure

```
src/
  app/
    (public)/        home, universities/[slug]/[program]/[semester]/[subject], notes, past-questions,
                     courses, ai-tutor, academic-tools (+quiz, summarizer), community, notices, nec, search
    (auth)/          login, register, forgot-password, reset-password
    dashboard/       overview, bookmarks, courses, contribute, submissions, ai-history, notifications, profile
    admin/           dashboard, submissions (review queue), resources, academic, courses, notices, users,
                     reports, ai-usage, settings (grading systems), audit
    api/             auth, bookmarks, reports, views, files/[...key], submissions, solutions, profile,
                     notifications, search, gpa, grading-systems, forum/*, courses/*, ai/*, quiz, nec, admin/*
  components/        ui (design system), layout, notes, courses, community, ai, tools, dashboard, admin, auth
  lib/               auth (session, password, api errors), permissions, validation (Zod), storage, ai, utils, services
  db/                schema.ts, index.ts
scripts/seed.ts      academic structure + demo data
tests/               node:test unit tests
storage/             private uploads (git-ignored in production)
```

## 5. Security model

* Session cookie is httpOnly/SameSite=Lax/Secure(prod); tokens are stored hashed (SHA-256).
* Every mutating route calls `requireUser()` / `requireRole()`; ownership is checked server-side (e.g. conversations, bookmarks, forum deletes, file access).
* Admin-only routes are protected both in the layout (redirect) **and** in each API handler.
* Admins cannot modify other admins; only super admins grant admin roles. Users cannot modify themselves via admin API.
* Zod validates all inputs; Drizzle uses parameterised queries; React escapes output; Markdown is rendered without raw HTML.
* Uploads: MIME + size validation (25 MB), stored outside the web root, duplicate hash tagging, copyright declaration required, **never auto-published**.
* Rate limiting on auth, uploads, forum, reports and AI endpoints (in-memory; swap for Redis in multi-instance deployments).
* All privileged actions are written to `audit_logs`.
* Malware scanning is **not** wired (no scanning service available in this environment) — hook `saveFile()` to ClamAV/VirusTotal before production.

## 6. Data-quality rules baked in

* Each university has independent programs, semester counts, subject codes and grading systems. Programs carry a `syllabus_version` so old and new curricula coexist.
* Seeded MU Civil/Computer subject lists are **indicative** and flagged for verification in the admin UI and on public pages.
* Grading systems carry `is_verified`; the calculator warns when an unverified scale is used and always shows the formula.
* Demo records (`is_demo = true`) are visibly labelled **Demo data**. Homepage stats are live DB counts; no fake testimonials.
* Solutions are typed `official / faculty_reviewed / student / ai_suggested` and labelled accordingly. AI output is always badged *AI-generated*.
* NEC content is labelled community practice unless `is_official`.

## 7. Deployment

### Vercel + managed Postgres (Neon/Supabase Postgres/RDS)
1. Create the database, set `DATABASE_URL`.
2. Set env vars from §3 in Vercel. Set `NEXT_PUBLIC_SITE_URL` to your domain (HTTPS is automatic).
3. Run `npm run db:push` then `npm run db:seed` once from CI or locally against the production DB.
4. **Storage:** Vercel's filesystem is ephemeral. Replace `src/lib/storage/index.ts` with an S3/Supabase Storage adapter (same `saveFile / readFile / moveFile / deleteFile` interface) **or** deploy to a VM/container with a persistent `STORAGE_ROOT` volume.
5. Point an uptime monitor at `/api/health`; add Sentry (or similar) via `instrumentation.ts`.
6. Back up PostgreSQL daily (`pg_dump`) and the storage volume.

### Migrating to Supabase (optional)
* **Database:** point `DATABASE_URL` at the Supabase Postgres connection string; `drizzle-kit push` works unchanged.
* **Auth:** replace `lib/auth/session.ts` with `@supabase/ssr` helpers; keep `users` as the profile table keyed by `auth.uid()`.
* **Storage:** implement the storage interface with `supabase.storage.from(bucket)` using private buckets + `createSignedUrl`.
* **RLS:** mirror the checks in `lib/permissions` and the API handlers as policies (owner = `auth.uid()`, admin via a `user_roles` claim).

## 8. Admin setup & content workflow
1. Log in with the seeded super admin → **Admin → Academic structure**: verify subjects/codes/credits against the official MU syllabus; add other universities' programs.
2. **Admin → Grading & settings**: edit/verify grading scales.
3. **Admin → Resources**: upload verified notes/papers directly, or approve student submissions in **Submissions**.
4. **Admin → Notices**: publish official notices with source URLs.
5. Delete demo records once real content exists (they are labelled and filterable in the admin tables).

## 9. Testing

* `npm test` — unit tests (GPA maths, permission matrix, Zod schemas, utils).
* Manual integration checklist (covered by the implementation): register → login → browse notes → open PDF → bookmark → contribute upload → admin approve → notification → download; create course + lesson → enroll → progress; GPA save; forum post/comment/accept; AI endpoints return `503 notConfigured` without a key.
* Suggested next step: Playwright E2E against the flows above and API-level security tests (401/403 on protected routes, file access without ownership).

## 10. Known limitations (honest status)
* Email verification / reset email need `EMAIL_WEBHOOK_URL`; otherwise disabled with a visible message.
* Google OAuth is not implemented.
* PDF rendering uses the browser's native viewer in an iframe (zoom/search/print provided by the browser); a PDF.js canvas renderer can replace `components/notes/pdf-viewer.tsx`.
* Document text extraction for AI (summaries/quizzes from an uploaded PDF) is not automatic — students paste text. A background job table is not yet populated.
* Rate limiting is per-process memory.
