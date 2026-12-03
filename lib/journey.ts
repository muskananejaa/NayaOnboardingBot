// Server-side view of the analyst journey, used by the dashboard, snapshot
// and progress report. The analyst experience itself (public/index.html)
// owns the content; this mirrors its ids, titles, phases and required flags.
// tests/journey.test.ts fails if the two ever drift apart, so edit
// public/index.html first and then update this list to match.

export type Phase = 'PH0' | 'PH1' | 'PH2' | 'PH3' | 'PH4' | 'PH5';

export const PHASE_ORDER: Phase[] = ['PH0', 'PH1', 'PH2', 'PH3', 'PH4', 'PH5'];
export const PHASE_LABELS: Record<Phase, string> = {
  PH0: 'Day 1', PH1: 'Week 1', PH2: 'Week 2', PH3: 'Month 1', PH4: 'Month 2', PH5: 'Month 3',
};

type Task = { id: string; title: string; phase: Phase; required: boolean };

export const TASKS: Task[] = [
  { id: 'DA1', phase: 'PH0', required: true, title: 'Meet Buddy & Coach' },
  { id: 'DA2', phase: 'PH0', required: true, title: 'Start This Checklist' },
  { id: 'DA3', phase: 'PH0', required: true, title: 'Intro Email to CAS Team' },
  { id: 'W1', phase: 'PH1', required: true, title: 'Verify Teams & SharePoint Access' },
  { id: 'W2', phase: 'PH1', required: false, title: 'Start Coffee-Connects' },
  { id: 'W3', phase: 'PH1', required: true, title: 'Create Your Manual of Me' },
  { id: 'X1', phase: 'PH2', required: true, title: 'Role Deep-Dive with Coach' },
  { id: 'X2', phase: 'PH2', required: true, title: 'Complete Mandatory / Compliance Trainings' },
  { id: 'X3', phase: 'PH2', required: false, title: 'Brush Up Your Excel Skills' },
  { id: 'M1', phase: 'PH3', required: true, title: 'Weekly Connects with Buddy & Coach' },
  { id: 'M2', phase: 'PH3', required: false, title: 'Company Overview' },
  { id: 'M3', phase: 'PH3', required: false, title: 'Coach Connects + Skill Ramp' },
  { id: 'M4', phase: 'PH3', required: true, title: 'Symphony Access' },
  { id: 'M5', phase: 'PH3', required: false, title: 'NIIT Service Lines & Storefront Recordings' },
  { id: 'M6', phase: 'PH3', required: false, title: 'Read: The Pyramid Principle' },
  { id: 'M7', phase: 'PH3', required: false, title: 'Explore the Learning Hub' },
  { id: 'M8', phase: 'PH3', required: false, title: 'Understand the Operating Model' },
  { id: 'M9', phase: 'PH3', required: false, title: 'Analyst Development: Practice Room Sessions' },
  { id: 'S1', phase: 'PH4', required: false, title: 'Weekly Connects (Continued)' },
  { id: 'S2', phase: 'PH4', required: true, title: 'Join Internal Project or Shadow' },
  { id: 'S3', phase: 'PH4', required: false, title: 'Keep Casual Connects' },
  { id: 'S4', phase: 'PH4', required: true, title: 'Balanced Scorecard Discussion' },
  { id: 'T1', phase: 'PH5', required: false, title: 'Weekly Connects (Continued)' },
  { id: 'T2', phase: 'PH5', required: true, title: 'Request Performance Feedback' },
];

const TASK_BY_ID: Record<string, Task> = Object.fromEntries(TASKS.map(t => [t.id, t]));
const REQUIRED_IDS = TASKS.filter(t => t.required).map(t => t.id);

export function taskTitle(id: string): string {
  return TASK_BY_ID[id]?.title ?? id;
}

/** Progress as the analyst sees it: overall % counts required tasks only. */
export function derive(u: any) {
  const ts = u.task_states || {};
  const done = REQUIRED_IDS.filter(id => ts[id] === 'COMPLETE');
  const blocked = TASKS.filter(t => ts[t.id] === 'BLOCKED').map(t => t.id);
  const requiredPct = Math.round((done.length / REQUIRED_IDS.length) * 100);
  const complete = u.phase === 'PH5' && done.length === REQUIRED_IDS.length;
  const daysSinceActivity = u.last_saved ? Math.floor((Date.now() - u.last_saved) / 86400000) : null;
  const stalled = !complete && daysSinceActivity !== null && daysSinceActivity >= 5;
  const nextRequired = complete ? null : REQUIRED_IDS.find(id => ts[id] !== 'COMPLETE') ?? null;
  return { requiredPct, complete, blocked, stalled, daysSinceActivity, nextRequired };
}
