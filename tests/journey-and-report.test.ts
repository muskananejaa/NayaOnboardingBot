import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { mockReq, mockRes, callHandler, resetMemStore, adminCookieHeader } from './helpers';
import { TASKS, derive } from '../lib/journey';
import { analystToCard } from '../lib/people';
import { buildReport, reportHtml } from '../lib/report';
import { allowedRecipient } from '../lib/email';
import stateHandler from '../pages/api/state';
import reportHandler from '../pages/api/report';
import cronHandler from '../pages/api/cron/report';

beforeEach(() => resetMemStore());
afterEach(() => {
  vi.unstubAllGlobals();
  for (const k of ['EMAIL_API_KEY', 'REPORT_FROM_EMAIL', 'REPORT_ALLOWED_DOMAINS', 'REPORT_RECIPIENTS', 'REPORT_SCHEDULE_ENABLED', 'CRON_SECRET']) delete process.env[k];
});

function analyst(id: string, name: string, done: number, extra: Record<string, any> = {}) {
  const task_states: Record<string, string> = {};
  TASKS.forEach((t, i) => { task_states[t.id] = i < done ? 'COMPLETE' : 'PENDING'; });
  return { user_id: id, user_name: name, hire_type: 'entry', phase: 'PH1', task_states, last_saved: Date.now(), ...extra };
}

async function seed(...users: any[]) {
  for (const u of users) await callHandler(stateHandler, mockReq({ method: 'POST', body: u }), mockRes());
}

describe('journey definition', () => {
  it('matches the task registry in the analyst experience exactly', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
    const fromHtml = Array.from(html.matchAll(/\{ id:'([A-Z]+\d)', phase:'(PH\d)', title:'((?:[^'\\]|\\.)*)', kind:'(required|selfpaced)'/g))
      .map(m => ({ id: m[1], phase: m[2], title: m[3], required: m[4] === 'required' }));
    expect(fromHtml).toHaveLength(24);
    expect(TASKS).toEqual(fromHtml);
  });

  it('counts only the 12 required tasks towards progress', () => {
    expect(TASKS.filter(t => t.required)).toHaveLength(12);
    expect(derive(analyst('a', 'A', 0)).requiredPct).toBe(0);
    expect(derive(analyst('a', 'A', 24, { phase: 'PH5' })).requiredPct).toBe(100);
  });

  it('names the real next required step', () => {
    expect(analystToCard(analyst('a', 'A', 0)).next_action).toBe('Meet Buddy & Coach');
  });
});

describe('progress report', () => {
  it('summarises status and flags people who need attention', () => {
    const blocked = analyst('b', 'Blocked Person', 3);
    blocked.task_states.W1 = 'BLOCKED';
    const r = buildReport([analystToCard(analyst('a', 'On Track', 5)), analystToCard(blocked)]);
    expect(r.total).toBe(2);
    expect(r.counts.blocked).toBe(1);
    expect(r.attention[0].reason).toContain('Verify Teams & SharePoint Access');
  });

  it('escapes names in the email HTML', () => {
    const html = reportHtml(buildReport([analystToCard(analyst('x', '<script>x</script>', 1))]), 'https://example.com/dashboard');
    expect(html).not.toContain('<script>x');
  });

  it('requires an admin session', async () => {
    const res = mockRes();
    await callHandler(reportHandler, mockReq({ method: 'GET' }), res);
    expect(res._status).toBe(401);
  });

  it('applies the dashboard filter', async () => {
    await seed(analyst('a', 'Asha Rao', 2), analyst('b', 'Ben Lee', 4));
    const cookie = await adminCookieHeader();
    const res = mockRes();
    await callHandler(reportHandler, mockReq({ method: 'GET', query: { filter: 'asha' }, headers: { cookie } }), res);
    expect(res._status).toBe(200);
    expect(res._json.report.people.map((p: any) => p.name)).toEqual(['Asha Rao']);
    expect(res._json.email_configured).toBe(false);
  });

  it('never claims delivery when email is not configured', async () => {
    process.env.REPORT_ALLOWED_DOMAINS = 'example.com';
    const cookie = await adminCookieHeader();
    const res = mockRes();
    await callHandler(reportHandler, mockReq({ method: 'POST', body: { recipients: ['lead@example.com'] }, headers: { cookie } }), res);
    expect(res._status).toBe(503);
  });

  it('rejects recipients outside the approved domains', async () => {
    process.env.REPORT_ALLOWED_DOMAINS = 'example.com';
    expect(allowedRecipient('lead@example.com')).toBe(true);
    expect(allowedRecipient('someone@gmail.com')).toBe(false);
    const cookie = await adminCookieHeader();
    const res = mockRes();
    await callHandler(reportHandler, mockReq({ method: 'POST', body: { recipients: ['someone@gmail.com'] }, headers: { cookie } }), res);
    expect(res._status).toBe(400);
  });

  it('sends through the configured provider', async () => {
    Object.assign(process.env, { EMAIL_API_KEY: 'test', REPORT_FROM_EMAIL: 'naya@example.com', REPORT_ALLOWED_DOMAINS: 'example.com' });
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({}) }));
    vi.stubGlobal('fetch', fetchMock);
    const cookie = await adminCookieHeader();
    const res = mockRes();
    await callHandler(reportHandler, mockReq({ method: 'POST', body: { recipients: ['lead@example.com'] }, headers: { cookie } }), res);
    expect(res._status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});

describe('scheduled report', () => {
  it('rejects calls without the cron secret', async () => {
    process.env.CRON_SECRET = 'cron-secret-for-tests';
    const res = mockRes();
    await callHandler(cronHandler, mockReq({ headers: { authorization: 'Bearer wrong-secret-for-tests' } }), res);
    expect(res._status).toBe(401);
  });

  it('does nothing until enabled', async () => {
    process.env.CRON_SECRET = 'cron-secret-for-tests';
    const res = mockRes();
    await callHandler(cronHandler, mockReq({ headers: { authorization: 'Bearer cron-secret-for-tests' } }), res);
    expect(res._status).toBe(200);
    expect(res._json.skipped).toBeTruthy();
  });
});
