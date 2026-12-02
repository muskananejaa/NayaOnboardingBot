// Scheduled progress email. Off unless REPORT_SCHEDULE_ENABLED=true. The
// schedule itself lives in vercel.json (or the company's own scheduler,
// which just needs to call this URL with the CRON_SECRET bearer token).
import type { NextApiRequest, NextApiResponse } from 'next';
import crypto from 'crypto';
import { loadPeople } from '../../../lib/loadPeople';
import { buildReport, reportHtml, reportSubject } from '../../../lib/report';
import { allowedRecipient, sendEmail } from '../../../lib/email';
import { writeAudit } from '../../../lib/audit';
import { appUrl } from '../../../lib/appUrl';

function authorized(req: NextApiRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.authorization || '';
  const expected = `Bearer ${secret}`;
  return !!secret && given.length === expected.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!authorized(req)) return res.status(401).json({ error: 'Authentication required' });
  if (process.env.REPORT_SCHEDULE_ENABLED !== 'true') return res.status(200).json({ skipped: 'Scheduled reports are disabled' });

  const to = (process.env.REPORT_RECIPIENTS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (to.length === 0 || !to.every(allowedRecipient)) {
    return res.status(500).json({ error: 'REPORT_RECIPIENTS is empty or contains a domain not in REPORT_ALLOWED_DOMAINS' });
  }
  const report = buildReport(await loadPeople());
  await sendEmail(to, reportSubject(report), reportHtml(report, appUrl(req) + '/dashboard'));
  await writeAudit({ action: 'report_emailed_scheduled', target: 'report', actor: 'scheduler', detail: { recipients: to.length, people: report.total } });
  return res.status(200).json({ ok: true, sent_to: to.length });
}
