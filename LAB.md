# Helping joiners apply what they learn: a small NAYA change

**Principle:** improve the human process that already exists; don't add a digital one alongside it.
Branch `lab-connected-practice`. Not merged.

## What changed

**Analysts (live journey, text only):**
- Four Practice Room recordings in task M9 each get one optional "Try it" line.
- One closing line suggests bringing the answer to the weekly catch-up with the Coach, which
  is already task S1.
- No tracking, no new buttons, no effect on progress.

**Pre-sales (preview only, `/preview/presales`, not served in production):**
Activity 3 of the pre-sales plan, sample RFIs and EOIs, shown in NAYA's chat style. It shows:
- the session and who runs it;
- the resources, with "link to be added" where the plan has none;
- a 15-minute optional exercise;
- a two-line huddle note to copy;
- a button that drafts a question to Parshi.

Nothing is saved or submitted.

## What it improves

The plan already asks joiners to "present own understanding … and questions in huddle". Today:
- **The resources aren't linked.** The plan has only 2 links.
- **There's no guidance on how to prepare.**
- **There's no obvious way to ask the session owner a question.**

The change puts those three in one place. It asks nothing new of SMEs or managers.

## Removed after review

These were all in the first prototype. They're deferred until someone shows a need for them:
- the reviewer screen;
- the feedback and readiness states;
- the manager readiness view;
- submitted answers.

## Still to validate

The open question is whether joiners arrive underprepared for present-backs. Ask Sharmala
directly. If not, linking the resources is the whole improvement.

## Tested

- 21 tests pass. That includes 2 new ones: the preview is hidden in production, and the
  "Try it" lines appear only on M9.
- Type check and build pass.
- In the browser:
  - the pre-sales flow works;
  - all four "Try it" lines render on M9.
- Not tested: use by real joiners.
