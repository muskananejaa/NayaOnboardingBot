import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/router';
import { useAdminGuard } from '../lib/useAdminGuard';
import { analystToCard, timeSince } from '../lib/people';
import type { PersonCard } from '../lib/people';
import NayaHeader from '../components/NayaHeader';
import ShareProgress from '../components/ShareProgress';

export default function Dashboard() {
  const { ephemeral } = useAdminGuard();
  const router = useRouter();
  const [people, setPeople] = useState<PersonCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [joinerCopied, setJoinerCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const usersRes = await fetch('/api/users');
      if (usersRes.status === 401) { router.replace('/login?next=/dashboard'); return; }
      if (!usersRes.ok) throw new Error('bad status');
      const usersData = await usersRes.json();
      const cards: PersonCard[] = (usersData.users || []).map(analystToCard);
      cards.sort((a, b) => b.last_activity - a.last_activity);
      setPeople(cards);
    } catch {
      setError('We couldn’t load the People list.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => people.filter(p =>
    !search || `${p.name} ${p.email}`.toLowerCase().includes(search.toLowerCase())), [people, search]);

  const copyJoiner = async () => {
    try { await navigator.clipboard.writeText(`${window.location.origin}/`); setJoinerCopied(true); setTimeout(() => setJoinerCopied(false), 2500); }
    catch { window.prompt('Copy the analyst joiner link:', `${window.location.origin}/`); }
  };

  return (
    <div className="naya-page">
      <NayaHeader title="NAYA" subtitle="NIIT CAS Onboarding" badge="Admin" />
      <div className="naya-page-body">
        {ephemeral && (
          <div className="naya-banner naya-banner-warn" role="alert">
            <b>Review environment — temporary storage.</b> This preview has no durable database connected, so anything saved here may disappear between requests.
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, margin: 0, color: 'var(--navy-dark)' }}>People</h1>
            <div style={{ fontSize: 12.5, color: 'var(--g500)', marginTop: 2 }}>Analysts onboarding with NIIT CAS — where they are and what’s next.</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="naya-btn naya-btn-secondary" onClick={() => setSharing(true)} disabled={loading || !!error}>Share progress</button>
            <button className="naya-btn naya-btn-primary" onClick={copyJoiner} title="Analysts join themselves from this link">{joinerCopied ? 'Copied ✓' : 'Copy joiner link'}</button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, margin: '18px 0 16px', flexWrap: 'wrap', alignItems: 'center' }}>
          {!loading && !error && <span style={{ fontSize: 12.5, color: 'var(--g500)' }}>{people.length} analyst{people.length === 1 ? '' : 's'}</span>}
          <input aria-label="Search by name or email" placeholder="Search name or email" value={search} onChange={e => setSearch(e.target.value)} className="naya-input naya-search" />
        </div>

        {loading && <div className="naya-card naya-empty" role="status">Loading people…</div>}
        {!loading && error && (
          <div className="naya-card naya-empty" role="alert">
            <div className="naya-error" style={{ marginBottom: 10 }}>{error}</div>
            <button className="naya-btn naya-btn-secondary" onClick={load}>Try again</button>
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <div className="naya-card naya-empty">
            {people.length === 0 ? <>No analysts yet. Share the joiner link — analysts appear here once they start.</> : <>Nobody matches “{search}”.</>}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="naya-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="naya-th" aria-hidden="true">
              <div>Person</div><div>Phase</div><div>Status</div><div>Progress</div><div>Next required step</div><div>Last active</div>
            </div>
            {filtered.map(p => (
              <button key={p.id} onClick={() => router.push(`/snapshot/${p.id}`)} className="naya-tr" aria-label={`${p.name}, ${p.journey_label}, ${p.status_label}, ${p.progress_pct}% complete`}>
                <div>
                  <div className="naya-cell-main">{p.name}</div>
                  <div className="naya-cell-sub">{p.journey_label}{p.email ? ` · ${p.email}` : ''}</div>
                </div>
                <div data-label="Phase"><div style={{ fontSize: 13, color: 'var(--g800)' }}>{p.current_phase}</div><div className="naya-cell-sub">Coach / Buddy: {p.owner}</div></div>
                <div data-label="Status"><StatusPill bucket={p.status_bucket} label={p.status_label} /></div>
                <div data-label="Progress">
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>{p.progress_pct}%</div>
                  <div className="naya-progress" aria-hidden="true"><span style={{ width: `${p.progress_pct}%` }} /></div>
                </div>
                <div className="naya-span" data-label="Next required step"><div style={{ fontSize: 13, color: 'var(--g800)' }}>{p.next_action || '—'}</div></div>
                <div data-label="Last active"><span className="naya-cell-sub">{timeSince(p.last_activity)}</span></div>
              </button>
            ))}
          </div>
        )}
      </div>
      {sharing && <ShareProgress filter={search} onClose={() => setSharing(false)} />}
    </div>
  );
}

function StatusPill({ bucket, label }: { bucket: string; label: string }) {
  const chipClass: Record<string, string> = { blocked: 'naya-chip-red', complete: 'naya-chip-teal', active: 'naya-chip-navy' };
  return <span className={`naya-chip ${chipClass[bucket] || 'naya-chip-gray'}`}>{label}</span>;
}
