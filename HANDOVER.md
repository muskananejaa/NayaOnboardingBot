# NAYA — handover to NIIT Technology

## 1. Current infrastructure (personal accounts — to be replaced)

| Piece | Where it runs today |
|---|---|
| Code | GitHub `muskananejaa/NayaOnboardingBot` (`main` = production) |
| Hosting | Vercel project `naya-app` under team `spotshare1` → https://naya-app-azure.vercel.app |
| Database | Upstash Redis, connected through the Vercel integration |
| Email | none |

**Production environment variables today:** `SESSION_SECRET`, `ADMIN_PASSWORD_HASH`,
`KV_REST_API_URL`, `KV_REST_API_TOKEN`, plus unused integration extras (`KV_URL`, `REDIS_URL`,
`KV_REST_API_READ_ONLY_TOKEN`).

Keep the personal resources running until the company environment has passed §7. Then follow §9.

## 2. Decisions NIIT needs to make

1. **Code:** which company GitHub organisation (or other git host) owns the code.
2. **Hosting:**
   - Vercel team (no code changes), or
   - another Node host such as Azure App Service, AWS or a container. It needs Node 20+,
     `npm ci && npm run build && npm start`, HTTPS, and environment variables.
3. **Database:**
   - Upstash Redis on a company account (simplest), or
   - company Redis behind an Upstash-compatible REST endpoint.

   Note that `lib/store.ts` speaks the REST protocol, not the Redis wire protocol.
4. **Domain:** for example `naya.niit.com`.
5. **Email** (optional):
   - Which provider. Resend works as-is; Microsoft Graph or SES needs one function swapped.
   - Which sending address.
   - Which recipient domains are allowed.
6. **Scheduled report:** on or off, who receives it, and on what schedule.
7. **People:** who holds the admin password, and who owns content changes.

## 3. Deployment sequence (Vercel path)

1. **Move the code.** Transfer the GitHub repository to the company organisation (Settings →
   Transfer ownership), or push this branch to a new company repository.
2. **Create the hosting project.** In the company Vercel team, create a project from that
   repository. Framework: Next.js; no build settings needed.
3. **Create the database.** Create a company Upstash Redis database (Marketplace → Upstash →
   Redis) and connect it to the project for **Production only**. For Preview deployments, create a
   second, separate database and set `ISOLATED_KV_REST_API_URL` and `ISOLATED_KV_REST_API_TOKEN`
   on Preview.
4. **Set the Production environment variables** (see `.env.example`):
   - `SESSION_SECRET` = new value from `openssl rand -hex 32`.
   - `ADMIN_PASSWORD_HASH` = output of `node scripts/hash-password.mjs`.
   - `APP_URL` = `https://<company-domain>`.
   - Optional email and schedule variables (README → Progress reporting).
5. **Deploy and check.** Deploy, then run the checks in §7 on the `*.vercel.app` URL.
6. **Domain.** In the project, go to Settings → Domains → add the company domain. Create the
   DNS record Vercel shows (a CNAME to `cname.vercel-dns.com` for a subdomain). HTTPS is automatic.
7. **Analyst link.** Share the new analyst link (`https://<company-domain>/`) from
   Dashboard → Copy joiner link.

**Other hosting:** build with `npm ci && npm run build`, run with `npm start` (port `$PORT`,
default 3000).
- **Production database rule:** set `VERCEL_ENV=production` on the production instance only;
  that is what lets it use the production database. Without it the app uses the isolated or
  in-memory store.
- **Weekly report:** schedule the report URL in the host's scheduler (README).
- **`vercel.json`:** this file is ignored off Vercel.

## 4. Data migration (only if existing progress must be kept)

Analysts keep their progress in their own browser, so they can carry on. On the new domain,
though, they start fresh unless their server records are copied across.

1. Copy the analyst keys from the old database to the new one: `naya:users` (a set) and every
   `user:*` key. With the Upstash console, export them, or use `redis-cli --scan --pattern 'user:*'`
   and `DUMP`/`RESTORE` against both databases' TLS Redis URLs.
