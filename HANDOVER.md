# NAYA — handover to NIIT Technology

NAYA is a Next.js app (analyst onboarding journey + admin dashboard) with a Redis database.
Setup and configuration are in README.md; every variable is listed in `.env.example`.

## Today (personal accounts — to be replaced)

| Piece | Where |
|---|---|
| Code | GitHub `muskananejaa/NayaOnboardingBot` (`main` = live) |
| Hosting | Vercel project `naya-app` → https://naya-app-azure.vercel.app |
| Database | Upstash Redis (via Vercel) |
| Email | not set up |

Keep these running until the company version is checked, then switch them off.

## What NIIT needs to provide

1. A company GitHub organisation for the code.
2. Hosting: a company Vercel team (no code changes) or any Node 20+ host.
3. A company Upstash Redis database.
4. The domain, e.g. `naya.niit.com`.
5. Optional: an email service and sending address for progress emails.
6. An owner for the admin password.

## Steps

1. Transfer the GitHub repository to the company organisation.
2. Create a Vercel project from it, and connect a company Upstash Redis database for Production.
3. Set Production variables:
   - `SESSION_SECRET`: from `openssl rand -hex 32`
   - `ADMIN_PASSWORD_HASH`: from `node scripts/hash-password.mjs`
   - `APP_URL`: `https://<company-domain>`
4. Deploy. Add the domain under Settings → Domains and create the DNS record Vercel shows.
5. Check it: open the site, start a test analyst, and complete one task. Then sign in to `/dashboard`; the test analyst should show 8%.
6. Optional email: set `EMAIL_API_KEY`, `REPORT_FROM_EMAIL` and `REPORT_ALLOWED_DOMAINS`.

**Existing progress:** to keep it, copy the `naya:users` and `user:*` keys from the old database
to the new one. Keep the old `SESSION_SECRET` so analysts stay connected. Treat that data as
employee data. Old `contractor:*` and `invite:*` keys don't need copying.

## Tested (2 Dec 2026)

- 18 automated tests, the type check and the production build all pass.
- Checked by hand:
  - analyst journey, with progress kept after reloading the page;
  - dashboard;
  - admin sign-in;
  - Share progress and image download;
  - mobile layout.
- Not tested yet: real email delivery and company hosting (both need company accounts).

## Good to know

- One shared admin password; no SSO yet.
- Upgrade to Next.js 15 later as a separate change; `npm audit` lists warnings until then.
- Before each merge, run `npm test && npm run build`.
- Rollback: Vercel → Deployments → Promote the previous version.
