// One progress report, used by the dashboard's "Share progress" action and
// by the optional scheduled email. Plain data plus an email-safe HTML
// rendering (inline styles, no images, no tracking).
import type { PersonCard } from './people';

export type ProgressReport = {
  generated_at: number;
  cohort: string;
  filter: string;
  total: number;
  average_pct: number;
  counts: { on_track: number; stalled: number; blocked: number; complete: number };
  people: PersonCard[];
  attention: { name: string; reason: string }[];
};

export function buildReport(people: PersonCard[], opts: { filter?: string } = {}): ProgressReport {
  const total = people.length;
  const avg = total ? Math.round(people.reduce((s, p) => s + p.progress_pct, 0) / total) : 0;
  const count = (label: string) => people.filter(p => p.status_label === label).length;
  const attention = people.flatMap(p => {
    if (p.status_label === 'Blocked') return [{ name: p.name, reason: `Blocked on ${p.blocked_on.join(', ') || 'a task'}` }];
    if (p.status_label === 'Stalled') return [{ name: p.name, reason: `No activity for ${Math.floor((Date.now() - p.last_activity) / 86400000)} days · next: ${p.next_action || '—'}` }];
    return [];
  });
  return {
    generated_at: Date.now(),
    cohort: 'Analyst onboarding (Entry & Lateral)',
    filter: opts.filter || '',
    total,
    average_pct: avg,
    counts: { on_track: count('On track'), stalled: count('Stalled'), blocked: count('Blocked'), complete: count('Complete') },
    people,
    attention,
  };
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function reportDate(ts: number): string {
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
}

export function reportSubject(r: ProgressReport): string {
  return `NAYA onboarding progress · ${reportDate(r.generated_at)}`;
}

export function reportHtml(r: ProgressReport, dashboardUrl: string): string {
  const stat = (label: string, value: string | number) =>
    `<td style="padding:12px;text-align:center;background:#F9FAFB;border-radius:10px"><div style="font-size:22px;font-weight:800;color:#1E3A5F">${value}</div><div style="font-size:11px;color:#6B7280">${label}</div></td>`;
  const rows = r.people.map(p => `<tr>
    <td style="padding:8px 6px;border-top:1px solid #F3F4F6"><b>${esc(p.name)}</b><br><span style="color:#6B7280;font-size:11px">${esc(p.journey_label)}</span></td>
    <td style="padding:8px 6px;border-top:1px solid #F3F4F6">${esc(p.current_phase)}</td>
    <td style="padding:8px 6px;border-top:1px solid #F3F4F6">${esc(p.status_label)}</td>
    <td style="padding:8px 6px;border-top:1px solid #F3F4F6;text-align:right"><b>${p.progress_pct}%</b></td>
    <td style="padding:8px 6px;border-top:1px solid #F3F4F6;color:#4B5563">${esc(p.next_action || '—')}</td></tr>`).join('');
  const attention = r.attention.length
    ? `<h3 style="font-size:13px;margin:22px 0 6px;color:#B91C1C">Needs attention</h3><ul style="margin:0;padding-left:18px;font-size:13px;color:#1F2937">${r.attention.map(a => `<li><b>${esc(a.name)}</b> — ${esc(a.reason)}</li>`).join('')}</ul>`
    : '';
  return `<!doctype html><html><body style="margin:0;background:#F9FAFB;font-family:Poppins,Arial,sans-serif;color:#1F2937">
<div style="max-width:680px;margin:0 auto;padding:24px 16px">
<div style="background:#111827;color:#fff;border-radius:14px 14px 0 0;padding:16px 20px;border-bottom:3px solid #F97316">
<div style="font-weight:800;font-size:16px">NAYA · Onboarding progress</div>
<div style="font-size:12px;color:#D1D5DB">${esc(reportDate(r.generated_at))} · ${esc(r.cohort)}${r.filter ? ` · filtered by “${esc(r.filter)}”` : ''}</div></div>
<div style="background:#fff;border-radius:0 0 14px 14px;padding:20px">
<table role="presentation" width="100%" style="border-spacing:8px;table-layout:fixed"><tr>${stat('Analysts', r.total)}${stat('Average complete', r.average_pct + '%')}${stat('Complete', r.counts.complete)}</tr><tr>${stat('On track', r.counts.on_track)}${stat('Stalled', r.counts.stalled)}${stat('Blocked', r.counts.blocked)}</tr></table>
${attention}
<h3 style="font-size:13px;margin:22px 0 6px;color:#1E3A5F">Individual progress</h3>
<table width="100%" style="border-collapse:collapse;font-size:12.5px"><tr style="text-align:left;color:#9CA3AF;font-size:11px"><th style="padding:6px">Person</th><th style="padding:6px">Phase</th><th style="padding:6px">Status</th><th style="padding:6px;text-align:right">Progress</th><th style="padding:6px">Next required step</th></tr>${rows || '<tr><td colspan="5" style="padding:12px;color:#6B7280">No analysts in this view.</td></tr>'}</table>
<p style="margin:22px 0 0;font-size:12.5px"><a href="${esc(dashboardUrl)}" style="color:#F97316;font-weight:700">Open the NAYA dashboard →</a> <span style="color:#9CA3AF">(sign-in required)</span></p>
</div>
<p style="font-size:11px;color:#9CA3AF;text-align:center;margin-top:12px">Internal · contains employee onboarding information · do not forward outside NIIT.</p>
</div></body></html>`;
}
