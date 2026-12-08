# NAYA for pre-sales: preview

**Principle:** improve the human process that already exists; don't build a parallel one.
Branch `lab-connected-practice`. Not merged; production is unchanged.

## How it works

- **Preview builds only.** New visitors are asked "Which team are you joining?".
  - **Consulting & Advisory** leads to the existing analyst journey, unchanged.
  - **Pre-sales** leads to the same chat, sidebar and progress, with the pre-sales plan.
- **Existing users** go straight to their own journey and are never asked again.
- **Where the pre-sales journey lives:** `lib/journeys/presales.js`. `pages/index.tsx` adds
  it to the page only when the build isn't production.
  - The only analyst-page change is that the journey lists can be swapped (`let` instead of
    `const`).
  - Analyst task IDs, data and server sync are unchanged.
- **Pre-sales progress stays in the browser.** Nothing is sent to the NAYA database, so the
  dashboard is unaffected.
- **Analysts:** four optional "Try it" lines on the Practice Room recordings (task M9).

## The pre-sales journey

**Source:** the onboarding plan (Excel, 2 July 2025), all 8 activities, with relative weeks
instead of dates.

| Phase | Activities |
|---|---|
| **Before you start** (shared NIIT foundation) | Company overview decks; compliance training |
| **Week 1** | 1. NIIT MTS overview (Sharmala) · 7. Communication across NIIT MTS (Sharmala) · 2. Sales and pre-sales process (Megha) |
| **Week 2** | 3. Sample RFIs and EOIs (Parshi) · 4. Boilerplate search (Aayushi) · 6. SharePoint and bid trackers (Ritika) |
| **Week 3 and ongoing** | 5. Boilerplate use and creation (Parshi and Megha) · 8. Practice-wise overview (Megha) |

**Each activity shows:**
- the plan reference, coordinator and format;
- what it covers, including the self-study;
- the resources;
- the existing assignment.

Help is offered only where it fits:
- how to prepare;
- a huddle note template;
- who to ask;
- a message to draft to the coordinator;
- what to do without access.

**Nothing is locked**, because the plan's activities overlap. Any activity can be reopened
later, for example before a live RFI.

**Not included:**
- Buddy and Coach;
- CAS channels, contacts, Symphony and Practice Rooms;
- feedback, scoring or submissions.

## To confirm with pre-sales

**Links** (the plan has only one, the NIIT website):
- MTS Comprehensive Deck
- Org structure and account names; reference and SharePoint audit files
- Process deck, templates and samples
- Sample RFIs and EOIs; the bid tracker
- Boilerplate library
- Bid SharePoint site
- Starter decks (Google Drive); sample proposals folder

**Decisions:**
1. Which of these joiners can access, and who grants access. A link alone doesn't give access.
2. Which boilerplates are current.
3. What "Bluetooth access" in activity 1 refers to.
4. Whether all 8 activities are required. They're all marked required here, following the
   scope draft.
5. Whether the company overview decks and compliance training apply, and whether the
   overview decks overlap with the MTS deck.
6. Whether coordinators' email addresses can be shown, so "Message …" fills in the address.
7. **The main question:** does this help a joiner compared with the Excel plan? That means
   ask the next joiner, not just the team.

## Tested (8 Dec 2026)

- 23 tests pass. They check that:
  - production serves the analyst page byte-for-byte unchanged;
  - all 8 plan activities are present;
  - no invented links;
  - the Practice Room lines appear only on task M9.
- Type check and build pass.
- In the browser:
  - **Analyst path:** 24 tasks and the same welcome.
  - **Pre-sales path:**
    - welcome;
    - an activity and its help;
    - the draft message;
    - completing an activity, which persists after reload;
    - a returning user lands back in pre-sales;
    - no requests to the NAYA server;
    - phone and desktop layouts.
- **Not tested:** real joiners, and the real links (none exist yet).
