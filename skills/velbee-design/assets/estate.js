/* VelBEE prototype: pipeline, tasks, calendar, site visits, inventory, bookings and portal listings.
   Sample data only. Nothing is saved or sent. A chosen file is read in the browser and never uploaded.
   Screens in source/prototype.html (board, inventory, week view, visit pop-up) are extended from here. */

/* ================= shared helpers and sample data ================= */
(function () {
  'use strict';
  var d = document, U = window.vbUI;
  if (!U) return;
  var $ = U.$, $$ = U.$$, esc = U.esc, ico = U.ico, say = U.say;
  var E = window.vbEstate = { U: U, $: $, $$: $$, esc: esc, ico: ico, say: say };

  E.TODAY = '2026-12-13';
  E.NOW = Date.UTC(2026, 11, 13, 10, 0);
  E.PEOPLE = ['Ravi Kumar', 'Sneha N.', 'Sanjay Rao', 'Priya M.'];
  E.PROJECTS = ['Skyline Towers', 'Green Meadows', 'Lake Vista'];
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  E.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  E.DOW = DOW; E.MON = MON;

  /* ---------- dates and money ---------- */
  E.date = function (s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], p[1] - 1, +p[2])); };
  E.iso = function (dt) { return dt.toISOString().slice(0, 10); };
  E.addDays = function (s, n) { var x = E.date(s); x.setUTCDate(x.getUTCDate() + n); return E.iso(x); };
  E.day = function (s) { if (!s) return 'Not set'; var x = E.date(s); return DOW[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MON[x.getUTCMonth()] + (x.getUTCFullYear() === 2026 ? '' : ' ' + x.getUTCFullYear()); };
  /* reads the text of a themed date field, such as "Sat, 19 Dec" */
  E.fromField = function (text) {
    var m = /(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?/.exec(text || ''); if (!m) return E.TODAY;
    var mo = MON.indexOf(m[2]) + 1;
    return (m[3] || '2026') + '-' + ('0' + mo).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  };
  E.fieldText = function (s) { var x = E.date(s); return DOW[x.getUTCDay()] + ', ' + x.getUTCDate() + ' ' + MON[x.getUTCMonth()]; };
  E.mins = function (t) { var m = /(\d+):(\d+) (am|pm)/.exec(t); if (!m) return 0; return ((+m[1] % 12) + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2]; };
  E.time = function (n) { var h = Math.floor(n / 60), m = n % 60; return ((h % 12) || 12) + ':' + ('0' + m).slice(-2) + (h >= 12 ? ' pm' : ' am'); };
  /* values are held in lakh */
  E.money = function (l) { if (!l && l !== 0) return 'Not set'; return l >= 100 ? '₹' + (l / 100).toFixed(2) + ' Cr' : '₹' + (Math.round(l * 10) / 10) + ' L'; };
  E.full = function (l) { return '₹' + Math.round(l * 100000).toLocaleString('en-IN'); };

  /* ---------- small pieces of markup ---------- */
  E.initials = function (n) { return n.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); };
  E.person = function (name, sub) {
    var tone = ['', ' avatar--lime', ' avatar--blue', ' avatar--orange'][name.length % 4];
    return '<div class="person"><span class="avatar' + tone + '">' + esc(E.initials(name)) + '</span><div><b>' + esc(name) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div></div>';
  };
  E.tag = function (text, tone) { return '<span class="tag' + (tone ? ' tag--' + tone : '') + '">' + esc(text) + '</span>'; };
  /* who may do what, from the shared role switch. Buttons drawn here carry data-perm so they hide by role. */
  var PERM = { 'tk-del': 'delete', 'st-del': 'delete', 'pl-del': 'delete', 'tw-del': 'delete', 'u-del': 'delete', 'doc-del': 'delete', 'ph-del': 'delete', 'fp-del': 'delete', 'df-del': 'delete',
    edit: 'stock', 'u-edit': 'stock', 'pj-edit': 'stock', 'tw-add': 'stock', 'tw-edit': 'stock', 'u-export': 'export', export: 'export', 'bk-approve': 'approve', 'bk-reject': 'approve' };
  function perm(act) { return PERM[act] ? ' data-perm="' + PERM[act] + '"' : ''; }
  E.can = function (p) { return !window.vbState || window.vbState.can(p); };
  E.aiOn = function (f) { return !window.vbState || window.vbState.ai(f); };
  /* a sales agent sees only their own records; the prototype's agent is Sanjay Rao */
  E.me = function () { return E.can('team') ? 'Ravi Kumar' : 'Sanjay Rao'; };
  E.mine = function (owner) { return E.can('team') || owner === 'Sanjay Rao'; };
  E.btn = function (act, label, icon, cls, extra) { return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + perm(act) + (extra || '') + '>' + (icon ? ico(icon) : '') + label + '</button>'; };
  E.iconBtn = function (act, id, icon, label, off) { return '<button type="button" class="icon-btn icon-btn--plain" data-act="' + act + '"' + perm(act) + ' data-id="' + esc(id) + '" aria-label="' + esc(label) + '"' + (off ? ' disabled' : '') + '>' + ico(icon) + '</button>'; };
  /* drawn floor plan or building, the same shapes assemble.py uses, until real photos are added */
  var PLAN_SVG = '<svg viewBox="0 0 320 180" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="40" y="18" width="240" height="144"/><path d="M150 18v84M40 102h160M200 102v60M150 60h130M118 102v-14M200 132h-14"/><path d="M150 74a14 14 0 0 1-14 14M228 102a14 14 0 0 0 14 14" stroke-width="1"/><g stroke="none" fill="currentColor" font-size="10" font-family="inherit"><text x="78" y="64">Living</text><text x="196" y="43">Kitchen</text><text x="192" y="85">Bedroom</text><text x="92" y="136">Bedroom</text><text x="228" y="136">Bath</text></g></svg>';
  var TOWER_SVG = '<svg viewBox="0 0 320 180" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M24 160h272"/><rect x="92" y="28" width="62" height="132"/><rect x="170" y="54" width="62" height="106"/><rect x="246" y="118" width="34" height="42"/><path stroke-width="1" d="M92 46h62M92 64h62M92 82h62M92 100h62M92 118h62M92 136h62M113 28v132M133 28v132M170 72h62M170 90h62M170 108h62M170 126h62M170 144h62M191 54v106M211 54v106M246 132h34M246 146h34"/><circle cx="56" cy="138" r="14"/><path d="M56 152v8"/></svg>';
  E.art = function (name, plan) {
    var p = plan === undefined ? /plan/i.test(name) : plan;
    return '<div class="photo photo--art photo--' + (p ? 'plan' : 'site') + '">' + (p ? PLAN_SVG : TOWER_SVG) + '<span>' + esc(name) + '</span></div>';
  };
  /* save text as a file in the browser */
  E.download = function (name, data, type) {
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: type || 'text/csv;charset=utf-8' })); a.download = name;
    a.addEventListener('click', function (e) { e.stopPropagation(); });
    d.body.appendChild(a); a.click(); a.remove();
  };
  /* export pop-up: which rows, which columns, then a CSV file. cols: [name, getter, isAmount] */
  var xbox;
  E.exportList = function (title, file, cols, shown, all) {
    if (!E.can('export')) return say('Your role does not include export. Ask your admin.');
    var use = cols.filter(function (c) { return !c[2] || E.see; });
    if (!xbox) xbox = E.modal('e-export');
    xbox.show(title, '<div class="stack gap-sm"><label class="check"><input type="radio" name="rows" value="shown" checked>The ' + shown.length + ' shown by your search and filters</label><label class="check"><input type="radio" name="rows" value="all">All ' + all.length + '</label></div>' +
      '<fieldset class="stack gap-sm e-plain"><legend class="label">Columns</legend><div class="row">' + use.map(function (c, i) { return '<label class="check"><input type="checkbox" name="col" value="' + i + '" checked>' + c[0] + '</label>'; }).join('') + '</div>' + E.err('col') + '</fieldset>' +
      '<p class="note">A CSV file, which opens in Excel and Google Sheets. Every export is noted in the audit log.' + (use.length < cols.length ? ' Amounts are left out: your role cannot see them.' : '') + '</p>',
      E.close + E.ok('Download file'), {
        submit: function (f) {
          var pick = $$('[name="col"]:checked', f).map(function (c) { return use[+c.value]; });
          $('[data-err="col"]', f).textContent = pick.length ? '' : 'Choose at least one column.'; if (!pick.length) return;
          var list = $('[name="rows"]:checked', f).value === 'all' ? all : shown;
          var cell = function (v) { v = String(v === undefined || v === null ? '' : v); if (/^[=+\-@]/.test(v)) v = '\'' + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
          E.download(file, '﻿' + [pick.map(function (c) { return cell(c[0]); }).join(',')].concat(list.map(function (r) { return pick.map(function (c) { return cell(c[1](r)); }).join(','); })).join('\r\n') + '\r\n');
          xbox.close(); say(file + ' downloaded, ' + list.length + ' rows.');
        }
      });
  };
  E.table = function (heads, rows, empty) {
    return '<div class="table-scroll"><table><thead><tr>' + heads.map(function (h) {
      var num = h.charAt(0) === '#', hide = h.charAt(0) === '~';
      return '<th' + (num ? ' class="num"' : '') + '>' + (hide ? '<span class="visually-hidden">' + h.slice(1) + '</span>' : (num ? h.slice(1) : h)) + '</th>';
    }).join('') + '</tr></thead><tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + heads.length + '" class="muted">' + (empty || 'Nothing matches. Change the filters.') + '</td></tr>') + '</tbody></table></div>';
  };
  E.card = function (title, body, side, cls) { return '<div class="card stack gap-md' + (cls ? ' ' + cls : '') + '">' + (title ? '<div class="card-head"><h3>' + title + '</h3>' + (side || '') + '</div>' : '') + body + '</div>'; };
  E.field = function (label, control, help, wide) { return '<div class="field' + (wide ? ' wide' : '') + '"><span class="label">' + label + '</span>' + control + (help ? '<span class="help">' + help + '</span>' : '') + '</div>'; };
  E.input = function (name, value, label, extra) { return '<input class="input" name="' + name + '" autocomplete="off" aria-label="' + esc(label) + '" value="' + esc(value) + '"' + (extra || '') + '>'; };
  E.err = function (name) { return '<span class="help help--error" data-err="' + name + '"></span>'; };
  E.sel = function (name, options, value, label) { return U.select(name, options, value, label); };
  E.search = function (name, value, label) { return '<div class="input-wrap">' + ico('search') + '<input class="input" type="search" name="' + name + '" autocomplete="off" aria-label="' + esc(label) + '" placeholder="' + esc(label) + '" value="' + esc(value) + '"></div>'; };
  E.seg = function (act, items, value, label) { return '<div class="seg" role="tablist" aria-label="' + esc(label) + '">' + items.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x[0] === value) + '" data-act="' + act + '" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
  E.ai = function (title, text, actions, feature) { return '<div class="alert e-ai" data-ai="' + (feature || 'suggest') + '">' + ico('bolt') + '<div class="grow"><b>' + title + '</b><div>' + text + '</div>' + (actions ? '<div class="row t-gap">' + actions + '</div>' : '') + '</div></div>'; };

  /* ---------- the lead page and the address bar ---------- */
  E.go = function (name) { if (location.hash === '#' + name) window.dispatchEvent(new Event('hashchange')); else location.hash = name; };
  E.lead = function (name) {
    $$('[data-lead-name]').forEach(function (x) { x.textContent = name; });
    $$('[data-lead-initials]').forEach(function (x) { x.textContent = E.initials(name); });
    E.go('lead');
  };

  /* ---------- events: a wired area keeps its own, so the page-wide handlers leave it alone ---------- */
  function sortBy(th) {
    var table = th.closest('table'), body = table && table.tBodies[0]; if (!body || !th.textContent.trim() || th.querySelector('input, .visually-hidden')) return;
    var i = th.cellIndex, dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
    $$('th', th.parentNode).forEach(function (x) { x.removeAttribute('aria-sort'); }); th.setAttribute('aria-sort', dir);
    var num = th.classList.contains('num');
    $$(':scope > tr', body).sort(function (a, b) {
      var x = a.cells[i] ? a.cells[i].textContent.trim() : '', y = b.cells[i] ? b.cells[i].textContent.trim() : '';
      var val = function (s) { var n = parseFloat(s.replace(/[^\d.]/g, '')) || 0; return /Cr/.test(s) ? n * 100 : n; };
      var r = num ? val(x) - val(y) : x.localeCompare(y); return dir === 'ascending' ? r : -r;
    }).forEach(function (r) { body.appendChild(r); });
  }
  E.wire = function (root, h) {
    root.addEventListener('click', function (e) {
      if (e.target.closest('.dd')) return;
      e.stopPropagation();
      d.body.click(); /* closes any open dropdown */
      var th = e.target.closest('thead th'); if (th && !e.target.closest('input, label, button')) { sortBy(th); return; }
      var t = e.target.closest('[data-act]');
      var own = e.target.closest('a, button, input, label, select');
      if (t && !t.disabled && !(own && own !== t && !own.hasAttribute('data-act'))) {
        if (t.tagName === 'BUTTON') e.preventDefault();
        if (h.click) h.click(t.dataset.act, t, e);
        return;
      }
      var go = e.target.closest('[data-go]');
      if (go && !(own && own !== go)) { e.preventDefault(); if (go.dataset.go === 'lead') E.lead(go.dataset.name); else E.go(go.dataset.go); return; }
      var open = e.target.closest('button[data-open="dlg-lead"]'); if (open) return;
    });
    root.addEventListener('input', function (e) { e.stopPropagation(); if (h.input) h.input(e.target); });
    root.addEventListener('change', function (e) { e.stopPropagation(); if (h.change) h.change(e.target); });
    root.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); if (h.submit) h.submit(e.target, e); });
  };
  /* re-draw a root and keep the cursor in a search box */
  E.paint = function (root, html) {
    var a = d.activeElement, keep = a && root.contains(a) && a.name && a.type !== 'checkbox' ? { name: a.name, at: a.selectionStart } : null;
    root.innerHTML = html; U.enhance(root);
    if (keep) { var el = $('[name="' + keep.name + '"]', root); if (el && el.tagName === 'INPUT') { el.focus(); try { el.setSelectionRange(keep.at, keep.at); } catch (x) { /* number inputs have no caret */ } } }
  };

  /* ---------- pop-ups made here ---------- */
  E.modal = function (id, size) {
    var m = U.dialog(id, size === 'sm'), h = {};
    if (size === 'wide') m.classList.add('e-wide');
    E.wire(m, {
      click: function (a, t, e) { if (h.click) h.click(a, t, e); }, input: function (t) { if (h.input) h.input(t); },
      change: function (t) { if (h.change) h.change(t); }, submit: function (f) { if (h.submit) h.submit(f); }
    });
    return {
      el: m,
      show: function (title, body, foot, handlers) {
        h = handlers || {};
        m.innerHTML = '<form action="#" novalidate><div class="modal-head"><h2 id="' + id + '-h">' + esc(title) + '</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body">' + body + '</div>' + (foot ? '<div class="modal-foot">' + foot + '</div>' : '') + '</form>';
        U.enhance(m); if (!m.open) m.showModal(); $('.modal-body', m).scrollTop = 0;
      },
      close: function () { m.close(); }
    };
  };
  E.close = '<button type="button" class="btn" data-close>Cancel</button>';
  E.ok = function (label, cls) { return '<button type="submit" class="btn ' + (cls || 'btn--primary') + '">' + label + '</button>'; };
  E.val = function (root, name) { var el = $('[name="' + name + '"]', root); if (!el) return ''; return el.type === 'checkbox' ? el.checked : el.value.trim(); };
  E.bad = function (root, name, msg) {
    var s = $('[data-err="' + name + '"]', root), el = $('[name="' + name + '"]', root);
    if (s) s.textContent = msg;
    if (el) { if (msg) { el.setAttribute('aria-invalid', 'true'); el.focus(); } else el.removeAttribute('aria-invalid'); }
    return !!msg;
  };

  /* ---------- choosing a file ---------- */
  var picker = d.createElement('input'); picker.type = 'file'; picker.hidden = true; d.body.appendChild(picker);
  var onFile;
  picker.addEventListener('change', function (e) { e.stopPropagation(); var f = picker.files[0]; picker.value = ''; if (f && onFile) onFile(f); });
  picker.addEventListener('click', function (e) { e.stopPropagation(); });
  E.pick = function (accept, fn) {
    var dropped = window.vbDropped;
    if (dropped) { window.vbDropped = null; return fn(dropped); }
    onFile = fn; picker.accept = accept; picker.click();
  };

  /* ---------- who may see prices (bookings.view_value) ---------- */
  var preview = false, watchers = [];
  E.see = E.can('value');
  E.onSee = function (fn) { watchers.push(fn); };
  function seeChanged() { E.see = !preview && E.can('value'); watchers.forEach(function (fn) { fn(); }); }
  E.setSee = function (v) {
    preview = !v; seeChanged();
    say(!E.can('value') ? 'Your role cannot see booking values.' : v ? 'Showing prices and amounts.' : 'Previewing without prices and amounts.');
  };
  E.seeBar = function () {
    if (E.see) return '';
    if (!E.can('value')) return '<div class="alert alert--amber">' + ico('lock') + '<div>Your role does not include "See booking values". Prices and amounts are left out.</div></div>';
    return '<div class="alert alert--amber">' + ico('lock') + '<div>Preview: a sales agent without the permission "See booking values". Prices and amounts are left out.</div><button type="button" class="btn" data-act="see-all">Stop preview</button></div>';
  };
  /* the role or the AI switch changed: redraw everything that depends on it */
  d.addEventListener('vb:role', function () { seeChanged(); if (E.changed) E.changed(); });
  d.addEventListener('vb:ai', function () { seeChanged(); if (E.changed) E.changed(); });

  /* ---------- a map with a pin ---------- */
  E.map = function (x, y, label, editable) {
    return '<div class="e-map' + (editable ? ' e-map--edit' : '') + '"' + (editable ? ' data-act="map-pin" tabindex="0" role="button" aria-label="Place the map pin. Use the arrow keys to move it."' : ' role="img" aria-label="Map showing ' + esc(label) + '"') + '>' +
      '<i class="e-road e-road--a"></i><i class="e-road e-road--b"></i><i class="e-road e-road--c"></i><span class="e-pin" style="left:' + x + '%;top:' + y + '%">' + ico('pin') + '</span><span class="e-map-label">' + esc(label) + '</span></div>';
  };

  /* ---------- sample files and a code that looks like a QR (not a real one) ---------- */
  E.qr = function (code) {
    var n = 21, seed = 0, i, x, y, out = '';
    for (i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) % 100003;
    function finder(px, py) { return '<path fill-rule="evenodd" d="M' + px + ' ' + py + 'h7v7h-7zM' + (px + 1) + ' ' + (py + 1) + 'v5h5v-5z"/><rect x="' + (px + 2) + '" y="' + (py + 2) + '" width="3" height="3"/>'; }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      if ((x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)) continue;
      seed = (seed * 75 + 74) % 65537;
      if (seed % 2) out += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    return '<svg class="e-qr" viewBox="-2 -2 25 25" role="img" aria-label="Sample visit code ' + esc(code) + '" fill="currentColor">' + finder(0, 0) + finder(14, 0) + finder(0, 14) + out + '</svg>';
  };
})();

