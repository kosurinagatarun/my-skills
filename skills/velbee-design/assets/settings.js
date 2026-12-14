/* VelBEE prototype: settings screens. Sample data only: nothing is saved, sent or charged.
   Loaded after editors.js, so it uses window.vbUI. */
(function () {
  'use strict';
  var U = window.vbUI;
  if (!U) return;
  var d = document, $ = U.$, $$ = U.$$, esc = U.esc, ico = U.ico, say = U.say;

  /* ---------- small builders ---------- */
  function tag(t, c) { return '<span class="tag tag--' + (c === undefined ? 'line' : c) + '">' + esc(t) + '</span>'; }
  function btn(act, text, icon, cls, i, off) { return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + (i === undefined ? '' : ' data-i="' + esc(i) + '"') + (off ? ' disabled' : '') + '>' + (icon ? ico(icon) : '') + esc(text) + '</button>'; }
  function fld(label, inner, help, bad) { return '<div class="field"><span class="label">' + esc(label) + '</span>' + inner + '<span class="help' + (bad && help ? ' help--error' : '') + '">' + esc(help || '') + '</span></div>'; }
  function wide(x) { return x.replace('<div class="field">', '<div class="field wide">'); }
  function inp(name, value, label, extra, help) { return fld(label, U.input(name, value, label, extra), help); }
  function sel(name, opts, value, label, help, off) { return fld(label, U.select(name, opts, value, label, null, off), help); }
  function area(name, value, label, help, rows) { return '<div class="field wide"><span class="label">' + esc(label) + '</span><textarea class="textarea" name="' + name + '" rows="' + (rows || 3) + '" aria-label="' + esc(label) + '">' + esc(value) + '</textarea>' + (help ? '<span class="help">' + esc(help) + '</span>' : '') + '</div>'; }
  function grid(x) { return '<div class="form-grid">' + x + '</div>'; }
  function ck(name, on, text, off) { return U.check(name, on, esc(text), off); }
  function sw(name, on, title, text, off) { return '<li><div class="grow"><b>' + esc(title) + '</b>' + (text ? '<span>' + esc(text) + '</span>' : '') + '</div>' + U.toggle(name, on, title, off) + '</li>'; }
  function facts(list) { return '<dl class="facts">' + list.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl>'; }
  function table(heads, rows, cls) { return '<div class="table-scroll"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + heads.map(function (h) { return '<th>' + (h || '<span class="visually-hidden">Actions</span>') + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>'; }
  function tr(cells) { return '<tr>' + cells.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }
  function tabs(list, cur, label) { return '<div class="tabs" role="tablist" aria-label="' + esc(label) + '">' + list.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (cur === t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>'; }
  function chips(act, list, cur) { return '<div class="row">' + list.map(function (c) { return '<button type="button" class="chip" data-act="' + act + '" data-i="' + esc(c) + '" aria-pressed="' + (c === cur) + '">' + esc(c) + '</button>'; }).join('') + '</div>'; }
  function card(title, body, side, cls) { return '<div class="card stack gap-md' + (cls ? ' ' + cls : '') + '"><div class="card-head"><h3>' + esc(title) + '</h3>' + (side || '') + '</div>' + body + '</div>'; }
  function state(icon, title, text, action) { return '<div class="state">' + ico(icon) + '<b>' + esc(title) + '</b><p>' + esc(text) + '</p>' + (action || '') + '</div>'; }
  function alert(text, kind, extra) { return '<div class="alert' + (kind ? ' alert--' + kind : '') + '">' + ico(kind === 'red' || kind === 'amber' ? 'alert' : kind === 'green' ? 'check' : 'info') + '<div>' + esc(text) + (extra ? '<div class="row">' + extra + '</div>' : '') + '</div></div>'; }
  function person(p, sub) { return '<div class="person"><span class="avatar ' + (p.av || '') + '">' + esc(initials(p.name)) + '</span><div><b>' + esc(p.name) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div></div>'; }
  function initials(n) { return String(n).split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
  function money(n) { return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function cash(n) { return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function emailOk(v) { return /^\S+@\S+\.\S+$/.test(v); }
  function save(name, text) {
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name; d.body.appendChild(a); a.click(); a.remove(); say(name + ' saved. Sample content.');
  }
  /* mark a control with the permission it needs: core.js hides it from roles without it */
  function pm(perm, html) { return html.replace(/^<(\w+)/, '<$1 data-perm="' + perm + '"'); }
  function may(perm) { return !window.vbState || window.vbState.can(perm); }

  /* ---------- a root that draws itself and keeps its own events ---------- */
  function screen(id, draw, h) {
    var root = d.getElementById(id);
    if (!root) return function () {};
    function render() {
      var a = d.activeElement, key = a && root.contains(a) && (a.getAttribute('data-tab') ? '[data-tab="' + a.getAttribute('data-tab') + '"]' : a.getAttribute('data-act') ? '[data-act="' + a.getAttribute('data-act') + '"]' + (a.getAttribute('data-i') ? '[data-i="' + a.getAttribute('data-i') + '"]' : '') : '');
      root.innerHTML = draw(); U.enhance(root);
      if (h.after) h.after(root);
      var back = key && $(key, root); if (back) back.focus({ preventScroll: true });
    }
    U.own(root, function (el) { if (h.input) h.input(el, root); }, function (el) { if (h.change) h.change(el, render, root); }, function (t) { if (h.click) h.click(t.dataset.act, t.dataset.i, t, render, root); });
    render();
    d.addEventListener('vb:role', render);
    return render;
  }

  /* ---------- one shared pop-up form ---------- */
  function quiet(box) {
    ['click', 'change', 'input'].forEach(function (ev) { box.addEventListener(ev, function (e) { if (ev === 'click' && e.target.closest('.dd')) return; e.stopPropagation(); }); });
  }
  var box = U.dialog('set-dlg'), cur = null;
  quiet(box);
  function read(form) {
    var v = {};
    $$('input, textarea, select', form).forEach(function (el) {
      if (!el.name || el.type === 'file') return;
      if (el.type === 'radio') { if (el.checked) v[el.name] = el.value; }
      else v[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return v;
  }
  /* o: title, body (text or function of the values), ok, danger, run(values) returns an error to keep it open or true to keep it open quietly */
  function form(o) {
    cur = o; var v = o.values || {};
    function draw(err) {
      var body = typeof o.body === 'function' ? o.body(v) : o.body;
      box.className = 'modal' + (o.sm ? ' modal--sm' : '');
      box.innerHTML = '<form action="#" novalidate><div class="modal-head"><h2 id="set-dlg-h">' + esc(typeof o.title === 'function' ? o.title() : o.title) + '</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body">' + U.error(err) + body + '</div><div class="modal-foot"><button type="button" class="btn" data-close>' + esc(o.cancel || (o.ok ? 'Cancel' : 'Close')) + '</button>' + (o.ok ? '<button type="submit" class="btn btn--' + (o.danger ? 'danger-fill' : 'primary') + '">' + esc(typeof o.ok === 'function' ? o.ok() : o.ok) + '</button>' : '') + '</div></form>';
      U.enhance(box);
      if (o.after) o.after(box, v, draw);
    }
    o.draw = draw; o.v = v; draw('');
    if (!box.open) box.showModal();
    return { close: function () { box.close(); }, draw: draw, values: v };
  }
  box.addEventListener('submit', function (e) {
    e.preventDefault(); e.stopPropagation();
    if (!cur || !cur.run) return;
    var mine = cur, v = Object.assign(cur.v, read($('form', box))), r = cur.run(v);
    if (cur !== mine) return;
    if (typeof r === 'string') cur.draw(r); else if (!r) box.close();
  });
  box.addEventListener('click', function (e) {
    var t = e.target.closest('button[data-act]'); if (!t || !cur || !cur.click) return;
    Object.assign(cur.v, read($('form', box)));
    cur.click(t.dataset.act, t.dataset.i, t, cur.draw, cur.v);
  });
  box.addEventListener('change', function (e) {
    if (!cur || !cur.change) return;
    Object.assign(cur.v, read($('form', box)));
    var el = e.target; setTimeout(function () { cur.change(el, cur.draw, cur.v); }, 0);
  });

  /* ---------- enter your password again ---------- */
  var again = U.dialog('set-reauth', true), then;
  quiet(again);
  function reauth(what, fn) {
    then = fn;
    again.innerHTML = '<form action="#" novalidate><div class="modal-head"><h2 id="set-reauth-h">Enter your password again</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body"><p>Needed to ' + esc(what) + '.</p><div class="field"><label for="ra-pass">Password</label><input class="input" id="ra-pass" type="password" autocomplete="off"><span class="help" id="ra-help">Prototype: type any 8 characters.</span></div></div><div class="modal-foot"><button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn btn--primary">Continue</button></div></form>';
    again.showModal(); $('#ra-pass').focus();
  }
  again.addEventListener('submit', function (e) {
    e.preventDefault(); e.stopPropagation();
    var p = $('#ra-pass'), h = $('#ra-help');
    if (p.value.length < 8 || /^wrong/i.test(p.value)) { h.textContent = 'That password is not right. Try again, or sign out and use Forgot password.'; h.className = 'help help--error'; p.setAttribute('aria-invalid', 'true'); p.focus(); return; }
    again.close(); then();
  });
  U.reauth = reauth;
  U.form = form;
  U.save = save;

  /* ---------- upload with scanning and blocked states ---------- */
  var ups = {};
  function upload(key, label, help) {
    var s = ups[key] || (ups[key] = { name: '', state: '' });
    var line = s.state === 'scan' ? alert('Checking ' + s.name + ' for viruses. This takes a moment.')
      : s.state === 'blocked' ? alert('This file looks unsafe. Try another file.', 'red')
        : s.state === 'type' ? alert('Choose a PNG or JPG picture up to 1 MB.', 'red')
          : s.state === 'ok' ? alert(s.name + ' is uploaded.', 'green') : '';
    return '<div class="field"><span class="label">' + esc(label) + '</span><div class="row">' + btn('up-pick', s.state === 'ok' ? 'Replace' : 'Upload', 'upload', '', key) + btn('up-bad', 'Try a blocked file', '', 'btn--ghost', key) + (s.state === 'ok' ? btn('up-clear', 'Remove', 'trash', 'btn--ghost', key) : '') + '<input type="file" data-up="' + key + '" accept="image/png,image/jpeg" hidden></div>' + line + '<span class="help">' + esc(help) + '</span></div>';
  }
  function scan(key, name, bad, render) {
    var s = ups[key]; s.name = name; s.state = 'scan'; render();
    setTimeout(function () { s.state = bad ? 'blocked' : 'ok'; render(); }, 900);
  }
  function upClick(act, key, t, render, root) {
    if (act === 'up-pick') $('input[data-up="' + key + '"]', root).click();
    else if (act === 'up-bad') scan(key, 'unsafe-file.png', true, render);
    else if (act === 'up-clear') { ups[key] = { name: '', state: '' }; render(); say('File removed.'); }
    else return false;
    return true;
  }
  function upChange(el, render) {
    var f = el.files && el.files[0]; if (!f) return;
    var key = el.dataset.up;
    if (!/\.(png|jpe?g)$/i.test(f.name) || f.size > 1048576) { ups[key] = { name: f.name, state: 'type' }; return render(); }
    scan(key, f.name, /virus|eicar/i.test(f.name), render);
  }

  /* ---------- colour with a contrast check ---------- */
  function contrast(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex.trim()); if (!m) return 0;
    var c = [0, 2, 4].map(function (i) { var x = parseInt(m[1].substr(i, 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 1.05 / (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] + 0.05);
  }
  function hashed(v) { v = String(v).trim(); return v && v[0] !== '#' ? '#' + v : v; }
  function colourCheck(hex) {
    var r = contrast(hex);
    return !r ? alert('Enter a colour code such as #61121F.', 'red') : r < 4.5 ? alert('Text would be hard to read. Pick a darker colour.', 'red') : alert('White text on this colour is easy to read (' + r.toFixed(1) + ' to 1).', 'green');
  }
  function colourPreview(hex) {
    var c = contrast(hex) ? hashed(hex) : '#61121F';
    return '<div class="colour-preview" style="background:' + esc(c) + '"><b>Sunrise Developers</b><span>Book a site visit</span></div>';
  }

  /* ================= people, shared by team, teams and directory ================= */
  function P(name, av, role, team, status, leads, last, extra) {
    return Object.assign({ name: name, av: av, role: role, team: team, status: status, leads: leads, last: last, email: name.split(' ')[0].toLowerCase() + '@sunrise.example', phone: '', title: 'Sales executive', langs: ['English'], avail: 'Available', sends: 0, sent: '', expires: '' }, extra || {});
  }
  var people = [
    P('Ravi Kumar', 'avatar--lime', 'Workspace admin', 'Skyline sales', 'Active', 31, 'Now', { phone: '+91 98480 55210', title: 'Sales head', langs: ['English', 'Hindi', 'Telugu'] }),
    P('Imran S.', '', 'Team leader', 'Green Meadows sales', 'Active', 9, '12 min ago', { phone: '+91 98480 55244', title: 'Team leader', langs: ['English', 'Hindi', 'Urdu'] }),
    P('Sneha N.', 'avatar--blue', 'Agent', 'Skyline sales', 'Active', 14, '1 hour ago', { phone: '+91 98480 55302', langs: ['English', 'Telugu'], avail: 'Away' }),
    P('Priya M.', '', 'Agent', 'Green Meadows sales', 'Active', 18, 'Yesterday', { email: 'priyam@sunrise.example', phone: '+91 98480 55318', langs: ['English', 'Hindi'], avail: 'On leave' }),
    P('Sanjay Rao', 'avatar--orange', 'Agent', 'Skyline sales', 'Invited', 0, 'Not signed in yet', { sent: '11 Dec', expires: '18 Dec' }),
    P('Nikhil Varma', 'avatar--blue', 'Agent', 'Green Meadows sales', 'Expired', 0, 'Not signed in yet', { sent: '1 Dec', expires: '8 Dec' }),
    P('Divya K.', '', 'Agent', 'Skyline sales', 'Disabled', 0, '2 November', { phone: '+91 98480 55377' }),
    P('Harish Babu', 'avatar--blue', 'Agent', 'Skyline sales', 'Active', 12, '2 hours ago', { phone: '+91 98480 55391', langs: ['English', 'Telugu'] }),
    P('Lakshmi P.', '', 'Agent', 'Green Meadows sales', 'Active', 11, '40 min ago', { phone: '+91 98480 55402', langs: ['English', 'Tamil'] }),
    P('Mohit Jain', 'avatar--orange', 'Agent', 'Skyline sales', 'Active', 8, 'Yesterday', { phone: '+91 98480 55416', langs: ['English', 'Hindi'] }),
    P('Kavya Reddy', '', 'Agent', 'Green Meadows sales', 'Active', 13, '3 hours ago', { phone: '+91 98480 55428', langs: ['English', 'Telugu'] }),
    P('Faisal Khan', 'avatar--blue', 'Agent', 'Skyline sales', 'Active', 10, '5 hours ago', { phone: '+91 98480 55433', langs: ['English', 'Urdu'] }),
    P('Anjali Menon', '', 'Front desk', 'No team', 'Active', 0, '10 min ago', { phone: '+91 98480 55447', title: 'Front desk', langs: ['English', 'Hindi'] })
  ];
  var teams = [
    { name: 'Skyline sales', leader: 'Ravi Kumar', project: 'Skyline Towers', give: 'Each person in turn', sees: 'This team only' },
    { name: 'Green Meadows sales', leader: 'Imran S.', project: 'Green Meadows', give: 'Each person in turn', sees: 'This team only' }
  ];
  var roles = ['Workspace admin', 'Team leader', 'Agent', 'Front desk'];
  /* the plan counts people across the company: ELSEWHERE are in Sunrise Realty Partners */
  var LIMIT = 20, full = false, ELSEWHERE = 5;
  function here() { return people.filter(function (p) { return p.status === 'Active' || p.status === 'Invited'; }).length; }
  function used() { return full ? LIMIT : ELSEWHERE + here(); }
  function teamNames() { return teams.map(function (t) { return t.name; }).concat(['No team']); }
  var LANGS = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi', 'Urdu'], AVAIL = ['Available', 'Away', 'On leave'];
  function langChecks(list) { return '<div class="field wide"><span class="label">Languages</span><div class="row">' + LANGS.map(function (l) { return ck('lang-' + l, list.indexOf(l) > -1, l); }).join('') + '</div><span class="help">Used to give buyers to someone who speaks their language.</span></div>'; }
  function langsFrom(v) { return LANGS.filter(function (l) { return v['lang-' + l]; }); }
  var TONE = { Active: 'green', Invited: 'amber', Expired: 'red', Disabled: 'line', Available: 'green', Away: 'amber', 'On leave': 'line' };
  var redrawPeople = [];
  function peopleChanged() { redrawPeople.forEach(function (f) { f(); }); }

  /* every tag used on leads, shared by Company colours and Fields and labels */
  var TAGCOL = ['Blue', 'Teal', 'Amber', 'Violet', 'Orange', 'Green', 'Red'];
  var tags = [['Hot buyers', 'Red', 42, 'Inbox folder, 1 automation rule'], ['NRI', 'Violet', 17, 'Inbox folder'], ['Loan needed', 'Amber', 63, 'Inbox folder, 1 broadcast list'], ['Investor', 'Teal', 28, '1 automation rule'], ['Second home', 'Blue', 11, 'Not used yet'], ['Referred by owner', 'Orange', 9, 'Not used yet'], ['Vastu', 'Blue', 14, 'Lead filters'], ['Ready to move', 'Green', 36, '1 automation rule']];
  var redrawLabels = function () {};
  /* the lead page draws its tags in these colours */
  function shareTags() {
    window.vbTagColours = {};
    tags.forEach(function (l) { window.vbTagColours[l[0]] = l[1].toLowerCase(); });
    document.dispatchEvent(new CustomEvent('vb:tags'));
  }

  /* ================= team ================= */
  (function () {
    var filter = 'All', q = '';
    function sub() { var s = $('#team-sub'); if (s) s.textContent = used() + ' of ' + LIMIT + ' people on the Growth plan, ' + here() + ' of them in this workspace'; }
    function rows() {
      var list = people.filter(function (p) { return (filter === 'All' || p.status === filter) && (p.name + ' ' + p.email).toLowerCase().indexOf(q.toLowerCase()) > -1; });
      if (!list.length) return '<tr><td colspan="7">' + state('search', 'No one matches', 'Try another name or filter.', btn('clear', 'Clear filters')) + '</td></tr>';
      return list.map(function (p) {
        var i = people.indexOf(p), me = p.name === 'Ravi Kumar', act;
        if (p.status === 'Invited' || p.status === 'Expired') act = pm('settings', btn('resend', 'Send again', '', '', i, p.sends >= 3)) + pm('settings', btn('cancel', 'Cancel invite', '', 'btn--ghost', i));
        else if (p.status === 'Disabled') act = pm('settings', btn('reactivate', 'Reactivate', '', '', i));
        else act = btn('open', 'Open', '', 'btn--ghost', i);
        var note = p.status === 'Invited' ? 'Expires ' + p.expires : p.status === 'Expired' ? 'Expired ' + p.expires : '';
        if (p.sends >= 3) note = 'You can send again tomorrow';
        return tr([person(p, p.email), may('settings') ? U.select('role-' + i, roles, p.role, 'Role for ' + p.name, null, me || p.status === 'Disabled') : esc(p.role), esc(p.team), '<span class="num">' + p.leads + '</span>', esc(p.last), tag(p.status, TONE[p.status]) + (note ? '<br><span class="muted xs">' + esc(note) + '</span>' : ''), '<div class="row">' + act + '</div>']);
      }).join('');
    }
    var render = screen('team-root', function () {
      sub();
      return (used() >= LIMIT ? alert('Your plan has room for ' + LIMIT + ' people and all ' + LIMIT + ' places are used. Move to a bigger plan or deactivate someone.', 'amber', '<a class="btn" href="#plan">See plans</a>') : '') +
        '<div class="card card--pad0"><div class="toolbar"><div class="input-wrap">' + ico('search') + '<input class="input" name="q" type="search" placeholder="Search people" aria-label="Search people" value="' + esc(q) + '"></div><div class="end">' + chips('filter', ['All', 'Active', 'Invited', 'Expired', 'Disabled'], filter) + '</div></div>' +
        table(['Person', 'Role', 'Team', 'Open leads', 'Last active', 'Status', ''], rows()) +
        '<div class="table-foot"><a class="link" href="#roles">See what each role can do</a>' + btn('full', full ? 'Leave the full-team preview' : 'Preview a full team', '', 'btn--ghost') + '</div></div>' +
        alert('Deactivating keeps the history. The person can no longer sign in. Their leads, notes and calls stay in the workspace.');
    }, {
      input: function (el, root) { if (el.name === 'q') { q = el.value; $('tbody', root).innerHTML = rows(); U.enhance(root); } },
      change: function (el, render) {
        if (el.name.indexOf('role-') !== 0) return;
        var p = people[el.name.slice(5)], to = el.value, from = p.role; if (to === from) return;
        setTimeout(function () { render(); reauth('change ' + p.name + '’s role to ' + to, function () { p.role = to; peopleChanged(); say(p.name + ' is now ' + to + '.'); }); }, 0);
      },
      click: function (act, i, t, render) {
        var p = people[i];
        if (act === 'filter') { filter = i; render(); }
        else if (act === 'clear') { filter = 'All'; q = ''; render(); }
        else if (act === 'full') { full = !full; render(); }
        else if (act === 'resend') { p.sends++; p.status = 'Invited'; p.sent = '13 Dec'; p.expires = '20 Dec'; peopleChanged(); say(p.sends >= 3 ? 'Invite sent. That is the last one for today.' : 'Invite sent again to ' + p.email + '.'); }
        else if (act === 'cancel') U.ask('Cancel this invite?', 'The link sent to ' + p.email + ' stops working.', 'Cancel invite', function () { people.splice(people.indexOf(p), 1); peopleChanged(); say('Invite cancelled.'); });
        else if (act === 'reactivate') { if (used() >= LIMIT) return say('The plan is full. Deactivate someone or change plan first.'); p.status = 'Active'; peopleChanged(); say(p.name + ' can sign in again.'); }
        else if (act === 'open') openPerson(p);
      }
    });
    redrawPeople.push(render);

    function openPerson(p) {
      var me = p.name === 'Ravi Kumar';
      if (!may('settings')) return form({ title: p.name, body: facts([['Email', p.email], ['Phone', p.phone || 'Not added'], ['Role', p.role], ['Team', p.team], ['Availability', p.avail], ['Languages', p.langs.join(', ')], ['Open leads', p.leads]]) + '<p class="note">Only an admin can change this person.</p>' });
      form({ title: p.name, ok: 'Save', values: {},
        body: facts([['Email', p.email], ['Phone', p.phone || 'Not added'], ['Status', p.status], ['Open leads', p.leads]]) +
          grid(sel('role', roles, p.role, 'Role', me ? 'You cannot change your own role.' : '', me) + sel('team', teamNames(), p.team, 'Team') + sel('avail', AVAIL, p.avail, 'Availability', 'New leads skip people who are away or on leave.') + langChecks(p.langs)) +
          (me ? '<p class="note">You cannot deactivate your own account.</p>' : '<div class="row">' + btn('off', 'Deactivate', '', 'btn--danger') + '</div>'),
        click: function (act) {
          if (act !== 'off') return;
          box.close();
          U.ask('Deactivate ' + p.name + '?', 'They can no longer sign in. Their ' + p.leads + ' open leads stay with them until you move them.', 'Deactivate', function () { p.status = 'Disabled'; peopleChanged(); say(p.name + ' is deactivated.'); });
        },
        run: function (v) {
          var role = v.role || p.role, apply = function () { p.role = role; p.team = v.team; p.avail = v.avail; p.langs = langsFrom(v); peopleChanged(); say('Saved.'); };
          if (role !== p.role) { box.close(); reauth('change ' + p.name + '’s role', apply); return true; }
          apply();
        }
      });
    }

    function invite() {
      var mode = 'one', results = null;
      var h = form({ title: 'Invite people', values: { role: 'Agent', team: 'Skyline sales', email: '', many: '' },
        ok: function () { return results ? '' : mode === 'one' ? 'Send invite' : 'Send invites'; },
        body: function (v) {
          if (results) return table(['Email', 'Result'], results.map(function (r) { return tr([esc(r[0]), tag(r[1], r[1] === 'Invite sent' ? 'green' : 'red')]); }).join(''));
          return tabs([['one', 'One person'], ['many', 'Many at once']], mode, 'How many').replace(/data-tab="(\w+)"/g, 'data-tab="$1" data-act="mode" data-i="$1"') +
            (mode === 'one' ? grid(wide(inp('email', v.email, 'Work email', ' type="email" placeholder="name@sunrise.example"')))
              : grid(area('many', v.many, 'Emails, one per line', 'Or choose a CSV file with one email on each line.', 5)) + '<div class="row">' + btn('csv', 'Choose a CSV file', 'upload') + btn('example', 'Fill with an example', '', 'btn--ghost') + '<input type="file" accept=".csv,.txt" hidden></div>') +
            grid(sel('role', roles, v.role, 'Role') + sel('team', teamNames(), v.team, 'Team')) + '<p class="note">' + (LIMIT - used()) + ' places left on the Growth plan. An invite lasts 7 days.</p>';
        },
        click: function (act, i, t, draw, v) {
          if (act === 'mode') { mode = i; draw(''); }
          else if (act === 'example') { v.many = 'asha@sunrise.example\nsneha@sunrise.example\nmanoj@sunrise\nfarah@sunrise.example'; draw(''); }
          else if (act === 'csv') { var f = $('input[type="file"]', box); f.onchange = function () { if (!f.files[0]) return; var bad = window.vbBadFile(f.files[0], 'csv|txt', 1, 'a CSV'); if (bad) { say(bad); f.value = ''; return; } f.files[0].text().then(function (x) { v.many = x.replace(/,/g, '\n'); draw(''); }); }; f.click(); }
        },
        run: function (v) {
          var list = (mode === 'one' ? [v.email] : String(v.many).split(/\n/)).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean);
          if (!list.length) return 'Enter an email address.';
          var out = list.map(function (m) {
            if (!emailOk(m)) return [m, 'Not an email address'];
            if (people.some(function (p) { return p.email === m; })) return [m, 'Already a member'];
            if (used() >= LIMIT) return [m, 'Over the people limit'];
            people.push(P(m.split('@')[0].replace(/^./, function (c) { return c.toUpperCase(); }), '', v.role, v.team, 'Invited', 0, 'Not signed in yet', { email: m, sent: '13 Dec', expires: '20 Dec' }));
            return [m, 'Invite sent'];
          });
          if (mode === 'one') { if (out[0][1] !== 'Invite sent') return out[0][1] + '. Check the address and try again.'; peopleChanged(); say('Invite sent to ' + out[0][0] + '.'); return false; }
          results = out; peopleChanged(); return '';
        }
      });
      return h;
    }
    var b = d.getElementById('team-invite');
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); if (used() >= LIMIT) say('The plan is full. See plans to add more people.'); else invite(); });
  })();

  /* ================= teams ================= */
  (function () {
    function members(t) { return people.filter(function (p) { return p.team === t.name && p.status !== 'Disabled' && p.status !== 'Expired'; }); }
    var render = screen('teams-root', function () {
      return (teams.length ? '<div class="grid-2">' + teams.map(function (t, i) {
        var m = members(t), lead = people.filter(function (p) { return p.name === t.leader; })[0] || { name: t.leader };
        return card(t.name, person(lead, 'Team leader') + '<div class="row row--between"><span class="avatar-stack">' + m.map(function (p) { return '<span class="avatar ' + p.av + '">' + esc(initials(p.name)) + '</span>'; }).join('') + '</span><span class="muted xs">' + m.reduce(function (a, p) { return a + p.leads; }, 0) + ' open leads</span></div>' +
          facts([['Project', t.project], ['New leads go to', t.give], ['Sees leads of', t.sees]]) + '<div class="row">' + pm('settings', btn('edit', 'Edit team', 'edit', '', i)) + '<a class="btn btn--ghost" href="#people">See people</a>' + pm('delete', btn('del', 'Delete', 'trash', 'btn--ghost', i)) + '</div>', tag(m.length + ' people'));
      }).join('') + '</div>' : state('users', 'No teams yet', 'Teams decide who sees which leads and projects.', pm('settings', btn('new', 'New team', 'plus', 'btn--primary')))) +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Who reports to whom</h3></div>' + table(['Person', 'Team', 'Reports to', 'Open leads'], people.filter(function (p) { return p.status === 'Active'; }).map(function (p) {
          var t = teams.filter(function (x) { return x.name === p.team; })[0];
          return tr([esc(p.name), esc(p.team), esc(!t ? 'No one' : t.leader === p.name ? (p.role === 'Workspace admin' ? 'No one, workspace admin' : 'Ravi Kumar') : t.leader), '<span class="num">' + p.leads + '</span>']);
        }).join('')) + '</div>';
    }, {
      click: function (act, i, t, render) {
        if (act === 'new') edit(-1);
        else if (act === 'edit') edit(+i);
        else if (act === 'del') { var x = teams[i]; U.ask('Delete ' + x.name + '?', 'The people stay in the workspace with no team. Their leads stay with them.', 'Delete team', function () { members(x).forEach(function (p) { p.team = 'No team'; }); teams.splice(teams.indexOf(x), 1); peopleChanged(); say('Team deleted.'); }); }
      }
    });
    redrawPeople.push(render);
    function edit(i) {
      var t = i < 0 ? { name: '', leader: 'Ravi Kumar', project: 'Lake Vista', give: 'Each person in turn', sees: 'This team only' } : teams[i];
      var cand = people.filter(function (p) { return p.status === 'Active' || p.status === 'Invited'; });
      var v0 = { name: t.name }; cand.forEach(function (p, k) { v0['m' + k] = i >= 0 && p.team === t.name; });
      form({ title: i < 0 ? 'New team' : 'Edit team', ok: 'Save team', values: v0,
        body: function (v) {
          return grid(wide(inp('name', v.name, 'Team name', ' placeholder="For example: Lake Vista sales"')) + sel('leader', cand.filter(function (p) { return p.status === 'Active'; }).map(function (p) { return p.name; }), t.leader, 'Team leader') +
            sel('project', ['Skyline Towers', 'Green Meadows', 'Lake Vista'], t.project, 'Project') + '<div class="field wide"><span class="label">Members</span><div class="row">' + cand.map(function (p, k) { return ck('m' + k, v['m' + k], p.name); }).join('') + '</div><span class="help">A person is in one team. Ticking moves them here.</span></div>' +
            sel('give', ['Each person in turn', 'The team leader hands them out', 'Whoever has the fewest open leads'], t.give, 'New leads go to') + sel('sees', ['This team only', 'All teams'], t.sees, 'Sees leads of'));
        },
        run: function (v) {
          var name = v.name.trim();
          if (!name) return 'Enter a team name.';
          if (teams.some(function (x, k) { return k !== i && x.name.toLowerCase() === name.toLowerCase(); })) return 'A team has this name. Choose another.';
          var old = t.name; Object.assign(t, { name: name, leader: v.leader, project: v.project, give: v.give, sees: v.sees });
          if (i < 0) teams.push(t);
          cand.forEach(function (p, k) { if (v['m' + k]) p.team = name; else if (p.team === old || p.team === name) p.team = 'No team'; });
          peopleChanged(); say('Team saved.');
        }
      });
    }
    var b = d.getElementById('team-new');
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); edit(-1); });
  })();

  /* ================= people directory ================= */
  (function () {
    var q = '', team = 'All teams';
    function rows() {
      var list = people.filter(function (p) { return p.status === 'Active' && (team === 'All teams' || p.team === team) && (p.name + ' ' + p.role + ' ' + p.langs.join(' ') + ' ' + p.phone).toLowerCase().indexOf(q.toLowerCase()) > -1; });
      return list.length ? list.map(function (p) {
        return tr([person(p, p.title), esc(p.role), esc(p.team), p.phone ? '<a class="link" href="tel:' + p.phone.replace(/\s/g, '') + '">' + esc(p.phone) + '</a>' : '<span class="muted">Not added</span>', esc(p.langs.join(', ')), tag(p.avail, TONE[p.avail])]);
      }).join('') : '<tr><td colspan="6">' + state('search', 'No one matches', 'Try another name, team or language.') + '</td></tr>';
    }
    var render = screen('people-root', function () {
      return '<div class="card card--pad0"><div class="toolbar"><div class="input-wrap">' + ico('search') + '<input class="input" name="q" type="search" placeholder="Name, role or language" aria-label="Search people" value="' + esc(q) + '"></div><div class="end">' + U.select('team', ['All teams'].concat(teams.map(function (t) { return t.name; })), team, 'Team') + '</div></div>' + table(['Person', 'Role', 'Team', 'Phone', 'Languages', 'Availability'], rows()) + '</div>';
    }, {
      input: function (el, root) { if (el.name === 'q') { q = el.value; $('tbody', root).innerHTML = rows(); } },
      change: function (el, render) { if (el.name === 'team') { team = el.value; setTimeout(render, 0); } }
    });
    redrawPeople.push(render);
  })();

  /* ================= roles and permissions ================= */
  (function () {
    var GROUPS = [
      ['Leads', 'leads.view:See leads|leads.create:Add leads|leads.edit:Edit leads|leads.delete:Delete leads|leads.export:Export leads|leads.assign:Assign and reassign|leads.import:Import leads|leads.sensitive:See sensitive fields'],
      ['Files, sheets and contacts', 'files.view:See files|files.upload:Upload files|files.delete:Delete files|sheets.view:See sheets|sheets.edit:Edit sheets|contacts.view:See contacts|contacts.edit:Edit contacts'],
      ['Tasks, pipelines and visits', 'tasks.view:See tasks|tasks.edit:Add and edit tasks|pipelines.view:See pipelines|pipelines.manage:Change stages|appointments.view:See site visits|appointments.edit:Book and change visits'],
      ['Inventory and bookings', 'inventory.view:See units|inventory.manage:Change units and prices|bookings.view:See bookings|bookings.create:Make a booking|bookings.view_value:See prices and amounts'],
      ['Inbox, calls and chat', 'inbox.view:See the shared inbox|inbox.reply:Reply in the inbox|calls.view:See calls|calls.listen:Listen to recordings|chat.use:Use team chat|chat.export:Export team chat|store.view:See orders|store.sell:Send payment links|store.manage:Set up the store'],
      ['Reports, marketing and automation', 'reports.view:See reports|analytics.view:See analytics|marketing.view:See campaigns|marketing.send:Send campaigns|automation.view:See automations|automation.manage:Change automations'],
      ['Expenses, HR and support', 'expenses.view:See expenses|expenses.approve:Approve expenses|hr.view:See HR records|hr.sensitive:See sensitive HR records|support.view:See support requests|support.reply:Answer support requests'],
      ['Workspace', 'members.view:See people|members.manage:Invite and deactivate|roles.manage:Change roles|teams.manage:Change teams|settings.manage:Change settings|audit.view:See the audit log']
    ].map(function (g) { return [g[0], g[1].split('|').map(function (x) { return x.split(':'); })]; });
    var LABEL = {}, ALL = [];
    GROUPS.forEach(function (g) { g[1].forEach(function (p) { LABEL[p[0]] = p[1]; ALL.push(p[0]); }); });
    var BASE = { inbox: 'inbox.view', calls: 'calls.view', chat: 'chat.use', store: 'store.view' };
    function needs(k) { var m = k.split('.')[0], b = BASE[m] || (LABEL[m + '.view'] ? m + '.view' : ''); return b && b !== k ? b : ''; }
    var AI = [['reply', 'Suggested replies'], ['summary', 'Lead summaries'], ['draft', 'Drafts of messages and listings'], ['ask', 'Ask questions about the data'], ['calls', 'Start AI calls']];
    var NEVER = ['hr.sensitive', 'chat.export'];
    function set(list) { var o = {}; list.forEach(function (k) { o[k] = true; }); return o; }
    var agent = 'leads.view leads.create leads.edit files.view files.upload contacts.view contacts.edit tasks.view tasks.edit pipelines.view appointments.view appointments.edit inventory.view bookings.view inbox.view inbox.reply calls.view chat.use expenses.view support.view members.view'.split(' ');
    var R = [
      { name: 'Workspace admin', system: true, locked: true, scope: 'All in workspace', perms: set(ALL.filter(function (k) { return NEVER.indexOf(k) < 0; })), ai: set(['reply', 'summary', 'draft', 'ask', 'calls']) },
      { name: 'Team leader', system: true, scope: 'Team records', perms: set(agent.concat('bookings.view_value reports.view leads.assign leads.export calls.listen bookings.create marketing.view marketing.send expenses.approve analytics.view audit.view'.split(' '))), ai: set(['reply', 'summary', 'draft', 'ask']) },
      { name: 'Agent', system: true, scope: 'Own records', perms: set(agent), ai: set(['reply', 'summary', 'draft']) },
      { name: 'Front desk', scope: 'All in workspace', perms: set(['leads.view', 'leads.create', 'contacts.view', 'appointments.view', 'appointments.edit', 'calls.view', 'members.view']), ai: set(['summary']) }
    ];
    var at = 1, dirty = false, warn = '';
    function syncNames() { roles.length = 0; R.forEach(function (r) { roles.push(r.name); }); }
    function menus(r) {
      return [['Dashboard', true], ['Leads', r.perms['leads.view']], ['Pipeline', r.perms['pipelines.view']], ['Site visits', r.perms['appointments.view']], ['Inbox', r.perms['inbox.view']], ['Calls', r.perms['calls.view']], ['Inventory', r.perms['inventory.view']], ['Automation', r.perms['automation.view']], ['Reports', r.perms['reports.view']], ['Settings', r.perms['settings.manage']]];
    }
    var render = screen('roles-root', function () {
      var r = R[at];
      return '<div class="row">' + R.map(function (x, i) { return '<button type="button" class="chip" data-act="pick" data-i="' + i + '" aria-pressed="' + (i === at) + '">' + esc(x.name) + '</button>'; }).join('') + '</div>' +
        '<div class="card stack gap-md"><div class="card-head"><h3>' + esc(r.name) + '</h3>' + tag(r.system ? 'Built in' : 'Custom') + '</div>' +
        (r.locked ? alert('This role is built in and its ticks are locked. Exporting team chat and sensitive HR records are never part of it; give those with a custom role.') : '') +
        grid(sel('scope', ['Own records', 'Team records', 'All in workspace'], r.scope, 'Whose records this role sees', 'Own: only what is theirs. Team: also their team’s. All: everything in the workspace.', r.locked)) +
        '<div class="row">' + (r.system ? '' : btn('rename', 'Rename', 'edit')) + btn('dup', 'Duplicate', 'copy') + (r.system ? '' : pm('delete', btn('del', 'Delete role', 'trash', 'btn--danger'))) + btn('menu', 'See this role’s menu', 'eye') + '</div></div>' +
        (warn ? alert(warn, 'amber') : '') +
        '<div class="grid-2 perm-grid">' + GROUPS.map(function (g) {
          return '<fieldset class="card stack perm-group"><legend class="visually-hidden">' + esc(g[0]) + '</legend><b>' + esc(g[0]) + '</b>' + g[1].map(function (p) {
            return ck('p:' + p[0], !!r.perms[p[0]], p[1], r.locked);
          }).join('') + '</fieldset>';
        }).join('') + '</div>' +
        card('AI for this role', '<ul class="rows">' + AI.map(function (a) { return sw('ai:' + a[0], !!r.ai[a[0]], a[1], '', false); }).join('') + '</ul><p class="note">AI only ever sees what the signed-in person may see. A person decides anything that reaches a buyer or changes a record.</p>').replace(/^<div/, '<div data-ai') +
        '<div class="row row--end">' + (dirty ? tag('Not saved yet', 'amber') : '') + btn('save', 'Save changes', '', 'btn--primary') + '</div>';
    }, {
      change: function (el, render) {
        var r = R[at], n = el.name; if (!n) return;
        warn = '';
        if (n === 'scope') r.scope = el.value;
        else if (n.indexOf('ai:') === 0) r.ai[n.slice(3)] = el.checked;
        else {
          var k = n.slice(2), need = needs(k);
          if (el.checked && need && !r.perms[need]) warn = 'Turn on “' + LABEL[need] + '” first, then “' + LABEL[k] + '”.';
          else if (!el.checked && ALL.some(function (o) { return needs(o) === k && r.perms[o]; })) warn = 'Turn off what depends on “' + LABEL[k] + '” first: ' + ALL.filter(function (o) { return needs(o) === k && r.perms[o]; }).map(function (o) { return LABEL[o]; }).join(', ') + '.';
          else r.perms[k] = el.checked;
          if (warn) say(warn);
        }
        if (!warn) dirty = true;
        setTimeout(render, 0);
      },
      click: function (act, i, t, render) {
        var r = R[at];
        if (act === 'pick') { at = +i; warn = ''; render(); }
        else if (act === 'save') reauth('change what roles can do', function () {
          dirty = false; render();
          var key = { 'Workspace admin': 'admin', 'Team leader': 'leader', Agent: 'agent' };
          if (window.vbState && window.vbState.setRoleAI) R.forEach(function (x) { if (key[x.name]) window.vbState.setRoleAI(key[x.name], x.ai); });
          say('Roles saved.');
        });
        else if (act === 'menu') form({ title: 'Menu for ' + r.name, body: '<ul class="rows">' + menus(r).map(function (m) { return '<li><div class="grow"><b>' + m[0] + '</b></div>' + (m[1] ? tag('Shown', 'green') : tag('Hidden')) + '</li>'; }).join('') + '</ul><p class="note">A page without access is not listed. A direct link shows the No access page.</p><a class="link" href="#noaccess" data-close>See the No access page</a>' });
        else if (act === 'rename' || act === 'dup' || act === 'new') edit(act);
        else if (act === 'del') {
          var others = R.filter(function (x) { return x !== r; }).map(function (x) { return x.name; });
          form({ title: 'Delete ' + r.name + '?', ok: 'Delete role', danger: true, body: sel('to', others, 'Agent', 'Give its people this role'),
            run: function (v) { people.forEach(function (p) { if (p.role === r.name) p.role = v.to; }); R.splice(R.indexOf(r), 1); at = 0; syncNames(); render(); peopleChanged(); say('Role deleted.'); } });
        }
      }
    });
    function edit(act) {
      var r = R[at];
      form({ title: act === 'rename' ? 'Rename role' : act === 'dup' ? 'Duplicate ' + r.name : 'Add a role', ok: act === 'rename' ? 'Rename' : 'Add role', values: { name: act === 'rename' ? r.name : act === 'dup' ? r.name + ' copy' : '' },
        body: function (v) { return grid(wide(inp('name', v.name, 'Role name', ' placeholder="For example: Front desk"')) + (act === 'new' ? wide(sel('from', ['Agent', 'Team leader', 'Nothing ticked'], 'Agent', 'Start from', 'The new role copies these ticks. You can change them after.')) : '')); },
        run: function (v) {
          var name = v.name.trim();
          if (!name) return 'Enter a role name.';
          if (R.some(function (x) { return x.name.toLowerCase() === name.toLowerCase() && !(act === 'rename' && x === r); })) return 'A role has this name. Choose another.';
          if (act === 'rename') { people.forEach(function (p) { if (p.role === r.name) p.role = name; }); r.name = name; }
          else {
            var src = act === 'dup' ? r : R.filter(function (x) { return x.name === v.from; })[0];
            R.push({ name: name, scope: src ? src.scope : 'Own records', perms: Object.assign({}, src && src.perms), ai: Object.assign({}, src && src.ai) }); at = R.length - 1;
          }
          syncNames(); render(); peopleChanged(); say('Role saved.');
        }
      });
    }
    var b = d.getElementById('role-new');
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); edit('new'); });
  })();

  /* ================= modules ================= */
  (function () {
    var M = [
      ['crm', 'CRM core', 'Leads, pipeline, tasks and contacts', 'available', true, 'locked'], ['capture', 'Lead capture', 'Forms, portals and ads', 'available', true],
      ['visits', 'Site visits', 'Booking and reminders', 'available', true, '', 'visits'], ['estate', 'Real estate pack', 'Projects, units and bookings', 'available', true, '', 'inventory'],
      ['inbox', 'Shared inbox', 'WhatsApp and other chats', 'available', true, '', 'inbox'], ['marketing', 'Marketing', 'Campaigns and broadcasts', 'available', true],
      ['analytics', 'Analytics and reports', 'Sources, team and projects', 'available', true, '', 'reports'], ['automation', 'Automations', 'Rules that do routine work', 'available', true, '', 'automations'],
      ['chat', 'Team chat', 'Channels for your team', 'available', true], ['expenses', 'Expenses', 'Claims and approvals', 'available', true],
      ['hr', 'HR', 'Leave and staff records', 'available', false], ['support', 'Support', 'Buyer support requests', 'available', true],
      ['aichat', 'AI chat', 'Answers buyers on connected channels', 'preview', true], ['aicalls', 'AI calls', 'Voice agents for follow-up', 'preview', true],
      ['calls', 'Calls', 'Phone lines and call logs', 'available', true, '', 'calls'], ['linkedwa', 'Linked WhatsApp', 'Your own phone’s WhatsApp', 'soon', false],
      ['store', 'Store and payments', 'Send payment links in chat', 'available', true], ['domain', 'Custom domain', 'Your own web address', 'available', true, 'added'],
      ['webhooks', 'Outgoing webhooks', 'Tell your own systems', 'available', true, 'added'], ['packs', 'Other industry packs', 'Education, automobile and others', 'none', false]
    ].map(function (m) { return { id: m[0], name: m[1], text: m[2], state: m[3], on: m[4], kind: m[5] || '', rail: m[6] || '', req: '' }; });
    var ST = { available: ['Available', 'green'], preview: ['Preview', 'blue'], soon: ['Coming soon', 'line'], noplan: ['Not in your plan', 'amber'], none: ['Unavailable', 'line'] };
    var off = null;
    /* a module that is off loses its pages, tabs and All areas entries, not only its side menu link */
    function apply(m) { if (window.vbState && window.vbState.setModule) window.vbState.setModule(m.id, m.name, m.on); }
    M.forEach(function (m) { if (!m.on) apply(m); });
    screen('modules-root', function () {
      return alert('Turning a module off hides its pages and menu entries for everyone. Nothing is deleted.') + '<div class="card"><ul class="rows mod-rows">' + M.map(function (m, i) {
        var right = '';
        if (m.state === 'available' || m.state === 'preview') right = m.kind === 'request' ? request(m, i) : U.toggle('mod-' + i, m.on, m.name, m.kind === 'locked');
        else if (m.state === 'noplan') right = request(m, i);
        return '<li><div class="grow"><b>' + esc(m.name) + '</b><span>' + esc(m.text) + (m.kind === 'locked' ? '. Always on' : '') + '</span><div class="row">' + tag(ST[m.state][0], ST[m.state][1]) + (m.kind === 'added' ? tag('Added for you', 'violet') : '') + (!m.on && m.state === 'available' && m.kind !== 'request' ? tag('Off') : '') + '</div></div>' + right + (!m.on && m.state === 'available' && m.kind !== 'request' ? btn('seeoff', 'See what people see', '', 'btn--ghost', i) : '') + '</li>';
      }).join('') + '</ul></div>';
    }, {
      change: function (el, render) {
        if (el.name.indexOf('mod-') !== 0) return;
        var m = M[el.name.slice(4)]; m.on = el.checked;
        apply(m);
        say(m.name + (m.on ? ' is on.' : ' is off and hidden for everyone.')); setTimeout(render, 0);
      },
      click: function (act, i, t, render) {
        var m = M[i];
        if (act === 'req') form({ title: 'Request ' + m.name, ok: 'Send request', body: grid(area('why', '', 'What do you want to use it for', 'VelBEE replies by email.')), run: function () { m.req = 'Requested'; render(); say('Request sent.'); } });
        else if (act === 'answer') form({ title: 'Preview the answer', sm: true, body: '<p>In the real product VelBEE staff answer the request. See both answers here.</p><div class="row">' + btn('yes', 'Approved', 'check') + btn('no', 'Declined', 'x') + '</div>', click: function (a) { m.req = a === 'yes' ? 'Approved' : 'Declined'; if (a === 'yes') { m.on = true; m.state = 'available'; m.kind = 'added'; apply(m); } box.close(); render(); } });
        else if (act === 'seeoff') { off = m; var e = $('#off-name'); if (e) e.textContent = m.name; location.hash = 'moduleoff'; }
      }
    });
    function request(m, i) {
      if (m.req === 'Requested') return tag('Requested', 'amber') + btn('answer', 'Preview the answer', '', 'btn--ghost', i);
      if (m.req === 'Declined') return tag('Declined', 'red') + btn('req', 'Ask again', '', '', i);
      return btn('req', 'Request', '', '', i);
    }
  })();

  /* ================= company settings ================= */
  var setupTab = 'company', redrawSetup = function () {};
  (function () {
    var co = { display: 'Sunrise Developers', name: 'Sunrise Developers Pvt Ltd', addr: 'Plot 42, Financial District, Gachibowli, Hyderabad 500032', phone: '40 4000 1200', mail: 'sales@sunrise.example', gst: '36ABCDE1234F1Z5', site: 'www.sunrise.example' };
    var rera = [['Skyline Towers', 'P02400001234 (sample)', '31 Mar 2029'], ['Green Meadows', 'P02400005678 (sample)', '30 Jun 2028'], ['Lake Vista', 'P02400009012 (sample)', '28 Feb 2027']];
    var hours = { tz: 'India Standard Time (GMT+5:30)', cur: 'Indian rupee (₹), lakh and crore', lang: 'English', auto: true, reply: 'Thank you for writing. Our team is away now and will reply when we are next open.' };
    var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    var TIMES = [];
    for (var h = 0; h < 48; h++) TIMES.push((Math.floor(h / 2) % 12 || 12) + ':' + (h % 2 ? '30' : '00') + (h < 24 ? ' am' : ' pm'));
    var week = DAYS.map(function (n) { return { day: n, on: n !== 'Sunday', open: '9:30 am', close: n === 'Saturday' ? '5:30 pm' : '7:00 pm' }; });
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var holidays = [['25 Dec 2026', 'Christmas'], ['15 Jan 2027', 'Sankranti'], ['26 Jan 2027', 'Republic Day']];
    function dayValue(s) { var p = s.split(' '); return new Date(+p[2], MON.indexOf(p[1]), +p[0]).getTime(); }
    var hoursErr = '';
    var rules = { 'req-name': true, 'req-phone': true, 'req-photo': false, 'req-languages': true, 'req-title': false, callback: true, cbhours: '24 hours', channels: 'Team leaders and admins', filesize: '25 MB', chatexport: 'No one', 'mgr-0': true, 'mgr-1': true, 'mgr-2': true, 'mgr-3': false, 'mgr-4': false };
    var mgr = ['A discount or price change is asked for', 'The buyer complains', 'Legal or agreement questions', 'A refund is asked for', 'A booking cancellation is asked for'];
    var accent = '#61121F';
    var COLOURS = ['blue', 'teal', 'amber', 'violet', 'orange', 'green', 'red', 'line'];
    var status = [['New lead', 'blue'], ['Contacted', 'teal'], ['Visit booked', 'amber'], ['Visit done', 'violet'], ['Negotiation', 'orange'], ['Booked', 'green'], ['Lost', 'line'], ['Hot', 'red']];
    var help = { sent: null, past: [['2 Dec 2026', 'Import leads from our old sheet', 'Done']] };
    var TABS = [['company', 'Company'], ['hours', 'Hours and region'], ['rules', 'Work rules'], ['colours', 'Colours'], ['help', 'Setup help']];

    function company() {
      return card('Company profile', upload('logo', 'Company logo', 'PNG or JPG, up to 1 MB. Shown on price lists and buyer pages.') +
        grid(inp('display', co.display, 'Workspace name shown to your team', '', 'Can differ from the registered company name.') + inp('name', co.name, 'Registered company name') +
          fld('Workspace address', U.input('slug', 'sunrise.velbee.com', 'Workspace address', ' readonly'), 'The organisation owner changes it. The old address sunrise-homes.velbee.com still brings people here.') +
          fld('Company type', U.input('type', 'Builder', 'Company type', ' readonly'), 'Set by VelBEE. Contact support to change it.') +
          wide(inp('addr', co.addr, 'Office address')) + fld('Office phone', '<div class="input-group"><span class="addon">+91</span>' + U.input('phone', co.phone, 'Office phone', ' type="tel"') + '</div>') +
          inp('mail', co.mail, 'Contact email', ' type="email"') + inp('gst', co.gst, 'GSTIN, optional', '', 'Your company’s own number. Printed on cost sheets and receipts.') + inp('site', co.site, 'Website')) +
        '<div class="row row--end">' + btn('save-co', 'Save changes', '', 'btn--primary') + '</div>', tag('Builder', 'green')) +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">RERA details</h3><div class="end">' + btn('rera', 'Add project', 'plus', '', -1) + '</div></div>' +
        table(['Project', 'RERA number', 'Valid until', 'Status', ''], rera.map(function (r, i) {
          var soon = /2027/.test(r[2]);
          return tr([esc(r[0]), esc(r[1]), esc(r[2]), soon ? tag('Renew soon', 'amber') : tag('Valid', 'green'), '<div class="row">' + U.iconBtn('rera', i, 'edit', 'Edit ' + r[0]) + pm('delete', U.iconBtn('rera-del', i, 'trash', 'Remove ' + r[0])) + '</div>']);
        }).join('') || '<tr><td colspan="5">No projects yet.</td></tr>') + '</div>';
    }
    function hoursTab() {
      var off = week.filter(function (w) { return !w.on; }).map(function (w) { return w.day; });
      var list = holidays.map(function (x, i) { return { d: x[0], n: x[1], i: i }; }).sort(function (a, b) { return dayValue(a.d) - dayValue(b.d); });
      return '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">Business hours</h3><div class="end">' + btn('copy-mon', 'Copy Monday to working days', 'copy') + '</div></div>' +
        table(['Day', 'Open', 'Opens at', 'Closes at'], week.map(function (w, i) {
          return tr([esc(w.day) + (w.on ? '' : ' ' + tag('Weekly off')), U.toggle('wd-' + i, w.on, w.day + ' is a working day'),
            w.on ? U.select('wo-' + i, TIMES, w.open, w.day + ' opens at') : '<span class="muted">Closed</span>',
            w.on ? U.select('wc-' + i, TIMES, w.close, w.day + ' closes at') : '<span class="muted">Closed</span>']);
        }).join(''), 'hours-table') +
        '<div class="table-foot"><span>Weekly off: ' + esc(off.length ? off.join(', ') : 'none') + '</span></div></div>' +
        (hoursErr ? alert(hoursErr, 'red') : '') +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Holidays</h3><div class="end">' + btn('holiday', 'Add holiday', 'plus') + '</div></div>' +
        table(['Date', 'Holiday', ''], list.map(function (x) { return tr([esc(x.d), esc(x.n), pm('delete', U.iconBtn('holiday-del', x.i, 'trash', 'Remove ' + x.n))]); }).join('') || '<tr><td colspan="3">No holidays added. Every working day counts.</td></tr>') +
        '<div class="table-foot"><span>Closed all day. New leads and chats wait, and the auto-reply is sent.</span></div></div>' +
        card('Region and auto-reply', grid(sel('tz', ['India Standard Time (GMT+5:30)', 'Gulf Standard Time (GMT+4)', 'Singapore Time (GMT+8)'], hours.tz, 'Time zone') + sel('cur', ['Indian rupee (₹), lakh and crore', 'UAE dirham (AED)'], hours.cur, 'Currency') + sel('lang', LANGS, hours.lang, 'Default language for new people')) +
          '<ul class="rows">' + sw('auto', hours.auto, 'Send an auto-reply outside business hours and on holidays', 'Sent once to each buyer, on connected channels only.') + '</ul>' +
          (hours.auto ? grid(area('reply', hours.reply, 'Auto-reply text')) : '') + '<div class="row row--end">' + btn('save-hours', 'Save changes', '', 'btn--primary') + '</div>', '', 't-gap');
    }
    function minutes(t) { return TIMES.indexOf(t) * 30; }
    function checkHours() {
      var on = week.filter(function (w) { return w.on; });
      if (!on.length) return 'Turn on at least one working day.';
      var bad = on.filter(function (w) { return minutes(w.close) <= minutes(w.open); })[0];
      return bad ? bad.day + ' closes before it opens. Choose a later closing time.' : '';
    }
    /* the pop-up is in the page so the kit date field works in it */
    var holBox = d.getElementById('set-holiday');
    if (holBox) {
      quiet(holBox);
      $('form', holBox).addEventListener('submit', function (e) {
        e.preventDefault(); e.stopPropagation();
        var name = $('#e-hol-name').value.trim(), day = $('#e-hol-day-v').textContent.replace(/^[A-Za-z]{3}, /, ''), err = $('#e-hol-err');
        if (day.split(' ').length === 2) day += ' 2026';
        if (!/^\d/.test(day)) return void (err.textContent = 'Choose the date.');
        if (!name) return void (err.textContent = 'Name the holiday.');
        if (holidays.some(function (x) { return x[0] === day; })) return void (err.textContent = 'That date is already a holiday.');
        holidays.push([day, name]); holBox.close(); redrawSetup(); say('Holiday added.');
      });
    }
    function rulesTab() {
      return card('Profile needed before work starts', '<p class="muted">A new person must fill these before they can use the workspace.</p><div class="row">' + [['req-name', 'Name'], ['req-phone', 'Phone'], ['req-photo', 'Photo'], ['req-languages', 'Languages'], ['req-title', 'Job title']].map(function (x) { return ck(x[0], rules[x[0]], x[1]); }).join('') + '</div><div class="row">' + btn('gate', 'Preview what they see', 'eye') + '</div>') +
        card('Call-back rule', '<ul class="rows">' + sw('callback', rules.callback, 'Every open lead must have a next call-back', 'A lead cannot be saved without one.') + '</ul>' + (rules.callback ? grid(sel('cbhours', ['1 hour', '4 hours', '24 hours', '48 hours'], rules.cbhours, 'First call-back within')) + '<div class="row">' + btn('cbprompt', 'Preview the prompt', 'eye') + '</div>' : ''), '', 't-gap') +
        card('Team chat limits', grid(sel('channels', ['Everyone', 'Team leaders and admins', 'Admins only'], rules.channels, 'Who can create channels') + sel('filesize', ['10 MB', '25 MB', '100 MB'], rules.filesize, 'Largest file') + sel('chatexport', ['No one', 'Admins with the export permission'], rules.chatexport, 'Who can export chat')), '', 't-gap') +
        card('Conversations that need a manager', '<ul class="rows">' + mgr.map(function (m, i) { return sw('mgr-' + i, rules['mgr-' + i], m, ''); }).join('') + '</ul><p class="note">A matching chat is tagged ' + tag('Needs manager', 'amber') + ' and the team leader is told. VelBEE never sends a reply on its own.</p><div class="row">' + btn('addrule', 'Add a case', 'plus') + '</div>', '', 't-gap') +
        card('New people are told about', '<p class="muted">Default notification categories for new members.</p><div class="row"><a class="btn" href="#notify">Set the defaults</a></div>', '', 't-gap') +
        '<div class="row row--end">' + btn('save-rules', 'Save changes', '', 'btn--primary') + '</div>';
    }
    function colours() {
      return card('Workspace accent colour', grid(inp('accent', accent, 'Colour code', ' maxlength="7"', 'Used on your login page, Buyer Room, forms and emails.')) + '<div id="accent-out">' + colourCheck(accent) + colourPreview(accent) + '</div><div class="row">' + btn('save-accent', 'Save colour', '', 'btn--primary') + btn('reset-accent', 'Use the VelBEE colour', '', 'btn--ghost') + '</div>') +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Status colours</h3><div class="end">' + btn('reset-status', 'Reset', 'refresh') + '</div></div>' + table(['Status', 'Colour', 'Preview'], status.map(function (s, i) {
          return tr([esc(s[0]), U.select('st-' + i, COLOURS.map(function (c) { return c === 'line' ? 'Outline' : c[0].toUpperCase() + c.slice(1); }), s[1] === 'line' ? 'Outline' : s[1][0].toUpperCase() + s[1].slice(1), 'Colour for ' + s[0]), tag(s[0], s[1])]);
        }).join('')) + '</div>' +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Lead tag colours</h3><div class="end"><button type="button" class="btn" data-act="to-labels">' + ico('tag') + 'Add or remove tags</button></div></div>' + table(['Tag', 'Colour', 'Preview'], tags.map(function (l, i) {
          return tr([esc(l[0]), U.select('lt-' + i, TAGCOL, l[1], 'Colour for ' + l[0]), tag(l[0], l[1].toLowerCase())]);
        }).join('')) + '</div>';
    }
    function helpTab() {
      return (help.sent ? card('Your request', facts([['Sent', '13 Dec 2026'], ['What you need', help.sent.what], ['We call', '+91 ' + help.sent.phone]]) + '<p class="note">VelBEE staff see this in their setup queue and call you on a working day.</p><div class="row">' + btn('help-cancel', 'Cancel request', '', 'btn--danger') + '</div>', tag('Waiting for VelBEE', 'amber'))
        : card('Ask VelBEE to set this up', '<div class="field"><span class="label">What do you need</span><div class="row">' + ['Import old leads', 'Connect portals', 'Set up WhatsApp', 'Add projects and units', 'Train the team'].map(function (x, i) { return ck('h' + i, false, x); }).join('') + '</div></div>' + grid(area('hnote', '', 'Anything else') + fld('Phone number to call', '<div class="input-group"><span class="addon">+91</span>' + U.input('hphone', '98480 55210', 'Phone number to call', ' type="tel"') + '</div>')) + '<span class="help help--error" id="help-err"></span><div class="row row--end">' + btn('help-send', 'Send request', 'send', 'btn--primary') + '</div>')) +
        '<div class="card card--pad0 t-gap">' + table(['Sent', 'What', 'Status'], help.past.map(function (p) { return tr([esc(p[0]), esc(p[1]), tag(p[2], p[2] === 'Done' ? 'green' : 'line')]); }).join('')) + '</div>';
    }
    redrawSetup = screen('setup-root', function () {
      return tabs(TABS, setupTab, 'Company settings') + '<div class="stack gap-md" role="tabpanel">' + { company: company, hours: hoursTab, rules: rulesTab, colours: colours, help: helpTab }[setupTab]() + '</div>';
    }, {
      input: function (el, root) {
        if (el.name === 'accent') { accent = el.value; $('#accent-out', root).innerHTML = colourCheck(accent) + colourPreview(accent); }
        else if (el.name in co) co[el.name] = el.value;
        else if (el.name === 'reply') hours.reply = el.value;
      },
      change: function (el, render) {
        var n = el.name;
        if (el.type === 'file') return upChange(el, render);
        if (!n) return;
        if (n.indexOf('st-') === 0) { status[n.slice(3)][1] = el.value === 'Outline' ? 'line' : el.value.toLowerCase(); setTimeout(render, 0); return; }
        if (n.indexOf('lt-') === 0) { tags[n.slice(3)][1] = el.value; shareTags(); setTimeout(function () { render(); redrawLabels(); }, 0); return; }
        if (/^w[doc]-/.test(n)) {
          var w = week[n.slice(3)];
          if (n[1] === 'd') w.on = el.checked; else if (n[1] === 'o') w.open = el.value; else w.close = el.value;
          hoursErr = checkHours(); setTimeout(render, 0); return;
        }
        var o = n in rules ? rules : n in hours && n !== 'reply' ? hours : null;
        if (!o) return;
        o[n] = el.type === 'checkbox' ? el.checked : el.value; if (n === 'auto' || n === 'callback') setTimeout(render, 0);
      },
      click: function (act, i, t, render, root) {
        if (t.dataset.tab) { setupTab = t.dataset.tab; render(); return; }
        if (upClick(act, i, t, render, root)) return;
        if (act === 'save-co') { var g = co.gst.trim(); if (!co.display.trim() || !co.name.trim()) return say('Enter both names before saving.'); if (g && g.length !== 15) return say('A GSTIN has 15 characters. Check it and save again.'); say('Company details saved.'); }
        else if (act === 'rera' || act === 'rera-add') rer(+i);
        else if (act === 'rera-del') U.ask('Remove ' + rera[i][0] + '?', 'Its RERA number is taken off price lists and buyer pages.', 'Remove', function () { rera.splice(+i, 1); render(); say('Removed.'); });
        else if (act === 'copy-mon') {
          if (!week[0].on) return say('Turn Monday on first.');
          week.forEach(function (w) { if (w.on) { w.open = week[0].open; w.close = week[0].close; } }); hoursErr = checkHours(); render(); say('Monday’s hours copied to the other working days.');
        }
        else if (act === 'holiday') { $('#e-hol-name').value = ''; $('#e-hol-err').textContent = ''; $('#e-hol-day-v').textContent = 'Choose a date'; $$('.cal [aria-pressed]', holBox).forEach(function (x) { x.removeAttribute('aria-pressed'); }); holBox.showModal(); }
        else if (act === 'holiday-del') { var hd = holidays[i]; U.ask('Remove ' + hd[1] + '?', hd[0] + ' counts as a working day again.', 'Remove', function () { holidays.splice(holidays.indexOf(hd), 1); render(); say('Holiday removed.'); }); }
        else if (act === 'to-labels') { var lt = $('#v-fields [data-tab="labels"]'); if (lt) lt.click(); location.hash = 'fields'; }
        else if (act === 'save-hours') { hoursErr = checkHours(); render(); if (!hoursErr) say('Business hours saved.'); }
        else if (act === 'save-rules') say('Work rules saved.');
        else if (act === 'gate') gate();
        else if (act === 'cbprompt') form({ title: 'Set the next call-back', ok: 'Save lead', values: { when: '' }, body: function (v) { return '<p>Every open lead needs a next call-back before it can be saved.</p>' + grid(sel('when', ['Choose a time', 'In 1 hour', 'Today, 6:00 pm', 'Tomorrow, 10:00 am', 'In 3 days'], v.when || 'Choose a time', 'Call back')); }, run: function (v) { if (v.when === 'Choose a time') return 'Choose when to call back.'; say('Lead saved with a call-back ' + v.when.toLowerCase() + '.'); } });
        else if (act === 'addrule') form({ title: 'Add a case', ok: 'Add', body: grid(wide(inp('what', '', 'When should a manager step in', ' placeholder="For example: The buyer asks for a site engineer"'))), run: function (v) { if (!v.what.trim()) return 'Describe the case.'; rules['mgr-' + mgr.length] = true; mgr.push(v.what.trim()); render(); say('Case added.'); } });
        else if (act === 'save-accent') { if (contrast(accent) < 4.5) return say('Pick a darker colour first.'); accent = hashed(accent); say('Accent colour saved.'); }
        else if (act === 'reset-accent') { accent = '#61121F'; render(); say('VelBEE colour is back.'); }
        else if (act === 'reset-status') { ['blue', 'teal', 'amber', 'violet', 'orange', 'green', 'line', 'red'].forEach(function (c, k) { status[k][1] = c; }); render(); say('Colours reset.'); }
        else if (act === 'help-send') {
          var what = ['Import old leads', 'Connect portals', 'Set up WhatsApp', 'Add projects and units', 'Train the team'].filter(function (x, k) { return $('[name="h' + k + '"]', root).checked; });
          var note = $('[name="hnote"]', root).value.trim(), phone = $('[name="hphone"]', root).value.trim();
          if (!what.length && !note) return void ($('#help-err', root).textContent = 'Tick what you need, or describe it.');
          if (phone.replace(/\D/g, '').length !== 10) return void ($('#help-err', root).textContent = 'Enter a 10 digit phone number.');
          help.sent = { what: what.concat(note ? [note] : []).join(', '), phone: phone }; render(); say('Request sent.');
        }
        else if (act === 'help-cancel') { help.past.unshift(['13 Dec 2026', help.sent.what, 'Cancelled']); help.sent = null; render(); say('Request cancelled.'); }
      }
    });
    function rer(i) {
      var r = i < 0 ? ['', '', ''] : rera[i];
      form({ title: i < 0 ? 'Add RERA details' : 'Edit ' + r[0], ok: 'Save', values: { p: r[0], n: r[1], u: r[2] },
        body: function (v) { return grid(inp('p', v.p, 'Project') + inp('n', v.n, 'RERA number') + inp('u', v.u, 'Valid until', ' placeholder="31 Mar 2029"')); },
        run: function (v) { if (!v.p.trim() || !v.n.trim()) return 'Enter the project and its RERA number.'; if (!/^\d{1,2} [A-Z][a-z]{2} \d{4}$/.test(v.u.trim())) return 'Enter the date like 31 Mar 2029.'; var row = [v.p.trim(), v.n.trim(), v.u.trim()]; if (i < 0) rera.push(row); else rera[i] = row; redrawSetup(); say('RERA details saved.'); } });
    }
    function gate() {
      var fields = [['req-name', 'Name', 'Asha Verma'], ['req-phone', 'Phone', ''], ['req-photo', 'Photo', ''], ['req-languages', 'Languages', ''], ['req-title', 'Job title', '']].filter(function (f) { return rules[f[0]]; });
      var vals = {}; fields.forEach(function (f) { vals[f[0]] = f[2]; });
      form({ title: 'Complete your profile to continue', ok: 'Save and continue', cancel: 'Close preview', values: vals,
        body: function (v) { return '<p class="muted">Your company asks for these before you start work.</p>' + grid(fields.map(function (f) { return f[0] === 'req-photo' ? fld('Photo', ck('req-photo', v['req-photo'], 'I have added a photo')) : inp(f[0], v[f[0]], f[1]); }).join('')) || '<p>Nothing is required.</p>'; },
        run: function (v) { var miss = fields.filter(function (f) { return !String(v[f[0]] === false ? '' : v[f[0]]).trim(); }); if (miss.length) return 'Fill in ' + miss.map(function (f) { return f[1].toLowerCase(); }).join(', ') + ' to continue.'; say('Profile complete. The workspace opens.'); } });
    }
  })();

  /* ================= custom domain ================= */
  (function () {
    var dm = { host: 'homes.sunrise.example', status: 'Pending verification', cert: 'Pending', checks: 0, txt: true, cname: false, addon: true, display: 'Sunrise Homes', accent: '#61121F', reason: '' };
    var held = [], input = '', err = '';
    var TONE = { 'Pending verification': 'amber', Active: 'green', Failed: 'red', Disabled: 'line', Pending: 'amber', Issued: 'green' };
    function addForm() {
      return card('Add your domain', '<div class="field"><span class="label">Web address</span><div class="input-group"><span class="addon">https://</span>' + U.input('host', input, 'Web address', ' placeholder="homes.yourcompany.com"') + btn('add', 'Add', '', 'btn--primary') + '</div><span class="help' + (err ? ' help--error' : '') + '">' + esc(err || 'Use a sub-domain such as homes or sales. Your main website stays as it is.') + '</span></div>' + (held.length ? '<p class="note">' + esc(held.join(', ')) + ' is held for 90 days after removal and can only be added again by this workspace.</p>' : ''));
    }
    screen('domain-root', function () {
      if (!dm.addon) return state('lock', 'Custom domain is a paid add-on', 'Your forms and buyer pages use your VelBEE address. Add the domain add-on to use your own.', '<div class="row"><a class="btn btn--primary" href="#plan">See add-ons</a>' + btn('lock', 'Back to the unlocked view', '', 'btn--ghost') + '</div>');
      if (!dm.host) return addForm();
      var rec = [['CNAME', 'homes', 'pages.velbee.example', dm.cname], ['TXT', '_velbee.homes', 'velbee-check=sample-7c21', dm.txt]];
      var next = [['Ownership check', dm.txt ? 'The TXT record was found.' : 'Waiting for the TXT record.', dm.txt], ['Point the address to VelBEE', dm.cname ? 'The CNAME record was found.' : 'Waiting for the CNAME record. Providers can take up to 24 hours.', dm.cname], ['Secure certificate', dm.cert === 'Issued' ? 'Issued. Valid until 13 March 2027, renewed automatically.' : dm.cert === 'Failed' ? 'It could not be issued. Check the records and try again.' : 'Issued automatically once the address points to VelBEE.', dm.cert === 'Issued']];
      return card('https://' + dm.host, facts([['Domain', dm.status], ['Certificate', dm.cert + (dm.cert === 'Issued' ? ', expires 13 March 2027' : '')], ['Domains used', '1 of 1']]) + (dm.reason ? alert(dm.reason, 'red') : '') + '<div class="row">' + (dm.status === 'Disabled' ? btn('enable', 'Turn on again', '', 'btn--primary') : btn('check', 'Check again', 'refresh') + btn('disable', 'Disable', '')) + pm('delete', btn('remove', 'Remove domain', 'trash', 'btn--danger')) + btn('lock', 'Preview without the add-on', '', 'btn--ghost') + '</div>', tag(dm.status, TONE[dm.status])) +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Add these records at your domain provider</h3></div>' + table(['Type', 'Name', 'Value', 'Status', ''], rec.map(function (r, i) { return tr([r[0], esc(r[1]), esc(r[2]), r[3] ? tag('Found', 'green') : tag('Not found yet', 'amber'), btn('copy', 'Copy', 'copy', 'btn--ghost', i)]); }).join('')) + '<div class="table-foot"><span>Sample values.</span></div></div>' +
        card('What happens next', '<ul class="rows">' + next.map(function (n) { return '<li><span class="tile ' + (n[2] ? 'tile--green' : 'tile--amber') + '">' + ico(n[2] ? 'check' : 'clock') + '</span><div class="grow"><b>' + n[0] + '</b><span>' + esc(n[1]) + '</span></div></li>'; }).join('') + '</ul>', '', 't-gap') +
        card('Branding on this address', grid(inp('display', dm.display, 'Name shown to buyers') + inp('accent', dm.accent, 'Accent colour', ' maxlength="7"')) + '<div id="dom-out">' + colourCheck(dm.accent) + colourPreview(dm.accent) + '</div><div class="row row--end">' + btn('brand', 'Save branding', '', 'btn--primary') + '</div>', '', 't-gap') +
        '<p class="note">Removing a domain holds the name for 90 days so no one else can take it.</p>';
    }, {
      input: function (el, root) {
        if (el.name === 'host') input = el.value;
        else if (el.name === 'display') dm.display = el.value;
        else if (el.name === 'accent') { dm.accent = el.value; $('#dom-out', root).innerHTML = colourCheck(dm.accent) + colourPreview(dm.accent); }
      },
      click: function (act, i, t, render) {
        if (act === 'copy') U.copy(['pages.velbee.example', 'velbee-check=sample-7c21'][i]);
        else if (act === 'check') {
          dm.checks++;
          if (/fail/.test(dm.host)) { dm.status = 'Failed'; dm.cert = 'Failed'; dm.reason = 'The CNAME points somewhere else. Set it to pages.velbee.example, then check again.'; }
          else if (dm.checks > 1) { dm.txt = dm.cname = true; dm.status = 'Active'; dm.cert = 'Issued'; dm.reason = ''; }
          else { dm.txt = true; }
          render(); say(dm.status === 'Active' ? 'Both records found. The domain is active.' : dm.status === 'Failed' ? 'The check failed.' : 'Checked. Not all records are visible yet. Check again later.');
        }
        else if (act === 'disable') U.ask('Disable this domain?', 'Pages stop opening on this address until you turn it on again.', 'Disable', function () { dm.status = 'Disabled'; render(); });
        else if (act === 'enable') { dm.status = dm.cname ? 'Active' : 'Pending verification'; render(); say('Domain turned on.'); }
        else if (act === 'remove') U.ask('Remove ' + dm.host + '?', 'Links on this address stop working. The hostname is held for 90 days.', 'Remove domain', function () { held.push(dm.host); dm.host = ''; input = ''; err = ''; render(); say('Domain removed.'); });
        else if (act === 'add') {
          var h = input.trim().toLowerCase().replace(/^https?:\/\//, '');
          err = !/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.){2,}[a-z]{2,}$/.test(h) ? 'Enter a sub-domain such as homes.yourcompany.com' : /taken/.test(h) ? 'This address is already used by another workspace. Choose a different one, or contact support.' : /velbee\./.test(h) ? 'Use an address on your own domain.' : '';
          if (!err) Object.assign(dm, { host: h, status: 'Pending verification', cert: 'Pending', checks: 0, txt: false, cname: false, reason: '' });
          render(); if (!err) say('Domain added. Now add the two records.');
        }
        else if (act === 'brand') say(contrast(dm.accent) < 4.5 ? 'Pick a darker colour first.' : 'Branding saved.');
        else if (act === 'lock') { dm.addon = !dm.addon; render(); }
      }
    });
  })();

  /* ================= plan and usage ================= */
  var billing = { name: 'Sunrise Group', addr: 'Plot 12, Road 4, Gachibowli, Hyderabad 500032', state: 'Telangana', gst: '36ABCDE1234F1Z5', mail: 'accounts@sunrise.example' };
  var sub = { state: 'Active' };
  var redrawBilling = function () {}, redrawPlan = function () {};
  (function () {
    var PLANS = [['Starter', 1999, 19990, 5, 1, 1], ['Growth', 5999, 59990, 20, 3, 3], ['Scale', 14999, 149990, 75, 10, 10]];
    var now = 1, yearly = false, pending = null, credits = { used: 6200, max: 10000, asked: false }, addons = { domain: true, numbers: 0 };
    var BANNER = {
      Trial: ['', 'Free trial. 9 days left. Choose a plan to keep working after it ends.'],
      Active: null,
      'Past due': ['amber', 'The last payment did not go through. You have 7 days of grace before the workspace becomes read-only.'],
      'Read-only': ['red', 'This workspace is read-only until the bill is paid. You can see and export, not change.'],
      Paused: ['amber', 'The subscription is paused. Start it again to carry on.'],
      Cancelled: ['amber', 'The subscription is cancelled. It works until 31 December 2026.'],
      Expired: ['red', 'The subscription has ended. Choose a plan to start again. Your data is kept.']
    };
    function price(p) { return money(yearly ? p[2] : p[1]) + (yearly ? ' a year' : ' a month'); }
    function meter(label, a, b, unit) {
      var pc = Math.round(a / b * 100);
      return '<div class="usage"><div class="row row--between"><span>' + esc(label) + '</span><span class="num">' + a.toLocaleString('en-IN') + ' of ' + b.toLocaleString('en-IN') + (unit || '') + '</span></div><div class="progress" role="progressbar" aria-label="' + esc(label) + ' used" aria-valuenow="' + pc + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + Math.min(100, pc) + '%"></i></div></div>';
    }
    var dom = d.getElementById('plan-change'); if (dom) dom.setAttribute('data-perm', 'billing');
    redrawPlan = screen('plan-root', function () {
      var p = PLANS[now], b = BANNER[sub.state];
      if (window.vbState && window.vbState.setSub) window.vbState.setSub(sub.state);
      var s = $('#plan-sub'); if (s) s.textContent = p[0] + ' plan, ' + (sub.state === 'Active' ? 'renews on 1 January 2027' : sub.state.toLowerCase());
      return (b ? alert(b[1], b[0], sub.state === 'Cancelled' ? pm('billing', btn('reactivate', 'Reactivate')) : sub.state === 'Paused' ? pm('billing', btn('reactivate', 'Start again')) : sub.state === 'Trial' || sub.state === 'Expired' ? pm('billing', btn('choose', 'Choose a plan')) : '<a class="btn" data-perm="billing" href="#billing">Pay now</a>') : '') +
        (pending ? alert('A change to ' + pending + ' starts on 1 January 2027.', '', btn('unpend', 'Cancel change')) : '') +
        card('Usage', meter('People', used(), p[3]) + meter('Workspaces', 2, p[4]) + meter('Phone and WhatsApp numbers', 2, p[5] + addons.numbers) + meter('Custom domains', addons.domain ? 1 : 0, 1) + meter('File storage', 18, 50, ' GB') + meter('Channel partners', 6, 100) + '<p class="note">You are told at 80% and at 100%. Nothing is switched off without a warning. Storage and partner limits are sample figures.</p>', tag('1 to 13 December')) +
        card('AI credits', meter('AI credits this month', credits.used, credits.max) + (credits.used >= credits.max ? alert('All AI credits for this month are used. AI features are paused. Everything else keeps working.', 'amber') : '') + '<div class="row">' + (credits.asked ? tag('More credits requested, waiting for VelBEE', 'amber') : pm('billing', btn('credits', 'Ask for more credits', 'plus'))) + btn('cap', credits.used >= credits.max ? 'Leave the used-up preview' : 'Preview when used up', '', 'btn--ghost') + '</div><p class="note">Growth gives 10,000 credits a month. They reset on the 1st. Sample figure.</p>', '', 't-gap') +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Plans</h3><div class="end"><button type="button" class="chip" data-act="monthly" aria-pressed="' + !yearly + '">Monthly</button><button type="button" class="chip" data-act="yearly" aria-pressed="' + yearly + '">Yearly, 2 months free</button></div></div>' +
        table(['What you get', 'Starter', 'Growth', 'Scale'], [
          tr(['Price, before GST'].concat(PLANS.map(price))), tr(['People'].concat(PLANS.map(function (x) { return x[3]; }))), tr(['Workspaces'].concat(PLANS.map(function (x) { return x[4]; }))), tr(['Channel numbers'].concat(PLANS.map(function (x) { return x[5]; }))),
          tr(['CRM, lead capture and site visits', ico('check'), ico('check'), ico('check')]), tr(['Shared inbox and team chat', ico('minus'), ico('check'), ico('check')]), tr(['Marketing and analytics', ico('minus'), ico('check'), ico('check')]), tr(['Expenses, HR and support', ico('minus'), ico('check'), ico('check')]),
          tr([''].concat(PLANS.map(function (x, i) { return i === now ? tag('Your plan', 'green') : pm('billing', btn('choose', (i > now ? 'Move up to ' : 'Move down to ') + x[0], '', i > now ? 'btn--primary' : '', i, pending === x[0])); })))
        ].join(''), 'matrix') + '<div class="table-foot"><span>GST at 18% is added. Enterprise is set up by VelBEE for larger companies.</span>' + btn('enterprise', 'Ask about Enterprise', '', 'btn--ghost') + '</div></div>' +
        card('Add-ons', '<ul class="rows"><li><span class="tile tile--brand">' + ico('globe') + '</span><div class="grow"><b>Custom domain</b><span>₹499 a month, sample price</span></div>' + pm('billing', btn('addon', addons.domain ? 'Remove' : 'Add', '', '', 'domain')) + '</li><li><span class="tile tile--brand">' + ico('phone') + '</span><div class="grow"><b>Extra numbers</b><span>₹799 a month each, sample price. ' + addons.numbers + ' added</span></div>' + (addons.numbers ? pm('billing', btn('addon', 'Remove one', '', 'btn--ghost', 'less')) : '') + pm('billing', btn('addon', 'Add one', '', '', 'more')) + '</li></ul>', '', 't-gap') +
        card('Your subscription', grid(sel('preview', Object.keys(BANNER), sub.state, 'Preview a status', 'Prototype only: see how each status looks.')) + '<div class="row"><a class="link" href="#billing">See invoices</a>' + (sub.state === 'Cancelled' ? pm('billing', btn('reactivate', 'Reactivate')) : pm('billing', btn('cancel', 'Cancel subscription', '', 'btn--danger'))) + '</div>', '', 't-gap');
    }, {
      change: function (el, render) { if (el.name === 'preview') { sub.state = el.value; setTimeout(function () { render(); redrawBilling(); }, 0); } },
      click: function (act, i, t, render) {
        if (act === 'monthly' || act === 'yearly') { yearly = act === 'yearly'; render(); }
        else if (act === 'choose') quote(i === undefined ? 1 : +i, render);
        else if (act === 'unpend') { pending = null; render(); say('Change cancelled. You stay on ' + PLANS[now][0] + '.'); }
        else if (act === 'reactivate') { sub.state = 'Active'; render(); redrawBilling(); say('Subscription is active again.'); }
        else if (act === 'cancel') form({ title: 'Cancel subscription?', ok: 'Cancel subscription', danger: true, cancel: 'Keep subscription', body: '<p>Everything works until 31 December 2026. After that the workspace becomes read-only. Your data is kept.</p>' + grid(wide(sel('why', ['Too expensive', 'We do not use it enough', 'Missing something we need', 'Other'], 'Other', 'Why are you leaving'))), run: function () { box.close(); reauth('cancel the subscription', function () { sub.state = 'Cancelled'; render(); redrawBilling(); say('Subscription cancelled.'); }); return true; } });
        else if (act === 'credits') form({ title: 'Ask for more credits', ok: 'Send request', body: grid(sel('n', ['2,000 credits', '5,000 credits', '10,000 credits'], '5,000 credits', 'How many')) + '<p class="note">VelBEE replies with the price. Nothing is charged until you accept.</p>', run: function (v) { if (window.vbAdminQueue) window.vbAdminQueue.credits('Sunrise Group', ((v && v.n) || '5,000 credits').replace(' credits', ''), ''); credits.asked = true; render(); say('Request sent.'); } });
        else if (act === 'cap') { credits.used = credits.used >= credits.max ? 6200 : credits.max; if (window.vbAI) window.vbAI.credits(credits.used >= credits.max); render(); }
        else if (act === 'enterprise') form({ title: 'Ask about Enterprise', ok: 'Send request', body: grid(area('need', '', 'What do you need') + inp('phone', '98480 55210', 'Phone to call')), run: function (v) { if (window.vbAdminQueue) window.vbAdminQueue.enterprise('Sunrise Group', (v && v.need) || '', (v && v.phone) || '', 20); say('Request sent. VelBEE will call you.'); } });
        else if (act === 'addon') {
          var monthly = i === 'domain' ? 499 : 799, adding = i === 'domain' ? !addons.domain : i === 'more', part = monthly * 19 / 31;
          var done = function () { if (i === 'domain') addons.domain = adding; else addons.numbers += adding ? 1 : -1; render(); say(adding ? 'Add-on added.' : 'Add-on removed from 1 January.'); };
          form({ title: adding ? 'Add this add-on' : 'Remove this add-on', ok: adding ? 'Confirm and add' : 'Remove', body: adding ? facts([['Price', cash(monthly) + ' a month'], ['For the rest of December', cash(part)], ['GST 18%', cash(part * 0.18)], ['Total on your next invoice', cash(part * 1.18)], ['Starts', 'Today, 13 December 2026']]) : '<p>It stays until 31 December 2026 and is not billed again.</p>', run: done });
        }
      }
    });
    function quote(i, render) {
      var to = PLANS[i], from = PLANS[now], up = i > now || sub.state === 'Trial' || sub.state === 'Expired';
      var period = yearly ? 'yearly' : 'monthly', base = yearly ? to[2] : to[1];
      var diff = sub.state === 'Trial' || sub.state === 'Expired' ? base : Math.round((base - (yearly ? from[2] : from[1])) * 19 / 31 * 100) / 100;
      var over = used() > to[3];
      form({ title: (up ? 'Move to ' : 'Move down to ') + to[0], ok: over ? '' : 'Confirm change',
        body: over ? alert(to[0] + ' has room for ' + to[3] + ' people and you have ' + used() + '. Deactivate some first.', 'amber') : facts([['New price', cash(base) + ', ' + period], ['Credit for unused days', up && sub.state === 'Active' ? 'Already taken off below' : 'None'], ['Due for this change', up ? cash(diff) : 'Nothing now'], ['GST 18%', up ? cash(diff * 0.18) : 'Nothing now'], ['Total today', up ? cash(diff * 1.18) : cash(0)], ['Starts', up ? 'Today, 13 December 2026' : '1 January 2027'], ['Then from 1 January', cash(base * 1.18) + ' with GST']]),
        run: function () {
          if (up) { now = i; pending = null; sub.state = 'Active'; say('You are on ' + to[0] + '. The amount is on a new invoice.'); }
          else { pending = to[0]; say('Change booked for 1 January 2027.'); }
          render(); redrawBilling();
        } });
    }
    var b = d.getElementById('plan-change');
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); var r = $('#plan-root .matrix'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  })();

  /* ================= billing ================= */
  (function () {
    var STATES = { Telangana: '36', Karnataka: '29', Maharashtra: '27', 'Tamil Nadu': '33', Delhi: '07' };
    /* the same invoices the organisation owner sees in the console */
    var inv = [['VB-2026-000412', '2 Dec 2026', 'Growth, December', 5999], ['VB-2026-000371', '2 Nov 2026', 'Growth, November', 5999], ['VB-2026-000329', '2 Oct 2026', 'Growth, October', 5999]];
    var err = {}, checking = false;
    function overdue() { return sub.state === 'Past due' || sub.state === 'Read-only'; }
    function setSub(to) { sub.state = to; redrawPlan(); }
    function intra() { return billing.state === 'Telangana'; }
    function doc(kind, n, date, what, amount) {
      var tax = amount * 0.18;
      return [['Number', n], ['Date', date], ['Supplier', 'VelBEE, supplier name set by VelBEE (sample)'], ['Supplier address', 'Sample address, Hyderabad 500081'], ['Supplier GSTIN', '36AAAAA0000A1Z5 (sample)'], ['SAC', '998314 (sample)'], ['Billed to', billing.name], ['Address', billing.addr], ['GSTIN', billing.gst || 'Not given'], ['Place of supply', billing.state + ' (' + STATES[billing.state] + ')'], ['For', what], [kind === 'Credit note' ? 'Value returned' : 'Value', cash(amount)]]
        .concat(intra() ? [['CGST 9%', cash(tax / 2)], ['SGST 9%', cash(tax / 2)]] : [['IGST 18%', cash(tax)]]).concat([['Total', cash(amount + tax)]]);
    }
    function view(kind, n, date, what, amount) {
      var rows = doc(kind, n, date, what, amount);
      form({ title: kind + ' ' + n, body: facts(rows) + '<div class="row">' + btn('dl', 'Download', 'download') + btn('print', 'Print', 'file') + '</div>', click: function (a) { if (a === 'dl') window.vbFile.pdf(n, kind + ' ' + n, rows.map(function (r) { return r[0] + ': ' + r[1]; })); else window.print(); } });
    }
    redrawBilling = screen('billing-root', function () {
      var over = overdue(), due = over ? inv[0] : null;
      return (over ? alert('A payment is overdue. A reminder was emailed to ' + billing.mail + ' today.', 'red') : '') +
        '<div class="grid-2">' + card('Pay', due ? facts([['Invoice', due[0]], ['Amount with GST', cash(due[3] * 1.18)], ['Due by', sub.state === 'Read-only' ? '5 December 2026, overdue' : '9 December 2026, overdue'], ['Read-only', sub.state === 'Read-only' ? 'Since 12 December 2026' : 'After 16 December 2026 (7 days of grace)']]) + (checking ? alert('Checking your payment. This can take a few minutes. The invoice changes only after PayU confirms it to us.') : '') + '<div class="row">' + pm('billing', btn('pay', 'Pay now', 'rupee', 'btn--primary')) + (checking ? btn('recheck', 'Check again', 'refresh') : '') + '</div><p class="note">You pay on PayU’s secure page. VelBEE does not store card details.</p>'
          : state('check', 'Nothing to pay', 'All invoices are paid. The next one is on 1 January 2027.', btn('unpaid', 'Preview an unpaid invoice', '', 'btn--ghost')), due ? tag('Overdue', 'red') : tag('Paid up', 'green')) +
        card('Billing details', fld('Name on invoices', U.input('name', billing.name, 'Name on invoices'), err.name, 1) + fld('Billing address', U.input('addr', billing.addr, 'Billing address'), err.addr, 1) + sel('state', Object.keys(STATES), billing.state, 'State', intra() ? 'Invoices show CGST and SGST.' : 'Invoices show IGST.') + fld('GSTIN, optional', U.input('gst', billing.gst, 'GSTIN, optional', ' maxlength="15"'), err.gst || 'Add it only to claim input tax credit. You can pay without it.', !!err.gst) + fld('Send invoices to', U.input('mail', billing.mail, 'Send invoices to', ' type="email"'), err.mail, 1) + '<div class="row row--end">' + pm('billing', btn('save', 'Save details', '', 'btn--primary')) + '</div>') + '</div>' +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Invoices</h3><div class="end">' + tag('Sample data', 'amber') + '</div></div>' + table(['Invoice', 'Date', 'For', 'Total with GST', 'Status', ''], inv.map(function (x, i) { var owed = over && !i; return tr([esc(x[0]), x[1], esc(x[2]), '<span class="num">' + cash(x[3] * 1.18) + '</span>', tag(owed ? 'Due' : 'Paid', owed ? 'amber' : 'green'), btn('view', 'View', 'eye', 'btn--ghost', i)]); }).join('')) + '</div>' +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Credit notes</h3></div>' + table(['Credit note', 'Date', 'Against', 'Total with GST', ''], tr(['VB-CN-2026-000018', '5 Nov 2026', 'VB-2026-000371', '<span class="num">' + cash(236) + '</span>', btn('cn', 'View', 'eye', 'btn--ghost')])) + '</div>' +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Payments and refunds</h3></div>' + table(['Date', 'What', 'Amount', 'Status'], [tr(['4 Dec 2026', 'Payment with no matching invoice', cash(500), tag('Not applied yet', 'amber')]), tr(['2 Dec 2026', 'Payment for VB-2026-000412', cash(7078.82), over ? tag('Failed', 'red') : tag('Received', 'green')]), tr(['6 Nov 2026', 'Refund for VB-CN-2026-000018', cash(236), tag('Refunded', 'blue')]), tr(['2 Nov 2026', 'Payment for VB-2026-000371', cash(7078.82), tag('Received', 'green')])].join('')) + '<div class="table-foot"><span>Money not applied is set against your next invoice by VelBEE.</span><a class="link" href="#plan">Plan and usage</a></div></div>';
    }, {
      input: function (el) { if (el.name in billing) billing[el.name] = el.value; },
      change: function (el, render) { if (el.name === 'state') { billing.state = el.value; setTimeout(render, 0); } },
      click: function (act, i, t, render) {
        if (act === 'view') { var x = inv[i]; view('Tax invoice', x[0], x[1], x[2], x[3]); }
        else if (act === 'unpaid') { setSub('Past due'); render(); }
        else if (act === 'cn') view('Credit note', 'VB-CN-2026-000018', '5 Nov 2026', 'Custom domain, 12 days not used', 200);
        else if (act === 'save') {
          billing.gst = billing.gst.trim().toUpperCase(); err = {};
          if (!billing.name.trim()) err.name = 'Enter the name to print on invoices.';
          if (!billing.addr.trim()) err.addr = 'Enter the billing address.';
          if (billing.gst && !/^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(billing.gst)) err.gst = 'A GSTIN has 15 characters, such as 36AAAAA0000A1Z5.';
          else if (billing.gst && billing.gst.slice(0, 2) !== STATES[billing.state]) err.gst = 'This GSTIN starts with another state code. ' + billing.state + ' starts with ' + STATES[billing.state] + '.';
          if (!emailOk(billing.mail)) err.mail = 'Enter an email such as accounts@company.com';
          render(); if (!Object.keys(err).length) say('Billing details saved.');
        }
        else if (act === 'pay') pay(render);
        else if (act === 'recheck') { checking = false; setSub('Active'); render(); say('PayU confirmed the payment.'); }
      }
    });
    function pay(render) {
      var step = 'start', result = 'Success';
      form({ title: 'Pay with PayU', ok: function () { return step === 'start' ? 'Open PayU' : step === 'payu' ? 'Finish on PayU' : step === 'failed' ? 'Try again' : ''; },
        body: function (v) {
          if (step === 'start') return facts([['Invoice', inv[0][0]], ['Total', cash(inv[0][3] * 1.18)]]) + (billing.gst ? '' : alert('No GSTIN is saved, so this invoice cannot be used for input tax credit. You can still pay.')) + '<p class="note">PayU opens over this page. Card, UPI and net banking details are typed there, never into VelBEE.</p>';
          if (step === 'payu') return alert('This stands in for PayU’s own secure window. No payment is made in the prototype.') + grid(sel('result', ['Success', 'Failed', 'Still checking'], v.result || result, 'Choose what happens (prototype)'));
          if (step === 'failed') return alert('The payment did not go through and nothing was taken. Try again or use another method.', 'red');
          if (step === 'ok') return alert('Payment confirmed by PayU. The invoice is marked paid.', 'green');
          return alert('Checking your payment. You can close this. The invoice changes once PayU confirms it.');
        },
        run: function (v) {
          if (step === 'start') { step = 'payu'; return ''; }
          if (step === 'failed') { step = 'payu'; return ''; }
          result = v.result;
          if (result === 'Success') { step = 'ok'; setSub('Active'); checking = false; }
          else if (result === 'Failed') step = 'failed';
          else { step = 'check'; checking = true; }
          render(); return '';
        } });
    }
  })();

  /* ================= workspace notification defaults ================= */
  var CATS = [['lead', 'A lead is assigned to me'], ['follow', 'A follow-up is due or overdue'], ['visit', 'A site visit is coming up'], ['reply', 'A buyer replies'], ['missed', 'A call is missed'], ['book', 'A booking or unit hold changes'], ['mention', 'Someone mentions me'], ['quiet', 'A lead source goes quiet'], ['system', 'Billing, security and account']];
  var CH = [['email', 'Email'], ['web', 'Web push'], ['mobile', 'Mobile push']];
  function prefs() { var o = {}; CATS.forEach(function (c) { o[c[0] + ':email'] = /lead|follow|book|quiet|system/.test(c[0]); o[c[0] + ':web'] = /lead|reply|missed|mention|quiet/.test(c[0]); }); return o; }
  function prefTable(o) {
    return table(['Tell me when', 'In app', 'Email', 'Web push', 'Mobile push'], CATS.map(function (c) {
      return tr([esc(c[1]) + (c[0] === 'quiet' ? '<br><span class="muted xs">Set the number of days on each <a class="link" href="#connectors">connector</a></span>' : ''), U.check(c[0] + ':app', true, '<span class="visually-hidden">' + c[1] + ', in app, always on</span>', true)].concat(CH.map(function (h) { return '<label class="check"><input type="checkbox" name="' + c[0] + ':' + h[0] + '" aria-label="' + esc(c[1] + ', ' + h[1]) + '"' + (o[c[0] + ':' + h[0]] ? ' checked' : '') + (h[0] === 'mobile' ? ' disabled' : '') + '></label>'; })));
    }).join(''), 'matrix');
  }
  (function () {
    var def = prefs(), s = { quiet: true, from: '9:00 pm', to: '8:00 am', digest: true, at: '9:00 am' };
    screen('notify-root', function () {
      return alert('These are the starting choices for new people. Each person changes their own under My profile. In-app alerts are always on.' + (may('settings') ? '' : ' Only an admin can change them.'), '', '<a class="btn" href="#profile">My notification choices</a>') +
        '<div class="card card--pad0">' + prefTable(def) + '<div class="table-foot"><span>Mobile push is not switched on yet. It arrives with the mobile app.</span></div></div>' +
        '<div class="grid-2 t-gap">' + card('Quiet hours', '<ul class="rows">' + sw('quiet', s.quiet, 'Hold email and push alerts at night', 'They arrive together when quiet hours end.') + '</ul>' + (s.quiet ? grid(sel('from', ['8:00 pm', '9:00 pm', '10:00 pm'], s.from, 'From') + sel('to', ['7:00 am', '8:00 am', '9:00 am'], s.to, 'Until')) : '')) +
        card('Daily summary', '<ul class="rows">' + sw('digest', s.digest, 'New people get a daily summary by email', 'New leads, visits, bookings and overdue follow-ups.') + '</ul>' + (s.digest ? grid(sel('at', ['8:00 am', '9:00 am', '6:00 pm'], s.at, 'Send at')) : '')) + '</div>' +
        '<div class="row row--end">' + pm('settings', btn('save', 'Save changes', '', 'btn--primary')) + '</div>';
    }, {
      after: function (root) { if (!may('settings')) $$('input, .dd-btn', root).forEach(function (el) { el.disabled = true; }); },
      change: function (el, render) { if (el.name.indexOf(':') > -1) def[el.name] = el.checked; else { s[el.name] = el.type === 'checkbox' ? el.checked : el.value; if (el.type === 'checkbox') setTimeout(render, 0); } },
      click: function () { say('Notification defaults saved.'); }
    });
  })();

  /* ================= consent history and the terms gate ================= */
  var accepted = [['Terms version 3, privacy notice version 3', '2 June 2026, 10:14 am'], ['Terms version 2, privacy notice version 2', '14 January 2026, 9:02 am']];
  var redrawProfile = function () {};
  function termsGate() {
    form({ title: 'Our terms have changed', ok: 'Continue', cancel: 'Sign out', values: { ok: false },
      body: function (v) { return '<p>Version 4 applies from 13 December 2026. Read it and accept it to carry on.</p><div class="row">' + btn('terms', 'Read the terms', 'file', '', 'Terms of use') + btn('terms', 'Read the privacy notice', 'file', '', 'Privacy notice') + '</div><div id="terms-text"></div>' + ck('ok', v.ok, 'I accept the new terms and privacy notice'); },
      click: function (a, i) { if (a === 'terms') $('#terms-text', box).innerHTML = alert(i + ', version 4. The full text is written by VelBEE and opens on the public website.'); },
      after: function () { $$('.modal-foot [data-close], .modal-head [data-close]', box).forEach(function (b) { if (b.textContent.trim() === 'Sign out') b.addEventListener('click', function () { location.hash = 'signedout'; }); }); },
      run: function (v) { if (!v.ok) return 'Tick the box to continue, or sign out.'; accepted.unshift(['Terms version 4, privacy notice version 4', '13 December 2026, just now']); redrawProfile(); redrawPrivacy(); say('Accepted. Thank you.'); } });
  }
  function history_() { return table(['What you accepted', 'When'], accepted.map(function (a) { return tr([esc(a[0]), esc(a[1])]); }).join('')); }
  var redrawPrivacy = function () {};

  /* ================= my profile ================= */
  (function () {
    var view = d.getElementById('v-profile'); if (!view) return;
    var old = $('.split', view), root = d.createElement('div'); root.id = 'profile-root'; root.className = 'stack gap-md';
    if (old) old.replaceWith(root); else view.appendChild(root);
    var me = people[0], mine = prefs(), newMail = '', pendingMail = '', mailErr = '', passErr = '', tab = 'me';
    var push = 'off', devices = [['Chrome on Windows', 'This device']], digest = { on: true, at: '9:00 am' }, ai = { skip: false, short: true };
    var sessions = [['Chrome on Windows', 'This device, Hyderabad, now', true], ['Chrome on Android', 'Hyderabad, yesterday 7:40 pm'], ['Safari on iPad', 'Site office, 9 December']];
    var log = [['13 Dec, 9:05 am', 'Chrome on Windows', 'Hyderabad, 203.0.113.24', 'Signed in'], ['12 Dec, 7:40 pm', 'Chrome on Android', 'Hyderabad, 203.0.113.81', 'Signed in'], ['11 Dec, 8:12 am', 'Chrome on Windows', 'Hyderabad, 203.0.113.24', 'Wrong password'], ['4 Dec, 10:30 pm', 'Firefox on Linux', 'Pune, 198.51.100.9', 'Locked after 5 tries']];
    var TABS = [['me', 'About me'], ['sign', 'Sign-in and security'], ['notify', 'Notifications'], ['terms', 'Terms I accepted']];
    function meTab() {
      return card('About you', '<div class="row row--lg"><span class="avatar avatar--lg avatar--lime">' + esc(initials(me.name)) + '</span></div>' + upload('photo', 'Photo', 'PNG or JPG, up to 1 MB.') +
        grid(inp('name', me.name, 'Name') + inp('title', me.title, 'Job title') + fld('Phone', '<div class="input-group"><span class="addon">+91</span>' + U.input('phone', me.phone.replace('+91 ', ''), 'Phone', ' type="tel"') + '</div>') +
          sel('tz', ['India, IST', 'Dubai, GST', 'Singapore, SGT'], me.tz || 'India, IST', 'Time zone') + sel('avail', AVAIL, me.avail, 'Availability', 'Away or on leave: new leads go to someone else.') + langChecks(me.langs)) +
        '<div class="row row--end">' + btn('save-me', 'Save profile', '', 'btn--primary') + '</div>', tag(me.role, 'brand'));
    }
    function signTab() {
      return card('Sign-in email', facts([['Now', me.email]]) + (pendingMail ? alert('Waiting for you to confirm ' + pendingMail + '. Open the link we sent there. Until then you sign in with ' + me.email + '.', 'amber', btn('resend', 'Send again') + btn('confirmed', 'Preview: link opened', '', 'btn--ghost') + btn('unpend', 'Cancel change', '', 'btn--ghost')) :
        grid(fld('New email', U.input('newmail', newMail, 'New email', ' type="email"'), mailErr, 1) + fld('Current password', U.input('mailpass', '', 'Current password', ' type="password"'))) + '<div class="row row--end">' + btn('mail', 'Send confirmation', 'send', 'btn--primary') + '</div>')) +
        card('Change password', grid(wide(fld('Current password', U.input('cur', '', 'Current password', ' type="password"'))) + fld('New password', U.input('new', '', 'New password', ' type="password"'), 'At least 10 characters, with a letter and a number.') + fld('Type it again', U.input('new2', '', 'Type it again', ' type="password"'))) + '<span class="help help--error">' + esc(passErr) + '</span><p class="note">Changing your password signs you out of your other devices.</p><div class="row row--end">' + btn('pass', 'Change password', '', 'btn--primary') + '</div>', '', 't-gap') +
        card('Where you are signed in', '<ul class="rows">' + sessions.map(function (s, i) { return '<li><span class="tile' + (s[2] ? ' tile--green' : '') + '">' + ico('globe') + '</span><div class="grow"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>' + (s[2] ? tag('Current', 'green') : btn('out', 'Sign out', '', '', i)) + '</li>'; }).join('') + '</ul>' + (sessions.length > 1 ? '<div class="row">' + btn('outall', 'Sign out all other devices', 'logout') + '</div>' : ''), '', 't-gap') +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Sign-in log</h3></div>' + table(['When', 'Device', 'Place and address', 'Result'], log.map(function (l) { return tr([esc(l[0]), esc(l[1]), esc(l[2]), tag(l[3], l[3] === 'Signed in' ? 'green' : 'red')]); }).join('')) + '<div class="table-foot"><span>Something you do not know? Change your password and tell your admin.</span></div></div>';
    }
    function notifyTab() {
      return '<div class="card card--pad0">' + prefTable(mine) + '<div class="table-foot"><span>In-app is always on. Mobile push is not switched on yet.</span></div></div>' +
        card('Browser notifications', (push === 'blocked' ? alert('Your browser is blocking notifications. Allow them for this site in the browser’s settings, then try again.', 'amber') : push === 'unsupported' ? alert('This browser cannot show notifications. Use a current Chrome, Edge, Firefox or Safari.', 'amber') : push === 'on' ? alert('On for this browser.', 'green') : '') +
          '<div class="row">' + (push === 'on' ? '' : btn('pushon', 'Turn on browser notifications', 'bell')) + btn('pushsee', 'Preview blocked', '', 'btn--ghost', 'blocked') + btn('pushsee', 'Preview unsupported', '', 'btn--ghost', 'unsupported') + '</div>' +
          (devices.length ? '<ul class="rows">' + devices.map(function (v, i) { return '<li><span class="tile">' + ico('globe') + '</span><div class="grow"><b>' + esc(v[0]) + '</b><span>' + esc(v[1]) + '</span></div>' + btn('dev', 'Remove', '', 'btn--ghost', i) + '</li>'; }).join('') + '</ul>' : '<p class="muted">No devices receive push alerts.</p>'), '', 't-gap') +
        card('Daily summary', '<ul class="rows">' + sw('dg', digest.on, 'Send me a daily summary', 'My leads, visits and follow-ups.') + '</ul>' + (digest.on ? grid(sel('dgat', ['8:00 am', '9:00 am', '6:00 pm'], digest.at, 'Send at')) : ''), '', 't-gap') +
        card('AI help with alerts', '<ul class="rows">' + sw('ai-skip', ai.skip, 'Skip less important alerts', 'With AI off, you get every alert you ticked.') + sw('ai-short', ai.short, 'Write the summary as a short note', 'With AI off, you get a plain list.') + '</ul>', '', 't-gap') +
        '<div class="row row--end">' + btn('save-n', 'Save choices', '', 'btn--primary') + '</div>';
    }
    function val(root, n) { return $('[name="' + n + '"]', root).value; }
    redrawProfile = screen('profile-root', function () {
      return tabs(TABS, tab, 'Profile') + '<div class="stack gap-md" role="tabpanel">' + { me: meTab, sign: signTab, notify: notifyTab, terms: function () { return card('Terms I accepted', history_() + '<div class="row">' + btn('gate', 'Preview the new-terms pop-up', 'eye') + '</div>'); } }[tab]() + '</div>';
    }, {
      input: function (el) { if (el.name === 'name' || el.name === 'title') me[el.name] = el.value; else if (el.name === 'phone') me.phone = '+91 ' + el.value; else if (el.name === 'newmail') newMail = el.value; },
      change: function (el, render) {
        var n = el.name;
        if (el.type === 'file') return upChange(el, render);
        if (!n) return;
        if (n.indexOf(':') > -1) mine[n] = el.checked;
        else if (n.indexOf('lang-') === 0) { var l = n.slice(5); me.langs = LANGS.filter(function (x) { return x === l ? el.checked : me.langs.indexOf(x) > -1; }); }
        else if (n === 'tz' || n === 'avail') me[n] = el.value;
        else if (n === 'dg') { digest.on = el.checked; setTimeout(render, 0); }
        else if (n === 'dgat') digest.at = el.value;
        else if (n === 'ai-skip') ai.skip = el.checked;
        else if (n === 'ai-short') ai.short = el.checked;
      },
      click: function (act, i, t, render, root) {
        if (t.dataset.tab) { tab = t.dataset.tab; render(); return; }
        if (upClick(act, i, t, render, root)) return;
        if (act === 'save-me') { if (!me.name.trim()) return say('Enter your name.'); if (!me.langs.length) return say('Tick at least one language.'); peopleChanged(); say('Profile saved.'); }
        else if (act === 'mail') { var pw = val(root, 'mailpass'); mailErr = !emailOk(newMail) ? 'Enter an email such as name@company.com' : newMail === me.email ? 'That is already your email.' : pw.length < 8 ? 'Type your current password (8 characters or more).' : ''; if (!mailErr) pendingMail = newMail; render(); if (!mailErr) say('Confirmation sent to the new address.'); }
        else if (act === 'resend') say('Sent again to ' + pendingMail + '.');
        else if (act === 'confirmed') { me.email = pendingMail; pendingMail = ''; newMail = ''; render(); peopleChanged(); say('Your sign-in email is changed.'); }
        else if (act === 'unpend') { pendingMail = ''; render(); say('Email change cancelled.'); }
        else if (act === 'pass') {
          var c = val(root, 'cur'), n = val(root, 'new'), m = val(root, 'new2');
          passErr = !c ? 'Type your current password.' : n.length < 10 || !/[a-z]/i.test(n) || !/\d/.test(n) ? 'Use at least 10 characters, with a letter and a number.' : n !== m ? 'The two new passwords do not match. Type them again.' : '';
          if (!passErr) sessions.length = 1;
          render(); if (!passErr) say('Password changed. Other devices are signed out.');
        }
        else if (act === 'out') { var s = sessions.splice(+i, 1)[0]; render(); say('Signed out of ' + s[0] + '.'); }
        else if (act === 'outall') U.ask('Sign out all other devices?', 'You stay signed in here. The others need the password again.', 'Sign out', function () { sessions.length = 1; render(); say('Other devices are signed out.'); });
        else if (act === 'pushon') { push = 'on'; if (devices.length < 2) devices.push(['Chrome on Android', 'Added just now']); render(); say('Browser notifications are on.'); }
        else if (act === 'pushsee') { push = i; render(); }
        else if (act === 'dev') { devices.splice(+i, 1); if (!devices.length) push = 'off'; render(); say('Device removed.'); }
        else if (act === 'save-n') say('Your notification choices are saved.');
        else if (act === 'gate') termsGate();
      }
    });
    redrawPeople.push(redrawProfile);
  })();

  /* ================= privacy and consent ================= */
  (function () {
    var s = { dnd: true, consent: true, keep: '2 years', rec: '1 year', link: 'https://www.sunrise.example/privacy' };
    var rec = [['Priya Sharma', 'WhatsApp', '13 Dec 2026, 9:41 am', '99acres enquiry form', 'Agreed'], ['Priya Sharma', 'Call', '13 Dec 2026, 9:41 am', '99acres enquiry form', 'Agreed'], ['Meera Rao', 'WhatsApp', '2 Dec 2026, 4:15 pm', 'Skyline enquiry form', 'Agreed'], ['Rahul Verma', 'Call', '28 Nov 2026, 11:02 am', 'Said yes on a call, noted by Sneha N.', 'Agreed'], ['Kiran Tiwari', 'SMS', '19 Nov 2026, 6:30 pm', 'Replied STOP', 'Opted out']];
    var req = [
      { who: 'Amit Mehta', type: 'copy', got: '11 Dec 2026', due: '10 Jan 2027', status: 'Verify identity' },
      { who: 'Suresh K.', type: 'delete', got: '9 Dec 2026', due: '8 Jan 2027', status: 'In progress' },
      { who: 'Meera Rao', type: 'delete', got: '5 Dec 2026', due: '4 Jan 2027', status: 'In progress', hold: true },
      { who: 'Kiran Tiwari', type: 'delete', got: '19 Nov 2026', due: '', status: 'Done', by: '21 Nov 2026 by Ravi Kumar' }
    ];
    var bin = [['Lead: Sana Joshi', 'Deleted by Imran S. on 8 December', 25], ['Contact: Vikram Nair', 'Deleted by Sneha N. on 30 November', 17], ['File: old-price-list.pdf', 'Deleted by Ravi Kumar on 18 November', 5]];
    var q = '', job = '';
    function recRows() {
      var list = rec.filter(function (r) { return r.join(' ').toLowerCase().indexOf(q.toLowerCase()) > -1; });
      return list.length ? list.map(function (r) { return tr([esc(r[0]), esc(r[1]), esc(r[2]), esc(r[3]), tag(r[4], r[4] === 'Agreed' ? 'green' : 'red')]); }).join('') : '<tr><td colspan="5">No consent record matches.</td></tr>';
    }
    function reqRow(r, i) {
      var title = r.who + (r.type === 'copy' ? ' asked for a copy of their data' : ' asked to be deleted');
      var sub = r.status === 'Done' || r.status === 'Rejected' ? 'Received ' + r.got + ', ' + r.status.toLowerCase() + ' ' + (r.by || '') : 'Received ' + r.got + ', due by ' + r.due;
      var acts = '';
      if (r.status === 'Verify identity') acts = btn('verify', 'Verify identity', 'shield', '', i);
      else if (r.status === 'In progress') acts = r.type === 'copy' ? pm('export', btn('prepare', 'Prepare export', 'file', '', i)) : pm('delete', btn('erase', 'Delete data', 'trash', 'btn--danger', i, r.hold));
      else if (r.status === 'Export ready') acts = pm('export', btn('download', 'Download', 'download', '', i)) + btn('sent', 'Mark as sent', 'check', '', i);
      else if (r.status === 'Preparing') acts = tag('Preparing', 'blue');
      if (r.status !== 'Done' && r.status !== 'Rejected' && r.status !== 'Preparing') acts += btn('reject', 'Reject', '', 'btn--ghost', i);
      return '<li><span class="tile tile--brand">' + ico(r.type === 'copy' ? 'download' : 'trash') + '</span><div class="grow"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span><div class="row">' + tag(r.status, r.status === 'Done' ? 'green' : r.status === 'Rejected' ? 'red' : 'amber') + (r.hold ? tag('On legal hold, cannot be deleted', 'red') : '') + '</div></div><div class="row">' + acts + '</div></li>';
    }
    redrawPrivacy = screen('privacy-root', function () {
      return '<div class="grid-2">' + card('Before contacting a buyer', '<ul class="rows">' + sw('dnd', s.dnd, 'Check the DND registry before calls and SMS', '') + sw('consent', s.consent, 'Block marketing messages without consent', '') + sw('optout', true, 'Stop at once when a buyer says stop', 'Cannot be switched off.', true) + '</ul><p class="note">Replies to a buyer’s own enquiry are always allowed.</p>') +
        card('Keeping data', sel('keep', ['1 year', '2 years', '5 years', 'Until deleted by hand'], s.keep, 'Keep lost leads for', 'After this the personal details are removed. Counts stay in reports.') + sel('rec', ['90 days', '1 year', '2 years'], s.rec, 'Keep call recordings for') + fld('Privacy notice shown on forms', '<div class="input-group">' + U.input('link', s.link, 'Privacy notice address') + btn('copy', 'Copy', 'copy') + '</div>') + '<div class="row row--end">' + btn('save', 'Save changes', '', 'btn--primary') + '</div>') + '</div>' +
        '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Consent records</h3><div class="input-wrap">' + ico('search') + '<input class="input" type="search" name="q" placeholder="Search a buyer or channel" aria-label="Search consent records" value="' + esc(q) + '"></div><div class="end">' + (job === 'ready' ? pm('export', btn('dlrec', 'Download records', 'download')) : job ? tag('Preparing export', 'blue') : pm('export', btn('export', 'Export records', 'download'))) + '</div></div>' + table(['Buyer', 'Channel', 'Consent on', 'Where from', 'Status'], recRows()) + '</div>' +
        card('Data requests', '<ul class="rows">' + req.map(reqRow).join('') + '</ul><p class="note">Requests also arrive from the public privacy request page.</p>', btn('new', 'New request', 'plus'), 't-gap') +
        card('Recently deleted', (bin.length ? '<ul class="rows">' + bin.map(function (b, i) { return '<li><span class="tile">' + ico('trash') + '</span><div class="grow"><b>' + esc(b[0]) + '</b><span>' + esc(b[1]) + '. ' + b[2] + ' days left</span></div>' + btn('restore', 'Restore', 'refresh', '', i) + '</li>'; }).join('') + '</ul>' : state('trash', 'Nothing here', 'Deleted items stay here for 30 days.')) + '<p class="note">After 30 days they are removed for good.</p>', '', 't-gap') +
        card('Terms your company accepted', history_() + '<div class="row">' + btn('gate', 'Preview the new-terms pop-up', 'eye') + '</div>', '', 't-gap');
    }, {
      input: function (el, root) { if (el.name === 'q') { q = el.value; $('tbody', root).innerHTML = recRows(); } else if (el.name === 'link') s.link = el.value; },
      change: function (el) { if (el.name in s && el.name !== 'link') s[el.name] = el.type === 'checkbox' ? el.checked : el.value; },
      click: function (act, i, t, render) {
        var r = req[i];
        if (act === 'copy') U.copy(s.link);
        else if (act === 'save') { if (!/^https:\/\/\S+\.\S+$/.test(s.link)) return say('Start the privacy notice address with https://'); say('Privacy settings saved.'); }
        else if (act === 'export') reauth('export consent records', function () { job = 'wait'; render(); setTimeout(function () { job = 'ready'; render(); say('The export is ready.'); }, 1200); });
        else if (act === 'dlrec') { save('consent-records.csv', 'Buyer,Channel,Consent on,Where from,Status\n' + rec.map(function (x) { return x.map(function (v) { return '"' + v + '"'; }).join(','); }).join('\n')); }
        else if (act === 'verify') form({ title: 'Verify ' + r.who, ok: 'Mark as verified', values: { how: 'Choose one' }, body: function (v) { return '<p>Check that the person asking is the person on record.</p>' + grid(wide(sel('how', ['Choose one', 'Code sent to their email on record', 'Called the number on record', 'Seen in person'], v.how, 'How did you check'))); }, run: function (v) { if (v.how === 'Choose one') return 'Choose how you checked.'; r.status = 'In progress'; render(); say('Identity verified.'); } });
        else if (act === 'prepare') { r.status = 'Preparing'; render(); setTimeout(function () { r.status = 'Export ready'; render(); }, 1200); }
        else if (act === 'download') save('data-copy-' + r.who.toLowerCase().replace(/\W+/g, '-') + '.txt', 'Data held about ' + r.who + '\nSample export.');
        else if (act === 'sent') { r.status = 'Done'; r.by = '13 Dec 2026 by Ravi Kumar'; render(); say('Request closed.'); }
        else if (act === 'erase') U.ask('Delete ' + r.who + '’s data?', 'Their lead, messages, calls and files are removed. This cannot be undone. Counts stay in reports.', 'Delete data', function () { reauth('delete a buyer’s data', function () { r.status = 'Done'; r.by = '13 Dec 2026 by Ravi Kumar'; render(); say('Data deleted.'); }); });
        else if (act === 'reject') form({ title: 'Reject this request', ok: 'Reject request', danger: true, values: { why: '' }, body: function (v) { return grid(area('why', v.why, 'Why', 'The person is told this reason.')); }, run: function (v) { if (!v.why.trim()) return 'Write the reason.'; r.status = 'Rejected'; r.by = '13 Dec 2026: ' + v.why.trim(); render(); say('Request rejected.'); } });
        else if (act === 'new') form({ title: 'New data request', ok: 'Open request', values: { who: '', contact: '', type: 'A copy of their data', details: '' },
          body: function (v) { return grid(inp('who', v.who, 'Buyer name') + inp('contact', v.contact, 'Phone or email') + wide(sel('type', ['A copy of their data', 'Delete their data'], v.type, 'What they ask for')) + area('details', v.details, 'Details')); },
          run: function (v) { if (!v.who.trim()) return 'Enter the buyer name.'; if (!v.contact.trim()) return 'Enter a phone number or email to verify them.'; req.unshift({ who: v.who.trim(), type: v.type.indexOf('copy') > -1 ? 'copy' : 'delete', got: '13 Dec 2026', due: '12 Jan 2027', status: 'Verify identity' }); render(); say('Request opened. Verify who they are first.'); } });
        else if (act === 'restore') { var x = bin.splice(+i, 1)[0]; render(); say(x[0] + ' restored.'); }
        else if (act === 'gate') termsGate();
      }
    });
    var b = d.getElementById('privacy-new');
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); var x = $('#privacy-root [data-act="new"]'); if (x) x.click(); });
  })();

  /* ================= audit log ================= */
  (function () {
    var BASE = [
      ['Today, 10:42 am', 0, 'Ravi Kumar', 'Unit held', 'amber', 'Unit changes', 'A-1401, Skyline Towers'], ['Today, 10:22 am', 0, 'Ravi Kumar', 'Note added', '', 'Other', 'Lead Priya Sharma'],
      ['Today, 9:42 am', 0, 'VelBEE automation', 'Message sent', 'blue', 'Other', 'Price list to Priya Sharma'], ['Today, 9:05 am', 0, 'Ravi Kumar', 'Signed in', 'green', 'Sign-ins', 'Workspace'],
      ['Yesterday, 6:18 pm', 1, 'Imran S.', 'Export', 'violet', 'Exports', 'Leads, 214 rows, Green Meadows'], ['Yesterday, 4:40 pm', 1, 'Imran S.', 'Price changed', 'orange', 'Unit changes', 'Green Meadows, 3 BHK base price'],
      ['Yesterday, 2:11 pm', 1, 'Sneha N.', 'Lead reassigned', '', 'Other', 'Rahul Verma, from Sanjay Rao to Sneha N.'], ['11 Dec, 11:30 am', 2, 'Ravi Kumar', 'Role changed', 'teal', 'Settings changes', 'Imran S., Agent to Team leader'],
      ['11 Dec, 9:58 am', 2, 'Priya M.', 'Sign-in failed', 'red', 'Sign-ins', 'Wrong password, 2 tries'], ['21 Nov, 5:02 pm', 22, 'Ravi Kumar', 'Lead deleted', 'red', 'Deletes', 'Kiran Tiwari, on the buyer’s request'],
      ['18 Nov, 3:15 pm', 25, 'Ravi Kumar', 'File deleted', 'red', 'Deletes', 'old-price-list.pdf'],
      ['14 Oct, 12:05 pm', 60, 'Imran S.', 'Export', 'violet', 'Exports', 'Visits, 86 rows'], ['3 Sep, 9:30 am', 101, 'Ravi Kumar', 'Setting changed', 'teal', 'Settings changes', 'Working hours'],
      ['2 Jun, 10:14 am', 195, 'Ravi Kumar', 'Terms accepted', '', 'Settings changes', 'Terms version 3']
    ];
    var who = 'Everyone', what = 'All actions', when = 'Last 7 days', q = '', page = 1, job = '';
    function match() {
      var max = when === 'Last 7 days' ? 7 : when === 'Last 30 days' ? 30 : 366;
      return BASE.filter(function (r) { return r[1] <= max && (who === 'Everyone' || r[2] === who) && (what === 'All actions' || r[5] === what) && (r[2] + ' ' + r[3] + ' ' + r[6]).toLowerCase().indexOf(q.toLowerCase()) > -1; });
    }
    function body() {
      var list = match(), pages = Math.max(1, Math.ceil(list.length / 8)); page = Math.min(page, pages);
      var rows = list.slice((page - 1) * 8, page * 8).map(function (r) { return tr([r[0], esc(r[2]), tag(r[3], r[4] || 'line'), esc(r[6]) + '<br><span class="muted xs">' + (r[2] === 'VelBEE automation' ? 'Rule: reply to portal leads' : r[2] === 'Imran S.' ? 'Safari on iPhone, Hyderabad' : 'Chrome on Windows, Hyderabad') + '</span>']); }).join('');
      return table(['Time', 'Person', 'Action', 'On what and from where'], rows || '<tr><td colspan="4">Nothing matches. ' + btn('clear', 'Clear filters') + '</td></tr>') +
        '<div class="table-foot"><span>' + (list.length ? 'Showing ' + ((page - 1) * 8 + 1) + ' to ' + Math.min(page * 8, list.length) + ' of ' + list.length + ' entries' : 'No entries') + '</span><div class="row">' + btn('prev', 'Previous', 'chevron-left', 'btn--ghost', undefined, page === 1) + '<span class="muted xs">Page ' + page + ' of ' + pages + '</span>' + btn('next', 'Next', 'chevron-right', 'btn--ghost', undefined, page === pages) + '</div></div>';
    }
    var render = screen('audit-root', function () {
      return '<div class="card card--pad0"><div class="toolbar"><div class="input-wrap">' + ico('search') + '<input class="input" type="search" name="q" placeholder="Search entries" aria-label="Search entries" value="' + esc(q) + '"></div>' + U.select('who', ['Everyone', 'Ravi Kumar', 'Imran S.', 'Sneha N.', 'Priya M.', 'VelBEE automation'], who, 'Person') + U.select('what', ['All actions', 'Sign-ins', 'Exports', 'Deletes', 'Settings changes', 'Unit changes'], what, 'Action') + U.select('when', ['Last 7 days', 'Last 30 days', 'This year'], when, 'Period') + '<div class="end">' + (job === 'ready' ? pm('export', btn('dl', 'Download', 'download', 'btn--primary')) : job ? tag('Preparing export', 'blue') : pm('export', btn('export', 'Export', 'download'))) + '</div></div><div id="audit-body">' + body() + '</div></div><p class="note">Entries cannot be edited or deleted by anyone in the workspace. Kept for 1 year.</p>';
    }, {
      input: function (el, root) { if (el.name === 'q') { q = el.value; page = 1; $('#audit-body', root).innerHTML = body(); } },
      change: function (el, render) { if (el.name === 'who') who = el.value; else if (el.name === 'what') what = el.value; else if (el.name === 'when') when = el.value; else return; page = 1; job = ''; setTimeout(render, 0); },
      click: function (act, i, t, render) {
        if (act === 'prev') { page--; render(); }
        else if (act === 'next') { page++; render(); }
        else if (act === 'clear') { who = 'Everyone'; what = 'All actions'; when = 'This year'; q = ''; page = 1; render(); }
        else if (act === 'export') { if (!match().length) return say('There is nothing to export with these filters.'); reauth('export the audit log', function () { job = 'wait'; render(); setTimeout(function () { job = 'ready'; render(); say('The export is ready.'); }, 1200); }); }
        else if (act === 'dl') save('audit-log.csv', 'Time,Person,Action,On what\n' + match().map(function (r) { return [r[0], r[2], r[3], r[6]].map(function (v) { return '"' + v + '"'; }).join(','); }).join('\n'));
      }
    });
    return render;
  })();

  /* ================= labels and lost reasons ================= */
  (function () {
    /* one list, the same words as the pipeline and the lead page */
    var lost = [['Budget', 31], ['Location does not suit', 18], ['Bought elsewhere', 24], ['Loan not approved', 7], ['Plan postponed', 9], ['Not reachable', 15]];
    redrawLabels = screen('labels-root', function () {
      return '<div class="field"><span class="label">Add a tag</span><div class="input-group">' + U.input('label', '', 'New tag name', ' placeholder="For example: Corner unit"') + btn('add', 'Add tag', 'plus') + '</div><span class="help">Removing a tag takes it off every lead that has it.</span></div>' +
        table(['Tag', 'Colour', 'Leads', 'Used in', ''], tags.map(function (l, i) { return tr([tag(l[0], l[1].toLowerCase()), U.select('c-' + i, TAGCOL, l[1], 'Colour for ' + l[0]), '<span class="num">' + l[2] + '</span>', esc(l[3]), pm('delete', U.iconBtn('del', i, 'trash', 'Remove ' + l[0]))]); }).join('') || '<tr><td colspan="5">No tags yet.</td></tr>');
    }, {
      change: function (el, render) { if (el.name.indexOf('c-') === 0) { tags[el.name.slice(2)][1] = el.value; shareTags(); setTimeout(function () { render(); redrawSetup(); }, 0); } },
      click: function (act, i, t, render, root) {
        if (act === 'add') { var v = $('[name="label"]', root).value.trim(); if (!v) return say('Type a tag name first.'); if (tags.some(function (l) { return l[0].toLowerCase() === v.toLowerCase(); })) return say('That tag exists already.'); tags.push([v, 'Blue', 0, 'Not used yet']); shareTags(); render(); redrawSetup(); say('Tag added.'); }
        else if (act === 'del') U.ask('Remove ' + tags[i][0] + '?', 'It is taken off ' + tags[i][2] + ' leads.', 'Remove tag', function () { tags.splice(+i, 1); shareTags(); render(); redrawSetup(); say('Tag removed.'); });
      }
    });
    screen('lost-root', function () {
      return '<p class="muted">A reason must be picked when a lead is marked Lost. Reports group lost leads by reason.</p><ul class="rows">' + lost.map(function (l, i) { return '<li><span class="rank-no">' + (i + 1) + '</span><div class="grow"><b>' + esc(l[0]) + '</b><span>' + l[1] + ' leads this quarter</span></div>' + U.iconBtn('up', i, 'chevron-left', 'Move ' + l[0] + ' up', i === 0) + pm('delete', U.iconBtn('del', i, 'trash', 'Remove ' + l[0])) + '</li>'; }).join('') + '</ul><div class="input-group">' + U.input('reason', '', 'New lost reason', ' placeholder="Add a reason"') + btn('add', 'Add reason', 'plus') + '</div>';
    }, {
      click: function (act, i, t, render, root) {
        if (act === 'add') { var v = $('[name="reason"]', root).value.trim(); if (!v) return say('Type a reason first.'); lost.push([v, 0]); render(); say('Reason added.'); }
        else if (act === 'up') { U.move(lost, +i, -1); render(); }
        else if (act === 'del') { if (lost.length === 1) return say('Keep at least one reason.'); var x = lost.splice(+i, 1)[0]; render(); say(x[0] + ' removed. Past leads keep it.'); }
      }
    });
  })();

  /* ================= outgoing webhooks ================= */
  (function () {
    var EVENTS = ['lead.created', 'lead.updated', 'lead.assigned', 'lead.stage_changed', 'lead.converted', 'lead.lost', 'task.created', 'task.completed', 'appointment.created', 'appointment.updated', 'appointment.completed', 'appointment.cancelled', 'booking.created', 'call.missed', 'call.completed'];
    var ends = [
      { name: 'Accounts system', url: 'https://erp.sunrise.example/velbee', on: true, events: ['lead.created', 'booking.created'], log: [['booking.created', 'Today, 10:05 am', 1, '200', 'OK', '', 'Delivered'], ['lead.created', 'Yesterday, 5:40 pm', 3, '500', 'Internal Server Error', 'Today, 1:00 pm', 'Will retry'], ['lead.created', '11 Dec, 9:12 am', 8, '404', 'Not Found', '', 'Failed']] },
      { name: 'Site office screen', url: 'https://screen.sunrise.example/hooks', on: false, events: ['appointment.created'], log: [] }
    ];
    var at = 0, ai = true;
    function bad(u) {
      var m = /^https:\/\/([^\/:?#]+|\[[^\]]+\])/.exec(u);
      if (!m) return 'Use an address that starts with https://';
      var h = m[1].toLowerCase();
      if (/^(localhost|0\.|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[(::1|f[cd]|fe80))/.test(h) || /\.(local|internal|localhost)$/.test(h) || h.indexOf('.') < 0 && h[0] !== '[') return 'This address points inside a private network. Use a public https address.';
      return '';
    }
    var render = screen('webhooks-root', function () {
      var e = ends[at];
      return '<div class="card card--pad0">' + table(['Endpoint', 'Address', 'Events', 'Status', ''], ends.map(function (x, i) { return '<tr' + (i === at ? ' class="is-selected"' : '') + '><td>' + btn('pick', x.name, '', 'btn--ghost', i) + '</td><td>' + esc(x.url) + '</td><td>' + x.events.length + '</td><td>' + (x.on ? tag('Ready to connect', 'line') : tag('Paused', 'amber')) + '</td><td><div class="row">' + U.iconBtn('edit', i, 'edit', 'Edit ' + x.name) + btn('pause', x.on ? 'Pause' : 'Resume', '', 'btn--ghost', i) + pm('delete', U.iconBtn('del', i, 'trash', 'Delete ' + x.name)) + '</div></td></tr>'; }).join('') || '<tr><td colspan="5">No endpoints yet.</td></tr>') + '</div>' +
        (e ? '<div class="card card--pad0 t-gap"><div class="toolbar"><h3 class="t-h2">Delivery log: ' + esc(e.name) + '</h3><div class="end">' + btn('test', 'Send test', 'send', '', at, !e.on) + '</div></div>' +
          (e.log.length ? table(['Event', 'Answer', 'Result', ''], e.log.map(function (l, i) { return tr(['<code>' + esc(l[0]) + '</code><br><span class="muted xs">' + esc(l[1]) + '</span>', esc(l[3] + ' ' + l[4]) + '<br><span class="muted xs">Attempt ' + l[2] + '</span>', tag(l[6], l[6] === 'Delivered' ? 'green' : l[6] === 'Failed' ? 'red' : 'amber') + (l[5] ? '<br><span class="muted xs">Next retry ' + esc(l[5]) + '</span>' : ''), l[6] === 'Delivered' ? btn('body', 'See message', '', 'btn--ghost', i) : '<div class="row">' + btn('retry', 'Retry', 'refresh', '', i) + btn('explain', 'Explain this error', 'help', 'btn--ghost', i) + '</div>']); }).join('')) : state('clock', 'Nothing sent yet', 'Send a test to check the address.')) +
          '<div class="table-foot"><span>A failed delivery is tried again up to 8 times, waiting longer each time, then marked Failed.</span></div></div>' : '') +
        '<div class="row row--between"><ul class="rows grow" data-ai>' + sw('ai', ai, 'AI explains errors in plain words', 'With AI off you still see the answer from your server.') + '</ul>' + btn('help', 'Help me fix a failed connection', 'help') + '</div>';
    }, {
      change: function (el) { if (el.name === 'ai') ai = el.checked; },
      click: function (act, i, t, render) {
        var e = ends[at];
        if (act === 'pick') { at = +i; render(); }
        else if (act === 'edit') edit(+i);
        else if (act === 'pause') { ends[i].on = !ends[i].on; render(); say(ends[i].name + (ends[i].on ? ' is sending again.' : ' is paused.')); }
        else if (act === 'del') { var x = ends[i]; U.ask('Delete ' + x.name + '?', 'Nothing more is sent to it. Its delivery log is removed.', 'Delete endpoint', function () { ends.splice(ends.indexOf(x), 1); at = 0; render(); say('Endpoint deleted.'); }); }
        else if (act === 'test') { e.log.unshift(['test.ping', 'Just now', 1, 'Not sent', '(prototype)', '', 'Will retry']); render(); say('Test queued. The prototype sends nothing.'); }
        else if (act === 'retry') { var l = e.log[i]; l[2]++; l[1] = 'Just now'; l[6] = 'Will retry'; l[5] = 'In 5 minutes'; render(); say('Queued to send again.'); }
        else if (act === 'body') form({ title: 'Message sent', body: '<pre class="payload">' + esc(JSON.stringify({ event: e.log[i][0], id: 'evt_sample_7c21', sent_at: '2026-12-13T10:05:00+05:30', data: { lead: 'Priya Sharma', project: 'Skyline Towers' } }, null, 2)) + '</pre><p class="note">Each message carries an <code>X-Velbee-Signature</code> header: an HMAC SHA-256 of the message body, made with your signing secret.</p>' });
        else if (act === 'explain') {
          var c = e.log[i][3];
          var why = c === '500' ? 'Your server received the message and then crashed while handling it. Ask whoever runs it to check its error log at the time shown.' : c === '404' ? 'Your server has nothing at this address. Check the path in the endpoint address.' : 'The message has not reached your server yet. Check that the address is public and switched on.';
          form({ title: 'What this error means', body: ai && (!window.vbState || window.vbState.ai()) ? alert(why) +'<p class="note">Written by AI from the answer code. Check before acting.</p>' : alert('AI is off. Your server answered: ' + c + ' ' + e.log[i][4] + '. Check the address and your server’s log.') });
        }
        else if (act === 'help') form({ title: 'Fix a failed connection', body: '<ol class="stack"><li>Open the endpoint address in a browser. It should answer, not time out.</li><li>Check it starts with https and the certificate is valid.</li><li>Check your server answers with a 2xx code within 10 seconds.</li><li>Check the signature with the signing secret.</li><li>Press Send test, then Retry the failed rows.</li></ol>' });
      }
    });
    function edit(i) {
      var e = i < 0 ? { name: '', url: '', events: ['lead.created'] } : ends[i];
      var v0 = { name: e.name, url: e.url }; EVENTS.forEach(function (ev) { v0[ev] = e.events.indexOf(ev) > -1; });
      form({ title: i < 0 ? 'Add an endpoint' : 'Edit endpoint', ok: 'Save', values: v0,
        body: function (v) { return grid(wide(inp('name', v.name, 'Name', ' placeholder="For example: Accounts system"')) + wide(inp('url', v.url, 'Address', ' placeholder="https://your-system.example/velbee"'))) + '<div class="field"><span class="label">Tell this address when</span><div class="event-grid">' + EVENTS.map(function (ev) { return ck(ev, v[ev], ev); }).join('') + '</div></div>'; },
        run: function (v) {
          if (!v.name.trim()) return 'Enter a name.';
          var why = bad(v.url.trim()); if (why) return why;
          var picked = EVENTS.filter(function (ev) { return v[ev]; }); if (!picked.length) return 'Tick at least one event.';
          Object.assign(e, { name: v.name.trim(), url: v.url.trim(), events: picked });
          if (i < 0) { e.on = true; e.log = []; ends.push(e); at = ends.length - 1; box.close(); render(); form({ title: 'Signing secret', sm: true, body: '<p>Copy it now. It is shown only once.</p><pre class="payload">whsec_sample_' + (1000 + ends.length) + '_7c21</pre>' }); return true; }
          render(); say('Endpoint saved.');
        } });
    }
    var b = d.getElementById('webhook-new');
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); edit(-1); });
  })();

  /* ================= event log: everything that came in ================= */
  (function () {
    var ev = [
      { src: '99acres', at: 'Today, 10:14 am', res: 'Lead created', data: { sender_name: 'Anita Desai', sender_mobile: '9876543210', listing_title: '3 BHK in Gachibowli' } },
      { src: 'Website form', at: 'Today, 9:12 am', res: 'Added to a lead', data: { name: 'Priya Sharma', phone: '9848012345' } },
      { src: 'Capture API', at: 'Today, 8:47 am', res: 'Rejected', code: 401, why: 'Wrong key. It was logged and no lead was made.', data: { name: 'Unknown', phone: '9000000000' } },
      { src: 'MagicBricks', at: 'Yesterday, 7:02 pm', res: 'Unrouted', why: 'The listing name matches no project.', data: { contact_name: 'Rohit Gupta', listing_title: '2 BHK near Metro' } },
      { src: 'Webhooks', at: 'Yesterday, 4:30 pm', res: 'Rejected', code: 401, why: 'Wrong signature. It was logged and no lead was made.', data: { customer: 'Unknown' } },
      { src: 'Meta lead ads', at: '11 Dec, 6:15 pm', res: 'Failed', why: 'The phone number field was empty.', data: { full_name: 'Neha Kapoor', phone_number: '' } },
      { src: 'Website form', at: '11 Dec, 2:00 pm', res: 'Blocked as spam', why: 'Same words sent 12 times in a minute.', data: { name: 'Win a prize', message: 'Click here' } }
    ];
    var TONE = { 'Lead created': 'green', 'Added to a lead': 'green', Rejected: 'red', Unrouted: 'amber', Failed: 'red', 'Blocked as spam': '' };
    var src = 'All sources', res = 'All results';
    function list() { return ev.filter(function (e) { return (src === 'All sources' || e.src === src) && (res === 'All results' || e.res === res); }); }
    var render = screen('events-root', function () {
      var l = list();
      return '<div class="card card--pad0"><div class="toolbar">' + U.select('src', ['All sources'].concat(ev.map(function (e) { return e.src; }).filter(function (v, i, a) { return a.indexOf(v) === i; })), src, 'Source') + U.select('res', ['All results'].concat(Object.keys(TONE)), res, 'Result') + '</div>' +
        table(['When', 'Source', 'Result', 'Reason', ''], l.map(function (e) { var i = ev.indexOf(e); return tr([esc(e.at), esc(e.src), tag(e.res + (e.code ? ', ' + e.code : ''), TONE[e.res] || 'line'), esc(e.why || ''), '<div class="row">' + btn('see', 'See data', 'eye', 'btn--ghost', i) + (/Unrouted|Failed|Blocked/.test(e.res) ? btn('replay', e.res === 'Blocked as spam' ? 'Not spam' : 'Replay', 'refresh', '', i) : '') + '</div>']); }).join('') || '<tr><td colspan="5">Nothing matches these filters.</td></tr>') +
        '<div class="table-foot"><span>Rejected calls cannot be replayed. Fix the key or signature at the source.</span></div></div>';
    }, {
      change: function (el, render) { if (el.name === 'src') src = el.value; else if (el.name === 'res') res = el.value; else return; setTimeout(render, 0); },
      click: function (act, i, t, render) {
        var e = ev[i];
        if (act === 'see') form({ title: e.src + ', ' + e.at, body: (e.why ? alert(e.why, e.res === 'Rejected' || e.res === 'Failed' ? 'red' : 'amber') : '') + '<pre class="payload">' + esc(JSON.stringify(e.data, null, 2)) + '</pre>' });
        else if (act === 'replay') {
          var needP = e.res === 'Unrouted', needPh = e.res === 'Failed';
          form({ title: e.res === 'Blocked as spam' ? 'This is not spam' : 'Replay this entry', ok: e.res === 'Blocked as spam' ? 'Make a lead' : 'Replay', values: { v: needPh ? '' : 'Lake Vista' },
            body: function (v) { return needP ? grid(sel('v', ['Skyline Towers', 'Green Meadows', 'Lake Vista'], v.v, 'Send it to this project')) : needPh ? grid(inp('v', v.v, 'Phone number', ' type="tel"', 'The entry came without one.')) : '<p>A lead is made from this entry.</p>'; },
            run: function (v) { if (needPh && String(v.v).replace(/\D/g, '').length !== 10) return 'Enter a 10 digit phone number.'; e.res = 'Lead created'; e.why = 'Replayed by Ravi Kumar, just now.'; render(); say('Lead created.'); } });
        }
      }
    });
    return render;
  })();

  /* ================= help search ================= */
  (function () {
    var view = d.getElementById('v-help'), q = d.getElementById('e-help-q'); if (!view || !q) return;
    var none = d.createElement('p'); none.className = 'note'; none.hidden = true; none.textContent = 'No answer matches. Try fewer words, or contact support.';
    q.closest('.card').appendChild(none);
    function run() {
      var words = q.value.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 2; }), hits = 0;
      $$('a.card.conn, details.acc', view).forEach(function (el) {
        var t = el.textContent.toLowerCase(), ok = !words.length || words.some(function (w) { return t.indexOf(w.replace(/s$/, '')) > -1; });
        el.hidden = !ok; if (ok) { hits++; if (el.tagName === 'DETAILS' && words.length) el.open = true; }
      });
      none.hidden = hits > 0;
    }
    q.addEventListener('input', function (e) { e.stopPropagation(); run(); });
    $$('[data-help]', view).forEach(function (c) { c.addEventListener('click', function (e) { e.stopPropagation(); q.value = c.dataset.help; run(); }); });
  })();

  /* ================= menu entries and settings search ================= */
  (function () {
    var INDEX = [['Company name, logo and address', 'setup', 'company'], ['RERA numbers', 'setup', 'company'], ['Working hours, time zone and auto-reply', 'setup', 'hours'], ['Call-back rule', 'setup', 'rules'], ['Profile needed before work starts', 'setup', 'rules'], ['Team chat limits', 'setup', 'rules'], ['Conversations that need a manager', 'setup', 'rules'], ['Accent colour', 'setup', 'colours'], ['Status and tag colours', 'setup', 'colours'], ['Ask VelBEE to set this up', 'setup', 'help'],
      ['Invite people', 'team'], ['Teams and team leaders', 'teams'], ['People directory and phone numbers', 'people'], ['Roles and permissions', 'roles'], ['AI access per role', 'roles'], ['Modules on and off', 'modules'], ['Connectors, portals and WhatsApp', 'connectors'], ['Event log and replay', 'events'], ['Outgoing webhooks', 'webhooks'], ['Enquiry forms and QR code', 'forms'], ['Custom domain', 'domain'], ['Plan, usage and AI credits', 'plan'], ['Invoices, GSTIN and payment', 'billing'], ['Notifications and quiet hours', 'notify'], ['Privacy, consent and data requests', 'privacy'], ['Deleted items', 'privacy'], ['Audit log', 'audit'], ['Lead fields, tags and lost reasons', 'fields'], ['My password, email and devices', 'profile']];
    var EXTRA = [['people', 'users', 'People', 'team'], ['modules', 'grid', 'Modules', 'connectors']];
    $$('.view[data-rail="setup"] .subnav').forEach(function (nav) {
      var page = nav.closest('.view').id.slice(2);
      EXTRA.forEach(function (x) {
        if ($('a[href="#' + x[0] + '"]', nav)) return;
        var a = d.createElement('a'); a.href = '#' + x[0]; a.innerHTML = ico(x[1]) + x[2]; if (page === x[0]) a.setAttribute('aria-current', 'page');
        var before = $('a[href="#' + x[3] + '"]', nav); nav.insertBefore(a, before);
      });
      var wrap = d.createElement('div'); wrap.className = 'subnav-search';
      wrap.innerHTML = '<div class="input-wrap">' + ico('search') + '<input class="input" type="search" placeholder="Search settings" aria-label="Search settings" autocomplete="off"></div><div class="subnav-hits" aria-live="polite" hidden></div>';
      nav.insertBefore(wrap, nav.firstChild);
      var input = $('input', wrap), hits = $('.subnav-hits', wrap);
      input.addEventListener('input', function (e) {
        e.stopPropagation();
        var w = input.value.trim().toLowerCase();
        var found = INDEX.filter(function (x) { return w && x[0].toLowerCase().indexOf(w) > -1; }).slice(0, 8);
        hits.hidden = !w;
        hits.innerHTML = found.length ? found.map(function (x) { return '<button type="button" class="btn btn--ghost" data-h="' + x[1] + '" data-t="' + (x[2] || '') + '">' + esc(x[0]) + '</button>'; }).join('') : '<span class="muted xs">No setting found.</span>';
      });
      hits.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; e.stopPropagation();
        input.value = ''; hits.hidden = true;
        if (b.dataset.t) { setupTab = b.dataset.t; redrawSetup(); }
        location.hash = b.dataset.h;
      });
    });
  })();

  /* on a phone the settings menu is one scrolling strip: keep the current entry in sight */
  function showCurrent() {
    var nav = document.querySelector('.view:not([hidden])[data-rail="setup"] .subnav'), on = nav && nav.querySelector('a[aria-current]');
    if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft += on.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - on.offsetWidth) / 2;
  }
  window.addEventListener('hashchange', function () { setTimeout(showCurrent, 0); });
  setTimeout(showCurrent, 0);
})();
