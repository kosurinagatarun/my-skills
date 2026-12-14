/* Talk: inbox and messaging, calls, team chat and AI agents. Copies the Workspace screens for a phone.
   All ids of sheets, menus and actions start with talk_. */
(function () {
  var D = M.data, esc = M.esc, ico = M.ico, enc = encodeURIComponent;

  /* a few parts only these screens need, built from tokens */
  var css = document.createElement('style');
  css.textContent = [
    '.talk-comp{width:100%;display:grid;gap:var(--space-xs)}',
    '.talk-comp .m-chips{margin:0;padding:2px}',
    '.talk-comp-row{display:flex;align-items:center;gap:var(--space-2xs);min-width:0}',
    '.talk-comp-row .input{flex:1;min-width:0}',
    '.talk-send{width:44px;padding:0;flex-shrink:0}',
    '.talk-sys{align-self:center;text-align:center;font-size:var(--text-xs);color:var(--color-muted)}',
    '.talk-note{align-self:stretch;border:1px dashed var(--color-edge);border-radius:var(--radius-input);padding:var(--space-xs) var(--space-sm);font-size:var(--text-sm);background:var(--st-amber-bg);color:var(--st-amber-fg)}',
    '.talk-note small,.talk-who{display:block;font-size:var(--text-2xs)}',
    '.talk-who{font-weight:600}',
    '.talk-doc{display:flex;gap:var(--space-xs);align-items:center;margin-bottom:var(--space-2xs)}',
    'button.m-bubble{border:0;text-align:left;color:inherit;cursor:pointer;min-height:44px;font-family:inherit}',
    'button.m-bubble--out{color:var(--color-accent-ink)}',
    '.talk-row{display:flex;align-items:center;border-bottom:var(--rule-hair) solid var(--color-rule)}',
    '.talk-row:last-child{border-bottom:0}',
    '.talk-row>.m-row{flex:1;min-width:0;border:0}',
    '.talk-row>.m-ib{margin-right:var(--space-xs);background:var(--color-paper-2)}',
    '.talk-keys{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-xs)}',
    '.talk-keys .btn{font-size:var(--text-xl);height:56px!important}',
    '.talk-night{display:grid;justify-items:center;gap:var(--space-xs);text-align:center;background:var(--color-night);color:var(--color-on-dark);border-radius:var(--radius-card);padding:var(--space-lg) var(--space-md)}',
    '.talk-night h2{font-size:var(--text-2xl)}',
    '.talk-night p{color:var(--color-on-dark-muted);font-size:var(--text-sm)}',
    '.talk-night .avatar{width:80px;height:80px;font-size:var(--text-xl)}',
    '.talk-time{font-size:var(--text-display);font-weight:600;font-variant-numeric:tabular-nums}',
    '.talk-ctl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-xs)}',
    '.talk-ctl button{display:grid;justify-items:center;gap:var(--space-2xs);min-height:76px;align-content:center;border:0;border-radius:var(--radius-input);background:var(--color-surface);color:inherit;font-size:var(--text-xs);cursor:pointer}',
    '.talk-ctl button[aria-pressed="true"]{background:var(--color-brand-700);color:var(--color-accent-ink)}',
    '.talk-head{display:flex;align-items:center;gap:var(--space-sm)}',
    '.talk-head>.talk-grow{flex:1;min-width:0;display:grid}',
    '.talk-tags{display:flex;flex-wrap:wrap;gap:var(--space-2xs)}',
    '.talk-stack>*+*{margin-top:var(--space-sm)}',
    '.talk-card>*+*{margin-top:var(--space-xs)}',
    '.talk-card>.m-row{padding-inline:0}',
    '.talk-preview{background:var(--color-paper-2);border-radius:var(--radius-card);padding:var(--space-md)}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- small helpers ---------- */
  var chk = function (label, on, type, name) { return '<div>' + M.check(label, on, type, name) + '</div>'; };
  var repaint = function () {
    var tabs = function () { return [].slice.call(document.querySelectorAll('.m-view [data-tab]')); };
    var on = tabs().map(function (b) { return b.getAttribute('aria-selected'); }).indexOf('true');
    var y = (document.querySelector('.m-scroll') || {}).scrollTop;
    M.paint();
    if (on > 0 && tabs()[on]) tabs()[on].click();
    document.querySelector('.m-scroll').scrollTop = y;
  };
  var sel = function (label, options, value, extra) { var o = { type: 'select', options: options, value: value === undefined ? options[0] : value }; for (var k in extra) o[k] = extra[k]; return M.field(label, o); };
  var card = function (title, body, opt) { return M.card(title, '<div class="talk-card">' + body + '</div>', opt); };
  var muted = function (t) { return '<p class="m-muted">' + esc(t) + '</p>'; };
  var tags = function (list) { return '<div class="talk-tags">' + list.join('') + '</div>'; };
  var nil = function (title, text) { return '<div class="m-state">' + M.tile('inbox') + '<h2>' + esc(title) + '</h2>' + muted(text) + '</div>'; };
  var ask = function (title, text, ok, done, fn, danger) { M.show({ title: title, body: '<p>' + esc(text) + '</p>', ok: ok, done: done, danger: danger, center: true, onOk: fn }); };
  var keep = function (title, ok, done, fields, fn, extra) { var o = { title: title, ok: ok, done: done, body: M.form(fields), onOk: fn }; for (var k in extra) o[k] = extra[k]; return o; };
  var seg = function (items, on, act) { return '<div class="m-seg" role="tablist">' + items.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t === on) + '" data-act="' + act + '" data-arg="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>'; };
  var pills = function (items, on, act, extra) { return '<div class="m-chips">' + items.map(function (t) { var label = Array.isArray(t) ? t[1] : t, v = Array.isArray(t) ? t[0] : t; return '<button type="button" class="chip" aria-pressed="' + (v === on) + '" data-act="' + act + '" data-arg="' + esc(v) + '">' + esc(label) + '</button>'; }).join('') + (extra || '') + '</div>'; };
  var bubble = function (text, meta, out) { return '<div class="m-bubble' + (out ? ' m-bubble--out' : '') + '">' + esc(text) + '<small>' + esc(meta) + '</small></div>'; };
  var bubbles = function (html) { return '<div class="m-bubbles">' + html + '</div>'; };
  var toBottom = function (box) { var s = box.querySelector('.m-scroll'); s.scrollTop = s.scrollHeight; };
  var phoneOf = function (name) { return D.leads.some(function (l) { return l.name === name; }) ? D.lead(name).phone : '+91 98765 43210'; };
  var LEADS = ['Priya Sharma', 'Meera Rao', 'Arjun Reddy', 'Neha Kapoor', 'Sana Joshi', 'Rahul Verma', 'Amit Mehta', 'Suresh K.'];
  var LINES = ['Skyline sales line', 'Green Meadows line', 'Lake Vista line', 'Portal enquiries', 'My own mobile'];
  var TEAMS = ['Skyline sales', 'Green Meadows sales', 'Lake Vista sales'];
  var LANGS = ['English (India)', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi'];
  var PROJECTS = D.projects.map(function (p) { return p.name; });
  var NOW = 'Just now';

  /* ================= INBOX ================= */
  var C = function (name, ch, when, preview, o) { var c = { name: name, ch: ch, when: when, preview: preview, unread: 0, owner: 'Ravi Kumar', status: 'Open', flags: [] }; for (var k in o) c[k] = o[k]; return c; };
  var CONVS = [
    C('Priya Sharma', 'WhatsApp', '2 min', 'Can you share the 3 BHK price and floor plan?', { unread: 2, flags: ['Call waiting'], star: true }),
    C('Neha Kapoor', 'Instagram', '14 min', 'Is covered parking included?', { unread: 1, flags: ['Agent replying'] }),
    C('Rahul Verma', 'Call', '1 h', 'Missed call, called back at 10:12', { flags: ['Complaint'], owner: 'Sneha N.' }),
    C('Amit Mehta', '99acres', '3 h', '2 BHK in Kondapur, ready to move', { flags: ['Opted out'], owner: 'Sanjay Rao' }),
    C('Divya Nair', 'Website', '4 h', 'Do you have a 3 BHK in Tower C?', { unread: 1, owner: '' }),
    C('Sana Joshi', 'WhatsApp', 'Yesterday', 'Thank you, see you on Sunday.', { owner: 'Sanjay Rao' }),
    C('Imran Shaikh', 'WhatsApp', '4 days', 'I will confirm on the weekend.', { status: 'Follow-up', owner: 'Priya M.' }),
    C('Meera Rao', 'WhatsApp', '10 Dec', 'Got the cost sheet, thank you.', { status: 'Done' })
  ];
  var conv = function (name) { return CONVS.filter(function (c) { return c.name === name; })[0] || CONVS[0]; };
  var FOLDERS = [['All', 'All 12'], ['Mine', 'Mine 6'], ['Unassigned', 'Not assigned 3'], ['Calls', 'Calls'], ['Starred', 'Starred'], ['Complaints', 'Complaints']];
  var CHANNELS = ['All channels', 'WhatsApp', 'Instagram', '99acres', 'Website', 'Call'];
  var LABELS = ['Hot buyers', 'NRI', 'Loan needed'];
  var box = { folder: 'All', channel: 'All channels', status: 'Open', label: '' };
  var FLAGTONE = { 'Call waiting': 'lime', Complaint: 'red', 'Opted out': 'line', 'Agent replying': 'violet' };

  var inFolder = function (c) {
    var f = box.folder;
    return f === 'All' || (f === 'Mine' && c.owner === D.me.name) || (f === 'Unassigned' && !c.owner) || (f === 'Calls' && c.ch === 'Call') || (f === 'Starred' && c.star) || (f === 'Complaints' && c.flags.indexOf('Complaint') >= 0);
  };
  M.screen('inbox', {
    group: 'Talk', title: 'Inbox', sub: 'Sunrise Developers, 12 to answer', kind: 'tab', tab: 'inbox', ws: ['inbox'],
    actions: [{ icon: 'filter', label: 'Folders and labels', sheet: 'talk_folders' }, { icon: 'dots', label: 'Messaging tools', menu: 'talk_inboxmenu' }],
    body: function () {
      var list = CONVS.filter(function (c) { return c.status === box.status && inFolder(c) && (box.channel === 'All channels' || c.ch === box.channel) && (!box.label || (c.labels || (c.name === 'Priya Sharma' ? ['Hot buyers', 'Loan needed'] : [])).indexOf(box.label) >= 0); });
      return M.search('Search chats') + pills(FOLDERS, box.folder, 'talk_folder') + pills(CHANNELS, box.channel, 'talk_channel') +
        seg(['Open', 'Follow-up', 'Done'], box.status, 'talk_status') +
        (box.label ? M.banner('Showing the label ' + box.label + '. Open the filter button to change it.', '', 'tag') : '') +
        (list.length ? M.list(list.map(function (c) {
          return M.row({ av: c.name, title: c.name, sub: c.preview, tags: M.src(c.ch) + c.flags.map(function (f) { return M.tag(f, FLAGTONE[f]); }).join(''), end: '<span>' + esc(c.when) + '</span>' + (c.unread ? M.tag(String(c.unread), 'brand') : '<span>' + esc(c.owner === D.me.name ? 'You' : c.owner || 'No one') + '</span>'), go: 'thread/' + enc(c.name) });
        })) : nil('No chats here', 'Try another folder, channel or status.'));
    },
    fab: { label: 'New message', icon: 'edit', sheet: 'talk_newmsg' },
    empty: ['No conversations yet', 'Messages from WhatsApp, Instagram and your website show here once a channel is connected.', 'Open channels', { go: 'channels' }]
  });
  M.act('talk_folder', function (el) { box.folder = el.dataset.arg; repaint(); });
  M.act('talk_channel', function (el) { box.channel = el.dataset.arg; repaint(); });
  M.act('talk_status', function (el) { box.status = el.dataset.arg; repaint(); });
  M.sheet('talk_folders', function () {
    return keep('Folders and labels', 'Show chats', '', sel('Folder', FOLDERS.map(function (f) { return f[0]; }), box.folder) + sel('Channel', CHANNELS, box.channel) + sel('Label', ['Any label'].concat(LABELS), box.label || 'Any label'), function (v) {
      box.folder = v.Folder; box.channel = v.Channel; box.label = v.Label === 'Any label' ? '' : v.Label; repaint();
    });
  });
  M.menu('talk_inboxmenu', function () {
    return { title: 'Messaging', items: [{ icon: 'file', label: 'Templates', go: 'templates' }, { icon: 'bolt', label: 'Quick replies', go: 'replies' }, { icon: 'send', label: 'Broadcasts', go: 'broadcasts' }, { icon: 'clock', label: 'Sequences', go: 'sequences' }, { icon: 'chat', label: 'Chatbots', go: 'chatbots' }, { icon: 'globe', label: 'Website chat', go: 'webchat' }, { icon: 'whatsapp', label: 'Channels', go: 'channels' }, { icon: 'report', label: 'Messaging report', go: 'repmessages' }, { icon: 'settings', label: 'Inbox settings', go: 'inboxsettings' }, { icon: 'users', label: 'Team chat', go: 'chat' }] };
  });
  M.sheet('talk_newmsg', function () {
    return keep('New message', 'Send message', 'Message added to the chat', sel('To', ['Priya Sharma', 'Neha Kapoor', 'Rahul Verma', 'Sana Joshi']) + sel('Send by', ['WhatsApp', 'SMS (ready to connect)']) + M.field('Message', { type: 'area', req: true, help: 'Outside the 24-hour window, WhatsApp needs an approved template.' }), function (v) {
      thread(v.To).push({ k: 'out', t: v.Message, m: NOW }); M.go('thread/' + enc(v.To));
    });
  });

  /* ================= THREAD ================= */
  var THREADS = {
    'Priya Sharma': [
      { k: 'in', t: 'Hi, I saw Skyline Towers on 99acres. Can you share the 3 BHK price and floor plan?', m: 'WhatsApp, 9:41 am' },
      { k: 'out', t: 'Namaste Priya. 3 BHK homes start at ₹1.05 Cr for 1,650 sq ft. The floor plan is attached.', m: 'Automatic, from the price list, 9:42 am, Read' },
      { k: 'out', doc: 'Skyline 3 BHK floor plan.pdf', t: 'Document, 1.2 MB', m: 'Automatic, 9:42 am, Read' },
      { k: 'sys', t: 'Ravi Kumar took this conversation' },
      { k: 'in', t: 'Is there any offer this month?', m: 'WhatsApp, 10:05 am' }
    ],
    'Neha Kapoor': [{ k: 'in', t: 'Is covered parking included?', m: 'Instagram, 9:46 am' }, { k: 'out', t: 'Yes, every home comes with one covered car park.', m: 'AI agent Anu, 9:47 am' }],
    'Rahul Verma': [{ k: 'sys', t: 'Missed call at 10:02 am. Called back at 10:12 am.' }, { k: 'in', t: 'I waited at the site gate last Sunday and nobody came.', m: 'WhatsApp, 10:20 am' }],
    'Amit Mehta': [{ k: 'in', t: '2 BHK in Kondapur, ready to move', m: '99acres, 6:40 am' }, { k: 'in', t: 'STOP', m: 'WhatsApp, 7:02 am' }, { k: 'sys', t: 'Amit opted out. No more messages are sent.' }],
    'Sana Joshi': [{ k: 'out', t: 'Your visit to Skyline Towers is on Sunday at 11 am.', m: 'Ravi Kumar, Yesterday, Read' }, { k: 'in', t: 'Thank you, see you on Sunday.', m: 'WhatsApp, Yesterday' }]
  };
  var thread = function (name) { if (!THREADS[name]) THREADS[name] = [{ k: 'in', t: conv(name).name === name ? conv(name).preview : 'Hello', m: conv(name).ch + ', ' + conv(name).when }]; return THREADS[name]; };
  var TH = {};
  var th = function (name) {
    if (!TH[name]) TH[name] = { mode: 'Reply', draft: '', suggest: name === 'Priya Sharma' ? 'Yes, the early-booking offer runs until 31 December. I can walk you through it at a site visit this weekend.' : '', from: 'WhatsApp +91 40 4567 1200', team: 'Skyline sales', labels: name === 'Priya Sharma' ? ['Hot buyers', 'Loan needed'] : [] };
    return TH[name];
  };
  var cur = function () { return decodeURIComponent(location.hash.split('/')[1] || 'Priya%20Sharma'); };
  var msgHtml = function (m) {
    if (m.k === 'sys') return '<p class="talk-sys">' + esc(m.t) + '</p>';
    if (m.k === 'note') return '<div class="talk-note">' + esc(m.t) + '<small>' + esc(m.m) + '</small></div>';
    if (m.doc) return '<div class="m-bubble' + (m.k === 'out' ? ' m-bubble--out' : '') + '"><span class="talk-doc">' + ico('file') + esc(m.doc) + '</span>' + esc(m.t) + '<small>' + esc(m.m) + '</small></div>';
    return bubble(m.t, m.m, m.k === 'out');
  };
  M.screen('thread', {
    group: 'Talk', name: 'Conversation', kind: 'full', tab: 'inbox', ws: ['inbox'],
    title: function (ctx) { return ctx.arg || 'Priya Sharma'; },
    sub: function (ctx) { var c = conv(ctx.arg); return c.ch + ', ' + phoneOf(c.name); },
    actions: function (ctx) { var n = ctx.arg || 'Priya Sharma'; return [{ icon: 'phone', label: 'Call ' + n, sheet: 'talk_dial', arg: n }, { icon: 'dots', label: 'Conversation actions', menu: 'talk_threadmenu', arg: n }]; },
    body: function (ctx) {
      var n = ctx.arg || 'Priya Sharma', c = conv(n), s = th(n), out = c.flags.indexOf('Opted out') >= 0;
      return tags([M.tag(c.status === 'Open' ? 'Open' : c.status, c.status === 'Done' ? 'green' : c.status === 'Follow-up' ? 'amber' : 'blue'), M.tag(c.owner || 'Not assigned', 'line')].concat(s.labels.map(function (l) { return M.tag(l, 'line'); }))) +
        M.btns([M.btn(c.owner ? 'Assign' : 'Assign chat', { icon: 'users', sheet: 'talk_assign', arg: n }), M.btn('Summary', { icon: 'file', sheet: 'talk_summary', arg: n }), M.btn(c.status === 'Done' ? 'Reopen' : 'Close chat', { icon: 'check', act: 'talk_close', arg: n })]) +
        (out ? M.banner('Opted out. You cannot send messages to this buyer.', 'red', 'lock') : n === 'Priya Sharma' ? M.banner('24-hour window open. 23 hours left for a free reply on WhatsApp.', 'green', 'clock') : '') +
        bubbles(thread(n).map(msgHtml).join('')) +
        (n === 'Priya Sharma' && !s.answered ? '<div class="m-card talk-head">' + M.tile('phone', 'lime') + '<span class="talk-grow"><b>Priya is calling</b><span class="m-muted">About the early-booking offer</span></span>' + M.btn('Answer', { kind: 'lime', go: 'incoming' }) + '</div>' : '') +
        (s.suggest && !out ? M.ai('Suggested reply, not sent', s.suggest, [M.btn('Use this', { act: 'talk_use', arg: n }), M.btn('Edit', { sheet: 'talk_editsuggest', arg: n }), M.btn('Dismiss', { kind: 'ghost', act: 'talk_dismiss', arg: n })]) + muted('Fact used: Skyline Towers early booking until 31 December (price sheet, 8 December).') + M.link('Was this useful?', { sheet: 'talk_useful' }) : '');
    },
    compose: function (ctx) {
      var n = ctx.arg || 'Priya Sharma', c = conv(n), s = th(n);
      if (c.flags.indexOf('Opted out') >= 0) return '<div class="talk-comp">' + M.btns([M.btn('Add internal note', { icon: 'edit', sheet: 'talk_addnote', arg: n }), M.btn('Open lead', { go: 'lead/' + enc(n) })]) + '</div>';
      var note = s.mode === 'Note';
      return '<div class="talk-comp">' + pills([['Reply', 'Reply'], ['Note', 'Internal note']], s.mode, 'talk_mode',
        '<button type="button" class="chip" data-sheet="talk_template" data-arg="' + esc(n) + '">Template</button><button type="button" class="chip" data-sheet="talk_saved" data-arg="' + esc(n) + '">Saved replies</button><button type="button" class="chip" data-act="talk_polish">Polish note</button><button type="button" class="chip" data-sheet="talk_from" data-arg="' + esc(n) + '">Send from</button>') +
        '<div class="talk-comp-row"><button type="button" class="m-ib" aria-label="Attach a file" data-menu="talk_attach" data-arg="' + esc(n) + '">' + ico('clip') + '</button>' +
        '<input class="input" id="talk-msg" data-thread="' + esc(n) + '" value="' + esc(s.draft) + '" aria-label="' + (note ? 'Internal note' : 'Message') + '" placeholder="' + (note ? 'Note for your team only' : 'Type a reply') + '" autocomplete="off">' +
        '<button type="button" class="btn btn--primary talk-send" aria-label="' + (note ? 'Save note' : 'Send') + '" data-act="talk_send" data-arg="' + esc(n) + '">' + ico('send') + '</button></div></div>';
    },
    mount: toBottom
  });
  var addMsg = function (n, m) { thread(n).push(m); var c = conv(n); if (c.name === n && m.k === 'out') { c.preview = m.doc || m.t; c.when = 'Now'; c.unread = 0; } repaint(); toBottom(document.querySelector('.m-view')); };
  document.addEventListener('input', function (e) { if (e.target.id === 'talk-msg') th(e.target.dataset.thread).draft = e.target.value; });
  document.addEventListener('keydown', function (e) { if (e.target.id === 'talk-msg' && e.key === 'Enter') { e.preventDefault(); document.querySelector('[data-act="talk_send"]').click(); } });
  M.act('talk_send', function (el) {
    var n = el.dataset.arg, s = th(n), t = s.draft.trim();
    if (!t) { M.toast(s.mode === 'Note' ? 'Type a note first' : 'Type a message first'); return; }
    s.draft = '';
    addMsg(n, s.mode === 'Note' ? { k: 'note', t: t, m: 'Internal note, ' + D.me.name + ', ' + NOW } : { k: 'out', t: t, m: D.me.name + ', ' + NOW });
  });
  M.act('talk_mode', function (el) { th(cur()).mode = el.dataset.arg; repaint(); });
  M.act('talk_polish', function () {
    var s = th(cur());
    if (!s.draft.trim()) { M.toast('Type a short note first, such as "visit sat 11 ok"'); return; }
    var was = s.draft.trim();
    M.show({ title: 'Polished message', ok: 'Use this', body: M.ai('Suggested reply, not sent', 'Namaste. ' + was.charAt(0).toUpperCase() + was.slice(1) + '. Please let me know if that works for you.') + muted('AI turns your short note into a polite message. Check it before you send.'), onOk: function () { s.draft = 'Namaste. ' + was.charAt(0).toUpperCase() + was.slice(1) + '. Please let me know if that works for you.'; repaint(); } });
  });
  M.act('talk_use', function (el) { var s = th(el.dataset.arg); s.draft = s.suggest; s.mode = 'Reply'; repaint(); M.toast('Added to your reply. Check it, then send'); });
  M.act('talk_dismiss', function (el) { th(el.dataset.arg).suggest = ''; repaint(); M.toast('Suggestion removed'); });
  M.act('talk_close', function (el) {
    var n = el.dataset.arg, c = conv(n), done = c.status === 'Done';
    c.status = done ? 'Open' : 'Done';
    thread(n).push({ k: 'sys', t: (done ? 'Reopened by ' : 'Closed by ') + D.me.name });
    repaint(); M.toast(done ? 'Chat reopened' : 'Chat closed. It is under Done');
  });
  M.sheet('talk_editsuggest', function (n) { return keep('Edit the suggestion', 'Use this', 'Added to your reply', M.field('Reply', { type: 'area', value: th(n).suggest, req: true }), function (v) { th(n).draft = v.Reply; th(n).mode = 'Reply'; repaint(); }); });
  M.sheet('talk_useful', function () { return keep('Was this useful?', 'Send feedback', 'Thank you. Feedback saved', sel('Answer', ['Yes', 'No, wrong fact', 'No, missed something', 'No, wrong language'])); });
  M.sheet('talk_assign', function (n) {
    var c = conv(n), s = th(n);
    return keep('Assign this chat', 'Assign', 'Chat assigned', sel('Team', TEAMS, s.team) + sel('Person', ['Next person in turn', 'Not assigned'].concat(D.team), c.owner || 'Next person in turn') + muted('New chats go round the team in turn. Change this in inbox settings.'), function (v) {
      s.team = v.Team; c.owner = v.Person === 'Not assigned' ? '' : v.Person === 'Next person in turn' ? 'Sanjay Rao' : v.Person;
      thread(n).push({ k: 'sys', t: c.owner ? 'Assigned to ' + c.owner : 'Left not assigned' }); repaint();
    });
  });
  M.sheet('talk_setstatus', function (n) { return keep('Status', 'Save status', 'Status saved', sel('Status', ['Open', 'Follow-up', 'Done'], conv(n).status), function (v) { conv(n).status = v.Status; repaint(); }); });
  M.sheet('talk_labels', function (n) {
    var s = th(n);
    picked = s.labels.slice();
    return keep('Labels for ' + n, 'Save labels', 'Labels saved', LABELS.map(function (l) { return '<div>' + chk(l, s.labels.indexOf(l) >= 0, 'checkbox', 'talklabel') + '</div>'; }).join('') + M.field('New label (optional)', { name: 'new' }), function (v) {
      s.labels = picked.filter(Boolean); if (v['new']) { s.labels.push(v['new']); if (LABELS.indexOf(v['new']) < 0) LABELS.push(v['new']); } conv(n).labels = s.labels; repaint();
    });
  });
  /* checkboxes are not read by the sheet, so remember them as they change */
  var picked = [];
  document.addEventListener('change', function (e) { if (e.target.name === 'talklabel') picked = [].map.call(e.target.closest('.m-sheet').querySelectorAll('[name=talklabel]:checked'), function (c) { return c.parentNode.textContent; }); });
  M.menu('talk_threadmenu', function (n) {
    var c = conv(n), flagged = c.flags.indexOf('Complaint') >= 0;
    return { title: n, items: [
      { icon: 'calendar', label: 'Book a site visit', sheet: 'talk_bookvisit', arg: n },
      { icon: 'users', label: 'Assign chat', sheet: 'talk_assign', arg: n },
      { icon: 'checks', label: 'Change status', sheet: 'talk_setstatus', arg: n },
      { icon: 'tag', label: 'Labels', sheet: 'talk_labels', arg: n },
      { icon: 'star', label: c.star ? 'Remove star' : 'Add star', run: function () { c.star = !c.star; M.toast(c.star ? 'Added to Starred' : 'Removed from Starred'); } },
      { icon: 'alert', label: flagged ? 'Clear complaint flag' : 'Flag as complaint', run: function () { if (flagged) c.flags.splice(c.flags.indexOf('Complaint'), 1); else c.flags.push('Complaint'); M.toast(flagged ? 'Flag cleared' : 'Flagged. The manager is told'); } },
      { icon: 'clock', label: 'Full timeline', sheet: 'talk_timeline', arg: n },
      { icon: 'rupee', label: 'Send payment link', sheet: 'talk_paylink', arg: n },
      { icon: 'user', label: 'Buyer details', sheet: 'talk_buyer', arg: n },
      { icon: 'arrow-ur', label: 'Open lead', go: 'lead/' + enc(n) }] };
  });
  M.sheet('talk_summary', function (n) {
    var priya = n === 'Priya Sharma';
    return { title: 'Conversation summary', body: (priya ? tags([M.tag('Consent: Agreed', 'green'), M.tag('Intent: Asking price', 'line'), M.tag('Mood: Keen', 'line')]) + '<ul><li>Enquired from 99acres about a 3 BHK at Skyline Towers.</li><li>Price list and floor plan were sent at 9:42 am.</li><li>Budget ₹95 L to 1.1 Cr, wants east facing.</li><li>Asked about this month’s offer.</li><li>Loan is pre-approved.</li></ul>' + M.ai('Next step, by AI', 'Offer a site visit on Saturday at 3:30 pm.') : '<p>' + esc(conv(n).preview) + '</p>' + M.ai('Next step, by AI', 'Reply today and offer a time to visit.')) + muted('Written by AI and saved on the lead. Check before you act on it.') };
  });
  M.sheet('talk_timeline', function (n) { return { title: 'Everything with ' + n, body: M.time([['instagram', 'Instagram: asked about amenities', '8 Dec'], ['globe', '99acres: enquiry', 'Today, 9:41 am'], ['whatsapp', 'WhatsApp: price list and floor plan sent', 'Today, 9:42 am'], ['eye', 'Website: opened the brochure', 'Today, 9:50 am'], ['whatsapp', 'WhatsApp: asked about the offer', 'Today, 10:05 am'], ['phone', 'Call: in, 4 min 5 sec, Ravi Kumar', 'Today, 10:12 am']]) + muted('All channels and calls, oldest first.') }; });
  M.sheet('talk_buyer', function (n) {
    var l = D.lead(n);
    return { title: n, body: tags([M.tag('Agreed', 'green'), M.tag(l.stage)]) + M.facts([['Budget', l.budget], ['Looking for', l.about], ['Localities', 'Gachibowli, Kondapur'], ['Owner', l.owner], ['Team', th(n).team], ['Labels', th(n).labels.join(', ') || 'None']]) + M.btns([M.btn('Open lead', { kind: 'primary', go: 'lead/' + enc(n) })]) };
  });
  M.sheet('talk_paylink', function (n) { return keep('Send payment link', 'Send link', 'Payment link added to the chat. Payment links are ready to connect', M.field('Amount in rupees', { type: 'number', req: true, name: 'amt' }) + M.field('What it is for', { value: 'Booking amount', req: true, name: 'why' }), function (v) { addMsg(n, { k: 'out', t: 'Payment link for ' + v.why + ': ₹' + v.amt, m: D.me.name + ', ' + NOW }); }); });
  M.sheet('talk_bookvisit', function (n) {
    return keep('Book a site visit', 'Book visit', 'Visit booked', sel('Lead or contact', LEADS, n) + sel('What', ['Site visit', 'Meeting', 'Call', 'Demo']) + sel('Where', ['On site', 'Office', 'Online', 'Phone']) + sel('Project', PROJECTS) + sel('Unit', ['No unit yet', 'A-1204', 'A-1403', 'B-0902', 'B-1101']) + M.field('Day', { type: 'date', req: true, value: '19 Dec 2026' }) + M.field('Time', { type: 'time', req: true, value: '3:30 pm' }) + sel('How long', ['30 minutes', '60 minutes', '90 minutes'], '60 minutes') + sel('With', D.team, D.me.name), function (v) { thread(n).push({ k: 'sys', t: 'Visit booked for ' + v.Day + ', ' + v.Time }); repaint(); });
  });
  M.menu('talk_attach', function (n) {
    var send = function (label, file) { return function () { addMsg(n, { k: 'out', doc: file, t: label, m: D.me.name + ', ' + NOW }); }; };
    return { title: 'Attach', items: [{ icon: 'camera', label: 'Take a photo', run: send('Photo', 'site-photo.jpg') }, { icon: 'photo', label: 'Photo from gallery', run: send('Photo', 'tower-a-view.jpg') }, { icon: 'file', label: 'Brochure', run: send('Document, 3.4 MB', 'Skyline brochure.pdf') }, { icon: 'rupee', label: 'Price list', run: send('Document, 220 KB', 'December price list.pdf') }, { icon: 'pin', label: 'Location pin', run: send('Location', 'Skyline Towers, Gachibowli') }] };
  });
  M.sheet('talk_template', function (n) {
    var list = TEMPLATES.filter(function (t) { return t.status === 'Approved'; }).map(function (t) { return t.name; });
    return keep('Send a template', 'Send template', 'Template added to the chat', sel('Approved templates', list) + sel('Project', PROJECTS) + M.field('Visit date and time', { value: 'Sat, 19 Dec, 3:30 pm' }) + '<div class="talk-preview">' + bubbles(bubble('Namaste ' + n.split(' ')[0] + '. Your visit to Skyline Towers is booked for Sat, 19 Dec, 3:30 pm. Reply 1 to confirm or 2 to change it.', 'Preview')) + '</div>', function (v) { var t = tpl(v['Approved templates']); addMsg(n, { k: 'out', t: fill(t.text, n), m: 'Template: ' + t.name + ', ' + NOW }); });
  });
  M.sheet('talk_saved', function (n) {
    return { title: 'Saved replies', body: M.list(REPLIES.map(function (r, i) { return M.row({ title: r[0], sub: r[1], act: 'talk_pickreply', arg: String(i) }); })) + M.btn('Manage replies', { block: true, go: 'replies' }) };
  });
  M.act('talk_pickreply', function (el) { var s = th(cur()); s.draft = REPLIES[+el.dataset.arg][1]; s.mode = 'Reply'; M.close(true); repaint(); });
  M.sheet('talk_from', function (n) { return keep('Send from', 'Use this', 'Sending number set', sel('Channel', ['WhatsApp +91 40 4567 1200', 'Instagram @sunrise.developers (window closed)', 'SMS (ready to connect)', 'Messenger (ready to connect)', 'Telegram (ready to connect)', 'Website chat (buyer is not on the site)'], th(n).from), function (v) { th(n).from = v.Channel; }); });
  M.sheet('talk_addnote', function (n) { return keep('Internal note', 'Save note', 'Note saved', M.field('Note', { type: 'area', req: true }), function (v) { addMsg(n, { k: 'note', t: v.Note, m: 'Internal note, ' + D.me.name + ', ' + NOW }); }); });

  /* ================= TEMPLATES ================= */
  var T = function (name, cat, lang, status, used, sent, text) { return { name: name, cat: cat, lang: lang, status: status, used: used, sent: sent, text: text }; };
  var TEMPLATES = [
    T('Visit confirmation', 'Utility', 'English', 'Approved', 'Today, 10:42 am', '1,284', 'Namaste {1}. Your visit to {2} is booked for {3}. Reply 1 to confirm or 2 to change it.'),
    T('Welcome and price list', 'Utility', 'English', 'Approved', 'Today, 9:42 am', '2,940', 'Namaste {1}. Thank you for asking about {2}. The price list is attached.'),
    T('Visit reminder, one day before', 'Utility', 'Telugu', 'Approved', 'Yesterday', '816', 'Namaste {1}. Your visit to {2} is tomorrow, {3}.'),
    T('Early-booking offer, December', 'Marketing', 'English', 'In review', 'Not used yet', '0', 'Hello {1}. The early-booking offer at {2} runs until 31 December.'),
    T('Payment due reminder', 'Utility', 'Hindi', 'Approved', '11 Dec', '212', 'Namaste {1}. A payment step for {2} is due on {3}.'),
    T('Festival greeting', 'Marketing', 'English', 'Rejected', 'Not used yet', '0', 'Happy festival, {1}! Best wishes from Sunrise.'),
    T('New tower launch, Lake Vista', 'Marketing', 'English', 'Approved', '2 Dec', '3,105', 'Hello {1}. A new tower is open at {2}. Reply to know more.')
  ];
  var tpl = function (name) { return TEMPLATES.filter(function (t) { return t.name === name; })[0] || TEMPLATES[0]; };
  var fill = function (text, who) { return text.replace('{1}', (who || 'Priya').split(' ')[0]).replace('{2}', 'Skyline Towers').replace('{3}', 'Sat, 19 Dec, 3:30 pm'); };
  M.screen('templates', {
    group: 'Talk', title: 'WhatsApp templates', sub: 'Meta approves each one before use', tab: 'inbox', ws: ['templates'],
    actions: [{ icon: 'refresh', label: 'Sync from Meta', toast: 'Sync asked for. WhatsApp is ready to connect, so no status changes' }, { icon: 'dots', label: 'Messaging tools', menu: 'talk_inboxmenu' }],
    body: function () {
      return M.search('Search templates') + M.chips(['All', 'Approved', 'In review', 'Rejected', 'Draft']) +
        M.list(TEMPLATES.map(function (t) { return M.row({ icon: 'file', title: t.name, sub: t.cat + ', ' + t.lang + '. Sent ' + t.sent + ', last used: ' + t.used.toLowerCase(), tags: M.tag(t.status, t.status === 'In review' ? 'amber' : undefined) + (t.status === 'Rejected' ? M.tag('Fix needed', 'red') : ''), filter: t.status, go: 'template/' + enc(t.name) }); })) +
        muted(TEMPLATES.length + ' templates. Last synced with Meta: Today, 9:00 am');
    },
    fab: { label: 'New template', go: 'template/New%20template' },
    empty: ['No templates yet', 'Write a template and send it to Meta for approval.', 'New template', { go: 'template/New%20template' }]
  });
  var VARS = ['Buyer name', 'Project', 'Visit date and time', 'Budget', 'Home type', 'Owner name', 'Amount due'];
  M.screen('template', {
    group: 'Talk', name: 'Template editor', tab: 'inbox', ws: ['template'],
    title: function (ctx) { return ctx.arg || 'Visit confirmation'; },
    actions: function (ctx) { return [{ icon: 'trash', label: 'Delete template', confirm: 'Delete this template?|Nobody can send it after this. Messages already sent stay.|Delete template|Template deleted|templates' }]; },
    body: function (ctx) {
      var fresh = ctx.arg === 'New template', t = fresh ? T('', 'Utility', 'English', 'Draft', '', '0', '') : tpl(ctx.arg);
      return tags([M.tag(t.status, t.status === 'In review' ? 'amber' : undefined), M.tag(t.cat, 'line')]) +
        (t.status === 'Rejected' ? M.banner('Meta rejected this. Say clearly why the buyer gets it, then send it again.', 'red', 'alert') : '') +
        M.form(M.field('Template name', { value: t.name, req: true, placeholder: 'Visit confirmation' }) + sel('Category', ['Utility', 'Marketing', 'Authentication'], t.cat, { help: 'Utility is for updates the buyer expects.' }) + sel('Language', ['English', 'Hindi', 'Telugu'], t.lang) +
          M.btn('Draft with AI', { icon: 'bolt', sheet: 'talk_aidraft' }) +
          M.field('Message text', { type: 'area', name: 'msg', value: t.text, help: 'Write {1}, {2} and so on where a lead detail goes.' })) +
        M.head('Details filled from the lead') + M.form(sel('What {1} means', VARS, 'Buyer name') + sel('What {2} means', VARS, 'Project') + sel('What {3} means', VARS, 'Visit date and time') + M.field('Button 1 (optional)', { value: fresh ? '' : 'Get directions' }) + M.field('Button 2 (optional)', { value: fresh ? '' : 'Change the time' })) +
        M.head('Preview') + '<div class="talk-preview">' + bubbles(bubble(fill(t.text || 'Your message shows here.'), 'Sample buyer')) + '</div>' +
        muted('Editing sends it for approval again. The approved version keeps working until the new one is approved.') +
        (fresh ? '' : M.head('How it is doing') + M.kpis([['Sent', t.sent], ['Delivered', t.sent === '0' ? '0' : '1,245'], ['Read', t.sent === '0' ? '0' : '1,104'], ['Replied', t.sent === '0' ? '0' : '193']]));
    },
    footer: function () { return M.btn('Save draft', { act: 'talk_tplsave' }) + M.btn('Send for approval', { kind: 'primary', act: 'talk_tplsend' }); },
    states: false
  });
  var tplForm = function () {
    var f = document.querySelector('.m-view [data-name="Template name"]'), m = document.querySelector('.m-view [data-name="msg"]');
    if (!f.value.trim() || !m.value.trim()) { M.toast('Add a name and the message text to continue'); return null; }
    return { name: f.value.trim(), text: m.value.trim() };
  };
  var tplStore = function (v, status) { var t = TEMPLATES.filter(function (x) { return x.name === v.name; })[0]; if (!t) { t = T(v.name, 'Utility', 'English', status, 'Not used yet', '0', v.text); TEMPLATES.unshift(t); } t.text = v.text; t.status = status; };
  M.act('talk_tplsave', function () { var v = tplForm(); if (v) { M.toast('Draft saved'); } });
  M.act('talk_tplsend', function () { var v = tplForm(); if (v) ask('Send for approval?', 'Meta checks it, usually within a day. WhatsApp is ready to connect.', 'Send for approval', 'Sent for approval', function () { tplStore(v, 'In review'); M.go('templates'); }); });
  M.sheet('talk_aidraft', function () {
    var text = 'Namaste {1}. Your visit to {2} is set for {3}. Reply 1 to confirm.';
    return { title: 'Draft with AI', ok: 'Use this text', body: M.field('What should it say?', { value: 'Confirm a site visit', name: 'ask' }) + M.ai('Suggested reply, not sent', text) + muted('A person checks it before approval.'), onOk: function () { document.querySelector('.m-view [data-name="msg"]').value = text; } };
  });

  /* ================= QUICK REPLIES ================= */
  var REPLIES = [
    ['/price', '3 BHK homes at Skyline Towers start at ₹1.05 Cr for 1,650 sq ft. I am sending the price list now.', 'Ravi Kumar', 142],
    ['/visit', 'We are open for site visits every day from 10 am to 6 pm. Which day suits you?', 'Ravi Kumar', 118],
    ['/location', 'Skyline Towers is on the Gachibowli main road, 5 minutes from the ORR exit. Here is the map link.', 'Sneha N.', 96],
    ['/loan', 'We work with HDFC, SBI and ICICI for home loans. Our team can help with the papers.', 'Sanjay Rao', 61],
    ['/rera', 'Skyline Towers is RERA registered. I will share the registration number and certificate.', 'Ravi Kumar', 44],
    ['/parking', 'Every 3 BHK comes with one covered car park. A second one can be added at booking.', 'Sneha N.', 39]
  ];
  M.screen('replies', {
    group: 'Talk', title: 'Quick replies', sub: 'Shared with the whole team', tab: 'inbox', ws: ['replies'],
    actions: [{ icon: 'dots', label: 'Messaging tools', menu: 'talk_inboxmenu' }],
    body: function () {
      return muted('Saved answers. Type the shortcut in the reply box to use one.') + M.search('Search replies') +
        (REPLIES.length ? M.list(REPLIES.map(function (r, i) { return M.row({ title: r[0], sub: r[1], tags: '<span class="m-muted">' + esc(r[2]) + ', used ' + r[3] + ' times this month</span>', menu: 'talk_replymenu', arg: String(i), end: ico('dots') }); })) : nil('No quick replies', 'Add one with the button below.'));
    },
    fab: { label: 'Add reply', sheet: 'talk_reply' },
    empty: ['No quick replies yet', 'Save the answers your team types every day.', 'Add reply', { sheet: 'talk_reply' }]
  });
  M.menu('talk_replymenu', function (i) {
    var r = REPLIES[+i];
    return { title: r[0], items: [{ icon: 'edit', label: 'Edit', sheet: 'talk_reply', arg: i }, { icon: 'copy', label: 'Copy text', toast: 'Copied' }, { icon: 'trash', label: 'Delete', danger: true, run: function () { ask('Delete ' + r[0] + '?', 'Nobody can use this shortcut after this. Messages already sent stay.', 'Delete reply', 'Reply deleted', function () { REPLIES.splice(REPLIES.indexOf(r), 1); repaint(); }, true); } }] };
  });
  M.sheet('talk_reply', function (i) {
    var r = i ? REPLIES[+i] : null;
    return keep(r ? 'Edit ' + r[0] : 'Add quick reply', 'Save reply', 'Reply saved', M.field('Shortcut', { value: r ? r[0] : '/', req: true, help: 'One word, no spaces.' }) + M.field('Reply', { type: 'area', value: r ? r[1] : '', req: true }) + chk('Share with the whole team', true), function (v) {
      var key = '/' + v.Shortcut.replace(/^\/+|\s+/g, '');
      if (r) { r[0] = key; r[1] = v.Reply; } else REPLIES.push([key, v.Reply, D.me.name, 0]);
      repaint();
    });
  });

  /* ================= BROADCASTS ================= */
  var B = function (name, when, who, template, sent, delivered, read, replied, status) { return { name: name, when: when, who: who, template: template, sent: sent, delivered: delivered, read: read, replied: replied, status: status }; };
  var CASTS = [
    B('Tower C update', 'Today, 9:30 am', 'Hot and warm, Skyline Towers', 'New tower launch, Lake Vista', '97', '95', '71', '14', 'Sent'),
    B('Early-booking offer', 'Tue, 15 Dec, 11:00 am', 'Hot and warm, Skyline Towers', 'New tower launch, Lake Vista', '0', '0', '0', '0', 'Scheduled'),
    B('Lake Vista tower launch', '2 Dec, 10:30 am', 'All leads, last 90 days', 'New tower launch, Lake Vista', '3,105', '3,012', '2,240', '318', 'Sent'),
    B('Site visit weekend', '28 Nov, 5:00 pm', 'Contacted, no visit yet', 'Visit reminder, one day before', '642', '630', '511', '97', 'Sent'),
    B('Payment due, December', '1 Dec, 9:00 am', 'Booked buyers with a due step', 'Payment due reminder', '212', '212', '198', '41', 'Sent'),
    B('Diwali wishes', 'Waiting', 'All buyers who agreed', 'Welcome and price list', '0', '0', '0', '0', 'Held'),
    B('Green Meadows price update', 'Not scheduled', 'Hot and warm, Green Meadows', 'Welcome and price list', '0', '0', '0', '0', 'Draft')
  ];
  var cast = function (name) { return CASTS.filter(function (b) { return b.name === name; })[0] || CASTS[0]; };
  var CT = { Sent: 'blue', Scheduled: 'violet', Held: 'amber', Draft: '' };
  M.screen('broadcasts', {
    group: 'Talk', title: 'Broadcasts', sub: 'Only buyers who agreed to hear from you', tab: 'inbox', ws: ['broadcasts'],
    actions: [{ icon: 'dots', label: 'Messaging tools', menu: 'talk_inboxmenu' }],
    body: function () {
      return M.search('Search broadcasts') + M.chips(['All', 'Scheduled', 'Sent', 'Held', 'Draft']) +
        M.list(CASTS.map(function (b) {
          var o = { title: b.name, sub: b.when + '. ' + b.who, tags: M.tag(b.status, CT[b.status]), filter: b.status, end: b.status === 'Sent' ? '<b>' + esc(b.sent) + '</b><span>' + esc(b.replied) + ' replied</span>' : ico('chevron-right') };
          if (b.status === 'Sent') o.go = 'broadcastresult/' + enc(b.name); else { o.menu = 'talk_castmenu'; o.arg = b.name; }
          return M.row(o);
        })) + muted('Buyers who opted out are always left out.');
    },
    fab: { label: 'New broadcast', act: 'talk_bstart' },
    empty: ['No broadcasts yet', 'Send one approved template to buyers who agreed to hear from you.', 'New broadcast', { act: 'talk_bstart' }]
  });
  M.menu('talk_castmenu', function (n) {
    var b = cast(n), items = [{ icon: 'eye', label: 'Open details', sheet: 'talk_castview', arg: n }];
    if (b.status === 'Scheduled') items.push({ icon: 'clock', label: 'Change the time', sheet: 'talk_casttime', arg: n });
    if (b.status !== 'Held') items.push({ icon: 'edit', label: 'Edit', run: function () { wiz.name = b.name; wiz.step = 0; M.go('broadcast'); } });
    items.push({ icon: 'trash', label: 'Delete', danger: true, run: function () { ask('Delete ' + n + '?', 'Nothing is sent. You cannot bring it back.', 'Delete broadcast', 'Broadcast deleted', function () { CASTS.splice(CASTS.indexOf(b), 1); repaint(); }, true); } });
    return { title: n, items: items };
  });
  M.sheet('talk_castview', function (n) { var b = cast(n); return { title: n, body: (b.status === 'Held' ? M.banner('Held: the daily message limit was reached. It waits until you send it again.', 'amber', 'clock') : '') + M.facts([['Status', b.status], ['When', b.when], ['Audience', b.who], ['Template', b.template]]) }; });
  M.sheet('talk_casttime', function (n) { var b = cast(n); return keep('Change the time', 'Save time', 'Time saved', muted(n + ' is set for ' + b.when + '.') + M.field('Day', { type: 'date', value: '15 Dec 2026' }) + M.field('Time', { type: 'time', value: '11:00 am' }) + muted('Messages go out between 9 am and 9 pm only.'), function (v) { b.when = v.Day.replace(' 2026', '') + ', ' + v.Time; repaint(); }); });

  var wiz = { step: 0 };
  var STEPS = ['Audience', 'Message', 'Schedule', 'Review'];
  var wv = function (k, d) { return wiz[k] === undefined ? d : wiz[k]; };
  M.screen('broadcast', {
    group: 'Talk', name: 'New broadcast', title: 'New broadcast', sub: 'Nothing goes until you confirm', tab: 'inbox', ws: ['broadcast'], states: false,
    body: function () {
      var s = wiz.step;
      var head = '<p><b>Step ' + (s + 1) + ' of 4: ' + STEPS[s] + '</b></p>' + M.progress((s + 1) * 25, 'Step ' + (s + 1) + ' of 4');
      if (s === 0) return head + M.form(M.field('Broadcast name', { name: 'name', value: wv('name', ''), placeholder: 'December offer', req: true }) +
        sel('Who to message', ['Lead filters', 'Contacts', 'Pick leads', 'Uploaded list'], wv('who', 'Lead filters'), { name: 'who' }) + sel('Project', ['All projects'].concat(PROJECTS), wv('project', 'Skyline Towers'), { name: 'project' }) +
        sel('Stage', ['Any stage', 'Contacted or later', 'Visit done', 'Negotiation'], wv('stage', 'Contacted or later'), { name: 'stage' }) + sel('Interest', ['Any interest', 'Hot and warm', 'Hot only'], wv('interest', 'Hot and warm'), { name: 'interest' }) +
        sel('Source', ['Any source', '99acres', 'MagicBricks', 'Meta ads', 'Website'], wv('source', 'Any source'), { name: 'source' })) +
        M.btn('Ask AI who to message', { icon: 'bolt', block: true, sheet: 'talk_aiwho' }) + card('435 buyers will get it', muted('22 opted out and 29 have no recorded consent. They are left out.'));
      if (s === 1) return head + M.form(sel('Approved template', TEMPLATES.filter(function (t) { return t.status === 'Approved'; }).map(function (t) { return t.name; }), wv('template', 'New tower launch, Lake Vista'), { name: 'template' }) + sel('What {1} means', VARS, 'Buyer name') + sel('What {2} means', VARS, 'Project')) +
        M.btns([M.btn('Show preview', { icon: 'eye', sheet: 'talk_bpreview' }), M.btn('All templates', { go: 'templates' })]);
      if (s === 2) return head + M.form(sel('Send', ['Later, on a date', 'Now'], wv('send', 'Later, on a date'), { name: 'send' }) + M.field('Day', { type: 'date', name: 'day', value: wv('day', '15 Dec 2026') }) + M.field('Time', { type: 'time', name: 'time', value: wv('time', '11:00 am') })) +
        M.banner('Messages go out between 9 am and 9 pm, at most 60 a minute.', '', 'clock');
      return head + card('Check before you send', M.facts([['Name', wv('name', 'Broadcast')], ['Who', wv('interest', 'Hot and warm') + ', ' + wv('project', 'Skyline Towers')], ['Stage', wv('stage', 'Contacted or later')], ['Source', wv('source', 'Any source')], ['Template', wv('template', 'New tower launch, Lake Vista')], ['When', wv('send') === 'Now' ? 'Now' : wv('day', '15 Dec 2026') + ', ' + wv('time', '11:00 am')], ['Buyers', '435']])) + muted('22 opted out and 29 without consent are left out. WhatsApp is ready to connect, so nothing leaves until it is connected.');
    },
    footer: function () {
      return (wiz.step ? M.btn('Back', { act: 'talk_bback' }) : M.btn('Save draft', { act: 'talk_bdraft' })) +
        M.btn(wiz.step === 3 ? (wv('send') === 'Now' ? 'Send broadcast' : 'Schedule broadcast') : 'Next: ' + STEPS[wiz.step + 1].toLowerCase(), { kind: 'primary', act: 'talk_bnext' });
    }
  });
  var readWiz = function () { [].forEach.call(document.querySelectorAll('.m-view [data-name]'), function (f) { wiz[f.dataset.name] = f.dataset.pick ? f.dataset.value : f.value; }); };
  var wizTop = function () { repaint(); document.querySelector('.m-scroll').scrollTop = 0; };
  M.act('talk_bstart', function () { wiz = { step: 0 }; M.go('broadcast'); });
  M.act('talk_bback', function () { readWiz(); wiz.step--; wizTop(); });
  M.act('talk_bdraft', function () { readWiz(); M.toast('Draft saved'); });
  M.act('talk_bnext', function () {
    readWiz();
    if (wiz.step === 0 && !String(wiz.name || '').trim()) { M.toast('Add a broadcast name to continue'); var f = document.querySelector('.m-view [data-name="name"]'); f.setAttribute('aria-invalid', 'true'); f.focus(); return; }
    if (wiz.step < 3) { wiz.step++; wizTop(); return; }
    var now = wiz.send === 'Now';
    ask(now ? 'Send to 435 buyers?' : 'Schedule for 435 buyers?', 'Opted out buyers are left out. You can change a scheduled time later.', now ? 'Send broadcast' : 'Schedule broadcast', now ? 'Broadcast queued' : 'Broadcast scheduled', function () {
      CASTS.unshift(B(wv('name', 'Broadcast'), now ? 'Today' : wv('day', '15 Dec 2026').replace(' 2026', '') + ', ' + wv('time', '11:00 am'), wv('interest', 'Hot and warm') + ', ' + wv('project', 'Skyline Towers'), wv('template', 'New tower launch, Lake Vista'), '0', '0', '0', '0', 'Scheduled'));
      wiz = { step: 0 }; M.go('broadcasts');
    });
  });
  M.sheet('talk_bpreview', function () { var f = document.querySelector('.m-view [data-name="template"]'), t = tpl(f ? f.dataset.value : ''); return { title: 'Preview', body: '<div class="talk-preview">' + bubbles(bubble(fill(t.text), 'Sample buyer')) + '</div>' }; });
  M.sheet('talk_aiwho', function () {
    return { title: 'AI suggestion', ok: 'Use these buyers', done: 'Buyers picked', body: muted('4 buyers are most likely to reply now.') + [['Priya Sharma', 'Asked about the offer today'], ['Meera Rao', 'Opened the price list twice this week'], ['Arjun Reddy', 'Budget matches Tower C'], ['Sana Joshi', 'Visited and rated 5 of 5']].map(function (p) { return M.toggle(p[0], p[1], true); }).join('') + muted('AI suggests. Switch off anyone before you send.') };
  });

  var PEOPLE = [['Priya A.', 'Read'], ['Rahul A.', 'Read'], ['Meera A.', 'Replied'], ['Arjun A.', 'Delivered'], ['Neha A.', 'Read'], ['Vikram A.', 'Read'], ['Sana A.', 'Skipped', 'No marketing consent recorded'], ['Kiran A.', 'Delivered'], ['Anita A.', 'Read'], ['Amit A.', 'Replied']];
  var shown = 10;
  M.screen('broadcastresult', {
    group: 'Talk', name: 'Broadcast result', tab: 'inbox', ws: ['broadcastresult'],
    title: function (ctx) { return ctx.arg || 'Tower C update'; },
    sub: function (ctx) { return cast(ctx.arg).when; },
    body: function (ctx) {
      var b = cast(ctx.arg), small = b.name === 'Tower C update';
      var rows = []; for (var i = 0; i < shown; i++) { var p = PEOPLE[i % PEOPLE.length]; rows.push([p[0], p[1], p[2], '+91 98' + String(100000 + i * 37).slice(-3) + ' ' + (10000 + i * 37)]); }
      return M.kpis([['Recipients', small ? '100' : b.sent], ['Sent', b.sent], ['Skipped', small ? '3' : '0'], ['Failed', '0']]) +
        card('Progress', M.progress(100, 'All sent') + muted(small ? '97 of 97 sent. 3 skipped: 1 sent STOP, 2 have no marketing consent. Sent at most 60 a minute.' : b.sent + ' sent, ' + b.delivered + ' delivered, ' + b.read + ' read, ' + b.replied + ' replied.')) +
        M.chips(['All', 'Queued', 'Sent', 'Delivered', 'Read', 'Replied', 'Failed', 'Skipped']) +
        M.list(rows.map(function (r) { var f = r[1] === 'Skipped' ? 'Skipped' : ['Sent', 'Delivered', 'Read', 'Replied'].slice(0, ['Sent', 'Delivered', 'Read', 'Replied'].indexOf(r[1]) + 1).join('|'); return M.row({ av: r[0], title: r[0], sub: r[3] + (r[2] ? '. ' + r[2] : ''), end: M.tag(r[1], { Read: 'teal', Replied: 'green', Delivered: 'blue', Skipped: '' }[r[1]]), filter: f }); })) +
        muted('Showing ' + shown + ' of ' + (small ? '100' : b.sent) + ' buyers.') + M.btn('Show 10 more', { block: true, act: 'talk_more' });
    },
    footer: function () { return M.btn('Add to a sequence', { kind: 'primary', sheet: 'talk_toseq' }); }
  });
  M.act('talk_more', function () { shown += 10; repaint(); });
  M.sheet('talk_toseq', function () { return keep('Add these buyers to a sequence', 'Add buyers', 'Buyers added to the sequence', sel('Who', ['Buyers who did not reply', 'Buyers who replied', 'Everyone who got it']) + sel('Sequence', SEQS.map(function (s) { return s.name; })) + muted('Buyers who opted out are left out.')); });

  /* ================= SEQUENCES ================= */
  var STARTS = ['A lead comes from a portal', 'A visit is marked done', 'A buyer misses a visit', 'No reply for 30 days', 'A payment is due in 7 days', 'Added by hand, a rule or a broadcast'];
  var ST = function (wait, unit, time, when, what, extra) { return { wait: wait, unit: unit, time: time, when: when, what: what, extra: extra }; };
  var baseSteps = function () { return [ST('0', 'days', 'At once', 'Always', 'Send an approved template', 'Welcome and price list'), ST('1', 'days', '11:00 am', 'Only if no reply', 'Send an approved template', 'Visit confirmation'), ST('3', 'days', '10:00 am', 'Only if no reply', 'Remind the owner', 'Call this buyer today')]; };
  var Q = function (name, start, n, inIt, replied, on) { return { name: name, start: start, n: n, inIt: inIt, replied: replied, on: on }; };
  var SEQS = [Q('New portal lead', STARTS[0], 3, 64, '41%', true), Q('After a site visit', STARTS[1], 4, 22, '58%', true), Q('Missed the visit', STARTS[2], 2, 9, '33%', true), Q('Quiet for 30 days', STARTS[3], 3, 0, '12%', false), Q('Payment step due', STARTS[4], 2, 17, '71%', true)];
  var seqOf = function (name) { var s = SEQS.filter(function (x) { return x.name === name; })[0] || SEQS[0]; if (!s.steps) { s.steps = baseSteps(); while (s.steps.length > s.n) s.steps.pop(); while (s.steps.length < s.n) s.steps.push(ST('7', 'days', '10:00 am', 'Only if no visit booked', 'Create a task', 'Check in with the buyer')); s.buyers = s.inIt ? [['Priya Sharma', 'Step 2', 'Tomorrow, 11:00 am'], ['Arjun Reddy', 'Step 1', 'Today, 4:00 pm'], ['Kiran Tiwari', 'Step 3', 'Thu, 10:00 am']] : []; } return s; };
  M.screen('sequences', {
    group: 'Talk', title: 'Sequences', sub: 'Follow-ups over a few days', tab: 'inbox', ws: ['sequences'],
    actions: [{ icon: 'dots', label: 'Messaging tools', menu: 'talk_inboxmenu' }],
    body: function () {
      return M.banner('A sequence stops when the buyer replies or opts out.') + M.list(SEQS.map(function (s) { return M.row({ icon: 'clock', title: s.name, sub: 'Starts when: ' + s.start.charAt(0).toLowerCase() + s.start.slice(1), tags: M.tag(s.on ? 'On' : 'Off', s.on ? 'green' : '') + '<span class="m-muted">' + (s.steps ? s.steps.length : s.n) + ' steps, ' + s.inIt + ' in it, ' + s.replied + ' replied</span>', go: 'sequence/' + enc(s.name) }); }));
    },
    fab: { label: 'New sequence', sheet: 'talk_newseq' },
    empty: ['No sequences yet', 'Set up a few follow-ups that stop when the buyer replies.', 'New sequence', { sheet: 'talk_newseq' }]
  });
  M.sheet('talk_newseq', function () { return keep('New sequence', 'Create sequence', 'Sequence created. Add its steps', M.field('Sequence name', { req: true, name: 'name' }) + sel('Starts when', STARTS, STARTS[0], { name: 'start' }), function (v) { var s = Q(v.name, v.start, 1, 0, '0%', false); SEQS.push(s); M.go('sequence/' + enc(v.name)); }); });
  M.screen('sequence', {
    group: 'Talk', name: 'Sequence editor', tab: 'inbox', ws: ['sequence'],
    title: function (ctx) { return ctx.arg || 'New portal lead'; },
    actions: [{ icon: 'trash', label: 'Delete sequence', act: 'talk_seqdel' }],
    body: function (ctx) {
      var s = seqOf(ctx.arg);
      return '<div class="m-list">' + M.toggle('Sequence is on', s.inIt + ' buyers in it now', s.on).replace('type="checkbox"', 'type="checkbox" data-seqon') + '</div>' +
        M.form(M.field('Sequence name', { value: s.name }) + sel('Starts when', STARTS, s.start)) +
        M.head('Steps') + M.list(s.steps.map(function (p, i) { return M.row({ lead: M.tile(p.what === 'Send an approved template' ? 'send' : p.what === 'Remind the owner' ? 'bell' : 'checks'), title: 'Step ' + (i + 1) + ': ' + p.extra, sub: 'Wait ' + p.wait + ' ' + (p.wait === '1' ? p.unit.slice(0, -1) : p.unit) + (i ? ' after the step before' : ' after the start') + ', ' + p.time.toLowerCase() + '. ' + p.when + '. ' + p.what + '.', menu: 'talk_stepmenu', arg: String(i), end: ico('dots') }); })) +
        M.btn('Add a step', { icon: 'plus', block: true, sheet: 'talk_step', arg: '' }) +
        card('Stop when', chk('The buyer replies', true) + chk('The lead stage changes', false) + chk('A visit is booked', true) + chk('The buyer opts out (always)', true)) +
        card('Hand over', M.form(sel('When the buyer replies, give the chat to', ['The lead owner', 'Sales manager', 'Next person in turn']))) +
        M.head('Buyers in this sequence') + (s.buyers.length ? M.list(s.buyers.map(function (b, i) { return M.row({ av: b[0], title: b[0], sub: b[1] + ', next: ' + b[2], menu: 'talk_buyermenu', arg: String(i), end: ico('dots') }); })) : muted('No buyers in it yet.')) +
        M.btn('Add a buyer', { icon: 'plus', block: true, sheet: 'talk_addbuyer' });
    },
    footer: function () { return M.btn('Save sequence', { kind: 'primary', toast: 'Sequence saved' }); }
  });
  var curSeq = function () { return seqOf(location.hash.indexOf('/') > 0 ? cur() : ''); };
  document.addEventListener('change', function (e) { if (e.target.hasAttribute('data-seqon')) { curSeq().on = e.target.checked; M.toast(e.target.checked ? 'Sequence is on' : 'Sequence paused'); } });
  M.act('talk_seqdel', function () { var s = curSeq(); ask('Delete this sequence?', 'Buyers in it get no more steps.', 'Delete sequence', 'Sequence deleted', function () { SEQS.splice(SEQS.indexOf(s), 1); M.go('sequences'); }, true); });
  M.menu('talk_stepmenu', function (i) {
    var s = curSeq(), n = +i;
    var move = function (d) { return function () { var j = n + d; if (j < 0 || j >= s.steps.length) { M.toast('It is already at the ' + (d < 0 ? 'top' : 'bottom')); return; } var x = s.steps[n]; s.steps[n] = s.steps[j]; s.steps[j] = x; repaint(); }; };
    return { title: 'Step ' + (n + 1), items: [{ icon: 'edit', label: 'Edit step', sheet: 'talk_step', arg: i }, { icon: 'chevron-down', label: 'Move down', run: move(1) }, { icon: 'chevron-right', label: 'Move up', run: move(-1) }, { icon: 'trash', label: 'Remove step', danger: true, run: function () { s.steps.splice(n, 1); repaint(); M.toast('Step removed'); } }] };
  });
  M.sheet('talk_step', function (i) {
    var s = curSeq(), p = i ? s.steps[+i] : ST('1', 'days', '11:00 am', 'Only if no reply', 'Send an approved template', 'Visit confirmation');
    var names = TEMPLATES.filter(function (t) { return t.status === 'Approved'; }).map(function (t) { return t.name; });
    return keep(i ? 'Step ' + (+i + 1) : 'New step', i ? 'Save step' : 'Add step', 'Step saved', M.field('Wait', { type: 'number', value: p.wait, req: true }) + sel('Days or hours', ['days', 'hours'], p.unit) + sel('Send time', ['At once', '10:00 am', '11:00 am', '4:00 pm', '6:00 pm'], p.time) + sel('Only when', ['Always', 'Only if no reply', 'Only if no visit booked', 'Only if the lead is hot'], p.when) + sel('Do this', ['Send an approved template', 'Remind the owner', 'Create a task'], p.what) + sel('Template', names, names.indexOf(p.extra) >= 0 ? p.extra : names[0]) + M.field('Reminder or task text', { value: names.indexOf(p.extra) >= 0 ? '' : p.extra, help: 'Used when the step is not a template.' }), function (v) {
      var x = ST(v.Wait, v['Days or hours'], v['Send time'], v['Only when'], v['Do this'], v['Do this'] === 'Send an approved template' ? v.Template : v['Reminder or task text'] || 'Call this buyer');
      if (i) s.steps[+i] = x; else s.steps.push(x); repaint();
    });
  });
  M.menu('talk_buyermenu', function (i) { var s = curSeq(), b = s.buyers[+i]; return { title: b[0], items: [{ icon: 'chat', label: 'Open chat', go: 'thread/' + enc(b[0]) }, { icon: 'trash', label: 'Remove from sequence', danger: true, run: function () { s.buyers.splice(+i, 1); repaint(); M.toast(b[0] + ' removed'); } }] }; });
  M.sheet('talk_addbuyer', function () { var s = curSeq(); return keep('Add a buyer', 'Add buyer', 'Buyer added', sel('Buyer', LEADS), function (v) { s.buyers.push([v.Buyer, 'Step 1', 'Today']); repaint(); }); });

  /* ================= CHATBOTS ================= */
  var BT = function (name, on, ch, steps, ver, f) { return { name: name, on: on, ch: ch, steps: steps, ver: ver, f: f }; };
  var BOTS = [BT('Website enquiry bot', true, 'Website chat', 6, 'Version 3', [214, 131, 88, 47]), BT('WhatsApp greeter', true, 'WhatsApp', 3, 'Version 2', [356, 240, 201, 62]), BT('After-hours helper', false, 'WhatsApp and Instagram', 3, 'Draft', [0, 0, 0, 0])];
  var botOf = function (n) { return BOTS.filter(function (b) { return b.name === n; })[0] || BOTS[0]; };
  M.screen('chatbots', {
    group: 'Talk', title: 'Chatbots', sub: 'Ask a few questions, then hand over', tab: 'inbox', ws: ['chatbots'],
    actions: [{ icon: 'globe', label: 'Website chat', go: 'webchat' }, { icon: 'dots', label: 'Messaging tools', menu: 'talk_inboxmenu' }],
    body: function () {
      return M.banner('Bots on this page follow fixed steps and work with AI off.') + BOTS.map(function (b) {
        return card(b.name, tags([M.tag(b.on ? 'On' : 'Off', b.on ? 'green' : ''), M.tag(b.ch, 'line'), M.tag(b.steps + ' steps, ' + b.ver, 'line')]) +
          M.facts([['Chats this week', b.f[0]], ['Became leads', b.f[1]], ['Handed to a person', b.f[2]], ['Left midway', b.f[3]]]) +
          M.btns([M.btn('Edit flow', { go: 'chatbot/' + enc(b.name) }), M.btn('See chats', { sheet: 'talk_botchats', arg: b.name }), M.btn('More', { icon: 'dots', menu: 'talk_botmenu', arg: b.name })]));
      }).join('') +
        card('AI chat agent', muted('An AI agent answers from your price list and project facts. It says it is an assistant and hands over when unsure.') + M.btns([M.btn('Set up AI chat agent', { go: 'agents' })])) +
        M.btn('Turn all bots off', { kind: 'danger', block: true, act: 'talk_botsoff' });
    },
    fab: { label: 'New chatbot', sheet: 'talk_newbot' },
    empty: ['No chatbots yet', 'Start from the budget, location and BHK flow.', 'New chatbot', { sheet: 'talk_newbot' }]
  });
  M.menu('talk_botmenu', function (n) { var b = botOf(n); return { title: n, items: [{ icon: b.on ? 'minus' : 'play', label: b.on ? 'Turn off' : 'Turn on', run: function () { b.on = !b.on; repaint(); M.toast(b.on ? 'Chatbot is on' : 'Chatbot is off'); } }, { icon: 'trash', label: 'Delete', danger: true, run: function () { ask('Delete ' + n + '?', 'Chats it handled stay in the inbox.', 'Delete chatbot', 'Chatbot deleted', function () { BOTS.splice(BOTS.indexOf(b), 1); repaint(); }, true); } }] }; });
  M.sheet('talk_botchats', function (n) { return { title: n + ' chats', body: botOf(n).f[0] ? M.list([['Priya Sharma', 'Became a lead'], ['Kiran Tiwari', 'Handed to a person'], ['Anand Rao', 'Left midway']].map(function (c) { return M.row({ av: c[0], title: c[0], sub: c[1], go: 'thread/' + enc(c[0]) }); })) : muted('No chats yet. Turn the bot on to start.') }; });
  M.act('talk_botsoff', function () { ask('Turn all bots off?', 'Every chat waits for a person until you turn them on again.', 'Turn all off', 'All bots are off', function () { BOTS.forEach(function (b) { b.on = false; }); repaint(); }, true); });
  M.sheet('talk_newbot', function () { return keep('New chatbot', 'Create', 'Chatbot created', M.field('Chatbot name', { req: true, name: 'name' }) + sel('Start from', ['Budget, location, BHK flow', 'Start blank', 'From a description (AI)']), function (v) { BOTS.push(BT(v.name, false, 'Website chat', v['Start from'] === 'Start blank' ? 1 : 6, 'Draft', [0, 0, 0, 0])); M.go('chatbot/' + enc(v.name)); }); });

  var KINDS = ['Message', 'Question', 'Choice', 'Condition', 'Wait', 'Create lead', 'Task', 'Assign', 'Order', 'Hand off', 'End'];
  var SAVE = ['Do not save', 'Buyer name', 'Phone', 'Project', 'Home type', 'Budget', 'Location'];
  var readyFlow = function () { return [['Choice', 'What is your budget?', 'Budget', 'Under ₹80 L, ₹80 L to 1.2 Cr, Above ₹1.2 Cr'], ['Question', 'Which area do you like?', 'Location', ''], ['Choice', 'How many bedrooms?', 'Home type', '2 BHK, 3 BHK, Villa'], ['Question', 'Your phone number?', 'Phone', ''], ['Create lead', 'Creates the lead from the saved answers, or updates it.', 'Do not save', ''], ['Hand off', 'Thank you. Our team will message you shortly.', 'Do not save', '']]; };
  var flow = readyFlow(), rules = [['price', 'Contains', 'Send the price list'], ['agent', 'Exact', 'Hand to a person']], ran = false;
  var curBot = function () { return botOf(location.hash.indexOf('/') > 0 ? cur() : ''); };
  var VERS = [['3', '11 December, Ravi Kumar', 'In use'], ['2', '4 December, Sneha N.', ''], ['1', '28 November, Sneha N.', '']];
  M.screen('chatbot', {
    group: 'Talk', name: 'Chatbot builder', tab: 'inbox', ws: ['chatbot'],
    title: function (ctx) { return ctx.arg || 'Website enquiry bot'; },
    body: function (ctx) {
      var b = botOf(ctx.arg);
      return M.form(M.field('Chatbot name', { value: b.name })) + M.tabs([
        ['Flow', muted('Steps run from top to bottom. No step can run code or call a web address. ' + flow.length + ' of 50 steps.') + M.list(flow.map(function (s, i) { return M.row({ lead: M.tile(s[0] === 'Hand off' ? 'users' : s[0] === 'Create lead' ? 'plus' : 'chat'), title: (i + 1) + '. ' + s[0], sub: s[1] + (s[3] ? ' (' + s[3] + ')' : '') + (s[2] !== 'Do not save' ? ' Saved to ' + s[2].toLowerCase() : ''), menu: 'talk_nodemenu', arg: String(i), end: ico('dots') }); })) +
          M.btns([M.btn('Add a step', { icon: 'plus', sheet: 'talk_node', arg: '' }), M.btn('Use ready flow', { act: 'talk_ready' })])],
        ['Keywords', muted('The first rule that matches wins. Matching is on whole words.') + M.list(rules.map(function (r, i) { return M.row({ icon: 'key', title: r[0], sub: r[1] + ', ' + r[2].toLowerCase(), menu: 'talk_kwmenu', arg: String(i), end: ico('dots') }); })) + M.btn('Add keyword rule', { icon: 'plus', block: true, sheet: 'talk_kw', arg: '' })],
        ['Channel and hours', M.form(sel('Runs on', ['Website chat', 'WhatsApp', 'Instagram', 'WhatsApp and Instagram', 'Messenger', 'Telegram'], b.ch) + sel('When it runs', ['Always', 'Office hours only', 'Outside office hours only']) + sel('After hand-off outside office hours', ['Take details, reply next morning', 'Keep the chat open'])) + muted('A person replying pauses the bot in that chat. Asking for a person, a discount or a complaint hands over.')],
        ['Test run', muted('A test run sends nothing and creates nothing.') + '<div id="talk-run">' + (ran ? testHtml() : '') + '</div>' + M.btn('Start test run', { icon: 'play', block: true, act: 'talk_run' })],
        ['Versions', M.list(VERS.map(function (v) { return v[2] ? M.row({ icon: 'checks', tone: 'green', title: 'Version ' + v[0], sub: v[1], end: M.tag('In use', 'green') }) : M.row({ icon: 'clock', title: 'Version ' + v[0], sub: v[1], sheet: 'talk_rollback', arg: v[0], end: '<span>Roll back</span>' }); })) + M.btn('Publish new version', { block: true, sheet: 'talk_publish' })]
      ]);
    },
    footer: function () { return M.btn('Save draft', { kind: 'primary', toast: 'Draft saved' }); }
  });
  var testHtml = function () { return bubbles(flow.slice(0, 3).map(function (s) { return bubble(s[1], 'Bot') + bubble(s[3] ? s[3].split(',')[0] : 'Kondapur', 'Test buyer', true); }).join('')); };
  M.act('talk_run', function () { ran = true; document.getElementById('talk-run').innerHTML = testHtml(); M.toast('Test run done. Nothing was sent'); });
  M.act('talk_ready', function () { ask('Replace these steps?', 'The current steps are swapped for the ready flow.', 'Replace steps', 'Ready flow added', function () { flow = readyFlow(); repaint(); }); });
  M.menu('talk_nodemenu', function (i) {
    var n = +i, move = function (d) { return function () { var j = n + d; if (j < 0 || j >= flow.length) { M.toast('It is already at the ' + (d < 0 ? 'top' : 'bottom')); return; } var x = flow[n]; flow[n] = flow[j]; flow[j] = x; repaint(); }; };
    return { title: 'Step ' + (n + 1), items: [{ icon: 'edit', label: 'Edit step', sheet: 'talk_node', arg: i }, { icon: 'chevron-right', label: 'Move up', run: move(-1) }, { icon: 'chevron-down', label: 'Move down', run: move(1) }, { icon: 'trash', label: 'Remove step', danger: true, run: function () { flow.splice(n, 1); repaint(); M.toast('Step removed'); } }] };
  });
  M.sheet('talk_node', function (i) {
    var s = i ? flow[+i] : ['Question', '', 'Do not save', ''];
    return keep(i ? 'Step ' + (+i + 1) : 'New step', i ? 'Save step' : 'Add step', 'Step saved', sel('Step type', KINDS, s[0]) + M.field('The bot says or asks', { type: 'area', value: s[1], req: true, name: 'text' }) + M.field('Choices', { value: s[3], help: 'Separate with commas. Only for a choice step.' }) + sel('Save the answer to', SAVE, s[2]), function (v) {
      var x = [v['Step type'], v.text, v['Save the answer to'], v['Step type'] === 'Choice' ? v.Choices : ''];
      if (i) flow[+i] = x; else flow.push(x); repaint();
    });
  });
  M.menu('talk_kwmenu', function (i) { return { title: rules[+i][0], items: [{ icon: 'edit', label: 'Edit rule', sheet: 'talk_kw', arg: i }, { icon: 'trash', label: 'Remove rule', danger: true, run: function () { rules.splice(+i, 1); repaint(); M.toast('Rule removed'); } }] }; });
  M.sheet('talk_kw', function (i) { var r = i ? rules[+i] : ['', 'Contains', 'Hand to a person']; return keep('Keyword rule', 'Save rule', 'Rule saved', M.field('Keyword', { value: r[0], req: true }) + sel('Match', ['Contains', 'Exact', 'Starts with'], r[1]) + sel('Do this', ['Start this flow', 'Hand to a person', 'Send the price list', 'Stop the bot'], r[2]), function (v) { var x = [v.Keyword, v.Match, v['Do this']]; if (i) rules[+i] = x; else rules.push(x); repaint(); }); });
  M.sheet('talk_rollback', function (v) { return { title: 'Roll back to version ' + v + '?', ok: 'Roll back', center: true, done: 'Version ' + v + ' is in use', body: '<p>New chats use this version at once.</p>', onOk: function () { VERS.forEach(function (x) { x[2] = x[0] === v ? 'In use' : ''; }); repaint(); } }; });
  M.sheet('talk_publish', function () { return { title: 'Publish new version?', ok: 'Publish', center: true, done: 'Published', body: '<p>New chats use it at once. You can roll back later.</p>', onOk: function () { VERS.forEach(function (x) { x[2] = ''; }); VERS.unshift([String(+VERS[0][0] + 1), '13 December, Ravi Kumar', 'In use']); curBot().ver = 'Version ' + VERS[0][0]; repaint(); } }; });

  /* ================= INBOX SETTINGS ================= */
  var DAYS = ['Every day', 'Monday to Saturday', 'Monday to Friday'], FROM = ['8:00 am', '9:00 am', '10:00 am'], TILL = ['6:00 pm', '7:00 pm', '8:00 pm', '9:00 pm'];
  var hours = function (num, days, from, till, after) { return card(num, M.form(sel('Open days', DAYS, days) + sel('From', FROM, from) + sel('Until', TILL, till)) + M.toggle('Send an after-hours reply', 'Sent once per chat, never after STOP.', !!after) + (after ? M.form(M.field('After-hours reply', { type: 'area', value: after })) : '')); };
  M.screen('inboxsettings', {
    group: 'Talk', title: 'Inbox settings', tab: 'inbox', ws: ['inboxsettings'],
    body: function () {
      return M.tabs([
        ['Hours', muted('Each number has its own hours and after-hours reply.') + hours('WhatsApp +91 40 4567 1200', 'Monday to Saturday', '9:00 am', '7:00 pm', 'Thank you for your message. Our team replies from 9 am.') + hours('WhatsApp +91 40 4567 1201', 'Every day', '10:00 am', '6:00 pm') + hours('Instagram @sunrise.developers', 'Every day', '9:00 am', '9:00 pm', 'Thanks! We will reply in the morning.')],
        ['Consent and STOP', M.banner('STOP always works and cannot be switched off. It blocks manual and automatic messages.', 'amber', 'lock') + card('Words that stop messages', tags([M.tag('STOP, always on', 'red'), M.tag('UNSUBSCRIBE', 'line'), M.tag('बंद करो', 'line')]) + M.btns([M.btn('Add word', { icon: 'plus', sheet: 'talk_addword' })])) + M.form(M.field('Reply after STOP', { type: 'area', value: 'You will get no more messages from us. Reply START to hear from us again.' }) + M.field('Word that starts messages again', { value: 'START' }) + M.field('Reply after START', { type: 'area', value: 'Thank you. We will keep you posted.' }))],
        ['Visit messages', card('1. Ask the buyer to confirm', M.form(sel('When to ask', ['As soon as the visit is booked', 'The evening before', 'The morning of the visit']))) + card('2. Send a reminder', M.form(sel('Reminder', ['1 day before', '3 hours before', 'No reminder']) + M.field('Confirmation message', { type: 'area', value: 'Your visit is booked. Reply 1 to confirm or 2 to change it.', help: 'Needs an approved template outside the 24-hour window.' }) + M.field('Reply that confirms', { value: '1' }) + M.field('Reply that asks to change', { value: '2' }))) + card('3. Ask for feedback', muted('Saved on the lead.') + M.form(M.field('Feedback message', { type: 'area', value: 'How was your visit? Reply with 1 to 5.' }) + sel('When to ask after', ['2 hours after the visit', 'The next morning'])))],
        ['Assignment', '<div class="m-list">' + M.toggle('Give new chats to people in turn', 'Returning buyers stay with their owner.', true) + M.toggle('Skip people who are away', 'Uses leave and working hours.', true) + '</div>' + M.head('Who takes new chats') + '<div class="m-list">' + D.team.map(function (p, i) { return M.toggle(p, i < 3 ? 'In the rotation' : 'Not in the rotation', i < 3); }).join('') + '</div>' + M.form(M.field('Most open chats for one person', { type: 'number', value: '40' }) + sel('If nobody is free, give it to', ['Ravi Kumar', 'Sneha N.', 'Leave not assigned']))],
        ['Numbers and teams', muted('Which teams may use each number.') + ['WhatsApp +91 40 4567 1200', 'WhatsApp +91 40 4567 1201', 'Instagram @sunrise.developers'].map(function (n, i) { return card(n, TEAMS.map(function (t, j) { return chk(t, i !== 1 || j === 1); }).join('')); }).join('')],
        ['Cadences', muted('A cadence is a set of follow-up days. Sequences use it to chase quiet buyers.') + M.list(CADS.map(function (c, i) { return M.row({ icon: 'calendar', title: c[0], sub: 'Follow up on days ' + c[1], tags: M.tag(c[2] ? 'In use' : 'Off', c[2] ? 'green' : ''), sheet: 'talk_cadence', arg: String(i), end: ico('chevron-right') }); })) + M.btns([M.btn('Add cadence', { icon: 'plus', sheet: 'talk_cadence', arg: '' }), M.btn('Open sequences', { go: 'sequences' })])]
      ]);
    },
    footer: function () { return M.btn('Save settings', { kind: 'primary', toast: 'Inbox settings saved' }); }
  });
  var CADS = [['New enquiry', '1, 3, 7', true], ['After a visit', '2, 5, 10', true]];
  M.sheet('talk_cadence', function (i) { var c = i ? CADS[+i] : ['', '', true]; return keep('Cadence', 'Save cadence', 'Cadence saved', M.field('Cadence name', { value: c[0], req: true, name: 'name' }) + M.field('Follow up on days', { value: c[1], req: true, name: 'days', placeholder: '1, 3, 7' }) + sel('In use', ['Yes', 'No'], c[2] ? 'Yes' : 'No', { name: 'on' }), function (v) { var x = [v.name, v.days, v.on === 'Yes']; if (i) CADS[+i] = x; else CADS.push(x); repaint(); }); });
  M.sheet('talk_addword', function () { return keep('Add a stop word', 'Add word', 'Word added. It now stops messages', M.field('Word', { req: true })); });

  /* ================= MESSAGING REPORT ================= */
  var rep = { period: 'Last 30 days', channel: 'All channels' };
  M.screen('repmessages', {
    group: 'Talk', title: 'Messaging report', tab: 'inbox', ws: ['repmessages'],
    actions: [{ icon: 'download', label: 'Export', toast: 'Report file saved to your downloads' }],
    body: function () {
      return M.btns([M.btn(rep.period, { icon: 'calendar', sheet: 'talk_repfilter' }), M.btn(rep.channel, { icon: 'filter', sheet: 'talk_repfilter' })]) +
        M.kpis([['Sent', '8,420'], ['Delivered', '8,190'], ['Read', '6,905'], ['Failed', '121'], ['Replies received', '2,310'], ['First reply time', '4 min'], ['Sent by automation', '3,540'], ['Opt-outs', '37']]) +
        M.head('By person') + M.list([['Ravi Kumar', '1,820', '1,765', '1,492', '25', '3 min'], ['Sneha N.', '1,510', '1,465', '1,238', '21', '5 min'], ['Sanjay Rao', '1,150', '1,116', '943', '16', '8 min'], ['Priya M.', '400', '388', '328', '6', '11 min'], ['Automatic messages', '3,540', '3,434', '2,903', '50', 'At once']].map(repRow)) +
        M.head('By number') + M.list([['+91 40 4567 1200', '5,210', '5,054', '4,272', '73', '4 min'], ['+91 40 4567 1201', '2,190', '2,124', '1,796', '31', '6 min'], ['@sunrise.developers', '1,020', '989', '836', '14', '9 min']].map(repRow)) +
        card('Automatic and manual', M.progress(58, '58% sent by a person') + M.facts([['Sent by a person', '58%'], ['Automatic', '42%']])) +
        card('Why messages failed', M.facts([['Number not on WhatsApp', '61'], ['Window closed', '28'], ['Blocked by the buyer', '19'], ['Network error', '13']])) + muted('Sample figures.');
    }
  });
  function repRow(r) { return M.row({ title: r[0], sub: r[2] + ' delivered, ' + r[3] + ' read, ' + r[4] + ' failed. Reply in ' + r[5].toLowerCase(), end: '<b>' + r[1] + '</b><span>sent</span>' }); }
  M.sheet('talk_repfilter', function () { return keep('Filter report', 'Show report', '', sel('Period', ['Today', 'Last 7 days', 'Last 30 days', 'Last 90 days'], rep.period) + sel('Channel', ['All channels', 'WhatsApp', 'Instagram', 'SMS', 'Website chat'], rep.channel), function (v) { rep.period = v.Period; rep.channel = v.Channel; repaint(); }); });

  /* ================= CHANNELS ================= */
  var waCard = function (num, name, pid) {
    return card(num, muted(name) + tags([M.tag('Ready to connect')]) + M.facts([['Quality', 'Not checked'], ['Sending limit', 'Not checked'], ['Last checked', 'Never. Checked every hour once connected.'], ['Account ID (WABA)', '1020 4455 7788 901'], ['Phone number ID', pid], ['Access token', 'Stored. It is never shown again.'], ['Files', 'Images to 5 MB, video and audio to 16 MB, documents to 100 MB']]) +
      '<p><b>Teams that can use this number</b></p>' + TEAMS.map(function (t) { return chk(t, true); }).join('') +
      M.btns([M.btn('Check now', { toast: 'Not checked. The number is ready to connect' }), M.btn('Send a test', { sheet: 'talk_test' }), M.btn('Disconnect', { kind: 'danger', confirm: 'Disconnect ' + num + '?|No messages arrive or leave on this number until you connect it again.|Disconnect|Disconnected' })]));
  };
  M.screen('channels', {
    group: 'Talk', title: 'Messaging channels', sub: 'Where buyers write to you', tab: 'inbox', ws: ['channels'],
    actions: [{ icon: 'bolt', label: 'All connectors', go: 'connectors' }],
    body: function () {
      return M.tabs([
        ['WhatsApp', card('Connect with Meta', muted('Connect with the Meta sign-up. Your plan allows 3 numbers, 2 used.') + M.btns([M.btn('Connect with Meta', { kind: 'primary', sheet: 'talk_meta' }), M.btn('Sync templates', { toast: 'Sync asked for. Nothing changes until WhatsApp is connected' }), M.btn('Open templates', { go: 'templates' })]) + muted('Templates last synced: Today, 9:00 am')) + waCard('+91 40 4567 1200', 'Sunrise Developers', '5566 7788 9900 112') + waCard('+91 40 4567 1201', 'Green Meadows', '5566 7788 9900 113') + card('Website chat widget', tags([M.tag('Ready to connect')]) + muted('A chat box for your own website that answers and captures the lead.') + M.btns([M.btn('Set up website chat', { go: 'webchat' })]))],
        ['Instagram', card('Instagram messages and comments', muted('Connect it on the Connectors page. Chats shown in the inbox are sample data.') + M.btns([M.btn('Open connectors', { go: 'connectors' })]) + M.form(sel('Connected Meta page', ['Sunrise Developers', 'Sunrise Villas']) + sel('Instagram business account', ['sunrise.developers', 'sunrise.villas'])) + M.toggle('Direct messages in the inbox', 'Reply within the Instagram window.', true) + M.toggle('Comments on posts', 'Bring them into the inbox.', false) + M.btns([M.btn('Save', { toast: 'Instagram settings saved' })]))],
        ['Messenger', card('Facebook Messenger', muted('Pick the Facebook page whose messages should land in the inbox.') + M.form(sel('Facebook page', ['Choose a page', 'Green Meadows by Sunrise', 'Lake Vista by Sunrise'])) + M.btns([M.btn('Connect page', { toast: 'Ready to connect. Choose a page, then sign in with Meta' })]))],
        ['Telegram', card('Telegram bot', muted('Create a bot with @BotFather in Telegram, then paste its token here.') + M.form(M.field('Name for this connection') + M.field('Bot token', { type: 'password', help: 'Kept as a secret. It is never shown again.' })) + M.facts([['Webhook status', 'Not set']]) + M.btns([M.btn('Save and set webhook', { toast: 'Ready to connect. Paste the bot token first' }), M.btn('Check webhook', { toast: 'Webhook is not set' })]))],
        ['SMS', card('SMS', M.form(sel('Provider', ['Choose a provider', 'MSG91', 'Textlocal', 'Exotel SMS', 'Other']) + M.field('Sender header', { help: 'Six letters, registered on DLT.' }) + M.field('DLT entity ID')) + M.toggle('Delivery reports', 'Show queued, sent, delivered or failed on each message.', false) + muted('Ready to connect. No report received yet.') + M.btns([M.btn('Save', { toast: 'SMS settings saved' })]))]
      ]);
    }
  });
  M.sheet('talk_meta', function () { return { title: 'Meta sign-up', ok: 'Continue', done: 'Ready to connect. No Meta window opens in this design', body: '<p><b>Step 1 of 5: Sign in to Facebook</b></p>' + M.progress(20, 'Step 1 of 5') + '<p>A Meta window opens. You sign in there, never in VelBEE.</p>' + M.btn('Preview a failed sign-up', { toast: 'Sign-up did not finish. Open it again and allow all the permissions.' }) }; });
  M.sheet('talk_test', function () { return keep('Send a test image', 'Send test', 'Not sent. The number is ready to connect', M.field('Your WhatsApp number', { type: 'tel', req: true, placeholder: '+91' })); });

  /* ================= WEBSITE CHAT ================= */
  M.screen('webchat', {
    group: 'Talk', title: 'Website chat', sub: 'Answers on your site, captures the lead', tab: 'inbox', ws: ['webchat'],
    body: function () {
      return tags([M.tag('Ready to connect')]) +
        card('Preview', '<div class="talk-preview">' + '<p><b>Chat with Sunrise</b></p><div id="talk-web">' + bubbles(bubble('Namaste. How can we help you find a home?', 'Sunrise')) + '</div></div>' + '<div class="talk-comp-row"><input class="input" id="talk-webmsg" aria-label="Test message" placeholder="Type as a visitor"><button type="button" class="btn" data-act="talk_websend">Send</button></div>' + muted('A visitor keeps the same chat after reloading the page. AI replies here are sample text.') + M.btns([M.btn('Reload the page', { toast: 'Page reloaded. The visitor sees the same chat' }), M.btn('New visitor', { act: 'talk_webnew' })])) +
        card('Settings', M.form(M.field('Widget name', { value: 'Chat with Sunrise' }) + sel('Colour', ['Burgundy', 'Lime', 'Ink']) + sel('Position', ['Bottom right', 'Bottom left']) + sel('Who answers', ['AI chat agent', 'Website enquiry bot', 'The team only']) + sel('Hours', ['Always', 'Office hours, then take a message']) + M.field('Welcome message', { type: 'area', value: 'Namaste. How can we help you find a home?' }) + M.field('Websites allowed to show it', { type: 'area', value: 'www.sunrise.example', help: 'One on each line.' })) + '<p><b>Details to ask for</b></p>' + chk('Name', true) + chk('Phone', true) + chk('Consent to contact', true)) +
        card('Add it to your website', muted('Paste this just before the closing body tag.') + '<div class="talk-preview"><p class="m-muted">&lt;script src="chat.sunrise.example/widget.js" data-key="sample-key"&gt;&lt;/script&gt;</p></div>' + M.btns([M.btn('Copy script', { icon: 'copy', toast: 'Copied' }), M.btn('Make a new key', { confirm: 'Make a new key?|The old script stops working. Paste the new one on your website.|Make new key|New key made' })]));
    },
    footer: function () { return M.btn('Save widget', { kind: 'primary', toast: 'Widget saved' }); }
  });
  M.act('talk_websend', function () { var i = document.getElementById('talk-webmsg'); if (!i.value.trim()) { M.toast('Type a message first'); return; } document.querySelector('#talk-web .m-bubbles').insertAdjacentHTML('beforeend', bubble(i.value.trim(), 'Visitor', true) + bubble('Thank you. May I have your name and phone number?', 'Sample AI reply')); i.value = ''; });
  M.act('talk_webnew', function () { repaint(); document.querySelector('#talk-web').innerHTML = bubbles(bubble('Namaste. How can we help you find a home?', 'Sunrise')); M.toast('New visitor. The chat starts again'); });

  /* ================= CALLS ================= */
  var K = function (name, time, dir, line, by, dur, outcome, rec) { return { name: name, time: time, dir: dir, line: line, by: by, dur: dur, outcome: outcome, rec: rec }; };
  var CALLS = [
    K('Priya Sharma', '10:12 am', 'In', 'Skyline sales line', 'Ravi Kumar', '4:05', 'Wants a visit', 'With provider'),
    K('Rahul Verma', '10:02 am', 'Missed', 'Green Meadows line', 'No one', '0:00', 'Called back at 10:12', 'None'),
    K('Arjun Reddy', '9:48 am', 'Out', 'Ravi’s work number', 'Ravi Kumar', '2:31', 'Price sent', 'With provider'),
    K('Neha Kapoor', '9:30 am', 'Missed', 'Green Meadows line', 'No one', '0:00', 'Not called back yet', 'None'),
    K('Meera Rao', '9:14 am', 'Out', 'Skyline sales line', 'Sneha N.', '6:48', 'Visit confirmed', 'Expired')
  ];
  var callOf = function (n) { return CALLS.filter(function (c) { return c.name === n; })[0] || CALLS[0]; };
  var calls = { view: 'Call log', day: 'Today' };
  var READY = 'Calling is ready to connect. No phone line is connected yet, so this shows how a call will look.';
  M.screen('calls', {
    group: 'Calls', title: 'Calls', sub: '38 calls today, 4 missed', kind: 'tab', tab: 'more', ws: ['calls'],
    actions: [{ icon: 'grid', label: 'Keypad', sheet: 'talk_keypad' }, { icon: 'dots', label: 'Calling tools', menu: 'talk_callmenu' }],
    body: function () {
      var held = calls.view === 'Held calls (2)';
      return M.banner('Calling is ready to connect. Numbers and calls here are samples.', 'amber', 'phone') + seg(['Call log', 'Held calls (2)'], calls.view, 'talk_callview') +
        (held ? M.list([['Anand Rao', 'Waiting 1 min, Skyline sales line'], ['Kiran Tiwari', 'Waiting 3 min, Lake Vista line']].map(function (h) { return M.row({ av: h[0], title: h[0], sub: h[1], end: M.tag('On hold'), sheet: 'talk_dial', arg: h[0] }); })) :
          M.search('Search calls') + M.chips(['All', 'Missed', 'Recorded']) + M.btn(calls.day, { icon: 'calendar', sheet: 'talk_day' }) +
          '<div class="m-list">' + CALLS.map(function (c) {
            return '<div class="talk-row" data-tags="' + (c.dir === 'Missed' ? 'Missed' : '') + (c.rec === 'With provider' ? 'Recorded' : '') + '">' +
              M.row({ av: c.name, title: c.name, sub: c.time + ', ' + c.line + ', ' + (c.dir === 'Missed' ? 'no one took it' : c.by + ', ' + c.dur), tags: M.tag(c.dir === 'Missed' ? 'Missed' : c.dir === 'In' ? 'Incoming' : 'Outgoing', c.dir === 'Missed' ? 'red' : 'line') + '<span class="m-muted">' + esc(c.outcome) + '</span>', go: 'call/' + enc(c.name), end: '<span></span>' }) +
              '<button type="button" class="m-ib" aria-label="Call ' + esc(c.name) + '" data-sheet="talk_dial" data-arg="' + esc(c.name) + '">' + ico('phone') + '</button></div>';
          }).join('') + '</div>' + muted('Showing 5 of 38 calls today (sample rows)'));
    },
    fab: { label: 'Call a lead', icon: 'phone', sheet: 'talk_calllead' },
    empty: ['No calls yet', 'Connect a phone line and calls show here by themselves.', 'Connect a phone line', { go: 'phoneline' }]
  });
  M.act('talk_callview', function (el) { calls.view = el.dataset.arg; repaint(); });
  M.sheet('talk_day', function () { return keep('Which day?', 'Show calls', '', sel('Day', ['Today', 'Yesterday', 'Last 7 days'], calls.day), function (v) { calls.day = v.Day; repaint(); }); });
  M.menu('talk_callmenu', function () {
    return { title: 'Calling', items: [{ icon: 'report', label: 'Call reports', go: 'repcalls' }, { icon: 'phone', label: 'Phone numbers', go: 'numbers' }, { icon: 'signal', label: 'Phone lines', go: 'phoneline' }, { icon: 'mic', label: 'AI voice agents', go: 'voice' }, { icon: 'send', label: 'Call campaigns', go: 'callcampaigns' }, { icon: 'rupee', label: 'AI call results', go: 'repvoice' }, { icon: 'shield', label: 'Call rules', go: 'callrules' }, { icon: 'download', label: 'Export call log', toast: 'call-log.csv saved, 5 rows' }, { icon: 'bell', label: 'Preview an incoming call', go: 'incoming' }] };
  });
  M.sheet('talk_calllead', function () { return keep('Call a lead', 'Next', '', sel('Lead', LEADS), function (v) { M.show(M.sheets.talk_dial(v.Lead)); }); });
  M.sheet('talk_dial', function (n) {
    return keep('Call ' + n, 'Call', '', muted(phoneOf(n)) + sel('Call from', LINES, 'Skyline sales line') + muted('Your phone rings first, then the buyer. Ravi’s work number is not offered because its provider cannot start calls.') + M.banner(READY, 'amber', 'info') + M.btn('Connect a phone line', { go: 'phoneline' }), function (v) { live.name = n; live.line = v['Call from']; live.dir = 'Calling'; M.go('incall/' + enc(n)); });
  });
  M.sheet('talk_keypad', function () {
    return { title: 'Keypad', ok: 'Call', body: '<div class="field"><label for="talk-num">Number</label><input class="input" id="talk-num" data-name="Number" data-req inputmode="tel" placeholder="+91" autocomplete="off"><span class="help"></span></div>' + keys('talk_key') + M.btn('Delete last digit', { icon: 'x', block: true, act: 'talk_keyback' }) + muted(READY), onOk: function (v) { live.name = v.Number; live.line = 'My own mobile'; live.dir = 'Calling'; M.go('incall/' + enc(v.Number)); } };
  });
  function keys(act) { return '<div class="talk-keys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(function (k) { return M.btn(k, { act: act, arg: k }); }).join('') + '</div>'; }
  M.act('talk_key', function (el) { var i = document.getElementById('talk-num'); i.value += el.dataset.arg; });
  M.act('talk_keyback', function () { var i = document.getElementById('talk-num'); i.value = i.value.slice(0, -1); });

  var playing = false, took = {};
  M.screen('call', {
    group: 'Calls', name: 'Call details', tab: 'more', ws: ['call'],
    title: function (ctx) { return ctx.arg || 'Priya Sharma'; },
    sub: function (ctx) { var c = callOf(ctx.arg); return (c.dir === 'Missed' ? 'Missed' : c.dir === 'In' ? 'Incoming, ' + c.dur : 'Outgoing, ' + c.dur) + ', ' + c.time; },
    body: function (ctx) {
      var n = ctx.arg || 'Priya Sharma', c = callOf(n), rec = c.rec === 'With provider' && !c.deleted;
      var lead = M.list([M.row({ av: n, title: n, sub: c.line + '. Taken by ' + c.by + '. Today, ' + c.time, go: 'lead/' + enc(n) })]);
      var outcome = card('Outcome', M.form(sel('What happened', ['Wants a visit', 'Price sent', 'Call back later', 'Not interested', 'Wrong number'], ['Price sent'].indexOf(c.outcome) >= 0 ? c.outcome : 'Wants a visit') + M.field('Notes', { type: 'area', value: c.note || '' })) + M.btns([M.btn('Save notes', { act: 'talk_savenotes' })]));
      if (c.dir === 'Missed') return M.banner(c.outcome, c.outcome.indexOf('Not') === 0 ? 'red' : 'green', 'phone') + lead + outcome;
      if (n !== 'Priya Sharma') return lead + card('Recording', muted(rec ? 'The recording stays with your phone provider. VelBEE keeps only the link.' : c.deleted ? 'The recording was deleted.' : 'The provider’s link has expired.') + (rec ? M.btns([M.btn('Open at the provider', { toast: 'This opens the file once a phone line is connected' }), M.btn('Delete recording', { kind: 'danger', act: 'talk_delrec', arg: n })]) : '')) + outcome;
      return lead + card('Recording', rec ? '<div class="talk-head"><button type="button" class="m-ib" aria-label="' + (playing ? 'Pause recording' : 'Play recording') + '" data-act="talk_play">' + ico(playing ? 'minus' : 'play') + '</button><span class="talk-grow">' + M.progress(30, '1:14 of 4:05') + '<span class="m-muted">1:14 of 4:05</span></span></div>' + muted('The recording stays with your phone provider. VelBEE keeps only the link.') + M.btns([M.btn('Open at the provider', { toast: 'This opens the file once a phone line is connected' }), M.btn('Delete recording', { kind: 'danger', act: 'talk_delrec', arg: n })]) : muted('The recording was deleted. The deletion is logged.')) +
        M.ai('AI summary, written by AI and saved', 'Asked about an east-facing 3 BHK at Skyline Towers. Price for the 12th floor was given. Wants to see it on Saturday. Next step: book the visit for Saturday, 3:30 pm and send the cost sheet.', [M.btn('Add as a task', { toast: 'Task added for Ravi Kumar' }), M.btn('Useful', { toast: 'Thank you. Feedback saved' }), M.btn('Not useful', { sheet: 'talk_notuseful' })]) +
        card('Suggested lead fields', '<div>' + [['Home type', 'Not set', '3 BHK'], ['Facing', 'Not set', 'East'], ['Budget', '₹95 L', '₹95 L to 1.1 Cr'], ['Loan', 'Not set', 'Pre-approved']].map(function (f) { return '<div class="talk-head"><span class="talk-grow"><b>' + f[0] + ': ' + f[2] + '</b><span class="m-muted">Now: ' + f[1] + '</span></span>' + (took[f[0]] ? M.tag('Saved', 'green') : M.btn('Accept', { act: 'talk_accept', arg: f[0] })) + '</div>'; }).join('<p></p>') + '</div>' + muted('Nothing changes on the lead until you accept it.')) +
        card('Transcript', muted('Sample text') + bubbles([['Hello, I saw Skyline Towers on 99acres. Is the 3 BHK still open?', 'Priya'], ['Yes, we have east-facing 3 BHK homes on floors 12 and 14.', 'Ravi', 1], ['What is the price for the 12th floor?', 'Priya'], ['₹1.05 Cr for 1,650 sq ft. I will send the cost sheet on WhatsApp.', 'Ravi', 1], ['Can we come and see it this Saturday?', 'Priya'], ['Yes. I can book 3:30 pm for you.', 'Ravi', 1]].map(function (b) { return bubble(b[0], b[1], b[2]); }).join(''))) + outcome;
    },
    footer: function (ctx) { var n = ctx.arg || 'Priya Sharma'; return M.btn('Open lead', { go: 'lead/' + enc(n) }) + M.btn('Call again', { kind: 'primary', icon: 'phone', sheet: 'talk_dial', arg: n }); }
  });
  M.act('talk_play', function () { playing = !playing; repaint(); M.toast(playing ? 'Recordings play from your provider once connected' : 'Paused'); });
  M.act('talk_accept', function (el) { took[el.dataset.arg] = true; repaint(); M.toast(el.dataset.arg + ' saved on the lead'); });
  M.act('talk_savenotes', function () { var t = document.querySelector('.m-view [data-name="Notes"]'), o = document.querySelector('.m-view [data-name="What happened"]'), c = callOf(location.hash.indexOf('/') > 0 ? cur() : ''); c.note = t.value; if (c.dir !== 'Missed') c.outcome = o.dataset.value; M.toast('Call notes saved on the lead'); });
  M.act('talk_delrec', function (el) { var c = callOf(el.dataset.arg); ask('Delete this recording?', 'It is removed for good, and the deletion is logged.', 'Delete recording', 'Recording deleted', function () { c.deleted = true; repaint(); }, true); });
  M.sheet('talk_notuseful', function () { return keep('What was wrong?', 'Send feedback', 'Feedback saved', sel('Reason', ['Wrong fact', 'Missed something', 'Wrong next step', 'Wrong language'])); });

  /* ---------- incoming and in-call (phone only) ---------- */
  var live = { name: 'Priya Sharma', line: 'Skyline sales line', dir: 'Incoming', secs: 0, mute: false, speaker: false, hold: false, notes: [] };
  M.screen('incoming', {
    group: 'Calls', title: 'Incoming call', kind: 'full', tab: 'more', ws: [], states: false,
    body: function () {
      var l = D.lead('Priya Sharma');
      return '<div class="talk-night">' + M.av(l.name) + '<h2>' + esc(l.name) + '</h2><p>' + esc(l.phone) + '</p><p>Calling the Skyline sales line</p></div>' +
        card('About this buyer', tags([M.tag(l.stage), M.tag(l.heat), M.src(l.source)]) + M.facts([['Looking for', l.about], ['Budget', l.budget], ['Project', l.project], ['Owner', l.owner], ['Last message', 'Is there any offer this month?'], ['Visit', 'Sat, 19 Dec, 3:30 pm']])) +
        M.btns([M.btn('Open chat', { icon: 'chat', go: 'thread/' + enc(l.name) }), M.btn('Open lead', { go: 'lead/' + enc(l.name) })]) + muted(READY);
    },
    footer: function () { return M.btn('Decline', { kind: 'danger', icon: 'x', act: 'talk_decline' }) + M.btn('Answer', { kind: 'lime', icon: 'phone', act: 'talk_answer' }); }
  });
  M.act('talk_answer', function () { live = { name: 'Priya Sharma', line: 'Skyline sales line', dir: 'Incoming', secs: 0, notes: [] }; th('Priya Sharma').answered = true; M.go('incall'); });
  M.act('talk_decline', function () { M.go('calls'); M.toast('Declined. The call rings the next person'); });
  var timer, clock = function () { var s = live.secs; return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  M.screen('incall', {
    group: 'Calls', title: 'On a call', kind: 'full', tab: 'more', ws: [], states: false,
    body: function (ctx) {
      var n = ctx.arg || live.name, l = D.leads.filter(function (x) { return x.name === n; })[0];
      var ctl = function (key, icon, label) { return '<button type="button" aria-pressed="' + !!live[key] + '" data-act="talk_ctl" data-arg="' + key + '">' + ico(icon) + label + '</button>'; };
      return '<div class="talk-night">' + M.av(n) + '<h2>' + esc(n) + '</h2><p>' + esc(live.line) + (live.hold ? ', on hold' : '') + '</p><span class="talk-time" id="talk-clock">' + clock() + '</span></div>' +
        '<div class="talk-ctl">' + ctl('mute', 'mic', 'Mute') + ctl('speaker', 'signal', 'Speaker') + ctl('hold', 'clock', 'Hold') +
        '<button type="button" data-sheet="talk_dtmf">' + ico('grid') + 'Keypad</button><button type="button" data-sheet="talk_callnote">' + ico('edit') + 'Note</button><button type="button" data-sheet="talk_bookvisit" data-arg="' + esc(n) + '">' + ico('calendar') + 'Book visit</button></div>' +
        (l ? card('Buyer', M.facts([['Looking for', l.about], ['Budget', l.budget], ['Stage', l.stage]]) + M.btns([M.btn('Open lead', { go: 'lead/' + enc(n) })])) : card('Buyer', muted('This number is not on a lead yet.') + M.btns([M.btn('Add lead', { sheet: 'talk_newlead', arg: n })]))) +
        (live.notes.length ? M.list(live.notes.map(function (t) { return M.row({ icon: 'edit', title: t, sub: 'Note on this call' }); })) : '');
    },
    footer: function () { return M.btn('End call', { kind: 'danger-fill', icon: 'phone', act: 'talk_end' }); },
    mount: function () {
      clearInterval(timer);
      timer = setInterval(function () { var e = document.getElementById('talk-clock'); if (!e) { clearInterval(timer); return; } if (!live.hold) live.secs++; e.textContent = clock(); }, 1000);
    }
  });
  M.act('talk_ctl', function (el) { var k = el.dataset.arg; live[k] = !live[k]; repaint(); M.toast({ mute: ['Microphone on', 'You are muted'], speaker: ['Speaker off', 'Speaker on'], hold: ['Call resumed', 'Call on hold'] }[k][live[k] ? 1 : 0]); });
  M.sheet('talk_dtmf', function () { return { title: 'Keypad', body: '<p class="talk-time" id="talk-tones">&nbsp;</p>' + keys('talk_tone') }; });
  M.act('talk_tone', function (el) { var p = document.getElementById('talk-tones'); p.textContent = (p.textContent.trim() + el.dataset.arg); });
  M.sheet('talk_callnote', function () { return keep('Note on this call', 'Save note', 'Note saved', M.field('Note', { type: 'area', req: true }), function (v) { live.notes.push(v.Note); repaint(); }); });
  M.sheet('talk_newlead', function (n) { return keep('New lead', 'Add lead', 'Lead added', M.field('Name', { req: true }) + M.field('Phone', { type: 'tel', value: n, req: true }) + sel('Project', PROJECTS)); });
  M.act('talk_end', function () {
    clearInterval(timer);
    var n = location.hash.indexOf('/') > 0 ? cur() : live.name;
    M.show({ title: 'How did the call go?', ok: 'Save outcome', cancel: 'Skip', done: 'Call saved on the lead',
      body: muted(n + ', ' + clock()) + M.form(sel('What happened', ['Wants a visit', 'Price sent', 'Call back later', 'Not interested', 'Wrong number', 'No answer']) + M.field('Notes', { type: 'area', value: (live.notes || []).join('. ') }) + M.field('Follow up on', { type: 'date' })),
      onOk: function (v) {
        var c = K(n, 'Just now', live.dir === 'Incoming' ? 'In' : 'Out', live.line, D.me.name, clock(), v['What happened'], 'None'); c.note = v.Notes;
        var i = CALLS.map(function (x) { return x.name; }).indexOf(n); if (i >= 0) CALLS.splice(i, 1); CALLS.unshift(c); M.go('call/' + enc(n));
      } });
    var w = document.querySelectorAll('.m-scrim'); w = w[w.length - 1];
    [].forEach.call(w.querySelectorAll('[data-close]'), function (b) { b.addEventListener('click', function () { M.go('calls'); M.toast('Call ended'); }); });
  });

  /* ================= PHONE NUMBERS ================= */
  var N = function (num, label, rings, agent, hrs, status, team) { return { num: num, label: label, rings: rings, agent: agent, hrs: hrs, status: status, team: team }; };
  var NUMS = [
    N('+91 40 4567 1200', 'Skyline sales line', 'Ravi, Sneha, then Sanjay', 'Follow-up caller', '9:00 am to 8:00 pm, every day', 'Active'),
    N('+91 40 4567 1201', 'Green Meadows line', 'Sanjay, then Priya M.', 'Team answers', '9:00 am to 8:00 pm, every day', 'Active'),
    N('+91 40 4567 1202', 'Lake Vista line', 'Sneha N.', 'Team answers', '10:00 am to 7:00 pm, Monday to Saturday', 'Active'),
    N('+91 40 4567 1203', 'Portal enquiries', 'Next person in turn', 'Team answers', '9:00 am to 9:00 pm, every day', 'Ready to connect'),
    N('+91 98480 55001', 'Ravi’s work number', 'Ravi Kumar', 'Team answers', '9:00 am to 8:00 pm, every day', 'Active')
  ];
  M.screen('numbers', {
    group: 'Calls', title: 'Phone numbers', sub: '5 of 8 numbers in your plan', tab: 'more', ws: ['numbers'],
    actions: [{ icon: 'signal', label: 'Phone lines', go: 'phoneline' }, { icon: 'dots', label: 'Calling tools', menu: 'talk_callmenu' }],
    body: function () {
      return M.banner('Calling is ready to connect. Numbers below are samples until a phone line is connected.', 'amber', 'phone') + M.btn('Connect a phone line', { block: true, go: 'phoneline' }) +
        M.list(NUMS.map(function (x) { return M.row({ icon: 'phone', title: x.label, sub: x.num + '. Rings ' + x.rings.replace(/\.$/, '') + '. ' + x.hrs, tags: M.tag(x.status) + M.tag(x.agent, x.agent === 'Team answers' ? 'line' : 'violet'), menu: 'talk_nummenu', arg: x.num, end: ico('dots') }); }));
    },
    fab: { label: 'Add number', sheet: 'talk_number', arg: '' },
    empty: ['No numbers yet', 'Add a number so buyers can call and you can see who answered.', 'Add number', { sheet: 'talk_number' }]
  });
  var numOf = function (n) { return NUMS.filter(function (x) { return x.num === n; })[0]; };
  M.menu('talk_nummenu', function (n) { var x = numOf(n); return { title: x.label, items: [{ icon: 'edit', label: 'Edit number', sheet: 'talk_number', arg: n }, { icon: 'trash', label: 'Remove number', danger: true, run: function () { ask('Remove ' + n + '?', 'Calls to it stop reaching VelBEE. Past calls stay on the leads.', 'Remove number', 'Number removed', function () { NUMS.splice(NUMS.indexOf(x), 1); repaint(); }, true); } }] }; });
  M.sheet('talk_number', function (n) {
    var x = n ? numOf(n) : N('', '', 'Next person in turn', 'Team answers');
    return keep(n ? 'Edit number' : 'Add a number', n ? 'Save number' : 'Add number', 'Number saved', sel('Where the number comes from', ['Number from the provider', 'Your SIP trunk', 'Own number with forwarding']) + sel('Connected through', ['Sales line on Exotel', 'Office SIP trunk', 'Team mobiles']) + M.field('Number', { type: 'tel', value: x.num, req: true, placeholder: '+91' }) + M.field('Label', { value: x.label, req: true }) + sel('Team', TEAMS) + sel('Phone menu', ['No menu', 'Press 1 sales, 2 site visits, 3 payments']) + sel('Rings', ['Next person in turn', 'Ravi, Sneha, then Sanjay', 'Sanjay, then Priya M.', 'Ravi Kumar', 'Sneha N.'], x.rings) + sel('AI agent on this number', ['Team answers', 'Follow-up caller', 'Missed-call answerer'], x.agent), function (v) {
      var y = n ? x : N(); y.num = v.Number; y.label = v.Label; y.rings = v.Rings; y.agent = v['AI agent on this number'];
      if (!n) { y.hrs = '9:00 am to 8:00 pm, every day'; y.status = 'Ready to connect'; NUMS.push(y); }
      repaint();
    });
  });

  /* ================= PHONE LINES ================= */
  var LN = [['Office SIP trunk', 'Your SIP trunk', '1 number', 'Click to call: yes'], ['Sales line on Exotel', 'Exotel', '3 numbers', 'Click to call: yes'], ['Team mobiles', 'Generic call-log webhook', '1 number', 'Click to call: no']];
  M.screen('phoneline', {
    group: 'Calls', tab: 'more', ws: ['phoneline'],
    title: function (ctx) { return ctx.arg || 'Phone lines'; },
    sub: function (ctx) { return ctx.arg ? 'Ready to connect' : 'Bring your own line and numbers'; },
    actions: function (ctx) { return ctx.arg ? [{ icon: 'trash', label: 'Delete line', act: 'talk_delline' }] : [{ icon: 'dots', label: 'Calling tools', menu: 'talk_callmenu' }]; },
    body: function (ctx) {
      if (!ctx.arg) return muted('Connect your SIP trunk or calling provider, and bring your numbers. A SIP trunk is a phone line over the internet.') + M.list(LN.map(function (l) { return M.row({ icon: 'signal', title: l[0], sub: l[1] + '. ' + l[2] + '. ' + l[3], tags: M.tag('Ready to connect'), go: 'phoneline/' + enc(l[0]) }); }));
      var sip = /SIP/.test(ctx.arg);
      return M.tabs([
        ['Connection', card('How do you want to connect?', chk('My own SIP trunk, from your telecom company or PBX', sip, 'radio', 'talkhow') + chk('A calling provider account: Exotel, Smartflo, MyOperator and others', !sip, 'radio', 'talkhow') + M.form(M.field('Name for this line', { value: ctx.arg }))) +
          card('Details from your SIP provider', M.form(M.field('SIP server address') + M.field('Port', { type: 'number', value: '5061', help: 'Usually 5061 with TLS, 5060 with TCP or UDP.' }) + sel('Transport', ['TLS', 'TCP', 'UDP']) + sel('How they check it is you', ['Username and password', 'IP address only']) + M.field('SIP username') + M.field('SIP password', { type: 'password', help: 'Kept as a secret. It is never shown again.' }) + M.field('Number buyers see', { type: 'tel' }) + M.field('Calls at the same time', { type: 'number', help: 'As many as your provider allows.' }) + sel('Audio format', ['G.711 A-law', 'G.711 u-law', 'G.722', 'Opus']) + sel('Keypad tones', ['RFC 2833', 'SIP INFO', 'In the audio'])) + M.toggle('Encrypt the call audio (SRTP)', '', true)) +
          card('Give these to your SIP provider', M.facts([['VelBEE SIP address', 'sip.velbee.example'], ['IP address to allow', '203.0.113.10']]) + M.btns([M.btn('Copy address', { icon: 'copy', toast: 'Copied' }), M.btn('Copy IP address', { icon: 'copy', toast: 'Copied' })]) + muted('Sample values. The real ones appear after the server is set up.'))],
        ['Numbers', muted('Bring the numbers you already own. Each number can have its own agent. 5 of 8 used in your plan.') + M.list(NUMS.slice(0, 2).map(function (x) { return M.row({ icon: 'phone', title: x.num, sub: x.label + ', answered by ' + x.agent.toLowerCase(), tags: M.tag('Verified', 'green'), sheet: 'talk_number', arg: x.num, end: ico('chevron-right') }); })) + M.btns([M.btn('Add number', { icon: 'plus', sheet: 'talk_number', arg: '' }), M.btn('New events key', { toast: 'New key made for the events address' }), M.btn('All number settings', { go: 'numbers' })])],
        ['Calls and recording', M.form(sel('Who answers incoming calls', ['AI voice agent, then the team', 'Team first, AI if nobody answers', 'Team only', 'AI voice agent only']) + M.field('If the line or the AI fails, ring this phone', { type: 'tel', value: D.me.phone, help: 'A person’s phone, so no buyer is lost.' })) + '<div class="m-list">' + M.toggle('Same person for repeat callers', 'Off: repeat callers reach the default number.', true) + M.toggle('Record calls', '', true) + '</div>' + M.form(M.field('Recording notice, spoken at the start', { type: 'area', value: 'This call is recorded for service quality.' }))],
        ['Team mapping', muted('Match each person to their agent ID at your phone system, so calls show who answered.') + M.form(D.team.map(function (p, i) { return M.field(p + ', agent ID or extension', { value: String(201 + i) }); }).join(''))],
        ['Test', muted('Check the line before you use it.') + M.form(M.field('Ring this phone for the test', { type: 'tel', value: D.me.phone })) + M.btns([M.btn('Run the checks', { toast: 'Checks cannot run yet. The line is ready to connect' }), M.btn('Test registration', { toast: 'Not registered. Add your provider details first' }), M.btn('Make a test call', { toast: 'No test call yet. Connect the line first' })]) + M.facts([['Reply delay', 'Not measured yet. It is recorded on the first real test call.']]) + M.btns([M.btn('Turn on', { toast: 'Pass the checks first, then turn the line on' })])],
        ['History', M.facts([['Status', 'Ready to connect'], ['Last call', 'No calls yet'], ['Calls this month', '0']]) + M.head('Changes to this line') + M.time([['edit', 'Recording notice changed', '11 Dec, 6:02 pm, Sneha N.'], ['phone', 'Number +91 40 4567 1200 added', '4 Dec, 11:20 am, Ravi Kumar'], ['plus', 'Line added', '4 Dec, 11:05 am, Ravi Kumar']])]
      ]);
    },
    footer: function (ctx) { return ctx.arg ? M.btn('Save line', { kind: 'primary', toast: 'Line saved. It is ready to connect' }) : ''; },
    fab: function (ctx) { return ctx.arg ? null : { label: 'Add phone line', sheet: 'talk_addline' }; },
    empty: ['No phone line yet', 'Add your SIP trunk or provider to start calling.', 'Add phone line', { sheet: 'talk_addline' }]
  });
  M.sheet('talk_addline', function () { return keep('Add phone line', 'Add line', 'Line added. Fill in its details', M.field('Name for this line', { req: true, name: 'name' }) + sel('How do you want to connect?', ['My own SIP trunk', 'A calling provider account'], undefined, { name: 'how' }), function (v) { LN.push([v.name, v.how === 'My own SIP trunk' ? 'Your SIP trunk' : 'Calling provider', '0 numbers', 'Click to call: not yet']); M.go('phoneline/' + enc(v.name)); }); });
  M.act('talk_delline', function () { var n = cur(); ask('Delete ' + n + '?', 'Its numbers are removed too, and calls to them stop reaching VelBEE. Past calls stay on the leads.', 'Delete line', 'Line deleted', function () { LN = LN.filter(function (l) { return l[0] !== n; }); M.go('phoneline'); }, true); });

  /* ================= CALL CAMPAIGNS ================= */
  var CAMPS = [{ name: 'Lake Vista launch invite', agent: 'Follow-up caller', done: 96, all: 240, ans: 58, visits: 11, out: 3, on: true }, { name: 'Quiet leads from October', agent: 'Follow-up caller', done: 40, all: 180, ans: 21, visits: 2, out: 4, on: false }];
  M.screen('callcampaigns', {
    group: 'Calls', title: 'Call campaigns', sub: 'Only buyers who agreed to be called', tab: 'more', ws: ['callcampaigns'],
    actions: [{ icon: 'dots', label: 'Calling tools', menu: 'talk_callmenu' }],
    body: function () {
      return muted('An agent calls a list of buyers. Consent, DND and calling hours are checked before every call.') + CAMPS.map(function (c, i) {
        return card(c.name, tags([M.tag(c.on ? 'Running' : 'Paused', c.on ? 'green' : 'amber'), M.tag(c.agent, 'line')]) + M.progress(Math.round(c.done / c.all * 100), c.done + ' of ' + c.all + ' called') + M.facts([['Called', c.done + ' of ' + c.all], ['Answered', c.ans], ['Visits', c.visits], ['Opted out', c.out]]) + M.btns([M.btn('View', { sheet: 'talk_camp', arg: String(i) }), M.btn(c.on ? 'Pause' : 'Resume', { icon: c.on ? 'minus' : 'play', act: 'talk_pause', arg: String(i) })]));
      }).join('') + muted('Sample figures. Real calls need a connected phone line.') + M.btn('Stop all AI calls', { kind: 'danger', block: true, act: 'talk_stopai' });
    },
    fab: { label: 'New campaign', sheet: 'talk_newcamp' },
    empty: ['No campaigns yet', 'Pick buyers who agreed to be called and an agent to call them.', 'New campaign', { sheet: 'talk_newcamp' }]
  });
  M.act('talk_pause', function (el) { var c = CAMPS[+el.dataset.arg]; c.on = !c.on; repaint(); M.toast(c.name + (c.on ? ' is running' : ' is paused')); });
  M.act('talk_stopai', function () { ask('Stop all AI calls now?', 'Every campaign and every agent stops at once. Calls in progress end politely.', 'Stop everything', 'All AI calls stopped', function () { CAMPS.forEach(function (c) { c.on = false; }); VOICE.forEach(function (a) { a.on = false; }); repaint(); }, true); });
  M.sheet('talk_camp', function (i) { var c = CAMPS[+i]; return { title: c.name, body: M.facts([['Agent', c.agent], ['Calls from', '+91 40 4567 1200'], ['Hours', '9 am to 9 pm'], ['Retries', '2, four hours apart']]) + M.list([['Meera Rao', 'Visit confirmed'], ['Amit Mehta', 'Handed to Sanjay'], ['Arjun Reddy', 'Call back Monday 6 pm']].map(function (p) { return M.row({ av: p[0], title: p[0], sub: p[1], go: 'call/' + enc(p[0]) }); })) }; });
  M.sheet('talk_newcamp', function () { return keep('New campaign', 'Start campaign', 'Campaign saved. It starts when a phone line is connected', M.field('Campaign name', { req: true, name: 'name' }) + sel('Agent', VOICE.map(function (a) { return a.name; }), undefined, { name: 'agent' }) + sel('Who to call', ['Hot and warm, Skyline Towers', 'Quiet for 30 days', 'Visited, not booked']) + M.field('Start on', { type: 'date', value: '15 Dec 2026' }) + M.banner('Only buyers with recorded consent are called.', '', 'shield'), function (v) { CAMPS.push({ name: v.name, agent: v.agent, done: 0, all: 120, ans: 0, visits: 0, out: 0, on: false }); repaint(); }); });

  /* ================= CALL REPORTS ================= */
  var crep = { period: 'Today', num: 'All numbers', who: 'Team leader' };
  M.screen('repcalls', {
    group: 'Calls', title: 'Call reports', tab: 'more', ws: ['repcalls'],
    actions: [{ icon: 'download', label: 'Export', toast: 'Report file saved to your downloads' }, { icon: 'filter', label: 'Filter report', sheet: 'talk_crep' }],
    body: function () {
      return M.btn(crep.period + ', ' + crep.num.toLowerCase(), { icon: 'calendar', block: true, sheet: 'talk_crep' }) + muted('Viewing as ' + crep.who.toLowerCase() + '.') +
        M.kpis([['Total calls', '38'], ['Answered', '34'], ['Missed', '4'], ['Called back', '3'], ['Talk time', '96 min', '1 h 36 min'], ['Average call', '2:48', '2 min 48 sec'], ['AI answered', '6'], ['Held now', '2']]) +
        M.head('By agent') + M.list([['Ravi Kumar', 14, 13, 1, '41 min'], ['Sneha N.', 11, 10, 1, '33 min'], ['Sanjay Rao', 7, 6, 1, '17 min'], ['AI voice agent', 6, 5, 1, '5 min']].map(function (r) { return M.row({ av: r[0], title: r[0], sub: r[2] + ' answered, ' + r[3] + ' missed, ' + r[4] + ' talk time', end: '<b>' + r[1] + '</b><span>calls</span>' }); })) +
        M.head('By number') + M.list([['Skyline sales line', 18, 2], ['Green Meadows line', 9, 1], ['Lake Vista line', 6, 1], ['Portal enquiries', 5, 0]].map(function (r) { return M.row({ icon: 'phone', title: r[0], sub: r[2] + ' missed', end: '<b>' + r[1] + '</b><span>calls</span>' }); })) +
        card('By hour', M.bars([4, 9, 7, 3, 2, 3, 4, 3, 2, 1], ['9', '10', '11', '12', '1', '2', '3', '4', '5', '6'], 'Calls by hour: most at 10 am, 9 calls') + muted('9 am to 6 pm. Most calls at 10 am.')) +
        muted('Coaching tips are turned off in AI settings. Sample figures.');
    }
  });
  M.sheet('talk_crep', function () { return keep('Filter report', 'Show report', '', sel('Period', ['Today', 'Yesterday', 'Last 7 days', 'Last 30 days'], crep.period) + sel('Number', ['All numbers'].concat(NUMS.map(function (n) { return n.label; })), crep.num) + sel('Viewing as', ['Team leader', 'Agent'], crep.who), function (v) { crep.period = v.Period; crep.num = v.Number; crep.who = v['Viewing as']; repaint(); }); });

  var AICALLS = [['Amit Mehta', 'Yesterday, 6:40 pm', 'Took details, handed to Sanjay', 'Sanjay calls him back about the price today.', '82 of 100', '₹6.30', 'Looking for a ready 2 BHK in Kondapur near ₹80 L. Asked for a lower price, so it was handed to a person.'], ['Meera Rao', 'Yesterday, 4:10 pm', 'Visit confirmed', 'Sneha meets her on Saturday at 11 am.', '91 of 100', '₹5.10', 'Confirmed her visit on Saturday at 11 am and asked about parking.'], ['Arjun Reddy', 'Yesterday, 11:30 am', 'Call back later', 'Call him on Monday at 6 pm.', '74 of 100', '₹3.80', 'He was driving. Asked for a call on Monday evening.']];
  M.screen('repvoice', {
    group: 'Calls', title: 'AI call results', sub: 'What AI calls did and cost', tab: 'more', ws: ['repvoice'],
    actions: [{ icon: 'mic', label: 'All agents', go: 'voice' }, { icon: 'dots', label: 'Calling tools', menu: 'talk_callmenu' }],
    body: function () {
      return M.kpis([['Cost per call', '₹6.40'], ['Cost per lead', '₹31'], ['AI minutes this month', '338'], ['Minute credits left', '1,200']]) +
        M.head('AI calls') + M.list(AICALLS.map(function (c, i) { return M.row({ av: c[0], title: c[0], sub: c[1] + '. ' + c[2] + '. ' + c[3], tags: M.tag('Quality ' + c[4], 'line'), end: '<b>' + c[5] + '</b>' + ico('dots'), menu: 'talk_aicall', arg: String(i) }); })) +
        card('Where the money goes, this month', M.facts([['Phone line', '₹540'], ['Speech to text', '₹370'], ['Text to speech', '₹760'], ['AI model', '₹470']])) +
        card('Limits and credits', M.facts([['This month', '₹2,140 of ₹6,000'], ['Today', '₹214 of ₹500']]) + M.progress(36, '36% of the monthly limit') + M.form(M.field('Monthly hard limit in rupees', { type: 'number', value: '6000' }) + M.field('Daily hard limit in rupees', { type: 'number', value: '500' })) + muted('A warning shows at 80 in 100. At the limit AI calls stop and calls ring your team.') + M.btns([M.btn('Save limits', { toast: 'Limits saved' }), M.btn('Top up minutes', { sheet: 'talk_topup' })])) + muted('Sample figures.');
    }
  });
  M.menu('talk_aicall', function (i) { var c = AICALLS[+i]; return { title: c[0], items: [{ icon: 'file', label: 'Summary', sheet: 'talk_aisum', arg: i }, { icon: 'chat', label: 'Transcript', sheet: 'talk_aitrans', arg: i }, { icon: 'phone', label: 'Call ' + c[0], sheet: 'talk_dial', arg: c[0] }] }; });
  M.sheet('talk_aisum', function (i) { var c = AICALLS[+i]; return { title: 'AI call with ' + c[0], body: '<p>' + esc(c[6]) + '</p><p><b>Next step.</b> ' + esc(c[3]) + '</p>' + muted('Written by AI from the transcript. Check before you act on it.') }; });
  M.sheet('talk_aitrans', function (i) { var c = AICALLS[+i]; return { title: 'Transcript', body: muted('Sample text') + bubbles(bubble('Namaste, this is an AI assistant calling from Sunrise Developers. Is this a good time?', 'AI assistant', true) + bubble(i === '2' ? 'I am driving. Call me on Monday evening.' : 'Yes, tell me.', c[0]) + bubble(c[2] + '. Thank you.', 'AI assistant', true)) }; });
  M.sheet('talk_topup', function () { return { title: 'Top up minute credits', ok: 'Open billing', body: M.form(sel('Pack', ['500 minutes', '1,000 minutes', '5,000 minutes'])) + muted('A person pays on the billing page. Nothing is charged from here.'), then: 'plan' }; });

  /* ================= CALL RULES ================= */
  var lawyer = true;
  var CONSENT = [['Priya Sharma', '13 Dec 2026, 9:41 am', 'Enquiry form tick box', 'System', '99acres form entry 4471'], ['Meera Rao', '2 Dec 2026, 4:15 pm', 'Enquiry form tick box', 'System', 'Skyline form entry 912'], ['Rahul Verma', '28 Nov 2026, 11:02 am', 'Said yes on a call', 'Sneha N.', 'Call recording, 28 Nov']];
  M.screen('callrules', {
    group: 'Calls', title: 'Call rules and consent', tab: 'more', ws: ['callrules'],
    actions: [{ icon: 'dots', label: 'Calling tools', menu: 'talk_callmenu' }],
    body: function () {
      return M.tabs([
        ['Rules', card('Before every outgoing call', M.facts([['Recorded consent', 'No consent, no call'], ['DND and NCPR', 'Checked before every call'], ['Allowed hours', '9 am to 9 pm. A lawyer must confirm this window'], ['Opt-out', '“Stop calling me” ends the call and blocks later calls'], ['Who is calling', 'It always says it is an AI assistant']])) +
          card('TRAI rules checked by a lawyer', lawyer ? M.facts([['Recorded', 'On'], ['Checked by', 'Company lawyer (sample entry)'], ['Date', '1 December 2026']]) + M.btns([M.btn('Remove this record', { kind: 'danger', act: 'talk_lawyer' })]) : M.banner('Outgoing AI calls are blocked until the check is recorded again.', 'red', 'lock') + M.btns([M.btn('Record the check', { sheet: 'talk_lawyeradd' })])) +
          M.head('Registered numbers and headers') + M.list([M.row({ icon: 'phone', title: '+91 40 4567 1200', sub: 'Header SUNRSE', tags: M.tag('Registered', 'green'), go: 'numbers' }), M.row({ icon: 'phone', title: '+91 40 4567 1201', sub: 'Header not set', tags: M.tag('In progress', 'amber'), go: 'numbers' })])],
        ['Consent', M.btn('Record consent', { icon: 'plus', block: true, sheet: 'talk_consent' }) + M.list(CONSENT.map(function (c) { return M.row({ av: c[0], title: c[0], sub: c[2] + '. ' + c[1] + '. By ' + c[3] + '. Proof: ' + c[4] }); })) + M.head('Calls that were refused') + M.list([['Neha Kapoor', 'Today, 10:05 am', 'No recorded consent'], ['Vikram Singh', 'Today, 9:00 am', 'On DND or NCPR'], ['Arjun Reddy', 'Yesterday, 9:30 pm', 'Outside allowed hours'], ['Kiran Tiwari', 'Yesterday, 6:00 pm', 'Opted out']].map(function (r) { return M.row({ icon: 'x', tone: 'red', title: r[0], sub: r[2] + '. ' + r[1] }); }))],
        ['Recordings', M.form(sel('Keep recordings at the provider for', ['90 days', '1 year', '2 years'], '1 year') + sel('Keep transcripts for', ['90 days', '1 year', '2 years'], '1 year')) + '<div class="m-list">' + M.toggle('Delete audio copies after transcription', 'VelBEE keeps the text, not the sound.', true) + '</div>' + M.btns([M.btn('Save', { toast: 'Retention saved' }), M.btn('Delete one recording', { kind: 'danger', sheet: 'talk_delone' })]) + M.head('Deletion log') + M.list([M.row({ icon: 'trash', title: 'Recording of a call on 2 Sep', sub: '11 Dec, 5:30 pm. Kept for the set time' })])]
      ]);
    }
  });
  M.act('talk_lawyer', function () { ask('Remove the lawyer check?', 'Outgoing AI calls and campaigns are blocked until it is recorded again.', 'Remove record', 'Record removed', function () { lawyer = false; repaint(); }, true); });
  M.sheet('talk_lawyeradd', function () { return keep('Record the lawyer check', 'Save record', 'Check recorded', M.field('Checked by', { req: true }) + M.field('Date', { type: 'date', req: true }), function () { lawyer = true; repaint(); }); });
  M.sheet('talk_consent', function () { return keep('Record consent for AI calls', 'Record consent', 'Consent recorded', sel('Buyer', LEADS) + sel('How they agreed', ['Said yes on a call', 'Enquiry form tick box', 'Written on paper', 'Replied yes on WhatsApp']) + M.field('Proof', { req: true, help: 'Saved with today’s date and your name.' }), function (v) { CONSENT.unshift([v.Buyer, 'Today', v['How they agreed'], D.me.name, v.Proof]); repaint(); }); });
  M.sheet('talk_delone', function () { return keep('Delete one recording', 'Delete recording', 'Recording deleted and logged', sel('Call', CALLS.filter(function (c) { return c.rec === 'With provider'; }).map(function (c) { return c.name + ', ' + c.time; })) + muted('It is removed for good.'), null, { danger: true }); });

  /* ================= AI VOICE AGENTS ================= */
  var VA = function (name, on, dir, ver, about, num, calls_, visits, cost) { return { name: name, on: on, dir: dir, ver: ver, about: about, num: num, calls: calls_, visits: visits, cost: cost }; };
  var VOICE = [VA('Follow-up caller', true, 'Outgoing calls', 'Version 3', 'Calls new leads who did not reply, asks what they need and offers a site visit.', '+91 40 4567 1200', 96, 11, '₹612'), VA('Missed-call answerer', false, 'Incoming calls', 'Draft', 'Answers when nobody on the team can, takes details and tells the owner.', '+91 40 4567 1201', 0, 0, '₹0')];
  var vaOf = function (n) { return VOICE.filter(function (a) { return a.name === n; })[0] || VOICE[0]; };
  M.screen('voice', {
    group: 'AI', title: 'AI voice agents', sub: 'Calls work as usual with agents off', tab: 'more', ws: ['voice'],
    actions: [{ icon: 'shield', label: 'Call rules and consent', go: 'callrules' }, { icon: 'dots', label: 'Calling tools', menu: 'talk_callmenu' }],
    body: function () {
      return M.banner('Every AI call needs recorded consent and a DND check, runs 9 am to 9 pm, says it is an AI assistant, and stops for good when a buyer asks.', '', 'shield') +
        M.banner('No phone line is connected yet. Agents can be set up and tested, but no real call is made.', 'amber', 'phone') +
        M.kpis([['AI minutes this month', '338', '', { go: 'repvoice' }], ['Cost this month', '₹2,140', 'Limit ₹6,000', { go: 'repvoice' }], ['Visits booked', '11'], ['Monthly limit', '₹6,000']]) +
        VOICE.map(function (a) {
          return card(a.name, tags([M.tag(a.on ? 'On' : 'Off', a.on ? 'green' : ''), M.tag(a.dir, 'line'), M.tag(a.ver, 'line')]) + muted(a.about) + M.facts([['Number', a.num], ['Language', 'English (India)'], ['Calls this week', a.calls], ['Visits booked', a.visits], ['Cost this week', a.cost]]) + M.btns([M.btn('Set up', { go: 'voiceagent/' + enc(a.name) }), M.btn('Duplicate', { icon: 'copy', act: 'talk_vadup', arg: a.name }), M.btn('Delete', { icon: 'trash', kind: 'danger', act: 'talk_vadel', arg: a.name })]));
        }).join('') +
        M.head('Speech providers') + M.list([['Speech to text', 'Agents use Sarvam AI. No key saved yet.'], ['Text to speech', 'Agents use Sarvam AI. No key saved yet.']].map(function (s) { return M.row({ icon: 'key', title: s[0], sub: s[1], tags: M.tag('No key yet', 'amber'), sheet: 'talk_key_', arg: s[0], end: '<span>Add key</span>' }); })) +
        card('AI call line', tags([M.tag('Off', '')]) + muted('Your own Plivo number that an assistant answers. Off until you switch it on.') + M.form(M.field('Plivo number', { type: 'tel' }) + M.field('Plivo Auth ID') + M.field('Plivo Auth token', { type: 'password', help: 'Kept as a secret. It is never shown again.' }) + sel('Assistant', ['Missed-call answerer', 'Follow-up caller']) + sel('Language', LANGS) + M.field('Transfer to', { type: 'tel' })) + M.btns([M.btn('Switch on', { toast: 'Ready to connect. Add the Plivo number and keys first' })])) +
        M.list([M.row({ icon: 'send', title: 'Call campaigns', go: 'callcampaigns' }), M.row({ icon: 'signal', title: 'Phone lines', go: 'phoneline' }), M.row({ icon: 'file', title: 'Company knowledge', go: 'knowledge' }), M.row({ icon: 'report', title: 'Results and cost', go: 'repvoice' })]) +
        M.btn('Stop all AI calls now', { kind: 'danger', block: true, act: 'talk_stopai' });
    },
    fab: { label: 'New agent', sheet: 'talk_newva' },
    empty: ['No voice agents yet', 'Set up an agent to follow up leads or answer missed calls.', 'New agent', { sheet: 'talk_newva' }]
  });
  M.sheet('talk_key_', function (n) { return keep(n + ' key', 'Save key', 'Key saved. It is never shown again', sel('Provider', n === 'Speech to text' ? ['Sarvam AI', 'Deepgram', 'Google Cloud', 'Azure AI Speech'] : ['Sarvam AI', 'ElevenLabs', 'Google Cloud', 'Azure AI Speech']) + M.field('Key', { type: 'password', req: true, help: 'One key for each provider serves every agent.' })); });
  M.act('talk_vadup', function (el) { var a = vaOf(el.dataset.arg); VOICE.push(VA(a.name + ' copy', false, a.dir, 'Draft', a.about, a.num, 0, 0, '₹0')); repaint(); M.toast('Copy made as a draft'); });
  M.act('talk_vadel', function (el) { var a = vaOf(el.dataset.arg); ask('Delete ' + a.name + '?', 'It stops calling. Past calls stay on the leads.', 'Delete agent', 'Agent deleted', function () { VOICE.splice(VOICE.indexOf(a), 1); repaint(); }, true); });
  M.sheet('talk_newva', function () { return keep('New voice agent', 'Create agent', 'Agent created as a draft', sel('What should it do?', ['Follow up new leads', 'Remind about site visits', 'Re-engage old leads', 'Answer incoming calls', 'Answer missed and after-hours calls']) + M.field('Agent name', { req: true, name: 'name' }), function (v) { VOICE.push(VA(v.name, false, /Answer/.test(v['What should it do?']) ? 'Incoming calls' : 'Outgoing calls', 'Draft', v['What should it do?'] + '.', '+91 40 4567 1200', 0, 0, '₹0')); M.go('voiceagent/' + enc(v.name)); }); });

  var QS = ['What is the name of the project you are looking at?', 'How many bedrooms do you need?'], OBJ = [['It is too costly', 'I understand. Our team can talk you through the payment plan.'], ['Call me later', 'Sure. What day and time suit you?']];
  var checks = function (list) { return list.map(function (c) { return chk(c, true); }).join(''); };
  var toggles = function (list) { return '<div class="m-list">' + list.map(function (t) { return M.toggle(t[0], t[1], t[2] !== false); }).join('') + '</div>'; };
  var rulesOn = function (list) { return M.list(list.map(function (r) { return M.row({ icon: 'lock', title: r[0], sub: r[1], end: M.tag('Always on', 'green') }); })); };
  M.screen('voiceagent', {
    group: 'AI', name: 'Voice agent setup', tab: 'more', ws: ['voiceagent'],
    title: function (ctx) { return ctx.arg || 'Follow-up caller'; },
    sub: function (ctx) { var a = vaOf(ctx.arg); return (a.on ? 'On' : 'Off') + ', ' + a.ver.toLowerCase(); },
    body: function (ctx) {
      var a = vaOf(ctx.arg);
      return M.tabs([
        ['Basics', M.form(M.field('Agent name', { value: a.name }) + sel('What it does', ['Follow up new leads', 'Remind about site visits', 'Re-engage old leads', 'Answer incoming calls', 'Answer missed and after-hours calls']) + sel('Direction', ['Outgoing calls', 'Incoming calls', 'Both ways'], a.dir) + sel('Main language', LANGS) + sel('Voice', ['Asha, warm female', 'Meera, calm female', 'Arjun, friendly male', 'Vikram, deep male']) + sel('Speaking speed', ['Slow', 'Normal', 'Fast'], 'Normal') + M.field('How it should behave', { type: 'area', value: a.about })) + card('Also speaks', ['Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi'].map(function (l, i) { return chk(l, i < 2); }).join('') + M.toggle('Change language if the buyer speaks another one', '', true)) + M.btn('Hear this voice', { icon: 'play', block: true, toast: 'Voice sample plays once speech is connected' })],
        ['Script', M.form(M.field('Opening line', { type: 'area', value: 'Namaste, this is an AI assistant calling from Sunrise Developers. Is this a good time?', help: 'It must say it is an AI assistant.' }) + M.field('Goal of the call', { value: 'Offer a site visit' }) + M.field('Call script', { type: 'area', value: 'Ask what they need. Give prices only from company knowledge. Offer a visit.' }) + M.field('Closing line', { type: 'area', value: 'Thank you. We will send the details on WhatsApp.' })) + M.head('Questions it asks') + M.list(QS.map(function (q, i) { return M.row({ icon: 'help', title: q, sheet: 'talk_q', arg: String(i), end: ico('edit') }); })) + M.btn('Add question', { icon: 'plus', block: true, sheet: 'talk_q', arg: '' }) + M.head('When the buyer objects') + M.list(OBJ.map(function (o, i) { return M.row({ icon: 'chat', title: o[0], sub: o[1], sheet: 'talk_obj', arg: String(i), end: ico('edit') }); })) + M.btn('Add objection', { icon: 'plus', block: true, sheet: 'talk_obj', arg: '' })],
        ['Knowledge', muted('The same facts your chat agents use. Change them once, in Company knowledge.') + M.form(sel('Projects it may talk about', ['All projects'].concat(PROJECTS))) + M.facts([['Price sheets', '2 facts, read out as they are'], ['Projects and units', '2 facts, such as homes free and possession date'], ['Brochures, website, typed', '5 facts']]) + M.head('Facts in use') + M.list(FACTS.slice(0, 5).map(function (f) { return M.row({ title: f[0], sub: f[1] + ' (' + f[2] + ')' }); })) + M.btn('Company knowledge', { block: true, go: 'knowledge' })],
        ['Actions and hand-off', M.head('What it may do') + toggles([['Book or move a site visit', 'Only in free visit times'], ['Create or update the lead', 'With what the buyer says'], ['Send details on WhatsApp', 'Approved templates only, after the buyer says yes'], ['Arrange a call back', 'Adds a task for the lead owner']]) + card('When to hand over to a person', muted('If it may not or should not answer, it transfers or promises a call back.') + checks(['The buyer asks for a person (always)', 'They ask for a discount or a special price', 'Money matters: payments, refunds, loans', 'A complaint', 'The buyer sounds upset', 'It is not sure of the answer'])) + M.form(M.field('Transfer calls to this phone number', { type: 'tel', value: D.me.phone })) + '<div class="m-list">' + M.toggle('Give the person a short summary before the call connects', 'Buyer Amit, wants a ready 2 BHK near ₹80 L, asked for a lower price.', true) + '</div>'],
        ['Number and hours', M.form(sel('Phone number', ['Choose a number'].concat(NUMS.map(function (n) { return n.num; })), a.num) + sel('Days', DAYS) + sel('From', ['9:00 am', '10:00 am', '11:00 am']) + sel('Until', TILL, '8:00 pm')) + M.btns([M.btn('Connect a phone line', { go: 'phoneline' }), M.btn('Phone numbers', { go: 'numbers' })])],
        ['Triggers and retries', M.head('When it calls') + toggles([['A new lead with consent', 'Within minutes of arriving'], ['Visit reminder', 'The day before a visit'], ['Follow-up', 'When a buyer goes quiet after a visit'], ['Leads with no contact for a long time', '', false]]) + M.form(sel('Call a new lead within', ['1 minute', '2 minutes', '5 minutes', '15 minutes', '2 hours', '1 day'], '5 minutes') + sel('Stop after this many retries', ['0', '1', '2', '3'], '2') + sel('Wait between tries', ['1 hour', '4 hours', '1 day'], '4 hours') + sel('Most calls to one buyer in a day', ['1', '2']) + M.field('Phrases that opt the buyer out, one per line', { type: 'area', value: 'stop calling me\ndo not call\nफोन मत करो', help: 'STOP and “stop calling me” always work.' })) + toggles([['Retry if no answer', ''], ['Retry if busy', ''], ['Retry if switched off', ''], ['Retry if the buyer hung up', '', false]]) + M.head('Rules that cannot be switched off') + rulesOn([['Recorded consent first', 'No consent, no call'], ['DND and NCPR check', 'Checked before every call'], ['Allowed hours only', 'Never before 9 am or after 9 pm (a lawyer must confirm)'], ['Opt-out stops everything', 'The call ends and the buyer is never called again']]) + M.btn('Consent records and TRAI check', { block: true, go: 'callrules' })],
        ['Speech and limits', M.banner('Add the keys from Sarvam AI before real calls.', 'amber', 'key') + M.btns([M.btn('Add speech to text key', { sheet: 'talk_key_', arg: 'Speech to text' }), M.btn('Add text to speech key', { sheet: 'talk_key_', arg: 'Text to speech' })]) + M.form(sel('Speech to text provider', ['Sarvam AI', 'Deepgram', 'Google Cloud', 'Azure AI Speech']) + sel('Text to speech provider', ['Sarvam AI', 'ElevenLabs', 'Google Cloud', 'Azure AI Speech']) + sel('Reply delay target', ['1 second', '1.5 seconds', '2 seconds']) + sel('Noise handling', ['Off', 'Strong'], 'Strong') + sel('If the buyer is silent, ask again after', ['4 seconds', '6 seconds', '10 seconds'], '6 seconds') + sel('Longest call', ['8 minutes', '12 minutes'])) + '<div class="m-list">' + M.toggle('The buyer can interrupt', '', true) + '</div>' + card('Cost limits', M.form(M.field('Most to spend in a month, in rupees', { type: 'number', value: '6000' }) + M.field('Most to spend on one call, in rupees', { type: 'number', value: '20' })) + M.facts([['Used this month', '₹2,140'], ['Cost per call', '₹6.40'], ['Cost per lead', '₹31'], ['Reply delay', 'Not measured yet'], ['Languages', 'English (India), Hindi, Telugu']]) + muted('Sample figures. At the limit the agent stops and calls ring the team.'))],
        ['Test', card('Try it in the browser', muted('Type as if you are the buyer. It answers from the script and knowledge on these tabs, without AI.') + M.btns([M.btn('Use the microphone', { icon: 'mic', toast: 'Allow the microphone when the phone asks' }), M.btn('Start the call', { icon: 'play', act: 'talk_vtest', arg: 'Hello' })]) + '<div id="talk-vtest">' + bubbles(bubble('Start the call to hear the opening line.', 'Test')) + '</div>' + '<div class="talk-comp-row"><input class="input" id="talk-vmsg" aria-label="Type as the buyer" placeholder="Type as the buyer"><button type="button" class="btn" data-act="talk_vtest">Send</button></div>') +
          card('Test call to your own phone', M.form(M.field('Your mobile number', { type: 'tel', value: D.me.phone })) + M.btns([M.btn('Ring me', { toast: 'No call yet. Connect a phone line first' })])) +
          M.head('Sample calls') + M.list([['Asks the price of a 3 BHK', 'Reads the price list and offers a visit'], ['Asks for a discount', 'Hands over to a person'], ['Says stop calling me', 'Ends the call and blocks future calls']].map(function (s) { return M.row({ icon: 'play', title: s[0], sub: s[1], act: 'talk_vtest', arg: s[0] }); })) + M.btns([M.btn('Add sample call', { sheet: 'talk_sample' }), M.btn('Upload a recording', { icon: 'upload', toast: 'Choose an audio file from your phone' })])],
        ['Publish', card('Before you publish', M.facts([['Opening line says it is AI', 'Done'], ['Something to answer from', 'Done'], ['A number to transfer to', 'Done'], ['A phone number to use', 'Done'], ['A monthly spending limit', 'Done']])) + M.btn('Publish new version', { block: true, toast: 'Published. It calls once a phone line is connected' }) + M.head('Versions') + M.list([M.row({ icon: 'checks', tone: 'green', title: 'Version 3', sub: '11 December, Ravi Kumar', end: M.tag('Live', 'green') }), M.row({ icon: 'clock', title: 'Version 2', sub: '4 December, Sneha N.', end: '<span>Roll back</span>', confirm: 'Roll back to version 2?|Calls use this version at once.|Roll back|Version 2 is live' }), M.row({ icon: 'clock', title: 'Version 1', sub: '28 November, Ravi Kumar', end: '<span>Roll back</span>', confirm: 'Roll back to version 1?|Calls use this version at once.|Roll back|Version 1 is live' })])]
      ]);
    },
    footer: function (ctx) { var a = vaOf(ctx.arg); return M.btn(a.on ? 'Switch off' : 'Switch on', { act: 'talk_vatoggle', arg: a.name }) + M.btn('Save', { kind: 'primary', toast: 'Agent saved' }); }
  });
  M.act('talk_vatoggle', function (el) { var a = vaOf(el.dataset.arg); a.on = !a.on; repaint(); M.toast(a.on ? 'Agent is on. It calls once a phone line is connected' : 'Agent is off'); });
  M.act('talk_vtest', function (el) {
    var i = document.getElementById('talk-vmsg'), said = el.dataset.arg || i.value.trim();
    if (!said) { M.toast('Type a message first'); return; }
    var reply = /discount/i.test(said) ? 'I will ask a person from our team to help with that.' : /stop/i.test(said) ? 'Understood. We will not call you again. Goodbye.' : /price|bhk/i.test(said) ? 'A 3 BHK at Skyline Towers starts at ₹1.1 Cr. Would you like to visit on Saturday?' : 'Namaste, this is an AI assistant calling from Sunrise Developers. Is this a good time?';
    document.querySelector('#talk-vtest .m-bubbles').insertAdjacentHTML('beforeend', (said === 'Hello' ? '' : bubble(said, 'You, as the buyer', true)) + bubble(reply, 'Agent, sample'));
    i.value = '';
    if (el.classList.contains('m-row')) M.toast('Sample call played above');
  });
  M.sheet('talk_q', function (i) { return keep('Question', 'Save question', 'Question saved', M.field('Question', { type: 'area', value: i ? QS[+i] : '', req: true }), function (v) { if (i) QS[+i] = v.Question; else QS.push(v.Question); repaint(); }); });
  M.sheet('talk_obj', function (i) { var o = i ? OBJ[+i] : ['', '']; return keep('Objection', 'Save objection', 'Objection saved', M.field('If the buyer says', { value: o[0], req: true }) + M.field('The agent answers', { type: 'area', value: o[1], req: true }), function (v) { var x = [v['If the buyer says'], v['The agent answers']]; if (i) OBJ[+i] = x; else OBJ.push(x); repaint(); }); });
  M.sheet('talk_sample', function () { return keep('Add sample call', 'Add call', 'Sample call added', M.field('Sample buyer', { req: true }) + M.field('What should happen', { type: 'area', req: true })); });

  /* ================= TEAM CHAT ================= */
  var ROOMS = [['Skyline sales', 'Channels', '4 people, open channel', 2], ['General', 'Channels', 'Everyone', 0], ['Site visits', 'Channels', '4 people', 1], ['Weekend open house', 'Groups', '3 people', 0], ['Sneha N.', 'Direct messages', 'Direct message', 0], ['Sanjay Rao', 'Direct messages', 'Direct message', 0]];
  var CM = function (who, t, time, o) { var m = { who: who, t: t, time: time }; for (var k in o) m[k] = o[k]; return m; };
  var ROOM = {
    'Skyline sales': [CM('Sneha N.', 'Meera Rao liked A-1403 on yesterday’s visit. She wants the cost sheet today.', '9:52 am', { lead: 'Meera Rao' }), CM('Sanjay Rao', 'A-1403 is free. I can put it on hold for 24 hours if she is serious.', '9:55 am', { react: 1 }), CM('You', 'Yes, hold it. Sneha, send the cost sheet from the unit page.', '9:58 am'), CM('Priya M.', '@Ravi Kumar Priya Sharma is coming at 3:30 pm for Skyline A. Who is at the site?', '10:15 am', { unread: true }), CM('Sneha N.', '@all the new price list starts Monday. Please read it.', '10:40 am')]
  };
  var roomOf = function (n) { if (!ROOM[n]) ROOM[n] = n === 'Site visits' ? [CM('Sanjay Rao', 'Rahul is due at Green Meadows at 5:15 pm.', '8:30 am')] : n === 'General' ? [CM('Ravi Kumar', 'Office closes at 5 pm on Friday.', 'Yesterday')] : n === 'Sneha N.' ? [CM('Sneha N.', 'Can you join the 3:30 pm visit?', '9:05 am')] : []; return ROOM[n]; };
  var curRoom = function () { return location.hash.indexOf('/') > 0 ? cur() : 'Skyline sales'; };
  M.screen('chat', {
    group: 'Talk', title: 'Team chat', sub: 'Only your team sees this', tab: 'more', ws: ['chat'],
    actions: [{ icon: 'settings', label: 'Chat settings', go: 'chatset' }],
    body: function () {
      return M.search('Search rooms and people') + M.chips(['All', 'Mentions and unread']) + ['Channels', 'Groups', 'Direct messages'].map(function (g) {
        return M.head(g) + M.list(ROOMS.filter(function (r) { return r[1] === g; }).map(function (r) {
          var msgs = roomOf(r[0]), last = msgs[msgs.length - 1];
          var o = { title: r[0], sub: last ? last.who + ': ' + last.t : r[2], go: 'chatroom/' + enc(r[0]), filter: r[3] ? 'Mentions and unread' : '', end: r[3] ? M.tag(String(r[3]), 'brand') : ico('chevron-right') };
          if (g === 'Direct messages') o.av = r[0]; else o.icon = g === 'Groups' ? 'users' : 'chat';
          return M.row(o);
        }));
      }).join('') + muted('Buyers are in the Inbox.');
    },
    fab: { label: 'New message', icon: 'edit', menu: 'talk_newchat' },
    empty: ['No messages yet', 'Start a channel for your team.', 'New channel', { sheet: 'talk_newroom', arg: 'channel' }]
  });
  M.menu('talk_newchat', function () { return { title: 'Start', items: [{ icon: 'chat', label: 'New message', sheet: 'talk_newroom', arg: 'message' }, { icon: 'users', label: 'New group', sheet: 'talk_newroom', arg: 'group' }, { icon: 'plus', label: 'New channel', sheet: 'talk_newroom', arg: 'channel' }] }; });
  M.sheet('talk_newroom', function (k) {
    return keep('New ' + (k || 'message'), k === 'message' ? 'Open chat' : 'Create ' + (k || 'channel'), '', k === 'message' ? sel('Person', D.team.slice(1), undefined, { name: 'name' }) : M.field('Name', { req: true, name: 'name' }) + M.field('People', { type: 'multi', options: D.team }), function (v) {
      if (!ROOMS.some(function (r) { return r[0] === v.name; })) ROOMS.push([v.name, k === 'message' ? 'Direct messages' : k === 'group' ? 'Groups' : 'Channels', k === 'message' ? 'Direct message' : 'New ' + k, 0]);
      M.go('chatroom/' + enc(v.name));
    });
  });
  M.screen('chatroom', {
    group: 'Talk', name: 'Chat room', kind: 'full', tab: 'more', ws: [],
    title: function (ctx) { return ctx.arg || 'Skyline sales'; },
    sub: function (ctx) { var r = ROOMS.filter(function (x) { return x[0] === (ctx.arg || 'Skyline sales'); })[0]; return r ? r[2] : ''; },
    actions: function (ctx) { return [{ icon: 'bolt', label: 'Catch me up', sheet: 'talk_catch', arg: ctx.arg || 'Skyline sales' }, { icon: 'users', label: 'People', sheet: 'talk_people' }]; },
    body: function (ctx) {
      var n = ctx.arg || 'Skyline sales', list = roomOf(n), r = ROOMS.filter(function (x) { return x[0] === n; })[0]; if (r) r[3] = 0;
      if (!list.length) return nil('No messages yet', 'Say hello, or mention a lead.');
      return muted('Tap a message to like it or make a task.') + bubbles(list.map(function (m, i) {
        var mine = m.who === 'You' || m.who === 'Ravi Kumar';
        if (m.gone) return '<p class="talk-sys">Message deleted</p>';
        return (m.unread ? '<p class="talk-sys">Unread</p>' : '') + '<button type="button" class="m-bubble' + (mine ? ' m-bubble--out' : '') + '" data-menu="talk_msg" data-arg="' + i + '">' + (mine ? '' : '<span class="talk-who">' + esc(m.who) + '</span>') + (m.doc ? '<span class="talk-doc">' + ico('file') + esc(m.doc) + '</span>' : '') + esc(m.t) + '<small>' + esc(m.time) + (m.react ? ', ' + m.react + (m.react > 1 ? ' likes' : ' like') : '') + (m.edited ? ', edited' : '') + '</small></button>' +
          (m.lead ? M.list([M.row({ av: m.lead, title: m.lead, sub: 'Visit done, ₹1.2 Cr', go: 'lead/' + enc(m.lead) })]) : '');
      }).join(''));
    },
    compose: function (ctx) {
      var n = ctx.arg || 'Skyline sales';
      return '<div class="talk-comp"><div class="talk-comp-row"><button type="button" class="m-ib" aria-label="Mention a lead" data-sheet="talk_mention">' + ico('user') + '</button><button type="button" class="m-ib" aria-label="Attach a file" data-act="talk_chatfile">' + ico('clip') + '</button><input class="input" id="talk-chat" aria-label="Message" placeholder="Message ' + esc(n) + '" autocomplete="off"><button type="button" class="btn btn--primary talk-send" aria-label="Send" data-act="talk_chatsend">' + ico('send') + '</button></div></div>';
    },
    mount: toBottom
  });
  var chatAdd = function (m) { roomOf(curRoom()).forEach(function (x) { x.unread = false; }); roomOf(curRoom()).push(m); repaint(); toBottom(document.querySelector('.m-view')); };
  document.addEventListener('keydown', function (e) { if (e.target.id === 'talk-chat' && e.key === 'Enter') { e.preventDefault(); document.querySelector('[data-act="talk_chatsend"]').click(); } });
  M.act('talk_chatsend', function () { var i = document.getElementById('talk-chat'), t = i.value.trim(); if (!t) { M.toast('Type a message first'); return; } chatAdd(CM('You', t, NOW)); });
  M.act('talk_chatfile', function () { chatAdd(CM('You', 'Document, 220 KB', NOW, { doc: 'December price list.pdf' })); M.toast('File added'); });
  M.sheet('talk_mention', function () { return keep('Mention a lead', 'Add to chat', '', sel('Lead', LEADS) + M.field('Message', { type: 'area' }), function (v) { chatAdd(CM('You', v.Message || 'Please look at this lead.', NOW, { lead: v.Lead })); }); });
  M.menu('talk_msg', function (i) {
    var list = roomOf(curRoom()), m = list[+i], mine = m.who === 'You';
    var items = [{ icon: 'star', label: 'Like', run: function () { m.react = (m.react || 0) + 1; repaint(); } }, { icon: 'checks', label: 'Make task', sheet: 'talk_task', arg: i }];
    if (mine) items.push({ icon: 'edit', label: 'Edit', sheet: 'talk_editmsg', arg: i });
    items.push({ icon: 'trash', label: mine ? 'Delete' : 'Remove', danger: true, run: function () { ask(mine ? 'Delete your message?' : 'Remove this message?', 'Nobody sees it after this. The removal is logged.', mine ? 'Delete message' : 'Remove message', 'Message removed', function () { list[list.indexOf(m)] = CM(m.who, 'Message deleted', m.time, { gone: true }); repaint(); }, true); } });
    return { title: m.who, items: items };
  });
  M.sheet('talk_task', function (i) { var m = roomOf(curRoom())[+i]; return keep('Make a task', 'Add task', 'Task added', M.field('Task', { type: 'area', value: m.t, req: true }) + sel('For', D.team, D.me.name) + M.field('Due on', { type: 'date', value: '14 Dec 2026' })); });
  M.sheet('talk_editmsg', function (i) { var m = roomOf(curRoom())[+i]; return keep('Edit message', 'Save message', 'Message saved', M.field('Message', { type: 'area', value: m.t, req: true }), function (v) { m.t = v.Message; m.edited = true; repaint(); }); });
  M.sheet('talk_catch', function (n) { return { title: 'Catch me up', body: M.ai('AI summary, from this room only', n === 'Skyline sales' ? 'A-1403 goes on hold for Meera Rao. Sneha sends the cost sheet. Priya Sharma visits at 3:30 pm and someone must be at the site. The new price list starts Monday.' : 'Nothing needs you right now.') + M.btns([M.btn('Ask about a lead', { sheet: 'talk_asklead' })]) }; });
  M.sheet('talk_asklead', function () { return { title: 'Ask about a lead', body: M.form(sel('Lead', LEADS, 'Meera Rao') + M.field('Your question', { placeholder: 'What happens next?' })) + muted('The answer uses only records you can already see. Only you see it.') + M.ai('AI answer, from records you can see', 'Visit done. Liked A-1403. Budget ₹1.2 Cr. Waiting for the cost sheet.') }; });
  var MEMBERS = D.team.map(function (p) { return [p, p === D.me.name ? 'Admin, you' : 'Member']; });
  M.sheet('talk_people', function () { return { title: 'People', body: M.list(MEMBERS.map(function (p, i) { return M.row({ av: p[0], title: p[0], sub: p[1], menu: i ? 'talk_member' : undefined, arg: String(i), end: i ? ico('dots') : '' }); })) + muted('A removed person cannot see new messages.') + M.btn('Add people', { icon: 'plus', block: true, sheet: 'talk_addpeople' }) }; });
  M.menu('talk_member', function (i) { var p = MEMBERS[+i]; return { title: p[0], items: [{ icon: 'chat', label: 'Send a direct message', go: 'chatroom/' + enc(p[0]) }, { icon: 'shield', label: 'Make admin', run: function () { p[1] = 'Admin'; M.close(true); M.toast(p[0] + ' is now an admin'); } }, { icon: 'trash', label: 'Remove from this room', danger: true, run: function () { MEMBERS.splice(MEMBERS.indexOf(p), 1); M.close(true); M.toast(p[0] + ' removed'); } }] }; });
  M.sheet('talk_addpeople', function () { return keep('Add people', 'Add', 'People added', M.field('People', { type: 'multi', options: D.team, req: true })); });

  M.screen('chatset', {
    group: 'Talk', title: 'Team chat settings', tab: 'more', ws: ['chatset'],
    body: function () {
      return '<div class="m-list">' + M.toggle('Team chat for this workspace', 'Off hides chat for everyone. Messages are kept.', true) + '</div>' +
        M.form(sel('Keep messages for', ['90 days', '1 year', '3 years', 'Always'], '1 year', { help: 'Older messages are removed.' }) + sel('Who may use @all', ['Everyone', 'Admins and team leaders', 'Nobody'], 'Admins and team leaders')) +
        card('Moderators', muted('Moderators can remove anyone’s message. Each removal is logged.') + D.team.map(function (p, i) { return chk(p, i === 0); }).join('')) +
        card('Export messages', muted('Needs the chat.export permission. The built-in Admin role never has it. The owner gives it to a role.') + M.btns([M.btn('Export messages', { icon: 'download', toast: 'You need the chat.export permission. Ask the owner' }), M.btn('Preview with permission', { sheet: 'talk_export' })]) + muted('Every export is written to the audit log.')) +
        M.head('Chat audit log') + M.list([M.row({ icon: 'clock', title: 'Messages are kept for 1 year', sub: '8 Dec, 4:10 pm, Ravi Kumar' })]);
    },
    footer: function () { return M.btn('Save', { kind: 'primary', toast: 'Chat settings saved' }); }
  });
  M.sheet('talk_export', function () { return keep('Export messages', 'Export', 'Export ready and written to the audit log', sel('Room', ['All rooms'].concat(ROOMS.map(function (r) { return r[0]; }))) + M.field('From', { type: 'date', value: '1 Dec 2026' })); });

  /* ================= AI CHAT AGENTS ================= */
  var AG = function (name, live_, role, mode, ver, where, f) { return { name: name, on: live_, role: role, mode: mode, ver: ver, where: where, f: f }; };
  var AGENTS = [AG('Anu', true, 'First replies to new enquiries', 'Replies by itself', 4, 'WhatsApp, website chat', [38, 9, 71, '86/100']), AG('Kabir', false, 'Visit booker', 'Drafts only', 1, 'Instagram messages', [12, 5, 0, '78/100'])];
  var agOf = function (n) { return AGENTS.filter(function (a) { return a.name === n; })[0] || AGENTS[0]; };
  var noAI = false;
  M.screen('agents', {
    group: 'AI', title: 'AI chat agents', sub: 'Answer from your own facts', tab: 'more', ws: ['agents'],
    actions: [{ icon: 'file', label: 'Company knowledge', go: 'knowledge' }, { icon: 'dots', label: 'AI pages', menu: 'talk_aimenu' }],
    body: function () {
      if (noAI) return nil('Your plan has no AI agents', 'Chats, leads and calls keep working. Bots with fixed steps also work.') + M.btns([M.btn('See plans', { kind: 'primary', go: 'plan' }), M.btn('Show agents again', { act: 'talk_noai' })]);
      return AGENTS.map(function (a) {
        return card(a.name, tags([M.tag(a.on ? 'Live' : 'Off', a.on ? 'green' : ''), M.tag(a.mode, 'line'), M.tag('Version ' + a.ver, 'line')]) + muted(a.role + '. ' + a.where + '.') + M.facts([['Leads this month', a.f[0]], ['Visits booked', a.f[1]], ['Replies today', a.f[2]], ['Quality score', a.f[3]]]) + M.btns([M.btn('Set up', { go: 'agent/' + enc(a.name) }), M.btn('Test', { icon: 'play', sheet: 'talk_agtest', arg: a.name }), M.btn('More', { icon: 'dots', menu: 'talk_agmenu', arg: a.name })]));
      }).join('') +
        card('Compare two agents', M.form(sel('First agent', ['Anu', 'Kabir']) + sel('Second agent', ['Anu', 'Kabir'], 'Kabir')) + M.facts([['This month', 'Anu | Kabir'], ['Leads', '38 | 12'], ['Visits booked', '9 | 5'], ['Handed to a person', '22 | 7'], ['Quality score', '86 | 78']])) +
        M.list([M.row({ icon: 'file', title: 'Company knowledge', go: 'knowledge' }), M.row({ icon: 'mic', title: 'Voice agents', go: 'voice' })]) +
        M.btn('Preview: plan without AI agents', { block: true, act: 'talk_noai' });
    },
    fab: { label: 'New agent', sheet: 'talk_newag' },
    empty: ['No agents yet', 'Describe what an agent should do, then test it before it goes live.', 'New agent', { sheet: 'talk_newag' }]
  });
  M.act('talk_noai', function () { noAI = !noAI; repaint(); });
  M.menu('talk_aimenu', function () { return { title: 'AI', items: [{ icon: 'chat', label: 'AI chat agents', go: 'agents' }, { icon: 'file', label: 'Company knowledge', go: 'knowledge' }, { icon: 'mic', label: 'AI voice agents', go: 'voice' }, { icon: 'bolt', label: 'Rules', go: 'automations' }, { icon: 'clock', label: 'Run history', go: 'automations' }, { icon: 'settings', label: 'AI settings', go: 'aisettings' }, { icon: 'report', label: 'AI activity', go: 'ailog' }] }; });
  M.menu('talk_agmenu', function (n) { var a = agOf(n); return { title: n, items: [{ icon: 'copy', label: 'Duplicate', run: function () { AGENTS.push(AG(n + ' copy', false, a.role, 'Drafts only', 1, a.where, [0, 0, 0, 'None yet'])); repaint(); M.toast('Copy made'); } }, { icon: 'trash', label: 'Delete', danger: true, run: function () { ask('Delete ' + n + '?', 'Its chats stay in the inbox. New chats wait for your team.', 'Delete agent', 'Agent deleted', function () { AGENTS.splice(AGENTS.indexOf(a), 1); repaint(); }, true); } }] }; });
  M.sheet('talk_newag', function () { return keep('New agent', 'Create agent', 'Agent created', muted('Describe it, train it, test it, then switch it on. Nothing is sent until you switch it on.') + M.field('Agent name', { req: true, name: 'name', help: 'Buyers see this name. It still says it is an AI assistant.' }) + sel('What should it do?', ['Answer new enquiries', 'Answer after office hours', 'Book site visits', 'Follow up quiet leads'], undefined, { name: 'role' }) + sel('Main language', ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi']), function (v) { AGENTS.push(AG(v.name, false, v.role, 'Drafts only', 1, 'No channel yet', [0, 0, 0, 'None yet'])); M.go('agent/' + enc(v.name)); }); });

  var TRY = ['What is the price of a 3 BHK at Skyline Towers?', 'Are you a bot?', '3 BHK ka price kya hai?', 'Skyline Towers lo 3 BHK dhara entha?', 'Can you give me a discount?', 'Are pets allowed?', 'STOP'];
  var answer = function (q) { return /bot/i.test(q) ? 'Yes, I am an AI assistant for Sunrise Developers. I can bring in a person any time.' : /discount|pets/i.test(q) ? 'I am not sure. I will hand this chat to a person from our team.' : /^stop$/i.test(q) ? 'You will get no more messages from us.' : /price|bhk/i.test(q) ? 'A 3 BHK at Skyline Towers starts at ₹1.1 Cr.' : 'I am not sure. I will hand this chat to a person.'; };
  var chatTest = function (n) { return muted('This is a test. Nothing is sent to anyone, and no lead is changed. Answers come from company knowledge by simple matching, not from an AI model.') + '<div class="m-chips">' + TRY.map(function (q) { return '<button type="button" class="chip" data-act="talk_try" data-arg="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div><div class="talk-preview"><div class="m-bubbles talk-trybox">' + bubble('Namaste. I am ' + n + ', the assistant at Sunrise Developers. How can I help?', n) + '</div></div><div class="talk-comp-row"><input class="input talk-tryin" aria-label="Write as if you are the buyer" placeholder="Write as the buyer"><button type="button" class="btn" data-act="talk_try">Send</button></div>'; };
  M.act('talk_try', function (el) {
    var root = el.closest('.m-sheet-body, .m-panel'), i = root.querySelector('.talk-tryin'), q = el.dataset.arg || i.value.trim();
    if (!q) { M.toast('Type a message first'); return; }
    var b = root.querySelector('.talk-trybox'); b.insertAdjacentHTML('beforeend', bubble(q, 'Buyer, test', true) + bubble(answer(q), 'Test answer')); i.value = '';
  });
  M.sheet('talk_agtest', function (n) { return { title: 'Test ' + n, body: chatTest(n) }; });
  var AGVER = 4;
  M.screen('agent', {
    group: 'AI', name: 'Chat agent setup', tab: 'more', ws: ['agent'],
    title: function (ctx) { return ctx.arg || 'Anu'; },
    sub: function (ctx) { var a = agOf(ctx.arg); return (a.on ? 'Live' : 'Off') + ', version ' + a.ver; },
    actions: [{ icon: 'file', label: 'Company knowledge', go: 'knowledge' }],
    body: function (ctx) {
      var a = agOf(ctx.arg);
      return card('Setup steps', M.facts([['1. Describe', a.role], ['2. Train', 'Knowledge chosen'], ['3. Test', 'Tried'], ['4. Go live', a.on ? 'Live, version ' + a.ver : 'Not live']])) + M.tabs([
        ['Describe', M.head('Who is it') + M.form(M.field('Agent name', { value: a.name }) + M.field('Role', { value: a.role }) + sel('Tone', ['Warm and polite', 'Short and direct', 'Formal']) + sel('Main language', ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi']) + M.field('Instructions, in your own words', { type: 'area', value: 'Answer from the price list. Offer a visit. Do not promise discounts.', help: 'The safety rules apply whatever you write.' }) + M.field('First message', { type: 'area', value: 'Namaste. I am ' + a.name + ', the assistant at Sunrise Developers. How can I help?' })) +
          card('Goals', checks(['Answer questions', 'Find out what the buyer needs', 'Book a site visit', 'Follow up when the buyer goes quiet'])) + card('Languages', ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi', 'Other Indian languages'].map(function (l, i) { return chk(l, i < 3); }).join('') + M.toggle('Reply in the buyer’s language and script, including Hinglish', '', true)) +
          card('How it chats', M.form(sel('Typing delay', ['Off', 'Short', 'Natural'], 'Natural') + sel('Stop after this many unanswered', ['1 message', '2 messages', '3 messages'], '2 messages')) + M.toggle('Short messages', 'Two or three lines at a time', true) + M.toggle('One question at a time', 'Never a list of questions', true) + M.toggle('Remember earlier chats', 'With the same buyer, on any channel', true) + M.toggle('Send photos, brochures and location pins', 'Only files from company knowledge', true) + M.toggle('Understand voice notes', 'Needs speech to text first. Ready to connect', false))],
        ['Train', muted('The agent answers only from what is switched on here. If the answer is not there, it hands the chat to a person.') + toggles([['Projects, units and prices', '2 facts, synced today 9:00 am'], ['Brochures and FAQ files', '2 ready, 1 failed'], ['Company website', 'www.sunrise.example, read 20 Nov'], ['Typed facts and corrections', '2 facts'], ['Good conversations to copy the style from', '2 added']]) + M.btns([M.btn('Sync now', { icon: 'refresh', toast: 'Synced. Prices and units are up to date' }), M.btn('Upload', { icon: 'upload', sheet: 'talk_upload' }), M.btn('Read website', { toast: 'Website read again' }), M.btn('Add fact', { icon: 'plus', sheet: 'talk_fact', arg: '' })]) + muted('9 facts in company knowledge. Chat agents and voice agents share them.') + M.btn('See every fact', { block: true, go: 'knowledge' })],
        ['Actions and hand-off', muted('Suggest means a person approves it. Automatic means it happens and is logged.') + M.form(['Fill lead fields', 'Book a site visit, only in free visit times', 'Create follow-ups for the lead owner'].map(function (x) { return sel(x, ['Off', 'Suggest', 'Automatic'], 'Suggest'); }).join('')) + toggles([['Send the Buyer Room link', 'A private page with matching homes'], ['Assign to the right person', 'By your lead rules'], ['Send follow-ups', 'Inside consent, STOP and the 24-hour window']]) + card('When it hands over to a person', checks(['It is not sure or the answer is not in company knowledge', 'The buyer asks for a person, in any words or language', 'Complaint: the buyer is upset', 'Money matters: discounts, payments, refunds, booking amount', 'Legal and loan questions', 'Beyond the facts you have written', 'Cancelling a site visit (a person confirms it)'])) + M.form(sel('Hand over to', ['Lead owner', 'Next person in turn', 'Sales manager', 'Ravi Kumar', 'Sneha N.']) + sel('If nobody is free', ['Tell the buyer when the team will reply, and make a task', 'Send it to the manager']))],
        ['Channels and hours', card('Where it replies', muted('The same agent and the same memory on every channel.') + toggles([['WhatsApp', 'Auto reply inside the 24-hour window'], ['Instagram messages', 'Direct messages', false], ['Instagram comments', 'Replies under your posts', false], ['Facebook Messenger', 'Messages to your Page', false], ['Website chat', 'The chat box on your website'], ['SMS', 'Text messages', false], ['Telegram', 'Messages to your company bot', false]])) + card('How it replies', M.form(sel('Reply mode', ['Reply automatically within business rules', 'Draft only, a person sends'], a.on ? undefined : 'Draft only, a person sends', { help: 'Start with drafts until you trust it.' }) + sel('Days', DAYS) + sel('From', ['Any time', '8:00 am', '9:00 am', '10:00 am']) + sel('Until', ['Any time', '6:00 pm', '7:00 pm', '9:00 pm'], '9:00 pm') + sel('Outside these hours', ['Take details and say the team replies in the morning', 'Reply as usual', 'Stay silent'])) + muted('WhatsApp and Instagram have their own rules for AI. The agent says it is an assistant, uses approved templates after 24 hours and stops on STOP.'))],
        ['Test', M.form(sel('Version', ['Draft', 'Version 4', 'Version 3', 'Version 2'])) + chatTest(a.name)],
        ['Go live', card('Before you switch on', M.facts([['Name, role, instructions', 'Done'], ['At least one goal', 'Done'], ['At least one language', 'Done'], ['Knowledge to answer from', 'Done'], ['At least one channel', 'Done'], ['Tried in the test chat', 'Done'], ['AI terms accepted', 'Ravi Kumar, 2 December 2026'], ['AI help is on', 'Done']]) + M.btns([M.btn('Read the terms', { sheet: 'talk_terms' })])) + M.btns([M.btn('Publish new version', { act: 'talk_agpub', arg: a.name }), M.btn(a.on ? 'Switch off' : 'Switch on', { kind: a.on ? 'danger' : undefined, act: 'talk_agtoggle', arg: a.name })]) +
          M.head('Versions') + M.list([4, 3, 2].map(function (v) { var liveV = v === AGVER; return M.row({ icon: liveV ? 'checks' : 'clock', tone: liveV ? 'green' : '', title: 'Version ' + v, sub: { 4: '11 December, Ravi Kumar', 3: '4 December, Sneha N.', 2: '30 November, Ravi Kumar' }[v], end: liveV ? M.tag('Live', 'green') : '<span>Roll back</span>', sheet: liveV ? undefined : 'talk_agroll', arg: liveV ? undefined : String(v) }); })) +
          M.head('Safety rules that cannot be switched off') + rulesOn([['Never claims to be a person', 'Asked “are you a bot?”, it says it is an AI assistant'], ['No promises outside company facts', 'No price, discount, booking, payment or possession date of its own'], ['Hands over on complaint, money or request', 'And when it is not sure'], ['A person can take over at any time', 'When your team replies, the agent stops on that chat'], ['STOP, consent and the 24-hour window', 'After 24 hours only approved templates']])],
        ['Results', M.kpis([['Leads this month', '38'], ['Visits booked', '9'], ['Handed to a person', '22'], ['Average score', '86/100']]) + M.head('Flagged for review') + M.list([['Amit Mehta', 'Asked twice for a discount and sounded upset'], ['Kiran Tiwari', 'No fact for the question']].map(function (r) { return M.row({ av: r[0], title: r[0], sub: r[1], end: '<span>Review</span>', go: 'thread/' + enc(r[0]) }); })) + M.head('Recent chats') + M.list([['Priya Sharma', 'WhatsApp', '94', 'Visit booked'], ['Meera Rao', 'Website chat', '88', 'Lead created'], ['Amit Mehta', 'WhatsApp', '61', 'Handed over: discount'], ['Kiran Tiwari', 'WhatsApp', '47', 'Buyer stopped replying']].map(function (r) { return M.row({ av: r[0], title: r[0], sub: r[1] + ', ' + r[3], end: '<b>' + r[2] + '</b><span>score</span>', go: 'thread/' + enc(r[0]) }); })) + muted('The score looks at whether the answer used a fact, stayed polite and moved the buyer to a next step. Sample figures.') + M.btn('Compare two agents', { block: true, go: 'agents' })]
      ]);
    },
    footer: function () { return M.btn('Save draft', { kind: 'primary', toast: 'Draft saved. Publish it on the Go live tab' }); }
  });
  M.act('talk_agtoggle', function (el) { var a = agOf(el.dataset.arg); if (!a.on) { a.on = true; repaint(); M.toast(a.name + ' is live. Channels are ready to connect'); return; } ask('Switch ' + a.name + ' off?', 'New chats wait for your team.', 'Switch off', a.name + ' is off', function () { a.on = false; repaint(); }); });
  M.act('talk_agpub', function (el) { var a = agOf(el.dataset.arg); ask('Publish new version?', 'New chats use it at once. You can roll back later.', 'Publish', 'Published', function () { a.ver++; repaint(); }); });
  M.sheet('talk_agroll', function (v) { return { title: 'Roll back to version ' + v + '?', ok: 'Roll back', center: true, done: 'Version ' + v + ' is live', body: '<p>New chats use this version at once.</p>', onOk: function () { AGVER = +v; agOf(location.hash.indexOf('/') > 0 ? cur() : '').ver = +v; repaint(); } }; });
  M.sheet('talk_terms', function () { return { title: 'AI terms', body: '<p>AI suggests and drafts from your own records. A person is responsible for what reaches a buyer. It never promises prices, discounts or dates outside company facts.</p>' + muted('Accepted by Ravi Kumar, 2 December 2026, 4:10 pm.') }; });

  /* ================= COMPANY KNOWLEDGE ================= */
  var FACTS = [
    ['Price of a 3 BHK at Skyline Towers', 'A 3 BHK at Skyline Towers starts at ₹1.1 Cr.', 'Price sheet', 'Skyline Towers', '11 Dec', 42],
    ['Price of a 2 BHK at Lake Vista', 'A 2 BHK at Lake Vista starts at ₹72 L.', 'Price sheet', 'Lake Vista', '11 Dec', 17],
    ['Where is Skyline Towers', 'Skyline Towers is in Gachibowli, 10 minutes from the Outer Ring Road.', 'Typed', 'Skyline Towers', '4 Dec', 18],
    ['Homes free at Skyline Towers', '12 homes are free: 3 of 2 BHK and 9 of 3 BHK.', 'Project and units', 'Skyline Towers', 'Today', 23, true],
    ['Possession date of Skyline Towers', 'Possession is planned for June 2027, as filed with RERA.', 'Project and units', 'Skyline Towers', 'Today', 9, true],
    ['Amenities at Green Meadows', 'Green Meadows has a clubhouse, a pool, a gym and a children’s play area.', 'Brochure', 'Green Meadows', '28 Nov', 12],
    ['Parking', 'Each home comes with one covered car park.', 'Brochure', 'All projects', '28 Nov', 6],
    ['Site visit times', 'Site visits run every day from 10 am to 6 pm.', 'Typed', 'All projects', '4 Dec', 31],
    ['Home loans', 'Home loans are available from major banks. A loan adviser explains the terms.', 'Website', 'All projects', '20 Nov', 4]
  ];
  var FILES = [['Skyline brochure.pdf', '9 facts, 28 Nov', 'Ready'], ['December price list.pdf', '14 facts, 11 Dec', 'Ready'], ['Lake Vista plan scan.pdf', 'Only pictures of pages, no text to read. Upload a text PDF.', 'Failed']];
  var kproj = 'All projects';
  M.screen('knowledge', {
    group: 'AI', title: 'Company knowledge', sub: 'The only facts AI may answer from', tab: 'more', ws: ['knowledge'],
    actions: [{ icon: 'upload', label: 'Upload brochure or price sheet', sheet: 'talk_upload' }, { icon: 'dots', label: 'AI pages', menu: 'talk_aimenu' }],
    body: function () {
      var list = FACTS.map(function (f, i) { return [f, i]; }).filter(function (x) { return kproj === 'All projects' || x[0][3] === kproj || x[0][3] === 'All projects'; });
      return muted('Chat agents and voice agents share these facts.') + M.search('Search facts') + M.btn(kproj, { icon: 'building', sheet: 'talk_kproj' }) + M.chips(['All sources', 'Typed', 'Brochure', 'Price sheet', 'Project and units', 'Website', 'Correction']) +
        M.list(list.map(function (x) { var f = x[0]; return M.row({ title: f[0], sub: f[1], tags: M.tag(f[2], 'line') + (f[6] ? M.tag('Automatic', 'blue') : '') + '<span class="m-muted">' + esc(f[3]) + ', ' + f[4] + ', used ' + f[5] + ' times</span>', filter: f[2], menu: 'talk_factmenu', arg: String(x[1]), end: ico('dots') }); })) +
        M.head('Files') + M.list(FILES.map(function (f, i) { return M.row({ icon: 'file', tone: f[2] === 'Failed' ? 'red' : '', title: f[0], sub: f[1], tags: M.tag(f[2]), menu: 'talk_filemenu', arg: String(i), end: ico('dots') }); })) + M.btn('Upload a file', { icon: 'upload', block: true, sheet: 'talk_upload' }) +
        card('Company website', M.facts([['Address', 'www.sunrise.example'], ['Last read', '20 Nov']]) + M.btns([M.btn('Read again', { icon: 'refresh', sheet: 'talk_readweb' })])) +
        M.head('Good conversations') + M.list([M.row({ icon: 'chat', title: 'Priya Sharma, price and visit', sub: 'Buyer: 3 BHK price? You: From ₹1.1 Cr at Skyline Towers. Would Saturday suit you for a visit?' }), M.row({ icon: 'chat', title: 'Arjun Reddy, location question', sub: 'Buyer: Where exactly? You: Gachibowli, 10 minutes from the ring road. Shall I send the map pin?' })]) + M.btn('Add conversation', { icon: 'plus', block: true, sheet: 'talk_addconv' });
    },
    fab: { label: 'Add fact', sheet: 'talk_fact', arg: '' },
    empty: ['No facts yet', 'Upload a price sheet or add a fact, so AI has something true to answer from.', 'Add fact', { sheet: 'talk_fact' }]
  });
  M.sheet('talk_readweb', function () { return keep('Read the company website', 'Read website', 'Website read again', M.field('Website address', { value: 'www.sunrise.example', req: true, help: 'Only public pages of your own website.' })); });
  M.sheet('talk_kproj', function () { return keep('Project', 'Show facts', '', sel('Project', ['All projects'].concat(PROJECTS), kproj), function (v) { kproj = v.Project; repaint(); }); });
  M.menu('talk_factmenu', function (i) { var f = FACTS[+i]; var items = f[6] ? [{ icon: 'eye', label: 'See the fact', sheet: 'talk_factview', arg: i }, { icon: 'info', label: 'Filled from projects and units', sub: 'Change the units to change this fact', toast: 'This fact updates by itself' }] : [{ icon: 'eye', label: 'See the fact', sheet: 'talk_factview', arg: i }, { icon: 'edit', label: 'Edit fact', sheet: 'talk_fact', arg: i }, { icon: 'trash', label: 'Remove fact', danger: true, run: function () { ask('Remove this fact?', 'AI can no longer answer from it.', 'Remove fact', 'Fact removed', function () { FACTS.splice(FACTS.indexOf(f), 1); repaint(); }, true); } }]; return { title: f[0], items: items }; });
  M.sheet('talk_factview', function (i) { var f = FACTS[+i]; return { title: f[0], body: '<p>' + esc(f[1]) + '</p>' + M.facts([['Source', f[2]], ['Project', f[3]], ['Last updated', f[4]], ['Used in', f[5] + ' answers']]) + (f[6] ? muted('This comes from the project and its units. Change it there.') : M.btns([M.btn('Edit fact', { icon: 'edit', sheet: 'talk_fact', arg: i })])) }; });
  M.sheet('talk_fact', function (i) { var f = i ? FACTS[+i] : ['', '', 'Typed', 'All projects']; return keep(i ? 'Edit fact' : 'Add fact', 'Save fact', 'Fact saved', M.field('Question or topic', { value: f[0], req: true, name: 'q' }) + M.field('Answer', { type: 'area', value: f[1], req: true, name: 'a' }) + sel('Project', ['All projects'].concat(PROJECTS), f[3], { name: 'p' }), function (v) { if (i) { f[0] = v.q; f[1] = v.a; f[3] = v.p; f[4] = 'Today'; } else FACTS.unshift([v.q, v.a, 'Typed', v.p, 'Today', 0]); repaint(); }); });
  M.menu('talk_filemenu', function (i) { var f = FILES[+i]; var items = [{ icon: 'trash', label: 'Remove file', danger: true, run: function () { ask('Remove ' + f[0] + '?', 'Facts read from it are removed too.', 'Remove file', 'File removed', function () { FILES.splice(FILES.indexOf(f), 1); repaint(); }, true); } }]; if (f[2] === 'Failed') items.unshift({ icon: 'refresh', label: 'Try again', sheet: 'talk_upload' }); return { title: f[0], items: items }; });
  M.sheet('talk_upload', function () { return keep('Upload brochure or price sheet', 'Read the file', 'Choose a file from your phone to continue', sel('What is it', ['Brochure', 'Price sheet', 'Questions and answers']) + sel('Project', ['All projects'].concat(PROJECTS), 'Skyline Towers') + M.btn('Choose file', { icon: 'file', block: true, toast: 'Your phone opens its files here' }) + muted('PDF, Word or text, up to 10 MB. Pictures of pages cannot be read.')); });
  M.sheet('talk_addconv', function () { return keep('Add a good conversation', 'Add conversation', 'Conversation added', sel('Chat', CONVS.map(function (c) { return c.name; })) + muted('The agent copies the style, not the facts.')); });

  /* ================= AI SETTINGS ================= */
  var FEAT = [
    ['Replies to buyers', 'First reply to a new enquiry', 'Answers within a minute, from company facts', 'Suggest'],
    ['Replies to buyers', 'Suggested replies', 'Drafts a reply in the inbox', 'Suggest'],
    ['Replies to buyers', 'Translate', 'Incoming messages and your replies', 'Suggest'],
    ['Replies to buyers', 'Polish a short note', 'Turns a few words into a polite message', 'Suggest'],
    ['Replies to buyers', 'Missed-call message', 'Drafts a message after a missed call', 'Suggest'],
    ['Leads and chats', 'Lead and chat summary', 'Five lines and one next step', 'Automatic'],
    ['Leads and chats', 'Intent and mood', 'Tags on each conversation', 'Automatic'],
    ['Leads and chats', 'Complaint flag', 'Sends upset chats to a manager', 'Automatic'],
    ['Leads and chats', 'Fill lead fields', 'Budget, home type and location from the chat', 'Suggest'],
    ['Leads and chats', 'Voice notes to text', 'Needs speech to text, ready to connect', 'Off'],
    ['Calls and team', 'Call summary', 'Only with consent and speech to text', 'Suggest'],
    ['Calls and team', 'Coaching tips', 'Shown to managers only', 'Off'],
    ['Marketing and automation', 'Draft WhatsApp templates', 'A person checks it before approval', 'Suggest'],
    ['Marketing and automation', 'Write broadcast text', 'Goes to template approval', 'Suggest'],
    ['Marketing and automation', 'Pick who to message', 'Shows the reason for each person', 'Suggest'],
    ['Marketing and automation', 'Best time to send', 'A suggestion only', 'Suggest'],
    ['Marketing and automation', 'Suggest and build automations', 'Rules are drafts until you save them', 'Suggest']
  ];
  var ai = { on: true, terms: true, state: 'Normal use' };
  M.screen('aisettings', {
    group: 'AI', title: 'AI settings', sub: 'AI suggests, a person decides', tab: 'more', ws: ['aisettings'],
    actions: [{ icon: 'report', label: 'AI activity', go: 'ailog' }, { icon: 'dots', label: 'AI pages', menu: 'talk_aimenu' }],
    body: function () {
      var groups = ['Replies to buyers', 'Leads and chats', 'Calls and team', 'Marketing and automation'];
      return M.tabs([
        ['Features', card('AI terms', (ai.terms ? tags([M.tag('Accepted', 'green')]) + muted('Accepted by Ravi Kumar, 2 December 2026, 4:10 pm.') : tags([M.tag('Not accepted', 'amber')]) + muted('AI stays off until the terms are accepted.')) + M.btns([M.btn('Read the terms', { sheet: 'talk_terms' }), ai.terms ? M.btn('Withdraw acceptance', { kind: 'danger', act: 'talk_withdraw' }) : M.btn('Accept terms', { sheet: 'talk_accept_terms' })])) +
          '<div class="m-list">' + M.toggle('AI help in this workspace', 'When off, nothing is sent to AI. Leads, inbox, calls, visits, rules and reports keep working.', ai.on && ai.terms).replace('type="checkbox"', 'type="checkbox" data-aion') + '</div>' +
          (ai.on && ai.terms ? muted('Off does nothing. Suggest prepares it and a person presses send or save. Automatic acts inside your rules and logs it.') + groups.map(function (g) { return M.head(g) + M.list(FEAT.map(function (f, i) { return f[0] === g ? M.row({ title: f[1], sub: f[2], end: M.tag(f[3], f[3] === 'Automatic' ? 'green' : f[3] === 'Suggest' ? 'blue' : ''), menu: 'talk_aimode', arg: String(i) }) : ''; }).join('')); }).join('') : M.banner('AI is off. Every screen still works.', 'amber', 'info'))],
        ['How it writes', M.form(sel('Tone', ['Warm and polite', 'Short and direct', 'Formal']) + sel('Reply language', ['Same as the buyer', 'English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi'])) + card('Languages AI may use', ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi'].map(function (l, i) { return chk(l, i < 3); }).join('')) + card('AI may answer', checks(['Price as written in the price list', 'Which homes are free', 'Location and amenities', 'Site visit times'])) + card('Always hand to a person', checks(['Money matters: discounts, payments, refunds', 'Complaints', 'The buyer asks for a person', 'AI is not sure', 'Payment plan dates'])) +
          card('Business hours for automatic actions', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d, i) { return chk(d, i < 6); }).join('') + M.form(sel('From', FROM, '9:00 am') + sel('To', TILL, '7:00 pm') + sel('Outside these hours', ['Wait until business hours', 'Suggest only']))) + M.btn('Save', { block: true, toast: 'Saved' })],
        ['Use and limits', (ai.state !== 'Normal use' ? M.banner(ai.state + '. AI stops and everything else keeps working.', 'red', 'alert') : '') + card('Plan', M.facts([['Replies today', ai.state === 'Day limit' ? '300 of 300' : '86 of 300'], ['AI cost this month', ai.state === 'Month limit' ? '$20 of $20' : '$6.40 of $20'], ['AI credits this month', ai.state === 'Credits used up' ? '0 of 10,000' : '6,200 of 10,000']]) + M.progress(ai.state === 'Normal use' ? 32 : 100, 'Use this month')) + M.form(M.field('Most AI replies in a day', { type: 'number', value: '300', help: 'Up to 300' }) + M.field('Most replies in one chat a day', { type: 'number', value: '15', help: 'Up to 15' }) + M.field('Most AI cost in a month, US dollars', { type: 'number', value: '20', help: 'Up to 20' })) + M.btn('Save limits', { block: true, toast: 'Limits saved' }) + muted('At a limit AI stops and everything else keeps working.') + M.head('Preview a limit reached') + pills(['Normal use', 'Day limit', 'Month limit', 'Credits used up'], ai.state, 'talk_limit')],
        ['Rules', rulesOn([['This company only', 'It never reads another company’s data'], ['Same access as the person', 'It sees only what they can see'], ['Never claims to be a person', 'It answers honestly when asked'], ['No promises', 'No price, discount, booking, payment or date outside company facts'], ['STOP, consent, 24 hours', 'Always respected'], ['People approve', 'Delete, export, bulk send, money and permissions'], ['Everything is logged', 'Model, cost and result']]) + muted('Voice calls have their own rules.') + M.btn('Open AI voice agents', { block: true, go: 'voice' })]
      ]);
    }
  });
  M.menu('talk_aimode', function (i) { var f = FEAT[+i]; return { title: f[1], items: [['Off', 'Does nothing'], ['Suggest', 'Prepares it, a person presses send or save'], ['Automatic', 'Acts inside your rules and logs it']].map(function (m) { return { icon: f[3] === m[0] ? 'check' : 'chevron-right', label: m[0], sub: m[1], run: function () { f[3] = m[0]; repaint(); M.toast(f[1] + ': ' + m[0]); } }; }) }; });
  document.addEventListener('change', function (e) { if (!e.target.hasAttribute('data-aion')) return; if (!ai.terms) { e.target.checked = false; M.toast('Accept the AI terms first'); return; } ai.on = e.target.checked; repaint(); M.toast(ai.on ? 'AI help is on' : 'AI help is off'); });
  M.act('talk_withdraw', function () { ask('Withdraw acceptance?', 'AI stops for the whole workspace at once. Everything else keeps working.', 'Stop AI', 'AI is off', function () { ai.terms = false; repaint(); }, true); });
  M.sheet('talk_accept_terms', function () { return { title: 'Accept AI terms?', ok: 'Accept terms', center: true, done: 'Terms accepted', body: '<p>A person is responsible for what reaches a buyer.</p>', onOk: function () { ai.terms = true; repaint(); } }; });
  M.act('talk_limit', function (el) { ai.state = el.dataset.arg; repaint(); });

  /* ================= AI ACTIVITY ================= */
  var LG = function (time, what, lead, who, result, model, cost, fact, type, undo) { return { time: time, what: what, lead: lead, who: who, result: result, model: model, cost: cost, fact: fact, type: type, undo: undo }; };
  var LOG = [
    LG('Today, 10:26 am', 'Wrote a call summary', 'Priya Sharma', 'Ravi Kumar', 'Saved as written', 'haiku-5-5', '$0.001', 'None', 'Call notes|Summaries', true),
    LG('Today, 9:58 am', 'Suggested a reply', 'Priya Sharma', 'Ravi Kumar', 'Edited, then sent', 'sonnet-5-5', '$0.006', 'Price of a 3 BHK at Skyline Towers', 'Replies'),
    LG('Today, 9:47 am', 'Suggested a reply', 'Neha Kapoor', 'Sneha N.', 'Dismissed', 'sonnet-5-5', '$0.005', 'Where is Skyline Towers', 'Replies'),
    LG('Today, 9:30 am', 'Anu handed over: asked about a discount', 'Amit Mehta', 'Sanjay Rao', 'Waiting for reply', 'sonnet-5-5', '$0.004', 'None', 'Hand-offs'),
    LG('Today, 9:12 am', 'Filled budget and home type', 'Kiran Tiwari', 'Automatic', 'Saved', 'haiku-5-5', '$0.001', 'None', 'Automations', true),
    LG('Today, 8:40 am', 'Voice agent called and booked a visit', 'Meera Rao', 'Automatic', 'Visit booked', 'sonnet-5-5', '$0.031', 'Site visit times', 'Voice|Automations', true),
    LG('Yesterday, 9:20 pm', 'Refused to promise a possession month', 'Suresh K.', 'Automatic', 'Handed to the owner', 'sonnet-5-5', '$0.004', 'Possession date of Skyline Towers', 'Refused or failed|Hand-offs'),
    LG('Yesterday, 5:12 pm', 'Wrote a lead summary', 'Arjun Reddy', 'Shown to Sneha N.', 'Shown', 'haiku-5-5', '$0.001', 'None', 'Summaries'),
    LG('Yesterday, 4:40 pm', 'Suggested a reply', 'Sana Joshi', 'Priya M.', 'Sent as written', 'sonnet-5-5', '$0.005', 'Homes free at Skyline Towers', 'Replies'),
    LG('10 Dec, 11:20 am', 'AI step tagged the lead "Investor"', 'Meera Rao', 'Ravi Kumar', 'Accepted', 'haiku-5-5', '$0.001', 'None', 'Automations')
  ];
  var logPeriod = 'Last 7 days';
  M.screen('ailog', {
    group: 'AI', title: 'AI activity', sub: 'What AI did, its cost, who decided', tab: 'more', ws: ['ailog'],
    actions: [{ icon: 'download', label: 'Export', toast: 'Activity file saved to your downloads' }, { icon: 'dots', label: 'AI pages', menu: 'talk_aimenu' }],
    body: function () {
      return M.kpis([['AI actions this month', '1,840'], ['Handed to a person', '212'], ['Refused or failed', '31'], ['Cost this month', '$6.40']]) + M.btn(logPeriod, { icon: 'calendar', sheet: 'talk_logperiod' }) + M.search('Search activity') +
        M.chips(['All', 'Replies', 'Summaries', 'Call notes', 'Voice', 'Automations', 'Hand-offs', 'Refused or failed']) +
        M.list(LOG.map(function (l, i) { var bad = l.type.indexOf('Refused') === 0; return M.row({ icon: bad ? 'alert' : 'bolt', tone: bad ? 'amber' : '', title: l.what, sub: l.lead + ', ' + l.who + '. ' + l.time, tags: M.tag(l.undone ? 'Undone' : l.result, 'line'), filter: l.type, sheet: 'talk_log', arg: String(i), end: ico('chevron-right') }); }));
    },
    empty: ['No AI activity yet', 'When AI drafts or does something, it is listed here.', 'Open AI settings', { go: 'aisettings' }]
  });
  M.sheet('talk_logperiod', function () { return keep('Period', 'Show activity', '', sel('Period', ['Today', 'Last 7 days', 'Last 30 days'], logPeriod), function (v) { logPeriod = v.Period; repaint(); }); });
  M.sheet('talk_log', function (i) {
    var l = LOG[+i];
    return { title: l.what, body: M.facts([['When', l.time], ['Lead', l.lead], ['Who decided', l.who], ['Result', l.undone ? 'Undone' : l.result], ['Model', l.model], ['Cost', l.cost], ['Fact used', l.fact]]) + (l.fact !== 'None' ? M.btns([M.btn('See the fact', { sheet: 'talk_factview', arg: String(FACTS.map(function (f) { return f[0]; }).indexOf(l.fact)) })]) : '') + M.btns([M.btn('Open lead', { go: 'lead/' + enc(l.lead) })].concat(l.undo && !l.undone ? [M.btn('Undo', { act: 'talk_undo', arg: i })] : [])) + '<p><b>Was it good?</b></p>' + M.btns([M.btn('Yes', { toast: 'Thank you. Feedback saved' }), M.btn('No', { toast: 'Noted. This helps fix it' })]) };
  });
  M.act('talk_undo', function (el) { var l = LOG[+el.dataset.arg]; M.close(true); ask('Undo this?', 'The change to ' + l.lead + ' is put back. The log keeps both.', 'Undo', 'Undone. The record is as it was', function () { l.undone = true; repaint(); }); });
})();
