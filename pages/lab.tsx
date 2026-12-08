// PROTOTYPE — connected practice (see LAB.md). Not available in production.
// Everything here runs in the browser with fictional data; nothing is sent to
// the NAYA API or database.
import React, { useEffect, useMemo, useState } from 'react';
import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import NayaHeader from '../components/NayaHeader';
import { isProductionEnv } from '../lib/store';
import {
  PRACTICES, FEEDBACK_STATES, DEMO_ATTEMPTS, DEMO_PEOPLE, readinessSummary, stateInfo,
  type Attempt, type FeedbackState, type Practice,
} from '../lib/practice';

export const getServerSideProps: GetServerSideProps = async () =>
  isProductionEnv() ? { notFound: true } : { props: {} };

const KEY = 'naya-lab-v1';
const ME = 'You (demo)';
type View = 'joiner' | 'reviewer' | 'manager';

function load(): Attempt[] {
  try { const v = localStorage.getItem(KEY); if (v) return JSON.parse(v); } catch {}
  return DEMO_ATTEMPTS;
}

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="lab-bubble">
      <div className="lab-avatar" aria-hidden>N</div>
      <div className="lab-bubble-text">{children}</div>
    </div>
  );
}

function Resource({ r }: { r: Practice['learn'][number] }) {
  if (r.url) return <a className="lab-res" href={r.url} target="_blank" rel="noreferrer">{r.label} ↗</a>;
  return (
    <div className="lab-res lab-res-static">
      {r.label}{r.pending && <span className="lab-pending">{r.pending}</span>}
    </div>
  );
}