/* ================= pipelines: board, list and stages ================= */
(function () {
  'use strict';
  var E = window.vbEstate; if (!E) return;
  var d = document, U = E.U, $ = E.$, $$ = E.$$, esc = E.esc, ico = E.ico, say = E.say;

  function S(n, tone, type, desc, rules) { return { n: n, tone: tone, type: type || 'open', desc: desc || '', rules: rules || { on: false, req: [], reason: false, noBack: false } }; }
  var pipelines = [
    { name: 'Sales pipeline', stages: [
      S('New', 'blue', 'open', 'Lead just came in, nobody has spoken to them'),
      S('Contacted', 'teal', 'open', 'First call or chat is done'),
      S('Visit booked', 'amber', 'open', 'A site visit has a date and time'),
      S('Visit done', 'violet', 'open', 'The buyer came and saw the home'),
      S('Negotiation', 'orange', 'open', 'Price, unit or payment plan is being agreed', { on: true, req: ['Unit', 'Budget'], reason: false, noBack: false }),
      S('Booked', 'green', 'won', 'A unit is booked for the buyer', { on: true, req: ['Unit', 'Budget'], reason: false, noBack: true }),
      S('Lost', '', 'lost', 'The buyer will not go ahead')] },
    { name: 'Resale and rent', stages: [
      S('Enquiry', 'blue'), S('Viewing', 'amber'), S('Offer', 'orange'), S('Closed', 'green', 'won'), S('Lost', '', 'lost')] }
  ];
  var lostReasons = ['Budget', 'Location does not suit', 'Bought elsewhere', 'Loan not approved', 'Plan postponed', 'Not reachable'];
  var FIELDS = ['Phone', 'Budget', 'Unit', 'Visit date', 'Next step'];
  var autoRules = [['Move to Visit booked when a visit is booked', true], ['Move to Visit done at check-in', true], ['Ask for a note on every stage change', false]];

  function D(name, unit, project, val, stage, owner, days, next, f, pipe) {
    return { name: name, unit: unit, project: project, val: val, stage: stage, owner: owner, days: days, next: next, pipe: pipe || 'Sales pipeline', lost: '', from: '',
      f: Object.assign({ Phone: '+91 98480 12345', Budget: E.money(val), Unit: /\b[A-Z]-\d+|Villa \d+/.test(unit) ? unit : '', 'Visit date': '', 'Next step': next }, f || {}) };
  }
  var deals = [
    D('Meera Rao', 'B-1101, 3 BHK', 'Skyline Towers', 120, 'Visit booked', 'Ravi Kumar', 3, 'Confirm the visit, today'),
    D('Arjun Reddy', 'B-0902, 3 BHK', 'Skyline Towers', 78, 'Visit done', 'Sneha N.', 6, 'Call about loan papers, Mon'),
    D('Priya Sharma', 'A-1204, 3 BHK', 'Skyline Towers', 105, 'Visit booked', 'Ravi Kumar', 1, 'Site visit, 19 Dec, 3:30 pm'),
    D('Rahul Verma', 'Villa, 4 BHK', 'Green Meadows', 240, 'Visit done', 'Sneha N.', 4, 'Share payment plan, Tue'),
    D('Neha Kapoor', '2 BHK, Kondapur', 'Green Meadows', 80, 'New', 'Ravi Kumar', 0, 'Reply about parking'),
    D('Amit Mehta', '2 BHK, ready to move', 'Green Meadows', 80, 'New', 'Sanjay Rao', 0, 'First call, today', { Budget: '' }),
    D('Sana Joshi', 'B-0601, 2 BHK', 'Skyline Towers', 72, 'Booked', 'Sanjay Rao', 2, 'Agreement papers'),
    D('Divya Nair', '3 BHK, Tower C', 'Skyline Towers', 140, 'New', 'Ravi Kumar', 1, 'First call'),
    D('Suresh K.', 'L-705, 3 BHK', 'Lake Vista', 72, 'Negotiation', 'Sneha N.', 5, 'Visit on 16 Dec'),
    D('Anita Desai', 'V-14', 'Green Meadows', 230, 'Negotiation', 'Sneha N.', 9, 'Reply to counter offer'),
    D('Vikram Singh', 'B-1204', 'Green Meadows', 105, 'Booked', 'Ravi Kumar', 2, 'Agreement papers'),
    D('Kiran Tiwari', '2 BHK', 'Lake Vista', 62, 'Lost', 'Sneha N.', 4, 'Nothing'),
    D('Farhan Ali', '2 BHK resale, Kondapur', 'Own listing', 68, 'Enquiry', 'Sanjay Rao', 1, 'Call back', null, 'Resale and rent'),
    D('Lakshmi S.', '3 BHK rent, Gachibowli', 'Own listing', 0.45, 'Viewing', 'Ravi Kumar', 3, 'Viewing on Tue', null, 'Resale and rent'),
    D('Imran Khan', 'Shop, Narsingi', 'Own listing', 55, 'Offer', 'Sanjay Rao', 6, 'Owner to answer', null, 'Resale and rent'),
    D('Imran Shaikh', '2 BHK, Miyapur', 'Lake Vista', 65, 'Contacted', 'Priya M.', 4, 'Call again, no reply yet', { Phone: '+91 93470 88012' })
  ];
  deals[11].lost = 'Bought elsewhere'; deals[11].from = 'Contacted';
  var PHONES = { 'Meera Rao': '90000 71100', 'Arjun Reddy': '99890 44120', 'Priya Sharma': '98480 12345', 'Rahul Verma': '98850 90412', 'Neha Kapoor': '97010 66231', 'Amit Mehta': '98490 20934', 'Sana Joshi': '97040 11873', 'Divya Nair': '90100 55671', 'Suresh K.': '99590 30455', 'Anita Desai': '98765 43210', 'Vikram Singh': '98660 71124', 'Kiran Tiwari': '98220 41765', 'Farhan Ali': '96520 18840' };
  deals.forEach(function (x) { if (PHONES[x.name]) x.f.Phone = '+91 ' + PHONES[x.name]; });
  var COLD = { 'Anita Desai': 'No reply for 9 days', 'Arjun Reddy': 'No call or message for 6 days' };
  var suggestions = [{ name: 'Arjun Reddy', to: 'Negotiation', why: 'His message asks for a 3 BHK price up to ₹90 lakh.' }];

  function pipe(n) { return pipelines.filter(function (p) { return p.name === n; })[0] || pipelines[0]; }
  function stage(p, n) { return p.stages.filter(function (s) { return s.n === n; })[0]; }
  function deal(name) { return deals.filter(function (x) { return x.name === name; })[0]; }
  function stageTag(x) { var s = stage(pipe(x.pipe), x.stage); return E.tag(x.stage, s ? s.tone : ''); }

  /* what stops a move */
  function check(x, to) {
    var p = pipe(x.pipe), a = stage(p, x.stage), b = stage(p, to), out = { missing: [], backward: false, reason: false, lost: b.type === 'lost' };
    if (b.rules.on) { out.missing = b.rules.req.filter(function (f) { return !x.f[f]; }); out.reason = b.rules.reason; }
    if (a && a.rules.on && a.rules.noBack && p.stages.indexOf(b) < p.stages.indexOf(a) && !out.lost) out.backward = true;
    out.blocked = out.missing.length > 0 || out.backward || out.reason || out.lost;
    return out;
  }

  /* ---------- the board (in prototype.html) ---------- */
  var SALES = pipelines[0]; /* this pipeline keeps the board that is already built, whatever it is called */
  var view = d.getElementById('v-pipeline'), board = view && $('.board', view), shown = 'Sales pipeline', salesCols = null;
  function faces() {
    $$('.deal, .e-lostcard', board).forEach(function (card) {
      var name = $('.name', card), face = $(':scope > .face', card); if (!name) return;
      if (!face) { face = d.createElement('span'); face.className = 'face'; face.setAttribute('aria-hidden', 'true'); card.insertBefore(face, card.firstChild); }
      var text = E.initials(name.textContent.trim()); if (face.textContent !== text) face.textContent = text;
    });
  }
  if (board) { faces(); new MutationObserver(faces).observe(board, { childList: true, subtree: true }); }
  function colName(col) { var b = $('.col-head b', col); return (b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent : b.textContent).replace(/\s*\d+\s*$/, '').trim(); }
  function column(n) { return board ? $$(':scope > .col', board).filter(function (c) { return colName(c) === n; })[0] : null; }
  function count(col, by) { var s = col && $('.col-head .count', col); if (s) s.textContent = Math.max(0, +s.textContent + by); }
  function cardOf(name) { return board ? $$('.deal, .e-lost', board).filter(function (a) { return a.dataset.name === name; })[0] : null; }
  function inner(x) {
    return '<div class="top"><span class="name">' + esc(x.name) + '</span><span class="money">' + esc(E.money(x.val)) + '</span></div><span class="sub">' + esc(x.unit) + '</span><div class="row">' +
      (x.lost ? E.tag(x.lost, '') : COLD[x.name] ? E.tag('Going cold', 'red') : E.tag(x.project, 'line')) + '<span class="avatar avatar--lime">' + esc(E.initials(x.owner)) + '</span></div>';
  }
  function makeCard(x) {
    var el;
    if (x.lost) {
      el = d.createElement('div'); el.className = 'e-lost'; el.dataset.name = x.name;
      el.innerHTML = '<a class="e-lostcard" href="#lead" data-go="lead" data-name="' + esc(x.name) + '">' + inner(x) + '</a><button type="button" class="btn" data-reopen="' + esc(x.name) + '">Reopen</button>';
    } else {
      el = d.createElement('a'); el.className = 'deal'; el.href = '#lead'; el.dataset.go = 'lead'; el.dataset.name = x.name; el.innerHTML = inner(x);
    }
    return el;
  }
  function makeColumn(s, n) {
    var col = d.createElement('div'); col.className = 'col' + (s.type === 'won' ? ' col--booked' : s.type === 'lost' ? '' : ' col--' + (s.tone === 'teal' ? 'blue e-col--teal' : s.tone));
    col.innerHTML = '<div class="col-head"><b>' + esc(s.n) + ' <span class="count">' + n + '</span></b><span>' + esc(s.type === 'lost' ? 'Reason is kept on each' : '') + '</span></div>';
    return col;
  }
  function fill(col, s, p) {
    deals.filter(function (x) { return x.pipe === p && x.stage === s && !cardOf(x.name) && !$$('[data-name="' + x.name + '"]', col).length; }).forEach(function (x) { col.appendChild(makeCard(x)); });
  }
  function setupBoard() {
    /* mark the cards that are already there, then add the stages and deals the board did not have */
    $$('.deal', board).forEach(function (a) {
      var name = $('.name', a).textContent.trim(), x = deal(name); a.dataset.name = name; a.dataset.go = 'lead';
      if (x && COLD[name]) { var t = $('.row .tag', a); if (t) { t.textContent = 'Going cold'; t.className = 'tag tag--red'; } else $('.row', a).insertAdjacentHTML('afterbegin', E.tag('Going cold', 'red')); }
    });
    var s = pipelines[0].stages;
    var contacted = makeColumn(s[1], 31); board.insertBefore(contacted, column('Visit booked'));
    var lost = makeColumn(s[6], 12); board.appendChild(lost);
    s.forEach(function (st) { fill(column(st.n), st.n, 'Sales pipeline'); });
    var row = $('.app-bar .row', view);
    var pick = d.createElement('div'); pick.className = 'e-pick';
    var bar = d.createElement('div'); bar.className = 'card e-suggest'; board.parentNode.insertBefore(bar, board);
    row.insertBefore(pick, row.firstChild);
    E.wire(pick, { change: function (el) { showPipeline(el.value); } });
    drawPick(); drawSuggest();
    var fbar = d.createElement('div'); fbar.className = 'row e-filterbar'; fbar.hidden = true; board.parentNode.insertBefore(fbar, board);
    E.wire(fbar, { click: function (a) { if (a === 'bf-clear') { bfil = { owner: 'All owners', proj: 'All projects', show: 'All deals' }; boardApply(); say('Showing every deal.'); } } });
    /* the Filter button opens the board's own filter, not the page-wide one */
    var fbtn = $$('.app-bar button', view).filter(function (b) { return b.textContent.trim() === 'Filter'; })[0];
    if (fbtn) { fbtn.dataset.bfilter = ''; fbtn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); boardFilter(); }); }
    E.onSee(function () { $$('.e-off', board).forEach(function (el) { el.classList.remove('e-off'); }); boardApply(); drawDeals(); });
    boardApply();
    E.wire(bar, {
      click: function (a, t) {
        var i = +t.dataset.id;
        if (a === 'sg-move') { var g = suggestions.splice(i, 1)[0]; move(g.name, g.to); drawSuggest(); }
        else if (a === 'sg-drop') { suggestions.splice(i, 1); drawSuggest(); say('Suggestion dismissed.'); }
        else if (a === 'sg-open') E.lead(t.dataset.name);
      }
    });
    board.addEventListener('click', function (e) {
      var b = e.target.closest('[data-reopen]'); if (!b) return;
      e.preventDefault(); e.stopPropagation(); reopen(b.dataset.reopen);
    }, true);
    /* rules are checked after a drop: proto-live.js has already moved the card when this runs */
    var held = null;
    board.addEventListener('pointerdown', function (e) { var a = e.target.closest('.deal'); held = a ? { el: a, from: a.closest('.col'), next: a.nextSibling } : null; }, true);
    d.addEventListener('pointerup', function () {
      if (!held) return; var h = held; held = null;
      var to = h.el.closest('.col'); if (!to || to === h.from) return;
      var name = h.el.dataset.name || $('.name', h.el).textContent.trim();
      var x = deal(name); if (!x) { x = D(name, ($('.sub', h.el) || {}).textContent || '', '', 0, colName(h.from), 'Ravi Kumar', 0, ''); x.pipe = shown; deals.push(x); }
      x.stage = colName(h.from);
      var target = colName(to), why = check(x, target);
      if (!why.blocked) { x.stage = target; x.days = 0; leadTag(name, target); drawDeals(); boardApply(); return; }
      h.from.insertBefore(h.el, h.next && h.next.parentNode === h.from ? h.next : null);
      count(h.from, 1); count(to, -1); leadTag(name, x.stage);
      $$('.toast-live .toast').forEach(function (t) { t.remove(); });
      blocked(x, target, why);
    });
  }
  function drawPick() {
    var p = $('.e-pick', view); if (!p) return;
    E.paint(p, E.sel('pipeline', pipelines.map(function (x) { return x.name; }), shown, 'Pipeline'));
  }
  function drawSuggest() {
    var bar = $('.e-suggest', view); if (!bar) return;
    var rows = shown !== SALES.name ? [] : suggestions.map(function (g, i) {
      return '<li data-ai="suggest"><span class="tile">' + ico('bolt') + '</span><div class="grow"><b>Suggested: move ' + esc(g.name) + ' to ' + esc(g.to) + '</b><span>' + esc(g.why) + '</span></div><button type="button" class="btn" data-act="sg-move" data-id="' + i + '">Move</button><button type="button" class="btn btn--ghost" data-act="sg-drop" data-id="' + i + '">Dismiss</button></li>';
    }).concat(Object.keys(COLD).filter(function (n) { var x = deal(n); return x && x.stage !== 'Lost' && x.stage !== 'Booked'; }).map(function (n) {
      return '<li><span class="tile tile--amber">' + ico('clock') + '</span><div class="grow"><b>' + esc(n) + ' is going cold</b><span>' + esc(COLD[n]) + '</span></div><button type="button" class="btn" data-act="sg-open" data-name="' + esc(n) + '">Open lead</button></li>';
    }));
    bar.hidden = !rows.length;
    bar.innerHTML = '<ul class="rows">' + rows.join('') + '</ul>';
  }
  function showPipeline(n) {
    if (!board) return;
    if (salesCols === null) salesCols = [];
    if (shown === SALES.name) { salesCols = $$(':scope > .col', board); }
    shown = n;
    $$(':scope > .col', board).forEach(function (c) { c.remove(); });
    if (n === SALES.name) salesCols.forEach(function (c) { board.appendChild(c); });
    else pipe(n).stages.forEach(function (s) {
      var col = makeColumn(s, deals.filter(function (x) { return x.pipe === n && x.stage === s.n; }).length); board.appendChild(col);
      deals.filter(function (x) { return x.pipe === n && x.stage === s.n; }).forEach(function (x) { col.appendChild(makeCard(x)); });
    });
    drawPick(); drawSuggest(); boardApply();
  }
  function leadTag(name, st) {
    $$('#v-leads tbody tr').forEach(function (r) { if (r.textContent.indexOf(name) >= 0) { var t = $('.tag', r); if (t) t.textContent = st; } });
    var cur = $('[data-lead-name]'), tag = d.getElementById('lead-stage'); if (cur && tag && cur.textContent.trim() === name) tag.textContent = st;
  }
  /* move a deal that has passed the checks */
  function apply(x, to, note) {
    var old = cardOf(x.name), from = x.stage, p = pipe(x.pipe), b = stage(p, to);
    x.from = from; x.stage = to; x.days = 0;
    if (b.type !== 'lost') x.lost = '';
    if (old) { count(old.closest('.col'), -1); old.remove(); }
    if (x.pipe === shown) { var col = column(to); if (col) { col.appendChild(makeCard(x)); count(col, 1); } }
    leadTag(x.name, to); drawDeals(); drawSuggest(); boardApply();
    if (note !== false) say(x.name + ' moved to ' + to + '.');
  }
  /* what the board shows: the Filter choices, the role, and whether values may be seen */
  var bfil = { owner: 'All owners', proj: 'All projects', show: 'All deals' };
  function filterCount() { return (bfil.owner !== 'All owners') + (bfil.proj !== 'All projects') + (bfil.show !== 'All deals'); }
  function boardApply() {
    if (!board) return;
    var on = filterCount(), own = !E.can('team'), total = 0;
    $$(':scope > .col', board).forEach(function (col) {
      var n = 0;
      $$('.deal, .e-lost', col).forEach(function (el) {
        var name = el.dataset.name || ($('.name', el) || {}).textContent, x = deal(name), av = ($('.avatar', el) || {}).textContent || '';
        var owner = x ? x.owner : E.PEOPLE.filter(function (p) { return E.initials(p) === av; })[0] || '';
        var proj = x ? x.project : (($('.sub', el) || {}).textContent || '');
        var ok = E.mine(owner) && (bfil.owner === 'All owners' || owner === bfil.owner) && (bfil.proj === 'All projects' || proj.indexOf(bfil.proj) >= 0) &&
          (bfil.show === 'All deals' || (bfil.show === 'Going cold' ? !!COLD[name] : !COLD[name]));
        el.classList.toggle('e-off', !ok); if (ok) n++;
      });
      total += n;
      var sum = $(':scope > .col-head > span', col);
      if (sum) {
        if (sum.dataset.orig === undefined) sum.dataset.orig = sum.textContent;
        sum.textContent = on || own ? n + ' shown' : !E.see && /₹/.test(sum.dataset.orig) ? '' : sum.dataset.orig;
      }
    });
    view.classList.toggle('e-novalue', !E.see);
    var sub = $('.app-bar .muted', view);
    if (sub) {
      var base = shown === SALES.name ? '148 open deals' + (E.see ? ' worth ₹38.4 Cr' : '') : deals.filter(function (x) { return x.pipe === shown; }).length + ' open deals in ' + shown;
      sub.textContent = own ? total + ' of your deals on this board' : on ? total + ' deals on the board match your filter' : base;
    }
    var bar = $('.e-filterbar', view);
    if (bar) {
      bar.hidden = !on;
      bar.innerHTML = !on ? '' : '<span class="label">Filtered by</span>' + [bfil.owner !== 'All owners' && bfil.owner, bfil.proj !== 'All projects' && bfil.proj, bfil.show !== 'All deals' && bfil.show].filter(Boolean).map(function (t) { return E.tag(t, 'line'); }).join('') + E.btn('bf-clear', 'Clear filter', 'x', 'btn--ghost');
    }
    var fb = $('[data-bfilter]', view); if (fb) { var last = fb.lastChild; if (last && last.nodeType === 3) last.textContent = on ? 'Filter (' + on + ')' : 'Filter'; }
  }
  var fbox;
  function boardFilter() {
    if (!fbox) fbox = E.modal('e-bfilter', 'sm');
    fbox.show('Filter the board', E.field('Owner', E.sel('owner', ['All owners'].concat(E.PEOPLE), bfil.owner, 'Owner')) + E.field('Project', E.sel('proj', ['All projects'].concat(E.PROJECTS), bfil.proj, 'Project')) +
      E.field('Show', E.sel('show', ['All deals', 'Going cold', 'Not going cold'], bfil.show, 'Show')), '<button type="button" class="btn" data-act="bf-reset">Clear</button>' + E.ok('Show results'), {
        click: function (a) { if (a === 'bf-reset') { bfil = { owner: 'All owners', proj: 'All projects', show: 'All deals' }; fbox.close(); boardApply(); say('Showing every deal.'); } },
        submit: function (f) { bfil = { owner: E.val(f, 'owner'), proj: E.val(f, 'proj'), show: E.val(f, 'show') }; fbox.close(); boardApply(); say($$('.deal:not(.e-off), .e-lost:not(.e-off)', board).length + ' cards shown.'); }
      });
  }
  function reopen(name) {
    var x = deal(name), p = pipe(x.pipe), back = x.from && stage(p, x.from) ? x.from : p.stages[0].n;
    x.lost = ''; apply(x, back, false); say(name + ' is open again, at ' + back + '.');
  }
  var dlg = E.modal('e-move'), waiting = [];
  dlg.el.addEventListener('close', function () { if (waiting.length) setTimeout(waiting.shift(), 0); });
  /* the lead page and bulk change ask here before they change a stage. onOk runs only if the move is allowed. */
  function ask(buyer, from, to, onOk) {
    if (dlg.el.open) { waiting.push(function () { ask(buyer, from, to, onOk); }); return false; }
    var p = SALES, x = deals.filter(function (q) { return q.name === buyer && q.pipe === p.name; })[0];
    if (!x) { x = D(buyer, '', '', 0, from, E.me(), 0, '', { Budget: '' }); deals.push(x); }
    if (!stage(p, to) || from === to) { if (onOk) onOk({}); return true; }
    if (stage(p, from)) x.stage = from;
    var why = check(x, to), done = function (info) { if (onOk) onOk(info || {}); };
    if (!why.blocked) { apply(x, to, false); done(); return true; }
    blocked(x, to, why, done); return false;
  }
  window.vbStages = { ask: ask, lostReasons: lostReasons };
  function blocked(x, to, why, done) {
    var after = function (info) { if (done) done(info); };
    var overridable = !why.lost && (why.missing.length || why.backward);
    var body = '<div class="person"><span class="avatar">' + esc(E.initials(x.name)) + '</span><div><b>' + esc(x.name) + '</b><span>' + esc(x.stage) + ' to ' + esc(to) + '</span></div></div>';
    if (why.missing.length) body += '<div class="alert alert--amber">' + ico('alert') + '<div><b>Fill these first:</b> ' + esc(why.missing.join(', ')) + '</div></div><div class="form-grid">' +
      why.missing.map(function (f) { return '<div class="field"><span class="label">' + f + '</span>' + E.input('f-' + f.replace(/\s/g, ''), '', f) + E.err('f-' + f.replace(/\s/g, '')) + '</div>'; }).join('') + '</div>';
    if (why.backward) body += '<div class="alert alert--amber">' + ico('alert') + '<div>Deals in ' + esc(x.stage) + ' cannot move back.</div></div>';
    if (why.lost) body += E.field('Why was it lost?', E.sel('lost', ['Choose a reason'].concat(lostReasons), 'Choose a reason', 'Lost reason') + E.err('lost')) + E.field('Note, if you like', '<textarea class="textarea" name="note" aria-label="Note"></textarea>');
    else if (why.reason) body += E.field('Reason for this move', E.input('why', '', 'Reason') + E.err('why'));
    var admin = E.can('approve');
    if (overridable && admin) body += '<label class="check"><input type="checkbox" name="over">Move anyway, as admin</label><div class="field" data-overbox hidden><span class="label">Why are you skipping the rule?</span>' + E.input('overwhy', '', 'Reason for override') + '<span class="help">Kept in the audit log with your name.</span>' + E.err('overwhy') + '</div>';
    else if (why.backward) body += '<p class="muted">Ask your team leader or admin to move it.</p>';
    var onlyBack = why.backward && !why.missing.length && !why.reason;
    var foot = E.close + (onlyBack ? (admin ? '<button type="submit" class="btn btn--primary">Move anyway</button>' : '') : E.ok(why.lost ? 'Mark as lost' : 'Save and move'));
    dlg.show(why.lost ? 'Mark as lost' : 'This move needs a little more', body, foot, {
      change: function (el) { if (el.name === 'over') $('[data-overbox]', dlg.el).hidden = !el.checked; },
      submit: function (f) {
        if (E.val(f, 'over') || (onlyBack && admin)) {
          if (!E.val(f, 'over')) { E.bad(f, 'overwhy', ''); var box = $('[name="over"]', f); box.checked = true; $('[data-overbox]', f).hidden = false; E.bad(f, 'overwhy', 'Type why you are skipping the rule.'); return; }
          var w = E.val(f, 'overwhy'); if (E.bad(f, 'overwhy', w ? '' : 'Type why you are skipping the rule.')) return;
          audit('Stage rule skipped for ' + x.name + ' (' + x.stage + ' to ' + to + '): ' + w);
          dlg.close(); apply(x, to, false); say(x.name + ' moved. The reason is in the audit log.'); after({ override: w }); return;
        }
        if (why.lost) { var r = E.val(f, 'lost'), note = E.val(f, 'note'); if (E.bad(f, 'lost', r === 'Choose a reason' ? 'Choose why the deal was lost.' : '')) return; x.lost = r; dlg.close(); apply(x, to, false); say(x.name + ' marked as lost: ' + r + '.'); after({ lost: r, note: note }); return; }
        for (var i = 0; i < why.missing.length; i++) { var k = 'f-' + why.missing[i].replace(/\s/g, ''); if (E.bad(f, k, E.val(f, k) ? '' : 'Fill in ' + why.missing[i].toLowerCase() + '.')) return; }
        if (why.backward) { E.bad(f, 'overwhy', ''); say('This stage does not allow moving back. Tick "Move anyway, as admin" to override.'); return; }
        if (why.reason && E.bad(f, 'why', E.val(f, 'why') ? '' : 'Type the reason for this move.')) return;
        why.missing.forEach(function (n) { x.f[n] = E.val(f, 'f-' + n.replace(/\s/g, '')); });
        var w2 = why.reason ? E.val(f, 'why') : '';
        dlg.close(); apply(x, to); after({ why: w2 });
      }
    });
  }
  function audit(text) {
    var tb = $('#v-audit tbody'); if (!tb || !tb.rows.length) return;
    var tr = tb.rows[0].cloneNode(true), c = tr.cells;
    for (var i = 0; i < c.length; i++) c[i].textContent = i === 0 ? 'Just now' : i === 1 ? 'Ravi Kumar' : i === 2 ? text : '';
    tb.insertBefore(tr, tb.firstChild);
  }
  /* move by name, checking the rules. Automation never breaks a rule. */
  function move(name, to, auto) {
    var x = deal(name); if (!x || x.stage === to) return true;
    var why = check(x, to);
    if (why.blocked) { if (auto) return false; blocked(x, to, why); return false; }
    apply(x, to, !auto); return true;
  }
  E.moveDeal = move;
  E.dealStage = function (name) { var x = deal(name); return x ? x.stage : ''; };

  /* ---------- the list ---------- */
  var listView = d.getElementById('v-deals'), listRoot = d.getElementById('e-deals');
  var lf = { pipe: 'Sales pipeline', q: '', stage: 'All stages', owner: 'All owners', proj: 'All projects', sel: {} };
  function drawDeals() {
    if (!listRoot) return;
    var p = pipe(lf.pipe);
    var rows = deals.filter(function (x) {
      return x.pipe === lf.pipe && E.mine(x.owner) && (!lf.q || (x.name + ' ' + x.unit).toLowerCase().indexOf(lf.q.toLowerCase()) >= 0) &&
        (lf.stage === 'All stages' || x.stage === lf.stage) && (lf.owner === 'All owners' || x.owner === lf.owner) && (lf.proj === 'All projects' || x.project === lf.proj);
    });
    var picked = rows.filter(function (x) { return lf.sel[x.name]; });
    var total = rows.reduce(function (a, x) { return a + x.val; }, 0);
    var bulk = picked.length ? '<div class="bulk"><b>' + picked.length + ' selected</b>' + E.sel('bstage', ['Move to stage'].concat(p.stages.map(function (s) { return s.n; })), 'Move to stage', 'Move to stage') +
      (E.can('assign') ? E.sel('bowner', ['Give to'].concat(E.PEOPLE), 'Give to', 'Give to') : '') + '<button type="button" class="btn end" data-act="clear">Clear</button></div>' : '';
    E.paint(listRoot, '<div class="card card--pad0"><div class="toolbar">' + E.sel('pipe', pipelines.map(function (x) { return x.name; }), lf.pipe, 'Pipeline') + E.search('q', lf.q, 'Search buyer or unit') +
      E.sel('stage', ['All stages'].concat(p.stages.map(function (s) { return s.n; })), lf.stage, 'Stage') + E.sel('owner', ['All owners'].concat(E.PEOPLE), lf.owner, 'Owner') +
      E.sel('proj', ['All projects'].concat(E.PROJECTS, ['Own listing']), lf.proj, 'Project') + '</div>' + bulk +
      E.table(['<input type="checkbox" name="all" aria-label="Select all"' + (rows.length && picked.length === rows.length ? ' checked' : '') + '>', 'Buyer', 'Unit'].concat(E.see ? ['#Value'] : [], ['Stage', 'Owner', '#Days in stage', 'Next step']), rows.map(function (x) {
        return '<tr data-go="lead" data-name="' + esc(x.name) + '"' + (lf.sel[x.name] ? ' class="is-selected"' : '') + '><td><input type="checkbox" name="pick" value="' + esc(x.name) + '" aria-label="Select ' + esc(x.name) + '"' + (lf.sel[x.name] ? ' checked' : '') + '></td><td class="pin">' + E.person(x.name, x.project) + '</td><td>' + esc(x.unit) + '</td>' + (E.see ? '<td class="num">' + E.money(x.val) + '</td>' : '') + '<td>' + stageTag(x) + (x.lost ? ' <span class="xs muted">' + esc(x.lost) + '</span>' : '') + '</td><td>' + esc(x.owner) + '</td><td class="num">' + x.days + '</td><td>' + esc(x.next) + '</td></tr>';
      })) + '<div class="table-foot"><span>Showing ' + rows.length + ' of ' + deals.filter(function (x) { return x.pipe === lf.pipe && E.mine(x.owner); }).length + ' deals' + (E.see ? ', worth ' + E.money(total) : '') + '</span></div></div>');
    listShown = rows;
  }
  var listShown = [];
  function exportDeals() {
    E.exportList('Export deals', 'deals.csv', [['Buyer', function (x) { return x.name; }], ['Unit', function (x) { return x.unit; }], ['Project', function (x) { return x.project; }], ['Value in rupees', function (x) { return Math.round(x.val * 100000); }, true], ['Stage', function (x) { return x.stage; }], ['Lost reason', function (x) { return x.lost; }], ['Owner', function (x) { return x.owner; }], ['Days in stage', function (x) { return x.days; }], ['Next step', function (x) { return x.next; }]],
      listShown, deals.filter(function (x) { return x.pipe === lf.pipe && E.mine(x.owner); }));
  }
  function bulkMove(to) {
    var moved = [], skipped = [];
    deals.filter(function (x) { return lf.sel[x.name] && x.pipe === lf.pipe; }).forEach(function (x) {
      if (x.stage === to) { skipped.push([x.name, 'Already at ' + to]); return; }
      var why = check(x, to);
      if (why.blocked) skipped.push([x.name, why.lost ? 'Needs a lost reason. Move this one on its own.' : why.missing.length ? 'Missing: ' + why.missing.join(', ') : why.backward ? 'This stage does not allow moving back' : 'Needs a reason. Move this one on its own.']);
      else { apply(x, to, false); moved.push(x.name); }
    });
    lf.sel = {}; drawDeals();
    if (!skipped.length) { say(moved.length + ' moved to ' + to + '.'); return; }
    dlg.show(moved.length + ' moved, ' + skipped.length + ' skipped', E.table(['Buyer', 'Why it was skipped'], skipped.map(function (s) { return '<tr><td><b>' + esc(s[0]) + '</b></td><td>' + esc(s[1]) + '</td></tr>'; })), '<button type="button" class="btn btn--primary" data-close>Done</button>');
  }
  if (listView) E.wire(listView, {
    click: function (a) { if (a === 'clear') { lf.sel = {}; drawDeals(); } else if (a === 'export') exportDeals(); },
    input: function (el) { if (el.name === 'q') { lf.q = el.value; drawDeals(); } },
    change: function (el) {
      if (el.name === 'pick') { lf.sel[el.value] = el.checked; drawDeals(); }
      else if (el.name === 'all') { $$('[name="pick"]', listRoot).forEach(function (c) { lf.sel[c.value] = el.checked; }); drawDeals(); }
      else if (el.name === 'bstage') { if (el.value !== 'Move to stage') setTimeout(function () { bulkMove(el.value); }, 0); }
      else if (el.name === 'bowner') { if (el.value === 'Give to') return; var n = 0; deals.forEach(function (x) { if (lf.sel[x.name]) { x.owner = el.value; n++; } }); lf.sel = {}; setTimeout(function () { drawDeals(); say(n + ' given to ' + el.value + '.'); }, 0); }
      else if (el.name in lf && el.name !== 'q') { lf[el.name] = el.value; if (el.name === 'pipe') { lf.stage = 'All stages'; lf.sel = {}; } setTimeout(drawDeals, 0); }
    }
  });

  /* ---------- stages ---------- */
  var stView = d.getElementById('v-stages'), stRoot = d.getElementById('e-stages'), at = 'Sales pipeline', reasonErr = '';
  var TONES = [['blue', 'Blue'], ['teal', 'Teal'], ['amber', 'Amber'], ['violet', 'Violet'], ['orange', 'Orange'], ['green', 'Green'], ['', 'Grey']];
  var TYPE = { open: 'Open', won: 'Won', lost: 'Lost' };
  function ruleText(s) {
    if (!s.rules.on) return 'No rules';
    var t = [];
    if (s.rules.req.length) t.push('needs ' + s.rules.req.join(', '));
    if (s.rules.reason) t.push('needs a reason');
    if (s.rules.noBack) t.push('no moving back');
    return t.length ? 'Rules: ' + t.join(', ') : 'Rules on, nothing chosen';
  }
  function drawStages() {
    if (!stRoot) return;
    var p = pipe(at), n = p.stages.length;
    E.paint(stRoot, '<div class="split"><div class="card stack gap-md"><div class="row row--between">' + E.sel('pl', pipelines.map(function (x) { return x.name; }), at, 'Pipeline') +
      '<div class="row">' + E.btn('pl-rename', 'Rename', 'edit') + E.btn('pl-del', 'Delete', 'trash', 'btn--danger', pipelines.length < 2 ? ' disabled' : '') + '</div></div><ol class="rows">' +
      p.stages.map(function (s, i) {
        return '<li><span class="e-dot e-dot--' + (s.tone || 'grey') + '" aria-hidden="true"></span><div class="grow"><b>' + esc(s.n) + '</b><span>' + esc(s.desc || 'No description') + '. ' + esc(ruleText(s)) + '</span></div>' +
          E.tag(TYPE[s.type], s.type === 'won' ? 'green' : s.type === 'lost' ? 'red' : 'line') + '<div class="row e-tight">' + E.iconBtn('st-up', i, 'chevron-left', 'Move ' + s.n + ' up', i === 0) + E.iconBtn('st-down', i, 'chevron-right', 'Move ' + s.n + ' down', i === n - 1) + E.iconBtn('st-edit', i, 'edit', 'Edit ' + s.n + ' and its rules') + E.iconBtn('st-del', i, 'trash', 'Delete ' + s.n) + '</div></li>';
      }).join('') + '</ol><p class="note">Every pipeline keeps at least one open, one won and one lost stage. Rules are off until you turn them on for a stage.</p></div>' +
      '<div class="stack">' + E.card('Lost reasons', '<div class="tokens">' + lostReasons.map(function (r, i) { return '<button type="button" class="chip chip--x" data-act="lr-del" data-id="' + i + '" aria-label="Remove ' + esc(r) + '">' + esc(r) + ico('x') + '</button>'; }).join('') + '</div><div class="input-group">' + E.input('reason', '', 'Add a lost reason', ' placeholder="Add a reason"') + E.btn('lr-add', 'Add') + '</div>' + (reasonErr ? '<span class="help help--error">' + reasonErr + '</span>' : '') + '<p class="note">Sales people pick one of these when a deal is lost.</p>') +
      E.card('Automatic moves', autoRules.map(function (r, i) { return '<label class="switch"><input type="checkbox" role="switch" name="auto" value="' + i + '"' + (r[1] ? ' checked' : '') + '>' + r[0] + '</label>'; }).join('') + '<p class="note">An automatic move never breaks a stage rule. It stops and tells the owner.</p>') + '</div></div>');
  }
  var stBox = E.modal('e-stage');
  function stageForm(i) {
    var p = pipe(at), s = i < 0 ? S('', 'blue') : p.stages[i];
    var toneName = TONES.filter(function (t) { return t[0] === s.tone; })[0][1];
    stBox.show(i < 0 ? 'Add stage' : 'Edit ' + s.n,
      '<div class="form-grid">' + E.field('Name', E.input('n', s.n, 'Stage name') + E.err('n')) + E.field('Type', E.sel('type', ['Open', 'Won', 'Lost'], TYPE[s.type], 'Stage type')) +
      E.field('Colour', E.sel('tone', TONES.map(function (t) { return t[1]; }), toneName, 'Colour')) + E.field('What it means', E.input('desc', s.desc, 'What it means')) + '</div>' +
      '<label class="switch"><input type="checkbox" role="switch" name="on"' + (s.rules.on ? ' checked' : '') + '>Rules for moving into this stage</label>' +
      '<fieldset class="stack gap-sm e-plain" data-rules' + (s.rules.on ? '' : ' hidden') + '><legend class="label">These fields must be filled</legend><div class="row">' +
      FIELDS.map(function (f) { return '<label class="check"><input type="checkbox" name="req" value="' + f + '"' + (s.rules.req.indexOf(f) >= 0 ? ' checked' : '') + '>' + f + '</label>'; }).join('') +
      '</div><label class="check"><input type="checkbox" name="reason"' + (s.rules.reason ? ' checked' : '') + '>Ask for a reason</label><label class="check"><input type="checkbox" name="noBack"' + (s.rules.noBack ? ' checked' : '') + '>Deals cannot move back from here</label></fieldset>',
      E.close + E.ok(i < 0 ? 'Add stage' : 'Save stage'), {
        change: function (el) { if (el.name === 'on') $('[data-rules]', stBox.el).hidden = !el.checked; },
        submit: function (f) {
          var name = E.val(f, 'n');
          var clash = p.stages.some(function (x, j) { return j !== i && x.n.toLowerCase() === name.toLowerCase(); });
          if (E.bad(f, 'n', !name ? 'Give the stage a name.' : clash ? 'This pipeline has a stage with that name.' : '')) return;
          var type = E.val(f, 'type').toLowerCase();
          if (i >= 0 && s.type !== type && p.stages.filter(function (x) { return x.type === s.type; }).length === 1) { say('This is the only ' + s.type + ' stage. Make another one first.'); return; }
          var old = s.n;
          s.n = name; s.type = type; s.desc = E.val(f, 'desc'); s.tone = TONES.filter(function (t) { return t[1] === E.val(f, 'tone'); })[0][0];
          s.rules = { on: E.val(f, 'on'), req: $$('[name="req"]:checked', f).map(function (c) { return c.value; }), reason: E.val(f, 'reason'), noBack: E.val(f, 'noBack') };
          if (i < 0) { var k = p.stages.map(function (x) { return x.type; }).indexOf('won'); p.stages.splice(k < 0 ? p.stages.length : k, 0, s); if (at === shown && board) board.insertBefore(makeColumn(s, 0), column(p.stages[k + 1].n)); }
          else if (old !== name) { deals.forEach(function (x) { if (x.pipe === at && x.stage === old) x.stage = name; }); var c = at === shown && column(old); if (c) { var b = $('.col-head b', c); b.firstChild.textContent = name + ' '; } }
          stBox.close(); drawStages(); drawDeals(); say(i < 0 ? 'Stage added.' : 'Stage saved.');
        }
      });
  }
  function pipeForm(rename) {
    stBox.show(rename ? 'Rename pipeline' : 'New pipeline',
      E.field('Name', E.input('n', rename ? at : '', 'Pipeline name', ' placeholder="For example: Commercial leasing"') + E.err('n')) + (rename ? '' : '<p class="note">It starts with New, In progress, Won and Lost. Change them after.</p>'),
      E.close + E.ok(rename ? 'Save name' : 'Create pipeline'), {
        submit: function (f) {
          var name = E.val(f, 'n');
          if (E.bad(f, 'n', !name ? 'Give the pipeline a name.' : pipelines.some(function (x) { return x.name.toLowerCase() === name.toLowerCase() && !(rename && x.name === at); }) ? 'A pipeline has this name. Choose another.' : '')) return;
          if (rename) { var p = pipe(at); deals.forEach(function (x) { if (x.pipe === at) x.pipe = name; }); if (shown === at) shown = name; if (lf.pipe === at) lf.pipe = name; if (p === pipelines[0]) say('Renamed.'); p.name = name; }
          else pipelines.push({ name: name, stages: [S('New', 'blue'), S('In progress', 'amber'), S('Won', 'green', 'won'), S('Lost', '', 'lost')] });
          at = name; stBox.close(); drawStages(); drawDeals(); drawPick(); say(rename ? 'Pipeline renamed.' : 'Pipeline created.');
        }
      });
  }

  if (stView) E.wire(stView, {
    click: function (a, t) {
      var p = pipe(at), i = +t.dataset.id;
      if (a === 'st-add') stageForm(-1);
      else if (a === 'st-edit') stageForm(i);
      else if (a === 'st-up' || a === 'st-down') { var by = a === 'st-up' ? -1 : 1; U.move(p.stages, i, by); if (at === shown && board) p.stages.forEach(function (s) { var c = column(s.n); if (c) board.appendChild(c); }); drawStages(); }
      else if (a === 'st-del') {
        var s = p.stages[i], inUse = deals.filter(function (x) { return x.pipe === at && x.stage === s.n; }).length;
        if (p.stages.filter(function (x) { return x.type === s.type; }).length === 1) return say('This is the only ' + s.type + ' stage. Add another before you delete it.');
        U.ask('Delete ' + s.n + '?', inUse ? inUse + ' deals here move to ' + p.stages[0].n + '.' : 'No deals are at this stage.', 'Delete stage', function () {
          var col = at === shown && column(s.n); if (col) col.remove();
          p.stages.splice(i, 1); deals.forEach(function (x) { if (x.pipe === at && x.stage === s.n) { x.stage = p.stages[0].n; if (at === shown && column(x.stage)) { column(x.stage).appendChild(makeCard(x)); count(column(x.stage), 1); } } });
          drawStages(); drawDeals(); say('Stage deleted.');
        });
      }
      else if (a === 'pl-new') pipeForm(false);
      else if (a === 'pl-rename') pipeForm(true);
      else if (a === 'pl-del') U.ask('Delete ' + at + '?', 'Its deals move to the first stage of ' + pipelines.filter(function (x) { return x.name !== at; })[0].name + '.', 'Delete pipeline', function () {
        var other = pipelines.filter(function (x) { return x.name !== at; })[0];
        if (shown === at) showPipeline(other.name);
        deals.forEach(function (x) { if (x.pipe === at) { x.pipe = other.name; x.stage = other.stages[0].n; } });
        pipelines.splice(pipelines.indexOf(p), 1); at = other.name; lf.pipe = at; drawStages(); drawDeals(); drawPick(); say('Pipeline deleted.');
      });
      else if (a === 'lr-del') { if (lostReasons.length < 2) return say('Keep at least one lost reason.'); say(lostReasons.splice(i, 1)[0] + ' removed.'); drawStages(); }
      else if (a === 'lr-add') {
        var v = E.val(stRoot, 'reason');
        reasonErr = !v ? 'Type the reason first.' : lostReasons.indexOf(v) >= 0 ? 'That reason is already there.' : '';
        if (!reasonErr) { lostReasons.push(v); say('Reason added.'); }
        drawStages();
      }
    },
    change: function (el) {
      if (el.name === 'pl') { at = el.value; setTimeout(drawStages, 0); }
      else if (el.name === 'auto') { autoRules[el.value][1] = el.checked; say(autoRules[el.value][0] + (el.checked ? ': on.' : ': off.')); }
    }
  });
  E.lostReasons = lostReasons;

  if (board) setupBoard();
  drawDeals(); drawStages();
})();

/* ================= tasks ================= */
(function () {
  'use strict';
  var E = window.vbEstate; if (!E) return;
  var d = document, U = E.U, $ = E.$, $$ = E.$$, esc = E.esc, ico = E.ico, say = E.say;
  var TODAY = E.TODAY;
  var view = d.getElementById('v-tasks'), root = d.getElementById('e-tasks'), dlg = d.getElementById('b-dlg-task');

  function T(id, title, lead, owner, due, time, origin, done) { return { id: id, title: title, lead: lead, owner: owner, due: due, time: time, origin: origin, done: !!done }; }
  var tasks = [
    T(1, 'Call Arjun Reddy about loan papers', 'Arjun Reddy', 'Ravi Kumar', '2026-12-10', '5:00 pm', 'Next step'),
    T(2, 'Send Green Meadows brochure to Neha Kapoor', 'Neha Kapoor', 'Ravi Kumar', '2026-12-12', '11:00 am', 'Manual'),
    T(3, 'Send revised cost sheet to Meera Rao', 'Meera Rao', 'Ravi Kumar', TODAY, '12:00 pm', 'Next step'),
    T(4, 'First call to Amit Mehta', 'Amit Mehta', 'Ravi Kumar', TODAY, '2:00 pm', 'Rule'),
    T(5, 'Confirm Priya Sharma’s site visit', 'Priya Sharma', 'Ravi Kumar', TODAY, '4:00 pm', 'Visit'),
    T(6, 'Call Kiran Tiwari, did not come to the visit', 'Kiran Tiwari', 'Sneha N.', '2026-12-10', '10:00 am', 'No-show'),
    T(7, 'Share payment plan with Rahul Verma', 'Rahul Verma', 'Ravi Kumar', '2026-12-15', '10:00 am', 'Next step'),
    T(8, 'Collect agreement papers from Meera Rao', 'Meera Rao', 'Ravi Kumar', '2026-12-17', '4:00 pm', 'Manual'),
    T(9, 'Follow up with Suresh K. after his visit', 'Suresh K.', 'Ravi Kumar', '2026-12-18', '11:00 am', 'Visit'),
    T(10, 'Call back about parking', 'Kiran Tiwari', 'Sneha N.', TODAY, '1:00 pm', 'Manual'),
    T(11, 'Send floor plan', 'Sana Joshi', 'Sanjay Rao', TODAY, '5:00 pm', 'Manual'),
    T(12, 'Visit reminder call', 'Suresh K.', 'Priya M.', '2026-12-15', '10:00 am', 'Visit'),
    T(13, 'Update Tower B price list', 'No lead', 'Ravi Kumar', TODAY, '9:40 am', 'Manual', true)
  ];
  var nextId = 14, tab = 'mine', planOrder = false, planShown = false, editing = null;

  function overdue(t) { return !t.done && t.due < TODAY; }
  function escalated(t) { return overdue(t) && t.due <= '2026-12-11'; }
  var ORIGIN = { 'Next step': 'blue', Visit: 'amber', 'No-show': 'red', Rule: 'violet', Manual: 'line', Note: 'teal' };
  function when(t) { return t.due === TODAY ? 'Today, ' + t.time : (overdue(t) ? 'Was due ' : '') + E.day(t.due) + ', ' + t.time; }

  var PLAN = [[1, 'Overdue for three days and the deal is going cold.'], [3, 'Meera is in negotiation and waits for the price today.'], [4, 'A new lead. A call within the first hour gets more replies.'], [5, 'The visit is on Saturday. Confirm before the evening.'], [2, 'Overdue, but the buyer has not asked again.']];

  function row(t) {
    return '<li class="' + (t.done ? 'is-done' : '') + '"><label class="check"><input type="checkbox" name="done" value="' + t.id + '"' + (t.done ? ' checked' : '') + ' aria-label="Done: ' + esc(t.title) + '"></label><div class="grow"><b' + (t.done ? ' class="done-text"' : '') + '>' + esc(t.title) + '</b><span>' + esc(when(t)) + ', ' + esc(t.owner) + '</span></div>' +
      E.tag(t.origin, ORIGIN[t.origin]) + (escalated(t) ? E.tag('Escalated to team leader', 'red') : '') +
      (t.lead !== 'No lead' ? '<button type="button" class="btn" data-go="lead" data-name="' + esc(t.lead) + '">Open lead</button>' : '') + E.iconBtn('tk-edit', t.id, 'edit', 'Edit or reassign: ' + t.title) + E.iconBtn('tk-del', t.id, 'trash', 'Delete: ' + t.title) + '</li>';
  }
  function group(title, tone, list) {
    return list.length ? '<div><div class="row row--between"><b>' + title + '</b>' + E.tag(String(list.length), tone) + '</div><ul class="rows e-tasks">' + list.map(row).join('') + '</ul></div>' : '';
  }
  function draw() {
    if (!root) return;
    if (!E.can('team')) tab = 'mine';
    var mine = tasks.filter(function (t) { return tab === 'team' || t.owner === E.me(); });
    var sorted = mine.slice().sort(function (a, b) { return (a.due + E.mins(a.time) / 10000).localeCompare(b.due + E.mins(b.time) / 10000) || E.mins(a.time) - E.mins(b.time); });
    var todays = sorted.filter(function (t) { return !t.done && t.due === TODAY; });
    if (planOrder) todays.sort(function (a, b) { var k = function (t) { var i = PLAN.map(function (p) { return p[0]; }).indexOf(t.id); return i < 0 ? 99 : i; }; return k(a) - k(b); });
    var late = sorted.filter(overdue), done = tasks.filter(function (t) { return t.done && (tab === 'team' || t.owner === E.me()); });
    var sub = $('[data-sub]', view); if (sub) sub.textContent = tasks.filter(function (t) { return overdue(t) && E.mine(t.owner); }).length + ' overdue, ' + tasks.filter(function (t) { return !t.done && t.due === TODAY && E.mine(t.owner); }).length + ' due today';
    if (!E.aiOn('suggest')) { planShown = false; planOrder = false; }
    var plan = planShown ? '<ol class="rows">' + PLAN.filter(function (p) { var t = tasks.filter(function (x) { return x.id === p[0]; })[0]; return t && !t.done; }).map(function (p, i) {
      var t = tasks.filter(function (x) { return x.id === p[0]; })[0];
      return '<li><span class="rank-no">' + (i + 1) + '</span><div class="grow"><b>' + esc(t.title) + '</b><span>' + esc(p[1]) + '</span></div></li>';
    }).join('') + '</ol><div class="row">' + E.btn('plan-use', planOrder ? 'Back to time order' : 'Use this order', 'sort', 'btn--primary') + E.btn('plan-hide', 'Hide', '', 'btn--ghost') + '</div>'
      : '<p class="muted">A suggested order for your tasks, with the reason for each. Nothing changes until you use it.</p><div class="row">' + E.btn('plan-show', 'Plan my day', 'bolt') + '</div>';
    E.paint(root, '<div class="split"><div class="card stack gap-md">' + E.seg('tab', E.can('team') ? [['mine', 'My tasks'], ['team', 'Team']] : [['mine', 'My tasks']], tab, 'Whose tasks') +
      group('Overdue', 'red', late) + group(planOrder ? 'Today, suggested order' : 'Today', 'amber', todays) +
      group('This week', '', sorted.filter(function (t) { return !t.done && t.due > TODAY && t.due <= '2026-12-20'; })) +
      group('Later', '', sorted.filter(function (t) { return !t.done && t.due > '2026-12-20'; })) + group('Done', 'green', done) +
      (mine.length ? '' : '<div class="state">' + ico('check') + '<b>No tasks</b><p>Add one, or set a next step on a lead.</p></div>') +
      '</div><div class="stack">' + '<div data-ai="suggest">' + E.card('Plan my day', plan) + '</div>' +
      E.card('Where tasks come from', '<p class="muted">A next step on a lead, a booked visit, a buyer who did not come, or an automation rule. The tag on each task says which.</p><p class="muted">A task overdue for two days is escalated to the team leader.</p>') + '</div></div>');
  }

  /* add and edit, in the pop-up from b.html (it holds the themed date field) */
  function f(n) { return $('[name="' + n + '"]', dlg); }
  function setSel(el, v) {
    if (![].some.call(el.options, function (o) { return o.value === v || o.text === v; })) el.add(new Option(v, v));
    el.value = v; el.dispatchEvent(new Event('change'));
  }
  function open(t, preset) {
    editing = t;
    var v = t || preset || { title: '', lead: 'No lead', owner: 'Ravi Kumar', due: '2026-12-14', time: '10:00 am' };
    $('#b-dlg-task-h', dlg).textContent = t ? 'Edit task' : 'Add task';
    $('[data-ok]', dlg).textContent = t ? 'Save task' : 'Add task';
    $('[data-del]', dlg).hidden = !t;
    f('what').value = v.title; f('what').removeAttribute('aria-invalid'); $('#b-tk-err', dlg).textContent = '';
    setSel(f('lead'), v.lead); setSel(f('owner'), v.owner); setSel(f('time'), v.time);
    $('#b-tk-day-v', dlg).textContent = E.fieldText(v.due);
    dlg.showModal();
  }
  function del(t) {
    U.ask('Delete this task?', t.title + '. It can be restored from the recycle bin.', 'Delete task', function () {
      tasks.splice(tasks.indexOf(t), 1); if (dlg.open) dlg.close(); draw(); say('Task deleted.'); E.changed();
    });
  }
  if (dlg) {
    E.wire(dlg, {
      submit: function () {
        var what = f('what').value.trim();
        if (!what) { $('#b-tk-err', dlg).textContent = 'Say what needs doing.'; f('what').setAttribute('aria-invalid', 'true'); f('what').focus(); return; }
        var t = editing || T(nextId++, '', '', '', '', '', editing === null && dlg.dataset.origin || 'Manual');
        var was = t.owner;
        t.title = what; t.lead = f('lead').value; t.owner = f('owner').value; t.time = f('time').value; t.due = E.fromField($('#b-tk-day-v', dlg).textContent);
        if (!editing) tasks.push(t);
        dlg.close(); delete dlg.dataset.origin; draw(); E.changed();
        say(!editing ? 'Task added for ' + t.owner + '.' : was !== t.owner ? 'Task given to ' + t.owner + '.' : 'Task saved.');
      }
    });
    $('[data-del]', dlg).addEventListener('click', function () { if (editing) del(editing); });
  }

  /* a task suggested from a note or chat */
  var aiBox = E.modal('e-taskai');
  function fromNote() {
    aiBox.show('Task from a note or chat',
      E.field('Paste or type the note', '<textarea class="textarea" name="note" rows="3" aria-label="Note or chat">Sana says she will decide after her father sees the flat. Call her on Wednesday morning.</textarea>' + E.err('note')) + '<p class="note">The suggestion opens as a task for you to check. Nothing is added until you press Add task.</p>',
      E.close + E.ok('Suggest a task'), {
        submit: function (form) {
          var note = E.val(form, 'note');
          if (E.bad(form, 'note', note ? '' : 'Type the note first.')) return;
          aiBox.close();
          var who = ['Sana Joshi', 'Meera Rao', 'Priya Sharma', 'Arjun Reddy', 'Rahul Verma', 'Neha Kapoor', 'Amit Mehta', 'Suresh K.', 'Kiran Tiwari'].filter(function (n) { return note.toLowerCase().indexOf(n.split(' ')[0].toLowerCase()) >= 0; })[0] || 'No lead';
          dlg.dataset.origin = 'Note';
          open(null, { title: who === 'No lead' ? note.split(/[.!?]/)[0].slice(0, 80) : 'Call ' + who + ' back, from a note', lead: who, owner: 'Ravi Kumar', due: /wednesday/i.test(note) ? '2026-12-16' : /tomorrow/i.test(note) ? '2026-12-14' : '2026-12-15', time: /evening/i.test(note) ? '6:00 pm' : '10:00 am' });
          say('Suggested task. Check it, then add it.');
        }
      });
  }

  if (view) E.wire(view, {
    click: function (a, t) {
      var task = tasks.filter(function (x) { return x.id === +t.dataset.id; })[0];
      if (a === 'tk-new') { delete dlg.dataset.origin; open(null); }
      else if (a === 'tk-ai') fromNote();
      else if (a === 'tk-edit') open(task);
      else if (a === 'tk-del') del(task);
      else if (a === 'tab') { tab = t.dataset.id; draw(); }
      else if (a === 'plan-show') { planShown = true; draw(); }
      else if (a === 'plan-hide') { planShown = false; planOrder = false; draw(); }
      else if (a === 'plan-use') { planOrder = !planOrder; tab = 'mine'; draw(); say(planOrder ? 'Today’s tasks are in the suggested order.' : 'Back to time order.'); }
    },
    change: function (el) {
      if (el.name !== 'done') return;
      var t = tasks.filter(function (x) { return x.id === +el.value; })[0]; t.done = el.checked; draw(); E.changed();
      say((t.done ? 'Done: ' : 'Opened again: ') + t.title + '.');
    }
  });

  var listeners = [];
  E.onChange = function (fn) { listeners.push(fn); };
  E.changed = function () { listeners.forEach(function (fn) { fn(); }); };
  E.tasks = tasks;
  E.addTask = function (title, lead, owner, due, origin) { tasks.push(T(nextId++, title, lead, owner, due, '10:00 am', origin)); draw(); E.changed(); };
  E.editTask = function (id) { open(tasks.filter(function (x) { return x.id === +id; })[0]); };
  E.onChange(draw);
  draw();
})();

