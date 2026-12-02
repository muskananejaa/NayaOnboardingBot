import type { NextApiRequest } from 'next';

/** Public base URL for links in emails. APP_URL wins (set it to the company domain); otherwise the request's own host. */
export function appUrl(req?: NextApiRequest): string {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');
  const host = req?.headers.host || 'localhost:3000';
  const proto = (req?.headers['x-forwarded-proto'] as string) || (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}