function Joiner({ attempts, save }: { attempts: Attempt[]; save: (a: Attempt[]) => void }) {
  const [pid, setPid] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const p = PRACTICES.find(x => x.id === pid);
  const mine = attempts.find(a => a.person === ME && a.practiceId === pid);

  useEffect(() => {
    setAnswers(mine?.answers || {});
    setStep(mine ? 3 : 0);
  }, [pid]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) {
    return (
      <>
        <Bubble>Here are two practice activities built on things that already exist in NAYA and in the pre-sales plan. Pick one.</Bubble>
        <div className="lab-list">
          {PRACTICES.map(x => (
            <button key={x.id} className="lab-pick" onClick={() => setPid(x.id)}>
              <span className="lab-kicker">{x.role}</span>
              <span className="lab-pick-title">{x.title}</span>
              <span className="lab-muted">{x.source}</span>
            </button>
          ))}
        </div>
      </>
    );
  }

  const filled = p.apply.fields.every(f => (answers[f.id] || '').trim());
  const submit = () => {
    const rest = attempts.filter(a => !(a.person === ME && a.practiceId === p.id));
    save([...rest, { person: ME, practiceId: p.id, answers, submittedAt: Date.now() }]);
    setStep(3);
  };
  const steps = ['Learn', 'Try it', `Bring it to ${p.discussWith}`, 'Feedback'];

  return (
    <>
      <button className="naya-link" onClick={() => setPid(null)}>← All practice activities</button>
      <div className="lab-kicker" style={{ marginTop: 12 }}>{p.source}</div>
      <h1 className="lab-h1">{p.title}</h1>
      <Bubble>{p.why}</Bubble>

      <ol className="lab-steps">
        {steps.map((s, i) => (
          <li key={s} className={`lab-step ${i === step ? 'is-open' : ''} ${i < step ? 'is-done' : ''}`}>
            <button className="lab-step-head" onClick={() => (i <= step || (i === 3 && mine)) && setStep(i)} aria-expanded={i === step}>
              <span className="lab-step-n">{i < step ? '✓' : i + 1}</span>{s}
            </button>
            {i === step && (
              <div className="lab-step-body">
                {i === 0 && (<>
                  {p.learn.map(r => <Resource key={r.label} r={r} />)}
                  <button className="naya-btn naya-btn-primary" onClick={() => setStep(1)}>I’ve done this, let’s try it</button>
                </>)}

                {i === 1 && (<>
                  <div className="lab-scenario">
                    <div className="lab-kicker">Fictional scenario</div>
                    <p>{p.scenario.intro}</p>
                    <ul>{p.scenario.body.map(b => <li key={b}>{b}</li>)}</ul>
                  </div>
                  <p className="lab-prompt">{p.apply.prompt}</p>
                  {p.apply.fields.map(f => (
                    <label key={f.id} className="lab-field">
                      <span className="naya-label">{f.label}</span>
                      <textarea className="naya-input" rows={3} value={answers[f.id] || ''}
                        onChange={e => setAnswers({ ...answers, [f.id]: e.target.value })} />
                      <span className="naya-hint">{f.hint}</span>
                    </label>
                  ))}
                  <p className="lab-muted">What good looks like: {p.goodLooksLike.text}
                    {p.goodLooksLike.pending && <span className="lab-pending">To confirm with {p.goodLooksLike.pending}</span>}</p>
                  <button className="naya-btn naya-btn-primary" disabled={!filled} onClick={() => setStep(2)}>Continue</button>
                </>)}

                {i === 2 && (<>
                  <p>Take this to {p.discussWith} with {p.owner}. NAYA doesn’t replace that conversation; it makes sure you arrive with something to discuss.</p>
                  <ul className="lab-bring">{p.bring.map(b => <li key={b}>{b}</li>)}</ul>
                  <button className="naya-btn naya-btn-primary" onClick={submit}>Share with {p.owner}</button>
                </>)}

                {i === 3 && (mine?.feedback ? (<>
                  <div className="lab-state">{stateInfo(mine.feedback.state).label}</div>
                  {mine.feedback.note && <p>“{mine.feedback.note}”, {mine.feedback.by}</p>}
                  <Bubble><b>Next:</b> {stateInfo(mine.feedback.state).next}</Bubble>
                </>) : (
                  <Bubble>Shared. {p.owner} will add a short note after {p.discussWith}. <b>Next:</b> {stateInfo('not_reviewed').next}</Bubble>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

function Reviewer({ attempts, save }: { attempts: Attempt[]; save: (a: Attempt[]) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const [state, setState] = useState<FeedbackState>('needs_support');
  const [note, setNote] = useState('');
  return (
    <>
      <Bubble>After the huddle or coach conversation, record what you saw in one click and one line. No scores.</Bubble>
      {attempts.length === 0 && <p className="lab-muted">Nothing shared yet.</p>}
      <div className="lab-list">
        {attempts.map((a, idx) => {
          const p = PRACTICES.find(x => x.id === a.practiceId)!;
          const isOpen = open === idx;
          return (
            <div key={idx} className="lab-row">
              <button className="lab-row-head" onClick={() => { setOpen(isOpen ? null : idx); setState(a.feedback?.state || 'needs_support'); setNote(a.feedback?.note || ''); }}>
                <span><b>{a.person}</b><span className="lab-muted"> · {p.title}</span></span>
                <span className="lab-tag">{a.feedback ? stateInfo(a.feedback.state).label : 'Not yet reviewed'}</span>
              </button>
              {isOpen && (
                <div className="lab-row-body">
                  {p.apply.fields.map(f => (
                    <div key={f.id} className="lab-answer"><span className="naya-label">{f.label}</span>{a.answers[f.id] || '—'}</div>
                  ))}
                  <div className="lab-seg" role="radiogroup" aria-label="Feedback">
                    {FEEDBACK_STATES.filter(s => s.id !== 'not_reviewed').map(s => (
                      <button key={s.id} role="radio" aria-checked={state === s.id} className={state === s.id ? 'on' : ''} onClick={() => setState(s.id)}>{s.label}</button>
                    ))}
                  </div>
                  <input className="naya-input" placeholder="One line: what to focus on next" value={note} onChange={e => setNote(e.target.value)} />
                  <button className="naya-btn naya-btn-primary" style={{ marginTop: 10 }} onClick={() => {
                    const next = attempts.slice();
                    next[idx] = { ...a, feedback: { state, note: note.trim(), by: 'Demo reviewer', at: Date.now() } };
                    save(next); setOpen(null);
                  }}>Save</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="lab-muted" style={{ marginTop: 16 }}>Feedback states are provisional; each function approves its own wording.</p>
    </>
  );
}

function Manager({ attempts }: { attempts: Attempt[] }) {
  const people = [...DEMO_PEOPLE, ...(attempts.some(a => a.person === ME) ? [{ name: ME, practiceId: attempts.find(a => a.person === ME)!.practiceId, activitiesPct: 100 }] : [])];
  return (
    <>
      <Bubble>Activity progress and practice feedback are shown side by side, never merged into one number.</Bubble>
      <div className="lab-list">
        {people.map(pp => {
          const a = attempts.find(x => x.person === pp.name && x.practiceId === pp.practiceId);
          const p = PRACTICES.find(x => x.id === pp.practiceId)!;
          const r = readinessSummary(pp.activitiesPct, a);
          return (
            <div key={pp.name} className="lab-person">
              <div><b>{pp.name}</b> <span className="lab-muted">· {p.title}</span></div>
              <dl className="lab-facts">
                <dt>Learning</dt><dd>{r.learning}</dd>
                <dt>Practice</dt><dd>{r.applied}</dd>
                <dt>Feedback</dt><dd>{r.feedback}</dd>
              </dl>
              {r.supportNote && <p className="lab-support">Needs help with: {r.supportNote}</p>}
              <p className="lab-next"><b>Useful next step:</b> {r.next}</p>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function Lab() {
  const [view, setView] = useState<View>('joiner');
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  useEffect(() => { setAttempts(load()); }, []);
  const save = (a: Attempt[]) => { setAttempts(a); try { localStorage.setItem(KEY, JSON.stringify(a)); } catch {} };
  const views = useMemo(() => [['joiner', 'Joiner'], ['reviewer', 'Reviewer'], ['manager', 'Manager']] as const, []);

  return (
    <div className="naya-page">
      <Head><title>NAYA · Practice prototype</title></Head>
      <NayaHeader title="NAYA" subtitle="Connected practice" badge="Prototype" />
      <div className="lab-wrap">
        <div className="lab-banner">Prototype with fictional data. Nothing here is saved to NAYA.
          <button className="naya-link" onClick={() => { try { localStorage.removeItem(KEY); } catch {} setAttempts(DEMO_ATTEMPTS); }}>Reset demo</button>
        </div>
        <div className="lab-seg lab-views" role="tablist" aria-label="Viewing as">
          {views.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={view === id} className={view === id ? 'on' : ''} onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
        {view === 'joiner' && <Joiner attempts={attempts} save={save} />}
        {view === 'reviewer' && <Reviewer attempts={attempts} save={save} />}
        {view === 'manager' && <Manager attempts={attempts} />}
      </div>
    </div>
  );
}
