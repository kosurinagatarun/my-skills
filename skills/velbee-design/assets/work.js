/* VelBEE prototype: partners, broker network, reports, team chat, HR, expenses, support tickets and the store.
   Sample data only. Nothing is sent, paid or saved. A reload brings the sample data back. */
(function () {
  'use strict';
  var U = window.vbUI;
  if (!U) return;
  var d = document, $ = U.$, $$ = U.$$, esc = U.esc, ico = U.ico, say = U.say, check = U.check, note = U.note, error = U.error, ask = U.ask;

  /* ================= small builders ================= */
  var ME = 'Ravi Kumar', TODAY = 13;
  /* shared with core.js: AI switch and role preview. P() marks a control so roles without the right never see it. */
  function P(perm, html) { return html.replace(/<(button|a|label|div|input)(?=[ >])/, '<$1 data-perm="' + perm + '"'); }
  function can(perm) { return !window.vbState || window.vbState.can(perm); }
  function aiOn(f) { return !window.vbState || window.vbState.ai(f); }
  /* the person previewed as a sales agent */
  function meName() { return window.vbState && window.vbState.role() === 'agent' ? 'Sanjay Rao' : ME; }
  function tag(t, c) { return '<span class="tag' + (c ? ' tag--' + c : '') + '">' + esc(t) + '</span>'; }
  function btn(act, text, icon, cls, i, off) { return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + (i === undefined ? '' : ' data-i="' + esc(i) + '"') + (off ? ' disabled' : '') + '>' + (icon ? ico(icon) : '') + esc(text) + '</button>'; }
  function link(act, text, i) { return '<a href="#" class="link" data-act="' + act + '" data-i="' + esc(i) + '">' + esc(text) + '</a>'; }
  function table(heads, rows, empty) {
    if (!rows.length) return '<div class="state">' + ico('search') + '<b>Nothing here</b><p>' + esc(empty || 'Change the filters to see more.') + '</p></div>';
    return '<div class="table-scroll"><table><thead><tr>' + heads.map(function (h) { var num = h.charAt(0) === '#'; return '<th' + (num ? ' class="num"' : '') + '>' + esc(num ? h.slice(1) : h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }
  function tr(cells, extra) { return '<tr' + (extra || '') + '>' + cells.map(function (c) { return c && c.n !== undefined ? '<td class="num">' + c.n + '</td>' : '<td>' + c + '</td>'; }).join('') + '</tr>'; }
  function n(v) { return { n: v }; }
  function facts(list) { return '<dl class="facts">' + list.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + (f[2] ? f[1] : esc(f[1])) + '</dd>'; }).join('') + '</dl>'; }
  function card(title, body, right, cls) { return '<div class="card stack gap-md' + (cls ? ' ' + cls : '') + '"><div class="card-head"><h3>' + esc(title) + '</h3>' + (right || '') + '</div>' + body + '</div>'; }
  function flat(title, body, right) { return '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">' + esc(title) + '</h3>' + (right ? '<div class="end">' + right + '</div>' : '') + '</div>' + body + '</div>'; }
  function tabs(list, cur, label) { return '<div class="tabs" role="tablist" aria-label="' + esc(label) + '">' + list.map(function (t) { return '<button type="button" role="tab" data-act="tab" data-i="' + t[0] + '" aria-selected="' + (cur === t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>'; }
  function chips(act, list, cur) { return list.map(function (c) { return '<button type="button" class="chip" data-act="' + act + '" data-i="' + esc(c) + '" aria-pressed="' + (c === cur) + '">' + esc(c) + '</button>'; }).join(''); }
  function pick(name, options, value, label) { return U.select(name, options, value, label); }
  function search(name, value, ph) { return '<div class="input-wrap">' + ico('search') + '<input class="input" type="search" name="' + name + '" value="' + esc(value) + '" aria-label="' + esc(ph) + '" placeholder="' + esc(ph) + '"></div>'; }
  function initials(s) { return s.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
  function person(name, sub, cls) { return '<div class="person"><span class="avatar' + (cls ? ' avatar--' + cls : '') + '">' + esc(initials(name)) + '</span><div><b>' + esc(name) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div></div>'; }
  function row(left, title, sub, right) { return '<li>' + (left || '') + '<div class="grow"><b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>' + (right || '') + '</li>'; }
  function tile(i) { return '<span class="tile">' + ico(i) + '</span>'; }
  function ul(items, empty) { return items.length ? '<ul class="rows">' + items.join('') + '</ul>' : '<p class="muted">' + esc(empty || 'Nothing yet.') + '</p>'; }
  function aiCard(title, inner, feature) { return '<div class="card stack gap-md wk-ai" data-ai="' + (feature || '') + '"><div class="card-head"><h3>' + ico('bolt') + ' ' + esc(title) + '</h3>' + tag('AI suggestion') + '</div>' + inner + '</div>'; }
  function lead(name) { return '<a class="link" href="#lead" data-lead="' + esc(name) + '">' + esc(name) + '</a>'; }

  /* dates: day 13 is today, 13 December 2026. Numbers below 1 fall in November. */
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dt(n) { var x = new Date(2026, 11, n); return x.getDate() + ' ' + MON[x.getMonth()] + (x.getFullYear() !== 2026 ? ' ' + x.getFullYear() : ''); }
  function days(from, to) { var o = []; for (var i = from; i <= to; i++) o.push(dt(i)); return o; }
  function dayNo(s) { var p = String(s).split(' '), m = MON.indexOf(p[1]), y = +(p[2] || 2026); return Math.round((new Date(y, m, +p[0]) - new Date(2026, 11, 0)) / 864e5); }
  function money(v) { return '₹' + Math.round(v).toLocaleString('en-IN'); }

  function csv(file, rows) {
    var text = rows.map(function (r) { return r.map(function (c) { c = String(c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })); a.download = file;
    d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    say(file + ' downloaded, ' + (rows.length - 1) + ' rows.');
  }
  function tableRows(root) { return $$('tr', root).map(function (r) { return $$('th, td', r).map(function (c) { return c.textContent.replace(/\s+/g, ' ').trim(); }); }); }

  /* ================= pop-ups ================= */
  var box = U.dialog('wk-form'), info = U.dialog('wk-info'), F, A;
  function xbtn() { return '<button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button>'; }
  function control(f, i) {
    var id = 'wk-f' + i;
    if (f.type === 'html') return '<div class="wide">' + f.html + '</div>';
    if (f.type === 'check') return '<div class="field wide">' + check(f.k, f.value, esc(f.label)) + '</div>';
    if (f.type === 'checks') return '<div class="field wide"><span class="label">' + esc(f.label) + '</span><div class="row wk-checks">' + f.options.map(function (o, j) { return check(f.k + '.' + j, (f.value || []).indexOf(o) >= 0, esc(o)); }).join('') + '</div>' + (f.help ? '<span class="help">' + esc(f.help) + '</span>' : '') + '</div>';
    var c = f.type === 'select' ? U.select(f.k, f.options, f.value, f.label, id)
      : f.type === 'area' ? '<textarea class="textarea" id="' + id + '" name="' + f.k + '" rows="' + (f.rows || 3) + '" placeholder="' + esc(f.ph || '') + '">' + esc(f.value || '') + '</textarea>'
        : '<input class="input" id="' + id + '" name="' + f.k + '" autocomplete="off" type="' + (f.type === 'file' ? 'file' : f.type === 'secret' ? 'password' : 'text') + '"' + (f.type === 'file' ? ' accept="' + (f.accept || '') + '"' : ' value="' + esc(f.value || '') + '" placeholder="' + esc(f.ph || '') + '"') + '>';
    return '<div class="field' + (f.wide || f.type === 'area' || f.type === 'file' ? ' wide' : '') + '"><label for="' + id + '">' + esc(f.label) + '</label>' + c + (f.help ? '<span class="help">' + esc(f.help) + '</span>' : '') + '</div>';
  }
  function values() {
    var v = {};
    F.fields.forEach(function (f) {
      if (f.type === 'html') return;
      if (f.type === 'checks') { v[f.k] = f.options.filter(function (o, j) { var e = $('[name="' + f.k + '.' + j + '"]', box); return e && e.checked; }); return; }
      var e = $('[name="' + f.k + '"]', box);
      v[f.k] = f.type === 'check' ? e.checked : f.type === 'file' ? (e.files[0] ? e.files[0].name : '') : e.value.trim();
    });
    return v;
  }
  /* every file field: the type it asks for, and no more than 9 MB */
  function fileProblem(el) {
    var bad = '';
    F.fields.forEach(function (f) {
      var e = f.type === 'file' && $('[name="' + f.k + '"]', box);
      if (!e || !e.files[0] || bad || (el && el !== e)) return;
      var types = (f.accept || '').split(',').filter(Boolean).map(function (x) { return x === 'image/*' ? 'jpe?g|png|webp|heic|gif' : x.slice(1); }).join('|');
      var words = (f.accept || '').split(',').filter(Boolean).map(function (x) { return x === 'image/*' ? 'photo' : x.slice(1).toUpperCase(); }).join(' or ');
      bad = window.vbBadFile(e.files[0], types, f.mb || 9, 'a ' + words);
    });
    return bad;
  }
  box.addEventListener('change', function (e) {
    if (e.target.type !== 'file' || !F) return;
    var bad = e.target.files[0] ? fileProblem(e.target) : '';
    $('[data-err]', box).innerHTML = bad ? error(bad) : '';
  });
  function form(o) {
    F = o;
    box.innerHTML = '<form action="#" novalidate><div class="modal-head"><h2 id="wk-form-h">' + esc(o.title) + '</h2>' + xbtn() + '</div><div class="modal-body stack gap-md"><div data-err></div><div class="form-grid">' + o.fields.map(control).join('') + '</div>' + (o.note ? '<p class="note">' + esc(o.note) + '</p>' : '') + '</div><div class="modal-foot"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn btn--primary" data-act="ok">' + esc(o.ok) + '</button></div></form>';
    box.showModal(); U.enhance(box);
  }
  U.own(box, function () { }, function (el) { if (F.change) F.change(el, values(), box); }, function (t) {
    if (t.dataset.act === 'ok') {
      var err = fileProblem() || F.run(values());
      if (err) { $('[data-err]', box).innerHTML = error(err); $('.modal-body', box).scrollTop = 0; } else box.close();
    } else if (t.dataset.act && F.act) F.act(t, box);
  });
  function show(title, html, actions, wide) {
    A = actions || [];
    info.classList.toggle('wk-wide', !!wide);
    info.innerHTML = '<div class="modal-head"><h2 id="wk-info-h">' + esc(title) + '</h2>' + xbtn() + '</div><div class="modal-body stack gap-md">' + html + '</div><div class="modal-foot"><button type="button" class="btn" data-close>Close</button>' +
      A.map(function (a, i) { return '<button type="button" class="btn ' + (a.cls || 'btn--primary') + '"' + (a.perm ? ' data-perm="' + a.perm + '"' : '') + ' data-act="a" data-i="' + i + '">' + esc(a.label) + '</button>'; }).join('') + '</div>';
    if (!info.open) info.showModal(); U.enhance(info);
  }
  U.own(info, function () { }, function () { }, function (t) {
    if (t.dataset.act === 'a') { var a = A[+t.dataset.i]; info.close(); a.run(); }
    else if (t.dataset.copy) U.copy(t.dataset.copy);
  });
  info.addEventListener('click', function (e) { var a = e.target.closest('a[data-lead]'); if (a) { setLead(a.dataset.lead); info.close(); } else if (e.target.closest('a[href^="#"]')) info.close(); });
  function setLead(name) { $$('[data-lead-name]').forEach(function (e) { e.textContent = name; }); $$('[data-lead-initials]').forEach(function (e) { e.textContent = initials(name); }); }

  /* a click on a column heading sorts that table (these pages keep their own events) */
  function sortable(sec) {
    sec.addEventListener('click', function (e) {
      var th = e.target.closest('thead th'); if (!th || !th.textContent.trim() || th.closest('.matrix')) return;
      var body = $('tbody', th.closest('table')), i = th.cellIndex, up = th.getAttribute('aria-sort') !== 'ascending';
      $$('th', th.parentNode).forEach(function (x) { x.removeAttribute('aria-sort'); }); th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
      function key(r) { return (r.cells[i] ? r.cells[i].textContent : '').trim(); }
      function num(v) { var m = v.replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] * (/\bCr\b/.test(v) ? 100 : 1) : null; }
      var rows = $$('tr', body), numeric = rows.every(function (r) { return /^\W*[\d₹]/.test(key(r)); });
      rows.sort(function (a, b) { var r = numeric ? num(key(a)) - num(key(b)) : key(a).localeCompare(key(b)); return up ? r : -r; }).forEach(function (r) { body.appendChild(r); });
    });
  }

  /* ================= one page: a section that owns its events and draws into [data-root] ================= */
  var pages = {};
  function page(name, render, acts, on) {
    var sec = d.getElementById('v-' + name); if (!sec) return function () { };
    var root = $('[data-root]', sec);
    on = on || {};
    function draw() { if (render && root) { root.innerHTML = render(); U.enhance(root); } if (on.after) on.after(sec); }
    function run(t) { var f = acts[t.dataset.act]; if (f) f(t.dataset.i, t, draw); }
    sortable(sec);
    U.own(sec, function (el) { if (on.input) on.input(el, draw); }, function (el) { if (on.change) on.change(el, draw); }, run);
    sec.addEventListener('click', function (e) {
      if (e.target.closest('.dd')) return;
      var a = e.target.closest('a'); if (!a) return;
      if (a.dataset.act) { e.preventDefault(); run(a); }
      else if (a.dataset.lead) setLead(a.dataset.lead);
    });
    pages[name] = draw; draw();
    return draw;
  }
  window.addEventListener('hashchange', function () { var p = pages[location.hash.slice(1)]; if (p) p(); });
  function go(h) { if (location.hash === '#' + h) { if (pages[h]) pages[h](); } else location.hash = h; }
  /* typing in a search box redraws the page and keeps the cursor */
  function typed(state, el, draw) {
    if (!el.name || el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio' || el.type === 'file') return;
    state[el.name] = el.value;
    if (el.type === 'search') { var s = el.selectionStart, sec = el.closest('.view'); draw(); var x = $('[name="' + el.name + '"]', sec); if (x) { x.focus(); try { x.setSelectionRange(s, s); } catch (e) { } } }
  }
  function changed(state, el, draw) {
    if (!el.name) return;
    if (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio') { state[el.name] = el.type === 'checkbox' ? el.checked : el.value; setTimeout(draw, 0); }
  }
  function bound(state, extra) {
    return { input: function (el, draw) { typed(state, el, draw); }, change: function (el, draw) { changed(state, el, draw); if (extra) extra(el, draw); } };
  }

  var PROJECTS = ['Skyline Towers', 'Green Meadows', 'Lake Vista'], TEAM = [ME, 'Sneha N.', 'Sanjay Rao', 'Priya M.'];

  /* ================= 17: channel partners ================= */
  var LIMIT = 100;
  function partner(name, person_, area, since, rera, leads, visits, bookings, status, cls) { return { name: name, person: person_, area: area, since: since, rera: rera, leads: leads, visits: visits, bookings: bookings, status: status, cls: cls || '', email: person_ === 'Not set' ? 'Not set' : person_.split(' ')[0].toLowerCase() + '@' + shortName(name).replace(/ /g, '').toLowerCase() + '.example', owner: 'Sneha N.', docs: [['Channel partner agreement.pdf', 'Signed, 310 KB'], ['RERA agent certificate.pdf', 'Valid to March 2031, 180 KB']], phone: '+91 98490 555' + (10 + name.length) }; }
  var partners = [
    partner('Prime Homes Realty', 'Vikram Shetty', 'Gachibowli', 'March 2026', 'A02400001234', 46, 15, 3, 'Active', 'lime'),
    partner('Deccan Property Advisors', 'Farah Khan', 'Banjara Hills', 'June 2026', 'A02400002871', 31, 11, 1, 'Active', 'blue'),
    partner('UrbanNest Brokers', 'Rohit Agarwal', 'Kondapur', 'August 2026', 'A02400003390', 24, 8, 1, 'Active', 'orange'),
    partner('Keystone Realtors', 'Anita Desai', 'Madhapur', 'October 2026', 'A02400004102', 17, 3, 0, 'Active'),
    partner('Sri Homes Consultancy', 'Mahesh Babu', 'Kukatpally', '', 'A02400004877', 0, 0, 0, 'Invited'),
    partner('Lakeside Property Desk', 'Joseph Thomas', 'Nallagandla', 'May 2026', 'A02400001968', 0, 0, 0, 'Paused'),
    partner('Lake Vista Realty', 'Asha Varma', 'Gachibowli', 'March 2026', 'A02400007215', 42, 18, 1, 'Active', 'blue')
  ];
  var PTONE = { Active: 'green', Invited: 'amber', Paused: '', Ended: 'red' };
  var PS = { q: '', chip: 'All', sel: 0 };
  var claims = [
    { id: 'CL-31', buyer: 'Kavya Iyer', phone: '98480 21', first: 'Prime Homes Realty', firstOn: 2, second: 'UrbanNest Brokers', secondOn: 11, status: 'Open', why: '' },
    { id: 'CL-30', buyer: 'Manoj Pillai', phone: '99890 47', first: 'Deccan Property Advisors', firstOn: -20, second: 'Keystone Realtors', secondOn: 9, status: 'Open', why: '' },
    { id: 'CL-28', buyer: 'Deepa Menon', phone: '90000 63', first: 'UrbanNest Brokers', firstOn: -34, second: 'Prime Homes Realty', secondOn: 1, status: 'Decided for first', why: 'UrbanNest registered first and visited the site with the buyer.' }
  ];
  var settings = { policy: 'First claim wins', window: '90 days', limit: LIMIT };

  /* what each project shares, and with which partner. The Shared listings page and the partner page both change this. */
  var SEE = [['price', 'Price of each unit'], ['avail', 'Which units are available'], ['plans', 'Floor plans and brochure'], ['media', 'Photos and videos'], ['plan', 'Payment plan'], ['offers', 'Offers and discounts']];
  function shareOf(where, open, parts, offers) { return { where: where, open: open, on: true, parts: parts, see: { price: true, avail: true, plans: true, media: true, plan: false, offers: !!offers }, who: {} }; }
  var SHARE = { 'Skyline Towers': shareOf('Gachibowli, 2 and 3 BHK', '58 of 192', ['Tower A', 'Tower B'], true), 'Lake Vista': shareOf('Narsingi, 2 and 3 BHK', '52 of 156', ['Tower 1']), 'Green Meadows': shareOf('Kondapur, villas and flats', '21 of 64', ['Villas', 'Flats']) };
  function grant(project, firm, parts, hold) { var w = { parts: {}, hold: !!hold }; SHARE[project].parts.forEach(function (x) { w.parts[x] = parts === true || (parts || []).indexOf(x) >= 0; }); SHARE[project].who[firm] = w; }
  grant('Skyline Towers', 'Prime Homes Realty', true, true); grant('Skyline Towers', 'UrbanNest Brokers', ['Tower A']); grant('Skyline Towers', 'Deccan Property Advisors', true);
  grant('Lake Vista', 'Prime Homes Realty', true, true); grant('Lake Vista', 'UrbanNest Brokers', true); grant('Lake Vista', 'Keystone Realtors', true);
  grant('Green Meadows', 'UrbanNest Brokers', true); grant('Green Meadows', 'Prime Homes Realty', true); grant('Green Meadows', 'Deccan Property Advisors', true);
  ['Skyline Towers', 'Green Meadows', 'Lake Vista'].forEach(function (x) { grant(x, 'Lake Vista Realty', true, true); });
  function partsOf(project, firm) { var w = SHARE[project].who[firm]; return w ? SHARE[project].parts.filter(function (x) { return w.parts[x]; }) : []; }
  function sees(project, firm) { return SHARE[project].on && partsOf(project, firm).length > 0; }
  function shortName(n) { return n === 'Lake Vista Realty' ? n : n.replace(/ (Realty|Brokers|Property Advisors|Realtors|Consultancy|Property Desk)$/, ''); }
  /* what the sample broker may see of one of our projects, or of one unit in it. null means nothing. */
  function brokerSees(project, unit) {
    var c = SHARE[project], p = partners.filter(function (x) { return x.name === WSB; })[0];
    if (!c || !p || p.status !== 'Active' || !sees(project, WSB)) return null;
    if (unit) {
      var part = project === 'Skyline Towers' ? 'Tower ' + (/B-/.test(unit) ? 'B' : 'A') : project === 'Lake Vista' ? 'Tower 1' : /V-|Villa/.test(unit) ? 'Villas' : 'Flats';
      if (partsOf(project, WSB).indexOf(part) < 0) return null;
    }
    return Object.assign({ hold: c.who[WSB].hold }, c.see);
  }
  window.vbPartners = { list: function () { return partners; }, broker: brokerSees, sees: sees };
  function phoneOk(v) { return /^\d{10}$/.test(v.replace(/\s/g, '').replace(/^\+?91(?=\d{10})/, '')); }
  function mailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function used() { return partners.filter(function (p) { return p.status !== 'Ended'; }).length; }
  function invite() {
    if (used() >= settings.limit) return show('Partner limit reached', note('You use ' + used() + ' of ' + settings.limit + ' partner places. End a partner you no longer work with, or ask for a larger plan.', true), [{ label: 'See plan', run: function () { go('plan'); } }]);
    form({
      title: 'Invite a partner', ok: 'Send invite', note: 'The invite goes by email, WhatsApp and SMS. You use ' + used() + ' of ' + settings.limit + ' partner places. VelBEE does not calculate commission.',
      fields: [{ k: 'firm', label: 'Firm name', wide: true }, { k: 'person', label: 'Contact person' }, { k: 'phone', label: 'Phone', ph: '98480 00000' }, { k: 'email', label: 'Email', ph: 'name@firm.example', wide: true }, { k: 'rera', label: 'RERA agent number', help: 'Optional. You can add it later.', wide: true }, { k: 'projects', type: 'checks', label: 'Projects to share', options: PROJECTS, value: ['Skyline Towers'] }],
      run: function (v) {
        if (!v.firm) return 'Enter the firm name.';
        if (partners.some(function (p) { return p.name.toLowerCase() === v.firm.toLowerCase(); })) return 'This firm is already in your list. Open it from Channel partners.';
        if (!phoneOk(v.phone)) return 'Enter a 10 digit phone number.';
        if (!mailOk(v.email)) return 'Enter an email address, such as name@firm.example.';
        var p = partner(v.firm, v.person || 'Not set', 'Hyderabad', '', v.rera || 'Not set', 0, 0, 0, 'Invited');
        p.phone = v.phone; p.email = v.email; partners.push(p);
        v.projects.forEach(function (x) { grant(x, v.firm, true); SHARE[x].on = true; });
        say('Invite sent. ' + v.firm + ' shows as Invited until they accept.'); redrawAll();
      }
    });
  }
  function redrawAll() { var p = pages[location.hash.slice(1)]; if (p) p(); }
  function setPartner(i, status) { partners[i].status = status; say(partners[i].name + ': ' + status.toLowerCase() + '.'); redrawAll(); }
  function endPartner(i) {
    if (!can('settings')) return;
    ask('End the connection with ' + partners[i].name + '?', 'Sharing stops at once and they lose access to your inventory. Leads they already brought stay in your records.', 'End connection', function () { setPartner(i, 'Ended'); });
  }
  function partnerList() {
    var q = PS.q.toLowerCase();
    return partners.map(function (p, i) { return [p, i]; }).filter(function (x) { return (PS.chip === 'All' || x[0].status === PS.chip) && (x[0].name + x[0].person + x[0].area + x[0].email).toLowerCase().indexOf(q) >= 0; });
  }
  page('partners', function () {
    var list = partnerList(), sum = function (k) { return partners.reduce(function (a, p) { return a + p[k]; }, 0); };
    function kpi(t, v, f) { return '<div class="card kpi"><div class="kpi-top"><span>' + t + '</span></div><div class="kpi-val">' + v + '</div><div class="kpi-foot">' + f + '</div></div>'; }
    var open = claims.filter(function (c) { return c.status === 'Open'; }).length;
    return '<div class="grid-4">' + kpi('Active partners', partners.filter(function (p) { return p.status === 'Active'; }).length, used() + ' of ' + settings.limit + ' places used') + kpi('Leads brought', sum('leads'), 'since each partner joined') + kpi('Site visits', sum('visits'), 'since each partner joined') + kpi('Bookings', sum('bookings'), 'since each partner joined') + '</div>' +
      (open ? '<div class="alert alert--amber t-gap">' + ico('alert') + '<div><b>' + open + (open === 1 ? ' claim waits' : ' claims wait') + ' for an admin.</b> <a class="link" href="#claims">Decide them</a></div></div>' : '') +
      (used() >= settings.limit ? '<div class="t-gap">' + note('Partner limit reached: ' + used() + ' of ' + settings.limit + '. New invites are blocked.', true) + '</div>' : '') +
      '<div class="card card--pad0 t-gap"><div class="toolbar">' + search('q', PS.q, 'Search partners') + chips('chip', ['All', 'Active', 'Invited', 'Paused', 'Ended'], PS.chip) + '</div>' +
      table(['Firm', 'Contact person', 'RERA agent number', '#Leads brought', '#Visits', '#Bookings', 'Status', ''], list.map(function (x) {
        var p = x[0], i = x[1];
        return tr([person(p.name, p.area + (p.since ? ', since ' + p.since : ''), p.cls), esc(p.person), esc(p.rera), n(p.leads), n(p.visits), n(p.bookings), tag(p.status, PTONE[p.status]),
          '<div class="row wk-nowrap">' + btn('open', 'Open', '', '', i) + P('settings', p.status === 'Invited' ? btn('again', 'Send again', '', '', i) : p.status === 'Paused' ? btn('resume', 'Resume', '', '', i) : p.status === 'Active' ? btn('pause', 'Pause', '', 'btn--ghost', i) : '') + '</div>']);
      }), 'No partner matches. Clear the search or choose All.') +
      '<div class="table-foot"><span>Showing ' + list.length + ' of ' + partners.length + ' partners</span><span class="muted">RERA numbers here are sample values</span></div></div>';
  }, {
    chip: function (i, t, draw) { PS.chip = i; draw(); },
    open: function (i) { PS.sel = +i; PV.draft = ''; go('partner'); },
    again: function (i) { say('Invite sent again to ' + partners[i].name + '.'); },
    resume: function (i) { setPartner(i, 'Active'); },
    pause: function (i) { setPartner(i, 'Paused'); },
    invite: invite,
    export: function () { csv('partners.csv', [['Firm', 'Contact', 'Phone', 'Email', 'RERA agent number', 'Leads', 'Visits', 'Bookings', 'Status']].concat(partnerList().map(function (x) { var p = x[0]; return [p.name, p.person, p.phone, p.email, p.rera, p.leads, p.visits, p.bookings, p.status]; }))); }
  }, bound(PS));

  var PV = { tab: 'leads', draft: '' };
  var PSET = { policy: settings.policy, window: settings.window, updates: true, flag: true, err: '' };
  function broughtBy(p) { return window.vbCrm ? window.vbCrm.partnerLeads(p.name) : []; }
  function bookingOf(buyer) { var b = window.vbEstate && window.vbEstate.bookings; return b ? b.filter(function (k) { return k.buyer === buyer && k.status !== 'Cancelled'; })[0] : null; }
  /* newest first: what happened to each lead, then what is shared */
  function activityOf(p) {
    var rows = [], when = function (t) { var x = Date.parse((/today/i.test(t) ? '14 Dec' : t) + ' 2026'); return isNaN(x) ? 0 : x; };
    broughtBy(p).slice().sort(function (a, b) { return when(b[4]) - when(a[4]); }).forEach(function (b) {
      var name = b[0], project = b[1], stage = b[2], k = bookingOf(name);
      if (stage === 'Booked') rows.push(['check', 'green', name + ' booked ' + (k ? k.unit + ' at ' + project : 'at ' + project), k ? k.date : project]);
      else if (stage === 'Visit booked') rows.push(['calendar', 'amber', 'Site visit booked for ' + name, project]);
      else if (stage === 'Visit done') rows.push(['calendar', 'green', name + ' visited ' + project, 'Visit done']);
      else if (stage === 'Negotiation') rows.push(['rupee', 'amber', name + ' is in negotiation', project]);
      else if (stage === 'Lost') rows.push(['x', '', name + ' is marked as lost', project]);
      rows.push(['user', 'blue', 'Brought a new lead, ' + name, b[4] + ', ' + project]);
    });
    var open = PROJECTS.filter(function (x) { return p.status === 'Active' && sees(x, p.name); });
    if (p.status === 'Invited') rows.push(['send', '', 'Invite sent', 'by Ravi Kumar']);
    else if (p.status === 'Paused') rows.push(['lock', '', 'Connection paused. Nothing is shared now.', 'by Ravi Kumar']);
    else if (p.status === 'Ended') rows.push(['lock', '', 'Connection ended. Nothing is shared now.', 'by Ravi Kumar']);
    else rows.push(['send', '', open.length ? 'Shared with this partner: ' + open.join(', ') : 'No project is shared with this partner', p.since ? 'Partner since ' + p.since : 'by Ravi Kumar']);
    return rows;
  }
  function draftFor(p) {
    var say_ = { 'New': ' is a new lead for ', 'Contacted': ' has been contacted about ', 'Visit booked': ' has a site visit booked at ', 'Visit done': ' has visited ', 'Negotiation': ' is in negotiation for ', 'Lost': ' is closed as lost for ' };
    var lines = broughtBy(p).map(function (b) { var k = bookingOf(b[0]); return b[2] === 'Booked' ? b[0] + ' has booked ' + (k ? k.unit + ' at ' : 'at ') + b[1] + '.' : b[0] + (say_[b[2]] || ' is being followed up for ') + b[1] + '.'; });
    var open = PROJECTS.filter(function (x) { return sees(x, p.name); });
    var hello = 'Hello ' + (p.person === 'Not set' ? '' : p.person.split(' ')[0]) + ', ';
    hello = hello.replace('Hello , ', 'Hello, ');
    if (!lines.length) return hello + 'we have no buyer from you in our latest list.' + (open.length ? ' Shall we send the current price list for ' + open.join(' and ') + '?' : ' Tell us if you would like to sell our projects.');
    return hello + 'an update on your buyers: ' + lines.join(' ') + ' Please tell us if anything changed on your side.';
  }
  page('partner', function () {
    var p = partners[PS.sel] || partners[0], i = partners.indexOf(p), brought = broughtBy(p), has = p.leads > 0 || brought.length > 0, body;
    if (PV.tab === 'leads') body = brought.length ? table(['Buyer', 'Stage', 'Brought on'], brought.map(function (b) { return tr([lead(b[0]) + '<br><span class="muted">' + esc(b[1]) + '</span>', tag(b[2], b[3]), b[4]]); })) + '<div class="table-foot"><span>Showing ' + brought.length + ' of ' + Math.max(p.leads, brought.length) + ' leads</span><a class="link" href="#leads" data-act="allleads">See all in Leads</a></div>' : '<div class="state">' + ico('users') + '<b>' + (p.leads ? 'No lead in this sample' : 'No leads yet') + '</b><p>Leads this partner brings show here.</p></div>';
    else if (PV.tab === 'activity') body = '<ol class="feed">' + activityOf(p).map(function (f) { return '<li><span class="feed-ico' + (f[1] ? ' feed-ico--' + f[1] : '') + '">' + ico(f[0]) + '</span><div><b>' + esc(f[2]) + '</b><time>' + esc(f[3]) + '</time></div></li>'; }).join('') + '</ol>';
    else if (PV.tab === 'people') body = ul([row('<span class="avatar avatar--lime">' + esc(initials(p.person)) + '</span>', p.person, 'Owner, ' + p.phone + (p.email === 'Not set' ? '' : ', ' + p.email), tag('Main contact', 'line'))].concat(has ? [row('<span class="avatar avatar--blue">LN</span>', 'Lavanya Nair', 'Sales, +91 98490 55518', tag('Can add leads', 'green'))] : []));
    else body = ul(p.docs.map(function (f, j) { return row(tile('file'), f[0], f[1], '<button type="button" class="icon-btn icon-btn--plain" data-act="doc" data-i="' + j + '" aria-label="Open ' + esc(f[0]) + '">' + ico('eye') + '</button>'); }), 'No documents yet.') + '<div class="row">' + btn('adddoc', 'Add a document', 'upload') + '</div>';
    var drafting = PSET.updates && aiOn();
    var update = has ? card('Partner update', PV.draft ? '<textarea class="textarea" name="draft" rows="5" aria-label="Message to the partner">' + esc(PV.draft) + '</textarea><p class="note">Check it, then send. Nothing goes without you.</p><div class="row">' + btn('senddraft', 'Send by WhatsApp', 'send', 'btn--primary') + btn('dropdraft', 'Discard', '', 'btn--ghost') + '</div>' : '<p class="muted">Send a short update on this partner’s buyers.</p><div class="row">' + (PSET.updates ? btn('draft', 'Draft an update', 'bolt').replace('<button ', '<button data-ai ') : '') + btn('own', 'Write it myself', 'edit', 'btn--ghost') + '</div>', drafting ? '<span data-ai>' + tag('AI suggestion') + '</span>' : '') : '';
    return '<div class="split split--3"><div class="card stack gap-md">' + person(p.name, 'Broker firm, ' + p.area, p.cls) + '<div class="row">' + tag(p.status, PTONE[p.status]) + (p.since ? tag('Since ' + p.since, 'line') : '') + '</div>' +
      facts([['Contact', p.person], ['Phone', p.phone], ['Email', p.email], ['RERA agent', p.rera], ['Looked after by', p.owner], ['Leads', p.leads + ' brought'], ['Visits', p.visits + ' done'], ['Bookings', String(p.bookings)]]) +
      P('settings', '<div class="row">' + btn('edit', 'Edit details', 'edit') + '</div>') +
      '<div class="row" data-perm="settings">' + (p.status === 'Active' ? btn('pause', 'Pause', '', '', i) : p.status === 'Paused' ? btn('resume', 'Resume', '', 'btn--primary', i) : '') + (p.status !== 'Ended' ? btn('end', 'End connection', '', 'btn--danger', i) : btn('reinvite', 'Invite again', '', '', i)) + '</div>' +
      (p.status === 'Paused' ? note('Paused: they cannot see your projects or add leads.', true) : p.status === 'Ended' ? note('Ended: sharing has stopped and inventory access is removed.', true) : '') +
      note('VelBEE does not calculate commission. It shows the leads, visits and bookings this partner brought.') + '</div>' +
      '<div class="card stack gap-md">' + tabs([['leads', 'Leads'], ['activity', 'Activity'], ['people', 'People'], ['docs', 'Documents']], PV.tab, 'Partner sections') + body + '</div>' +
      '<div class="stack">' + card('Shared projects', ul(PROJECTS.map(function (x) {
        var has_ = sees(x, p.name), on = p.status === 'Active' && has_, w = SHARE[x].who[p.name];
        return row(tile('building'), x, on ? partsOf(x, p.name).join(', ') + (w.hold ? '. Can hold a unit' : '') : has_ && p.status !== 'Ended' ? 'Starts when the partner is active' : 'Not shared', tag(on ? 'Shared' : 'Off', on ? 'green' : ''));
      })) + P('stock', '<div class="row">' + btn('share', 'Change', 'edit', '', undefined, p.status === 'Ended') + '<a class="btn btn--ghost" href="#listings">All sharing</a></div>')) + update + '</div></div>';
  }, {
    tab: function (i, t, draw) { PV.tab = i; draw(); },
    pause: function (i) { setPartner(i, 'Paused'); }, resume: function (i) { setPartner(i, 'Active'); }, end: endPartner,
    allleads: function () {
      var name = (partners[PS.sel] || partners[0]).name;
      window.vbLeadFirm = name; try { sessionStorage.setItem('vbLeadFirm', name); } catch (e) { }
      go('leads');
    },
    share: function () {
      var p = partners[PS.sel] || partners[0];
      form({ title: 'Projects shared with ' + p.name, ok: 'Save sharing', note: 'They never see your other leads, your team or buyers they did not bring.',
        fields: [{ k: 'see', type: 'checks', label: 'Projects they can see and sell', options: PROJECTS, value: PROJECTS.filter(function (x) { return sees(x, p.name); }) }, { k: 'hold', type: 'checks', label: 'Projects where they can ask to hold a unit', options: PROJECTS, value: PROJECTS.filter(function (x) { return sees(x, p.name) && SHARE[x].who[p.name].hold; }) }],
        run: function (v) {
          if (v.hold.some(function (x) { return v.see.indexOf(x) < 0; })) return 'Share a project before you allow holds in it.';
          PROJECTS.forEach(function (x) {
            var on = v.see.indexOf(x) >= 0, keep = sees(x, p.name) ? partsOf(x, p.name) : true;
            grant(x, p.name, on ? keep : [], v.hold.indexOf(x) >= 0);
            if (on) SHARE[x].on = true;
          });
          say('Sharing saved for ' + p.name + '.'); redrawAll();
        } });
    },
    edit: function () {
      var p = partners[PS.sel] || partners[0], blank = function (v) { return v === 'Not set' ? '' : v; };
      form({ title: 'Edit ' + p.name, ok: 'Save details', fields: [{ k: 'person', label: 'Contact person', value: blank(p.person) }, { k: 'phone', label: 'Phone', value: p.phone }, { k: 'email', label: 'Email', value: blank(p.email), wide: true }, { k: 'rera', label: 'RERA agent number', value: blank(p.rera) }, { k: 'owner', type: 'select', label: 'Looked after by', options: TEAM, value: p.owner }],
        run: function (v) {
          if (!v.person) return 'Enter the contact person.';
          if (!phoneOk(v.phone)) return 'Enter a 10 digit phone number.';
          if (!mailOk(v.email)) return 'Enter an email address, such as name@firm.example.';
          p.person = v.person; p.phone = v.phone; p.email = v.email; p.rera = v.rera || 'Not set'; p.owner = v.owner;
          say('Details saved for ' + p.name + '.'); redrawAll();
        } });
    },
    reinvite: function (i) { setPartner(i, 'Invited'); },
    call: function () { var p = partners[PS.sel]; show('Call ' + p.person, facts([['Phone', p.phone]]) + note('Calls are placed from your phone line in the real product. The prototype cannot dial.'), [{ label: 'Copy number', run: function () { U.copy(p.phone); } }]); },
    doc: function (i) { var f = partners[PS.sel].docs[i]; show(f[0], facts([['Details', f[1]], ['Added by', ME]]) + '<div class="wk-doc">' + ico('file') + '<span>Preview of ' + esc(f[0]) + '</span></div>'); },
    adddoc: function () { form({ title: 'Add a document', ok: 'Add', fields: [{ k: 'file', type: 'file', label: 'File', accept: '.pdf,image/*', help: 'PDF or photo' }], run: function (v) { if (!v.file) return 'Choose a file first.'; partners[PS.sel].docs.push([v.file, 'Added just now']); say('Document added.'); redrawAll(); } }); },
    draft: function (i, t, draw) { PV.draft = draftFor(partners[PS.sel] || partners[0]); draw(); },
    own: function (i, t, draw) { PV.draft = 'Hello ' + partners[PS.sel].person.split(' ')[0] + ', '; draw(); },
    dropdraft: function (i, t, draw) { PV.draft = ''; draw(); },
    senddraft: function (i, t, draw) { PV.draft = ''; draw(); say('Update added. Nothing is sent in the prototype.'); },
    'export': function () { }
  }, bound(PV));
  (function () { var s = d.getElementById('v-partner'); if (s) window.addEventListener('hashchange', function () { if (location.hash === '#partner') s.setAttribute('aria-label', (partners[PS.sel] || partners[0]).name); }); })();

  /* shared listings: pick a project, then set who sees what of it */
  var LS = { project: 'Skyline Towers' };
  function sharedWith(x) { return partners.filter(function (p) { return p.status !== 'Ended' && partsOf(x, p.name).length; }).map(function (p) { return shortName(p.name); }); }
  function toSettings() { var el = d.getElementById('wk-share-set'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  var drawListingSharing = page('listings', function () {
    var cur = SHARE[LS.project], off = !cur.on, locked = off || !can('stock'), firms = partners.filter(function (p) { return p.status !== 'Ended'; });
    var top = '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">Projects</h3><span class="muted">Choose a project to set it up</span></div>' +
      table(['Project', '#Units open', 'Shared with', 'Share', ''], PROJECTS.map(function (x) {
        return tr(['<div class="person">' + tile('building') + '<div><b>' + x + '</b><span>' + SHARE[x].where + '</span></div></div>', n(SHARE[x].open), esc(!SHARE[x].on ? 'Not shared' : sharedWith(x).join(', ') || 'No partner yet'), P('stock', U.toggle('on:' + x, SHARE[x].on, 'Share ' + x + ' with partners')), btn('pickp', 'Set up', 'settings', '', x).replace('<button ', '<button aria-pressed="' + (x === LS.project) + '" aria-label="Set up sharing for ' + x + '" ')]).replace('<tr>', '<tr class="wk-pickrow' + (x === LS.project ? ' is-selected' : '') + '" data-share="' + x + '">');
      })) + '</div>';
    var matrix = '<div class="card card--pad0" id="wk-share-set"><div class="toolbar"><h3 class="t-h2">Partners for ' + LS.project + '</h3>' + tag(off ? 'Not shared' : 'Shared', off ? '' : 'green') + '</div>' +
      (off ? '<div class="wk-pad">' + note('This project is not shared. Turn Share on above to let partners see it.', true) + '</div>' : '') +
      '<div class="table-scroll"><table class="matrix"><thead><tr><th>Partner</th>' + cur.parts.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '<th>Can hold a unit</th></tr></thead><tbody>' +
      firms.map(function (p) {
        var i = partners.indexOf(p), w = cur.who[p.name] || { parts: {}, hold: false };
        return '<tr><td>' + esc(p.name) + (p.status === 'Active' ? '' : ' ' + tag(p.status, PTONE[p.status])) + '</td>' + cur.parts.map(function (x, j) { return '<td>' + check('part:' + i + ':' + j, w.parts[x], '<span class="visually-hidden">' + esc(p.name + ' sees ' + x) + '</span>', locked) + '</td>'; }).join('') + '<td>' + check('hold:' + i, w.hold, '<span class="visually-hidden">' + esc(p.name + ' can hold a unit') + '</span>', locked || !partsOf(LS.project, p.name).length) + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
    var seeCard = '<div class="card stack gap-md"><div class="card-head"><h3>What partners can see</h3></div><p class="muted">For ' + LS.project + '</p>' + SEE.map(function (o) { return check('see:' + o[0], cur.see[o[0]], o[1], locked); }).join('') + '<p class="note">Partners never see your other leads, your team or buyer phone numbers they did not bring.</p></div>';
    var share = '<div class="card card--lime stack"><b>Share with a link</b><p>Send a partner a read-only price list of ' + LS.project + '. The link stops working when you turn sharing off.</p>' + btn('copylink', 'Copy link', 'copy', '', undefined, off) + '</div>';
    return '<div class="split"><div class="stack gap-lg">' + top + matrix + '</div><div class="stack">' + seeCard + share + '</div></div>';
  }, {
    pickp: function (i, t, draw) { LS.project = i; draw(); toSettings(); },
    copylink: function () { U.copy('https://in.velbee.example/share/sunrise/' + LS.project.toLowerCase().replace(/ /g, '-')); },
    save: function () { say('Sharing saved for ' + LS.project + '.'); }
  }, {
    change: function (el, draw) {
      var k = el.name.split(':'), cur = SHARE[LS.project];
      if (k[0] === 'on') { SHARE[k[1]].on = el.checked; LS.project = k[1]; say(k[1] + (el.checked ? ' is shared with partners.' : ' is not shared now.')); }
      else if (k[0] === 'see') cur.see[k[1]] = el.checked;
      else if (k[0] === 'part' || k[0] === 'hold') {
        var firm = partners[+k[1]].name, w = cur.who[firm] || (cur.who[firm] = { parts: {}, hold: false });
        if (k[0] === 'hold') w.hold = el.checked; else { w.parts[cur.parts[+k[2]]] = el.checked; if (!partsOf(LS.project, firm).length) w.hold = false; }
      } else return;
      setTimeout(draw, 0);
    }
  });
  (function () {
    var sec = d.getElementById('v-listings'); if (!sec) return;
    sec.addEventListener('click', function (e) {
      var r = e.target.closest('tr[data-share]'); if (!r || e.target.closest('button, a, input, label')) return;
      LS.project = r.dataset.share; drawListingSharing(); toSettings();
    });
  })();

  page('partnerset',function () {
    return error(PSET.err) + '<div class="grid-2">' + card('When two partners claim one buyer', '<div class="stack">' + [['First claim wins', 'The partner who registered first keeps the buyer.'], ['Admin decides', 'Every clash goes to the claims queue.'], ['Protection window', 'The first partner keeps the buyer for a set number of days. After that a new claim can win.']].map(function (o) {
      return '<label class="check"><input type="radio" name="policy" value="' + o[0] + '"' + (PSET.policy === o[0] ? ' checked' : '') + '><span><b>' + o[0] + '</b><br><span class="muted">' + o[1] + '</span></span></label>';
    }).join('') + '</div>' + (PSET.policy === 'Protection window' ? '<div class="field"><span class="label">Window length</span>' + pick('window', ['30 days', '60 days', '90 days', '180 days'], PSET.window, 'Window length') + '</div>' : '')) +
      '<div class="stack gap-lg">' + card('Partner limit', '<div class="row row--between"><b>' + used() + ' of ' + settings.limit + ' places used</b>' + (used() >= settings.limit ? tag('Limit reached', 'amber') : tag((settings.limit - used()) + ' free', 'green')) + '</div><div class="progress"><i style="width:' + Math.min(100, used() / settings.limit * 100) + '%"></i></div><p class="note">The limit comes from your plan. New invites are blocked when it is full.</p><div class="row"><a class="btn" href="#plan">See plan</a></div>') +
      card('AI for partners', '<ul class="rows">' + row('', 'Flag clashing claims', 'Marks a likely duplicate buyer. An admin still decides.', U.toggle('flag', PSET.flag, 'Flag clashing claims')) + row('', 'Draft partner updates', 'You read and send every message.', U.toggle('updates', PSET.updates, 'Draft partner updates')) + '</ul>').replace('<div ', '<div data-ai ') + '</div></div>';
  }, {
    save: function () { settings.policy = PSET.policy; settings.window = PSET.window; say('Partner settings saved.'); }
  }, bound(PSET));

  function claimDialog(i) {
    var c = claims[i];
    form({
      title: 'Decide claim ' + c.id, ok: 'Save decision', note: 'Both partners see the result and your reason.',
      fields: [{ type: 'html', html: facts([['Buyer', c.buyer], ['Phone', c.phone + 'xxx'], [c.first, 'Registered ' + dt(c.firstOn)], [c.second, 'Registered ' + dt(c.secondOn)]]) }, { k: 'for', type: 'select', label: 'Give the buyer to', options: ['Choose one', c.first, c.second], wide: true }, { k: 'why', type: 'area', label: 'Reason' }],
      run: function (v) { if (v['for'] === 'Choose one') return 'Choose which partner gets the buyer.'; if (!v.why) return 'Write the reason. Both partners will read it.'; c.status = 'Decided for ' + (v['for'] === c.first ? 'first' : 'second'); c.why = v.why; say(c.id + ' decided for ' + v['for'] + '.'); redrawAll(); }
    });
  }
  page('claims', function () {
    var open = claims.filter(function (c) { return c.status === 'Open'; });
    return '<p class="muted">Rule now: <b>' + esc(settings.policy) + (settings.policy === 'Protection window' ? ', ' + esc(settings.window) : '') + '</b></p>' +
      flat('Claims queue', table(['Claim', 'Buyer', 'First claim', 'Second claim', 'Status', ''], claims.map(function (c, i) {
        return tr([esc(c.id), '<b>' + esc(c.buyer) + '</b><br><span class="muted">' + esc(c.phone) + 'xxx</span>', esc(c.first) + '<br><span class="muted">' + dt(c.firstOn) + '</span>', esc(c.second) + '<br><span class="muted">' + dt(c.secondOn) + '</span>', tag(c.status === 'Open' ? 'Waiting for admin' : c.status, c.status === 'Open' ? 'amber' : 'green'),
          c.status === 'Open' ? P('approve', btn('decide', 'Decide', '', 'btn--primary', i)) : btn('view', 'View', '', '', i)]);
      }))) +
      (open.length && PSET.flag ? '<div class="t-gap">' + aiCard('Possible duplicate', '<p><b>' + esc(open[0].buyer) + '</b>: the phone number and project match in both claims. ' + esc(open[0].first) + ' registered ' + (open[0].secondOn - open[0].firstOn) + ' days earlier.</p><p class="note">A hint only. You decide.</p>') + '</div>' : '');
  }, {
    decide: claimDialog,
    view: function (i) { var c = claims[i]; show('Claim ' + c.id, facts([['Buyer', c.buyer], ['First claim', c.first + ', ' + dt(c.firstOn)], ['Second claim', c.second + ', ' + dt(c.secondOn)], ['Result', c.status], ['Reason', c.why]])); }
  });

  /* ================= 18: builder and broker network ================= */
  var NV = { tab: 'connected', q: '', type: 'All firms', project: 'Lake Vista', ai: false };
  var requests = [['Hitech Property Partners', 'Broker, Hitech City, wants to sell Skyline Towers, asked 2 days ago'], ['Green Valley Estates', 'Broker, Miyapur, wants to sell Green Meadows, asked 5 days ago']];
  var finds = [['Cyber Square Realty', 'Broker', 'Gachibowli, RERA agent A02400005519'], ['Nest and Home Advisors', 'Broker', 'Kondapur, RERA agent A02400005730'], ['Trident Property Consultants', 'Broker, Manikonda', 'RERA agent A02400006044'], ['Meridian Infra', 'Builder', 'Kokapet, 2 projects']];
  var netlog = [['13 Dec, 9:40 am', 'Stage: Sana Joshi moved to Booked', 'Sent to broker', 'Prime Homes Realty'], ['12 Dec, 6:05 pm', 'Lead registration: Rohan Das', 'Received', 'Prime Homes Realty'], ['12 Dec, 11:20 am', 'Price list: Skyline Towers', 'Sent to broker', 'UrbanNest Brokers'], ['11 Dec, 4:00 pm', 'Unit hold request: A-1403', 'Received', 'Prime Homes Realty'], ['10 Dec, 2:15 pm', 'Visit done: Kavya Iyer', 'Sent to broker', 'Prime Homes Realty'], ['9 Dec, 10:00 am', 'Brochure: Lake Vista', 'Sent to broker', 'Keystone Realtors']];
  page('network', function () {
    var conn = partners.map(function (p, i) { return [p, i]; }).filter(function (x) { return x[0].status !== 'Invited'; }), body;
    if (NV.tab === 'connected') body = ul(conn.map(function (x) {
      var p = x[0], i = x[1];
      return row('<span class="avatar' + (p.cls ? ' avatar--' + p.cls : '') + '">' + initials(p.name) + '</span>', p.name, 'Broker, ' + p.area + (p.status === 'Active' ? ', sees your shared projects' : ', sees nothing now'),
        '<div class="row wk-acts">' + tag(p.status === 'Active' ? 'Connected' : p.status, PTONE[p.status]) + btn('open', 'Open', '', '', i) + (p.status === 'Active' ? P('settings', btn('pause', 'Pause', '', '', i)) + P('settings', btn('end', 'End', '', 'btn--danger', i)) : p.status === 'Paused' ? P('settings', btn('resume', 'Resume', '', '', i)) + P('settings', btn('end', 'End', '', 'btn--danger', i)) : '') + '</div>');
    }));
    else if (NV.tab === 'requests') body = ul(requests.map(function (r, i) { return row('<span class="avatar">' + initials(r[0]) + '</span>', r[0], r[1], '<div class="row wk-acts" data-perm="settings">' + btn('decline', 'Decline', '', '', i) + btn('accept', 'Accept', '', 'btn--primary', i) + '</div>'); }), 'No requests waiting.') + '<p class="note">Accepting only connects the firm. They see a project after you share it.</p>';
    else if (NV.tab === 'find') {
      var q = NV.q.toLowerCase(), list = finds.map(function (f, i) { return [f, i]; }).filter(function (x) { return (NV.type === 'All firms' || x[0][1].indexOf(NV.type.slice(0, -1)) === 0) && x[0].join(' ').toLowerCase().indexOf(q) >= 0; });
      body = '<div class="row">' + search('q', NV.q, 'Search by firm name or locality') + pick('type', ['All firms', 'Brokers', 'Builders'], NV.type, 'Firm type') + '</div>' +
        ul(list.map(function (x) { var f = x[0]; return row('<span class="avatar">' + initials(f[0]) + '</span>', f[0], f[1] + ', ' + f[2], f[3] ? tag('Request sent', 'amber') : btn('request', 'Send request', '', '', x[1])); }), 'No firm matches that search. Try another name or locality.') + '<p class="note">Only firms that chose to be listed appear here.</p>' +
        aiCard('Brokers for a new project', '<div class="row"><span>Project</span>' + pick('project', PROJECTS, NV.project, 'Project') + btn('suggest', 'Suggest brokers', 'bolt') + '</div>' + (NV.ai ? ul([row(tile('users'), 'UrbanNest Brokers', 'Sold 3 and 4 BHK nearby, 1 booking in 24 leads', btn('share', 'Share project', '', '', 2)), row(tile('users'), 'Prime Homes Realty', 'Most visits this quarter, 15 from 46 leads', btn('share', 'Share project', '', '', 0))]) + '<p class="note">Based on your own records. Nothing is shared until you do it.</p>' : ''));
    } else body = '<p class="muted">Every record that crossed between your company and another.</p>' + table(['When', 'Record', 'Direction', 'Firm'], netlog.map(function (r) { return tr([r[0], esc(r[1]), tag(r[2], r[2] === 'Received' ? 'blue' : 'line'), esc(r[3])]); })) + '<div class="row">' + btn('logcsv', 'Export log', 'download') + '</div>';
    return '<div class="card stack gap-md">' + tabs([['connected', 'Connected, ' + conn.filter(function (x) { return x[0].status === 'Active'; }).length], ['requests', 'Requests, ' + requests.length], ['find', 'Find'], ['log', 'Sharing log']], NV.tab, 'Network lists') + body + '</div>';
  }, {
    tab: function (i, t, draw) { NV.tab = i; draw(); },
    open: function (i) { PS.sel = +i; go('partner'); }, pause: function (i) { setPartner(i, 'Paused'); }, resume: function (i) { setPartner(i, 'Active'); }, end: endPartner,
    accept: function (i, t, draw) {
      if (used() >= settings.limit) return invite();
      var r = requests.splice(i, 1)[0]; partners.push(partner(r[0], 'Not set', r[1].split(', ')[1], 'December 2026', 'Not set', 0, 0, 0, 'Active')); draw(); say(r[0] + ' is now connected.');
    },
    decline: function (i, t, draw) { requests.splice(i, 1); draw(); say('Request declined. They are not told why.'); },
    request: function (i, t, draw) { finds[i][3] = true; draw(); say('Request sent to ' + finds[i][0] + '.'); },
    suggest: function (i, t, draw) { NV.ai = true; draw(); },
    share: function () { go('listings'); },
    invite: invite,
    logcsv: function () { csv('sharing-log.csv', [['When', 'Record', 'Direction', 'Firm']].concat(netlog)); }
  }, bound(NV));

  /* registrations: the same records seen from the builder side and the broker side */
  var BROKER = 'Prime Homes Realty';
  /* the sample broker workspace, and the builder whose side these pages show */
  var WSB = 'Lake Vista Realty', OURS = 'Sunrise Developers';
  var RV = { side: 'Builder', chip: 'All', protect: '90 days' };
  function reg(buyer, phone, broker, project, on, status, o) { return Object.assign({ buyer: buyer, phone: phone, broker: broker, builder: OURS, project: project, on: on, status: status, stage: 'Registered', visit: 'None', booking: 'None', why: '', flag: '' }, o); }
  var regs = [
    reg('Rohan Das', '98480 31207', BROKER, 'Skyline Towers', 12, 'Waiting'),
    reg('Kavya Iyer', '98480 21555', BROKER, 'Skyline Towers', 2, 'Accepted', { stage: 'Visit done', visit: 'Done 10 Dec' }),
    reg('Kavya Iyer', '98480 21555', 'UrbanNest Brokers', 'Skyline Towers', 11, 'Waiting', { flag: 'Second broker. ' + BROKER + ' registered this buyer on 2 Dec and is protected.' }),
    reg('Arjun Reddy', '99890 44120', BROKER, 'Skyline Towers', -26, 'Accepted', { stage: 'Visit done', visit: 'Done 7 Dec' }),
    reg('Neha Kapoor', '97010 66231', BROKER, 'Green Meadows', 6, 'Accepted', { stage: 'New', visit: 'Booked 14 Dec' }),
    reg('Farhan Ali', '96520 18840', 'Deccan Property Advisors', 'Lake Vista', 12, 'Waiting', { flag: 'This phone is already your lead since 12 Dec.' }),
    reg('Deepa Menon', '90000 63214', BROKER, 'Lake Vista', 1, 'Rejected', { why: 'Already our lead from a walk-in on 14 Oct.' }),
    reg('Kiran Tiwari', '98220 41765', WSB, 'Lake Vista', 9, 'Accepted', { stage: 'Contacted' }),
    reg('Vikram Singh', '98660 71124', WSB, 'Green Meadows', -15, 'Accepted', { stage: 'Booked', visit: 'Done 30 Nov', booking: 'B-1204, ₹1.05 Cr, 12 Dec' }),
    reg('Farida Begum', '91000 52266', WSB, 'Skyline Towers', 4, 'Rejected', { why: 'Already our lead from a website form on 3 Nov.' })
  ];
  var disputes = [{ buyer: 'Deepa Menon', broker: BROKER, builder: OURS, text: 'We spoke to this buyer on 12 October, before the walk-in.', status: 'Open', result: '' }];
  function until(r) { return dt(r.on + parseInt(RV.protect, 10)); }
  var RTONE = { Waiting: 'amber', Accepted: 'green', Rejected: 'red' };
  /* one registration form for the builder's preview of the broker side and for the broker's own pages */
  function regForm(who, choices) {
    who = who || BROKER;
    choices = choices || PROJECTS.map(function (x) { return [x, OURS]; });
    var names = choices.map(function (c) { return c[0] + ', ' + c[1]; });
    form({
      title: 'Register a buyer', ok: 'Register', note: 'The builder checks it against their own leads. You see only buyers you registered.',
      fields: [{ k: 'project', type: 'select', label: 'Project and builder', options: names, wide: true }, { k: 'buyer', label: 'Buyer name' }, { k: 'phone', label: 'Buyer phone', ph: '98480 00000' }],
      run: function (v) {
        if (!v.buyer) return 'Enter the buyer name.';
        var c = choices[names.indexOf(v.project)], p = v.phone.replace(/\D/g, '').replace(/^91(?=\d{10})/, '');
        if (p.length !== 10) return 'Enter a 10 digit phone number.';
        var same = function (r) { return r.phone.replace(/\D/g, '') === p && r.builder === c[1]; };
        var mine = regs.filter(function (r) { return same(r) && r.broker === who && r.project === c[0]; })[0];
        if (mine) return 'You already registered this buyer for ' + c[0] + ' on ' + dt(mine.on) + '.';
        var other = regs.filter(function (r) { return same(r) && r.status !== 'Rejected' && r.broker !== who; })[0];
        regs.unshift(reg(v.buyer, p.slice(0, 5) + ' ' + p.slice(5), who, c[0], TODAY, 'Waiting', { builder: c[1], flag: other ? 'Second broker. Another registration for this phone exists from ' + dt(other.on) + '.' : '' }));
        if (c[1] === OURS) netlog.unshift(['13 Dec, now', 'Lead registration: ' + v.buyer, 'Received', who]);
        say(other ? 'Sent. It is flagged because this phone was already registered.' : 'Registration sent to ' + c[1] + '.'); redrawAll();
      }
    });
  }
  var FILES = 'PDF, photo or document, up to 9 MB. Every file is scanned before anyone can open it.';
  function disputeForm(list) {
    var names = list.map(function (r) { return r.buyer + ', ' + r.project + ', ' + r.builder; });
    form({ title: list.length === 1 ? 'Dispute: ' + list[0].buyer : 'Raise a dispute', ok: 'Raise dispute', note: 'The builder reads it and decides. You see the result here.',
      fields: (list.length === 1 ? [] : [{ k: 'who', type: 'select', label: 'Which registration', options: names, wide: true }]).concat([{ k: 'text', type: 'area', label: 'What should the builder look at', ph: 'Dates, calls or visits that show you came first' }, { k: 'file', type: 'file', label: 'Proof, if you have it', accept: '.pdf,.doc,.docx,image/*', help: FILES }]),
      run: function (v) {
        var r = list.length === 1 ? list[0] : list[names.indexOf(v.who)];
        if (disputes.some(function (x) { return x.status === 'Open' && x.buyer === r.buyer && x.broker === r.broker; })) return 'A dispute for this buyer is already open. Wait for the builder to decide.';
        if (v.text.length < 8) return 'Write what the builder should check.';
        var f = d.querySelector('#wk-form [name="file"]').files[0];
        if (f && f.size > 9 * 1048576) return 'This file is over 9 MB. Make it smaller and try again.';
        disputes.unshift({ buyer: r.buyer, broker: r.broker, builder: r.builder, text: v.text + (v.file ? ' File: ' + v.file : ''), status: 'Open', result: '' }); redrawAll(); say('Dispute sent to ' + r.builder + '.');
      } });
  }
  function rejectForm(i) {
    form({
      title: 'Reject the registration of ' + regs[i].buyer, ok: 'Reject', note: regs[i].broker + ' reads this reason.',
      fields: [{ k: 'kind', type: 'select', label: 'Reason', options: ['Choose a reason', 'Already our lead', 'Another broker registered first', 'Wrong or incomplete details', 'Project not shared with you'], wide: true }, { k: 'why', type: 'area', label: 'Explain in one or two lines' }],
      run: function (v) { if (v.kind === 'Choose a reason') return 'Choose a reason.'; if (v.why.length < 8) return 'Explain the reason so the broker understands it.'; regs[i].status = 'Rejected'; regs[i].why = v.kind + '. ' + v.why; redrawAll(); say('Rejected. The broker was told why.'); }
    });
  }
  page('regs', function () {
    var builder = RV.side === 'Builder';
    var list = regs.map(function (r, i) { return [r, i]; }).filter(function (x) { return (builder ? x[0].builder === OURS : x[0].broker === BROKER) && (RV.chip === 'All' || x[0].status === RV.chip); });
    var head = '<div class="row row--between"><div class="seg" role="tablist" aria-label="Which side to see"><button type="button" role="tab" data-act="side" data-i="Builder" aria-selected="' + builder + '">Builder side</button><button type="button" role="tab" data-act="side" data-i="Broker" aria-selected="' + !builder + '">Broker side</button></div><span class="muted">' + (builder ? 'What your team sees' : 'What ' + BROKER + ' sees in their workspace') + '</span></div>';
    var t = flat(builder ? 'Registrations to check' : 'My registrations', table(builder ? ['Buyer', 'Broker', 'Project', 'Duplicate check', 'Protected until', 'Status', ''] : ['Buyer', 'Builder', 'Project', 'Stage', 'Site visit', 'Booking', 'Status', ''], list.map(function (x) {
      var r = x[0], i = x[1], who = '<b>' + esc(r.buyer) + '</b><br><span class="muted">' + esc(r.phone) + ', ' + dt(r.on) + '</span>';
      return builder ? tr([who, esc(r.broker), esc(r.project), r.flag ? tag(/Second/.test(r.flag) ? 'Second broker' : 'Already a lead', 'red') : tag('No match', 'green'), r.status === 'Rejected' || r.flag ? '<span class="muted">Not protected</span>' : until(r), tag(r.status, RTONE[r.status]), '<div class="row wk-nowrap">' + (r.status === 'Waiting' ? P('approve', btn('accept', 'Accept', '', 'btn--primary', i)) + P('approve', btn('reject', 'Reject', '', '', i)) : '') + btn('view', 'View', '', 'btn--ghost', i) + '</div>'])
        : tr([who, esc(r.builder), esc(r.project), tag(r.stage, 'line'), esc(r.visit), esc(can('value') ? r.booking : r.booking.replace(/, ₹[^,]+/, '')),tag(r.status, RTONE[r.status]), '<div class="row wk-nowrap">' + btn('view', 'View', '', 'btn--ghost', i) + (r.status === 'Rejected' || r.flag ? btn('dispute', 'Dispute', '', '', i) : '') + '</div>']);
    }), 'No registration with this status.'), chips('chip', ['All', 'Waiting', 'Accepted', 'Rejected'], RV.chip));
    var dl = disputes.map(function (x, i) { return [x, i]; }).filter(function (x) { return builder ? x[0].builder === OURS : x[0].broker === BROKER; });
    var disp = card('Disputes', ul(dl.map(function (x) { var q = x[0]; return row(tile('alert'), q.buyer + ', ' + q.broker, q.status === 'Open' ? q.text : q.result, q.status === 'Open' && builder ? '<div class="row wk-acts">' + btn('summary', 'Summarise', 'bolt', '', x[1]).replace('<button ', '<button data-ai ') + P('approve', btn('rule', 'Decide', '', 'btn--primary', x[1])) + '</div>' : tag(q.status, q.status === 'Open' ? 'amber' : 'green')); }), 'No disputes.'));
    var set = builder ? card('Protection period', '<div class="row">' + pick('protect', ['30 days', '60 days', '90 days', '180 days'], RV.protect, 'Protection period') + '</div><p class="note">The first broker keeps the buyer this long. A second broker inside the period is flagged and never accepted without you.</p>') : note('Builder stage changes, visits and bookings appear here. You see only buyers you registered.');
    var dup = regs.filter(function (r) { return /Second/.test(r.flag) && r.status === 'Waiting'; })[0];
    return head + '<div class="stack gap-lg t-gap">' + t + (builder && dup ? aiCard('Same buyer from two brokers', '<p><b>' + esc(dup.buyer) + '</b> was registered by two brokers. ' + esc(dup.flag) + '</p><p class="note">A hint only. You accept or reject.</p>') : '') + '<div class="grid-2">' + disp + set + '</div></div>';
  }, {
    side: function (i, t, draw) { RV.side = i; setRegBtn(); draw(); },
    chip: function (i, t, draw) { RV.chip = i; draw(); },
    register: function () { regForm(); },
    accept: function (i) {
      var r = regs[i];
      var go_ = function () { r.status = 'Accepted'; netlog.unshift(['13 Dec, now', 'Registration accepted: ' + r.buyer, 'Sent to broker', r.broker]); redrawAll(); say('Accepted. Protected until ' + until(r) + '.'); };
      if (r.flag) ask('Accept a flagged registration?', r.flag + ' Accept only if you have checked it.', 'Accept anyway', go_); else go_();
    },
    reject: rejectForm,
    view: function (i) { var r = regs[i]; show(r.buyer, facts([['Phone', r.phone], ['Broker', r.broker], ['Project', r.project], ['Registered', dt(r.on)], ['Status', r.status], ['Stage', r.stage], ['Site visit', r.visit], ['Booking', can('value') ? r.booking : r.booking.replace(/, ₹[^,]+/, '')],['Protected until', r.status === 'Rejected' || r.flag ? 'Not protected' : until(r)], ['Check', r.flag || 'No matching lead or registration'], ['Reason', r.why || 'None']])); },
    dispute: function (i) { disputeForm([regs[i]]); },
    summary: function (i) { var q = disputes[i]; show('Dispute summary: ' + q.buyer, '<p>' + esc(q.broker) + ' says they reached the buyer first. Your records show the earlier contact below.</p>' + table(['Date', 'Evidence', 'From'], [tr(['14 Oct', 'Walk-in at the site office', 'Your lead record']), tr(['1 Dec', 'Registration by ' + esc(q.broker), 'Network']), tr(['Not dated', esc(q.text), 'Broker statement'])]) + note('A summary only. Check the records, then decide.'), [{ label: 'Decide now', perm: 'approve', run: function () { pages.regs && ruleForm(i); } }], true); },
    rule: function (i) { ruleForm(i); }
  }, bound(RV));
  function ruleForm(i) {
    var q = disputes[i];
    form({ title: 'Decide the dispute on ' + q.buyer, ok: 'Save decision', fields: [{ k: 'res', type: 'select', label: 'Decision', options: ['Choose one', 'Keep the rejection', 'Accept the broker claim'], wide: true }, { k: 'why', type: 'area', label: 'Reason' }], run: function (v) { if (v.res === 'Choose one') return 'Choose a decision.'; if (!v.why) return 'Write the reason. The broker will read it.'; q.status = 'Decided'; q.result = v.res + '. ' + v.why; if (v.res === 'Accept the broker claim') regs.forEach(function (r) { if (r.buyer === q.buyer && r.broker === q.broker) { r.status = 'Accepted'; r.flag = ''; } }); redrawAll(); say('Decision saved and sent to the broker.'); } });
  }
  function setRegBtn() { var s = $('#v-regs [data-regbtn]'); if (s) s.innerHTML = RV.side === 'Broker' ? btn('register', 'Register a buyer', 'plus', 'btn--primary') : ''; }
  setRegBtn();

  var NS = { side: 'Broker', project: 'Skyline Towers' };
  var units = [['A-1403', 'Skyline Towers', '3 BHK', '1,850 sq ft', '₹1.24 Cr'], ['A-1201', 'Skyline Towers', '3 BHK', '1,850 sq ft', '₹1.19 Cr'], ['B-0904', 'Skyline Towers', '2 BHK', '1,240 sq ft', '₹84 L'], ['B-0706', 'Skyline Towers', '2 BHK', '1,240 sq ft', '₹81 L'], ['L-1102', 'Lake Vista', '4 BHK', '2,900 sq ft', '₹2.35 Cr'], ['L-0803', 'Lake Vista', '3 BHK', '2,100 sq ft', '₹1.62 Cr'], ['Villa 2', 'Green Meadows', '3 BHK villa', '2,600 sq ft', '₹1.85 Cr'], ['Villa 14', 'Green Meadows', '4 BHK villa', '3,200 sq ft', '₹2.40 Cr']];
  var holds = [{ unit: 'A-1403', broker: BROKER, buyer: 'Kavya Iyer', hours: '48 hours', ends: '15 Dec, 6 pm', status: 'Pending' }, { unit: 'B-0706', broker: BROKER, buyer: 'Rohan Das', hours: '24 hours', ends: '12 Dec, 5 pm', status: 'Expired' }, { unit: 'L-0803', broker: 'UrbanNest Brokers', buyer: 'Manoj Pillai', hours: '24 hours', ends: '14 Dec, 11 am', status: 'Held' }];
  var HTONE = { Pending: 'amber', Held: 'green', Declined: 'red', Expired: '' };
  function holdOf(u) { return holds.filter(function (h) { return h.unit === u && (h.status === 'Held' || h.status === 'Pending'); })[0]; }
  page('netstock', function () {
    var broker = NS.side === 'Broker';
    var head = '<div class="row row--between"><div class="seg" role="tablist" aria-label="Which side to see"><button type="button" role="tab" data-act="side" data-i="Broker" aria-selected="' + broker + '">Broker side</button><button type="button" role="tab" data-act="side" data-i="Builder" aria-selected="' + !broker + '">Builder side</button></div><span class="muted">' + (broker ? 'What ' + BROKER + ' sees. Unshared projects never show.' : 'Hold requests from your brokers') + '</span></div>';
    var mine = holds.map(function (h, i) { return [h, i]; }).filter(function (x) { return broker ? x[0].broker === BROKER : (x[0].builder || OURS) === OURS; });
    var ht = flat(broker ? 'My hold requests' : 'Hold requests', table(['Unit', broker ? 'Buyer' : 'Broker', 'For', 'Ends', 'Status', ''], mine.map(function (x) {
      var h = x[0], i = x[1];
      return tr(['<b>' + esc(h.unit) + '</b>', esc(broker ? h.buyer : h.broker + ', for ' + h.buyer), esc(h.hours), esc(h.ends), tag(h.status === 'Pending' ? 'Waiting' : h.status, HTONE[h.status]),
        !broker && h.status === 'Pending' ? '<div class="row wk-nowrap" data-perm="approve">' + btn('approve', 'Approve', '', 'btn--primary', i) + btn('decline', 'Decline', '', '', i) + '</div>' : h.status === 'Held' || h.status === 'Pending' ? btn('release', broker ? 'Withdraw' : 'Release', '', 'btn--ghost', i) : '']);
    }), 'No hold requests.'));
    if (!broker) return head + '<div class="t-gap">' + ht + '</div>';
    var open = PROJECTS.filter(function (x) { return sees(x, BROKER); });
    if (!open.length) return head + '<div class="stack gap-lg t-gap">' + note('No project is shared with ' + BROKER + ' now.') + ht + '</div>';
    if (open.indexOf(NS.project) < 0) NS.project = open[0];
    var see = SHARE[NS.project].see, canHold = SHARE[NS.project].who[BROKER].hold;
    return head + '<div class="stack gap-lg t-gap">' + flat('Availability and price list', table(['Unit', 'Home', 'Area', '#Price', 'Status', ''], units.filter(function (u) { return u[1] === NS.project; }).map(function (u) {
      var h = holdOf(u[0]);
      return tr(['<b>' + u[0] + '</b>', u[2], u[3], n(see.price ? u[4] : 'Not shared'), !see.avail ? 'Not shared' : tag(h ? (h.status === 'Held' ? 'On hold' : 'Hold asked') : 'Available', h ? 'amber' : 'green'), h || !canHold ? '' : btn('hold', 'Ask to hold', '', '', u[0])]);
    })), pick('project', open, NS.project, 'Shared project') + (see.price ? btn('pricecsv', 'Price list', 'download') : '')) +
      card('Brochures and media', ul((see.plans ? [['file', NS.project + ' brochure.pdf', '4.2 MB'], ['file', NS.project + ' floor plans.pdf', '2.1 MB']] : []).concat(see.media ? [['photo', NS.project + ' site photos', '18 photos']] : []).map(function (f) { return row(tile(f[0]), f[1], f[2], btn('media', 'View', 'eye', '', f[1])); }), 'The builder has not shared brochures or photos for this project.')) + ht + '</div>';
  }, {
    side: function (i, t, draw) { NS.side = i; draw(); },
    hold: function (u) {
      form({ title: 'Ask to hold ' + u, ok: 'Send request', note: 'The builder approves or declines. A hold ends by itself.', fields: [{ k: 'buyer', type: 'select', label: 'Buyer you registered', options: regs.filter(function (r) { return r.broker === BROKER && r.status === 'Accepted'; }).map(function (r) { return r.buyer; }) }, { k: 'hours', type: 'select', label: 'Hold for', options: ['24 hours', '48 hours', '72 hours'] }], run: function (v) { holds.unshift({ unit: u, broker: BROKER, buyer: v.buyer, hours: v.hours, ends: dt(TODAY + parseInt(v.hours, 10) / 24) + ', 6 pm', status: 'Pending' }); netlog.unshift(['13 Dec, now', 'Unit hold request: ' + u, 'Received', BROKER]); redrawAll(); say('Hold request sent for ' + u + '.'); } });
    },
    approve: function (i, t, draw) { holds[i].status = 'Held'; draw(); say(holds[i].unit + ' is held until ' + holds[i].ends + '.'); },
    decline: function (i, t, draw) { holds[i].status = 'Declined'; draw(); say('Declined. The broker was told.'); },
    release: function (i, t, draw) { ask('Release ' + holds[i].unit + '?', 'The unit becomes available to others.', 'Release', function () { holds.splice(i, 1); draw(); say('Unit released.'); }); },
    media: function (name) { show(name, '<div class="wk-doc">' + ico('photo') + '<span>Preview of ' + esc(name) + '</span></div>' + note('Shared by Sunrise Developers. It disappears when sharing stops.')); },
    pricecsv: function () { csv('price-list.csv', [['Unit', 'Project', 'Home', 'Area', 'Price']].concat(units.filter(function (u) { return u[1] === NS.project; }))); }
  }, bound(NS));

  /* ================= 30: marketing and reports ================= */
  var FN = ['Aarav', 'Ishita', 'Karan', 'Meera', 'Nikhil', 'Pooja', 'Rahul', 'Sana', 'Tarun', 'Divya', 'Vivek', 'Anjali', 'Harsha', 'Lakshmi', 'Imran', 'Swathi', 'Gopal', 'Rekha', 'Yash', 'Bhavna'], LN = ['Rao', 'Sharma', 'Reddy', 'Iyer', 'Khan', 'Verma', 'Nair', 'Gupta', 'Das', 'Menon', 'Pillai', 'Joshi', 'Shetty', 'Mehta', 'Kapoor', 'Sinha', 'Varma', 'Bose', 'Kumar', 'Patel', 'Naidu'];
  var SRCS = ['99acres', 'Meta ads', 'MagicBricks', 'WhatsApp', 'Walk-in', 'Broker'];
  /* o.mix = [[source, how many]] keeps a total list in step with its rows; o.from = first day of a week */
  function records(count, o) {
    var out = [], mix = [];
    (o.mix || []).forEach(function (m) { for (var k = 0; k < m[1]; k++) mix.push(m[0]); });
    for (var i = 0; i < count; i++) out.push({ name: FN[(i * 7 + 3) % FN.length] + ' ' + LN[(i * 11 + 5) % LN.length], project: o.project || PROJECTS[(i * 2) % 3], source: o.source || mix[i] || SRCS[(i * 5) % 6], owner: o.owner || TEAM[i % 4], date: dt(o.from === undefined ? 1 + (i * 3) % 13 : o.from + i % 7) });
    return out;
  }
  /* every number opens the list behind it, and the list count is the number */
  function drill(title, count, o) {
    o = o || {};
    var list = records(count, o);
    show(title + ': ' + count, (count ? '<div class="wk-scroll">' + table(['Buyer', 'Project', 'Source', 'Owner', 'Date'], list.map(function (r, i) { return tr(['<a href="#" class="link" data-copy="" data-rec="' + i + '">' + esc(r.name) + '</a>', esc(r.project), esc(r.source), esc(r.owner), r.date]); })) + '</div><p class="muted">' + count + ' of ' + count + ' records. Choose a name to see where it came from.</p>' : '<p class="muted">No records.</p>'),
      count ? [{ label: 'Export CSV', perm: 'export', run: function () { csv(title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.csv', [['Buyer', 'Project', 'Source', 'Owner', 'Date']].concat(list.map(function (r) { return [r.name, r.project, r.source, r.owner, r.date]; }))); } }] : [], true);
    info.dataset.list = JSON.stringify(list);
  }
  info.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-rec]'); if (!a) return;
    e.preventDefault(); var r = JSON.parse(info.dataset.list)[a.dataset.rec];
    var camp = campaigns.filter(function (c) { return c.ch === r.source; })[0];
    show(r.name, facts([['Project', r.project], ['Source', r.source], ['Owner', r.owner]]) + '<h4>Attribution touches</h4>' + table(['Date', 'Source', 'Campaign', 'UTM values', 'Click id'], [
      tr([r.date, esc(r.source), esc(camp ? camp.name : 'None'), camp ? esc(camp.utm) : 'None', camp ? 'clk_' + (7000 + r.name.length * 37) : 'None']), tr(['13 Dec', 'WhatsApp', 'None', 'None', 'None'])]) + note('Touches are only added, never changed or removed.'), [{ label: 'Open lead', run: function () { setLead(r.name); go('lead'); } }], true);
  });

  function why(what) {
    show('Why did ' + what + ' change?', '<p>Compared with 1 to 13 November:</p>' + ul([row(tile('chart'), '99acres brought 34 more leads', 'The featured listing started on 1 December'), row(tile('clock'), 'First reply got faster, 6 min to 4 min', 'Auto-assign was turned on for portal leads'), row(tile('alert'), 'Google ads brought 8 fewer leads', 'Spend dropped by ₹20,000')]) + note('An explanation from your own records. Check the lists before you act.'), [{ label: 'See the 99acres leads', run: function () { drill('99acres leads', 140, { source: '99acres' }); } }]);
  }

  /* the three built-in report pages keep their charts; numbers become buttons */
  ['repsource', 'repteam', 'repproject'].forEach(function (name) {
    var sec = d.getElementById('v-' + name); if (!sec) return;
    var colName = { repsource: 'source', repteam: 'owner', repproject: 'project' }[name];
    $$('table', sec).filter(function (tb) { return !tb.closest('.e-rep'); }).forEach(function (tb) {
      var heads = $$('thead th', tb).map(function (h) { return h.textContent.trim(); });
      $$('tbody tr, tfoot tr', tb).forEach(function (r) {
        var chip = r.cells[0].querySelector('.src'), who = (chip ? chip.lastChild : r.cells[0].querySelector('b') || r.cells[0]).textContent.trim();
        Array.prototype.forEach.call(r.cells, function (td, i) {
          if (!i || !td.classList.contains('num')) return;
          var t = td.textContent.trim(), h = heads[i];
          if (/^\d+$/.test(t)) td.innerHTML = '<button type="button" class="wk-num" data-act="drill" data-who="' + esc(who) + '" data-h="' + esc(h) + '">' + t + '</button>';
          else if (/min|₹|of/.test(t)) td.innerHTML = '<button type="button" class="wk-num" data-act="behind" data-who="' + esc(who) + '" data-h="' + esc(h) + '">' + t + '</button>';
        });
      });
    });
    $$('.funnel > div', sec).forEach(function (row_) { var b = $('b', row_), label = $('span', row_).textContent; b.innerHTML = '<button type="button" class="wk-num" data-act="drill" data-who="Skyline Towers" data-h="' + esc(label) + '">' + b.textContent + '</button>'; });
    var head = $('.app-bar', sec);
    ($('.subtabs', sec) || head).insertAdjacentHTML('afterend', '<div class="alert wk-why" data-ai>' + ico('bolt') + '<div>' + (name === 'repsource' ? 'Portal leads are up 34 this month.' : name === 'repteam' ? 'First reply is 2 minutes faster than November.' : 'Skyline Towers has 1 booking, 1 fewer than November.') + ' <button type="button" class="link wk-num" data-act="why">Why did this change?</button></div></div>' + (name === 'repteam' ? '<p class="note">First reply time, whole team: 4 min. By agent in the table below. Every number opens its list.</p>' : '<p class="note">Choose any number to open the list behind it.' + (name === 'repproject' ? ' Funnels are built from the stage-change history of each lead.' : '') + '</p>'));
    sortable(sec);
    $$('.rows .grow span', sec).forEach(function (x) { var who = $('b', x.parentNode).textContent; if (/₹/.test(x.textContent)) x.innerHTML = '<button type="button" class="wk-num" data-act="behind" data-who="' + esc(who) + '" data-h="Value">' + esc(x.textContent) + '</button>'; });
    var factor = { 'This month': 1, 'Last month': 0.84, 'This quarter': 2.7 };
    U.own(sec, function () { }, function (el) {
      var period = $('select[name$="p"]', sec), proj = $('select[name="d-rsproj"]', sec);
      var f = factor[period.value] * (proj && proj.selectedIndex ? [0, 0.52, 0.19, 0.29][proj.selectedIndex] : 1);
      $$('.wk-num[data-act="drill"], td.num:not(:has(button))', sec).forEach(function (x) { if (!x.dataset.o) x.dataset.o = x.textContent; if (/^\d+$/.test(x.dataset.o)) x.textContent = Math.round(+x.dataset.o * f); });
      if (el.tagName === 'SELECT') say('Showing ' + el.value.toLowerCase() + '.');
    }, function (t) {
      var act = t.dataset.act, who = t.dataset.who, h = t.dataset.h;
      if (act === 'export') return csv(name.replace('rep', 'report-') + '.csv', tableRows($('table', sec)));
      if (act === 'why') return why(name === 'repteam' ? 'the reply time' : name === 'repproject' ? 'bookings' : 'the lead count');
      var o = {}; if (who !== 'Total' && who !== 'Skyline Towers') o[colName] = who; if (who === 'Skyline Towers') o.project = who;
      var title = (who === 'Total' ? 'All' : who) + ', ' + h.toLowerCase();
      if (act === 'drill') return drill(title, +t.textContent, o);
      if (/₹/.test(t.textContent)) { var cnt = { 'Ravi Kumar': 3, 'Sneha N.': 2, 'Sanjay Rao': 2, 'Skyline Towers': 4, 'Lake Vista': 2, 'Green Meadows': 1, Total: 7 }[who] || 0; return drill(title.replace('value', 'bookings') + ' worth ' + t.textContent, cnt, o); }
      if (/ of /.test(t.textContent)) return drill(title, parseInt(t.textContent, 10), o);
      show(title + ': ' + t.textContent, '<p class="muted">The middle value of the first replies to these leads.</p>' + table(['Buyer', 'Came in', 'First reply'], records(8, o).map(function (r, i) { return tr([esc(r.name), r.date, (1 + (i * 3) % 8) + ' min']); })));
    });
    $$('.bars .bar', sec).forEach(function (b, i) { b.setAttribute('role', 'button'); b.tabIndex = 0; var run = function () { var lab = $$('.bars-x span', b.closest('.card'))[i].textContent; var cnt = Math.round(parseFloat(b.style.height) / 3); drill(name === 'repteam' ? 'Visits done, week of ' + lab : 'Bookings, ' + lab, name === 'repteam' ? cnt : Math.round(parseFloat(b.style.height) / 10), {}); }; b.addEventListener('click', run); b.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); }); });
  });

  /* report overview: every funnel step, total, table number, ranking, week and unit count opens its list */
  (function () {
    var sec = d.getElementById('v-reports'); if (!sec) return;
    var exp = $('.app-bar [data-say]', sec); if (exp) { delete exp.dataset.say; exp.dataset.act = 'export'; exp.setAttribute('data-perm', 'export'); }
    function num(act, i, text) { return '<button type="button" class="wk-num" data-act="' + act + '" data-i="' + esc(i) + '">' + esc(text) + '</button>'; }
    var SRCROWS = [['99acres', 140, 31, 1], ['Meta ads', 99, 22, 1], ['MagicBricks', 74, 18, 1], ['WhatsApp', 58, 16, 1], ['Walk-in', 41, 9, 0]];
    var STEPS = { 'New': 412, 'Contacted': 268, 'Visit done': 96, 'Negotiation': 31, 'Booked': 4 };
    var RANK = [['Sneha N.', 3, 'Cr', 2], ['Ravi Kumar', 2.1, 'Cr', 2], ['Sanjay Rao', 0, 'L', 0]];
    var factor = 1;
    var rows = $$('tbody tr', sec), foot = $('tfoot tr', sec), funnel = $$('.funnel > div', sec), ranks = $$('.rows li', sec);
    function scaled() { return SRCROWS.map(function (r) { return [r[0], Math.round(r[1] * factor), Math.round(r[2] * factor), Math.round(r[3] * factor)]; }); }
    function total(k) { return scaled().reduce(function (a, r) { return a + r[k]; }, 0); }
    function step(name) { return name === 'New' ? total(1) : name === 'Visit done' ? total(2) : name === 'Booked' ? total(3) : Math.round(STEPS[name] * factor); }
    function value(r) { if (!r[1]) return 'Nil'; var v = r[1] * factor; return '₹' + (r[2] === 'L' ? Math.round(v) : Math.round(v * 10) / 10) + ' ' + r[2]; }
    function paint() {
      scaled().forEach(function (r, j) { [1, 2, 3].forEach(function (k, c) { rows[j].cells[2 + c].innerHTML = num('src', j + ':' + k, r[k]); }); });
      [1, 2, 3].forEach(function (k, c) { foot.cells[2 + c].innerHTML = num('src', 'all:' + k, total(k)); });
      funnel.forEach(function (row_) { var name = $('span', row_).textContent; $('b', row_).innerHTML = num('stage', name, step(name)); });
      ranks.forEach(function (li, j) { $('.grow span', li).innerHTML = num('rank', j, value(RANK[j])); });
    }
    paint();
    var teamCard = ranks[0] && ranks[0].closest('.card'); if (teamCard) teamCard.setAttribute('data-perm', 'value');

    /* new leads by week: one target over each point */
    var WEEKS = [[-41, 62, 0], [-34, 69, 46], [-27, 66, 91], [-20, 80, 137], [-13, 77, 183], [-6, 96, 229], [1, 104, 274], [8, 118, 320]];
    var svg = $('.chart-svg', sec);
    if (svg) {
      svg.setAttribute('role', 'group');
      WEEKS.forEach(function (w, j) {
        var r = d.createElementNS('http://www.w3.org/2000/svg', 'rect');
        r.setAttribute('class', 'wk-week'); r.setAttribute('x', Math.max(0, w[2] - 22)); r.setAttribute('y', 0); r.setAttribute('width', j === 0 || j === WEEKS.length - 1 ? 22 : 44); r.setAttribute('height', 140);
        r.setAttribute('role', 'button'); r.setAttribute('tabindex', '0'); r.setAttribute('data-week', j);
        r.setAttribute('aria-label', 'Week of ' + dt(w[0]) + ', ' + w[1] + ' new leads');
        r.innerHTML = '<title>Week of ' + dt(w[0]) + ': ' + w[1] + ' new leads</title>';
        svg.appendChild(r);
      });
      var week = function (e) { var r = e.target.closest('.wk-week'); if (!r || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); var w = WEEKS[r.dataset.week]; drill('New leads, week of ' + dt(w[0]), w[1], { from: w[0] }); };
      svg.addEventListener('click', week); svg.addEventListener('keydown', week);
      svg.parentNode.insertAdjacentHTML('beforeend', '<p class="note">Choose a week or any number to open its list.</p>');
    }

    /* units by status, Tower A */
    var UNITS = [['Booked', 1], ['Available', 34], ['On hold', 4], ['Sold', 73]];
    function unitRows(status) {
      var all = []; UNITS.forEach(function (u) { for (var k = 0; k < u[1]; k++) all.push(u[0]); });
      return all.map(function (s, k) { return ['A-' + (Math.floor(k / 4) + 1) + '0' + (k % 4 + 1), String(Math.floor(k / 4) + 1), k % 4 < 2 ? '3 BHK' : '2 BHK', s]; }).filter(function (u) { return !status || u[3] === status; });
    }
    function units(status) {
      var list = unitRows(status), name = 'Tower A units' + (status ? ', ' + status.toLowerCase() : '');
      show(name + ': ' + list.length, '<div class="wk-scroll">' + table(['Unit', 'Floor', 'Home', 'Status'], list.map(function (u) { return tr(u.map(function (c) { return esc(c); })); })) + '</div><p class="muted">' + list.length + ' of ' + list.length + ' units. <a class="link" href="#inventory">Open inventory</a></p>',
        [{ label: 'Export CSV', perm: 'export', run: function () { csv('tower-a-units.csv', [['Unit', 'Floor', 'Home', 'Status']].concat(list)); } }], true);
    }
    var key = $('.donut + .key', sec);
    if (key) $$('span', key).forEach(function (s, j) { var t = s.textContent; s.innerHTML = s.innerHTML.replace(t, '') + num('units', UNITS[j][0], t + ' ' + UNITS[j][1]); });
    /* a plain button, not a <b>: the count-up rewrites .donut-val b and would drop the link */
    /* the total comes from the data: the count-up may be half way through the old number */
    var mid = $('.donut-val b', sec), all = unitRows('').length; if (mid) { mid.outerHTML = '<button type="button" class="wk-num wk-total" data-act="units" data-i="" aria-label="All ' + all + ' units">' + all + '</button>'; $('.donut', sec).removeAttribute('role'); }

    sortable(sec);
    U.own(sec, function () { }, function (el) {
      if (el.name !== 'period') return;
      factor = { 'This month': 1, 'Last month': 0.84, 'This quarter': 2.7 }[el.value] || 1;
      paint(); $('.app-bar .muted', sec).textContent = (el.value === 'This month' ? 'December' : el.value === 'Last month' ? 'November' : 'October to December') + ', all projects';
      say('Showing ' + el.value.toLowerCase() + '.');
    }, function (t) {
      var act = t.dataset.act, i = t.dataset.i, rowsNow = scaled();
      if (act === 'export') {
        return csv('report-overview.csv', [['Section', 'Name', 'Leads', 'Visits', 'Booked']]
          .concat(funnel.map(function (f) { var s = $('span', f).textContent; return ['Funnel', s, step(s), '', '']; }))
          .concat(rowsNow.map(function (r) { return ['Source', r[0], r[1], r[2], r[3]]; }), [['Source', 'Total', total(1), total(2), total(3)]])
          .concat(can('value') ? RANK.map(function (r) { return ['Team booking value', r[0] + ' ' + value(r), '', '', Math.round(r[3] * factor)]; }) : []));
      }
      var names = { 1: 'leads', 2: 'visits', 3: 'bookings' };
      if (act === 'src') {
        var p = i.split(':'), k = +p[1];
        if (p[0] === 'all') return drill('All sources, ' + names[k], total(k), { mix: rowsNow.map(function (r) { return [r[0], r[k]]; }) });
        return drill(rowsNow[p[0]][0] + ', ' + names[k], rowsNow[p[0]][k], { source: rowsNow[p[0]][0] });
      }
      if (act === 'stage') {
        var col = { 'New': 1, 'Visit done': 2, 'Booked': 3 }[i];
        return drill('Funnel, ' + i.toLowerCase(), step(i), col ? { mix: rowsNow.map(function (r) { return [r[0], r[col]]; }) } : {});
      }
      if (act === 'rank') return drill(RANK[i][0] + ', bookings worth ' + value(RANK[i]), Math.round(RANK[i][3] * factor), { owner: RANK[i][0] });
      if (act === 'units') units(i);
    });
    sec.addEventListener('click', function (e) { if (e.target.closest('a[href="#inventory"]')) info.close(); });
  })();

  /* campaigns */
  var campaigns = [];
  function camp(name, ch, from, to, budget, spend, leads, visits, bookings, state) { campaigns.push({ name: name, ch: ch, project: PROJECTS[campaigns.length % 3], from: from, to: to, budget: budget, spend: spend, leads: leads, visits: visits, bookings: bookings, state: state || 'Running', utm: 'source=' + ch.toLowerCase().replace(/\s+/g, '') + ', campaign=dec' + (campaigns.length + 1) }); }
  camp('Skyline 3 BHK, featured listing', '99acres', '1 Dec', '31 Dec', 150000, 120000, 140, 31, 1);
  camp('Lake Vista launch, lead form', 'Meta ads', '24 Nov', '20 Dec', 160000, 135000, 99, 22, 1);
  camp('Skyline premium listing', 'MagicBricks', '1 Dec', '31 Dec', 90000, 80000, 74, 18, 1);
  camp('Villas in Kondapur, search', 'Google ads', '5 Dec', '25 Dec', 60000, 45000, 11, 2, 0);
  camp('Weekend open house reels', 'Instagram', '6 Dec', '14 Dec', 20000, 18000, 5, 1, 0);
  camp('Green Meadows listing', 'Housing', '1 Oct', '30 Nov', 12000, 12000, 2, 0, 0, 'Ended');
  var CV = { q: '', chip: 'All', money: false };
  var ALLDAYS = days(-60, 110);
  function per(a, b) { return b ? money(a / b) : 'No data'; }
  function campList() { var q = CV.q.toLowerCase(); return campaigns.map(function (c, i) { return [c, i]; }).filter(function (x) { return (CV.chip === 'All' || x[0].state === CV.chip) && (x[0].name + x[0].ch).toLowerCase().indexOf(q) >= 0; }); }
  function campForm(i) {
    var c = i === undefined ? { name: '', ch: '99acres', project: PROJECTS[0], from: '13 Dec', to: '31 Dec', budget: '', spend: 0 } : campaigns[i];
    form({
      title: i === undefined ? 'Add a campaign' : 'Edit campaign', ok: i === undefined ? 'Add campaign' : 'Save', note: 'You enter the spend. VelBEE counts leads from this channel between these dates.',
      fields: [{ k: 'name', label: 'Campaign name', value: c.name, wide: true }, { k: 'ch', type: 'select', label: 'Channel', options: sources.filter(function (s) { return s.active; }).map(function (s) { return s.name; }), value: c.ch }, { k: 'project', type: 'select', label: 'Project', options: PROJECTS, value: c.project },
        { k: 'from', type: 'select', label: 'From', options: ALLDAYS, value: c.from }, { k: 'to', type: 'select', label: 'To', options: ALLDAYS, value: c.to }, { k: 'budget', label: 'Budget (₹)', value: c.budget, help: 'What you plan to spend' }, { k: 'spend', label: 'Spend so far (₹)', value: c.spend }],
      run: function (v) {
        if (!v.name) return 'Enter the campaign name.';
        if (dayNo(v.to) < dayNo(v.from)) return 'Choose an end date on or after the start date.';
        var b = +v.budget.replace(/[,₹ ]/g, ''), s = +(v.spend || 0).toString().replace(/[,₹ ]/g, '');
        if (!(b > 0)) return 'Enter the budget as a number above 0.';
        if (!(s >= 0)) return 'Enter the spend as a number.';
        if (i === undefined) camp(v.name, v.ch, v.from, v.to, b, s, 0, 0, 0); else Object.assign(c, v, { budget: b, spend: s });
        if (i === undefined) campaigns[campaigns.length - 1].project = v.project;
        say(i === undefined ? 'Campaign added.' : 'Campaign saved.'); redrawAll();
      }
    });
  }
  function campDetail(i) {
    var c = campaigns[i];
    show(c.name, '<div class="row">' + tag(c.state, c.state === 'Running' ? 'green' : '') + tag(c.ch, 'line') + tag(c.from + ' to ' + c.to, 'line') + '</div>' + facts([['Project', c.project], ['Budget', money(c.budget)], ['Spend', money(c.spend)], ['Left', money(c.budget - c.spend)], ['Cost per lead', per(c.spend, c.leads)], ['Cost per visit', per(c.spend, c.visits)], ['Cost per booking', per(c.spend, c.bookings)]]) +
      '<div class="row">' + ['leads', 'visits', 'bookings'].map(function (k) { return '<button type="button" class="btn" data-drill="' + k + '" data-i="' + i + '">' + c[k] + ' ' + k + '</button>'; }).join('') + '</div>',
      [{ label: 'Update spend', cls: 'btn', run: function () { form({ title: 'Update spend', ok: 'Save', fields: [{ k: 'spend', label: 'Spend so far (₹)', value: c.spend, wide: true }], run: function (v) { var s = +v.spend.replace(/[,₹ ]/g, ''); if (!(s >= 0) || v.spend === '') return 'Enter the spend as a number.'; c.spend = s; redrawAll(); say('Spend updated.'); } }); } }]
        .concat(c.state === 'Running' ? [{ label: 'End campaign', cls: 'btn btn--danger', run: function () { ask('End this campaign?', 'New leads are no longer counted to it.', 'End campaign', function () { c.state = 'Ended'; c.to = '13 Dec'; redrawAll(); say('Campaign ended.'); }); } }] : [])
        .concat([{ label: 'Edit', run: function () { campForm(i); } }]), true);
  }
  info.addEventListener('click', function (e) { var b = e.target.closest('[data-drill]'); if (!b) return; e.stopPropagation(); var c = campaigns[b.dataset.i]; drill(c.name + ', ' + b.dataset.drill, c[b.dataset.drill], { source: c.ch, project: c.project }); }, true);
  page('campaigns', function () {
    var list = campList(), t = { spend: 0, budget: 0, leads: 0, visits: 0, bookings: 0 };
    list.forEach(function (x) { for (var k in t) t[k] += x[0][k]; });
    function kpi(label, v, f) { return '<div class="card kpi"><div class="kpi-top"><span>' + label + '</span></div><div class="kpi-val">' + v + '</div><div class="kpi-foot">' + f + '</div></div>'; }
    function cell(i, k, c) { return n('<button type="button" class="wk-num" data-act="drill" data-i="' + i + ':' + k + '">' + c[k] + '</button>'); }
    return '<div class="grid-4">' + kpi('Spend', money(t.spend), 'of ' + money(t.budget) + ' budget') + kpi('Leads', t.leads, 'from ' + list.length + ' campaigns') + kpi('Cost per lead', per(t.spend, t.leads), '<button type="button" class="link wk-num" data-ai data-act="why">Why did this change?</button>') +kpi('Bookings', t.bookings, per(t.spend, t.bookings) + ' each') + '</div>' +
      '<div class="card card--pad0 t-gap"><div class="toolbar">' + search('q', CV.q, 'Search campaigns') + chips('chip', ['All', 'Running', 'Ended'], CV.chip) + '</div>' +
      table(['Campaign', '#Budget', '#Spend', '#Leads', '#Cost per lead', '#Visits', '#Cost per visit', '#Bookings', '#Cost per booking'], list.map(function (x) {
        var c = x[0], i = x[1];
        return tr([link('detail', c.name, i) + '<br><span class="muted">' + esc(c.ch) + ', ' + c.from + ' to ' + c.to + '</span>', n(money(c.budget)), n(money(c.spend)), cell(i, 'leads', c), n(per(c.spend, c.leads)), cell(i, 'visits', c), n(per(c.spend, c.visits)), cell(i, 'bookings', c), n(per(c.spend, c.bookings))]);
      }), 'No campaign matches.') + '<div class="table-foot"><span>Showing ' + list.length + ' of ' + campaigns.length + ' campaigns</span><span class="muted">Leads are matched by source and date</span></div></div>' +
      '<div class="t-gap">' + aiCard('Where to move ad money', CV.money === 'gone' ? '<p class="muted">Dismissed. Nothing changed.</p>' : '<p>Google ads cost ₹4,091 a lead against ₹857 on 99acres. You could move ₹15,000 of the unspent Google budget to the 99acres listing.</p><p class="note">A suggestion. VelBEE never moves money or changes an ad. You change budgets yourself.</p><div class="row">' + btn('move', 'Change budgets', 'edit') + btn('nomove', 'Dismiss', '', 'btn--ghost') + '</div>') + '</div>';
  }, {
    chip: function (i, t, draw) { CV.chip = i; draw(); }, add: function () { campForm(); }, detail: campDetail,
    drill: function (i) { var p = i.split(':'), c = campaigns[p[0]]; drill(c.name + ', ' + p[1], c[p[1]], { source: c.ch, project: c.project }); },
    why: function () { why('cost per lead'); },
    move: function () {
      form({ title: 'Change budgets', ok: 'Save budgets', note: 'This changes your records only.', fields: [{ k: 'a', label: '99acres budget (₹)', value: campaigns[0].budget + 15000 }, { k: 'b', label: 'Google ads budget (₹)', value: campaigns[3].budget - 15000 }], run: function (v) { if (!(+v.a > 0) || !(+v.b > 0)) return 'Enter both budgets as numbers above 0.'; campaigns[0].budget = +v.a; campaigns[3].budget = +v.b; redrawAll(); say('Budgets saved.'); } });
    },
    nomove: function (i, t, draw) { CV.money = 'gone'; draw(); },
    export: function () { csv('campaigns.csv', [['Campaign', 'Channel', 'From', 'To', 'Budget', 'Spend', 'Leads', 'Visits', 'Bookings', 'Cost per visit', 'Cost per booking']].concat(campList().map(function (x) { var c = x[0]; return [c.name, c.ch, c.from, c.to, c.budget, c.spend, c.leads, c.visits, c.bookings, per(c.spend, c.visits), per(c.spend, c.bookings)]; }))); }
  }, bound(CV));

  /* lead sources */
  var sources = [['99acres', 'Property portal', 140], ['Meta ads', 'Paid ads', 99], ['MagicBricks', 'Property portal', 74], ['WhatsApp', 'Messaging', 58], ['Walk-in', 'Walk-in', 27], ['Broker', 'Partner', 14], ['Google ads', 'Paid ads', 11], ['Instagram', 'Social', 5], ['Housing', 'Property portal', 2], ['Website form', 'Website', 0]].map(function (s) { return { name: s[0], channel: s[1], leads: s[2], active: true }; });
  var CHANNELS = ['Property portal', 'Paid ads', 'Social', 'Messaging', 'Website', 'Walk-in', 'Partner', 'Event', 'Other'];
  function sourceForm(i) {
    var s = i === undefined ? { name: '', channel: 'Other' } : sources[i];
    form({ title: i === undefined ? 'Add a source' : 'Rename ' + s.name, ok: 'Save', fields: [{ k: 'name', label: 'Source name', value: s.name }, { k: 'channel', type: 'select', label: 'Channel', options: CHANNELS, value: s.channel }], run: function (v) {
      if (!v.name) return 'Enter the source name.';
      if (sources.some(function (x, j) { return j !== +i && x.name.toLowerCase() === v.name.toLowerCase(); })) return 'A source with this name exists. Use Merge instead.';
      if (i === undefined) sources.push({ name: v.name, channel: v.channel, leads: 0, active: true }); else { s.name = v.name; s.channel = v.channel; }
      redrawAll(); say('Source saved.');
    } });
  }
  page('sources', function () {
    return flat('All sources', table(['Source', 'Channel', '#Leads this month', 'Status', ''], sources.map(function (s, i) {
      return tr(['<b>' + esc(s.name) + '</b>', esc(s.channel), n('<button type="button" class="wk-num" data-act="drill" data-i="' + i + '">' + s.leads + '</button>'), tag(s.active ? 'Active' : 'Deactivated', s.active ? 'green' : ''), '<div class="row wk-nowrap">' + P('settings', btn('rename', 'Rename', '', '', i)) + P('delete', btn('merge', 'Merge', '', '', i)) + P('settings', btn('toggle', s.active ? 'Deactivate' : 'Activate', '', 'btn--ghost', i)) + '</div>']);
    }))) + '<p class="note t-gap">Deactivated sources keep their old leads and reports. They are not offered for new leads.</p>';
  }, {
    add: function () { sourceForm(); }, rename: sourceForm,
    drill: function (i) { drill(sources[i].name + ' leads', sources[i].leads, { source: sources[i].name }); },
    toggle: function (i, t, draw) { sources[i].active = !sources[i].active; draw(); say(sources[i].name + (sources[i].active ? ' is active.' : ' is deactivated.')); },
    merge: function (i) {
      var s = sources[i];
      form({ title: 'Merge ' + s.name, ok: 'Merge', note: s.leads + ' leads move to the source you choose. This cannot be undone.', fields: [{ k: 'into', type: 'select', label: 'Merge into', options: ['Choose one'].concat(sources.filter(function (x) { return x !== s; }).map(function (x) { return x.name; })), wide: true }], run: function (v) { if (v.into === 'Choose one') return 'Choose the source to keep.'; var k = sources.filter(function (x) { return x.name === v.into; })[0]; k.leads += s.leads; sources.splice(sources.indexOf(s), 1); redrawAll(); say(s.name + ' merged into ' + k.name + '.'); } });
    }
  });

  /* saved reports and email schedules */
  var TYPES = ['Sources', 'Team', 'Projects', 'Campaigns', 'Funnel', 'Response time'], PERIODS = ['This month', 'Last month', 'This quarter', 'This week'];
  var saved = [{ name: 'Portal leads by week', type: 'Sources', filter: 'Portals only', period: 'This month' }, { name: 'Team visits and bookings', type: 'Team', filter: 'Whole team', period: 'This month' }, { name: 'Skyline funnel', type: 'Funnel', filter: 'Skyline Towers', period: 'This quarter' }];
  var schedules = [{ report: 'Team visits and bookings', freq: 'Every Monday', time: '9 am', to: ['Ravi Kumar', 'Sneha N.'], paused: false, last: '7 Dec, 9:00 am' }, { report: 'Portal leads by week', freq: 'Every day', time: '8 am', to: ['Ravi Kumar'], paused: true, last: '2 Dec, 8:00 am' }];
  function reportRows(type) {
    if (type === 'Team') return [['Person', 'Leads', 'Visits', 'Bookings'], ['Ravi Kumar', 142, 38, 3], ['Sneha N.', 118, 29, 2], ['Sanjay Rao', 96, 21, 2], ['Priya M.', 56, 8, 0]];
    if (type === 'Projects') return [['Project', 'Enquiries', 'Visits', 'Bookings'], ['Skyline Towers', 214, 52, 4], ['Lake Vista', 121, 29, 2], ['Green Meadows', 77, 15, 1]];
    if (type === 'Campaigns') return [['Campaign', 'Spend', 'Leads', 'Bookings']].concat(campaigns.map(function (c) { return [c.name, c.spend, c.leads, c.bookings]; }));
    if (type === 'Funnel') return [['Stage', 'Leads'], ['Enquiries', 214], ['Contacted', 139], ['Visit done', 52], ['Negotiation', 17], ['Booked', 4]];
    if (type === 'Response time') return [['Person', 'First reply'], ['Ravi Kumar', '3 min'], ['Sneha N.', '4 min'], ['Sanjay Rao', '7 min'], ['Priya M.', '5 min']];
    return [['Source', 'Leads', 'Visits', 'Bookings'], ['99acres', 140, 31, 3], ['Meta ads', 99, 22, 1], ['MagicBricks', 74, 18, 1], ['WhatsApp', 58, 16, 1], ['Walk-in', 27, 6, 0], ['Broker', 14, 3, 0]];
  }
  function openReport(r) {
    var rows = reportRows(r.type);
    show(r.name, '<div class="row">' + tag(r.type, 'line') + tag(r.filter, 'line') + tag(r.period, 'line') + '</div>' + table(rows[0], rows.slice(1).map(function (x) { return tr(x.map(function (c) { return esc(c); })); })), [{ label: 'Export CSV', perm: 'export', run:function () { csv(r.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.csv', rows); } }], true);
  }
  function reportForm(r, preset) {
    var x = r || preset || { name: '', type: 'Sources', filter: 'All projects', period: 'This month' };
    form({ title: r ? 'Rename or change report' : 'Save a report', ok: 'Save', fields: [{ k: 'name', label: 'Name', value: x.name, wide: true }, { k: 'type', type: 'select', label: 'Report type', options: TYPES, value: x.type }, { k: 'period', type: 'select', label: 'Period', options: PERIODS, value: x.period }, { k: 'filter', type: 'select', label: 'Filter', options: ['All projects', 'Skyline Towers', 'Green Meadows', 'Lake Vista', 'Portals only', 'Whole team'], value: x.filter, wide: true }], run: function (v) {
      if (!v.name) return 'Give the report a name.';
      if (r) { schedules.forEach(function (s) { if (s.report === r.name) s.report = v.name; }); Object.assign(r, v); } else saved.push(v);
      redrawAll(); say('Report saved.');
    } });
  }
  function schedForm(i, report) {
    var s = i === undefined ? { report: report || (saved[0] || {}).name, freq: 'Every Monday', time: '9 am', to: [ME] } : schedules[i];
    if (!saved.length) return say('Save a report first.');
    form({ title: i === undefined ? 'Email a report' : 'Change the schedule', ok: 'Save schedule', note: 'Each email contains only the records the person who saved it can see. The CSV file is attached.', fields: [{ k: 'report', type: 'select', label: 'Saved report', options: saved.map(function (x) { return x.name; }), value: s.report, wide: true }, { k: 'freq', type: 'select', label: 'How often', options: ['Every day', 'Every Monday', 'On the 1st of each month'], value: s.freq }, { k: 'time', type: 'select', label: 'Time', options: ['8 am', '9 am', '12 pm', '6 pm'], value: s.time }, { k: 'to', type: 'checks', label: 'Recipients', options: TEAM, value: s.to }], run: function (v) {
      if (!v.to.length) return 'Choose at least one recipient.';
      if (i === undefined) schedules.push(Object.assign(v, { paused: false, last: 'Not sent yet' })); else Object.assign(s, v);
      redrawAll(); say('Schedule saved.');
    } });
  }
  page('saved', function () {
    return flat('Saved reports', table(['Name', 'Report', 'Filter', 'Period', ''], saved.map(function (r, i) { return tr([link('open', r.name, i), esc(r.type), esc(r.filter), esc(r.period), '<div class="row wk-nowrap">' + btn('open', 'Open', '', '', i) + btn('mail', 'Email', 'send', '', i) + btn('rename', 'Edit', '', 'btn--ghost', i) + P('delete', U.iconBtn('del', i, 'trash', 'Delete ' + r.name)) + '</div>']); }), 'Save a report to keep its filters.')) +
      '<div class="t-gap">' + flat('Email schedules', table(['Saved report', 'When', 'Recipients', 'Last sent', 'Status', ''], schedules.map(function (s, i) { return tr(['<b>' + esc(s.report) + '</b><br><span class="muted">CSV attached</span>', s.freq + ', ' + s.time, esc(s.to.join(', ')), s.last, tag(s.paused ? 'Paused' : 'On', s.paused ? '' : 'green'), '<div class="row wk-nowrap">' + btn('pause', s.paused ? 'Resume' : 'Pause', '', '', i) + btn('edit', 'Edit', '', 'btn--ghost', i) + U.iconBtn('unsched', i, 'trash', 'Delete schedule') + '</div>']); }), 'No report is emailed yet.'), btn('newsched', 'Add schedule', 'plus')) + '</div>' +
      '<div class="t-gap">' + note('Each email contains only the records the person who saved it can see. A team leader gets only their team’s rows.') + '</div>';
  }, {
    new: function () { reportForm(); }, open: function (i) { openReport(saved[i]); }, rename: function (i) { reportForm(saved[i]); }, mail: function (i) { schedForm(undefined, saved[i].name); },
    del: function (i, t, draw) { var r = saved[i]; ask('Delete ' + r.name + '?', 'Its email schedules stop too.', 'Delete report', function () { saved.splice(i, 1); schedules = schedules.filter(function (s) { return s.report !== r.name; }); draw(); say('Report deleted.'); }); },
    newsched: function () { schedForm(); }, edit: schedForm,
    pause: function (i, t, draw) { schedules[i].paused = !schedules[i].paused; draw(); say(schedules[i].paused ? 'Paused.' : 'Emails are on again.'); },
    unsched: function (i, t, draw) { ask('Delete this schedule?', 'No more emails go out for it. The saved report stays.', 'Delete schedule', function () { schedules.splice(i, 1); draw(); }); }
  });

  var AV = { q: '', ans: null, week: false, err: '' };
  page('repask', function () {
    var ans = '';
    if (AV.ans && aiOn()) { var rows = reportRows(AV.ans.type); ans = card(AV.ans.name, '<p class="muted">Built from your question: “' + esc(AV.q) + '”. Report: ' + esc(AV.ans.type) + ', ' + esc(AV.ans.period.toLowerCase()) + '.</p>' + table(rows[0], rows.slice(1).map(function (x) { return tr(x.map(function (c) { return esc(c); })); })) + '<div class="row">' + btn('keep', 'Save this report', 'plus', 'btn--primary') + P('export', btn('csv', 'Export', 'download')) + '</div>'); }
    var byHand = aiOn() ? '' : card('Build a report yourself', '<p class="muted">Choose the report type, period and filter, then save it.</p><div class="row"><a class="btn btn--primary" href="#saved">' + ico('report') + 'Saved reports</a><a class="btn" href="#reports">Report overview</a></div>') + '<div class="t-gap"></div>';
    return byHand + aiCard('Ask for a report', '<div class="field"><span class="label">Your question</span><textarea class="textarea" name="q" rows="2" aria-label="Your question" placeholder="Which source booked the most this month?">' + esc(AV.q) + '</textarea></div>' + error(AV.err) + '<div class="row">' + btn('ask', 'Build report', 'bolt', 'btn--primary') + ['Visits by person', 'Cost per campaign', 'Funnel for Skyline'].map(function (s) { return '<button type="button" class="chip" data-act="eg" data-i="' + s + '" aria-pressed="false">' + s + '</button>'; }).join('') + '</div>') + '<div class="t-gap stack gap-lg">' + ans +
      '<div class="grid-2">' + aiCard('Weekly summary', AV.week ? '<p>7 to 13 December: 118 new leads, 28 site visits and 3 bookings worth ₹2.1 Cr. 99acres brought the most leads. 9 buyers still wait for a first reply.</p><div class="row">' + btn('copyweek', 'Copy', 'copy') + '<a class="btn" href="#leads">See waiting leads</a></div>' : '<p class="muted">A short written summary of the week.</p><div class="row">' + btn('week', 'Write summary', 'edit') + '</div>') +
      card('Booking forecast', '<div class="kpi-val">6 to 9</div><p>bookings expected by 31 January, about ₹5.4 Cr to ₹8.1 Cr.</p><p class="muted">From 17 deals in negotiation and 41 visits done.</p><div class="row">' + btn('pipe', 'See the 17 deals', 'eye') + '</div>', tag('Estimate', 'amber')).replace('<div ', '<div data-ai ') + '</div></div>';
  }, {
    eg: function (i, t, draw) { AV.q = i; draw(); },
    ask: function (i, t, draw) {
      var q = AV.q.toLowerCase();
      if (q.trim().length < 5) { AV.err = 'Type a question about leads, visits, bookings or spend.'; AV.ans = null; return draw(); }
      AV.err = ''; var type = /campaign|spend|cost/.test(q) ? 'Campaigns' : /person|team|agent/.test(q) ? 'Team' : /funnel|stage/.test(q) ? 'Funnel' : /project/.test(q) ? 'Projects' : /reply|response/.test(q) ? 'Response time' : 'Sources';
      AV.ans = { name: AV.q.replace(/\?$/, '').slice(0, 50), type: type, filter: /skyline/.test(q) ? 'Skyline Towers' : 'All projects', period: /quarter/.test(q) ? 'This quarter' : /last month/.test(q) ? 'Last month' : 'This month' }; draw();
    },
    keep: function () { reportForm(null, AV.ans); },
    csv: function () { csv('asked-report.csv', reportRows(AV.ans.type)); },
    week: function (i, t, draw) { AV.week = true; draw(); },
    copyweek: function () { U.copy('7 to 13 December: 118 new leads, 28 site visits, 3 bookings worth ₹2.1 Cr.'); },
    pipe: function () { drill('Deals in negotiation', 17, {}); }
  }, { input: function (el) { if (el.name === 'q') AV.q = el.value; } });

  /* ================= 18: the broker's side of connections ================= */
  var BK = { tab: 'connected', q: '' };
  function bconn(name, area, projects, since, contact, status, by) { return { name: name, area: area, projects: projects, since: since, contact: contact, status: status, by: by || '' }; }
  var mine = [bconn('Sunrise Developers', 'Gachibowli', ['Skyline Towers', 'Green Meadows', 'Lake Vista'], 'March 2026', 'Ravi Kumar', 'Active'), bconn('Aster Homes', 'Kokapet', ['Palm Grove'], 'June 2026', 'Kiran Rao', 'Active'), bconn('Vertex Infra', 'Kompally', ['Orchid Park'], 'August 2026', 'Divya Shah', 'Active')];
  var invites = [{ name: 'Meridian Infra', area: 'Kokapet', text: '2 projects. “We open our new tower to brokers from January.”', on: 'Invited you yesterday' }];
  var asked = [{ name: 'Northfield Estates', area: 'Tellapur', on: 'Asked 10 Dec' }];
  var builders = [['Cedar Grove Developers', 'Tellapur, 1 project, villas'], ['Bluestone Habitat', 'Miyapur, 3 projects, 2 and 3 BHK'], ['Harbor Line Homes', 'Kondapur, 2 projects'], ['Northfield Estates', 'Tellapur, 2 projects'], ['Meridian Infra', 'Kokapet, 2 projects'], ['Sunrise Developers', 'Gachibowli, 3 projects']];
  var BTONE = { Active: 'green', Paused: '', Ended: 'red' };
  function stateOf(name) {
    var c = mine.filter(function (x) { return x.name === name; })[0];
    if (c && c.status !== 'Ended') return c.status === 'Active' ? tag('Connected', 'green') : tag('Paused', '');
    if (invites.some(function (x) { return x.name === name; })) return tag('Invited you', 'blue');
    if (asked.some(function (x) { return x.name === name; })) return tag('Request sent', 'amber');
    return '';
  }
  function askAccess(name) {
    form({ title: 'Ask ' + name + ' for access', ok: 'Send request', note: 'They see your firm name, RERA agent number and this message. You see a project only after they share it.',
      fields: [{ k: 'rera', label: 'Your RERA agent number', value: 'A02400007215', wide: true }, { k: 'msg', type: 'area', label: 'Message', value: 'We sell 2 and 3 BHK homes in west Hyderabad and would like to sell your projects.' }],
      run: function (v) {
        if (!v.rera) return 'Enter your RERA agent number.';
        mine = mine.filter(function (x) { return x.name !== name; });
        asked.unshift({ name: name, area: (builders.filter(function (b) { return b[0] === name; })[0] || [0, ''])[1].split(',')[0], on: 'Asked today' }); BK.tab = 'invites'; redrawAll(); say('Request sent to ' + name + '.');
      } });
  }
  page('brokerconnect', function () {
    var body, live = mine.filter(function (c) { return c.status === 'Active'; }).length;
    if (BK.tab === 'connected') {
      body = ul(mine.map(function (c, i) {
        var sub = c.status === 'Active' ? (projectsOf(c).length ? 'Shares ' + projectsOf(c).join(', ') : 'No project shared with you yet') : c.status === 'Paused' ? (c.by === 'you' ? 'You paused this. No stock is shared and no buyer can be registered.' : 'Paused by the builder.') : 'Ended. No stock is shared. Buyers you registered stay in your records.';
        return row('<span class="avatar">' + initials(c.name) + '</span>', c.name, c.area + ', since ' + c.since + '. ' + sub,
          '<div class="row wk-acts">' + tag(c.status === 'Active' ? 'Connected' : c.status, BTONE[c.status]) + btn('view', 'View', '', '', i) +
          (c.status === 'Active' ? P('settings', btn('pause', 'Pause', '', '', i)) : c.status === 'Paused' && c.by === 'you' ? P('settings', btn('resume', 'Resume', '', '', i)) : '') +
          (c.status === 'Ended' ? P('settings', btn('again', 'Ask again', '', '', c.name)) : P('settings', btn('end', 'End', '', 'btn--danger', i))) + '</div>');
      }), 'No builders yet. Find one and ask for access.');
    } else if (BK.tab === 'invites') {
      body = '<h4>Invitations to you</h4>' + ul(invites.map(function (v, i) { return row('<span class="avatar">' + initials(v.name) + '</span>', v.name, v.area + ', ' + v.text + ' ' + v.on + '.', '<div class="row wk-acts" data-perm="settings">' + btn('decline', 'Decline', '', '', i) + btn('accept', 'Accept', '', 'btn--primary', i) + '</div>'); }), 'No invitation is waiting.') +
        '<h4>Requests you sent</h4>' + ul(asked.map(function (v, i) { return row('<span class="avatar">' + initials(v.name) + '</span>', v.name, v.area + ', ' + v.on + '. Waiting for the builder.', '<div class="row wk-acts">' + tag('Waiting', 'amber') + P('settings', btn('withdraw', 'Withdraw', '', 'btn--ghost', i)) + '</div>'); }), 'No request is waiting.');
    } else {
      var q = BK.q.toLowerCase();
      body = search('q', BK.q, 'Search builders by name or locality') + ul(builders.filter(function (b) { return b.join(' ').toLowerCase().indexOf(q) >= 0; }).map(function (b) {
        var s = stateOf(b[0]);
        return row('<span class="avatar">' + initials(b[0]) + '</span>', b[0], b[1], s || P('settings', btn('request', 'Ask for access', '', '', b[0])));
      }), 'No builder matches that search. Try another name or locality.') + '<p class="note">Only builders who chose to be listed appear here.</p>';
    }
    return (can('settings') ? '' : note('Only an admin can change connections.')) +
      '<div class="card stack gap-md">' + tabs([['connected', 'Connected, ' + live], ['invites', 'Invitations, ' + invites.length], ['find', 'Find a builder']], BK.tab, 'Connection lists') + body + '</div>';
  }, {
    tab: function (i, t, draw) { BK.tab = i; draw(); },
    view: function (i) { var c = mine[i]; show(c.name, facts([['Locality', c.area], ['Contact', c.contact], ['Working together since', c.since], ['Status', c.status === 'Active' ? 'Connected' : c.status], ['Projects shared with you', c.status === 'Active' && projectsOf(c).length ? projectsOf(c).join(', ') : 'None']]), c.status === 'Active' && projectsOf(c).length ? [{ label: 'See units', run: function () { go('brokerbuilders'); } }] : []); },
    pause: function (i, t, draw) { ask('Pause ' + mine[i].name + '?', 'You stop seeing their stock and cannot register buyers until you resume.', 'Pause', function () { mine[i].status = 'Paused'; mine[i].by = 'you'; draw(); say(mine[i].name + ' paused.'); }); },
    resume: function (i, t, draw) { mine[i].status = 'Active'; mine[i].by = ''; draw(); say(mine[i].name + ' is connected again.'); },
    end: function (i, t, draw) { ask('End the connection with ' + mine[i].name + '?', 'Sharing stops at once. Buyers you already registered stay in your records.', 'End connection', function () { mine[i].status = 'Ended'; draw(); say('Connection with ' + mine[i].name + ' ended.'); }); },
    again: function (name) { askAccess(name); },
    request: function (name) { askAccess(name); },
    accept: function (i, t, draw) {
      var v = invites.splice(i, 1)[0];
      mine.push(bconn(v.name, v.area, [], 'December 2026', 'Not set', 'Active')); BK.tab = 'connected'; draw(); say(v.name + ' is connected. Projects appear once they share them.');
    },
    decline: function (i, t, draw) { ask('Decline ' + invites[i].name + '?', 'They are told you declined. You can ask them for access later.', 'Decline', function () { var v = invites.splice(i, 1)[0]; draw(); say('Declined ' + v.name + '.'); }); },
    withdraw: function (i, t, draw) { var v = asked.splice(i, 1)[0]; draw(); say('Request to ' + v.name + ' withdrawn.'); },
    find: function (i, t, draw) { BK.tab = 'find'; draw(); }
  }, bound(BK));

  /* the broker workspace does its work on its own pages: register, hold, brochures, disputes */
  /* Sunrise's projects follow its sharing switches */
  function projectsOf(c) { return c.name === OURS ? c.projects.filter(function (p) { return brokerSees(p); }) : c.projects; }
  function liveMine() { return mine.filter(function (c) { return c.status === 'Active' && projectsOf(c).length; }); }
  function projectChoices() { var o = []; liveMine().forEach(function (c) { projectsOf(c).forEach(function (p) { o.push([p, c.name]); }); }); return o; }
  function myRegs() { return regs.filter(function (r) { return r.broker === WSB; }); }
  function myHolds() { return holds.filter(function (h) { return h.broker === WSB; }); }
  function registerBuyer() { var c = projectChoices(); if (!c.length) return say('Connect with a builder first, in Connections.'); regForm(WSB, c); }
  /* the free units are the ones the Builders page lists */
  function freeUnits() {
    return $$('#bb-root tbody tr').map(function (r) { return Array.prototype.map.call(r.cells, function (c) { return c.textContent.trim(); }); })
      .filter(function (c) { return c.length === 7 && c[6] === 'Available' && !myHolds().some(function (h) { return h.unit === c[1] && (h.status === 'Pending' || h.status === 'Held'); }); });
  }
  function holdUnit() {
    var free = freeUnits(), buyers = myRegs().filter(function (r) { return r.status === 'Accepted' && r.stage !== 'Booked'; });
    if (!free.length) return say('No free unit is listed. Clear the unit filters in Builders, then try again.');
    if (!buyers.length) return say('Register a buyer first. The builder must accept them before a hold.');
    /* only offer units of builders who have accepted one of your buyers */
    free = free.filter(function (u) { return buyers.some(function (r) { return r.builder === u[0]; }) && (u[0] !== OURS || PROJECTS.some(function (x) { var s = u[1].indexOf(x.split(' ')[0]) === 0 && brokerSees(x); return s && s.hold; })); });
    var names = free.map(function (u) { return u[1] + ', ' + u[3] + ', ' + u[5] + ', ' + u[0]; }), who = buyers.map(function (r) { return r.buyer + ', ' + r.builder; });
    if (!free.length) return say('No free unit is listed from a builder who accepted your buyer.');
    form({ title: 'Ask to hold a unit', ok: 'Send request', note: 'The builder approves or declines. A hold ends by itself.',
      fields: [{ k: 'unit', type: 'select', label: 'Unit', options: names, wide: true }, { k: 'buyer', type: 'select', label: 'Buyer you registered', options: who, wide: true }, { k: 'hours', type: 'select', label: 'Hold for', options: ['24 hours', '48 hours', '72 hours'] }],
      run: function (v) {
        var u = free[names.indexOf(v.unit)], r = buyers[who.indexOf(v.buyer)];
        if (u[0] !== r.builder) return 'Choose a buyer registered with ' + u[0] + ', or register this buyer with them first.';
        holds.unshift({ unit: u[1], broker: WSB, builder: u[0], buyer: r.buyer, hours: v.hours, ends: dt(TODAY + parseInt(v.hours, 10) / 24) + ', 6 pm', status: 'Pending' });
        if (u[0] === OURS) netlog.unshift(['13 Dec, now', 'Unit hold request: ' + u[1], 'Received', WSB]);
        redrawAll(); say('Hold request sent for ' + u[1] + '.');
      } });
  }
  function raiseDispute() {
    var list = myRegs().filter(function (r) { return r.status === 'Rejected' || r.flag; });
    if (!list.length) return say('No registration is rejected or flagged. There is nothing to dispute.');
    disputeForm(list);
  }
  function actionBar(extra) {
    return '<div class="card"><div class="row">' + btn('bk-register', 'Register a buyer', 'plus', 'btn--primary') + btn('bk-hold', 'Ask to hold a unit', 'clock') + (extra || '') + btn('bk-dispute', 'Raise a dispute', 'alert') + '</div></div>';
  }
  function brochures() {
    var list = [];
    projectChoices().forEach(function (c) { if (c[1] !== OURS || brokerSees(c[0]).plans) list.push([c[0] + ' brochure.pdf', c[1] + ', 4.2 MB']); });
    return '<div class="card stack gap-md" id="bk-brochures"><div class="card-head"><h3>Brochures</h3></div>' + ul(list.map(function (f) { return row(tile('file'), f[0], f[1], '<div class="row wk-acts">' + btn('bk-media', 'View', 'eye', '', f[0]) + '</div>'); }), 'No builder is sharing files with you now.') + '</div>';
  }
  function holdsCard() {
    return flat('My hold requests', table(['Unit', 'Builder', 'Buyer', 'Ends', 'Status', ''], myHolds().map(function (h) {
      return tr(['<b>' + esc(h.unit) + '</b>', esc(h.builder), esc(h.buyer), esc(h.ends), tag(h.status === 'Pending' ? 'Waiting' : h.status, HTONE[h.status]), h.status === 'Held' || h.status === 'Pending' ? btn('bk-release', 'Withdraw', '', 'btn--ghost', holds.indexOf(h)) : '']);
    }), 'No hold requests yet.'));
  }
  function regsCards() {
    var t = flat('My registrations', table(['Buyer', 'Builder', 'Project', 'Protected until', 'Status', ''], myRegs().map(function (r) {
      var bad = r.status === 'Rejected' || r.flag, i = regs.indexOf(r);
      return tr(['<b>' + esc(r.buyer) + '</b><br><span class="muted">' + esc(r.phone) + ', ' + dt(r.on) + '</span>', esc(r.builder), esc(r.project), bad ? '<span class="muted">Not protected</span>' : until(r), tag(r.status, RTONE[r.status]) + (r.flag ? ' ' + tag('Flagged', 'red') : ''), '<div class="row wk-nowrap">' + btn('bk-view', 'View', '', 'btn--ghost', i) + (bad ? btn('bk-disputeone', 'Dispute', '', '', i) : '') + '</div>']);
    }), 'You have not registered a buyer yet.'));
    var dl = disputes.filter(function (x) { return x.broker === WSB; });
    return t + card('My disputes', ul(dl.map(function (q) { return row(tile('alert'), q.buyer + ', ' + q.builder, q.status === 'Open' ? q.text : q.result, tag(q.status, q.status === 'Open' ? 'amber' : 'green')); }), 'No disputes.'));
  }
  var BKACT = {
    'bk-register': registerBuyer, 'bk-hold': holdUnit, 'bk-dispute': raiseDispute,
    'bk-disputeone': function (i) { disputeForm([regs[i]]); },
    'bk-view': function (i) { var r = regs[i]; show(r.buyer, facts([['Phone', r.phone], ['Builder', r.builder], ['Project', r.project], ['Registered', dt(r.on)], ['Status', r.status], ['Stage', r.stage], ['Site visit', r.visit], ['Booking', r.booking], ['Protected until', r.status === 'Rejected' || r.flag ? 'Not protected' : until(r)], ['Reason', r.why || r.flag || 'None']])); },
    'bk-media': function (name) { show(name, '<div class="wk-doc">' + ico('file') + '<span>Preview of ' + esc(name) + '</span></div>' + note('Shared by the builder. It disappears when sharing stops.')); },
    'bk-release': function (i) { var h = holds[i]; ask('Withdraw the hold on ' + h.unit + '?', 'The builder is told and the unit is free for others.', 'Withdraw', function () { holds.splice(holds.indexOf(h), 1); redrawAll(); say('Hold withdrawn.'); }); },
    'bk-brochures': function () { go('brokerbuilders'); setTimeout(function () { var el = d.getElementById('bk-brochures'); if (el) el.scrollIntoView({ block: 'start' }); }, 60); }
  };
  var BKDRAW = {
    'broker': { home: function () {
      var w = myRegs().filter(function (r) { return r.status === 'Waiting'; }).length, h = myHolds().filter(function (x) { return x.status === 'Pending'; }).length;
      return '<div class="card stack gap-md"><div class="card-head"><h3>Work with your builders</h3><span class="muted">Waiting for builders: ' + w + ' registrations, ' + h + ' holds</span></div><div class="row">' + btn('bk-register', 'Register a buyer', 'plus', 'btn--primary') + btn('bk-hold', 'Ask to hold a unit', 'clock') + btn('bk-brochures', 'See brochures', 'file') + btn('bk-dispute', 'Raise a dispute', 'alert') + '</div></div>';
    } },
    'brokerbuilders': { top: function () { return actionBar(btn('bk-brochures', 'See brochures', 'file')); }, more: function () { return holdsCard() + brochures(); } },
    'brokerbuyers': { top: function () { return actionBar(); }, more: regsCards }
  };
  Object.keys(BKDRAW).forEach(function (name) {
    var sec = d.getElementById('v-' + name); if (!sec) return;
    var spots = $$('[data-bk]', sec);
    function draw() { spots.forEach(function (el) { el.innerHTML = BKDRAW[name][el.dataset.bk](); U.enhance(el); }); }
    spots.forEach(function (el) { U.own(el, function () { }, function () { }, function (t) { var f = BKACT[t.dataset.act]; if (f) f(t.dataset.i); }); });
    pages[name] = draw; draw();
  });

  /* the broker's way in: a menu item beside crm.js's broker links, and a button on the Builders page */
  function brokerLinks() {
    var box = d.querySelector('.rail--side .crm-broker');
    if (box && !box.querySelector('a[href="#brokerconnect"]')) {
      var after = box.querySelector('a[href="#brokerbuilders"]');
      if (after) after.insertAdjacentHTML('afterend', '<a href="#brokerconnect" data-tip="Connections">' + ico('briefcase').replace('class="ico"', 'class="ico ico--lg"') + '<span class="rail-text">Connections</span></a>');
    }
    var a = box && box.querySelector('a[href="#brokerconnect"]');
    if (a) { if (location.hash === '#brokerconnect') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  }
  var bbRow = d.querySelector('#v-brokerbuilders .app-bar .row');
  if (bbRow && !bbRow.querySelector('a[href="#brokerconnect"]')) bbRow.insertAdjacentHTML('beforeend', '<a class="btn btn--primary" href="#brokerconnect">' + ico('plus') + 'Find or manage builders</a>');
  window.addEventListener('hashchange', brokerLinks); brokerLinks();

  /* AI switched or role changed: draw the open page again */
  d.addEventListener('vb:ai', redrawAll);
  d.addEventListener('vb:role', redrawAll);

  window.vbWork = { P: P, can: can, aiOn: aiOn, meName: meName, form: form,show: show, table: table, tr: tr, n: n, tag: tag, btn: btn, link: link, facts: facts, card: card, flat: flat, tabs: tabs, chips: chips, pick: pick, search: search, initials: initials, person: person, row: row, tile: tile, ul: ul, aiCard: aiCard, lead: lead, dt: dt, days: days, dayNo: dayNo, money: money, csv: csv, page: page, pages: pages, go: go, bound: bound, redraw: redrawAll, setLead: setLead, info: info, ME: ME, TEAM: TEAM, PROJECTS: PROJECTS, TODAY: TODAY };
  require2();

  /* ================= 34, 35, 37 are below, inside their own function for clarity ================= */
  function require2() { }
})();

/* ================= team chat, people, expenses, support tickets, store ================= */
(function () {
  'use strict';
  var U = window.vbUI, W = window.vbWork;
  if (!W) return;
  var d = document, $ = U.$, $$ = U.$$, esc = U.esc, ico = U.ico, say = U.say, note = U.note, error = U.error, ask = U.ask, check = U.check;
  var form = W.form, show = W.show, table = W.table, tr = W.tr, n = W.n, tag = W.tag, btn = W.btn, link = W.link, facts = W.facts, card = W.card, tabs = W.tabs, chips = W.chips, pickS = W.pick, search = W.search, initials = W.initials, person = W.person, row = W.row, tile = W.tile, ul = W.ul, aiCard = W.aiCard, lead = W.lead, dt = W.dt, days = W.days, dayNo = W.dayNo, money = W.money, csv = W.csv, page = W.page, go = W.go, bound = W.bound, redraw = W.redraw, ME = W.ME, TEAM = W.TEAM, PROJECTS = W.PROJECTS, TODAY = W.TODAY;
  var P = W.P, can = W.can, aiOn = W.aiOn, meName = W.meName;
  function AI(feature, html) { return html.replace(/<(button|div|p|span) /, '<$1 data-ai="' + (feature || '') + '" '); }
  function av(name) { return '<span class="avatar">' + esc(initials(name)) + '</span>'; }
  function ibtn(act, i, icon, label) { return '<button type="button" class="icon-btn icon-btn--plain" data-act="' + act + '" data-i="' + esc(i) + '" aria-label="' + esc(label) + '">' + ico(icon) + '</button>'; }
  function lock(title, text, extra) { return '<div class="card"><div class="state">' + ico('lock') + '<b>' + title + '</b><p>' + text + '</p>' + extra + '</div></div>'; }
  function preview(name, icon) { return '<div class="wk-doc">' + ico(icon || 'file') + '<span>Preview of ' + esc(name) + '</span></div>'; }
  function timeline(list, iconFor) { return '<ol class="feed">' + list.slice().reverse().map(function (h) { return '<li><span class="feed-ico">' + ico(iconFor ? iconFor(h[1]) : 'clock') + '</span><div><b>' + esc(h[1]) + '</b><time>' + esc(h[0]) + '</time></div></li>'; }).join('') + '</ol>'; }
  function setSelect(box, name, value) { var el = $('[name="' + name + '"]', box); el.value = value; if (el.tagName === 'SELECT') el.dispatchEvent(new Event('change', { bubbles: true })); }

  /* ================= 34: team chat ================= */
  var CHAT = { on: true, retention: '1 year', atAll: 'Admins and team leaders', moderators: ['Ravi Kumar'], exportRole: false };
  var LEADS = [{ name: 'Meera Rao', stage: 'Visit done', tone: 'violet', budget: '₹1.2 Cr' }, { name: 'Priya Sharma', stage: 'Visit booked', tone: 'amber', budget: '₹85 L to 1 Cr' }, { name: 'Arjun Reddy', stage: 'Booked', tone: 'green', budget: '₹1.12 Cr' }, { name: 'Sana Joshi', stage: 'Negotiation', tone: 'orange', budget: '₹1.4 Cr' }, { name: 'Rahul Verma', stage: 'Contacted', tone: 'teal', budget: '₹90 L' }];
  var seq = 0;
  function msg(who, text, at, o) { return Object.assign({ id: ++seq, who: who, text: text, at: at, reacts: {}, edited: false, deleted: false, lead: '', file: '' }, o); }
  function room(id, kind, name, members, msgs, o) { return Object.assign({ id: id, kind: kind, name: name, members: members.map(function (m, i) { return { name: m, role: i ? 'Member' : 'Admin' }; }), msgs: msgs, unread: 0, priv: false, lead: '' }, o); }
  var rooms = [
    room('sky', 'channel', 'Skyline sales', TEAM, [msg('Sneha N.', 'Meera Rao liked A-1403 on yesterday’s visit. She wants the cost sheet today.', '9:52 am', { lead: 'Meera Rao' }), msg('Sanjay Rao', 'A-1403 is free. I can put it on hold for 24 hours if she is serious.', '9:55 am', { reacts: { '👍': ['Sneha N.'] } }), msg(ME, 'Yes, hold it. Sneha, send the cost sheet from the unit page.', '9:58 am'), msg('Priya M.', '@Ravi Kumar Priya Sharma is coming at 3:30 pm for Skyline A. Who is at the site?', '10:15 am'), msg('Sneha N.', '@all the new price list starts Monday. Please read it.', '10:40 am')], { unread: 2 }),
    room('gen', 'channel', 'General', TEAM, [msg('Priya M.', 'Lunch is in the meeting room at 1 pm.', 'Yesterday')]),
    room('site', 'channel', 'Site visits', TEAM, [msg('Sanjay Rao', 'Two walk-ins today for Green Meadows. Both want a second visit.', '11:05 am')], { unread: 1 }),
    room('wknd', 'group', 'Weekend open house', [ME, 'Priya M.', 'Sneha N.'], [msg('Priya M.', 'Snacks are ordered for Saturday.', 'Friday')]),
    room('sn', 'dm', 'Sneha N.', [ME, 'Sneha N.'], [msg('Sneha N.', 'Can you check my leave request?', '9:10 am')]),
    room('sj', 'dm', 'Sanjay Rao', [ME, 'Sanjay Rao'], [msg(ME, 'Please update the Lake Vista price list.', 'Yesterday')])
  ];
  var audit = ['8 Dec, 4:10 pm. Ravi Kumar set messages to be kept for 1 year.'];
  var C = { id: 'sky', q: '', text: '', file: '', progress: 0, lead: '', editing: 0, summary: '', divider: 2 };
  function cur() { return rooms.filter(function (r) { return r.id === C.id; })[0] || rooms[0]; }
  function canAll() { return CHAT.atAll !== 'Nobody'; }
  function fmt(text) { return esc(text).replace(/@(all|Ravi Kumar|Sneha N\.|Sanjay Rao|Priya M\.)/g, '<b class="wk-at">@$1</b>'); }
  function findLead(name) { return LEADS.filter(function (x) { return x.name === name; })[0]; }
  function leadCard(name) { var l = findLead(name); if (!l) return ''; return '<div class="wk-lead"><div class="grow"><b>' + esc(l.name) + '</b><span>' + tag(l.stage, l.tone) + ' ' + esc(l.budget) + '</span></div><a class="btn" href="#lead" data-lead="' + esc(l.name) + '">Open</a></div>'; }
  function small(act, text, id) { return btn(act, text, '', 'btn--ghost wk-small', id); }
  function bubble(m, mod) {
    var mine = m.who === ME, cls = 'bubble wk-msg' + (mine ? ' bubble--out' : '');
    if (m.deleted) return '<div class="' + cls + '"><p class="muted"><i>' + (m.deleted === 'mod' ? 'Message removed by a moderator' : 'Message deleted') + '</i></p><span class="by">' + esc(m.at) + '</span></div>';
    return '<div class="' + cls + '">' + (mine ? '' : '<b>' + esc(m.who) + '</b>') + '<p>' + fmt(m.text) + '</p>' + (m.file ? '<button type="button" class="btn" data-act="file" data-i="' + m.id + '">' + ico('file') + esc(m.file) + '</button>' : '') + leadCard(m.lead) +
      '<div class="row wk-react">' + Object.keys(m.reacts).map(function (e) { return '<button type="button" class="chip" data-act="react" data-i="' + m.id + ':' + e + '" aria-pressed="' + (m.reacts[e].indexOf(ME) >= 0) + '" title="' + esc(m.reacts[e].join(', ')) + '">' + e + ' ' + m.reacts[e].length + '</button>'; }).join('') +
      small('addreact', 'React', m.id) + small('task', 'Make task', m.id) + (mine ? small('edit', 'Edit', m.id) + small('del', 'Delete', m.id) : mod ? small('moddel', 'Remove', m.id) : '') + '</div>' +
      '<span class="by">' + (mine ? 'You, ' : '') + esc(m.at) + (m.edited ? ', edited' : '') + '</span></div>';
  }
  function findMsg(id) { var r = null; rooms.forEach(function (x) { x.msgs.forEach(function (m) { if (m.id === +id) r = m; }); }); return r; }
  function mentions() { var o = []; rooms.forEach(function (r) { r.msgs.forEach(function (m) { if (!m.deleted && /@(all|Ravi Kumar)/.test(m.text) && m.who !== ME) o.push([r, m]); }); }); return o; }
  function folder(r) { return '<a href="#chat" data-act="room" data-i="' + r.id + '" aria-current="' + (r.id === C.id) + '">' + (r.kind === 'dm' ? av(r.name) : ico(r.priv ? 'lock' : r.kind === 'group' ? 'users' : 'chat')) + esc(r.name) + (r.unread ? '<span class="count count--lime">' + r.unread + '</span>' : '') + '</a>'; }
  function mentionList() {
    var m = /(^|\s)@([\w .]{0,20})$/.exec(C.text); if (!m) return '';
    var q = m[2].toLowerCase(), names = cur().members.map(function (x) { return x.name; }).filter(function (x) { return x !== ME; });
    if (canAll()) names.unshift('all');
    names = names.filter(function (x) { return x.toLowerCase().indexOf(q) === 0; });
    return names.length ? '<div class="row" aria-label="People to mention">' + names.map(function (x) { return '<button type="button" class="chip" data-act="mention" data-i="' + esc(x) + '">@' + esc(x) + '</button>'; }).join('') + '</div>' : '';
  }
  page('chat', function () {
    if (!CHAT.on) return lock('Team chat is off', 'An admin switched it off for this workspace. Turn it on in chat settings.', '<a class="btn btn--primary" href="#chatset">Open chat settings</a>');
    var r = cur(), mod = CHAT.moderators.indexOf(ME) >= 0, waiting = mentions().length + rooms.reduce(function (a, x) { return a + x.unread; }, 0);
    var nav = '<nav class="card folders" aria-label="Channels and people"><a href="#chat" data-act="attention">' + ico('bell') + 'Mentions and unread' + (waiting ? '<span class="count count--lime">' + waiting + '</span>' : '') + '</a>' +
      [['channel', 'Channels'], ['group', 'Groups'], ['dm', 'Direct messages']].map(function (g) { return '<span class="grp">' + g[1] + '</span>' + rooms.filter(function (x) { return x.kind === g[0]; }).map(folder).join(''); }).join('') + '</nav>';
    var q = C.q.toLowerCase(), thread;
    if (q) {
      var hits = []; rooms.forEach(function (x) { x.msgs.forEach(function (m) { if (!m.deleted && (m.text + ' ' + m.who).toLowerCase().indexOf(q) >= 0) hits.push([x, m]); }); });
      thread = '<p class="muted">' + hits.length + ' messages match “' + esc(C.q) + '”</p>' + ul(hits.map(function (h) { return row(av(h[1].who), h[1].who + ' in ' + h[0].name, h[1].text, btn('jump', 'Open', '', '', h[0].id)); }), 'No message matches. Try another word.');
    } else {
      var at = r.msgs.length - C.divider;
      thread = r.msgs.map(function (m, i) { return (C.divider && i === at ? '<div class="wk-divider"><span>Unread</span></div>' : '') + bubble(m, mod); }).join('') || '<div class="state">' + ico('chat') + '<b>No messages yet</b><p>Write the first one.</p></div>';
    }
    var main = '<div class="card card--pad0 wk-chat"><div class="pane-head"><div><h4>' + esc(r.name) + '</h4><span class="muted xs">' + (r.kind === 'dm' ? 'Direct message' : r.members.length + ' people, ' + (r.priv ? 'private' : 'open') + ' ' + r.kind) + (r.lead ? ', about ' + esc(r.lead) : '') + '</span></div>' +
      '<div class="row wk-acts">' + AI('summary', btn('catch', 'Catch me up', 'bolt')) + AI('summary', btn('askai', 'Ask about a lead', 'help')) +(r.kind !== 'dm' ? btn('members', 'People', 'users') : '') + '</div></div>' +
      '<div class="wk-pad">' + search('q', C.q, 'Search all messages') + '</div>' +
      (C.summary ? '<div class="wk-pad" data-ai="summary">' + aiCard('Catch up on ' + r.name, C.summary + '<div class="row">' + btn('closesum', 'Close', '', 'btn--ghost') + '</div>', 'summary') + '</div>' : '') +
      '<div class="thread">' + thread + '</div>' +
      '<form class="composer" action="#">' + (C.editing ? '<div class="banner">Editing your message' + btn('canceledit', 'Cancel') + '</div>' : '') +
      (C.lead ? '<div class="row">' + leadCard(C.lead) + ibtn('droplead', 0, 'x', 'Remove lead card') + '</div>' : '') +
      (C.file ? '<div class="wk-file">' + tile('clip') + '<div class="grow"><b>' + esc(C.file) + '</b><div class="progress"><i style="width:' + C.progress + '%"></i></div><span class="muted xs">' + (C.progress < 100 ? 'Uploading ' + C.progress + '%' : 'Ready to send') + '</span></div>' + ibtn('dropfile', 0, 'x', 'Remove file') + '</div>' : '') +
      '<div data-mentions>' + mentionList() + '</div>' +
      '<textarea class="textarea" name="text" aria-label="Message to ' + esc(r.name) + '" placeholder="Write a message. Type @ to mention">' + esc(C.text) + '</textarea>' +
      '<input type="file" name="attach" class="visually-hidden" aria-label="Attach a file" tabindex="-1">' +
      '<div class="row">' + ibtn('attach', 0, 'clip', 'Attach a file') + btn('pickl', 'Mention a lead', 'user') + '<span class="end">' + btn('send', C.editing ? 'Save' : 'Send', 'send', 'btn--primary') + '</span></div></form></div>';
    setTimeout(function () { var th = $('#v-chat .thread'); if (!th || C.q) return; var mark = $('.wk-divider', th); th.scrollTop = mark ? mark.offsetTop - th.offsetTop : th.scrollHeight; }, 0);
    return '<div class="split split--left">' + nav + main + '</div>';
  }, {
    room: function (id, t, draw) { var r = rooms.filter(function (x) { return x.id === id; })[0]; C.id = id; C.divider = r.unread; r.unread = 0; C.summary = ''; C.editing = 0; C.text = ''; C.q = ''; draw(); },
    jump: function (id, t, draw) { C.id = id; C.q = ''; C.divider = 0; draw(); },
    attention: function () {
      var m = mentions(), un = rooms.filter(function (r) { return r.unread; });
      show('Mentions and unread', '<h4>Mentions of you</h4>' + ul(m.map(function (x) { return row(av(x[1].who), x[1].who + ' in ' + x[0].name, x[1].text); }), 'No mentions.') + '<h4>Unread</h4>' + ul(un.map(function (r) { return row(tile('chat'), r.name, r.unread + ' unread'); }), 'Nothing unread.'), un.length ? [{ label: 'Mark all read', run: function () { rooms.forEach(function (r) { r.unread = 0; }); C.divider = 0; redraw(); say('All marked read.'); } }] : []);
    },
    catch: function (i, t, draw) {
      var live = cur().msgs.filter(function (m) { return !m.deleted; });
      C.summary = live.length ? '<ul class="wk-list">' + live.slice(-3).map(function (m) { return '<li><b>' + esc(m.who) + ':</b> ' + esc(m.text.length > 90 ? m.text.slice(0, 88) + '…' : m.text) + '</li>'; }).join('') + '</ul><p class="note">The latest points from this chat only. Read the messages before you act.</p>' : '<p>Nothing to catch up on.</p>'; draw();
    },
    closesum: function (i, t, draw) { C.summary = ''; draw(); },
    askai: function () {
      form({ title: 'Ask about a lead', ok: 'Ask', note: 'The answer uses only records you can already see. Only you see it.', fields: [{ k: 'lead', type: 'select', label: 'Lead', options: LEADS.map(function (l) { return l.name; }), wide: true }, { k: 'q', label: 'Your question', ph: 'What is pending with this buyer?', wide: true }], run: function (v) {
        if (!v.q) return 'Type your question.';
        var l = findLead(v.lead);
        setTimeout(function () { show('About ' + l.name, '<p>' + esc(l.name) + ' is at ' + esc(l.stage) + ' with a budget of ' + esc(l.budget) + '. Last contact was on 12 Dec. A cost sheet is still to be sent.</p>' + facts([['Question', v.q]]) + note('An AI answer from the lead record. Check the lead before you reply to the buyer.'), [{ label: 'Open lead', run: function () { W.setLead(l.name); go('lead'); } }]); }, 0);
      } });
    },
    react: function (i, t, draw) { var p = i.split(':'), m = findMsg(p[0]), l = m.reacts[p[1]], at = l.indexOf(ME); if (at < 0) l.push(ME); else l.splice(at, 1); if (!l.length) delete m.reacts[p[1]]; draw(); },
    addreact: function (id) {
      form({ title: 'React', ok: 'Add reaction', fields: [{ k: 'e', type: 'select', label: 'Reaction', options: ['👍', '❤️', '🎉', '👀', '✅'], wide: true }], run: function (v) { var m = findMsg(id), l = m.reacts[v.e] = m.reacts[v.e] || []; if (l.indexOf(ME) < 0) l.push(ME); redraw(); } });
    },
    task: function (id) {
      var m = findMsg(id);
      form({ title: 'Make a task from this message', ok: 'Create task', note: aiOn() ? 'Suggested from the message. Change anything before you create it.' : 'Check the task, owner and date.',fields: [{ k: 'title', label: 'Task', value: m.text.replace(/@(all|Ravi Kumar|Sneha N\.|Sanjay Rao|Priya M\.)\s*/g, '').slice(0, 70), wide: true }, { k: 'who', type: 'select', label: 'Owner', options: TEAM, value: m.who === ME ? 'Sneha N.' : ME }, { k: 'due', type: 'select', label: 'Due', options: days(13, 30), value: '14 Dec' }], run: function (v) {
        if (!v.title) return 'Enter the task.';
        var tb = d.querySelector('#v-tasks tbody');
        if (tb && tb.firstElementChild) { var r = tb.firstElementChild.cloneNode(true), b = r.querySelector('b') || r.cells[0]; b.textContent = v.title; tb.insertBefore(r, tb.firstChild); }
        say('Task created for ' + v.who + ', due ' + v.due + '.');
      } });
    },
    edit: function (id, t, draw) { var m = findMsg(id); C.editing = m.id; C.text = m.text; draw(); var x = $('#v-chat textarea'); if (x) x.focus(); },
    canceledit: function (i, t, draw) { C.editing = 0; C.text = ''; draw(); },
    del: function (id, t, draw) { ask('Delete this message?', 'People will see “Message deleted” in its place.', 'Delete message', function () { findMsg(id).deleted = 'own'; draw(); }); },
    moddel: function (id, t, draw) { var m = findMsg(id); ask('Remove the message from ' + m.who + '?', 'You are removing someone else’s message. This is written to the audit log with your name.', 'Remove message', function () { m.deleted = 'mod'; audit.unshift('13 Dec, now. ' + ME + ' removed a message by ' + m.who + ' in ' + cur().name + '.'); draw(); say('Removed and logged.'); }); },
    mention: function (name, t, draw) { C.text = C.text.replace(/@([\w .]{0,20})$/, '@' + name + ' '); draw(); var x = $('#v-chat textarea'); x.focus(); x.setSelectionRange(x.value.length, x.value.length); },
    attach: function () { $('#v-chat input[type="file"]').click(); },
    dropfile: function (i, t, draw) { C.file = ''; draw(); },
    file: function (id) { var m = findMsg(id); show(m.file, preview(m.file) + facts([['Sent by', m.who], ['When', m.at]])); },
    pickl: function () { form({ title: 'Mention a lead', ok: 'Add card', fields: [{ k: 'lead', type: 'select', label: 'Lead', options: LEADS.map(function (l) { return l.name; }), wide: true }], run: function (v) { C.lead = v.lead; redraw(); } }); },
    droplead: function (i, t, draw) { C.lead = ''; draw(); },
    send: function (i, t, draw) {
      var text = C.text.trim(), r = cur();
      if (C.file && C.progress < 100) return say('Wait for the file to finish uploading.');
      if (!text && !C.file && !C.lead) return say('Type a message first.');
      if (/@all\b/.test(text) && !canAll()) return say('@all is switched off. Mention people by name.');
      if (C.editing) { var m = findMsg(C.editing); m.text = text || m.text; m.edited = true; C.editing = 0; }
      else r.msgs.push(msg(ME, text, 'just now', { file: C.file, lead: C.lead }));
      C.text = ''; C.file = ''; C.lead = ''; C.divider = 0; draw();
      var th = $('#v-chat .thread'); th.scrollTop = th.scrollHeight;
    },
    members: membersDialog,
    newdm: function () { newRoom('dm'); }, newgroup: function () { newRoom('group'); }, newchannel: function () { newRoom('channel'); }
  }, {
    input: function (el, draw) {
      if (el.name === 'text') { C.text = el.value; $('#v-chat [data-mentions]').innerHTML = mentionList(); }
      else if (el.name === 'q') { C.q = el.value; var s = el.selectionStart; draw(); var x = $('#v-chat [name="q"]'); x.focus(); x.setSelectionRange(s, s); }
    },
    change: function (el, draw) {
      if (el.type !== 'file' || !el.files[0]) return;
      var bad = window.vbBadFile(el.files[0], '', 25);
      if (bad) { el.value = ''; say(bad); return; }
      C.file = el.files[0].name; C.progress = 0; draw();
      var step = setInterval(function () { C.progress = Math.min(100, C.progress + 25); draw(); if (C.progress >= 100 || !C.file) clearInterval(step); }, 250);
    }
  });
  function membersDialog() {
    var r = cur();
    show('People in ' + r.name, ul(r.members.map(function (m, i) {
      return row(av(m.name), m.name, m.role, m.name === ME ? tag('You', 'line') : '<div class="row wk-acts"><button type="button" class="btn" data-role="' + i + '">' + (m.role === 'Admin' ? 'Make member' : 'Make admin') + '</button><button type="button" class="btn btn--ghost" data-remove="' + i + '">Remove</button></div>');
    })) + note('A removed person cannot see new messages.'), [{ label: 'Add people', run: function () {
      var rest = TEAM.filter(function (x) { return !r.members.some(function (m) { return m.name === x; }); });
      if (!rest.length) return say('Everyone on your team is already here.');
      form({ title: 'Add people to ' + r.name, ok: 'Add', fields: [{ k: 'who', type: 'checks', label: 'People', options: rest }], run: function (v) { if (!v.who.length) return 'Choose at least one person.'; v.who.forEach(function (x) { r.members.push({ name: x, role: 'Member' }); }); redraw(); say('Added.'); } });
    } }]);
  }
  W.info.addEventListener('click', function (e) {
    var a = e.target.closest('[data-role]'), b = e.target.closest('[data-remove]'); if (!a && !b) return;
    var r = cur();
    if (a) { var m = r.members[a.dataset.role]; m.role = m.role === 'Admin' ? 'Member' : 'Admin'; say(m.name + ' is now ' + m.role.toLowerCase() + '.'); }
    else { var x = r.members.splice(+b.dataset.remove, 1)[0]; say(x.name + ' removed. They cannot see new messages.'); }
    redraw(); membersDialog();
  });
  function newRoom(kind) {
    if (!CHAT.on) return say('Team chat is off. Turn it on in chat settings.');
    var others = TEAM.filter(function (x) { return x !== ME; });
    var fields = kind === 'dm' ? [{ k: 'who', type: 'select', label: 'Person', options: others, wide: true }]
      : [{ k: 'name', label: kind === 'group' ? 'Group name' : 'Channel name', wide: true }].concat(kind === 'channel' ? [{ k: 'vis', type: 'select', label: 'Who can join', options: ['Open to the team', 'Private, invited people only'] }, { k: 'lead', type: 'select', label: 'Linked lead (optional)', options: ['None'].concat(LEADS.map(function (l) { return l.name; })) }] : []).concat([{ k: 'who', type: 'checks', label: 'Members', options: others }]);
    form({ title: kind === 'dm' ? 'New message' : kind === 'group' ? 'New group' : 'New channel', ok: kind === 'dm' ? 'Start chat' : 'Create', fields: fields, run: function (v) {
      if (kind === 'dm') { var ex = rooms.filter(function (r) { return r.kind === 'dm' && r.name === v.who; })[0]; if (!ex) rooms.push(ex = room('r' + rooms.length, 'dm', v.who, [ME, v.who], [])); C.id = ex.id; C.divider = 0; redraw(); return; }
      if (!v.name) return 'Enter a name.';
      if (rooms.some(function (r) { return r.name.toLowerCase() === v.name.toLowerCase(); })) return 'That name is taken. Try another.';
      if (!v.who.length) return 'Choose at least one member.';
      var r = room('r' + rooms.length, kind, v.name, [ME].concat(v.who), [], { priv: /Private/.test(v.vis || '') || kind === 'group', lead: v.lead && v.lead !== 'None' ? v.lead : '' });
      rooms.push(r); C.id = r.id; C.divider = 0; redraw(); say(v.name + ' created.');
    } });
  }
  page('chatset', function () {
    return '<div class="grid-2">' + card('Team chat', '<ul class="rows">' + row('', 'Team chat for this workspace', 'Off hides chat for everyone. Messages are kept.', U.toggle('on', CHAT.on, 'Team chat for this workspace')) + '</ul><div class="form-grid"><div class="field"><span class="label">Keep messages for</span>' + pickS('retention', ['90 days', '1 year', '3 years', 'Always'], CHAT.retention, 'Keep messages for') + '<span class="help">Older messages are removed.</span></div><div class="field"><span class="label">Who may use @all</span>' + pickS('atAll', ['Everyone', 'Admins and team leaders', 'Nobody'], CHAT.atAll, 'Who may use @all') + '</div></div>') +
      card('Moderators', '<p class="muted">Moderators can remove anyone’s message. Each removal is logged.</p><div class="stack">' + TEAM.map(function (t) { return check('mod:' + t, CHAT.moderators.indexOf(t) >= 0, esc(t)); }).join('') + '</div>') +
      card('Export messages', note('Needs the chat.export permission. The built-in Admin role never has it. The owner gives it to a role.', true) + check('exportRole', CHAT.exportRole, 'Preview as a person who has chat.export') + '<div class="row">' + P('export', btn('export', 'Export messages', 'download', '', undefined, !CHAT.exportRole)) + '</div><p class="note">Every export is written to the audit log.</p>') +
      card('Chat audit log', '<ul class="wk-list">' + audit.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>') + '</div>';
  }, {
    save: function () { audit.unshift('13 Dec, now. ' + ME + ' saved the chat settings.'); redraw(); say('Chat settings saved.'); },
    export: function () { var rows = [['Chat', 'From', 'When', 'Message']]; rooms.forEach(function (r) { r.msgs.forEach(function (m) { if (!m.deleted) rows.push([r.name, m.who, m.at, m.text]); }); }); csv('team-chat.csv', rows); audit.unshift('13 Dec, now. ' + ME + ' exported ' + (rows.length - 1) + ' messages.'); redraw(); }
  }, { change: function (el, draw) { if (/^mod:/.test(el.name)) { var t = el.name.slice(4), at = CHAT.moderators.indexOf(t); if (el.checked && at < 0) CHAT.moderators.push(t); else if (!el.checked && at >= 0) CHAT.moderators.splice(at, 1); } else if (el.name) CHAT[el.name] = el.type === 'checkbox' ? el.checked : el.value; setTimeout(draw, 0); } });

  /* ================= 35: people ================= */
  var departments = [{ name: 'Sales', head: 'Ravi Kumar' }, { name: 'Pre-sales', head: 'Sneha N.' }, { name: 'Marketing', head: 'Nisha Varma' }, { name: 'Accounts', head: 'Suresh Babu' }];
  var ROLE_NAMES = ['Agent', 'Team leader', 'Workspace admin'];
  /* workspace sign-ins that have no employee record yet */
  var spare = [{ name: 'Farah Ali', email: 'farah@sunrise.example', role: 'Team leader' }, { name: 'Vikram Das', email: 'vikram@sunrise.example', role: 'Agent' }];
  function mailOf(name) { return name.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '') + '@sunrise.example'; }
  function emp(name, dept, title, mgr, from, member, o) {
    return Object.assign({ name: name, dept: dept, title: title, manager: mgr, member: member, state: 'Working', email: mailOf(name), role: member ? 'Agent' : '', invited: false, emergency: '',phone: '98480 ' + (10000 + name.length * 731), history: [{ from: from, dept: dept, title: title, manager: mgr }], docs: [['Offer letter.pdf', from, '120 KB'], ['ID proof.jpg', from, '340 KB']], join: [['Sign the offer letter', 'HR', true], ['Collect ID and bank proof', 'HR', true], ['Create workspace sign-in', 'Admin', member], ['Product and project training', 'Manager', true]], leave: [['Hand over open leads and tasks', 'Manager', false], ['Return laptop and phone', 'HR', false], ['Settle pending expense claims', 'Accounts', false], ['Disable workspace sign-in', 'Admin', false]], open: { leads: 0, tasks: 0 } }, o);
  }
  var emps = [emp('Ravi Kumar', 'Sales', 'Sales head', '', '1 Apr 2024', true, { open: { leads: 42, tasks: 7 } }), emp('Sneha N.', 'Pre-sales', 'Team leader', 'Ravi Kumar', '10 Jun 2025', true, { open: { leads: 31, tasks: 5 } }), emp('Sanjay Rao', 'Sales', 'Sales executive', 'Ravi Kumar', '2 Feb 2026', true, { open: { leads: 24, tasks: 4 } }), emp('Priya M.', 'Pre-sales', 'Tele-caller', 'Sneha N.', '1 Dec 2026', true, { open: { leads: 12, tasks: 3 } }), emp('Nisha Varma', 'Marketing', 'Marketing lead', 'Ravi Kumar', '15 Jan 2025', false), emp('Suresh Babu', 'Accounts', 'Accountant', 'Ravi Kumar', '3 Aug 2024', false)];
  emps[2].history = [{ from: '1 Oct 2026', dept: 'Sales', title: 'Sales executive', manager: 'Ravi Kumar' }, { from: '2 Feb 2026', dept: 'Pre-sales', title: 'Tele-caller', manager: 'Sneha N.' }];
  emps[3].join[3][2] = false;
  emps[0].role = 'Workspace admin'; emps[1].role = 'Team leader';
  var H = { tab: 'directory', q: '', dept: 'All departments', sel: 2, etab: 'record', as: 'HR role' };
  function empList() { var q = H.q.toLowerCase(); return emps.map(function (e, i) { return [e, i]; }).filter(function (x) { return (H.dept === 'All departments' || x[0].dept === H.dept) && (x[0].name + x[0].title).toLowerCase().indexOf(q) >= 0; }); }
  function names() { return emps.map(function (e) { return e.name; }); }
  function deptNames() { return departments.map(function (x) { return x.name; }); }
  /* show or hide form fields by name (the sign-in fields depend on a choice above them) */
  function fieldsShown(map) {
    var f = d.getElementById('wk-form');
    Object.keys(map).forEach(function (k) { var e = $('[name="' + k + '"]', f), box = e && e.closest('.field'); if (box) box.hidden = !map[k]; });
  }
  function badEmail(mail, me) {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return 'Enter a full email address, such as name@company.com.';
    var other = emps.filter(function (x) { return x !== me && (x.member || x.invited) && x.email.toLowerCase() === mail.toLowerCase(); })[0];
    return other ? other.name + ' already signs in with that email. Use another.' : '';
  }
  function empForm() {
    form({ title: 'Add an employee', ok: 'Add employee', fields: [{ k: 'name', label: 'Full name' }, { k: 'phone', label: 'Phone' }, { k: 'dept', type: 'select', label: 'Department', options: deptNames() }, { k: 'title', label: 'Job title' }, { k: 'manager', type: 'select', label: 'Manager', options: names() }, { k: 'from', type: 'select', label: 'Joining date', options: days(1, 60), value: '14 Dec' }, { k: 'member', type: 'check', label: 'Also a workspace member (send a sign-in invite)', value: false }, { k: 'email', label: 'Work email', ph: 'name@company.com', help: 'The invite goes here. They choose their own password.' }, { k: 'role', type: 'select', label: 'Role', options: ROLE_NAMES, value: 'Agent' }],
      change: function (el, v) { fieldsShown({ email: v.member, role: v.member }); },
      run: function (v) {
        if (!v.name) return 'Enter the name.'; if (!v.title) return 'Enter the job title.';
        if (v.member) { var bad = badEmail(v.email); if (bad) return bad; }
        var e = emp(v.name, v.dept, v.title, v.manager, v.from, false, { docs: [], join: [['Sign the offer letter', 'HR', false], ['Collect ID and bank proof', 'HR', false], ['Create workspace sign-in', 'Admin', false], ['Product and project training', 'Manager', false]] });
        e.email = v.member ? v.email : '';
        if (v.member) { e.invited = true; e.role = v.role; }
        e.phone = v.phone || 'Not given'; emps.push(e); H.sel = emps.length - 1; H.etab = 'record'; say(v.member ? v.name + ' added. Sign-in invite added for ' + v.email + '.' : v.name + ' added.'); go('employee');
      } });
    fieldsShown({ email: false, role: false });
  }
  function editForm(e) {
    form({ title: 'Edit ' + e.name, ok: 'Save details', note: 'Department, job title and manager are changed with Change assignment, so the history is kept.',
      fields: [{ k: 'name', label: 'Full name', value: e.name }, { k: 'phone', label: 'Phone', value: e.phone }, { k: 'email', label: 'Work email', value: e.email, help: e.member || e.invited ? 'This is also the sign-in email.' : '' }, { k: 'emergency', label: 'Emergency contact', value: e.emergency, ph: 'Name and phone' }],
      run: function (v) {
        if (!v.name) return 'Enter the name.';
        if (!v.phone) return 'Enter the phone number.';
        if (emps.some(function (x) { return x !== e && x.name.toLowerCase() === v.name.toLowerCase(); })) return 'Another record has this name. Add an initial to tell them apart.';
        if (v.email || e.member || e.invited) { var bad = badEmail(v.email, e); if (bad) return bad; }
        if (v.name !== e.name) { emps.forEach(function (x) { if (x.manager === e.name) x.manager = v.name; }); departments.forEach(function (x) { if (x.head === e.name) x.head = v.name; }); }
        e.name = v.name; e.phone = v.phone; e.email = v.email; e.emergency = v.emergency; redraw(); say('Details saved.');
      } });
  }
  function linkForm(e) {
    var free = spare.map(function (s) { return s.name + ', ' + s.email; });
    form({ title: 'Link a sign-in for ' + e.name, ok: 'Link sign-in',
      fields: [{ k: 'how', type: 'select', label: 'How', options: ['Send a sign-in invite'].concat(free.length ? ['Link a member who already signs in'] : []), wide: true }, { k: 'email', label: 'Work email', value: e.email, ph: 'name@company.com', help: 'The invite goes here. They choose their own password.' }, { k: 'role', type: 'select', label: 'Role', options: ROLE_NAMES, value: 'Agent' }].concat(free.length ? [{ k: 'who', type: 'select', label: 'Workspace member', options: free, wide: true }] : []),
      change: function (el, v) { var old = v.how !== 'Send a sign-in invite'; fieldsShown({ email: !old, role: !old, who: old }); },
      run: function (v) {
        if (v.how === 'Send a sign-in invite') {
          var bad = badEmail(v.email, e); if (bad) return bad;
          e.email = v.email; e.role = v.role; e.invited = true; e.member = false; say('Invite added for ' + v.email + '.');
        } else {
          var s = spare.splice(free.indexOf(v.who), 1)[0]; e.email = s.email; e.role = s.role; e.member = true; e.invited = false; e.join[2][2] = true; say(e.name + ' is linked to ' + s.email + '.');
        }
        redraw();
      } });
    fieldsShown({ who: false });
  }
  function unlink(e) {
    ask((e.invited ? 'Cancel the invite for ' : 'Unlink the sign-in of ') + e.name + '?', e.invited ? 'The invite link stops working.' : 'They can no longer open the workspace from this record. The employee record stays.', e.invited ? 'Cancel invite' : 'Unlink', function () {
      if (e.member) spare.push({ name: e.name, email: e.email, role: e.role });
      e.member = false; e.invited = false; e.role = ''; e.join[2][2] = false; redraw(); say(e.name + ' has no sign-in now.');
    });
  }
  function signIn(e) { return e.member ? e.email + ', ' + e.role : e.invited ? 'Invite sent to ' + e.email + ', ' + e.role : 'No workspace sign-in'; }
  function deptForm(i) {
    var x = i === undefined ? { name: '', head: ME } : departments[i];
    form({ title: i === undefined ? 'Add a department' : 'Edit department', ok: 'Save', fields: [{ k: 'name', label: 'Name', value: x.name }, { k: 'head', type: 'select', label: 'Head', options: names(), value: x.head }], run: function (v) {
      if (!v.name) return 'Enter the department name.';
      if (i === undefined) departments.push(v); else { emps.forEach(function (e) { if (e.dept === x.name) e.dept = v.name; }); Object.assign(x, v); }
      redraw(); say('Department saved.');
    } });
  }
  function kpi(label, v, foot) { return '<div class="card kpi"><div class="kpi-top"><span>' + label + '</span></div><div class="kpi-val">' + v + '</div><div class="kpi-foot">' + foot + '</div></div>'; }
  page('hr', function () {
    var body, working = emps.filter(function (e) { return e.state !== 'Left'; });
    var t = tabs([['directory', 'Directory'], ['departments', 'Departments'], ['checklists', 'Checklists']], H.tab, 'People sections');
    if (H.tab === 'directory') {
      var list = empList();
      body = '<div class="toolbar">' + search('q', H.q, 'Search people') + pickS('dept', ['All departments'].concat(deptNames()), H.dept, 'Department') + '</div>' +
        table(['Name', 'Department', 'Job title', 'Manager', 'Sign-in', 'Status'], list.map(function (x) { var e = x[0]; return tr(['<div class="person">' + av(e.name) + '<div><b>' + link('open', e.name, x[1]) + '</b><span>' + esc(e.phone) + '</span></div></div>', esc(e.dept), esc(e.title), esc(e.manager || 'None'), tag(e.member ? 'Member' : e.invited ? 'Invited' : 'No sign-in', e.member ? 'blue' : e.invited ? 'amber' : 'line'), tag(e.state, e.state === 'Working' ? 'green' : 'amber')]); }), 'No one matches.') + '<div class="table-foot"><span>Showing ' + list.length + ' of ' + emps.length + ' people</span></div>';
    } else if (H.tab === 'departments') body = '<div class="wk-pad stack gap-md">' + ul(departments.map(function (x, i) { var c = working.filter(function (e) { return e.dept === x.name; }).length; return row(tile('users'), x.name, 'Head: ' + x.head + ', ' + c + (c === 1 ? ' person' : ' people'), P('settings', btn('editdept', 'Edit', '', '', i))); })) + '<div class="row">' + P('settings', btn('adddept', 'Add department', 'plus', 'btn--primary')) + '</div></div>';
    else body = '<div class="wk-pad">' + ul(emps.map(function (e, i) { var leaving = e.state !== 'Working', l = leaving ? e.leave : e.join, done = l.filter(function (c) { return c[2]; }).length; return row(av(e.name), e.name, (leaving ? 'Leaving' : 'Joining') + ' checklist, ' + done + ' of ' + l.length + ' done', '<div class="row wk-acts">' + tag(done === l.length ? 'Done' : 'Open', done === l.length ? 'green' : 'amber') + btn('check', 'View', '', '', i) + '</div>'); })) + '</div>';
    return '<div class="grid-4">' + kpi('People', working.length, 'working now') + kpi('Departments', departments.length, 'teams') + kpi('Joined', 1, 'this month') + kpi('With sign-in', working.filter(function (e) { return e.member; }).length, 'of ' + working.length) + '</div>' +
      '<div class="t-gap">' + note('HR screens need HR permissions. The built-in Admin role does not have them. The owner creates an HR role.') + '</div><div class="card card--pad0 t-gap"><div class="wk-pad">' + t + '</div>' + body + '</div>';
  }, {
    tab: function (i, t, draw) { H.tab = i; draw(); },
    open: function (i) { H.sel = +i; H.etab = 'record'; go('employee'); },
    check: function (i) { H.sel = +i; H.etab = 'checklist'; go('employee'); },
    addemp: empForm, adddept: function () { deptForm(); }, editdept: deptForm,
    export: function () { csv('people.csv', [['Name', 'Department', 'Job title', 'Manager', 'Phone', 'Sign-in', 'Status']].concat(empList().map(function (x) { var e = x[0]; return [e.name, e.dept, e.title, e.manager, e.phone, e.member ? 'Yes' : 'No', e.state]; }))); }
  }, bound(H));

  function leaveFlow(e) {
    var others = emps.filter(function (x) { return x !== e && x.member && x.state === 'Working'; }).map(function (x) { return x.name; });
    form({ title: e.name + ' is leaving', ok: 'Continue', fields: [{ type: 'html', html: facts([['Open leads', String(e.open.leads)], ['Open tasks', String(e.open.tasks)]]) }, { k: 'leads', type: 'select', label: 'Who takes the open leads', options: ['Choose a person'].concat(others) }, { k: 'tasks', type: 'select', label: 'Who takes the open tasks', options: ['Choose a person'].concat(others) }, { k: 'last', type: 'select', label: 'Last working day', options: days(13, 75), value: '31 Dec' }], run: function (v) {
      if (v.leads === 'Choose a person' || v.tasks === 'Choose a person') return 'Choose who takes over the leads and the tasks.';
      setTimeout(function () {
        ask('Hand over and disable ' + e.name + '?', e.open.leads + ' leads go to ' + v.leads + ' and ' + e.open.tasks + ' tasks go to ' + v.tasks + '. Their sign-in is disabled. Past records keep their name.', 'Confirm leaving', function () {
          var a = emps.filter(function (x) { return x.name === v.leads; })[0], b = emps.filter(function (x) { return x.name === v.tasks; })[0];
          a.open.leads += e.open.leads; b.open.tasks += e.open.tasks; e.open = { leads: 0, tasks: 0 }; e.state = 'Leaving'; e.member = false; e.invited = false; e.leave[0][2] = true; e.leave[3][2] = true; e.lastDay = v.last; H.etab = 'checklist'; redraw(); say('Work handed over. Sign-in disabled.');
        });
      }, 0);
    } });
  }
  page('employee', function () {
    var e = emps[H.sel], body;
    /* an agent sees only their own documents */
    var own = e.name === 'Sanjay Rao', mayDocs = can('team') ? H.as === 'HR role' : own;
    if (H.etab === 'record') body = card('Assignment history', table(['From', 'Department', 'Job title', 'Manager'], e.history.map(function (h) { return tr([h.from, esc(h.dept), esc(h.title), esc(h.manager || 'None')]); })) + '<div class="row">' + P('settings', btn('assign', 'Change assignment', 'edit')) + '</div>');
    else if (H.etab === 'docs') body = card('Documents', (can('team') ? '<div class="row"><span class="muted">Preview as</span>' + pickS('as', ['HR role', 'Agent'], H.as, 'Preview as') + '</div>' : '') + (mayDocs ? ul(e.docs.map(function (f, j) { return row(tile('file'), f[0], 'Added ' + f[1] + ', ' + f[2], btn('doc', 'View', 'eye', '', j)); }), 'No documents yet.') + '<div class="row">' + P('settings', btn('adddoc', 'Upload document', 'upload', 'btn--primary')) + '</div>' :'<div class="state">' + ico('lock') + '<b>You cannot see these documents</b><p>Only people with HR document access can. Ask the workspace owner.</p></div>'));
    else {
      var list = function (title, l, key) { return card(title, '<ul class="rows">' + l.map(function (c, j) { return '<li><div class="grow">' + check(key + ':' + j, c[2], esc(c[0])) + '</div>' + tag(c[1], 'line') + '</li>'; }).join('') + '</ul><div class="row">' + P('settings', btn('additem', 'Add item', 'plus', '', key)) + '</div>'); };
      body = '<div class="grid-2">' + list('Joining checklist', e.join, 'join') + list('Leaving checklist', e.leave, 'leave') + '</div>';
    }
    var w = e.state === 'Working';
    var signActs = !w ? '' : e.member ? (e.name !== ME ? btn('unlink', 'Unlink sign-in', '', 'btn--ghost') : '') : e.invited ? btn('resend', 'Send invite again', 'send') + btn('unlink', 'Cancel invite', '', 'btn--ghost') : btn('linkin', 'Link a sign-in', 'key');
    return '<div class="card stack gap-md"><div class="row row--between">' + person(e.name, e.title + ', ' + e.dept) + '<div class="row wk-acts">' + tag(e.state, w ? 'green' : 'amber') + P('settings', btn('edit', 'Edit details', 'edit')) + (w && e.member && e.name !== ME ? P('settings', btn('leaving', 'Start leaving', 'logout', 'btn--danger')) : '') + '</div></div>' +
      facts([['Phone', e.phone], ['Work email', e.email || 'Not given'], ['Emergency contact', e.emergency || 'Not given'], ['Manager', e.manager || 'None'], ['Sign-in', signIn(e)], ['Open work', e.open.leads + ' leads, ' + e.open.tasks + ' tasks']].concat(e.lastDay ? [['Last working day', e.lastDay]] : [])) + (signActs ? '<div class="row" data-perm="settings">' + signActs + '</div>' : '') +tabs([['record', 'Record'], ['docs', 'Documents'], ['checklist', 'Checklists']], H.etab, 'Employee sections') + '</div><div class="t-gap">' + body + '</div>';
  }, {
    tab: function (i, t, draw) { H.etab = i; draw(); },
    leaving: function () { leaveFlow(emps[H.sel]); },
    edit: function () { editForm(emps[H.sel]); },
    linkin: function () { linkForm(emps[H.sel]); },
    unlink: function () { unlink(emps[H.sel]); },
    resend: function () { say('Invite sent again to ' + emps[H.sel].email + '.'); },
    assign: function () {
      var e = emps[H.sel];
      form({ title: 'Change assignment', ok: 'Save', note: 'The old assignment stays in the history.', fields: [{ k: 'dept', type: 'select', label: 'Department', options: deptNames(), value: e.dept }, { k: 'title', label: 'Job title', value: e.title }, { k: 'manager', type: 'select', label: 'Manager', options: ['None'].concat(names().filter(function (x) { return x !== e.name; })), value: e.manager || 'None' }, { k: 'from', type: 'select', label: 'Effective from', options: days(1, 60), value: '14 Dec' }], run: function (v) {
        if (!v.title) return 'Enter the job title.';
        v.manager = v.manager === 'None' ? '' : v.manager; e.history.unshift(v); e.dept = v.dept; e.title = v.title; e.manager = v.manager; redraw(); say('Assignment saved.');
      } });
    },
    doc: function (j) { var f = emps[H.sel].docs[j]; show(f[0], preview(f[0]) + facts([['Added', f[1]], ['Size', f[2]]])); },
    adddoc: function () { form({ title: 'Upload a document', ok: 'Upload', fields: [{ k: 'file', type: 'file', label: 'File', accept: '.pdf,image/*', help: 'PDF or photo' }], run: function (v) { if (!v.file) return 'Choose a file first.'; emps[H.sel].docs.push([v.file, '13 Dec', 'just added']); redraw(); say('Document added.'); } }); },
    additem: function (key) { form({ title: 'Add a checklist item', ok: 'Add', fields: [{ k: 'item', label: 'Item' }, { k: 'who', type: 'select', label: 'Owner', options: ['HR', 'Admin', 'Manager', 'Accounts'] }], run: function (v) { if (!v.item) return 'Enter the item.'; emps[H.sel][key].push([v.item, v.who, false]); redraw(); } }); }
  }, { change: function (el, draw) { var m = /^(join|leave):(\d+)$/.exec(el.name || ''); if (m) emps[H.sel][m[1]][m[2]][2] = el.checked; else if (el.name === 'as') H.as = el.value; setTimeout(draw, 0); } });
  page('orgchart', function () {
    function node(e, depth) {
      var kids = depth > 6 ? [] : emps.filter(function (x) { return x.manager === e.name && x.state !== 'Left'; });
      return '<li><button type="button" class="wk-node" data-act="open" data-i="' + emps.indexOf(e) + '">' + av(e.name) + '<span><b>' + esc(e.name) + '</b><span>' + esc(e.title) + ', ' + esc(e.dept) + '</span></span></button>' + (kids.length ? '<ul>' + kids.map(function (k) { return node(k, depth + 1); }).join('') + '</ul>' : '') + '</li>';
    }
    return '<div class="card"><ul class="wk-org">' + emps.filter(function (e) { return !e.manager; }).map(function (e) { return node(e, 0); }).join('') + '</ul></div>';
  }, { open: function (i) { H.sel = +i; H.etab = 'record'; go('employee'); } });

  /* ================= 35: expenses ================= */
  var cats = [{ name: 'Travel', active: true }, { name: 'Fuel', active: true }, { name: 'Marketing print', active: true }, { name: 'Site hospitality', active: true }, { name: 'Phone and internet', active: true }];
  var tiers = [{ from: 0, to: 2000, who: 'Team leader' }, { from: 2001, to: 10000, who: 'Sales head' }, { from: 10001, to: 100000, who: 'Owner' }];
  function claim(id, date, what, who, project, cat, amount, file, status, o) { return Object.assign({ id: id, date: date, what: what, who: who, project: project, cat: cat, amount: amount, file: file, status: status, vendor: '', history: [date + ', submitted by ' + who], comments: [], ref: '', reversed: false, flag: '' }, o); }
  var claims = [
    claim('EX-214', '12 Dec', 'Cab for buyer site visit', 'Ravi Kumar', 'Skyline Towers', 'Travel', 640, 'cab-1212.pdf', 'Submitted'),
    claim('EX-213', '11 Dec', 'Dinner with buyers after visit', 'Sanjay Rao', 'Skyline Towers', 'Site hospitality', 7800, 'dinner.jpg', 'Submitted', { flag: 'This is 3 times the usual hospitality claim, and it has no list of guests.' }),
    claim('EX-212', '10 Dec', 'Printed brochures, 200 copies', 'Sneha N.', 'Lake Vista', 'Marketing print', 8400, 'print-inv.pdf', 'Approved', { history: ['10 Dec, submitted by Sneha N.', '11 Dec, approved by Ravi Kumar (Sales head)'] }),
    claim('EX-209', '8 Dec', 'Fuel, site visits for the week', 'Sanjay Rao', 'Green Meadows', 'Fuel', 2150, 'fuel-0812.jpg', 'Approved'),
    claim('EX-207', '6 Dec', 'Snacks for weekend open house', 'Priya M.', 'Skyline Towers', 'Site hospitality', 3200, 'snacks.jpg', 'Reimbursed', { ref: 'UTR 4471, 9 Dec' }),
    claim('EX-204', '3 Dec', 'Standee for site office', 'Ravi Kumar', 'Lake Vista', 'Marketing print', 4750, 'standee.pdf', 'Reimbursed', { ref: 'UTR 4402, 7 Dec' }),
    claim('EX-202', '1 Dec', 'Mobile recharge', 'Sneha N.', 'All projects', 'Phone and internet', 599, '', 'Sent back', { history: ['1 Dec, submitted by Sneha N.', '2 Dec, sent back by Ravi Kumar: add the receipt'] }),
    claim('EX-188', '24 Nov', 'Auto fare to bank with buyer', 'Priya M.', 'Green Meadows', 'Travel', 280, 'auto.jpg', 'Reimbursed', { ref: 'UTR 4120, 28 Nov' })
  ];
  var XT = { Submitted: 'blue', Approved: 'green', Declined: 'red', 'Sent back': 'red', Reimbursed: '', Reversal: 'amber' };
  var X = { tab: 'claims', chip: 'All', month: 'December 2026', by: 'Category' }, nextClaim = 215;
  function tierFor(a) { return (tiers.filter(function (t) { return Math.abs(a) >= t.from && Math.abs(a) <= t.to; })[0] || tiers[tiers.length - 1]).who; }
  function inMonth(c) { return X.month === 'All months' || c.date.split(' ')[1] === X.month.slice(0, 3); }
  /* without "see others' records" a person sees only their own claims */
  function mineClaim(c) { return can('team') || c.who === meName(); }
  function xlist() { return claims.filter(function (c) { return mineClaim(c) && inMonth(c) && (X.chip === 'All' || c.status === X.chip); }); }
  function counted(c) { return c.status !== 'Declined' && c.status !== 'Sent back'; }
  function xsum(l) { return l.filter(counted).reduce(function (a, c) { return a + c.amount; }, 0); }
  function group(key) { var o = {}; claims.filter(mineClaim).filter(inMonth).filter(counted).forEach(function (c) { var k = key === 'Category' ? c.cat : key === 'Person' ? c.who : key === 'Project' ? c.project : c.date.split(' ')[1] + ' 2026'; o[k] = o[k] || [0, 0]; o[k][0]++; o[k][1] += c.amount; }); return Object.keys(o).map(function (k) { return [k, o[k][0], o[k][1]]; }).sort(function (a, b) { return b[2] - a[2]; }); }
  function claimView(id) {
    var c = claims.filter(function (x) { return x.id === id; })[0], acts = [];
    if (c.status === 'Submitted') acts.push({ label: 'Send back', cls: 'btn', perm: 'approve', run: function () { decide(c, 'Sent back', 'Send back'); } }, { label: 'Decline', cls: 'btn btn--danger', perm: 'approve', run: function () { decide(c, 'Declined', 'Decline'); } }, { label: 'Approve', perm: 'approve', run: function () {c.status = 'Approved'; c.history.push('13 Dec, approved by ' + ME + ' (' + tierFor(c.amount) + ')'); redraw(); claimView(id); say(c.id + ' approved.'); } });
    else if (c.status === 'Sent back') acts.push({ label: 'Fix and resubmit', run: function () { expenseForm(c); } });
    else if ((c.status === 'Approved' || c.status === 'Reimbursed') && !c.reversed) { acts.push({ label: 'Reverse', cls: 'btn btn--danger', perm: 'approve', run: function () { reverse(c); } }); if (c.status === 'Approved') acts.push({ label: 'Mark reimbursed', perm: 'approve', run: function () { reimburse(c); } }); }
    acts.unshift({ label: 'Add comment', cls: 'btn btn--ghost', run: function () { form({ title: 'Comment on ' + c.id, ok: 'Add comment', fields: [{ k: 't', type: 'area', label: 'Comment' }], run: function (v) { if (!v.t) return 'Write the comment.'; c.comments.push('13 Dec, ' + ME + ' wrote: ' + v.t); setTimeout(function () { claimView(id); }, 0); } }); } });
    show(c.id + ': ' + c.what, '<div class="row">' + tag(c.status, XT[c.status]) + (c.reversed ? tag('Reversed', 'amber') : '') + '</div>' + (c.flag && c.status === 'Submitted' && can('approve') ? '<div class="alert alert--amber" data-ai>' + ico('alert') + '<div><b>Unusual claim (AI).</b>' + esc(c.flag) + ' You still decide.</div></div>' : '') +
      facts([['Claimed by', c.who], ['Expense date', c.date], ['Amount', money(c.amount)], ['Category', c.cat], ['Project', c.project], ['Vendor', c.vendor || 'Not given'], ['Receipt', c.file || 'No receipt'], ['Reimbursement', c.ref || 'Not recorded']]) +
      '<h4>Approval chain</h4>' + ul(tiers.map(function (t) { var need = t.who === tierFor(c.amount); return row(tile(need ? 'check' : 'minus'), t.who, money(t.from) + ' to ' + money(t.to), tag(need ? (c.status === 'Submitted' ? 'Waiting' : 'Decided') : 'Not needed', need ? (c.status === 'Submitted' ? 'amber' : 'green') : 'line')); })) +
      '<h4>History and comments</h4><ul class="wk-list">' + c.history.concat(c.comments).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' + (c.status !== 'Submitted' && c.status !== 'Sent back' ? note('A decided approval cannot be edited. To correct it, add a reversal.') : ''), acts, true);
  }
  function decide(c, status, verb) { form({ title: verb + ' ' + c.id, ok: verb, note: c.who + ' reads this reason.', fields: [{ k: 'why', type: 'area', label: 'Reason' }], run: function (v) { if (!v.why) return 'Write the reason so ' + c.who + ' knows what to do.'; c.status = status; c.history.push('13 Dec, ' + status.toLowerCase() + ' by ' + ME + ': ' + v.why); redraw(); say(c.id + ' ' + status.toLowerCase() + '.'); } }); }
  function reverse(c) { form({ title: 'Reverse ' + c.id, ok: 'Add reversal', note: 'A separate record of ' + money(-c.amount) + ' is added. The first claim is not changed.', fields: [{ k: 'why', type: 'area', label: 'Reason' }], run: function (v) { if (!v.why) return 'Write why this is reversed.'; c.reversed = true; claims.unshift(claim(c.id + '-R', '13 Dec', 'Reversal of ' + c.id + ': ' + v.why, c.who, c.project, c.cat, -c.amount, '', 'Reversal')); redraw(); say('Reversal added.'); } }); }
  function reimburse(c) { form({ title: 'Mark ' + c.id + ' as reimbursed', ok: 'Record', note: 'VelBEE records this. It does not pay anyone.', fields: [{ k: 'on', type: 'select', label: 'Paid on', options: days(-6, 13), value: '13 Dec' }, { k: 'ref', label: 'Reference', ph: 'Bank or cash voucher number' }], run: function (v) { if (!v.ref) return 'Enter the payment reference.'; c.status = 'Reimbursed'; c.ref = v.ref + ', ' + v.on; c.history.push('13 Dec, marked reimbursed by ' + ME); redraw(); say('Recorded as reimbursed.'); } }); }
  function expenseForm(c) {
    var opts = cats.filter(function (x) { return x.active; }).map(function (x) { return x.name; });
    form({ title: c ? 'Fix and resubmit ' + c.id : 'Add an expense', ok: 'Submit expense', note: 'It goes to the approver for that amount.',
      fields: [{ k: 'file', type: 'file', label: 'Receipt (photo or PDF)', accept: '.pdf,image/*', help: c && c.file ? 'Already attached: ' + c.file : 'Claims without a receipt may be sent back.' }, { type: 'html', html: '<div class="row" data-ai><button type="button" class="btn" data-act="read">' + ico('bolt') + 'Read receipt</button><span class="muted" data-readmsg>Fills the fields for you to check.</span></div>' },{ k: 'what', label: 'What was it for', value: c ? c.what : '', wide: true }, { k: 'amount', label: 'Amount (₹)', value: c ? c.amount : '' }, { k: 'date', type: 'select', label: 'Expense date', options: days(-30, 13), value: c ? c.date : '13 Dec' }, { k: 'cat', type: 'select', label: 'Category', options: ['Choose one'].concat(opts), value: c ? c.cat : 'Choose one' }, { k: 'project', type: 'select', label: 'Project', options: PROJECTS.concat(['All projects']), value: c ? c.project : 'Skyline Towers' }, { k: 'vendor', label: 'Vendor', value: c ? c.vendor : '', wide: true }],
      act: function (t, box) {
        if (t.dataset.act !== 'read') return;
        if (!$('[name="file"]', box).files[0]) { $('[data-readmsg]', box).textContent = 'Choose a receipt first.'; return; }
        setSelect(box, 'what', 'Fuel for site visits'); setSelect(box, 'amount', '1250'); setSelect(box, 'date', '12 Dec'); setSelect(box, 'cat', 'Fuel'); setSelect(box, 'vendor', 'Sample Fuel Station');
        $('[data-readmsg]', box).textContent = 'Filled with sample values. Check each field before you submit.';
      },
      run: function (v) {
        var a = +v.amount.replace(/[,₹ ]/g, '');
        if (!v.what) return 'Say what it was for.';
        if (!(a > 0)) return 'Enter the amount as a number above 0.';
        if (v.cat === 'Choose one') return 'Choose a category.';
        if (c) { Object.assign(c, { what: v.what, amount: a, date: v.date, cat: v.cat, project: v.project, vendor: v.vendor, file: v.file || c.file, status: 'Submitted' }); c.history.push('13 Dec, resubmitted by ' + c.who); }
        else claims.unshift(claim('EX-' + nextClaim++, v.date, v.what, meName(),v.project, v.cat, a, v.file, 'Submitted', { vendor: v.vendor }));
        redraw(); say('Expense submitted to the ' + tierFor(a) + '.');
      } });
  }
  function catForm(i) { var x = i === undefined ? { name: '' } : cats[i]; form({ title: i === undefined ? 'Add a category' : 'Edit category', ok: 'Save', fields: [{ k: 'name', label: 'Name', value: x.name, wide: true }], run: function (v) { if (!v.name) return 'Enter the name.'; if (i === undefined) cats.push({ name: v.name, active: true }); else x.name = v.name; redraw(); } }); }
  function tierForm(i) { var x = i === undefined ? { from: '', to: '', who: 'Sales head' } : tiers[i]; form({ title: i === undefined ? 'Add an approval tier' : 'Edit approval tier', ok: 'Save', fields: [{ k: 'from', label: 'From amount (₹)', value: x.from }, { k: 'to', label: 'To amount (₹)', value: x.to }, { k: 'who', type: 'select', label: 'Approver', options: ['Team leader', 'Sales head', 'Accounts', 'Owner'], value: x.who, wide: true }], run: function (v) { var a = +v.from, b = +v.to, me = i === undefined ? -1 : +i; if (v.from === '' || !(b > a)) return 'Enter two amounts, the second higher than the first.'; if (tiers.some(function (t, j) { return j !== me && a <= t.to && b >= t.from; })) return 'This range overlaps another tier. Change the amounts.'; var t = { from: a, to: b, who: v.who }; if (me < 0) tiers.push(t); else tiers[me] = t; tiers.sort(function (p, q) { return p.from - q.from; }); redraw(); } }); }
  page('expenses', function () {
    if (X.tab === 'settings' && !can('settings')) X.tab = 'claims';
    var t = tabs([['claims', 'Claims'], ['reports', 'Reports'], ['settings', 'Settings']], X.tab, 'Expense sections').replace('data-i="settings"', 'data-i="settings" data-perm="settings"'), body;
    var month = pickS('month', ['December 2026', 'November 2026', 'All months'], X.month, 'Month');
    if (X.tab === 'claims') {
      var l = xlist();
      body = '<div class="toolbar">' + chips('chip', ['All', 'Submitted', 'Approved', 'Reimbursed', 'Sent back', 'Declined', 'Reversal'], X.chip) + '<div class="end">' + month + '</div></div>' +
        table(['Date', 'What', 'Who', 'Category', '#Amount', 'Status', ''], l.map(function (c) { return tr([c.date, link('view', c.what, c.id) + (c.flag && c.status === 'Submitted' && can('approve') ? ' <span data-ai>' + tag('Unusual', 'amber') + '</span>' : '') +'<br><span class="muted">' + esc(c.project) + '</span>', esc(c.who), esc(c.cat), n(money(c.amount)), tag(c.status, XT[c.status]), btn('view', c.status === 'Submitted' && can('approve') ? 'Review' : 'View', '', '', c.id)]); }), 'No claims with this status.') +
        '<div class="table-foot"><span>' + l.length + ' claims</span><span>Total ' + money(xsum(l)) + '</span></div>';
    } else if (X.tab === 'reports') {
      var g = group(X.by), max = g.reduce(function (a, r) { return Math.max(a, r[2]); }, 1);
      body = '<div class="toolbar">' + chips('by', ['Category', 'Person', 'Project', 'Month'], X.by) + '<div class="end">' + month + P('export', btn('repcsv', 'Export', 'download')) + '</div></div>' + table([X.by, 'Share', '#Claims', '#Amount'], g.map(function (r) { return tr([esc(r[0]), '<span class="meter"><i style="width:' + Math.max(3, r[2] / max * 100) + '%"></i></span>', n(r[1]), n(money(r[2]))]); }), 'No claims in this month.') + '<div class="table-foot"><span>Declined and sent back claims are left out</span></div>';
    } else {
      body = '<div class="wk-pad grid-2"><div class="stack gap-md"><h4>Categories</h4>' + ul(cats.map(function (c, i) { return row(tile('tag'), c.name, c.active ? 'Offered in new claims' : 'Not offered', '<div class="row wk-acts">' + btn('editcat', 'Edit', '', '', i) + btn('togcat', c.active ? 'Deactivate' : 'Activate', '', 'btn--ghost', i) + '</div>'); })) + '<div class="row">' + btn('addcat', 'Add category', 'plus') + '</div></div><div class="stack gap-md"><h4>Approval tiers</h4>' + ul(tiers.map(function (x, i) { return row(tile('rupee'), x.who, money(x.from) + ' to ' + money(x.to), btn('edittier', 'Edit', '', '', i)); })) + '<div class="row">' + btn('addtier', 'Add tier', 'plus') + '</div></div></div>';
    }
    return '<div class="alert">' + ico('info') + '<div><b>Expense tracking only.</b> VelBEE records claims and approvals. It does not pay anyone.</div></div><div class="card card--pad0 t-gap"><div class="wk-pad">' + t + '</div>' + body + '</div>';
  }, {
    tab: function (i, t, draw) { X.tab = i; draw(); }, chip: function (i, t, draw) { X.chip = i; draw(); }, by: function (i, t, draw) { X.by = i; draw(); },
    view: claimView, add: function () { expenseForm(); },
    addcat: function () { catForm(); }, editcat: catForm, togcat: function (i, t, draw) { cats[i].active = !cats[i].active; draw(); say(cats[i].name + (cats[i].active ? ' is on.' : ' is off.')); },
    addtier: function () { tierForm(); }, edittier: tierForm,
    repcsv: function () { csv('expenses-by-' + X.by.toLowerCase() + '.csv', [[X.by, 'Claims', 'Amount']].concat(group(X.by))); },
    export: function () { csv('expense-claims.csv', [['Id', 'Date', 'What', 'Who', 'Category', 'Project', 'Amount', 'Status']].concat(xlist().map(function (c) { return [c.id, c.date, c.what, c.who, c.cat, c.project, c.amount, c.status]; }))); }
  }, bound(X));

  /* ================= 35: support tickets (the company's own buyers) ================= */
  var TS = { cats: ['Possession and handover', 'Payments and receipts', 'Documents', 'Construction query', 'Site visit', 'Other'], hours: { Urgent: 4, High: 24, Normal: 48, Low: 96 }, prefix: 'TKT-', next: 1057, escalate: 'Ravi Kumar', remind: '2 hours before' };
  function tk(no, subject, who, kind, cat, pri, assignee, status, due, o) { return Object.assign({ no: no, subject: subject, who: who, kind: kind, cat: cat, pri: pri, assignee: assignee, status: status, due: due, desc: subject + '. Raised by the buyer.', files: [], escalated: false, history: [['12 Dec', 'Ticket created by ' + ME]] }, o); }
  var tickets = [
    tk('TKT-1056', 'Receipt for booking amount not received', 'Arjun Reddy', 'Lead', 'Payments and receipts', 'High', 'Sneha N.', 'Open', 12, { history: [['11 Dec, 10:05 am', 'Ticket created by Ravi Kumar'], ['11 Dec, 10:06 am', 'Assigned to Sneha N.']] }),
    tk('TKT-1055', 'When will Tower A be handed over', 'Meera Rao', 'Lead', 'Possession and handover', 'Normal', 'Ravi Kumar', 'Open', 15),
    tk('TKT-1053', 'Copy of the sale agreement draft', 'Sana Joshi', 'Lead', 'Documents', 'Normal', 'Sanjay Rao', 'Waiting on buyer', 14),
    tk('TKT-1050', 'Crack in the sample flat balcony wall', 'Kiran Tiwari', 'Contact', 'Construction query', 'Urgent', 'Ravi Kumar', 'Open', 11, { escalated: true, files: ['balcony-photo.jpg'], history: [['10 Dec', 'Ticket created by Sneha N.'], ['11 Dec', 'Escalated to Ravi Kumar, past due']] }),
    tk('TKT-1047', 'Change the visit to Saturday', 'Neha Kapoor', 'Lead', 'Site visit', 'Low', 'Priya M.', 'Solved', 9)
  ];
  var T = { sel: 0, status: 'All', cat: 'All categories', who: 'All people', pri: 'All priorities', overdue: false, tab: 'tickets', q: '' };
  var TT = { Open: 'blue', 'Waiting on buyer': 'amber', Solved: 'green' }, PT = { Urgent: 'red', High: 'orange', Normal: 'line', Low: 'line' };
  function overdue(t) { return t.status !== 'Solved' && t.due < TODAY; }
  function mineTicket(t) { return can('team') || t.assignee === meName(); }
  /* for the lead and contact pages (other scripts) */
  W.ticketsFor = function (buyer) {
    var who = String(buyer || '').trim().toLowerCase();
    return tickets.filter(function (t) { return t.who.toLowerCase() === who; }).map(function (t) {
      return { id: t.no, subject: t.subject, status: t.status, open: function () { T.sel = Math.max(0, tickets.indexOf(t)); TV.draft = ''; go('ticket'); } };
    });
  };
  function tlist() { var q = T.q.toLowerCase(); return tickets.map(function (t, i) { return [t, i]; }).filter(function (x) { var t = x[0]; return mineTicket(t) && (T.status === 'All' || t.status === T.status) && (T.cat === 'All categories' || t.cat === T.cat) && (T.who === 'All people' || t.assignee === T.who) && (T.pri === 'All priorities' || t.pri === T.pri) && (!T.overdue || overdue(t)) && (t.no + t.subject + t.who).toLowerCase().indexOf(q) >= 0; }); }
  function guess(text) { var s = text.toLowerCase(); var c = /pay|receipt|money|amount/.test(s) ? 'Payments and receipts' : /possess|handover|key/.test(s) ? 'Possession and handover' : /document|agreement|copy|noc/.test(s) ? 'Documents' : /crack|leak|construction|wall/.test(s) ? 'Construction query' : /visit/.test(s) ? 'Site visit' : 'Other'; return { cat: TS.cats.indexOf(c) >= 0 ? c : TS.cats[0], pri: /urgent|crack|leak|not received|refund/.test(s) ? 'High' : 'Normal' }; }
  var TFILES = 'PDF, photo or document, up to 9 MB. Every file is scanned before anyone can open it.';
  /* a new file is held back until the scan has passed */
  function addTicketFile(k, name) {
    k.scan = k.scan || {}; k.scan[name] = /virus|eicar/i.test(name) ? 'blocked' : 'pending';
    if (k.files.indexOf(name) < 0) k.files.push(name);
    log(k, 'File added by ' + ME + ': ' + name);
    if (k.scan[name] === 'pending') setTimeout(function () { k.scan[name] = 'ok'; if (location.hash === '#ticket') redraw(); }, 1500);
  }
  function ticketFiles(k) {
    return '<div class="stack"><h4>Files</h4>' + (k.files.length ? ul(k.files.map(function (f) {
      var st = (k.scan || {})[f] || 'ok';
      return row(tile('file'), f, st === 'blocked' ? 'This file looks unsafe and cannot be opened. Add another file.' : '', '<div class="row wk-acts">' + tag(st === 'ok' ? 'Checked' : st === 'pending' ? 'Scanning for malware' : 'Blocked, failed the scan', st === 'ok' ? 'green' : st === 'pending' ? 'amber' : 'red') + (st === 'blocked' ? '' : btn('file', 'View', 'eye', '', f, st !== 'ok')) + '</div>');
    })) : '<p class="muted">No files yet.</p>') + '<div class="row">' + btn('attach', 'Add a file', 'clip') + '</div><p class="note">' + TFILES + '</p></div>';
  }
  function newTicket(who) {
    var buyers = LEADS.map(function (l) { return l.name; }).concat(['Kiran Tiwari', 'Neha Kapoor']);
    form({ title: 'New ticket', ok: 'Create ticket', note: 'Do not paste passwords or keys here.', fields: [{ k: 'who', type: 'select', label: 'Lead or contact', options: buyers, value: who, wide: true }, { k: 'subject', label: 'Subject', wide: true }, { k: 'desc', type: 'area', label: 'What happened' }, { type: 'html', html: '<div class="row" data-ai><button type="button" class="btn" data-act="sort">' + ico('bolt') + 'Suggest category and priority</button><span class="muted" data-sortmsg></span></div>' },{ k: 'cat', type: 'select', label: 'Category', options: TS.cats }, { k: 'pri', type: 'select', label: 'Priority', options: ['Urgent', 'High', 'Normal', 'Low'], value: 'Normal' }, { k: 'assignee', type: 'select', label: 'Assignee', options: TEAM }, { k: 'due', type: 'select', label: 'Due', options: ['From settings'].concat(days(13, 40)) }, { k: 'file', type: 'file', label: 'Files (optional)', accept: '.pdf,.doc,.docx,image/*', help: TFILES }],
      act: function (t, box) {
        if (t.dataset.act !== 'sort') return;
        var text = $('[name="subject"]', box).value + ' ' + $('[name="desc"]', box).value, m = $('[data-sortmsg]', box);
        if (text.trim().length < 5) { m.textContent = 'Type the subject first.'; return; }
        var g = guess(text); setSelect(box, 'cat', g.cat); setSelect(box, 'pri', g.pri); m.textContent = 'Suggested. Change it if it is wrong.';
      },
      run: function (v) {
        if (!v.subject) return 'Enter the subject.';
        var f = d.querySelector('#wk-form [name="file"]').files[0];
        if (f && f.size > 9 * 1048576) return 'This file is over 9 MB. Make it smaller and try again.';
        var due = v.due === 'From settings' ? TODAY + Math.ceil(TS.hours[v.pri] / 24) : dayNo(v.due), no = TS.prefix + TS.next++;
        tickets.unshift(tk(no, v.subject, v.who, 'Lead', v.cat, v.pri, v.assignee, 'Open', due, { desc: v.desc || v.subject, files: [], history: [['13 Dec', 'Ticket created by ' + ME]] }));
        if (v.file) addTicketFile(tickets[0], v.file);
        T.sel = 0; say(no + ' created.'); go('ticket');
      } });
  }
  page('support', function () {
    if (T.tab === 'settings' && !can('settings')) T.tab = 'tickets';
    var t = tabs([['tickets', 'Tickets'], ['settings', 'Settings']], T.tab, 'Ticket sections').replace('data-i="settings"', 'data-i="settings" data-perm="settings"');
    if (T.tab === 'settings') return '<div class="card stack gap-md">' + t + '<div class="grid-2"><div class="stack gap-md"><h4>Categories</h4>' + ul(TS.cats.map(function (c, i) { return row(tile('tag'), c, '', '<div class="row wk-acts">' + btn('editcat', 'Edit', '', '', i) + P('delete', ibtn('dropcat', i, 'trash', 'Remove ' + c)) + '</div>'); }))+ '<div class="row">' + btn('addcat', 'Add category', 'plus') + '</div></div>' +
      '<div class="stack gap-md"><h4>Due times, in hours</h4><div class="form-grid">' + Object.keys(TS.hours).map(function (p) { return '<div class="field"><span class="label">' + p + '</span>' + U.input('h:' + p, TS.hours[p], p + ' due hours', ' inputmode="numeric"') + '</div>'; }).join('') + '<div class="field"><span class="label">Number starts with</span>' + U.input('prefix', TS.prefix, 'Ticket number prefix') + '<span class="help">Next: ' + esc(TS.prefix + TS.next) + '</span></div><div class="field"><span class="label">Escalate overdue tickets to</span>' + pickS('escalate', TEAM, TS.escalate, 'Escalate to') + '</div><div class="field"><span class="label">Remind the assignee</span>' + pickS('remind', ['1 hour before', '2 hours before', '1 day before', 'Never'], TS.remind, 'Reminder') + '</div></div><div class="row">' + btn('saveset', 'Save', 'check', 'btn--primary') + '</div></div></div></div>';
    var l = tlist(), late = tickets.filter(mineTicket).filter(overdue).length, mineCount = tickets.filter(mineTicket).length;
    return (late ? '<div class="alert alert--amber">' + ico('alert') + '<div><b>' + late + (late === 1 ? ' ticket is' : ' tickets are') + ' overdue.</b><button type="button" class="wk-num" data-act="late">Show them</button></div></div>' : '') +
      '<div class="card card--pad0 t-gap"><div class="wk-pad">' + t + '</div><div class="toolbar">' + search('q', T.q, 'Search tickets') + pickS('status', ['All', 'Open', 'Waiting on buyer', 'Solved'], T.status, 'Status') + pickS('cat', ['All categories'].concat(TS.cats), T.cat, 'Category') + pickS('who', ['All people'].concat(TEAM), T.who, 'Assignee') + pickS('pri', ['All priorities', 'Urgent', 'High', 'Normal', 'Low'], T.pri, 'Priority') + check('overdue', T.overdue, 'Overdue only') + '</div>' +
      table(['Ticket', 'Subject', 'Buyer', 'Priority', 'Assignee', 'Due', 'Status'], l.map(function (x) { var k = x[0]; return tr([esc(k.no), link('open', k.subject, x[1]) + '<br><span class="muted">' + esc(k.cat) + '</span>', esc(k.who), tag(k.pri, PT[k.pri]), esc(k.assignee), dt(k.due) + (overdue(k) ? ' ' + tag('Overdue', 'red') : ''), tag(k.status, TT[k.status]) + (k.escalated ? ' ' + tag('Escalated', 'violet') : '')]); }), 'No ticket matches. Change the filters.') + '<div class="table-foot"><span>Showing ' + l.length + ' of ' + mineCount + ' tickets</span></div></div>';
  }, {
    tab: function (i, t, draw) { T.tab = i; draw(); }, open: function (i) { T.sel = +i; go('ticket'); }, new: function () { newTicket(); },
    late: function (i, t, draw) { T.overdue = true; T.status = 'All'; draw(); },
    addcat: function () { form({ title: 'Add a category', ok: 'Add', fields: [{ k: 'name', label: 'Name', wide: true }], run: function (v) { if (!v.name) return 'Enter the name.'; TS.cats.push(v.name); redraw(); } }); },
    editcat: function (i) { var old = TS.cats[i]; form({ title: 'Edit category', ok: 'Save', fields: [{ k: 'name', label: 'Name', value: old, wide: true }], run: function (v) { if (!v.name) return 'Enter the name.'; TS.cats[i] = v.name; tickets.forEach(function (k) { if (k.cat === old) k.cat = v.name; }); redraw(); } }); },
    dropcat: function (i, t, draw) { if (TS.cats.length < 2) return say('Keep at least one category.'); ask('Remove ' + TS.cats[i] + '?', 'Old tickets keep this category name.', 'Remove category', function () { TS.cats.splice(i, 1); draw(); }); },
    saveset: function (i, t, draw) { var bad = Object.keys(TS.hours).filter(function (p) { return !(+TS.hours[p] > 0); }); if (bad.length) return say('Enter hours above 0 for ' + bad[0] + '.'); draw(); say('Ticket settings saved.'); },
    export: function () { csv('tickets.csv', [['Ticket', 'Subject', 'Buyer', 'Category', 'Priority', 'Assignee', 'Due', 'Status']].concat(tlist().map(function (x) { var k = x[0]; return [k.no, k.subject, k.who, k.cat, k.pri, k.assignee, dt(k.due), k.status]; }))); }
  }, {
    input: function (el, draw) { if (/^h:/.test(el.name)) TS.hours[el.name.slice(2)] = el.value; else if (el.name === 'prefix') TS.prefix = el.value; else if (el.name === 'q') { T.q = el.value; var s = el.selectionStart; draw(); var x = $('#v-support [name="q"]'); x.focus(); x.setSelectionRange(s, s); } },
    change: function (el, draw) { if (!el.name) return; if (el.name === 'escalate' || el.name === 'remind') TS[el.name] = el.value; else if (el.name === 'overdue') T.overdue = el.checked; else if (el.tagName === 'SELECT') T[el.name] = el.value; else return; setTimeout(draw, 0); }
  });
  var TV = { draft: '' };
  function log(k, text) { k.history.push(['13 Dec, now', text]); }
  page('ticket', function () {
    var k = tickets[T.sel] || tickets[0];
    if (!mineTicket(k)) k = tickets.filter(mineTicket)[0] || k;
    T.sel = tickets.indexOf(k);
    var done = k.status === 'Solved';
    return '<div class="split"><div class="stack gap-lg"><div class="card stack gap-md"><div class="card-head"><h3>' + esc(k.no + ': ' + k.subject) + '</h3></div><div class="row">' + tag(k.status, TT[k.status]) + tag(k.pri, PT[k.pri]) + (overdue(k) ? tag('Overdue', 'red') : '') + (k.escalated ? tag('Escalated', 'violet') : '') + '</div><p>' + esc(k.desc) + '</p>' + ticketFiles(k) +
      (overdue(k) ? '<div class="alert alert--amber">' + ico('clock') + '<div><b>Past the due date of ' + dt(k.due) + '.</b> ' + esc(k.assignee) + ' gets a reminder. ' + (k.escalated ? 'Escalated to ' + esc(TS.escalate) + '.' : 'Escalate if you need help.') + '</div></div>' : '') +
      '<div class="row">' + btn('note', 'Internal note', 'edit') + btn('due', 'Change due date', 'calendar') + (!k.escalated && !done ? btn('esc', 'Escalate', 'alert', 'btn--danger') : '') + btn(done ? 'reopen' : 'solve', done ? 'Reopen' : 'Mark solved', 'check') + '</div></div>' +
      card('Reply to ' + k.who, '<textarea class="textarea" name="draft" rows="4" aria-label="Reply to the buyer" placeholder="Write your reply">' + esc(TV.draft) + '</textarea><p class="note">The reply goes through the Inbox on WhatsApp. You press send.</p><div class="row">' + AI('suggest', btn('aidraft', 'Draft reply', 'bolt')) +btn('reply', 'Send reply', 'send', 'btn--primary') + '<a class="btn btn--ghost" href="#inbox">Open inbox</a></div>') +
      card('History', timeline(k.history, function (text) { return /note/i.test(text) ? 'edit' : /reply/i.test(text) ? 'send' : /escal/i.test(text) ? 'alert' : 'clock'; }) + '<p class="note">History is only added to. Nothing is changed or removed.</p>') + '</div>' +
      '<div class="stack">' + card('Details', facts([['Buyer', lead(k.who), true], ['Linked as', k.kind], ['Category', k.cat], ['Due', dt(k.due)]]) + '<div class="field"><span class="label">Assignee</span>' + pickS('assignee', TEAM, k.assignee, 'Assignee') + '</div><div class="field"><span class="label">Status</span>' + pickS('status', ['Open', 'Waiting on buyer', 'Solved'], k.status, 'Status') + '</div><div class="field"><span class="label">Priority</span>' + pickS('pri', ['Urgent', 'High', 'Normal', 'Low'], k.pri, 'Priority') + '</div>') +
      card('Tickets of this buyer', ul(tickets.map(function (x, i) { return x.who === k.who && x !== k && mineTicket(x) ?row(tile('file'), x.no, x.subject, btn('open', 'Open', '', '', i)) : ''; }).filter(Boolean), 'No other tickets.') + '<div class="row">' + btn('another', 'New ticket', 'plus') + '</div>') + '</div></div>';
  }, {
    open: function (i, t, draw) { T.sel = +i; TV.draft = ''; draw(); }, another: function () { newTicket((tickets[T.sel] || {}).who); },
    file: function (f) { show(f, preview(f)); },
    attach: function () {
      var k = tickets[T.sel];
      form({ title: 'Add a file to ' + k.no, ok: 'Add file', fields: [{ k: 'file', type: 'file', label: 'File', accept: '.pdf,.doc,.docx,image/*', help: TFILES }], run: function (v) {
        if (!v.file) return 'Choose a file first.';
        if (d.querySelector('#wk-form [name="file"]').files[0].size > 9 * 1048576) return 'This file is over 9 MB. Make it smaller and try again.';
        if (k.files.indexOf(v.file) >= 0) return 'This ticket already has a file with this name.';
        addTicketFile(k, v.file); redraw(); say('File added. It opens after the scan.');
      } });
    },
    note: function () { form({ title: 'Internal note', ok: 'Add note', note: 'The buyer never sees this.', fields: [{ k: 't', type: 'area', label: 'Note' }], run: function (v) { if (!v.t) return 'Write the note.'; log(tickets[T.sel], 'Internal note by ' + ME + ': ' + v.t); redraw(); } }); },
    due: function () { var k = tickets[T.sel]; form({ title: 'Change due date', ok: 'Save', fields: [{ k: 'due', type: 'select', label: 'Due', options: days(13, 45), value: dt(k.due) }, { k: 'why', label: 'Reason' }], run: function (v) { if (!v.why) return 'Say why the date is changing.'; k.due = dayNo(v.due); log(k, 'Due date changed to ' + v.due + ': ' + v.why); redraw(); } }); },
    esc: function (i, t, draw) { var k = tickets[T.sel]; ask('Escalate ' + k.no + '?', TS.escalate + ' is told and the ticket is marked escalated.', 'Escalate', function () { k.escalated = true; log(k, 'Escalated to ' + TS.escalate + ' by ' + ME); draw(); }); },
    solve: function (i, t, draw) { var k = tickets[T.sel]; k.status = 'Solved'; log(k, 'Marked solved by ' + ME); draw(); say(k.no + ' solved.'); },
    reopen: function (i, t, draw) { var k = tickets[T.sel]; k.status = 'Open'; log(k, 'Reopened by ' + ME); draw(); },
    aidraft: function (i, t, draw) { var k = tickets[T.sel]; TV.draft = 'Hello ' + k.who.split(' ')[0] + ', we have your request about "' + k.subject.toLowerCase() + '" (' + k.no + '). ' + k.assignee + ' is checking it and will update you.'; draw(); say('Draft ready. Read it before you send.'); },
    reply: function (i, t, draw) { var k = tickets[T.sel]; if (!TV.draft.trim()) return say('Write the reply first.'); log(k, 'Reply to buyer by ' + ME + ': ' + TV.draft); TV.draft = ''; k.status = 'Waiting on buyer'; draw(); say('Added to the history. Nothing is sent in the prototype.'); }
  }, {
    input: function (el) { if (el.name === 'draft') TV.draft = el.value; },
    change: function (el, draw) { if (el.tagName !== 'SELECT') return; var k = tickets[T.sel]; k[el.name] = el.value; log(k, { assignee: 'Assigned to ', status: 'Status changed to ', pri: 'Priority changed to ' }[el.name] + el.value + ' by ' + ME); setTimeout(draw, 0); }
  });

  /* questions to the VelBEE team (separate from buyer tickets) */
  var help = [['1042', 'MagicBricks leads are not coming in', 'Ravi Kumar', 'Waiting for you', 'amber', 'VelBEE, today 9:10 am', ['VelBEE: Please tell us when the last MagicBricks lead arrived.']], ['1038', 'How do I change the visit reminder text?', 'Sneha N.', 'We are on it', 'blue', 'You, yesterday', ['Sneha N.: The reminder has an old address.']], ['1031', 'Add Tower C to Skyline Towers', 'Ravi Kumar', 'Solved', 'green', 'VelBEE, 8 Dec', ['VelBEE: Tower C is added.']], ['1024', 'Invoice for November', 'Ravi Kumar', 'Solved', 'green', 'VelBEE, 2 Dec', ['VelBEE: The invoice is in Billing.']]];
  var VH = { chip: 'Open' }, nextHelp = 1043;
  function helpView(i) { var h = help[i]; show(h[0] + ': ' + h[1], '<ul class="wk-list">' + h[6].map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>', [{ label: 'Reply', run: function () { form({ title: 'Reply on ' + h[0], ok: 'Send reply', fields: [{ k: 't', type: 'area', label: 'Your reply' }], run: function (v) { if (!v.t) return 'Write your reply.'; h[6].push('You: ' + v.t); h[3] = 'We are on it'; h[4] = 'blue'; h[5] = 'You, just now'; redraw(); say('Reply added.'); } }); } }]); }
  page('velbeehelp', function () {
    var l = help.map(function (h, i) { return [h, i]; }).filter(function (x) { return (x[0][3] === 'Solved') === (VH.chip === 'Closed'); });
    return '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">Your questions</h3><div class="end">' + chips('chip', ['Open', 'Closed'], VH.chip) + '</div></div>' + table(['Number', 'Subject', 'Asked by', 'Status', 'Last reply'], l.map(function (x) { var h = x[0]; return tr([h[0], link('open', h[1], x[1]), esc(h[2]), tag(h[3], h[4]), esc(h[5])]); }), 'No questions here.') + '<div class="table-foot"><span class="muted">We reply on working days, 10 am to 7 pm</span></div></div>';
  }, {
    chip: function (i, t, draw) { VH.chip = i; draw(); }, open: helpView,
    new: function () { form({ title: 'New question', ok: 'Send', note: 'Do not paste passwords or keys here.', fields: [{ k: 'sub', label: 'Subject', wide: true }, { k: 'area', type: 'select', label: 'What is it about', options: ['Leads and import', 'Inbox and WhatsApp', 'Connectors', 'Inventory', 'Billing', 'Something else'], wide: true }, { k: 'body', type: 'area', label: 'Tell us what happened' }], run: function (v) { if (!v.sub) return 'Enter the subject.'; help.unshift([String(nextHelp++), v.sub, ME, 'We are on it', 'blue', 'You, just now', ['You: ' + (v.body || v.sub)]]); VH.chip = 'Open'; redraw(); say('Question sent.'); } }); }
  });

  /* ================= 37: store and payments in chat ================= */
  var ST = { on: false, tab: 'products', keyId: '', secret: false, hook: false, chip: 'All', sel: 0, ai: true, err: '' };
  var products = [{ name: 'Booking token', price: 100000, active: true }, { name: 'Site visit cab', price: 500, active: true }, { name: 'Covered car park', price: 350000, active: true }, { name: 'Club membership, one year', price: 25000, active: false }];
  function order(no, buyer, items, status, on, events) { return { no: no, buyer: buyer, items: items, status: status, on: on, events: events }; }
  var orders = [
    order('ORD-108', 'Priya Sharma', [['Site visit cab', 500, 1]], 'Link sent', '10 Dec', [['10 Dec, 11:00 am', 'Order created'], ['10 Dec, 11:01 am', 'Payment link sent in the conversation']]),
    order('ORD-107', 'Meera Rao', [['Booking token', 100000, 1]], 'Draft', '13 Dec', [['13 Dec, 9:20 am', 'Order created']]),
    order('ORD-104', 'Arjun Reddy', [['Booking token', 100000, 1], ['Covered car park', 350000, 1]], 'Paid', '28 Nov', [['28 Nov', 'Order created'], ['28 Nov', 'Payment link sent'], ['29 Nov, 10:12 am', 'Paid, confirmed by the Razorpay webhook (sample)']]),
    order('ORD-101', 'Rahul Verma', [['Site visit cab', 500, 2]], 'Expired', '12 Nov', [['12 Nov', 'Order created'], ['12 Nov', 'Payment link sent'], ['19 Nov', 'Link expired']]),
    order('ORD-099', 'Sana Joshi', [['Booking token', 100000, 1]], 'Cancelled', '4 Nov', [['4 Nov', 'Order created'], ['5 Nov', 'Cancelled by Ravi Kumar, link cancelled']])
  ];
  var OT = { Draft: 'line', 'Link sent': 'amber', Paid: 'green', Cancelled: 'red', Expired: '' }, nextOrder = 109;
  function total(o) { return o.items.reduce(function (a, i) { return a + i[1] * i[2]; }, 0); }
  function itemsText(o) { return o.items.map(function (i) { return i[0] + ' x ' + i[2]; }).join(', '); }
  function ready() { return ST.keyId && ST.secret && ST.hook; }
  function prodForm(i) { var p = i === undefined ? { name: '', price: '' } : products[i]; form({ title: i === undefined ? 'Add a product' : 'Edit product', ok: 'Save', fields: [{ k: 'name', label: 'Name', value: p.name }, { k: 'price', label: 'Price (₹)', value: p.price }], run: function (v) { var a = +v.price.replace(/[,₹ ]/g, ''); if (!v.name) return 'Enter the product name.'; if (!(a > 0)) return 'Enter a price above 0.'; if (i === undefined) products.push({ name: v.name, price: a, active: true }); else { p.name = v.name; p.price = a; } redraw(); say('Product saved.'); } }); }
  function newOrder(buyer) {
    if (!ST.on) { say('The store is off. Turn it on first.'); return go('store'); }
    var act = products.filter(function (p) { return p.active; });
    if (!act.length) return say('Add an active product first.');
    form({ title: 'New order', ok: 'Create order', fields: [{ k: 'buyer', type: 'select', label: 'Lead or conversation', options: LEADS.map(function (l) { return l.name; }), value: buyer, wide: true }, { k: 'product', type: 'select', label: 'Product', options: act.map(function (p) { return p.name; }) }, { k: 'qty', label: 'Quantity', value: 1 }].concat(ST.ai && aiOn('suggest') ? [{ type: 'html', html: AI('suggest', note('AI suggests Booking token, from the last messages in this conversation. You choose.')) }] : []),run: function (v) {
      var q = +v.qty, p = act.filter(function (x) { return x.name === v.product; })[0];
      if (!(q >= 1) || q % 1) return 'Enter a whole quantity of 1 or more.';
      orders.unshift(order('ORD-' + nextOrder++, v.buyer, [[p.name, p.price, q]], 'Draft', '13 Dec', [['13 Dec, now', 'Order created by ' + ME]])); ST.sel = 0; say('Order created. Send the payment link when ready.'); go('order');
    } });
  }
  function sendLink(o, reminder) {
    var text = 'Hello ' + o.buyer.split(' ')[0] + ', ' + (reminder ? 'a reminder: ' : '') + 'here is the payment link for ' + o.items.map(function (i) { return i[0]; }).join(' and ') + ', ' + money(total(o)) + '. [payment link]';
    form({ title: reminder ? 'Remind ' + o.buyer : 'Send the payment link', ok: reminder ? 'Send reminder' : 'Send link', note: 'Sent in the conversation from your number. Nothing goes without you.', fields: [{ k: 't', type: 'area', label: reminder ? 'Drafted reminder, change as you like' : 'Message', value: text, rows: 4 }], run: function (v) {
      if (!v.t) return 'Write the message.';
      if (!ready()) return 'Add your Razorpay keys first, in Store, Payment gateway.';
      o.status = 'Link sent'; o.events.push(['13 Dec, now', (reminder ? 'Reminder sent by ' : 'Payment link sent by ') + ME]); redraw(); say('Added to the conversation. Nothing is sent in the prototype.');
    } });
  }
  page('store', function () {
    var s = $('#v-store [data-storebtn]'); if (s) s.innerHTML = ST.on ? btn('neworder', 'New order', 'plus', 'btn--primary') + P('settings', btn('off', 'Turn store off', '', 'btn--ghost')) : '';
    if (!ST.on) return lock('The store is off', 'Sell small things from the chat, such as a booking token or a visit cab. Money goes to your own Razorpay account. VelBEE never holds it.', P('settings', '<button type="button" class="btn btn--primary" data-act="on">Turn on the store</button>') + (can('settings') ? '' : '<p class="muted">Ask your admin to turn it on.</p>'));
    if ((ST.tab === 'gateway' || ST.tab === 'access') && !can('settings')) ST.tab = 'products';
    var t = tabs([['products', 'Products'], ['orders', 'Orders'], ['gateway', 'Payment gateway'], ['access', 'Who can use it']], ST.tab, 'Store sections').replace(/data-i="(gateway|access)"/g, 'data-i="$1" data-perm="settings"'), body;
    if (ST.tab === 'products') body = table(['Product', '#Price', 'Active', ''], products.map(function (p, i) { return tr(['<b>' + esc(p.name) + '</b>', n(money(p.price)), can('stock') ? U.toggle('active:' + i, p.active, 'Sell ' + p.name) : tag(p.active ? 'On sale' : 'Off', p.active ? 'green' : ''), P('stock', btn('editp', 'Edit', '', '', i))]); })) + '<div class="wk-pad row">' + P('stock', btn('addp', 'Add product', 'plus', 'btn--primary')) + '</div>';
    else if (ST.tab === 'orders') {
      var l = orders.map(function (o, i) { return [o, i]; }).filter(function (x) { return ST.chip === 'All' || x[0].status === ST.chip; });
      body = '<div class="toolbar">' + chips('chip', ['All', 'Draft', 'Link sent', 'Paid', 'Cancelled', 'Expired'], ST.chip) + '</div>' + table(['Order', 'Buyer', 'Items', '#Total', 'Date', 'Status'], l.map(function (x) { var o = x[0]; return tr([link('open', o.no, x[1]), esc(o.buyer), esc(itemsText(o)), n(money(total(o))), o.on, tag(o.status, OT[o.status])]); }), 'No orders with this status.');
    } else if (ST.tab === 'gateway') body = '<div class="wk-pad stack gap-md"><div class="row row--between"><h4>Razorpay</h4>' + tag(ready() ? 'Ready to connect' : 'Keys needed', ready() ? 'line' : 'amber') + '</div>' + error(ST.err) + '<div class="form-grid"><div class="field"><span class="label">Key id</span>' + U.input('keyId', ST.keyId, 'Key id', ' placeholder="Your own key id"') + '</div><div class="field"><span class="label">Key secret</span>' + U.input('ks', '', 'Key secret', ' type="password" placeholder="' + (ST.secret ? 'Saved. Type to replace it' : 'Paste once') + '"') + '<span class="help">Hidden and never shown again.</span></div><div class="field"><span class="label">Webhook secret</span>' + U.input('ws', '', 'Webhook secret', ' type="password" placeholder="' + (ST.hook ? 'Saved. Type to replace it' : 'The one you set in Razorpay') + '"') + '</div><div class="field"><span class="label">Webhook address</span><div class="input-group">' + U.input('url', 'https://in.velbee.example/pay/razorpay/sunrise-9b41', 'Webhook address', ' readonly') + btn('copy', 'Copy', 'copy') + '</div><span class="help">Paste this in your Razorpay dashboard.</span></div></div>' + note('Only your Razorpay webhook marks an order Paid. There is no button to mark it by hand. VelBEE never asks for your Razorpay login password.') + '<div class="row">' + btn('savekeys', 'Save keys', 'check', 'btn--primary') + '</div></div>';
    else body = table(['Permission', 'What it allows', 'Who has it now'], [tr(['store.view', 'See products and orders', 'Workspace admin, Agent']), tr(['store.sell', 'Create orders and send links', 'Workspace admin, Agent']), tr(['store.manage', 'Products, keys and switching the store', 'Admin'])]) + '<div class="wk-pad stack gap-md"><div class="row"><a class="btn" href="#roles">Change in Roles</a></div><ul class="rows">' + row('', 'AI suggestions', 'Suggest a product in replies and draft reminders for unpaid links.', U.toggle('ai', ST.ai, 'AI suggestions')).replace('<li>', '<li data-ai="suggest">') + '</ul></div>';
    var unpaid = orders.filter(function (o) { return o.status === 'Link sent'; })[0];
    return '<div class="card card--pad0"><div class="wk-pad">' + t + '</div>' + body + '</div>' + (ST.ai && ST.tab === 'orders' && unpaid ? '<div class="t-gap" data-ai="suggest">' + aiCard('Unpaid link', '<p>' + esc(unpaid.buyer) + ' has not paid ' + money(total(unpaid)) + ' since ' + unpaid.on + '.</p><div class="row">' + btn('remind', 'Draft a reminder', 'edit', '', orders.indexOf(unpaid)) + '</div>', 'suggest') + '</div>' : '');
  }, {
    on: function (i, t, draw) { ST.on = true; draw(); say('Store is on.'); },
    off: function (i, t, draw) { ask('Turn the store off?', 'No new orders or links. Past orders are kept.', 'Turn off', function () { ST.on = false; draw(); }); },
    neworder: function () { newOrder(); }, tab: function (i, t, draw) { ST.tab = i; ST.err = ''; draw(); }, chip: function (i, t, draw) { ST.chip = i; draw(); },
    addp: function () { prodForm(); }, editp: prodForm, open: function (i) { ST.sel = +i; go('order'); }, remind: function (i) { sendLink(orders[i], true); },
    copy: function () { U.copy('https://in.velbee.example/pay/razorpay/sunrise-9b41'); },
    savekeys: function (i, t, draw) {
      var ks = $('#v-store [name="ks"]').value, ws = $('#v-store [name="ws"]').value;
      ST.err = !ST.keyId.trim() ? 'Enter your Razorpay key id.' : !ks && !ST.secret ? 'Paste the key secret.' : !ws && !ST.hook ? 'Enter the webhook secret.' : '';
      if (!ST.err) { ST.secret = true; ST.hook = true; say('Keys saved. Ready to connect.'); }
      draw();
    }
  }, {
    input: function (el) { if (el.name === 'keyId') ST.keyId = el.value; },
    change: function (el, draw) { var m = /^active:(\d+)$/.exec(el.name || ''); if (m) { products[m[1]].active = el.checked; say(products[m[1]].name + (el.checked ? ' is on sale.' : ' is off sale.')); } else if (el.name === 'ai') ST.ai = el.checked; else return; setTimeout(draw, 0); }
  });
  page('order', function () {
    if (!ST.on) return lock('The store is off', 'Turn it on to see orders.', '<a class="btn btn--primary" href="#store">Open the store</a>');
    var o = orders[ST.sel] || orders[0], lk = { Draft: 'Not sent', 'Link sent': 'Active', Paid: 'Used', Cancelled: 'Cancelled', Expired: 'Expired' }[o.status];
    return '<div class="split"><div class="stack gap-lg">' + card(o.no + ' for ' + o.buyer, table(['Item', '#Price', '#Quantity', '#Amount'], o.items.map(function (i) { return tr([esc(i[0]), n(money(i[1])), n(i[2]), n(money(i[1] * i[2]))]); })) + facts([['Total', money(total(o))], ['Buyer', lead(o.buyer), true], ['Payment link', lk]]) +
      '<div class="row">' + (o.status === 'Draft' || o.status === 'Expired' ? btn('send', 'Send payment link', 'send', 'btn--primary') : '') + (o.status === 'Link sent' ? btn('remind', 'Remind', 'edit', 'btn--primary') : '') + (o.status === 'Draft' || o.status === 'Link sent' ? btn('cancel', 'Cancel order', '', 'btn--danger') : '') + '<a class="btn btn--ghost" href="#inbox">Open conversation</a></div>' + (o.status === 'Link sent' ? note('The order turns Paid only when Razorpay tells VelBEE.') : ''), tag(o.status, OT[o.status])) +
      card('Payment events', timeline(o.events)) + '</div>' +
      '<div class="stack">' + card('In the conversation', '<p class="muted">The payment card your team sees in the chat with ' + esc(o.buyer) + '.</p><div class="bubble bubble--out wk-msg"><p><b>Payment request, ' + money(total(o)) + '</b></p><p>' + esc(itemsText(o)) + '</p><p>' + tag(o.status, OT[o.status]) + '</p></div>') + '</div></div>';
  }, {
    send: function () { sendLink(orders[ST.sel]); }, remind: function () { sendLink(orders[ST.sel], true); },
    cancel: function (i, t, draw) { var o = orders[ST.sel]; ask('Cancel ' + o.no + '?', 'Its payment link stops working.', 'Cancel order', function () { o.status = 'Cancelled'; o.events.push(['13 Dec, now', 'Cancelled by ' + ME + ', link cancelled']); draw(); say('Order cancelled.'); }); }
  });
  W.storeOrder = newOrder;
})();
