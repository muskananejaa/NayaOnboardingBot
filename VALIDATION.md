# NAYA — validation record (2 December 2026)

All checks below were actually run, on branch `production-readiness`. Test data was fictional;
no production data was read or changed.

## Build and automated checks

| Check | Result |
|---|---|
| `npm test` (Vitest, 18 tests: auth, storage isolation, journey definition, report, scheduling) | 18 passed |
| `npx tsc --noEmit` | no errors |
| `npm run build` (Next.js 14.2.35) | compiled successfully |
| Fresh copy of the package: `npm ci` → test → build → `npm start` | passed |
| Linting | not configured in the project; not run |

## Functional checks (local dev and fresh production build)

| Area | What was checked | Result |
|---|---|---|
| Analyst onboarding | role → name → contacts → journey; 6 phases and 24 tasks listed; later phases locked | ✓ |
| Task completion and persistence | marked Day-1 task complete → 1/12 required (8%); reload kept it; server record updated; journey token issued | ✓ |
| Dashboard People view | lists analysts; status, %, phase, last active match the data; search filter | ✓ |
| Progress calculation | dashboard, snapshot and analyst page all count the same 12 required tasks (tested) | ✓ |
| Next required step | now shows real task titles (was showing an outdated list, e.g. "Complete IT setup") | fixed |
| Snapshot page | same % as dashboard | ✓ |
| Admin authentication | wrong password 401; right password sets HttpOnly session cookie; admin APIs 401 without it | ✓ |
| Share progress | preview matches dashboard and active search; PNG download renders correctly | ✓ |
| Email | without configuration: UI says so and API returns 503 (never claims success); unapproved domain refused; with a stubbed provider, sends once | ✓ (real delivery not tested — no company provider yet) |
| Scheduled report | 401 without `CRON_SECRET`; does nothing while disabled | ✓ |
| Removed routes | `/api/find-user`, `/api/update-email` return 404; nothing referenced them | ✓ |
| Legacy-key script | against a mock database: dry run lists only `contractor:*`, `invite:*`, `naya:contractors`; `--delete` removes only those, leaves `user:*`, `naya:users`, `audit:*` | ✓ |
| Password-hash script | output verifies with bcrypt | ✓ |
| Mobile (375 px) | dashboard cards, Share dialog and report preview fit the screen | ✓ (report stats reflowed to 2 rows) |
| Network unavailable | analyst page saves to the browser first; failed syncs are ignored and retried on the next save (code review; not simulated) | by inspection |

## Visual regression

Before and after screenshots were taken of the dashboard (desktop and mobile), the snapshot
page and the analyst journey. These are unchanged except for the intended additions: the
**Share progress** button and dialog, and the corrected task titles in "Next required step".
The analyst page (`public/index.html`) wasn't modified.

## Security checks

- Admin password is stored only as a bcrypt hash; login is rate-limited (5 per 10 minutes per IP)
  and errors are generic.
- Session: sealed (encrypted, signed) cookie; HttpOnly, SameSite=Lax, Secure in production; 8-hour expiry.
- Analyst records are protected by a per-analyst signed token; admin APIs need a session.
- Report endpoints are admin-only and not cached; recipients must be on an allow-listed domain;
  10 sends per hour; each send is audited. Images are generated in the browser, with no public URLs.
- Preview and local environments cannot reach the production database (tested).
- Removed the wildcard CORS header on `/api/state`, which only the app itself calls.
- No secrets, personal email addresses or employee data in the repository. `.env.example` has placeholders only.
- `npm audit --omit=dev` still reports advisories against Next.js 14. Those fixes exist only in
  Next 15/16 and cover features this app doesn't use (App Router, Server Components, image remote
  patterns, rewrites, WebSockets). **Recommendation:** upgrade to a supported Next.js major
  version as a separate, tested change.

## Not validated / pending company configuration

- Real email delivery: needs a company email provider and verified sending domain.
- Deployment on company infrastructure and company domain: needs company accounts (HANDOVER.md §3).
- Data migration: needs both databases (HANDOVER.md §4).
- Legacy-key cleanup on the live database: needs approval and database credentials (HANDOVER.md §5).
- Current live admin password: `ADMIN_PASSWORD_HASH` on the live project was last changed 77 days
  before this check, so earlier reset attempts never applied. Reset steps: HANDOVER.md §6.
- Single shared admin password, no SSO: acceptable for a pilot; SSO is the natural next step for company-wide use.
