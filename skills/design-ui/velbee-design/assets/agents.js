/* VelBEE prototype: calls, phone numbers and lines (SIP or provider), AI voice agents, call campaigns,
   AI call results and call consent. Sample data. Nothing is called, registered or sent.
   A reload brings the sample data back. */
(function () {
  'use strict';
  var U = window.vbUI;
  if (!U) return;
  var d = document, $ = U.$, $$ = U.$$, esc = U.esc, ico = U.ico, say = U.say, field = U.field, check = U.check, note = U.note, error = U.error;

  function inp(key, value, label, extra, help) { return field(esc(label), U.input(key, value, label, extra), help); }
  function sel(key, options, value, label, help) { return field(esc(label), U.select(key, options, value, label), help); }
  function area(key, value, label, rows, help) { return '<div class="field wide"><span class="label">' + esc(label) + '</span><textarea class="textarea" name="' + key + '" rows="' + rows + '" aria-label="' + esc(label) + '">' + esc(value) + '</textarea>' + (help ? '<span class="help">' + esc(help) + '</span>' : '') + '</div>'; }
  function sw(key, on, title, text, off) { return '<li><div class="grow"><b>' + esc(title) + '</b><span>' + esc(text) + '</span></div>' + U.toggle(key, on, title, off) + '</li>'; }
  function grid(x) { return '<div class="form-grid">' + x + '</div>'; }
  function tabs(list, cur, label) { return '<div class="tabs" role="tablist" aria-label="' + label + '">' + list.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (cur === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>'; }
  function btn(act, text, icon, cls, i, off) { return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + esc(act) + '"' + (i === undefined ? '' : ' data-i="' + i + '"') + (off ? ' disabled' : '') + '>' + (icon ? ico(icon) : '') + esc(text) + '</button>'; }
  function tag(text, c) { return '<span class="tag tag--' + (c || 'line') + '">' + esc(text) + '</span>'; }
  function facts(list) { return '<dl class="facts">' + list.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl>'; }
  function table(heads, rows) { return '<div class="table-scroll"><table><thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>'; }
  function card(title, body, right, cls) { return '<div class="card stack gap-md' + (cls ? ' ' + cls : '') + '">' + (title ? '<div class="card-head"><h3>' + esc(title) + '</h3>' + (right || '') + '</div>' : '') + body + '</div>'; }
  function kpis(list) { return '<div class="grid-4">' + list.map(function (k) { return '<div class="card stack"><span class="muted">' + esc(k[0]) + '</span><b class="t-h1">' + esc(k[1]) + '</b></div>'; }).join('') + '</div>'; }
  function chips(list, cur, act) { return list.map(function (c) { return '<button type="button" class="chip" data-act="' + act + '" data-i="' + esc(c) + '" aria-pressed="' + (c === cur) + '">' + esc(c) + '</button>'; }).join(''); }
  function copyRow(label, value, help) { return field(esc(label), '<div class="input-group"><input class="input" readonly aria-label="' + esc(label) + '" value="' + esc(value) + '">' + btn('copy:' + value, 'Copy', 'copy') + '</div>', help); }
  function bar(pc) { return '<span class="meter"><i style="inline-size:' + Math.max(0, Math.min(100, Math.round(pc))) + '%"></i></span>'; }
  function val(el) { return el.type === 'checkbox' ? el.checked : el.value; }
  function choice(el) { return el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio'; }
  function phoneOk(v) { return /^\+?\d[\d ]{8,14}$/.test(String(v || '').trim()); }
  function go(h) { location.hash = h; }
  var byId = function (id) { return d.getElementById(id); };
  function delBtn(act, i, label) { return '<button type="button" class="icon-btn" data-act="' + act + '" data-i="' + i + '" data-perm="delete" aria-label="' + esc(label) + '">' + ico('trash') + '</button>'; }
  function on(id, fn) { var el = byId(id); if (el) el.addEventListener('click', function (e) { e.stopPropagation(); fn(); }); }
  /* AI settings: is this feature on at all, and is it on Suggest or Automatic */
  function ai(f) { return !window.vbState || window.vbState.ai(f); }
  function auto(f) { return ai(f) && !!window.vbState && window.vbState.mode(f) === 'auto'; }
  function aiOn() { return ai(); }
  var AIOFF = 'AI is off. Turn it on in AI settings first.';
  function saveCsv(file, rows) {
    var text = rows.map(function (r) { return r.map(function (c) { c = String(c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })); a.download = file;
    d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    say(file + ' downloaded, ' + (rows.length - 1) + ' rows.');
  }
  function cells(table) { return $$('tbody tr', table).map(function (tr) { return $$('td', tr).map(function (c) { return c.textContent.replace(/\s+/g, ' ').trim(); }); }); }
  function newKey() { return 'vbk_' + Math.random().toString(16).slice(2, 10); }
  function rupees(v) { return '₹' + Math.round(v).toLocaleString('en-IN'); }
  var TEAM = ['Ravi Kumar', 'Sneha N.', 'Sanjay Rao', 'Priya M.'];

  /* a root's events: typing, choosing and pressing */
  function wire(root, typed, chosen, pressed) {
    U.own(root, function (el) { if (el.name && !choice(el) && el.type !== 'file' && typed) typed(el); }, function (el) { if ((choice(el) || el.type === 'file') && chosen) chosen(el); }, function (t, e) {
      var a = t.dataset.act || '';
      if (a.indexOf('copy:') === 0) U.copy(a.slice(5)); else pressed(t, e);
    });
  }

  /* one dialog for the pop-ups here: modal({title, s, body(s), yes, onYes(s) -> error text, false to stay open}) */
  var mbox = U.dialog('vbc-modal'), M = null;
  /* nothing typed into a pop-up, a key least of all, stays on the page once it is closed */
  mbox.addEventListener('close', function () { if (!mbox.open) { mbox.innerHTML = ''; if (M) M.s = {}; } });
  function drawModal() {
    var yes = typeof M.yes === 'function' ? M.yes(M.s) : M.yes;
    mbox.innerHTML = '<div class="modal-head"><h2 id="vbc-modal-h">' + esc(M.title) + '</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body stack gap-md">' + error(M.err) + M.body(M.s) + '</div><div class="modal-foot">' +
      (yes ? (M.noCancel && M.noCancel(M.s) ? '' : '<button type="button" class="btn" data-close>Cancel</button>') + btn('yes', yes, '', 'btn--primary') : '<button type="button" class="btn btn--primary" data-close>Close</button>') + '</div>';
    U.enhance(mbox);
  }
  function modal(o) { M = o; M.s = o.s || {}; M.err = ''; drawModal(); if (!mbox.open) mbox.showModal(); }
  wire(mbox, function (el) { M.s[el.name] = el.value; }, function (el) { if (el.name) { M.s[el.name] = val(el); setTimeout(drawModal, 0); } }, function (t) {
    if (t.dataset.act === 'yes') { var x = M, r = x.onYes(x.s); if (r === false) return; if (r) { x.err = r; drawModal(); } else mbox.close(); }
    else if (M.on) M.on(t, M.s);
  });

  /* ================= shared data: numbers, consent, money, lawyer check ================= */
  var LIMIT = 8;
  function num(no, label, lineId, o) {
    return Object.assign({ no: no, label: label, line: lineId, source: 'Number from the provider', team: 'Skyline sales', menu: 'No menu', rings: 'Next person in turn', days: 'Every day', from: '9:00 am', to: '8:00 pm', missed: 'Missed-call alert to the team', fallback: '', agent: 'Team answers', sticky: false, record: true, notice: 'This call may be recorded to help us serve you better.', verified: true, dlt: 'Not needed for calls only', header: '', key: newKey(), status: 'Ready to connect' }, o || {});
  }
  var nums = [
    num('+91 40 4567 1200', 'Skyline sales line', 'main', { rings: 'Ravi, Sneha, then Sanjay', status: 'Active', agent: 'Follow-up caller', fallback: '+91 98480 55001' }),
    num('+91 40 4567 1201', 'Green Meadows line', 'exo', { rings: 'Sanjay, then Priya M.', team: 'Green Meadows sales', status: 'Active' }),
    num('+91 40 4567 1202', 'Lake Vista line', 'exo', { rings: 'Sneha N.', team: 'Lake Vista sales', days: 'Monday to Saturday', from: '10:00 am', to: '7:00 pm', missed: 'Voicemail, then a WhatsApp reply', status: 'Active' }),
    num('+91 40 4567 1203', 'Portal enquiries', 'exo', { to: '9:00 pm' }),
    num('+91 98480 55001', 'Ravi’s work number', 'own', { source: 'Own number with forwarding', rings: 'Ravi Kumar', days: 'Every day', status: 'Active', record: false })
  ];
  var law = { done: true, by: 'Company lawyer (sample entry)', when: '1 December 2026' };
  var money = { month: '6000', day: '500', used: 2140, today: 214, minutes: 1200 };
  function capState() { return money.used >= +money.month || money.today >= +money.day ? 'reached' : money.used >= .8 * money.month || money.today >= .8 * money.day ? 'near' : ''; }
  function capBanner() {
    var s = capState();
    return s === 'reached' ? '<div class="alert alert--red">' + ico('alert') + '<div><b>Spending limit reached. AI calls have stopped.</b> Calls ring your team. Raise the limit to start again.</div><a class="btn" href="#repvoice">Limits</a></div>' :
      s === 'near' ? '<div class="alert alert--amber">' + ico('alert') + '<div><b>You are close to the spending limit.</b> AI calls stop when it is reached.</div><a class="btn" href="#repvoice">Limits</a></div>' : '';
  }
  function numProblem(n, self) {
    var digits = String(n).replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (digits.length !== 10) return 'Enter all 10 digits of the number, with its area code.';
    if (nums.some(function (x) { return x !== self && x.no.replace(/\D/g, '').slice(-10) === digits; })) return 'This number is already added.';
    if (!self && nums.length >= LIMIT) return 'Your plan allows ' + LIMIT + ' numbers. Remove one or change the plan.';
    return '';
  }
  function events(n) { return 'https://in.velbee.example/calls/events/' + n.key; }

  /* ================= phone lines: SIP trunk or calling provider ================= */
  var CREDS = { 'Exotel': ['Account SID', 'API key', 'API token', 'Subdomain'], 'Acefone': ['Account ID', 'API token'], 'Tata Tele Smartflo': ['API token', 'Department ID'], 'Servetel': ['Client ID', 'API token'], 'MyOperator': ['Company ID', 'API key', 'Secret token'], 'Ozonetel': ['User name', 'API key'], 'TeleCMI': ['App ID', 'App secret'], 'Knowlarity': ['API key', 'Authorisation key'], 'Plivo': ['Auth ID', 'Auth token'], 'Generic call-log webhook': [] };
  var PROVIDERS = Object.keys(CREDS);
  function dialable(x) { return x.kind === 'sip' || x.provider !== 'Generic call-log webhook'; }
  function line(o) {
    return Object.assign({ id: '', name: '', kind: 'sip', state: 'ready', provider: 'Exotel', creds: {}, server: '', port: '5061', transport: 'TLS', auth: 'Username and password',
      user: '', password: '', ips: '', srtp: true, callerId: '', channels: '5', codec: 'G.711 A-law', dtmf: 'RFC 2833', record: true,
      notice: 'This call may be recorded to help us serve you better.', fallback: '', inbound: 'AI voice agent, then the team', sticky: false, map: {},
      hook: { from: 'from', to: 'to', status: 'status', dur: 'duration', rec: 'recording_url', id: 'call_id' }, payload: '{"call_id":"c-1001","from":"+919848012345","to":"+914045671203","status":"answered","duration":125,"recording_url":"https://files.provider.example/c-1001.mp3"}',
      hookRow: null, reason: '', checks: null, log: [], was: null }, o);
  }
  var lines = [
    line({ id: 'main', name: 'Office SIP trunk', log: [['11 Dec, 6:02 pm', 'Sneha N.', 'Recording notice changed'], ['4 Dec, 11:20 am', 'Ravi Kumar', 'Number +91 40 4567 1200 added'], ['4 Dec, 11:05 am', 'Ravi Kumar', 'Line added']] }),
    line({ id: 'exo', name: 'Sales line on Exotel', kind: 'api', log: [['9 Dec, 10:15 am', 'Ravi Kumar', 'Number +91 40 4567 1203 added'], ['28 Nov, 4:40 pm', 'Ravi Kumar', 'Line added']] }),
    line({ id: 'own', name: 'Team mobiles', kind: 'api', provider: 'Generic call-log webhook', log: [['28 Nov, 5:00 pm', 'Ravi Kumar', 'Line added']] })
  ];
  function logLine(x, what) { if (x) x.log.unshift(['13 Dec, just now', 'Ravi Kumar', what]); }
  /* what a person sees change on a line, compared with the last save; secrets are named, never shown */
  var LOGGED = [['name', 'Name'], ['kind', 'Connection type'], ['provider', 'Provider'], ['server', 'SIP server'], ['port', 'Port'], ['transport', 'Transport'], ['auth', 'Sign-in method'], ['user', 'SIP username'], ['password', 'SIP password'], ['ips', 'Allowed IP addresses'], ['callerId', 'Number buyers see'], ['channels', 'Calls at the same time'], ['codec', 'Audio format'], ['dtmf', 'Keypad tones'], ['srtp', 'Audio encryption'], ['inbound', 'Who answers incoming calls'], ['fallback', 'Fallback phone'], ['sticky', 'Same person for repeat callers'], ['record', 'Call recording'], ['notice', 'Recording notice'], ['creds', 'Provider keys'], ['map', 'Team mapping']];
  function snapshot(x) { var o = {}; LOGGED.forEach(function (f) { o[f[0]] = JSON.stringify(x[f[0]]); }); return o; }
  function changes(x) { var was = x.was || snapshot(line({ id: x.id })); return LOGGED.filter(function (f) { return was[f[0]] !== JSON.stringify(x[f[0]]); }).map(function (f) { return f[1]; }); }
  lines.forEach(function (x) { x.was = snapshot(x); });
  function dropNumber(n) {
    logLine(lineOf(n), 'Number ' + n.no + ' removed');
    nums.splice(nums.indexOf(n), 1);
    agents.forEach(function (a) { if (a.number === n.no) a.number = 'Choose a number'; });
    drawList(); drawAgent();
  }
  var STATE = { ready: ['Ready to connect', 'line'], testing: ['Testing', 'blue'], waiting: ['Waiting for first call', 'amber'], connected: ['Connected', 'green'], attention: ['Needs attention', 'red'] };
  var lineOf = function (n) { return lines.filter(function (l) { return l.id === n.line; })[0]; };
  function agentNames() { return ['Team answers'].concat(agents.map(function (a) { return a.name; })); }

  /* a simulated call: ringing, in progress, ended */
  function testCall(to, who) {
    var timers = [];
    modal({ title: 'Test call', noCancel: function () { return true; }, s: { stage: 0, lines: 1 }, yes: function (s) { return s.stage < 2 ? 'End call' : ''; },
      body: function (s) {
        var talk = ['Namaste, I am an AI assistant calling from Sunrise Developers. This call may be recorded.', 'Yes, tell me.', 'Which home size are you looking for?', '3 BHK, around one crore.'];
        return '<div class="banner">' + ico('phone') + '<span><b>' + ['Ringing', 'In progress', 'Call ended'][s.stage] + '.</b> ' + esc(to) + '</span></div>' +
          (s.stage ? '<div class="stack ed-talk">' + talk.slice(0, s.lines).map(function (t, i) { return '<div class="bubble' + (i % 2 ? '' : ' bubble--out') + '">' + esc(t) + '<span class="by">' + (i % 2 ? 'You' : who || 'Agent') + '</span></div>'; }).join('') + '</div>' : '') +
          (s.stage === 2 ? facts([['Reply delay', 'Not measured in the prototype. Aim: about 1 second.'], ['Transcript lines', String(s.lines)]]) : '') + '<p class="xs muted">Simulated call. No phone rings.</p>';
      },
      onYes: function (s) { if (s.stage < 2) { timers.forEach(clearTimeout); s.stage = 2; drawModal(); return false; } } });
    var mine = M;
    [[900, function (s) { s.stage = 1; }], [1800, function (s) { s.lines = 2; }], [2700, function (s) { s.lines = 3; }], [3600, function (s) { s.lines = 4; }]].forEach(function (step) {
      timers.push(setTimeout(function () { if (M === mine && mbox.open && M.s.stage < 2) { step[1](M.s); drawModal(); } }, step[0]));
    });
  }

  function verify(n, done) {
    modal({ title: 'Verify that you own this number', s: { how: 'A call to the number', code: '', sent: false }, yes: function (s) { return s.sent ? 'Verify' : 'Start'; },
      body: function (s) { return '<p><b>' + esc(n.no) + '</b></p>' + grid(sel('how', ['A call to the number', 'A letter from your provider'], s.how, 'How to check') + (s.sent ? inp('code', s.code, s.how === 'A call to the number' ? 'Code read out in the call' : 'Reference number on the letter', ' inputmode="numeric"') : '')) + note('Sample check. No call is made.'); },
      onYes: function (s) { if (!s.sent) { s.sent = true; drawModal(); return false; } if (!/^\d{4,}$/.test(s.code.trim())) return 'Enter the code, at least 4 digits.'; n.verified = true; done(); say(n.no + ' is verified (sample).'); } });
  }

  var lineRoot = byId('line-root');
  var drawLines = function () {};
  if (lineRoot) (function () {
    var at = 0, tab = 'connect', err = '', newNo = { newNo: '', newLabel: '', testNo: '' };
    var L = function () { return lines[at]; };
    var TABS = [['connect', 'Connection'], ['numbers', 'Numbers'], ['calls', 'Calls and recording'], ['team', 'Team mapping'], ['test', 'Test'], ['history', 'History']];
    var mine = function (x) { return nums.filter(function (n) { return n.line === x.id; }); };
    function list() {
      return '<div class="card card--pad0">' + table(['Phone line', 'Type', 'Numbers', 'Click to call', 'Status'], lines.map(function (x, i) {
        return '<tr' + (i === at ? ' class="is-selected"' : '') + '><td>' + btn('pick', x.name || 'New phone line', '', 'btn--ghost', i) + '</td><td>' + (x.kind === 'sip' ? 'Your SIP trunk' : esc(x.provider)) + '</td><td>' + mine(x).length + '</td><td>' + (dialable(x) ? 'Yes' : 'No') + '</td><td>' + tag(STATE[x.state][0], STATE[x.state][1]) + '</td></tr>';
      }).join('')) + '</div>';
    }
    function connect(x) {
      var head = '<div class="stack"><span class="label">How do you want to connect?</span>' +
        [['sip', 'My own SIP trunk', 'From your telecom company or PBX. A SIP trunk is a phone line over the internet.'], ['api', 'A calling provider account', 'Exotel, Smartflo, MyOperator and others']].map(function (o) {
          return '<label class="check"><input type="radio" name="kind" value="' + o[0] + '"' + (x.kind === o[0] ? ' checked' : '') + '><span><b>' + o[1] + '</b><br><span class="muted">' + o[2] + '</span></span></label>';
        }).join('') + '</div>' + grid(inp('name', x.name, 'Name for this line', ' placeholder="For example: Office trunk"'));
      if (x.kind === 'sip') {
        return head + '<h4>Details from your SIP provider</h4>' + grid(
          inp('server', x.server, 'SIP server address', ' placeholder="sip.provider.in"') +
          inp('port', x.port, 'Port', ' inputmode="numeric"', 'Usually 5061 with TLS, 5060 with TCP or UDP') +
          sel('transport', ['TLS', 'TCP', 'UDP'], x.transport, 'Transport') +
          sel('auth', ['Username and password', 'IP address only'], x.auth, 'How they check it is you') +
          (x.auth === 'IP address only' ? inp('ips', x.ips, 'Their IP addresses', ' placeholder="Separate with a comma"') : inp('user', x.user, 'SIP username', '') + inp('password', x.password, 'SIP password', ' type="password"', 'Kept as a secret. It is never shown again.')) +
          inp('callerId', x.callerId, 'Number buyers see', ' type="tel" placeholder="+91 40 4567 1200"') +
          inp('channels', x.channels, 'Calls at the same time', ' inputmode="numeric"', 'As many as your provider allows') +
          sel('codec', ['G.711 A-law', 'G.711 u-law', 'G.722', 'Opus'], x.codec, 'Audio format') +
          sel('dtmf', ['RFC 2833', 'SIP INFO', 'In the audio'], x.dtmf, 'Keypad tones')) +
          (x.transport === 'TLS' ? check('srtp', x.srtp, 'Encrypt the call audio (SRTP)') : note('Without TLS the call details travel unencrypted. Use TLS if your provider offers it.', true)) +
          '<h4>Give these to your SIP provider</h4>' + grid(copyRow('VelBEE SIP address', 'sip.velbee.example') + copyRow('VelBEE IP address to allow', '203.0.113.10', 'Sample values. The real ones appear after the server is set up.'));
      }
      return head + grid(sel('provider', PROVIDERS, x.provider, 'Provider') + CREDS[x.provider].map(function (c, i) { return inp('cred' + i, x.creds[x.provider + i] || '', c, /key|token|secret/i.test(c) ? ' type="password"' : ''); }).join('')) +
        (x.provider === 'Generic call-log webhook' ? note('Any phone system that can send a web request can log calls here. Click to call is not available with this.') : '') +
        note('VelBEE never asks for your provider login password.');
    }
    function numbers(x) {
      var list = mine(x);
      return '<p class="muted">Bring the numbers you already own. Each number can have its own agent. ' + nums.length + ' of ' + LIMIT + ' used in your plan.</p>' +
        (list.length ? table(['Number', 'Label', 'Answered by', 'Ownership', 'Events address', '<span class="visually-hidden">Actions</span>'], list.map(function (n, i) {
          return '<tr data-n="' + i + '"><td><b>' + esc(n.no) + '</b></td><td>' + esc(n.label) + '</td><td>' + U.select('use', agentNames(), n.agent, 'Answered by') + '</td><td>' + (n.verified ? tag('Verified', 'green') : btn('verify', 'Verify', '', '', i)) + '</td><td><div class="row">' + btn('copy:' + events(n), 'Copy', 'copy') + btn('newkey', 'New key', 'refresh', '', i) + '</div></td><td>' + delBtn('dropno', i, 'Remove ' + n.no) + '</td></tr>';
        }).join('')) : '<div class="state">' + ico('phone') + '<b>No numbers yet</b><p>Add a number your provider gave you.</p></div>') +
        grid(inp('newNo', newNo.newNo, 'Number', ' type="tel" placeholder="+91 40 4567 1204"') + inp('newLabel', newNo.newLabel, 'Label', ' placeholder="For example: Hoarding number"')) +
        '<div class="row">' + btn('addno', 'Add number', 'plus') + '<a class="btn" href="#numbers">All number settings</a></div>';
    }
    function calls(x) {
      return grid(sel('inbound', ['AI voice agent, then the team', 'Team first, AI if nobody answers', 'Team only', 'AI voice agent only'], x.inbound, 'Who answers incoming calls') +
        inp('fallback', x.fallback, 'If the line or the AI fails, ring this phone', ' type="tel" placeholder="+91 98480 55001"', 'A person’s phone, so no buyer is lost')) +
        '<ul class="rows">' + sw('sticky', x.sticky, 'Same person for repeat callers', 'Off: repeat callers reach the default number') + '</ul>' +
        (x.sticky ? grid(copyRow('Lookup address for your provider', 'https://in.velbee.example/calls/owner/' + x.id + '-7c21', 'It returns the lead owner’s number.')) : '') +
        check('record', x.record, 'Record calls') + (x.record ? grid(area('notice', x.notice, 'Recording notice, spoken at the start', 2)) : note('Calls are not recorded, so there are no transcripts or summaries.'));
    }
    function team(x) {
      var head = '<p class="muted">Match each person to their agent ID at ' + esc(x.kind === 'sip' ? 'your phone system' : x.provider) + ', so calls show who answered.</p>' + table(['Team member', 'Agent ID or extension'], TEAM.map(function (n, i) { return '<tr><td><b>' + n + '</b></td><td>' + U.input('map' + i, x.map[i] || '', 'Agent ID for ' + n, ' placeholder="For example: 10' + (i + 1) + '"') + '</td></tr>'; }).join(''));
      if (x.provider !== 'Generic call-log webhook' || x.kind === 'sip') return head;
      var F = [['from', 'Caller number'], ['to', 'Number called'], ['status', 'Call status'], ['dur', 'Duration in seconds'], ['rec', 'Recording link'], ['id', 'Call ID']];
      return head + '<h4>Webhook field names</h4>' + grid(F.map(function (f) { return inp('hook_' + f[0], x.hook[f[0]], f[1]); }).join('')) + grid(area('payload', x.payload, 'Sample data your system sends', 5)) + '<div class="row">' + btn('tryhook', 'Test with this sample', 'play') + '</div>' +
        (x.hookRow ? facts(F.map(function (f) { return [f[1], x.hookRow[f[0]]]; })) : '');
    }
    function test(x) {
      return '<p class="muted">Check the line before you use it.</p>' + (x.reason ? '<div class="alert alert--red">' + ico('alert') + '<div><b>Needs attention.</b> ' + esc(x.reason) + '</div></div>' : '') +
        grid(inp('testNo', newNo.testNo, 'Ring this phone for the test', ' type="tel" placeholder="Your mobile number"')) +
        '<div class="row">' + btn('runtest', 'Run the checks', 'check', 'btn--primary') + (x.kind === 'sip' ? btn('register', 'Test registration', 'refresh') : '') + btn('testcall', 'Make a test call', 'phone') + '</div>' +
        facts([['Reply delay on a real test call', 'Not measured yet. It is recorded on the first real test call.']]) +
        (x.checks ? '<ul class="rows">' + x.checks.map(function (c) { return '<li><span class="tile">' + ico('clock') + '</span><div class="grow"><b>' + c + '</b><span>Runs in the real product</span></div>' + tag('Not run here') + '</li>'; }).join('') + '</ul>' + note('The prototype cannot reach a phone network. The line stays not connected until a real call has worked.') : '');
    }
    function history(x) {
      return facts([['Status', STATE[x.state][0]], ['Last call', 'No calls yet'], ['Calls this month', '0']]) +
        '<h4>Changes to this line</h4>' + (x.log.length ? table(['When', 'Who', 'What changed'], x.log.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td class="is-long">' + esc(r[2]) + '</td></tr>'; }).join('')) : '<p class="muted">No changes yet. Saving, testing and number changes are listed here.</p>') +
        (x.state !== 'ready' ? '<div class="row">' + btn('disconnect', 'Disconnect', '', 'btn--danger') + '</div>' : '');
    }
    function render() {
      if (!lines.length) { lineRoot.innerHTML = '<div class="card"><div class="state">' + ico('phone') + '<b>No phone lines</b><p>Press Add phone line to connect a SIP trunk or a calling provider.</p></div></div>'; return; }
      if (at >= lines.length) at = 0;
      var x = L(), body = { connect: connect, numbers: numbers, calls: calls, team: team, test: test, history: history }[tab](x);
      lineRoot.innerHTML = list() + card(x.name || 'New phone line', tabs(TABS, tab, 'Phone line settings') + error(err) + body +
        '<div class="row row--between conn-foot"><button type="button" class="btn btn--danger" data-act="dropline" data-perm="delete">' + ico('trash') + 'Delete line</button>' + (tab === 'test' && /ready|attention/.test(x.state) ? btn('turnon', 'Turn on', '', 'btn--primary') : tab !== 'history' && tab !== 'test' ? btn('save', 'Save', '', 'btn--primary') : '<span></span>') + '</div>', tag(STATE[x.state][0], STATE[x.state][1]), 't-gap');
      U.enhance(lineRoot);
    }
    drawLines = render;
    function problem(x) {
      if (!x.name.trim()) return 'Enter a name for this line.';
      if (x.kind === 'sip') {
        if (!/^[a-z0-9.-]+\.[a-z]{2,}$|^\d{1,3}(\.\d{1,3}){3}$/i.test(x.server.trim())) return 'Enter the SIP server address your provider gave you, such as sip.provider.in';
        if (!/^\d+$/.test(x.port) || +x.port < 1 || +x.port > 65535) return 'Enter a port number between 1 and 65535.';
        if (x.auth === 'IP address only' ? !x.ips.trim() : !x.user.trim() || !x.password) return x.auth === 'IP address only' ? 'Enter your provider’s IP addresses.' : 'Enter the SIP username and password.';
        if (!phoneOk(x.callerId)) return 'Enter the number buyers will see, with the country code.';
        if (!/^\d+$/.test(x.channels) || +x.channels < 1) return 'Enter how many calls can run at the same time.';
      } else if (CREDS[x.provider].some(function (c, i) { return !(x.creds[x.provider + i] || '').trim(); })) return 'Fill in every field from ' + x.provider + ': ' + CREDS[x.provider].join(', ') + '.';
      return '';
    }
    wire(lineRoot, function (el) {
      var x = L(), n = el.name;
      if (n in newNo) newNo[n] = el.value;
      else if (/^cred\d/.test(n)) x.creds[x.provider + n.slice(4)] = el.value;
      else if (/^map\d/.test(n)) x.map[n.slice(3)] = el.value;
      else if (/^hook_/.test(n)) { x.hook[n.slice(5)] = el.value; x.hookRow = null; }
      else x[n] = el.value;
    }, function (el) {
      var x = L();
      if (!el.name) return;
      if (el.name === 'use') { var n = mine(x)[el.closest('tr').dataset.n]; n.agent = el.value; logLine(x, n.no + ' is now answered by ' + el.value); drawNums(); say('Number updated.'); }
      else { x[el.name] = val(el); err = ''; setTimeout(render, 0); }
    }, function (t) {
      var x = L(), i = +t.dataset.i, act = t.dataset.act || '';
      if (t.dataset.tab) { tab = t.dataset.tab; err = ''; render(); }
      else if (act === 'pick') { at = i; tab = 'connect'; err = ''; render(); }
      else if (act === 'save') {
        err = tab === 'connect' ? problem(x) : tab === 'calls' && x.fallback && !phoneOk(x.fallback) ? 'Enter the fallback phone with 10 digits or the country code.' : '';
        if (!err) { var what = changes(x); if (what.length) logLine(x, 'Changed: ' + what.join(', ')); x.was = snapshot(x); say(what.length ? 'Saved.' : 'Nothing to save.'); if (tab === 'connect') tab = 'numbers'; }
        render();
      }
      else if (act === 'dropline') {
        var held_ = mine(x).length;
        U.ask('Delete ' + (x.name || 'this phone line') + '?', (held_ ? 'Its ' + held_ + (held_ > 1 ? ' numbers are' : ' number is') + ' removed too, and calls to ' + (held_ > 1 ? 'them' : 'it') + ' stop reaching VelBEE. ' : 'It has no numbers. ') + 'Past calls stay on the leads.', 'Delete line', function () {
          mine(x).forEach(function (n) { dropNumber(n); }); lines.splice(lines.indexOf(x), 1); at = 0; tab = 'connect'; err = ''; render(); drawNums(); drawList(); say((x.name || 'Phone line') + ' deleted.');
        });
      }
      else if (act === 'addno') {
        err = numProblem(newNo.newNo || '');
        if (!err) { nums.push(num(newNo.newNo.trim(), newNo.newLabel || 'No label', x.id, { verified: false, source: x.kind === 'sip' ? 'Your SIP trunk' : 'Number from the provider' })); logLine(x, 'Number ' + newNo.newNo.trim() + ' added'); newNo.newNo = newNo.newLabel = ''; say('Number added. Verify that you own it.'); }
        render(); drawNums();
      }
      else if (act === 'verify') { var vn = mine(x)[i]; verify(vn, function () { logLine(x, vn.no + ' verified'); render(); drawNums(); }); }
      else if (act === 'newkey') U.ask('Make a new key?', 'The old events address stops working. Paste the new one in the provider panel.', 'Make new key', function () { var k = mine(x)[i]; k.key = newKey(); logLine(x, 'New events key for ' + k.no); render(); say('New key made.'); });
      else if (act === 'dropno') { var gone = mine(x)[i]; U.ask('Remove ' + gone.no + '?', 'Calls to it stop reaching VelBEE. Past calls stay on the leads.', 'Remove number', function () { dropNumber(gone); render(); drawNums(); say(gone.no + ' removed.'); }); }
      else if (act === 'tryhook') {
        var o; err = '';
        try { o = JSON.parse(x.payload); } catch (e) { err = 'The sample is not valid JSON. Check the brackets and quotes.'; }
        if (o) { var miss = Object.keys(x.hook).filter(function (k) { return o[x.hook[k]] === undefined; }); if (miss.length) err = 'The sample has no field called “' + x.hook[miss[0]] + '”. Change the field name or the sample.'; else { x.hookRow = {}; Object.keys(x.hook).forEach(function (k) { x.hookRow[k] = String(o[x.hook[k]]); }); say('The sample reads correctly. Nothing was logged.'); } }
        if (err) x.hookRow = null; render();
      }
      else if (act === 'runtest') { err = problem(x) || (!phoneOk(newNo.testNo) ? 'Enter the mobile number to ring for the test.' : ''); x.checks = err ? null : ['Line signs in with the provider', 'Test call to your phone', 'Incoming call reaches VelBEE', 'Sound is clear both ways']; render(); }
      else if (act === 'register') {
        err = problem(x); if (err) return render();
        x.state = 'testing'; x.reason = ''; render();
        setTimeout(function () { x.state = 'attention'; x.reason = 'No answer from ' + x.server + '. Check the server address, port and transport. (The prototype cannot reach a real server.)'; logLine(x, 'Registration test failed: no answer'); render(); }, 1200);
      }
      else if (act === 'testcall') { err = problem(x) || (!phoneOk(newNo.testNo) ? 'Enter the mobile number to ring for the test.' : ''); render(); if (!err) testCall(newNo.testNo); }
      else if (act === 'turnon') { err = problem(x) || (!mine(x).length ? 'Add at least one number first.' : ''); if (!err) { x.state = 'waiting'; x.reason = ''; logLine(x, 'Line turned on'); say('Line is on. It shows Connected after the first real call.'); } render(); }
      else if (act === 'disconnect') U.ask('Disconnect this line?', 'No calls are made or received on it until you connect it again.', 'Disconnect', function () { x.state = 'ready'; logLine(x, 'Line disconnected'); render(); });
    });
    on('line-new', function () { var fresh = line({ id: 'l' + Date.now(), name: '' }); logLine(fresh, 'Line added'); fresh.was = snapshot(fresh); lines.push(fresh); at = lines.length - 1; tab = 'connect'; err = ''; render(); $('[name="name"]', lineRoot).focus(); });
  })();

  /* ================= phone numbers screen ================= */
  var numRoot = byId('numbers-root');
  function drawNums() {
    if (!numRoot) return;
    numRoot.innerHTML = '<div class="alert alert--amber">' + ico('alert') + '<div><b>Calling is ready to connect.</b> Numbers below are samples until a phone line is connected.</div><a class="btn" href="#phoneline">Connect a phone line</a></div>' +
      '<div class="card card--pad0">' + table(['Number', 'Label', 'Rings', 'AI agent', 'Hours', 'Status', '<span class="visually-hidden">Actions</span>'], nums.map(function (n, i) {
        return '<tr><td><b>' + esc(n.no) + '</b></td><td>' + esc(n.label) + '</td><td>' + esc(n.rings) + '</td><td>' + esc(ai() ? n.agent : 'Team answers') + '</td><td>' + esc(n.from + ' to ' + n.to + ', ' + n.days) + '</td><td>' + (!n.verified ? tag('Not verified', 'amber') : tag(n.status, n.status === 'Active' ? 'green' : 'line')) + '</td><td><div class="row">' + btn('edit', 'Edit', '', '', i) + delBtn('drop', i, 'Remove ' + n.no) + '</div></td></tr>';
      }).join('') || '<tr><td colspan="7">No numbers. Choose Add number.</td></tr>') + '<div class="table-foot"><span>' + nums.length + ' of ' + LIMIT + ' numbers in your plan</span></div></div>';
  }
  function editNumber(n) {
    if (!lines.length) return say('Add a phone line first.');
    var s =Object.assign({}, n || num('', '', 'exo', { verified: false }));
    s.lineName = (lineOf(s) || lines[0]).name;
    modal({ title: n ? 'Phone number' : 'Add a number', s: s, yes: 'Save number',
      body: function (s) {
        return grid(sel('source', ['Number from the provider', 'Your SIP trunk', 'Own number with forwarding'], s.source, 'Where the number comes from') + sel('lineName', lines.filter(function (l) { return l.name; }).map(function (l) { return l.name; }), s.lineName, 'Connected through') +
          inp('no', s.no, 'Number', ' type="tel" placeholder="+91 40 4567 1204"') + inp('label', s.label, 'Label', ' placeholder="For example: Hoarding number"') +
          sel('team', ['Skyline sales', 'Green Meadows sales', 'Lake Vista sales'], s.team, 'Team') + sel('menu', ['No menu', 'Press 1 sales, 2 site visits, 3 payments'], s.menu, 'Phone menu') +
          sel('rings', ['Next person in turn', 'Ravi, Sneha, then Sanjay', 'Sanjay, then Priya M.', 'Ravi Kumar', 'Sneha N.'], s.rings, 'Rings') + sel('agent', agentNames(), s.agent, 'AI agent on this number') +
          sel('days', ['Every day', 'Monday to Saturday', 'Monday to Friday'], s.days, 'Days') + sel('from', ['9:00 am', '10:00 am'], s.from, 'From') + sel('to', ['6:00 pm', '7:00 pm', '8:00 pm', '9:00 pm'], s.to, 'Until') +
          sel('missed', ['Missed-call alert to the team', 'Voicemail, then a WhatsApp reply', 'Nothing'], s.missed, 'If no one answers') + inp('fallback', s.fallback, 'Fallback phone', ' type="tel" placeholder="+91 98480 55001"', 'Rings if the line or the AI fails') +
          sel('dlt', ['Not needed for calls only', 'Registered', 'Registration in progress', 'Not registered'], s.dlt, 'DLT or TRAI registration', 'Needed where the rules require it') + (s.dlt === 'Registered' ? inp('header', s.header, 'Registered header', ' placeholder="SUNRSE"') : '')) +
          '<ul class="rows">' + sw('sticky', s.sticky, 'Same person for repeat callers', 'Off returns the default number') + sw('record', s.record, 'Record calls', 'The caller is told first') + '</ul>' + (s.record ? grid(area('notice', s.notice, 'Recording notice', 2)) : '') +
          (n ? grid(copyRow('Events address with this number’s key', events(n))) + facts([['Status', n.status], ['Ownership', n.verified ? 'Verified' : 'Not verified'], ['Last call', n.status === 'Active' ? 'Today, 10:12 am' : 'No calls yet']]) + '<div class="row">' + btn('newkey', 'New key', 'refresh') + (n.verified ? '' : btn('verify', 'Verify ownership', 'shield')) + '</div>' : note('After saving, verify that you own the number.'));
      },
      on: function (t) {
        var a = t.dataset.act;
        if (a === 'newkey') { n.key = newKey(); drawModal(); say('New key made. The old address stops working.'); }
        else if (a === 'verify') verify(n, function () { drawNums(); drawLines(); });
      },
      onYes: function (s) {
        var problem = numProblem(s.no, n) || (!s.label.trim() ? 'Give the number a label, such as Hoarding number.' : '') || (s.fallback && !phoneOk(s.fallback) ? 'Enter the fallback phone with 10 digits.' : '') || (s.record && !s.notice.trim() ? 'Write the recording notice, or switch recording off.' : '') || (s.dlt === 'Registered' && !s.header.trim() ? 'Enter the registered header.' : '');
        if (problem) return problem;
        s.line = lines.filter(function (l) { return l.name === s.lineName; })[0].id; delete s.lineName;
        var edited = n && [['no', 'number'], ['label', 'label'], ['line', 'line'], ['team', 'team'], ['rings', 'ringing'], ['agent', 'agent'], ['days', 'days'], ['from', 'opening time'], ['to', 'closing time'], ['record', 'recording'], ['fallback', 'fallback phone'], ['missed', 'missed calls'], ['menu', 'phone menu']].filter(function (f) { return n[f[0]] !== s[f[0]]; }).map(function (f) { return f[1]; });
        if (n) Object.assign(n, s, { key: n.key, verified: n.verified && n.no === s.no }); else nums.push(s);
        if (!n) logLine(lineOf(s), 'Number ' + s.no + ' added'); else if (edited.length) logLine(lineOf(n), n.no + ' changed: ' + edited.join(', '));
        drawNums(); drawLines(); say('Number saved.');
      } });
  }
  if (numRoot) {
    wire(numRoot, null, null, function (t) {
      var i = +t.dataset.i;
      if (t.dataset.act === 'edit') editNumber(nums[i]);
      else if (t.dataset.act === 'drop') { var gone = nums[i]; U.ask('Remove ' + gone.no + '?', 'Calls to it stop reaching VelBEE. Past calls stay on the leads.', 'Remove number', function () { dropNumber(gone); drawNums(); drawLines(); say(gone.no + ' removed.'); }); }
    });
    on('num-new', function () { editNumber(null); });
  }

  /* ================= call log, one call, dialling ================= */
  function call(id, who, when, day, dir, number, by, dur, outcome, rec, o) { return Object.assign({ id: id, who: who, when: when, day: day, dir: dir, number: number, by: by, dur: dur, outcome: outcome, rec: rec, consent: rec === 'ok', ai: false, notes: '' }, o || {}); }
  var calls = [
    call(1, 'Priya Sharma', '10:12 am', 'Today', 'In', 'Skyline sales line', 'Ravi Kumar', '4:05', 'Wants a visit', 'ok', { notes: 'Wants east facing, above the 10th floor. Loan is pre-approved. Coming Saturday with her husband.',
      talk: [['Priya', 'Hello, I saw Skyline Towers on 99acres. Is the 3 BHK still open?'], ['Ravi', 'Yes, we have east-facing 3 BHK homes on floors 12 and 14.'], ['Priya', 'What is the price for the 12th floor?'], ['Ravi', '₹1.05 Cr for 1,650 sq ft. I will send the cost sheet on WhatsApp.'], ['Priya', 'Can we come and see it this Saturday?'], ['Ravi', 'Yes. I can book 3:30 pm for you.']],
      summary: 'Asked about an east-facing 3 BHK at Skyline Towers. Price for the 12th floor was given. Wants to see it on Saturday.', next: 'Book the visit for Saturday, 3:30 pm and send the cost sheet.',
      fields: [['Home type', 'Not set', '3 BHK'], ['Facing', 'Not set', 'East'], ['Budget', '₹95 L', '₹95 L to 1.1 Cr'], ['Loan', 'Not set', 'Pre-approved']] }),
    call(2, 'Rahul Verma', '10:02 am', 'Today', 'Missed', 'Green Meadows line', 'No one', '0:00', 'Called back at 10:12', 'none'),
    call(3, 'Arjun Reddy', '9:48 am', 'Today', 'Out', 'Ravi’s work number', 'Ravi Kumar', '2:31', 'Price sent', 'ok', { consent: false }),
    call(4, 'Neha Kapoor', '9:30 am', 'Today', 'Missed', 'Green Meadows line', 'No one', '0:00', 'Not called back yet', 'none'),
    call(5, 'Meera Rao', '9:14 am', 'Today', 'Out', 'Skyline sales line', 'Sneha N.', '6:48', 'Visit confirmed', 'expired', { consent: true }),
    call(6, 'Amit Mehta', '6:40 pm', 'Yesterday', 'In', 'Green Meadows line', 'AI voice agent', '1:52', 'Took details, handed to Sanjay', 'ok', { ai: true, score: 82, cost: { phone: 1.6, stt: 1.1, tts: 2.2, model: 1.4 },
      talk: [['Agent', 'Namaste, I am an AI assistant of Sunrise Developers. This call may be recorded. How can I help you?'], ['Amit', 'I want a ready 2 BHK in Kondapur.'], ['Agent', 'We have ready 2 BHK homes at Green Meadows. What budget do you have in mind?'], ['Amit', 'Around eighty lakh. Can you reduce the price?'], ['Agent', 'Our sales manager decides on prices. I will ask him to call you.']],
      summary: 'Looking for a ready 2 BHK in Kondapur near ₹80 L. Asked for a lower price, so it was handed to a person.', next: 'Sanjay calls him back about the price today.', fields: [['Home type', 'Not set', '2 BHK'], ['Location', 'Not set', 'Kondapur'], ['Budget', 'Not set', '₹80 L']] }),
    call(7, 'Sana Joshi', '5:05 pm', 'Yesterday', 'Out', 'Sanjay’s work number', 'Sanjay Rao', '3:20', 'Asked for loan help', 'none'),
    call(8, 'Kiran Tiwari', '4:15 pm', 'Yesterday', 'Out', 'Lake Vista line', 'Sneha N.', '0:22', 'No answer', 'none'),
    call(9, 'Meera Rao', '4:10 pm', 'Yesterday', 'Out', 'Skyline sales line', 'AI voice agent', '1:18', 'Visit confirmed', 'ok', { ai: true, score: 91, cost: { phone: 1.2, stt: 0.9, tts: 1.9, model: 1.1 },
      talk: [['Agent', 'Namaste, I am an AI assistant of Sunrise Developers. This call may be recorded. I am calling to confirm your visit on Saturday at 11 am.'], ['Meera', 'Yes, we are coming. Is there parking for visitors?'], ['Agent', 'Yes, visitors can park at the site office.'], ['Meera', 'Good. And the flat comes with a car park?'], ['Agent', 'Each home comes with one covered car park.'], ['Meera', 'Okay, see you on Saturday.']],
      summary: 'Confirmed her visit on Saturday at 11 am and asked about visitor and home parking. Both answered from company knowledge.', next: 'Sneha meets her on Saturday at 11 am.', fields: [['Visit', 'Not confirmed', 'Saturday, 11 am']] }),
    call(10, 'Arjun Reddy', '11:30 am', 'Yesterday', 'Out', 'Skyline sales line', 'AI voice agent', '0:44', 'Call back later', 'ok', { ai: true, score: 74, cost: { phone: 0.7, stt: 0.6, tts: 1.6, model: 0.9 },
      talk: [['Agent', 'Namaste, I am an AI assistant of Sunrise Developers. This call may be recorded. I am calling about your enquiry. Is this a good time?'], ['Arjun', 'I am driving right now. Can you call on Monday evening?'], ['Agent', 'Of course. I will arrange a call on Monday at 6 pm. Drive safely.'], ['Arjun', 'Thank you.']],
      summary: 'He was driving and asked to be called on Monday evening.', next: 'Call him on Monday at 6 pm.', fields: [['Best time to call', 'Not set', 'Evenings']] })
  ];
  function byCall(id) { return calls.filter(function (c) { return c.id === id; })[0]; }
  function at30(dur) { var p = dur.split(':'), s = Math.round((+p[0] * 60 + +p[1]) * .3); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  var held = [
    { no: '+91 90304 11872', when: 'Today, 10:20 am', why: 'Number is not on any lead', number: 'Portal enquiries' },
    { no: '+91 81234 90017', when: 'Today, 8:55 am', why: 'Came in outside hours', number: 'Green Meadows line' }
  ];
  var deletions = [['11 Dec, 5:30 pm', 'Recording of a call on 2 Sep', 'Kept for the set time']];
  var cf = { tab: 'all', chip: 'All', day: 'Today', q: '' }, curCall = 1;
  var callsRoot = byId('calls-root'), callRoot = byId('call-root');
  var DIR = { In: 'blue', Out: 'teal', Missed: 'red' };
  function initials(n) { return n.split(' ').map(function (x) { return x[0]; }).join('').slice(0, 2).toUpperCase(); }
  /* an agent sees their own calls and calls with their own leads */
  function isAgent() { return !!window.vbState && window.vbState.role() === 'agent'; }
  function ownCall(c) { return !isAgent() || c.by === 'Sanjay Rao' || (!!window.vbCrm && window.vbCrm.owns(c.who)); }
  function callsHead() {
    var sub = $('#v-calls .app-bar .muted'); if (!sub) return;
    var mine = calls.filter(ownCall), missed = mine.filter(function (c) { return c.dir === 'Missed'; }).length;
    sub.textContent = isAgent() ? 'Your calls: ' + mine.length + ' in the last 7 days, ' + missed + ' missed' : '38 calls today, 4 missed';
  }
  function listed() {
    var q = cf.q.toLowerCase();
    return calls.filter(function (c) { return ownCall(c) && (cf.day === 'Last 7 days' || c.day === cf.day) && (cf.chip === 'All' || (cf.chip === 'Missed' ? c.dir === 'Missed' : c.rec === 'ok')) && c.who.toLowerCase().indexOf(q) > -1; });
  }
  function drawCalls() {
    if (!callsRoot) return;
    var rows = listed(), held_ = isAgent() ? [] : held;
    if (isAgent()) cf.tab = 'all';
    callsHead();
    var body = cf.tab === 'held' ?
      '<div class="card card--pad0">' + table(['Number', 'When', 'Came in on', 'Why it is held', '<span class="visually-hidden">Actions</span>'], held.map(function (h, i) { return '<tr><td><b>' + esc(h.no) + '</b></td><td>' + esc(h.when) + '</td><td>' + esc(h.number) + '</td><td>' + esc(h.why) + '</td><td><div class="row">' + btn('release', 'Release', '', '', i) + btn('assign', 'Assign', 'users', '', i) + btn('hcall', 'Call back', 'phone', '', i) + '</div></td></tr>'; }).join('') || '<tr><td colspan="5">No held calls.</td></tr>') + '<div class="table-foot"><span>' + held.length + ' held</span><span class="muted">Calls that no lead or person could take wait here. Release sends one to the call log.</span></div></div>' :
      '<div class="card card--pad0"><div class="toolbar"><div class="input-wrap">' + ico('search') + '<input class="input" type="search" name="q" aria-label="Search calls" placeholder="Search by name" value="' + esc(cf.q) + '"></div>' + chips(['All', 'Missed', 'Recorded'], cf.chip, 'chip') + '<div class="end">' + U.select('day', ['Today', 'Yesterday', 'Last 7 days'], cf.day, 'Day') + '</div></div>' +
      table(['Who', 'Direction', 'Number used', 'Taken by', 'Duration', 'Outcome', 'Recording', '<span class="visually-hidden">Actions</span>'], rows.map(function (c) {
        return '<tr><td><div class="person"><span class="avatar">' + initials(c.who) + '</span><div><b>' + esc(c.who) + '</b><span>' + (c.day === 'Today' ? '' : 'Yesterday, ') + c.when + '</span></div></div></td><td>' + tag(c.dir, DIR[c.dir]) + '</td><td>' + esc(c.number) + '</td><td>' + esc(c.by) + '</td><td>' + c.dur + '</td><td>' + esc(c.outcome) + '</td><td>' + { ok: 'With provider', none: 'None', expired: 'Expired', deleted: 'Deleted' }[c.rec] + '</td><td><div class="row">' + btn('open', 'Open', '', '', c.id) + (c.dir === 'Missed' || c.outcome === 'No answer' ? btn('dial', 'Call back', 'phone', /Not called/.test(c.outcome) ? 'btn--primary' : '', c.id) : '') + '</div></td></tr>';
      }).join('') || '<tr><td colspan="8">No calls match. Clear the search or pick All.</td></tr>') + '<div class="table-foot"><span>Showing ' + rows.length + (isAgent() ? ' of your ' + calls.filter(ownCall).length + ' calls in the last 7 days' : ' of 38 calls today (sample rows)') + '</span></div></div>';
    callsRoot.innerHTML = tabs(isAgent() ? [['all', 'Call log']] : [['all', 'Call log'], ['held', 'Held calls (' + held_.length + ')']], cf.tab, 'Calls') + body;
    U.enhance(callsRoot);
  }
  function openCall(id) { curCall = id; drawCall(); go('call'); }
  function curc() { return calls.filter(function (c) { return c.id === curCall && ownCall(c); })[0] || calls.filter(ownCall)[0] || calls[0]; }
  function drawCall() {
    if (!callRoot) return;
    var c = curc();
    byId('call-title').textContent = 'Call with ' + c.who; byId('call-crumb').textContent = c.who + ', ' + c.when;
    var rec = c.rec === 'ok' ? '<div class="player">' + '<button type="button" class="icon-btn" data-act="play" aria-label="Play recording">' + ico('play') + '</button>' + bar(30) + '<time>' + at30(c.dur) + ' of ' + c.dur + '</time></div><p class="note">The recording stays with your phone provider. VelBEE keeps only the link.</p><div class="row">' + btn('provider', 'Open at the provider', 'arrow-ur') + btn('delrec', 'Delete recording', 'trash', 'btn--danger') + '</div>' :
      '<div class="state">' + ico('mic') + '<b>' + { none: 'Not recorded', expired: 'Recording expired or unavailable', deleted: 'Recording deleted' }[c.rec] + '</b><p>' + (c.rec === 'expired' ? 'The provider no longer has this file.' : c.rec === 'deleted' ? 'It is listed in the deletion log.' : 'There is nothing to play for this call.') + '</p></div>';
    var talk = c.talk && c.rec !== 'none' ? '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">Transcript</h3>' + tag('Sample text') + '</div><div class="thread">' + c.talk.map(function (m, i) { var out = m[0] === 'Ravi' || m[0] === 'Sneha' || m[0] === 'Agent'; return '<div class="bubble' + (out ? ' bubble--out' : '') + '">' + esc(m[1]) + '<span class="by">' + esc(m[0]) + '</span></div>'; }).join('') + '</div></div>' : '';
    var sum, feature = c.dir === 'Missed' ? 'missed' : 'callsum', saved = auto('callsum') || c.sumSaved;
    if (c.dir === 'Missed') sum = card('Message after a missed call', (c.msgSent ? note('Message queued on WhatsApp. Nothing is sent in the prototype.') : '<p class="muted">AI can draft a short message. You read it, then send it.</p><div class="row">' + btn('missed', 'Draft a message', 'bolt', 'btn--primary') + '</div>'));
    else if (!c.consent || !c.summary) sum = card('AI summary', note(c.consent ? 'No speech-to-text result for this call. Speech to text is ready to connect.' : 'No summary. The buyer did not agree to recording and a transcript.'));
    else sum = card('AI summary', '<p>' + esc(c.summary) + '</p><div class="alert">' + ico('bolt') + '<div><b>Next step.</b> ' + esc(c.next) + '</div></div>' + (saved ? '' : '<p class="xs muted">Suggested, not saved on the lead yet.</p>') + '<div class="row">' + (saved ? '' : btn('savesum', 'Save to the lead', 'check', 'btn--primary')) + (c.task ? tag('Task added', 'green') : btn('task', 'Add as a task', 'plus')) + (c.rated ? tag('Feedback saved') : btn('good', 'Useful', 'check', 'btn--ghost') + btn('bad', 'Not useful', 'x', 'btn--ghost')) + '</div>', tag(saved ? 'Written by AI, saved' : 'Suggested by AI'));
    /* AI off or the feature off: the block is hidden, the rest of the page stays */
    sum = ai(feature) ? '<div data-ai="' + feature + '">' + sum + '</div>' : (ai() ? '' : '<div data-ai="' + feature + '"></div>');
    var fields = c.consent && c.fields && c.fields.length && ai('fields') ? card('Suggested lead fields', table(['Field', 'Now', 'Suggested', '<span class="visually-hidden">Actions</span>'], c.fields.map(function (f, i) {
      return '<tr><td><b>' + esc(f[0]) + '</b></td><td>' + esc(f[3] ? f[2] : f[1]) + '</td><td>' + esc(f[2]) + '</td><td>' + (f[3] ? tag('Saved', 'green') + btn('undo', 'Undo', 'refresh', 'btn--ghost', i) : btn('accept', 'Accept', 'check', '', i)) + '</td></tr>';
    }).join('')) + '<p class="xs muted">Nothing changes on the lead until you accept it.</p>') : '';
    if (fields) fields = '<div data-ai="fields">' + fields + '</div>';
    var cost = c.ai ? '<div data-ai>' + card('AI call quality and cost', '<div class="row row--between"><span>Quality score</span><b>' + c.score + ' of 100</b></div>' + bar(c.score) + facts([['Phone line', '₹' + c.cost.phone.toFixed(2)], ['Speech to text', '₹' + c.cost.stt.toFixed(2)], ['Text to speech', '₹' + c.cost.tts.toFixed(2)], ['AI model', '₹' + c.cost.model.toFixed(2)], ['This call', '₹' + (c.cost.phone + c.cost.stt + c.cost.tts + c.cost.model).toFixed(2)]]) + '<p class="xs muted">Sample figures.</p>') + '</div>' : '';
    callRoot.innerHTML = '<div class="split"><div class="stack gap-md">' + card('Recording', rec, tag(c.dir + ', ' + c.dur, DIR[c.dir])) + sum + fields + talk + '</div><div class="stack gap-md">' +
      card('Outcome', '<div class="stack gap-md">' + (sel('outcome', ['Wants a visit', 'Price sent', 'Call back later', 'Not interested', 'Wrong number'].concat([c.outcome]).filter(function (v, i, a) { return a.indexOf(v) === i; }), c.outcome, 'What happened') + area('notes', c.notes, 'Notes', 4)) + '</div><div class="row">' + btn('savenotes', 'Save notes', '', 'btn--primary') + '</div>') +
      card('Lead', '<div class="person"><span class="avatar avatar--lg">' + initials(c.who) + '</span><div><b>' + esc(c.who) + '</b><span>' + esc(c.number) + '</span></div></div>' + facts([['Taken by', c.by], ['When', c.day + ', ' + c.when]]) + '<div class="row">' + btn('dial', 'Call again', 'phone', '', c.id) + '<a class="btn" href="#lead">Open lead</a></div>') + cost + '</div></div>';
    U.enhance(callRoot);
  }

  /* click to call: choose the number, then ringing, connected or failed */
  function dial(who) {
    var mine = 'My own mobile (+91 98480 55001)';
    var usable = nums.filter(function (n) { return lineOf(n) && dialable(lineOf(n)) && n.verified; });
    modal({ title: 'Call ' + who, noCancel: function (s) { return s.stage === 'ringing' || s.stage === 'connected'; }, s: { from: usable.length ? usable[0].label : mine, stage: 'choose' },
      yes: function (s) { return { choose: 'Call', ringing: 'End call', connected: 'End call', failed: 'Try again', ended: '' }[s.stage]; },
      body: function (s) {
        if (s.stage === 'choose') {
          var blocked = nums.filter(function (n) { return usable.indexOf(n) < 0; });
          return grid(sel('from', usable.map(function (n) { return n.label; }).concat([mine]), s.from, 'Call from')) + (usable.length ? '' : note('No connected number can start a call. Use your own mobile, or connect a phone line.', true)) +
            (blocked.length ? '<p class="xs muted">Not offered: ' + esc(blocked.map(function (n) { return n.label + (!n.verified ? ' (not verified)' : ' (its provider cannot start calls)'); }).join(', ')) + '.</p>' : '') + note('Your phone rings first, then the buyer.');
        }
        return '<div class="banner' + (s.stage === 'failed' ? ' banner--brand' : '') + '">' + ico('phone') + '<span><b>' + { ringing: 'Ringing…', connected: 'Connected (sample)', failed: 'Call did not connect.', ended: 'Call ended.' }[s.stage] + '</b> ' + (s.stage === 'failed' ? 'The number was busy. Try again or send a message.' : esc(who)) + '</span></div><p class="xs muted">Simulated. No phone rings.</p>' + (s.stage === 'ringing' ? '<div class="row">' + btn('fail', 'Preview a failed call') + '</div>' : '');
      },
      on: function (t, s) { if (t.dataset.act === 'fail') { s.stage = 'failed'; drawModal(); } },
      onYes: function (s) {
        if (s.stage === 'choose' || s.stage === 'failed') {
          s.stage = 'ringing'; drawModal();
          var m = M; setTimeout(function () { if (M === m && mbox.open && s.stage === 'ringing') { s.stage = 'connected'; drawModal(); } }, 2500);
          return false;
        }
        s.stage = 'ended'; drawModal(); return false;
      } });
  }
  window.vbDial = dial;
  if (callsRoot) {
    wire(callsRoot, function (el) { if (el.name === 'q') { cf.q = el.value; drawCalls(); var s = $('[name="q"]', callsRoot); s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }, function (el) { if (el.name === 'day') { cf.day = el.value; setTimeout(drawCalls, 0); } }, function (t) {
      var a = t.dataset.act, i = +t.dataset.i;
      if (t.dataset.tab) { cf.tab = t.dataset.tab; drawCalls(); }
      else if (a === 'chip') { cf.chip = t.dataset.i; drawCalls(); }
      else if (a === 'open') openCall(i);
      else if (a === 'dial') dial(calls.filter(function (c) { return c.id === i; })[0].who);
      else if (a === 'hcall') dial(held[i].no);
      else if (a === 'release') { var h = held.splice(i, 1)[0]; calls.unshift(call(Date.now(), h.no, h.when.replace('Today, ', ''), 'Today', 'Missed', h.number, 'No one', '0:00', 'Not called back yet', 'none')); drawCalls(); say('Released to the call log.'); }
      else if (a === 'assign') modal({ title: 'Assign this held call', s: { who: TEAM[0] }, yes: 'Assign', body: function (s) { return grid(sel('who', TEAM, s.who, 'Give it to')); }, onYes: function (s) { held.splice(i, 1); drawCalls(); say('Assigned to ' + s.who + ' with a call-back task.'); } });
    });
    on('calls-export', function () {
      if (cf.tab === 'held') saveCsv('held-calls.csv', [['Number', 'When', 'Came in on', 'Why it is held']].concat(held.map(function (h) { return [h.no, h.when, h.number, h.why]; })));
      else saveCsv('call-log.csv', [['Who', 'Day', 'Time', 'Direction', 'Number used', 'Taken by', 'Duration', 'Outcome', 'Notes']].concat(listed().map(function (c) { return [c.who, c.day, c.when, c.dir, c.number, c.by, c.dur, c.outcome, c.notes]; })));
    });
    on('calls-dial', function () { modal({ title: 'Call a lead', s: { who: 'Priya Sharma' }, yes: 'Next', body: function (s) { return grid(sel('who', ['Priya Sharma', 'Meera Rao', 'Arjun Reddy', 'Neha Kapoor', 'Sana Joshi'], s.who, 'Lead')); }, onYes: function (s) { dial(s.who); return false; } }); });
  }
  if (callRoot) wire(callRoot, function (el) { if (el.name === 'notes') curc().notes = el.value; }, function (el) { if (el.name === 'outcome') curc().outcome = el.value; }, function (t) {
    var a = t.dataset.act, i = +t.dataset.i, c = curc();
    if (a === 'play') say('Recordings play from your provider. Nothing plays in the prototype.');
    else if (a === 'provider') say('This opens the file at your provider once a phone line is connected.');
    else if (a === 'delrec') U.ask('Delete this recording?', 'It is removed for good, and the deletion is logged.', 'Delete recording', function () { c.rec = 'deleted'; deletions.unshift(['13 Dec, just now', 'Recording of ' + c.who + ', ' + c.when, 'Deleted by Ravi Kumar']); drawCall(); drawCalls(); drawRules(); });
    else if (a === 'savenotes') { drawCalls(); say('Call notes saved on the lead.'); }
    else if (a === 'savesum') { c.sumSaved = true; drawCall(); say('Summary saved on the lead.'); }
    else if (a === 'task') { c.task = true; drawCall(); say('Task added for ' + (c.by === 'AI voice agent' ? 'Sanjay Rao' : c.by) + '.'); }
    else if (a === 'good') { c.rated = true; drawCall(); }
    else if (a === 'bad') modal({ title: 'What was wrong?', s: { why: 'Wrong fact' }, yes: 'Send feedback', body: function (s) { return grid(sel('why', ['Wrong fact', 'Missed something', 'Wrong next step', 'Wrong language'], s.why, 'Reason')); }, onYes: function () { c.rated = true; drawCall(); say('Feedback saved.'); } });
    else if (a === 'accept') { c.fields[i][3] = true; drawCall(); say(c.fields[i][0] + ' saved on the lead.'); }
    else if (a === 'undo') { c.fields[i][3] = false; drawCall(); say('Undone.'); }
    else if (a === 'dial') dial(c.who);
    else if (a === 'missed') modal({ title: 'Missed-call message', s: { text: 'Namaste ' + c.who.split(' ')[0] + '. Sorry we missed your call. When is a good time to call you back?' }, yes: 'Send on WhatsApp', body: function (s) { return grid(area('text', s.text, 'Draft by AI. Edit it before sending.', 4)) + note('Buyers who opted out are never messaged.'); }, onYes: function (s) { if (!s.text.trim()) return 'Write the message first.'; c.msgSent = true; drawCall(); } });
  });

  /* ================= call reports ================= */
  var rcRoot = byId('repcalls-root');
  if (rcRoot) (function () {
    var F = { period: 'Today', number: 'All numbers', role: 'Team leader' };
    var SC = { 'Today': 1, 'Yesterday': .9, 'Last 7 days': 6.4, 'Last 30 days': 26 };
    function render() {
      var k = SC[F.period] * (F.number === 'All numbers' ? 1 : .34), n = function (v) { return String(Math.round(v * k)); };
      var mins = Math.round(96 * k);
      var hours = [['9', 4], ['10', 9], ['11', 7], ['12', 3], ['1', 2], ['2', 3], ['3', 4], ['4', 3], ['5', 2], ['6', 1]];
      var tips = [['Ravi Kumar', 'Offers a visit time early. Suggest others do the same.'], ['Sneha N.', 'Price is often asked twice. Send the cost sheet during the call.'], ['Sanjay Rao', 'Calls back missed calls after 40 minutes on average. Aim for 15.']];
      var manager = F.role === 'Team leader' && (!window.vbState || window.vbState.role() !== 'agent'), byItself = auto('coach');
      var coach = !manager ? (ai('coach') ? '<div data-ai="coach">' + note('Coaching tips are shown to managers only.') + '</div>' : '') :
        ai('coach') ? '<div data-ai="coach">' + card('Coaching tips', '<ul class="rows">' + tips.map(function (r, i) { return '<li><span class="tile">' + ico('star') + '</span><div class="grow"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>' + (byItself || shared[i] ? tag('Shared', 'green') : btn('share', 'Share with ' + r[0].split(' ')[0], '', '', i)) + '</li>'; }).join('') + '</ul><p class="xs muted">Written by AI from transcripts of calls with consent. ' + (byItself ? 'Each person sees their own tip.' : 'Suggested only: nobody sees a tip until you share it.') + '</p>', tag('Managers only', 'brand')) + '</div>' :
          ai() ? note('Coaching tips are turned off in AI settings.') : '<div data-ai="coach"></div>';
      rcRoot.innerHTML = '<div class="row">' + U.select('period', Object.keys(SC), F.period, 'Period') + U.select('number', ['All numbers'].concat(nums.map(function (x) { return x.label; })), F.number, 'Number') + U.select('role', ['Team leader', 'Agent'], F.role, 'Viewing as') + '</div>' +
        kpis([['Total calls', n(38)], ['Answered', n(34)], ['Missed', n(4)], ['Called back', n(3)]]) + kpis([['Talk time', mins >= 60 ? Math.floor(mins / 60) + ' h ' + mins % 60 + ' min' : mins + ' min'], ['Average call', '2 min 48 sec'], [ai() ? 'AI answered' : 'Answered by an agent before', n(6)], ['Held now', String(held.length)]]) +
        card('By agent', table(['Agent', 'Calls', 'Answered', 'Missed', 'Talk time'], [['Ravi Kumar', 14, 13, 1, 41], ['Sneha N.', 11, 10, 1, 33], ['Sanjay Rao', 7, 6, 1, 17], ['AI voice agent', 6, 5, 1, 5]].map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + n(r[1]) + '</td><td>' + n(r[2]) + '</td><td>' + n(r[3]) + '</td><td>' + n(r[4]) + ' min</td></tr>'; }).join(''))) +
        '<div class="grid-2">' + card('By number', table(['Number', 'Calls', 'Missed'], nums.slice(0, 4).map(function (x, i) { return '<tr><td><b>' + esc(x.label) + '</b></td><td>' + n([18, 9, 6, 5][i]) + '</td><td>' + n([2, 1, 1, 0][i]) + '</td></tr>'; }).join(''))) +
        card('By hour', hours.map(function (h) { return '<div class="row row--between"><span class="muted xs">' + h[0] + (+h[0] >= 9 && +h[0] < 12 ? ' am' : ' pm') + '</span><span class="grow">' + bar(h[1] / 9 * 100) + '</span><b class="xs">' + n(h[1]) + '</b></div>'; }).join('')) + '</div>' +
        coach + '<p class="note">Sample figures.</p>';
      U.enhance(rcRoot);
    }
    var shared = {};
    wire(rcRoot, null, function (el) { F[el.name] = el.value; setTimeout(render, 0); }, function (t) { if (t.dataset.act === 'share') { shared[t.dataset.i] = true; render(); say('Tip shared.'); } });
    d.addEventListener('vb:ai', render); d.addEventListener('vb:role', render);
    render();
    on('repcalls-export', function () {
      var rows = [['Period', 'Number filter', 'Section', 'Name', 'Calls', 'Answered', 'Missed', 'Talk time']], tables = $$('table', rcRoot);
      cells(tables[0]).forEach(function (r) { rows.push([F.period, F.number, 'By agent'].concat(r)); });
      cells(tables[1]).forEach(function (r) { rows.push([F.period, F.number, 'By number', r[0], r[1], '', r[2], '']); });
      saveCsv('call-report.csv', rows);
    });
  })();

  /* ---------- speech providers: one key for each, shared by every voice agent ---------- */
  var SPEECH = {
    stt: { label: 'Speech to text', list: { 'Sarvam AI': ['API key'], 'Deepgram': ['API key'], 'Google Cloud': ['Project ID', 'Service account key'], 'Azure AI Speech': ['Region', 'Key'] } },
    tts: { label: 'Text to speech', list: { 'Sarvam AI': ['API key'], 'ElevenLabs': ['API key'], 'Google Cloud': ['Project ID', 'Service account key'], 'Azure AI Speech': ['Region', 'Key'] } }
  };
  var speechKeys = {}; /* 'stt:Deepgram' -> the last characters only; the key itself is never kept or shown */
  function keyTag(kind, name) { var k = speechKeys[kind + ':' + name]; return k ? tag('Ready to connect', 'blue') : tag('No key yet', 'amber'); }
  function speechDialog(kind, name, done) {
    var S = SPEECH[kind];
    modal({ title: S.label + ' provider', s: { provider: name }, yes: 'Save key',
      body: function (s) {
        var saved = speechKeys[kind + ':' + s.provider];
        return grid(sel('provider', Object.keys(S.list), s.provider, 'Provider') + S.list[s.provider].map(function (f, i) {
          var secret = /key/i.test(f), id = s.provider.replace(/\W/g, '') + i;
          return inp(id, s[id] || '', f, secret ? ' type="password" autocomplete="off"' + (saved ? ' placeholder="••••••••' + esc(saved) + '"' : '') : ' autocomplete="off"', secret ? 'Kept as a secret. It is never shown again.' : '');
        }).join('')) + (saved ? '<p class="xs muted">A key is saved, ending ' + esc(saved) + '. Type a new one to replace it.</p><div class="row"><button type="button" class="btn btn--danger" data-act="dropkey" data-perm="delete">' + ico('trash') + 'Remove key</button></div>' : note('The key shows as ready to connect. It is checked on the first real call.'));
      },
      on: function (t, s) {
        if (t.dataset.act !== 'dropkey') return;
        U.ask('Remove the ' + s.provider + ' key?', 'Agents that use it cannot take calls until a new key is saved.', 'Remove key', function () { delete speechKeys[kind + ':' + s.provider]; drawModal(); done(); say('Key removed.'); });
      },
      onYes: function (s) {
        var pre = s.provider.replace(/\W/g, ''), fields = S.list[s.provider], missing = fields.filter(function (f, i) { return !(s[pre + i] || '').trim(); })[0];
        if (missing) return speechKeys[kind + ':' + s.provider] ? 'A key is already saved. To replace it, fill in every box, or press Cancel.' : 'Enter the ' + missing.toLowerCase().replace('api', 'API') + ' from ' + s.provider + '.';
        var secret = s[pre + (fields.length - 1)].trim();
        if (secret.length < 8) return 'That key looks too short. Paste the whole key.';
        speechKeys[kind + ':' + s.provider] = secret.slice(-4); fields.forEach(function (f, i) { delete s[pre + i]; }); done(); say(s.provider + ' key saved. It is ready to connect.');
        setTimeout(function () { if (!mbox.open) mbox.innerHTML = ''; }, 0); /* nothing typed stays on the page */
      } });
  }

  /* ---------- company knowledge, the same facts the chat agents use ---------- */
  var factCache = [];
  function companyFacts() {
    if (window.vbAI && window.vbAI.facts) return window.vbAI.facts();
    var root = byId('know-root'); if (!root) return factCache;
    var filtered = $$('input[name="q"], select', root).some(function (x) { return x.name === 'q' ? x.value : x.selectedIndex > 0; });
    if (!filtered) factCache = $$('#fact-rows tbody tr', root).map(function (tr) {
      var c = tr.cells;
      return { title: ($('.ai-link', c[0]) || c[0]).textContent.trim(), answer: ($('.muted', c[0]) || c[0]).textContent.trim(), source: c[1].textContent.trim(), project: c[2].textContent.trim() };
    });
    return factCache;
  }
  function kind(f) { return f.source === 'Price sheet' ? 'kPrice' : f.source === 'Project and units' ? 'kUnits' : 'kProjects'; }
  function factsFor(a) { return companyFacts().filter(function (f) { return a[kind(f)] && (a.project === 'All projects' || f.project === a.project || f.project === 'All projects'); }); }

  /* ================= AI voice agents ================= */
  var LANGS = ['English (India)', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi'];
  var KINDS = {
    'Follow up new leads': ['outbound', 'Calls new leads who did not reply, asks what they need and offers a site visit.'],
    'Remind about site visits': ['outbound', 'Calls the day before a visit and confirms or moves it.'],
    'Re-engage old leads': ['outbound', 'Calls quiet leads to ask if they are still looking.'],
    'Answer incoming calls': ['inbound', 'Answers company numbers, answers project questions and creates the lead.'],
    'Answer missed and after-hours calls': ['inbound', 'Answers when nobody on the team can, takes details and tells the owner.']
  };
  var DIRS = { inbound: 'Incoming calls', outbound: 'Outgoing calls', both: 'Both ways' };
  var PROJECTS = ['All projects', 'Skyline Towers', 'Green Meadows', 'Lake Vista'];
  function agent(name, kind, o) {
    var out = KINDS[kind][0] === 'outbound';
    return Object.assign({ name: name, kind: kind, dir: KINDS[kind][0], on: false, version: 0, versions: [], dirty: true,
      lang: LANGS[0], langs: { 'Hindi': true, 'Telugu': true }, switchLang: true, voice: 'Asha, warm female', speed: 'Normal', persona: 'Polite, clear and brief. Speaks like a helpful member of the sales team.',
      opening: out ? 'Namaste, I am an AI assistant calling from Sunrise Developers about your enquiry. This call may be recorded. Is this a good time?' : 'Namaste, thank you for calling Sunrise Developers. I am an AI assistant. This call may be recorded. How can I help you?',
      script: 'Greet, confirm the project, ask the questions one at a time, offer a visit, repeat the details back and close.',
      goal: out ? 'Book a site visit' : 'Answer the question and create the lead', questions: ['How many bedrooms are you looking for?', 'What budget do you have in mind?', 'When do you want to move in?'],
      objections: [['The price is too high', 'I understand. I can share the smaller homes, or ask a sales manager to call you.'], ['I am busy now', 'No problem. When should we call you back?']],
      closing: 'Thank you for your time. Have a good day.', project: 'All projects',
      kPrice: true, kProjects: true, kUnits: true, kFaq: true, kDocs: false, faqs: [['Can we talk in Telugu?', 'Yes, I can continue in Telugu.']], files: ['Phone greeting notes.pdf'],
      samples: [['Asks the price of a 3 BHK', 'Reads the price list and offers a visit'], ['Asks for a discount', 'Hands over to a person'], ['Says stop calling me', 'Ends the call and blocks future calls']],
      aBook: true, aLead: true, aWhatsApp: true, aCallback: true, transfer: '+91 98480 55001', tPrice: true, tAngry: true, tUnsure: true, tMoney: true, tComplaint: true, summary: true,
      number: '+91 40 4567 1200', days: 'Every day', from: '9:00 am', to: '8:00 pm', after: 'Take a message and book a call back', recordNotice: true,
      answer: 'Immediately', rings: '3', cName: true, cPhone: true, cBudget: true, cHome: true, cLocation: true, cTime: false, qProject: true, qVisit: true, backOn: true, backDelay: '5 minutes', backTries: '2',
      gNew: out, gVisit: false, gFollow: false, gOld: false, callWithin: '5 minutes', followAfter: '2 days', oldAfter: '30 days',
      retries: '2', gap: '4 hours', perDay: '1', rNoAnswer: true, rBusy: true, rOff: true, rCut: false, optOut: 'stop calling me\ndo not call\nremove my number\nफोन मत करो',
      stt: 'Sarvam AI', tts: 'Sarvam AI', delay: '1 second', interrupt: true, noise: 'Normal', silence: '6 seconds', maxLen: '8 minutes', monthCap: '5000', callCap: '15', testNo: '' }, o);
  }
  var agents = [
    agent('Follow-up caller', 'Follow up new leads', { on: true, version: 3, dirty: false, versions: [[3, '11 December, Ravi Kumar'], [2, '4 December, Sneha N.'], [1, '28 November, Ravi Kumar']] }),
    agent('Missed-call answerer', 'Answer missed and after-hours calls', { number: '+91 40 4567 1201' })
  ];
  var cur = 0, atab = 'basics', aerr = '', talk = null, mic = false, stopped = false;
  var line32 = { on: false, no: '', authId: '', token: '', assistant: 'Missed-call answerer', lang: 'English (India)', transfer: '', err: '' };
  function hasIn(a) { return a.dir !== 'outbound'; }
  function hasOut(a) { return a.dir !== 'inbound'; }
  var SAYS_AI = /\bAI assistant\b/i;
  function ready(a) {
    return [
      ['Opening line says it is an AI assistant', SAYS_AI.test(a.opening)],
      ['At least one thing it can answer from', factsFor(a).length > 0 || (a.kFaq && a.faqs.length > 0) || (a.kDocs && a.files.length > 0)],
      ['A phone number to transfer to', phoneOk(a.transfer)],
      ['A phone number to use', a.number !== 'Choose a number'],
      ['A monthly spending limit', +a.monthCap > 0]
    ];
  }

  var listRoot = byId('agents-root');
  function drawList() {
    if (!listRoot) return;
    var anyLine = lines.some(function (l) { return l.state === 'connected'; });
    listRoot.innerHTML = (stopped ? '<div class="alert alert--red">' + ico('alert') + '<div><b>All AI calls are stopped.</b> Agents and campaigns stay off until you allow them again.</div>' + btn('allow', 'Allow AI calls again') + '</div>' : '') + capBanner() +
      (anyLine ? '' : '<div class="alert alert--amber">' + ico('phone') + '<div><b>No phone line is connected yet.</b> Agents can be set up and tested, but no real call is made.</div><a class="btn" href="#phoneline">Phone lines</a></div>') +
      '<div class="row">' + btn('stopall', 'Stop all AI calls now', '', 'btn--danger', undefined, stopped) + '<a class="btn" href="#callcampaigns">Call campaigns</a><a class="btn" href="#phoneline">Phone lines</a><a class="btn" href="#knowledge">Company knowledge</a><a class="btn" href="#callrules">Call rules and consent</a><a class="btn" href="#repvoice">Results and cost</a></div>' +
      kpis([['AI minutes this month', '338'], ['Cost this month', rupees(money.used)], ['Monthly limit', rupees(money.month)], ['Visits booked', '11']]) +
      '<div class="grid-2">' + agents.map(function (a, i) {
        return card('', '<div class="card-head"><h3>' + esc(a.name) + '</h3><label class="switch"><input type="checkbox" role="switch" name="on" data-i="' + i + '"' + (a.on && ai() ? ' checked' : '') + (stopped || !ai() ? ' disabled' : '') + ' aria-label="' + esc(a.name) + ' is on">' + (a.on && ai() ? 'On' : 'Off') + '</label></div>' +
          '<div class="row">' + tag(DIRS[a.dir], 'blue') + tag(a.version ? 'Version ' + a.version + (a.dirty ? ', with unpublished changes' : '') : 'Draft', a.version ? 'green' : 'line') + (ai() ? '' : tag('Paused: AI is off', 'amber')) + '</div>' +
          '<p>' + KINDS[a.kind][1] + '</p>' + facts([['Number', a.number], ['Language', a.lang], ['Calls this week', i === 0 ? '96' : '0'], ['Visits booked', i === 0 ? '11' : '0'], ['Cost this week', i === 0 ? '₹612' : '₹0']]) +
          '<div class="row">' + btn('open', 'Set up', 'edit', 'btn--primary', i) + btn('dup', 'Duplicate', 'copy', '', i) + btn('drop', 'Delete', 'trash', '', i) + '</div>');
      }).join('') + '</div>' +
      card('Speech providers', '<p class="muted">Calls need both. Choose the provider on each agent; one key for each provider serves every agent.</p><ul class="rows">' + ['stt', 'tts'].map(function (k) {
        var saved = Object.keys(SPEECH[k].list).filter(function (n) { return speechKeys[k + ':' + n]; });
        var used = agents.map(function (a) { return a[k]; }).filter(function (v, i, all) { return all.indexOf(v) === i; });
        return '<li><span class="tile">' + ico('mic') + '</span><div class="grow"><b>' + SPEECH[k].label + '</b><span>' + (used.length ? 'Agents use ' + esc(used.join(', ')) + '. ' : '') + (saved.length ? 'Key saved for ' + esc(saved.join(', ')) + '.' : 'No key saved yet.') + '</span></div>' + (saved.length ? tag('Ready to connect', 'blue') : tag('No key yet', 'amber')) + '<button type="button" class="btn" data-act="speech" data-i="' + k + '" data-perm="settings">' + ico('key') + (saved.length ? 'Change keys' : 'Add key') + '</button></li>';
      }).join('') + '</ul>') +
      card('AI call line','<p class="muted">Your own Plivo number that an assistant answers. Off until you switch it on.</p>' + error(line32.err) + grid(inp('no', line32.no, 'Plivo number', ' type="tel" placeholder="+91 80 4567 1100"') + inp('authId', line32.authId, 'Plivo Auth ID') + inp('token', line32.token, 'Plivo Auth token', ' type="password" autocomplete="off"' + (line32.tail ? ' placeholder="••••••••' + esc(line32.tail) + '"' : ''), line32.tail ? 'A token is saved. Type a new one to replace it.' : 'Kept as a secret. It is never shown again.') + sel('assistant', agents.map(function (a) { return a.name; }), line32.assistant, 'Assistant') + sel('lang', LANGS, line32.lang, 'Language') + inp('transfer', line32.transfer, 'Transfer to', ' type="tel" placeholder="+91 98480 55001"')) + '<div class="row">' + (ai() ? btn('line32', line32.on ? 'Switch off' : 'Switch on', '', line32.on ? 'btn--danger' : 'btn--primary') : '<span data-ai></span>') + '</div>', tag(!ai() ? 'Paused: AI is off' : line32.on ? 'Ready to connect' : 'Off', !ai() ? 'amber' : undefined));
    U.enhance(listRoot);
  }
  function stopAll() {
    U.ask('Stop all AI calls now?', 'Every campaign and every agent stops at once. Calls in progress end politely.', 'Stop everything', function () {
      stopped = true; camps.forEach(function (c) { if (c.state !== 'Done') c.state = 'Stopped'; }); agents.forEach(function (a) { a.on = false; }); line32.on = false; draft = null; drawCamps(); drawList(); drawAgent(); say('All AI calling is stopped.');
    });
  }

  var editRoot = byId('agent-root');
  var A = function () { return agents[cur]; };
  function atabs(a) {
    return [['basics', 'Basics'], ['script', 'Script'], ['knowledge', 'Knowledge'], ['actions', 'Actions and hand-off'], ['numbers', 'Number and hours']]
      .concat(hasIn(a) ? [['incoming', 'Incoming calls']] : []).concat(hasOut(a) ? [['outgoing', 'Triggers and retries']] : [])
      .concat([['voice', 'Speech and limits'], ['test', 'Test'], ['publish', 'Publish']]);
  }
  function numberList(a) { var list = ['Choose a number']; nums.forEach(function (n) { list.push(n.no); }); if (list.indexOf(a.number) < 0) list.push(a.number); return list; }
  function bubbles() { return '<div class="stack ed-talk">' + talk.map(function (m) { return '<div class="bubble' + (m[0] === 'Agent' ? ' bubble--out' : '') + '">' + esc(m[1]) + '<span class="by">' + m[0] + (m[2] ? '. Fact used: ' + esc(m[2]) : '') + '</span></div>'; }).join('') + '</div>'; }
  var PANELS = {
    basics: function (a) {
      return grid(inp('name', a.name, 'Agent name') + sel('kind', Object.keys(KINDS), a.kind, 'What it does', KINDS[a.kind][1]) + sel('dir', Object.keys(DIRS).map(function (k) { return DIRS[k]; }), DIRS[a.dir], 'Direction') + sel('lang', LANGS, a.lang, 'Main language') +
        sel('voice', ['Asha, warm female', 'Meera, calm female', 'Arjun, friendly male', 'Vikram, deep male'], a.voice, 'Voice') + sel('speed', ['Slow', 'Normal', 'Fast'], a.speed, 'Speaking speed') + area('persona', a.persona, 'How it should behave', 3)) +
        '<span class="label">Also speaks</span><div class="row">' + LANGS.filter(function (l) { return l !== a.lang; }).map(function (l) { return check('lg:' + l, a.langs[l], l); }).join('') + '</div>' +
        check('switchLang', a.switchLang, 'Change language if the buyer speaks another one') + '<div class="row">' + btn('sample', 'Hear this voice', 'play') + '</div>';
    },
    script: function (a) {
      var move = function (i) { return U.iconBtn('upq', i, 'chevron-left', 'Move question ' + (i + 1) + ' up', i === 0) + U.iconBtn('downq', i, 'chevron-right', 'Move question ' + (i + 1) + ' down', i === a.questions.length - 1); };
      return grid(area('opening', a.opening, 'Opening line', 3, 'It must say it is an AI assistant.') + inp('goal', a.goal, 'Goal of the call') + area('script', a.script, 'Call script', 3)) +
        '<h4>Questions it asks</h4><div class="stack">' + a.questions.map(function (q, i) { return '<div class="input-group" data-q="' + i + '">' + U.input('question', q, 'Question ' + (i + 1)) + move(i) + U.iconBtn('dropq', i, 'trash', 'Remove question ' + (i + 1)) + '</div>'; }).join('') + '</div><div class="row">' + btn('addq', 'Add question', 'plus') + '</div>' +
        '<h4>When the buyer objects</h4><div class="stack">' + a.objections.map(function (o, i) { return '<div class="ed-item" data-o="' + i + '">' + grid(inp('objSay', o[0], 'If the buyer says') + inp('objReply', o[1], 'The agent answers')) + '<div class="row row--end">' + U.iconBtn('dropo', i, 'trash', 'Remove objection') + '</div></div>'; }).join('') + '</div><div class="row">' + btn('addo', 'Add objection', 'plus') + '</div>' +
        grid(area('closing', a.closing, 'Closing line', 2));
    },
    knowledge: function (a) {
      var all = companyFacts(), use = factsFor(a);
      var count = function (k) { var n = all.filter(function (f) { return kind(f) === k; }).length; return n + (n === 1 ? ' fact' : ' facts'); };
      return '<h4>Company knowledge</h4><p class="muted">The same facts your chat agents use. Change them once, in <a href="#knowledge">Company knowledge</a>.</p>' + grid(sel('project', PROJECTS, a.project, 'Projects it may talk about')) + '<ul class="rows">' +
        sw('kPrice', a.kPrice, 'Price sheets', count('kPrice') + ', read out as they are') + sw('kUnits', a.kUnits, 'Projects and units', count('kUnits') + ', such as homes free and possession date') + sw('kProjects', a.kProjects, 'Brochures, website and typed facts', count('kProjects')) + '</ul>' +
        (use.length ? table(['Fact in use', 'Answer', 'From'], use.map(function (f) { return '<tr><td><b>' + esc(f.title) + '</b></td><td class="is-long">' + esc(f.answer) + '</td><td>' + tag(f.source) + '</td></tr>'; }).join('')) : '<p class="muted">No company fact is in use. Switch on a source, or choose another project.</p>') +
        '<div class="card-head"><h4>Extra, only for this agent</h4>' + tag('Not in Company knowledge', 'brand') + '</div><p class="muted">For things said only on calls. Chat agents do not see these.</p><ul class="rows">' +
        sw('kFaq', a.kFaq, 'Extra answers', a.faqs.length + ' added') + sw('kDocs', a.kDocs, 'Extra documents', a.files.length + ' files') + '</ul>' +
        '<h4>Extra answers</h4>' + a.faqs.map(function (f, i) { return '<div class="ed-item" data-f="' + i + '">' + grid(inp('faqQ', f[0], 'Question') + inp('faqA', f[1], 'Answer')) + '<div class="row row--end">' + U.iconBtn('dropf', i, 'trash', 'Remove answer') + '</div></div>'; }).join('') + '<div class="row">' + btn('addf', 'Add answer', 'plus') + '</div>' +
        '<h4>Extra documents</h4><ul class="rows">' + a.files.map(function (f, i) { return '<li><span class="tile">' + ico('file') + '</span><div class="grow"><b>' + esc(f) + '</b><span>Ready</span></div>' + U.iconBtn('dropfile', i, 'trash', 'Remove ' + f) + '</li>'; }).join('') + '</ul><div class="row">' + btn('addfile', 'Add document', 'upload') + '<input type="file" name="file" accept=".pdf,.docx,.txt" hidden></div>' +
        note('It never offers discounts, never promises dates, returns or loans, and never says it is a person. These cannot be switched off.');
    },
    actions: function (a) {
      return '<h4>What it may do</h4><ul class="rows">' + sw('aBook', a.aBook, 'Book or move a site visit', 'Only in free visit times') + sw('aLead', a.aLead, 'Create or update the lead', 'With what the buyer says') + sw('aWhatsApp', a.aWhatsApp, 'Send details on WhatsApp', 'Approved templates only, after the buyer says yes') + sw('aCallback', a.aCallback, 'Arrange a call back', 'Adds a task for the lead owner') + '</ul>' +
        '<h4>When to hand over to a person</h4><p class="muted">If it may not or should not answer, it transfers or promises a call back.</p><div class="stack">' + check('tAsk', true, 'The buyer asks for a person (always)', true) + check('tPrice', a.tPrice, 'They ask for a discount or a special price') + check('tMoney', a.tMoney, 'Money matters: payments, refunds, loans') + check('tComplaint', a.tComplaint, 'A complaint') + check('tAngry', a.tAngry, 'The buyer sounds upset') + check('tUnsure', a.tUnsure, 'It is not sure of the answer') + '</div>' +
        grid(inp('transfer', a.transfer, 'Transfer calls to this phone number', ' type="tel"')) + check('summary', a.summary, 'Give the person a short summary before the call connects') +
        (a.summary ? '<div class="alert">' + ico('phone') + '<div><b>The person hears:</b> “Buyer Amit, wants a ready 2 BHK in Kondapur near ₹80 L, asked for a lower price.”</div></div>' : '');
    },
    numbers: function (a) {
      var html = grid(sel('number', numberList(a), a.number, 'Phone number') + sel('days', ['Every day', 'Monday to Saturday', 'Monday to Friday'], a.days, 'Days') + sel('from', ['9:00 am', '10:00 am', '11:00 am'], a.from, 'From') + sel('to', ['6:00 pm', '7:00 pm', '8:00 pm', '9:00 pm'], a.to, 'Until')) + '<div class="row">' + btn('lines', 'Connect a phone line', 'phone') + '<a class="btn" href="#numbers">Phone numbers</a></div>';
      if (hasIn(a)) html += grid(sel('after', ['Take a message and book a call back', 'Answer questions as usual', 'Play a closed message'], a.after, 'Incoming calls outside these hours')) + check('recordNotice', a.recordNotice, 'Say the call is recorded');
      return html;
    },
    incoming: function (a) {
      return '<h4>Company numbers it answers</h4><div class="row">' + nums.map(function (n, i) { return check('ans:' + i, n.agent === a.name || n.no === a.number, n.label); }).join('') + '</div>' +
        grid(sel('answer', ['Immediately', 'After some rings', 'After hours only'], a.answer, 'When to answer') + (a.answer === 'After some rings' ? sel('rings', ['2', '3', '5', '8'], a.rings, 'Rings before it answers') : '')) +
        '<h4>Details to capture for the lead</h4><div class="row">' + check('cName', a.cName, 'Name') + check('cPhone', a.cPhone, 'Phone') + check('cBudget', a.cBudget, 'Budget') + check('cHome', a.cHome, 'Home size') + check('cLocation', a.cLocation, 'Location') + check('cTime', a.cTime, 'Move-in time') + '</div>' +
        '<ul class="rows">' + sw('qProject', a.qProject, 'Answer project questions', 'From its knowledge only') + sw('qVisit', a.qVisit, 'Book site visits', 'In free slots only') + sw('backOn', a.backOn, 'Call back missed calls', 'Only buyers who rang you') + '</ul>' +
        (a.backOn ? grid(sel('backDelay', ['2 minutes', '5 minutes', '30 minutes', '2 hours'], a.backDelay, 'Call back after') + sel('backTries', ['1', '2', '3'], a.backTries, 'Tries')) : '');
    },
    outgoing: function (a) {
      return '<h4>When it calls</h4><ul class="rows">' + sw('gNew', a.gNew, 'A new lead with consent', 'Within minutes of arriving') + sw('gVisit', a.gVisit, 'Visit reminder', 'The day before a visit') + sw('gFollow', a.gFollow, 'Follow-up', 'When a buyer goes quiet after a visit') + sw('gOld', a.gOld, 'Re-engage old leads', 'Leads with no contact for a long time') + '</ul>' +
        grid((a.gNew ? sel('callWithin', ['1 minute', '2 minutes', '5 minutes', '15 minutes', '2 hours', '1 day'], a.callWithin, 'Call a new lead within') : '') + (a.gFollow ? sel('followAfter', ['1 day', '2 days', '5 days'], a.followAfter, 'Follow up after') : '') + (a.gOld ? sel('oldAfter', ['30 days', '60 days', '90 days'], a.oldAfter, 'Old means no contact for') : '')) +
        '<h4>Retry rules</h4>' + grid(sel('retries', ['0', '1', '2', '3'], a.retries, 'Stop after this many retries') + sel('gap', ['1 hour', '4 hours', '1 day'], a.gap, 'Wait between tries') + sel('perDay', ['1', '2'], a.perDay, 'Most calls to one buyer in a day')) +
        '<div class="row">' + check('rNoAnswer', a.rNoAnswer, 'Retry if no answer') + check('rBusy', a.rBusy, 'Retry if busy') + check('rOff', a.rOff, 'Retry if switched off') + check('rCut', a.rCut, 'Retry if the buyer hung up') + '</div>' +
        '<h4>Rules that cannot be switched off</h4><ul class="rows">' + sw('_r1', true, 'Recorded consent first', 'No consent, no call', true) + sw('_r2', true, 'DND and NCPR check', 'Checked before every call', true) + sw('_r3', true, 'Allowed hours only', 'Never before 9 am or after 9 pm (a lawyer must confirm)', true) + sw('_r4', true, 'Opt-out stops everything', 'The call ends and the buyer is never called again', true) + '</ul>' +
        grid(area('optOut', a.optOut, 'Phrases that opt the buyer out, one per line', 4, 'STOP and “stop calling me” always work.')) + '<div class="row"><a class="btn" href="#callrules">Consent records and TRAI check</a></div>';
    },
    voice: function (a) {
      return '<h4>Speech</h4><ul class="rows">' + ['stt', 'tts'].map(function (k) {
          return '<li><div class="grow"><b>' + SPEECH[k].label + ': ' + esc(a[k]) + '</b><span>' + (speechKeys[k + ':' + a[k]] ? 'Key saved, ending ' + esc(speechKeys[k + ':' + a[k]]) : 'Add the key from ' + esc(a[k]) + ' before real calls.') + '</span></div>' + keyTag(k, a[k]) + '<button type="button" class="btn" data-act="speech" data-i="' + k + '" data-perm="settings">' + ico('key') + (speechKeys[k + ':' + a[k]] ? 'Change key' : 'Add key') + '</button></li>';
        }).join('') + '</ul>' + grid(sel('stt', Object.keys(SPEECH.stt.list), a.stt, 'Speech to text provider') + sel('tts', Object.keys(SPEECH.tts.list), a.tts, 'Text to speech provider') + sel('delay',['1 second', '1.5 seconds', '2 seconds'], a.delay, 'Reply delay target') + sel('noise', ['Off', 'Normal', 'Strong'], a.noise, 'Noise handling') + sel('silence', ['4 seconds', '6 seconds', '10 seconds'], a.silence, 'If the buyer is silent, ask again after') + sel('maxLen', ['5 minutes', '8 minutes', '12 minutes'], a.maxLen, 'Longest call')) +
        facts([['Languages', [a.lang].concat(Object.keys(a.langs).filter(function (k) { return a.langs[k] && k !== a.lang; })).join(', ')], ['Measured reply delay', 'Not measured yet']]) + check('interrupt', a.interrupt, 'The buyer can interrupt') +
        '<h4>Cost limits</h4>' + grid(inp('monthCap', a.monthCap, 'Most to spend in a month, in rupees', ' inputmode="numeric"') + inp('callCap', a.callCap, 'Most to spend on one call, in rupees', ' inputmode="numeric"')) +
        facts([['Used this month', cur === 0 ? '₹2,140' : '₹0'], ['Cost per call', cur === 0 ? '₹6.40' : 'No calls yet'], ['Cost per lead', cur === 0 ? '₹31' : 'No calls yet']]) + note('Sample figures. At the limit the agent stops and calls ring the team.');
    },
    test: function (a) {
      if (!ai()) return note('AI is off, so agents cannot be tried. The setup is kept and calls ring your team.');
      return '<h4>Try it in the browser</h4><div class="row">' + btn('mic', mic ? 'Stop the microphone' : 'Use the microphone', 'mic') + btn('start', talk ? 'Start again' : 'Start the call', 'phone') + '</div>' + (mic ? note('Listening (sample). The prototype does not record your voice, so type what you would say.') : '') +
        (talk ? '<h4>Live transcript</h4>' + bubbles() + facts([['Reply delay', 'Not measured in the prototype. Aim: ' + a.delay], ['Would hand off', /connect|person|team/i.test(talk[talk.length - 1][1]) ? 'Yes' : 'No']]) : '<p class="muted">Type as if you are the buyer. The prototype answers from the script and knowledge on these tabs, without AI.</p>') +
        '<div class="input-group">' + U.input('say', '', 'What the buyer says', ' placeholder="For example: What is the price of a 3 BHK?"') + btn('send', 'Send', 'send') + '</div>' +
        '<h4>Test call to your own phone</h4>' + grid(inp('testNo', a.testNo, 'Your mobile number', ' type="tel"')) + '<div class="row">' + btn('ring', 'Ring me', 'phone') + '</div>' +
        '<h4>Sample calls</h4>' + table(['Sample buyer', 'What should happen', '<span class="visually-hidden">Actions</span>'], a.samples.map(function (r, i) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td><div class="row">' + btn('runsample', 'Try it', 'play', '', i) + U.iconBtn('drops', i, 'trash', 'Remove sample call') + '</div></td></tr>'; }).join('')) +
        '<div class="row">' + btn('addsample', 'Add sample call', 'plus') + btn('upsample', 'Upload a recording', 'upload') + '<input type="file" name="rec" accept=".mp3,.wav,.m4a" hidden></div>';
    },
    publish: function (a) {
      var checks = ready(a), ok = checks.every(function (c) { return c[1]; });
      return '<ul class="rows">' + checks.map(function (c) { return '<li><span class="tile ' + (c[1] ? 'tile--green' : 'tile--brand') + '">' + ico(c[1] ? 'check' : 'x') + '</span><div class="grow"><b>' + c[0] + '</b></div>' + tag(c[1] ? 'Done' : 'Missing', c[1] ? 'green' : 'red') + '</li>'; }).join('') + '</ul>' +
        '<div class="row">' + btn('publish', a.version ? 'Publish new version' : 'Publish', 'check', 'btn--primary') + '</div>' + (ok ? '' : '<p class="muted">Finish the missing items to publish.</p>') + (a.dirty && a.version ? note('Changes are in draft. Live calls use version ' + a.version + '.') : '') +
        '<h4>Versions</h4>' + (a.versions.length ? table(['Version', 'Published', '<span class="visually-hidden">Actions</span>'], a.versions.map(function (v, i) { return '<tr><td><b>' + v[0] + '</b></td><td>' + v[1] + '</td><td>' + (i === 0 ? tag('Live', 'green') : btn('restore', 'Roll back to this', '', '', i)) + '</td></tr>'; }).join('')) : '<p class="muted">Nothing published yet.</p>');
    }
  };
  function drawAgent() {
    if (!editRoot) return;
    var a = A();
    if (!a) { editRoot.innerHTML = ''; return; }
    if (!atabs(a).some(function (t) { return t[0] === atab; })) atab = 'basics';
    byId('agent-title').textContent = a.name || 'Agent'; byId('agent-crumb').textContent = a.name || 'Agent';
    editRoot.innerHTML = card(a.name, tabs(atabs(a), atab, 'Agent setup') + error(aerr) + PANELS[atab](a) +
      '<div class="row row--between conn-foot">' + (ai() ? btn('toggle', a.on ? 'Switch off' : 'Switch on', '', a.on ? 'btn--danger' : '') : '<span data-ai></span>') + btn('save', 'Save', '', 'btn--primary') + '</div>', tag(!ai() ? 'Paused: AI is off' : a.on ? 'On' : 'Off', !ai() ? 'amber' : a.on ? 'green' : 'line'));
    U.enhance(editRoot);
    var strip = $('.tabs [aria-selected="true"]', editRoot);
    if (strip) strip.parentNode.scrollLeft = strip.getBoundingClientRect().left - strip.parentNode.getBoundingClientRect().left - 40;
  }
  function switchOn(a) {
    if (!ai()) return AIOFF;
    if (a.on) { a.on = false; say(a.name + ' is off.'); return ''; }
    if (!a.version) return 'Publish the agent before switching it on.';
    if (stopped) return 'All AI calls are stopped. Allow them again on the AI voice agents page.';
    if (capState() === 'reached') return 'The spending limit is reached. Raise it in Results and cost.';
    if (hasOut(a) && !law.done) return 'Outgoing AI calls stay off until the lawyer check is recorded in Call rules and consent.';
    a.on = true; say(a.name + ' is on. It calls only after a phone line is connected.'); return '';
  }
  function reply(a, text) {
    var t = text.toLowerCase();
    var out = a.optOut.split('\n').filter(function (p) { return p.trim() && t.indexOf(p.trim().toLowerCase()) > -1; }).length;
    if (out || /\bstop\b|do not call|don't call/.test(t)) return ['Understood. I will not call you again. Thank you.', 'Opt-out rule. The call ends and later calls are blocked'];
    if (/discount|offer|reduce|negotiat/.test(t)) return a.tPrice ? ['Our sales manager decides on prices. I am connecting you to him now.', 'Hand-off rule: price'] : ['I cannot offer a discount. I can share the price list.', 'Price list'];
    if (/refund|payment|loan|emi/.test(t) && a.tMoney) return ['Money questions are handled by our team. I am connecting you now.', 'Hand-off rule: money'];
    if (/complain|angry|bad|waited/.test(t) && a.tComplaint) return ['I am sorry. I am connecting you to a person in our team now.', 'Hand-off rule: complaint'];
    if (/are you (a )?(bot|real|ai|human)|is this (a )?(bot|robot)/.test(t)) return ['I am an AI assistant of Sunrise Developers.', 'Always answers honestly'];
    if (/person|human|manager/.test(t)) return ['Of course. I am connecting you to our team now.', 'Hand-off rule: asked for a person'];
    if (/price|cost|rate/.test(t)) return a.kPrice ? ['From our price list, a 3 BHK at Skyline Towers starts at ₹1.1 Cr. Would you like to visit this week?', 'Price list'] : ['I will ask a team member to share the price with you.', 'Price list is off'];
    if (/visit|see the|site/.test(t)) return a.aBook ? ['I can book a visit. Is Saturday at 11 am good for you?', 'Free visit times'] : ['I will ask a team member to call you about a visit.', ''];
    var hit = a.kFaq && a.faqs.filter(function (f) { return f[0].toLowerCase().split(/\W+/).filter(function (w) { return w.length > 4 && t.indexOf(w) > -1; }).length; })[0];
    if (hit) return [hit[1], 'Your answer to “' + hit[0] + '”'];
    return a.tUnsure ? ['I am not sure about that. I will ask a person to help you.', 'Hand-off rule: not sure'] : ['Could you tell me a little more?', ''];
  }
  function heard(a, text) { talk = talk || [['Agent', a.opening]]; var r = reply(a, text); talk.push(['Buyer', text], ['Agent', r[0], r[1]]); }

  if (listRoot) {
    wire(listRoot, function (el) { line32[el.name] = el.value; }, function (el) {
      if (el.name === 'on') { var a = agents[el.dataset.i], why = switchOn(a); if (why) say(why); drawList(); drawAgent(); }
      else line32[el.name] = el.value;
    }, function (t) {
      var i = +t.dataset.i, act = t.dataset.act;
      if (act === 'open') { cur = i; atab = 'basics'; aerr = ''; talk = null; drawAgent(); go('voiceagent'); }
      else if (act === 'dup') { var c = JSON.parse(JSON.stringify(agents[i])); Object.assign(c, { name: c.name + ' copy', on: false, version: 0, versions: [], dirty: true }); agents.push(c); drawList(); say('Copy made as a draft.'); }
      else if (act === 'drop') U.ask('Delete ' + agents[i].name + '?', 'Its setup and versions are removed. Past calls stay on the leads.', 'Delete agent', function () { agents.splice(i, 1); cur = 0; drawList(); drawAgent(); });
      else if (act === 'stopall') stopAll();
      else if (act === 'allow') { stopped = false; drawList(); say('AI calls are allowed again. Switch on the agents you want.'); }
      else if (act === 'speech') { var k = t.dataset.i, mine_ = agents.map(function (a) { return a[k]; }); speechDialog(k, mine_[0] || Object.keys(SPEECH[k].list)[0], function () { drawList(); drawAgent(); }); }
      else if (act === 'line32') {
        if (line32.on) line32.on = false;
        else { line32.err = !phoneOk(line32.no) ? 'Enter your Plivo number with its country code.' : !line32.authId.trim() || !(line32.token || line32.tail) ? 'Enter the Plivo Auth ID and token.' : !phoneOk(line32.transfer) ? 'Enter the phone number to transfer to.' : stopped ? 'All AI calls are stopped. Allow them first.' : ''; line32.on = !line32.err; if (line32.on && line32.token) { line32.tail = line32.token.trim().slice(-4); line32.token = ''; } if (line32.on) say('Saved. It is ready to connect.'); }
        drawList();
      }
    });
    var box = U.dialog('ed-newagent');
    box.innerHTML = '<form action="#" novalidate><div class="modal-head"><h2 id="ed-newagent-h">New voice agent</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body stack gap-md">' +
      field('What should it do?', U.select('nkind', Object.keys(KINDS), Object.keys(KINDS)[0], 'What should it do?')) +
      '<div class="field"><label for="na-name">Agent name</label><input class="input" id="na-name" autocomplete="off" placeholder="For example: Weekend call answerer"><span class="help help--error" id="na-err"></span></div></div><div class="modal-foot"><button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn btn--primary btn--lg">Create agent</button></div></form>';
    U.enhance(box);
    box.addEventListener('change', function (e) { e.stopPropagation(); });
    box.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation();
      var name = $('#na-name').value.trim();
      $('#na-err').textContent = !name ? 'Enter a name for the agent.' : agents.some(function (a) { return a.name.toLowerCase() === name.toLowerCase(); }) ? 'An agent has this name. Choose another.' : '';
      if ($('#na-err').textContent) return;
      agents.push(agent(name, $('[name="nkind"]', box).value, { number: 'Choose a number' })); cur = agents.length - 1; atab = 'basics'; aerr = ''; talk = null;
      box.close(); drawList(); drawAgent(); go('voiceagent'); say('Draft agent created.');
    });
    on('agent-new', function () { $('#na-name').value = ''; $('#na-err').textContent = ''; box.showModal(); });
  }

  if (editRoot) {
    wire(editRoot, function (el) {
      var a = A(), q = el.closest('[data-q]'), o = el.closest('[data-o]'), f = el.closest('[data-f]');
      if (el.name === 'say') return;
      if (el.name === 'question') a.questions[q.dataset.q] = el.value;
      else if (el.name === 'objSay') a.objections[o.dataset.o][0] = el.value;
      else if (el.name === 'objReply') a.objections[o.dataset.o][1] = el.value;
      else if (el.name === 'faqQ') a.faqs[f.dataset.f][0] = el.value;
      else if (el.name === 'faqA') a.faqs[f.dataset.f][1] = el.value;
      else a[el.name] = el.value;
      if (el.name !== 'testNo') a.dirty = true;
    }, function (el) {
      var a = A(), file;
      if (el.type === 'file') {
        file = el.files[0]; if (!file) return;
        if (el.name === 'rec') { var badRec = window.vbBadFile(file, 'mp3|wav|m4a', 25, 'an MP3, WAV or M4A'); if (badRec) aerr = badRec; else { a.samples.push([file.name, 'Listen and note what it should do']); aerr = ''; } }
        else if (!/\.(pdf|docx|txt)$/i.test(file.name)) aerr = 'Choose a PDF, Word or text file.';
        else if (file.size > 10 * 1024 * 1024) aerr = 'This file is over 10 MB. Choose a smaller one.';
        else { a.files.push(file.name); a.kDocs = true; a.dirty = true; aerr = ''; }
        setTimeout(drawAgent, 0);
        return;
      }
      if (!el.name) return;
      a.dirty = true;
      if (/^lg:/.test(el.name)) a.langs[el.name.slice(3)] = el.checked;
      else if (/^ans:/.test(el.name)) { var n = nums[+el.name.slice(4)]; n.agent = el.checked ? a.name : 'Team answers'; if (!el.checked && a.number === n.no) a.number = 'Choose a number'; else if (el.checked && a.number === 'Choose a number') a.number = n.no; drawNums(); }
      else if (el.name === 'dir') a.dir = Object.keys(DIRS).filter(function (k) { return DIRS[k] === el.value; })[0];
      else { a[el.name] = val(el); if (el.name === 'kind') a.dir = KINDS[el.value][0]; }
      setTimeout(function () { drawAgent(); drawList(); }, 0);
    }, function (t) {
      var a = A(), i = +t.dataset.i, act = t.dataset.act;
      function changed() { a.dirty = true; drawAgent(); }
      if (t.dataset.tab) { atab = t.dataset.tab; aerr = ''; drawAgent(); }
      else if (act === 'speech') speechDialog(t.dataset.i, a[t.dataset.i], function () { drawAgent(); drawList(); });
      else if (act === 'addq') { a.questions.push(''); changed(); }
      else if (act === 'dropq') { a.questions.splice(i, 1); changed(); }
      else if (act === 'upq' || act === 'downq') { U.move(a.questions, i, act === 'upq' ? -1 : 1); changed(); }
      else if (act === 'addo') { a.objections.push(['', '']); changed(); }
      else if (act === 'dropo') { a.objections.splice(i, 1); changed(); }
      else if (act === 'addf') { a.faqs.push(['', '']); changed(); }
      else if (act === 'dropf') { a.faqs.splice(i, 1); changed(); }
      else if (act === 'addfile') $('[name="file"]', editRoot).click();
      else if (act === 'upsample') $('[name="rec"]', editRoot).click();
      else if (act === 'dropfile') { a.files.splice(i, 1); changed(); }
      else if (act === 'drops') { a.samples.splice(i, 1); changed(); }
      else if (act === 'addsample') modal({ title: 'Add a sample call', s: { q: '', want: '' }, yes: 'Add', body: function (s) { return grid(inp('q', s.q, 'What the buyer says') + inp('want', s.want, 'What should happen')); }, onYes: function (s) { if (!s.q.trim() || !s.want.trim()) return 'Fill in both lines.'; a.samples.push([s.q.trim(), s.want.trim()]); changed(); } });
      else if (act === 'runsample') { talk = [['Agent', a.opening]]; heard(a, a.samples[i][0].replace(/^(Asks|Says) (for |the )?/i, '')); drawAgent(); $('.ed-talk', editRoot).scrollIntoView({ block: 'nearest' }); }
      else if (act === 'sample') say('Voice samples play in the real product.');
      else if (act === 'mic') { mic = !mic; drawAgent(); }
      else if (act === 'lines') go('phoneline');
      else if (act === 'start') { talk = [['Agent', a.opening]]; drawAgent(); }
      else if (act === 'send') {
        var text = $('[name="say"]', editRoot).value.trim();
        if (!text) { say('Type what the buyer says first.'); return; }
        heard(a, text); drawAgent(); $('[name="say"]', editRoot).focus();
      }
      else if (act === 'ring') { aerr = phoneOk(a.testNo) ? '' : 'Enter your mobile number with 10 digits.'; drawAgent(); if (!aerr) testCall(a.testNo, a.name); }
      else if (act === 'save') {
        aerr = !a.name.trim() ? 'Enter a name for the agent.' : !SAYS_AI.test(a.opening) ? 'The opening line must say it is an AI assistant.' : '';
        drawAgent(); if (!aerr) { drawList(); say('Saved as a draft.'); }
      }
      else if (act === 'publish') {
        var missing = ready(a).filter(function (c) { return !c[1]; });
        aerr = missing.length ? 'Not ready yet: ' + missing[0][0].toLowerCase() + '.' : '';
        if (!aerr) { a.version = (a.versions[0] ? Math.max.apply(null, a.versions.map(function (v) { return v[0]; })) : 0) + 1; a.versions.unshift([a.version, '13 December, Ravi Kumar']); a.dirty = false; say('Version ' + a.version + ' published.'); }
        drawAgent(); drawList();
      }
      else if (act === 'restore') { var v = a.versions.splice(i, 1)[0]; a.versions.unshift(v); a.version = v[0]; drawAgent(); drawList(); say('Version ' + v[0] + ' is live.'); }
      else if (act === 'toggle') { var why = switchOn(a); if (why) { if (!a.version) atab = 'publish'; aerr = why; } else aerr = ''; drawAgent(); drawList(); }
    });
    editRoot.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.name === 'say') { e.preventDefault(); $('[data-act="send"]', editRoot).click(); } });
  }

  /* ================= outbound call campaigns ================= */
  var campRoot = byId('camp-root');
  var camps = [
    { name: 'Lake Vista launch invite', agent: 'Follow-up caller', number: '+91 40 4567 1200', state: 'Running', total: 240, done: 96, answered: 58, booked: 11, optout: 3, failed: 7 },
    { name: 'Quiet leads from October', agent: 'Follow-up caller', number: '+91 40 4567 1200', state: 'Paused', total: 180, done: 40, answered: 21, booked: 2, optout: 4, failed: 3 }
  ];
  var draft = null, campErr = '', viewCamp = -1;
  var CT = { 'Paused, AI off': 'amber', Running: 'green', Paused: 'amber', Planned: 'blue', Stopped: 'red', Done: 'line' };
  var BASE = { 'All projects': 420, 'Skyline Towers': 186, 'Green Meadows': 140, 'Lake Vista': 94 };
  function count(x) {
    var n = BASE[x.project] * { 'Any stage': 1, 'New': .34, 'Contacted': .28, 'Visit done': .16, 'Lost': .22 }[x.stage] * { 'Any interest': 1, 'Hot': .2, 'Warm': .45, 'Cold': .35 }[x.interest] * (x.source === 'Any source' ? 1 : .3) * { 'Any age': 1, 'New in the last 7 days': .15, 'Older than 30 days': .6, 'Older than 90 days': .3 }[x.age] * { 'Any time': 1, 'More than 7 days ago': .6, 'More than 30 days ago': .3 }[x.quiet];
    n = Math.round(n); var noConsent = Math.round(n * .31), dnd = Math.round(n * .08), opted = Math.round(n * .02), hours = x.window === '8 pm to 10 pm' ? n - noConsent - dnd - opted : 0;
    return { all: n, noConsent: noConsent, dnd: dnd, opted: opted, hours: hours, call: n - noConsent - dnd - opted - hours };
  }
  function estimate(x, c) { var minutes = Math.round(c.call * 1.4); return { minutes: minutes, cost: minutes * 4.6, days: Math.max(1, Math.ceil(c.call / (+x.daily || 1))) }; }
  function builder() {
    var x = draft, c = count(x), e = estimate(x, c);
    return card('New campaign', error(campErr) + grid(inp('name', x.name, 'Campaign name') + sel('agent', agents.filter(hasOut).map(function (a) { return a.name; }), x.agent, 'Voice agent') + sel('number', nums.map(function (n) { return n.no; }), x.number, 'Call from')) +
      '<h4>Who to call</h4>' + grid(sel('project', PROJECTS, x.project, 'Project') + sel('stage', ['Any stage', 'New', 'Contacted', 'Visit done', 'Lost'], x.stage, 'Lead stage') + sel('interest', ['Any interest', 'Hot', 'Warm', 'Cold'], x.interest, 'Interest') + sel('source', ['Any source', '99acres', 'MagicBricks', 'Meta ads', 'Website'], x.source, 'Source') + sel('age', ['Any age', 'New in the last 7 days', 'Older than 30 days', 'Older than 90 days'], x.age, 'Lead age') + sel('quiet', ['Any time', 'More than 7 days ago', 'More than 30 days ago'], x.quiet, 'Last contact')) +
      kpis([['Matching leads', c.all], ['Not called', c.all - c.call], ['Will be called', c.call]]) +
      facts([['No recorded consent', String(c.noConsent)], ['On DND or NCPR', String(c.dnd)], ['Opted out', String(c.opted)], ['Outside allowed hours', String(c.hours)]]) +
      '<h4>When</h4>' + grid(sel('start', ['Now', 'Tomorrow 10 am', 'Monday 10 am'], x.start, 'Start') + sel('window', ['10 am to 1 pm', '10 am to 7 pm', '4 pm to 8 pm', '8 pm to 10 pm'], x.window, 'Call between', 'Allowed: 9 am to 9 pm') + sel('days', ['Every day', 'Monday to Saturday', 'Monday to Friday'], x.days, 'Calling days') + sel('retries', ['0', '1', '2'], x.retries, 'Try again if no answer') + sel('gap', ['1 hour', '4 hours', '1 day'], x.gap, 'Wait between tries') + sel('rate', ['1', '3', '5'], x.rate, 'Calls at the same time') + inp('daily', x.daily, 'Most calls in a day', ' inputmode="numeric"')) +
      facts([['Estimated minutes', String(e.minutes)], ['Estimated cost', rupees(e.cost)], ['Finishes in about', e.days + (e.days > 1 ? ' days' : ' day')]]) +
      '<div class="row row--between conn-foot">' + btn('cancel', 'Cancel') + btn('launch', 'Start campaign', 'phone', 'btn--primary') + '</div>', '', 't-gap');
  }
  /* a running or planned campaign shows as paused while AI is off, and carries on when AI is back */
  function campState(c) { return !ai() && /Running|Planned/.test(c.state) ? 'Paused, AI off' : c.state; }
  function live(c) {
    var running = campState(c) === 'Running', talking = running ? 2 : 0, ringing = running ? 3 : 0, queued = Math.max(0, c.total - c.done - talking - ringing);
    var rows = (talking ? [['Meera Rao', 'Talking', '1:12'], ['Arjun Reddy', 'Talking', '0:40'], ['Vikram Singh', 'Ringing', ''], ['Anita Desai', 'Ringing', ''], ['Deepa K.', 'Ringing', '']] : []).concat(c.done ? [['Priya Sharma', 'Done', 'Visit booked'], ['Sana Joshi', 'Done', 'Call back later'], ['Harish M.', 'Failed', 'Switched off']] : []).concat(queued ? [['Kavya S.', 'Queued', ''], ['Lokesh B.', 'Queued', '']] : []);
    return card('Live: ' + c.name, kpis([['Queued', queued], ['Ringing', ringing], ['Talking', talking], ['Done', c.done - c.failed]]) + facts([['Failed', String(c.failed)], ['Opted out', String(c.optout)]]) + bar(c.done / c.total * 100) +
      (rows.length ? table(['Buyer', 'Now', 'Note'], rows.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + tag(r[1], { Talking: 'green', Ringing: 'blue', Done: 'line', Failed: 'red', Queued: 'line' }[r[1]]) + '</td><td>' + r[2] + '</td></tr>'; }).join('')) : '<p class="muted">No calls yet.</p>') +
      '<div class="row">' + (!ai() ? '' : c.state === 'Running' ? btn('pause', 'Pause', '', '', viewCamp) : /Paused|Planned|Stopped/.test(c.state) ? btn('pause', 'Resume', '', 'btn--primary', viewCamp) : '') + (/Running|Paused|Planned/.test(c.state) ? btn('stop', 'Stop campaign', '', 'btn--danger', viewCamp) : '') + btn('closeview', 'Close') + '</div>', tag(campState(c), CT[campState(c)]), 't-gap');
  }
  function drawCamps() {
    if (!campRoot) return;
    campRoot.innerHTML = (stopped ? '<div class="alert alert--red">' + ico('alert') + '<div><b>All AI calls are stopped.</b></div>' + btn('allow', 'Allow AI calls again') + '</div>' : '') + capBanner() + (law.done ? '' : '<div class="alert alert--amber">' + ico('alert') + '<div><b>Outgoing AI calls are blocked.</b> Record the lawyer’s TRAI check first.</div><a class="btn" href="#callrules">Record it</a></div>') +
      '<div class="card card--pad0">' + table(['Campaign', 'Agent', 'Progress', 'Answered', 'Visits', 'Opted out', 'Status', '<span class="visually-hidden">Actions</span>'], camps.map(function (c, i) {
        return '<tr><td><b>' + esc(c.name) + '</b></td><td>' + esc(c.agent) + '</td><td>' + bar(c.done / c.total * 100) + ' ' + c.done + ' of ' + c.total + '</td><td>' + c.answered + '</td><td>' + c.booked + '</td><td>' + c.optout + '</td><td>' + tag(campState(c), CT[campState(c)]) + '</td><td><div class="row">' + btn('view', 'View', 'eye', '', i) + (ai() && /Running|Paused|Planned/.test(c.state) ? btn('pause', c.state === 'Running' ? 'Pause' : 'Resume', '', '', i) : '') + '</div></td></tr>';
      }).join('')) + '</div>' + (viewCamp > -1 && camps[viewCamp] ? live(camps[viewCamp]) : '') + (draft ? builder() : '') + note('Sample figures. Real calls need a connected phone line.');
    U.enhance(campRoot);
  }
  function mayCall() { return !ai() ? AIOFF : stopped ? 'All AI calls are stopped. Allow them again first.' : !law.done ? 'Outgoing AI calls stay off until the lawyer check is recorded in Call rules and consent.' : capState() === 'reached' ? 'The spending limit is reached. Raise it in Results and cost.' : ''; }
  if (campRoot) {
    wire(campRoot, function (el) { if (draft) draft[el.name] = el.value; }, function (el) { if (draft && el.name) { draft[el.name] = val(el); setTimeout(drawCamps, 0); } }, function (t) {
      var i = +t.dataset.i, act = t.dataset.act;
      if (act === 'pause') { var c = camps[i]; if (c.state !== 'Running') { var why = mayCall(); if (why) { say(why); return; } } c.state = c.state === 'Running' ? 'Paused' : 'Running'; drawCamps(); say(c.name + ' is ' + c.state.toLowerCase() + '.'); }
      else if (act === 'view') { viewCamp = i; drawCamps(); }
      else if (act === 'closeview') { viewCamp = -1; drawCamps(); }
      else if (act === 'stop') U.ask('Stop this campaign?', 'No more calls are made for it. Calls in progress end politely.', 'Stop campaign', function () { camps[i].state = 'Stopped'; drawCamps(); });
      else if (act === 'allow') { stopped = false; drawCamps(); drawList(); }
      else if (act === 'cancel') { draft = null; drawCamps(); }
      else if (act === 'launch') {
        var n = count(draft), x = draft;
        campErr = !x.name.trim() ? 'Enter a name for the campaign.' : !n.call ? (n.hours ? 'This window is outside allowed hours. Choose a time between 9 am and 9 pm.' : 'Nobody can be called with these filters. Widen them.') : !/^\d+$/.test(x.daily) || !+x.daily ? 'Enter the most calls to make in a day.' : mayCall();
        if (campErr) return drawCamps();
        var e = estimate(x, n);
        modal({ title: 'Start this campaign?', body: function () { return facts([['Will be called', String(n.call)], ['Not called', String(n.all - n.call)], ['Start', x.start], ['Window', x.window + ', ' + x.days], ['Estimated cost', rupees(e.cost)]]); }, yes: 'Start campaign',
          onYes: function () { camps.unshift({ name: x.name.trim(), agent: x.agent, number: x.number, state: x.start === 'Now' ? 'Running' : 'Planned', total: n.call, done: 0, answered: 0, booked: 0, optout: 0, failed: 0 }); draft = null; viewCamp = 0; drawCamps(); say('Campaign saved. No calls are made in the prototype.'); } });
      }
    });
    on('camp-new', function () {
      if (!ai()) return say(AIOFF);
      campErr = '';
      draft = { name: '', agent: 'Follow-up caller', number: nums[0] ? nums[0].no : '', project: 'All projects', stage: 'Any stage', interest: 'Any interest', source: 'Any source', age: 'Any age', quiet: 'Any time', start: 'Now', window: '10 am to 7 pm', days: 'Monday to Saturday', retries: '1', gap: '4 hours', rate: '3', daily: '100' };
      drawCamps(); $('[name="name"]', campRoot).focus();
    });
    on('camp-stop', stopAll);
  }

  /* ================= AI call results and cost ================= */
  var rvRoot = byId('repvoice-root');
  function drawVoiceRep() {
    if (!rvRoot) return;
    var list = calls.filter(function (c) { return c.ai; });
    rvRoot.innerHTML =capBanner() + kpis([['Cost per call', '₹6.40'], ['Cost per lead', '₹31'], ['AI minutes this month', '338'], ['Minute credits left', String(money.minutes)]]) +
      card('AI calls', table(['Buyer', 'When', 'Outcome and next step', 'Quality', 'Cost', '<span class="visually-hidden">Actions</span>'], list.map(function (c) { return '<tr><td><b>' + esc(c.who) + '</b></td><td>' + c.day + ', ' + c.when + '</td><td class="is-long"><b>' + esc(c.outcome) + '</b><br><span class="muted xs">' + esc(c.next) + '</span></td><td>' + c.score + ' of 100</td><td>₹' + (c.cost.phone + c.cost.stt + c.cost.tts + c.cost.model).toFixed(2) + '</td><td><div class="row">' + (ai('callsum') ? '<button type="button" class="icon-btn" data-act="summary" data-i="' + c.id + '" data-ai="callsum" aria-label="Summary of the call with ' + esc(c.who) + '">' + ico('report') + '</button>' : (ai() ? '' : '<span data-ai="callsum"></span>')) + U.iconBtn('open', c.id, 'eye', 'Transcript of the call with ' + c.who) + '</div></td></tr>'; }).join(''))) +
      '<div class="grid-2">' + card('Where the money goes, this month', [['Phone line', 540], ['Speech to text', 370], ['Text to speech', 760], ['AI model', 470]].map(function (r) { return '<div class="stack"><div class="row row--between"><span>' + r[0] + '</span><b>' + rupees(r[1]) + '</b></div>' + bar(r[1] / 8) + '</div>'; }).join('')) +
      card('Limits and credits', '<div class="row row--between"><span>This month</span><b>' + rupees(money.used) + ' of ' + rupees(money.month) + '</b></div>' + bar(money.used / money.month * 100) + '<div class="row row--between"><span>Today</span><b>' + rupees(money.today) + ' of ' + rupees(money.day) + '</b></div>' + bar(money.today / money.day * 100) +
        grid(inp('month', money.month, 'Monthly hard limit in rupees', ' inputmode="numeric"') + inp('day', money.day, 'Daily hard limit in rupees', ' inputmode="numeric"')) + '<p class="xs muted">A warning shows at 80 in 100. At the limit AI calls stop and calls ring your team.</p><div class="row">' + btn('savecap', 'Save limits', '', 'btn--primary') + btn('topup', 'Top up minutes', 'plus') + '</div>') + '</div><p class="note">Sample figures.</p>';
    U.enhance(rvRoot);
  }
  if (rvRoot) wire(rvRoot, function (el) { money['_' + el.name] = el.value; }, null, function (t) {
    var a = t.dataset.act;
    if (a === 'savecap') {
      var m = money._month !== undefined ? money._month : money.month, day = money._day !== undefined ? money._day : money.day;
      if (!/^\d+$/.test(m) || !+m || !/^\d+$/.test(day) || !+day) return say('Enter both limits as whole rupees.');
      if (+day > +m) return say('The daily limit cannot be more than the monthly limit.');
      money.month = m; money.day = day; drawVoiceRep(); drawList(); drawCamps(); say('Limits saved.');
    }
    else if (a === 'topup') modal({ title: 'Top up minute credits', s: { pack: '500 minutes' }, yes: 'Open billing', body: function (s) { return grid(sel('pack', ['500 minutes', '1,000 minutes', '5,000 minutes'], s.pack, 'Pack')) + note('A person pays on the billing page. Nothing is charged from here.'); }, onYes: function () { go('billing'); } });
    else if (a === 'open') openCall(+t.dataset.i);
    else if (a === 'summary') { var c = byCall(+t.dataset.i); modal({ title: 'AI call with ' + c.who, body: function () { return '<p>' + esc(c.summary) + '</p><div class="alert">' + ico('bolt') + '<div><b>Next step.</b> ' + esc(c.next) + '</div></div><p class="xs muted">Written by AI from the transcript. Check before you act on it.</p>'; } }); }
  });

  /* ================= call rules and consent ================= */
  var crRoot = byId('callrules-root');
  var consents = [['Priya Sharma', '13 Dec 2026, 9:41 am', 'Enquiry form tick box', 'System', '99acres form entry 4471'], ['Meera Rao', '2 Dec 2026, 4:15 pm', 'Enquiry form tick box', 'System', 'Skyline form entry 912'], ['Rahul Verma', '28 Nov 2026, 11:02 am', 'Said yes on a call', 'Sneha N.', 'Call recording, 28 Nov']];
  var refused = [['Today, 10:05 am', 'Neha Kapoor', 'No recorded consent'], ['Today, 9:00 am', 'Vikram Singh', 'On DND or NCPR'], ['Yesterday, 9:30 pm', 'Arjun Reddy', 'Outside allowed hours'], ['Yesterday, 6:00 pm', 'Kiran Tiwari', 'Opted out']];
  var heads = [['+91 40 4567 1200', 'Registered', 'SUNRSE'], ['+91 40 4567 1201', 'Registration in progress', '']];
  var keep = { rec: '1 year', script: '1 year', audio: true };
  function drawRules() {
    if (!crRoot) return;
    crRoot.innerHTML = card('TRAI rules checked by a lawyer', law.done ? facts([['Checked by', law.by], ['On', law.when]]) + '<div class="row">' + btn('unlaw', 'Remove this record') + '</div>' : note('Outgoing AI calls stay blocked until this is recorded.', true) + grid(inp('lawBy', law.lawBy || '', 'Checked by') + inp('lawWhen', law.lawWhen || '13 December 2026', 'On')) + '<div class="row">' + btn('law', 'Record the check', 'check', 'btn--primary') + '</div>', tag(law.done ? 'Recorded' : 'Not recorded', law.done ? 'green' : 'red')) +
      '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">Consent for AI calls</h3><div class="end">' + btn('consent', 'Record consent', 'plus', 'btn--primary') + '</div></div>' + table(['Buyer', 'When', 'How', 'Who recorded it', 'Proof'], consents.map(function (c) { return '<tr>' + c.map(function (v, i) { return '<td>' + (i ? esc(v) : '<b>' + esc(v) + '</b>') + '</td>'; }).join('') + '</tr>'; }).join('')) + '</div>' +
      card('Calls that were refused', table(['When', 'Buyer', 'Why'], refused.map(function (r) { return '<tr><td>' + r[0] + '</td><td><b>' + r[1] + '</b></td><td>' + tag(r[2], 'amber') + '</td></tr>'; }).join(''))) +
      '<div class="grid-2">' + card('Before every outgoing call', '<ul class="rows">' + sw('_a', true, 'Recorded consent', 'No consent, no call', true) + sw('_b', true, 'DND and NCPR check', 'Checked before every call', true) + sw('_c', true, 'Allowed hours', '9 am to 9 pm. A lawyer must confirm this window', true) + sw('_d', true, 'Opt-out', '“Stop calling me” ends the call and blocks later calls', true) + '</ul>') +
      card('Keeping recordings and transcripts', grid(sel('rec', ['90 days', '1 year', '2 years'], keep.rec, 'Keep recordings at the provider for') + sel('script', ['90 days', '1 year', '2 years'], keep.script, 'Keep transcripts for')) + '<ul class="rows">' + sw('audio', keep.audio, 'Delete audio copies after transcription', 'VelBEE keeps the text, not the sound', true) + '</ul><div class="row">' + btn('keep', 'Save', '', 'btn--primary') + '<a class="btn" href="#calls">Delete one recording</a></div>') + '</div>' +
      card('Registered numbers and headers', table(['Number', 'DLT or TRAI status', 'Header'], heads.map(function (h) { return '<tr><td><b>' + h[0] + '</b></td><td>' + h[1] + '</td><td>' + (h[2] || 'Not set') + '</td></tr>'; }).join('')) + '<div class="row"><a class="btn" href="#numbers">Change on the number</a></div>') +
      card('Deletion log', table(['When', 'What', 'Why or who'], deletions.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; }).join('')));
    U.enhance(crRoot);
  }
  if (crRoot) wire(crRoot, function (el) { law[el.name] = el.value; }, function (el) { if (el.name in keep) keep[el.name] = val(el); }, function (t) {
    var a = t.dataset.act;
    if (a === 'law') { if (!(law.lawBy || '').trim()) return say('Enter who checked the rules.'); law.done = true; law.by = law.lawBy.trim(); law.when = law.lawWhen || '13 December 2026'; drawRules(); drawCamps(); say('Recorded.'); }
    else if (a === 'unlaw') U.ask('Remove the lawyer check?', 'Outgoing AI calls and campaigns are blocked until it is recorded again.', 'Remove record', function () { law.done = false; camps.forEach(function (c) { if (c.state === 'Running') c.state = 'Paused'; }); agents.forEach(function (x) { if (hasOut(x)) x.on = false; }); drawRules(); drawCamps(); drawList(); drawAgent(); });
    else if (a === 'keep') say('Retention saved.');
    else if (a === 'consent') consentDialog('Priya Sharma', drawRules);
  });
  function consentDialog(who, done) {
    modal({ title: 'Record consent for AI calls', s: { who: who, how: 'Said yes on a call', proof: '' }, yes: 'Record consent',
      body: function (s) { return grid(sel('who', ['Priya Sharma', 'Meera Rao', 'Arjun Reddy', 'Neha Kapoor', 'Rahul Verma', 'Sana Joshi'], s.who, 'Buyer') + sel('how', ['Said yes on a call', 'Enquiry form tick box', 'Written on paper', 'Replied yes on WhatsApp'], s.how, 'How they agreed') + inp('proof', s.proof, 'Proof', ' placeholder="For example: recording of 13 Dec, 10:12 am"')) + note('Saved with today’s date and your name.'); },
      onYes: function (s) { if (!s.proof.trim()) return 'Say where the proof is, so it can be shown later.'; consents.unshift([s.who, '13 Dec 2026, just now', s.how, 'Ravi Kumar', s.proof.trim()]); done(); say('Consent recorded for ' + s.who + '.'); } });
  }

  function drawAll() { drawNums(); drawCalls(); drawCall(); drawList(); drawAgent(); drawCamps(); drawVoiceRep(); drawRules(); drawLines(); }
  d.addEventListener('vb:role', function () { cf.day = isAgent() ? 'Last 7 days' : 'Today'; cf.tab = 'all'; drawCalls(); drawCall(); });
  drawAll();
  d.addEventListener('vb:ai', function () { if (!ai()) { draft = null; talk = null; } drawAll(); });
  /* agent knowledge follows Company knowledge as it changes */
  window.addEventListener('hashchange', function () { if (location.hash === '#voiceagent') setTimeout(drawAgent, 0); });

  /* ================= additions to other screens ================= */
  /* lead: AI summary, last AI call, consent for AI calls, add to a sequence */
  var lead = byId('v-lead');
  if (lead) {
    var lr = d.createElement('div'); lr.className = 'ed-root grid-2 t-gap'; lead.appendChild(lr);
    var LS = { sum: true, consent: false };
    var drawLead = function () {
      var name = (($('[data-lead-name]', lead) || {}).textContent || 'Priya Sharma').trim();
      var has = consents.filter(function (c) { return c[0] === name; })[0];
      var c = calls.filter(function (x) { return x.who === name && x.summary; })[0];
      var saved = auto('summary') || LS.saved === name;
      var sumCard = !ai('summary') ? '<div data-ai="summary"></div>' : '<div data-ai="summary">' + card('AI lead summary', LS.sum ? '<p>' + esc(name === 'Priya Sharma' ? 'Looking for an east-facing 3 BHK near ₹1.1 Cr. Saw the floor plan, asked about the offer and wants to visit on Saturday.' : 'Recent enquiry. Open the timeline for details; budget and home size may still be missing.') + '</p><div class="row">' + (saved ? '' : btn('savesum', 'Save to the lead', 'check')) + btn('refresh', 'Refresh', 'refresh') + btn('hide', 'Hide', 'x', 'btn--ghost') + '</div>' : '<div class="row">' + btn('show', 'Show summary', 'eye') + '</div>', tag(saved ? 'Written by AI, saved' : 'Suggested by AI')) + '</div>';
      lr.innerHTML = sumCard +
        card('Calls and consent', (c ? facts([['Last call', c.day + ', ' + c.when + ', ' + (c.ai ? 'AI voice agent' : c.by)], ['Outcome', c.outcome]].concat(c.consent ? (ai('callsum') ? [['Summary', c.summary], ['Next step', c.next]] : []).concat([['Transcript', c.talk.length + ' lines']]) : [])) : '<p class="muted">No call with a transcript yet.</p>') +
          facts([['AI call consent', has ? 'Agreed, ' + has[1] + ' (' + has[2] + ')' : 'Not recorded. AI cannot call.']]) +
          '<div class="row">' + (c ? btn('opencall', 'Open call', 'eye', '', c.id) : '') + btn('dial', 'Call now', 'phone') + (has ? '' : btn('consent', 'Record consent', 'shield')) + btn('seq', 'Add to sequence', 'plus') + '</div>');
    };
    wire(lr, null, null, function (t) {
      var a = t.dataset.act, name = (($('[data-lead-name]', lead) || {}).textContent || 'Priya Sharma').trim();
      if (a === 'savesum') { LS.saved = name; drawLead(); say('Summary saved on the lead.'); }
      else if (a === 'refresh') say('Summary is up to date.');
      else if (a === 'hide') { LS.sum = false; drawLead(); }
      else if (a === 'show') { LS.sum = true; drawLead(); }
      else if (a === 'opencall') openCall(+t.dataset.i);
      else if (a === 'dial') dial(name);
      else if (a === 'consent') consentDialog(name, function () { drawLead(); drawRules(); });
      else if (a === 'seq') { if (window.vbEnrol) window.vbEnrol(name); else say('Open Sequences to add this lead.'); }
    });
    window.addEventListener('hashchange', function () { if (location.hash === '#lead') setTimeout(drawLead, 0); });
    d.addEventListener('vb:ai', drawLead);
    drawLead();
  }
  /* privacy: DND means DND and NCPR, and AI call consent has its own page */
  var privacy = byId('v-privacy');
  if (privacy) {
    var dnd = $('input[name="e-pv-dnd"]', privacy);
    if (dnd && dnd.nextSibling && dnd.nextSibling.nodeType === 3) dnd.nextSibling.textContent = 'Check the DND and NCPR registry before calls and SMS';
    var head = $('.app-bar .row', privacy);
    if (head) head.insertAdjacentHTML('afterbegin', '<a class="btn" href="#callrules">AI call consent and rules</a>');
  }
})();
