// Outbound email for progress reports. One small adapter so the company can
// point it at its own transactional email service without touching callers.
// Today it speaks Resend's HTTP API (no SDK dependency). To use another
// provider (SendGrid, Amazon SES, Microsoft Graph sendMail), replace the body
// of sendEmail() — the signature and the "not configured" contract stay.

export class EmailNotConfiguredError extends Error {
  constructor() {
    super('Email delivery is not configured. Set EMAIL_API_KEY and REPORT_FROM_EMAIL.');
  }
}

export function emailConfigured(): boolean {
  return !!(process.env.EMAIL_API_KEY && process.env.REPORT_FROM_EMAIL);
}

/** Recipients must be on a domain listed in REPORT_ALLOWED_DOMAINS (comma-separated). Nothing is allowed if it is unset. */
export function allowedRecipient(email: string): boolean {
  const domains = (process.env.REPORT_ALLOWED_DOMAINS || '').split(',').map(d => d.trim().toLowerCase()).filter(Boolean);
  const m = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/.exec(email.trim().toLowerCase());
  return !!m && domains.includes(m[1]);
}

export async function sendEmail(to: string[], subject: string, html: string): Promise<void> {
  if (!emailConfigured()) throw new EmailNotConfiguredError();
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.EMAIL_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.REPORT_FROM_EMAIL, to, subject, html }),
  });
  if (!res.ok) throw new Error(`Email provider rejected the message (${res.status})`);
}