/* ================= site visits, meetings, calendar, check-in, settings, calendar sync ================= */
(function () {
  'use strict';
  var E = window.vbEstate; if (!E) return;
  var d = document, U = E.U, $ = E.$, $$ = E.$$, esc = E.esc, ico = E.ico, say = E.say;
  var TODAY = E.TODAY;
  var TYPES = ['Site visit', 'Meeting', 'Call', 'Demo', 'Counselling', 'Inspection', 'Test drive', 'Other'];
  var PLACES = ['On site', 'Office', 'Online', 'Phone'];
  var TONE = { Scheduled: 'amber', Confirmed: 'blue', Rescheduled: 'violet', Completed: 'green', Cancelled: '', 'No-show': 'red' };
  var UNITS = { 'Skyline Towers': ['No unit yet', 'A-1204', 'A-1403', 'B-0902', 'B-1101', 'B-1504'], 'Green Meadows': ['No unit yet', 'Villa 9', 'Villa 14', 'Villa 22'], 'Lake Vista': ['No unit yet', 'L-302', 'L-704'], 'No project': ['No unit yet'] };
  var PEOPLE = ['Priya Sharma', 'Meera Rao', 'Arjun Reddy', 'Sana Joshi', 'Neha Kapoor', 'Rahul Verma', 'Amit Mehta', 'Suresh K.', 'Kiran Tiwari', 'Anand Rao (contact)', 'Harsha Vardhan (contact)'];

  var seq = 1;
  function V(name, project, unit, date, time, owner, status, o) {
    var v = Object.assign({ id: seq++, name: name, type: 'Site visit', place: 'On site', project: project, unit: unit, date: date, time: time, mins: 60, owner: owner, status: status,
      confirm: status === 'Scheduled' ? 'Awaiting' : 'Confirmed', reminded: false, outcome: '', note: '', risk: '', chat: true, code: '', used: '', history: [] }, o || {});
    if (!v.code) v.code = 'VB-' + (1000 + (v.id * 1931) % 9000);
    if (!v.history.length) v.history = [['1 Dec, 11:00 am', v.owner, 'Booked for ' + E.day(v.date) + ', ' + v.time]];
    return v;
  }
  var visits = [
    V('Priya Sharma', 'Skyline Towers', 'A-1204', '2026-12-19', '3:30 pm', 'Ravi Kumar', 'Scheduled', { code: 'VB-4821',history: [['11 Dec, 4:10 pm', 'Ravi Kumar', 'Booked from the WhatsApp chat for Sat 19 Dec, 3:30 pm']] }),
    V('Meera Rao', 'Skyline Towers', 'B-1101', '2026-12-19', '10:00 am', 'Sneha N.', 'Confirmed', { reminded: true }),
    V('Divya Patel', 'Skyline Towers', 'B-1504', '2026-12-19', '11:30 am', 'Ravi Kumar', 'Confirmed'),
    V('Imran Khan', 'Skyline Towers', 'B-0902', '2026-12-19', '11:30 am', 'Sanjay Rao', 'Scheduled'),
    V('Farhan Ali', 'Lake Vista', 'No unit yet', '2026-12-19', '11:30 am', 'Sanjay Rao', 'Scheduled', { chat: false }),
    V('Meera Rao', 'Skyline Towers', 'B-1101', '2026-12-14', '10:00 am', 'Sneha N.', 'Confirmed', { code: 'VB-2207', reminded: true }),
    V('Suresh K.', 'Lake Vista', 'L-705', '2026-12-16', '12:00 pm', 'Sneha N.', 'Rescheduled', { confirm: 'Awaiting', risk: 'Has moved the time twice and has not replied to the last message.', history: [['5 Dec, 10:00 am', 'Sanjay Rao', 'Booked for Sat 12 Dec, 12:00 pm'], ['11 Dec, 6:20 pm', 'Sanjay Rao', 'Sat 12 Dec, 12:00 pm to Wed 16 Dec, 12:00 pm. Reason: family function']] }),
    V('Neha Kapoor', 'Green Meadows', 'No unit yet', TODAY, '11:00 am', 'Ravi Kumar', 'Confirmed', { code: 'VB-4827', reminded: true }),
    V('Vikram Nair', 'Skyline Towers', 'A-1403', TODAY, '4:00 pm', 'Ravi Kumar', 'Scheduled', { type: 'Meeting', place: 'Office' }),
    V('Sana Joshi', 'Skyline Towers', 'B-1101', '2026-12-20', '11:00 am', 'Ravi Kumar', 'Scheduled'),
    V('Meera Rao', 'Skyline Towers', 'A-1403', '2026-12-12', '9:30 am', 'Ravi Kumar', 'Completed', { code: 'VB-5510', used: '12 Dec, 9:28 am', outcome: 'Liked it, wants A-1403' }),
    V('Kiran Tiwari', 'Lake Vista', 'No unit yet', '2026-12-09', '2:00 pm', 'Sneha N.', 'No-show', { outcome: 'Did not come, did not answer', confirm: 'Awaiting', reminded: true }),
    V('Arjun Reddy', 'Skyline Towers', 'B-0902', '2026-12-07', '11:00 am', 'Sneha N.', 'Completed', { outcome: 'Needs time, checking loan', used: '7 Dec, 10:52 am' }),
    V('Rahul Verma', 'Green Meadows', 'Villa 14', '2026-12-04', '4:30 pm', 'Sanjay Rao', 'Completed', { outcome: 'Liked it, wants a payment plan', used: '4 Dec, 4:21 pm' }),
    V('Neha Kapoor', 'Green Meadows', 'No unit yet', '2026-12-03', '10:00 am', 'Sneha N.', 'Cancelled', { outcome: 'Buyer was travelling' }),
    V('Rahul Verma', 'Green Meadows', 'Villa 14', TODAY, '5:15 pm', 'Sneha N.', 'Scheduled')
  ];
  E.visits = visits;

  var cfg = { slot: 30, cap: 3, lead: '4 hours', days: [['Monday', true, '10:00 am', '6:00 pm'], ['Tuesday', true, '10:00 am', '6:00 pm'], ['Wednesday', true, '10:00 am', '6:00 pm'], ['Thursday', true, '10:00 am', '6:00 pm'], ['Friday', true, '10:00 am', '6:00 pm'], ['Saturday', true, '10:00 am', '6:00 pm'], ['Sunday', true, '10:00 am', '2:00 pm']], per: {} };
  function capFor(project) { return (cfg.per[project] && cfg.per[project].cap) || cfg.cap; }
  function live(v) { return v.status !== 'Cancelled' && v.status !== 'No-show' && v.status !== 'Completed'; }
  function taken(date, time, project, not) { return visits.filter(function (v) { return live(v) && v.type === 'Site visit' && v.date === date && v.time === time && v.project === project && v.id !== not; }).length; }
  function slots(date) {
    var day = cfg.days[(E.date(date).getUTCDay() + 6) % 7]; if (!day[1]) return [];
    var out = [];
    for (var t = E.mins(day[2]); t <= E.mins(day[3]) - 30; t += cfg.slot) out.push(E.time(t));
    return out;
  }
  /* chips for one day; past and full times are off */
  function slotHtml(date, project, chosen, not) {
    var list = slots(date);
    if (!list.length) return '<span class="help">No visits on this day. Choose another date.</span>';
    return list.map(function (t) {
      var left = capFor(project) - taken(date, t, project, not), past = date < TODAY || (date === TODAY && E.mins(t) < 14 * 60 && cfg.lead === '4 hours');
      return '<button type="button" class="chip" data-act="slot" data-id="' + t + '" aria-pressed="' + (t === chosen) + '"' + (left < 1 || past ? ' disabled' : '') + (left < 1 ? ' aria-label="' + t + ', full"' : '') + '>' + t + '</button>';
    }).join('');
  }
  function leftText(date, time, project, not) {
    if (!time) return 'A crossed out time is full or too soon.';
    var left = capFor(project) - taken(date, time, project, not);
    return left < 1 ? time + ' is full. Choose another time.' : left + ' of ' + capFor(project) + ' places left at ' + time + '. A crossed out time is full or too soon.';
  }
  function clashes(date, time, owner, project, unit, not) {
    var out = [];
    visits.forEach(function (v) {
      if (!live(v) || v.id === not || v.date !== date || v.time !== time) return;
      if (v.owner === owner) out.push(owner + ' already has a ' + v.type.toLowerCase() + ' with ' + v.name + ' at ' + time + ' on ' + E.day(date) + '.');
      if (unit && unit !== 'No unit yet' && v.unit === unit && v.project === project) out.push('Unit ' + unit + ' is already being shown to ' + v.name + ' at that time.');
    });
    return out;
  }
  function clashHtml(list) { return list.length ? '<div class="alert alert--amber" role="alert">' + ico('alert') + '<div>' + list.map(esc).join('<br>') + '<br>You can still book it.</div></div>' : ''; }

  function hist(v, what) { v.history.push(['13 Dec, just now', 'Ravi Kumar', what]); }
  function by(id) { return visits.filter(function (v) { return v.id === +id; })[0]; }
  function changed() { E.changed(); }

  /* ---------- appointment detail ---------- */
  var box = E.modal('e-visit', 'wide'), cur = null, part = 'details', draft = '';
  function actions(v) {
    if (v.status === 'Completed') return E.btn('v-follow', 'Follow-up draft', 'send', '', ' data-ai="suggest"');
    if (v.status === 'Cancelled' || v.status === 'No-show') return E.btn('v-again', 'Book again', 'calendar', 'btn--primary');
    return (v.confirm !== 'Confirmed' ? E.btn('v-confirm', 'Mark confirmed', 'check') : '') + (v.used ? E.btn('v-done', 'Save outcome', 'check', 'btn--primary') : E.btn('v-in', 'Check in', 'check', 'btn--primary') + E.btn('v-done', 'Complete', '')) +
      E.btn('v-move', 'Reschedule', 'clock') + E.btn('v-noshow', 'Did not come', 'x') + E.btn('v-cancel', 'Cancel visit', 'trash', 'btn--danger');
  }
  function open(id, start) {
    cur = by(id); part = start || 'details'; draft = ''; drawBox();
  }
  function drawBox() {
    if (part === 'help' && !E.aiOn()) { part = 'details'; draft = ''; }
    var v = cur, body = E.person(v.name, v.type + ', ' + E.day(v.date) + ' at ' + v.time) +
      '<div class="row">' + E.tag(v.status, TONE[v.status]) + E.tag('Buyer: ' + v.confirm.toLowerCase(), v.confirm === 'Confirmed' ? 'green' : 'amber') + E.tag(v.reminded ? 'Reminder sent' : 'Reminder due the day before', v.reminded ? 'green' : 'line') + (v.chat ? E.tag('Linked to chat', 'teal') : E.tag('No chat yet', 'line')) + '</div>' +
      E.seg('v-part', [['details', 'Details'], ['history', 'History'], ['pass', 'Visit pass']].concat(E.aiOn() ? [['help', 'AI help']] : []), part, 'Sections');
    if (part === 'details') body += '<dl class="facts"><dt>Where</dt><dd>' + esc(v.place) + '</dd><dt>Project</dt><dd>' + esc(v.project) + '</dd><dt>Unit</dt><dd>' + esc(v.unit) + '</dd><dt>With</dt><dd>' + esc(v.owner) + '</dd><dt>Length</dt><dd>' + v.mins + ' minutes</dd><dt>Checked in</dt><dd>' + esc(v.used || 'Not yet') + '</dd><dt>Outcome</dt><dd>' + esc(v.outcome || 'Not yet') + '</dd></dl>' + (v.note ? '<p class="well">' + esc(v.note) + '</p>' : '');
    else if (part === 'history') body += '<ol class="feed">' + v.history.slice().reverse().map(function (h) { return '<li><span class="feed-ico">' + ico('clock') + '</span><div><b>' + esc(h[2]) + '</b><time>' + esc(h[0]) + ', by ' + esc(h[1]) + '</time></div></li>'; }).join('') + '</ol>';
    else if (part === 'pass') body += '<div class="e-pass">' + E.qr(v.code) + '<div><b class="t-h2">' + esc(v.code) + '</b><p class="muted">' + esc(v.project) + ', ' + esc(v.unit) + '<br>' + esc(E.day(v.date)) + ' at ' + esc(v.time) + '<br>Meet ' + esc(v.owner) + ' at the site office</p><div class="row">' + E.btn('v-map', 'Open map link', 'pin') + E.btn('v-sendpass', 'Send to buyer', 'whatsapp') + '</div></div></div><p class="note">The code works once, on the day of the visit.</p>';
    else {
      body += (v.risk ? E.ai('May not come', esc(v.risk), E.btn('v-remind', 'Draft a reminder', 'send')) : '<p class="muted">No sign that this buyer will miss the visit.</p>') +
        E.ai('Before you meet', 'Asked about east facing homes and covered parking. ' + (E.see ? 'Budget about ₹1.1 Cr. ' : '') + 'Has a home loan in process. Carry the payment plan for ' + esc(v.unit === 'No unit yet' ? v.project : v.unit) + '.', '', 'summary') +
        '<div class="field"><span class="label">Feedback after the visit</span><textarea class="textarea" name="note" aria-label="Feedback after the visit" placeholder="Type it, or record a voice note">' + esc(v.note) + '</textarea></div><div class="row">' + E.btn('v-voice', 'Record a voice note', 'mic', '', ' data-ai="voicenotes"') + E.btn('v-note', 'Save note', 'check') + E.btn('v-follow', 'Draft a follow-up', 'send', '', ' data-ai="suggest"') + '</div>';
    }
    if (draft) body += '<div class="field"><span class="label">Message to ' + esc(v.name) + '</span><textarea class="textarea" name="draft" rows="3" aria-label="Draft message">' + esc(draft) + '</textarea><span class="help">A draft. Edit it, then send it yourself.</span><div class="row">' + E.btn('v-senddraft', 'Send', 'send', 'btn--primary') + E.btn('v-nodraft', 'Discard', '', 'btn--ghost') + '</div></div>';
    box.show('Appointment', body, '<div class="row e-foot">' + actions(v) + '</div>', {
      click: function (a, t) {
        if (a === 'v-part') { part = t.dataset.id; draft = ''; drawBox(); }
        else if (a === 'v-map') say('The map opens at the project pin.');
        else if (a === 'v-sendpass') say('The visit pass would be sent to ' + v.name + ' on WhatsApp.');
        else if (a === 'v-voice') { v.note = 'Liked the view from the balcony. Wants a price for two parking slots.'; drawBox(); say('Sample voice note written down. Check it, then save.'); }
        else if (a === 'v-note') { v.note = E.val(box.el, 'note'); hist(v, 'Feedback added'); changed(); drawBox(); say('Note saved.'); }
        else if (a === 'v-follow') { part = 'help'; draft = 'Hello ' + v.name.split(' ')[0] + ', thank you for coming to ' + v.project + '. I will share the details we spoke about today. Is there anything else you would like to know?'; drawBox(); }
        else if (a === 'v-remind') { draft = 'Hello ' + v.name.split(' ')[0] + ', a reminder of your visit to ' + v.project + ' on ' + E.day(v.date) + ' at ' + v.time + '. Please reply YES if the time still suits you.'; drawBox(); }
        else if (a === 'v-senddraft') { draft = ''; hist(v, 'Message sent to the buyer'); drawBox(); say('Message added to the chat. Nothing is sent in the prototype.'); }
        else if (a === 'v-nodraft') { draft = ''; drawBox(); }
        else act(a, v);
      }
    });
  }
  function act(a, v) {
    if (a === 'v-confirm') { v.confirm = 'Confirmed'; v.status = v.status === 'Scheduled' ? 'Confirmed' : v.status; hist(v, 'Buyer confirmed'); changed(); if (box.el.open && cur === v) drawBox(); say(v.name + ' confirmed.'); }
    else if (a === 'v-in') { checkIn(v); if (box.el.open) drawBox(); }
    else if (a === 'v-done') { box.close(); outcome(v); }
    else if (a === 'v-move' || a === 'v-again') { box.close(); move(v); }
    else if (a === 'v-noshow') { box.close(); noShow(v); }
    else if (a === 'v-cancel') { box.close(); cancel(v); }
  }
  function checkIn(v) {
    if (v.date !== TODAY) return say('This visit is on ' + E.day(v.date) + '. Check in works on the day.');
    v.used = '13 Dec, 10:00 am'; v.confirm = 'Confirmed'; hist(v, 'Checked in at the site'); if (E.moveDeal) E.moveDeal(v.name, 'Visit done', true); changed(); say(v.name + ' is checked in.');
  }
  function noShow(v) {
    U.ask('Did ' + v.name + ' not come?', 'The visit is marked as missed and a follow-up task is made for ' + v.owner + '.', 'Mark as missed', function () {
      v.status = 'No-show'; v.outcome = 'Did not come'; hist(v, 'Marked as did not come');
      E.addTask('Call ' + v.name + ', did not come to the visit', v.name, v.owner, '2026-12-14', 'No-show'); changed(); say('Marked as missed. A follow-up task was added.');
    });
  }
  var small = E.modal('e-vform');
  function outcome(v) {
    var opts = [['Liked it', 'Wants to move ahead with this unit.'], ['Wants another unit', 'Show a different floor, facing or size.'], ['Needs time', 'Will talk to family or the bank first.'], ['Not interested', 'You will be asked for a lost reason.']];
    small.show('How did the visit go?', E.person(v.name, v.project + ', ' + v.unit + ', ' + v.time) + '<div class="grid-2">' + opts.map(function (o, i) { return '<label class="check pick"><input type="radio" name="how" value="' + o[0] + '"' + (i ? '' : ' checked') + '><span><b>' + o[0] + '</b><span>' + o[1] + '</span></span></label>'; }).join('') + '</div>' +
      '<div class="field"><span class="label">Note</span><textarea class="textarea" name="note" aria-label="Note" placeholder="What did the buyer say?">' + esc(v.note) + '</textarea></div><div class="form-grid">' + E.field('Next step', E.sel('next', ['Send cost sheet', 'Call back', 'Book a second visit', 'Nothing for now'], 'Send cost sheet', 'Next step')) + E.field('By when', E.sel('when', ['Tomorrow', 'In 2 days', 'Next week'], 'Tomorrow', 'By when')) + '</div>',
      E.close + E.ok('Save outcome'), {
        submit: function (f) {
          var how = ($('[name="how"]:checked', f) || {}).value, next = E.val(f, 'next');
          v.status = 'Completed'; v.outcome = how; v.note = E.val(f, 'note'); v.confirm = 'Confirmed'; if (!v.used) v.used = v.date === TODAY ? '13 Dec, 10:00 am' : 'Not recorded';
          hist(v, 'Completed: ' + how + (v.project !== 'No project' ? '. Interest set to visited' : ''));
          if (E.setInterest && v.unit !== 'No unit yet') E.setInterest(v.unit, v.name, 'Visited');
          if (next !== 'Nothing for now') E.addTask(next + ' for ' + v.name, v.name, v.owner, E.addDays(TODAY, { Tomorrow: 1, 'In 2 days': 2, 'Next week': 7 }[E.val(f, 'when')]), 'Visit');
          small.close(); if (E.moveDeal) E.moveDeal(v.name, how === 'Not interested' ? 'Lost' : 'Visit done'); changed();
          say('Outcome saved.' + (next !== 'Nothing for now' ? ' A task was added.' : ''));
        }
      });
  }
  function cancel(v) {
    small.show('Cancel this visit?', '<p>' + esc(v.name) + '’s visit on ' + esc(E.day(v.date)) + ', ' + esc(v.time) + ' will be cancelled. The lead stays in your pipeline.</p>' +
      E.field('Reason', E.sel('why', ['Choose a reason', 'Buyer asked to cancel', 'Buyer is not reachable', 'Sales person is not available', 'Booked by mistake'], 'Choose a reason', 'Reason') + E.err('why')) + '<label class="check"><input type="checkbox" name="wa" checked>Tell the buyer on WhatsApp</label>',
      '<button type="button" class="btn" data-close>Keep visit</button>' + E.ok('Cancel visit', 'btn--danger-fill'), {
        submit: function (f) {
          var why = E.val(f, 'why'); if (E.bad(f, 'why', why === 'Choose a reason' ? 'Choose why it is cancelled.' : '')) return;
          v.status = 'Cancelled'; v.outcome = why; hist(v, 'Cancelled. Reason: ' + why); small.close(); changed(); say('Visit cancelled.');
        }
      });
  }
  /* reschedule pop-up from b.html: themed date field, a reason is required */
  var rs = d.getElementById('b-dlg-resched'), moving = null, pickTime = '';
  function rsDate() { return E.fromField($('#b-rs-day-v', rs).textContent); }
  function rsDraw() {
    var date = rsDate(), owner = $('[name="owner"]', rs).value;
    $('[data-slots]', rs).innerHTML = slotHtml(date, moving.project, pickTime, moving.id);
    $('[data-slothelp]', rs).textContent = leftText(date, pickTime, moving.project, moving.id);
    $('[data-clash]', rs).innerHTML = pickTime ? clashHtml(clashes(date, pickTime, owner, moving.project, moving.unit, moving.id)) : '';
  }
  function move(v) {
    moving = v; pickTime = '';
    $('[data-who]', rs).innerHTML = '<span class="avatar">' + esc(E.initials(v.name)) + '</span><div><b>' + esc(v.name) + '</b><span>Now on ' + esc(E.day(v.date)) + ', ' + esc(v.time) + '</span></div>';
    var own = $('[name="owner"]', rs); own.value = v.owner; own.dispatchEvent(new Event('change'));
    $('#b-rs-day-v', rs).textContent = 'Sun, 20 Dec';
    $('[name="why"]', rs).value = ''; $('#b-rs-err', rs).textContent = '';
    rsDraw(); rs.showModal();
  }
  if (rs) {
    E.wire(rs, {
      click: function (a, t) { if (a === 'slot') { pickTime = t.dataset.id; rsDraw(); } },
      change: function (el) { if (el.name === 'owner' && moving) rsDraw(); },
      submit: function (f) {
        var why = $('[name="why"]', f).value.trim();
        if (!pickTime) { say('Choose a time first.'); return; }
        if (!why) { $('#b-rs-err', rs).textContent = 'Say why the time is changing.'; $('[name="why"]', f).focus(); return; }
        var was = E.day(moving.date) + ', ' + moving.time, date = rsDate();
        moving.date = date; moving.time = pickTime; moving.owner = $('[name="owner"]', f).value; moving.status = 'Rescheduled'; moving.confirm = 'Awaiting'; moving.reminded = false; moving.outcome = ''; moving.used = '';
        hist(moving, was + ' to ' + E.day(date) + ', ' + pickTime + '. Reason: ' + why);
        rs.close(); changed(); say('Visit moved.' + ($('[name="wa"]', f).checked ? ' The buyer gets a WhatsApp message.' : ''));
      }
    });
    new MutationObserver(function () { if (rs.open) { pickTime = ''; rsDraw(); } }).observe($('#b-rs-day-v', rs), { childList: true, characterData: true, subtree: true });
  }

  /* ---------- the booking pop-up (in prototype.html), with the fields the module needs ---------- */
  var vd = d.getElementById('dlg-visit'), vform = d.getElementById('visit-form'), vtime = '3:30 pm', suggestUsed = false;
  if (vd && vform) {
    var body = $('.modal-body', vform), head = $('.person', body);
    var top = d.createElement('div'); top.className = 'form-grid';
    top.innerHTML = E.field('Lead or contact', E.sel('who2', PEOPLE, 'Priya Sharma', 'Lead or contact')) + E.field('What', E.sel('type', TYPES, 'Site visit', 'Appointment type')) +
      E.field('Where', E.sel('place', PLACES, 'On site', 'Location type')) + E.field('Project', E.sel('project', E.PROJECTS.concat(['No project']), 'Skyline Towers', 'Project')) +
      E.field('Unit', E.sel('unit', UNITS['Skyline Towers'], 'No unit yet', 'Unit')) + E.field('How long', E.sel('len', ['30 minutes', '60 minutes', '90 minutes', '2 hours'], '60 minutes', 'Length'));
    body.insertBefore(top, head.nextSibling); head.hidden = true;
    var who = d.getElementById('bv-who'), grid = who.closest('.form-grid');
    var have = [].map.call(who.options, function (o) { return o.text; });
    E.PEOPLE.forEach(function (p) { if (have.indexOf(p) < 0) who.add(new Option(p, p)); });
    if (who.classList.contains('is-enhanced')) { var wrap = who.closest('.dd'); wrap.parentNode.insertBefore(who, wrap); wrap.remove(); who.classList.remove('is-enhanced'); }
    var info = d.createElement('div'); info.className = 'stack gap-sm';
    var sl = d.getElementById('bv-slots'); sl.closest('.field').after(info);
    U.enhance(vform);
    var field = function (n) { return $('[name="' + n + '"]', vform); };
    var vdate = function () { return E.fromField($('#bv-date-v').textContent); };
    var vdraw = function () {
      var date = vdate(), project = field('project').value;
      sl.innerHTML = slotHtml(date, project, vtime);
      var on = $('[aria-pressed="true"]:not([disabled])', sl); if (!on) vtime = '';
      info.innerHTML = '<span class="help">' + esc(leftText(date, vtime, project)) + '</span>' + clashHtml(vtime ? clashes(date, vtime, who.value, project, field('unit').value) : []) +
        (suggestUsed ? '' : E.ai('Suggested time', 'Sat 19 Dec at 4:00 pm. ' + esc(who.value) + ' is free and this buyer usually replies in the afternoon.', E.btn('suggest', 'Use this time', ''), 'besttime')) +
        '<div class="row">' + E.tag(/contact/.test(field('who2').value) ? 'No chat to link yet' : 'Linked to chat', /contact/.test(field('who2').value) ? 'line' : 'teal') + '</div>';
    };
    E.wire(info, { click: function (a) { if (a === 'suggest') { suggestUsed = true; $('#bv-date-v').textContent = 'Sat, 19 Dec'; vtime = '4:00 pm'; vdraw(); say('Time filled in. Press Book visit to book it.'); } } });
    sl.addEventListener('click', function (e) { var c = e.target.closest('.chip'); e.stopPropagation(); if (!c || c.disabled) return; vtime = c.dataset.id; vdraw(); });
    body.addEventListener('change', function (e) {
      if (e.target.name === 'project') {
        var u = field('unit'), w = u.closest('.dd'); if (w) { w.parentNode.insertBefore(u, w); w.remove(); u.classList.remove('is-enhanced'); }
        u.innerHTML = UNITS[e.target.value].map(function (x) { return '<option>' + x + '</option>'; }).join(''); U.enhance(vform);
      }
      vdraw();
    });
    new MutationObserver(function () { if (vd.open) vdraw(); }).observe($('#bv-date-v'), { childList: true, characterData: true, subtree: true });
    var opened = function () {
      var name = ($('[data-lead-name]') || {}).textContent || 'Priya Sharma', s = field('who2');
      if (PEOPLE.indexOf(name) < 0) name = 'Priya Sharma';
      s.value = name; s.dispatchEvent(new Event('change')); vtime = '3:30 pm'; suggestUsed = false; vdraw();
    };
    new MutationObserver(function () { if (vd.open) opened(); }).observe(vd, { attributes: true, attributeFilter: ['open'] });
    /* this file books the visit; the older handlers on the form are stopped */
    d.addEventListener('submit', function (e) {
      if (e.target !== vform) return;
      e.preventDefault(); e.stopPropagation();
      if (!vtime) { say('Choose a time first.'); return; }
      var name = field('who2').value.replace(' (contact)', ''), date = vdate();
      var v = V(name, field('project').value, field('unit').value, date, vtime, who.value, 'Scheduled', { type: field('type').value, place: field('place').value, mins: { '30 minutes': 30, '60 minutes': 60, '90 minutes': 90, '2 hours': 120 }[field('len').value], chat: !/contact/.test(field('who2').value) });
      v.history = [['13 Dec, just now', 'Ravi Kumar', 'Booked for ' + E.day(date) + ', ' + vtime]];
      visits.push(v); vd.close();
      var stage = d.getElementById('lead-stage'), cur2 = $('[data-lead-name]'), feed = d.getElementById('lead-feed');
      if (v.type === 'Site visit') {
        if (cur2 && cur2.textContent.trim() === name) {
          if (stage) { stage.textContent = 'Visit booked'; stage.className = 'tag tag--amber'; }
          if (feed) feed.insertAdjacentHTML('afterbegin', '<li><span class="feed-ico feed-ico--amber">' + ico('calendar') + '</span><div><b>Site visit booked</b><time>Just now, for ' + esc(E.day(date) + ', ' + vtime) + '</time></div></li>');
        }
        if (E.moveDeal) E.moveDeal(name, 'Visit booked', true);
      }
      changed(); say(v.type + ' booked for ' + E.day(date) + ', ' + v.time + ($('[name="wa"]', vform).checked ? '. A WhatsApp confirmation is queued for the buyer.' : '.'));
    }, true);
  }
  function book() { d.getElementById('dlg-visit').showModal(); }

  /* ---------- the list ---------- */
  var lv = d.getElementById('v-visitlist'), lr = d.getElementById('e-visitlist');
  var f = { q: '', status: 'All statuses', project: 'All projects', who: 'Everyone', type: 'All types' };
  function drawList() {
    var rows = visits.filter(function (v) {
      return E.mine(v.owner) && (!f.q || v.name.toLowerCase().indexOf(f.q.toLowerCase()) >= 0) && (f.status === 'All statuses' || v.status === f.status) && (f.project === 'All projects' || v.project === f.project) && (f.who === 'Everyone' || v.owner === f.who) && (f.type === 'All types' || v.type === f.type);
    }).sort(function (a, b) { var x = live(a), y = live(b); if (x !== y) return x ? -1 : 1; var r = a.date.localeCompare(b.date) || E.mins(a.time) - E.mins(b.time); return x ? r : -r; });
    var risk = visits.filter(function (v) { return live(v) && v.risk && E.mine(v.owner); });
    E.paint(lr, (risk.length ? '<div class="alert alert--amber" data-ai="suggest">'+ ico('bolt') + '<div><b>' + esc(risk[0].name) + ' may not come on ' + esc(E.day(risk[0].date)) + '.</b> ' + esc(risk[0].risk) + '</div>' + E.btn('open', 'Check', '', '', ' data-id="' + risk[0].id + '"') + '</div>' : '') +
      '<div class="card card--pad0 t-gap"><div class="toolbar">' + E.search('q', f.q, 'Search buyer') + E.sel('status', ['All statuses', 'Scheduled', 'Confirmed', 'Rescheduled', 'Completed', 'Cancelled', 'No-show'], f.status, 'Status') +
      E.sel('type', ['All types'].concat(TYPES), f.type, 'Type') + E.sel('project', ['All projects'].concat(E.PROJECTS), f.project, 'Project') + E.sel('who', ['Everyone'].concat(E.PEOPLE), f.who, 'Taken by') + '</div>' +
      E.table(['Buyer', 'When', 'Where and with', 'Status', 'Buyer reply', 'Outcome', '~Actions'], rows.map(function (v) {
        var main = v.status === 'Completed' ? E.btn('open', 'Open', '', '', ' data-id="' + v.id + '"') : !live(v) ? E.btn('v-again', 'Book again', '', '', ' data-id="' + v.id + '"') : E.btn(v.date === TODAY && !v.used ? 'v-in' : 'v-done', v.date === TODAY && !v.used ? 'Check in' : 'Complete', '', '', ' data-id="' + v.id + '"');
        return '<tr data-act="open" data-id="' + v.id + '"><td class="pin">' + E.person(v.name, v.type) + '</td><td>' + esc(E.day(v.date)) + ', ' + v.time + '</td><td>' + esc(v.project) + '<div class="xs muted">' + esc(v.unit + ', ' + v.owner) + '</div></td><td>' + E.tag(v.status, TONE[v.status]) + (v.used && live(v) ? ' ' + E.tag('Checked in', 'green') : '') + '</td><td>' + E.tag(v.confirm, v.confirm === 'Confirmed' ? 'green' : 'amber') + '<div class="xs muted">' + (v.reminded ? 'Reminder sent' : 'No reminder yet') + '</div></td><td>' + esc(v.outcome || '') + (v.risk && live(v) && E.aiOn('suggest') ? E.tag('May not come', 'red') : '') + (!v.outcome && !(v.risk && live(v) && E.aiOn('suggest')) ? '<span class="muted">Not yet</span>' : '') + '</td><td><div class="row e-tight">' + main + E.iconBtn('open', v.id, 'dots', 'Open ' + v.name + ', ' + E.day(v.date)) + '</div></td></tr>';
      })) + '<div class="table-foot"><span>Showing ' + rows.length + ' of ' + visits.filter(function (v) { return E.mine(v.owner); }).length + ' appointments</span></div></div>');
    var sub = $('[data-sub]', lv); if (sub) sub.textContent = visits.filter(function (v) { return live(v) && E.mine(v.owner); }).length + ' coming up, ' + visits.filter(function (v) { return live(v) && v.date === TODAY && E.mine(v.owner); }).length + ' today';
  }
  if (lv) E.wire(lv, {
    click: function (a, t) {
      if (a === 'visit-new') book();
      else if (a === 'open') open(t.dataset.id);
      else { var v = by(t.dataset.id); if (v) { cur = v; act(a, v); } }
    },
    input: function (el) { if (el.name === 'q') { f.q = el.value; drawList(); } },
    change: function (el) { if (el.name in f) { f[el.name] = el.value; setTimeout(drawList, 0); } }
  });

  /* ---------- the week view (in prototype.html) ---------- */
  var wv = d.getElementById('v-visits'), wroot = wv && $('.split', wv), week = '2026-12-14', wwho = 'Everyone';
  function drawWeek() {
    if (!wroot) return;
    var days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return E.addDays(week, i); });
    var list = visits.filter(function (v) { return live(v) && E.mine(v.owner) && days.indexOf(v.date) >= 0 && (wwho === 'Everyone' || v.owner === wwho); });
    var cells = '<span></span>' + days.map(function (x) { return '<span class="day' + (x === TODAY ? ' today' : '') + '">' + E.day(x).split(' ').slice(0, 2).join(' ') + '</span>'; }).join('');
    ['10 am', '12 pm', '2 pm', '4 pm'].forEach(function (h, r) {
      cells += '<span style="grid-column:1;grid-row:' + (r + 2) + '">' + h + '</span>';
      days.forEach(function (x, c) {
        var here = list.filter(function (v) { return v.date === x && Math.max(0, Math.min(3, Math.floor((E.mins(v.time) - 600) / 120))) === r; });
        if (!here.length) return;
        var v = here[0];
        cells += '<button type="button" class="ev' + (v.status === 'Confirmed' ? ' ev--lime' : '') + '" style="grid-column:' + (c + 2) + ';grid-row:' + (r + 2) + '" data-act="' + (here.length > 1 ? 'many' : 'open') + '" data-id="' + (here.length > 1 ? x + '|' + r : v.id) + '"><b>' + esc(here.length > 1 ? here.length + ' visits' : v.name) + '</b>' + esc(here.length > 1 ? here[0].time : v.time) + '</button>';
      });
    });
    var next = visits.filter(function (v) { return live(v) && E.mine(v.owner) && v.date >= TODAY &&(wwho === 'Everyone' || v.owner === wwho); }).sort(function (a, b) { return a.date.localeCompare(b.date) || E.mins(a.time) - E.mins(b.time); }).slice(0, 5);
    var cap = slots('2026-12-19').map(function (t) { return [t, capFor('Skyline Towers') - taken('2026-12-19', t, 'Skyline Towers')]; }).filter(function (x) { return x[1] < capFor('Skyline Towers'); });
    E.paint(wroot, '<div class="stack"><div class="card"><div class="card-head"><h3>' + E.day(days[0]) + ' to ' + E.day(days[6]) + '</h3><div class="row">' + E.sel('wwho', ['Everyone'].concat(E.PEOPLE), wwho, 'Whose visits') + E.iconBtn('wk', '-7', 'chevron-left', 'Previous week') + E.iconBtn('wk', '7', 'chevron-right', 'Next week') + '</div></div><div class="x-scroll"><div class="week e-week">' + cells + '</div></div>' + (list.length ? '' : '<p class="muted t-gap">No visits this week.</p>') + '</div></div>' +
      '<div class="stack"><div class="card"><div class="card-head"><h3>Next up</h3><span class="count count--lime">' + next.length + '</span></div><ul class="rows">' + next.map(function (v) {
        return '<li><span class="tile tile--amber">' + ico('clock') + '</span><div class="grow"><b>' + esc(v.name) + '</b><span>' + esc(E.day(v.date) + ', ' + v.time + ', ' + v.project) + '</span></div>' + E.btn('open', 'Open', '', '', ' data-id="' + v.id + '"') + '</li>';
      }).join('') + '</ul></div>' + E.card('Places left, Sat 19 Dec', '<dl class="facts">' + cap.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + (x[1] < 1 ? E.tag('Full', 'red') : x[1] + ' of ' + capFor('Skyline Towers')) + '</dd>'; }).join('') + '</dl><p class="note">Skyline Towers. Other times are empty.</p><a class="btn" href="#visitsettings">' + ico('settings') + 'Visit settings</a>') + '</div>');
    var sub = $('.app-bar .muted', wv); if (sub) sub.textContent = list.length + ' this week, ' + visits.filter(function (v) { return live(v) && v.date === TODAY; }).length + ' today';
  }
  if (wroot) {
    var row = $('.app-bar .row', wv);
    row.insertAdjacentHTML('afterbegin', '<a class="btn" href="#checkin">' + ico('check') + 'Check in</a><a class="btn" href="#visitsettings">' + ico('settings') + 'Visit settings</a>');
    wroot.classList.add('e-weeksplit');
    E.wire(wroot, {
      click: function (a, t) {
        if (a === 'wk') { week = E.addDays(week, +t.dataset.id); drawWeek(); }
        else if (a === 'open') open(t.dataset.id);
        else if (a === 'many') {
          var p = t.dataset.id.split('|');
          small.show('Visits on ' + E.day(p[0]), '<ul class="rows">' + visits.filter(function (v) { return live(v) && v.date === p[0] && Math.max(0, Math.min(3, Math.floor((E.mins(v.time) - 600) / 120))) === +p[1] && (wwho === 'Everyone' || v.owner === wwho); }).map(function (v) {
            return '<li><div class="grow"><b>' + esc(v.name) + '</b><span>' + esc(v.time + ', ' + v.unit + ', ' + v.owner) + '</span></div>' + E.btn('open', 'Open', '', '', ' data-id="' + v.id + '"') + '</li>';
          }).join('') + '</ul>', '', { click: function (x, b) { if (x === 'open') { small.close(); open(b.dataset.id); } } });
        }
      },
      change: function (el) { if (el.name === 'wwho') { wwho = el.value; setTimeout(drawWeek, 0); } }
    });
  }

  /* ---------- check-in ---------- */
  var ck = d.getElementById('v-checkin'), ckr = d.getElementById('e-checkin'), result = null, camera = false, code = '';
  function tryCode(c) {
    code = c.toUpperCase().replace(/\s/g, '');
    if (!code) { result = { tone: 'red', title: 'Type the code first', text: 'It looks like VB-1234 and is printed under the QR.' }; return drawCheck(); }
    if (/^\d{4}$/.test(code)) code = 'VB-' + code;
    var v = visits.filter(function (x) { return x.code === code; })[0];
    /* the pass on the buyer page: a buyer who comes early is checked in and the visit moves to today */
    if (v && code === 'VB-4821' && live(v) && !v.used && v.date !== TODAY) {
      var was = E.day(v.date) + ', ' + v.time; v.date = TODAY; hist(v, 'Came early. Visit moved from ' + was + ' to today at check-in');
      checkIn(v); result = { tone: 'green', title: v.name + ' is checked in', text: v.project + ', ' + v.unit + '. Meet ' + v.owner + '. Was booked for ' + was + '.', id: v.id };
      return drawCheck();
    }
    if (!v) result = { tone: 'red', title: 'No visit has this code', text: 'Check the letters and try again, or find the buyer in the visit list.' };
    else if (v.used) result = { tone: 'amber', title: 'This pass was already used', text: v.name + ' was checked in on ' + v.used + '.', id: v.id };
    else if (v.status === 'Cancelled') result = { tone: 'amber', title: 'This visit was cancelled', text: 'Book a new visit for ' + v.name + '.', id: v.id };
    else if (v.date !== TODAY) result = { tone: 'amber', title: 'This pass is for another day', text: v.name + ' is booked for ' + E.day(v.date) + ' at ' + v.time + '. Move the visit to today if they are here now.', id: v.id, move: true };
    else { checkIn(v); result = { tone: 'green', title: v.name + ' is checked in', text: v.project + ', ' + v.unit + '. Meet ' + v.owner + '. Booked for ' + v.time + '.', id: v.id }; }
    drawCheck();
  }
  function drawCheck() {
    if (!ckr) return;
    var today = visits.filter(function (v) { return v.date === TODAY && v.type === 'Site visit' && v.status !== 'Cancelled'; });
    E.paint(ckr, (result ? '<div class="alert alert--' + result.tone + '" role="status">' + ico(result.tone === 'green' ? 'check' : 'alert') + '<div><b>' + esc(result.title) + '</b><div>' + esc(result.text) + '</div></div>' + (result.id ? E.btn(result.move ? 'v-move' : 'open', result.move ? 'Move to today' : 'Open', '', '', ' data-id="' + result.id + '"') : '') + '</div>' : '') +
      '<div class="grid-2 t-gap"><div class="card stack gap-md"><div class="card-head"><h3>Scan the pass</h3></div><div class="e-camera">' + (camera ? '<i></i><span>Camera is off in the prototype. Pick a sample pass below.</span>' : ico('eye') + '<span>Point the camera at the QR on the buyer’s phone</span>') + '</div>' +
      '<div class="row">' + E.btn('cam', camera ? 'Stop camera' : 'Start camera', 'play', 'btn--primary') + '</div>' + (camera ? '<div class="stack gap-sm"><span class="label">Sample passes</span><div class="row">' + [['VB-4821', 'Buyer page pass'], ['VB-4827', 'Today'], ['VB-5510', 'Already used'], ['VB-2207', 'Another day'], ['VB-0000', 'Not valid']].map(function (x) { return E.btn('scan', x[1], '', '', ' data-id="' + x[0] + '"'); }).join('') + '</div></div>' : '') + '</div>' +
      '<div class="stack"><form class="card stack gap-md" action="#" novalidate><div class="card-head"><h3>Or type the code</h3></div><div class="field"><span class="label">Pass code</span>' + E.input('code', code, 'Pass code', ' placeholder="VB-1234"') + '<span class="help">Try VB-4821, the pass on the buyer page.</span></div><div class="row"><button type="submit" class="btn btn--primary">Check in</button></div></form>' +
      E.card('Expected today', '<ul class="rows">' + today.map(function (v) { return '<li><div class="grow"><b>' + esc(v.name) + '</b><span>' + esc(v.time + ', ' + v.project) + '</span></div>' + (v.used ? E.tag('Checked in', 'green') : E.btn('v-in', 'Check in', '', '', ' data-id="' + v.id + '"')) + '</li>'; }).join('') + '</ul>' + (today.length ? '' : '<p class="muted">No visits today.</p>')) + '</div></div>');
  }
  if (ck) E.wire(ck, {
    click: function (a, t) {
      if (a === 'cam') { camera = !camera; drawCheck(); }
      else if (a === 'scan') tryCode(t.dataset.id);
      else if (a === 'open') open(t.dataset.id);
      else if (a === 'v-move') move(by(t.dataset.id));
      else if (a === 'v-in') tryCode(by(t.dataset.id).code);
    },
    submit: function (form) { tryCode(E.val(form, 'code')); }
  });

  /* ---------- visit settings ---------- */
  var sv = d.getElementById('v-visitsettings'), svr = d.getElementById('e-visitsettings'), sproj = 'All projects', serr = '';
  var TIMES = []; for (var m = 7 * 60; m <= 21 * 60; m += 30) TIMES.push(E.time(m));
  function drawSettings() {
    if (!svr) return;
    var per = sproj === 'All projects' ? null : cfg.per[sproj];
    var capNow = per && per.cap ? per.cap : cfg.cap;
    E.paint(svr, (serr ? '<div class="alert alert--red" role="alert">' + ico('alert') + '<div>' + esc(serr) + '</div></div>' : '') + '<div class="split"><div class="card stack gap-md"><div class="card-head"><h3>Visit hours</h3>' + E.sel('sproj', ['All projects'].concat(E.PROJECTS), sproj, 'Settings for') + '</div>' +
      (sproj !== 'All projects' ? '<label class="switch"><input type="checkbox" role="switch" name="own"' + (per ? ' checked' : '') + '>' + esc(sproj) + ' has its own capacity</label>' : '') +
      (sproj === 'All projects' ? '<ul class="rows">' + cfg.days.map(function (x, i) { return '<li class="e-day"><label class="switch"><input type="checkbox" role="switch" name="open" value="' + i + '"' + (x[1] ? ' checked' : '') + '>' + x[0] + '</label>' + (x[1] ? '<div class="row e-tight">' + E.sel('from' + i, TIMES, x[2], x[0] + ' from') + '<span class="muted">to</span>' + E.sel('to' + i, TIMES, x[3], x[0] + ' to') + '</div>' : '<span class="muted">Closed</span>') + '</li>'; }).join('') + '</ul>'
        : '<p class="muted">Hours, notice and slot length come from All projects.</p>') + '</div><div class="stack">' +
      E.card('Slots', (sproj === 'All projects' ? E.field('Start times every', E.sel('slot', ['30 minutes', '60 minutes', '90 minutes'], cfg.slot + ' minutes', 'Slot length')) + E.field('Book at least this much ahead', E.sel('lead', ['No notice', '4 hours', '1 day', '2 days'], cfg.lead, 'Minimum lead time')) : '') +
        E.field('Buyers in one slot', E.input('cap', capNow, 'Buyers in one slot', ' type="number" min="1" max="20"' + (sproj !== 'All projects' && !per ? ' disabled' : '')), 'When a slot is full, buyers and staff cannot pick it.')) +
      E.card('Preview, Sat 19 Dec', '<div class="slots">' + slots('2026-12-19').map(function (t) { var left = capNow - taken('2026-12-19', t, sproj === 'All projects' ? 'Skyline Towers' : sproj); return '<span class="chip e-slot' + (left < 1 ? ' e-slot--full' : '') + '">' + t + '<small>' + (left < 1 ? 'Full' : left + ' left') + '</small></span>'; }).join('') + '</div>') + '</div></div>');
  }
  if (sv) E.wire(sv, {
    click: function (a) {
      if (a !== 'vs-save') return;
      var bad = cfg.days.filter(function (x) { return x[1] && E.mins(x[3]) <= E.mins(x[2]); })[0];
      serr = bad ? bad[0] + ' closes before it opens. Choose a later closing time.' : !(capFor(sproj) >= 1) ? 'Enter at least 1 buyer for a slot.' : '';
      drawSettings(); if (!serr) say('Visit settings saved.');
    },
    change: function (el) {
      if (el.name === 'sproj') sproj = el.value;
      else if (el.name === 'own') { if (el.checked) cfg.per[sproj] = { cap: cfg.cap }; else delete cfg.per[sproj]; }
      else if (el.name === 'open') cfg.days[el.value][1] = el.checked;
      else if (/^from\d/.test(el.name)) cfg.days[el.name.slice(4)][2] = el.value;
      else if (/^to\d/.test(el.name)) cfg.days[el.name.slice(2)][3] = el.value;
      else if (el.name === 'slot') cfg.slot = parseInt(el.value, 10);
      else if (el.name === 'lead') cfg.lead = el.value;
      else if (el.name === 'cap') { var n = parseInt(el.value, 10); if (sproj === 'All projects') cfg.cap = n || 0; else if (cfg.per[sproj]) cfg.per[sproj].cap = n || 0; serr = n >= 1 ? '' : 'Enter at least 1 buyer for a slot.'; }
      setTimeout(drawSettings, 0);
    }
  });

  /* ---------- calendar ---------- */
  var cv = d.getElementById('v-calendar'), cr = d.getElementById('e-calendar');
  var cal = { view: 'month', scope: 'mine', person: 'Sneha N.', team: 'Skyline sales', only: false, at: TODAY };
  /* the same two teams as Settings, Teams */
  var TEAMS = { 'Skyline sales': ['Ravi Kumar', 'Sneha N.', 'Sanjay Rao'], 'Green Meadows sales': ['Priya M.'] };
  function events() {
    var who = function (o) { return cal.scope === 'all' || (cal.scope === 'team' ? TEAMS[cal.team].indexOf(o) >= 0 : o === (cal.scope === 'mine' ? E.me() : cal.person)); };
    var out = visits.filter(function (v) { return v.status !== 'Cancelled' && who(v.owner) && (!cal.only || v.type === 'Site visit'); }).map(function (v) {
      return { owner: v.owner, date: v.date, time: v.time, label: v.name, sub: v.type + ', ' + v.project + ', ' + v.owner, tone: v.status === 'No-show' ? 'red' : v.status === 'Completed' ? 'green' : '', act: 'open', id: v.id };
    });
    if (!cal.only) (E.tasks || []).filter(function (t) { return !t.done && who(t.owner); }).forEach(function (t) {
      out.push({ owner: t.owner, date: t.due, time: t.time, label: t.title, sub: 'Task, ' + t.owner, tone: t.due < TODAY ? 'red' : 'blue', act: 'task', id: t.id });
    });
    return out.sort(function (a, b) { return E.mins(a.time) - E.mins(b.time); });
  }
  function chip(x, style, full) {
    var who = cal.scope === 'team' || cal.scope === 'all' ? E.initials(x.owner) + ' · ' : '';
    return '<button type="button" class="ev' + (x.tone ? ' ev--' + x.tone : '') + '" data-act="' + x.act + '" data-id="' + x.id + '"' + (style ? ' style="' + style + '"' : '') + '><b>' + esc(who + x.label) + '</b>' + (full ? esc(x.time) : '') + '</button>';
  }
  function monday(s) { return E.addDays(s, -((E.date(s).getUTCDay() + 6) % 7)); }
  function drawCal() {
    if (!cr) return;
    if (!E.can('team')) cal.scope = 'mine';
    var ev = events(), body = '', title = '', on = function (day) { return ev.filter(function (x) { return x.date === day; }); };
    if (cal.view === 'month') {
      var first = cal.at.slice(0, 8) + '01', start = monday(first), month = cal.at.slice(0, 7);
      title = E.MONTHS[+month.slice(5) - 1] + ' ' + month.slice(0, 4);
      var cells = '';
      for (var i = 0; i < 42; i++) {
        var day = E.addDays(start, i); if (i % 7 === 0 && i > 27 && day.slice(0, 7) !== month) break;
        var list = on(day);
        cells += '<div class="' + (day.slice(0, 7) !== month ? 'out' : day === TODAY ? 'today' : '') + '"><button type="button" class="e-daynum" data-act="day" data-id="' + day + '" aria-label="Open ' + E.day(day) + '">' + +day.slice(8) + '</button>' + list.slice(0, 2).map(function (x) { return chip(x); }).join('') + (list.length > 2 ? '<button type="button" class="e-more" data-act="day" data-id="' + day + '">' + (list.length - 2) + ' more</button>' : '') + '</div>';
      }
      body = '<div class="x-scroll"><div class="month">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (w) { return '<span>' + w + '</span>'; }).join('') + cells + '</div></div>';
    } else if (cal.view === 'week') {
      var mon = monday(cal.at), days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return E.addDays(mon, i); });
      title = E.day(mon) + ' to ' + E.day(days[6]);
      /* a team reads by person: one row each, one column a day */
      if (cal.scope === 'team') body = '<div class="table-scroll"><table class="e-teamweek"><thead><tr><th>Person</th>' + days.map(function (x) { return '<th><button type="button" class="e-daynum" data-act="day" data-id="' + x + '">' + E.day(x).split(' ').slice(0, 2).join(' ') + '</button></th>'; }).join('') + '</tr></thead><tbody>' + TEAMS[cal.team].map(function (p) {
        return '<tr><td class="pin">' + E.person(p, ev.filter(function (x) { return x.owner === p && x.date >= mon && x.date <= days[6]; }).length + ' this week') + '</td>' + days.map(function (day) { var l = on(day).filter(function (x) { return x.owner === p; }); return '<td>' + (l.length ? l.map(function (y) { return '<button type="button" class="ev' + (y.tone ? ' ev--' + y.tone : '') + '" data-act="' + y.act + '" data-id="' + y.id + '"><b>' + esc(y.label) + '</b>' + esc(y.time) + '</button>'; }).join('') : '<span class="xs muted">Free</span>') + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
      else body = '<div class="e-agenda">' + days.map(function (x) { var l = on(x); return '<div class="' + (x === TODAY ? 'today' : '') + '"><button type="button" class="e-daynum" data-act="day" data-id="' + x + '">' + E.day(x) + '</button>' + (l.length ? l.map(function (y) { return chip(y, '', true); }).join('') : '<span class="xs muted">Nothing</span>') + '</div>'; }).join('') + '</div>';
    } else {
      title = E.day(cal.at) + (cal.at === TODAY ? ', today' : '');
      var l = on(cal.at);
      body = l.length ? '<ul class="rows">' + l.map(function (x) { return '<li><span class="tile' + (x.tone === 'red' ? '' : ' tile--amber') + '">' + ico(x.act === 'task' ? 'checks' : 'calendar') + '</span><div class="grow"><b>' + esc(x.label) + '</b><span>' + esc(x.time + ', ' + x.sub) + '</span></div>' + E.btn(x.act, 'Open', '', '', ' data-id="' + x.id + '"') + '</li>'; }).join('') + '</ul>'
        : '<div class="state">' + ico('calendar') + '<b>Nothing on this day</b><p>Book a visit, or add a task.</p></div>';
    }
    E.paint(cr, '<div class="card stack gap-md"><div class="row row--between"><div class="row">' + E.seg('scope', E.can('team') ? [['mine', 'My calendar'], ['person', 'Person'], ['team', 'Team'], ['all', 'Workspace']] : [['mine', 'My calendar']], cal.scope, 'Whose calendar') + (cal.scope === 'person' ? E.sel('person', E.PEOPLE.slice(1), cal.person, 'Person') : '') + (cal.scope === 'team' ? E.sel('team', Object.keys(TEAMS), cal.team, 'Team') : '') + '</div><div class="row">' +
      '<label class="switch"><input type="checkbox" role="switch" name="only"' + (cal.only ? ' checked' : '') + '>Site visits only</label>' + E.seg('view', [['month', 'Month'], ['week', 'Week'], ['day', 'Day']], cal.view, 'Calendar view') + '</div></div>' +
      '<div class="row row--between"><h3 class="t-h2">' + title + '</h3><div class="row">' + E.iconBtn('step', '-1', 'chevron-left', 'Previous') + E.btn('today', 'Today', '') + E.iconBtn('step', '1', 'chevron-right', 'Next') + '</div></div>' + body +
      '<div class="row">' + E.tag('Visit or meeting', 'amber') + E.tag('Task', 'blue') + E.tag('Done', 'green') + E.tag('Missed or overdue', 'red') + '</div></div>');
  }
  if (cv) E.wire(cv, {
    click: function (a, t) {
      if (a === 'visit-new') book();
      else if (a === 'open') open(t.dataset.id);
      else if (a === 'task') E.editTask(t.dataset.id);
      else if (a === 'view') { cal.view = t.dataset.id; drawCal(); }
      else if (a === 'scope') { cal.scope = t.dataset.id; drawCal(); }
      else if (a === 'day') { cal.at = t.dataset.id; cal.view = 'day'; drawCal(); }
      else if (a === 'today') { cal.at = TODAY; drawCal(); }
      else if (a === 'step') {
        var n = +t.dataset.id;
        if (cal.view === 'month') { var x = E.date(cal.at.slice(0, 8) + '01'); x.setUTCMonth(x.getUTCMonth() + n); cal.at = E.iso(x); }
        else cal.at = E.addDays(cal.at, cal.view === 'week' ? n * 7 : n);
        drawCal();
      }
    },
    change: function (el) { if (el.name === 'only') { cal.only = el.checked; setTimeout(drawCal, 0); } else if (el.name === 'person' || el.name === 'team') { cal[el.name] = el.value; setTimeout(drawCal, 0); } }
  });

  /* ---------- calendar sync ---------- */
  var sy = d.getElementById('v-calsync'), syr = d.getElementById('e-calsync');
  var sync = { on: '', state: '' };
  function drawSync() {
    if (!syr) return;
    var card = function (name, icon) {
      var mine = sync.on === name, other = sync.on && !mine;
      return '<div class="card stack gap-md"><div class="card-head"><h3>' + ico(icon) + ' ' + name + '</h3>' + E.tag(!mine ? 'Ready to connect' : sync.state === 'error' ? 'Needs attention' : 'Waiting for first sync', !mine ? 'line' : sync.state === 'error' ? 'red' : 'amber') + '</div>' +
        (!mine ? '<p class="muted">Visits you book here appear in your calendar. Changes you make there come back here.</p><div class="row">' + E.btn('sy-on', 'Connect ' + name, 'bolt', 'btn--primary', ' data-id="' + name + '"' + (other ? ' disabled' : '')) + '</div>' + (other ? '<p class="note">One calendar for each person. Disconnect ' + esc(sync.on) + ' to use this one.</p>' : '')
          : (sync.state === 'error' ? '<div class="alert alert--red" role="alert">' + ico('alert') + '<div><b>' + name + ' did not answer.</b> Sign in again to carry on. Your visits are safe here.</div></div>' : '') +
          '<dl class="facts"><dt>Account</dt><dd>ravi.kumar@sunrise.example</dd><dt>Direction</dt><dd>Both ways</dd><dt>Last sync</dt><dd>' + (sync.state === 'error' ? 'Failed, just now' : 'Not yet') + '</dd></dl><div class="row">' + (sync.state === 'error' ? E.btn('sy-again', 'Sign in again', 'refresh', 'btn--primary') : E.btn('sy-now', 'Sync now', 'refresh')) + E.btn('sy-off', 'Disconnect', '', 'btn--danger') + '</div>') + '</div>';
    };
    E.paint(syr, '<div class="grid-2">' + card('Google Calendar', 'google') + card('Microsoft Outlook', 'calendar') + '</div><div class="card t-gap"><div class="card-head"><h3>What is shared</h3></div><dl class="facts"><dt>Goes out</dt><dd>Visit and meeting time, buyer name, project and unit</dd><dt>Comes back</dt><dd>Time changes and cancellations</dd><dt>Stays here</dt><dd>Prices, notes and chat messages</dd></dl></div>');
  }
  if (sy) E.wire(sy, {
    click: function (a, t) {
      if (a === 'sy-on') small.show('Connect ' + t.dataset.id, '<p>You sign in on the provider’s own page and allow calendar access. VelBEE never asks for your password.</p><p class="note">The prototype skips the provider’s page.</p>', E.close + E.ok('Continue'), { submit: function () { sync.on = t.dataset.id; sync.state = ''; small.close(); drawSync(); say('Signed in. Waiting for the first sync.'); } });
      else if (a === 'sy-now') { sync.state = 'error'; drawSync(); }
      else if (a === 'sy-again') { sync.state = ''; drawSync(); say('Signed in again. Waiting for the first sync.'); }
      else if (a === 'sy-off') U.ask('Disconnect ' + sync.on + '?', 'Events already in that calendar stay there. New visits are not sent.', 'Disconnect', function () { sync.on = ''; drawSync(); say('Calendar disconnected.'); });
    }
  });

  function drawAll() { drawList(); drawWeek(); drawCal(); drawCheck(); drawSettings(); drawSync(); }
  E.onChange(function () { drawList(); drawWeek(); drawCal(); drawCheck(); drawSettings(); });
  drawAll();
})();