2. Do **not** copy `contractor:*`, `invite:*`, `naya:contractors`, `ratelimit:*` or `audit:*`.
3. Journey tokens are signed with `SESSION_SECRET`. With a new secret, old tokens stop working.
   A returning analyst can still save, because records accept a fresh device within the bridge
   window. But to keep everyone's sync seamless, reuse the old `SESSION_SECRET` during migration
   and rotate it afterwards (§6).

A raw database dump is employee data. Move it over company-approved channels only, and delete
local copies afterwards.

## 5. Legacy records (contractor feature, retired)

Nothing in the code reads `contractor:*`, `invite:*` or `naya:contractors`; the routes that wrote
them were removed in PR #6.

To clean them up:

```bash
KV_REST_API_URL=… KV_REST_API_TOKEN=… node scripts/legacy-keys.mjs           # dry run: list
KV_REST_API_URL=… KV_REST_API_TOKEN=… node scripts/legacy-keys.mjs --delete  # after approval
```

The script only matches those three patterns, and it never flushes the database. Simplest
option: don't migrate them, and they disappear when the old database is retired.

## 6. Credentials

| Credential | Owner | How to rotate |
|---|---|---|
| Admin password | company admin | `node scripts/hash-password.mjs` → replace `ADMIN_PASSWORD_HASH` → redeploy. Existing sessions run out within 8 h. |
| `SESSION_SECRET` | technology | New value → redeploy. Signs out admins and invalidates analyst journey tokens; analysts re-bridge automatically within 30 days of their first save. Rotate after migration or on suspected leak. |
| Database tokens | technology | Rotate in Upstash → update `KV_REST_API_*` → redeploy. |
| `CRON_SECRET`, `EMAIL_API_KEY` | technology | Replace and redeploy. |

Keep passwords and secrets in the company password manager or the host's secret store. Never put
them in chat, email or the repository.

**Resetting the current (personal) deployment's password.** Earlier attempts failed because the
local folder wasn't linked to the Vercel project. Run these from the repository folder; the first
one links it:

```bash
vercel link --project naya-app --yes
vercel env rm ADMIN_PASSWORD_HASH production -y
node scripts/hash-password.mjs | vercel env add ADMIN_PASSWORD_HASH production
vercel redeploy naya-app-azure.vercel.app
```

Use `vercel redeploy`, not `vercel deploy --prod`. Redeploy rebuilds the code that is already live,
using the new password. Deploy would publish whatever branch happens to be checked out locally.

## 7. Production verification

On the new URL:

1. `/` loads; choose a role, enter a test name, start; mark one task complete; reload — progress is kept.
2. `/login` with the new password → `/dashboard` lists the test analyst at 8% with the correct next step.
3. Open the analyst row → snapshot shows the same percentage.
4. Share progress → preview matches the table; Download image saves a PNG.
5. If email is configured, send to one approved address and confirm it arrives. Sending to an
   outside domain must be refused.
6. `/api/users` without signing in returns 401.
7. A Preview deployment's dashboard must **not** show production analysts.
8. Delete the test analyst (`DELETE /api/state?userId=…` while signed in), or leave it and filter it out.

## 8. Rollback

- **Code:** redeploy the previous production deployment (Vercel → Deployments → Promote), or
  revert the merge on `main`. The tag `pre-handover-backup` marks the code before this handover.
- **Domain:** point DNS back to the previous deployment, or keep the old `*.vercel.app` URL live
  until the new one has passed §7.
- **Data:** this handover changes no stored data formats, so rolling back is safe in both directions.

## 9. Ongoing ownership

- **Technology:** hosting, database, secrets, dependency updates (`npm audit`, Next.js
  minor/patch releases), and switching off the personal Vercel/Upstash/GitHub resources once
  the company environment is live.
- **Content owner (People/Onboarding):** task wording, links in `public/index.html`, and
  `public/contacts.json`. Changes go through a pull request.
- **Before every merge:** `npm test && npx tsc --noEmit && npm run build`.
