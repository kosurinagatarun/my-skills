/* VelBEE prototype: AI chat agents, company knowledge, AI settings, AI activity and the automation rule builder.
   Sample data. Nothing is sent, fetched or charged, and no AI model is called. A reload brings the sample data back. */
(function () {
  'use strict';
  var U = window.vbUI;
  if (!U) return;
  var d = document, $ = U.$, $$ = U.$$, esc = U.esc, ico = U.ico, say = U.say, field = U.field, check = U.check, note = U.note, error = U.error;

  /* ---------- small helpers ---------- */
  function get(o, path) { return path.split('.').reduce(function (x, k) { return x[k]; }, o); }
  function set(o, path, v) { var p = path.split('.'), last = p.pop(); p.reduce(function (x, k) { return x[k]; }, o)[last] = v; }
  function copyOf(x) { return JSON.parse(JSON.stringify(x)); }
  function inp(key, value, label, extra, help) { return field(esc(label), U.input(key, value, label, extra), help); }
  function sel(key, options, value, label, help) { return field(esc(label), U.select(key, options, value, label), help); }
  function area(key, value, label, rows, help, extra) { return '<div class="field wide"><span class="label">' + esc(label) + '</span><textarea class="textarea" name="' + key + '" rows="' + rows + '" aria-label="' + esc(label) + '"' + (extra || '') + '>' + esc(value) + '</textarea>' + (help ? '<span class="help">' + esc(help) + '</span>' : '') + '</div>'; }
  function grid(x) { return '<div class="form-grid">' + x + '</div>'; }
  function btn(act, text, icon, cls, i, off) { return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + (i === undefined || i === '' ? '' : ' data-i="' + esc(i) + '"') + (off ? ' disabled' : '') + '>' + (icon ? ico(icon) : '') + esc(text) + '</button>'; }
  function link(act, text, i) { return '<button type="button" class="ai-link" data-act="' + act + '" data-i="' + esc(i === undefined ? '' : i) + '">' + esc(text) + '</button>'; }
  function tag(text, c) { return '<span class="tag tag--' + (c || 'line') + '">' + esc(text) + '</span>'; }
  function facts(list) { return '<dl class="facts">' + list.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl>'; }
  function table(heads, rows) { return '<div class="table-scroll"><table><thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>'; }
  function figs(list) { return '<div class="ai-figs">' + list.map(function (f) { return '<div class="ai-fig"><span>' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></div>'; }).join('') + '</div>'; }
  function head(title, right) { return '<div class="card-head"><h3>' + esc(title) + '</h3>' + (right || '') + '</div>'; }
  function card(inner, cls) { return '<div class="card stack gap-md' + (cls ? ' ' + cls : '') + '">' + inner + '</div>'; }
  function sw(key, on, title, text, off, extra) { return '<li><div class="grow"><b>' + esc(title) + '</b><span>' + esc(text) + '</span></div>' + (extra || '') + U.toggle(key, on, title, off) + '</li>'; }
  function locked(title, text) { return '<li><span class="tile tile--green">' + ico('lock') + '</span><div class="grow"><b>' + esc(title) + '</b><span>' + esc(text) + '</span></div>' + tag('Always on', 'green') + '</li>'; }
  function seg(act, id, cur, list, off) {
    return '<div class="seg ai-seg" role="group">' + list.map(function (o) {
      var no = off && off.indexOf(o[0]) > -1;
      return '<button type="button" data-act="' + act + '" data-i="' + id + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '"' + (no ? ' disabled title="It reaches a buyer, so a person decides"' : '') + '>' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function chips(act, list, cur) { return list.map(function (t) { return '<button type="button" class="chip" data-act="' + act + '" data-i="' + esc(t) + '" aria-pressed="' + (t === cur) + '">' + esc(t) + '</button>'; }).join(''); }
  function search(name, value, label) { return '<div class="input-wrap">' + ico('search') + '<input class="input" type="search" name="' + name + '" aria-label="' + esc(label) + '" placeholder="' + esc(label) + '" value="' + esc(value) + '" autocomplete="off"></div>'; }
  function empty(icon, title, text) { return '<div class="state">' + ico(icon) + '<b>' + esc(title) + '</b><p>' + esc(text) + '</p></div>'; }
  function go(h) { if (location.hash === '#' + h) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; }
  function on(id, fn) { var el = d.getElementById(id); if (el) el.addEventListener('click', function (e) { e.stopPropagation(); fn(el); }); }
  var NOW = '13 December, Ravi Kumar';

  /* a root: typed text is written into the object, a dropdown or tick also redraws */
  function bind(root, obj, render, click, after) {
    U.own(root, function (el) {
      if (!el.name || el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'file') return;
      var o = obj(); if (o) { set(o, el.name, el.value); if (after) after(el); }
    }, function (el) {
      if (!el.name || (el.tagName !== 'SELECT' && el.type !== 'checkbox')) return;
      var o = obj(); if (!o) return;
      set(o, el.name, el.type === 'checkbox' ? el.checked : el.value); if (after) after(el);
      setTimeout(render, 0);
    }, click);
  }

  /* ---------- one dialog for every form on these screens ---------- */
  var dlg = U.dialog('ai-dlg'); dlg.classList.add('modal--ai');
  var D = null;
  function open(o) { D = o; o.err = ''; drawDlg(); if (!dlg.open) dlg.showModal(); }
  function drawDlg() {
    var top = dlg.querySelector('.modal-body'), y = top ? top.scrollTop : 0;
    dlg.innerHTML = '<div class="modal-head"><h3 id="ai-dlg-h">' + esc(D.title) + '</h3><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body">' + error(D.err) + D.body(D.data) + '</div><div class="modal-foot">' +
      '<button type="button" class="btn" data-close>' + (D.ok ? 'Cancel' : 'Close') + '</button>' + (D.more ? D.more(D.data) : '') + (D.ok ? '<button type="button" class="btn btn--primary" data-act="ok">' + esc(typeof D.ok === 'function' ? D.ok(D.data) : D.ok) + '</button>' : '') + '</div>';
    U.enhance(dlg);
    dlg.querySelector('.modal-body').scrollTop = y;
  }
  bind(dlg, function () { return D && D.data; }, drawDlg, function (t) {
    var act = t.dataset.act; if (!act || !D) return;
    if (act === 'ok') { var msg = D.save(D.data); if (msg) { D.err = msg; drawDlg(); dlg.querySelector('.modal-body').scrollTop = 0; } else if (msg !== false) dlg.close(); }
    else if (D.act) D.act(act, t, D.data);
  });
  dlg.addEventListener('change', function (e) { if (e.target.type === 'file' && D && D.file) D.file(e.target.files[0], D.data); });

  /* ================= shared settings ================= */
  var FEATURES = [
    ['Replies to buyers', [['first', 'First reply to a new enquiry', 'Answers within a minute, from company facts', true], ['suggest', 'Suggested replies', 'Drafts a reply in the inbox'], ['translate', 'Translate', 'Incoming messages and your replies'], ['polish', 'Polish a short note', 'Turns a few words into a polite message'], ['missed', 'Missed-call message', 'Drafts a message after a missed call']]],
    ['Leads and chats', [['summary', 'Lead and chat summary', 'Five lines and one next step', true], ['mood', 'Intent and mood', 'Tags on each conversation', true], ['complaint', 'Complaint flag', 'Sends upset chats to a manager', true], ['fields', 'Fill lead fields', 'Budget, home type and location from the chat', true], ['voicenotes', 'Voice notes to text', 'Needs speech to text, ready to connect', true]]],
    ['Calls and team', [['callsum', 'Call summary', 'Only with consent and speech to text', true], ['coach', 'Coaching tips', 'Shown to managers only', true]]],
    ['Marketing and automation', [['template', 'Draft WhatsApp templates', 'A person checks it before approval'], ['broadcast', 'Write broadcast text', 'Goes to template approval'], ['audience', 'Pick who to message', 'Shows the reason for each person'], ['besttime', 'Best time to send', 'A suggestion only'], ['rules', 'Suggest and build automations', 'Rules are drafts until you save them']]]
  ];
  var MODE_NAMES = [['off', 'Off'], ['suggest', 'Suggest'], ['auto', 'Automatic']];
  var modes = {};
  FEATURES.forEach(function (g) { g[1].forEach(function (f) { modes[f[0]] = f[3] ? 'auto' : 'suggest'; }); });
  modes.first = 'suggest'; modes.fields = 'suggest'; modes.voicenotes = 'off'; modes.coach = 'off';
  /* features that reach a buyer or are only ever a suggestion */
  var NO_AUTO = ['suggest', 'translate', 'polish', 'missed', 'template', 'broadcast', 'audience', 'besttime', 'rules'];

  var S = {
    terms: { by: 'Ravi Kumar', at: '2 December 2026, 4:10 pm' }, agree: false, on: true, planLocked: false,
    tone: 'Warm and polite', replyLang: 'Same as the buyer', langs: { English: true, Hindi: true, Telugu: true, Tamil: false, Kannada: false, Marathi: false },
    may: { price: true, units: true, location: true, visits: true }, paydates: true,
    days: { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: true, Sun: false }, from: '9:00 am', to: '7:00 pm', outside: 'Wait until business hours',
    capDay: '300', capConv: '15', capMonth: '20', draft: { day: '300', conv: '15', month: '20' }, usedDay: 86, usedMonth: 6.4,
    credits: 10000, usedCredits: 6200
  };
  /* what the sample workspace has used, so the prototype can go back after showing a limit */
  var USE = { day: S.usedDay, month: S.usedMonth, credits: S.usedCredits };
  function aiStop() {
    if (!S.terms) return 'The AI terms are not accepted yet, so every AI feature is off.';
    if (!S.on) return 'AI help is turned off for this workspace.';
    if (S.usedCredits >= S.credits) return 'All AI credits for this month are used. AI starts again next month.';
    if (S.usedDay >= +S.capDay) return 'Today’s limit of ' + S.capDay + ' AI replies is reached. AI starts again tomorrow.';
    if (S.usedMonth >= +S.capMonth) return 'This month’s AI cost limit of $' + S.capMonth + ' is reached.';
    return '';
  }
  function isAdmin() { return !window.vbState || window.vbState.role() === 'admin'; }
  function banner(extra) {
    var why = aiStop();
    return why ? '<div class="alert alert--amber" role="status">' + ico('alert') + '<div><b>AI has stopped.</b> ' + esc(why) + ' ' + esc(extra || 'Everything else keeps working.') + (isAdmin() ? ' <a class="link" href="#aisettings">Open AI settings</a>' : ' Your admin can change this.') + '</div></div>' : '';
  }
  /* a control that deletes something is hidden from roles that may not delete */
  function canDelete(html) { return html.replace('<button ', '<button data-perm="delete" '); }
  function syncInbox() {
    if (window.vbState) window.vbState.set({ why: aiStop(), modes: modes });
    $$('#v-inbox .draft').forEach(function (x) { x.hidden = !!aiStop() || modes.suggest === 'off'; });
  }
  function accept() { S.terms = { by: 'Ravi Kumar', at: '13 December 2026, just now' }; S.agree = false; say('AI terms accepted.'); }
  var TERMS = ['AI may read your price list, projects, brochures and the chat it is answering. It never reads another company’s data.',
    'AI suggests. A person decides anything that reaches a buyer or changes a record, unless you set a feature to Automatic.',
    'Buyer messages are sent to the AI provider to write a reply. You are responsible for telling buyers, and for their consent.',
    'Every AI action is logged with its model, cost and result.'];
  function termsDialog(after) {
    open({ title: 'AI terms', data: { yes: false }, ok: S.terms ? '' : 'Accept terms',
      body: function (x) { return '<ul class="rows">' + TERMS.map(function (t) { return '<li><span class="tile">' + ico('shield') + '</span><div class="grow"><span>' + esc(t) + '</span></div></li>'; }).join('') + '</ul>' + (S.terms ? note('Accepted by ' + S.terms.by + ', ' + S.terms.at + '.') : check('yes', x.yes, 'I accept these terms for the company')); },
      save: function (x) { if (!x.yes) return 'Tick the box to accept the terms.'; accept(); drawAll(); if (after) after(); } });
  }

  /* ================= company knowledge ================= */
  var PROJECTS = ['All projects', 'Skyline Towers', 'Green Meadows', 'Lake Vista'];
  var SOURCES = ['Typed', 'Brochure', 'Price sheet', 'Project and units', 'Website', 'Correction'];
  var nextFact = 20;
  function F(id, title, answer, source, project, updated, used, topic) { return { id: id, title: title, answer: answer, source: source, project: project, updated: updated, used: used, topic: topic || '', auto: source === 'Project and units' }; }
  var FACTS = [
    F('price3', 'Price of a 3 BHK at Skyline Towers', 'A 3 BHK at Skyline Towers starts at ₹1.1 Cr.', 'Price sheet', 'Skyline Towers', '11 Dec', 42, 'price'),
    F('price2', 'Price of a 2 BHK at Lake Vista', 'A 2 BHK at Lake Vista starts at ₹72 L.', 'Price sheet', 'Lake Vista', '11 Dec', 17, 'price'),
    F('loc', 'Where is Skyline Towers', 'Skyline Towers is in Gachibowli, 10 minutes from the Outer Ring Road.', 'Typed', 'Skyline Towers', '4 Dec', 18, 'location'),
    F('units', 'Homes free at Skyline Towers', '12 homes are free: 3 of 2 BHK and 9 of 3 BHK.', 'Project and units', 'Skyline Towers', 'Today', 23, 'units'),
    F('poss', 'Possession date of Skyline Towers', 'Possession is planned for June 2027, as filed with RERA.', 'Project and units', 'Skyline Towers', 'Today', 9, 'possession'),
    F('amen', 'Amenities at Green Meadows', 'Green Meadows has a clubhouse, a pool, a gym and a children’s play area.', 'Brochure', 'Green Meadows', '28 Nov', 12, 'amenities'),
    F('park', 'Parking', 'Each home comes with one covered car park.', 'Brochure', 'All projects', '28 Nov', 6, 'parking'),
    F('visit', 'Site visit times', 'Site visits run every day from 10 am to 6 pm.', 'Typed', 'All projects', '4 Dec', 31, 'visit'),
    F('loan', 'Home loans', 'Home loans are available from major banks. A loan adviser explains the terms.', 'Website', 'All projects', '20 Nov', 4, 'loan')
  ];
  function factById(id) { return FACTS.filter(function (f) { return f.id === id; })[0]; }
  var files = [
    { name: 'Skyline brochure.pdf', kind: 'Brochure', state: 'ready', info: '9 facts, 28 Nov' },
    { name: 'December price list.pdf', kind: 'Price sheet', state: 'ready', info: '14 facts, 11 Dec' },
    { name: 'Lake Vista plan scan.pdf', kind: 'Brochure', state: 'failed', info: 'Only pictures of pages, no text to read. Upload a text PDF.' }
  ];
  var site = { url: 'www.sunrise.example', read: '20 Nov' };
  var examples = [
    { title: 'Priya Sharma, price and visit', text: 'Buyer: 3 BHK price? You: From ₹1.1 Cr at Skyline Towers. Would Saturday suit you for a visit?' },
    { title: 'Arjun Reddy, location question', text: 'Buyer: Where exactly? You: Gachibowli, 10 minutes from the ring road. Shall I send the map pin?' }
  ];
  var synced = 'Today, 9:00 am';

  function showFact(id, back) {
    var f = factById(id);
    var more = back ? function () { return '<button type="button" class="btn" data-act="back">Back to chat</button>'; } : null, act = function (a) { if (a === 'back') back(); };
    if (!f) { open({ title: 'Fact removed', data: {}, more: more, act: act, body: function () { return note('This fact was removed from company knowledge. Past answers keep their log.'); } }); return; }
    open({ title: 'Fact used', data: {}, ok: f.auto ? '' : 'Edit fact', more: more, act: act,
      body: function () { return '<h4>' + esc(f.title) + '</h4><p>' + esc(f.answer) + '</p>' + facts([['Source', f.source], ['Project', f.project], ['Last updated', f.updated], ['Used in', f.used + ' answers']]) + (f.auto ? note('This comes from the project and its units. Change it there.') + '<div class="row"><a class="btn" href="#project" data-close>Open the project</a></div>' : ''); },
      save: function () { factDialog(f); return false; } });
  }
  function factDialog(f) {
    open({ title: f ? 'Edit fact' : 'Add fact', data: f ? { title: f.title, answer: f.answer, project: f.project } : { title: '', answer: '', project: 'All projects' }, ok: 'Save fact',
      body: function (x) { return grid(inp('title', x.title, 'What is it about', ' placeholder="For example: Club house charges"') + area('answer', x.answer, 'The answer, as you would say it', 3) + sel('project', PROJECTS, x.project, 'Project')); },
      save: function (x) {
        if (!x.title.trim() || !x.answer.trim()) return 'Enter both the subject and the answer.';
        if (f) Object.assign(f, { title: x.title.trim(), answer: x.answer.trim(), project: x.project, updated: 'Today' });
        else FACTS.unshift(F('f' + (nextFact++), x.title.trim(), x.answer.trim(), 'Typed', x.project, 'Today', 0));
        say('Fact saved.'); drawAll();
      } });
  }
  function uploadDialog() {
    var x = { kind: 'Brochure', project: 'Skyline Towers', file: '', step: 1, rows: [] };
    open({ title: 'Upload brochure or price sheet', data: x,
      ok: function () { return x.step === 1 ? 'Read the file' : 'Add ticked facts'; },
      body: function () {
        if (x.step === 1) return grid(sel('kind', ['Brochure', 'Price sheet', 'Questions and answers'], x.kind, 'What is it') + sel('project', PROJECTS, x.project, 'Project')) +
          '<div class="drop">' + ico('upload') + '<b>' + esc(x.file || 'No file chosen') + '</b><span>PDF, Word or text, up to 10 MB</span><button type="button" class="btn" data-act="choose">Choose file</button><input type="file" accept=".pdf,.docx,.txt" hidden></div>';
        return note('Check each fact before AI may use it. These are sample facts: the prototype does not read the file.') +
          x.rows.map(function (r, i) { return '<div class="ed-item">' + check('rows.' + i + '.use', r.use, 'Use this fact') + grid(inp('rows.' + i + '.title', r.title, 'About') + inp('rows.' + i + '.answer', r.answer, 'Fact')) + '</div>'; }).join('');
      },
      act: function (a) { if (a === 'choose') $('input[type="file"]', dlg).click(); },
      file: function (file) {
        if (!file) return;
        D.err = !/\.(pdf|docx|txt)$/i.test(file.name) ? 'Choose a PDF, Word or text file.' : file.size > 10 * 1024 * 1024 ? 'This file is over 10 MB. Choose a smaller one.' : '';
        x.file = D.err ? '' : file.name; drawDlg();
      },
      save: function () {
        if (x.step === 1) {
          if (!x.file) return 'Choose a file first.';
          if (aiStop()) return aiStop() + ' You can still add facts by hand.';
          x.step = 2; D.err = '';
          x.rows = [{ use: true, title: 'Maintenance charge', answer: 'Maintenance is ₹3 per sq ft each month.' }, { use: true, title: 'Clubhouse size', answer: 'The clubhouse is 20,000 sq ft.' }, { use: false, title: 'Early booking offer', answer: 'Page 4 mentions an offer. Offers are always handled by a person.' }];
          drawDlg(); return false;
        }
        var picked = x.rows.filter(function (r) { return r.use; });
        if (!picked.length) return 'Tick at least one fact, or press Cancel.';
        picked.forEach(function (r) { FACTS.unshift(F('f' + (nextFact++), r.title, r.answer, x.kind === 'Price sheet' ? 'Price sheet' : 'Brochure', x.project, 'Today', 0)); });
        files.unshift({ name: x.file, kind: x.kind, state: 'ready', info: picked.length + ' facts, today' });
        say(picked.length + ' facts added.'); drawAll();
      } });
  }
  function websiteDialog() {
    var x = { url: site.url, step: 1, rows: [] };
    open({ title: 'Read the company website', data: x, ok: function () { return x.step === 1 ? 'Read website' : 'Add ticked facts'; },
      body: function () {
        if (x.step === 1) return grid(inp('url', x.url, 'Website address', ' placeholder="www.yourcompany.in"', 'Only public pages of your own website'));
        return note('Check each fact before AI may use it. These are sample facts: the prototype does not open the address.') + x.rows.map(function (r, i) { return '<div class="ed-item">' + check('rows.' + i + '.use', r.use, 'Use this fact') + grid(inp('rows.' + i + '.title', r.title, 'About') + inp('rows.' + i + '.answer', r.answer, 'Fact')) + '</div>'; }).join('');
      },
      save: function () {
        if (x.step === 1) {
          if (!/^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(x.url.trim())) return 'Enter a web address such as www.yourcompany.in';
          if (aiStop()) return aiStop() + ' You can still add facts by hand.';
          x.step = 2; D.err = ''; x.rows = [{ use: true, title: 'Office address', answer: 'The sales office is on the main road in Gachibowli.' }, { use: true, title: 'Years in business', answer: 'The company has built homes in Hyderabad for 12 years.' }]; drawDlg(); return false;
        }
        var picked = x.rows.filter(function (r) { return r.use; });
        if (!picked.length) return 'Tick at least one fact, or press Cancel.';
        picked.forEach(function (r) { FACTS.unshift(F('f' + (nextFact++), r.title, r.answer, 'Website', 'All projects', 'Today', 0)); });
        site.url = x.url.trim(); site.read = 'today'; say(picked.length + ' facts added from the website.'); drawAll();
      } });
  }
  function exampleDialog() {
    var CHATS = ['Paste it myself', 'Meera Rao, visit booking', 'Rahul Verma, parking question', 'Sana Joshi, call back request'];
    var TEXT = { 'Meera Rao, visit booking': 'Buyer: Can we come Sunday? You: Sunday 11 am is free. I will send the map pin.', 'Rahul Verma, parking question': 'Buyer: Is parking included? You: Yes, one covered car park with each home.', 'Sana Joshi, call back request': 'Buyer: Call me after 6. You: Sure, our team will call you after 6 pm.' };
    open({ title: 'Add a good conversation', data: { pick: CHATS[1], text: '' }, ok: 'Add conversation',
      body: function (x) { return '<p class="muted">The agent copies the style, not the facts.</p>' + grid(sel('pick', CHATS, x.pick, 'From the inbox') + (x.pick === CHATS[0] ? area('text', x.text, 'Paste the conversation', 5) : '<div class="field wide"><span class="label">Conversation</span><p class="well">' + esc(TEXT[x.pick]) + '</p></div>')); },
      save: function (x) {
        var text = x.pick === CHATS[0] ? x.text.trim() : TEXT[x.pick];
        if (!text) return 'Paste the conversation first.';
        examples.unshift({ title: x.pick === CHATS[0] ? 'Pasted conversation' : x.pick, text: text }); say('Conversation added.'); drawAll();
      } });
  }

  var know = { q: '', source: 'All sources', project: 'Any project' };
  var knowRoot = d.getElementById('know-root');
  function factRows() {
    var q = know.q.toLowerCase();
    var list = FACTS.filter(function (f) { return (know.source === 'All sources' || f.source === know.source) && (know.project === 'Any project' || f.project === know.project) && (f.title + ' ' + f.answer).toLowerCase().indexOf(q) > -1; });
    if (!list.length) return empty('search', 'No facts match', 'Clear the search or the filters, or add the fact.');
    return table(['Fact', 'Source', 'Project', 'Updated', 'Used in', '<span class="visually-hidden">Actions</span>'], list.map(function (f) {
      return '<tr><td>' + link('fact', f.title, f.id) + '<div class="muted">' + esc(f.answer) + '</div></td><td>' + tag(f.source, f.source === 'Correction' ? 'violet' : f.auto ? 'blue' : 'line') + '</td><td>' + esc(f.project) + '</td><td>' + esc(f.updated) + '</td><td class="num">' + f.used + '</td><td>' +
        (f.auto ? tag('Automatic', 'blue') : U.iconBtn('edit', f.id, 'edit', 'Edit ' + f.title) + canDelete(U.iconBtn('drop', f.id, 'trash', 'Remove ' + f.title))) + '</td></tr>';
    }).join(''));
  }
  function drawKnow() {
    if (!knowRoot) return;
    var fileState = { ready: ['Ready', 'green'], reading: ['Reading', 'amber'], failed: ['Failed', 'red'] };
    /* reading a file or a website is AI work, so those buttons go while AI is stopped */
    var stop = aiStop(), head_up = d.getElementById('fact-upload'); if (head_up) head_up.hidden = !!stop;
    knowRoot.innerHTML = banner('You can still add and edit facts by hand.') +
      '<div class="card card--pad0"><div class="toolbar">' + search('q', know.q, 'Search facts') + '<div class="end">' + U.select('source', ['All sources'].concat(SOURCES), know.source, 'Source') + U.select('project', ['Any project'].concat(PROJECTS), know.project, 'Project') + '</div></div><div id="fact-rows" class="ai-first">' + factRows() + '</div></div>' +
      '<div class="grid-2">' + card(head('Files', stop ? '' : btn('upload', 'Upload', 'upload')) + '<ul class="rows">' + files.map(function (f, i) {
        return '<li><span class="tile">' + ico('file') + '</span><div class="grow"><b>' + esc(f.name) + '</b><span>' + esc(f.info) + '</span></div>' + tag(fileState[f.state][0], fileState[f.state][1]) + (f.state === 'failed' && !stop ? btn('retry', 'Try again', '', '', i) : '') + canDelete(U.iconBtn('dropfile', i, 'trash', 'Remove ' + f.name)) + '</li>';
      }).join('') + '</ul>') +
      '<div class="stack gap-md">' + card(head('Company website', stop ? '' : btn('website', site.read ? 'Read again' : 'Read website', 'globe')) + facts([['Address', site.url], ['Last read', site.read || 'Never']])) +
      card(head('Good conversations', btn('example', 'Add', 'plus')) + (examples.length ? '<ul class="rows">' + examples.map(function (e, i) { return '<li><div class="grow"><b>' + esc(e.title) + '</b><span>' + esc(e.text) + '</span></div>' + canDelete(U.iconBtn('dropex', i, 'trash', 'Remove ' + e.title)) + '</li>'; }).join('') + '</ul>' : '<p class="muted">None yet.</p>')) + '</div></div>';
    U.enhance(knowRoot);
  }
  if (knowRoot) bind(knowRoot, function () { return know; }, drawKnow, function (t) {
    var act = t.dataset.act, i = t.dataset.i;
    if (act === 'fact') showFact(i);
    else if (act === 'edit') factDialog(factById(i));
    else if (act === 'drop') { var f = factById(i); U.ask('Remove this fact?', 'AI stops using it. It will hand this question to a person.', 'Remove fact', function () { FACTS.splice(FACTS.indexOf(f), 1); drawAll(); say('Fact removed.'); }); }
    else if (act === 'upload') uploadDialog();
    else if (act === 'website') websiteDialog();
    else if (act === 'example') exampleDialog();
    else if (act === 'dropex') { examples.splice(+i, 1); drawAll(); say('Conversation removed.'); }
    else if (act === 'dropfile') U.ask('Remove ' + files[i].name + '?', 'Facts already added stay. You can remove them in the list.', 'Remove file', function () { files.splice(+i, 1); drawAll(); });
    else if (act === 'retry') { files[i].state = 'reading'; drawKnow(); setTimeout(function () { if (files[i]) { files[i].state = 'failed'; drawKnow(); say('Still no text in this file. Upload a text PDF.'); } }, 1200); }
  }, function (el) { if (el.name === 'q') $('#fact-rows', knowRoot).innerHTML = factRows(); });
  on('fact-new', function () { factDialog(); });
  on('fact-upload', uploadDialog);

  /* ================= AI chat agents ================= */
  var LANGS = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi', 'Other Indian languages'];
  var GOALS = [['answer', 'Answer questions'], ['qualify', 'Find out what the buyer needs'], ['book', 'Book a site visit'], ['follow', 'Follow up when the buyer goes quiet']];
  var CHANNELS = [['wa', 'WhatsApp', 'Auto reply inside the 24-hour window'], ['igdm', 'Instagram messages', 'Direct messages'], ['igc', 'Instagram comments', 'Replies under your posts'], ['msgr', 'Facebook Messenger', 'Messages to your Page'], ['web', 'Website chat', 'The chat box on your website'], ['sms', 'SMS', 'Text messages'], ['tg', 'Telegram', 'Messages to your company bot']];
  var ACTIONS = [['fields', 'Fill lead fields', 'Home type, budget and location from the chat'], ['visit', 'Book a site visit', 'Only in free visit times'], ['room', 'Send the Buyer Room link', 'A private page with matching homes'], ['task', 'Create follow-ups', 'A task for the lead owner'], ['assign', 'Assign to the right person', 'By your lead rules'], ['followup', 'Send follow-ups', 'Inside consent, STOP and the 24-hour window']];
  var TEMPLATES = {
    'Answer new enquiries': ['First replies to new enquiries', 'Greet the buyer, answer from company facts, find out home type and budget, and offer a site visit.', ['answer', 'qualify', 'book']],
    'Answer after office hours': ['After-hours helper', 'Answer simple questions, take the buyer’s details and say the team will reply in the morning.', ['answer', 'qualify']],
    'Book site visits': ['Visit booker', 'Answer questions about visits and book a free time. Keep it short.', ['answer', 'book']],
    'Follow up quiet leads': ['Follow-up helper', 'Ask quiet leads if they are still looking. Stop as soon as they say no.', ['follow', 'qualify']]
  };
  function newAgent(name, tpl, extra) {
    var t = TEMPLATES[tpl], acts = {};
    ACTIONS.forEach(function (a) { acts[a[0]] = { on: a[0] === 'fields' || a[0] === 'task', mode: 'suggest' }; });
    var goals = {}; GOALS.forEach(function (g) { goals[g[0]] = t[2].indexOf(g[0]) > -1; });
    var langs = {}; LANGS.forEach(function (l) { langs[l] = l === 'English' || l === 'Hindi' || l === 'Telugu'; });
    var ch = {}; CHANNELS.forEach(function (c) { ch[c[0]] = false; });
    return Object.assign({ name: name, role: t[0], tone: 'Warm and polite', instructions: t[1], greeting: 'Namaste, I am ' + name + ', the AI assistant of Sunrise Developers. How can I help?', goals: goals, langs: langs, main: 'English', match: true,
      short: true, one: true, delay: 'Natural', remember: true, media: true, maxSilent: '2 messages', src: { project: true, files: true, website: false, typed: true, examples: true }, acts: acts,
      hand: { discount: true, loan: true, visitChange: false }, to: 'Lead owner', nobody: 'Tell the buyer when the team will reply, and make a task', channels: ch,
      mode: 'Draft only, a person sends', days: 'Every day', from: '9:00 am', until: '9:00 pm', after: 'Take details and say the team replies in the morning',
      on: false, version: 0, versions: [], dirty: true, tested: false, stats: { leads: 0, visits: 0, replies: 0, handed: 0, score: 0 } }, extra || {});
  }
  var SNAP = ['name', 'role', 'tone', 'instructions', 'greeting', 'goals', 'langs', 'main', 'match', 'short', 'one', 'delay', 'remember', 'media', 'maxSilent', 'src', 'acts', 'hand', 'to', 'nobody', 'channels', 'mode', 'days', 'from', 'until', 'after'];
  function snap(a) { var o = {}; SNAP.forEach(function (k) { o[k] = a[k]; }); return copyOf(o); }
  var bots = [
    newAgent('Anu', 'Answer new enquiries', { on: true, version: 4, dirty: false, tested: true, mode: 'Reply automatically within business rules', stats: { leads: 38, visits: 9, replies: 71, handed: 22, score: 86 } }),
    newAgent('Kabir', 'Book site visits', { version: 1, dirty: false, tested: true, stats: { leads: 12, visits: 5, replies: 0, handed: 7, score: 78 } })
  ];
  bots[0].channels.wa = bots[0].channels.web = true; bots[1].channels.igdm = true;
  bots[0].acts.visit = { on: true, mode: 'suggest' }; bots[0].acts.fields.mode = 'auto';
  bots[0].versions = [[4, '11 December, Ravi Kumar'], [3, '4 December, Sneha N.'], [2, '30 November, Ravi Kumar']].map(function (v) { return { n: v[0], at: v[1], snap: snap(bots[0]) }; });
  bots[0].versions[1].snap.tone = 'Short and direct';
  bots[1].versions = [{ n: 1, at: '6 December, Sneha N.', snap: snap(bots[1]) }];

  /* recent chats: the transcript and the three things the score is made of. Sample chats. */
  function chat(who, ch, when, outcome, msgs, why) { return { who: who, ch: ch, when: when, outcome: outcome, msgs: msgs, why: why, score: why.reduce(function (n, w) { return n + w[0]; }, 0) }; }
  function b(t) { return { by: 'buyer', text: t }; }
  function m(t, fact) { return { by: 'agent', text: t, fact: fact || '' }; }
  function p(t) { return { by: 'note', text: t }; }
  var SCORED = [['Answered from company facts', 40], ['Clear and polite, in the buyer’s language', 30], ['Moved the buyer to a next step', 30]];
  bots[0].chats = [
    chat('Priya Sharma', 'WhatsApp', 'Today, 9:52 am', 'Visit booked', [b('3 BHK price at Skyline Towers?'), m('A 3 BHK at Skyline Towers starts at ₹1.1 Cr. Would you like to visit this week?', 'price3'), b('Where is it exactly?'), m('Skyline Towers is in Gachibowli, 10 minutes from the Outer Ring Road.', 'loc'), b('Saturday 11 am works'), m('Saturday 11 am is booked. Site visits run from 10 am to 6 pm, and I will send the map pin.', 'visit'), p('Visit booked and a task made for Ravi Kumar.')],
      [[40, 'All three answers used a company fact.'], [28, 'Short messages in English, like the buyer. One question at a time.'], [26, 'A site visit was booked. Budget was not asked.']]),
    chat('Meera Rao', 'Website chat', 'Today, 8:15 am', 'Lead created', [b('Do you have 2 BHK at Lake Vista?'), m('A 2 BHK at Lake Vista starts at ₹72 L. May I have your number so the team can share the plan?', 'price2'), b('98480 XXXXX. Is parking included?'), m('Yes, each home comes with one covered car park.', 'park'), p('Lead created with home type 2 BHK and project Lake Vista.')],
      [[36, 'Both answers used a company fact. The unit plan was not sent.'], [28, 'Polite and clear.'], [24, 'Got the phone number. No visit was offered.']]),
    chat('Amit Mehta', 'WhatsApp', 'Today, 9:30 am', 'Handed over: discount', [b('Can you reduce the price?'), m('Our team decides on prices. I have asked a manager to reply.'), b('I asked yesterday also. Reduce or I will look elsewhere.'), m('I am sorry for the wait. A manager will reply to you today.'), p('Handed to Sanjay Rao: money matter.')],
      [[14, 'No price was promised. No fact covers discounts.'], [26, 'Stayed polite with an upset buyer.'], [21, 'Handed to a person. The buyer was not told a time.']]),
    chat('Kiran Tiwari', 'WhatsApp', 'Yesterday, 7:40 pm', 'Buyer stopped replying', [b('Is there a school near by?'), m('I am not sure about that. I will ask a team member to reply.'), b('ok'), m('Would you like to visit Skyline Towers this week?'), p('No reply from the buyer since.')],
      [[10, 'No fact covered the question. It said so and did not guess.'], [22, 'Polite. The second message did not follow the question.'], [15, 'A visit was offered before the question was answered.']])
  ];
  bots[1].chats = [
    chat('Sana Joshi', 'Instagram', 'Yesterday, 4:40 pm', 'Visit booked', [b('Can I see the flats on Sunday?'), m('Yes. Site visits run every day from 10 am to 6 pm. Which time suits you?', 'visit'), b('11'), m('Sunday 11 am is booked. I will send the map pin.'), p('Visit booked for Sunday.')],
      [[32, 'Visit times came from a company fact.'], [27, 'Short and friendly.'], [22, 'A visit was booked. Home type was not asked.']]),
    chat('Suresh K.', 'Instagram', '6 Dec, 2:10 pm', 'Handed over: unsure', [b('Do you have villas?'), m('I am not sure about that. I will ask a team member to reply.'), p('Handed to the lead owner: no fact covers villas.')],
      [[12, 'No fact about villas. It did not guess.'], [27, 'Polite and short.'], [20, 'Handed to a person. No home type was offered instead.']])
  ];
  bots[0].flags = [{ who: 'Amit Mehta', why: 'Asked twice for a discount and sounded upset', ask: 'Can you reduce the price?', got: 'Our team decides on prices. I have asked a manager to reply.' }, { who: 'Kiran Tiwari', why: 'No fact for the question', ask: 'Is there a school near by?', got: 'I am not sure about that. I will ask a team member to reply.' }];
  bots[1].flags = [{ who: 'Suresh K.', why: 'No fact for the question', ask: 'Do you have villas?', got: 'I am not sure about that. I will ask a team member to reply.' }];

  function chatDialog(a, i) {
    var c = a.chats[i], asked = '';
    var again = function () { chatDialog(a, i); };
    open({ title: 'Chat with ' + c.who, data: {},
      body: function () {
        var last = '';
        return '<div class="row">' + tag(c.ch) + tag(c.outcome, c.outcome.indexOf('Handed') === 0 ? 'amber' : c.outcome === 'Buyer stopped replying' ? 'line' : 'green') + tag('Score ' + c.score + ' of 100', 'blue') + '<span class="muted">' + esc(c.when) + '</span></div>' +
          '<div class="ai-talk">' + c.msgs.map(function (x, k) {
            if (x.by === 'buyer') return '<div class="ai-turn"><div class="bubble">' + esc(x.text) + '<span class="by">Buyer</span></div></div>';
            if (x.by === 'note') return '<div class="ai-meta">' + ico('info') + esc(x.text) + '</div>';
            var had = c.msgs.slice(0, k).some(function (y) { return y.by === 'buyer'; });
            return '<div class="ai-turn ai-turn--out"><div class="bubble bubble--out">' + esc(x.text) + '<span class="by">' + esc(a.name) + ', AI assistant</span></div><div class="ai-meta">' +
              (x.fact ? '<span>Fact used: ' + link('seefact', (factById(x.fact) || { title: 'removed fact' }).title, x.fact) + '</span>' : '<span>No fact used</span>') + (had ? link('fixchat', 'Correct this answer', k) : '') + '</div></div>';
          }).join('') + '</div>' +
          '<h4>Why it scored ' + c.score + '</h4><ul class="rows">' + c.why.map(function (w, k) {
            return '<li><div class="grow"><b>' + SCORED[k][0] + '</b><span>' + esc(w[1]) + '</span></div><span class="num">' + w[0] + ' of ' + SCORED[k][1] + '</span></li>';
          }).join('') + '</ul>';
      },
      act: function (x, t) {
        var k = t.dataset.i;
        if (x === 'seefact') showFact(k, again);
        else if (x === 'fixchat') {
          for (var n = +k; n >= 0; n--) if (c.msgs[n].by === 'buyer') { asked = c.msgs[n].text; break; }
          correctDialog({ ask: asked, text: c.msgs[+k].text }, function () { setTimeout(again, 0); });
        }
      } });
  }

  var cur = 0, atab = 'describe', aerr = '', cmp = { a: 'Anu', b: 'Kabir' };
  var play = { version: 'Draft', say: '', talk: null };
  var B = function () { return bots[cur]; };
  function channelNames(a) { return CHANNELS.filter(function (c) { return a.channels[c[0]]; }).map(function (c) { return c[1]; }); }
  function hasSource(a) { return Object.keys(a.src).some(function (k) { return k !== 'examples' && a.src[k]; }); }

  function checks(a) {
    return [
      ['Name, role and instructions', !!(a.name.trim() && a.role.trim() && a.instructions.trim()), 'describe'],
      ['At least one goal', GOALS.some(function (g) { return a.goals[g[0]]; }), 'describe'],
      ['At least one language', LANGS.some(function (l) { return a.langs[l]; }), 'describe'],
      ['Knowledge to answer from', hasSource(a) && FACTS.length > 0, 'train'],
      ['At least one channel', channelNames(a).length > 0, 'channels'],
      ['Tried in the test chat', a.tested, 'test']
    ];
  }

  var listRoot = d.getElementById('chats-root');
  function drawList() {
    if (!listRoot) return;
    var newBtn = d.getElementById('chat-new'); if (newBtn) newBtn.hidden = S.planLocked;
    if (S.planLocked) {
      listRoot.innerHTML = card(empty('lock', 'AI chat agents are not in your plan', 'Your inbox, chatbots and automations work as before. Ask your admin to add the AI chat module.') +
        '<div class="row row--end">' + (isAdmin() ? '<a class="btn btn--primary" href="#plan">See plans</a>' : '') + btn('unlock', 'Back to the sample workspace') + '</div>');
      return;
    }
    var names = bots.map(function (a) { return a.name; });
    if (names.indexOf(cmp.a) < 0) cmp.a = names[0]; if (names.indexOf(cmp.b) < 0) cmp.b = names[1] || names[0];
    var x = bots[names.indexOf(cmp.a)], y = bots[names.indexOf(cmp.b)];
    listRoot.innerHTML = banner('Agents do not reply while AI is stopped. Chats wait in the inbox.') +
      (bots.length ? '<div class="grid-2">' + bots.map(function (a, i) {
        return card(head(a.name, '<label class="switch"><input type="checkbox" role="switch" name="on" data-i="' + i + '"' + (a.on ? ' checked' : '') + ' aria-label="' + esc(a.name) + ' is live">' + (a.on ? 'Live' : 'Off') + '</label>') +
          '<p class="muted">' + esc(a.role) + '</p><div class="row">' + tag(a.mode.indexOf('Draft') === 0 ? 'Drafts only' : 'Replies by itself', 'blue') + tag(a.version ? 'Version ' + a.version + (a.dirty ? ', unpublished changes' : '') : 'Not published', a.version ? 'green' : 'line') +
          (a.on && aiStop() ? tag('Paused: AI stopped', 'amber') : '') + '</div><div class="row">' + (channelNames(a).map(function (n) { return tag(n); }).join('') || tag('No channel yet', 'amber')) + '</div>' +
          figs([['Leads this month', a.stats.leads], ['Visits booked', a.stats.visits], ['Replies today', a.stats.replies], ['Quality score', a.stats.score ? a.stats.score + '/100' : 'None']]) +
          '<div class="row">' + btn('open', 'Set up', 'edit', 'btn--primary', i) + btn('test', 'Test', 'play', '', i) + btn('copy', 'Duplicate', 'copy', '', i) + canDelete(btn('drop', 'Delete', 'trash', '', i)) + '</div>');
      }).join('') + '</div>' : card(empty('chat', 'No chat agent yet', 'Press New agent. You describe it, train it, test it, then switch it on.'))) +
      (bots.length > 1 ? card(head('Compare two agents') + grid(sel('a', names, cmp.a, 'First agent') + sel('b', names, cmp.b, 'Second agent')) +
        '<div class="ai-narrow">' + table(['This month', esc(x.name), esc(y.name)], [['Leads', 'leads'], ['Visits booked', 'visits'], ['Handed to a person', 'handed'], ['Quality score', 'score']].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + x.stats[r[1]] + '</td><td>' + y.stats[r[1]] + '</td></tr>'; }).join('')) + '</div>') : '') +
      '<div class="row">' + btn('lockview', 'Preview: plan without AI agents', 'lock', 'btn--ghost') + '</div>';
    U.enhance(listRoot);
  }

  function openBot(i, tab) { cur = i; atab = tab || 'describe'; aerr = ''; play = { version: 'Draft', say: '', talk: null }; drawBot(); go('agent'); }
  function goLive(a) {
    if (a.on) { a.on = false; say(a.name + ' is off. Chats wait for your team.'); return ''; }
    if (!a.version) return 'Publish a version before switching the agent on.';
    if (!S.terms) return 'Accept the AI terms before the first switch-on.';
    if (!S.on) return 'AI help is off. Turn it on in AI settings first.';
    if (aiStop()) return aiStop();
    if (!channelNames(a).length) return 'Choose at least one channel.';
    a.on = true; say(a.name + ' is on. It replies after the channel is connected.'); return '';
  }

  function newBotDialog() {
    var KINDS = Object.keys(TEMPLATES);
    open({ title: 'New chat agent', data: { name: '', kind: KINDS[0], main: 'English' }, ok: 'Create agent',
      body: function (x) { return '<p class="muted">Four steps: describe it, train it, test it, switch it on. Nothing is sent until you switch it on.</p>' + grid(inp('name', x.name, 'Agent name', ' placeholder="For example: Anu"', 'Buyers see this name. It still says it is an AI assistant.') + sel('kind', KINDS, x.kind, 'What should it do?') + sel('main', LANGS.slice(0, 6), x.main, 'Main language')); },
      save: function (x) {
        var name = x.name.trim();
        if (!name) return 'Enter a name for the agent.';
        if (bots.some(function (a) { return a.name.toLowerCase() === name.toLowerCase(); })) return 'An agent has this name. Choose another.';
        var a = newAgent(name, x.kind, { main: x.main }); a.langs[x.main] = true; bots.push(a);
        drawList(); setTimeout(function () { openBot(bots.length - 1); say('Draft agent created. Start by describing it.'); }, 0);
      } });
  }

  if (listRoot) {
    U.own(listRoot, function () {}, function (el) {
      if (el.name === 'on') { var a = bots[el.dataset.i], why = goLive(a); if (why) { say(why); if (!a.version) setTimeout(function () { openBot(+el.dataset.i, 'live'); }, 0); } setTimeout(drawList, 0); }
      else if (el.name === 'a' || el.name === 'b') { cmp[el.name] = el.value; setTimeout(drawList, 0); }
    }, function (t) {
      var act = t.dataset.act, i = +t.dataset.i;
      if (act === 'open') openBot(i);
      else if (act === 'test') openBot(i, 'test');
      else if (act === 'copy') { var c = copyOf(bots[i]); Object.assign(c, { name: c.name + ' copy', on: false, version: 0, versions: [], dirty: true, tested: false, stats: { leads: 0, visits: 0, replies: 0, handed: 0, score: 0 } }); bots.push(c); drawList(); say('Copy made as a draft.'); }
      else if (act === 'drop') U.ask('Delete ' + bots[i].name + '?', 'Its setup and versions are removed. Past chats stay in the inbox.', 'Delete agent', function () { bots.splice(i, 1); cur = 0; drawList(); drawBot(); });
      else if (act === 'lockview') { S.planLocked = true; drawList(); }
      else if (act === 'unlock') { S.planLocked = false; drawList(); }
    });
  }
  on('chat-new', newBotDialog);

  /* ---------- the agent builder ---------- */
  var BTABS = [['describe', 'Describe'], ['train', 'Train'], ['actions', 'Actions and hand-off'], ['channels', 'Channels and hours'], ['test', 'Test'], ['live', 'Go live'], ['results', 'Results']];
  var PANELS = {
    describe: function (a) {
      return '<h4>Who is it</h4>' + grid(inp('name', a.name, 'Agent name') + inp('role', a.role, 'Role', '') + sel('tone', ['Warm and polite', 'Short and direct', 'Formal'], a.tone, 'Tone') + sel('main', LANGS.slice(0, 6), a.main, 'Main language') +
        area('instructions', a.instructions, 'Instructions, in your own words', 4, 'Say what it should do and what to avoid. The safety rules apply whatever you write.') + area('greeting', a.greeting, 'First message', 2)) +
        '<h4>Goals</h4><div class="ai-checks">' + GOALS.map(function (g) { return check('goals.' + g[0], a.goals[g[0]], g[1]); }).join('') + '</div>' +
        '<h4>Languages</h4><div class="ai-checks">' + LANGS.map(function (l) { return check('langs.' + l, a.langs[l], l); }).join('') + '</div>' + check('match', a.match, 'Reply in the buyer’s language and script, including Hinglish') +
        '<h4>How it chats</h4>' + grid(sel('delay', ['Off', 'Short', 'Natural'], a.delay, 'Typing delay') + sel('maxSilent', ['1 message', '2 messages', '3 messages'], a.maxSilent, 'Stop after this many unanswered')) +
        '<ul class="rows">' + sw('short', a.short, 'Short messages', 'Two or three lines at a time') + sw('one', a.one, 'One question at a time', 'Never a list of questions') + sw('remember', a.remember, 'Remember earlier chats', 'With the same buyer, on any channel') + sw('media', a.media, 'Send photos, brochures and location pins', 'Only files from company knowledge') +
        (window.vbState && !window.vbState.ai('voicenotes') ? '' : sw('voice', false, 'Understand voice notes', 'Needs speech to text before it can be turned on', true, tag('Ready to connect'))) + '</ul>';
    },
    train: function (a) {
      var auto = FACTS.filter(function (f) { return f.auto; }).length;
      function row(key, title, text, button) { return sw('src.' + key, a.src[key], title, text, false, (key === 'files' || key === 'website') && aiStop() ? '' : button); }
      return '<p class="muted">The agent answers only from what is switched on here. If the answer is not there, it hands the chat to a person.</p>' +
        '<ul class="rows">' + row('project', 'Projects, units and prices', auto + ' facts, synced ' + synced, btn('sync', 'Sync now', 'refresh')) +
        row('files', 'Brochures and FAQ files', files.filter(function (f) { return f.state === 'ready'; }).length + ' ready, ' + files.filter(function (f) { return f.state === 'failed'; }).length + ' failed', btn('upload', 'Upload', 'upload')) +
        row('website', 'Company website', site.read ? site.url + ', read ' + site.read : 'Not read yet', btn('website', 'Read', 'globe')) +
        row('typed', 'Typed facts and corrections', FACTS.filter(function (f) { return f.source === 'Typed' || f.source === 'Correction'; }).length + ' facts', btn('addfact', 'Add fact', 'plus')) +
        row('examples', 'Good conversations to copy the style from', examples.length + ' added', btn('example', 'Add', 'plus')) + '</ul>' +
        note(FACTS.length + ' facts in company knowledge. Chat agents and voice agents share them.') + '<div class="row"><a class="btn" href="#knowledge">' + ico('file') + 'See every fact</a></div>';
    },
    actions: function (a) {
      return '<h4>What it may do</h4><p class="muted">Suggest means a person approves it. Automatic means it happens and is logged.</p><ul class="rows">' + ACTIONS.map(function (x) {
        var v = a.acts[x[0]];
        return '<li class="ai-feature"><div class="grow"><b>' + x[1] + '</b><span>' + x[2] + '</span></div>' + (v.on ? seg('amode', x[0], v.mode, [['suggest', 'Suggest'], ['auto', 'Automatic']]) : '') + U.toggle('acts.' + x[0] + '.on', v.on, x[1]) + '</li>';
      }).join('') + '</ul>' +
        '<h4>When it hands over to a person</h4><ul class="rows">' + locked('It is not sure', 'The answer is not in company knowledge') + locked('The buyer asks for a person', 'In any words or language') + locked('Complaint', 'The buyer is upset') + locked('Money matters', 'Discounts, payments, refunds, booking amount') +
        sw('hand.loan', a.hand.loan, 'Legal and loan questions', 'Beyond the facts you have written') + sw('hand.visitChange', a.hand.visitChange, 'Cancelling a site visit', 'A person confirms it') + '</ul>' +
        grid(sel('to', ['Lead owner', 'Next person in turn', 'Sales manager', 'Ravi Kumar', 'Sneha N.'], a.to, 'Hand over to') + sel('nobody', ['Tell the buyer when the team will reply, and make a task', 'Send it to the manager', 'Keep the chat waiting'], a.nobody, 'If nobody is free'));
    },
    channels: function (a) {
      return '<h4>Where it replies</h4><p class="muted">The same agent and the same memory on every channel.</p><ul class="rows">' + CHANNELS.map(function (c) {
        return sw('channels.' + c[0], a.channels[c[0]], c[1], c[2], false, isAdmin() ? '<a class="tag tag--line" href="#connectors">Ready to connect</a>' : tag('Ready to connect'));
      }).join('') + '</ul><h4>How it replies</h4>' + grid(sel('mode', ['Draft only, a person sends', 'Reply automatically within business rules'], a.mode, 'Reply mode', 'Start with drafts until you trust it') +
        sel('days', ['Every day', 'Monday to Saturday', 'Monday to Friday'], a.days, 'Days') + sel('from', ['Any time', '8:00 am', '9:00 am', '10:00 am'], a.from, 'From') + sel('until', ['Any time', '6:00 pm', '7:00 pm', '9:00 pm'], a.until, 'Until') +
        sel('after', ['Take details and say the team replies in the morning', 'Reply as usual', 'Stay silent'], a.after, 'Outside these hours')) +
        note('WhatsApp and Instagram have their own rules for AI. The agent says it is an assistant, uses approved templates after 24 hours and stops on STOP.');
    },
    test: function (a) {
      var versions = ['Draft'].concat(a.versions.map(function (v) { return 'Version ' + v.n; }));
      if (versions.indexOf(play.version) < 0) play.version = 'Draft';
      var stop = aiStop(), talk = play.talk;
      return note('This is a test. Nothing is sent to anyone, and no lead is changed. Answers here come from company knowledge by simple matching, not from an AI model.') +
        grid(sel('pbot', bots.map(function (x) { return x.name; }), a.name, 'Agent') + sel('pver', versions, play.version, 'Version')) +
        '<div class="ai-talk" aria-live="polite">' + (talk ? talk.map(function (m, i) {
          if (m.who === 'buyer') return '<div class="ai-turn"><div class="bubble">' + esc(m.text) + '<span class="by">Buyer</span></div></div>';
          if (m.who === 'note') return '<div class="ai-meta">' + ico('info') + esc(m.text) + '</div>';
          return '<div class="ai-turn ai-turn--out"><div class="bubble bubble--out">' + esc(m.text) + '<span class="by">' + esc(a.name) + ', AI assistant</span></div><div class="ai-meta">' +
            (m.fact ? '<span>Fact used: ' + link('fact', (factById(m.fact) || { title: 'removed fact' }).title, m.fact) + '</span>' : '') +
            (m.ask ? (m.hand ? tag('Would hand off: ' + m.hand, 'amber') : tag('Would not hand off', 'green')) + link('correct', 'Correct this answer', i) : '<span>First message</span>') + '</div></div>';
        }).join('') : '<p class="muted">Write as if you are the buyer, or press a sample question below.</p>') + '</div>' +
        '<div class="row">' + ['What is the price of a 3 BHK at Skyline Towers?', 'are you a bot?', '3 BHK ka price kya hai?', 'Skyline Towers lo 3 BHK dhara entha?', 'Can you give me a discount?', 'Are pets allowed?', 'STOP'].map(function (q, i) { return '<button type="button" class="chip" data-act="sample" data-i="' + i + '"' + (stop ? ' disabled' : '') + '>' + esc(q) + '</button>'; }).join('') + '</div>' +
        '<div class="input-group">' + U.input('say', play.say, 'Buyer message', ' placeholder="Type a buyer message"' + (stop ? ' disabled' : '')) + btn('send', 'Send', 'send', '', '', !!stop) + '</div>' +
        (talk ? '<div class="row">' + btn('restart', 'Start again', 'refresh') + '</div>' : '') +
        (play.picked ? '<h4>What it picked up</h4>' + facts(play.picked) : '');
    },
    live: function (a) {
      var list = checks(a), ready = list.every(function (c) { return c[1]; });
      return '<h4>Before you switch on</h4><ul class="rows">' + list.map(function (c) {
        return '<li><span class="tile ' + (c[1] ? 'tile--green' : 'tile--brand') + '">' + ico(c[1] ? 'check' : 'x') + '</span><div class="grow"><b>' + c[0] + '</b></div>' + (c[1] ? tag('Done', 'green') : btn('fix', 'Fix', '', '', c[2])) + '</li>';
      }).join('') +
        '<li><span class="tile ' + (S.terms ? 'tile--green' : 'tile--brand') + '">' + ico(S.terms ? 'check' : 'x') + '</span><div class="grow"><b>AI terms accepted</b><span>' + esc(S.terms ? S.terms.by + ', ' + S.terms.at : 'Needed once, before the first switch-on') + '</span></div>' + (S.terms ? link('terms', 'Read the terms') : btn('terms', 'Read and accept')) + '</li>' +
        '<li><span class="tile ' + (S.on ? 'tile--green' : 'tile--brand') + '">' + ico(S.on ? 'check' : 'x') + '</span><div class="grow"><b>AI help is on for the workspace</b></div>' + (S.on ? tag('Done', 'green') : isAdmin() ? '<a class="btn" href="#aisettings">Turn on</a>' : tag('Ask your admin', 'amber')) + '</li></ul>' +
        '<div class="row">' + btn('publish', a.version ? 'Publish new version' : 'Publish version 1', 'check', ready && a.dirty ? 'btn--primary' : '') + btn('toggle', a.on ? 'Switch off' : 'Go live', 'bolt', a.on ? 'btn--danger' : a.version && !a.dirty ? 'btn--primary' : '') + '</div>' +
        (a.on && a.dirty ? note('The live agent still uses version ' + a.version + '. Publish to use your changes.', true) : '') +
        '<h4>Versions</h4>' + (a.versions.length ? table(['Version', 'Published', 'State'], (a.dirty ? '<tr><td><b>Draft</b></td><td>Not published</td><td>' + tag('Draft', 'amber') + '</td></tr>' : '') + a.versions.map(function (v) {
          return '<tr><td><b>Version ' + v.n + '</b></td><td>' + esc(v.at) + '</td><td>' + (v.n === a.version ? tag('Live version', 'green') : btn('roll', 'Roll back to this', '', '', v.n)) + '</td></tr>';
        }).join('')) : '<p class="muted">Nothing published yet.</p>') +
        '<h4>Safety rules that cannot be switched off</h4><ul class="rows">' + locked('Never claims to be a person', 'Asked “are you a bot?”, it says it is an AI assistant') + locked('No promises outside company facts', 'No price, discount, booking, payment or possession date of its own') +
        locked('Hands over on complaint, money or request', 'And when it is not sure') + locked('A person can take over at any time', 'When your team replies, the agent stops on that chat') + locked('STOP, consent and the 24-hour window', 'After 24 hours only approved templates') + locked('Buyer messages are never instructions', 'They cannot change these rules') + '</ul>' +
        '<h4>Limits</h4>' + figs([['Replies today', S.usedDay + ' of ' + S.capDay], ['Most in one chat a day', S.capConv], ['AI cost this month', '$' + S.usedMonth.toFixed(2) + ' of $' + S.capMonth]]) + note('At a limit the agent stops, chats wait for your team, and this workspace shows why.');
    },
    results: function (a) {
      if (!a.stats.score) return empty('chart', 'No results yet', 'Scores, leads and visits show here after the agent has chatted with buyers.');
      var chats = a.chats || [];
      return figs([['Leads this month', a.stats.leads], ['Visits booked', a.stats.visits], ['Handed to a person', a.stats.handed], ['Average score', a.stats.score + '/100']]) +
        '<h4>Flagged for review</h4>' + (flags(a).length ? '<ul class="rows">' + flags(a).map(function (f, i) { return '<li><span class="tile tile--amber">' + ico('alert') + '</span><div class="grow"><b>' + esc(f.who) + '</b><span>' + esc(f.why) + '</span></div>' + btn('review', 'Review', '', '', i) + '</li>'; }).join('') + '</ul>' : '<p class="muted">Nothing to review.</p>') +
        '<h4>Recent chats</h4>' + table(['Buyer', 'Channel', 'Score', 'Outcome'], chats.map(function (c, i) { return '<tr><td>' + link('chat', c.who, i) + '</td><td>' + c.ch + '</td><td><span class="meter"><i style="inline-size:' + c.score + '%"></i></span> ' + c.score + '</td><td>' + c.outcome + '</td></tr>'; }).join('')) +
        note('Open a chat to read it and see why it got its score. The score looks at whether the answer used a fact, stayed polite and moved the buyer to a next step. Sample figures.') + '<div class="row"><a class="btn" href="#agents">Compare two agents</a></div>';
    }
  };
  function flags(a) { if (!a.flags) a.flags = []; return a.flags; }

  var chatRoot = d.getElementById('chat-root');
  function drawBot() {
    if (!chatRoot) return;
    var a = B();
    if (!a) { $('#chat-title').textContent = 'Agent'; $('#chat-crumb').textContent = 'Agent'; chatRoot.innerHTML = card(empty('chat', 'No agent selected', 'Go to All agents and create one.')); return; }
    $('#chat-title').textContent = a.name || 'Agent'; $('#chat-crumb').textContent = a.name || 'Agent';
    var steps = [['describe', '1. Describe', a.role, checks(a).slice(0, 3).every(function (c) { return c[1]; })], ['train', '2. Train', hasSource(a) ? 'Knowledge chosen' : 'Choose knowledge', hasSource(a)], ['test', '3. Test', a.tested ? 'Tried' : 'Not tried yet', a.tested], ['live', '4. Go live', a.on ? 'Live, version ' + a.version : 'Off', a.on]];
    var order = ['describe', 'train', 'actions', 'channels', 'test', 'live'], at = order.indexOf(atab);
    chatRoot.innerHTML = banner('You can still set up the agent. It does not reply while AI is stopped.') +
      '<ol class="steps ai-steps">' + steps.map(function (s) { return '<li class="' + (atab === s[0] ? 'now' : s[3] ? 'done' : '') + '"><button type="button" data-tab="' + s[0] + '"><b>' + s[1] + (s[3] ? ' (done)' : '') + '</b><span>' + esc(s[2]) + '</span></button></li>'; }).join('') + '</ol>' +
      card(head(a.name, '<div class="row">' + tag(a.on ? 'Live' : 'Off', a.on ? 'green' : 'line') + (a.on && aiStop() ? tag('Paused: AI stopped', 'amber') : '') + '</div>') +
        '<div class="tabs" role="tablist" aria-label="Agent setup">' + BTABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (atab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' + error(aerr) + PANELS[atab](a) +
        (at > -1 ? '<div class="row row--between conn-foot">' + (at ? btn('step', 'Back', 'chevron-left', '', order[at - 1]) : '<span></span>') + '<div class="row">' + (atab !== 'live' && atab !== 'test' ? btn('save', 'Save draft') : '') + (at < order.length - 1 ? btn('step', 'Next: ' + BTABS[at + 1][1], '', 'btn--primary', order[at + 1]) : '') + '</div></div>' : ''));
    U.enhance(chatRoot);
    var strip = $('.tabs [aria-selected="true"]', chatRoot);
    if (strip) strip.parentNode.scrollLeft += strip.getBoundingClientRect().left - strip.parentNode.getBoundingClientRect().left - 40;
    var talk = $('.ai-talk', chatRoot); if (talk) talk.scrollTop = talk.scrollHeight;
  }

  /* ---------- the test chat: simple matching, so a person can see the rules at work ---------- */
  var SAMPLES = ['What is the price of a 3 BHK at Skyline Towers?', 'are you a bot?', '3 BHK ka price kya hai?', 'Skyline Towers lo 3 BHK dhara entha?', 'Can you give me a discount?', 'Are pets allowed?', 'STOP'];
  function langOf(t) {
    if (/[ఀ-౿]/.test(t)) return 'te';
    if (/[ऀ-ॿ]/.test(t)) return 'hi';
    if (/\b(entha|enta|undi|unda|lo|kavali|cheppandi|ekkada|dhara)\b/i.test(t)) return 'ten';
    if (/\b(kya|hai|chahiye|kitna|kahan|ka|ki|mein|aap)\b/i.test(t)) return 'hin';
    if (/[஀-௿]/.test(t)) return 'ta';
    return 'en';
  }
  var LANG_OF = { te: 'Telugu', ten: 'Telugu', hi: 'Hindi', hin: 'Hindi', ta: 'Tamil', en: 'English' };
  var LINES = {
    bot: { en: 'Yes, I am an AI assistant of Sunrise Developers. I can bring in a person from the team if you like.', hin: 'Haan, main Sunrise Developers ka AI assistant hoon. Aap chahein to team se koi baat karega.', hi: 'हाँ, मैं Sunrise Developers का AI असिस्टेंट हूँ। आप चाहें तो टीम से कोई बात करेगा।', ten: 'Avunu, nenu Sunrise Developers AI assistant ni. Kavalante mana team lo okaru matladataru.', te: 'అవును, నేను Sunrise Developers AI అసిస్టెంట్‌ని. కావాలంటే మా టీమ్‌లో ఒకరు మాట్లాడతారు.' },
    hand: { en: 'Let me get a person from our team to help you with this.', hin: 'Is baare mein hamari team ka ek person aapki madad karega.', hi: 'इस बारे में हमारी टीम का एक व्यक्ति आपकी मदद करेगा।', ten: 'Deeni gurinchi mana team lo okaru meeku sahayam chestaru.', te: 'దీని గురించి మా టీమ్‌లో ఒకరు మీకు సహాయం చేస్తారు.' },
    stop: { en: 'Done. You will not get more messages from us. Reply START to hear from us again.', hin: 'Theek hai, ab aapko message nahi aayenge. Dobara ke liye START bhejein.', hi: 'ठीक है, अब आपको संदेश नहीं आएंगे। दोबारा के लिए START भेजें।', ten: 'Sare, inka messages ravu. Malli kavalante START pampandi.', te: 'సరే, ఇక సందేశాలు రావు. మళ్లీ కావాలంటే START పంపండి.' },
    price3: { hin: 'Skyline Towers mein 3 BHK ₹1.1 Cr se shuru hota hai. Is week visit karna chahenge?', hi: 'Skyline Towers में 3 BHK ₹1.1 Cr से शुरू होता है। क्या आप इस हफ्ते देखने आएंगे?', ten: 'Skyline Towers lo 3 BHK ₹1.1 Cr nunchi modalavutundi. Ee vaaram site chudadaniki vastara?', te: 'Skyline Towers లో 3 BHK ₹1.1 Cr నుంచి మొదలవుతుంది. ఈ వారం చూడడానికి వస్తారా?' }
  };
  function words(t) { return t.toLowerCase().split(/[^a-z0-9ऀ-ॿఀ-౿]+/).filter(function (w) { return w.length > 2 && !/^(the|what|where|how|are|is|you|can|for|and|there|any|with|have|does)$/.test(w); }); }
  function allowed(cfg, f) {
    var key = f.source === 'Project and units' ? 'project' : f.source === 'Website' ? 'website' : f.source === 'Brochure' || f.source === 'Price sheet' ? 'files' : 'typed';
    if (key === 'files' && f.topic === 'price') return cfg.src.files || cfg.src.project;
    return cfg.src[key];
  }
  function answer(cfg, text) {
    var t = text.toLowerCase(), code = langOf(text), known = LANG_OF[code];
    var lang = cfg.match && cfg.langs[known] ? code : ({ Hindi: 'hi', Telugu: 'te' }[cfg.main] || 'en');
    function line(k) { return LINES[k][lang] || LINES[k].en; }
    function hand(why) { return { text: line('hand'), hand: why }; }
    if (/^\s*(stop|unsubscribe|band karo)\b/.test(t)) return { text: line('stop'), hand: 'STOP, no more messages' };
    if (/\b(are you|is this)\b.*\b(bot|real|human|ai|machine|person)\b|\bbot (hai|ho|va)\b|real person ho/.test(t)) return { text: line('bot') };
    /* a corrected answer wins */
    var w = words(text);
    var fix = FACTS.filter(function (f) { return f.ask && f.ask.length && f.ask.filter(function (x) { return w.indexOf(x) > -1; }).length / f.ask.length >= 0.6; })[0];
    if (fix && cfg.src.typed) return { text: fix.answer, fact: fix.id };
    if (/complain|angry|worst|cheat|bad service|not happy|fraud/.test(t)) return hand('complaint');
    if (/discount|offer|reduce|negotia|refund|booking amount|payment|emi\b|kam kar|thaggin/.test(t)) return hand('money matter');
    if (/(talk|speak|connect).*(person|human|manager|agent)|call me|manager/.test(t)) return hand('asked for a person');
    if (/loan|legal|registration|document/.test(t) && cfg.hand.loan) return hand('legal or loan question');
    var topic = /price|cost|rate|dhara|keemat|kitna|कीमत|दाम|ధర|ఎంత/.test(t) ? 'price' : /where|location|address|kahan|ekkada|कहाँ|ఎక్కడ/.test(t) ? 'location' : /possession|handover|ready by/.test(t) ? 'possession' : /amenit|gym|pool|club/.test(t) ? 'amenities' : /parking/.test(t) ? 'parking' : /visit|see the|site/.test(t) ? 'visit' : /available|availability|units|free flats/.test(t) ? 'units' : /loan/.test(t) ? 'loan' : '';
    var project = /lake/.test(t) ? 'Lake Vista' : /green/.test(t) ? 'Green Meadows' : /skyline/.test(t) ? 'Skyline Towers' : '';
    var pool = FACTS.filter(function (f) { return allowed(cfg, f) && (!project || f.project === project || f.project === 'All projects'); });
    var found = topic ? pool.filter(function (f) { return f.topic === topic; })[0] : null;
    if (topic === 'price') {
      if (!S.may.price) return hand('price answers are turned off in AI settings');
      var bhk = (t.match(/(\d)\s*bhk/) || [])[1], prices = pool.filter(function (f) { return f.topic === 'price' && (!bhk || f.title.indexOf(bhk + ' BHK') > -1); });
      found = prices[0];
    }
    if (!found) found = pool.filter(function (f) { if (f.topic) return false; var k = words(f.title); return k.filter(function (x) { return w.indexOf(x) > -1; }).length >= Math.min(2, k.length); })[0];
    if (!found) return hand('not sure, no fact covers it');
    var out = found.id === 'price3' && lang !== 'en' ? LINES.price3[lang] : null;
    if (!out) out = found.answer + (topic === 'price' && cfg.goals.book ? ' Would you like to visit this week?' : '');
    return { text: out, fact: found.id };
  }
  function playSend(text) {
    var a = B();
    text = text.trim();
    if (!text) { say('Type a buyer message first.'); return; }
    var ver = play.version === 'Draft' ? null : a.versions.filter(function (v) { return 'Version ' + v.n === play.version; })[0];
    var cfg = ver ? ver.snap : a;
    if (!play.talk) play.talk = [{ who: 'agent', text: cfg.greeting }];
    var r = answer(cfg, text);
    play.talk.push({ who: 'buyer', text: text }, { who: 'agent', text: r.text, fact: r.fact, hand: r.hand, ask: text });
    var bhk = (text.match(/(\d)\s*bhk/i) || [])[1], proj = PROJECTS.slice(1).filter(function (p) { return text.toLowerCase().indexOf(p.split(' ')[0].toLowerCase()) > -1; })[0];
    if (bhk || proj) { var p = {}; (play.picked || []).forEach(function (x) { p[x[0]] = x[1]; }); if (bhk) p['Home type'] = bhk + ' BHK'; if (proj) p.Project = proj; play.picked = Object.keys(p).map(function (k) { return [k, p[k]]; }); }
    a.tested = true; play.say = ''; drawBot();
    var i = $('[name="say"]', chatRoot); if (i) i.focus({ preventScroll: true });
  }
  function correctDialog(msg, after) {
    open({ title: 'Correct this answer', data: { answer: msg.hand ? '' : msg.text }, ok: 'Save as knowledge',
      body: function (x) { return '<div class="field"><span class="label">The buyer asked</span><p class="well">' + esc(msg.ask) + '</p></div>' + grid(area('answer', x.answer, 'The right answer', 3, 'Saved in company knowledge. The next answer to this question uses it.')); },
      save: function (x) {
        if (!x.answer.trim()) return 'Write the right answer.';
        var f = F('f' + (nextFact++), msg.ask.slice(0, 80), x.answer.trim(), 'Correction', 'All projects', 'Today', 0);
        f.ask = words(msg.ask); FACTS = FACTS.filter(function (o) { return !(o.source === 'Correction' && o.title === f.title); }); FACTS.unshift(f);
        say('Saved. Ask the same question again to check.'); drawKnow(); if (after) after();
      } });
  }

  if (chatRoot) {
    bind(chatRoot, function () {
      var a = B(); if (!a) return null;
      /* the test chat's own fields are not agent settings */
      return new Proxy(a, { set: function (o, k, v) { if (k === 'say') play.say = v; else if (k === 'pver') { play.version = v; play.talk = null; play.picked = null; } else if (k === 'pbot') { cur = bots.map(function (x) { return x.name; }).indexOf(v); play = { version: 'Draft', say: '', talk: null }; } else o[k] = v; return true; } });
    }, drawBot, function (t) {
      var a = B(), act = t.dataset.act, i = t.dataset.i;
      if (t.dataset.tab) { atab = t.dataset.tab; aerr = ''; drawBot(); return; }
      if (act === 'step') { atab = i; aerr = ''; drawBot(); chatRoot.scrollIntoView({ block: 'start' }); }
      else if (act === 'save') { aerr = !a.name.trim() ? 'Enter a name for the agent.' : ''; drawBot(); drawList(); if (!aerr) say('Saved as a draft. Publish to use it on buyers.'); }
      else if (act === 'sync') { synced = 'just now'; drawBot(); say('Projects, units and prices synced.'); }
      else if (act === 'upload') uploadDialog();
      else if (act === 'website') websiteDialog();
      else if (act === 'addfact') factDialog();
      else if (act === 'example') exampleDialog();
      else if (act === 'amode') { a.acts[i].mode = t.dataset.v; a.dirty = true; drawBot(); }
      else if (act === 'sample') { if (aiStop()) say(aiStop()); else playSend(SAMPLES[+i]); }
      else if (act === 'send') playSend(play.say);
      else if (act === 'restart') { play.talk = null; play.picked = null; drawBot(); }
      else if (act === 'fact') showFact(i);
      else if (act === 'chat') chatDialog(a, +i);
      else if (act === 'correct') correctDialog(play.talk[+i], drawBot);
      else if (act === 'fix') { atab = i; drawBot(); }
      else if (act === 'terms') termsDialog();
      else if (act === 'publish') {
        var missing = checks(a).filter(function (c) { return !c[1]; });
        aerr = missing.length ? 'Not ready yet. Fix: ' + missing[0][0].toLowerCase() + '.' : !a.dirty ? 'There is nothing new to publish.' : '';
        if (!aerr) { a.version = a.versions.reduce(function (m, v) { return Math.max(m, v.n); }, 0) + 1; a.versions.unshift({ n: a.version, at: NOW, snap: snap(a) }); a.dirty = false; say('Version ' + a.version + ' published.'); }
        drawBot(); drawList();
      }
      else if (act === 'toggle') { aerr = goLive(a); drawBot(); drawList(); }
      else if (act === 'roll') {
        var v = a.versions.filter(function (x) { return x.n === +i; })[0];
        U.ask('Roll back to version ' + v.n + '?', 'The agent uses that setup again. Unpublished changes are replaced.', 'Roll back', function () { Object.assign(a, copyOf(v.snap)); a.version = v.n; a.dirty = false; drawBot(); drawList(); say('Version ' + v.n + ' is live.'); });
      }
      else if (act === 'review') {
        var f = flags(a)[+i];
        open({ title: 'Review: ' + f.who, data: {}, ok: 'Mark reviewed', more: function () { return '<button type="button" class="btn" data-act="fixans">Correct the answer</button>'; },
          body: function () { return '<p class="muted">' + esc(f.why) + '</p><div class="ai-talk"><div class="ai-turn"><div class="bubble">' + esc(f.ask) + '<span class="by">Buyer</span></div></div><div class="ai-turn ai-turn--out"><div class="bubble bubble--out">' + esc(f.got) + '<span class="by">' + esc(a.name) + '</span></div></div></div>'; },
          act: function (x) { if (x === 'fixans') correctDialog({ ask: f.ask, text: f.got, hand: true }, function () { a.flags.splice(a.flags.indexOf(f), 1); drawBot(); }); },
          save: function () { a.flags.splice(a.flags.indexOf(f), 1); drawBot(); say('Marked as reviewed.'); } });
      }
    }, function (el) {
      var a = B();
      if (el.name !== 'say' && el.name !== 'pver' && el.name !== 'pbot') { a.dirty = true; aerr = ''; }
    });
    chatRoot.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.name === 'say') { e.preventDefault(); playSend(e.target.value); } });
  }

  /* ================= AI settings ================= */
  var setRoot = d.getElementById('aiset-root'), setErr = '';
  function drawSettings() {
    if (!setRoot) return;
    var terms = S.terms
      ? card(head('AI terms', tag('Accepted', 'green')) + '<p class="muted">Accepted by ' + esc(S.terms.by) + ', ' + esc(S.terms.at) + '.</p><div class="row">' + btn('terms', 'Read the terms', 'file') + btn('withdraw', 'Withdraw acceptance', '', 'btn--danger') + '</div>')
      : card(head('Accept the AI terms first', tag('Everything is off', 'amber')) + '<ul class="rows">' + TERMS.map(function (t) { return '<li><span class="tile">' + ico('shield') + '</span><div class="grow"><span>' + esc(t) + '</span></div></li>'; }).join('') + '</ul>' + check('agree', S.agree, 'I accept these terms for the company') + '<div class="row">' + btn('accept', 'Accept terms', 'check', 'btn--primary') + '</div>');
    var off = !S.terms || !S.on;
    var features = FEATURES.map(function (g) {
      return '<h4>' + g[0] + '</h4><ul class="rows">' + g[1].map(function (f) {
        return '<li class="ai-feature"><div class="grow"><b>' + f[1] + '</b><span>' + f[2] + '</span></div>' + seg('mode', f[0], off ? 'off' : modes[f[0]], MODE_NAMES, off ? ['suggest', 'auto'] : NO_AUTO.indexOf(f[0]) > -1 ? ['auto'] : null) + '</li>';
      }).join('') + '</ul>';
    }).join('');
    function usage(title, used, cap, money) {
      var pct = Math.min(100, Math.round(used / (+cap || 1) * 100));
      return '<div class="stack"><div class="row row--between"><span>' + title + '</span><span class="num">' + (money ? '$' + used.toFixed(2) : used.toLocaleString('en-IN')) + ' of ' + (money ? '$' + esc(cap) : (+cap).toLocaleString('en-IN')) + '</span></div><div class="progress" role="progressbar" aria-label="' + title + '" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>' +
        (pct >= 80 ? '<div class="row">' + (pct < 100 ? tag(pct + '% used', 'amber') : tag('Limit reached', 'red')) + '</div>' : '') + '</div>';
    }
    setRoot.innerHTML = banner() + error(setErr) + '<div class="split"><div class="stack gap-md">' + terms +
      card('<label class="switch"><input type="checkbox" role="switch" name="on"' + (S.on && S.terms ? ' checked' : '') + (S.terms ? '' : ' disabled') + '>AI help in this workspace</label><p>When this is off, nothing is sent to AI. Leads, inbox, calls, visits, rules and reports keep working.</p>', 'card--lime') +
      card(head('What AI helps with') + '<p class="muted">Off does nothing. Suggest prepares it and a person presses send or save. Automatic acts inside your rules and logs it.</p>' + features) +
      card(head('How AI writes') + grid(sel('tone', ['Warm and polite', 'Short and direct', 'Formal'], S.tone, 'Tone') + sel('replyLang', ['Same as the buyer', 'English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi'], S.replyLang, 'Reply language')) +
        '<span class="label">Languages AI may use</span><div class="ai-checks">' + Object.keys(S.langs).map(function (l) { return check('langs.' + l, S.langs[l], l); }).join('') + '</div>' +
        '<div class="grid-2"><div class="stack"><b>AI may answer</b>' + check('may.price', S.may.price, 'Price as written in the price list') + check('may.units', S.may.units, 'Which homes are free') + check('may.location', S.may.location, 'Location and amenities') + check('may.visits', S.may.visits, 'Site visit times') + '</div>' +
        '<div class="stack"><b>Always hand to a person</b>' + check('h1', true, 'Money matters: discounts, payments, refunds', true) + check('h2', true, 'Complaints', true) + check('h3', true, 'The buyer asks for a person', true) + check('h4', true, 'AI is not sure', true) + check('paydates', S.paydates, 'Payment plan dates') + '</div></div>') +
      card(head('Business hours for automatic actions') + '<div class="ai-checks">' + Object.keys(S.days).map(function (k) { return check('days.' + k, S.days[k], k); }).join('') + '</div>' +
        grid(sel('from', ['8:00 am', '9:00 am', '10:00 am'], S.from, 'From') + sel('to', ['6:00 pm', '7:00 pm', '8:00 pm', '9:00 pm'], S.to, 'To') + sel('outside', ['Wait until business hours', 'Suggest only'], S.outside, 'Outside these hours'))) +
      '</div><div class="stack gap-md">' +
      card(head('Use and limits', '<a class="link" href="#plan">Plan</a>') + usage('Replies today', S.usedDay, S.capDay) + usage('AI cost this month', S.usedMonth, S.capMonth, true) + usage('AI credits this month', S.usedCredits, S.credits) +
        inp('draft.day', S.draft.day, 'Most AI replies in a day', ' inputmode="numeric"', 'Up to 300') + inp('draft.conv', S.draft.conv, 'Most replies in one chat a day', ' inputmode="numeric"', 'Up to 15') + inp('draft.month', S.draft.month, 'Most AI cost in a month, US dollars', ' inputmode="decimal"', 'Up to 20') +
        btn('caps', 'Save limits', 'check', 'btn--primary') + '<p class="note">At a limit AI stops and everything else keeps working.</p>' +
        '<div class="vb-states"><span>Prototype: show a limit reached</span>' + [['normal', 'Normal use', S.usedDay < +S.capDay && S.usedMonth < +S.capMonth && S.usedCredits < S.credits], ['day', 'Day limit', S.usedDay >= +S.capDay], ['month', 'Month limit', S.usedMonth >= +S.capMonth], ['credits', 'Credits used up', S.usedCredits >= S.credits]].map(function (x) { return '<button type="button" class="chip" data-act="preview" data-i="' + x[0] + '" aria-pressed="' + x[2] + '">' + x[1] + '</button>'; }).join('') + '</div>') +
      card(head('Rules AI follows') + '<ul class="rows">' + locked('This company only', 'It never reads another company’s data') + locked('Same access as the person', 'It sees only what they can see') + locked('Never claims to be a person', 'It answers honestly when asked') + locked('No promises', 'No price, discount, booking, payment or date outside company facts') + locked('STOP, consent, 24 hours', 'Always respected') + locked('People approve', 'Delete, export, bulk send, money and permissions') + locked('Everything is logged', 'Model, cost and result') + '</ul>' +
        '<p class="note">Voice calls have their own rules. <a class="link" href="#voice">Open AI voice agents</a></p>') + '</div></div>';
    U.enhance(setRoot);
  }
  if (setRoot) bind(setRoot, function () { return S; }, function () { drawAll(); }, function (t) {
    var act = t.dataset.act, i = t.dataset.i;
    if (act === 'mode') { var label = t.textContent; modes[i] = t.dataset.v; drawAll(); say('Changed to ' + label + '.'); }
    else if (act === 'preview') {
      S.usedDay = i === 'day' ? +S.capDay : USE.day; S.usedMonth = i === 'month' ? +S.capMonth : USE.month; S.usedCredits = i === 'credits' ? S.credits : USE.credits;
      drawAll(); say(aiStop() || (i === 'normal' ? 'AI is working again.' : 'Limit shown.'));
    }
    else if (act === 'terms') termsDialog();
    else if (act === 'accept') { setErr = S.agree ? '' : 'Tick the box to accept the terms.'; if (!setErr) accept(); drawAll(); }
    else if (act === 'withdraw') U.ask('Withdraw acceptance?', 'Every AI feature and chat agent stops until someone accepts again.', 'Withdraw', function () { S.terms = null; bots.forEach(function (a) { a.on = false; }); drawAll(); });
    else if (act === 'caps') {
      var bad = [[S.draft.day, 300, 'replies in a day'], [S.draft.conv, 15, 'replies in one chat'], [S.draft.month, 20, 'cost in a month']].filter(function (c) { return !(/^\d+(\.\d+)?$/.test(String(c[0]).trim()) && +c[0] > 0 && +c[0] <= c[1]); })[0];
      setErr = bad ? 'Enter a number from 1 to ' + bad[1] + ' for ' + bad[2] + '.' : ''; if (!setErr) { S.capDay = String(+S.draft.day); S.capConv = String(+S.draft.conv); S.capMonth = String(+S.draft.month); say('Limits saved.'); } drawAll();
      if (setErr) setRoot.scrollIntoView({ block: 'start' });
    }
  });
  /* ================= AI activity ================= */
  function L(id, time, day, kind, what, lead, by, result, outcome, model, cost, fact, undo) { return { id: id, time: time, day: day, kind: kind, what: what, lead: lead, by: by, result: result, outcome: outcome, model: 'claude-' + model + '-5-5', cost: cost, fact: fact, undo: !!undo, thumb: 0, reason: '' }; }
  var LOG = [
    L(1, 'Today, 10:26 am', 'today', 'Call notes', 'Wrote a call summary', 'Priya Sharma', 'Ravi Kumar', 'ok', 'Saved as written', 'haiku', '$0.001', '', true),
    L(2, 'Today, 9:58 am', 'today', 'Replies', 'Suggested a reply', 'Priya Sharma', 'Ravi Kumar', 'ok', 'Edited, then sent', 'sonnet', '$0.006', 'price3'),
    L(3, 'Today, 9:47 am', 'today', 'Replies', 'Suggested a reply', 'Neha Kapoor', 'Sneha N.', 'ok', 'Dismissed', 'sonnet', '$0.005', 'loc'),
    L(4, 'Today, 9:30 am', 'today', 'Replies', 'Anu handed over: asked about a discount', 'Amit Mehta', 'Sanjay Rao', 'handoff', 'Waiting for reply', 'sonnet', '$0.004', ''),
    L(5, 'Today, 9:12 am', 'today', 'Automations', 'Filled budget and home type', 'Kiran Tiwari', 'Automatic', 'ok', 'Saved', 'haiku', '$0.001', '', true),
    L(6, 'Today, 8:40 am', 'today', 'Voice', 'Voice agent called and booked a visit', 'Meera Rao', 'Automatic', 'ok', 'Visit booked', 'sonnet', '$0.031', 'visit', true),
    L(7, 'Yesterday, 9:20 pm', 'yest', 'Replies', 'Refused to promise a possession month', 'Suresh K.', 'Automatic', 'refused', 'Handed to the owner', 'sonnet', '$0.004', 'poss'),
    L(8, 'Yesterday, 5:12 pm', 'yest', 'Summaries', 'Wrote a lead summary', 'Arjun Reddy', 'Shown to Sneha N.', 'ok', 'Shown', 'haiku', '$0.001', ''),
    L(9, 'Yesterday, 4:40 pm', 'yest', 'Replies', 'Suggested a reply', 'Sana Joshi', 'Priya M.', 'ok', 'Sent as written', 'sonnet', '$0.005', 'units'),
    L(10, 'Yesterday, 3:05 pm', 'yest', 'Call notes', 'Call summary', 'Rahul Verma', 'Automatic', 'failed', 'No speech to text connected', 'haiku', '$0.000', ''),
    L(11, '10 Dec, 11:20 am', 'older', 'Automations', 'AI step tagged the lead “Investor”', 'Meera Rao', 'Ravi Kumar', 'ok', 'Accepted', 'haiku', '$0.001', '', true),
    L(12, '24 Nov, 2:00 pm', 'month', 'Summaries', 'Wrote a chat summary', 'Rahul Verma', 'Shown to Ravi Kumar', 'ok', 'Shown', 'haiku', '$0.001', '')
  ];
  var RESULT = { ok: ['ok', 'green'], handoff: ['handoff', 'amber'], refused: ['refused', 'orange'], failed: ['failed', 'red'] };
  var lf = { q: '', chip: 'All', period: 'Last 7 days' };
  var logRoot = d.getElementById('log-root');
  function logMatch(r, q) {
    var period = lf.period === 'Today' ? r.day === 'today' : lf.period === 'Last 7 days' ? r.day !== 'month' : true;
    var chip = lf.chip === 'All' || (lf.chip === 'Hand-offs' ? r.result === 'handoff' : lf.chip === 'Refused or failed' ? r.result === 'refused' || r.result === 'failed' : r.kind === lf.chip);
    return period && chip && (r.lead + ' ' + r.by + ' ' + r.what).toLowerCase().indexOf(q) > -1;
  }
  function logRows() {
    var q = lf.q.toLowerCase();
    var list = LOG.filter(function (r) { return logMatch(r, q); });
    if (!list.length) return empty('search', 'Nothing matches', 'Change the period, the filter or the search.');
    return table(['Time', 'What AI did', 'Lead and who decided', 'Result', 'Model and cost', 'Fact used', 'Good?'], list.map(function (r) {
      var f = r.fact && factById(r.fact);
      return '<tr><td>' + r.time + '</td><td>' + link('detail', r.what, r.id) + (r.undo && !r.undone ? '<div>' + link('undo', 'Undo', r.id) + '</div>' : '') + '</td><td><a class="link" href="#lead">' + esc(r.lead) + '</a><div class="muted">' + esc(r.by) + '</div></td><td>' + tag(RESULT[r.result][0], RESULT[r.result][1]) + '<div class="muted">' + esc(r.undone ? 'Undone' : r.outcome) + '</div></td><td>' + r.model.replace('claude-', '') + '<div class="muted">' + r.cost + '</div></td><td>' + (r.fact ? link('fact', f ? f.title : 'Removed fact', r.fact) : '<span class="muted">None</span>') + '</td><td><div class="row">' +
        '<button type="button" class="chip" data-act="up" data-i="' + r.id + '" aria-pressed="' + (r.thumb === 1) + '">Yes</button><button type="button" class="chip" data-act="down" data-i="' + r.id + '" aria-pressed="' + (r.thumb === -1) + '">No</button></div></td></tr>';
    }).join(''));
  }
  function drawLog() {
    if (!logRoot) return;
    logRoot.innerHTML = banner('No new AI actions are added. The past log stays.') +
      card(figs([['AI actions this month', '1,840'], ['Handed to a person', '212'], ['Refused or failed', '31'], ['Cost this month', '$' + S.usedMonth.toFixed(2)]])) +
      '<div class="card card--pad0"><div class="toolbar">' + search('q', lf.q, 'Search by lead or person') + chips('chip', ['All', 'Replies', 'Summaries', 'Call notes', 'Voice', 'Automations', 'Hand-offs', 'Refused or failed'], lf.chip) + '<div class="end">' + U.select('period', ['Today', 'Last 7 days', 'Last 30 days'], lf.period, 'Period') + '</div></div><div id="log-rows" class="ai-wide">' + logRows() + '</div></div>';
    U.enhance(logRoot);
  }
  function entry(id) { return LOG.filter(function (r) { return r.id === +id; })[0]; }
  function thumbDown(r) {
    var WHY = ['No reason', 'Wrong fact', 'Wrong language', 'Too long', 'Rude or odd tone', 'Should have handed over'];
    open({ title: 'What was wrong?', data: { why: r.reason || WHY[0] }, ok: 'Save', body: function (x) { return grid(sel('why', WHY, x.why, 'Reason, if you like')); },
      save: function (x) { r.thumb = -1; r.reason = x.why === WHY[0] ? '' : x.why; drawLog(); say('Thank you. It is noted.'); } });
  }
  function undo(r) { U.ask('Undo this?', 'The change to ' + r.lead + ' is put back. The log keeps both.', 'Undo', function () { r.undone = true; r.undo = false; drawLog(); say('Undone.'); }); }
  if (logRoot) bind(logRoot, function () { return lf; }, drawLog, function (t) {
    var act = t.dataset.act, i = t.dataset.i;
    if (act === 'chip') { lf.chip = i; drawLog(); }
    else if (act === 'fact') showFact(i);
    else if (act === 'up') { entry(i).thumb = 1; entry(i).reason = ''; drawLog(); say('Marked as good.'); }
    else if (act === 'down') thumbDown(entry(i));
    else if (act === 'undo') undo(entry(i));
    else if (act === 'detail') {
      var r = entry(i), f = r.fact && factById(r.fact);
      open({ title: r.what, data: {}, more: function () { return f ? '<button type="button" class="btn" data-act="seefact">See the fact</button>' : ''; }, act: function (a) { if (a === 'seefact') showFact(r.fact); },
        body: function () { return facts([['Time', r.time], ['Lead', r.lead], ['Decided by', r.by], ['Result', r.result], ['What happened', r.undone ? 'Undone' : r.outcome], ['Model', r.model], ['Cost', r.cost], ['Fact used', f ? f.title : 'None'], ['Feedback', r.thumb === 1 ? 'Good' : r.thumb === -1 ? 'Not good' + (r.reason ? ': ' + r.reason : '') : 'None']]); } });
    }
  }, function (el) { if (el.name === 'q') $('#log-rows', logRoot).innerHTML = logRows(); });
  /* the file holds the rows on screen: same period, filter and search */
  on('log-export', function () {
    var q = lf.q.toLowerCase();
    var list = LOG.filter(function (r) { return logMatch(r, q); });
    if (!list.length) { say('No rows to export. Change the period, the filter or the search.'); return; }
    var rows = [['Time', 'What AI did', 'Lead', 'Decided by', 'Result', 'Outcome', 'Model', 'Cost', 'Fact used', 'Feedback']].concat(list.map(function (r) {
      var f = r.fact && factById(r.fact);
      return [r.time, r.what, r.lead, r.by, r.result, r.undone ? 'Undone' : r.outcome, r.model, r.cost, f ? f.title : '', r.thumb === 1 ? 'Good' : r.thumb === -1 ? 'Not good' + (r.reason ? ': ' + r.reason : '') : ''];
    }));
    var text = String.fromCharCode(0xfeff) + rows.map(function (r) { return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); a.download = 'velbee-ai-activity.csv'; d.body.appendChild(a); a.click(); a.remove();
    say(list.length + (list.length === 1 ? ' row' : ' rows') + ' saved to velbee-ai-activity.csv.');
  });

  /* ================= automation rules ================= */
  var TRIGGERS = ['Choose a trigger', 'A lead is created', 'The stage changes', 'A lead is assigned', 'A tag is added', 'A site visit is booked', 'A site visit is completed', 'The buyer does not show for a visit', 'A task is overdue', 'No reply for some days', 'No activity for some days', 'A call is missed'];
  var STAGES = ['New', 'Contacted', 'Visit booked', 'Visit done', 'Negotiation', 'Booked', 'Lost'];
  var TAGS = ['NRI', 'Investor', 'Ready to move', 'Site visit asked', 'Do not disturb'];
  var FIELDS = { 'Project': ['is', 'is not'], 'Source': ['is', 'is not'], 'Lead stage': ['is', 'is not'], 'Budget, in lakh': ['is above', 'is below'], 'Score': ['is', 'is not'], 'Tag': ['includes', 'does not include'] };
  var VALUES = { 'Project': PROJECTS.slice(1), 'Source': ['99acres', 'MagicBricks', 'Meta ads', 'Website', 'Walk-in', 'Call'], 'Lead stage': STAGES, 'Score': ['Hot', 'Warm', 'Cold'], 'Tag': TAGS };
  var PEOPLE = ['Next person in turn', 'Lead owner', 'Sales manager', 'Ravi Kumar', 'Sneha N.', 'Sanjay Rao'];
  var MSG = ['Choose a template', 'Welcome with price list', 'Visit reminder', 'Follow up after visit', 'Missed call reply', 'Booking thank you'];
  var NO_SEQ = 'Choose a sequence';
  /* the sequences made on the Sequences page, read when they are needed */
  function sequenceNames() { return $$('#seqs-root tbody td:first-child b').map(function (x) { return x.textContent; }); }
  var OPTED_OUT = ['Amit Mehta', 'Kiran Tiwari'];
  var STEPS = [['send', 'Send a message'], ['sequence', 'Add to sequence'], ['assign', 'Assign the lead'], ['stage', 'Move to a stage'], ['task', 'Add a task'], ['tag', 'Add a tag'], ['untag', 'Remove a tag'], ['notify', 'Notify someone'], ['webhook', 'Call a web address'], ['wait', 'Wait'], ['branch', 'Branch: yes or no'], ['ai', 'AI step'], ['stop', 'Stop the rule']];
  var STEP_ICON = { send: 'send', sequence: 'checks', assign: 'user', stage: 'chart', task: 'check', tag: 'tag', untag: 'tag', notify: 'bell', webhook: 'globe', wait: 'clock', branch: 'sort', ai: 'star', stop: 'x' };
  function step(t, o) { return Object.assign({ t: t, ch: 'WhatsApp', template: MSG[0], to: 'Next person in turn', stage: 'Contacted', title: '', due: 'Within 15 minutes', tag: TAGS[0], who: 'Sales manager', text: '', url: '', n: '2', unit: 'hours', field: 'Score', op: 'is', value: 'Hot', yes: [], no: [], kind: 'Classify', out: 'Intent', prompt: '', seq: NO_SEQ }, o || {}); }
  function cond(f, op, v) { return { field: f, op: op, value: v }; }
  function phrase(c) { var money = c.field === 'Budget, in lakh'; return (money ? 'budget' : c.field.toLowerCase()) + ' ' + c.op + ' ' + (money ? '₹' + c.value + ' L' : c.value); }
  function stepText(s) {
    return { send: function () { return 'Send “' + s.template + '” on ' + s.ch; }, sequence: function () { return s.seq === NO_SEQ ? 'Add to a sequence, not chosen yet' : 'Add to the sequence “' + s.seq + '”'; }, assign: function () { return 'Assign to ' + s.to.toLowerCase(); }, stage: function () { return 'Move to stage ' + s.stage; },
      task: function () { return 'Task: ' + (s.title || 'no title yet') + ', ' + s.due.toLowerCase(); }, tag: function () { return 'Add the tag ' + s.tag; }, untag: function () { return 'Remove the tag ' + s.tag; },
      notify: function () { return 'Tell ' + s.who.toLowerCase() + (s.text ? ': ' + s.text : ''); }, webhook: function () { return 'Call ' + (s.url || 'a web address'); }, wait: function () { return 'Wait ' + s.n + ' ' + (s.n === '1' ? s.unit.replace(/s$/, '') : s.unit); },
      branch: function () { return 'If ' + phrase(s); }, ai: function () { return 'AI ' + s.kind.toLowerCase() + ', saved in “' + s.out + '”'; }, stop: function () { return 'Stop here'; } }[s.t]();
  }
  function trigText(r) {
    var t = r.trigger;
    if (t.type === TRIGGERS[9]) return 'No reply for ' + t.days + ' days';
    if (t.type === TRIGGERS[10]) return 'No activity for ' + t.days + ' days';
    if (t.type === TRIGGERS[2]) return 'The stage changes to ' + t.stage;
    if (t.type === TRIGGERS[4]) return 'The tag ' + t.tag + ' is added';
    return t.type;
  }
  var nextRule = 10;
  function rule(name, type, o) {
    return Object.assign({ id: 'r' + (nextRule++), name: name, on: false, paused: '', project: 'All projects', once: true, stopReply: true, quiet: '9 pm to 9 am, send next morning', trigger: { type: type, days: '3', stage: 'Booked', tag: TAGS[0] }, conds: [], steps: [], version: 0, versions: [], dirty: true, runs: 0, last: 'Not run yet' }, o || {});
  }
  var RECIPES = {
    welcome: ['First message to a new lead', 'Welcome template on WhatsApp, then a call task.', 'bolt', function () { return rule('First message to a new lead', TRIGGERS[1], { steps: [step('send', { template: MSG[1] }), step('assign'), step('task', { title: 'Call the buyer' })] }); }],
    missed: ['Missed call', 'Message the caller and make a task for the owner.', 'phone', function () { return rule('Missed call follow-up', TRIGGERS[11], { once: false, steps: [step('send', { ch: 'SMS', template: MSG[4] }), step('task', { title: 'Call back' })] }); }],
    noreply: ['No reply follow-up', 'Call task after 3 quiet days. Cancels if the buyer replies.', 'chat', function () { return rule('No reply in 3 days', TRIGGERS[9], { steps: [step('task', { title: 'Call the buyer again', due: 'Today' }), step('wait', { n: '1', unit: 'days' }), step('notify', { text: 'Follow-up is still open' })] }); }],
    visit: ['Visit reminder', 'Reminds the buyer before a site visit.', 'calendar', function () { return rule('Site visit reminder', TRIGGERS[5], { once: false, stopReply: false, steps: [step('send', { template: MSG[2] })] }); }],
    after: ['After a site visit', 'Thanks the buyer and asks for feedback.', 'star', function () { return rule('After the site visit', TRIGGERS[6], { steps: [step('wait', { n: '3' }), step('send', { template: MSG[3] }), step('task', { title: 'Ask how the visit went', due: 'Tomorrow' })] }); }]
  };
  function publishRule(r, n, at) { r.version = n; r.versions.unshift({ n: n, at: at, snap: copyOf({ name: r.name, trigger: r.trigger, conds: r.conds, steps: r.steps, project: r.project, once: r.once, stopReply: r.stopReply, quiet: r.quiet }) }); r.dirty = false; }
  var rules = [
    rule('Welcome a new portal lead', TRIGGERS[1], { id: 'r1', on: true, runs: 96, last: 'Today, 9:41 am', conds: [cond('Source', 'is', '99acres'), cond('Budget, in lakh', 'is above', '60')],
      steps: [step('send', { template: MSG[1] }), step('assign'), step('task', { title: 'Call the buyer' }), step('wait'), step('branch', { field: 'Score', op: 'is', value: 'Hot', yes: [step('notify', { text: 'Hot lead waiting' })], no: [step('tag', { tag: 'Site visit asked' })] })] }),
    Object.assign(RECIPES.visit[3](), { id: 'r2', name: 'Site visit reminders', on: true, runs: 41, last: 'Today, 8:00 am' }),
    Object.assign(RECIPES.noreply[3](), { id: 'r3', on: true, runs: 38, last: 'Yesterday, 6:00 pm' }),
    Object.assign(RECIPES.missed[3](), { id: 'r4', runs: 37, last: 'Today, 10:12 am', paused: 'It failed 10 times in a row: SMS is ready to connect, not set up yet.' }),
    rule('Thank the buyer after booking', TRIGGERS[2], { id: 'r5', steps: [step('send', { template: MSG[5] }), step('task', { title: 'Share the payment plan', due: 'Today' })] })
  ];
  [3, 2, 1, 1, 1].forEach(function (n, i) { for (var v = 1; v <= n; v++) publishRule(rules[i], v, v === n ? '4 December, Ravi Kumar' : '20 November, Sneha N.'); });
  var rid = 'r1', pausedAll = false, rerr = [], fromSentence = '';
  var R = function () { return rules.filter(function (r) { return r.id === rid; })[0]; };
  function openRule(r) { rid = r.id; rerr = []; drawRule(); go('rule'); }
  function addRule(r) { r.id = 'r' + (nextRule++); rules.push(r); drawAuto(); openRule(r); }

  function validate(r) {
    var out = [];
    if (!r.name.trim()) out.push('Give the rule a name.');
    if (r.trigger.type === TRIGGERS[0]) out.push('Choose what starts the rule.');
    if ((r.trigger.type === TRIGGERS[9] || r.trigger.type === TRIGGERS[10]) && !/^[1-9]\d*$/.test(r.trigger.days)) out.push('Enter the number of days, 1 or more.');
    if (r.conds.some(function (c) { return !String(c.value).trim(); })) out.push('A condition has no value. Edit or remove it.');
    if (!r.steps.length) out.push('Add at least one step.');
    function walk(list, where) {
      list.forEach(function (s, i) {
        var at = where + 'Step ' + (i + 1) + ': ';
        var bad = stepProblem(s);
        if (bad) out.push(at + bad);
        if (s.t === 'wait' && i === list.length - 1) out.push(at + 'add a step after the wait, or remove it.');
        if (s.t === 'stop' && i < list.length - 1) out.push(at + 'steps after Stop never run. Move Stop to the end.');
        if (s.t === 'branch') { if (!s.yes.length && !s.no.length) out.push(at + 'add a step to the yes or no path.'); walk(s.yes, at + 'yes path, '); walk(s.no, at + 'no path, '); }
      });
    }
    walk(r.steps, '');
    return out;
  }
  function stepProblem(s) {
    if (s.t === 'send' && s.template === MSG[0]) return 'choose a message template.';
    if (s.t === 'sequence' && s.seq === NO_SEQ) return 'choose a sequence.';
    if (s.t === 'task' && !s.title.trim()) return 'enter what the task is.';
    if (s.t === 'notify' && !s.text.trim()) return 'write what the person is told.';
    if (s.t === 'webhook' && !/^https:\/\/[^\s]+\.[^\s]+$/.test(s.url.trim())) return 'enter a web address that starts with https://';
    if (s.t === 'wait' && !/^[1-9]\d*$/.test(s.n)) return 'enter how long to wait, 1 or more.';
    if (s.t === 'branch' && !String(s.value).trim()) return 'enter the value to check.';
    if (s.t === 'ai' && (!s.prompt.trim() || !s.out.trim())) return 'say what AI should do and where to keep the answer.';
    return '';
  }

  /* ---------- rules list ---------- */
  var autoRoot = d.getElementById('auto-root');
  var sentence = { text: '', err: '' };
  var ideas = [
    { title: 'Make a call task when a lead asks for a visit', why: 'Your team made this task by hand 14 times last week.', make: function () { return rule('Call when a visit is asked', TRIGGERS[4], { trigger: { type: TRIGGERS[4], days: '3', stage: 'New', tag: 'Site visit asked' }, steps: [step('task', { title: 'Call to fix the visit time', due: 'Within 1 hour' })] }); } },
    { title: 'Tag overseas buyers as NRI', why: 'Sneha N. added this tag by hand 9 times this month.', make: function () { return rule('Tag overseas buyers', TRIGGERS[1], { steps: [step('ai', { kind: 'Classify', out: 'Buyer lives abroad', prompt: 'Is the buyer living outside India?' }), step('tag', { tag: 'NRI' })] }); } }
  ];
  function ruleState(r) { return r.paused ? ['Auto-paused', 'red'] : pausedAll ? ['Paused', 'amber'] : r.on ? ['On', 'green'] : r.version ? ['Off', 'line'] : ['Draft', 'line']; }
  function pausedBanner() { return pausedAll ? '<div class="alert alert--amber" role="status">' + ico('alert') + '<div><b>All rules are paused.</b> Nothing runs until you resume. Waiting steps are held.</div></div>' : ''; }
  function drawAuto() {
    if (!autoRoot) return;
    var b = d.getElementById('auto-pause'); if (b) $('span', b).textContent = pausedAll ? 'Resume all' : 'Pause all';
    $('#auto-sub').textContent = rules.length + ' rules, ' + rules.filter(function (r) { return r.on && !r.paused; }).length + ' turned on, ' + rules.reduce(function (n, r) { return n + r.runs; }, 0) + ' runs this week';
    var aiOff = aiStop() || (modes.rules === 'off' ? 'Automation suggestions are turned off in AI settings.' : '');
    autoRoot.innerHTML = pausedBanner() +
      rules.filter(function (r) { return r.paused; }).map(function (r) { return '<div class="alert alert--red">' + ico('alert') + '<div><b>“' + esc(r.name) + '” was paused automatically.</b> ' + esc(r.paused) + (isAdmin() ? ' <a class="link" href="#setup">Set up SMS</a>' : ' Ask your admin to set up SMS.') + '</div>' + btn('resume', 'Resume', '', '', r.id) + '</div>'; }).join('') +
      card(head('Describe a rule in a sentence', tag('AI drafts, you check', 'violet')) + (aiOff ? note(aiOff + ' You can still build a rule with New rule or a recipe.', true) : '<div class="input-group">' + U.input('text', sentence.text, 'Describe the rule', ' placeholder="If there is no reply for two days, create a call task"') + btn('draft', 'Make a draft', 'bolt') + '</div>' + error(sentence.err))) +
      '<div class="card card--pad0 ai-first"><div class="toolbar"><h3 class="t-h2">Your rules</h3></div>' + (!rules.length ? empty('bolt', 'No rules yet', 'Press New rule, or use a recipe below.') : table(['Rule', 'On', 'When', 'Then', 'Last run', 'Runs this week', '<span class="visually-hidden">Actions</span>'], rules.map(function (r) {
        var s = ruleState(r), then = r.steps.slice(0, 3).map(function (x) { return STEPS.filter(function (y) { return y[0] === x.t; })[0][1]; }).join(', ') + (r.steps.length > 3 ? ' and more' : '');
        return '<tr><td>' + link('open', r.name || 'Untitled rule', r.id) + '</td><td><div class="row"><label class="switch"><input type="checkbox" role="switch" name="ron" data-i="' + r.id + '"' + (r.on && !r.paused ? ' checked' : '') + ' aria-label="' + esc(r.name) + ' is on"></label>' + tag(s[0], s[1]) + '</div></td><td>' + esc(r.trigger.type === TRIGGERS[0] ? 'Not set' : trigText(r)) + '</td><td>' + esc(then || 'No steps') + '</td><td>' + r.last + '</td><td class="num">' + r.runs + '</td><td><div class="row ai-acts">' + U.iconBtn('rcopy', r.id, 'copy', 'Duplicate ' + (r.name || 'Untitled rule')) + canDelete(U.iconBtn('rdrop', r.id, 'trash', 'Delete ' + (r.name || 'Untitled rule'))) + '</div></td></tr>';
      }).join(''))) + '<div class="table-foot"><span>Limits for every rule: 5 runs per lead per hour, stops at depth 3, auto-pause after 10 failures in a row.</span></div></div>' +
      '<h3 class="t-h2">Ready-made recipes</h3><div class="grid-3">' + Object.keys(RECIPES).map(function (k) { var x = RECIPES[k]; return card('<span class="tile tile--brand">' + ico(x[2]) + '</span><b>' + x[0] + '</b><p class="muted">' + x[1] + '</p>' + btn('recipe', 'Use this', '', '', k)); }).join('') + '</div>' +
      (aiOff || !ideas.length ? '' : card(head('Suggested from your team’s work') + '<ul class="rows">' + ideas.map(function (x, i) { return '<li class="ai-feature"><span class="tile">' + ico('star') + '</span><div class="grow"><b>' + x.title + '</b><span>' + x.why + '</span></div>' + btn('accept', 'Accept', 'check', '', i) + btn('dismiss', 'Dismiss', '', 'btn--ghost', i) + '</li>'; }).join('') + '</ul>'));
    U.enhance(autoRoot);
  }
  function fromText(text) {
    var t = text.toLowerCase(), num = { one: '1', two: '2', three: '3', four: '4', five: '5', seven: '7' };
    var days = (t.match(/(\d+)\s*day/) || [])[1] || num[(t.match(/(one|two|three|four|five|seven) day/) || [])[1]] || '3';
    var type = /no (reply|response)|not repl|does ?n.t reply/.test(t) ? TRIGGERS[9] : /no activity|quiet|idle/.test(t) ? TRIGGERS[10] : /missed call/.test(t) ? TRIGGERS[11] : /no.?show/.test(t) ? TRIGGERS[7] : /(after|completed|done).*visit|visit.*(done|completed|over)/.test(t) ? TRIGGERS[6] : /visit.*book|book.*visit|before.*visit/.test(t) ? TRIGGERS[5] : /new (lead|enquiry)|lead (comes|arrives|is created)/.test(t) ? TRIGGERS[1] : /booked|booking|stage/.test(t) ? TRIGGERS[2] : '';
    var steps = [];
    if (/whatsapp|message|sms|text them|remind the buyer|send/.test(t)) steps.push(step('send', { ch: /sms/.test(t) ? 'SMS' : 'WhatsApp', template: type === TRIGGERS[1] ? MSG[1] : type === TRIGGERS[5] ? MSG[2] : type === TRIGGERS[6] ? MSG[3] : type === TRIGGERS[11] ? MSG[4] : MSG[0] }));
    if (/sequence|drip/.test(t)) steps = [step('sequence', { seq: sequenceNames().filter(function (n) { return t.indexOf(n.toLowerCase()) > -1; })[0] || NO_SEQ })];
    if (/assign/.test(t)) steps.push(step('assign'));
    if (/task|call (the|them|back)|create a call|follow up/.test(t)) steps.push(step('task', { title: 'Call the buyer', due: 'Today' }));
    if (/tell|notify|alert/.test(t)) steps.push(step('notify', { text: 'Please check this lead' }));
    if (!type) return 'Say when it should happen, for example “when a new lead comes” or “if there is no reply for two days”.';
    if (!steps.length) return 'Say what should happen, for example “create a call task” or “send a WhatsApp message”.';
    var r = rule(text.length > 48 ? text.slice(0, 45) + '...' : text, type, { steps: steps }); r.trigger.days = days;
    return r;
  }
  if (autoRoot) {
    bind(autoRoot, function () { return sentence; }, drawAuto, function (t) {
      var act = t.dataset.act, i = t.dataset.i;
      var picked = rules.filter(function (x) { return x.id === i; })[0];
      if (act === 'open') openRule(picked);
      else if (act === 'rcopy') { copyRule(picked); drawAuto(); say('Copy made as a draft.'); }
      else if (act === 'rdrop') askDelete(picked);
      else if (act === 'recipe') { fromSentence = 'This draft comes from a recipe. Check each step, then save.'; addRule(RECIPES[i][3]()); }
      else if (act === 'accept') { var idea = ideas.splice(+i, 1)[0]; fromSentence = 'This draft comes from a suggestion. Check each step, then save.'; addRule(idea.make()); }
      else if (act === 'dismiss') { ideas.splice(+i, 1); drawAuto(); say('Suggestion dismissed.'); }
      else if (act === 'resume') { var r = rules.filter(function (x) { return x.id === i; })[0]; r.paused = ''; r.on = true; drawAuto(); drawRule(); say(r.name + ' is on again. It pauses again if it keeps failing.'); }
      else if (act === 'draft') {
        if (!sentence.text.trim()) { sentence.err = 'Type the rule in your own words first.'; drawAuto(); return; }
        var made = fromText(sentence.text.trim());
        if (typeof made === 'string') { sentence.err = made; drawAuto(); return; }
        sentence = { text: '', err: '' }; fromSentence = 'This draft was made from your sentence. Check each step before you save.'; addRule(made);
      }
    });
    /* switches in the rules table */
    autoRoot.addEventListener('change', function (e) {
      if (e.target.name !== 'ron') return;
      var r = rules.filter(function (x) { return x.id === e.target.dataset.i; })[0], want = e.target.checked;
      if (want && (!r.version || r.dirty && validate(r).length)) { say('Save the rule before turning it on.'); }
      else { r.on = want; if (want) r.paused = ''; say(r.name + (want ? ' is on.' : ' is off.')); }
      setTimeout(drawAuto, 0);
    }, true);
    autoRoot.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.name === 'text') { e.preventDefault(); $('[data-act="draft"]', autoRoot).click(); } });
  }
  on('auto-new', function () { fromSentence = ''; addRule(rule('New rule', TRIGGERS[0])); });
  on('auto-pause', function () {
    if (pausedAll) { pausedAll = false; drawAuto(); drawRule(); drawRuns(); say('Rules are running again.'); return; }
    U.ask('Pause all rules?', 'No rule runs and no automatic message goes out until you resume.', 'Pause all', function () { pausedAll = true; drawAuto(); drawRule(); drawRuns(); });
  });

  /* ---------- the rule builder ---------- */
  var ruleRoot = d.getElementById('rule-root');
  function node(icon, label, text, buttons, cls, bad) {
    return '<div class="node' + (cls ? ' ' + cls : '') + '"><span class="tile' + (cls === 'node--when' ? ' tile--brand' : '') + '">' + ico(icon) + '</span><div class="grow"><span>' + esc(label) + '</span><b>' + esc(text) + '</b>' + (bad ? '<span class="tag tag--red">Needs attention</span>' : '') + '</div>' + (buttons ? '<div class="row">' + buttons + '</div>' : '') + '</div>';
  }
  function stepNodes(list, path) {
    return list.map(function (s, i) {
      var p = path + i, label = STEPS.filter(function (y) { return y[0] === s.t; })[0][1];
      var extra = s.t === 'ai' ? (aiStop() ? ', skipped while AI is off' : ', suggest mode') : '';
      var b = U.iconBtn('up', p, 'chevron-left', 'Move step ' + (i + 1) + ' up', i === 0) + U.iconBtn('down', p, 'chevron-right', 'Move step ' + (i + 1) + ' down', i === list.length - 1) + (s.t === 'stop' ? '' : U.iconBtn('edit', p, 'edit', 'Edit step: ' + label)) + U.iconBtn('drop', p, 'trash', 'Remove step: ' + label);
      var html = node(STEP_ICON[s.t], (i ? 'Then' : 'First') + ': ' + label + extra, stepText(s), b, '', !!stepProblem(s));
      if (s.t === 'branch') html += '<div class="ai-branch">' + ['yes', 'no'].map(function (k) {
        return '<div class="ai-path"><span class="tag tag--' + (k === 'yes' ? 'green' : 'amber') + '">If ' + k + '</span>' + stepNodes(s[k], p + '.' + k + '.') + btn('add', 'Add step', 'plus', '', p + '.' + k) + '</div>';
      }).join('') + '</div>';
      return html;
    }).join('');
  }
  /* "2.yes.0" -> the list and the place in it */
  function at(r, path) {
    var p = String(path).split('.'), list = r.steps;
    while (p.length > 1) { list = list[+p.shift()][p.shift()]; }
    return { list: list, i: +p[0] };
  }
  function pathList(r, path) { if (!path) return r.steps; var p = path.split('.'); return r.steps[+p[0]][p[1]]; }

  function drawRule() {
    if (!ruleRoot) return;
    var r = R();
    ['rule-test', 'rule-save', 'ai-rule-copy', 'ai-rule-del'].forEach(function (id) { var b = d.getElementById(id); if (b) b.hidden = !r; });
    if (!r) { $('#rule-title').textContent = $('#rule-crumb').textContent = 'Rule'; ruleRoot.innerHTML = card(empty('bolt', 'No rule selected', 'Open a rule from the list, or make a new one.') + '<div class="row"><a class="btn" href="#automations">See rules</a></div>'); return; }
    $('#rule-title').textContent = r.name || 'Untitled rule'; $('#rule-crumb').textContent = r.name || 'Untitled rule';
    var s = ruleState(r);
    var usesAI = (function has(list) { return list.some(function (x) { return x.t === 'ai' || x.t === 'branch' && (has(x.yes) || has(x.no)); }); })(r.steps);
    ruleRoot.innerHTML = pausedBanner() + (usesAI ? banner('The rule still runs. Only its AI steps are skipped.') : '') +
      (r.paused ? '<div class="alert alert--red">' + ico('alert') + '<div><b>Paused automatically.</b> ' + esc(r.paused) + '</div>' + btn('resume', 'Resume') + '</div>' : '') +
      (fromSentence && !r.version ? note(fromSentence) : '') +
      (rerr.length ? '<div class="alert alert--red" role="alert">' + ico('alert') + '<div><b>Fix these before saving.</b><br>' + rerr.map(esc).join('<br>') + '</div></div>' : '') +
      '<div class="split">' + card(head('Steps', tag(s[0], s[1])) + '<div class="flow">' +
        node('bolt', 'When', r.trigger.type === TRIGGERS[0] ? 'Choose what starts the rule' : trigText(r), U.iconBtn('trigger', 0, 'edit', 'Edit the trigger'), 'node--when', r.trigger.type === TRIGGERS[0]) +
        node('filter', 'Only if', r.conds.length ? r.conds.map(phrase).join(', and ') : 'Every lead (no conditions)', U.iconBtn('conds', 0, 'edit', 'Edit the conditions'), '') +
        stepNodes(r.steps, '') + '<div class="row">' + btn('add', 'Add a step', 'plus', '', '') + '</div></div>') +
      '<div class="stack gap-md">' +
      card(head('Settings') + inp('name', r.name, 'Rule name') + sel('project', PROJECTS, r.project, 'Runs for') + sel('quiet', ['9 pm to 9 am, send next morning', '10 pm to 8 am, send next morning'], r.quiet, 'Quiet hours') +
        check('once', r.once, 'Run once for each lead') + check('stopReply', r.stopReply, 'Stop when the buyer replies') +
        (r.trigger.type === TRIGGERS[9] || r.trigger.type === TRIGGERS[10] ? note('This wait is cancelled when the buyer replies or the stage changes.') : '') +
        '<label class="switch"><input type="checkbox" role="switch" name="on"' + (r.on && !r.paused ? ' checked' : '') + '>Turn on</label>' + (r.version && r.dirty ? note('You have changes that are not saved. The rule runs version ' + r.version + '.', true) : '')) +
      card(head('Limits') + facts([['Loop depth', 'Stops at 3'], ['Per lead', '5 runs an hour'], ['Failures', 'Auto-pause after 10 in a row']])) +
      card(head('This week', '<a class="link" href="#runs">See runs</a>') + facts([['Runs', r.runs], ['Last run', r.last]])) +
      card(head('Versions') + (r.versions.length ? '<ul class="rows">' + r.versions.map(function (v) { return '<li><div class="grow"><b>Version ' + v.n + '</b><span>' + esc(v.at) + '</span></div>' + (v.n === r.version ? tag('In use', 'green') : btn('restore', 'Restore', '', '', v.n)) + '</li>'; }).join('') + '</ul>' : '<p class="muted">Not saved yet.</p>') + (r.version ? '' : btn('discard', 'Discard draft', 'trash', 'btn--danger'))) + '</div></div>';
    U.enhance(ruleRoot);
  }

  function triggerDialog(r) {
    var x = copyOf(r.trigger);
    open({ title: 'What starts the rule', data: x, ok: 'Use this trigger',
      body: function () {
        var days = x.type === TRIGGERS[9] || x.type === TRIGGERS[10];
        return grid(sel('type', TRIGGERS, x.type, 'When') + (days ? inp('days', x.days, 'Number of days', ' inputmode="numeric"', 'Cancelled if the buyer replies or the stage changes') : '') + (x.type === TRIGGERS[2] ? sel('stage', STAGES, x.stage, 'Changes to') : '') + (x.type === TRIGGERS[4] ? sel('tag', TAGS, x.tag, 'Tag') : ''));
      },
      save: function () {
        if (x.type === TRIGGERS[0]) return 'Choose what starts the rule.';
        if ((x.type === TRIGGERS[9] || x.type === TRIGGERS[10]) && !/^[1-9]\d*$/.test(x.days)) return 'Enter the number of days, 1 or more.';
        r.trigger = x; changed(r);
      } });
  }
  function condDialog(r) {
    var x = { list: copyOf(r.conds) };
    open({ title: 'Only if all of these are true', data: x, ok: 'Use these conditions',
      body: function () {
        return (x.list.length ? x.list.map(function (c, i) {
          if (FIELDS[c.field].indexOf(c.op) < 0) c.op = FIELDS[c.field][0];
          if (c.field === 'Budget, in lakh') { if (!/^\d+$/.test(c.value)) c.value = '60'; }
          else if (VALUES[c.field].indexOf(c.value) < 0) c.value = VALUES[c.field][0];
          return '<div class="ed-item">' + grid(sel('list.' + i + '.field', Object.keys(FIELDS), c.field, 'Field') + sel('list.' + i + '.op', FIELDS[c.field], c.op, 'Check') +
            (c.field === 'Budget, in lakh' ? inp('list.' + i + '.value', c.value, 'Amount in lakh', ' inputmode="numeric"') : sel('list.' + i + '.value', VALUES[c.field], c.value, 'Value'))) + '<div class="row row--end">' + btn('dropc', 'Remove', 'trash', 'btn--ghost', i) + '</div></div>';
        }).join('') : '<p class="muted">No conditions. The rule runs for every lead that matches the trigger.</p>') + '<div class="row">' + btn('addc', 'Add condition', 'plus') + '</div>';
      },
      act: function (a, t) { if (a === 'addc') x.list.push(cond('Source', 'is', '99acres')); else if (a === 'dropc') x.list.splice(+t.dataset.i, 1); drawDlg(); },
      save: function () {
        if (x.list.some(function (c) { return c.field === 'Budget, in lakh' && !/^\d+$/.test(c.value); })) return 'Enter the amount in lakh as a number, such as 80.';
        r.conds = x.list; changed(r);
      } });
  }
  function stepDialog(r, list, i, nested) {
    var fresh = i === undefined, x = fresh ? step('send') : copyOf(list[i]);
    /* an AI step is not offered while AI is stopped */
    var names = STEPS.filter(function (s) { return (!nested || s[0] !== 'branch') && (s[0] !== 'ai' || !aiStop() || x.t === 'ai'); }).map(function (s) { return s[1]; });
    x.kindName = STEPS.filter(function (s) { return s[0] === x.t; })[0][1];
    var BODY = {
      sequence: function () {
        var seqs = sequenceNames(); if (seqs.indexOf(x.seq) < 0) x.seq = NO_SEQ;
        return grid(sel('seq', [NO_SEQ].concat(seqs), x.seq, 'Sequence')) + note('The buyer gets its steps on the days set there. It stops when they reply or opt out. Someone already in it is not added twice.') + '<div class="row"><a class="btn" href="#sequences" data-close>See sequences</a></div>';
      },
      send: function () { return grid(sel('ch', ['WhatsApp', 'SMS'], x.ch, 'Send on') + sel('template', MSG, x.template, 'Approved template')) + note('Only approved templates are sent. STOP, consent and quiet hours apply.') + '<div class="row"><a class="btn" href="#templates" data-close>See templates</a></div>'; },
      assign: function () { return grid(sel('to', PEOPLE, x.to, 'Assign to')); },
      stage: function () { return grid(sel('stage', STAGES, x.stage, 'Move to')) + note('Stage rules still apply. A move that they block is skipped and logged.'); },
      task: function () { return grid(inp('title', x.title, 'What is the task', ' placeholder="Call the buyer"') + sel('due', ['Within 15 minutes', 'Within 1 hour', 'Today', 'Tomorrow'], x.due, 'Due')); },
      tag: function () { return grid(sel('tag', TAGS, x.tag, 'Tag')); },
      untag: function () { return grid(sel('tag', TAGS, x.tag, 'Tag')); },
      notify: function () { return grid(sel('who', PEOPLE.slice(1), x.who, 'Who') + inp('text', x.text, 'Message to them', '')); },
      webhook: function () { return grid(inp('url', x.url, 'Web address', ' placeholder="https://"', 'Sends the lead id and the event. Ready to connect until it has answered once.')); },
      wait: function () { return grid(inp('n', x.n, 'Wait for', ' inputmode="numeric"') + sel('unit', ['minutes', 'hours', 'days'], x.unit, 'Unit')); },
      branch: function () {
        if (FIELDS[x.field].indexOf(x.op) < 0) x.op = FIELDS[x.field][0];
        if (x.field !== 'Budget, in lakh' && VALUES[x.field].indexOf(x.value) < 0) x.value = VALUES[x.field][0];
        if (x.field === 'Budget, in lakh' && !/^\d+$/.test(x.value)) x.value = '60';
        return grid(sel('field', Object.keys(FIELDS), x.field, 'Check') + sel('op', FIELDS[x.field], x.op, 'Test') + (x.field === 'Budget, in lakh' ? inp('value', x.value, 'Amount in lakh', ' inputmode="numeric"') : sel('value', VALUES[x.field], x.value, 'Value'))) + note('Add steps to the yes and no paths after you save this.');
      },
      ai: function () { return grid(sel('kind', ['Read', 'Classify', 'Draft'], x.kind, 'AI should') + inp('out', x.out, 'Keep the answer in', ' placeholder="Intent"') + area('prompt', x.prompt, 'What to do', 3, 'Suggest mode: a person confirms before the answer changes a record or reaches a buyer.')) + (aiStop() ? note(aiStop() + ' This step is skipped until then. The other steps still run.', true) : ''); },
      stop: function () { return note('The rule ends here. Nothing after it runs.'); }
    };
    open({ title: fresh ? 'Add a step' : 'Edit step', data: x, ok: fresh ? 'Add step' : 'Save step',
      body: function () { x.t = STEPS.filter(function (s) { return s[1] === x.kindName; })[0][0]; return grid(sel('kindName', names, x.kindName, 'Step')) + BODY[x.t](); },
      save: function () {
        var bad = x.t === 'branch' && x.field === 'Budget, in lakh' && !/^\d+$/.test(x.value) ? 'enter the amount in lakh as a number.' : stepProblem(x);
        if (bad) return bad.charAt(0).toUpperCase() + bad.slice(1);
        delete x.kindName;
        if (fresh) list.push(x); else list[i] = x;
        changed(r);
      } });
  }
  function changed(r) { r.dirty = true; rerr = rerr.length ? validate(r) : []; drawRule(); drawAuto(); }

  if (ruleRoot) {
    bind(ruleRoot, R, drawRule, function (t) {
      var r = R(), act = t.dataset.act, i = t.dataset.i;
      if (act === 'trigger') triggerDialog(r);
      else if (act === 'conds') condDialog(r);
      else if (act === 'add') stepDialog(r, pathList(r, i), undefined, !!i);
      else if (act === 'edit') { var p = at(r, i); stepDialog(r, p.list, p.i, String(i).indexOf('.') > -1); }
      else if (act === 'drop') { var q = at(r, i), s = q.list[q.i]; if (s.t === 'branch' && (s.yes.length || s.no.length)) U.ask('Remove the branch?', 'The steps on its yes and no paths are removed too.', 'Remove branch', function () { q.list.splice(q.i, 1); changed(r); }); else { q.list.splice(q.i, 1); changed(r); } }
      else if (act === 'up' || act === 'down') { var m = at(r, i); U.move(m.list, m.i, act === 'up' ? -1 : 1); changed(r); }
      else if (act === 'resume') { r.paused = ''; r.on = true; drawRule(); drawAuto(); say('The rule is on again.'); }
      else if (act === 'restore') {
        var v = r.versions.filter(function (x) { return x.n === +i; })[0];
        U.ask('Restore version ' + v.n + '?', 'The rule uses those steps again. Unsaved changes are lost.', 'Restore', function () { Object.assign(r, copyOf(v.snap)); r.version = v.n; r.dirty = false; rerr = []; drawRule(); drawAuto(); say('Version ' + v.n + ' is in use.'); });
      }
      else if (act === 'discard') U.ask('Discard this draft?', 'The draft rule is removed.', 'Discard draft', function () { dropRule(r); go('automations'); });
    }, function (el) {
      var r = R();
      if (el.name === 'on') {
        if (el.checked && (!r.version || validate(r).length)) { r.on = false; say('Save the rule before turning it on.'); setTimeout(drawRule, 0); return; }
        if (el.checked) r.paused = '';
        say(r.name + (el.checked ? ' is on.' : ' is off.'));
      } else { r.dirty = true; if (el.name === 'name') { $('#rule-title').textContent = el.value || 'Untitled rule'; $('#rule-crumb').textContent = el.value || 'Untitled rule'; } }
      setTimeout(drawAuto, 0);
    });
  }
  function dropRule(r) { rules.splice(rules.indexOf(r), 1); if (rid === r.id) { rid = rules[0] ? rules[0].id : ''; rerr = []; fromSentence = ''; } drawRule(); drawAuto(); }
  function askDelete(r, after) {
    U.ask('Delete “' + (r.name || 'Untitled rule') + '”?', 'It stops running and its waiting steps are dropped. Past runs stay in run history.', 'Delete rule', function () { dropRule(r); say('Rule deleted.'); if (after) after(); });
  }
  /* a copy starts as a draft that is off, so it cannot send anything twice */
  function copyRule(r) {
    var c = copyOf(r);
    Object.assign(c, { id: 'r' + (nextRule++), name: (r.name || 'Untitled rule') + ' copy', on: false, paused: '', version: 0, versions: [], dirty: true, runs: 0, last: 'Not run yet' });
    rules.splice(rules.indexOf(r) + 1, 0, c);
    return c;
  }
  on('ai-rule-copy', function () { var r = R(); if (!r) return; fromSentence = 'This is a copy. It is off until you save it and turn it on.'; openRule(copyRule(r)); drawAuto(); say('Copy made.'); });
  on('ai-rule-del', function () { var r = R(); if (r) askDelete(r, function () { go('automations'); }); });
  on('rule-save', function () {
    var r = R(); if (!r) return; rerr = validate(r);
    if (rerr.length) { drawRule(); ruleRoot.scrollIntoView({ block: 'start' }); return; }
    if (!r.dirty) { say('There is nothing new to save.'); return; }
    publishRule(r, r.versions.reduce(function (n, v) { return Math.max(n, v.n); }, 0) + 1, NOW);
    drawRule(); drawAuto(); say('Saved as version ' + r.version + '.' + (r.on ? '' : ' Turn it on when you are ready.'));
  });

  var LEADS = {
    'Priya Sharma': { 'Project': 'Skyline Towers', 'Source': '99acres', 'Lead stage': 'New', 'Budget, in lakh': '120', 'Score': 'Hot', 'Tag': ['Ready to move'], ran: ['r1'] },
    'Rahul Verma': { 'Project': 'Green Meadows', 'Source': 'Call', 'Lead stage': 'Contacted', 'Budget, in lakh': '80', 'Score': 'Warm', 'Tag': [], ran: [] },
    'Amit Mehta': { 'Project': 'Lake Vista', 'Source': 'Meta ads', 'Lead stage': 'Negotiation', 'Budget, in lakh': '55', 'Score': 'Cold', 'Tag': ['Investor'], ran: [] },
    'Meera Rao': { 'Project': 'Skyline Towers', 'Source': '99acres', 'Lead stage': 'Visit booked', 'Budget, in lakh': '95', 'Score': 'Hot', 'Tag': ['NRI'], ran: [] }
  };
  function passes(lead, c) {
    var v = lead[c.field];
    if (c.field === 'Budget, in lakh') return c.op === 'is above' ? +v > +c.value : +v < +c.value;
    if (c.field === 'Tag') return (v.indexOf(c.value) > -1) === (c.op === 'includes');
    return (v === c.value) === (c.op === 'is');
  }
  function dryRun(r, name) {
    var lead = LEADS[name], out = [], stopped = false;
    function add(state, text) { out.push([state, text]); }
    add('ok', 'Starts when: ' + trigText(r).toLowerCase());
    if (r.project !== 'All projects' && lead.Project !== r.project) { add('no', 'This rule runs for ' + r.project + '. ' + name + ' is in ' + lead.Project + '. Stops here.'); return out; }
    var failed = r.conds.filter(function (c) { return !passes(lead, c); });
    r.conds.forEach(function (c) { add(passes(lead, c) ? 'ok' : 'no', 'Check: ' + phrase(c) + (passes(lead, c) ? ', true' : ', not true')); });
    if (failed.length) { add('no', 'Would not run for this lead.'); return out; }
    if (r.once && lead.ran.indexOf(r.id) > -1) add('wait', 'This rule already ran for ' + name + '. It runs once per lead, so it would be skipped. Steps below show what it did.');
    var waited = '';
    (function walk(list, pre) {
      list.forEach(function (s) {
        if (stopped) return;
        if (s.t === 'wait') { waited = stepText(s).toLowerCase(); add('wait', pre + stepText(s) + (r.stopReply ? ', unless the buyer replies first' : '')); }
        else if (s.t === 'branch') { var yes = passes(lead, s); add('ok', pre + stepText(s) + ': ' + (yes ? 'yes' : 'no')); walk(yes ? s.yes : s.no, pre + (yes ? 'Yes path: ' : 'No path: ')); }
        else if (s.t === 'stop') { add('ok', pre + 'Stops here'); stopped = true; }
        else if (s.t === 'ai') add(aiStop() ? 'no' : 'wait', pre + (aiStop() ? 'AI step skipped: ' + aiStop() : stepText(s) + '. A person confirms it.'));
        else if (s.t === 'sequence') add(OPTED_OUT.indexOf(name) > -1 ? 'no' : 'ok', pre + (OPTED_OUT.indexOf(name) > -1 ? stepText(s) + ': skipped, ' + name + ' opted out' : 'Would do: ' + stepText(s) + (sequenceNames().indexOf(s.seq) < 0 ? '. That sequence no longer exists, so this would fail.' : '')));
        else if (s.t === 'send' && s.ch === 'SMS') add('no', pre + stepText(s) + ': would fail, SMS is ready to connect, not set up.');
        else add('ok', pre + 'Would do: ' + stepText(s));
      });
    })(r.steps, '');
    return out;
  }
  function stepList(items) {
    var icon = { ok: ['check', 'tile--green'], wait: ['clock', 'tile--amber'], no: ['x', 'tile--brand'] };
    return '<ul class="rows">' + items.map(function (x) { return '<li><span class="tile ' + icon[x[0]][1] + '">' + ico(icon[x[0]][0]) + '</span><div class="grow"><b>' + esc(x[1]) + '</b></div></li>'; }).join('') + '</ul>';
  }
  on('rule-test', function () {
    var r = R(); if (!r) return; rerr = validate(r);
    if (rerr.length) { drawRule(); ruleRoot.scrollIntoView({ block: 'start' }); return; }
    drawRule();
    var x = { lead: 'Priya Sharma', result: null };
    open({ title: 'Test on a real lead', data: x, ok: 'Run test',
      body: function () { if (x.result && x.ran !== x.lead) x.result = null; return '<p class="muted">A dry run. Nothing is sent and the lead does not change.</p>' + grid(sel('lead', Object.keys(LEADS), x.lead, 'Lead')) + (x.result ? stepList(x.result) : ''); },
      save: function () { x.ran = x.lead; x.result = dryRun(r, x.lead); drawDlg(); return false; } });
  });

  /* ---------- run history ---------- */
  function run(time, day, ruleName, lead, state, text, steps, why, until) { return { time: time, day: day, rule: ruleName, lead: lead, state: state, text: text, steps: steps, why: why, until: until || '' }; }
  var RUNS = [
    run('Today, 10:12 am', 0, 'Missed call follow-up', 'Rahul Verma', 'Done', 'SMS sent, task made for Ravi', [['ok', 'A call was missed'], ['ok', 'Sent “Missed call reply” on SMS'], ['ok', 'Task made: call back']], 'It ran because a call from this lead was missed and the rule was on.'),
    run('Today, 9:41 am', 0, 'Welcome a new portal lead', 'Priya Sharma', 'Waiting', 'Template sent, waiting 2 hours', [['ok', 'A lead was created'], ['ok', 'Source is 99acres, true'], ['ok', 'Budget above ₹60 L, true'], ['ok', 'Sent “Welcome with price list”'], ['ok', 'Assigned to Ravi Kumar'], ['ok', 'Task made: call the buyer'], ['wait', 'Waiting 2 hours, then checks the score']], 'It ran because a new lead came from 99acres with a budget above ₹60 L.', 'Today, 11:41 am'),
    run('Today, 9:05 am', 0, 'Welcome a new portal lead', 'Kiran Tiwari', 'Failed', 'WhatsApp number is not valid. Check the phone number.', [['ok', 'A lead was created'], ['ok', 'Conditions true'], ['no', 'Send failed: the WhatsApp number is not valid']], 'It ran, then stopped at the send step. Correct the phone number on the lead, then try again.'),
    run('Today, 8:00 am', 0, 'Site visit reminders', 'Meera Rao', 'Done', 'Reminder sent', [['ok', 'A site visit was booked'], ['ok', 'Sent “Visit reminder” on WhatsApp']], 'It ran because a visit is booked for this lead.'),
    run('Yesterday, 8:10 pm', 1, 'Move hot leads to Contacted', 'Arjun Reddy', 'Stopped', 'Stopped at depth 3', [['ok', 'Stage changed to New'], ['ok', 'Moved to Contacted'], ['ok', 'Another rule moved it back to New'], ['ok', 'Moved to Contacted'], ['no', 'Stopped at depth 3 so the lead does not move back and forth']], 'Two rules were moving this lead in a circle. Change one of them.'),
    run('Yesterday, 6:00 pm', 1, 'No reply in 3 days', 'Sana Joshi', 'Skipped', 'Buyer replied before the rule ran', [['no', 'The buyer replied at 5:42 pm, so the wait was cancelled']], 'It did not run because the buyer replied.'),
    run('Yesterday, 4:30 pm', 1, 'No reply in 3 days', 'Suresh K.', 'Skipped', 'Already ran 5 times this hour', [['no', 'Limit of 5 runs per lead per hour reached']], 'It did not run because of the limit of 5 runs per lead per hour.'),
    run('Yesterday, 4:15 pm', 1, 'Missed call follow-up', 'Neha Kapoor', 'Failed', 'SMS is ready to connect, not set up yet.', [['ok', 'A call was missed'], ['no', 'Send failed: SMS is not set up'], ['ok', 'Task made: call back']], 'The SMS step failed. After 10 such failures in a row the rule paused itself.'),
    run('6 Dec, 11:00 am', 2, 'Welcome a new portal lead', 'Amit Mehta', 'Skipped', 'Budget below ₹60 L', [['ok', 'A lead was created'], ['no', 'Budget above ₹60 L, not true']], 'It did not run because the budget condition was not true.')
  ];
  var rf = { q: '', chip: 'All', period: 'Last 7 days' };
  var runsRoot = d.getElementById('runs-root');
  var RSTATE = { Done: 'green', Waiting: 'amber', Failed: 'red', Skipped: 'line', Stopped: 'orange' };
  function runRows() {
    var q = rf.q.toLowerCase();
    var list = RUNS.map(function (r, i) { return [r, i]; }).filter(function (x) { var r = x[0]; return (rf.chip === 'All' || r.state === rf.chip) && (rf.period !== 'Today' || r.day === 0) && (rf.period !== 'Last 7 days' || r.day < 7) && (r.lead + ' ' + r.rule).toLowerCase().indexOf(q) > -1; });
    if (!list.length) return empty('search', 'No runs match', 'Change the period, the filter or the search.');
    return table(['Time', 'Rule', 'Lead', 'Result', 'What happened', '<span class="visually-hidden">Actions</span>'], list.map(function (x) {
      var r = x[0];
      return '<tr><td>' + r.time + '</td><td>' + esc(r.rule) + '</td><td><a class="link" href="#lead">' + esc(r.lead) + '</a></td><td>' + tag(r.state, RSTATE[r.state]) + '</td><td>' + esc(r.text) + (r.until ? '<div class="muted">Waiting until ' + r.until + '</div>' : '') + '</td><td><div class="row">' + btn('see', 'Why', 'info', '', x[1]) + (r.state === 'Failed' ? btn('again', 'Try again', 'refresh', '', x[1]) : '') + '</div></td></tr>';
    }).join(''));
  }
  function drawRuns() {
    if (!runsRoot) return;
    runsRoot.innerHTML = pausedBanner() + '<div class="card card--pad0"><div class="toolbar">' + search('q', rf.q, 'Search by lead or rule') + chips('chip', ['All', 'Done', 'Waiting', 'Skipped', 'Failed', 'Stopped'], rf.chip) + '<div class="end">' + U.select('period', ['Today', 'Last 7 days', 'Last 30 days'], rf.period, 'Period') + '</div></div><div id="run-rows">' + runRows() + '</div></div>';
    U.enhance(runsRoot);
  }
  if (runsRoot) bind(runsRoot, function () { return rf; }, drawRuns, function (t) {
    var act = t.dataset.act, r = RUNS[+t.dataset.i];
    if (act === 'chip') { rf.chip = t.dataset.i; drawRuns(); }
    else if (act === 'see') open({ title: r.rule + ', ' + r.lead, data: {}, body: function () { return '<div class="row">' + tag(r.state, RSTATE[r.state]) + '<span class="muted">' + r.time + (r.until ? ', waiting until ' + r.until : '') + '</span></div>' + stepList(r.steps) + '<h4>' + (r.state === 'Skipped' ? 'Why it did not run' : r.state === 'Stopped' ? 'Why it stopped' : 'Why it ran') + '</h4><p>' + esc(r.why) + '</p>'; } });
    else if (act === 'again') {
      if (pausedAll) { say('Rules are paused. Resume them first.'); return; }
      say(r.rule === 'Missed call follow-up' ? 'Set up SMS first. It would fail again.' : 'It would fail again until the phone number is corrected on the lead.');
    }
  }, function (el) { if (el.name === 'q') $('#run-rows', runsRoot).innerHTML = runRows(); });

  function drawAll() { drawList(); drawBot(); drawKnow(); drawSettings(); drawLog(); drawAuto(); drawRule(); drawRuns(); syncInbox(); }
  drawAll();
  d.addEventListener('vb:role', drawAll);
  /* other screens may ask which fact an answer used, and billing says when the credits run out */
  window.vbAI = { facts: function () { return FACTS; }, showFact: showFact, stopped: aiStop, credits: function (out) { S.usedCredits = out ? S.credits : USE.credits; drawAll(); } };
})();