/* ================= units, holds, parking ================= */
(function () {
  'use strict';
  var E = window.vbEstate; if (!E) return;
  var d = document, U = E.U, $ = E.$, $$ = E.$$, esc = E.esc, ico = E.ico, say = E.say;
  var ST = { a: ['Available', 'green'], h: ['On hold', 'amber'], r: ['Reserved', 'violet'], b: ['Booked', 'blue'], s: ['Sold', ''], t: ['Rented', 'teal'], x: ['Blocked', 'red'] };
  var CLS = { a: '', h: ' unit--hold', r: ' unit--reserved', b: ' unit--booked', s: ' unit--sold', t: ' unit--rented', x: ' unit--blocked' };
  var KINDS = ['Flat', 'Villa', 'Plot', 'Shop', 'Office', 'Other'], AREA = ['sq ft', 'sq m', 'sq yd', 'acre'];
  var cfg = { holdDays: 2 };
  E.holdCfg = cfg;

  /* ---------- the units. Tower A floors 9 to 14 follow the plan already on the board ---------- */
  var units = [], byId = {};
  function add(o) {
    var u = Object.assign({ project: 'Skyline Towers', tower: 'Tower A', kind: 'Flat', floor: 1, beds: 3, carpet: 1155, carpetU: 'sq ft', built: 1650, builtU: 'sq ft', listing: 'sale', price: 105, rent: 0, facing: 'East', st: 'a', buyer: '', hold: null }, o);
    if (byId[u.id]) return Object.assign(byId[u.id], o);
    units.push(u); byId[u.id] = u; return u;
  }
  var grid = d.getElementById('units');
  if (grid) $$('.unit', grid).forEach(function (b) {
    var n = b.textContent, fl = +b.dataset.floor, col = +n.slice(-2);
    var two = col === 2 || col === 7;
    add({ id: 'A-' + n, floor: fl, st: b.dataset.st, beds: two ? 2 : 3, built: two ? 1180 : 1650, carpet: two ? 830 : 1155, price: Math.round((two ? 76 : 100) + (fl - 9) * 1.75), facing: col % 2 ? 'East' : 'West' });
  });
  add({ id: 'A-1204', st: 'a', price: 105, facing: 'East', beds: 3 });
  add({ id: 'A-1401', st: 'h', price: 109, buyer: 'Priya Sharma' });
  add({ id: 'A-1403', st: 'b', price: 109, buyer: 'Meera Rao' });
  add({ id: 'A-1102', st: 's', price: 76, beds: 2, built: 1180, carpet: 830, facing: 'West', buyer: 'Lakshmi S.' });
  add({ id: 'A-1208', st: 'h', buyer: 'Sana Joshi' }); add({ id: 'A-1404', st: 'h', buyer: 'Arjun Reddy' }); add({ id: 'A-1306', st: 'h', buyer: 'Rahul Verma' });
  add({ id: 'A-1101', st: 'r', buyer: 'Company allotment' });
  add({ id: 'A-908', floor: 9, st: 't', listing: 'rent', price: 0, rent: 32000, buyer: 'Tenant, till Nov 2027' });
  add({ id: 'A-1008', floor: 10, st: 'a', listing: 'rent', price: 0, rent: 34000 });
  add({ id: 'A-903', floor: 9, st: 'x', buyer: 'Kept as the sample flat' });
  [['B-0902', 9, 3, 1620, 102, 'North', 'a'], ['B-1101', 11, 3, 1650, 104, 'East', 'a'], ['B-1504', 15, 4, 2240, 162, 'East', 'a'], ['B-0601', 6, 2, 1180, 72, 'West', 'b']].forEach(function (x) {
    add({ id: x[0], tower: 'Tower B', floor: x[1], beds: x[2], built: x[3], carpet: Math.round(x[3] * 0.7), price: x[4], facing: x[5], st: x[6], buyer: x[0] === 'B-0601' ? 'Sana Joshi' : '' });
  });
  add({ id: 'Villa 14', project: 'Green Meadows', tower: 'No tower', kind: 'Villa', floor: 0, beds: 4, built: 3200, carpet: 2400, price: 240 });
  add({ id: 'B-1204', project: 'Green Meadows', tower: 'Tower B', floor: 12, beds: 3, built: 1650, carpet: 1155, price: 105, facing: 'East', st: 'b', buyer: 'Vikram Singh' });
  add({ id: 'L-302', project: 'Lake Vista', tower: 'Tower 1', floor: 3, beds: 2, built: 1150, carpet: 810, price: 68 });
  /* the other two projects, so their grids have homes to show */
  'aasaabhsaaabsaaahsbaaaab'.split('').forEach(function (st, i) {
    var id = 'Villa ' + (i + 1), big = i % 3 === 1;
    if (!byId[id]) add({ id: id, project: 'Green Meadows', tower: 'No tower', kind: 'Villa', floor: 0, beds: big ? 4 : 3, built: big ? 3200 : 2600, carpet: big ? 2400 : 1950, price: big ? 240 : 185, facing: i % 2 ? 'West' : 'East', st: st, buyer: st === 'h' ? 'Rahul Verma' : st === 'a' ? '' : 'Booked buyer' });
  });
  add({ id: 'Villa 22', st: 'b', buyer: 'Divya Patel' }); add({ id: 'Villa 9', st: 'a', buyer: '' });
  ['aaaaaa', 'aaaaha', 'aaaaaa', 'abaaaa', 'aaaaaa', 'aaaasa', 'abaaha'].forEach(function (row, i) {
    var fl = 7 - i;
    row.split('').forEach(function (st, k) {
      var id = 'L-' + fl + '0' + (k + 1), two = k < 3;
      if (!byId[id]) add({ id: id, project: 'Lake Vista', tower: 'Tower 1', floor: fl, beds: two ? 2 : 3, built: two ? 1150 : 1420, carpet: two ? 810 : 990, price: Math.round((two ? 68 : 90) + (fl - 3)), facing: k % 2 ? 'West' : 'East', st: st, buyer: st === 'h' ? 'Neha Kapoor' : st === 'a' ? '' : 'Booked buyer' });
    });
  });
  function until(days, hours) { return E.NOW + days * 86400000 + hours * 3600000; }
  byId['A-1401'].hold = until(0, 22); byId['A-1208'].hold = until(1, 20); byId['A-1404'].hold = until(1, 2); byId['A-1306'].hold = until(0, 6);
  units.forEach(function (u) { if (u.st === 'h' && !u.hold) u.hold = until(1, 12); });
  E.units = units; E.unit = function (id) { return byId[id]; };

  function left(u) {
    var h = Math.max(0, Math.round((u.hold - E.NOW) / 3600000)), days = Math.floor(h / 24);
    return (days ? days + (days === 1 ? ' day ' : ' days ') : '') + (h % 24) + ' hours left';
  }
  function soon(u) { return u.st === 'h' && u.hold - E.NOW < 86400000; }
  function endText(u) { var x = new Date(u.hold); return E.day(E.iso(x)) + ', ' + E.time(x.getUTCHours() * 60 + x.getUTCMinutes()); }
  function priceText(u) { if (!E.see) return 'Hidden'; return u.listing === 'rent' ? '₹' + u.rent.toLocaleString('en-IN') + ' a month' : E.money(u.price); }
  E.priceText = priceText; E.ST = ST; E.holdLeft = left; E.holdSoon = soon;

  var listeners = [];
  E.onUnits = function (fn) { listeners.push(fn); };
  function changed() { listeners.forEach(function (fn) { fn(); }); }
  E.unitsChanged = changed;
  function log(u, text) { (u.log || (u.log = [])).unshift([text, '13 Dec, just now, by Ravi Kumar']); }
  E.unitLog = log;

  /* ---------- hold, extend, release ---------- */
  var box = E.modal('e-unitbox', 'sm');
  function holdForm(u) {
    box.show('Hold ' + u.id, E.field('Hold for', E.sel('buyer', ['Priya Sharma', 'Arjun Reddy', 'Meera Rao', 'Sana Joshi', 'Rahul Verma'], 'Priya Sharma', 'Hold for')) +
      '<p class="note">The hold lasts ' + cfg.holdDays + ' days. Nobody else can book the unit. You get a warning before it ends, then the unit is released.</p>', E.close + E.ok('Hold unit'), {
        submit: function (f) { u.st = 'h'; u.buyer = E.val(f, 'buyer'); u.hold = until(cfg.holdDays, 0); log(u, 'Held for ' + u.buyer); box.close(); changed(); say(u.id + ' is on hold for ' + cfg.holdDays + ' days.'); }
      });
  }
  function release(u) { U.ask('Release ' + u.id + '?', 'The hold for ' + u.buyer + ' ends and anyone can book the unit.', 'Release hold', function () { log(u, 'Hold released'); u.st = 'a'; u.buyer = ''; u.hold = null; changed(); say(u.id + ' is available again.'); }); }
  function extend(u) { u.hold += cfg.holdDays * 86400000; log(u, 'Hold extended to ' + endText(u)); changed(); say('Hold extended to ' + endText(u) + '.'); }
  /* one rule for hold days: Sales control, Hold rules (crm.js). Read it there when it is saved or left. */
  function readHoldRule() {
    var s = d.querySelector('#v-salescontrol select[name="days"]'), n = s ? parseInt(s.value, 10) : 0;
    if (n > 0 && n !== cfg.holdDays) { cfg.holdDays = n; changed(); }
  }
  d.addEventListener('click', function (e) { if (e.target.closest('#v-salescontrol [data-act="saveholds"]')) readHoldRule(); }, true);
  d.addEventListener('change', function (e) { if (e.target.name === 'days' && e.target.closest('#v-salescontrol')) setTimeout(readHoldRule, 0); }, true);
  function holdSettings() {
    var mine = !window.vbState || window.vbState.allowed('salescontrol');
    box.show('Hold rule', '<p>A hold lasts <b>' + cfg.holdDays + (cfg.holdDays === 1 ? ' day' : ' days') + '</b>. A check runs every hour. It warns the owner, then releases holds that have ended.</p><p class="note">The rule is set in one place: Sales control, Hold rules. A change there applies to new holds and extensions.' + (mine ? '' : ' Ask your admin to change it.') + '</p>',
      mine ? E.close + '<a class="btn btn--primary" href="#salescontrol" data-act="go-sc">Open Sales control</a>' : '<button type="button" class="btn" data-close>Close</button>', { click: function (a) { if (a === 'go-sc') { box.close(); E.go('salescontrol'); } } });
  }
  E.hold = holdForm; E.release = release; E.extend = extend; E.holdSettings = holdSettings;
  E.holdBanner = function (u) {
    if (u.st !== 'h') return '';
    return '<div class="alert' + (soon(u) ? ' alert--amber' : '') + '">' + ico(soon(u) ? 'alert' : 'clock') + '<div><b>Held for ' + esc(u.buyer) + ', ' + left(u) + '.</b> Ends ' + endText(u) + '.' + (soon(u) ? ' This hold ends soon.' : '') + '</div></div>';
  };

  /* ---------- add or edit a unit ---------- */
  var form = E.modal('e-unitform');
  function unitForm(u, then) {
    var v = u || { id: '', kind: 'Flat', project: 'Skyline Towers', tower: 'Tower A', floor: 1, beds: 2, carpet: '', carpetU: 'sq ft', built: '', builtU: 'sq ft', listing: 'sale', price: '', rent: '', st: 'a', facing: 'East' };
    var towers = E.towersOf ? E.towersOf(v.project) : ['Tower A', 'Tower B'];
    if (towers.indexOf(v.tower) < 0) towers = towers.concat([v.tower]);
    var rupees = v.listing === 'rent' ? v.rent : v.price === '' ? '' : Math.round(v.price * 100000);
    form.show(u ? 'Edit ' + u.id : 'Add a unit', '<div class="form-grid">' +
      E.field('Unit number', E.input('id', v.id, 'Unit number', u ? ' readonly' : ' placeholder="For example: A-1601"') + E.err('id')) +
      E.field('Kind', E.sel('kind', KINDS, v.kind, 'Kind')) + E.field('Project', E.sel('project', E.PROJECTS, v.project, 'Project')) + E.field('Tower', E.sel('tower', towers, v.tower, 'Tower')) +
      E.field('Floor', E.input('floor', v.floor, 'Floor', ' type="number" min="0"')) + E.field('Bedrooms', E.input('beds', v.beds, 'Bedrooms', ' type="number" min="0"')) +
      E.field('Carpet area', '<div class="e-pair">' + E.input('carpet', v.carpet, 'Carpet area', ' type="number" min="0"') + E.sel('carpetU', AREA, v.carpetU, 'Carpet area unit') + '</div>' + E.err('carpet')) +
      E.field('Built-up area', '<div class="e-pair">' + E.input('built', v.built, 'Built-up area', ' type="number" min="0"') + E.sel('builtU', AREA, v.builtU, 'Built-up area unit') + '</div>' + E.err('built')) +
      E.field('Listed for', E.sel('listing', ['Sale', 'Rent'], v.listing === 'rent' ? 'Rent' : 'Sale', 'Listed for')) +
      (E.see ? '<div class="field"><span class="label" data-pl>' + (v.listing === 'rent' ? 'Rent a month, in rupees' : 'List price, in rupees') + '</span>' + E.input('price', rupees, 'Price or rent', ' type="number" min="0"') + E.err('price') + '</div>' : E.field('Price', '<span class="muted">Hidden. You do not have the permission to see amounts.</span>')) +
      E.field('Facing', E.sel('facing', ['East', 'West', 'North', 'South'], v.facing, 'Facing')) + E.field('Status', E.sel('st', Object.keys(ST).map(function (k) { return ST[k][0]; }), ST[v.st][0], 'Status')) + '</div>',
      E.close + E.ok(u ? 'Save unit' : 'Add unit'), {
        change: function (el) {
          if (el.name === 'listing') { var l = $('[data-pl]', form.el); if (l) l.textContent = el.value === 'Rent' ? 'Rent a month, in rupees' : 'List price, in rupees'; }
          if (el.name === 'project') {
            var t = $('[name="tower"]', form.el), w = t.closest('.dd'); if (w) { w.parentNode.insertBefore(t, w); w.remove(); t.classList.remove('is-enhanced'); }
            t.innerHTML = (E.towersOf ? E.towersOf(el.value) : ['Tower A']).map(function (x) { return '<option>' + esc(x) + '</option>'; }).join(''); U.enhance(form.el);
          }
        },
        submit: function (f) {
          var id = E.val(f, 'id'), carpet = +E.val(f, 'carpet'), built = +E.val(f, 'built'), price = E.see ? +E.val(f, 'price') : null;
          if (E.bad(f, 'id', !id ? 'Enter the unit number.' : !u && byId[id] ? 'A unit has this number. Use another.' : '')) return;
          if (E.bad(f, 'carpet', carpet > 0 ? '' : 'Enter the carpet area.')) return;
          if (E.bad(f, 'built', built >= carpet ? '' : 'Built-up area cannot be smaller than carpet area.')) return;
          if (E.see && E.bad(f, 'price', price > 0 ? '' : 'Enter the amount.')) return;
          var listing = E.val(f, 'listing').toLowerCase(), st = Object.keys(ST).filter(function (k) { return ST[k][0] === E.val(f, 'st'); })[0];
          var data = { id: id, kind: E.val(f, 'kind'), project: E.val(f, 'project'), tower: E.val(f, 'tower'), floor: +E.val(f, 'floor'), beds: +E.val(f, 'beds'), carpet: carpet, carpetU: E.val(f, 'carpetU'), built: built, builtU: E.val(f, 'builtU'), listing: listing, facing: E.val(f, 'facing'), st: st };
          if (E.see) { if (listing === 'rent') { data.rent = price; data.price = 0; } else { data.price = price / 100000; data.rent = 0; } }
          if (st === 'h' && !(u && u.hold)) { data.hold = until(cfg.holdDays, 0); data.buyer = (u && u.buyer) || 'Not named'; }
          var target = u ? Object.assign(u, data) : add(data);
          log(target, u ? 'Unit edited' : 'Unit added'); form.close(); changed(); say(u ? id + ' saved.' : id + ' added.'); if (then) then(target);
        }
      });
  }
  E.unitForm = unitForm;
  E.deleteUnit = function (u, then) {
    if (u.st === 'b' || u.st === 's') return say(u.id + ' has a booking. Cancel the booking before deleting the unit.');
    U.ask('Delete ' + u.id + '?', 'Its parking slot becomes free. The unit goes to the recycle bin.', 'Delete unit', function () {
      units.splice(units.indexOf(u), 1); delete byId[u.id];
      slots.forEach(function (p) { if (p.unit === u.id) { p.unit = ''; p.status = 'free'; } });
      changed(); say(u.id + ' deleted.'); if (then) then();
    });
  };

  /* ---------- CSV import ---------- */
  var SAMPLE = 'unit,tower,kind,bedrooms,carpet_sqft,builtup_sqft,listing,price\nA-1601,Tower A,flat,3,1155,1650,sale,11200000\nA-1602,Tower A,flat,2,830,1180,sale,8200000\nC-0101,Tower C,flat,2,830,1180,rent,28000\nA-1204,Tower A,flat,3,1155,1650,sale,10500000\nB-1601,Tower B,penthouse,4,1600,2240,sale,17000000\nB-1602,Tower B,flat,3,,1620,sale,10400000\nC-0102,Tower C,flat,3,1100,1600,sale,abc';
  var imp = E.modal('e-import', 'wide');
  function parse(text) {
    var lines = text.replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); });
    if (lines.length < 2) return { error: 'The file has no rows. Add a header line and at least one unit.' };
    if (lines.length - 1 > 1000) return { error: 'The file has ' + (lines.length - 1) + ' rows. Import 1,000 at a time: split the file and try again.' };
    var head = lines[0].toLowerCase().split(',').map(function (s) { return s.trim(); });
    var missing = ['unit', 'tower', 'price'].filter(function (h) { return head.indexOf(h) < 0; });
    if (missing.length) return { error: 'The header is missing: ' + missing.join(', ') + '. Download the sample file to see the columns.' };
    var seen = {}, known = {}; units.forEach(function (u) { known[u.tower] = 1; });
    var towers = {};
    var rows = lines.slice(1).map(function (l, i) {
      var c = l.split(','), g = function (n) { return (c[head.indexOf(n)] || '').trim(); };
      var r = { n: i + 2, id: g('unit'), tower: g('tower'), kind: g('kind') || 'flat', beds: +g('bedrooms') || 0, carpet: +g('carpet_sqft'), built: +g('builtup_sqft'), listing: (g('listing') || 'sale').toLowerCase(), price: g('price'), why: '' };
      var kind = KINDS.filter(function (k) { return k.toLowerCase() === r.kind.toLowerCase(); })[0];
      if (!r.id) r.why = 'No unit number';
      else if (byId[r.id] || seen[r.id]) r.why = 'This unit number is already used';
      else if (!r.tower) r.why = 'No tower';
      else if (!kind) r.why = 'Kind must be flat, villa, plot, shop, office or other';
      else if (!(r.carpet > 0)) r.why = 'Carpet area is empty';
      else if (!(+r.price > 0)) r.why = 'Price is not a number';
      else if (r.listing !== 'sale' && r.listing !== 'rent') r.why = 'Listing must be sale or rent';
      r.kind = kind || r.kind; seen[r.id] = 1;
      if (!r.why && !known[r.tower]) towers[r.tower] = 1;
      return r;
    });
    return { rows: rows, towers: Object.keys(towers) };
  }
  function importStart(msg) {
    imp.show('Import units', (msg ? '<div class="alert alert--red" role="alert">' + ico('alert') + '<div>' + esc(msg) + '</div></div>' : '') +
      '<div class="drop">' + ico('upload') + '<span><b>Choose a CSV file</b> with one unit on each line</span><span class="xs">Up to 1,000 rows. Columns: unit, tower, kind, bedrooms, carpet_sqft, builtup_sqft, listing, price</span><div class="row">' + E.btn('choose', 'Choose file', 'upload', 'btn--primary') + E.btn('sample', 'Use a sample file', '') + '</div></div><p class="note">Nothing is added until you have checked the rows.</p>', E.close, {
        click: function (a) {
          if (a === 'sample') review(SAMPLE, 'sample-units.csv');
          else if (a === 'choose') E.pick('.csv,text/csv', function (file) { var bad = window.vbBadFile(file, 'csv', 2, 'a CSV'); if (bad) return importStart(bad); file.text().then(function (t) { review(t, file.name); }); });
        }
      });
  }
  function review(text, name) {
    var res = parse(text); if (res.error) return importStart(res.error);
    var good = res.rows.filter(function (r) { return !r.why; }), bad = res.rows.length - good.length;
    imp.show('Check before you import', '<p><b>' + esc(name) + '</b>: ' + good.length + ' ready, ' + bad + ' will be skipped.' + (res.towers.length ? ' New towers to be made: ' + esc(res.towers.join(', ')) + '.' : '') + '</p>' +
      E.table(['Row', 'Unit', 'Tower', 'Result'], res.rows.slice(0, 50).map(function (r) { return '<tr><td>' + r.n + '</td><td><b>' + esc(r.id || '-') + '</b></td><td>' + esc(r.tower || '-') + '</td><td>' + (r.why ? E.tag('Skipped', 'red') + '<div class="xs muted e-why">' + esc(r.why) + '</div>' : E.tag('Ready', 'green')) + '</td></tr>'; })),
      E.btn('back', 'Choose another file', '') + (good.length ? '<button type="submit" class="btn btn--primary">Import ' + good.length + ' units</button>' : ''), {
        click: function (a) { if (a === 'back') importStart(''); },
        submit: function () {
          good.forEach(function (r) { add({ id: r.id, tower: r.tower, kind: r.kind, beds: r.beds, carpet: r.carpet, built: r.built || r.carpet, listing: r.listing, price: r.listing === 'sale' ? +r.price / 100000 : 0, rent: r.listing === 'rent' ? +r.price : 0, floor: +(/(\d+)\d\d$/.exec(r.id) || [0, 0])[1] }); });
          if (E.addTowers) E.addTowers('Skyline Towers', res.towers);
          imp.close(); changed(); say(good.length + ' units added, ' + bad + ' skipped.' + (res.towers.length ? ' ' + res.towers.length + ' tower made.' : ''));
        }
      });
  }
  E.importUnits = function () { importStart(''); };

  /* ---------- unit list ---------- */
  var lv = d.getElementById('v-unitlist'), lr = d.getElementById('e-unitlist');
  var f = { q: '', project: 'All projects', tower: 'All towers', beds: 'All types', st: 'All statuses', listing: 'Sale and rent' };
  function drawList() {
    if (!lr) return;
    var rows = units.filter(function (u) {
      return (!f.q || u.id.toLowerCase().indexOf(f.q.toLowerCase()) >= 0) && (f.project === 'All projects' || u.project === f.project) && (f.tower === 'All towers' || u.tower === f.tower) &&
        (f.beds === 'All types' || u.beds + ' BHK' === f.beds) && (f.st === 'All statuses' || ST[u.st][0] === f.st) && (f.listing === 'Sale and rent' || u.listing === f.listing.toLowerCase());
    }).sort(function (a, b) { return a.id.localeCompare(b.id); });
    var towers = units.map(function (u) { return u.tower; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    var shownRows = rows.slice(0, 25);
    E.paint(lr, E.seeBar() + '<div class="card card--pad0"><div class="toolbar">' + E.search('q', f.q, 'Search unit number') + E.sel('project', ['All projects'].concat(E.PROJECTS), f.project, 'Project') + E.sel('tower', ['All towers'].concat(towers), f.tower, 'Tower') +
      E.sel('beds', ['All types', '2 BHK', '3 BHK', '4 BHK'], f.beds, 'Type') + E.sel('st', ['All statuses'].concat(Object.keys(ST).map(function (k) { return ST[k][0]; })), f.st, 'Status') + E.sel('listing', ['Sale and rent', 'Sale', 'Rent'], f.listing, 'Sale or rent') +
      '<div class="end">' + E.btn('u-export', 'Export', 'download') + E.btn('u-hold', 'Hold days: ' + cfg.holdDays, 'clock') + '</div></div>' +
      '' +
      E.table(['Unit', 'Tower', 'Kind', '#Floor', '#Carpet', '#Built-up', E.see ? '#Price or rent' : 'Price', 'Status', 'Buyer or hold', '~Actions'], shownRows.map(function (u) {
        var note = u.st === 'h' ? esc(u.buyer) + '<div class="xs ' + (soon(u) ? 'e-warn' : 'muted') + '">' + left(u) + '</div>' : u.buyer ? esc(u.buyer) : '<span class="muted">None</span>';
        var act = u.st === 'a' ? E.btn('hold', 'Hold', '', '', ' data-id="' + u.id + '"') : u.st === 'h' ? E.btn('extend', 'Extend', '', '', ' data-id="' + u.id + '"') + E.btn('release', 'Release', '', '', ' data-id="' + u.id + '"') : '';
        return '<tr data-act="open" data-id="' + u.id + '"><td class="pin"><b>' + esc(u.id) + '</b></td><td>' + esc(u.tower) + '</td><td>' + u.kind + (u.beds ? ', ' + u.beds + ' BHK' : '') + '</td><td class="num">' + u.floor + '</td><td class="num">' + u.carpet.toLocaleString('en-IN') + ' ' + u.carpetU + '</td><td class="num">' + u.built.toLocaleString('en-IN') + ' ' + u.builtU + '</td><td class="num">' + priceText(u) + (u.listing === 'rent' ? '<div class="xs muted">Rent</div>' : '') + '</td><td>' + E.tag(ST[u.st][0], ST[u.st][1]) + '</td><td>' + note + '</td><td><div class="row e-tight">' + act + E.iconBtn('edit', u.id, 'edit', 'Edit ' + u.id) + '</div></td></tr>';
      })) + '<div class="table-foot"><span>Showing ' + shownRows.length + ' of ' + rows.length + ' units' + (rows.length > 25 ? '. Search or filter to narrow the list.' : '') + '</span></div></div>');
    unitShown = rows;
  }
  var unitShown = [];
  function exportUnits() {
    E.exportList('Export units', 'units.csv', [['Unit', function (u) { return u.id; }], ['Project', function (u) { return u.project; }], ['Tower', function (u) { return u.tower; }], ['Kind', function (u) { return u.kind; }], ['Bedrooms', function (u) { return u.beds; }], ['Floor', function (u) { return u.floor; }], ['Carpet area', function (u) { return u.carpet + ' ' + u.carpetU; }], ['Built-up area', function (u) { return u.built + ' ' + u.builtU; }], ['Listed for', function (u) { return u.listing; }], ['Price or rent in rupees', function (u) { return u.listing === 'rent' ? u.rent : Math.round(u.price * 100000); }, true], ['Status', function (u) { return ST[u.st][0]; }], ['Buyer', function (u) { return u.buyer; }]], unitShown, units.slice());
  }
  function openUnit(id) { E.current = id; E.go('unit'); changed(); }
  E.openUnit = openUnit;
  if (lv) E.wire(lv, {
    click: function (a, t) {
      var u = byId[t.dataset.id];
      if (a === 'u-new') unitForm(null);
      else if (a === 'u-import') importStart('');
      else if (a === 'u-export') exportUnits();
      else if (a === 'u-hold') holdSettings();
      else if (a === 'see-all') E.setSee(true);
      else if (a === 'open') openUnit(t.dataset.id);
      else if (a === 'hold') holdForm(u);
      else if (a === 'extend') extend(u);
      else if (a === 'release') release(u);
      else if (a === 'edit') unitForm(u);
    },
    input: function (el) { if (el.name === 'q') { f.q = el.value; drawList(); } },
    change: function (el) { if (el.name in f) { f[el.name] = el.value; setTimeout(drawList, 0); } }
  });

  /* ---------- the grid on the inventory page (in prototype.html) ---------- */
  var iv = d.getElementById('v-inventory'), show = 'All statuses', listing = 'all', picked = 'A-1204', gproj = 'Skyline Towers', gtower = 'Tower A', drawBar = function () {};
  if (iv && grid) {
    /* a fresh grid of our own, so the older handlers no longer write sample text over it */
    var fresh = d.createElement('div'); fresh.className = 'units'; fresh.id = 'units'; fresh.setAttribute('role', 'group'); grid.replaceWith(fresh); grid = fresh;
  }
  function towersIn(p) { return units.filter(function (u) { return u.project === p; }).map(function (u) { return u.tower; }).filter(function (t, i, a) { return a.indexOf(t) === i; }).sort(); }
  function inGrid() {
    return units.filter(function (u) { return u.project === gproj && u.tower === gtower; })
      .sort(function (a, b) { return (b.floor - a.floor) || a.id.localeCompare(b.id, 'en', { numeric: true }); });
  }
  function paintGrid() {
    if (!grid || !iv) return;
    var towers = towersIn(gproj); if (towers.indexOf(gtower) < 0) gtower = towers[0] || 'No tower';
    var list = inGrid(), villa = list.length && !list.some(function (u) { return u.floor; }), rows = [];
    if (!byId[picked] || list.indexOf(byId[picked]) < 0) picked = list.length ? (list.filter(function (u) { return u.st === 'a'; })[0] || list[0]).id : '';
    list.forEach(function (u, i) {
      var key = villa ? Math.floor(i / 8) : u.floor, last = rows[rows.length - 1];
      if (!last || last.key !== key) rows.push({ key: key, units: [u] }); else last.units.push(u);
    });
    var n = {};
    grid.innerHTML = rows.map(function (r, ri) {
      return '<div class="floor"><span>' + (villa ? 'Row ' + (ri + 1) : 'Floor ' + r.key) + '</span>' + r.units.map(function (u) {
        n[u.st] = (n[u.st] || 0) + 1;
        var off = (show !== 'All statuses' && ST[u.st][0] !== show) || (listing !== 'all' && u.listing !== listing);
        return '<button type="button" class="unit' + CLS[u.st] + (off ? ' e-dim' : '') + '" data-id="' + esc(u.id) + '" data-st="' + u.st + '"' + (u.id === picked ? ' aria-pressed="true"' : '') + ' aria-label="Unit ' + esc(u.id) + ', ' + ST[u.st][0] + (u.listing === 'rent' ? ', for rent' : '') + '">' + esc(u.id.replace(/^(A-|B-|L-|T-|C-)/, '').replace('Villa ', 'V')) + '</button>';
      }).join('') + '</div>';
    }).join('') || '<div class="state">' + ico('building') + '<b>No units in this project yet</b><p>Add a unit, or import a file.</p></div>';
    grid.setAttribute('aria-label', 'Units in ' + gproj + (gtower === 'No tower' ? '' : ', ' + gtower));
    var head = $('.split .card-head h3', iv); if (head) head.textContent = gtower === 'No tower' ? (villa ? 'Villas' : 'Units') : gtower;
    var sub = $('.app-bar .muted', iv); if (sub) sub.textContent = gproj + (gtower === 'No tower' ? '' : ', ' + gtower) + '. ' + (n.a || 0) + ' of ' + list.length + ' units available.';
    drawBar(); paintCard();
  }
  function paintCard() {
    var u = byId[picked], card = d.getElementById('unit-card'); if (!card) return;
    card.hidden = !u; if (!u) return;
    var tag = d.getElementById('unit-status'); tag.textContent = ST[u.st][0]; tag.className = 'tag' + (ST[u.st][1] ? ' tag--' + ST[u.st][1] : '');
    d.getElementById('unit-no').textContent = u.id; d.getElementById('unit-floor').textContent = u.floor || 'Ground'; d.getElementById('unit-price').textContent = priceText(u);
    var dds = $$('.facts dd', card); if (dds[0]) dds[0].textContent = u.beds + ' BHK, ' + u.facing.toLowerCase() + ' facing' + (u.listing === 'rent' ? ', for rent' : ''); if (dds[1]) dds[1].textContent = u.built.toLocaleString('en-IN') + ' ' + u.builtU;
    var hold = d.getElementById('unit-hold'), book = d.getElementById('unit-book');
    hold.hidden = u.st !== 'a'; hold.disabled = false; hold.textContent = 'Hold for ' + cfg.holdDays + (cfg.holdDays === 1 ? ' day' : ' days'); book.disabled = !(u.st === 'a' || u.st === 'h') || u.listing === 'rent';
    var x = $('.e-hold', card);
    x.innerHTML = u.st === 'h' ? E.holdBanner(u) + '<div class="row t-gap">' + E.btn('extend', 'Extend', 'clock') + E.btn('release', 'Release', 'x') + '</div>' : u.buyer ? '<p class="muted">' + esc(u.buyer) + '</p>' : '';
    var note = $('.note', card); if (note) note.textContent = 'A hold keeps the unit for one buyer. It warns you, then frees itself after ' + cfg.holdDays + (cfg.holdDays === 1 ? ' day.' : ' days.');
  }
  if (iv && grid) {
    var row = $('.app-bar .row', iv);
    row.insertAdjacentHTML('beforeend', '<a class="btn" href="#parking">' + ico('building') + 'Parking</a><button type="button" class="btn" data-x="import" data-perm="import">' + ico('upload') + 'Import</button><button type="button" class="btn" data-x="add" data-perm="stock">' + ico('plus') + 'Add unit</button>');
    row.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (!b) return; e.stopPropagation(); if (b.dataset.x === 'add') unitForm(null); else importStart(''); });
    var head = $('.split .card-head .row', iv);
    head.insertAdjacentHTML('beforeend', E.tag('Reserved', 'violet') + E.tag('Rented', 'teal') + E.tag('Blocked', 'red'));
    var bar = d.createElement('div'); bar.className = 'row row--between e-gridbar';
    drawBar = function () {
      var towers = towersIn(gproj);
      E.paint(bar, E.sel('show', ['All statuses'].concat(Object.keys(ST).map(function (k) { return ST[k][0]; })), show, 'Show status') + (towers.length > 1 ? E.seg('tower', towers.map(function (t) { return [t, t === 'No tower' ? 'Villas' : t]; }), gtower, 'Tower') : '') + E.seg('listing', [['all', 'Sale and rent'], ['sale', 'Sale'], ['rent', 'Rent']], listing, 'Sale or rent'));
    };
    grid.parentNode.parentNode.insertBefore(bar, grid.parentNode);
    E.wire(bar, {
      click: function (a, t) { if (a === 'listing') { listing = t.dataset.id; paintGrid(); } else if (a === 'tower') { gtower = t.dataset.id; paintGrid(); } },
      change: function (el) { if (el.name === 'show') { show = el.value; setTimeout(paintGrid, 0); } }
    });
    /* my own hold button, so the old 24 hour one is gone */
    var old = d.getElementById('unit-hold'), mine = old.cloneNode(true); old.replaceWith(mine);
    mine.addEventListener('click', function (e) { e.stopPropagation(); holdForm(byId[picked]); });
    /* Book for a lead opens a booking form: value, amounts and a booking number */
    var oldBook = d.getElementById('unit-book'), mineBook = oldBook.cloneNode(true); oldBook.replaceWith(mineBook);
    mineBook.addEventListener('click', function (e) { e.stopPropagation(); E.book(picked); });
    var formLink = $('#unit-card a[href="#newbooking"]', iv); if (formLink) formLink.addEventListener('click', function () { E.prefill = picked; });
    var holdBox = d.createElement('div'); holdBox.className = 'e-hold'; $('#unit-card .facts', iv).after(holdBox);
    E.wire(holdBox, { click: function (a) { if (a === 'extend') extend(byId[picked]); else release(byId[picked]); } });
    grid.addEventListener('click', function (e) { var b = e.target.closest('.unit'); if (b) { picked = b.dataset.id; paintGrid(); var again = $('[data-id="' + picked + '"]', grid); if (again) again.focus(); } });
    var link = $('#unit-card a[href="#unit"]', iv); if (link) link.addEventListener('click', function () { E.current = picked; setTimeout(changed, 0); });
    var proj = d.getElementById('inv-proj');
    if (proj) proj.addEventListener('change', function (e) { e.stopPropagation(); gproj = proj.value; gtower = ''; picked = ''; show = 'All statuses'; listing = 'all'; paintGrid(); say('Showing ' + gproj + '.'); });
  }

  /* ---------- parking ---------- */
  var slots = [];
  (function () { for (var i = 1; i <= 24; i++) slots.push({ no: 'P-' + ('0' + i).slice(-2), status: 'free', unit: '' }); [[1, 'A-1403'], [2, 'A-1102'], [3, 'B-0601'], [5, 'A-1401'], [6, 'A-1203'], [9, 'A-1302'], [10, 'A-1402']].forEach(function (x) { slots[x[0] - 1].status = 'assigned'; slots[x[0] - 1].unit = x[1]; }); slots[11].status = 'blocked'; slots[12].status = 'blocked'; }());
  var pv = d.getElementById('v-parking'), pr = d.getElementById('e-parking'), pf = 'all';
  function drawParking() {
    if (!pr) return;
    var n = function (s) { return slots.filter(function (p) { return p.status === s; }).length; };
    var list = slots.filter(function (p) { return pf === 'all' || p.status === pf; });
    E.paint(pr, '<div class="card stack gap-md"><div class="row row--between">' + E.seg('pf', [['all', 'All ' + slots.length], ['free', 'Free ' + n('free')], ['assigned', 'Assigned ' + n('assigned')], ['blocked', 'Blocked ' + n('blocked')]], pf, 'Show slots') + E.tag('Skyline Towers', 'line') + '</div>' +
      '<div class="e-slots">' + list.map(function (p) { return '<button type="button" class="e-park e-park--' + p.status + '" data-act="slot" data-id="' + p.no + '"><b>' + p.no + '</b><span>' + (p.status === 'assigned' ? esc(p.unit) : p.status === 'free' ? 'Free' : 'Blocked') + '</span></button>'; }).join('') + '</div>' + (list.length ? '' : '<p class="muted">No slots here.</p>') + '<p class="note">A slot belongs to one unit at most. It is freed when the unit is deleted.</p></div>');
  }
  function slotBox(p) {
    var free = units.filter(function (u) { return u.project === 'Skyline Towers' && !slots.some(function (s) { return s.unit === u.id; }); }).map(function (u) { return u.id; }).sort();
    var body = p.status === 'assigned' ? '<p>Assigned to <b>' + esc(p.unit) + '</b>.</p>' : p.status === 'blocked' ? '<p>Blocked. It cannot be assigned until it is opened again.</p>' : E.field('Assign to unit', E.sel('unit', ['Choose a unit'].concat(free), 'Choose a unit', 'Unit') + E.err('unit'));
    var foot = p.status === 'free' ? E.btn('block', 'Block slot', 'lock') + E.ok('Assign') : p.status === 'assigned' ? E.close + E.btn('free', 'Free the slot', 'x', 'btn--primary') : E.close + E.btn('free', 'Open the slot', 'check', 'btn--primary');
    box.show('Slot ' + p.no, body, foot, {
      click: function (a) { if (a === 'block') { p.status = 'blocked'; p.unit = ''; say(p.no + ' blocked.'); } else if (a === 'free') { p.status = 'free'; p.unit = ''; say(p.no + ' is free.'); } box.close(); drawParking(); },
      submit: function (f) { if (p.status !== 'free') return; var u = E.val(f, 'unit'); if (E.bad(f, 'unit', u === 'Choose a unit' ? 'Choose a unit.' : '')) return; p.status = 'assigned'; p.unit = u; box.close(); drawParking(); say(p.no + ' assigned to ' + u + '.'); }
    });
  }
  if (pv) E.wire(pv, {
    click: function (a, t) {
      if (a === 'pf') { pf = t.dataset.id; drawParking(); }
      else if (a === 'slot') slotBox(slots.filter(function (p) { return p.no === t.dataset.id; })[0]);
      else if (a === 'pk-add') box.show('Add slots', E.field('How many', E.input('n', 5, 'How many slots', ' type="number" min="1" max="200"') + E.err('n')), E.close + E.ok('Add slots'), {
        submit: function (f) { var k = +E.val(f, 'n'); if (E.bad(f, 'n', k >= 1 && k <= 200 ? '' : 'Enter a number from 1 to 200.')) return; for (var i = 0; i < k; i++) slots.push({ no: 'P-' + ('0' + (slots.length + 1)).slice(-2), status: 'free', unit: '' }); box.close(); drawParking(); say(k + ' slots added.'); }
      });
    }
  });

  E.onUnits(function () { drawList(); paintGrid(); drawParking(); });
  E.drawUnits = function () { drawList(); paintGrid(); drawParking(); };
})();

