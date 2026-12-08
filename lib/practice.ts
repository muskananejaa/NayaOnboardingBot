// Connected practice — PROTOTYPE (see LAB.md).
//
// One reusable shape for "learn → apply → discuss → feedback → next step",
// filled with two pieces of content: an existing analyst Practice Room session
// and the existing pre-sales RFI/EOI activity. The content is configuration;
// the mechanism is the same for every role.
//
// Anything not verified in a source document is marked `pending` and shown
// to the user as "To confirm with …". Scenario material is fictional.

export type Resource = { label: string; url?: string; pending?: string };

export type Practice = {
  id: string;
  role: string;
  title: string;
  source: string;            // where the activity already exists today
  why: string;               // why it matters to the role (one sentence)
  owner: string;             // existing session owner / reviewer
  discussWith: string;       // the existing forum the output is brought to
  learn: Resource[];
  scenario: { intro: string; body: string[]; fictional: true };
  apply: { prompt: string; fields: { id: string; label: string; hint: string }[] };
  bring: string[];           // what to take to the huddle / coach conversation
  goodLooksLike: { text: string; pending?: string };
};

// Reviewer states. Provisional — wording to be approved by each function.
export const FEEDBACK_STATES = [
  { id: 'not_reviewed', label: 'Not yet reviewed', next: 'Bring your output to the next huddle or coach conversation.' },
  { id: 'needs_support', label: 'Needs support', next: 'Focus the next session on the area your reviewer noted, then try again.' },
  { id: 'demonstrated', label: 'Demonstrated', next: 'Apply it on a live activity with your reviewer nearby.' },
  { id: 'supervised', label: 'Ready for supervised application', next: 'Take part in the next live activity, with a reviewer checking the result.' },
] as const;
export type FeedbackState = typeof FEEDBACK_STATES[number]['id'];
export const stateInfo = (id: FeedbackState) => FEEDBACK_STATES.find(s => s.id === id)!;

// Taken from public/index.html (task M9, LINKS.prSession6).
const PR_SESSION_6 = 'https://niit.sharepoint.com/sites/ConsultingProjects-AnalystDevelopment/Shared%20Documents/Analyst%20Development/The%20Practice%20Room/Session%206%20Rio%20Tinto%20Iron%20Ore%20Portfolio%20Optimisation/Practice%20Room%20Session%206%20%20RTIO%20Portfolio%20Optimisation-20251212_150718-Meeting%20Recording.mp4';

export const PRACTICES: Practice[] = [
  {
    id: 'analyst-portfolio',
    role: 'CAS Analyst',
    title: 'Portfolio optimisation: retain, refresh or retire',
    source: 'Analyst journey · Month 1 · Practice Room Session 6',
    why: 'Clients ask analysts to judge which learning to keep. Trying it on a small catalogue first makes the recording stick, and gives your coach something concrete to react to.',
    owner: 'Your Coach',
    discussWith: 'your next coach conversation',
    learn: [
      { label: 'Practice Room Session 6: RTIO Portfolio Optimisation (recording)', url: PR_SESSION_6 },
    ],
    scenario: {
      intro: 'A fictional client is moving to a new learning platform and wants a smaller catalogue.',
      body: [
        'Safety induction (2019): taken by every new starter; content still accurate.',
        'Advanced spreadsheet skills (2016): few enrolments; tool version is out of date.',
        'Leading remote teams (2021): popular; examples refer to pandemic-era policies.',
        'Legacy ERP basics (2014): the ERP system is being switched off next year.',
      ],
      fictional: true,
    },
    apply: {
      prompt: 'For each course, say retain, refresh or retire, and why.',
      fields: [
        { id: 'decisions', label: 'Your recommendation', hint: 'One line per course is enough.' },
        { id: 'missing', label: 'What would you want to know before deciding?', hint: 'Data you would ask the client for.' },
      ],
    },
    bring: ['Your recommendation', 'The one decision you were least sure about'],
    goodLooksLike: { text: 'Decisions based on relevance and use, with the data you would need named.', pending: 'Coaches / Bhawna' },
  },
  {
    id: 'presales-rfi',
    role: 'Pre-sales',
    title: 'Sample RFIs and EOIs: your own response checklist',
    source: 'Pre-sales onboarding plan · Activity 3 · Week 2',
    why: 'Before you work on a live bid, practise turning an RFI into a checklist of what is asked, what is missing and what we can reuse. That is the habit the walkthrough is teaching.',
    owner: 'Parshi',
    discussWith: 'the next huddle',
    learn: [
      { label: 'Walkthrough of sample RFIs and EOIs (two sessions with Parshi)' },
      { label: 'Approved sample RFIs and EOIs', pending: 'Pre-sales: link needed' },
      { label: 'Recent RFIs in the bid tracker', pending: 'Pre-sales: link and access needed' },
    ],
    scenario: {
      intro: 'A fictional RFI excerpt from "Northwind Utilities" (not a real client).',
      body: [
        'Describe your experience delivering compliance training to field engineers.',
        'Provide two case studies from the last three years.',
        'State your approach to learner analytics and reporting.',
        'Responses due in 10 working days. Maximum 6 pages.',
      ],
      fictional: true,
    },
    apply: {
      prompt: 'Build your response checklist.',
      fields: [
        { id: 'asked', label: 'What is being asked', hint: 'One line per requirement.' },
        { id: 'missing', label: 'What is unclear or missing', hint: 'Questions to raise with the bid manager.' },
        { id: 'reuse', label: 'Where you would look for existing content', hint: 'For example, which boilerplate.' },
      ],
    },
    bring: ['Your checklist', 'One thing you understood', 'One question for the huddle'],
    goodLooksLike: { text: 'Every requirement captured, gaps raised as questions, likely boilerplate named.', pending: 'Parshi / Megha' },
  },
];

export type Attempt = {
  person: string;
  practiceId: string;
  answers: Record<string, string>;
  submittedAt: number;
  feedback?: { state: FeedbackState; note: string; by: string; at: number };
};

// Clearly fictional people for the demo only.
export const DEMO_PEOPLE = [
  { name: 'Demo · Riya (pre-sales)', practiceId: 'presales-rfi', activitiesPct: 100 },
  { name: 'Demo · Arjun (analyst)', practiceId: 'analyst-portfolio', activitiesPct: 58 },
];

export const DEMO_ATTEMPTS: Attempt[] = [
  {
    person: 'Demo · Riya (pre-sales)', practiceId: 'presales-rfi', submittedAt: Date.UTC(2026, 11, 2),
    answers: { asked: 'Experience, 2 case studies, analytics approach', missing: '—', reuse: 'Compliance boilerplate 2024' },
    feedback: { state: 'needs_support', note: 'Missed that the page limit and deadline shape the response; no questions raised.', by: 'Demo reviewer', at: Date.UTC(2026, 11, 3) },
  },
];

/** What the manager sees: separate facts, never one score. */
export function readinessSummary(activitiesPct: number, attempt?: Attempt) {
  const state: FeedbackState = attempt?.feedback?.state ?? 'not_reviewed';
  return {
    learning: activitiesPct >= 100 ? 'Learning activities complete' : `Learning activities ${activitiesPct}% complete`,
    applied: attempt ? 'Practice attempted' : 'Not attempted yet',
    feedback: attempt ? stateInfo(state).label : '—',
    supportNote: attempt?.feedback?.note || '',
    next: attempt ? stateInfo(state).next : 'Start the practice activity.',
  };
}
