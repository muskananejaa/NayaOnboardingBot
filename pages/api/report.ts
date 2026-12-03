// Admin-only progress report. GET returns the report (data + email HTML) for
// preview and download; POST emails it to approved recipients.
import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAdmin } from '../../lib/auth';
import { loadPeople } from '../../lib/loadPeople';
import { buildReport, reportHtml, reportSubject } from '../../lib/report';
import { allowedRecipient, emailConfigured, EmailNotConfiguredError, sendEmail } from '../../lib/email';
import { checkRateLimit } from '../../lib/rateLimit';
import { writeAudit } from '../../lib/audit';
import { appUrl } from '../../lib/appUrl';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const ok = await requireAdmin(req, res);
  if (!ok) return;
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const filter = typeof req.query.filter === 'string' ? req.query.filter.slice(0, 100) : '';
    const report = buildReport(await loadPeople(filter), { filter });
    return res.status(200).json({ report, html: reportHtml(report, appUrl(req) + '/dashboard'), email_configured: emailConfigured() });
  }

  if (req.method === 'POST') {
    const { recipients, filter: rawFilter } = req.body || {};
    const filter = typeof rawFilter === 'string' ? rawFilter.slice(0, 100) : '';
    const to: string[] = Array.isArray(recipients) ? recipients.map((r: unknown) => String(r).trim()).filter(Boolean) : [];
    if (to.length === 0 || to.length > 10) return res.status(400).json({ error: 'Add between 1 and 10 recipients.' });
    const rejected = to.filter(r => !allowedRecipient(r));
    if (rejected.length) return res.status(400).json({ error: `Not an approved recipient: ${rejected.join(', ')}` });
    if (!(await checkRateLimit('report-email', { windowSeconds: 3600, max: 10 }))) {
      return res.status(429).json({ error: 'Too many reports sent this hour. Try again later.' });
    }
    const report = buildReport(await loadPeople(filter), { filter });
    try {
      await sendEmail(to, reportSubject(report), reportHtml(report, appUrl(req) + '/dashboard'));
    } catch (e) {
      if (e instanceof EmailNotConfiguredError) return res.status(503).json({ error: 'Email delivery isn’t set up yet. Download the report instead.' });
      return res.status(502).json({ error: 'The email service didn’t accept the report. Nothing was sent.' });
    }
    await writeAudit({ action: 'report_emailed', target: 'report', actor: 'admin', detail: { recipients: to.length, people: report.total } });
    return res.status(200).json({ ok: true, sent_to: to });
  }

  res.status(405).end();
}
