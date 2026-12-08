// NAYA pre-sales journey — PREVIEW ONLY.
//
// Injected after public/index.html's own script by pages/index.tsx, and only
// when the build is NOT production. It adds a "Which team are you joining?"
// step and, if Pre-sales is chosen, swaps in the pre-sales journey below
// while reusing the analyst page's chat, sidebar and progress engine.
//
// Source: the pre-sales onboarding plan (Excel, 2 July 2025), cross-checked
// with the NAYA Pre-Sales Onboarding Scope. "pending" marks anything the
// source doesn't provide (a link, an access rule, a requirement) — those are
// for pre-sales to confirm. Nothing in this journey is sent to the server.
(function () {
  var COORDINATORS = [
    ['Sharmala', 'NIIT MTS overview; communication across NIIT MTS'],
    ['Megha', 'Sales and pre-sales process; practice-wise overview; boilerplate creation'],
    ['Parshi', 'Sample RFIs and EOIs; boilerplate use'],
    ['Aayushi', 'Boilerplate search'],
    ['Ritika', 'SharePoint, archival and bid trackers'],
  ];
  var HUDDLE = 'Present your understanding and your questions at the next huddle.';

  var J = {
    id: 'presales',
    label: 'Pre-sales',
    phases: [
      { id: 'P0', name: 'Before you start', blurb: 'Shared NIIT foundation' },
      { id: 'P1', name: 'Week 1', blurb: 'NIIT MTS, people, the bid process' },
      { id: 'P2', name: 'Week 2', blurb: 'RFIs, boilerplates, SharePoint' },
      { id: 'P3', name: 'Week 3 & ongoing', blurb: 'Live bids and practices' },
    ],
    colors: { P0: '#60A5FA', P1: '#2EC4B6', P2: '#F97316', P3: '#A78BFA' },
    tasks: [
      { id: 'F1', phase: 'P0', title: 'Company overview', kind: 'selfpaced', cadence: 'once', ref: 'Shared NIIT foundation',
        desc: 'The same company overview decks analysts use. A quick skim before Sharmala’s session is enough.',
        resources: [{ label: 'Overview deck 1', url: LINKS.ovHere1 }, { label: 'Overview deck 2', url: LINKS.ovHere2 }, { label: 'Overview deck 3', url: LINKS.ovHere3 }],
        confirm: 'Overlap with the MTS Comprehensive Deck' },
      { id: 'F2', phase: 'P0', title: 'Mandatory compliance training', kind: 'selfpaced', cadence: 'once', ref: 'Shared NIIT foundation',
        desc: 'Complete the trainings HR emails you about on iNIITian.',
        confirm: 'Which induction content is mandatory for pre-sales' },

      { id: 'PS1', phase: 'P1', title: 'NIIT MTS and its practices', kind: 'required', cadence: 'once', ref: 'Plan activity 1',
        who: 'Sharmala', format: 'One virtual session (1 hour), then self-study',
        desc: 'An overview of NIIT MTS, its practices, and the tools you’ll use: Google Drive and SharePoint. Self-study: the MTS deck and the NIIT website.',
        resources: [{ label: 'MTS Comprehensive Deck', pending: 'link needed' }, { label: 'NIIT Learning Outsourcing website', url: 'https://www.niit.com/en/learning-outsourcing/' }],
        confirm: 'The plan also lists “Bluetooth access”: which tool is meant',
        help: [{ label: 'How this fits my role', html: 'Pre-sales supports bids across these practices. As you read, note which practices you expect to see most in RFIs, and ask Sharmala.' }] },
      { id: 'PS7', phase: 'P1', title: 'Communication across NIIT MTS', kind: 'required', cadence: 'once', ref: 'Plan activity 7',
        who: 'Sharmala', format: 'One virtual session (1 hour), then self-study',
        desc: 'How NIIT MTS is organised, so you know whom to approach: the org structure, the corporate EM and Sales team, the practice structure and account names.',
        resources: [{ label: 'Updated org structure and account names', pending: 'link needed' }, { label: 'Reference files and SharePoint audit files', pending: 'link needed' }],
        assignment: HUDDLE, people: true },
      { id: 'PS2', phase: 'P1', title: 'Sales and pre-sales process', kind: 'required', cadence: 'once', ref: 'Plan activity 2',
        who: 'Megha', format: 'Two virtual sessions (1 hour each), then self-study',
        desc: 'Why and how tendering works in the training industry, the pre-sales workflow, what a bid manager does, and the divisions involved: FSO, Transition, SEPG and HR. Self-study: every part of the process deck, with its templates and samples.',
        resources: [{ label: 'Process deck, templates and samples', pending: 'link needed' }],
        assignment: HUDDLE, note: true },

      { id: 'PS3', phase: 'P2', title: 'Sample RFIs and EOIs', kind: 'required', cadence: 'once', ref: 'Plan activity 3',
        who: 'Parshi', format: 'Two virtual sessions (1 hour each) and on the job, then self-study',
        desc: 'How to read sample RFIs and EOIs, and build your own response checklist. Self-study: recent RFIs in the bid tracker.',
        resources: [{ label: 'Sample RFIs and EOIs', pending: 'link needed' }, { label: 'Recent RFIs in the bid tracker', pending: 'link and access needed' }],
        assignment: HUDDLE, note: true,
        help: [{ label: 'How to prepare (15 min)', html: 'Open one sample RFI and jot down three lists:<br>• what’s being asked<br>• what’s unclear or missing<br>• which boilerplate you’d start from<br>Bring them to the huddle. Nothing to submit.' }] },
      { id: 'PS4', phase: 'P2', title: 'Boilerplate search', kind: 'required', cadence: 'once', ref: 'Plan activity 4',
        who: 'Aayushi', format: 'Two virtual sessions (1 hour each) and on the job, then self-study',
        desc: 'Finding existing boilerplate content for a requirement. Self-study: boilerplates from 2023, 2024, 2025 and older.',
        resources: [{ label: 'Boilerplate library', pending: 'link and access needed' }],
        assignment: HUDDLE, confirm: 'Which boilerplates are current',
        help: [{ label: 'Before I reuse one', html: 'Older boilerplates may be out of date. Check with Aayushi which ones are current before you rely on one.' }] },
      { id: 'PS6', phase: 'P2', title: 'SharePoint, archival and bid trackers', kind: 'required', cadence: 'once', ref: 'Plan activity 6',
        who: 'Ritika', format: 'One virtual session (1 hour) and on the job, then self-study',
        desc: 'How bid folders are structured and archived on SharePoint, and how the bid tracker is kept up to date.',
        resources: [{ label: 'Bid SharePoint site', pending: 'link and access needed' }, { label: 'Bid tracker', pending: 'link and access needed' }],
        assignment: 'Create a bid folder and update the bid tracker in SharePoint.',
        help: [{ label: 'I don’t have access', html: 'Ask Ritika. A link alone doesn’t give you access.' }] },

      { id: 'PS5', phase: 'P3', title: 'Boilerplate use and creation', kind: 'required', cadence: 'once', ref: 'Plan activity 5',
        who: 'Parshi and Megha', format: 'Introductory session in Week 1, sessions in Week 3, then on the job',
        desc: 'Using boilerplates on a live bid, and creating new ones by shadowing. Self-study: boilerplates from 2023, 2024 and older. This continues as you join live bids.',
        resources: [{ label: 'Boilerplate library', pending: 'link and access needed' }],
        assignment: HUDDLE,
        help: [{ label: 'Working on a live bid', html: 'You’ll shadow Parshi or Megha. Ask them how drafts are reviewed before anything goes into a bid.' }] },
      { id: 'PS8', phase: 'P3', title: 'Practice-wise overview', kind: 'required', cadence: 'once', ref: 'Plan activity 8',
        who: 'Megha', format: 'One virtual session, then ongoing',
        desc: 'What each practice does, through its starter deck and recent proposals in the bid tracker. Prepare questions for the team as you go.',
        resources: [{ label: 'Starter decks: Admin, Sourcing, Tech, Delivery', pending: 'Google Drive link needed' }, { label: 'Starter decks: Content and Consulting (nice to review)', pending: 'link needed' }, { label: 'Sample proposals folder', pending: 'link and approval needed' }],
        assignment: 'Present your understanding of the starter decks and your questions at the huddle. Ongoing.' },
    ],
  };

  // ── Styles that the analyst page doesn't have yet ──
  var css = '#nav-ht-badge{white-space:nowrap;}.rc-pend{font-size:10.5px;font-weight:700;color:#92400E;background:#FEF3C7;border-radius:999px;padding:1px 8px;margin-left:6px;white-space:nowrap;}' +
    '.ps-meta{font-size:12px;color:var(--g500);margin:-2px 0 8px;}' +
    '.ps-assign{font-size:12.5px;margin-top:8px;padding-left:9px;border-left:2px solid var(--teal);}' +
    '.ps-confirm{font-size:11.5px;color:#92400E;margin-top:8px;}' +
    '.ps-who{font-size:13px;margin:6px 0 0;padding:0;list-style:none;}.ps-who li{padding:4px 0;border-top:1px solid var(--g100);}' +
    '.ps-note{font-family:inherit;font-size:13px;background:var(--g50);border-radius:8px;padding:10px 12px;margin:6px 0 0;white-space:pre-wrap;}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ── Swap the journey in ──
  function apply() {
    PHASES = J.phases.map(function (p) { return { id: p.id, name: p.name }; });
    PHASE_ORDER = PHASES.map(function (p) { return p.id; });
    TASKS_ARR = J.tasks;
    TASKS = Object.fromEntries(TASKS_ARR.map(function (t) { return [t.id, t]; }));
    TASK_ORDER = TASKS_ARR.map(function (t) { return t.id; });
    PHASE_COLORS = J.colors;
    PHASE_BLURB = Object.fromEntries(J.phases.map(function (p) { return [p.id, p.blurb]; }));
    CHANNELS = [];

    // Activities overlap in the plan, so nothing is locked.
    isPhaseUnlocked = function () { return true; };
    advancePhaseIfNeeded = function () { return false; };
    htLabel = function () { return J.label; };
    // Kept on this device only: nothing goes to the NAYA database.
    saveState = function () { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {} };

    var baseSidebar = updateSidebar;
    updateSidebar = function () {
      baseSidebar();
      document.getElementById('nav-ht-badge').textContent = J.label;
      document.querySelector('#topnav .nav-sub').textContent = 'NIIT MTS · Pre-sales';
    };
    resourcesInner = presalesResources;
    openTask = presalesTask;
    showWelcome = presalesWelcome;
    showResume = presalesResume;
    showSnapshot = presalesSnapshot;
    showChecklist = presalesChecklist;
  }

  function presalesResources(t, taskId) {
    return '<div class="rc-title">🔗 Resources</div>' + t.resources.map(function (r, i) {
      if (!r.url) return '<div class="rc-item"><div class="rc-row"><span>' + esc(r.label) + '</span><span class="rc-pend">' + esc(r.pending || 'to confirm') + '</span></div></div>';
      var key = resKey(taskId, 'r', i), done = isResDone(key);
      return '<div class="rc-item ' + (done ? 'rc-done' : '') + '"><div class="rc-row"><a href="' + r.url + '" target="_blank" rel="noreferrer">' + esc(r.label) + ' →</a>' +
        '<button class="rc-check ' + (done ? 'on' : '') + '" onclick="toggleResource(\'' + taskId + '\',\'' + key + '\')">' + (done ? '✓' : '') + '</button></div></div>';
    }).join('');
  }

  function peopleHtml() {
    return '<ul class="ps-who">' + COORDINATORS.map(function (c) { return '<li><strong>' + c[0] + '</strong> · ' + c[1] + '</li>'; }).join('') + '</ul>';
  }
  function noteText() { return 'What I understood: \nOne question I have: '; }
  function draftText(t) {
    return 'Hi ' + t.who.split(' ')[0] + ',\n\nI’m new to pre-sales and working through “' + t.title + '”. Quick question:\n\n\nThanks,\n' + S.user_name;
  }
  window.psCopy = function (id) {
    var el = document.getElementById(id); if (!el) return;
    try { navigator.clipboard.writeText(el.textContent); el.nextElementSibling.textContent = 'Copied'; } catch (e) {}
  };
  function copyBlock(text) {
    var id = 'ps-copy-' + Math.random().toString(36).slice(2);
    return '<pre class="ps-note" id="' + id + '">' + esc(text) + '</pre><button class="rc-check" style="width:auto;padding:2px 10px;margin-top:6px;" onclick="psCopy(\'' + id + '\')">Copy</button>';
  }

  function backTo(taskId) { return { label: '← Back to ' + TASKS[taskId].title, style: 'ghost', action: function () { openTask(taskId); } }; }

  function presalesTask(taskId) {
    var t = TASKS[taskId]; if (!t) return;
    currentTask = taskId;
    S.phase = t.phase;
    if (S.task_states[taskId] === 'PENDING') setTaskState(taskId, 'IN_PROGRESS');
    updateSidebar();
    freeUiIds(['res-wrap-' + taskId]);
    var meta = [t.ref, t.who ? 'Coordinator: ' + t.who : '', t.format || ''].filter(Boolean).join(' · ');
    var html = '<div class="bub-badges">' + badgeHtml(taskId) + '</div><div class="bub-task-title">' + esc(t.title) + '</div>' +
      '<div class="ps-meta">' + esc(meta) + '</div><p class="bub-p">' + esc(t.desc) + '</p>' +
      (t.resources ? '<div class="res-card" id="res-wrap-' + taskId + '">' + presalesResources(t, taskId) + '</div>' : '') +
      (t.assignment ? '<div class="ps-assign"><strong>Assignment:</strong> ' + esc(t.assignment) + '</div>' : '') +
      (t.confirm ? '<div class="ps-confirm">To confirm with pre-sales: ' + esc(t.confirm) + '</div>' : '');

    var opts = [];
    if (S.task_states[taskId] !== 'COMPLETE') opts.push({ label: '✅ Done', style: 'primary', action: function () { completeTask(taskId); } });
    (t.help || []).forEach(function (h) {
      opts.push({ label: h.label, style: '', action: function () { botReply('<p class="bub-p">' + h.html + '</p>', [backTo(taskId), { label: 'Next →', style: 'ghost', action: openNextTask }]); } });
    });
    if (t.note) opts.push({ label: 'Huddle note', style: '', action: function () {
      botReply('<p class="bub-p">Two lines is plenty. Copy it wherever you keep notes.</p>' + copyBlock(noteText()), [backTo(taskId)]);
    } });
    if (t.people) opts.push({ label: 'Who do I ask?', style: '', action: function () {
      botReply('<p class="bub-p">Your session coordinators, from the onboarding plan:</p>' + peopleHtml(), [backTo(taskId)]);
    } });
    if (t.who) opts.push({ label: 'Message ' + t.who.split(' ')[0], style: 'ghost', action: function () {
      var body = draftText(t);
      botReply('<p class="bub-p">A draft to send in Teams or email. Add their address yourself; NAYA doesn’t have it yet.</p>' + copyBlock(body) +
        ' <a href="' + outlookMail('', 'Question: ' + t.title, body) + '" target="_blank" rel="noreferrer" style="font-size:12px;font-weight:600;margin-left:8px;">Open in Outlook →</a>', [backTo(taskId)]);
    } });
    if (S.task_states[taskId] !== 'COMPLETE' && S.task_states[taskId] !== 'BLOCKED') opts.push({ label: '🚫 Blocked', style: 'danger', action: function () { blockTask(taskId); } });
    botReply(html, opts);
  }

  function counts() {
    return { n: TASK_ORDER.filter(function (id) { return TASKS[id].ref.indexOf('Plan') === 0; }).length };
  }
  function presalesWelcome() {
    botReply('<div class="bub-phase-tag">Pre-sales</div>' +
      '<div class="bub-task-title">Hi ' + esc(S.user_name) + '! 👋 Welcome to pre-sales.</div>' +
      '<p class="bub-p">I’m <strong>Naya</strong>. I follow your team’s own onboarding plan: <strong>' + counts().n + ' activities</strong> over about three weeks, each run by a session coordinator, with self-study and huddles as usual.</p>' +
      '<p class="bub-p">For each one I’ll show what it covers, who runs it, where the resources are, and how to prepare. Everything stays open, so you can come back to any activity when a live bid needs it.</p>',
      [{ label: 'Start with Week 1 →', style: 'primary', action: function () { openTask('PS1'); } },
       { label: '👥 Who’s who', style: 'ghost', action: function () { botReply('<p class="bub-p">Your session coordinators:</p>' + peopleHtml(), [{ label: 'Start →', style: 'primary', action: function () { openTask('PS1'); } }]); } },
       { label: '📋 Whole plan', style: 'ghost', action: showChecklist }]);
  }
  function presalesResume() {
    var next = findNextTask();
    botReply('<strong>Welcome back, ' + esc(S.user_name) + '! 👋</strong>' +
      '<p class="bub-p" style="margin-top:6px;">' + requiredIds().filter(function (id) { return S.task_states[id] === 'COMPLETE'; }).length + ' of ' + requiredIds().length + ' plan activities done.' +
      (next ? ' Up next: <strong>' + esc(TASKS[next].title) + '</strong>.' : '') + '</p>',
      [{ label: '▶ Continue', style: 'primary', action: openNextTask }, { label: '📋 Whole plan', style: 'ghost', action: showChecklist }, { label: '👥 Who’s who', style: 'ghost', action: function () { botReply(peopleHtml(), [{ label: '▶ Continue', style: 'primary', action: openNextTask }]); } }]);
  }
  function presalesChecklist() {
    var html = '<strong>📋 Your pre-sales plan</strong><div class="bub-hr"></div>';
    PHASES.forEach(function (ph) {
      html += '<p class="bub-p" style="margin-bottom:4px;font-weight:700;color:#003087;">' + ph.name + '</p><div class="bub-checklist">';
      phaseTasks(ph.id).forEach(function (id) {
        var s = S.task_states[id], t = TASKS[id];
        html += '<div class="bub-cl-item"><div class="cl-dot ' + (s === 'COMPLETE' ? 'done' : 'todo') + '">' + (s === 'COMPLETE' ? '✓' : '○') + '</div><span>' + esc(t.title) +
          ' <span style="font-size:11px;color:var(--g400);">' + esc(t.who || t.ref) + '</span></span></div>';
      });
      html += '</div>';
    });
    botReply(html, [{ label: '▶ Continue', style: 'primary', action: openNextTask }]);
  }
  function presalesSnapshot() {
    var pct = overallProgress(), next = findNextTask();
    var road = PHASES.map(function (ph) {
      var req = phaseTasks(ph.id).filter(isRequired), done = req.filter(function (id) { return S.task_states[id] === 'COMPLETE'; }).length;
      return '<div class="snap-node ' + (req.length && done === req.length ? 'done' : '') + '"><span class="snap-node-tag" style="background:' + PHASE_COLORS[ph.id] + '">' + ph.name + '</span>' +
        '<div class="snap-node-title">' + PHASE_BLURB[ph.id] + '</div>' + (req.length ? '<div class="snap-node-frac" style="color:' + PHASE_COLORS[ph.id] + '">' + done + '/' + req.length + '</div>' : '') + '</div>';
    }).join('');
    botReply('<div class="snap-bars"><div class="snap-bar-row"><div class="snap-bar-lbl"><span>Plan activities</span><span class="n">' + pct + '%</span></div><div class="snap-bar-track"><div class="snap-bar-fill req" style="width:' + pct + '%"></div></div></div></div>' +
      '<strong style="font-size:13px;">Your pre-sales plan</strong><div class="snap-roadmap">' + road + '</div>' +
      (next ? '<div class="snap-next"><div class="snap-next-h">↗ Up next</div><div class="snap-next-title">' + esc(TASKS[next].title) + '</div></div>' : ''),
      next ? [{ label: 'Take me there →', style: 'primary', action: function () { openTask(next); } }] : []);
  }

  // ── Returning pre-sales user: switch journeys before the page boots ──
  var saved = loadState();
  if (saved && saved.journey === 'presales') { apply(); return; }
  if (saved) return; // existing analyst: nothing changes

  // ── New visitor: "Which team are you joining?" ──
  var card = document.querySelector('#onboarding .ob-card');
  card.querySelector('h1').textContent = 'Welcome to NAYA';
  card.querySelector('.tagline').textContent = 'Your guide to getting started at NIIT.';
  var step = document.createElement('div');
  step.id = 'ob-step-team';
  step.innerHTML = '<label class="ob-label" id="ob-team-label">Which team are you joining?</label>' +
    '<div class="ht-grid" role="group" aria-labelledby="ob-team-label">' +
    '<button type="button" class="ht-card" data-team="cas"><div class="ht-icon">📊</div><h3>Consulting &amp; Advisory</h3><p>Entry and lateral analysts</p></button>' +
    '<button type="button" class="ht-card" data-team="presales"><div class="ht-icon">📝</div><h3>Pre-sales</h3><p>Bid and proposal management</p></button></div>' +
    '<p style="text-align:center;font-size:11.5px;color:var(--g400);margin-top:14px;">Preview build · pre-sales progress stays on this device</p>';
  var hire = document.getElementById('ob-step-hiretype');
  hire.parentNode.insertBefore(step, hire);
  hire.style.display = 'none';
  var indicator = document.getElementById('ob-step-indicator');
  indicator.textContent = 'Step 1 — Team';
  var team = null;

  step.addEventListener('click', function (e) {
    var b = e.target.closest('.ht-card'); if (!b) return;
    team = b.dataset.team;
    step.style.display = 'none';
    if (team === 'cas') { obShowStep('ob-step-hiretype'); indicator.textContent = 'Step 2 — Role'; }
    else { obShowStep('ob-step-about'); indicator.textContent = 'Step 2 — About you'; document.getElementById('ob-name').focus(); }
  });

  // The page wires its own buttons asynchronously, so intercept clicks on the
  // way down (capture phase) rather than replacing their handlers.
  var about = document.getElementById('ob-step-about');
  about.addEventListener('click', function (e) {
    if (team !== 'presales') return;
    if (e.target.closest('#ob-about-next')) {
      e.stopPropagation();
      var name = document.getElementById('ob-name').value.trim(); if (name.length < 2) return;
      apply();
      var task_states = {}; TASK_ORDER.forEach(function (id) { task_states[id] = 'PENDING'; });
      S = { schema: 'v3', journey: 'presales', user_id: generateId(), user_name: name, hire_type: 'presales',
        user_email: '', buddy_name: '', coach_name: '', phase: 'P0', task_states: task_states,
        recurring: {}, contacts_met: {}, contacts_custom: [], resource_done: {}, blocked_tasks: [], skipped_tasks: [], is_new: true };
      saveState(); showApp();
    } else if (e.target.closest('#ob-about-back')) {
      e.stopPropagation(); e.preventDefault(); toTeam();
    }
  }, true);
  // Pre-sales doesn't use the progress-update email, so don't ask for it.
  var emailBits = [document.querySelector('label[for="ob-email"]'), document.getElementById('ob-email')];
  function showEmail(on) { emailBits.forEach(function (el) { if (el) el.style.display = on ? '' : 'none'; }); }
  function toTeam() { obShowStep(null); step.style.display = ''; indicator.textContent = 'Step 1 — Team'; showEmail(true); }
  step.addEventListener('click', function () { showEmail(team !== 'presales'); });

  var hireBack = document.createElement('a');
  hireBack.href = '#'; hireBack.textContent = '← Change team';
  hireBack.style.cssText = 'color:var(--g500);font-size:12.5px;font-weight:600;';
  hireBack.onclick = function (e) { e.preventDefault(); toTeam(); };
  var hireNext = document.getElementById('ob-ht-next');
  hireNext.parentNode.style.justifyContent = 'space-between';
  hireNext.parentNode.insertBefore(hireBack, hireNext);
})();
