/* VelBEE mobile prototype framework. Screens register with M.screen; see README.md. */
(function () {
  var M = window.M = { screens: {}, order: [], sheets: {}, menus: {}, acts: {} };
  var d = document, stack = [], state = 'normal', theme = 'light', overlays = [], toastT;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var esc = M.esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- registration ---------- */
  M.screen = function (id, o) { if (!M.screens[id]) M.order.push(id); o.id = id; M.screens[id] = o; };
  M.sheet = function (id, fn) { M.sheets[id] = fn; };
  M.menu = function (id, fn) { M.menus[id] = fn; };
  M.act = function (id, fn) { M.acts[id] = fn; };

  /* ---------- html helpers ---------- */
  var ico = M.ico = function (n) { return '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  /* attributes from {go, sheet, menu, act, toast, confirm, back, arg} */
  var at = M.at = function (o) {
    var s = '';
    ['go', 'sheet', 'menu', 'act', 'toast', 'confirm', 'arg'].forEach(function (k) { if (o[k] != null) s += ' data-' + k + '="' + esc(o[k]) + '"'; });
    if (o.back) s += ' data-back';
    return s;
  };
  var TONES = { New: 'blue', Contacted: 'teal', 'Visit booked': 'amber', 'Visit done': 'violet', Negotiation: 'orange', Booked: 'green', Lost: '', Hot: 'red', Warm: 'amber', Cold: 'blue', Available: 'green', 'On hold': 'amber', Reserved: 'violet', Sold: '', Blocked: 'red', Paid: 'green', Overdue: 'red', Due: 'amber', Active: 'green', Paused: 'amber', Draft: '', Sent: 'blue', Open: 'blue', Closed: '', Done: 'green', Pending: 'amber', Approved: 'green', Rejected: 'red', Failed: 'red', Ready: 'green', 'Ready to connect': 'amber' };
  M.tag = function (text, tone) { if (tone === undefined) tone = TONES[text]; return '<span class="tag' + (tone ? ' tag--' + tone : '') + '">' + esc(text) + '</span>'; };
  M.av = function (name) { var p = String(name).split(/\s+/), t = ((p[0] || '')[0] || '') + ((p[1] || '')[0] || ''), k = ['', ' avatar--lime', ' avatar--blue', ' avatar--orange'][(name.charCodeAt(0) + name.length) % 4]; return '<span class="avatar' + k + '" aria-hidden="true">' + esc(t.toUpperCase()) + '</span>'; };
  var SRC = { WhatsApp: ['whatsapp', 'i:whatsapp'], Instagram: ['instagram', 'i:instagram'], Facebook: ['facebook', 'i:facebook'], 'Meta ads': ['meta', 'i:facebook'], 'Google ads': ['google', 'i:google'], Call: ['call', 'i:phone'], SMS: ['sms', 'i:sms'], Website: ['web', 'i:globe'], 'Walk-in': ['walkin', 'i:walk'], Broker: ['broker', 'i:briefcase'], '99acres': ['acres', '99'], MagicBricks: ['magicbricks', 'MB'], Housing: ['housing', 'H'], NoBroker: ['nobroker', 'NB'] };
  M.src = function (n) { var s = SRC[n] || ['other', 'i:globe']; return '<span class="src src--' + s[0] + '"><span class="src-mark" aria-hidden="true">' + (s[1].indexOf('i:') ? s[1] : ico(s[1].slice(2))) + '</span>' + esc(n) + '</span>'; };
  M.tile = function (icon, tone) { return '<span class="m-tile' + (tone ? ' m-tile--' + tone : '') + '">' + ico(icon) + '</span>'; };
  /* row: {title, sub, av, icon, tone, lead (html), end (html), tags (html), go|sheet|menu|act|toast|confirm, arg, filter} */
  M.row = function (o) {
    var click = o.go || o.sheet || o.menu || o.act || o.toast || o.confirm, el = click ? 'button' : 'div';
    return '<' + el + (click ? ' type="button"' : '') + ' class="m-row' + (o.done ? ' is-done' : '') + '"' + at(o) + (o.filter ? ' data-tags="' + esc(o.filter) + '"' : '') + '>' +
      (o.lead || (o.av ? M.av(o.av) : o.icon ? M.tile(o.icon, o.tone) : '')) +
      '<span class="m-grow"><b>' + esc(o.title) + '</b>' + (o.sub ? '<span class="m-sub">' + esc(o.sub) + '</span>' : '') + (o.tags ? '<span class="m-tags">' + o.tags + '</span>' : '') + '</span>' +
      (o.end ? '<span class="m-end">' + o.end + '</span>' : o.go ? '<span class="m-end">' + ico('chevron-right') + '</span>' : '') + '</' + el + '>';
  };
  M.list = function (rows) { return '<div class="m-list">' + (Array.isArray(rows) ? rows.join('') : rows) + '</div>'; };
  M.card = function (title, body, opt) { opt = opt || {}; return '<section class="m-card' + (opt.kind ? ' m-card--' + opt.kind : '') + '">' + (title ? '<div class="m-head"><h2>' + esc(title) + '</h2>' + (opt.link ? M.link(opt.link[0], opt.link[1]) : opt.tag || '') + '</div>' : '') + body + '</section>'; };
  M.head = function (title, link) { return '<div class="m-head"><h2>' + esc(title) + '</h2>' + (link ? M.link(link[0], link[1]) : '') + '</div>'; };
  M.link = function (label, o) { return '<button type="button" class="m-link"' + at(o) + '>' + esc(label) + '</button>'; };
  M.btn = function (label, o) { o = o || {}; return '<button type="button" class="btn' + (o.kind ? ' btn--' + o.kind : '') + (o.block ? ' btn--block' : '') + '"' + at(o) + '>' + (o.icon ? ico(o.icon) : '') + esc(label) + '</button>'; };
  M.btns = function (list) { return '<div class="m-btns">' + list.join('') + '</div>'; };
  M.quick = function (list) { return '<div class="m-quick">' + list.map(function (q) { return '<button type="button"' + at(q) + '>' + ico(q.icon) + esc(q.label) + '</button>'; }).join('') + '</div>'; };
  M.kpis = function (list) { return '<div class="m-kpis">' + list.map(function (k) { var o = k[3] || {}, el = Object.keys(o).length ? 'button' : 'div'; return '<' + el + (el === 'button' ? ' type="button"' : '') + ' class="m-kpi"' + at(o) + '><span>' + esc(k[0]) + '</span><strong>' + esc(k[1]) + '</strong><small>' + esc(k[2] || '') + '</small></' + el + '>'; }).join('') + '</div>'; };
  M.facts = function (list) { return '<dl class="m-facts">' + list.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + (f[2] ? f[1] : esc(f[1])) + '</dd>'; }).join('') + '</dl>'; };
  M.chips = function (list, on) { return '<div class="m-chips" data-chips>' + list.map(function (c, i) { return '<button type="button" class="chip" data-chip="' + esc(c) + '" aria-pressed="' + (i === (on || 0)) + '">' + esc(c) + '</button>'; }).join('') + '</div>'; };
  M.search = function (label) { return '<div class="input-wrap">' + ico('search') + '<input class="input" type="search" data-search aria-label="' + esc(label) + '" placeholder="' + esc(label) + '"></div>'; };
  M.tabs = function (list) {
    var id = 't' + Math.random().toString(36).slice(2, 7);
    return '<div class="m-seg" role="tablist" data-seg="' + id + '">' + list.map(function (t, i) { return '<button type="button" role="tab" aria-selected="' + !i + '" data-tab="' + i + '">' + esc(t[0]) + '</button>'; }).join('') + '</div>' +
      list.map(function (t, i) { return '<div class="m-panel" data-panel="' + id + '-' + i + '"' + (i ? ' hidden' : '') + '>' + t[1] + '</div>'; }).join('');
  };
  M.banner = function (text, tone, icon) { return '<div class="m-banner' + (tone ? ' m-banner--' + tone : '') + '">' + ico(icon || 'info') + '<span>' + esc(text) + '</span></div>'; };
  M.ai = function (label, text, buttons) { return '<div class="m-ai"><p class="m-muted">' + esc(label) + '</p><p>' + esc(text) + '</p>' + (buttons ? M.btns(buttons) : '') + '</div>'; };
  M.toggle = function (label, sub, on) { return '<label class="m-row"><span class="m-grow"><b>' + esc(label) + '</b>' + (sub ? '<span class="m-sub">' + esc(sub) + '</span>' : '') + '</span><span class="switch"><input type="checkbox" role="switch"' + (on ? ' checked' : '') + ' aria-label="' + esc(label) + '"></span></label>'; };
  M.check = function (label, on, type, name) { return '<label class="check"><input type="' + (type || 'checkbox') + '"' + (name ? ' name="' + name + '"' : '') + (on ? ' checked' : '') + '><span>' + esc(label) + '</span></label>'; };
  M.progress = function (pct, label) { return '<div class="m-progress" role="img" aria-label="' + esc(label || pct + '%') + '"><i style="width:' + pct + '%"></i></div>'; };
  M.bars = function (vals, labels, label) { var max = Math.max.apply(null, vals) || 1; return '<div class="m-bars" role="img" aria-label="' + esc(label) + '">' + vals.map(function (v, i) { return '<div><i style="height:' + Math.round(v / max * 80) + '%"></i>' + esc(labels[i]) + '</div>'; }).join('') + '</div>'; };
  M.time = function (items) { return '<ul class="m-time">' + items.map(function (t) { return '<li>' + M.tile(t[0], t[3]) + '<span><b>' + esc(t[1]) + '</b><br><span class="m-muted">' + esc(t[2]) + '</span></span></li>'; }).join('') + '</ul>'; };
  M.bubbles = function (list) { return '<div class="m-bubbles">' + list.map(function (b) { return '<div class="m-bubble' + (b[2] ? ' m-bubble--out' : '') + '">' + esc(b[0]) + '<small>' + esc(b[1]) + '</small></div>'; }).join('') + '</div>'; };
  M.hero = function (icon, title, text, tone, extra) { return '<div class="m-hero">' + M.tile(icon, tone || 'brand') + '<h2>' + esc(title) + '</h2><p class="m-muted">' + esc(text) + '</p>' + (extra || '') + '</div>'; };
  /* field: label, {type: text|tel|email|password|number|area|select|date|time|multi, value, options, placeholder, req, help, name} */
  M.field = function (label, o) {
    o = o || {}; var n = o.name || label, id = 'f' + Math.random().toString(36).slice(2, 8), t = o.type || 'text', req = o.req ? ' data-req' : '', input;
    if (t === 'select' || t === 'multi' || t === 'date' || t === 'time') {
      var v = o.value || '';
      input = '<button type="button" class="input m-pickbtn" id="' + id + '" data-pick="' + t + '" data-label="' + esc(label) + '" data-name="' + esc(n) + '" data-value="' + esc(v) + '"' + (o.options ? ' data-options="' + esc(o.options.join('|')) + '"' : '') + req + '><span>' + esc(v || o.placeholder || (t === 'date' ? 'Choose a date' : t === 'time' ? 'Choose a time' : 'Choose one')) + '</span>' + ico(t === 'date' ? 'calendar' : t === 'time' ? 'clock' : 'chevron-down') + '</button>';
    } else if (t === 'area') input = '<textarea class="textarea input" id="' + id + '" data-name="' + esc(n) + '" rows="3" style="height:auto" placeholder="' + esc(o.placeholder || '') + '"' + req + '>' + esc(o.value || '') + '</textarea>';
    else input = '<input class="input" id="' + id + '" data-name="' + esc(n) + '" type="' + (t === 'number' ? 'text" inputmode="numeric' : t) + '" value="' + esc(o.value || '') + '" placeholder="' + esc(o.placeholder || '') + '"' + req + ' autocomplete="off">';
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' + input + '<span class="help">' + esc(o.help || '') + '</span></div>';
  };
  M.form = function (html) { return '<div class="m-form" data-form>' + html + '</div>'; };

  /* ---------- overlays ---------- */
  var device = function () { return $('.m-device'); };
  function open(html, cls, label) {
    var from = d.activeElement, w = d.createElement('div');
    w.className = 'm-scrim' + (cls ? ' ' + cls : ''); w.innerHTML = html;
    var box = w.firstElementChild; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', label);
    device().appendChild(w); overlays.push({ el: w, from: from });
    var f = $('input, textarea, button', box); if (f) f.focus({ preventScroll: true });
    return w;
  }
  M.close = function (all) {
    do { var o = overlays.pop(); if (!o) return; o.el.remove(); if (o.from && o.from.isConnected) o.from.focus({ preventScroll: true }); } while (all);
  };
  M.toast = function (msg) {
    var old = $('.m-toast'); if (old) old.remove();
    var t = d.createElement('div'); t.className = 'm-toast'; t.setAttribute('role', 'status'); t.textContent = msg; device().appendChild(t);
    clearTimeout(toastT); toastT = setTimeout(function () { t.remove(); }, 2600);
  };
  var head = function (title) { return '<div class="m-sheet-head"><h2>' + esc(title) + '</h2><button type="button" class="m-ib" data-close aria-label="Close">' + ico('x') + '</button></div>'; };
  /* show: {title, body, ok, cancel, danger, done (toast), then (go), onOk(values)} */
  M.show = function (o) {
    var foot = o.ok ? '<div class="m-sheet-foot">' + (o.cancel === false ? '' : '<button type="button" class="btn" data-close>' + esc(o.cancel || 'Cancel') + '</button>') + '<button type="button" class="btn btn--' + (o.danger ? 'danger-fill' : 'primary') + '" data-ok>' + esc(o.ok) + '</button></div>' : '';
    var w = open('<div class="m-sheet">' + head(o.title) + '<div class="m-sheet-body">' + (o.body || '') + '</div>' + foot + '</div>', o.center ? 'm-scrim--center' : '', o.title);
    var ok = $('[data-ok]', w);
    if (ok) ok.addEventListener('click', function () {
      var bad = null, values = {};
      $$('[data-name]', w).forEach(function (f) {
        var v = f.dataset.pick ? f.dataset.value : f.value; values[f.dataset.name] = v;
        var miss = f.hasAttribute('data-req') && !String(v).trim();
        f.setAttribute('aria-invalid', miss); var h = f.parentNode.querySelector('.help'); if (h) { h.className = 'help' + (miss ? ' help--error' : ''); h.textContent = miss ? 'Add ' + f.parentNode.querySelector('label').textContent.toLowerCase() + ' to continue.' : ''; }
        if (miss && !bad) bad = f;
      });
      if (bad) { bad.focus(); return; }
      M.close(true);
      if (o.onOk) o.onOk(values);
      if (o.then) M.go(o.then);
      if (o.done) M.toast(o.done);
    });
    return w;
  };
  M.confirm = function (title, text, ok, done, then) { M.show({ title: title, body: '<p>' + esc(text) + '</p>', ok: ok, danger: /delete|remove|end|cancel|revoke|sign out|block|stop/i.test(ok), center: true, done: done, then: then }); };
  M.actions = function (spec) {
    var w = open('<div class="m-sheet">' + head(spec.title) + '<div class="m-sheet-body">' + M.list(spec.items.map(function (i) { return M.row({ title: i.label, sub: i.sub, icon: i.icon || 'chevron-right', tone: i.danger ? 'red' : '', act: '_item' }); })) + '</div></div>', '', spec.title);
    $$('.m-row', w).forEach(function (row, n) {
      row.removeAttribute('data-act');
      row.addEventListener('click', function (e) { e.stopPropagation(); M.close(); run(spec.items[n]); });
    });
  };
  function run(i) {
    if (i.go) M.go(i.go);
    else if (i.sheet) openSheet(i.sheet, { dataset: { arg: i.arg } });
    else if (i.confirm) doConfirm(i.confirm);
    else if (i.run) i.run();
    if (i.toast) M.toast(i.toast);
  }
  function doConfirm(s) { var p = s.split('|'); M.confirm(p[0], p[1], p[2], p[3], p[4]); }
  function openSheet(id, el) { var f = M.sheets[id]; if (!f) { console.error('No sheet ' + id); return; } M.show(f(el.dataset.arg, el)); }

  /* option, date and time pickers: no native controls */
  function calendar(off) {
    var first = new Date(2026, 11 + off, 1), name = first.toLocaleString('en-GB', { month: 'long', year: 'numeric' }), count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), lead = (first.getDay() + 6) % 7, cells = '';
    for (var k = 0; k < lead; k++) cells += '<span></span>';
    for (var i = 1; i <= count; i++) cells += '<button type="button" class="m-unit m-unit--sold" data-day="' + i + ' ' + first.toLocaleString('en-GB', { month: 'short' }) + ' ' + first.getFullYear() + '">' + i + '</button>';
    return '<div data-cal="' + off + '"><div class="m-head"><button type="button" class="m-ib" data-month="-1" aria-label="Month before">' + ico('chevron-left') + '</button><h2>' + name + '</h2><button type="button" class="m-ib" data-month="1" aria-label="Month after">' + ico('chevron-right') + '</button></div><div class="m-units" style="grid-template-columns:repeat(7,minmax(0,1fr))">' + cells + '</div></div>';
  }
  function picker(btn) {
    var t = btn.dataset.pick, opts, multi = t === 'multi', val = btn.dataset.value;
    if (t === 'time') opts = ['9:30 am', '10:00 am', '11:00 am', '12:00 pm', '2:00 pm', '3:30 pm', '4:00 pm', '5:15 pm', '6:00 pm'];
    else if (t !== 'date') opts = (btn.dataset.options || 'Yes|No').split('|');
    var set = function (v) { btn.dataset.value = v; $('span', btn).textContent = v; btn.setAttribute('aria-invalid', 'false'); };
    var body;
    if (t === 'date') {
      body = calendar(0);
    } else if (multi) {
      var have = val.split(', ');
      body = opts.map(function (o) { return '<div>' + M.check(o, have.indexOf(o) >= 0) + '</div>'; }).join('') + '<button type="button" class="btn btn--primary btn--block" data-use>Use these</button>';
    } else body = M.list(opts.map(function (o) { return '<button type="button" class="m-row" data-opt="' + esc(o) + '"><span class="m-grow"><b>' + esc(o) + '</b></span>' + (o === val ? ico('check') : '') + '</button>'; }));
    var w = open('<div class="m-sheet">' + head(btn.dataset.label) + '<div class="m-sheet-body">' + body + '</div></div>', '', btn.dataset.label);
    w.addEventListener('click', function (e) {
      var o = e.target.closest('[data-opt]'), day = e.target.closest('[data-day]'), use = e.target.closest('[data-use]');
      var mo = e.target.closest('[data-month]');
      if (mo) { var cal = mo.closest('[data-cal]'); cal.outerHTML = calendar(+cal.dataset.cal + +mo.dataset.month); return; }
      if (o) { M.close(); set(o.dataset.opt); }
      else if (day) { M.close(); set(day.dataset.day); }
      else if (use) { var v = $$('input:checked', w).map(function (c) { return c.parentNode.textContent; }).join(', '); M.close(); set(v || 'Choose one'); if (!v) btn.dataset.value = ''; }
    });
  }

  /* side drawer, the same groups as the Workspace side menu */
  M.DRAWER = [['', [['home', 'Today', 'today'], ['chart', 'Dashboard', 'dashboard']]], ['Sell', [['users', 'Leads', 'leads'], ['grid', 'Pipeline', 'pipeline'], ['calendar', 'Site visits', 'visits']]], ['Talk', [['inbox', 'Inbox', 'inbox'], ['phone', 'Calls', 'calls']]], ['Stock', [['building', 'Inventory', 'inventory'], ['briefcase', 'Partners', 'partners']]], ['Grow', [['bolt', 'Automation', 'automations'], ['report', 'Reports', 'reports']]], ['', [['grid', 'All areas', 'more'], ['help', 'Help', 'help'], ['settings', 'Settings', 'setup']]]];
  function drawer() {
    var cur = location.hash.slice(1).split('/')[0];
    var w = open('<nav class="m-drawer"><img src="logo/velbee-logo-on-dark.svg" alt="VelBEE">' + M.DRAWER.map(function (g) { return (g[0] ? '<p>' + g[0] + '</p>' : '') + g[1].map(function (i) { return '<button type="button" data-go="' + i[2] + '"' + (cur === i[2] ? ' aria-current="page"' : '') + '>' + ico(i[0]) + i[1] + '</button>'; }).join(''); }).join('') + '</nav>', 'm-scrim--side', 'Menu');
  }

  /* ---------- router and paint ---------- */
  var TABS = [['today', 'Today', 'home'], ['leads', 'Leads', 'users'], ['calendar', 'Calendar', 'calendar'], ['inbox', 'Inbox', 'inbox'], ['more', 'More', 'grid']];
  M.go = function (to) { M.close(true); if (location.hash.slice(1) === to) paint(); else location.hash = to; };
  M.back = function () { M.close(true); if (stack.length > 1) { stack.pop(); location.hash = stack.pop(); } else { var s = M.screens[current().id]; location.hash = (s && s.tab) || 'today'; } };
  function current() { var h = location.hash.slice(1) || 'today', p = h.indexOf('/'); return { id: p < 0 ? h : h.slice(0, p), arg: p < 0 ? '' : decodeURIComponent(h.slice(p + 1)), hash: h }; }
  function val(v, ctx) { return typeof v === 'function' ? v(ctx) : v; }

  function paint() {
    var c = current(), s = M.screens[c.id] || M.screens.notfound, ctx = { arg: c.arg, state: state };
    if (!s) return;
    var dev = device(), tab = s.kind === 'tab', bare = s.kind === 'auth' || s.kind === 'full';
    var same = dev.dataset.screen === c.hash;
    var top = same ? ($('.m-scroll', dev) || {}).scrollTop : 0;
    var title = val(s.title, ctx);
    var picked = function (box, item, attr) { return $$('.m-scroll [' + box + ']', dev).map(function (g) { return $$('[' + item + ']', g).map(function (b) { return b.getAttribute(attr); }).indexOf('true'); }); };
    var keepTabs = same ? picked('data-seg', 'data-tab', 'aria-selected') : [], keepChips = same ? picked('data-chips', 'data-chip', 'aria-pressed') : [];
    var bar = s.kind === 'auth' ? '' : '<header class="m-bar">' + (tab ? '<button type="button" class="m-ib" data-drawer aria-label="Open menu">' + ico('menu') + '</button>' : '<button type="button" class="m-ib" data-back aria-label="Back">' + ico('chevron-left') + '</button>') +
      '<h1>' + esc(title) + (s.sub ? '<small>' + esc(val(s.sub, ctx)) + '</small>' : '') + '</h1>' +
      (val(s.actions, ctx) || []).map(function (a) { return '<button type="button" class="m-ib" aria-label="' + esc(a.label) + '"' + at(a) + '>' + ico(a.icon) + (a.badge ? '<b>' + a.badge + '</b>' : '') + '</button>'; }).join('') + '</header>';
    var body, plain = state === 'normal' || state === 'offline' || bare || s.states === false;
    if (plain) body = val(s.body, ctx);
    else if (state === 'loading') body = '<div role="status" aria-label="Loading"><div class="m-skel"></div></div><div class="m-skel"></div><div class="m-skel"></div><div class="m-skel"></div>';
    else if (state === 'error') body = '<div class="m-state">' + M.tile('alert', 'red') + '<h2>Could not load</h2><p class="m-muted">Check your connection and try again. Your work is safe.</p>' + M.btn('Try again', { kind: 'primary', act: '_retry' }) + '</div>';
    else { var e = s.empty || ['Nothing here yet', 'New items show here when you add them.']; body = '<div class="m-state">' + M.tile('inbox') + '<h2>' + esc(e[0]) + '</h2><p class="m-muted">' + esc(e[1]) + '</p>' + (e[2] ? M.btn(e[2], Object.assign({ kind: 'primary' }, e[3] || { act: '_retry' })) : '') + '</div>'; }
    var footer = plain && s.footer ? val(s.footer, ctx) : '', fab = plain && s.fab ? val(s.fab, ctx) : null;
    var badge = { inbox: 12 };
    $$('.m-view', dev).forEach(function (n) { n.remove(); });
    var box = d.createElement('div'); box.className = 'm-view'; box.style.display = 'contents';
    box.innerHTML = bar + '<main class="m-scroll' + (same ? '' : ' is-new') + '" tabindex="-1" aria-label="' + esc(title) + '">' + body + '</main>' +
      (fab ? '<button type="button" class="m-fab"' + at(fab) + '>' + ico(fab.icon || 'plus') + esc(fab.label) + '</button>' : '') +
      (s.compose && plain ? '<div class="m-compose">' + val(s.compose, ctx) + '</div>' : '') +
      (footer ? '<div class="m-footer">' + footer + '</div>' : '') +
      (bare ? '' : '<nav class="m-tabs" aria-label="Main">' + TABS.map(function (t) { return '<button type="button" data-go="' + t[0] + '"' + ((s.tab || 'more') === t[0] ? ' aria-current="page"' : '') + '>' + ico(t[2]) + t[1] + (badge[t[0]] ? '<b>' + badge[t[0]] + '</b>' : '') + '</button>'; }).join('') + '</nav>');
    dev.appendChild(box);
    dev.dataset.screen = c.hash; dev.classList.toggle('no-tabs', bare); dev.classList.toggle('has-fab', !!fab);
    var sc = $('.m-scroll', box); if (top) sc.scrollTop = top;
    if (s.mount && plain) s.mount(box, ctx);
    [['data-seg', 'data-tab', keepTabs], ['data-chips', 'data-chip', keepChips]].forEach(function (k) { $$('[' + k[0] + ']', sc).forEach(function (g, i) { var b = $$('[' + k[1] + ']', g)[k[2][i]]; if (k[2][i] > 0 && b) b.click(); }); });
    $$('.m-index button[data-id]').forEach(function (b) { b.setAttribute('aria-current', b.dataset.id === c.id); });
  }
  M.paint = paint;
  M.setState = function (s) { state = s; device().dataset.state = s; $$('[data-state-btn]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.stateBtn === s); }); paint(); };
  M.setTheme = function (t) { theme = t; device().dataset.theme = t; $$('[data-theme-btn]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.themeBtn === t); }); };
  M.theme = function () { return theme; };
  M.act('_retry', function () { M.setState('normal'); });

  /* ---------- events ---------- */
  d.addEventListener('click', function (e) {
    var t = e.target, el;
    if ((el = t.closest('[data-state-btn]'))) return M.setState(el.dataset.stateBtn);
    if ((el = t.closest('[data-theme-btn]'))) return M.setTheme(el.dataset.themeBtn);
    if ((el = t.closest('.m-index [data-id]'))) return M.go(el.dataset.id);
    if (!t.closest('.m-device')) return;
    if (t.closest('[data-close]') || t.classList.contains('m-scrim')) return M.close();
    if ((el = t.closest('[data-chip]'))) {
      $$('[data-chip]', el.parentNode).forEach(function (c) { c.setAttribute('aria-pressed', c === el); });
      var want = el.dataset.chip, scope = el.closest('.m-panel, .m-scroll, .m-sheet-body'), rows = $$('[data-tags]', scope), shown = 0;
      var wants = $$('[data-chips] [aria-pressed="true"]', scope).map(function (c) { return c.dataset.chip; }).filter(function (w) { return w && !/^all\b/i.test(w); });
      rows.forEach(function (r) { var have = r.dataset.tags.split('|'); r.hidden = !wants.every(function (w) { return have.indexOf(w) >= 0; }); if (!r.hidden) shown++; });
      if (rows.length && !shown) M.toast('Nothing under ' + want);
      return;
    }
    if ((el = t.closest('[data-tab]'))) {
      var seg = el.parentNode; $$('[data-tab]', seg).forEach(function (b) { b.setAttribute('aria-selected', b === el); });
      $$('[data-panel^="' + seg.dataset.seg + '-"]').forEach(function (p) { p.hidden = p.dataset.panel !== seg.dataset.seg + '-' + el.dataset.tab; });
      return;
    }
    if ((el = t.closest('[data-pick]'))) return picker(el);
    if (t.closest('[data-drawer]')) return drawer();
    if (t.closest('[data-back]')) return M.back();
    el = t.closest('[data-go], [data-sheet], [data-menu], [data-act], [data-confirm], [data-toast]');
    if (!el) return;
    var ds = el.dataset;
    if (ds.go != null) M.go(ds.go);
    else if (ds.sheet != null) openSheet(ds.sheet, el);
    else if (ds.menu != null) { var f = M.menus[ds.menu]; if (f) M.actions(f(ds.arg, el)); else console.error('No menu ' + ds.menu); }
    else if (ds.act != null) { var a = M.acts[ds.act]; if (a) a(el, current()); else console.error('No act ' + ds.act); }
    else if (ds.confirm != null) doConfirm(ds.confirm);
    if (ds.toast != null) M.toast(ds.toast);
  });
  d.addEventListener('input', function (e) {
    if (!e.target.matches('[data-search]')) return;
    var q = e.target.value.trim().toLowerCase(), scope = e.target.closest('.m-panel, .m-scroll, .m-sheet-body, .m-side');
    $$(scope.classList.contains('m-side') ? '.m-index button' : '.m-list > *', scope).forEach(function (r) { r.hidden = q && r.textContent.toLowerCase().indexOf(q) < 0; });
  });
  d.addEventListener('keydown', function (e) {
    if (!overlays.length) return;
    if (e.key === 'Escape') { e.preventDefault(); M.close(); return; }
    if (e.key !== 'Tab') return;
    var f = $$('button, input, textarea, [tabindex="0"]', overlays[overlays.length - 1].el).filter(function (x) { return !x.disabled && x.offsetParent; });
    if (!f.length) return;
    var i = f.indexOf(d.activeElement), n = e.shiftKey ? i - 1 : i + 1;
    if (i < 0 || n < 0 || n >= f.length) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1) || 'today'; if (stack[stack.length - 1] !== h) stack.push(h); M.close(true); paint(); });

  M.start = function () {
    var idx = $('.m-index'), groups = {}, names = [];
    M.order.forEach(function (id) { var s = M.screens[id], g = s.group || 'Other'; if (!groups[g]) { groups[g] = []; names.push(g); } groups[g].push(s); });
    idx.innerHTML = names.map(function (g) { return '<h2>' + esc(g) + '</h2>' + groups[g].map(function (s) { return '<button type="button" data-id="' + s.id + '">' + esc(s.name || (typeof s.title === 'string' ? s.title : s.id)) + '</button>'; }).join(''); }).join('');
    $('[data-count]').textContent = M.order.length + ' screens';
    stack = [location.hash.slice(1) || 'today'];
    paint();
  };
})();
