// "Share progress" dialog: previews the same report the scheduled email
// sends, downloads it as a PNG (drawn locally — no public image URL), and
// emails it to approved recipients when email delivery is configured.
import React, { useEffect, useState } from 'react';
import type { ProgressReport } from '../lib/report';

type Loaded = { report: ProgressReport; html: string; email_configured: boolean };

export default function ShareProgress({ filter, onClose }: { filter: string; onClose: () => void }) {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState('');
  const [recipients, setRecipients] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch(`/api/report?filter=${encodeURIComponent(filter)}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError('We couldn’t build the report. Try again.'));
  }, [filter]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const send = async () => {
    setSending(true); setResult(null);
    try {
      const r = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipients: recipients.split(/[,;\s]+/).filter(Boolean), filter }),
      });
      const d = await r.json().catch(() => ({}));
      setResult(r.ok ? { ok: true, text: `Sent to ${d.sent_to.join(', ')}.` } : { ok: false, text: d.error || 'Nothing was sent.' });
    } catch {
      setResult({ ok: false, text: 'Network error — nothing was sent.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="naya-modal-backdrop" onClick={onClose}>
      <div className="naya-modal" role="dialog" aria-modal="true" aria-label="Share progress" onClick={e => e.stopPropagation()}>
        <div className="naya-modal-head">
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--navy-dark)' }}>Share progress</div>
            <div style={{ fontSize: 12, color: 'var(--g500)' }}>{filter ? `Showing analysts matching “${filter}”` : 'All analysts'} · current data</div>
          </div>
          <button className="naya-btn naya-btn-text" onClick={onClose} aria-label="Close">Close</button>
        </div>

        {!data && !error && <div className="naya-empty" role="status">Preparing report…</div>}
        {error && <div className="naya-error" role="alert">{error}</div>}

        {data && (
          <>
            <iframe title="Report preview" className="naya-report-frame" sandbox="" srcDoc={data.html} />
            <div className="naya-modal-actions">
              <button className="naya-btn naya-btn-secondary" onClick={() => downloadPng(data.report)}>Download image</button>
            </div>
            <div className="naya-modal-send">
              <label htmlFor="report-to" style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--g800)' }}>Email to</label>
              {data.email_configured ? (
                <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                  <input id="report-to" className="naya-input" style={{ flex: 1, minWidth: 200 }} placeholder="name@company.com, another@company.com"
                    value={recipients} onChange={e => setRecipients(e.target.value)} />
                  <button className="naya-btn naya-btn-primary" onClick={send} disabled={sending || !recipients.trim()}>{sending ? 'Sending…' : 'Send'}</button>
                </div>
              ) : (
                <div className="naya-banner naya-banner-warn" style={{ marginTop: 6, marginBottom: 0 }}>
                  Email delivery isn’t set up on this deployment yet. Download the image and share it, or ask your technology team to configure email (see README).
                </div>
              )}
              {result && <div className={result.ok ? 'naya-success' : 'naya-error'} role="status" style={{ marginTop: 8, fontSize: 12.5 }}>{result.text}</div>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Draws the report onto a canvas in NAYA's colours and saves it as a PNG.
function downloadPng(r: ProgressReport) {
  const W = 1000, rowH = 44, top = 250;
  const H = top + Math.max(1, r.people.length) * rowH + (r.attention.length ? 40 + r.attention.length * 26 : 0) + 70;
  const c = document.createElement('canvas');
  c.width = W * 2; c.height = H * 2;
  const g = c.getContext('2d')!;
  g.scale(2, 2);
  const font = (w: number, s: number) => `${w} ${s}px Poppins, Arial, sans-serif`;
  const text = (t: string, x: number, y: number, f: string, col: string, align: CanvasTextAlign = 'left') => {
    g.font = f; g.fillStyle = col; g.textAlign = align; g.fillText(t, x, y);
  };
  const clip = (t: string, max: number, f: string) => { g.font = f; let s = t; while (s.length > 1 && g.measureText(s).width > max) s = s.slice(0, -2); return s === t ? t : s + '…'; };

  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#111827'; g.fillRect(0, 0, W, 76);
  const grad = g.createLinearGradient(0, 0, W, 0); grad.addColorStop(0, '#F97316'); grad.addColorStop(1, '#EC4899');
  g.fillStyle = grad; g.fillRect(0, 76, W, 4);
  text('NAYA · Onboarding progress', 32, 36, font(800, 20), '#FFFFFF');
  const dateStr = new Date(r.generated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  text(`${dateStr} · ${r.cohort}${r.filter ? ` · “${r.filter}”` : ''}`, 32, 60, font(400, 13), '#D1D5DB');

  const stats: [string, string][] = [['Analysts', String(r.total)], ['Average complete', `${r.average_pct}%`], ['On track', String(r.counts.on_track)], ['Stalled', String(r.counts.stalled)], ['Blocked', String(r.counts.blocked)], ['Complete', String(r.counts.complete)]];
  const sw = (W - 64 - 5 * 10) / 6;
  stats.forEach(([label, v], i) => {
    const x = 32 + i * (sw + 10);
    g.fillStyle = '#F9FAFB'; g.beginPath(); g.roundRect(x, 104, sw, 76, 10); g.fill();
    text(v, x + sw / 2, 144, font(800, 24), '#1E3A5F', 'center');
    text(label, x + sw / 2, 166, font(500, 11), '#6B7280', 'center');
  });

  const cols = [32, 300, 420, 540, 640];
  ['PERSON', 'PHASE', 'STATUS', 'PROGRESS', 'NEXT REQUIRED STEP'].forEach((h, i) => text(h, cols[i], 228, font(700, 10.5), '#9CA3AF'));
  const statusCol: Record<string, string> = { Blocked: '#B91C1C', Complete: '#047857', Stalled: '#C2410C', 'On track': '#1E3A5F' };
  r.people.forEach((p, i) => {
    const y = top + i * rowH;
    g.fillStyle = '#F3F4F6'; g.fillRect(32, y - 6, W - 64, 1);
    text(clip(p.name, 250, font(700, 13)), cols[0], y + 16, font(700, 13), '#111827');
    text(p.journey_label, cols[0], y + 32, font(400, 11), '#6B7280');
    text(p.current_phase, cols[1], y + 22, font(400, 12.5), '#1F2937');
    text(p.status_label, cols[2], y + 22, font(700, 12), statusCol[p.status_label] || '#1F2937');
    g.fillStyle = '#E5E7EB'; g.fillRect(cols[3], y + 26, 80, 5);
    g.fillStyle = grad; g.fillRect(cols[3], y + 26, (80 * p.progress_pct) / 100, 5);
    text(`${p.progress_pct}%`, cols[3], y + 18, font(700, 12), '#1E3A5F');
    text(clip(p.next_action || '—', W - 32 - cols[4], font(400, 12.5)), cols[4], y + 22, font(400, 12.5), '#1F2937');
  });
  if (r.people.length === 0) text('No analysts in this view.', 32, top + 22, font(400, 13), '#6B7280');

  let y = top + Math.max(1, r.people.length) * rowH + 20;
  if (r.attention.length) {
    text('NEEDS ATTENTION', 32, y + 10, font(700, 10.5), '#B91C1C');
    r.attention.forEach((a, i) => text(clip(`${a.name} — ${a.reason}`, W - 64, font(400, 12.5)), 32, y + 36 + i * 26, font(400, 12.5), '#1F2937'));
    y += 40 + r.attention.length * 26;
  }
  text('Internal · contains employee onboarding information · do not forward outside NIIT', W / 2, H - 22, font(400, 11), '#9CA3AF', 'center');

  const a = document.createElement('a');
  a.download = `naya-progress-${new Date(r.generated_at).toISOString().slice(0, 10)}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
}
