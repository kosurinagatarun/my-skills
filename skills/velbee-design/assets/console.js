/* VelBEE prototype: the organisation owner console, and the small frame both consoles are drawn with.
   Sample data only. Nothing is saved or sent. */
(function () {
  'use strict';
  var U = window.vbUI; if (!U) return;
  var d = document, esc = U.esc, ico = U.ico, say = U.say, $ = U.$, $$ = U.$$;

  /* ================= the shared frame ================= */
  var H = window.vbCx = {};
  var GREEN = /^(active|connected|paid|ready|verified|issued|done|approved|live|published|healthy|ok|passed|success|sent|delivered|on|accepted|resolved|completed|available|subscribed|added for you|yes|running|signed in|confirmed)$/i;
  var AMBER = /^(pending|ready to connect|trial|past due|preparing|queued|draft|requested|scheduled|preview|checking|waiting|on hold|retrying|not tested|pending verification|read only|demo booked|overdue|call-overdue|monitoring|invited|due soon|held|not set up|in progress)$/i;
  var RED = /^(failed|suspended|declined|locked|needs attention|rejected|blocked|expired|cancelled|down|lost|wrong password|turned off|disabled|over limit|investigating|unsafe)$/i;
  var BLUE = /^(new|open|contacted|demo done|coming soon|partner required|identified)$/i;
  H.tag = function (t, c) {
    if (!c) c = GREEN.test(t) ? 'green' : AMBER.test(t) ? 'amber' : RED.test(t) ? 'red' : BLUE.test(t) ? 'blue' : 'line';
    return '<span class="tag tag--' + c + '">' + esc(t) + '</span>';
  };
  H.money = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
  H.btn = function (label, act, i, kind, icon, off) {
    return '<button type="button" class="btn' + (kind ? ' btn--' + kind : '') + '" data-act="' + act + '"' + (i == null ? '' : ' data-i="' + esc(i) + '"') + (off ? ' disabled' : '') + '>' + (icon ? ico(icon) : '') + esc(label) + '</button>';
  };
  H.acts = function () { return '<div class="row">' + Array.prototype.join.call(arguments, '') + '</div>'; };
  H.card = function (title, body, right, cls) {
    return '<div class="card' + (cls ? ' ' + cls : '') + '">' + (title ? '<div class="card-head"><h3>' + esc(title) + '</h3>' + (right || '') + '</div>' : '') + body + '</div>';
  };
  /* heads: a leading ">" marks a number column. rows: arrays of html. */
  H.table = function (heads, rows, empty) {
    if (!rows.length) return H.state('file', 'Nothing here yet', empty || 'New entries show here.');
    var num = heads.map(function (h) { return h.charAt(0) === '>'; });
    return '<div class="table-scroll"><table><thead><tr>' + heads.map(function (h, i) { h = num[i] ? h.slice(1) : h; return '<th' + (num[i] ? ' class="num"' : '') + '>' + (h ? esc(h) : '<span class="visually-hidden">Actions</span>') + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { var h = num[i] ? heads[i].slice(1) : heads[i]; return '<td data-label="' + esc(h) + '"' + (num[i] ? ' class="num"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  H.tabs = function (list, cur) {
    return '<div class="tabs" role="tablist" aria-label="Sections">' + list.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === cur) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>';
  };
  H.kpi = function (label, val, foot) { return '<div class="card kpi"><div class="kpi-top"><span>' + esc(label) + '</span></div><div class="kpi-val">' + esc(val) + '</div><div class="kpi-foot">' + (foot || '') + '</div></div>'; };
  H.facts = function (pairs) { return '<dl class="facts">' + pairs.map(function (p) { return '<dt>' + esc(p[0]) + '</dt><dd>' + p[1] + '</dd>'; }).join('') + '</dl>'; };
  H.rows = function (items) {
    return '<ul class="rows">' + items.map(function (r) { return '<li>' + (r.icon ? '<span class="tile' + (r.tone ? ' tile--' + r.tone : '') + '">' + ico(r.icon) + '</span>' : '') + '<div class="grow"><b>' + esc(r.title) + '</b><span>' + esc(r.sub || '') + '</span></div>' + (r.right || '') + '</li>'; }).join('') + '</ul>';
  };
  H.state = function (icon, title, text, btn) { return '<div class="state">' + ico(icon) + '<b>' + esc(title) + '</b><p>' + esc(text) + '</p>' + (btn || '') + '</div>'; };
  H.banner = function (kind, text, btn) {
    return '<div class="alert' + (kind ? ' alert--' + kind : '') + '" role="status">' + ico(kind === 'green' ? 'check' : kind ? 'alert' : 'info') + '<div>' + esc(text) + '</div>' + (btn || '') + '</div>';
  };
  H.sw = function (act, i, on, label, off) { return '<label class="switch"><input type="checkbox" role="switch" data-act="' + act + '" data-i="' + esc(i) + '"' + (on ? ' checked' : '') + (off ? ' disabled' : '') + ' aria-label="' + esc(label) + '"></label>'; };
  H.chk = function (act, i, on, text, off) { return '<label class="check"><input type="checkbox" data-act="' + act + '" data-i="' + esc(i) + '"' + (on ? ' checked' : '') + (off ? ' disabled' : '') + '>' + esc(text) + '</label>'; };
  H.sel = function (act, options, value, label, i) {
    return '<select class="select" name="' + act + '" data-act="' + act + '"' + (i == null ? '' : ' data-i="' + esc(i) + '"') + ' aria-label="' + esc(label) + '">' +
      options.map(function (o) { return '<option' + (o === value ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
  };
  H.field = function (label, inner, help) { return '<div class="field"><span class="label">' + esc(label) + '</span>' + inner + (help ? '<span class="help">' + esc(help) + '</span>' : '') + '</div>'; };
  H.input = function (name, value, label, type) { return '<input class="input" name="' + name + '" data-keep="' + name + '" type="' + (type || 'text') + '" autocomplete="off" aria-label="' + esc(label) + '" value="' + esc(value) + '">'; };
  H.meter = function (used, max) { return '<span class="meter"><i style="width:' + Math.min(100, Math.round(used / max * 100)) + '%"></i></span>'; };
  H.usage = function (label, used, max, unit) {
    var full = used >= max;
    return '<div class="usage"><div class="row row--between"><b>' + esc(label) + '</b><span class="' + (full ? '' : 'muted') + '">' + used.toLocaleString('en-IN') + ' of ' + max.toLocaleString('en-IN') + (unit ? ' ' + unit : '') + '</span></div><div class="progress" role="progressbar" aria-label="' + esc(label) + '" aria-valuenow="' + used + '" aria-valuemin="0" aria-valuemax="' + max + '"><i style="width:' + Math.min(100, Math.round(used / max * 100)) + '%"></i></div>' + (full ? '<span class="help help--error">Limit reached. Remove one or move to a bigger plan.</span>' : '') + '</div>';
  };
  H.find = function (label) { return '<div class="input-wrap">' + ico('search') + '<input class="input" type="search" data-find autocomplete="off" aria-label="' + esc(label) + '" placeholder="' + esc(label) + '"></div>'; };
  /* a real CSV of the sample rows, made in the browser */
  H.csv = function (name, list) {
    var text = list.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })); a.download = name; d.body.appendChild(a); a.click(); a.remove();
    say(name + ' is saved to your downloads. It holds sample data.');
  };

  /* ---------- what the two consoles share ---------- */
  H.shared = {
    seller: { name: 'VelBEE', addr: 'Office address, Hyderabad 500081', gstin: '36AAAAA0000A1Z5' },
    credits: [
      { org: 'Hillcrest Estates', n: 10000, at: '12 Dec', why: 'Launch campaign for Hillcrest Villas', st: 'New', price: 0 },
      { org: 'Metro Brokers', n: 2000, at: '9 Dec', why: 'Replies over the weekend', st: 'Price sent', price: 1200 }
    ],
    enterprise: [
      { org: 'Hillcrest Estates', people: 160, need: 'More people and 12 workspaces from April', phone: '+91 90000 52017', at: '11 Dec', st: 'New', notes: [] },
      { org: 'Metro Brokers', people: 90, need: 'Own limits for numbers and storage', phone: '+91 90000 18455', at: '2 Dec', st: 'Contacted', notes: ['Called on 3 Dec. Sending a quote next week. (Priya M.)'] }
    ]
  };
  /* other parts of the prototype (the workspace billing page) can put a request in VelBEE's queue */
  window.vbAdminQueue = {
    credits: function (org, n, why) { var r = { org: org, n: +String(n).replace(/\D/g, '') || 0, at: '13 Dec', why: why || '', st: 'New', price: 0 }; H.shared.credits.unshift(r); return r; },
    enterprise: function (org, need, phone, people) { var r = { org: org, people: people || 0, need: need || '', phone: phone || '', at: '13 Dec', st: 'New', notes: [] }; H.shared.enterprise.unshift(r); return r; }
  };

  /* ---------- pop-ups ---------- */
  var box = U.dialog('cx-dlg'); box.classList.add('cx-modal');
  var view = null; /* what the open pop-up does */
  function head(title) { return '<div class="modal-head"><h2 id="cx-dlg-h">' + esc(title) + '</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div>'; }
  function control(f, i) {
    var id = 'cxf-' + i, v = f.v == null ? '' : f.v;
    if (f.t === 'check') return '<label class="check wide"><input type="checkbox" name="' + f.n + '"' + (f.v ? ' checked' : '') + '>' + esc(f.l) + '</label>';
    if (f.t === 'file') return '<div class="field wide"><label for="' + id + '">' + esc(f.l) + '</label><div class="drop">' + ico('upload') + '<span>Drop a file here, or choose one</span><input class="input" id="' + id + '" name="' + f.n + '" type="file"' + (f.types ? ' accept="' + f.types.replace('jpe?g', 'jpg|jpeg').split('|').map(function (x) { return '.' + x; }).join(',') + '"' : '') + '></div></div>';
    var c = f.t === 'select' ? '<select class="select" id="' + id + '" name="' + f.n + '">' + f.o.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'
      : f.t === 'textarea' ? '<textarea class="textarea" id="' + id + '" name="' + f.n + '" rows="' + (f.rows || 3) + '">' + esc(v) + '</textarea>'
        : '<input class="input" id="' + id + '" name="' + f.n + '" type="' + (f.t || 'text') + '" autocomplete="off" value="' + esc(v) + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + (f.ro ? ' readonly' : '') + '>';
    return '<div class="field' + (f.t === 'textarea' || f.w ? ' wide' : '') + '"><label for="' + id + '">' + esc(f.l) + (f.opt ? ' <span class="muted">optional</span>' : '') + '</label>' + c + (f.h ? '<span class="help">' + esc(f.h) + '</span>' : '') + '</div>';
  }
  /* o: title, intro, fields, verb, danger, check(values) returns an error, done(values).
     A field with live(value) shows { bad: '...' } or { ok: '...' } under it while you type. */
  H.form = function (o) {
    view = { form: o };
    box.classList.remove('modal--wide');
    box.innerHTML = '<form action="#" novalidate>' + head(o.title) + '<div class="modal-body">' + (o.intro ? '<p>' + esc(o.intro) + '</p>' : '') + (o.html || '') +
      '<div data-err></div><div class="form-grid">' + (o.fields || []).map(control).join('') + '</div></div><div class="modal-foot"><button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn btn--' + (o.danger ? 'danger-fill' : 'primary') + '">' + esc(o.verb) + '</button></div></form>';
    U.enhance(box); box.showModal();
    (o.fields || []).forEach(function (f, i) { if (f.live) liveCheck(f, i); });
  };
  function liveCheck(f, i) {
    var el = $('#cxf-' + i, box); if (!el) return;
    var out = $('[data-live="' + f.n + '"]', box);
    if (!out) { out = d.createElement('span'); out.setAttribute('data-live', f.n); out.setAttribute('role', 'status'); el.parentNode.appendChild(out); }
    var r = el.value.trim() ? f.live(el.value.trim()) : null;
    out.className = r ? 'help ' + (r.bad ? 'help--error' : 'cx-ok') : '';
    out.textContent = r ? r.bad || r.ok : '';
    el.setAttribute('aria-invalid', r && r.bad ? 'true' : 'false');
  }
  box.addEventListener('input', function (e) {
    var o = view && view.form; if (!o) return;
    (o.fields || []).forEach(function (f, i) { if (f.live && e.target.name === f.n) liveCheck(f, i); });
  }, true);
  /* a pop-up to read, with its own buttons: acts is { name: fn } */
  H.show = function (title, html, foot, acts, wide) {
    view = { acts: acts || {} };
    box.classList.toggle('modal--wide', !!wide);
    box.innerHTML = head(title) + '<div class="modal-body">' + html + '</div><div class="modal-foot"><button type="button" class="btn" data-close>Close</button>' + (foot || '') + '</div>';
    U.enhance(box); if (!box.open) box.showModal();
  };
  H.close = function () { box.close(); };
  U.own(box, function () {}, function () {}, function (t) {
    var a = t.dataset.act; if (a && view && view.acts && view.acts[a]) view.acts[a](t.dataset.i, t);
  });
  box.addEventListener('submit', function (e) {
    var o = view && view.form; if (!o) return;
    var form = e.target, v = {}, bad = '', el = null;
    (o.fields || []).forEach(function (f) {
      var c = form.elements[f.n]; v[f.n] = f.t === 'check' ? c.checked : String(c.value).trim();
      if (bad) return;
      if (f.t === 'file' && v[f.n]) { bad = fileBad(f, c.files[0]); if (bad) el = c; }
      else if (f.t !== 'check' && !f.opt && !v[f.n]) { bad = f.t === 'select' ? 'Choose ' + f.l.toLowerCase() + '.' : f.t === 'file' ? 'Choose a file first.' : 'Fill in "' + f.l + '".'; el = c; }
      else if (f.t === 'email' && v[f.n] && !/^\S+@\S+\.\S+$/.test(v[f.n])) { bad = 'Enter an email such as name@mail.com.'; el = c; }
      else if (f.n === 'pw' && v.pw === 'wrong') { bad = 'That password does not match. Try again, or reset it.'; el = c; }
    });
    if (!bad && o.check) bad = o.check(v) || '';
    if (bad) { $('[data-err]', box).innerHTML = U.error(bad); if (el) el.focus(); return; }
    box.close(); o.done(v); H.draw();
  });
  /* a file field says at once when the file cannot be used */
  function fileBad(f, file) { return window.vbBadFile(file, f.types, f.mb || 9, f.words); }
  box.addEventListener('change', function (e) {
    var o = view && view.form; if (!o || e.target.type !== 'file') return;
    var f = (o.fields || []).filter(function (x) { return x.n === e.target.name; })[0]; if (!f) return;
    var bad = e.target.files[0] ? fileBad(f, e.target.files[0]) : '';
    $('[data-err]', box).innerHTML = bad ? U.error(bad) : '';
    if (bad) e.target.value = '';
  });
  H.password = { n: 'pw', l: 'Your password', t: 'password', w: true, h: 'Asked again for sensitive actions.' };

  /* ---------- the apps ---------- */
  var apps = [], drawn = null;
  H.tab = {};
  H.app = function (app) {
    apps.push(app);
    Object.keys(app.pages).forEach(function (name) {
      var sec = d.getElementById('v-' + name); if (!sec) return;
      var root = d.createElement('div'); root.className = 'cx-root'; sec.appendChild(root);
      U.own(root, function (el) {
        if (el.hasAttribute('data-find')) {
          var scope = el.closest('.card') || $('.cx-body', root), q = el.value.toLowerCase(), n = 0;
          if (el.closest('.cx-bar')) scope = $('.cx-body', root);
          var items = $$('tbody tr, .rows > li, .cx-item', scope);
          items.forEach(function (r) { r.hidden = r.textContent.toLowerCase().indexOf(q) < 0; if (!r.hidden) n++; });
          var none = $('[data-none]', scope); if (!none) { none = d.createElement('p'); none.className = 'muted'; none.setAttribute('data-none', ''); scope.appendChild(none); }
          none.textContent = 'Nothing matches. Try a shorter word.'; none.hidden = !(q && items.length && !n);
        } else if (el.dataset.bind && app.bind) app.bind(el.dataset.bind, el.type === 'checkbox' ? el.checked : el.value);
        else if (el.dataset.keep && app.keep) app.keep[el.dataset.keep] = el.value;
      }, function (el) {
        if (el.dataset.bind && app.bind) app.bind(el.dataset.bind, el.type === 'checkbox' ? el.checked : el.value);
        var a = el.dataset.act, fn = a && app.act[a];
        if (!fn) return;
        setTimeout(function () { fn(el.dataset.i, el); H.draw(); }, 0);
      }, function (t) {
        var box2 = $('.cx', root);
        if (t.hasAttribute('data-menu')) { box2.classList.toggle('is-open'); return; }
        if (t.dataset.tab) { H.tab[name] = t.dataset.tab; H.draw(); return; }
        var a = t.dataset.act, fn = a && app.act[a]; if (!fn) return;
        fn(t.dataset.i, t); H.draw();
      });
    });
    H.draw();
  };
  function side(app, cur) {
    var mark = '<div class="rail-top"><a class="rail-brand" href="#' + app.home + '" aria-label="' + esc(app.title) + ', overview"><img class="brand-full" src="logo/velbee-logo-on-dark.svg" alt="VelBEE"></a></div>';
    var out = '<nav class="rail rail--side cx-side" aria-label="' + esc(app.title) + ' menu">' + mark +
      '<div class="rail-ws"><span class="avatar">' + app.badge + '</span><span class="rail-text"><b>' + esc(app.org) + '</b><span>' + esc(app.title) + '</span></span></div>';
    app.groups.forEach(function (g) {
      var links = g[1].filter(function (i) { return !app.hidden || !app.hidden(i[0]); });
      if (!links.length) return;
      if (g[0]) out += '<span class="rail-grp">' + esc(g[0]) + '</span>';
      links.forEach(function (i) {
        var n = i[3] ? i[3]() : 0;
        out += '<a href="#' + i[0] + '"' + (i[0] === cur ? ' aria-current="page"' : '') + '>' + ico(i[1]) + '<span class="rail-text">' + esc(i[2]) + '</span>' + (n ? '<span class="count count--lime">' + n + '</span>' : '') + '</a>';
      });
    });
    var me = app.me.map(function (x) { return typeof x === 'function' ? x() : x; });
    return out + '<div class="end"><a href="#' + app.out + '">' + ico('logout') + '<span class="rail-text">Sign out</span></a>' + (app.account ? '<a class="rail-me" href="#' + app.account + '"' + (cur === app.account ? ' aria-current="page"' : '') + ' aria-label="My account, ' + esc(me[1]) + '">' : '<div class="rail-me">') + '<span class="avatar avatar--lime">' + me[0] + '</span><span class="rail-text"><b>' + esc(me[1]) + '</b><span>' + esc(me[2]) + '</span></span>' + (app.account ? '</a>' : '</div>') + '</div></nav>';
  }
  /* core.js adds the "show a state" bar to the page; keep it, and its state box, inside the main column */
  var bars = {};
  function place(sec) {
    var bar = $('.vb-states', sec), main = $('.cx-main', sec);
    if (bar) bars[sec.id] = bar; else bar = bars[sec.id];
    if (bar && main && bar.parentNode !== main) main.appendChild(bar);
  }
  new MutationObserver(function (list) {
    list.forEach(function (m) { if (/^v-(con|adm)-/.test(m.target.id || '')) place(m.target); });
  }).observe(d.body, { childList: true, subtree: true });
  H.draw = function () {
    var name = location.hash.slice(1), app = apps.filter(function (a) { return a.pages[name]; })[0];
    var root = app && $('#v-' + name + ' > .cx-root');
    if (drawn && drawn !== root) drawn.innerHTML = '';
    if (!root) { drawn = null; return; }
    var same = drawn === root, focus = same && d.activeElement && root.contains(d.activeElement) ? [d.activeElement.dataset.act, d.activeElement.dataset.i, d.activeElement.dataset.tab] : null;
    var y = window.scrollY, page = app.pages[name], sec = root.parentNode;
    drawn = root;
    if (page.bare) { sec.className = 'view' + (page.signin ? ' signin-wrap' : ''); root.style.width = '100%'; if (page.signin) { root.style.display = 'grid'; root.style.justifyItems = 'center'; } root.innerHTML = page.body(); }
    else {
      sec.className = 'view cx-view';
      var tab = H.tab[name] || (page.tabs && page.tabs[0][0]);
      var guard = app.guard && app.guard(name);
      root.innerHTML = '<div class="cx">' + side(app, page.parent || name) + '<button type="button" class="cx-scrim" data-menu aria-label="Close the menu"></button><div class="cx-main">' +
        '<div class="cx-bar"><button type="button" class="icon-btn cx-menu" data-menu aria-label="Open the menu">' + ico('menu') + '</button>' + app.bar(name) + '</div>' +
        (app.strip ? app.strip(name) : '') +
        '<header class="cx-head"><div>' + (page.back ? '<ol class="crumbs"><li><a href="#' + page.back[0] + '">' + esc(page.back[1]) + '</a></li><li aria-hidden="true">/</li><li aria-current="page">' + esc(typeof page.title === 'function' ? page.title() : page.title) + '</li></ol>' : '') + '<h3>' + esc(typeof page.title === 'function' ? page.title() : page.title) + '</h3><p class="muted">' + esc(typeof page.sub === 'function' ? page.sub() : page.sub || '') + '</p></div>' +
        (!guard && page.top ? '<div class="row">' + page.top(tab) + '</div>' : '') + '</header>' +
        '<div class="cx-body">' + (guard || ((page.tabs ? H.tabs(page.tabs, tab) : '') + page.body(tab))) + '</div></div></div>';
      if (app.after) app.after(root, name);
      place(sec);
    }
    $$('.table-scroll td', root).forEach(function (td) {
      if (td.querySelector('button, input, select')) return;
      if (td.textContent.trim().length > 46) td.classList.add('is-long');
    });
    U.enhance(root);
    if (same) {
      window.scrollTo(0, y);
      if (focus && (focus[0] || focus[2])) { var f = $$('button, input', root).filter(function (x) { return x.dataset.act === focus[0] && x.dataset.i === focus[1] && x.dataset.tab === focus[2]; })[0]; if (f && !f.disabled) f.focus({ preventScroll: true }); }
    }
  };
  window.addEventListener('hashchange', function () { if (box.open) box.close(); H.draw(); });

  /* ---------- sign in, one for each console ---------- */
  H.signin = function (o) {
    var st = 'normal', tries = 0, show = false, email = o.email;
    var MSG = {
      wrong: ['red', 'The email or password does not match. Try again, or reset your password.'],
      locked: ['red', 'Too many tries. Try again in 15 minutes, or reset your password now.'],
      disabled: ['amber', 'This account is turned off. Ask ' + o.who + ' to turn it back on.'],
      blocked: ['amber', o.blocked[1]]
    };
    var chips = [['normal', 'Normal'], ['wrong', 'Wrong password'], ['locked', 'Locked'], ['disabled', 'Account off'], ['blocked', o.blocked[0]]];
    return {
      bare: true, signin: true,
      body: function () {
        return '<div class="auth"><div class="auth-side"><span class="wordmark"><img class="brand-logo" src="logo/velbee-logo-on-dark.svg" alt="VelBEE"></span><h3>' + esc(o.line) + '</h3><p>' + esc(o.name) + ' at ' + esc(o.host) + '</p></div>' +
          '<form class="auth-form" action="#" novalidate><h3>Sign in</h3>' + (MSG[st] ? H.banner(MSG[st][0], MSG[st][1]) : '') +
          '<div class="field"><label for="' + o.id + '-e">Email</label><input class="input" id="' + o.id + '-e" name="email" type="email" autocomplete="off" value="' + esc(email) + '"></div>' +
          '<div class="field"><label for="' + o.id + '-p">Password</label><div class="input-group"><input class="input" id="' + o.id + '-p" name="password" type="' + (show ? 'text' : 'password') + '" autocomplete="off" value="samplepass"><button type="button" class="btn" data-act="' + o.id + 'show">' + (show ? 'Hide' : 'Show') + '</button></div></div>' +
          '<div class="row row--between"><a class="link" href="#' + o.id + '-forgot">Forgot password?</a></div>' +
          '<button type="submit" class="btn btn--primary btn--lg btn--block" data-act="' + o.id + 'go"' + (st === 'locked' ? ' disabled' : '') + '>Sign in</button>' +
          '<div class="cx-auth-states"><span class="muted xs">Prototype: show a sign-in state. The password "wrong" is refused.</span><div class="cx-pick">' + chips.map(function (c) { return '<button type="button" class="chip" data-act="' + o.id + 'state" data-i="' + c[0] + '" aria-pressed="' + (st === c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') + '</div></div></form></div>';
      },
      acts: (function () {
        var a = {};
        a[o.id + 'show'] = function () { show = !show; };
        a[o.id + 'state'] = function (i) { st = i; tries = 0; };
        a[o.id + 'go'] = function (i, t) {
          var f = t.closest('form'); email = f.elements.email.value.trim();
          if (st === 'disabled' || st === 'blocked') return;
          if (!/^\S+@\S+\.\S+$/.test(email)) { st = 'wrong'; return; }
          if (f.elements.password.value === 'wrong' || !f.elements.password.value) { tries++; st = tries >= 5 ? 'locked' : 'wrong'; return; }
          st = 'normal'; tries = 0; location.hash = o.home; say('Signed in.');
        };
        return a;
      })()
    };
  };

  /* ---------- forgot and reset password, one set for each console ---------- */
  H.recover = function (o) {
    var sent = '', err = '', bad = false, resetErr = '';
    var side = function (head, text) { return '<div class="auth"><div class="auth-side"><span class="wordmark"><img class="brand-logo" src="logo/velbee-logo-on-dark.svg" alt="VelBEE"></span><h3>' + esc(head) + '</h3><p>' + esc(text) + '</p></div><form class="auth-form" action="#" novalidate>'; };
    var back = '<a class="link" href="#' + o.id + '-signin">Back to sign in</a>';
    var acts = {};
    acts[o.id + 'send'] = function (i, t) { var v = t.closest('form').elements.email.value.trim(); err = /^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter an email such as name@mail.com.'; sent = err ? '' : v; };
    acts[o.id + 'again'] = function () { sent = ''; };
    acts[o.id + 'link'] = function (i) { bad = i === 'old'; resetErr = ''; };
    acts[o.id + 'set'] = function (i, t) {
      var f = t.closest('form').elements, a = f.a.value, b = f.b.value;
      resetErr = a.length < 10 || !/[a-z]/i.test(a) || !/[0-9]/.test(a) ? 'Use at least 10 characters, with a letter and a number.' : a !== b ? 'The two passwords do not match. Type them again.' : '';
      if (resetErr) return;
      sent = ''; location.hash = o.id + '-signin'; say('Password changed. Sign in with the new one.');
    };
    var forgot = { bare: true, signin: true, body: function () {
      return side('Get back into your account.', o.name + ' at ' + o.host) + (sent
        ? '<h3>Check your email</h3>' + H.banner('green', 'If ' + esc(sent) + ' has an account here, a reset link is on its way. It works once, for 60 minutes.') + '<a class="btn btn--primary btn--lg btn--block" href="#' + o.id + '-reset">Prototype: open the reset link</a><button type="button" class="btn btn--block" data-act="' + o.id + 'again">Use another email</button>'
        : '<h3>Forgot password</h3><p>Enter your email and we send a link to set a new password.</p>' + (err ? H.banner('red', err) : '') + '<div class="field"><label for="' + o.id + '-fe">Email</label><input class="input" id="' + o.id + '-fe" name="email" type="email" autocomplete="off" value="' + esc(o.email) + '"></div><button type="submit" class="btn btn--primary btn--lg btn--block" data-act="' + o.id + 'send">Send reset link</button>') + back + '</form></div>';
    } };
    var reset = { bare: true, signin: true, body: function () {
      return side('Set a new password.', o.name + ' at ' + o.host) + (bad
        ? '<h3>This link no longer works</h3><p>Reset links work once, for 60 minutes. Ask for a new one.</p><a class="btn btn--primary btn--lg btn--block" href="#' + o.id + '-forgot">Send a new link</a>'
        : '<h3>New password</h3>' + (resetErr ? H.banner('red', resetErr) : '') + '<div class="field"><label for="' + o.id + '-ra">New password</label><input class="input" id="' + o.id + '-ra" name="a" type="password" autocomplete="new-password"><span class="help">At least 10 characters, with a letter and a number.</span></div><div class="field"><label for="' + o.id + '-rb">Type it again</label><input class="input" id="' + o.id + '-rb" name="b" type="password" autocomplete="new-password"></div><button type="submit" class="btn btn--primary btn--lg btn--block" data-act="' + o.id + 'set">Set password</button>') + back +
        '<div class="cx-auth-states"><span class="muted xs">Prototype: show a link state.</span><div class="cx-pick">' + [['ok', 'Good link'], ['old', 'Used or expired']].map(function (c) { return '<button type="button" class="chip" data-act="' + o.id + 'link" data-i="' + c[0] + '" aria-pressed="' + (bad === (c[0] === 'old')) + '">' + c[1] + '</button>'; }).join('') + '</div></div></form></div>';
    } };
    return { forgot: forgot, reset: reset, acts: acts };
  };

  /* ====================================================================== */
  /*                       Organisation owner console                       */
  /* ====================================================================== */
  function lum(h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function ratio(h) { return 1.05 / (lum(h) + 0.05); }
  H.ratio = ratio;
  H.hex = function (v) { return /^#[0-9a-fA-F]{6}$/.test(v); };
  H.contrast = function (h) { var r = ratio(h); return r >= 4.5 ? H.banner('green', 'White text passes on this colour (' + r.toFixed(1) + ' to 1).') : H.banner('red', 'Text would be hard to read (' + r.toFixed(1) + ' to 1). Pick a darker colour.'); };
  H.swatches = function (act, list, cur) { return '<div class="cx-pick">' + list.map(function (c) { return '<button type="button" class="cx-swatch" style="background:' + c + '" data-act="' + act + '" data-i="' + c + '" aria-pressed="' + (c === cur) + '" aria-label="Colour ' + c + '"></button>'; }).join('') + '</div>'; };
  if (!d.getElementById('v-con-overview')) return;
  var btn = H.btn, tag = H.tag, card = H.card, table = H.table, acts = H.acts, money = H.money, rows = H.rows, state = H.state, banner = H.banner, sel = H.sel, sw = H.sw, form = H.form, show = H.show, ask = U.ask;

  var PLANS = { Starter: { m: 1999, y: 19990, people: 5, ws: 1, num: 1, credits: 2000 }, Growth: { m: 5999, y: 59990, people: 20, ws: 3, num: 3, credits: 10000 }, Scale: { m: 14999, y: 149990, people: 75, ws: 10, num: 10, credits: 30000 } };
  var NUM_PRICE = 799, DOM_PRICE = 499;
  var ORG = 'Sunrise Group';
  /* every status and tag the company can recolour: group, name, colour from the kit */
  var COLOURS = [['blue', 'Blue'], ['teal', 'Teal'], ['amber', 'Amber'], ['violet', 'Violet'], ['orange', 'Orange'], ['green', 'Green'], ['red', 'Red'], ['grey', 'Grey'], ['line', 'Outline']];
  var STATUSES = [
    ['Lead stage', 'New', 'blue'], ['Lead stage', 'Contacted', 'teal'], ['Lead stage', 'Visit booked', 'amber'], ['Lead stage', 'Visit done', 'violet'], ['Lead stage', 'Negotiation', 'orange'], ['Lead stage', 'Booked', 'green'], ['Lead stage', 'Lost', 'grey'],
    ['Lead score', 'Hot', 'red'], ['Lead score', 'Warm', 'amber'], ['Lead score', 'Cold', 'blue'], ['Lead status', 'Active', 'green'], ['Lead status', 'Unassigned', 'grey'],
    ['Unit', 'Available', 'green'], ['Unit', 'On hold', 'amber'], ['Unit', 'Booked', 'blue'], ['Unit', 'Sold', 'grey'],
    ['Money and tasks', 'Paid', 'green'], ['Money and tasks', 'Payment due', 'amber'], ['Money and tasks', 'Overdue', 'red'],
    ['Lead tag', 'NRI', 'violet'], ['Lead tag', 'Investor', 'teal'], ['Lead tag', 'Loan needed', 'amber'], ['Lead tag', 'Vastu', 'line'], ['Lead tag', 'Ready to move', 'green'], ['Lead tag', 'Site visit asked', 'blue'], ['Lead tag', 'Do not disturb', 'red'], ['Lead tag', 'Sample', 'line'], ['Lead tag', 'Needs manager', 'amber']
  ];
  function freshColours() { return STATUSES.map(function (s) { return { g: s[0], n: s[1], c: s[2] }; }); }
  function colourName(c) { return COLOURS.filter(function (x) { return x[0] === c; })[0][1]; }
  var PERIODS = {
    'This month': { sub: '1 to 13 December', x: ['1-2', '3-4', '5-6', '7-8', '9-10', '11-13'], k: 1, w: [0.13, 0.17, 0.11, 0.18, 0.2, 0.21] },
    'Last month': { sub: 'November', x: ['1-5', '6-10', '11-15', '16-20', '21-25', '26-30'], k: 2.1, w: [0.15, 0.18, 0.14, 0.2, 0.17, 0.16] },
    'Last 3 months': { sub: 'October to 13 December', x: ['1-15 Oct', '16-31 Oct', '1-15 Nov', '16-30 Nov', '1-6 Dec', '7-13 Dec'], k: 5.4, w: [0.18, 0.2, 0.19, 0.2, 0.11, 0.12] },
    'Last 6 months': { sub: 'July to 13 December', x: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec so far'], k: 10.4, w: [0.14, 0.16, 0.18, 0.21, 0.21, 0.1] }
  };

  var S = {
    keep: { name: 'Sunrise Group', gstin: '36ABCDE1234F1Z5', addr: 'Plot 12, Road 4, Gachibowli, Hyderabad 500032', bstate: 'Telangana', bemail: 'accounts@sunrise.example', retention: '' },
    ws: [
      { n: 'Sunrise Developers', type: 'Builder', slug: 'sunrise', st: 'Active', people: 11, leads: 412, visits: 96, books: 7 },
      { n: 'Sunrise Realty Partners', type: 'Broker', slug: 'sunrise-realty', st: 'Active', people: 5, leads: 138, visits: 31, books: 2 },
      { n: 'Sunrise West Projects', type: 'Builder', slug: 'sunrise-west', st: 'Archived', people: 0, leads: 64, visits: 0, books: 0 }
    ],
    people: [['Ravi Kumar', 'ravi@sunrise.example', 'Sunrise Developers', 'Workspace admin', 'Active'], ['Sneha N.', 'sneha@sunrise.example', 'Sunrise Developers', 'Team leader', 'Active'], ['Sanjay Rao', 'sanjay@sunrise.example', 'Sunrise Developers', 'Agent', 'Active'], ['Farah Ali', 'farah@sunrise.example', 'Sunrise Realty Partners', 'Workspace admin', 'Active'], ['Vikram Das', 'vikram@sunrise.example', 'Sunrise Realty Partners', 'Agent', 'Invited'], ['Deepa Iyer', 'deepa@sunrise.example', 'Sunrise Developers', 'Agent', 'Disabled']],
    admins: [{ n: 'Anil Varma', e: 'anil@sunrise.example', role: 'Owner', st: 'Active' }, { n: 'Ravi Kumar', e: 'ravi@sunrise.example', role: 'Organisation admin', st: 'Active' }, { n: 'Meena Shah', e: 'meena@sunrise.example', role: 'Organisation admin', st: 'Pending' }],
    transfer: null, aiOff: false, sum: {},
    held: [['Kiran Tiwari', 'Sunrise Developers', 'Same phone as an open lead', 'Today, 8:40 am'], ['Sana Joshi', 'Sunrise Realty Partners', 'Project not chosen on the form', 'Yesterday'], ['Unknown caller +91 90000 41122', 'Sunrise Developers', 'Form guard was not sure this is a person', '11 Dec']],
    as: 'Owner', period: 'This month', metric: 'leads', used: 6200, extra: 0, nums: 0, colours: freshColours(), mode: 'Light',
    check: [['Create a workspace', true, 'con-workspaces'], ['Invite your people', true, 'con-people'], ['Add billing details', true, 'con-billing'], ['Add your logo and colour', false, 'con-branding'], ['Connect a lead source', false, 'con-integrations'], ['Choose how long data is kept', false, 'con-data']],
    mods: [['CRM core', 'available', true, true], ['Lead capture', 'available', true, true], ['Site visits', 'available', true, true], ['Real estate pack', 'available', true, true], ['Shared inbox', 'available', true, true], ['Marketing', 'available', true, true], ['Analytics and reports', 'available', true, true], ['Automations', 'available', true, true], ['Team chat', 'available', true, true], ['Expenses', 'available', true, true], ['HR', 'available', false, false], ['Support', 'available', true, true], ['AI chat', 'preview', true, false], ['AI calls', 'preview', true, false], ['Calls', 'available', true, true], ['Linked WhatsApp', 'coming soon', false, false], ['Store and payments', 'available', true, false], ['Custom domain', 'available', true, false, 'added for you'], ['Outgoing webhooks', 'available', true, false, 'added for you']].map(function (m) { return { n: m[0], st: m[1], on: m[2], had: m[2], def: m[3], extra: m[4], req: '' }; }),
    reqDemo: {},
    notes: [['Payment received for invoice VB-2026-000412', 'Billing', '2 Dec, 11:04 am', false], ['Export is ready to download', 'Data', 'Today, 7:15 am', true], ['VelBEE support ended their read-only visit', 'Support access', '9 Dec, 5:30 pm', true], ['Terms of service changed. Please accept.', 'Legal', '8 Dec', false]],
    prefs: { Billing: [1, 0, 0], Security: [1, 1, 0], 'Data and privacy': [1, 0, 0], 'Support access': [1, 1, 0], 'Product news': [0, 0, 0] },
    digest: true, digestAt: '8:00 am', push: 'off', devices: ['Chrome on Windows, this computer', 'Safari on iPhone'],
    log: [['13 Dec, 9:10 am', 'Ravi Kumar', 'Changed a role', 'Sunrise Developers', 'Hyderabad'], ['12 Dec, 6:02 pm', 'Anil Varma', 'Exported 412 leads', 'Sunrise Developers', 'Hyderabad'], ['9 Dec, 4:45 pm', 'VelBEE staff: Asha (support)', 'Viewed settings, read only', 'Sunrise Developers', 'VelBEE office'], ['9 Dec, 3:58 pm', 'Anil Varma', 'Gave VelBEE read-only access', 'All workspaces', 'Hyderabad'], ['7 Dec, 11:20 am', 'Farah Ali', 'Invited Vikram Das', 'Sunrise Realty Partners', 'Secunderabad'], ['2 Dec, 11:04 am', 'Anil Varma', 'Paid an invoice', 'Organisation', 'Hyderabad']],
    logWho: 'Everyone', logWs: 'All workspaces',
    sessions: [['Chrome on Windows', 'Hyderabad', 'Now', true], ['Safari on iPhone', 'Hyderabad', 'Today, 8:02 am'], ['Edge on Windows', 'Bengaluru', '6 Dec']],
    exports: [{ n: 'All data, Sunrise Developers', at: 'Today, 7:00 am', st: 'Ready', note: '48 MB zip. Link works until 20 Dec.' }, { n: 'Leads only, Sunrise Realty', at: '10 Dec', st: 'Failed', note: 'A file was too large. Try again.' }, { n: 'All data, organisation', at: '1 Nov', st: 'Expired', note: 'Request it again to download.' }],
    retention: { 'Call recordings': '1 year', 'Chat messages': '2 years', 'Lost leads': '2 years', 'Sign-in and access logs': '1 year' },
    del: null, legalHold: false,
    privacy: [{ n: 'Meera Rao', k: 'Copy of my data', at: '11 Dec', st: 'Verified' }, { n: 'Suresh K.', k: 'Delete my data', at: '8 Dec', st: 'On hold' }, { n: 'Neha Kapoor', k: 'Delete my data', at: '1 Dec', st: 'Completed' }],
    terms: false, consents: [['Terms of service', 'Version 3', '2 Jun 2026'], ['Privacy policy', 'Version 3', '2 Jun 2026'], ['Data processing terms', 'Version 2', '14 Jan 2026']],
    grant: null, grants: [['Invoice question', 'Asha (support)', '9 Dec, 3:58 pm', '2 hours', 'Ended by time'], ['Form not saving', 'Manoj (support)', '2 Nov, 10:00 am', '24 hours', 'Stopped by you']], preapprove: false,
    domains: [{ h: 'homes.sunrise.example', ws: 'Sunrise Developers', st: 'Pending verification', cert: 'Pending', exp: 'Not issued' }],
    tickets: [{ n: 'SR-108', s: 'GSTIN shows on the wrong invoice', st: 'Waiting', at: '10 Dec', m: [['You', 'The GSTIN on the November invoice is our old one.'], ['VelBEE support', 'We can see it. Please confirm the new number.']] }, { n: 'SR-097', s: 'Need help moving old leads', st: 'Resolved', at: '18 Nov', m: [['You', 'We have 3,000 leads in a sheet.'], ['VelBEE support', 'The import is done. Please check the counts.']] }],
    brand: { light: 'sunrise-logo.svg', dark: '', colour: '#61121F', on: 'workspace', saved: false },
    plan: 'Growth', cycle: 'Monthly', bst: 'Active', pending: null, dom: 1, gst: true,
    invoices: [['VB-2026-000412', '2 Dec 2026', 'Growth, December', 5999, 'Paid'], ['VB-2026-000371', '2 Nov 2026', 'Growth, November', 5999, 'Paid'], ['VB-2026-000329', '2 Oct 2026', 'Growth, October', 5999, 'Paid']],
    credit: [['VB-CN-2026-000018', '5 Nov 2026', 'Custom domain, 12 days not used', 'VB-2026-000371', 236]],
    pays: [['2 Dec 2026', 'VB-2026-000412', 7079, 'Card through PayU', 'Success'], ['2 Nov 2026', 'VB-2026-000371', 7079, 'UPI through PayU', 'Success'], ['2 Nov 2026', 'VB-2026-000371', 7079, 'Net banking through PayU', 'Failed']]
  };

  function wsNames() { return S.ws.map(function (w) { return w.n; }); }
  function live() { return S.ws.filter(function (w) { return w.st !== 'Archived'; }); }
  function sum(k) { return live().reduce(function (a, w) { return a + w[k]; }, 0); }
  function logIt(what, ws) { S.log.unshift(['13 Dec, just now', 'Anil Varma', what, ws || 'Organisation', 'Hyderabad']); }
  function slugState(s, self) {
    var RES = 'www api admin console webhooks ws auth help status app ads office workspace custom mail cdn static docs support billing staging test dev'.split(' ');
    if (!s) return 'Enter the web address.';
    if (!/^[a-z0-9](-?[a-z0-9])*$/.test(s)) return 'Use small letters, numbers and single dashes.';
    if (RES.indexOf(s) > -1) return 'That address is reserved. Choose another.';
    if (S.ws.some(function (w) { return w !== self && w.slug === s; })) return 'That address is taken. Choose another.';
    return '';
  }
  function gstinOk(v) { return /^\d{2}[A-Z]{5}\d{4}[A-Z]\d[A-Z][A-Z\d]$/.test(v); }

  function owner() { return S.as === 'Owner'; }
  function count(w, k, p) { return Math.round(w[k] * PERIODS[p || S.period].k); }
  function total(k) { return live().reduce(function (a, w) { return a + count(w, k); }, 0); }
  var METRICS = [['leads', 'Leads'], ['visits', 'Site visits'], ['books', 'Bookings']];
  function buckets() {
    var P = PERIODS[S.period], n = total(S.metric), vals = P.w.map(function (w) { return Math.round(n * w); });
    vals[vals.length - 1] += n - vals.reduce(function (a, b) { return a + b; }, 0);
    return vals.map(function (v, i) { return [P.x[i], Math.max(0, v)]; });
  }
  function chart() {
    var list = buckets(), max = Math.max.apply(null, list.map(function (x) { return x[1]; })) || 1, label = METRICS.filter(function (m) { return m[0] === S.metric; })[0][1];
    return card(label + ' over time', '<div class="seg" role="group" aria-label="What to chart">' + METRICS.map(function (m) { return '<button type="button" data-act="metric" data-i="' + m[0] + '" aria-selected="' + (S.metric === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<div class="cx-chart" role="img" aria-label="' + esc(label + ', ' + list.map(function (x) { return x[0] + ' ' + x[1]; }).join(', ')) + '"><div class="bars">' + list.map(function (x, i) { return '<div class="bar" style="height:' + Math.max(2, Math.round(x[1] / max * 100)) + '%"><b>' + x[1] + '</b></div>'; }).join('') + '</div>' +
      '<div class="bars-x">' + list.map(function (x) { return '<span>' + esc(x[0]) + '</span>'; }).join('') + '</div></div>', tag(PERIODS[S.period].sub, 'line'));
  }
  function overview() {
    var left = S.check.filter(function (c) { return !c[1]; }).length;
    var max = Math.max.apply(null, live().map(function (w) { return count(w, 'leads'); }));
    var per = S.period.toLowerCase();
    return (S.terms ? '' : banner('amber', 'New terms apply from 13 December 2026. Read and accept them to keep using VelBEE.', '<a class="btn" href="#con-consent">Read and accept</a>')) +
      '<div class="grid-4">' + H.kpi('People', String(sum('people')), 'in ' + live().length + ' workspaces') + H.kpi('Leads', total('leads').toLocaleString('en-IN'), per) + H.kpi('Site visits', total('visits').toLocaleString('en-IN'), per) + H.kpi('Bookings', total('books').toLocaleString('en-IN'), per) + '</div>' +
      chart() +
      card('Across workspaces', table(['Workspace', 'Leads', '>Visits', '>Bookings', '>Booked from leads'], live().map(function (w) {
        var l = count(w, 'leads');
        return ['<b>' + esc(w.n) + '</b>', '<div class="row">' + H.meter(l, max) + '<span>' + l + '</span></div>', count(w, 'visits'), count(w, 'books'), l ? (count(w, 'books') / l * 100).toFixed(1) + '%' : '0%'];
      })), H.find('Search workspaces')) +
      '<div class="grid-2">' +
      card('Held leads', S.held.length ? rows(S.held.map(function (h, i) { return { icon: 'clock', tone: 'amber', title: h[0], sub: h[1] + '. ' + h[2] + '. ' + h[3], right: acts(btn('Add as lead', 'release', i), btn('Remove', 'unheld', i, 'ghost')) }; })) : state('check', 'No held leads', 'Leads that need a check before they reach your team show here.'), tag(S.held.length + ' waiting', S.held.length ? 'amber' : 'green')) +
      '<div data-ai>' + card('Weekly summary', H.chk('aioff', 0, !S.aiOff, 'Write a short summary with AI') + (S.aiOff
        ? banner('', 'AI is off. The numbers above are still up to date.')
        : live().map(function (w, i) {
          return '<div class="well stack"><b>' + esc(w.n) + '</b><p>' + esc(S.sum[i] ? 'Updated just now. ' : '') + esc(i === 0 ? 'Visits rose from 19 to 27. 9 buyers are still waiting for a reply, mostly from 99acres.' : 'Two bookings, both 2 BHK. Follow-up on 14 leads is more than 3 days late.') + '</p>' + acts(btn('Write again', 'resum', i, null, 'refresh')) + '</div>';
        }).join('') + '<p class="note">A summary is a suggestion. Check the numbers before you act.</p>')) + '</div>' +
      '</div>' +
      '<div class="grid-2">' +
      card('Search all workspaces', '<div class="row">' + H.find('Search by name, unit or phone') + '</div>' + rows([
        { icon: 'user', title: 'Priya Sharma', sub: 'Lead, Sunrise Developers, +91 98480 12345', right: btn('Open', 'open', 0) },
        { icon: 'user', title: 'Arjun Reddy', sub: 'Lead, Sunrise Realty Partners, +91 90100 22890', right: btn('Open', 'open', 1) },
        { icon: 'building', title: 'A-1204, Skyline Towers', sub: 'Unit, Sunrise Developers, ₹1.05 Cr', right: btn('Open', 'open', 0) },
        { icon: 'user', title: 'Sneha N.', sub: 'Team leader, Sunrise Developers', right: btn('Open', 'open', 0) }
      ])) +
      card('Set up your organisation', rows(S.check.map(function (c) { return { icon: c[1] ? 'check' : 'clock', tone: c[1] ? 'green' : '', title: c[0], sub: c[1] ? 'Done' : 'To do', right: c[1] ? '' : '<a class="btn" href="#' + c[2] + '">Open</a>' }; })), tag(left ? left + ' to do' : 'Done', left ? 'amber' : 'green')) +
      '</div>';
  }

  /* ---------- workspaces ---------- */
  function workspaces() {
    var lim = PLANS[S.plan].ws;
    return (live().length >= lim ? banner('amber', 'You have ' + live().length + ' of ' + lim + ' workspaces on ' + S.plan + '. Archive one or move to a bigger plan to add more.', '<a class="btn" href="#con-billing">See plans</a>') : '') +
      card('', H.find('Search workspaces') + table(['Workspace', 'Type', 'Address', '>People', 'Status', ''], S.ws.map(function (w, i) {
        return ['<b>' + esc(w.n) + '</b>', w.type, esc(w.slug) + '.velbee.com', w.people, tag(w.st), w.st === 'Archived' ? acts(btn('Restore', 'wsrestore', i)) : acts(btn('Open', 'open', i), btn('Manage', 'wsmanage', i))];
      })));
  }

  /* ---------- people ---------- */
  function people(t) {
    if (t === 'admins') {
      return (S.transfer ? banner('amber', 'Ownership is waiting for ' + S.transfer + ' to accept. ' + (owner() ? 'You stay the owner until then.' : 'The owner stays the same until then.'), owner() ? acts(btn('Cancel transfer', 'trcancel'), '<a class="btn" href="#con-transfer">See their page</a>') : '') : '') +
        card('Organisation admins', table(['Name', 'Email', 'Role', 'Status', ''], S.admins.map(function (a, i) {
          return ['<b>' + esc(a.n) + '</b>', esc(a.e), a.role, tag(a.st), a.role === 'Owner' || !owner() ? '' : a.st === 'Pending' ? acts(btn('Send again', 'admagain', i), btn('Cancel invite', 'admremove', i, 'danger')) : acts(btn('Remove', 'admremove', i, 'danger'))];
        }))) + card('Ownership', '<p>The owner pays the bills and can delete the organisation. Only one person is the owner.</p>' + (owner() ? acts(btn('Transfer ownership', 'transfer', null, null, null, !!S.transfer)) : '<p class="muted">Only the owner can transfer ownership or add and remove admins.</p>'));
    }
    return card('', '<div class="row">' + H.find('Search people') + '</div>' + table(['Name', 'Email', 'Workspace', 'Role', 'Status', ''], S.people.map(function (p, i) {
      return ['<b>' + esc(p[0]) + '</b>', esc(p[1]), esc(p[2]), esc(p[3]), tag(p[4]), acts(btn('View', 'person', i))];
    })));
  }

  /* ---------- usage ---------- */
  function usage() {
    var P = PLANS[S.plan];
    return '<div class="grid-2">' + card('This month', H.usage('People', sum('people'), P.people) + H.usage('Workspaces', live().length, P.ws) + H.usage('Phone and WhatsApp numbers', 2, P.num + S.nums) + H.usage('AI credits', S.used, P.credits + S.extra) + H.usage('Custom domains', S.domains.length, S.dom), tag(S.plan + ' plan')) +
      card('Also counted', H.usage('Storage', 18, 50, 'GB') + H.usage('Channel partners', 6, 100) + '<p class="note">Sample limits for storage and partners. Plan limits for people, workspaces, numbers and AI credits come from your plan.</p>' + acts('<a class="btn btn--primary" href="#con-billing">Change plan</a>')) + '</div>';
  }

  /* ---------- modules ---------- */
  function modules() {
    return card('', H.find('Search modules') + table(['Module', 'State', 'On by default', 'On for your company', ''], S.mods.map(function (m, i) {
      var can = m.st === 'available' || m.st === 'preview', req = m.req || S.reqDemo[m.n] || '';
      var right = req ? tag(req) + (req === 'Declined' ? ' ' + btn('Request again', 'modreq', i) : req === 'Requested' ? ' ' + btn('Cancel request', 'modunreq', i, 'ghost') : '')
        : m.st === 'coming soon' ? '' : (!can || (m.st === 'preview' && !m.had)) && !m.on ? btn('Request', 'modreq', i) : !m.on ? btn('See what people see', 'modoff', i, 'ghost') : '';
      return ['<b>' + esc(m.n) + '</b>' + (m.extra ? ' ' + tag(m.extra) : ''), tag(m.st.charAt(0).toUpperCase() + m.st.slice(1), m.st === 'not in your plan' ? 'line' : null), m.def ? 'Yes' : 'No', sw('modon', i, m.on, m.n + ' is on', m.st === 'coming soon' || m.st === 'not in your plan' || (m.st === 'preview' && !m.on && !m.had && m.req !== 'Approved')), '<div class="row">' + right + '</div>'];
    }))) + '<p class="note">When a module is off, its pages and menu entries are hidden for everyone. Other industry packs are not available yet.</p>';
  }

  /* ---------- notifications ---------- */
  function notifications(t) {
    if (t === 'prefs') {
      return card('What to tell me about', table(['About', 'In app', 'Email', 'Web push', 'Mobile push'], Object.keys(S.prefs).map(function (k) {
        var p = S.prefs[k];
        return ['<b>' + esc(k) + '</b>', sw('x', 0, true, k + ' in app', true), sw('pref', k + '|0', p[0], k + ' by email'), sw('pref', k + '|1', p[1], k + ' by web push', S.push !== 'on'), sw('pref', k + '|2', p[2], k + ' on mobile', true)];
      })) + '<p class="note">In-app is always on. Mobile push shows here once VelBEE turns it on.</p>') +
        '<div class="grid-2">' + card('Browser notifications', (S.push === 'on' ? banner('green', 'Browser notifications are on for this computer.') : S.push === 'blocked' ? banner('red', 'Your browser is blocking notifications. Open the lock icon beside the address and allow them, then try again.') : S.push === 'unsupported' ? banner('amber', 'This browser cannot show notifications. Use a current Chrome, Edge or Safari.') : '') +
          acts(btn(S.push === 'on' ? 'Turn off browser notifications' : 'Turn on browser notifications', 'push', null, 'primary')) +
          H.field('Prototype: show a browser state', sel('pushdemo', ['off', 'on', 'blocked', 'unsupported'], S.push, 'Browser state')) +
          (S.devices.length ? rows(S.devices.map(function (v, i) { return { icon: 'bell', title: v, sub: 'Gets notifications', right: btn('Remove', 'device', i) }; })) : '<p class="muted">No devices yet.</p>')) +
        card('Daily digest', H.chk('digest', 0, S.digest, 'Email me one summary a day') + H.field('Send at', sel('digestat', ['7:00 am', '8:00 am', '9:00 am', '6:00 pm'], S.digestAt, 'Digest time')) + '<div data-ai>' + H.chk('x', 0, false, 'Skip less important alerts (uses AI)') + '</div><p class="note">With AI off, every alert is sent and the digest is a plain list.</p>') + '</div>';
    }
    return card('', S.notes.length ? rows(S.notes.map(function (n, i) { return { icon: 'bell', tone: n[3] ? '' : 'amber', title: n[0], sub: n[1] + ', ' + n[2], right: n[3] ? '' : btn('Mark as read', 'read', i) }; })) : state('bell', 'Nothing new', 'Alerts about billing, data and access show here.'));
  }

  /* ---------- access log ---------- */
  function accessLog() {
    var who = ['Everyone', 'VelBEE staff'].concat(S.log.map(function (l) { return l[1]; }).filter(function (v, i, a) { return v.indexOf('VelBEE') && a.indexOf(v) === i; }));
    var list = S.log.filter(function (l) { return (S.logWho === 'Everyone' || (S.logWho === 'VelBEE staff' ? /VelBEE staff/.test(l[1]) : l[1] === S.logWho)) && (S.logWs === 'All workspaces' || l[3] === S.logWs); });
    return card('', '<div class="form-grid">' + H.field('Who', sel('logwho', who, S.logWho, 'Who')) + H.field('Workspace', sel('logws', ['All workspaces', 'Organisation'].concat(wsNames()), S.logWs, 'Workspace')) + '</div>' + H.find('Search the log') +
      table(['When', 'Who', 'What', 'Workspace', 'Where'], list.map(function (l) { return [esc(l[0]), /VelBEE staff/.test(l[1]) ? tag(l[1], 'violet') : esc(l[1]), esc(l[2]), esc(l[3]), esc(l[4])]; }), 'Nothing matches these filters.'));
  }

  /* ---------- security ---------- */
  function security() {
    return '<div class="grid-2">' + card('Where you are signed in', rows(S.sessions.map(function (s, i) { return { icon: 'globe', title: s[0], sub: s[1] + ', ' + s[2], right: s[3] ? tag('This device', 'green') : btn('Sign out', 'kill', i) }; })) + acts(btn('Sign out all other devices', 'killall', null, null, 'logout', S.sessions.length < 2))) +
      card('Password', '<p>Changing your password signs you out of other devices.</p>' + acts(btn('Change password', 'chpw', null, 'primary', 'lock')) + '<p class="muted">Email: anil@sunrise.example</p>' + acts(btn('Change email', 'chmail'))) + '</div>' +
      card('Sign-in log', table(['Time', 'Device', 'Place and IP', 'Result'], [['13 Dec, 9:02 am', 'Chrome on Windows', 'Hyderabad, 103.21.44.10', tag('Signed in')], ['12 Dec, 9:44 pm', 'Unknown browser', 'Pune, 49.36.12.90', tag('Wrong password')], ['12 Dec, 9:45 pm', 'Unknown browser', 'Pune, 49.36.12.90', tag('Locked')], ['6 Dec, 10:15 am', 'Edge on Windows', 'Bengaluru, 106.51.7.3', tag('Signed in')]]));
  }

  /* ---------- data ---------- */
  function data(t) {
    if (t === 'retention') return card('How long data is kept', Object.keys(S.retention).map(function (k) { return H.field(k, sel('retain', ['90 days', '1 year', '2 years', '5 years'], S.retention[k], k, k)); }).join('') + '<p class="note">Older items go to the recycle bin and are then removed. A legal hold stops removal.</p>' + acts(btn('Save retention', 'saveret', null, 'primary')));
    if (t === 'delete') {
      var body = !owner() ? '<p>Only the owner can ask to delete the organisation.</p>' : S.legalHold ? banner('red', 'On legal hold, cannot be deleted. Contact VelBEE support to ask why or to release it.')
        : !S.del ? '<p>Deleting removes every workspace, lead, file and message. A second person approves it, and then there is a waiting period in which you can cancel.</p>' + acts(btn('Request deletion', 'delreq', null, 'danger', 'trash'))
          : S.del === 'approval' ? banner('amber', 'Waiting for a second approval. Nothing has been deleted.', acts(btn('Cancel deletion', 'delcancel'))) + acts(btn('Prototype: approve it', 'delapprove', null, 'ghost'))
            : banner('red', 'Deletion is scheduled for 12 January 2027. Everything keeps working until then.', acts(btn('Cancel deletion', 'delcancel')));
      return card('Delete the organisation', body + H.chk('hold', 0, S.legalHold, 'Prototype: show a legal hold'));
    }
    return card('Export jobs', table(['What', 'Requested', 'Status', 'Note', ''], S.exports.map(function (x, i) {
      return ['<b>' + esc(x.n) + '</b>', esc(x.at), tag(x.st), esc(x.note), acts(x.st === 'Ready' ? btn('Download zip', 'exzip', i, null, 'download') : x.st === 'Failed' || x.st === 'Expired' ? btn('Request again', 'exagain', i) : btn('Check status', 'exstep', i, null, 'refresh'))];
    })), btn('New export', 'export', null, 'primary', 'plus'));
  }

  /* ---------- privacy ---------- */
  function privacy(t) {
    if (t === 'consent') return (S.terms ? banner('green', 'You accepted the current terms.') : banner('amber', 'There are new terms to accept.', '<a class="btn" href="#con-consent">Read and accept</a>')) +
      card('Consent history', table(['Document', 'Version', 'Accepted on', ''], S.consents.map(function (c, i) { return ['<b>' + esc(c[0]) + '</b>', esc(c[1]), esc(c[2]), acts(btn('Read', 'readdoc', i))]; })));
    return card('Privacy requests', H.find('Search requests') + table(['From', 'Asks for', 'Received', 'Status', ''], S.privacy.map(function (p, i) {
      return ['<b>' + esc(p.n) + '</b>', esc(p.k), esc(p.at), tag(p.st), acts(btn('Open', 'preq', i))];
    })));
  }

  /* ---------- support access ---------- */
  function supportAccess() {
    var g = S.grant;
    return '<div class="grid-2">' + card('Read-only access for VelBEE', g
      ? banner('amber', 'VelBEE support can view your workspaces until ' + g.until + '. They cannot change anything.') + H.facts([['Reason', esc(g.why)], ['Given for', esc(g.hours)], ['Given by', 'Anil Varma']]) + acts(btn('Stop access now', 'stopgrant', null, 'danger', 'lock'))
      : '<p>VelBEE staff cannot see your data unless you allow it. Access is read only and ends by itself.</p>' + acts(btn('Give VelBEE read-only access', 'grant', null, 'primary', 'eye'))) +
      card('Approve ahead', H.chk('preapprove', 0, S.preapprove, 'Allow read-only access when I open a support request') + '<p class="note">Each visit is still limited in time and shows in the access log.</p>') + '</div>' +
      card('History', table(['Reason', 'Who', 'Started', 'Length', 'How it ended'], S.grants.map(function (r) { return r.map(esc); })));
  }

  /* ---------- integrations ---------- */
  function integrations() {
    var L = ['WhatsApp', 'Meta lead ads', 'Google ads', '99acres', 'MagicBricks', 'Calls', 'Calendar', 'Email sending'];
    var ST = [['Ready to connect', 'Ready to connect', 'Ready to connect', 'Ready to connect', 'Needs attention', 'Ready to connect', 'Ready to connect', 'Ready to connect'], ['Ready to connect', 'Ready to connect', 'Ready to connect', 'Ready to connect', 'Ready to connect', 'Ready to connect', 'Ready to connect', 'Ready to connect']];
    return '<div class="grid-2">' + live().map(function (w, i) {
      var list = ST[i] || ST[1];
      return card(w.n, rows(L.map(function (n, j) { return { title: n, sub: list[j] === 'Connected' ? 'Last data today' : list[j] === 'Needs attention' ? 'No data for 6 days' : 'No traffic yet', right: tag(list[j]) + (list[j] === 'Needs attention' ? ' ' + btn('See why', 'why', n) : '') }; })) + acts(btn('Open workspace', 'open', i)));
    }).join('') + '</div>';
  }

  /* ---------- domains ---------- */
  function domains() {
    return card('', table(['Domain', 'Domain status', 'Certificate', ''], S.domains.map(function (x, i) {
      return ['<b>' + esc(x.h) + '</b><br><span class="muted xs">' + esc(x.ws) + '</span>', tag(x.st), tag(x.cert) + '<br><span class="muted xs">' + (x.cert === 'Issued' ? 'Ends ' + esc(x.exp) : esc(x.exp)) + '</span>', acts(btn('Records', 'records', i), x.st !== 'Active' ? btn('Check now', 'verify', i, null, 'refresh') : '', btn('Remove', 'domremove', i, 'danger'))];
    }), 'Add your own address, such as crm.yourcompany.com.')) + '<p class="note">A custom domain is a paid add-on. Your velbee.com address keeps working.</p>';
  }

  /* ---------- support requests ---------- */
  function support() {
    return card('', table(['Number', 'Subject', 'Opened', 'Status', ''], S.tickets.map(function (x, i) { return [esc(x.n), '<b>' + esc(x.s) + '</b>', esc(x.at), tag(x.st), acts(btn('Open', 'ticket', i))]; }), 'Ask us anything about your account.'));
  }
  function openTicket(i) {
    var x = S.tickets[i];
    show(x.n + ', ' + x.s, x.m.map(function (m) { return '<div class="bubble' + (m[0] === 'You' ? ' bubble--out' : '') + '">' + esc(m[1]) + '<span class="by">' + esc(m[0]) + '</span></div>'; }).join('') +
      (x.st === 'Resolved' ? banner('green', 'This request is resolved.') : '<div class="field"><label for="tk-r">Reply</label><textarea class="textarea" id="tk-r" name="reply"></textarea><span class="help help--error" data-rerr></span></div>'),
      x.st === 'Resolved' ? btn('Reopen', 'reopen', i, 'primary') : btn('Mark resolved', 'resolve', i) + btn('Send reply', 'reply', i, 'primary'), {
        reply: function () { var v = $('#tk-r').value.trim(); if (!v) { $('#cx-dlg [data-rerr]').textContent = 'Type your reply first.'; return; } x.m.push(['You', v]); x.st = 'Open'; openTicket(i); H.draw(); say('Reply added.'); },
        resolve: function () { x.st = 'Resolved'; openTicket(i); H.draw(); },
        reopen: function () { x.st = 'Open'; openTicket(i); H.draw(); }
      }, true);
  }

  /* ---------- branding ---------- */
  function chip(n) { var s = S.colours.filter(function (x) { return x.n === n; })[0]; return s ? tag(s.n, s.c) : ''; }
  function preview() {
    var b = S.brand, c = H.hex(b.colour) ? b.colour : '#61121F', name = esc(S.keep.name), dark = S.mode === 'Dark';
    var file = dark ? b.dark || b.light : b.light;
    var logo = '<span class="cx-mark" style="background:' + c + '">' + name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2) + '</span><b>' + name + '</b>';
    var button = function (t) { return '<span class="cx-fill" style="background:' + c + ';color:#fff">' + t + '</span>'; };
    var body = {
      workspace: '<b>Dashboard</b><p>9 buyers are waiting for a reply.</p>' + button('New lead') + '<div class="row">' + chip('Active') + chip('Hot') + chip('Visit booked') + chip('NRI') + chip('Loan needed') + '</div>',
      email: '<p class="muted">Subject: Your site visit is booked</p><p>Hello Priya, your visit is on Saturday 19 December at 3:30 pm.</p>' + button('See directions') + '<p class="note">' + name + '</p>',
      room: '<b>Your buyer room</b><p>3 BHK, Skyline Towers, ₹1.05 Cr. Brochure, floor plan and cost sheet.</p><div class="row">' + chip('Available') + '</div>' + button('Book a visit'),
      form: '<b>Send an enquiry</b><input class="input" aria-label="Name" value="Your name" readonly><input class="input" aria-label="Phone" value="Phone" readonly>' + button('Send enquiry'),
      chat: '<div class="bubble">Hello. I am an AI assistant for ' + name + '. How can I help?</div>' + button('Send'),
      login: '<b>Sign in to ' + name + '</b><p class="muted">sunrise.velbee.com</p><input class="input" aria-label="Email" value="Email" readonly><input class="input" aria-label="Password" value="Password" readonly>' + button('Sign in')
    }[b.on];
    return '<div class="cx-shot' + (dark ? ' cx-shot--dark' : '') + '"><header style="border-top:4px solid ' + c + '"><span class="row">' + (file ? logo : '<b>' + name + '</b>') + '</span><span class="xs">' + esc(file || 'No logo yet') + '</span></header><div>' + body + '</div></div>' +
      (dark && !b.dark ? '<p class="note">No logo for dark screens yet. The light logo is used and may be hard to see.</p>' : '');
  }
  function branding() {
    var b = S.brand;
    return '<div class="grid-2">' + card('Your brand', H.field('Company display name', H.input('name', S.keep.name, 'Company display name')) +
      '<div class="grid-2">' + H.field('Logo for light screens', '<div class="cx-logo">' + esc(b.light || 'No file') + '</div>' + acts(btn('Upload', 'logo', 'light', null, 'upload'), b.light ? btn('Remove', 'unlogo', 'light', 'ghost') : '')) +
      H.field('Logo for dark screens', '<div class="cx-logo cx-logo--dark">' + esc(b.dark || 'No file') + '</div>' + acts(btn('Upload', 'logo', 'dark', null, 'upload'), b.dark ? btn('Remove', 'unlogo', 'dark', 'ghost') : '')) + '</div>' +
      H.field('Accent colour', H.swatches('accent', ['#61121F', '#1D4E89', '#14584A', '#5B2A86', '#8A4B08', '#B0D11C'], b.colour) + '<div class="input-group">' + H.input('hex', b.colour, 'Colour code') + '<button type="button" class="btn" data-act="hexuse">Use</button></div>') + (H.hex(b.colour) ? H.contrast(b.colour) : banner('red', 'Enter a colour code such as #61121F.')) +
      acts(btn('Save branding', 'savebrand', null, 'primary', null, !H.hex(b.colour) || ratio(b.colour) < 4.5), btn('Undo changes', 'resetbrand', null, 'ghost'))) +
      card('Preview before saving', H.field('Show on', sel('prevon', ['workspace', 'email', 'room', 'form', 'chat', 'login'], b.on, 'Preview place')) +
        '<div class="seg" role="group" aria-label="Screen mode">' + ['Light', 'Dark'].map(function (m) { return '<button type="button" data-act="mode" data-i="' + m + '" aria-selected="' + (S.mode === m) + '">' + m + '</button>'; }).join('') + '</div>' +
        preview() + '<p class="note">"room" is the Buyer Room. Your sign-in page on your own address carries this brand.</p>' + acts('<a class="btn" href="#con-brandsignin">' + ico('eye') + 'Open the full sign-in page</a>'), tag(b.saved ? 'Saved' : 'Not saved', b.saved ? 'green' : 'amber')) + '</div>' +
      card('Status and tag colours', '<p class="muted">The word always shows beside the colour.</p>' + banner('', 'Sample data: a colour picked here changes this console page only. The Workspace is a separate link with its own lead tag colours, under Settings, Company, Colours.') + H.find('Search statuses and tags') + table(['Name', 'Used for', 'Colour', 'Preview', ''], S.colours.map(function (s, i) {
        return ['<b>' + esc(s.n) + '</b>', esc(s.g), sel('colour', COLOURS.map(function (x) { return x[1]; }), colourName(s.c), 'Colour for ' + s.n + ', ' + s.g, i), tag(s.n, s.c), s.own ? acts(btn('Remove', 'tagdrop', i, 'danger')) : ''];
      })) + acts(btn('Save colours', 'savecolours', null, 'primary'), btn('Add a tag', 'tagadd', null, null, 'plus'), btn('Use VelBEE colours', 'resetcolours', null, 'ghost')));
  }

  /* ---------- billing ---------- */
  function price() { var P = PLANS[S.plan]; return S.cycle === 'Yearly' ? P.y : P.m; }
  var BST = {
    Trial: ['', 'You are on a trial with 9 days left. Pay to keep working after it ends.', 'paynow', 'Pay now'],
    Active: null,
    'Past due': ['amber', 'A payment is overdue for invoice VB-2026-000412. You have 7 days of grace before the account becomes read only.', 'paynow', 'Pay now'],
    'Read only': ['red', 'The account is read only. Your data is safe. Pay to start adding and editing again.', 'paynow', 'Pay now'],
    Paused: ['amber', 'The subscription is paused. Start it again to keep working.', 'reactivate', 'Reactivate'],
    Cancelled: ['amber', 'The subscription is cancelled. It works until 31 December 2026.', 'reactivate', 'Reactivate'],
    Expired: ['red', 'The subscription has ended. Reactivate to open your workspaces again.', 'reactivate', 'Reactivate']
  };
  function monthly() { return price() + (S.dom * DOM_PRICE + S.nums * NUM_PRICE) * (S.cycle === 'Yearly' ? 10 : 1); }
  function creditReq() { return H.shared.credits.filter(function (r) { return r.org === ORG; })[0]; }
  function openCredit(r) { return r && /^(New|Price sent)$/.test(r.st); }
  function billing(t) {
    var due = S.bst === 'Past due' || S.bst === 'Read only', P = PLANS[S.plan], top = BST[S.bst] ? banner(BST[S.bst][0], BST[S.bst][1], owner() ? btn(BST[S.bst][3], BST[S.bst][2], null, 'primary') : '') : '';
    if (S.pending) top += banner('', 'Change to ' + S.pending + ' is set for 1 January 2027.', owner() ? btn('Cancel change', 'unpend') : '');
    if (!owner()) top += banner('', 'Only the owner, Anil Varma, can pay or change the plan. You can read and download.');
    if (t === 'invoices') return top + card('Invoices', table(['Number', 'Date', 'For', '>Amount with GST', 'Status', ''], S.invoices.map(function (v, i) { return ['<b>' + v[0] + '</b>', v[1], esc(v[2]), money(v[3] * 1.18), tag(due && v[0] === 'VB-2026-000412' ? 'Payment due' : v[4]), acts(btn('View', 'invoice', i), btn('PDF', 'invpdf', i, null, 'download'))]; })), btn('Export list', 'invcsv', null, null, 'download')) +
      card('Credit notes', table(['Number', 'Date', 'For', 'Against', '>Amount', ''], S.credit.map(function (c, i) { return ['<b>' + c[0] + '</b>', c[1], esc(c[2]), c[3], money(c[4]), acts(btn('View', 'cnote', i), btn('PDF', 'cnpdf', i, null, 'download'))]; })));
    if (t === 'payments') return top + card('Payment history', table(['Date', 'Invoice', '>Amount', 'How', 'Result'], S.pays.map(function (p) { return [p[0], p[1], money(p[2]), esc(p[3]), tag(S.missed && p[0] === '2 Dec 2026' && p[1] === 'VB-2026-000412' ? 'Failed' : p[4])]; }))) +
      '<div class="grid-2">' + card('Refunds', table(['Date', '>Amount', 'Status'], [['6 Nov 2026', money(236), tag('Completed')]])) + card('Payments not matched to an invoice', rows([{ icon: 'rupee', tone: 'amber', title: '₹500 received on 4 Dec', sub: 'No invoice has this amount. VelBEE billing is checking it.', right: tag('Checking') }])) + '</div>';
    if (t === 'details') return top + card('Billing details', '<div class="form-grid">' + H.field('GSTIN (optional)', H.input('gstin', S.keep.gstin, 'GSTIN, optional'), 'Add it only if you want input tax credit. 15 characters, for example 36ABCDE1234F1Z5.') + H.field('Send invoices to', H.input('bemail', S.keep.bemail, 'Invoice email', 'email')) + '<div class="wide">' + H.field('Billing address', H.input('addr', S.keep.addr, 'Billing address')) + '</div>' + H.field('State (place of supply)', sel('bstate', ['Telangana', 'Andhra Pradesh', 'Karnataka', 'Maharashtra', 'Tamil Nadu', 'Delhi'], S.keep.bstate, 'State'), S.keep.bstate === 'Telangana' ? 'Same state as VelBEE: CGST 9% and SGST 9%.' : 'Another state: IGST 18%.') + '</div><div data-berr></div>' + (owner() ? acts(btn('Save billing details', 'savebill', null, 'primary')) : ''));
    if (t === 'credits') {
      var max = P.credits + S.extra, left = max - S.used, r = creditReq();
      var req = !r ? '' : r.st === 'New' ? banner('amber', 'You asked for ' + r.n.toLocaleString('en-IN') + ' more credits. Waiting for VelBEE to send the price.', btn('Cancel request', 'uncredit'))
        : r.st === 'Price sent' ? banner('', 'VelBEE offers ' + r.n.toLocaleString('en-IN') + ' credits for ' + money(r.price) + ' plus GST. Nothing is charged until you accept.', owner() ? acts(btn('Accept', 'creditok', null, 'primary'), btn('Decline', 'creditno')) : '')
          : r.st === 'Added' ? banner('green', r.n.toLocaleString('en-IN') + ' credits were added for this month.')
            : r.st === 'Declined' ? banner('red', 'VelBEE could not add the credits. ' + (r.reason || '')) : '';
      return top + card('AI credits this month', H.usage('Credits used', S.used, max) + (left <= 0 ? banner('red', 'The AI credit limit is reached. AI suggestions stop until next month or until you get more. Everything else works.') : '') + req + acts(btn('Ask for more credits', 'morecredit', null, 'primary', 'plus', openCredit(r)), btn(left <= 0 ? 'Prototype: back to 6,200 used' : 'Prototype: use all', 'usecredit', null, 'ghost')) + '<p class="note">Credits reset on the 1st. Your plan gives ' + P.credits.toLocaleString('en-IN') + ' a month' + (S.extra ? ', plus ' + S.extra.toLocaleString('en-IN') + ' added' : '') + '.</p>');
    }
    var asked = H.shared.enterprise.some(function (x) { return x.org === ORG && x.st !== 'Closed'; });
    return top + '<div class="row row--between"><div class="seg" role="group" aria-label="Billing period">' + ['Monthly', 'Yearly'].map(function (c) { return '<button type="button" data-act="cycle" data-i="' + c + '" aria-selected="' + (S.cycle === c) + '">' + c + '</button>'; }).join('') + '</div><span class="muted">Yearly gives two months free. GST 18% is added on top.</span></div>' +
      '<div class="grid-4">' + Object.keys(PLANS).map(function (n) {
        var p = PLANS[n], cur = n === S.plan;
        return card(n, '<div class="kpi-val">' + money(S.cycle === 'Yearly' ? p.y : p.m) + '</div><p class="muted">a ' + (S.cycle === 'Yearly' ? 'year' : 'month') + ', plus GST</p><p>' + p.people + ' people, ' + p.ws + ' workspace' + (p.ws > 1 ? 's' : '') + ', ' + p.num + ' number' + (p.num > 1 ? 's' : '') + ', ' + p.credits.toLocaleString('en-IN') + ' AI credits</p><p class="muted">' + (n === 'Starter' ? 'CRM, lead capture, site visits and inventory.' : n === 'Growth' ? 'Adds marketing, analytics, shared inbox, team chat, expenses, HR and support.' : 'Everything in Growth, with room for big teams.') + '</p>' + (cur ? tag('Your plan', 'green') : owner() ? acts(btn('Choose ' + n, 'choose', n, 'primary')) : ''));
      }).join('') + card('Enterprise', '<div class="kpi-val">Ask us</div><p class="muted">Set up by VelBEE</p><p>Your own limits.</p>' + (asked ? tag('Request sent', 'amber') : acts(btn('Ask about Enterprise', 'enterprise')))) + '</div>' +
      '<div class="grid-2">' + card('Add-ons', rows([{ icon: 'globe', title: 'Custom domain', sub: money(DOM_PRICE) + ' a month each, sample price. You have ' + S.dom, right: owner() ? acts(btn('Add', 'addon', 'dom'), btn('Remove', 'unaddon', 'dom', 'ghost', null, !S.dom)) : '' }, { icon: 'phone', title: 'Extra number', sub: money(NUM_PRICE) + ' a month each, sample price. You have ' + S.nums, right: owner() ? acts(btn('Add', 'addon', 'nums'), btn('Remove', 'unaddon', 'nums', 'ghost', null, !S.nums)) : '' }])) +
      card('Your subscription', H.facts([['Plan', S.plan + ', ' + S.cycle.toLowerCase()], ['Status', tag(S.bst)], [S.bst === 'Cancelled' ? 'Works until' : 'Next invoice', S.bst === 'Cancelled' ? '31 December 2026' : '1 January 2027'], ['Grace after a missed payment', '7 days'], due ? ['Due now, with GST', money(price() * 1.18)] : ['Next invoice, with GST', money(monthly() * 1.18)]]) + (owner() ? acts(due ? btn('Pay now', 'paynow', null, 'primary', 'rupee') : '', S.bst === 'Cancelled' || S.bst === 'Expired' || S.bst === 'Paused' ? btn('Reactivate', 'reactivate') : btn('Cancel subscription', 'cancelsub', null, 'danger')) : '') + H.field('Prototype: show a billing state', sel('bstdemo', Object.keys(BST), S.bst, 'Billing state'))) + '</div>';
  }
  function payNow() {
    if (!H.shared.seller.gstin) { show('Pay now', banner('red', 'Online payment is not ready yet. VelBEE is finishing its tax setup, so no invoice can be made. Contact VelBEE support.'), '<a class="btn btn--primary" href="#con-support">Contact support</a>'); return; }
    var total = money(price() * 1.18);
    function step(html, foot) { show('PayU checkout', html, foot, {
      ok: function () { step('<div class="state">' + ico('clock') + '<b>Checking your payment</b><p>We confirm every payment with PayU before we mark it paid. This can take a minute.</p></div>', btn('Prototype: confirmed', 'done', null, 'primary')); },
      fail: function () { S.pays.unshift(['13 Dec 2026', 'VB-2026-000412', Math.round(price() * 1.18), 'Card through PayU', 'Failed']); H.draw(); step(banner('red', 'The payment did not go through. No money was taken. Try again or use another way to pay.'), btn('Try again', 'again', null, 'primary')); },
      again: payNow,
      done: function () { S.bst = 'Active'; S.pays.unshift(['13 Dec 2026', 'VB-2026-000412', Math.round(price() * 1.18), 'Card through PayU', 'Success']); logIt('Paid an invoice'); H.draw(); step(banner('green', 'Payment received. A receipt is on its way to ' + S.keep.bemail + '.'), ''); }
    }); }
    step('<p>You will pay <b>' + total + '</b> including GST on the PayU page. VelBEE does not keep your card.</p><p class="muted">Your GSTIN: ' + esc(S.keep.gstin || 'not given. Add it under Billing details only if you want input tax credit.') + '</p><p class="note">Prototype: choose what PayU returns.</p>', btn('Payment fails', 'fail') + btn('Pay on PayU', 'ok', null, 'primary'));
  }
  function invoiceHtml(v) {
    var amt = v[3], tax = amt * 0.18, local = S.keep.bstate === 'Telangana';
    var me = H.shared.seller;
    return H.facts([['Invoice', v[0]], ['Date', v[1]], ['Supplier', esc(me.name + ', ' + me.addr)], ['Supplier GSTIN', esc(me.gstin || 'Not saved')], ['SAC', '998314'], ['Billed to', esc(S.keep.name) + ', ' + esc(S.keep.addr)], ['Your GSTIN', esc(S.keep.gstin || 'Not given')], ['Place of supply', esc(S.keep.bstate)]]) +
      table(['Item', '>Amount'], [[esc(v[2]), money(amt)]].concat(local ? [['CGST 9%', money(tax / 2)], ['SGST 9%', money(tax / 2)]] : [['IGST 18%', money(tax)]]).concat([['<b>Total</b>', '<b>' + money(amt + tax) + '</b>']]));
  }

  /* ---------- the console's own actions ---------- */
  var A = {
    aioff: function (i, el) { S.aiOff = !el.checked; },
    resum: function (i) { S.sum[i] = true; say('Summary written again.'); },
    open: function (i) { var w = S.ws[i]; show('Open ' + w.n, '<p>You will leave the console and open the workspace at <b>' + esc(w.slug) + '.velbee.com</b>. You stay signed in.</p>', '<a class="btn btn--primary" href="#dashboard">Open workspace</a>'); },
    release: function (i) { var h = S.held.splice(i, 1)[0]; logIt('Added a held lead', h[1]); say(h[0] + ' was added to leads.'); },
    unheld: function (i) { ask('Remove this held lead?', S.held[i][0] + ' will not reach your team. It stays in the recycle bin for 30 days.', 'Remove lead', function () { S.held.splice(i, 1); H.draw(); say('Held lead removed.'); }); },

    wsnew: function () {
      if (live().length >= PLANS[S.plan].ws) return show('Workspace limit reached', '<p>' + S.plan + ' allows ' + PLANS[S.plan].ws + ' workspaces. Archive one, or move to a bigger plan.</p>', '<a class="btn btn--primary" href="#con-billing">See plans</a>');
      form({ title: 'New workspace', verb: 'Create workspace', fields: [{ n: 'name', l: 'Workspace name', w: true }, { n: 'type', l: 'Business type', t: 'select', o: ['Builder', 'Broker'] }, { n: 'slug', l: 'Web address', ph: 'for example: sunrise-east', h: 'Ends in .velbee.com', live: function (v) { var e = slugState(v); return e ? { bad: e } : { ok: v + '.velbee.com is free.' }; } }], check: function (v) { return slugState(v.slug); }, done: function (v) { S.ws.push({ n: v.name, type: v.type, slug: v.slug, st: 'Active', people: 1, leads: 0, visits: 0, books: 0 }); logIt('Created a workspace', v.name); say('Workspace created.'); } });
    },
    wsmanage: function (i) {
      var w = S.ws[i], off = w.st === 'Suspended';
      function then(k) { return function () { H.close(); A[k](i); H.draw(); }; }
      show('Manage ' + w.n, rows([
        { icon: 'edit', title: 'Name', sub: w.n, right: btn('Rename', 'rn') },
        { icon: 'globe', title: 'Web address', sub: w.slug + '.velbee.com', right: btn('Change address', 'ad') },
        { icon: 'lock', title: off ? 'Suspended' : 'Suspend', sub: off ? 'People cannot sign in.' : 'Stop sign-ins for now. Data is kept.', right: btn(off ? 'Resume' : 'Suspend', 'su') },
        { icon: 'trash', title: 'Archive', sub: 'Take it out of your lists. You can restore it.', right: btn('Archive', 'ar', null, 'danger') }
      ]), '', { rn: then('wsrename'), ad: then('wsaddr'), su: then(off ? 'wsresume' : 'wssuspend'), ar: then('wsarchive') });
    },
    wsrename: function (i) { var w = S.ws[i]; form({ title: 'Rename workspace', verb: 'Rename', fields: [{ n: 'name', l: 'Workspace name', v: w.n, w: true }], done: function (v) { w.n = v.name; logIt('Renamed a workspace', v.name); say('Renamed.'); } }); },
    wsaddr: function (i) { var w = S.ws[i]; form({ title: 'Change address', verb: 'Change address', html: banner('amber', 'The old address will keep working and send people to the new one.'), fields: [{ n: 'slug', l: 'New web address', v: w.slug, w: true, h: 'Ends in .velbee.com', live: function (v) { if (v === w.slug) return { ok: 'This is the address now.' }; var e = slugState(v, w); return e ? { bad: e } : { ok: v + '.velbee.com is free.' }; } }], check: function (v) { return v.slug === w.slug ? 'Type a different address.' : slugState(v.slug, w); }, done: function (v) { w.slug = v.slug; logIt('Changed a web address', w.n); say('Address changed.'); } }); },
    wssuspend: function (i) { var w = S.ws[i]; ask('Suspend ' + w.n + '?', 'Its ' + w.people + ' people cannot sign in until you resume it. Data is kept.', 'Suspend workspace', function () { w.st = 'Suspended'; logIt('Suspended a workspace', w.n); H.draw(); say('Workspace suspended.'); }); },
    wsresume: function (i) { var w = S.ws[i]; ask('Resume ' + w.n + '?', 'People can sign in again right away.', 'Resume workspace', function () { w.st = 'Active'; logIt('Resumed a workspace', w.n); H.draw(); say('Workspace resumed.'); }); },
    wsarchive: function (i) { var w = S.ws[i]; ask('Archive ' + w.n + '?', 'It leaves your lists, people cannot sign in and lead capture stops. Data is kept and you can restore it.', 'Archive workspace', function () { w.st = 'Archived'; logIt('Archived a workspace', w.n); H.draw(); say('Workspace archived.'); }); },
    wsrestore: function (i) { if (live().length >= PLANS[S.plan].ws) return say('Your plan has no free workspace. Archive one first.'); S.ws[i].st = 'Active'; logIt('Restored a workspace', S.ws[i].n); say('Workspace restored.'); },

    person: function (i) { var p = S.people[i]; show(p[0], H.facts([['Email', esc(p[1])], ['Workspace', esc(p[2])], ['Role', esc(p[3])], ['Status', tag(p[4])]]) + '<p class="note">Roles and teams are changed inside the workspace.</p>', owner() ? btn('Make organisation admin', 'mk', i, 'primary') : '', { mk: function () { if (S.admins.some(function (a) { return a.e === p[1]; })) return say('This person is already an organisation admin.'); S.admins.push({ n: p[0], e: p[1], role: 'Organisation admin', st: 'Active' }); logIt('Added an organisation admin'); H.close(); H.tab['con-people'] = 'admins'; H.draw(); say(p[0] + ' is now an organisation admin.'); } }); },
    adminvite: function () { form({ title: 'Invite an organisation admin', verb: 'Send invite', intro: 'Admins manage every workspace in this organisation. They cannot transfer ownership.', fields: [{ n: 'name', l: 'Name', w: true }, { n: 'email', l: 'Email', t: 'email', w: true }], check: function (v) { return S.admins.some(function (a) { return a.e === v.email.toLowerCase(); }) ? 'That email is already an admin or invited.' : ''; }, done: function (v) { S.admins.push({ n: v.name, e: v.email.toLowerCase(), role: 'Organisation admin', st: 'Pending' }); logIt('Invited an organisation admin'); H.tab['con-people'] = 'admins'; say('Invite ready. It works for 7 days.'); } }); },
    admagain: function (i) { say('Invite sent again to ' + S.admins[i].e + '.'); },
    admremove: function (i) { var a = S.admins[i]; form({ title: a.st === 'Pending' ? 'Cancel this invite?' : 'Remove ' + a.n + ' as admin?', danger: true, verb: a.st === 'Pending' ? 'Cancel invite' : 'Remove admin', intro: a.st === 'Pending' ? 'The invite link stops working.' : 'They lose access to the console. Their workspace role does not change.', fields: [H.password], done: function () { S.admins.splice(S.admins.indexOf(a), 1); logIt('Removed an organisation admin'); say('Done.'); } }); },
    transfer: function () { form({ title: 'Transfer ownership', verb: 'Ask them to accept', intro: 'The new owner controls billing and deletion. You become an organisation admin.', fields: [{ n: 'who', l: 'New owner', t: 'select', o: S.admins.filter(function (a) { return a.role !== 'Owner' && a.st === 'Active'; }).map(function (a) { return a.n; }), w: true }, H.password], done: function (v) { S.transfer = v.who; logIt('Started an ownership transfer'); say('Waiting for ' + v.who + ' to accept.'); } }); },
    trcancel: function () { S.transfer = null; logIt('Cancelled an ownership transfer'); say('Transfer cancelled.'); },
    traccept: function () { var who = S.transfer; form({ title: 'Become the owner?', verb: 'Accept ownership', fields: [H.password], done: function () { S.admins.forEach(function (a) { a.role = a.n === who ? 'Owner' : 'Organisation admin'; }); S.transfer = null; logIt('Ownership transferred to ' + who); location.hash = 'con-people'; say(who + ' is now the owner.'); } }); },
    trdecline: function () { S.transfer = null; logIt('Ownership transfer declined'); location.hash = 'con-people'; say('Declined. The owner stays the same.'); },

    modon: function (i, el) { var m = S.mods[i]; if (!el.checked && m.n === 'CRM core') return say('CRM core cannot be turned off.'); m.on = el.checked; logIt((m.on ? 'Turned on ' : 'Turned off ') + m.n); say(m.n + (m.on ? ' is on.' : ' is off. Its menu entry is hidden.')); },
    modreq: function (i) { var m = S.mods[i]; form({ title: 'Request ' + m.n, verb: 'Send request', fields: [{ n: 'why', l: 'What do you need it for', t: 'textarea' }], done: function () { m.req = 'Requested'; S.reqDemo[m.n] = ''; logIt('Requested the module ' + m.n); say('Request sent to VelBEE.'); } }); },
    modunreq: function (i) { S.mods[i].req = ''; say('Request cancelled.'); },
    modoff: function (i) { show('What people see', H.state('lock', 'This is turned off for your company', S.mods[i].n + ' is not available here. Ask your organisation admin to turn it on.', '<a class="btn" href="#con-modules">Back to modules</a>')); },

    read: function (i) { S.notes[i][3] = true; },
    readall: function () { S.notes.forEach(function (n) { n[3] = true; }); say('All marked as read.'); },
    pref: function (i, el) { var p = String(i).split('|'); S.prefs[p[0]][+p[1]] = el.checked ? 1 : 0; say('Saved.'); },
    push: function () { if (S.push === 'blocked') return say('Allow notifications in the browser first.'); if (S.push === 'unsupported') return say('Use another browser for notifications.'); S.push = S.push === 'on' ? 'off' : 'on'; say(S.push === 'on' ? 'Browser notifications are on.' : 'Browser notifications are off.'); },
    pushdemo: function (i, el) { S.push = el.value; },
    device: function (i) { S.devices.splice(i, 1); say('Device removed.'); },
    digest: function (i, el) { S.digest = el.checked; say('Saved.'); },
    digestat: function (i, el) { S.digestAt = el.value; say('Digest time saved.'); },
    x: function () { say('Saved.'); },

    logwho: function (i, el) { S.logWho = el.value; }, logws: function (i, el) { S.logWs = el.value; },
    logexport: function () { form({ title: 'Export the access log', verb: 'Export CSV', fields: [{ n: 'r', l: 'Period', t: 'select', o: ['Last 30 days', 'Last 90 days', 'Last 1 year'], w: true }, H.password], done: function () { logIt('Exported the access log'); H.csv('access-log.csv', [['When', 'Who', 'What', 'Workspace', 'Where']].concat(S.log)); } }); },
    invcsv: function () { H.csv('invoices.csv', [['Number', 'Date', 'For', 'Taxable', 'GST', 'Total', 'Status']].concat(S.invoices.map(function (v) { return [v[0], v[1], v[2], v[3], Math.round(v[3] * 0.18), Math.round(v[3] * 1.18), v[4]]; }))); },
    period: function (i, el) { S.period = el.value; },
    metric: function (i) { S.metric = i; },
    consoleas: function (i, el) { S.as = el.value; say('Viewing as ' + S.as.toLowerCase() + '.'); },
    mode: function (i) { S.mode = i; },
    colour: function (i, el) { var s = S.colours[i]; s.c = COLOURS.filter(function (x) { return x[1] === el.value; })[0][0]; },
    savecolours: function () { logIt('Changed status and tag colours'); say('Colours saved.'); },
    resetcolours: function () { S.colours = freshColours().concat(S.colours.filter(function (x) { return x.own; })); say('VelBEE colours are back.'); },
    tagadd: function () { form({ title: 'Add a tag', verb: 'Add tag', fields: [{ n: 'n', l: 'Tag name', w: true }, { n: 'c', l: 'Colour', t: 'select', o: COLOURS.map(function (x) { return x[1]; }), w: true }], check: function (v) { return S.colours.some(function (x) { return x.g === 'Lead tag' && x.n.toLowerCase() === v.n.toLowerCase(); }) ? 'That tag is already on the list.' : ''; }, done: function (v) { S.colours.push({ g: 'Lead tag', n: v.n, c: COLOURS.filter(function (x) { return x[1] === v.c; })[0][0], own: true }); say('Tag added.'); } }); },
    tagdrop: function (i) { var s = S.colours[i]; ask('Remove the tag "' + s.n + '"?', 'Leads keep the word. It shows in grey.', 'Remove tag', function () { S.colours.splice(S.colours.indexOf(s), 1); H.draw(); say('Tag removed.'); }); },

    kill: function (i) { S.sessions.splice(i, 1); say('That device is signed out.'); },
    killall: function () { ask('Sign out all other devices?', 'You stay signed in here.', 'Sign out others', function () { S.sessions = S.sessions.filter(function (s) { return s[3]; }); H.draw(); say('Other devices are signed out.'); }); },
    chpw: function () { form({ title: 'Change password', verb: 'Change password', fields: [{ n: 'pw', l: 'Current password', t: 'password', w: true }, { n: 'a', l: 'New password', t: 'password', h: 'At least 10 characters' }, { n: 'b', l: 'New password again', t: 'password' }], check: function (v) { return v.a.length < 10 ? 'Use at least 10 characters.' : v.a !== v.b ? 'The two new passwords do not match. Type them again.' : ''; }, done: function () { S.sessions = S.sessions.filter(function (s) { return s[3]; }); logIt('Changed password'); say('Password changed. Other devices are signed out.'); } }); },
    chmail: function () { form({ title: 'Change email', verb: 'Send confirmation', fields: [{ n: 'email', l: 'New email', t: 'email', w: true }, H.password], done: function (v) { say('Confirm the link sent to ' + v.email + '. Until then you sign in with your old email.'); } }); },

    'export': function () { form({ title: 'New export', verb: 'Request export', fields: [{ n: 'what', l: 'What', t: 'select', o: ['All data', 'Leads only', 'Contacts only', 'Files only'] }, { n: 'ws', l: 'Workspace', t: 'select', o: ['Whole organisation'].concat(wsNames()) }, H.password], done: function (v) { S.exports.unshift({ n: v.what + ', ' + v.ws, at: 'Just now', st: 'Queued', note: 'We will tell you when it is ready.' }); logIt('Requested an export'); say('Export queued.'); } }); },
    exstep: function (i) { var x = S.exports[i]; if (x.st === 'Queued') { x.st = 'Preparing'; x.note = 'Building the zip.'; } else { x.st = 'Ready'; x.note = 'Zip file. Link works for 7 days.'; } say('Status: ' + x.st + '.'); },
    exagain: function (i) { var x = S.exports[i]; x.st = 'Queued'; x.at = 'Just now'; x.note = 'We will tell you when it is ready.'; say('Export queued.'); },
    exzip: function (i) { var x = S.exports[i], rows = function (list) { return list.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n') + '\r\n'; };
      window.vbFile.zip('velbee-export-' + x.n.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.zip', [
        { name: 'about-this-export.txt', data: x.n + '\r\nRequested: ' + x.at + '\r\nStatus: ' + x.st + '\r\n' + x.note + '\r\nSample data from the VelBEE prototype.\r\n' },
        { name: 'people.csv', data: rows([['Name', 'Email', 'Workspace', 'Role', 'Status']].concat(S.people)) },
        { name: 'workspaces.csv', data: rows([['Workspace', 'Status']].concat(S.ws.map(function (w) { return [w.n, w.st]; }))) }
      ]); },
    invpdf: function (i) { var v = S.invoices[i]; window.vbFile.pdf(v[0], 'Invoice ' + v[0], window.vbFile.lines(invoiceHtml(v))); },
    cnpdf: function (i) { var c = S.credit[i]; window.vbFile.pdf(c[0], 'Credit note ' + c[0], ['Date: ' + c[1], 'Against invoice: ' + c[3], 'Reason: ' + c[2], 'Amount with GST: ' + money(c[4])]); },
    retain: function (i, el) { S.retention[i] = el.value; },
    saveret: function () { logIt('Changed retention settings'); say('Retention saved.'); },
    delreq: function () { form({ title: 'Request deletion', danger: true, verb: 'Request deletion', intro: 'A second person approves this. You can cancel during the waiting period.', fields: [{ n: 'why', l: 'Why are you leaving', t: 'textarea' }, { n: 'name', l: 'Type the company name', w: true, h: S.keep.name }, H.password], check: function (v) { return v.name !== S.keep.name ? 'Type the company name exactly: ' + S.keep.name : ''; }, done: function () { S.del = 'approval'; logIt('Requested deletion'); say('Deletion request sent for approval.'); } }); },
    delapprove: function () { S.del = 'scheduled'; say('Approved. The waiting period has started.'); },
    delcancel: function () { ask('Cancel the deletion?', 'Nothing will be deleted.', 'Cancel deletion', function () { S.del = null; logIt('Cancelled deletion'); H.draw(); say('Deletion cancelled.'); }); },
    hold: function (i, el) { S.legalHold = el.checked; },

    preq: function (i) { var p = S.privacy[i]; show('Privacy request from ' + p.n, H.facts([['Asks for', esc(p.k)], ['Received', esc(p.at)], ['Status', tag(p.st)], ['Email checked', 'Yes']]) + (p.st === 'On hold' ? banner('amber', 'On legal hold, cannot be deleted until the hold is released.') : '<p>Answer within the time your privacy policy gives. VelBEE staff can help through support.</p>'), p.st === 'Completed' ? '' : btn('Reject', 'rej', i, 'danger') + btn('Mark completed', 'ok', i, 'primary', null, p.st === 'On hold'), { ok: function () { p.st = 'Completed'; H.close(); H.draw(); say('Request completed.'); }, rej: function () { H.close(); form({ title: 'Reject this request', danger: true, verb: 'Reject request', fields: [{ n: 'why', l: 'Reason the person will see', t: 'textarea' }], done: function () { p.st = 'Rejected'; say('Request rejected.'); } }); } }); },
    readdoc: function (i) { var c = S.consents[i]; show(c[0] + ', ' + c[1], '<p>The full text of this version shows here. It is published on the VelBEE website.</p>'); },
    accept: function (i, el) { var c = el.closest('.auth-form').querySelector('[name="agree"]'); if (!c.checked) return say('Tick "I accept" to continue.'); S.terms = true; S.consents = S.consents.map(function (x) { return x[0] === 'Data processing terms' ? x : [x[0], 'Version 4', '13 Dec 2026']; }); logIt('Accepted the new terms'); location.hash = 'con-overview'; say('Thank you. You are up to date.'); },

    grant: function () { form({ title: 'Give VelBEE read-only access', verb: 'Give access', fields: [{ n: 'h', l: 'For how long', t: 'select', o: ['2 hours', '24 hours', '3 days', '7 days'] }, { n: 'why', l: 'What should they look at', t: 'textarea' }, H.password], done: function (v) { var U2 = { '2 hours': 'today, 2 hours from now', '24 hours': '14 December, this time', '3 days': '16 December', '7 days': '20 December' }; S.grant = { hours: v.h, why: v.why, until: U2[v.h] }; logIt('Gave VelBEE read-only access', 'All workspaces'); say('Access given.'); } }); },
    stopgrant: function () { ask('Stop access now?', 'VelBEE staff lose access right away.', 'Stop access', function () { S.grants.unshift([S.grant.why, 'VelBEE support', '13 Dec, today', S.grant.hours, 'Stopped by you']); S.grant = null; logIt('Stopped VelBEE access', 'All workspaces'); H.draw(); say('Access stopped.'); }); },
    preapprove: function (i, el) { S.preapprove = el.checked; say('Saved.'); },

    why: function (i) { show(i + ' needs attention', '<p>No new data has arrived for 6 days. Open the connector inside the workspace and send a test lead.</p><p class="note">VelBEE never asks for your portal password.</p>', '<a class="btn btn--primary" href="#connectors">Open connectors</a>'); },

    domnew: function () {
      if (S.domains.length >= S.dom) return show('Domain limit reached', '<p>Add the custom domain add-on to use one more.</p>', '<a class="btn btn--primary" href="#con-billing">See add-ons</a>');
      form({ title: 'Add a domain', verb: 'Add domain', fields: [{ n: 'h', l: 'Domain', ph: 'crm.yourcompany.com', w: true }, { n: 'ws', l: 'Workspace', t: 'select', o: live().map(function (w) { return w.n; }), w: true }], check: function (v) { return !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(v.h) ? 'Enter a domain such as crm.yourcompany.com, without https.' : S.domains.some(function (x) { return x.h === v.h; }) ? 'This domain is already attached to a workspace.' : ''; }, done: function (v) { S.domains.push({ h: v.h, ws: v.ws, st: 'Pending verification', cert: 'Pending', exp: 'Not issued', fails: 0 }); logIt('Added a domain', v.ws); say('Domain added. Add the records, then check.'); } });
    },
    records: function (i) { var x = S.domains[i]; show('Records for ' + x.h, '<p>Add these two records where you manage your domain.</p>' + table(['Type', 'Name', 'Value'], [['CNAME', esc(x.h), 'pages.velbee.example'], ['TXT', '_velbee.' + esc(x.h), 'velbee-check=sample-7c21']]), btn('Copy TXT value', 'cp'), { cp: function () { U.copy('velbee-check=sample-7c21'); } }, true); },
    verify: function (i) { var x = S.domains[i]; if (!x.fails) { x.fails = 1; x.st = 'Failed'; x.cert = 'Failed'; show('Check did not pass', banner('red', 'The TXT record was not found. Add it, wait a few minutes and check again.')); } else { x.st = 'Active'; x.cert = 'Issued'; x.exp = '13 Mar 2027'; say('Domain verified and certificate issued.'); } },
    domremove: function (i) { var x = S.domains[i]; ask('Remove ' + x.h + '?', 'Visitors to this address get an error. The name is held for 90 days.', 'Remove domain', function () { S.domains.splice(S.domains.indexOf(x), 1); logIt('Removed a domain', x.ws); H.draw(); say('Domain removed.'); }); },

    ticketnew: function () { form({ title: 'New support request', verb: 'Send request', fields: [{ n: 's', l: 'Subject', w: true }, { n: 'm', l: 'What happened', t: 'textarea', h: 'Do not include passwords.' }], done: function (v) { S.tickets.unshift({ n: 'SR-' + (109 + S.tickets.length - 2), s: v.s, st: 'Open', at: 'Just now', m: [['You', v.m]] }); say('Request sent.'); } }); },
    ticket: openTicket,

    logo: function (i) { form({ title: 'Upload logo', verb: 'Use this logo', fields: [{ n: 'file', l: 'SVG, PNG or JPG, under 1 MB', t: 'file', w: true, types: 'svg|png|jpe?g', mb: 1, words: 'an SVG, PNG or JPG' }], done: function (v) { S.brand[i] = v.file.split(/[\\/]/).pop(); S.brand.saved = false; say('File checked. Save branding to use it.'); } }); },
    unlogo: function (i) { S.brand[i] = ''; S.brand.saved = false; },
    accent: function (i) { S.brand.colour = i; S.keep.hex = i; S.brand.saved = false; },
    hexuse: function () { var v = (S.keep.hex || S.brand.colour).trim(); S.brand.colour = v; S.brand.saved = false; if (!H.hex(v)) say('Enter a colour code such as #61121F.'); },
    prevon: function (i, el) { S.brand.on = el.value; },
    savebrand: function () { S.brand.saved = true; S.check[3][1] = true; logIt('Changed branding'); say('Branding saved.'); },
    resetbrand: function () { S.brand = { light: 'sunrise-logo.svg', dark: '', colour: '#61121F', on: S.brand.on, saved: false }; S.keep.hex = '#61121F'; say('Changes undone.'); },

    cycle: function (i) { S.cycle = i; },
    choose: function (n) {
      if (n === S.plan) return;
      var now = PLANS[S.plan], p = PLANS[n], yearly = S.cycle === 'Yearly', up = p.m > now.m, amt = yearly ? p.y : p.m, old = yearly ? now.y : now.m;
      var prorate = up ? Math.round((amt - old) * (yearly ? 353 / 365 : 19 / 31)) : 0, tax = prorate * 0.18;
      var over = !up && (sum('people') > p.people || live().length > p.ws);
      show('Change to ' + n, (over ? banner('red', 'You have ' + sum('people') + ' people and ' + live().length + ' workspaces. ' + n + ' allows ' + p.people + ' and ' + p.ws + '. Remove some first.') : '') +
        table(['Quote', '>Amount'], [['New price, ' + (yearly ? 'yearly' : 'monthly'), money(amt)], ['To pay now for the rest of this period', money(prorate)], ['GST 18%', money(tax)], ['<b>Total today</b>', '<b>' + money(prorate + tax) + '</b>']]) + '<p>' + (up ? 'The new plan starts as soon as the payment is confirmed.' : 'The new plan starts on 1 January 2027. Nothing to pay today.') + '</p>',
        over ? '' : btn(up ? 'Continue to payment' : 'Schedule the change', 'go', null, 'primary'), { go: function () { if (!up) { S.pending = n; H.close(); H.draw(); say('Change scheduled.'); } else { S.plan = n; S.pending = null; logIt('Changed plan to ' + n); H.draw(); payNow(); } } });
    },
    unpend: function () { S.pending = null; say('Change cancelled.'); },
    enterprise: function () { form({ title: 'Ask about Enterprise', verb: 'Send request', fields: [{ n: 'p', l: 'How many people', t: 'number' }, { n: 't', l: 'Phone number', t: 'tel' }, { n: 'need', l: 'What do you need', t: 'textarea' }], done: function (v) { window.vbAdminQueue.enterprise(ORG, v.need, v.t, +v.p); logIt('Asked about Enterprise'); say('Sent. VelBEE will call you.'); } }); },
    addon: function (k) { S[k]++; logIt('Added an add-on'); say('Add-on added. It is on your next invoice.'); },
    unaddon: function (k) { if (k === 'dom' && S.domains.length >= S.dom) return say('Remove a domain first, then remove the add-on.'); if (S[k]) S[k]--; say('Add-on removed from the next invoice.'); },
    paynow: payNow,
    cancelsub: function () { form({ title: 'Cancel the subscription?', danger: true, verb: 'Cancel subscription', intro: 'Everything works until 31 December 2026. After that the account is read only.', fields: [{ n: 'why', l: 'Why are you cancelling', t: 'textarea', opt: true }, H.password], done: function () { S.bst = 'Cancelled'; logIt('Cancelled the subscription'); say('Subscription cancelled.'); } }); },
    reactivate: function () { S.bst = 'Active'; logIt('Reactivated the subscription'); say('Subscription is active again.'); },
    bstdemo: function (i, el) { S.bst = el.value; if (S.bst === 'Past due' || S.bst === 'Read only') S.missed = true; else if (S.bst === 'Active') S.missed = false; },
    savebill: function () {
      var g = S.keep.gstin.trim().toUpperCase();
      var bad = g && !gstinOk(g) ? 'Check the GSTIN. It has 15 characters, for example 36ABCDE1234F1Z5. You can also leave it empty.' : !/^\S+@\S+\.\S+$/.test(S.keep.bemail) ? 'Enter an email such as name@mail.com.' : !S.keep.addr.trim() ? 'Enter the billing address.' : '';
      if (bad) { show('Billing details not saved', banner('red', bad)); return; }
      S.keep.gstin = g; logIt('Changed billing details'); say('Billing details saved.');
    },
    bstate: function (i, el) { S.keep.bstate = el.value; },
    morecredit: function () { form({ title: 'Ask for more credits', verb: 'Send request', intro: 'VelBEE replies with the price. Nothing is charged until you accept.', fields: [{ n: 'n', l: 'How many', t: 'select', o: ['2,000', '5,000', '10,000'], v: '5,000', w: true }, { n: 'why', l: 'What are they for', t: 'textarea', opt: true }], done: function (v) { window.vbAdminQueue.credits(ORG, v.n, v.why); logIt('Asked for more AI credits'); say('Request sent.'); } }); },
    uncredit: function () { var r = creditReq(); if (r) H.shared.credits.splice(H.shared.credits.indexOf(r), 1); say('Request cancelled.'); },
    creditok: function () { var r = creditReq(); if (!r || r.st !== 'Price sent') return; ask('Accept ' + r.n.toLocaleString('en-IN') + ' credits?', money(r.price) + ' plus GST goes on your next invoice.', 'Accept', function () { r.st = 'Added'; S.extra += r.n; logIt('Accepted more AI credits'); H.draw(); say('Credits added.'); }); },
    creditno: function () { var r = creditReq(); if (r) r.st = 'Declined by customer'; say('Offer declined. Nothing is charged.'); },
    usecredit: function () { var max = PLANS[S.plan].credits + S.extra; S.used = S.used >= max ? 6200 : max; },
    invoice: function (i) { var v = S.invoices[i]; show('Invoice ' + v[0], invoiceHtml(v), btn('Download PDF', 'pdf', null, 'primary', 'download'), { pdf: function () { A.invpdf(i); } }, true); },
    cnote: function (i) { var c = S.credit[i]; show('Credit note ' + c[0], H.facts([['Date', c[1]], ['Against invoice', c[3]], ['Reason', esc(c[2])], ['Amount with GST', money(c[4])]]), btn('Download PDF', 'pdf', null, 'primary', 'download'), { pdf: function () { A.cnpdf(i); } }); }
  };

  /* ---------- pages ---------- */
  var signin = H.signin({ id: 'con', name: 'Organisation console', host: 'console.velbee.com', line: 'Run every workspace from one place.', email: 'anil@sunrise.example', who: 'your organisation owner', home: 'con-overview', blocked: ['Company suspended', 'This company is suspended. Contact VelBEE support to open it again.'] });
  Object.keys(signin.acts).forEach(function (k) { A[k] = signin.acts[k]; });
  var recover = H.recover({ id: 'con', name: 'Organisation console', host: 'console.velbee.com', email: 'anil@sunrise.example' });
  Object.keys(recover.acts).forEach(function (k) { A[k] = recover.acts[k]; });
  A.brandgo = function () { say('Preview only. Your people sign in here with their email and password.'); };
  A.brandforgot = function () { show('Forgot password', '<p>On your address, the reset link is sent to the person who asks, with your logo and colour.</p><p class="note">The link works once, for 60 minutes.</p>'); };
  /* the sign-in page as people see it on the company's own address */
  function brandSignin() {
    var b = S.brand, c = H.hex(b.colour) ? b.colour : '#61121F', name = esc(S.keep.name);
    var mark = '<span class="cx-mark cx-mark--lg" style="background:' + c + '">' + name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2) + '</span>';
    return '<div class="auth"><div class="auth-side" style="background:' + c + ';color:#fff"><div class="row">' + (b.light ? '<span class="cx-mark cx-mark--lg cx-mark--light" style="color:' + c + '">' + name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2) + '</span>' : '') + '<b>' + name + '</b></div><h3>Welcome to ' + name + '</h3><p>sunrise.velbee.com</p></div>' +
      '<form class="auth-form" action="#" novalidate><div class="row">' + (b.light ? mark : '') + '<b>' + name + '</b></div><h3>Sign in</h3><div class="field"><label for="bs-e">Email</label><input class="input" id="bs-e" type="email" autocomplete="off" placeholder="name@sunrise.example"></div><div class="field"><label for="bs-p">Password</label><input class="input" id="bs-p" type="password" autocomplete="off"></div>' +
      '<div class="row row--between"><button type="button" class="link cx-linkbtn" data-act="brandforgot">Forgot password?</button></div><button type="submit" class="btn btn--lg btn--block" style="background:' + c + ';border-color:' + c + ';color:#fff" data-act="brandgo">Sign in</button><p class="note">Powered by VelBEE</p>' +
      '<div class="cx-auth-states"><span class="muted xs">Prototype: this is what your people see.</span><a class="btn btn--block" href="#con-branding">Back to branding</a></div></form></div>';
  }
  /* an organisation admin can run workspaces but cannot pay, hand over or delete */
  var OWNER_ONLY = ['adminvite', 'admagain', 'admremove', 'transfer', 'trcancel', 'choose', 'unpend', 'addon', 'unaddon', 'paynow', 'cancelsub', 'reactivate', 'savebill', 'creditok', 'creditno', 'delreq', 'delapprove', 'delcancel'];
  OWNER_ONLY.forEach(function (k) { var fn = A[k]; A[k] = function (i, el) { if (!owner()) return say('Only the owner can do this.'); return fn(i, el); }; });
  var bare = function (body) { return { bare: true, signin: true, body: body }; };
  var PAGES = {
    'con-signin': signin,
    'con-forgot': recover.forgot,
    'con-reset': recover.reset,
    'con-brandsignin': { bare: true, signin: true, body: brandSignin },
    'con-consent': bare(function () {
      return '<div class="auth"><div class="auth-side"><span class="wordmark"><img class="brand-logo" src="logo/velbee-logo-on-dark.svg" alt="VelBEE"></span><h3>Our terms have changed.</h3><p>Version 4 of the terms of service and privacy policy, from 13 December 2026</p></div><form class="auth-form" action="#"><h3>Please accept to continue</h3><p>Read what changed before you accept.</p><div class="row"><button type="button" class="btn" data-act="readdoc" data-i="0">Terms of service</button><button type="button" class="btn" data-act="readdoc" data-i="1">Privacy policy</button></div><label class="check"><input type="checkbox" name="agree">I accept the new terms</label><button type="button" class="btn btn--primary btn--lg btn--block" data-act="accept">Continue</button><a class="btn btn--block" href="#con-signin">Sign out</a></form></div>';
    }),
    'con-transfer': bare(function () {
      return '<div class="auth"><div class="auth-side"><span class="wordmark"><img class="brand-logo" src="logo/velbee-logo-on-dark.svg" alt="VelBEE"></span><h3>Ownership of ' + esc(S.keep.name) + '</h3><p>This is the page the new owner sees.</p></div><div class="auth-form">' + (S.transfer
        ? '<h3>' + esc(S.transfer) + ', will you be the owner?</h3><p>Anil Varma asked you to take over. You will pay the bills and control deletion.</p><button type="button" class="btn btn--primary btn--lg btn--block" data-act="traccept">Accept</button><button type="button" class="btn btn--block" data-act="trdecline">Decline</button>'
        : '<h3>No transfer is waiting</h3><p>This link is used or cancelled. Ask the owner to send a new one.</p><a class="btn btn--primary btn--block" href="#con-people">Back to the console</a>') + '</div></div>';
    }),
    'con-overview': { title: 'Overview', sub: function () { return S.keep.name + ', all workspaces, ' + PERIODS[S.period].sub; }, top: function () { return '<label class="visually-hidden" for="con-period">Period</label>' + sel('period', Object.keys(PERIODS), S.period, 'Period'); }, body: overview },
    'con-workspaces': { title: 'Workspaces', sub: function () { return live().length + ' in use of ' + PLANS[S.plan].ws + ' on your plan'; }, top: function () { return btn('New workspace', 'wsnew', null, 'primary', 'plus'); }, body: workspaces },
    'con-people': { title: 'People', sub: 'Everyone across your workspaces', tabs: [['all', 'All people'], ['admins', 'Admins and ownership']], top: function () { return owner() ? btn('Invite admin', 'adminvite', null, 'primary', 'plus') : ''; }, body: people },
    'con-modules': { title: 'Modules', sub: 'Turn parts of VelBEE on or off for your company', body: modules },
    'con-billing': { title: 'Billing', sub: 'Plan, invoices and payments', tabs: [['plan', 'Plan'], ['invoices', 'Invoices'], ['payments', 'Payments'], ['details', 'Billing details'], ['credits', 'AI credits']], body: billing },
    'con-usage': { title: 'Usage and limits', sub: 'What you use and what your plan allows', body: usage },
    'con-access-log': { title: 'Access log', sub: 'Who did what, including VelBEE staff', top: function () { return btn('Export', 'logexport', null, null, 'download'); }, body: accessLog },
    'con-security': { title: 'Security', sub: 'Your sessions, password and sign-ins', body: security },
    'con-data': { title: 'Data', sub: 'Export, keep and delete', tabs: [['export', 'Export'], ['retention', 'Retention'], ['delete', 'Deletion']], body: data },
    'con-privacy': { title: 'Privacy', sub: 'Requests from people and your consent record', tabs: [['requests', 'Requests'], ['consent', 'Consent']], body: privacy },
    'con-support-access': { title: 'Support access', sub: 'You decide when VelBEE can look', body: supportAccess },
    'con-integrations': { title: 'Integrations', sub: 'Connected, Ready to connect or Needs attention, per workspace', body: integrations },
    'con-domains': { title: 'Custom domains', sub: 'Your own web address for a workspace', top: function () { return btn('Add domain', 'domnew', null, 'primary', 'plus'); }, body: domains },
    'con-branding': { title: 'Branding', sub: 'Your logo and colour, everywhere buyers and staff see you', body: branding },
    'con-notifications': { title: 'Notifications', sub: 'Alerts for owners and admins', tabs: [['list', 'Alerts'], ['prefs', 'Preferences']], top: function (t) { return t === 'prefs' ? '' : btn('Mark all as read', 'readall', null, null, 'checks'); }, body: notifications },
    'con-support': { title: 'Support', sub: 'Ask VelBEE for help', top: function () { return btn('New request', 'ticketnew', null, 'primary', 'plus'); }, body: support }
  };
  function unread() { return S.notes.filter(function (n) { return !n[3]; }).length; }

  H.app({
    pages: PAGES, act: A, keep: S.keep, home: 'con-overview', out: 'con-signin', title: 'Organisation console', org: 'Sunrise Group', badge: 'SG',
    me: [function () { return owner() ? 'AV' : 'RK'; }, function () { return owner() ? 'Anil Varma' : 'Ravi Kumar'; }, function () { return S.as; }],
    strip: function () { return owner() ? '' : banner('', 'You are seeing the console as Ravi Kumar, an organisation admin. Only the owner can pay, transfer ownership or delete the organisation.'); },
    after: function (root, name) {
      if (name === 'con-branding') $$('select[data-act="colour"]', root).forEach(function (s) { s.id = 'con-colour-' + s.dataset.i; });
    },
    groups: [['', [['con-overview', 'home', 'Overview']]],
      ['Organisation', [['con-workspaces', 'building', 'Workspaces'], ['con-people', 'users', 'People'], ['con-modules', 'grid', 'Modules'], ['con-branding', 'photo', 'Branding'], ['con-domains', 'globe', 'Custom domains'], ['con-integrations', 'bolt', 'Integrations']]],
      ['Money', [['con-billing', 'rupee', 'Billing'], ['con-usage', 'chart', 'Usage and limits']]],
      ['Safety', [['con-security', 'shield', 'Security'], ['con-access-log', 'clock', 'Access log'], ['con-data', 'file', 'Data'], ['con-privacy', 'lock', 'Privacy'], ['con-support-access', 'eye', 'Support access']]],
      ['Help', [['con-notifications', 'bell', 'Notifications', unread], ['con-support', 'help', 'Support']]]],
    bar: function () {
      return '<span class="tag tag--line">' + esc(S.plan) + ' plan</span><div class="end"><label class="visually-hidden" for="con-as">Viewing as</label>' + sel('consoleas', ['Owner', 'Organisation admin'], S.as, 'Viewing as') + '<a class="btn" href="#dashboard">' + ico('arrow-ur') + 'Open workspace</a><a class="icon-btn" href="#con-notifications" aria-label="Notifications, ' + unread() + ' unread">' + ico('bell') + (unread() ? '<span class="count count--lime">' + unread() + '</span>' : '') + '</a></div>';
    }
  });
})();
