# NAYA — NIIT onboarding

NAYA guides new joiners through their first 90 days and gives administrators a People view of
everyone's progress. The first role is **Analyst** (Entry and Lateral): 6 phases, 24 tasks
(12 required, 12 self-paced), each tagged to one of four components — Understand, Connect,
Access, Learn & practise.

## Architecture

```
Browser ──► Next.js 14 (pages router, Node runtime)
              ├─ /                 analyst journey — public/index.html, a self-contained page
              ├─ /login, /dashboard admin sign-in and People view (React)
              ├─ /snapshot/[id]    one analyst's progress card
              └─ /api/*            JSON API
                     └─► Redis via the Upstash REST API (lib/store.ts)
```

- **Analyst progress** is kept in the browser (localStorage) and synced to `/api/state`. Each
  analyst gets a signed journey token, so one analyst can't read or write another's record.
- **Admin access** is one shared password (bcrypt hash in an environment variable) and an
  8-hour encrypted, HttpOnly session cookie. There is no SSO yet.
- **Storage isolation**: only a production deployment (`VERCEL_ENV=production`) uses the
  production database. Every other environment uses `ISOLATED_KV_*` or a temporary in-memory store.

| Required to run | Replaceable |
|---|---|
| Node.js 20+, the Next.js app in this repo | Hosting (Vercel today; any Node host works — see HANDOVER.md) |
| A Redis database reachable over the Upstash REST API | Email provider (Resend adapter today, one function in `lib/email.ts`) |
| `SESSION_SECRET`, `ADMIN_PASSWORD_HASH` | Scheduler for the weekly report (Vercel Cron today; any cron that can call a URL) |

## Repository structure

```
public/index.html         analyst experience (content, task registry, UI)
public/contacts.json      coffee-connect contact list shown to analysts
pages/dashboard.tsx       People view + "Share progress"
pages/login.tsx           admin sign-in
pages/snapshot/[id].tsx   progress card
pages/api/state.ts        save/read an analyst's journey (token- or admin-protected)
pages/api/users.ts        all analysts (admin)
pages/api/report.ts       progress report preview / email (admin)
pages/api/cron/report.ts  scheduled report (CRON_SECRET, off by default)
pages/api/auth/*          login, logout, session check
lib/journey.ts            server copy of the task registry + progress rules
lib/people.ts             analyst → dashboard card
lib/report.ts             report data + email HTML
lib/email.ts              email adapter and recipient allow-list
lib/store.ts              Redis REST client with dev/preview isolation
lib/auth.ts, journeyAuth.ts, rateLimit.ts, audit.ts
scripts/hash-password.mjs create ADMIN_PASSWORD_HASH
scripts/legacy-keys.mjs   list / remove records of the retired contractor feature
tests/                    Vitest API and logic tests
```

## Local setup

```bash
npm ci
cp .env.example .env.local
openssl rand -hex 32                 # paste as SESSION_SECRET
node scripts/hash-password.mjs       # paste as ADMIN_PASSWORD_HASH, writing each $ as \$
npm run dev                          # http://localhost:3000, admin at /login
```

Without database variables, local dev uses an in-memory store that resets when the server restarts.

```bash
npm test             # API and logic tests
npx tsc --noEmit     # type check
npm run build        # production build
```

## Environment variables

See `.env.example` for every variable with a description. Minimum for production:
`SESSION_SECRET`, `ADMIN_PASSWORD_HASH`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `APP_URL`.

## Database

Any Upstash Redis database (or Redis behind an Upstash-compatible REST proxy). Keys:

| Key | Contents |
|---|---|
| `user:<id>` | one analyst's journey state (JSON) |
| `naya:users` | set of analyst ids |
| `audit:<ts>:<uuid>` | admin actions (deletions, report emails) |
| `ratelimit:*` | short-lived counters |

## Authentication

1. `node scripts/hash-password.mjs` and store the output as `ADMIN_PASSWORD_HASH` in the host's
   environment settings (no `\$` escaping there).
2. Redeploy. Changing `SESSION_SECRET` signs everyone out and invalidates analyst journey
   tokens, so rotate it only with a plan (see HANDOVER.md).

## Progress reporting

On the dashboard, **Share progress** opens a preview of the current view (it respects the search
box). From there an admin can:

- **Download image**: a PNG drawn in the browser. Nothing is uploaded and there's no public URL.
- **Email**: available once `EMAIL_API_KEY`, `REPORT_FROM_EMAIL` and `REPORT_ALLOWED_DOMAINS` are
  set. Recipients outside the allowed domains are refused. Limit: 10 sends per hour. Each send is
  audited.

**Scheduled report**: `vercel.json` calls `/api/cron/report` every Monday at 03:30 UTC
(09:00 IST). The call does nothing unless `REPORT_SCHEDULE_ENABLED=true`, `REPORT_RECIPIENTS` and
`CRON_SECRET` are set. To change the frequency, day or time, edit the cron expression. Elsewhere
than Vercel, schedule `GET /api/cron/report` with the header `Authorization: Bearer $CRON_SECRET`.

**Another email provider**: replace the body of `sendEmail()` in `lib/email.ts` (for example
Microsoft Graph `sendMail` or SES). Nothing else changes.

## Changing content or adding a role

- **Analyst content** (task text, links, resources) lives in `public/index.html` (`TASKS_ARR`, the
  `LINKS` map) and `public/contacts.json`. If you add, remove, rename or re-classify a task,
  update `lib/journey.ts` to match. `npm test` fails until the two agree.
- **A new role (for example Pre-sales)**: the Common Core tasks (company overview, access,
  compliance, connections) are the same for every role; only the role layer differs. The simplest
  path that keeps one codebase:
  1. Copy `public/index.html` to `public/presales.html` and swap the role-layer tasks, keeping the
     core ones.
  2. Serve it from `pages/presales.tsx`, the same way `pages/index.tsx` serves the analyst page.
  3. Add a `role` field to the saved state, and keep a task list per role in `lib/journey.ts`.

  Extract shared code only once a second role actually exists.
