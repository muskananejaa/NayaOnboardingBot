# Connected practice: a NAYA prototype

**Status:** prototype on the branch `lab-connected-practice`, at `/lab`. It never runs in
production, uses fictional data, and saves nothing to the NAYA database.

## 1. What NAYA is today (checked in the code, 8 Dec 2026)

| Works and is tested | Hardcoded to analysts | Proposed only, not built |
|---|---|---|
| Conversational analyst journey: 6 phases, 24 tasks, 12 required | Task list in `public/index.html`, mirrored in `lib/journey.ts` | Any pre-sales journey |
| Buddy and Coach, contacts, coffee connects, Manual of Me | Entry/Lateral is the only role choice | Feedback or readiness evidence |
| Progress sync, blockers, snapshot, admin dashboard, Share progress | Dashboard, report and card logic assume one task list | Role-based configuration |
| 22 tests, type check and build pass | | |

The Practice Room today (task M9) is a list of 5 recordings plus a calendar of upcoming
sessions. It's self-paced and optional, and nothing connects watching a recording to doing
something with it.

## 2. The idea

Pre-sales already runs sessions, self-study and huddles. Moving the Excel plan into NAYA
would only make it look more polished. The real gap is the same in both teams: **learning is
tracked, but applying it isn't**. In the pre-sales plan the "RAG status of the understanding"
column is empty. In the analyst journey, a Practice Room recording ends when it's watched.

The mechanism is one reusable shape, with different content for each role:

**Learn** (an existing session or recording) → **try it** (a short fictional scenario) →
**bring it** (to the huddle or coach conversation that already happens) → **feedback** (one
state and one line from the reviewer) → **next step**.

| | Analyst | Pre-sales |
|---|---|---|
| Source | Practice Room Session 6: RTIO Portfolio Optimisation (the real recording link) | Plan activity 3: sample RFIs and EOIs (Parshi, Week 2) |
| Try it | Retain, refresh or retire 4 fictional courses | Response checklist for a fictional RFI excerpt |
| Discussed in | Next coach conversation | Next huddle (the plan's existing present-back) |
| Not available yet | "What good looks like" (coaches or Bhawna to confirm) | Links to the sample RFIs/EOIs and bid tracker; criteria (Parshi or Megha to confirm) |

**Three views:**
- **Joiner:** one guided flow, each step opening in turn.
- **Reviewer:** one click and one line, no scoring.
- **Manager:** learning, practice and feedback shown as separate facts with the next useful
  step. For example: "learning complete · needs help with deadlines and page limits · focus
  the next huddle on that".

**Deliberately left out:** scores, percentages for readiness, automatic judgements, AI,
uploads, a new LMS, and any change to the live analyst journey.

## 3. Value: hypotheses only, and how to test them

| Capability | Expected change | Potential value | How to check (pilot) |
|---|---|---|---|
| Practice step after a session | Joiner applies the learning before live work | Gaps found earlier, less rework | Corrections needed on the first real RFI checklist, with vs without |
| Bring-to-huddle prompt | Joiner arrives with a specific output and question | Shorter, more focused huddles | Ask the SME: was the huddle more useful? (yes/no, plus one line) |
| One-line reviewer feedback | Support targets one named gap | Better use of SME time | Minutes the SME spends per joiner per week |
| Manager view of feedback | Manager acts on a specific need | Earlier independent work | Days to first live task done without rework |
| Resources linked in context | Less hunting for files | Fewer "where is…?" questions | Count of those questions in week 2 |

**Pilot:** the next 1–2 pre-sales joiners plus 2–3 analysts, for 3 weeks. Compare against the
last joiner's experience as the baseline. No ROI figures until there is data.

**Honest check on cost:** pre-sales hires few people. Onboarding alone probably doesn't justify
a separate pre-sales build. The case is stronger if the same mechanism serves analyst
development, people moving between practices, and preparing for unfamiliar assignments. That
is what the pilot should test.

## 4. Recommendation

1. Show `/lab` to Sharmala and Megha (pre-sales flow) and to Bhawna (analyst flow). Ask
   one question: *would you use the reviewer step in your existing huddle?*
2. If yes, get the missing links and the "what good looks like" wording, then run the pilot.
3. Build the role-based engine (§5) only if the pilot shows the step changes something.
   Until then, keep the live analyst app unchanged and keep it separate from the company
   hosting move.

## 5. Future architecture (only if the pilot justifies it)

- **One journey definition per role** (JSON or TypeScript): `journey_id`, phases, activities
  with stable IDs, required/self-paced, owner, resources, and an optional `practice` block
  shaped like `lib/practice.ts`.
- **Shared core:** Day 1, compliance, Buddy and Coach, and contacts, referenced by ID rather
  than copied.
- **Records:** add `journey_id` (defaulting to `analyst`, so existing records are unchanged)
  and `practice: { [id]: { answers, feedback } }`.
- **Dashboard and report:** read the task list for each record's journey instead of a single
  list.
- **Access:** reviewers need their own sign-in (company SSO). One shared admin password isn't
  enough for SME feedback.
- **Content:** a named owner per journey, changes through pull requests, and a version in each
  definition.

## 6. What was tested

- 22 tests pass: the 18 existing tests plus 4 new ones:
  - `/lab` returns 404 in production;
  - prototype links match the analyst journey;
  - learning progress and feedback are never merged;
  - storage isolation on non-Vercel hosts.
- Type check and production build pass. The analyst page (`public/index.html`) is unchanged.
- In the browser: joiner flow (pre-sales), reviewer feedback, manager view, phone width.
- **Not tested:**
  - the analyst practice flow end to end (only its content and links);
  - use by real people;
  - anything stored on a server, because there's none by design.