/* ================= price list and documents, one set for each project ================= */
(function () {
  'use strict';
  var E = window.vbEstate; if (!E || !E.units) return;
  var d = document, U = E.U, $ = E.$, $$ = E.$$, esc = E.esc, ico = E.ico, say = E.say;
  var rs = function (n) { return '₹' + Number(n).toLocaleString('en-IN'); };
  var num = function (s) { var t = String(s).replace(/[,\s₹]/g, ''); return /^\d+$/.test(t) ? +t : NaN; };

  /* ---------- price list ---------- */
  function R(type, beds, facing, size, rate, rise) { return { type: type, beds: beds, facing: facing, size: size, rate: rate, rise: rise }; }
  function C(parking, club, maint, offer) { return { parking: parking, club: club, maint: maint, offer: offer }; }
  var LISTS = {
    'Skyline Towers': { since: '1 December 2026', riseName: 'Floor rise', note: 'Floor rise is added for every floor above floor 5.',
      rows: [R('2 BHK, west', 2, 'West', 1180, 5600, 20), R('3 BHK, north', 3, 'North', 1620, 5700, 25), R('3 BHK, east', 3, 'East', 1650, 5800, 25), R('4 BHK, east', 4, 'East', 2240, 6100, 30)],
      charges: C(350000, 291250, '₹3 per sq ft, 24 months', '₹1,50,000 off until 31 Dec'),
      changes: [['3 BHK east went from ₹5,700 to ₹5,800', '1 Dec 2026, by Ravi Kumar'], ['Early-booking offer added', '15 Nov 2026, by Ravi Kumar'], ['Floor rise for 4 BHK set to ₹30', '1 Oct 2026, by Sneha N.']] },
    'Green Meadows': { since: '1 October 2026', riseName: 'Corner extra', note: 'Corner extra is added per sq ft for corner villas.',
      rows: [R('Villa, 3 BHK', 3, '', 2600, 7100, 250), R('Villa, 4 BHK', 4, '', 3200, 7500, 250)],
      charges: C(0, 350000, '₹4 per sq ft, 24 months', 'No offer running'),
      changes: [['3 BHK villas went from ₹6,900 to ₹7,100', '1 Oct 2026, by Ravi Kumar']] },
    'Lake Vista': { since: '15 November 2026', riseName: 'Floor rise', note: 'Floor rise is added for every floor above floor 3.',
      rows: [R('2 BHK', 2, '', 1150, 5900, 20), R('3 BHK', 3, '', 1420, 6000, 25)],
      charges: C(250000, 180000, '₹3 per sq ft, 24 months', '₹75,000 off until 31 Jan'),
      changes: [['Launch prices set', '15 Nov 2026, by Ravi Kumar']] }
  };
  var proot = d.getElementById('b-pl-root'), pv = d.getElementById('v-pricelist'), pcur = 'Skyline Towers', cbox;
  function startsAt(r, c) { return (r.size * r.rate + c.parking + c.club) / 100000; }
  function available(project, r) { return E.units.filter(function (u) { return u.project === project && u.st === 'a' && u.beds === r.beds && (!r.facing || u.facing === r.facing); }).length; }
  function money(i, key, value, label) { return '<div class="input-group"><span class="addon">₹</span><input class="input" name="' + key + i + '" aria-label="' + esc(label) + '" inputmode="numeric" value="' + value.toLocaleString('en-IN') + '"' + (E.can('stock') ? '' : ' readonly') + '></div>'; }
  function drawPrices() {
    if (!proot) return;
    var p = LISTS[pcur];
    var sub = $('.app-bar .muted', pv);
    if (sub) sub.textContent = pcur + (p ? ', in use since ' + p.since : ', no price list yet');
    if (!p) { proot.innerHTML = '<div class="card state">' + ico('rupee') + '<b>No price list for ' + esc(pcur) + ' yet</b><p>Add the home types of this project first.</p></div>'; return; }
    var c = p.charges;
    E.paint(proot, '<div class="split"><form class="card card--pad0" novalidate><div class="toolbar"><h3 class="t-h2">Rates by home type</h3><div class="end"><span class="tag tag--line">Per sq ft</span></div></div>' +
      E.table(['Home type', '#Size', 'Base rate', p.riseName, '#Starts at', '#Available'], p.rows.map(function (r, i) {
        return '<tr><td class="pin">' + r.type + '</td><td class="num">' + r.size.toLocaleString('en-IN') + ' sq ft</td><td>' + money(i, 'rate', r.rate, 'Base rate for ' + r.type) + '</td><td>' + money(i, 'rise', r.rise, p.riseName + ' for ' + r.type) + '</td><td class="num">' + E.money(startsAt(r, c)) + '</td><td class="num">' + available(pcur, r) + '</td></tr>';
      })) + '<div class="table-foot"><span>' + p.note + ' Starts at includes parking and club charges.</span></div><p class="help--error e-pad" data-err="rates"></p><button type="submit" hidden>Save prices</button></form>' +
      '<div class="stack"><div class="card stack gap-md"><div class="card-head"><h3>Other charges</h3></div><dl class="facts"><dt>Covered parking</dt><dd>' + (c.parking ? rs(c.parking) + ' a slot' : 'Included') + '</dd><dt>Club and amenities</dt><dd>' + rs(c.club) + '</dd><dt>Maintenance deposit</dt><dd>' + esc(c.maint) + '</dd><dt>Offer</dt><dd>' + esc(c.offer) + '</dd></dl>' +
      E.btn('pl-charges', 'Edit charges', 'edit', '', ' data-perm="stock"') + '</div><div class="card"><div class="card-head"><h3>Changes</h3></div><ol class="feed">' + p.changes.map(function (x) { return '<li><span class="feed-ico">' + ico('rupee') + '</span><div><b>' + esc(x[0]) + '</b><time>' + esc(x[1]) + '</time></div></li>'; }).join('') + '</ol></div></div></div>');
  }
  function savePrices() {
    var p = LISTS[pcur]; if (!p) return say('There is no price list to save for ' + pcur + '.');
    if (!E.can('stock')) return say('Your role cannot change prices.');
    var f = $('form', proot), next = [], bad = false;
    p.rows.forEach(function (r, i) {
      var rate = $('[name="rate' + i + '"]', f), rise = $('[name="rise' + i + '"]', f), a = num(rate.value), b = num(rise.value);
      [[rate, a >= 1000 && a <= 100000], [rise, b >= 0 && b <= 5000]].forEach(function (x) { if (x[1]) x[0].removeAttribute('aria-invalid'); else { x[0].setAttribute('aria-invalid', 'true'); bad = true; } });
      next.push([a, b]);
    });
    $('[data-err="rates"]', f).textContent = bad ? 'Check the marked boxes. Base rate is ₹1,000 to ₹1,00,000. ' + p.riseName + ' is ₹0 to ₹5,000.' : '';
    if (bad) return;
    var made = [];
    p.rows.forEach(function (r, i) {
      if (next[i][0] !== r.rate) made.push(r.type + ' went from ' + rs(r.rate) + ' to ' + rs(next[i][0]));
      if (next[i][1] !== r.rise) made.push(p.riseName + ' for ' + r.type + ' went from ' + rs(r.rise) + ' to ' + rs(next[i][1]));
      r.rate = next[i][0]; r.rise = next[i][1];
    });
    if (!made.length) return say('Nothing changed. Edit a rate, then save.');
    p.since = '13 December 2026';
    made.forEach(function (t) { p.changes.unshift([t, '13 Dec 2026, by Ravi Kumar']); });
    drawPrices(); say('Prices saved for ' + pcur + '. New cost sheets use them.');
  }
  function editCharges() {
    var p = LISTS[pcur], c = p.charges; if (!cbox) cbox = E.modal('e-charges');
    cbox.show('Other charges, ' + pcur, '<div class="form-grid">' + E.field('Parking, a slot, ₹', E.input('parking', c.parking.toLocaleString('en-IN'), 'Parking charge', ' inputmode="numeric"') + E.err('parking'), 'Enter 0 if parking is included.') + E.field('Club and amenities, ₹', E.input('club', c.club.toLocaleString('en-IN'), 'Club charge', ' inputmode="numeric"') + E.err('club')) + '</div>' +
      E.field('Maintenance deposit', E.input('maint', c.maint, 'Maintenance deposit') + E.err('maint')) + E.field('Offer', E.input('offer', c.offer, 'Offer')), E.close + E.ok('Save charges'), {
        submit: function (f) {
          var a = num(E.val(f, 'parking')), b = num(E.val(f, 'club')), m = E.val(f, 'maint');
          if (E.bad(f, 'parking', a >= 0 ? '' : 'Enter the amount in rupees.')) return;
          if (E.bad(f, 'club', b >= 0 ? '' : 'Enter the amount in rupees.')) return;
          if (E.bad(f, 'maint', m ? '' : 'Say how the deposit is worked out.')) return;
          c.parking = a; c.club = b; c.maint = m; c.offer = E.val(f, 'offer') || 'No offer running';
          p.since = '13 December 2026'; p.changes.unshift(['Other charges changed', '13 Dec 2026, by Ravi Kumar']); cbox.close(); drawPrices(); say('Charges saved.');
        }
      });
  }
  if (proot) {
    var psel = d.getElementById('b-pl-proj');
    if (psel) psel.addEventListener('change', function (e) { e.stopPropagation(); pcur = psel.value; drawPrices(); });
    E.wire(pv, { click: function (a, t) { if (a === 'pl-save') savePrices(); else if (a === 'pl-charges') editCharges(); else if (a === 'pl-share') U.copy('https://files.velbee.example/prices/' + pcur.toLowerCase().replace(/\s+/g, '-')); else if (a === 'see-all') E.setSee(true); }, submit: function () { savePrices(); } });
  }

  /* ---------- documents ---------- */
  var TYPES = ['Brochure', 'Floor plan', 'Agreement', 'Approval'];
  function F(name, type, size, shared, when) { return { name: name, type: type, size: size, shared: shared, when: when }; }
  var FILES = {
    'Skyline Towers': [F('Skyline brochure.pdf', 'Brochure', '8.2 MB', 214, '2 Dec, Ravi Kumar'), F('Floor plans, 2 BHK.pdf', 'Floor plan', '2.4 MB', 58, '14 Nov, Sneha N.'), F('Floor plans, 3 BHK.pdf', 'Floor plan', '3.1 MB', 96, '14 Nov, Sneha N.'), F('Master plan.pdf', 'Floor plan', '5.6 MB', 41, '20 Aug, Ravi Kumar'), F('Agreement for sale, draft.pdf', 'Agreement', '640 KB', 12, '1 Dec, Ravi Kumar'), F('Booking form.pdf', 'Agreement', '210 KB', 31, '1 Oct, Ravi Kumar'), F('RERA certificate.pdf', 'Approval', '420 KB', 77, '14 Aug, Ravi Kumar'), F('Building permission.pdf', 'Approval', '1.1 MB', 23, '14 Aug, Ravi Kumar')],
    'Green Meadows': [F('Green Meadows brochure.pdf', 'Brochure', '6.4 MB', 88, '4 Oct, Ravi Kumar'), F('Villa plans.pdf', 'Floor plan', '4.0 MB', 35, '4 Oct, Sneha N.'), F('Occupancy certificate.pdf', 'Approval', '380 KB', 19, '2 Oct, Ravi Kumar')],
    'Lake Vista': [F('Lake Vista brochure.pdf', 'Brochure', '5.1 MB', 47, '15 Nov, Sneha N.'), F('Floor plans, Tower 1.pdf', 'Floor plan', '2.8 MB', 22, '15 Nov, Sneha N.')]
  };
  var droot = d.getElementById('b-doc-root'), dv = d.getElementById('v-documents'), dcur = 'Skyline Towers', df = { q: '', type: 'All' }, dbox, picked = null;
  E.docsFor = function (p) { return FILES[p] || []; };
  function mb(s) { return parseFloat(s) / (/KB/.test(s) ? 1024 : 1); }
  function sizeText(bytes) { return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB'; }
  function docRows() { return FILES[dcur] || []; }
  function drawDocs() {
    if (!droot) return;
    var all = docRows(), rows = all.filter(function (x) { return (df.type === 'All' || x.type === df.type) && (!df.q || x.name.toLowerCase().indexOf(df.q.toLowerCase()) >= 0); });
    var sub = $('.app-bar .muted', dv); if (sub) sub.textContent = dcur + ', ' + all.length + (all.length === 1 ? ' file' : ' files') + ' your team can share';
    E.paint(droot, '<div class="split"><div class="card card--pad0"><div class="toolbar">' + E.search('q', df.q, 'Search files') +
      [['All', 'All'], ['Brochure', 'Brochures'], ['Floor plan', 'Floor plans'], ['Agreement', 'Agreements'], ['Approval', 'Approvals']].map(function (x) { return '<button type="button" class="chip" data-act="doc-type" data-id="' + x[0] + '" aria-pressed="' + (df.type === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      E.table(['File', 'Type', '#Size', '#Shared', 'Updated', '~Actions'], rows.map(function (x) {
        var i = all.indexOf(x);
        return '<tr data-row="' + i + '"><td class="pin"><b>' + esc(x.name) + '</b></td><td>' + (x.checking ? E.tag('Checking the file', 'amber') : E.tag(x.type, x.type === 'Approval' ? 'green' : 'line')) + '</td><td class="num">' + x.size + '</td><td class="num">' + x.shared + '</td><td>' + esc(x.when) + '</td><td><div class="row e-acts">' +
          (x.checking ? '' : E.btn('doc-share', 'Share', 'send', '', ' data-id="' + i + '"') + E.iconBtn('doc-get', i, 'download', 'Download ' + x.name) + E.iconBtn('doc-del', i, 'trash', 'Delete ' + x.name)) + '</div></td></tr>';
      }), all.length ? 'No file matches. Clear the search or pick another type.' : 'No files yet. Upload the brochure first.') +
      '<div class="table-foot"><span>Showing ' + rows.length + ' of ' + all.length + ' files</span><span>' + (all.reduce(function (n, x) { return n + mb(x.size); }, 0)).toFixed(1) + ' MB used</span></div></div>' +
      '<div class="stack"><div class="card stack gap-md"><div class="card-head"><h3>Add a file</h3></div><button type="button" class="drop" data-act="doc-up">' + ico('upload') + '<span><b>Drop a PDF or picture here</b> or choose a file</span><span class="xs">PDF, PNG or JPG, up to 25 MB</span></button></div>' +
      '<div class="card card--lime stack"><b>Shared files show on the lead</b><p>When a buyer opens a file you shared, it is noted in their activity.</p></div></div></div>');
  }
  function uploadForm(file, problem) {
    picked = file || null;
    if (!dbox) dbox = E.modal('e-upload');
    var guess = !file ? 'Brochure' : /plan/i.test(file.name) ? 'Floor plan' : /agreement|form/i.test(file.name) ? 'Agreement' : /rera|permission|certificate|approv/i.test(file.name) ? 'Approval' : 'Brochure';
    dbox.show('Upload a file', '<button type="button" class="drop" data-act="up-pick">' + ico('upload') + '<span>' + (file ? '<b>' + esc(file.name) + '</b>, ' + sizeText(file.size) + '. Choose another' : '<b>Choose a file</b> or drop it here') + '</span><span class="xs">PDF, PNG or JPG, up to 25 MB</span></button><p class="help--error" data-err="file">' + (problem || '') + '</p>' +
      '<div class="form-grid">' + E.field('Project', E.sel('proj', E.PROJECTS, dcur, 'Project')) + E.field('File type', E.sel('type', TYPES, guess, 'File type')) + '</div>' +
      E.field('Name shown to buyers', E.input('name', file ? file.name : '', 'Name shown to buyers') + E.err('name')), E.close + E.ok('Upload file'), {
        click: function (a) { if (a === 'up-pick') E.pick('application/pdf,image/png,image/jpeg', choose); },
        submit: function (f) {
          if (!picked) { $('[data-err="file"]', f).textContent = 'Choose a file first.'; return; }
          var name = E.val(f, 'name'), proj = E.val(f, 'proj'), list = FILES[proj] || (FILES[proj] = []);
          if (E.bad(f, 'name', !name ? 'Give the file a name.' : list.some(function (x) { return x.name.toLowerCase() === name.toLowerCase(); }) ? 'This project has a file with that name.' : '')) return;
          var item = F(name, E.val(f, 'type'), sizeText(picked.size), 0, '13 Dec, Ravi Kumar'); item.file = picked; item.checking = true; list.unshift(item);
          dcur = proj; df = { q: '', type: 'All' }; dbox.close(); setSelect(); drawDocs();
          setTimeout(function () { item.checking = false; drawDocs(); say(name + ' is ready to share.'); }, 1200);
        }
      });
  }
  function choose(file) {
    var bad = !/^(application\/pdf|image\/png|image\/jpeg)$/.test(file.type) ? 'Choose a PDF, PNG or JPG file.' : file.size > 25 * 1048576 ? 'This file is larger than 25 MB. Choose a smaller one.' : '';
    uploadForm(bad ? null : file, bad);
  }
  function setSelect() { var s = d.getElementById('b-doc-proj'); if (s && s.value !== dcur) { s.value = dcur; s.dispatchEvent(new Event('change')); } }
  E.showDocs = function (p) { dcur = p; df = { q: '', type: 'All' }; setSelect(); drawDocs(); };
  if (droot) {
    var dsel = d.getElementById('b-doc-proj');
    if (dsel) dsel.addEventListener('change', function (e) { e.stopPropagation(); if (dcur === dsel.value) return; dcur = dsel.value; df = { q: '', type: 'All' }; drawDocs(); });
    E.wire(dv, {
      click: function (a, t) {
        var x = docRows()[+t.dataset.id];
        if (a === 'doc-type') { df.type = t.dataset.id; drawDocs(); }
        else if (a === 'doc-up') { if (t.classList.contains('drop')) E.pick('application/pdf,image/png,image/jpeg', choose); else uploadForm(); }
        else if (a === 'doc-share') { x.shared++; drawDocs(); U.copy('https://files.velbee.example/s/' + x.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')); }
        else if (a === 'doc-get') { if (x.file) { E.download(x.name, x.file, x.file.type); say(x.name + ' downloaded.'); } else window.vbFile.pdf(x.name.replace(/\.\w+$/, ''), x.name.replace(/\.\w+$/, ''), ['Project: ' + dcur, 'Type: ' + x.type, ' ', 'Sample file in the VelBEE prototype.']); }
        else if (a === 'doc-del') U.ask('Delete ' + x.name + '?', 'Links you shared stop working. This cannot be undone.', 'Delete file', function () { docRows().splice(docRows().indexOf(x), 1); drawDocs(); say(x.name + ' deleted.'); });
      },
      input: function (el) { if (el.name === 'q') { df.q = el.value; drawDocs(); } }
    });
    dv.addEventListener('dragover', function (e) { if (e.target.closest('.drop')) e.preventDefault(); });
    dv.addEventListener('drop', function (e) { if (!e.target.closest('.drop')) return; e.preventDefault(); var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) choose(f); });
  }
  d.addEventListener('vb:role', function () { drawPrices(); drawDocs(); });
  E.onUnits(drawPrices); E.onSee(function () { drawPrices(); drawDocs(); });
  drawPrices(); drawDocs();
})();

/* ================= projects, one unit, bookings, report cards, portal listings ================= */
(function () {
  'use strict';
  var E = window.vbEstate; if (!E || !E.units) return;
  var d = document, U = E.U, $ = E.$, $$ = E.$$, esc = E.esc, ico = E.ico, say = E.say;
  var TYPES = ['Residential', 'Commercial', 'Mixed', 'Plotted', 'Other'], PST = ['Upcoming', 'Active', 'Completed', 'On hold', 'Archived'];
  var PTONE = { Upcoming: 'amber', Active: 'green', Completed: 'blue', 'On hold': 'violet', Archived: '' };
  var AMEN = ['Clubhouse', 'Swimming pool', 'Gym', 'Children’s play area', 'Jogging track', 'Power backup', 'Covered parking', '24 hour security', 'Rainwater harvesting', 'Lift', 'Solar lights'];
  var units = E.units, ST = E.ST;

  /* ---------- projects ---------- */
  function P(o) { return Object.assign({ type: 'Residential', status: 'Active', city: 'Hyderabad', locality: '', x: 50, y: 50, lat: '17.4401', lng: '78.3489', launch: 'March 2025', possession: 'March 2028', rera: '', amenities: [], towers: [], desc: '', photos: [], plans: [], docs: [] }, o); }
  function tw(n, floors, per) { return { n: n, floors: floors, per: per }; }
  var projects = [
    P({ name: 'Skyline Towers', locality: 'Gachibowli', x: 58, y: 42, rera: 'P0240000XXXX (sample)', amenities: AMEN.slice(0, 9), towers: [tw('Tower A', 14, 8), tw('Tower B', 15, 6)], desc: '2, 3 and 4 BHK homes in two towers on 4.2 acres, a short drive from the financial district.', photos: [{ name: 'Front view' }, { name: 'Clubhouse' }, { name: 'Sample flat' }], plans: [{ name: '3 BHK floor plan' }] }),
    P({ name: 'Green Meadows', type: 'Plotted', locality: 'Kondapur', x: 36, y: 55, lat: '17.4698', lng: '78.3578', launch: 'June 2023', possession: 'October 2025', rera: 'P0240000XXXX (sample)', amenities: ['Clubhouse', 'Jogging track', '24 hour security'], towers: [tw('Tower B', 12, 4)], desc: '64 homes, villas of 3 and 4 BHK and flats in Tower B, ready to move in.', photos: [{ name: 'Villa street' }] }),
    P({ name: 'Lake Vista', status: 'Upcoming', locality: 'Narsingi', x: 70, y: 68, lat: '17.3893', lng: '78.3571', launch: 'January 2027', possession: 'December 2028', rera: '', amenities: ['Gym', 'Power backup'], towers: [tw('Tower 1', 13, 12)], desc: '' })
  ];
  var cur = 'Skyline Towers';
  function proj(n) { return projects.filter(function (p) { return p.name === n; })[0]; }
  E.projectsData = projects;
  E.towersOf = function (n) { var p = proj(n); var list = p ? p.towers.map(function (t) { return t.n; }) : []; if (!list.length || units.some(function (u) { return u.project === n && u.tower === 'No tower'; })) list.push('No tower'); return list; };
  E.addTowers = function (n, names) { var p = proj(n); names.forEach(function (t) { if (!p.towers.some(function (x) { return x.n === t; })) p.towers.push(tw(t, 1, 1)); }); };
  function count(p, st) { return units.filter(function (u) { return u.project === p.name && (!st || u.st === st); }).length; }
  var TOTALS = { 'Skyline Towers': [58, 192, '₹72 L to ₹1.62 Cr'], 'Green Meadows': [21, 64, '₹1.05 Cr to ₹2.60 Cr'], 'Lake Vista': [52, 156, '₹68 L to ₹98 L'] };
  E.projectTotals = TOTALS;
  function totals(p) { return TOTALS[p.name] || [count(p, 'a'), count(p), count(p) ? 'As listed on the units' : 'Not set']; }

  /* ---------- pictures and files ---------- */
  function upload(list, kind, after) {
    E.pick('image/png,image/jpeg,image/webp,application/pdf', function (f) {
      var bad = window.vbBadFile(f, 'png|jpe?g|webp|pdf', 9, 'a PNG, JPG or PDF');
      if (bad) return say(bad);
      var item = { name: f.name, state: 'checking' }; list.push(item); after();
      setTimeout(function () {
        var ok = /^image\/(png|jpeg|webp)$/.test(f.type);
        item.state = ok ? '' : 'file'; if (ok) item.url = URL.createObjectURL(f);
        after(); say(ok ? kind + ' added.' : 'Kept as a file. Only checked pictures are shown on the page.');
      }, 900);
    });
  }
  function gallery(list, act, kind) {
    return '<div class="e-gallery">' + list.map(function (x, i) {
      return '<figure>' + (x.url ? '<img src="' + x.url + '" alt="' + esc(x.name) + '">' : x.state === 'file' ? '<div class="e-filebox">' + ico('file') + '<span>No preview</span></div>' : E.art(x.state === 'checking' ? 'Checking the file' : 'Drawing', act === 'fp')) +
        '<figcaption><span>' + esc(x.name) + '</span>' + E.iconBtn(act + '-del', i, 'trash', 'Remove ' + x.name) + '</figcaption></figure>';
    }).join('') + '<button type="button" class="drop" data-act="' + act + '" data-perm="stock">' + ico('upload') + '<span><b>Add ' + kind + '</b></span><span class="xs">PNG, JPG or PDF, up to 9 MB</span></button></div>' +
      (list.some(function (x) { return !x.url; }) ? '<p class="note">Drawings stand in until real ' + (act === 'fp' ? 'floor plans' : 'photos') + ' are added.</p>' : '');
  }

  /* ---------- writing a description ---------- */
  var ai = E.modal('e-desc');
  function describe(title, text, use) {
    ai.show('Suggested description', '<p class="muted">Written from the facts on ' + esc(title) + '. Check it and edit it before you use it.</p><div class="field"><textarea class="textarea" name="t" rows="6" aria-label="Description">' + esc(text) + '</textarea></div>',
      '<button type="button" class="btn" data-close>Discard</button>' + E.ok('Use this text'), { submit: function (f) { use(E.val(f, 't')); ai.close(); say('Description saved.'); } });
  }

  /* ---------- add or edit a project ---------- */
  var pform = E.modal('e-project-dlg', 'wide');
  var MONTHS = E.MONTHS, YEARS = ['2023', '2024', '2025', '2026', '2027', '2028', '2029', '2030', '2031'];
  function when(label, key, value) { var p = value.split(' '); return E.field(label, '<div class="e-pair">' + E.sel(key + 'm', MONTHS, p[0], label + ', month') + E.sel(key + 'y', YEARS, p[1], label + ', year') + '</div>' + (key === 'p' ? E.err('pm') : '')); }
  function projectForm(p) {
    var v = p || P({ name: '', status: 'Upcoming', launch: 'January 2027', possession: 'December 2029' }), x = v.x, y = v.y;
    pform.show(p ? 'Edit ' + p.name : 'Add a project', '<div class="form-grid">' +
      E.field('Name', E.input('n', v.name, 'Project name') + E.err('n')) + E.field('Type', E.sel('type', TYPES, v.type, 'Type')) + E.field('Status', E.sel('status', PST, v.status, 'Status')) + E.field('RERA number', E.input('rera', v.rera, 'RERA number', ' placeholder="Leave empty if applied for"')) +
      when('Launch', 'l', v.launch) + when('Possession', 'p', v.possession) + E.field('Locality', E.input('loc', v.locality, 'Locality') + E.err('loc')) + E.field('City', E.input('city', v.city, 'City')) +
      '<div class="field wide"><span class="label">Map point</span>' + E.map(x, y, v.locality || 'Pin', true) + '<span class="help">Click the map to place the pin. It is used to match buyers by area and for the map link.</span></div>' +
      E.field('Latitude', E.input('lat', v.lat, 'Latitude') + E.err('lat')) + E.field('Longitude', E.input('lng', v.lng, 'Longitude') + E.err('lng')) +
      '<div class="field wide"><span class="label">Amenities</span><div class="row">' + AMEN.map(function (a) { return '<label class="check"><input type="checkbox" name="am" value="' + esc(a) + '"' + (v.amenities.indexOf(a) >= 0 ? ' checked' : '') + '>' + a + '</label>'; }).join('') + '</div></div>' +
      '<div class="field wide"><span class="label">Description</span><textarea class="textarea" name="desc" rows="3" aria-label="Description">' + esc(v.desc) + '</textarea></div></div>',
      E.close + E.ok(p ? 'Save project' : 'Add project'), {
        click: function (a, t, e) {
          if (a !== 'map-pin') return;
          var r = t.getBoundingClientRect(); if (!e.clientX) return;
          place(Math.round((e.clientX - r.left) / r.width * 100), Math.round((e.clientY - r.top) / r.height * 100));
        },
        submit: function (f) {
          var name = E.val(f, 'n');
          if (E.bad(f, 'n', !name ? 'Enter the project name.' : projects.some(function (q) { return q !== p && q.name.toLowerCase() === name.toLowerCase(); }) ? 'A project has this name.' : '')) return;
          if (E.bad(f, 'loc', E.val(f, 'loc') ? '' : 'Enter the locality.')) return;
          if (E.bad(f, 'lat', Math.abs(+E.val(f, 'lat')) <= 90 ? '' : 'Latitude is between -90 and 90.')) return;
          if (E.bad(f, 'lng', Math.abs(+E.val(f, 'lng')) <= 180 ? '' : 'Longitude is between -180 and 180.')) return;
          var lm = MONTHS.indexOf(E.val(f, 'lm')) + 12 * +E.val(f, 'ly'), pm = MONTHS.indexOf(E.val(f, 'pm')) + 12 * +E.val(f, 'py');
          if (pm < lm) { $('[data-err="pm"]', f).textContent = 'Possession cannot be before launch.'; return; }
          var data = { name: name, type: E.val(f, 'type'), status: E.val(f, 'status'), rera: E.val(f, 'rera'), launch: E.val(f, 'lm') + ' ' + E.val(f, 'ly'), possession: E.val(f, 'pm') + ' ' + E.val(f, 'py'), locality: E.val(f, 'loc'), city: E.val(f, 'city'), x: x, y: y, lat: E.val(f, 'lat'), lng: E.val(f, 'lng'), desc: E.val(f, 'desc'), amenities: $$('[name="am"]:checked', f).map(function (c) { return c.value; }) };
          if (p) { units.forEach(function (u) { if (u.project === p.name) u.project = name; }); Object.assign(p, data); }
          else { projects.push(P(data)); E.PROJECTS.push(name); }
          cur = name; pform.close(); drawProjects(); drawProject(); if (!p) E.go('project'); say(p ? 'Project saved.' : 'Project added. Add its towers and units next.');
        }
      });
    var map = $('.e-map', pform.el);
    function place(nx, ny) {
      x = Math.max(4, Math.min(96, nx)); y = Math.max(8, Math.min(96, ny));
      var pin = $('.e-pin', map); pin.style.left = x + '%'; pin.style.top = y + '%';
      $('[name="lat"]', pform.el).value = (17.50 - y * 0.0013).toFixed(4); $('[name="lng"]', pform.el).value = (78.30 + x * 0.0012).toFixed(4);
    }
    map.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
      if (k) { e.preventDefault(); place(x + k[0], y + k[1]); }
    });
  }

  /* ---------- read a brochure ---------- */
  var bro = E.modal('e-brochure', 'wide');
  var FOUND = [['T-0101', 'Tower 1', '2 BHK', 1180, 74], ['T-0102', 'Tower 1', '3 BHK', 1540, 96], ['T-0103', 'Tower 1', '3 BHK', 1620, 102], ['T-0201', 'Tower 1', '2 BHK', 1180, 75], ['T-0202', 'Tower 1', '3 BHK', 1540, 97]];
  function brochure(problem) {
    bro.show('Read a brochure or price sheet', (problem ? '<div class="alert alert--red" role="alert">' + ico('alert') + '<div>' + esc(problem) + '</div></div>' : '') + '<div class="drop">' + ico('upload') + '<span><b>Choose a PDF or picture</b> of the brochure or price sheet, up to 25 MB</span><div class="row">' + E.btn('choose', 'Choose file', 'upload', 'btn--primary') + E.btn('sample', 'Use a sample brochure', '') + '</div></div><p class="note">The project and units are filled in for you to check. Nothing is added until you press Create.</p>', E.close, {
      click: function (a) {
        if (a === 'sample') broReview('sample-brochure.pdf');
        else if (a === 'choose') E.pick('application/pdf,image/*', function (f) { var bad = window.vbBadFile(f, 'pdf|png|jpe?g|webp|heic', 25, 'a PDF or picture'); if (bad) return brochure(bad); broReview(f.name); });
      }
    });
  }
  function broReview(file) {
    bro.show('Check what was read', '<p class="muted">From ' + esc(file) + '. Sample result: the prototype does not read the file. Correct anything that is wrong.</p><div class="form-grid">' + E.field('Project name', E.input('n', 'Palm Grove', 'Project name') + E.err('n')) + E.field('Locality', E.input('loc', 'Kokapet', 'Locality')) + E.field('Possession', E.input('pos', 'June 2029', 'Possession')) + E.field('RERA number', E.input('rera', 'P0240000XXXX (sample)', 'RERA number')) + '</div>' +
      E.table(['Add', 'Unit', 'Tower', 'Type', '#Built-up', '#Price'], FOUND.map(function (u, i) { return '<tr><td><input type="checkbox" name="u" value="' + i + '" checked aria-label="Add ' + u[0] + '"></td><td><b>' + u[0] + '</b></td><td>' + u[1] + '</td><td>' + u[2] + '</td><td class="num">' + u[3].toLocaleString('en-IN') + ' sq ft</td><td class="num">' + (E.see ? E.money(u[4]) : 'Hidden') + '</td></tr>'; })),
      E.close + E.ok('Create project and units'), {
        submit: function (f) {
          var name = E.val(f, 'n');
          if (E.bad(f, 'n', !name ? 'Enter the project name.' : proj(name) ? 'A project has this name. Change it.' : '')) return;
          var pos = E.val(f, 'pos');
          projects.push(P({ name: name, status: 'Upcoming', locality: E.val(f, 'loc'), launch: 'January 2027', possession: /^\w+ \d{4}$/.test(pos) ? pos : 'June 2029', rera: E.val(f, 'rera'), towers: [tw('Tower 1', 2, 3)] })); E.PROJECTS.push(name);
          var picked = $$('[name="u"]:checked', f);
          picked.forEach(function (c) { var u = FOUND[c.value]; if (!E.unit(u[0])) { E.units.push({ id: u[0], project: name, tower: u[1], kind: 'Flat', floor: +u[0].slice(2, 4), beds: +u[2][0], carpet: Math.round(u[3] * 0.7), carpetU: 'sq ft', built: u[3], builtU: 'sq ft', listing: 'sale', price: u[4], rent: 0, facing: 'East', st: 'a', buyer: '', hold: null }); } });
          cur = name; bro.close(); E.unitsChanged(); drawProjects(); drawProject(); E.go('project'); say(name + ' created with ' + picked.length + ' units.');
        }
      });
  }

  /* ---------- projects page ---------- */
  var pv = d.getElementById('v-projects'), pr = d.getElementById('e-projects'), pfilter = 'All statuses';
  var SLOW = [['B-1504', '4 BHK, 120 days unsold', 'Rahul Verma', 'Asked for 4 BHK and has ₹1.6 Cr budget'], ['A-1204', '3 BHK, 96 days unsold', 'Sana Joshi', 'Wants 3 BHK in Gachibowli'], ['A-1008', '2 BHK for rent, 60 days', 'Amit Mehta', 'Asked about ready to move homes']];
  function drawProjects() {
    if (!pr) return;
    var list = projects.filter(function (p) { return pfilter === 'All statuses' || p.status === pfilter; });
    var sub = $('[data-sub]', pv); if (sub) sub.textContent = projects.length + ' projects';
    E.paint(pr, '<div class="row">' + E.sel('pstatus', ['All statuses'].concat(PST), pfilter, 'Project status') + '</div><div class="grid-3 t-gap">' + list.map(function (p) {
      var t = totals(p);
      return '<div class="card prop">' + (p.photos.filter(function (x) { return x.url; }).length ? '<img class="e-cover" src="' + p.photos.filter(function (x) { return x.url; })[0].url + '" alt="' + esc(p.name) + '">' : E.art(p.name, p.type === 'Plotted' ? false : false)) + '<div class="row row--between"><h4>' + esc(p.name) + '</h4>' + E.tag(p.status, PTONE[p.status]) + '</div><p class="muted">' + esc(p.locality + ', ' + p.city + '. ' + p.type) + '.</p><dl class="facts"><dt>Available</dt><dd>' + t[0] + ' of ' + t[1] + ' units</dd><dt>Price</dt><dd>' + (E.see ? t[2] : 'Hidden') + '</dd><dt>Possession</dt><dd>' + esc(p.possession) + '</dd><dt>RERA</dt><dd>' + esc(p.rera || 'Applied for') + '</dd></dl><div class="row">' + E.btn('pj-open', 'Open project', '', 'btn--primary', ' data-id="' + esc(p.name) + '"') + E.btn('pj-units', 'See units', '', '', ' data-id="' + esc(p.name) + '"') + E.iconBtn('pj-edit', p.name, 'edit', 'Edit ' + p.name) + '</div></div>';
    }).join('') + '</div>' + (list.length ? '' : '<div class="card state">' + ico('building') + '<b>No project has this status</b><p>Choose another status, or add a project.</p></div>') +
      '<div class="card card--pad0 t-gap" data-ai="suggest"><div class="toolbar"><h3 class="t-h2">Slow-moving stock</h3><div class="end">' + E.tag('Suggested by AI', 'line') + '</div></div>' + E.table(['Unit', 'Why it is here', 'Who may want it', 'Reason', '~Actions'], SLOW.map(function (s, i) {
        return '<tr data-act="pj-unit" data-id="' + s[0] + '"><td class="pin"><b>' + s[0] + '</b></td><td>' + s[1] + '</td><td>' + E.person(s[2]) + '</td><td>' + (E.see ? s[3] : s[3].replace(/₹[\d.]+ (Cr|L)/, 'the')) + '</td><td>' + E.btn('pj-draft', 'Draft a message', 'send', '', ' data-id="' + i + '"') + '</td></tr>';
      })) + '</div>');
  }
  var draftBox = E.modal('e-draft');
  function draftMsg(s) {
    draftBox.show('Message to ' + s[2], '<div class="field"><textarea class="textarea" name="m" rows="4" aria-label="Message">Hello ' + esc(s[2].split(' ')[0]) + ', a home that fits what you asked for is open: ' + esc(s[0]) + ', ' + esc(s[1].split(',')[0]) + '. Would you like to see it this week?</textarea>' + E.err('m') + '</div><p class="note">A draft. No price or discount is promised. You send it.</p>', '<button type="button" class="btn" data-close>Discard</button>' + E.ok('Send'), {
      submit: function (f) { if (E.bad(f, 'm', E.val(f, 'm') ? '' : 'Type a message first.')) return; draftBox.close(); say('Message added to the chat with ' + s[2] + '. Nothing is sent in the prototype.'); }
    });
  }
  if (pv) E.wire(pv, {
    click: function (a, t) {
      var id = t.dataset.id;
      if (a === 'pj-new') projectForm(null);
      else if (a === 'pj-read') brochure();
      else if (a === 'pj-open') { cur = id; drawProject(); E.go('project'); }
      else if (a === 'pj-units') { var s = d.querySelector('#e-unitlist [name="project"]'); E.go('unitlist'); if (s) { s.value = id; s.dispatchEvent(new Event('change', { bubbles: true })); } }
      else if (a === 'pj-edit') projectForm(proj(id));
      else if (a === 'pj-unit') E.openUnit(id);
      else if (a === 'pj-draft') draftMsg(SLOW[id]);
    },
    change: function (el) { if (el.name === 'pstatus') { pfilter = el.value; setTimeout(drawProjects, 0); } }
  });

  /* ---------- one project ---------- */
  var one = d.getElementById('v-project'), oner = d.getElementById('e-project');
  function drawProject() {
    if (!oner) return;
    var p = proj(cur) || projects[0], t = totals(p);
    $('[data-h]', one).textContent = p.name; $('[data-crumb]', one).textContent = p.name; one.setAttribute('aria-label', p.name);
    $('[data-sub]', one).textContent = p.type + ' in ' + p.locality + ', ' + p.city;
    $('[data-actions]', one).innerHTML = E.btn('pj-edit', 'Edit project', 'edit') + E.btn('pj-copy', 'Copy link', 'copy') + '<a class="btn" href="#pricelist">' + ico('rupee') + 'Price list</a><a class="btn btn--primary" href="#unitlist">' + ico('building') + 'See units</a>';
    var towers = p.towers.map(function (x, i) {
      var all = units.filter(function (u) { return u.project === p.name && u.tower === x.n; }), free = all.filter(function (u) { return u.st === 'a'; }).length;
      return '<li><span class="tile tile--brand">' + ico('building') + '</span><div class="grow"><b>' + esc(x.n) + '</b><span>' + x.floors + ' floors, ' + x.per + ' on each. ' + all.length + ' units listed, ' + free + ' available</span></div>' + E.iconBtn('tw-edit', i, 'edit', 'Edit ' + x.n) + E.iconBtn('tw-del', i, 'trash', 'Delete ' + x.n) + '</li>';
    }).join('');
    E.paint(oner, E.seeBar() + '<div class="split"><div class="stack">' +
      E.card('Photos', gallery(p.photos, 'ph', 'photo')) + E.card('Floor plans', gallery(p.plans, 'fp', 'floor plan')) +
      E.card('Towers', (towers ? '<ul class="rows">' + towers + '</ul>' : '<p class="muted">No towers. Villas and plots do not need one.</p>'), E.btn('tw-add', 'Add tower', 'plus')) +
      E.card('Description', p.desc ? '<p>' + esc(p.desc) + '</p>' : '<p class="muted">No description yet.</p>', E.btn('pj-desc', 'Suggest a description', 'bolt', '', ' data-ai="suggest" data-perm="stock"')) +
      E.card('Amenities', p.amenities.length ? '<div class="row">' + p.amenities.map(function (a) { return E.tag(a, 'line'); }).join('') + '</div>' : '<p class="muted">None added.</p>', E.btn('pj-edit', 'Edit', 'edit')) +
      E.card('Documents', '<ul class="rows">' + ((E.docsFor ? E.docsFor(p.name) : []).slice(0, 3).map(function (x) { return '<li><span class="tile tile--brand">' + ico('file') + '</span><div class="grow"><b>' + esc(x.name) + '</b><span>' + x.size + '</span></div>' + E.iconBtn('pj-share', x.name, 'send', 'Share ' + x.name) + '</li>'; }).join('') || '<li><div class="grow muted">No files yet.</div></li>') + '</ul>', '<a class="btn" href="#documents" data-act="pj-docs">See all</a>') +
      '</div><div class="stack">' +
      E.card('About', '<dl class="facts"><dt>Type</dt><dd>' + p.type + '</dd><dt>Status</dt><dd>' + E.tag(p.status, PTONE[p.status]) + '</dd><dt>Launch</dt><dd>' + esc(p.launch) + '</dd><dt>Possession</dt><dd>' + esc(p.possession) + '</dd><dt>Units</dt><dd>' + t[0] + ' of ' + t[1] + ' available</dd><dt>Price</dt><dd>' + (E.see ? t[2] : 'Hidden') + '</dd><dt>RERA</dt><dd>' + esc(p.rera || 'Applied for') + '</dd></dl>') +
      E.card('Location', E.map(p.x, p.y, p.locality, false) + '<p class="muted">' + esc(p.locality + ', ' + p.city) + '<br>' + esc(p.lat + ', ' + p.lng) + '</p><div class="row">' + E.btn('pj-map', 'Copy map link', 'copy') + E.btn('pj-edit', 'Move pin', 'pin') + '</div>') +
      (p.name === 'Skyline Towers' ? E.card('This month', '<dl class="facts"><dt>New leads</dt><dd>212</dd><dt>Site visits</dt><dd>58</dd><dt>Bookings</dt><dd>' + monthLine(p.name) + '</dd><dt>On hold now</dt><dd>' + count(p, 'h') + ' units</dd></dl><a class="btn" href="#bookings">See bookings</a>') : '') + '</div></div>');
  }
  /* December bookings of a project, from the booking records */
  function monthLine(name) {
    var k = (E.bookings || []).filter(function (b) { return b.project === name && b.status !== 'Cancelled' && b.status !== 'Negotiation' && /Dec 2026/.test(b.date); }), sum = k.reduce(function (a, b) { return a + b.value; }, 0);
    return k.length + (k.length === 1 ? ' unit' : ' units') + (E.see && k.length ? ', ' + E.money(sum) : '');
  }
  var tbox = E.modal('e-tower', 'sm');
  function towerForm(p, i) {
    var x = i < 0 ? tw('', 10, 4) : p.towers[i];
    tbox.show(i < 0 ? 'Add tower' : 'Edit ' + x.n, E.field('Name', E.input('n', x.n, 'Tower name') + E.err('n')) + '<div class="form-grid">' + E.field('Floors', E.input('floors', x.floors, 'Floors', ' type="number" min="1"') + E.err('floors')) + E.field('Units on a floor', E.input('per', x.per, 'Units on a floor', ' type="number" min="1"')) + '</div>', E.close + E.ok(i < 0 ? 'Add tower' : 'Save tower'), {
      submit: function (f) {
        var n = E.val(f, 'n');
        if (E.bad(f, 'n', !n ? 'Name the tower.' : p.towers.some(function (q, j) { return j !== i && q.n.toLowerCase() === n.toLowerCase(); }) ? 'This project has a tower with that name.' : '')) return;
        if (E.bad(f, 'floors', +E.val(f, 'floors') >= 1 ? '' : 'Enter 1 or more.')) return;
        if (i >= 0) units.forEach(function (u) { if (u.project === p.name && u.tower === x.n) u.tower = n; });
        var t = tw(n, +E.val(f, 'floors'), +E.val(f, 'per') || 1); if (i < 0) p.towers.push(t); else p.towers[i] = t;
        tbox.close(); E.unitsChanged(); say(i < 0 ? 'Tower added.' : 'Tower saved.');
      }
    });
  }
  if (one) E.wire(one, {
    click: function (a, t) {
      var p = proj(cur), i = +t.dataset.id;
      if (a === 'pj-edit') projectForm(p);
      else if (a === 'see-all') E.setSee(true);
      else if (a === 'pj-copy') say('The project link was copied.');
      else if (a === 'pj-docs') { E.showDocs(p.name); E.go('documents'); }
      else if (a === 'pj-map') U.copy('https://maps.example/?q=' + p.lat + ',' + p.lng);
      else if (a === 'pj-share') say('The link to ' + t.dataset.id + ' was copied.');
      else if (a === 'ph') upload(p.photos, 'Photo', drawProject);
      else if (a === 'fp') upload(p.plans, 'Floor plan', drawProject);
      else if (a === 'ph-del') { p.photos.splice(i, 1); drawProject(); say('Photo removed.'); }
      else if (a === 'fp-del') { p.plans.splice(i, 1); drawProject(); say('Floor plan removed.'); }
      else if (a === 'tw-add') towerForm(p, -1);
      else if (a === 'tw-edit') towerForm(p, i);
      else if (a === 'tw-del') {
        var x = p.towers[i], has = units.filter(function (u) { return u.project === p.name && u.tower === x.n; }).length;
        if (has) return say(x.n + ' has ' + has + ' units. Move or delete them first.');
        U.ask('Delete ' + x.n + '?', 'The tower has no units.', 'Delete tower', function () { p.towers.splice(i, 1); drawProject(); say('Tower deleted.'); });
      }
      else if (a === 'pj-desc') describe(p.name, p.name + ' is a ' + p.type.toLowerCase() + ' project in ' + p.locality + ', ' + p.city + '. ' + (p.amenities.length ? 'It has ' + p.amenities.slice(0, 4).join(', ').toLowerCase() + '. ' : '') + 'Possession is planned for ' + p.possession + '.', function (text) { p.desc = text; drawProject(); });
    }
  });

  /* ---------- one unit: interest and offers ---------- */
  var INTEREST = ['Interested', 'Shortlisted', 'Visited', 'Rejected', 'Booked'];
  var interests = { 'A-1204': [{ name: 'Priya Sharma', st: 'Interested', budget: 110 }, { name: 'Arjun Reddy', st: 'Shortlisted', budget: 102 }], 'B-1101': [{ name: 'Meera Rao', st: 'Shortlisted', budget: 120 }], 'A-1403': [{ name: 'Meera Rao', st: 'Booked', budget: 110 }], 'Villa 14': [{ name: 'Rahul Verma', st: 'Visited', budget: 240 }], 'B-0902': [{ name: 'Arjun Reddy', st: 'Visited', budget: 102 }] };
  var offers = { 'A-1204': [{ name: 'Priya Sharma', amount: 101, by: 'Customer', st: 'Countered', when: '10 Dec' }, { name: 'Priya Sharma', amount: 104, by: 'Business', st: 'Open', when: '11 Dec' }] };
  E.interests = interests;
  E.setInterest = function (unit, name, st) {
    var list = interests[unit] || (interests[unit] = []), x = list.filter(function (i) { return i.name === name; })[0];
    if (x) x.st = st; else list.push({ name: name, st: st, budget: 0 });
    drawUnit();
  };
  var uv = d.getElementById('v-unit'), ur = d.getElementById('e-unit');
  E.current = 'A-1204';
  var pics = {};
  function price(u) {
    var park = 3.5, club = 2.9125, rise = Math.max(0, u.floor - 5) * u.built * 25 / 100000, base = u.price - park - club - rise;
    return [['Base price', u.built.toLocaleString('en-IN') + ' sq ft', base], ['Floor rise', 'Floor ' + u.floor, rise], ['Covered parking', '1 slot', park], ['Club and amenities', 'One time', club]];
  }
  var OTONE = { Open: 'amber', Accepted: 'green', Rejected: 'red', Countered: 'violet', Withdrawn: '' };
  function drawUnit() {
    if (!ur) return;
    var u = E.unit(E.current) || E.unit('A-1204') || units[0]; E.current = u.id;
    var p = pics[u.id] || (pics[u.id] = { photos: [], plans: [{ name: (u.beds || '') + ' BHK floor plan' }] });
    var want = interests[u.id] || [], off = offers[u.id] || [];
    var label = u.id + ', ' + (u.beds ? u.beds + ' BHK' : u.kind);
    $('[data-h]', uv).textContent = label; $('[data-crumb]', uv).textContent = u.id; uv.setAttribute('aria-label', 'Unit ' + u.id);
    var crumb = $('.crumbs a[href="#project"]', uv); if (crumb) crumb.textContent = u.project;
    $('[data-sub]', uv).textContent = u.project + ', ' + u.tower + ', floor ' + u.floor;
    $('[data-actions]', uv).innerHTML = E.btn('u-edit', 'Edit unit', 'edit') + (u.st === 'a' ? E.btn('u-hold', 'Hold', 'clock') : '') + (u.st === 'h' ? E.btn('u-extend', 'Extend', 'clock') + E.btn('u-release', 'Release', 'x') : '') +
      (E.see && u.listing === 'sale' ? '<a class="btn" href="#costsheet">' + ico('file') + 'Cost sheet</a>' : '') + ((u.st === 'a' || u.st === 'h') && u.listing === 'sale' ? '<a class="btn btn--primary" href="#newbooking" data-act="u-bookform">' + ico('check') + 'Book</a>' : '') + E.btn('u-del', 'Delete', 'trash', 'btn--danger');
    var priceCard = !E.see ? '' : u.listing === 'rent' ? E.card('Rent', '<dl class="facts"><dt>Rent a month</dt><dd>₹' + u.rent.toLocaleString('en-IN') + '</dd><dt>Deposit</dt><dd>2 months</dd></dl>') :
      '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">Price</h3><div class="end">' + E.tag('Price list of 1 Dec', 'line') + '</div></div>' + E.table(['Item', 'How it is worked out', '#Amount'], price(u).map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="num">' + E.full(r[2]) + '</td></tr>'; }).concat(['<tr><td><b>Price before taxes</b></td><td></td><td class="num"><b>' + E.full(u.price) + '</b></td></tr>'])) + '</div>';
    var hist = (u.log || []).concat(u.id === 'A-1204' ? [['Hold ended, unit is available', '10 Dec, 6:00 pm, freed by itself'], ['Held for Arjun Reddy by Sneha N.', '8 Dec, 6:00 pm, for 2 days'], ['Price changed from ₹1.03 Cr to ₹1.05 Cr', '1 Dec, new price list']] : [['Unit added', '14 Aug 2026, by Ravi Kumar']]);
    if (!E.see) hist = hist.filter(function (h) { return h[0].indexOf('₹') < 0; });
    E.paint(ur, E.seeBar() + E.holdBanner(u) + '<div class="split split--3 t-gap"><div class="stack">' +
      E.card(E.tag(ST[u.st][0], ST[u.st][1]), '<dl class="facts"><dt>Kind</dt><dd>' + u.kind + (u.beds ? ', ' + u.beds + ' bedrooms' : '') + '</dd><dt>Carpet</dt><dd>' + u.carpet.toLocaleString('en-IN') + ' ' + u.carpetU + '</dd><dt>Built-up</dt><dd>' + u.built.toLocaleString('en-IN') + ' ' + u.builtU + '</dd><dt>Listed for</dt><dd>' + (u.listing === 'rent' ? 'Rent' : 'Sale') + '</dd><dt>Price</dt><dd>' + E.priceText(u) + '</dd><dt>Facing</dt><dd>' + u.facing + '</dd>' + (u.buyer ? '<dt>Buyer</dt><dd>' + esc(u.buyer) + '</dd>' : '') + '</dl>') +
      E.card('Floor plan', gallery(p.plans, 'fp', 'floor plan')) + E.card('Photos', gallery(p.photos, 'ph', 'photo')) + '</div>' +
      '<div class="stack">' + priceCard +
      E.card('Offers', off.length ? '<ul class="rows e-offers">' + off.map(function (o, i) {
        return '<li><div class="grow"><b>' + (E.see ? E.money(o.amount) : 'Amount hidden') + '</b><span>Round ' + (i + 1) + ', from the ' + o.by.toLowerCase() + (o.by === 'Business' ? ' to ' : ': ') + esc(o.name) + ', ' + o.when + '</span></div>' + E.tag(o.st, OTONE[o.st]) +
          (o.st === 'Open' ? '<div class="row e-tight">' + E.btn('of-set', 'Accept', '', '', ' data-id="' + i + '|Accepted"') + E.btn('of-counter', 'Counter', '', '', ' data-id="' + i + '"') + E.btn('of-set', o.by === 'Business' ? 'Withdraw' : 'Reject', '', 'btn--ghost', ' data-id="' + i + '|' + (o.by === 'Business' ? 'Withdrawn' : 'Rejected') + '"') + '</div>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="muted">No offers yet.</p>', E.see ? E.btn('of-add', 'Add offer', 'plus') : '') +
      E.card('Description', u.desc ? '<p>' + esc(u.desc) + '</p>' : '<p class="muted">No description yet.</p>', E.btn('u-desc', 'Suggest a description', 'bolt', '', ' data-ai="suggest"')) +
      E.card('History', '<ol class="feed">' + hist.map(function (h) { return '<li><span class="feed-ico">' + ico('clock') + '</span><div><b>' + esc(h[0]) + '</b><time>' + esc(h[1]) + '</time></div></li>'; }).join('') + '</ol>') + '</div>' +
      '<div class="stack">' + E.card('Interested buyers', (want.length ? '<ul class="rows e-want">' + want.map(function (w, i) {
        return '<li>' + E.person(w.name, w.budget && E.see ? 'Budget ' + E.money(w.budget) : '') + E.sel('int' + i, INTEREST, w.st, 'Interest of ' + w.name) + '<button type="button" class="btn" data-go="lead" data-name="' + esc(w.name) + '">Open lead</button></li>';
      }).join('') + '</ul>' : '<p class="muted">Nobody yet.</p>') + '<div class="row">' + E.btn('in-add', 'Add buyer', 'plus') + '<a class="btn" href="#matching">' + ico('users') + 'Find buyers</a></div>', '<span class="count">' + want.length + '</span>') + '</div></div>');
  }
  var ubox = E.modal('e-offer', 'sm');
  function offerForm(u, counterOf) {
    var list = offers[u.id] || (offers[u.id] = []), o = counterOf >= 0 ? list[counterOf] : null;
    ubox.show(o ? 'Counter offer' : 'Add offer', (o ? '<p>' + esc(o.name) + ': ' + E.money(o.amount) + ' from the ' + o.by.toLowerCase() + '.</p>' : E.field('Buyer', E.sel('n', ['Priya Sharma', 'Arjun Reddy', 'Meera Rao', 'Sana Joshi', 'Rahul Verma'], 'Priya Sharma', 'Buyer')) + E.field('Offered by', E.sel('by', ['Customer', 'Business'], 'Customer', 'Offered by'))) +
      E.field('Amount, in rupees', E.input('a', '', 'Amount in rupees', ' type="number" min="1" placeholder="For example: 10200000"') + E.err('a')), E.close + E.ok(o ? 'Send counter' : 'Add offer'), {
        submit: function (f) {
          var a = +E.val(f, 'a'); if (E.bad(f, 'a', a >= 100000 ? '' : 'Enter the full amount in rupees, such as 10200000.')) return;
          if (o) { o.st = 'Countered'; list.push({ name: o.name, amount: a / 100000, by: o.by === 'Customer' ? 'Business' : 'Customer', st: 'Open', when: '13 Dec' }); }
          else list.push({ name: E.val(f, 'n'), amount: a / 100000, by: E.val(f, 'by'), st: 'Open', when: '13 Dec' });
          ubox.close(); drawUnit(); say(o ? 'Counter offer recorded. Tell the buyer when you are ready.' : 'Offer recorded.');
        }
      });
  }
  if (uv) E.wire(uv, {
    click: function (a, t) {
      var u = E.unit(E.current), p = pics[u.id], i = +t.dataset.id;
      if (a === 'see-all') E.setSee(true);
      else if (a === 'u-bookform') { E.prefill = u.id; E.go('newbooking'); }
      else if (a === 'u-edit') E.unitForm(u);
      else if (a === 'u-hold') E.hold(u);
      else if (a === 'u-extend') E.extend(u);
      else if (a === 'u-release') E.release(u);
      else if (a === 'u-del') E.deleteUnit(u, function () { E.current = 'A-1204'; E.go('unitlist'); });
      else if (a === 'ph') upload(p.photos, 'Photo', drawUnit);
      else if (a === 'fp') upload(p.plans, 'Floor plan', drawUnit);
      else if (a === 'ph-del') { p.photos.splice(i, 1); drawUnit(); say('Photo removed.'); }
      else if (a === 'fp-del') { p.plans.splice(i, 1); drawUnit(); say('Floor plan removed.'); }
      else if (a === 'of-add') offerForm(u, -1);
      else if (a === 'of-counter') offerForm(u, i);
      else if (a === 'of-set') { var x = t.dataset.id.split('|'), o = offers[u.id][+x[0]]; o.st = x[1]; drawUnit(); say('Offer ' + x[1].toLowerCase() + '.'); }
      else if (a === 'u-desc') describe(u.id, 'A ' + (u.beds ? u.beds + ' bedroom ' : '') + u.kind.toLowerCase() + ' on floor ' + u.floor + ' of ' + u.project + ', ' + u.facing.toLowerCase() + ' facing, with ' + u.carpet.toLocaleString('en-IN') + ' ' + u.carpetU + ' of carpet area.', function (text) { u.desc = text; drawUnit(); });
      else if (a === 'in-add') ubox.show('Add an interested buyer', E.field('Buyer', E.sel('n', ['Neha Kapoor', 'Sana Joshi', 'Amit Mehta', 'Rahul Verma', 'Priya Sharma', 'Meera Rao'], 'Neha Kapoor', 'Buyer') + E.err('n')) + E.field('Interest', E.sel('s', INTEREST, 'Interested', 'Interest')), E.close + E.ok('Add buyer'), {
        submit: function (f) { var n = E.val(f, 'n'); if (E.bad(f, 'n', (interests[u.id] || []).some(function (w) { return w.name === n; }) ? n + ' is already on this unit.' : '')) return; ubox.close(); E.setInterest(u.id, n, E.val(f, 's')); say(n + ' added.'); }
      });
    },
    change: function (el) { if (/^int\d/.test(el.name)) { var w = interests[E.current][el.name.slice(3)]; w.st = el.value; say(w.name + ': ' + el.value.toLowerCase() + '.'); } }
  });

  /* ---------- bookings ---------- */
  var BST = ['Negotiation', 'Reserved', 'Booked', 'Completed', 'Cancelled'], BTONE = { Negotiation: 'orange', Reserved: 'violet', Booked: 'blue', Completed: 'green', Cancelled: '' };
  var DOCS = ['Booking form', 'Receipt', 'Agreement', 'ID proof', 'Other'];
  var bookings = [];
  function B(no, buyer, unit, project, date, value, paid, due, status, ext, owner) {
    var b = { no: 'BK-' + ('000' + no).slice(-4), buyer: buyer, unit: unit, project: project, date: date, value: value, paid: paid, plan: 'Construction linked', status: status, ext: ext, owner: owner, reason: '', docs: [], approval: status === 'Negotiation' ? '' : 'approved', by: 'Ravi Kumar', discount: 0, events: [['Booking made, ' + unit, date + ', by ' + owner]] };
    Object.defineProperty(b, 'due', { get: function () { return nextDue(b); }, enumerable: true });
    bookings.push(b); return b;
  }
  /* ---------- payment schedule: stages add up to the agreed value, money paid fills them in order ---------- */
  function cents(l) { return Math.round(l * 100000); }
  function planStages(b) {
    if (b.stages) return b.stages;
    var on = E.fromField(b.date), at = function (n) { return E.addDays(on, n); }, token = b.token || 0;
    var list = token ? [['Booking amount', on, token]] : [], share = function (p) { return Math.round(cents(b.value) * p / 100) / 100000; };
    if (b.plan === 'Down payment') list.push(['90% within 45 days', at(45), share(90)], ['Possession', '2028-06', 0]);
    else if (b.plan === 'Flexi') list.push(['40% at agreement', at(15), share(40)], ['Possession', '2028-06', 0]);
    else list.push(['Agreement, 20%', at(15), share(20)], ['Foundation slab, 15%', '2027-03', share(15)], ['4th floor slab, 15%', '2027-06', share(15)], ['9th floor slab, 15%', '2027-09', share(15)], ['14th floor slab, 15%', '2027-12', share(15)], ['Possession', '2028-06', 0]);
    /* the last stage takes what is left, so the booking amount is never charged twice */
    var used = list.slice(0, -1).reduce(function (a, r) { return a + cents(r[2]); }, 0), last = list[list.length - 1];
    last[2] = Math.max(0, cents(b.value) - used) / 100000;
    return list;
  }
  function dateText(d_) { var p = d_.split('-'); return p.length === 3 ? +p[2] + ' ' + E.MON[p[1] - 1] + ' ' + p[0] : E.MON[p[1] - 1] + ' ' + p[0]; }
  function schedule(b) {
    if (b.status === 'Cancelled' || b.status === 'Negotiation') return [];
    var left = cents(b.paid), dueShown = false;
    return planStages(b).map(function (r) {
      var amt = cents(r[2]), got = Math.min(left, amt); left -= got;
      var late = r[1].length === 10 ? r[1] < E.TODAY : r[1] < E.TODAY.slice(0, 7);
      var state = got >= amt ? 'Paid' : late ? 'Overdue' : dueShown ? 'Later' : 'Due';
      if (state === 'Due') dueShown = true;
      return { stage: r[0], date: r[1], amount: r[2], got: got / 100000, left: (amt - got) / 100000, state: state };
    });
  }
  function nextDue(b) {
    var r = schedule(b).filter(function (x) { return x.state !== 'Paid'; })[0];
    if (!r) return 'Nothing due';
    var p = r.date.split('-'), sum = E.money(r.left);
    if (r.state === 'Overdue') return sum + ' was due ' + +p[2] + ' ' + E.MON[p[1] - 1];
    return p.length === 3 ? sum + ' on ' + +p[2] + ' ' + E.MON[p[1] - 1] + (p[0] === '2026' ? '' : ' ' + p[0]) : sum + ' in ' + E.MONTHS[p[1] - 1] + ' ' + p[0];
  }
  var STATE_TONE = { Paid: 'green', Overdue: 'red', Due: 'amber', Later: 'line' };
  E.scheduleHtml = function (b) {
    var rows = schedule(b);
    if (!rows.length) return '<p class="muted">' + (b.status === 'Cancelled' ? 'This booking is cancelled. Nothing is due.' : 'The payment schedule starts once the unit is reserved.') + '</p>';
    return '<p class="muted">' + esc(b.plan) + ' plan. ' + rows.length + ' stages, ' + E.full(b.value) + ' in all.</p>' +
      '<ul class="rows">' + rows.map(function (r) {
        return '<li><div class="grow"><b>' + esc(r.stage) + '</b><span>' + (r.state === 'Paid' ? 'Was due ' : 'Due ') + dateText(r.date) + (r.got && r.left ? ', ' + E.full(r.got) + ' paid' : '') + '</span></div><span class="money">' + E.full(r.amount) + '</span>' + E.tag(r.state, STATE_TONE[r.state]) + '</li>';
      }).join('') + '</ul>';
  };
  E.schedule = schedule;
  function overdue(b) { return schedule(b).some(function (x) { return x.state === 'Overdue'; }); }

  var meera = B(7, 'Meera Rao', 'A-1403', 'Skyline Towers', '12 Dec 2026', 109, 2, '₹21.8 L on 27 Dec', 'Booked', 'Part paid', 'Ravi Kumar');
  meera.docs = [{ type: 'Booking form', name: 'booking-form-signed.pdf' }, { type: 'ID proof', name: 'pan-meera.jpg' }, { type: 'Receipt', name: 'receipt-SD-2026-0412.pdf' }];
  meera.events = [['Receipt SD-2026-0412 added', '12 Dec 2026, by Ravi Kumar'], ['Token payment recorded', '12 Dec 2026, by Ravi Kumar'], ['Status changed from reserved to booked', '12 Dec 2026, by Ravi Kumar'], ['Booking made, A-1403', '11 Dec 2026, by Ravi Kumar']];
  B(6, 'Sana Joshi', 'B-0601', 'Skyline Towers', '28 Nov 2026', 72, 14.4, '₹21.6 L in March 2027', 'Booked', 'Part paid', 'Ravi Kumar');
  B(5, 'Vikram Nair', 'A-903', 'Skyline Towers', '14 Nov 2026', 101, 20.2, '₹10.1 L was due 5 Dec', 'Reserved', 'Payment overdue', 'Sneha N.');
  B(4, 'Divya Patel', 'Villa 22', 'Green Meadows', '2 Nov 2026', 210, 105, '₹42 L in January 2027', 'Booked', 'Part paid', 'Sanjay Rao');
  B(3, 'Imran Khan', 'B-1203', 'Skyline Towers', '19 Oct 2026', 106, 31.8, '₹10.6 L was due 9 Dec', 'Booked', 'Payment overdue', 'Sneha N.');
  B(2, 'Anand Rao', 'A-1005', 'Skyline Towers', '2 Sep 2026', 99, 0, 'Nothing due', 'Negotiation', 'Not paid', 'Sanjay Rao');
  B(1, 'Lakshmi S.', 'A-1102', 'Skyline Towers', '6 Jul 2026', 76, 76, 'Nothing due', 'Completed', 'Paid in full', 'Ravi Kumar');
  /* two bookings wait for a manager, the same two as in Sales control */
  var w1 = B(8, 'Suresh K.', 'L-705', 'Lake Vista', '12 Dec 2026', 72, 1, 'As per the payment plan', 'Reserved', 'Part paid', 'Sneha N.');
  w1.approval = 'waiting'; w1.discount = 1.5;
  var w2 = B(9, 'Anita Desai', 'Villa 14', 'Green Meadows', '13 Dec 2026', 224, 0, 'As per the payment plan', 'Reserved', 'Not paid', 'Sneha N.');
  w2.approval = 'waiting'; w2.discount = 6;
  B(10, 'Vikram Singh', 'B-1204', 'Green Meadows', '12 Dec 2026', 105, 5, '₹16 L on 27 Dec', 'Booked', 'Part paid', 'Ravi Kumar');
  bookings.sort(function (a, b) { return b.no.localeCompare(a.no); });
  /* what is already agreed with the earlier buyers; the rest follow their plan */
  var SEED = {
    'BK-0007': { token: 2 },
    'BK-0006': { stages: [['Booking amount', '2026-11-28', 2], ['Agreement, balance of 20%', '2026-12-05', 12.4], ['Foundation slab, 30%', '2027-03', 21.6], ['8th floor slab, 25%', '2027-09', 18], ['Possession, 25%', '2028-06', 18]] },
    'BK-0005': { stages: [['Booking amount', '2026-11-14', 2], ['Agreement, balance of 20%', '2026-11-20', 18.2], ['Foundation slab, 10%', '2026-12-05', 10.1], ['4th floor slab, 20%', '2027-03', 20.2], ['9th floor slab, 20%', '2027-09', 20.2], ['Possession, 30%', '2028-06', 30.3]] },
    'BK-0004': { stages: [['Booking amount', '2026-11-02', 5], ['Agreement, balance of 20%', '2026-11-16', 37], ['Plinth, 30%', '2026-12-01', 63], ['First floor slab, 20%', '2027-01', 42], ['Brickwork, 20%', '2027-07', 42], ['Possession, 10%', '2028-03', 21]] },
    'BK-0003': { stages: [['Booking amount', '2026-10-19', 2], ['Agreement, balance of 20%', '2026-11-03', 19.2], ['Plinth, 10%', '2026-11-20', 10.6], ['Foundation slab, 10%', '2026-12-09', 10.6], ['4th floor slab, 20%', '2027-03', 21.2], ['9th floor slab, 20%', '2027-09', 21.2], ['Possession, 20%', '2028-06', 21.2]] },
    'BK-0001': { plan: 'Down payment', stages: [['Booking amount', '2026-07-06', 2], ['90% within 45 days', '2026-08-20', 68.4], ['Possession', '2026-11-20', 5.6]] },
    'BK-0008': { token: 1 },
    'BK-0010': { stages: [['Booking amount', '2026-12-12', 5], ['Agreement, balance of 20%', '2026-12-27', 16], ['On handover, 80%', '2027-02', 84]] }
  };
  bookings.forEach(function (b) { Object.assign(b, SEED[b.no]); });
  [w1, w2].forEach(function (b) { var u = E.unit(b.unit); if (u) { u.st = 'r'; u.buyer = b.buyer; u.hold = null; } });
  var nextNo = 11, bcur = 'BK-0007';
  /* steps, in order. Approval sits between Reserved and Booked. */
  var STEPS = ['Negotiation', 'Reserved', 'Manager approval', 'Booked', 'Completed'];
  function live(b) { return b.status !== 'Cancelled'; }
  function statusTags(b) { return E.tag(b.approval === 'rejected' ? 'Rejected' : b.status, b.approval === 'rejected' ? 'red' : BTONE[b.status]) + (b.approval === 'waiting' && live(b) ? ' ' + E.tag('Needs approval', 'amber') : ''); }
  function approve(b) {
    if (!E.can('approve')) return say('Only a manager can approve a booking.');
    b.approval = 'approved'; b.by = 'Ravi Kumar'; event(b, 'Booking approved'); redraw(); say(b.no + ' approved. It can now be marked as booked.');
  }
  function reject(b, why) {
    b.approval = 'rejected'; b.status = 'Cancelled'; b.reason = why; event(b, 'Booking rejected. Reason: ' + why);
    var u = E.unit(b.unit); if (u) { u.st = 'a'; u.buyer = ''; u.hold = null; E.unitLog(u, 'Booking ' + b.no + ' rejected'); E.unitsChanged(); }
    redraw(); say(b.no + ' rejected. ' + b.unit + ' is available again.');
  }
  /* one place that makes a booking: the next number, the unit reserved, waiting for approval */
  function makeBooking(o) {
    var u = E.unit(o.unit);
    var b = B(nextNo++, o.buyer, o.unit, u ? u.project : o.project, o.date, o.value, o.paid, '', 'Reserved', o.paid ? 'Part paid' : 'Not paid', E.me());
    bookings.pop(); bookings.unshift(b); bcur = b.no; b.approval = 'waiting'; b.discount = o.discount || 0; b.plan = o.plan || 'Construction linked'; b.token = o.paid;
    b.events = [['Sent to a manager for approval', '13 Dec 2026, by ' + E.me()], ['Booking made, ' + o.unit, '13 Dec 2026, by ' + E.me()]];
    if (o.paid) b.events.unshift(['Booking amount of ' + E.full(o.paid) + ' recorded, ' + o.mode, '13 Dec 2026, by ' + E.me()]);
    if (u) { u.st = 'r'; u.buyer = o.buyer; u.hold = null; E.unitLog(u, 'Reserved, ' + b.no + ', waiting for approval'); }
    E.unitsChanged(); drawBooking(); drawBookings();
    return b;
  }
  E.bookings = bookings;
  E.openBooking = function (no) { bcur = no; drawBooking(); E.go('booking'); };
  function liveFor(unit) { return bookings.filter(function (b) { return b.unit === unit && live(b); })[0]; }
  function rupees(s) { var t = String(s).replace(/[,\s₹]/g, ''); return /^\d+(\.\d+)?$/.test(t) ? +t : t === '' ? 0 : NaN; }
  var BUYERS = ['Priya Sharma', 'Arjun Reddy', 'Meera Rao', 'Sana Joshi', 'Rahul Verma', 'Neha Kapoor', 'Amit Mehta', 'Suresh K.'];

  var PLANS = ['Construction linked', 'Down payment', 'Flexi'];
  /* ---------- quick booking, from the unit panel ---------- */
  var qbox = E.modal('e-book');
  E.book = function (id) {
    var u = E.unit(id); if (!u) return;
    var has = liveFor(id);
    if (has) return qbox.show(id + ' is already booked', '<p>' + esc(has.no) + ' is for ' + esc(has.buyer) + '. A unit has one booking at a time.</p>', '<button type="button" class="btn" data-close>Close</button><button type="submit" class="btn btn--primary">Open booking</button>', { submit: function () { qbox.close(); bcur = has.no; drawBooking(); E.go('booking'); } });
    var buyer = u.buyer && BUYERS.indexOf(u.buyer) >= 0 ? u.buyer : 'Priya Sharma', list = Math.round(u.price * 100000);
    qbox.show('Book ' + u.id, '<p class="muted">' + esc(u.beds + ' BHK, ' + u.project + ', ' + u.tower) + '</p><div class="form-grid">' +
      E.field('Lead', E.sel('buyer', BUYERS, buyer, 'Lead') + E.err('buyer')) + E.field('Booking date', E.sel('date', ['13 Dec 2026', '12 Dec 2026'], '13 Dec 2026', 'Booking date')) +
      (E.see ? E.field('Price before taxes, ₹', E.input('price', list.toLocaleString('en-IN'), 'Price before taxes', ' inputmode="numeric"') + E.err('price'), 'List price of ' + u.id + '.') + E.field('Discount, ₹', E.input('disc', '0', 'Discount', ' inputmode="numeric"') + E.err('disc'), 'The manager sees it when approving.') : '') +
      E.field('Payment plan', E.sel('plan', PLANS, PLANS[0], 'Payment plan')) + E.field('Booking amount, ₹', E.input('token', '2,00,000', 'Booking amount', ' inputmode="numeric"') + E.err('token')) + E.field('Paid by', E.sel('mode', ['UPI', 'Cheque', 'Bank transfer', 'Not paid yet'], 'UPI', 'Paid by')) + '</div>' +
      (E.see ? '' : '<p class="note">The price comes from the price list. Your role does not see it.</p>') + '<div class="alert">' + ico('info') + '<div>The unit is reserved now. A manager approves the booking before it is marked as booked.</div></div>',
      E.close + E.ok('Create booking'), {
        submit: function (f) {
          var price = E.see ? rupees(E.val(f, 'price')) : list, disc = E.see ? rupees(E.val(f, 'disc')) : 0, mode = E.val(f, 'mode'), token = mode === 'Not paid yet' ? 0 : rupees(E.val(f, 'token'));
          if (E.see && E.bad(f, 'price', price > 0 ? '' : 'Enter the price in rupees.')) return;
          if (E.see && E.bad(f, 'disc', disc >= 0 && disc < price ? '' : 'Enter a discount smaller than the price, or 0.')) return;
          if (E.bad(f, 'token', mode === 'Not paid yet' || (token > 0 && token <= price - disc) ? '' : 'Enter the amount received, or choose Not paid yet.')) return;
          var b = makeBooking({ unit: u.id, buyer: E.val(f, 'buyer'), date: E.val(f, 'date'), value: (price - disc) / 100000, discount: disc / 100000, paid: token / 100000, mode: mode, plan: E.val(f, 'plan') });
          qbox.show('Booking ' + b.no + ' created', '<div class="alert alert--green">' + ico('check') + '<div><b>' + esc(b.unit) + ' is reserved for ' + esc(b.buyer) + '.</b> Booking number ' + b.no + '.</div></div><dl class="facts">' + (E.see ? '<dt>Agreed value</dt><dd>' + E.full(b.value) + '</dd>' : '') + '<dt>Booking amount</dt><dd>' + (b.paid ? E.full(b.paid) : 'Not paid yet') + '</dd><dt>Next step</dt><dd>Waiting for a manager to approve</dd></dl>',
            '<button type="button" class="btn" data-close>Close</button><button type="submit" class="btn btn--primary">Open booking</button>', { submit: function () { qbox.close(); E.go('booking'); } });
        }
      });
  };
  var bf = { q: '', status: 'All statuses', project: 'All projects', view: 'Admin, sees values' };
  function bk(no) { return bookings.filter(function (b) { return b.no === no; })[0]; }
  var bv = d.getElementById('v-bookings'), br = d.getElementById('e-bookings');
  function drawBookings() {
    if (!br) return;
    bf.view = E.see ? 'Admin, sees values' : 'Agent without booking values';
    var mine = bookings.filter(function (b) { return E.mine(b.owner); });
    var rows = mine.filter(function (b) { return (!bf.q || (b.buyer + ' ' + b.unit + ' ' + b.no).toLowerCase().indexOf(bf.q.toLowerCase()) >= 0) && (bf.status === 'All statuses' || (bf.status === 'Needs approval' ? b.approval === 'waiting' && live(b) : b.status === bf.status)) && (bf.project === 'All projects' || b.project === bf.project); });
    var late = mine.filter(function (b) { return b.ext === 'Payment overdue' && b.status !== 'Cancelled'; }).length;
    var wait = mine.filter(function (b) { return b.approval === 'waiting' && live(b); }).length;
    var sum = mine.filter(function (b) { return /Dec 2026/.test(b.date) && b.status !== 'Cancelled'; });
    bookShown = rows;
    var sub = $('[data-sub]', bv); if (sub) sub.textContent = sum.length + ' this month' + (E.see ? ', ' + E.money(sum.reduce(function (a, b) { return a + b.value; }, 0)) + ' agreed value' : '');
    E.paint(br, E.seeBar() + (late && E.see ? '<div class="alert alert--red">' + ico('alert') + '<div><b>' + late + ' payments are overdue.</b> Open the booking to follow up.</div></div>' : '') +
      (wait ? '<div class="alert alert--amber t-gap">' + ico('clock') + '<div class="grow"><b>' + wait + (wait === 1 ? ' booking waits' : ' bookings wait') + ' for a manager.</b> ' + (E.can('approve') ? 'Open one to approve or reject it.' : 'You are told when it is approved.') + '</div>' + E.btn('bk-waiting', 'Show them', '') + '</div>' : '') +
      '<div class="card card--pad0 t-gap"><div class="toolbar">' + E.search('q', bf.q, 'Search buyer, unit or number') + E.sel('status', ['All statuses', 'Needs approval'].concat(BST), bf.status, 'Status') + E.sel('project', ['All projects'].concat(E.PROJECTS), bf.project, 'Project') +
      (E.can('value') ? '<div class="end">' + E.sel('view', ['Admin, sees values', 'Agent without booking values'], bf.view, 'Preview as') + '</div>' : '') + '</div>' +
      E.table(['Number', 'Buyer', 'Unit'].concat(E.see ? ['#Agreed value', 'Paid so far', 'Next due'] : [], ['Status', 'Payment']), rows.map(function (b) {
        var pct = Math.round(b.paid / b.value * 100);
        return '<tr data-act="bk-open" data-id="' + b.no + '"><td class="pin"><b>' + b.no + '</b><div class="xs muted">' + b.date + '</div></td><td>' + E.person(b.buyer, b.owner) + '</td><td>' + esc(b.unit) + '<div class="xs muted">' + esc(b.project) + '</div></td>' +
          (E.see ? '<td class="num">' + E.full(b.value) + '</td><td><div class="row e-tight"><span class="meter" role="img" aria-label="' + pct + ' percent paid"><i style="width:' + pct + '%"></i></span><span class="num">' + E.money(b.paid) + '</span></div></td><td>' + b.due + '</td>' : '') +
          '<td>' + statusTags(b) + '</td><td>' + E.tag(b.ext, b.ext === 'Payment overdue' ? 'red' : b.ext === 'Paid in full' ? 'green' : 'line') + '</td></tr>';
      })) + '<div class="table-foot"><span>Showing ' + rows.length + ' of ' + mine.length + ' bookings</span></div></div>');
  }
  var bookShown = [];
  function exportBookings() {
    E.exportList('Export bookings', 'bookings.csv', [['Number', function (b) { return b.no; }], ['Booked on', function (b) { return b.date; }], ['Buyer', function (b) { return b.buyer; }], ['Unit', function (b) { return b.unit; }], ['Project', function (b) { return b.project; }], ['Status', function (b) { return b.status; }], ['Approval', function (b) { return b.approval === 'waiting' ? 'Waiting' : b.approval === 'rejected' ? 'Rejected' : b.approval ? 'Approved' : 'Not asked'; }], ['Sales person', function (b) { return b.owner; }], ['Payment', function (b) { return b.ext; }], ['Agreed value in rupees', function (b) { return Math.round(b.value * 100000); }, true], ['Paid in rupees', function (b) { return Math.round(b.paid * 100000); }, true], ['Next due', function (b) { return b.due; }, true]],
      bookShown, bookings.filter(function (b) { return E.mine(b.owner); }));
  }
  if (bv) E.wire(bv, {
    click: function (a, t) { if (a === 'bk-open') { bcur = t.dataset.id; drawBooking(); E.go('booking'); } else if (a === 'export') exportBookings(); else if (a === 'see-all') E.setSee(true); else if (a === 'bk-waiting') { bf.status = 'Needs approval'; drawBookings(); } },
    input: function (el) { if (el.name === 'q') { bf.q = el.value; drawBookings(); } },
    change: function (el) { if (el.name === 'view') { var v = /^Admin/.test(el.value); setTimeout(function () { E.setSee(v); }, 0); } else if (el.name in bf) { bf[el.name] = el.value; setTimeout(drawBookings, 0); } }
  });
  var kv = d.getElementById('v-booking'), kr = d.getElementById('e-booking');
  function drawBooking() {
    if (!kr) return;
    var b = bk(bcur) || bookings[0]; bcur = b.no;
    $('[data-h]', kv).textContent = b.buyer + ', ' + b.unit; $('[data-crumb]', kv).textContent = b.no; kv.setAttribute('aria-label', 'Booking for ' + b.buyer);
    $('[data-sub]', kv).textContent = b.no + ', ' + b.project;
    var off = b.status === 'Cancelled';
    var pending = b.approval === 'waiting' && !off;
    $('[data-actions]', kv).innerHTML = off ? '' : (E.see ? E.btn('bk-pay', 'Record payment', 'rupee', pending ? '' : 'btn--primary') : '') + (E.see ? '<a class="btn" href="#receipt">' + ico('file') + 'Make receipt</a>' : '') + (pending ? '' : E.btn('bk-status', 'Change status', 'edit')) + E.btn('bk-cancel', 'Cancel booking', 'x', 'btn--danger');
    var at = b.status === 'Negotiation' ? 0 : pending ? 2 : b.status === 'Reserved' ? 3 : STEPS.indexOf(b.status);
    var steps = off ? '<div class="alert alert--red">' + ico('x') + '<div><b>' + (b.approval === 'rejected' ? 'Rejected by ' + esc(b.by) + '.' : 'Cancelled.') + '</b> ' + esc(b.reason) + '</div></div>' : '<ol class="steps">' + STEPS.map(function (s, i) { var done = i < at || b.status === 'Completed' || (b.status === 'Booked' && i === at && !pending); return '<li class="' + (done ? 'done' : i === at ? 'now' : '') + '"><b>' + s + '</b>' + (done ? 'Done' : i === at ? (pending ? 'Waiting' : 'Next') : 'Later') + '</li>'; }).join('') + '</ol>';
    if (pending) {
      var u = E.unit(b.unit);
      steps += '<div class="alert alert--amber t-gap" data-approval>' + ico('clock') + '<div class="grow"><b>Waiting for a manager to approve.</b> ' + (E.see && b.discount ? 'Discount asked: ' + E.full(b.discount) + '. ' : '') + (E.can('approve') ? 'Check the price, the discount and the buyer before you approve.' : 'Your team leader or admin approves or rejects it. ' + (u ? esc(u.id) + ' stays reserved meanwhile.' : '')) + '</div>' +
        (E.can('approve') ? '<div class="row">' + E.btn('bk-approve', 'Approve', 'check', 'btn--primary') + E.btn('bk-reject', 'Reject', 'x', 'btn--danger') + '</div>' : '') + '</div>';
    }
    var docs = '<ul class="rows">' + b.docs.map(function (x, i) { return '<li><span class="tile tile--brand">' + ico('file') + '</span><div class="grow"><b>' + esc(x.name) + '</b><span>' + x.type + '</span></div>' + E.iconBtn('doc-view', i, 'eye', 'View ' + x.name) + E.iconBtn('doc-del', i, 'trash', 'Delete ' + x.name) + '</li>'; }).join('') + '</ul>' +
      (b.docs.length ? '' : '<p class="muted">No documents yet.</p>') + '<div class="row">' + E.sel('dtype', DOCS, 'Booking form', 'Document type') + E.btn('doc-add', 'Upload', 'upload') + '</div>';
    var money = !E.see ? '' : E.card('Money', '<dl class="facts"><dt>Agreed value</dt><dd>' + E.full(b.value) + '</dd><dt>Paid so far</dt><dd>' + E.full(b.paid) + '</dd><dt>Balance</dt><dd>' + E.full(b.value - b.paid) + '</dd><dt>Next due</dt><dd>' + b.due + '</dd></dl>' +
      E.field('Payment status, as told by your accounts', E.sel('ext', ['Not paid', 'Part paid', 'Payment overdue', 'Paid in full'], b.ext, 'Payment status'), 'Recorded only. VelBEE does not collect or check money.'));
    E.paint(kr, E.seeBar() + steps + '<div class="split t-gap"><div class="stack">' + money + (E.see ? E.card('Payment schedule', E.scheduleHtml(b)) : '') + E.card('Documents', docs) +
      E.card('History', '<ol class="feed">' + b.events.filter(function (h) { return E.see || h[0].indexOf('₹') < 0; }).map(function (h) { return '<li><span class="feed-ico">' + ico('clock') + '</span><div><b>' + esc(h[0]) + '</b><time>' + esc(h[1]) + '</time></div></li>'; }).join('') + '</ol>') + '</div><div class="stack">' +
      E.card('', '<div class="row row--between">' + E.person(b.buyer, b.no) + '<div class="row">' + statusTags(b) + '</div></div><dl class="facts"><dt>Unit</dt><dd>' + esc(b.unit) + '</dd><dt>Project</dt><dd>' + esc(b.project) + '</dd><dt>Booked on</dt><dd>' + b.date + '</dd><dt>Sales person</dt><dd>' + esc(b.owner) + '</dd></dl><div class="row"><button type="button" class="btn" data-go="lead" data-name="' + esc(b.buyer) + '">Open lead</button>' + (E.unit(b.unit) ? E.btn('bk-unit', 'Open unit', 'building') : '') + '<a class="btn" href="#buyerroom" data-name="' + esc(b.buyer) + '">Buyer room</a></div>') + '</div></div>');
  }
  function event(b, text) { b.events.unshift([text, '13 Dec 2026, by Ravi Kumar']); }
  function redraw() { drawBooking(); drawBookings(); }
  var kbox = E.modal('e-booking-dlg', 'sm');
  if (kv) E.wire(kv, {
    click: function (a, t) {
      var b = bk(bcur), i = +t.dataset.id;
      if (a === 'see-all') E.setSee(true);
      else if (a === 'bk-unit') E.openUnit(b.unit);
      else if (a === 'bk-approve') approve(b);
      else if (a === 'bk-reject') kbox.show('Reject ' + b.no + '?', '<p>' + esc(b.unit) + ' becomes available again. ' + esc(b.owner) + ' sees your reason.</p>' + E.field('Reason', '<textarea class="textarea" name="r" aria-label="Reason" placeholder="For example: discount is above the limit"></textarea>' + E.err('r')), '<button type="button" class="btn" data-close>Keep booking</button>' + E.ok('Reject booking', 'btn--danger-fill'), {
        submit: function (f) { var r = E.val(f, 'r'); if (E.bad(f, 'r', r.length >= 3 ? '' : 'Say why you are rejecting it.')) return; kbox.close(); reject(b, r); }
      });
      else if (a === 'bk-pay') kbox.show('Record payment', '<div class="form-grid">' + E.field('Amount received, in rupees', E.input('a', '', 'Amount received', ' type="number" min="1"') + E.err('a')) + E.field('Paid by', E.sel('by', ['Bank transfer', 'Cheque', 'UPI', 'Loan disbursal'], 'Bank transfer', 'Paid by')) + E.field('Reference number', E.input('ref', '', 'Reference number'), '', true) + '</div><p class="note">VelBEE only records it. Money is collected in your own bank account.</p>', E.close + E.ok('Record payment'), {
        submit: function (f) {
          var amt = +E.val(f, 'a') / 100000, bal = b.value - b.paid;
          if (E.bad(f, 'a', !(amt > 0) ? 'Enter the amount in rupees.' : amt > bal + 0.001 ? 'That is more than the balance of ' + E.full(bal) + '.' : '')) return;
          b.paid += amt; b.ext = b.paid >= b.value - 0.001 ? 'Paid in full' : overdue(b) ? 'Payment overdue' : 'Part paid'; event(b, 'Payment of ' + E.full(amt) + ' recorded, ' + E.val(f, 'by')); kbox.close(); redraw(); say('Payment recorded. Make a receipt to send it.');
        }
      });
      else if (a === 'bk-status') kbox.show('Change status', E.field('Status', E.sel('s', BST.slice(0, 4), b.status, 'Status')), E.close + E.ok('Save status'), {
        submit: function (f) { var s = E.val(f, 's'); if (s !== b.status) { event(b, 'Status changed from ' + b.status.toLowerCase() + ' to ' + s.toLowerCase()); b.status = s; var u = E.unit(b.unit); if (u) { u.st = s === 'Completed' ? 's' : s === 'Booked' ? 'b' : s === 'Reserved' ? 'r' : u.st; u.buyer = b.buyer; E.unitsChanged(); } } kbox.close(); redraw(); say('Status saved.'); }
      });
      else if (a === 'bk-cancel') kbox.show('Cancel ' + b.no + '?', '<p>The unit becomes available again. The booking stays in the list as cancelled.</p>' + E.field('Reason', '<textarea class="textarea" name="r" aria-label="Reason" placeholder="For example: loan was not approved"></textarea>' + E.err('r')), '<button type="button" class="btn" data-close>Keep booking</button>' + E.ok('Cancel booking', 'btn--danger-fill'), {
        submit: function (f) { var r = E.val(f, 'r'); if (E.bad(f, 'r', r.length >= 3 ? '' : 'Say why the booking is cancelled.')) return; b.status = 'Cancelled'; b.reason = r; event(b, 'Booking cancelled. Reason: ' + r); var u = E.unit(b.unit); if (u) { u.st = 'a'; u.buyer = ''; E.unitLog(u, 'Booking ' + b.no + ' cancelled'); E.unitsChanged(); } kbox.close(); redraw(); say(b.no + ' cancelled.'); }
      });
      else if (a === 'doc-add') { var type = E.val(kr, 'dtype'); E.pick('application/pdf,image/*', function (file) { var bad = window.vbBadFile(file, 'pdf|png|jpe?g|webp|heic', 9, 'a PDF or picture'); if (bad) return say(bad); b.docs.push({ type: type, name: file.name, url: URL.createObjectURL(file), image: /^image\/(png|jpeg|webp)$/.test(file.type) }); event(b, type + ' uploaded: ' + file.name); drawBooking(); say('Document added.'); }); }
      else if (a === 'doc-view') { var x = b.docs[i]; kbox.show(x.name, x.image ? '<img class="e-preview" src="' + x.url + '" alt="' + esc(x.name) + '">' : '<div class="state">' + ico('file') + '<b>' + x.type + '</b><p>Only checked pictures are previewed. Other files are downloaded to open.</p></div>', '<button type="button" class="btn btn--primary" data-close>Done</button>', {}); }
      else if (a === 'doc-del') U.ask('Delete this document?', b.docs[i].name + ' is removed from the booking.', 'Delete document', function () { event(b, b.docs[i].type + ' deleted: ' + b.docs[i].name); b.docs.splice(i, 1); drawBooking(); say('Document deleted.'); });
    },
    change: function (el) { if (el.name === 'ext') { var b = bk(bcur); b.ext = el.value; event(b, 'Payment status set to ' + el.value.toLowerCase()); setTimeout(redraw, 0); say('Saved.'); } }
  });
  /* ---------- the full booking form (static, in b.html): units from the data, checks on each step ---------- */
  var nv = d.getElementById('v-newbooking'), nb = nv && $('form', nv);
  var PANELS = ['buyer', 'unit', 'plan', 'check'];
  function nf(n) { return d.getElementById('b-nb-' + n); }
  function options(sel, list, value) {
    var w = sel.closest('.dd'); if (w) { w.parentNode.insertBefore(sel, w); w.remove(); sel.classList.remove('is-enhanced'); }
    sel.innerHTML = list.map(function (o) { return '<option' + (o === value ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') || '<option>No free unit</option>';
    U.enhance(sel.parentNode);
  }
  function freeUnits(project) { return E.units.filter(function (u) { return u.project === project && u.listing === 'sale' && (u.st === 'a' || u.st === 'h') && !liveFor(u.id); }).sort(function (a, b) { return a.id.localeCompare(b.id, 'en', { numeric: true }); }); }
  function unitText(u) { return u.id + ', ' + u.beds + ' BHK, ' + (u.st === 'h' ? 'on hold for ' + u.buyer : 'available'); }
  function chosen() { return E.unit(nf('unit').value.split(',')[0]); }
  function setPrice() { var u = chosen(); if (u) nf('price').value = Math.round(u.price * 100000).toLocaleString('en-IN'); }
  function fillUnits(want) {
    var list = freeUnits(nf('proj').value), pick = list.filter(function (u) { return u.id === want; })[0] || list.filter(function (u) { return u.st === 'h' && u.buyer === nf('name').value.trim(); })[0] || list[0];
    options(nf('unit'), list.map(unitText), pick ? unitText(pick) : ''); setPrice();
  }
  function mark(el, msg) {
    var box = el.closest('.field'), m = $('.help--error', box);
    if (!m) { m = d.createElement('span'); m.className = 'help help--error'; m.id = el.id + '-err'; box.appendChild(m); }
    m.textContent = msg; m.hidden = !msg;
    if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', m.id); } else el.removeAttribute('aria-invalid');
    return msg ? el : null;
  }
  /* returns the first field with a problem on that step, or null */
  function problem(step) {
    var bad = [];
    var put = function (n, msg) { var x = mark(nf(n), msg); if (x) bad.push(x); };
    if (step === 'buyer') {
      var name = nf('name').value.trim(), mail = nf('email').value.trim(), pan = nf('pan').value.trim();
      put('name', name ? '' : 'Enter the buyer’s name.');
      put('phone', nf('phone').value.replace(/\D/g, '').length === 10 ? '' : 'Enter a 10 digit mobile number.');
      put('email', !mail || /^\S+@\S+\.\S+$/.test(mail) ? '' : 'Check the email address, or leave it empty.');
      put('pan', !pan || /^[A-Za-z]{5}\d{4}[A-Za-z]$/.test(pan) ? '' : 'A PAN is 5 letters, 4 digits, 1 letter. Or leave it empty.');
    } else if (step === 'unit') {
      var u = chosen(), who = nf('name').value.trim(), p = rupees(nf('price').value), disc = rupees(nf('disc').value);
      put('unit', !u ? 'No unit is free in this project. Choose another project.' : u.st === 'h' && u.buyer !== who ? u.id + ' is held for ' + u.buyer + '. Choose another unit or change the buyer.' : '');
      if (E.see) { put('price', p > 0 ? '' : 'Enter the price in rupees.'); put('disc', disc >= 0 && disc < p ? '' : 'Enter a discount smaller than the price, or 0.'); }
    } else if (step === 'plan') {
      var t = rupees(nf('token').value), max = (rupees(nf('price').value) || 0) - (rupees(nf('disc').value) || 0);
      put('token', nf('mode').value === 'Not paid yet' || (t > 0 && t <= max) ? '' : 'Enter the amount received, or choose Not paid yet.');
    }
    return bad[0] || null;
  }
  function summary() {
    var u = chosen(), disc = rupees(nf('disc').value) || 0, co = nf('co').value.trim(), token = nf('mode').value === 'Not paid yet' ? 'Not paid yet' : E.full((rupees(nf('token').value) || 0) / 100000) + ' by ' + nf('mode').value;
    var plan = $('[name="b-nb-plan"]:checked + span b', nb);
    var row = function (k, v) { return '<dt>' + k + '</dt><dd>' + esc(v) + '</dd>'; };
    $('[data-sum="who"]', nb).innerHTML = row('Buyer', nf('name').value.trim() + (co ? ' and ' + co : '')) + row('Phone', '+91 ' + nf('phone').value.trim()) + row('Paying with', nf('loan').value) + row('Booking date', nf('date').value);
    $('[data-sum="what"]', nb).innerHTML = row('Unit', u ? u.id + ', ' + u.project : 'Not chosen') + (E.see ? row('Price', '₹' + nf('price').value) + row('Discount', disc ? '₹' + nf('disc').value : 'None') : '') + row('Plan', plan ? plan.textContent : '') + row('Booking amount', token);
  }
  function roleFields() { ['price', 'disc'].forEach(function (n) { nf(n).closest('.field').hidden = !E.see; }); }
  function panelNow() { var p = $$('[data-panel]', nb).filter(function (x) { return !x.hidden; })[0]; return p ? p.dataset.panel.split(':')[1] : 'buyer'; }
  function show(step) { $$('[data-panel]', nb).forEach(function (p) { p.hidden = p.dataset.panel !== 'bnb:' + step; }); if (step === 'check') summary(); }
  function clearErrors() { $$('.help--error', nb).forEach(function (m) { m.remove(); }); $$('[aria-invalid]', nb).forEach(function (el) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }); }
  var sent = false;
  function arrive() {
    if (location.hash !== '#newbooking') return;
    if (sent) { nb.reset(); sent = false; $$('select.select', nb).forEach(function (s) { s.dispatchEvent(new Event('change')); }); }
    var u = E.prefill && E.unit(E.prefill); E.prefill = null;
    clearErrors(); roleFields();
    if (u) {
      if (u.buyer && BUYERS.indexOf(u.buyer) >= 0 && u.buyer !== nf('name').value) { nf('name').value = u.buyer; ['co', 'phone', 'email', 'addr'].forEach(function (n) { nf(n).value = ''; }); }
      var sel = nf('proj'); options(sel, E.PROJECTS, u.project); fillUnits(u.id); show('buyer');
    } else fillUnits(chosen() ? chosen().id : '');
  }
  if (nb) {
    nb.noValidate = true;
    nb.addEventListener('click', function (e) {
      var go = e.target.closest('[data-show]'); if (!go) return;
      var to = PANELS.indexOf(go.dataset.show.split(':')[1]), at = PANELS.indexOf(panelNow());
      if (to < at) return;
      var x = problem(PANELS[at]);
      if (x) { e.preventDefault(); e.stopPropagation(); x.focus(); return; }
      if (to === PANELS.length - 1) setTimeout(summary, 0);
    }, true);
    nb.addEventListener('change', function (e) {
      if (e.target.id === 'b-nb-proj') fillUnits('');
      else if (e.target.id === 'b-nb-unit') { setPrice(); mark(e.target, ''); }
    });
    nb.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) mark(e.target, ''); });
    nb.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation();
      for (var i = 0; i < 3; i++) { var x = problem(PANELS[i]); if (x) { show(PANELS[i]); x.focus(); return; } }
      var u = chosen(), disc = rupees(nf('disc').value) || 0, mode = nf('mode').value, token = mode === 'Not paid yet' ? 0 : rupees(nf('token').value);
      var b = makeBooking({ unit: u.id, buyer: nf('name').value.trim(), date: nf('date').value.replace(/^\w+, /, ''), value: (rupees(nf('price').value) - disc) / 100000, discount: disc / 100000, paid: token / 100000, mode: mode, plan: $('[name="b-nb-plan"]:checked + span b', nb).textContent });
      sent = true; show('buyer'); E.go('booking'); say(b.no + ' saved. ' + u.id + ' is reserved. A manager approves it next.');
    });
    window.addEventListener('hashchange', arrive);
    E.onSee(roleFields);
    setTimeout(function () { fillUnits(''); roleFields(); arrive(); }, 0);
  }

  /* ---------- pages that are only money: a clear state instead ---------- */
  var MONEY = ['costsheet', 'quotation', 'receipt', 'pricelist'];
  function guard() {
    MONEY.forEach(function (n) {
      var v = d.getElementById('v-' + n); if (!v) return;
      var body = $$(':scope > :not(header):not(nav):not(.e-noprice)', v), x = $(':scope > .e-noprice', v), row = $(':scope > header .row', v);
      body.forEach(function (el) { el.hidden = !E.see; }); if (row) row.hidden = !E.see;
      if (!E.see && !x) { x = d.createElement('div'); x.className = 'card state e-noprice'; x.innerHTML = ico('lock') + '<b>You cannot see prices</b><p>Ask an admin for the permission "See booking values".</p><button type="button" class="btn">Stop preview</button>'; x.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); E.setSee(true); }); v.appendChild(x); }
      if (x) { x.hidden = E.see; x.querySelector('button').hidden = !E.can('value'); }
    });
  }

  /* ---------- real estate report: interest and visits by project ---------- */
  var rep = $('#v-repproject .dash');
  var repBox;
  function drawReport() {
    if (!rep) return;
    if (!repBox) { repBox = d.createElement('div'); repBox.className = 'e-rep'; rep.appendChild(repBox); E.wire(repBox, {}); }
    var base = { 'Skyline Towers': [96, 41, 52, 18, 4], 'Lake Vista': [58, 17, 29, 12, 2], 'Green Meadows': [31, 9, 15, 8, 1] };
    var vis = { 'Skyline Towers': [52, 39, 6, 3, 4], 'Lake Vista': [29, 19, 5, 4, 1], 'Green Meadows': [15, 11, 2, 1, 1] };
    var row = function (n, a) { return '<tr><td><b>' + n + '</b></td>' + a.map(function (x) { return '<td class="num">' + x + '</td>'; }).join('') + '</tr>'; };
    repBox.innerHTML = '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">Buyer interest by project</h3></div>' + E.table(['Project'].concat(INTEREST.map(function (s) { return '#' + s; })), Object.keys(base).map(function (n) { return row(n, base[n]); })) + '</div>' +
      '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">Visits by project</h3></div>' + E.table(['Project', '#Booked', '#Completed', '#No-show', '#Cancelled', '#To come'], Object.keys(vis).map(function (n) { return row(n, vis[n]); })) + '</div>';
  }

  function drawAll() { drawProjects(); drawProject(); drawUnit(); drawBookings(); drawBooking(); guard(); }
  E.onUnits(function () { drawProjects(); drawProject(); drawUnit(); });
  E.onSee(function () { E.drawUnits(); drawAll(); });
  E.drawUnits(); drawAll(); drawReport();
})();

/* ================= portal listings (12.04) ================= */
(function () {
  'use strict';
  var E = window.vbEstate; if (!E || !E.units) return;
  var d = document, U = E.U, $ = E.$, $$ = E.$$, esc = E.esc, ico = E.ico, say = E.say;
  var view = d.getElementById('v-listingsync'), root = d.getElementById('e-listingsync'); if (!view) return;
  var PORTALS = [['99acres', 'acres', '99'], ['MagicBricks', 'magicbricks', 'MB'], ['Housing', 'housing', 'H'], ['NoBroker', 'nobroker', 'NB']];
  var tab = 'units', portal = '99acres';
  var rows = ['A-1204', 'A-1008', 'B-0902', 'B-1101', 'B-1504', 'L-302'];
  /* per unit and portal: '' not listed, queued, review (text waiting), text (approved, not sent) */
  var state = { 'A-1204|99acres': 'review', 'A-1204|MagicBricks': 'text', 'B-1504|99acres': 'review' };
  var texts = {};
  var updates = [
    { unit: 'A-1204', what: 'Price changed', from: '₹1.03 Cr', to: '₹1.05 Cr', money: true, done: false },
    { unit: 'A-1102', what: 'Sold, remove the listing', from: 'Listed', to: 'Removed', done: false },
    { unit: 'A-1403', what: 'Booked, mark as not available', from: 'Available', to: 'Not available', done: false }
  ];
  var LABEL = { '': ['Not listed', 'line'], review: ['Text to review', 'amber'], text: ['Ready to send', 'blue'], queued: ['Waiting for feed access', 'violet'], feed: ['In the feed, not confirmed', 'teal'] };
  /* what each portal has given us: '' nothing, asked, saved (details entered), granted */
  var access = {};
  PORTALS.forEach(function (p) { access[p[0]] = { state: '', how: 'Portal reads our feed address', url: '', partner: '', secret: '', contact: '' }; });
  var ACCESS = { '': ['Ready to connect', 'line'], asked: ['Access requested', 'amber'], saved: ['Details saved', 'blue'], granted: ['Access granted', 'violet'] };
  var HOWS = ['Portal reads our feed address', 'Portal gave partner access'];
  function ourFeed(p) { return 'https://feeds.velbee.example/sunrise/' + p.toLowerCase() + '.xml'; }
  function release(p) { var n = 0; Object.keys(state).forEach(function (k) { if (k.split('|')[1] === p && state[k] === 'queued') { state[k] = 'feed'; n++; } }); return n; }
  function hold(p) { Object.keys(state).forEach(function (k) { if (k.split('|')[1] === p && state[k] === 'feed') state[k] = 'queued'; }); }
  function accessForm(p) {
    var a = access[p], partner = a.how === HOWS[1];
    var draftOf = function () { a.how = E.val(box.el, 'how'); a.partner = E.val(box.el, 'partner'); a.url = E.val(box.el, 'url'); a.contact = E.val(box.el, 'contact'); a.secret = E.val(box.el, 'secret') || a.secret; };
    box.show(p + ' access', E.field('How ' + p + ' takes your listings', E.sel('how', HOWS, a.how, 'How the portal takes listings')) +
      (partner ? '<div class="form-grid">' + E.field('Partner ID', E.input('partner', a.partner, 'Partner ID') + E.err('partner')) + E.field('Access key', '<input class="input" type="password" name="secret" autocomplete="off" aria-label="Access key" placeholder="' + (a.secret ? 'Saved. Type to replace it.' : 'From the portal') + '">' + E.err('secret'), 'Kept hidden after you save.') + '</div>' +
        E.field('Feed or upload address the portal gave you', E.input('url', a.url, 'Portal address', ' placeholder="https://"') + E.err('url'))
        : '<input type="hidden" name="partner" value="' + esc(a.partner) + '"><input type="hidden" name="url" value="' + esc(a.url) + '">' + E.field('Your feed address, give it to ' + p, '<div class="input-group"><input class="input" readonly aria-label="Your feed address" value="' + ourFeed(p) + '">' + E.btn('copyfeed', 'Copy', 'copy') + '</div>')) +
      E.field('Account manager at ' + p, E.input('contact', a.contact, 'Account manager email', ' placeholder="name@portal.example"') + E.err('contact')) +
      '<p class="note">' + (a.state === 'granted' ? 'You marked access as granted. Listings show as confirmed only after the portal has really taken them.' : 'Save the details first. Mark access granted when ' + p + ' tells you it is on.') + '</p>',
      (a.state === 'saved' || a.state === 'granted' ? '<button type="button" class="btn btn--danger" data-act="ac-remove" data-perm="settings">Remove access</button>' : '') + E.close +
      (a.state === 'saved' ? E.btn('ac-grant', 'Mark access granted', 'check') : '') + E.ok('Save details'), {
        change: function (el) { if (el.name === 'how') { draftOf(); accessForm(p); } },
        click: function (x) {
          if (x === 'copyfeed') U.copy(ourFeed(p));
          else if (x === 'ac-grant') { a.state = 'granted'; var n = release(p); box.close(); draw(); say(p + ' marked as access granted. ' + (n ? n + (n === 1 ? ' waiting listing is' : ' waiting listings are') + ' now in the feed.' : 'Approved listings can go into the feed.')); }
          else if (x === 'ac-remove') { a.state = ''; a.secret = ''; a.partner = ''; a.url = ''; hold(p); box.close(); draw(); say(p + ' access removed. Listings wait until it is added again.'); }
        },
        submit: function (f) {
          if (a.how === HOWS[1]) {
            if (E.bad(f, 'partner', E.val(f, 'partner') ? '' : 'Enter the partner ID from the portal.')) return;
            if (E.bad(f, 'secret', a.secret || E.val(f, 'secret') ? '' : 'Enter the access key from the portal.')) return;
            if (E.bad(f, 'url', /^https:\/\/\S+\.\S+/.test(E.val(f, 'url')) ? '' : 'Enter the full address, starting with https://')) return;
          }
          var c = E.val(f, 'contact'); if (E.bad(f, 'contact', !c || /^\S+@\S+\.\S+$/.test(c) ? '' : 'Check the email address, or leave it empty.')) return;
          draftOf(); if (a.state !== 'granted') a.state = 'saved'; box.close(); draw(); say(p + ' details saved.');
        }
      });
  }
  function key(u, p) { return u + '|' + p; }
  function write(u, p) {
    var base = u.beds + ' BHK ' + u.kind.toLowerCase() + ' for ' + u.listing + ' in ' + u.project;
    var facts = u.built.toLocaleString('en-IN') + ' ' + u.builtU + ' built-up, ' + u.carpet.toLocaleString('en-IN') + ' ' + u.carpetU + ' carpet, floor ' + u.floor + ', ' + u.facing.toLowerCase() + ' facing.';
    if (p === '99acres') return base + '. ' + facts + ' Possession March 2028. Call to plan a site visit.';
    if (p === 'MagicBricks') return base + ': ' + facts + ' Covered parking, clubhouse and pool. Site visits on all days.';
    if (p === 'Housing') return 'Looking for a ' + u.beds + ' BHK? This one has ' + facts;
    return base + ' by the builder. ' + facts;
  }
  var box = E.modal('e-listing', 'wide');
  function review(u, p) {
    var ai = E.aiOn('suggest'), text = texts[key(u.id, p)] || (ai ? write(u, p) : '');
    box.show(u.id + ' on ' + p, E.seg('p', PORTALS.map(function (x) { return [x[0], x[0]]; }), p, 'Portal') +
      '<div class="field"><span class="label">Listing text for ' + p + '</span><textarea class="textarea" name="t" rows="5" aria-label="Listing text">' + esc(text) + '</textarea><span class="help">' + (ai ? 'Suggested by AI from the unit facts. Edit it as you like.' : 'Write the listing text.') + ' Nothing is published until you approve.</span>' + E.err('t') + '</div>' +
      '<div class="well"><span class="label">What goes in the ' + p + ' feed</span><dl class="facts t-gap"><dt>Property</dt><dd>' + esc(u.project + ', ' + u.id) + '</dd><dt>Type</dt><dd>' + u.kind + ', ' + u.beds + ' BHK, for ' + u.listing + '</dd><dt>Area</dt><dd>' + u.built + ' ' + u.builtU + ' built-up</dd><dt>' + (u.listing === 'rent' ? 'Rent' : 'Price') + '</dt><dd>' + E.priceText(u) + '</dd><dt>RERA</dt><dd>P0240000XXXX (sample)</dd></dl></div>',
      (ai ? E.btn('again', 'Write again', 'refresh', '', ' data-ai="suggest"') + E.btn('blank', 'Write it myself', 'edit') : '') + E.ok('Approve text'), {
        click: function (a, t) {
          if (a === 'p') review(u, t.dataset.id);
          else if (a === 'again') { $('[name="t"]', box.el).value = write(u, p); say('Written again from the unit facts.'); }
          else if (a === 'blank') { var f = $('[name="t"]', box.el); f.value = ''; f.focus(); }
        },
        submit: function (f) { var v = E.val(f, 't'); if (E.bad(f, 't', v.length >= 20 ? '' : 'Write at least one full sentence.')) return; var k = key(u.id, p); texts[k] = v; if (state[k] !== 'queued' && state[k] !== 'feed') state[k] = 'text'; box.close(); draw(); say('Text approved for ' + p + '.'); }
      });
  }
  function ready() { return Object.keys(state).filter(function (k) { return state[k] === 'text' && E.unit(k.split('|')[0]); }); }
  function draw() {
    var cards = '<div class="grid-4">' + PORTALS.map(function (p) {
      var of = function (s) { return Object.keys(state).filter(function (k) { return k.split('|')[1] === p[0] && state[k] === s; }).length; };
      var n = of('queued'), a = access[p[0]], said = { '': 'Needs feed or partner access from your ' + p[0] + ' account manager.', asked: 'You asked for access. Add the details when they reply.', saved: 'Details are saved. Waiting for ' + p[0] + ' to turn access on.', granted: 'Nothing is confirmed by ' + p[0] + ' yet. ' + of('feed') + (of('feed') === 1 ? ' listing' : ' listings') + ' in the feed.' }[a.state];
      return '<div class="card stack gap-md"><div class="row row--between"><span class="src src--' + p[1] + '"><span class="src-mark" aria-hidden="true">' + p[2] + '</span>' + p[0] + '</span>' + E.tag(ACCESS[a.state][0], ACCESS[a.state][1]) + '</div><p class="muted">' + said + (n ? ' ' + n + ' waiting.' : '') + '</p><div class="row">' + (a.state === '' ? E.btn('access', 'Request access', 'send', '', ' data-id="' + p[0] + '"') : '') + E.btn('ac-open', a.state === 'granted' || a.state === 'saved' ? 'Edit details' : 'Add details', 'key', '', ' data-id="' + p[0] + '"') + '</div></div>';
    }).join('') + '</div>';
    var body;
    if (tab === 'units') body = E.table(['Unit', E.see ? '#Price or rent' : 'Price'].concat(PORTALS.map(function (p) { return p[0]; })), rows.map(function (id) {
      var u = E.unit(id); if (!u) return '';
      var sold = u.st === 's' || u.st === 'b' || u.st === 't';
      return '<tr><td class="pin"><b>' + u.id + '</b><div class="xs muted">' + u.beds + ' BHK, ' + esc(u.project) + '</div></td><td class="num">' + E.priceText(u) + '</td>' + PORTALS.map(function (p) {
        var s = LABEL[state[key(id, p[0])] || ''];
        return '<td>' + (sold ? E.tag('Not available', '') : '<button type="button" class="e-cell" data-act="cell" data-id="' + id + '|' + p[0] + '" aria-label="' + id + ' on ' + p[0] + ': ' + s[0] + '. Open the listing text.">' + E.tag(s[0], s[1]) + '</button>') + '</td>';
      }).join('') + '</tr>';
    })) + '<div class="table-foot"><span>' + rows.length + ' units chosen for portals. Press a status to read or write the text.</span>' + E.btn('add', 'Add a unit', 'plus') + '</div>';
    else {
      var open = updates.filter(function (x) { return !x.done; });
      body = E.table(['Unit', 'Change', 'From', 'To', '~Actions'], open.map(function (x) {
        var i = updates.indexOf(x), hide = x.money && !E.see;
        return '<tr><td class="pin"><b>' + x.unit + '</b></td><td>' + x.what + '</td><td>' + (hide ? 'Hidden' : x.from) + '</td><td>' + (hide ? 'Hidden' : x.to) + '</td><td><div class="row e-tight">' + E.btn('up-ok', 'Queue', '', '', ' data-id="' + i + '"') + E.btn('up-skip', 'Skip', '', 'btn--ghost', ' data-id="' + i + '"') + '</div></td></tr>';
      }), 'No changes are waiting.') + '<div class="table-foot"><span>Price and availability changes and sold units are listed here. A person queues each one.</span></div>';
    }
    E.paint(root, E.seeBar() + '<div class="alert">' + ico('info') + '<div>Listings go only through a portal’s official feed or partner access. No portal has confirmed a listing yet. VelBEE never asks for your portal password.</div></div><div class="t-gap">' + cards + '</div>' +
      '<div class="card card--pad0 t-gap"><div class="toolbar">' + E.seg('tab', [['units', 'Units on portals'], ['updates', 'Updates waiting ' + updates.filter(function (x) { return !x.done; }).length]], tab, 'Lists') + '</div>' + body + '</div>');
  }
  var feedName = 'velbee-listing-feed.xml';
  function feed() {
    var list = rows.map(E.unit).filter(function (u) { return u && u.st === 'a'; });
    return '<?xml version="1.0" encoding="UTF-8"?>\n<listings project="Sunrise Developers">\n' + list.map(function (u) {
      return '  <listing unit="' + u.id + '" type="' + u.listing + '" bedrooms="' + u.beds + '" builtup="' + u.built + '"' + (E.see ? ' price="' + (u.listing === 'rent' ? u.rent : Math.round(u.price * 100000)) + '"' : '') + ' status="available" />';
    }).join('\n') + '\n</listings>\n';
  }
  E.wire(view, {
    click: function (a, t) {
      var id = t.dataset.id;
      if (a === 'tab') { tab = id; draw(); }
      else if (a === 'see-all') E.setSee(true);
      else if (a === 'cell') { var p = id.split('|'); review(E.unit(p[0]), p[1]); }
      else if (a === 'ac-open') accessForm(id);
      else if (a === 'access') {
        if (access[id].state === '') { access[id].state = 'asked'; draw(); }
        var mail = 'Hello,\n\nPlease turn on listing feed or partner access for Sunrise Developers on ' + id + ', so our projects and units can be published from VelBEE.\n\nThank you.';
        box.show('Ask ' + id + ' for access', '<div class="field"><span class="label">Message to your account manager</span><textarea class="textarea" name="m" rows="6" aria-label="Message">' + esc(mail) + '</textarea></div><p class="note">VelBEE does not send it. Copy it, or open it in your own email.</p>',
          E.btn('copy', 'Copy', 'copy') + E.btn('mail', 'Email it', 'send', 'btn--primary'), {
            click: function (x) { var v = $('[name="m"]', box.el).value; if (x === 'copy') U.copy(v); else { location.href = 'mailto:?subject=' + encodeURIComponent('Listing feed access for ' + id) + '&body=' + encodeURIComponent(v); say('Opening your email app.'); } }
          });
      }
      else if (a === 'ls-feed') box.show('Feed file', '<p class="muted">Available units only. Give it to a portal that accepts a file.</p><pre class="e-code">' + esc(feed()) + '</pre>', E.btn('copy', 'Copy', 'copy') + E.btn('save', 'Download', 'download', 'btn--primary'), {
        click: function (x) {
          if (x === 'copy') return U.copy(feed());
          var link = d.createElement('a'); link.href = URL.createObjectURL(new Blob([feed()], { type: 'application/xml' })); link.download = feedName; link.click(); say(feedName + ' saved.');
        }
      });
      else if (a === 'ls-send') {
        var list = ready();
        if (!list.length) return say('Nothing is ready. Approve a listing text first.');
        var now = 0; list.forEach(function (k) { if (access[k.split('|')[1]].state === 'granted') { state[k] = 'feed'; now++; } else state[k] = 'queued'; }); draw();
        say((now ? now + ' added to the feed. ' : '') + (list.length - now ? (list.length - now) + ' wait for portal access.' : ''));
      }
      else if (a === 'add') {
        var more = E.units.filter(function (u) { return u.st === 'a' && rows.indexOf(u.id) < 0; }).map(function (u) { return u.id; }).sort();
        box.show('Add a unit', E.field('Available unit', E.sel('u', more, more[0], 'Unit')), E.close + E.ok('Add unit'), { submit: function (f) { rows.push(E.val(f, 'u')); box.close(); tab = 'units'; draw(); say('Unit added. Write its listing text next.'); } });
      }
      else if (a === 'up-ok' || a === 'up-skip') { var x = updates[id]; x.done = true; draw(); var open = PORTALS.some(function (p) { return access[p[0]].state === 'granted'; }); say(a === 'up-ok' ? x.unit + (open ? ': change added to the feed.' : ': change queued for when the feed is open.') : x.unit + ': change skipped.'); }
    }
  });
  E.onUnits(draw); E.onSee(draw);
  draw();
})();
