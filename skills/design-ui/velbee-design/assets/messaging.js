/* VelBEE prototype: shared inbox, messaging channels, templates, broadcasts, sequences and chatbots.
   Sample data. Nothing is sent, connected or uploaded. A reload brings the sample data back. */
(function () {
  'use strict';
  var U = window.vbUI;
  if (!U) return;
  var d = document, $ = U.$, $$ = U.$$, esc = U.esc, ico = U.ico, say = U.say, field = U.field, check = U.check, note = U.note, error = U.error;
  var byId = function (id) { return d.getElementById(id); };

  /* ---------- small builders ---------- */
  function inp(key, value, label, extra, help) { return field(esc(label), U.input(key, value, label, extra), help); }
  function sel(key, options, value, label, help) { return field(esc(label), U.select(key, options, value, label), help); }
  function area(key, value, label, rows, help) { return '<div class="field wide"><span class="label">' + esc(label) + '</span><textarea class="textarea" name="' + key + '" rows="' + rows + '" aria-label="' + esc(label) + '">' + esc(value) + '</textarea>' + (help ? '<span class="help">' + esc(help) + '</span>' : '') + '</div>'; }
  function sw(key, on, title, text, off) { return '<li><div class="grow"><b>' + esc(title) + '</b><span>' + esc(text) + '</span></div>' + U.toggle(key, on, title, off) + '</li>'; }
  function grid(x) { return '<div class="form-grid">' + x + '</div>'; }
  function btn(act, text, icon, cls, i, off) { return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + (i === undefined ? '' : ' data-i="' + i + '"') + (off ? ' disabled' : '') + '>' + (icon ? ico(icon) : '') + esc(text) + '</button>'; }
  function tag(text, c) { return '<span class="tag tag--' + (c || 'line') + '">' + esc(text) + '</span>'; }
  function tabs(list, cur, label) { return '<div class="tabs" role="tablist" aria-label="' + label + '">' + list.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (cur === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>'; }
  function chips(list, cur, act) { return list.map(function (c) { return '<button type="button" class="chip" data-act="' + act + '" data-i="' + esc(c) + '" aria-pressed="' + (c === cur) + '">' + esc(c) + '</button>'; }).join(''); }
  function table(heads, rows) { return '<div class="table-scroll"><table><thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>'; }
  function facts(list) { return '<dl class="facts">' + list.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl>'; }
  function card(title, body, right, cls) { return '<div class="card stack gap-md' + (cls ? ' ' + cls : '') + '">' + (title ? '<div class="card-head"><h3>' + esc(title) + '</h3>' + (right || '') + '</div>' : '') + body + '</div>'; }
  function kpis(list) { return '<div class="grid-4">' + list.map(function (k) { return '<div class="card stack"><span class="muted">' + esc(k[0]) + '</span><b class="t-h1">' + esc(k[1]) + '</b></div>'; }).join('') + '</div>'; }
  function copyRow(label, value, help) { return field(esc(label), '<div class="input-group">' + '<input class="input" readonly aria-label="' + esc(label) + '" value="' + esc(value) + '">' + btn('copy', 'Copy', 'copy', '', value) + '</div>', help); }
  function phoneOk(v) { return /^\+?\d[\d ]{8,14}$/.test(String(v).trim()); }
  /* AI settings: is this feature on at all, and is it on Suggest or Automatic */
  function ai(f) { return !window.vbState || window.vbState.ai(f); }
  function auto(f) { return ai(f) && !!window.vbState && window.vbState.mode(f) === 'auto'; }
  function saveCsv(file, rows) {
    var text = rows.map(function (r) { return r.map(function (c) { c = String(c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })); a.download = file;
    d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    say(file + ' downloaded, ' + (rows.length - 1) + ' rows.');
  }
  function go(h) { location.hash = h; }
  function rerender(root) { U.enhance(root); }
  var ST = { Approved: 'green', 'In review': 'amber', Rejected: 'red', Draft: 'line' };

  /* ---------- binding: a field's name is its path in the state object ---------- */
  function setPath(o, path, v) { var p = path.split('.'); while (p.length > 1) o = o[p.shift()]; o[p[0]] = v; }
  function bind(root, get, render, click, after) {
    U.own(root, function (el) {
      if (!el.name || el.name.charAt(0) === '_' || el.tagName === 'SELECT' || /checkbox|radio|file/.test(el.type)) return;
      setPath(get(), el.name, el.value); if (after) after(el);
    }, function (el) {
      if (el.type === 'file') { if (after) after(el); return; }
      if (!el.name || !(el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio')) return;
      if (el.name.charAt(0) !== '_') setPath(get(), el.name, el.type === 'checkbox' ? el.checked : el.value);
      if (after) after(el);
      setTimeout(render, 0);
    }, function (t, e) {
      if (t.dataset.act === 'copy') return U.copy(t.dataset.i);
      click(t, e);
    });
  }

  /* ---------- one dialog for every pop-up on these screens ---------- */
  var mbox = U.dialog('vbm-modal'), M = null;
  function drawModal() {
    if (!M) return;
    mbox.innerHTML = '<div class="modal-head"><h2 id="vbm-modal-h">' + esc(typeof M.title === 'function' ? M.title(M.s) : M.title) + '</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div>' +
      '<div class="modal-body stack gap-md">' + error(M.err) + M.body(M.s) + '</div><div class="modal-foot">' + (M.yes ? '<button type="button" class="btn" data-close>Cancel</button>' + btn('yes', typeof M.yes === 'function' ? M.yes(M.s) : M.yes, '', 'btn--primary') : '<button type="button" class="btn btn--primary" data-close>Close</button>') + '</div>';
    U.enhance(mbox);
  }
  function modal(o) { M = o; M.s = o.s || {}; M.err = ''; drawModal(); if (!mbox.open) mbox.showModal(); }
  bind(mbox, function () { return M.s; }, drawModal, function (t) {
    if (t.dataset.act === 'yes') { var x = M, r = x.onYes(x.s); if (r === false) return; if (r) { x.err = r; drawModal(); } else mbox.close(); }
    else if (t.dataset.act && M.on) M.on(t, M.s);
  }, function (el) { if (M.after) M.after(el, M.s); });

  /* ================= quick replies (shared with the inbox reply box) ================= */
  function qr(k, t, by, used) { return { k: k, t: t, by: by, used: used, team: true }; }
  var QR = [
    qr('price', '3 BHK homes at Skyline Towers start at ₹1.05 Cr for 1,650 sq ft. I am sending the price list now.', 'Ravi Kumar', 142),
    qr('visit', 'We are open for site visits every day from 10 am to 6 pm. Which day suits you?', 'Ravi Kumar', 118),
    qr('location', 'Skyline Towers is on the Gachibowli main road, 5 minutes from the ORR exit. Here is the map link.', 'Sneha N.', 96),
    qr('loan', 'We work with HDFC, SBI and ICICI for home loans. Our team can help with the papers.', 'Sanjay Rao', 61),
    qr('rera', 'Skyline Towers is RERA registered. I will share the registration number and certificate.', 'Ravi Kumar', 44),
    qr('parking', 'Every 3 BHK comes with one covered car park. A second one can be added at booking.', 'Sneha N.', 39)
  ];
  var replies = function () { return QR.map(function (r) { return { k: '/' + r.k, t: r.t }; }); };
  var qrRoot = byId('qr-root');
  if (qrRoot) (function () {
    var q = '';
    function rows() {
      var list = QR.filter(function (r) { return ('/' + r.k + ' ' + r.t + ' ' + r.by).toLowerCase().indexOf(q) > -1; });
      $('tbody', qrRoot).innerHTML = list.map(function (r) {
        var i = QR.indexOf(r);
        return '<tr><td><b>/' + esc(r.k) + '</b></td><td class="is-long">' + esc(r.t) + '</td><td>' + esc(r.by) + (r.team ? '' : ' ' + tag('Only me')) + '</td><td class="num">' + r.used + '</td><td><div class="row">' + btn('edit', 'Edit', 'edit', '', i) + '<button type="button" class="icon-btn" data-act="drop" data-i="' + i + '" data-perm="delete" aria-label="Delete /' + esc(r.k) + '">' + ico('trash') + '</button></div></td></tr>';
      }).join('') || '<tr><td colspan="5">' + (QR.length ? 'No quick reply matches. Clear the search.' : 'No quick replies yet. Press Add reply.') + '</td></tr>';
      byId('qr-count').textContent = 'Showing ' + list.length + ' of ' + QR.length + ' quick replies';
    }
    function edit(r) {
      modal({ title: r ? 'Edit /' + r.k : 'Add quick reply', s: r ? { k: r.k, t: r.t, team: r.team } : { k: '', t: '', team: true }, yes: 'Save reply',
        body: function (s) { return grid('<div class="field wide"><span class="label">Shortcut</span><div class="input-group"><span class="addon">/</span>' + U.input('k', s.k, 'Shortcut', ' autocomplete="off" placeholder="For example: brochure"') + '</div><span class="help">One word, no spaces.</span></div>' + area('t', s.t, 'Reply', 4)) + check('team', s.team, 'Share with the whole team'); },
        onYes: function (s) {
          var k = s.k.trim().replace(/^\//, '').toLowerCase();
          if (!k) return 'Enter a shortcut.';
          if (/\s/.test(k)) return 'Use one word for the shortcut, with no spaces.';
          if (QR.some(function (x) { return x !== r && x.k === k; })) return '/' + k + ' is already used. Choose another shortcut.';
          if (!s.t.trim()) return 'Write the reply.';
          if (r) { r.k = k; r.t = s.t.trim(); r.team = s.team; } else QR.unshift({ k: k, t: s.t.trim(), by: 'Ravi Kumar', used: 0, team: s.team });
          rows(); say('/' + k + ' saved.');
        } });
    }
    U.own(qrRoot, function (el) { if (el.name === 'c-rep-q') { q = el.value.toLowerCase(); rows(); } }, function () {}, function (t) {
      var i = +t.dataset.i;
      if (t.dataset.act === 'edit') edit(QR[i]);
      else if (t.dataset.act === 'drop') U.ask('Delete /' + QR[i].k + '?', 'Nobody can use this shortcut after this. Messages already sent stay.', 'Delete reply', function () { var k = QR[i].k; QR.splice(i, 1); rows(); say('/' + k + ' deleted.'); });
    });
    byId('qr-new').addEventListener('click', function (e) { e.stopPropagation(); edit(null); });
    rows();
  })();

  /* ================= templates (shared by inbox, broadcasts and sequences) ================= */
  var LEADFIELDS = ['Buyer name', 'Project', 'Visit date and time', 'Budget', 'Home type', 'Owner name', 'Amount due'];
  var SAMPLE = { 'Buyer name': 'Priya', 'Project': 'Skyline Towers', 'Visit date and time': 'Sat, 19 Dec, 3:30 pm', 'Budget': '₹1.1 Cr', 'Home type': '3 BHK', 'Owner name': 'Ravi Kumar', 'Amount due': '₹10.5 L' };
  function tpl(name, cat, lang, status, last, sent, body, vars, buttons, reason) { return { name: name, cat: cat, lang: lang, status: status, last: last, sent: sent, body: body, vars: vars || [], b1: (buttons || [])[0] || '', b2: (buttons || [])[1] || '', reason: reason || '' }; }
  var templates = [
    tpl('Visit confirmation', 'Utility', 'English', 'Approved', 'Today, 10:42 am', 1284, 'Namaste {1}. Your visit to {2} is booked for {3}. Reply 1 to confirm or 2 to change it.', ['Buyer name', 'Project', 'Visit date and time'], ['Get directions', 'Change the time']),
    tpl('Welcome and price list', 'Utility', 'English', 'Approved', 'Today, 9:42 am', 2940, 'Namaste {1}. Thank you for asking about {2}. Here is the price list. Reply STOP to stop messages.', ['Buyer name', 'Project']),
    tpl('Visit reminder, one day before', 'Utility', 'Telugu', 'Approved', 'Yesterday', 816, 'Namaste {1}. A reminder of your visit to {2} on {3}.', ['Buyer name', 'Project', 'Visit date and time']),
    tpl('Early-booking offer, December', 'Marketing', 'English', 'In review', 'Not used yet', 0, 'Namaste {1}. The early-booking offer at {2} is open. Reply to know more, or STOP to stop.', ['Buyer name', 'Project']),
    tpl('Payment due reminder', 'Utility', 'Hindi', 'Approved', '11 Dec', 212, 'Namaste {1}. A payment of {2} is due for your home. Please call {3} with any question.', ['Buyer name', 'Amount due', 'Owner name']),
    tpl('Festival greeting', 'Marketing', 'English', 'Rejected', 'Not used yet', 0, 'Happy festival {1}! Big offers for everyone, hurry!!!', ['Buyer name'], [], 'Meta says: the message reads as a promotion with no clear offer or way to stop. Say what the offer is and add a way to stop.'),
    tpl('New tower launch, Lake Vista', 'Marketing', 'English', 'Approved', '2 Dec', 3105, 'Namaste {1}. Tower C at {2} opens for booking this week. Would you like the price list? Reply STOP to stop.', ['Buyer name', 'Project'], ['Send the price list', 'Stop messages'])
  ];
  function approved() { return templates.filter(function (t) { return t.status === 'Approved'; }); }
  function tplByName(n) { return templates.filter(function (t) { return t.name === n; })[0] || approved()[0]; }
  function fill(t, map, values) {
    return String(t.body).replace(/\{(\d+)\}/g, function (all, n) { var k = (map || t.vars)[n - 1]; return k ? ((values || SAMPLE)[k] || all) : all; });
  }
  function fillHtml(t, map) {
    return esc(t.body).replace(/\{(\d+)\}/g, function (all, n) { var k = (map || t.vars)[n - 1]; return k ? '<span class="var">' + esc(SAMPLE[k] || k) + '</span>' : all; });
  }
  function wa(t, map) { return '<div class="wa"><p>' + fillHtml(t, map) + '</p>' + [t.b1, t.b2].filter(Boolean).map(function (b) { return '<span class="btn">' + esc(b) + '</span>'; }).join('') + '</div>'; }
  var AIDRAFT = {
    'Visit reminder': { English: 'Namaste {1}. Your visit to {2} is on {3}. Reply here if you need another time.', Hindi: 'नमस्ते {1}। {2} पर आपकी विज़िट {3} को है। समय बदलना हो तो यहाँ लिखें।', Telugu: 'నమస్తే {1}. {2} లో మీ సందర్శన {3}. సమయం మార్చాలంటే ఇక్కడ రిప్లై చేయండి.' },
    'Price list': { English: 'Namaste {1}. Here is the price list for {2}. Reply STOP to stop messages.', Hindi: 'नमस्ते {1}। {2} की प्राइस लिस्ट यह रही। संदेश रोकने के लिए STOP लिखें।', Telugu: 'నమస్తే {1}. {2} ధరల పట్టిక ఇది. సందేశాలు ఆపాలంటే STOP అని పంపండి.' },
    'Project update': { English: 'Namaste {1}. There is new progress at {2}. Would you like photos? Reply STOP to stop messages.', Hindi: 'नमस्ते {1}। {2} में नया काम हुआ है। फ़ोटो चाहिए? रोकने के लिए STOP लिखें।', Telugu: 'నమస్తే {1}. {2} లో పని ముందుకు సాగింది. ఫోటోలు కావాలా? ఆపాలంటే STOP పంపండి.' }
  };
  var VARSFOR = { 'Visit reminder': ['Buyer name', 'Project', 'Visit date and time'], 'Price list': ['Buyer name', 'Project'], 'Project update': ['Buyer name', 'Project'] };

  var tplAt = 0, tplF = { q: '', chip: 'All' }, tplSync = 'Today, 9:00 am';
  var tplsRoot = byId('tpls-root'), tplRoot = byId('tpl-root');
  function drawTpls() {
    if (!tplsRoot) return;
    var q = tplF.q.toLowerCase();
    var rows = templates.map(function (t, i) { return [t, i]; }).filter(function (p) { return (tplF.chip === 'All' || p[0].status === tplF.chip) && (p[0].name + p[0].body).toLowerCase().indexOf(q) > -1; });
    tplsRoot.innerHTML = '<div class="card card--pad0"><div class="toolbar"><div class="input-wrap">' + ico('search') + '<input class="input" type="search" name="q" aria-label="Search templates" placeholder="Search templates" value="' + esc(tplF.q) + '"></div>' + chips(['All', 'Approved', 'In review', 'Rejected', 'Draft'], tplF.chip, 'chip') + '</div>' +
      table(['Name', 'Category', 'Language', 'Status', 'Last used', 'Sent', '<span class="visually-hidden">Actions</span>'], rows.length ? rows.map(function (p) {
        var t = p[0];
        return '<tr><td><b>' + esc(t.name) + '</b></td><td>' + esc(t.cat) + '</td><td>' + esc(t.lang) + '</td><td>' + tag(t.status, ST[t.status]) + '</td><td>' + esc(t.last) + '</td><td>' + t.sent.toLocaleString('en-IN') + '</td><td>' + btn('open', t.status === 'Rejected' ? 'Fix' : 'Open', '', '', p[1]) + '</td></tr>';
      }).join('') : '<tr><td colspan="7">No template matches. Clear the search or pick All.</td></tr>') +
      '<div class="table-foot"><span>Showing ' + rows.length + ' of ' + templates.length + ' templates</span><span class="muted">Last synced with Meta: ' + esc(tplSync) + '</span></div></div>';
  }
  var tplErr = '', tplDraft = null;
  function openTpl(i) {
    tplAt = i; tplErr = '';
    var t = i < 0 ? tpl('', 'Utility', 'English', 'Draft', 'Not used yet', 0, '', []) : templates[i];
    tplDraft = JSON.parse(JSON.stringify(t)); tplDraft.ai = false; drawTpl(); go('template');
  }
  function varCount(body) { var m = body.match(/\{\d+\}/g) || []; return m.reduce(function (n, x) { return Math.max(n, +x.slice(1, -1)); }, 0); }
  function drawTpl() {
    if (!tplRoot || !tplDraft) return;
    var t = tplDraft, n = varCount(t.body);
    for (var i = 0; i < n; i++) if (!t.vars[i]) t.vars[i] = LEADFIELDS[i];
    byId('tpl-title').textContent = byId('tpl-crumb').textContent = tplAt < 0 ? 'New template' : templates[tplAt].name;
    var maps = ''; for (var v = 0; v < n; v++) maps += sel('vars.' + v, LEADFIELDS, t.vars[v], 'What {' + (v + 1) + '} means');
    tplRoot.innerHTML = '<div class="split"><div class="card stack gap-md"><div class="card-head"><h3>Message</h3>' + tag(t.status, ST[t.status]) + '</div>' + error(tplErr) +
      (t.status === 'Rejected' ? '<div class="alert alert--red">' + ico('alert') + '<div><b>Meta rejected this template.</b> ' + esc(t.reason) + '</div></div>' : '') +
      grid(inp('name', t.name, 'Template name', ' placeholder="For example: Visit reminder"') + sel('cat', ['Utility', 'Marketing', 'Authentication'], t.cat, 'Category', 'Utility is for updates the buyer expects.') + sel('lang', ['English', 'Hindi', 'Telugu'], t.lang, 'Language')) +
      '<div class="row" data-ai="template">' + btn('ai', 'Draft with AI', 'bolt') + (t.ai ? tag('AI draft. Read it before sending.', 'amber') : '') + '</div>' +
      grid(area('body', t.body, 'Message text', 5, 'Write {1}, {2} and so on where a lead detail goes.')) + (maps ? '<h4>Details filled from the lead</h4>' + grid(maps) : '') +
      grid(inp('b1', t.b1, 'Button 1 (optional)') + inp('b2', t.b2, 'Button 2 (optional)')) +
      (t.status === 'Approved' ? note('Editing sends it for approval again. The approved version keeps working until the new one is approved.') : '') +
      '<div class="row row--between conn-foot">' + (tplAt >= 0 ? btn('del', 'Delete', 'trash', 'btn--danger') : '<span></span>') + '<div class="row">' + btn('draft', 'Save draft') + btn('send', 'Send for approval', 'send', 'btn--primary') + '</div></div></div>' +
      card('Preview', wa(t, t.vars) + '<p class="note">Lime words are filled in from the lead.</p>' + (tplAt >= 0 && t.sent ? facts([['Sent', t.sent.toLocaleString('en-IN')], ['Delivered', Math.round(t.sent * .97).toLocaleString('en-IN')], ['Read', Math.round(t.sent * .86).toLocaleString('en-IN')], ['Replied', Math.round(t.sent * .15).toLocaleString('en-IN')]]) : ''), tag('Sample buyer')) + '</div>';
    rerender(tplRoot);
  }
  if (tplsRoot) {
    bind(tplsRoot, function () { return tplF; }, drawTpls, function (t) {
      if (t.dataset.act === 'chip') { tplF.chip = t.dataset.i; drawTpls(); }
      else if (t.dataset.act === 'open') openTpl(+t.dataset.i);
    }, function (el) { if (el.name === 'q') { drawTpls(); var s = $('[name="q"]', tplsRoot); s.focus(); s.setSelectionRange(s.value.length, s.value.length); } });
    byId('tpl-new').addEventListener('click', function (e) { e.stopPropagation(); openTpl(-1); });
    byId('tpl-sync').addEventListener('click', function (e) { e.stopPropagation(); tplSync = 'Just now (sample)'; templates.forEach(function (t) { if (t.status === 'In review') t.status = 'In review'; }); drawTpls(); say('Sync asked for. In the prototype no statuses change.'); });
  }
  if (tplRoot) {
    bind(tplRoot, function () { return tplDraft; }, drawTpl, function (t) {
      var a = t.dataset.act, x = tplDraft;
      if (a === 'ai') modal({ title: 'Draft with AI', s: { purpose: 'Visit reminder', lang: x.lang }, yes: 'Write draft', body: function (s) { return grid(sel('purpose', Object.keys(AIDRAFT), s.purpose, 'What is it for?') + sel('lang', ['English', 'Hindi', 'Telugu'], s.lang, 'Language')) + note('AI writes a draft. You read and change it, then send it to Meta for approval.'); },
        onYes: function (s) { x.body = AIDRAFT[s.purpose][s.lang]; x.lang = s.lang; x.vars = VARSFOR[s.purpose].slice(); if (!x.name) x.name = s.purpose + ', ' + s.lang; x.ai = true; drawTpl(); say('Draft written. Check every word.'); } });
      else if (a === 'draft' || a === 'send') {
        tplErr = !x.name.trim() ? 'Enter a name for the template.' : !x.body.trim() ? 'Write the message text.' : x.body.length > 1024 ? 'Keep the message under 1,024 characters.' : a === 'send' && x.cat === 'Marketing' && !/stop/i.test(x.body + x.b1 + x.b2) ? 'Marketing messages need a way to stop. Add “Reply STOP to stop” or a Stop messages button.' : '';
        if (tplErr) return drawTpl();
        x.status = a === 'send' ? 'In review' : 'Draft'; var copy = JSON.parse(JSON.stringify(x)); delete copy.ai;
        if (tplAt < 0) { templates.unshift(copy); tplAt = 0; } else templates[tplAt] = copy;
        drawTpls(); if (a === 'send') { say('Sent for approval. This usually takes a few hours.'); go('templates'); } else { drawTpl(); say('Draft saved.'); }
      }
      else if (a === 'del') U.ask('Delete this template?', 'It can no longer be used in chats, broadcasts or sequences.', 'Delete template', function () { templates.splice(tplAt, 1); tplDraft = null; drawTpls(); go('templates'); });
    }, function (el) {
      if (el.name === 'body') { var pre = $('.wa p', tplRoot); if (pre) pre.innerHTML = fillHtml(tplDraft, tplDraft.vars); if (varCount(el.value) !== $$('[name^="vars."]', tplRoot).length) { var at = el.selectionStart; drawTpl(); var b = $('[name="body"]', tplRoot); b.focus(); b.setSelectionRange(at, at); } }
    });
    openTpl.first = true; tplAt = 0; tplDraft = JSON.parse(JSON.stringify(templates[0])); drawTpl();
  }
  drawTpls();

  /* ================= shared inbox ================= */
  var TEAM = ['Not assigned', 'Ravi Kumar', 'Sneha N.', 'Sanjay Rao', 'Priya M.'];
  function m(dir, text, by, o) { return Object.assign({ d: dir, text: text, by: by }, o || {}); }
  /* a channel the buyer can be reached on: our sender, their address, hours left in the reply window, last time they wrote there */
  var WA1 = 'WhatsApp +91 40 4567 1200', WA2 = 'WhatsApp +91 40 4567 1201', IG = 'Instagram @sunrise.developers';
  var CHNAME = { wa: 'WhatsApp', ig: 'Instagram', sms: 'SMS' };
  function chan(from, to, hours, last) { return { from: from, to: to, hours: hours, last: last || '' }; }
  var convos = {
    'Priya Sharma': { src: 'WhatsApp', phone: '+91 98480 12345', via: 'wa', ch: { wa: chan(WA1, '+91 98480 12345', 23, 'Today, 10:05 am'), ig: chan(IG, '@priya.sharma', 0, '8 Dec') }, starred: true, labels: ['Hot buyers', 'Loan needed'], owner: 'Ravi Kumar', team: 'Skyline sales', status: 'Open', consent: 'Agreed', lang: 'English', intent: 'Asking price', mood: 'Keen', call: true,
      msgs: [m('in', 'Hi, I saw Skyline Towers on 99acres. Can you share the 3 BHK price and floor plan?', 'WhatsApp, 9:41 am'),
        m('out', 'Namaste Priya. 3 BHK homes start at ₹1.05 Cr for 1,650 sq ft. The floor plan is attached.', 'From the price list, 9:42 am', { auto: true, tick: 'read' }),
        m('out', '', '9:42 am', { auto: true, tick: 'read', file: { name: 'Skyline 3 BHK floor plan.pdf', size: '1.2 MB', img: false } }),
        m('event', 'Ravi Kumar took this conversation'),
        m('in', 'Is there any offer this month?', 'WhatsApp, 10:05 am')],
      suggest: { text: 'Yes, the early-booking offer runs until 31 December. I can walk you through it at a site visit this weekend.', fact: 'Skyline Towers offer: early booking until 31 December (price sheet, updated 8 December)' },
      summary: ['Enquired from 99acres about a 3 BHK at Skyline Towers.', 'Price list and floor plan were sent at 9:42 am.', 'Budget ₹95 L to 1.1 Cr, wants east facing.', 'Asked about this month’s offer.', 'Loan is pre-approved.'], next: 'Offer a site visit on Saturday at 3:30 pm.' },
    'Neha Kapoor': { src: 'Instagram', phone: '+91 97010 66231', via: 'ig', ch: { ig: chan(IG, '@neha.k', 23, '14 min ago'), wa: chan(WA1, '+91 97010 66231', 0) }, labels: ['NRI'], owner: 'Ravi Kumar', team: 'Green Meadows sales', status: 'Open', consent: 'Not recorded', lang: 'Hinglish', intent: 'Asking about parking', mood: 'Neutral', agent: 'replying',
      msgs: [m('in', 'Parking covered hai kya?', 'Instagram, 14 min ago', { tr: 'Is covered parking included?' }),
        m('out', 'Haan, har 3 BHK ke saath ek covered parking milti hai. Kya aap site visit karna chahengi?', 'AI chat agent, 13 min ago', { auto: true, tick: 'delivered', tr: 'Yes, every 3 BHK comes with one covered car park. Would you like to visit the site?' })],
      suggest: null, summary: ['Wrote on Instagram 14 minutes ago.', 'Asked if covered parking is included.', 'The AI agent answered from the price sheet.', 'No budget or home type yet.', 'No consent for marketing is recorded.'], next: 'Ask which home size she wants.' },
    'Rahul Verma': { src: 'WhatsApp', phone: '+91 98850 90412', via: 'wa', ch: { wa: chan(WA1, '+91 98850 90412', 21, 'Today, 10:18 am') }, owner: 'Sneha N.', team: 'Green Meadows sales', status: 'Follow-up', consent: 'Agreed', lang: 'Telugu', intent: 'Complaint', mood: 'Unhappy', complaint: true, handReason: 'The agent handed over: complaint',
      msgs: [m('event', 'Missed call at 10:02 am. Sneha N. called back at 10:12 am.'),
        m('in', '', 'Voice note, 1 h ago', { voice: '0:18', script: 'నిన్న సైట్ దగ్గర ఇరవై నిమిషాలు ఆగాను, ఎవరూ రాలేదు.', tr: 'I waited twenty minutes at the site yesterday and nobody came.' }),
        m('note', 'Visit was moved in the calendar but Rahul was not told. Please apologise and offer a new time.', 'Sneha N., 10:20 am'),
        m('out', 'క్షమించండి రాహుల్ గారు. శనివారం 11 గంటలకు మళ్ళీ రాగలరా?', 'Sneha N., 10:24 am', { tick: 'failed', why: 'WhatsApp did not accept it: network error.', tr: 'Sorry Rahul. Could you come again on Saturday at 11?' })],
      suggest: { text: 'క్షమించండి రాహుల్ గారు. మీకు అనుకూలమైన సమయానికి మేనేజర్ స్వయంగా మిమ్మల్ని కలుస్తారు.', tr: 'Sorry Rahul. Our manager will meet you personally at a time that suits you.', fact: 'No company fact used. Check before sending.' },
      summary: ['Visit yesterday did not happen as planned.', 'He waited twenty minutes and nobody came.', 'Sneha called back after a missed call at 10:12 am.', 'The apology message failed to send.', 'Flagged as a complaint for the manager.'], next: 'Manager calls today and books a new time.' },
    'Amit Mehta': { src: '99acres', phone: '+91 98490 20934', via: 'wa', ch: { wa: chan(WA2, '+91 98490 20934', 20, '2 h ago') }, owner: 'Sanjay Rao', team: 'Green Meadows sales', status: 'Open', consent: 'Opted out', lang: 'English', intent: 'Opted out', mood: 'Neutral', stopped: true,
      msgs: [m('in', '2 BHK in Kondapur, ready to move', '99acres, 3 h ago'),
        m('out', 'Namaste Amit. We have ready 2 BHK homes at Green Meadows from ₹80 L. Would you like the details?', 'From the price list, 3 h ago', { auto: true, tick: 'delivered' }),
        m('in', 'STOP', 'WhatsApp, 2 h ago'),
        m('out', 'You will not get more messages from us. Send START to get them again.', 'STOP reply, 2 h ago', { auto: true, tick: 'delivered' }),
        m('event', 'Amit opted out. Messages are blocked, manual and automatic.')],
      suggest: null, summary: ['Enquired about a ready 2 BHK in Kondapur.', 'An automatic reply offered Green Meadows from ₹80 L.', 'He replied STOP two hours ago.', 'All messages to him are blocked.', 'He can send START to hear from you again.'], next: 'Do not message. Wait for him to write START or call you.' },
    'Sana Joshi': { src: 'WhatsApp', phone: '+91 97040 11873', via: 'wa', ch: { wa: chan(WA1, '+91 97040 11873', 0, 'Yesterday, 9:10 am'), ig: chan(IG, '@sana.joshi', 0, '2 Nov') }, owner: 'Sanjay Rao', team: 'Skyline sales', status: 'Done', consent: 'Agreed', lang: 'English', intent: 'Visit confirmed', mood: 'Happy',
      msgs: [m('out', 'Namaste Sana. Your visit to Skyline Towers is booked for Sun, 6 Dec, 11:00 am. Reply 1 to confirm or 2 to change it.', 'Visit confirmation template, 5 Dec', { auto: true, tick: 'read' }),
        m('in', '1', 'WhatsApp, 5 Dec'), m('event', 'Visit marked confirmed from her reply “1”'),
        m('out', 'Thank you for visiting. How was it? Reply 1 to 5, where 5 is very good.', 'Visit feedback, 6 Dec', { auto: true, tick: 'read' }),
        m('in', '5. Thank you, see you on Sunday.', 'WhatsApp, yesterday'), m('event', 'Feedback saved on the lead: 5 of 5')],
      suggest: null, summary: ['Visit on 6 December was confirmed by reply.', 'She rated the visit 5 of 5.', 'She said she will see you on Sunday.', 'Owner is Sanjay Rao.', 'The 24-hour window is closed.'], next: 'Send the visit reminder template before Sunday.' }
  };
  var cur = 'Priya Sharma', mode = 'reply', draft = { text: '', note: '', via: '', tr: false, files: [] }, ferr = '', polish = null, showTr = {};
  var view = byId('v-inbox'), panes = view ? $$('.inbox .pane', view) : [];
  var troot = null, proot = null;
  var LABELS = ['Hot buyers', 'NRI', 'Loan needed'];
  function hours(c) { return c.ch[c.via].hours; }
  function conn(c) { return c.ch[c.via].from; }
  function trShown() { return ai('translate') && (showTr[cur] === undefined ? auto('translate') : showTr[cur]); }
  function sendTr(c) { return c.lang !== 'English' && ai('translate') && (draft.tr === undefined ? auto('translate') : draft.tr); }
  /* a complaint flagged by hand always shows; one flagged by AI follows the AI setting */
  function complaint(c) { return !!c.complaint && (!!c.byHand || ai('complaint')); }
  var TICK = { queued: ['clock', 'Queued'], sent: ['check', 'Sent'], delivered: ['checks', 'Delivered'], read: ['checks', 'Read'], failed: ['alert', 'Failed'] };
  function C() { return convos[cur]; }
  function initials(n) { return n.split(' ').map(function (x) { return x[0]; }).join('').slice(0, 2).toUpperCase(); }

  function bubble(x, i) {
    if (x.d === 'event') return '<p class="event">' + esc(x.text) + '</p>';
    if (x.d === 'note') return '<div class="bubble bubble--out vb-note"><span class="tag tag--amber">Internal note. The buyer never sees this.</span><div>' + esc(x.text) + '</div><span class="by">' + esc(x.by) + '</span></div>';
    var body = '';
    if (x.file) body += '<div class="vb-file">' + ico(x.file.img ? 'photo' : 'file') + '<div><b>' + esc(x.file.name) + '</b><span class="xs muted">' + (x.file.img ? 'Image' : 'Document') + ', ' + esc(x.file.size) + '</span></div></div>';
    if (x.voice) body += '<div class="vb-file"><button type="button" class="icon-btn" data-act="playnote" aria-label="Play voice note">' + ico('play') + '</button><div><b>Voice note, ' + esc(x.voice) + '</b><span class="xs muted">' + (ai('voicenotes') ? (auto('voicenotes') || x.asked ? 'Transcript, written by AI' : 'Transcript on request') : ai() ? 'Voice notes to text is off in AI settings' : 'AI is off, so there is no transcript') + '</span></div></div>' + (ai('voicenotes') ? (auto('voicenotes') || x.asked ? '<div>' + esc(x.script) + '</div>' : '<div class="row">' + btn('transcribe', 'Write it as text', 'file', '', i) + '</div>') : '');
    if (x.text) body += '<div>' + esc(x.text) + '</div>';
    if (x.tr && trShown()) body += '<div class="vb-tr">' + esc(x.tr) + '<span class="xs muted">Translated by AI</span></div>';
    var tick = x.tick ? '<span class="vb-tick vb-tick--' + x.tick + '">' + ico(TICK[x.tick][0]) + TICK[x.tick][1] + '</span>' : '';
    return '<div class="bubble' + (x.d === 'out' ? ' bubble--out' : '') + '">' + body + '<span class="by">' + (x.auto ? '<span class="tag tag--line">Automatic</span> ' : '') + esc(x.by) + ' ' + tick + '</span>' +
      (x.tick === 'failed' ? '<div class="row"><span class="xs vb-bad">' + esc(x.why) + '</span>' + btn('retry', 'Try again', 'refresh', '', i) + '</div>' : '') + '</div>';
  }
  function blocked(c) { return c.stopped ? 'This buyer sent STOP. No message can be sent, by hand or automatically, until they send START.' : ''; }
  function viaSelect(c) {
    var opts = ['wa', 'ig'].map(function (k) {
      var x = c.ch[k];
      return x ? '<option value="' + k + '"' + (c.via === k ? ' selected' : '') + '>' + esc(x.from) + (x.hours > 0 ? '' : ' (window closed)') + '</option>' : '<option disabled>' + CHNAME[k] + ' (buyer has not shared it)</option>';
    }).concat(['SMS (ready to connect)', 'Messenger (ready to connect)', 'Telegram (ready to connect)', 'Website chat (buyer is not on the site)'].map(function (v) { return '<option disabled>' + v + '</option>'; }));
    return '<select class="select" name="via" aria-label="Send via">' + opts.join('') + '</select>';
  }
  function moveChannel(k) {
    var c = C(), x = c.ch[k], name = CHNAME[k], who = cur.split(' ')[0];
    if (!x) return;
    var open = x.hours > 0, can = open || k === 'wa';
    var rule = open ? 'Open. ' + x.hours + ' hours left for a free reply.'
      : k === 'wa' ? (x.last ? 'Closed. ' + who + ' last wrote there ' + x.last.toLowerCase() + '.' : 'Not open. ' + who + ' has never written to you on WhatsApp.') + ' Only an approved template can be sent. A free reply opens when ' + who + ' writes back.'
        : 'Closed. Instagram allows a reply only within 24 hours of the buyer’s last message' + (x.last ? ', and that was ' + x.last : '') + '. Nothing can be sent there now.';
    modal({ title: 'Continue on ' + name + '?', yes: can ? 'Move chat' : '',
      body: function () {
        return facts([['Sends to', x.to], ['Sends from', x.from], ['Reply window', rule], ['Consent to contact', c.consent]]) +
          (k === 'wa' && c.consent !== 'Agreed' ? note('No marketing consent is recorded, so only Utility templates can be sent.') : '') +
          note(can ? 'Messages from every channel stay in this one chat.' : 'Keep the chat where it is, or call ' + who + '.');
      },
      onYes: function () {
        c.via = k; draft.files = []; polish = null; ferr = '';
        c.msgs.push(m('event', 'Chat moved to ' + name + ' by Ravi Kumar'));
        drawInbox(); say('Chat moved to ' + name + '.');
      } });
  }
  function composer(c) {
    var closed = hours(c) <= 0, stop = blocked(c), isNote = mode === 'note';
    var head = '<div class="seg" role="tablist" aria-label="What to write">' + [['reply', 'Reply'], ['note', 'Internal note']].map(function (x) { return '<button type="button" role="tab" data-act="mode" data-i="' + x[0] + '" aria-selected="' + (mode === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (isNote) return head + '<textarea class="textarea vb-notebox" name="note" rows="2" aria-label="Internal note" placeholder="Only your team sees this">' + esc(draft.note) + '</textarea><div class="row">' + btn('send', 'Add note', 'lock', 'btn--primary end') + '</div>';
    if (stop) return head + '<div class="alert alert--red">' + ico('alert') + '<div>' + esc(stop) + '</div></div><div class="row">' + btn('start', 'Buyer sent START', 'refresh') + '</div>';
    var q = /^\/(\S*)$/.exec(draft.text);
    var picker = q ? '<ul class="rows vb-pick" aria-label="Saved replies">' + (replies().filter(function (r) { return r.k.toLowerCase().indexOf('/' + q[1].toLowerCase()) === 0; }).map(function (r) { return '<li><div class="grow"><b>' + esc(r.k) + '</b><span>' + esc(r.t) + '</span></div>' + btn('usereply', 'Use', '', '', r.k) + '</li>'; }).join('') || '<li><div class="grow"><span>No saved reply starts with ' + esc(draft.text) + '.</span></div></li>') + '</ul>' : '';
    var files = draft.files.length ? '<div class="row">' + draft.files.map(function (f, i) { return '<button type="button" class="chip chip--x" data-act="dropfile" data-i="' + i + '" aria-label="Take off ' + esc(f.name) + '">' + ico(f.img ? 'photo' : 'file') + esc(f.name) + ' (' + esc(f.size) + ')' + ico('x') + '</button>'; }).join('') + '</div>' : '';
    var pol = polish && ai('polish') ? '<div class="draft vb-wide" data-ai="polish"><div class="row"><span class="xs muted">Polished by AI, not sent</span><div class="row">' + btn('usepolish', 'Use this', '', 'btn--ghost') + btn('droppolish', 'Dismiss', '', 'btn--ghost') + '</div></div><p>' + esc(polish) + '</p></div>' : '';
    var trp = sendTr(c) && draft.text.trim() ? '<p class="note vb-trp" data-ai="translate">The buyer gets it in ' + esc(c.lang) + '. Preview: “' + esc(translateOut(draft.text, c.lang)) + '”</p>' : '';
    var shut = closed && c.via === 'ig' ? '<div class="alert alert--amber">' + ico('lock') + '<div>Nothing can be sent on Instagram now. Wait for the buyer to write, or pick WhatsApp below.</div></div>' : '';
    return head + error(ferr) + shut + (closed ? '' : picker + pol + '<textarea class="textarea" name="text" rows="2" aria-label="Reply to ' + esc(cur) + '" placeholder="Write a reply. Type / for saved replies">' + esc(draft.text) + '</textarea>' + trp + files) +
      '<div class="row">' + viaSelect(c) +
      (closed ? '' : '<button type="button" class="icon-btn" data-act="attach" aria-label="Attach a file">' + ico('clip') + '</button><input type="file" name="_file" hidden accept=".jpg,.jpeg,.png,.pdf,.docx,.xlsx">') +
      (c.via === 'wa' ? btn('template', 'Template', 'file') : '') +
      (closed ? '' : btn('saved', 'Saved replies', 'bolt') + (ai('polish') ? '<button type="button" class="btn" data-act="polish" data-ai="polish">' + ico('edit') + 'Polish note</button>' : '') + (c.lang !== 'English' && ai('translate') ? '<label class="check" data-ai="translate"><input type="checkbox" name="tr"' + (sendTr(c) ? ' checked' : '') + '>Send in ' + esc(c.lang) + '</label>' : '') + btn('send', 'Send', 'send', 'btn--primary end')) + '</div>';
  }
  function translateOut(text, lang) {
    var sample = { Telugu: 'మీ సందేశం తెలుగులో ఇలా వెళ్తుంది.', Hinglish: 'Aapka message Hinglish mein aise jayega.' };
    return (sample[lang] || 'Translated text') + ' (sample translation)';
  }
  function drawThread() {
    if (!troot) return;
    var c = C(), old = $('.thread', troot), top = old ? old.scrollTop : -1, h = hours(c);
    var win = c.stopped ? '<div class="alert alert--red">' + ico('alert') + '<div><b>Opted out.</b> STOP received. All messages are blocked.</div></div>' :
      h > 0 ? '<div class="alert">' + ico('clock') + '<div><b>' + (c.via === 'ig' ? 'Reply window open.' : '24-hour window open.') + '</b> ' + h + ' hours left for a free reply on ' + CHNAME[c.via] + '.</div></div>' :
        '<div class="alert alert--amber">' + ico('lock') + '<div><b>24-hour window closed.</b> ' + (c.via === 'wa' ? 'Send an approved template. A free reply opens when the buyer writes again.' : 'Instagram allows a reply only after the buyer writes again.') + '</div></div>';
    var agent = !ai() ? (c.agent ? '<div class="banner">' + ico('info') + '<span>AI is off, so no agent replies here. Your team replies.</span></div>' : '') :
      c.agent === 'replying' ? '<div class="banner" data-ai>' + ico('bolt') + '<span><b>Agent replying.</b> It stops as soon as your team replies.</span>' + btn('takeover', 'Take over') + '</div>' :
        c.agent === 'off' ? '<div class="banner banner--brand" data-ai>' + ico('user') + '<span>You took over. The agent is quiet in this chat.</span>' + btn('handback', 'Hand back') + '</div>' :
          c.handReason ? '<div class="banner banner--brand" data-ai>' + ico('info') + '<span>' + esc(c.handReason) + '</span></div>' : '';
    var moodTags = !ai() ? tag('AI is off', 'line') : !ai('mood') ? '' : auto('mood') || c.moodOk ? '<span class="row" data-ai="mood">' + tag('Intent: ' + c.intent, 'blue') + tag('Mood: ' + c.mood, c.mood === 'Unhappy' ? 'red' : 'line') + '</span>' :
      '<span class="row" data-ai="mood">' + tag('Suggested: ' + c.intent + ', ' + c.mood.toLowerCase(), 'blue') + btn('moodok', 'Confirm', 'check', 'btn--ghost') + '</span>';
    var compTag = !complaint(c) ? '' : c.byHand || auto('complaint') ? tag('Complaint, manager told', 'red') : '<span class="row" data-ai="complaint">' + tag('Suggested: complaint', 'red') + btn('compyes', 'Tell manager', 'check', 'btn--ghost') + btn('compno', 'Not a complaint', 'x', 'btn--ghost') + '</span>';
    var tags = tag('Consent: ' + c.consent, c.consent === 'Agreed' ? 'green' : c.consent === 'Opted out' ? 'red' : 'amber') + moodTags + compTag + (c.labels || []).map(function (l) { return tag(l); }).join('');
    troot.innerHTML = '<div class="vb-strip"><div class="row">' + U.select('owner', TEAM, c.owner, 'Assigned to') + U.select('status', ['Open', 'Follow-up', 'Done'], c.status, 'Status') + U.iconBtn('assignmore', 0, 'users', 'Team and round-robin') +
      '<button type="button" class="icon-btn vb-star" data-act="star" aria-pressed="' + !!c.starred + '" aria-label="' + (c.starred ? 'Remove star' : 'Star this chat') + '">' + ico('star') + '</button>' + U.iconBtn('labels', 0, 'tag', 'Labels') +
      (ai('summary') ? '<button type="button" class="btn" data-act="summary" data-ai="summary">' + ico('report') + 'Summary</button>' : '') + (c.msgs.some(function (x) { return x.tr; }) && ai('translate') ? '<button type="button" class="btn" data-act="translate" data-ai="translate">' + ico('globe') + (trShown() ? 'Original only' : 'Translate') + '</button>' : '') + U.iconBtn('timeline', 0, 'clock', 'One timeline across all channels and calls') + '<a class="icon-btn icon-btn--plain" href="#inboxsettings" aria-label="Inbox settings">' + ico('settings') + '</a></div>' +
      '<div class="row">' + tags + '</div>' + (auto('summary') ? '<p class="xs" data-ai="summary"><b>Next step, by AI:</b> ' + esc(c.next) + '</p>' : '') + '<p class="xs muted">Replies go from ' + esc(conn(c)) + '</p></div>' +
      '<div class="thread">' + win + agent + c.msgs.map(bubble).join('') +
      (c.call ? '<div class="callcard"><span class="ic">' + ico('phone') + '</span><div><b>' + esc(cur.split(' ')[0]) + ' is calling</b><span class="xs">About the early-booking offer</span></div>' + btn('answer', 'Answer', '', 'btn--primary') + '</div>' : '') +
      (ai('suggest') && c.suggest && !c.stopped && h > 0 ? '<div class="draft" data-ai="suggest"><div class="row"><span class="xs muted">Suggested reply in ' + esc(c.lang) + ', not sent</span><div class="row">' + btn('usedraft', 'Use this', '', 'btn--ghost') + btn('editdraft', 'Edit', '', 'btn--ghost') + btn('dropdraft', 'Dismiss', '', 'btn--ghost') + '</div></div><p>' + esc(c.suggest.text) + '</p>' + (c.suggest.tr && trShown() ? '<p class="vb-tr">' + esc(c.suggest.tr) + '</p>' : '') +
        '<p class="xs muted">Fact used: <a href="#knowledge">' + esc(c.suggest.fact) + '</a></p><div class="row"><span class="xs muted">' + (c.rated ? 'Thanks, noted.' : 'Was this useful?') + '</span>' + (c.rated ? '' : '<div class="row">' + btn('up', 'Yes', 'check', 'btn--ghost') + btn('down', 'No', 'x', 'btn--ghost') + '</div>') + '</div></div>' : '') +
      '</div><div class="composer">' + composer(c) + '</div>';
    rerender(troot);
    var th = $('.thread', troot); th.scrollTop = top < 0 ? th.scrollHeight : top;
  }
  function drawProfile() {
    if (!proot) return;
    var c = C();
    var who = cur === 'Priya Sharma' ? [['Budget', '₹95 L to 1.1 Cr'], ['Looking for', '3 BHK, east facing'], ['Localities', 'Gachibowli, Kondapur']] : [['Phone', c.phone], ['Language', c.lang]];
    proot.innerHTML = '<div class="profile-top"><span class="avatar avatar--lg">' + initials(cur) + '</span><b>' + esc(cur) + '</b><div class="row">' + tag(c.consent, c.consent === 'Agreed' ? 'green' : c.consent === 'Opted out' ? 'red' : 'amber') + '</div></div>' +
      facts(who.concat([['Owner', c.owner], ['Team', c.team], ['Labels', (c.labels || []).join(', ') || 'None']])) +'<ol class="timeline">' + timeline(c).slice(-3).map(function (t) { return '<li><time>' + esc(t[0]) + '</time>' + esc(t[1]) + '</li>'; }).join('') + '</ol>' +
      '<div class="row">' + btn('timeline', 'Full timeline', 'clock') + btn('payorder', 'Send payment link', 'rupee') + '<a class="btn" href="#lead">Open lead</a></div>';
  }
  function timeline(c) {
    var base = { 'Priya Sharma': [['8 Dec', 'Instagram: asked about amenities'], ['Today, 9:41 am', '99acres: enquiry'], ['Today, 9:42 am', 'WhatsApp: price list and floor plan sent'], ['Today, 9:50 am', 'Website: opened the brochure'], ['Today, 10:05 am', 'WhatsApp: asked about the offer'], ['Today, 10:12 am', 'Call: in, 4 min 5 sec, Ravi Kumar']],
      'Neha Kapoor': [['Today, 9:30 am', 'Call: missed'], ['Today, 9:58 am', 'Instagram: asked about parking'], ['Today, 9:59 am', 'AI chat agent replied']],
      'Rahul Verma': [['Yesterday, 11:00 am', 'Site visit: not met'], ['Today, 10:02 am', 'Call: missed'], ['Today, 10:12 am', 'Call: out, Sneha N.'], ['Today, 10:18 am', 'WhatsApp: voice note']],
      'Amit Mehta': [['Yesterday, 6:40 pm', 'Call: AI voice agent took details'], ['Today, 7:20 am', '99acres: enquiry'], ['Today, 8:10 am', 'WhatsApp: STOP']],
      'Sana Joshi': [['5 Dec', 'WhatsApp: visit confirmed by reply 1'], ['6 Dec', 'Site visit done'], ['Yesterday', 'WhatsApp: rated 5 of 5']] };
    return base[cur] || [['Today', 'Conversation started']];
  }
  /* an agent sees the chats of their own leads only */
  function isAgent() { return !!window.vbState && window.vbState.role() === 'agent'; }
  function own(n) { return !isAgent() || (!!window.vbCrm && window.vbCrm.owns(n)); }
  var baseCounts = null, baseTo = null, seenRole = '';
  function ownCounts() {
    var links = $$('.folders a', view), rail = $('.rail a[href="#inbox"] .count');
    if (!baseCounts) baseCounts = { folders: links.map(function (a) { var n = $('.count', a); return n ? n.textContent : ''; }), rail: rail ? rail.textContent : '' };
    var mine = Object.keys(convos).filter(own);
    links.forEach(function (a, i) {
      var n = $('.count', a); if (!n) return;
      if (!isAgent()) { n.textContent = baseCounts.folders[i]; return; }
      var copy = a.cloneNode(true); $('.count', copy).remove();
      var key = copy.textContent.trim();
      n.textContent = mine.filter(function (x) { return inFolder(x, convos[x], key); }).length;
    });
    $$('.rail a[href="#inbox"] .count').forEach(function (c) { c.textContent = isAgent() ? mine.length : baseCounts.rail; });
    var to = byId('dm-to');
    if (to) {
      if (baseTo === null) baseTo = to.innerHTML;
      var role = isAgent() ? 'agent' : 'all';
      if (role !== seenRole) { seenRole = role; to.innerHTML = baseTo; $$('option', to).forEach(function (o) { if (!own(o.textContent)) o.remove(); }); U.enhance(to.parentNode); }
    }
  }
  function inFolder(n, c, key) {
    return key === 'Assigned to me' ? c.owner === (isAgent() ? 'Sanjay Rao' : 'Ravi Kumar') : key === 'Not assigned' ? c.owner === 'Not assigned' : key === 'Complaints' ? complaint(c) : key === 'Calls' ? n === 'Rahul Verma' || !!c.call : key === 'Starred' ? !!c.starred : LABELS.indexOf(key) > -1 ? (c.labels || []).indexOf(key) > -1 : key === 'WhatsApp' || key === 'Instagram' ? CHNAME[c.via] === key : true;
  }
  function drawList() {
    if (!view) return;
    ownCounts();
    var seg = $('.seg [aria-selected="true"]', panes[1]), st = seg ? seg.textContent.trim() : 'Open';
    var folder = $('.folders a[aria-current="true"]', view), key = 'All inboxes';
    if (folder) { var copy = folder.cloneNode(true), n0 = $('.count', copy); if (n0) n0.remove(); key = copy.textContent.trim(); }
    var shown = 0;
    $$('.convo', view).forEach(function (a) {
      var n = $('.name', a).textContent.trim(), c = convos[n]; if (!c) return;
      var row = $('.row', a), src = $('.src', row);
      if (src) {
        if (!a.srcChip) a.srcChip = src.outerHTML;
        /* the chip follows the channel the chat is on now */
        row.innerHTML = c.via === (c.src === 'Instagram' ? 'ig' : 'wa') ? a.srcChip : '<span class="src src--' + CHNAME[c.via].toLowerCase() + '"><span class="src-mark" aria-hidden="true">' + ico(c.via === 'ig' ? 'instagram' : 'whatsapp') + '</span>' + CHNAME[c.via] + '</span>';
        row.insertAdjacentHTML('beforeend', (c.starred ? '<span class="tag tag--line" role="img" aria-label="Starred">' + ico('star') + '</span>' : '') + (c.call ? '<span class="tag tag--lime">Call waiting</span>' : '') + (c.stopped ? tag('Opted out', 'red') : '') + (complaint(c) ? tag('Complaint', 'red') : '') + (c.agent === 'replying' && ai() ? tag('Agent replying', 'blue') : '') + tag(c.owner === 'Ravi Kumar' ? 'You' : c.owner, c.owner === 'Ravi Kumar' ? 'brand' : 'line'));
      }
      var ok = own(n) && c.status === st && inFolder(n, c, key);
      a.hidden = !ok; if (ok) shown++;
    });
    var empty = $('.vb-none', panes[1]);
    if (!empty) { empty = d.createElement('p'); empty.className = 'vb-none muted'; panes[1].appendChild(empty); }
    empty.textContent = shown ? '' : 'No ' + st.toLowerCase() + ' conversations in ' + key + '.';
  }
  function drawInbox() {
    if (!own(cur)) cur = Object.keys(convos).filter(own)[0] || cur;
    $$('.convo', view).forEach(function (a) { if ($('.name', a).textContent.trim() === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    drawThread(); drawProfile(); drawList(); var c = C(); var nm = $('.person b', panes[2]), av = $('.person .avatar', panes[2]); if (nm) nm.textContent = cur; if (av) av.textContent = cur.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2); var sub = $('.person b + span', panes[2]); if (sub) sub.textContent = c.src + ', ' + c.phone; }
  function deliver(x) {
    ['sent', 'delivered', 'read'].forEach(function (t, i) { setTimeout(function () { x.tick = t; if (C().msgs.indexOf(x) > -1) drawThread(); }, 700 * (i + 1)); });
  }
  function push(x) { C().msgs.push(x); drawThread(); var th = $('.thread', troot); th.scrollTop = th.scrollHeight; }
  function post(x) {
    var c = C(); x.tick = 'queued'; x.d = 'out';
    if (c.agent === 'replying') { c.agent = 'off'; c.msgs.push(m('event', 'The agent stopped because your team replied.')); }
    push(x); deliver(x); drawList();
  }
  function templatePicker() {
    var c = C(), names = approved().map(function (t) { return t.name; });
    if (c.via !== 'wa') { say('Templates go on WhatsApp. Move the chat there first.'); return; }
    modal({ title: 'Send a template', s: { name: names[0], values: {} }, yes: 'Send template',
      body: function (s) {
        var t = tplByName(s.name), vals = t.vars.map(function (k, i) { if (s.values['v' + i] === undefined || s.of !== s.name) s.values['v' + i] = k === 'Buyer name' ? cur.split(' ')[0] : SAMPLE[k]; return inp('values.v' + i, s.values['v' + i], k); }).join('');
        s.of = s.name;
        return sel('name', names, s.name, 'Approved templates') + grid(vals) + '<span class="label">Preview</span><div class="wa"><p data-pre>' + esc(t.body.replace(/\{(\d+)\}/g, function (a, n) { return s.values['v' + (n - 1)] || a; })) + '</p></div>';
      },
      after: function (el, s) { if (el.name.indexOf('values.') === 0) { var t = tplByName(s.name); $('[data-pre]', mbox).textContent = t.body.replace(/\{(\d+)\}/g, function (a, n) { return s.values['v' + (n - 1)] || a; }); } },
      onYes: function (s) {
        if (c.stopped) return blocked(c);
        var t = tplByName(s.name); if (t.vars.some(function (k, i) { return !String(s.values['v' + i]).trim(); })) return 'Fill in every detail before sending.';
        if (t.cat === 'Marketing' && c.consent !== 'Agreed') return 'No marketing consent is recorded for this buyer. Pick a Utility template.';
        post(m('out', t.body.replace(/\{(\d+)\}/g, function (a, n) { return s.values['v' + (n - 1)]; }), 'Template: ' + t.name + ', just now'));
        say('Template queued. Nothing is sent in the prototype.');
      } });
  }
  function showSummary() {
    var c = C();
    var saved = auto('summary') || c.sumSaved;
    modal({ title: 'Conversation summary', yes: saved ? '' : 'Save to the lead', onYes: function () { c.sumSaved = true; say('Summary saved on the lead.'); },
      body: function () { return '<ul class="rows">' + c.summary.map(function (l) { return '<li><div class="grow"><span>' + esc(l) + '</span></div></li>'; }).join('') + '</ul><div class="alert">' + ico('bolt') + '<div><b>Next step.</b> ' + esc(c.next) + '</div></div><p class="xs muted">' + (saved ? 'Written by AI and saved on the lead. Check before you act on it.' : 'Suggested by AI, not saved. Check it before you save.') + '</p>'; } });
  }
  function showTimeline() {
    modal({ title: 'Everything with ' + cur, body: function () { return '<ol class="timeline">' + timeline(C()).map(function (t) { return '<li><time>' + esc(t[0]) + '</time>' + esc(t[1]) + '</li>'; }).join('') + '</ol><p class="note">All channels and calls, oldest first.</p>'; } });
  }
  function threadClick(t) {
    var a = t.dataset.act, i = t.dataset.i, c = C();
    if (a === 'mode') { mode = i; ferr = ''; drawThread(); }
    else if (a === 'send') {
      if (mode === 'note') { if (!draft.note.trim()) { say('Write the note first.'); return; } push(m('note', draft.note.trim(), 'Ravi Kumar, just now')); draft.note = ''; drawThread(); return; }
      if (blocked(c) || hours(c) <= 0) return;
      if (!draft.text.trim() && !draft.files.length) { say('Type a reply first.'); return; }
      var text = draft.text.trim(), tr = sendTr(c) && text;
      draft.files.forEach(function (f) { post(m('out', '', 'Ravi Kumar, just now', { file: f })); });
      if (text) post(m('out', tr ? translateOut(text, c.lang) : text, 'Ravi Kumar, just now', tr ? { tr: text } : {}));
      draft.text = ''; draft.files = []; polish = null; ferr = ''; drawThread();
    }
    else if (a === 'retry') { var x = c.msgs[+i]; if (blocked(c)) { say(blocked(c)); return; } x.tick = 'queued'; x.why = ''; drawThread(); deliver(x); }
    else if (a === 'attach') $('[name="_file"]', troot).click();
    else if (a === 'dropfile') { draft.files.splice(+i, 1); drawThread(); }
    else if (a === 'saved') { draft.text = '/'; drawThread(); $('[name="text"]', troot).focus(); }
    else if (a === 'usereply') { draft.text = replies().filter(function (r) { return r.k === i; })[0].t; drawThread(); $('[name="text"]', troot).focus(); }
    else if (a === 'template') templatePicker();
    else if (a === 'polish') {
      var note_ = draft.text.trim();
      if (!note_ || note_ === '/') { say('Type a short note first, such as “visit sat 11 ok”.'); return; }
      polish = 'Namaste ' + cur.split(' ')[0] + '. ' + note_.charAt(0).toUpperCase() + note_.slice(1).replace(/[.?!]*$/, '') + '. Please tell me if that works for you.'; drawThread();
    }
    else if (a === 'usepolish') { draft.text = polish; polish = null; drawThread(); }
    else if (a === 'droppolish') { polish = null; drawThread(); }
    else if (a === 'usedraft') { post(m('out', c.suggest.text, 'Ravi Kumar, just now', c.suggest.tr ? { tr: c.suggest.tr } : {})); c.suggest = null; drawThread(); }
    else if (a === 'editdraft') { mode = 'reply'; draft.text = c.suggest.text; c.suggest = null; drawThread(); var box = $('[name="text"]', troot); if (box) box.focus(); }
    else if (a === 'dropdraft') { c.suggest = null; drawThread(); say('Suggestion removed.'); }
    else if (a === 'up') { c.rated = true; drawThread(); }
    else if (a === 'down') modal({ title: 'What was wrong?', s: { why: 'Wrong fact', more: '' }, yes: 'Send feedback', body: function (s) { return sel('why', ['Wrong fact', 'Wrong tone', 'Wrong language', 'Not needed'], s.why, 'Reason') + grid(area('more', s.more, 'Anything else (optional)', 2)); }, onYes: function () { c.rated = true; drawThread(); say('Feedback saved.'); } });
    else if (a === 'takeover') { c.agent = 'off'; c.msgs.push(m('event', 'Ravi Kumar took over from the agent')); c.owner = 'Ravi Kumar'; drawInbox(); }
    else if (a === 'handback') { c.agent = 'replying'; c.msgs.push(m('event', 'Handed back to the agent')); drawInbox(); }
    else if (a === 'start') { c.stopped = false; c.consent = 'Agreed'; c.intent = 'Wants to hear again'; c.msgs.push(m('in', 'START', 'WhatsApp, just now'), m('event', 'Amit sent START. Messages are allowed again.')); drawInbox(); }
    else if (a === 'summary') showSummary();
    else if (a === 'translate') { showTr[cur] = !trShown(); drawThread(); }
    else if (a === 'transcribe') { c.msgs[+i].asked = true; drawThread(); }
    else if (a === 'moodok') { c.moodOk = true; drawThread(); say('Saved on the lead.'); }
    else if (a === 'compyes') { c.byHand = true; drawInbox(); say('The manager is told.'); }
    else if (a === 'compno') { c.complaint = false; drawInbox(); say('Flag cleared.'); }
    else if (a === 'star') { c.starred = !c.starred; drawInbox(); say(c.starred ? 'Added to Starred.' : 'Removed from Starred.'); }
    else if (a === 'labels') labelDialog();
    else if (a === 'timeline') showTimeline();
    else if (a === 'playnote') say('Voice notes do not play in the prototype.');
    else if (a === 'answer') { c.call = false; var lc = byId('lead-call'); if (lc) lc.click(); drawInbox(); }
    else if (a === 'assignmore') modal({ title: 'Assign this chat', s: { team: c.team, owner: c.owner, rr: false }, yes: 'Assign', body: function (s) {
      return grid(sel('team', ['Skyline sales', 'Green Meadows sales', 'Lake Vista sales'], s.team, 'Team') + sel('owner', TEAM, s.owner, 'Person')) + check('rr', s.rr, 'Give it to the next person in turn') + note(s.rr ? 'Next in turn is Sneha N.' : 'New chats go round the team in turn. Change this in inbox settings.'); },
      onYes: function (s) { c.team = s.team; c.owner = s.rr ? 'Sneha N.' : s.owner; c.msgs.push(m('event', c.owner === 'Not assigned' ? 'Moved to ' + c.team + ', not assigned' : 'Assigned to ' + c.owner + ', ' + c.team)); drawInbox(); } });
    else if (a === 'complaint') { c.complaint = !complaint(c); c.byHand = c.complaint; drawInbox(); }
  }
  function addFolder(name) {
    var folders = $('.folders', view); if (!folders) return;
    var a = d.createElement('a'); a.href = '#inbox'; a.innerHTML = ico('tag') + esc(name);
    folders.insertBefore(a, $('a[href="#repmessages"]', folders));
  }
  function labelDialog() {
    var c = C(), s = { fresh: '' };
    LABELS.forEach(function (l, i) { s['l' + i] = (c.labels || []).indexOf(l) > -1; });
    modal({ title: 'Labels for ' + cur, s: s, yes: 'Save labels',
      body: function (s) { return '<div class="stack">' + LABELS.map(function (l, i) { return check('l' + i, s['l' + i], l); }).join('') + '</div>' + grid(inp('fresh', s.fresh, 'New label (optional)', ' placeholder="For example: Investor" maxlength="24"')); },
      onYes: function (s) {
        var name = s.fresh.trim();
        if (name && LABELS.some(function (l) { return l.toLowerCase() === name.toLowerCase(); })) return 'That label is already in the list. Tick it instead.';
        var chosen = LABELS.filter(function (l, i) { return s['l' + i]; });
        if (name) { LABELS.push(name); chosen.push(name); addFolder(name); }
        c.labels = chosen; drawInbox(); say('Labels saved.');
      } });
  }
  if (view && panes.length >= 3) {
    var pane = panes[2];
    $$('.thread, .composer', pane).forEach(function (x) { x.remove(); });
    troot = d.createElement('div'); troot.className = 'vb-thread'; pane.appendChild(troot);
    var more = $('.pane-head [aria-label="More"]', pane);
    if (more) {
      var flag = d.createElement('button'); flag.type = 'button'; flag.className = 'icon-btn icon-btn--plain'; flag.setAttribute('aria-label', 'Flag as complaint, or clear the flag'); flag.innerHTML = ico('alert');
      flag.addEventListener('click', function (e) { e.stopPropagation(); threadClick({ dataset: { act: 'complaint' } }); say(C().complaint ? 'Flagged. The manager is told.' : 'Flag cleared.'); });
      more.parentNode.replaceChild(flag, more);
    }
    U.own(troot, function (el) {
      if (el.name === 'note') draft.note = el.value;
      if (el.name === 'text') {
        var was = /^\/\S*$/.test(draft.text), is = /^\/\S*$/.test(el.value); draft.text = el.value; ferr = '';
        if (was || is || draft.tr) { drawThread(); var b = $('[name="text"]', troot); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
      }
    }, function (el) {
      var c = C();
      if (el.name === '_file') {
        var f = el.files[0]; if (!f) return;
        ferr = !/\.(jpe?g|png|pdf|docx|xlsx)$/i.test(f.name) ? 'This file type cannot be sent. Choose a JPG, PNG, PDF, Word or Excel file.' : f.size > 16 * 1048576 ? 'This file is over 16 MB. Choose a smaller one.' : '';
        if (!ferr) draft.files.push({ name: f.name, size: f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB', img: /\.(jpe?g|png)$/i.test(f.name) });
        setTimeout(drawThread, 0);
      }
      else if (el.name === 'owner') { c.owner = el.value; c.msgs.push(m('event', el.value === 'Not assigned' ? 'Unassigned' : 'Assigned to ' + el.value)); setTimeout(drawInbox, 0); }
      else if (el.name === 'status') { c.status = el.value; say('Marked ' + el.value.toLowerCase() + '.'); setTimeout(drawList, 0); }
      else if (el.name === 'tr') { draft.tr = el.checked; setTimeout(drawThread, 0); }
      else if (el.name === 'via' && el.value !== c.via) { var to = el.value; setTimeout(function () { drawThread(); moveChannel(to); }, 0); }
    }, threadClick);
    troot.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && e.target.name === 'text') { e.preventDefault(); threadClick({ dataset: { act: 'send' } }); } });
    var prof = $('#v-inbox .pane--profile .profile');
    if (prof) { proot = prof; U.own(prof, function () {}, function () {}, function (t) { if (t.dataset.act === 'timeline') showTimeline(); else if (t.dataset.act === 'payorder' && window.vbWork) window.vbWork.storeOrder(cur); }); }
    $$('.convo', view).forEach(function (a) {
      a.addEventListener('click', function () { var n = $('.name', a).textContent.trim(); if (!convos[n]) return; cur = n; mode = 'reply'; draft = { text: '', note: '', files: [] }; ferr = ''; polish = null; drawInbox(); });
    });
    var folders = $('.folders', view);
    if (folders) {
      var grp = $('.grp', folders), cf = d.createElement('a'); cf.href = '#inbox'; cf.innerHTML = ico('alert') + 'Complaints'; folders.insertBefore(cf, grp);
      var rep = d.createElement('a'); rep.href = '#repmessages'; rep.innerHTML = ico('report') + 'Messaging report'; folders.appendChild(rep);
      var set = d.createElement('a'); set.href = '#inboxsettings'; set.innerHTML = ico('settings') + 'Inbox settings'; folders.appendChild(set);
      folders.addEventListener('click', function (e) {
        var a = e.target.closest('a[href="#inbox"]'); if (!a) return;
        e.preventDefault(); $$('a', folders).forEach(function (x) { x.removeAttribute('aria-current'); }); a.setAttribute('aria-current', 'true'); setTimeout(drawList, 0);
      });
    }
    $$('.seg button', panes[1]).forEach(function (b) { b.addEventListener('click', function () { setTimeout(function () { $$('.seg button', panes[1]).forEach(function (x) { x.setAttribute('aria-selected', x === b); }); drawList(); }, 0); }); });
    /* links that a narrow screen would otherwise lose with the folder pane */
    var tools = $('.list-tools', panes[1]);
    if (tools) tools.insertAdjacentHTML('beforeend', '<nav class="row vb-links" aria-label="Inbox pages"><a class="link" href="#templates">Templates</a><a class="link" href="#repmessages">Report</a><a class="link" href="#inboxsettings">Settings</a></nav>');
    var mf = byId('msg-form');
    if (mf) d.addEventListener('submit', function (e) {
      if (e.target !== mf) return;
      e.preventDefault(); e.stopPropagation();
      var to = byId('dm-to').value, text = byId('dm-text').value.trim();
      if (!text) { say('Type a message first.'); return; }
      var a = $$('.convo', view).filter(function (x) { return $('.name', x).textContent.trim() === to; })[0];
      if (!a || !convos[to]) { say('Open the lead and start the chat from there.'); return; }
      a.hidden = false; a.click();
      if (blocked(C())) { say(blocked(C())); return; }
      if (hours(C()) <= 0) { say('The 24-hour window is closed. Send a template instead.'); return; }
      mf.reset(); byId('dlg-msg').close(); post(m('out', text, 'Ravi Kumar, just now'));
    }, true);
    d.addEventListener('vb:ai', drawInbox);
    d.addEventListener('vb:role', drawInbox);
    window.addEventListener('hashchange', function () { if (location.hash === '#inbox') drawInbox(); });
    drawInbox();
  }

  /* ================= inbox settings ================= */
  var insRoot = byId('ins-root');
  if (insRoot) (function () {
    var itab = 'hours', err = '';
    var S = {
      nums: [{ n: 'WhatsApp +91 40 4567 1200', days: 'Monday to Saturday', from: '9:00 am', to: '7:00 pm', auto: true, text: 'Namaste. Our team is away now. We reply from 9 am. Send your question and we will get back to you.', t1: true, t2: false, t3: false },
        { n: 'WhatsApp +91 40 4567 1201', days: 'Every day', from: '10:00 am', to: '6:00 pm', auto: false, text: 'Thank you for writing. We will reply in the morning.', t1: false, t2: true, t3: false },
        { n: IG, days: 'Every day', from: '9:00 am', to: '9:00 pm', auto: true, text: 'Thank you for your message. Our team replies from 9 am.', t1: true, t2: true, t3: true }],
      stop: ['STOP', 'UNSUBSCRIBE', 'बंद करो'], newStop: '', stopReply: 'You will not get more messages from us. Send START to get them again.', start: 'START', startReply: 'Welcome back. You will get our messages again.',
      visit: { send: 'As soon as the visit is booked', confirm: 'Namaste {buyer}. Your visit to {project} is on {time}. Reply 1 to confirm or 2 to change.', yes: '1', change: '2', remind: '1 day before', feedback: true, fbText: 'Thank you for visiting. How was it? Reply 1 to 5, where 5 is very good.', fbWhen: '2 hours after the visit' },
      rr: true, members: [{ n: 'Ravi Kumar', on: true }, { n: 'Sneha N.', on: true }, { n: 'Sanjay Rao', on: true }, { n: 'Priya M.', on: false }], skip: true, maxOpen: '25', fallback: 'Ravi Kumar',
      cad: [{ n: 'No reply after the price list', days: '1, 3, 7', on: true }, { n: 'After a site visit', days: '1, 4, 10, 20', on: true }]
    };
    var TEAMS = ['Skyline sales', 'Green Meadows sales', 'Lake Vista sales'];
    function body() {
      if (itab === 'hours') return '<p class="muted">Each number has its own hours and after-hours reply.</p>' + S.nums.map(function (n, i) {
        return '<div class="ed-item"><h4>' + esc(n.n) + '</h4>' + grid(sel('nums.' + i + '.days', ['Every day', 'Monday to Saturday', 'Monday to Friday'], n.days, 'Open days') + sel('nums.' + i + '.from', ['8:00 am', '9:00 am', '10:00 am'], n.from, 'From') + sel('nums.' + i + '.to', ['6:00 pm', '7:00 pm', '8:00 pm', '9:00 pm'], n.to, 'Until')) +
          check('nums.' + i + '.auto', n.auto, 'Send an after-hours reply') + (n.auto ? grid(area('nums.' + i + '.text', n.text, 'After-hours reply', 2, 'Sent once per chat, never after STOP.')) : '') + '</div>';
      }).join('');
      if (itab === 'stop') return note('STOP always works and cannot be switched off. It blocks manual and automatic messages.') + '<h4>Words that stop messages</h4><div class="row">' + S.stop.map(function (w, i) { return i ? '<button type="button" class="chip chip--x" data-act="dropstop" data-i="' + i + '" aria-label="Remove ' + esc(w) + '">' + esc(w) + ico('x') + '</button>' : '<span class="tag tag--brand">STOP, always on</span>'; }).join('') + '</div>' +
        '<div class="input-group">' + U.input('newStop', S.newStop, 'Add a stop word', ' placeholder="Add another word"') + btn('addstop', 'Add word', 'plus') + '</div>' + grid(area('stopReply', S.stopReply, 'Reply after STOP', 2) + inp('start', S.start, 'Word that starts messages again') + area('startReply', S.startReply, 'Reply after START', 2));
      if (itab === 'visit') { var v = S.visit; return grid(sel('visit.send', ['As soon as the visit is booked', 'The evening before', 'The morning of the visit'], v.send, '1. Ask the buyer to confirm') + sel('visit.remind', ['1 day before', '3 hours before', 'No reminder'], v.remind, '2. Send a reminder') + area('visit.confirm', v.confirm, 'Confirmation message', 3, 'Needs an approved template outside the 24-hour window.') + inp('visit.yes', v.yes, 'Reply that confirms') + inp('visit.change', v.change, 'Reply that asks to change')) +
        '<ul class="rows">' + sw('visit.feedback', v.feedback, '3. Ask for feedback', 'Saved on the lead') + '</ul>' + (v.feedback ? grid(area('visit.fbText', v.fbText, 'Feedback message', 2) + sel('visit.fbWhen', ['2 hours after the visit', 'The next morning'], v.fbWhen, 'When to ask')) : ''); }
      if (itab === 'assign') return '<ul class="rows">' + sw('rr', S.rr, 'Give new chats to people in turn', 'Round-robin. Returning buyers stay with their owner.') + sw('skip', S.skip, 'Skip people who are away', 'Uses leave and working hours') + '</ul><h4>Who takes new chats</h4><ul class="rows">' + S.members.map(function (p, i) { return sw('members.' + i + '.on', p.on, p.n, p.on ? 'In the rotation' : 'Not in the rotation'); }).join('') + '</ul>' + grid(inp('maxOpen', S.maxOpen, 'Most open chats for one person', ' inputmode="numeric"') + sel('fallback', ['Ravi Kumar', 'Sneha N.', 'Leave not assigned'], S.fallback, 'If nobody is free, give it to'));
      if (itab === 'teams') return '<p class="muted">Which teams may use each number.</p>' + table(['Number'].concat(TEAMS), S.nums.map(function (n, i) { return '<tr><td><b>' + esc(n.n) + '</b></td>' + [1, 2, 3].map(function (k) { return '<td><label class="check"><input type="checkbox" name="nums.' + i + '.t' + k + '"' + (n['t' + k] ? ' checked' : '') + ' aria-label="' + esc(TEAMS[k - 1] + ' uses ' + n.n) + '"></label></td>'; }).join('') + '</tr>'; }).join(''));
      return '<p class="muted">A cadence is a set of follow-up days. Sequences use it to chase quiet buyers.</p>' + S.cad.map(function (c, i) { return '<div class="ed-item">' + grid(inp('cad.' + i + '.n', c.n, 'Cadence name') + inp('cad.' + i + '.days', c.days, 'Follow up on days', ' placeholder="1, 3, 7"')) + '<div class="row row--between">' + check('cad.' + i + '.on', c.on, 'In use') + U.iconBtn('dropcad', i, 'trash', 'Remove cadence') + '</div></div>'; }).join('') + '<div class="row">' + btn('addcad', 'Add cadence', 'plus') + '<a class="btn" href="#sequences">Open sequences</a></div>';
    }
    function render() {
      insRoot.innerHTML = card('', tabs([['hours', 'Hours and after-hours'], ['stop', 'Consent and STOP'], ['visit', 'Visit messages'], ['assign', 'Assignment'], ['teams', 'Numbers and teams'], ['cad', 'Follow-up cadences']], itab, 'Inbox settings') + error(err) + body() + '<div class="row row--end conn-foot">' + btn('save', 'Save', '', 'btn--primary') + '</div>');
      rerender(insRoot);
    }
    bind(insRoot, function () { return S; }, render, function (t) {
      var a = t.dataset.act, i = +t.dataset.i;
      if (t.dataset.tab) { itab = t.dataset.tab; err = ''; render(); }
      else if (a === 'addstop') { var w = S.newStop.trim().toUpperCase(); err = !w ? 'Type the word first.' : S.stop.indexOf(w) > -1 ? 'This word is already listed.' : /\s.*\s/.test(w) ? 'Use one or two words.' : ''; if (!err) { S.stop.push(w); S.newStop = ''; } render(); }
      else if (a === 'dropstop') { S.stop.splice(i, 1); render(); }
      else if (a === 'addcad') { S.cad.push({ n: '', days: '', on: false }); render(); }
      else if (a === 'dropcad') { S.cad.splice(i, 1); render(); }
      else if (a === 'save') {
        err = '';
        if (S.cad.some(function (c) { return !c.n.trim() || !/^\s*\d+(\s*,\s*\d+)*\s*$/.test(c.days); })) err = 'Give every cadence a name and days such as 1, 3, 7.';
        if (S.visit.yes.trim() === S.visit.change.trim()) err = 'Use different replies to confirm and to change.';
        if (S.nums.some(function (n) { return n.auto && !n.text.trim(); })) err = 'Write the after-hours reply, or switch it off.';
        render(); if (!err) say('Inbox settings saved.');
      }
    });
    render();
  })();

  /* ================= messaging report ================= */
  var repRoot = byId('rep-msg-root');
  if (repRoot) (function () {
    var F = { period: 'Last 30 days', channel: 'All channels' };
    var SCALE = { 'Today': .04, 'Last 7 days': .27, 'Last 30 days': 1, 'Last 90 days': 2.8 }, CH = { 'All channels': 1, 'WhatsApp': .81, 'Instagram': .12, 'SMS': 0, 'Website chat': .07 };
    function n(v) { return Math.round(v * SCALE[F.period] * CH[F.channel]).toLocaleString('en-IN'); }
    function render() {
      var none = !CH[F.channel];
      var rows = function (list) { return list.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + n(r[1]) + '</td><td>' + n(r[1] * .97) + '</td><td>' + n(r[1] * .82) + '</td><td>' + n(r[1] * .014) + '</td><td>' + (none ? 'No replies' : r[2]) + '</td></tr>'; }).join(''); };
      var head = ['Sent', 'Delivered', 'Read', 'Failed', 'Reply time'];
      repRoot.innerHTML = '<div class="row">' + U.select('period', Object.keys(SCALE), F.period, 'Period') + U.select('channel', Object.keys(CH), F.channel, 'Channel') + '</div>' +
        (none ? note('SMS is ready to connect. Nothing has been sent on it yet.') : '') +
        kpis([['Sent', n(8420)], ['Delivered', n(8190)], ['Read', n(6905)], ['Failed', n(121)]]) + kpis([['Replies received', n(2310)], ['First reply time', none ? 'No data' : '4 min'], ['Sent by automation', n(3540)], ['Opt-outs', n(37)]]) +
        card('By person', table(['Person'].concat(head), rows([['Ravi Kumar', 1820, '3 min'], ['Sneha N.', 1510, '5 min'], ['Sanjay Rao', 1150, '8 min'], ['Priya M.', 400, '11 min'], ['Automatic messages', 3540, 'At once']]))) +
        card('By number', table(['Number'].concat(head), rows([['+91 40 4567 1200', 5210, '4 min'], ['+91 40 4567 1201', 2190, '6 min'], ['@sunrise.developers', 1020, '9 min']]))) +
        '<div class="grid-2">' + card('Automatic and manual', [['Sent by a person', 58], ['Automatic', 42]].map(function (r) { return '<div class="stack"><div class="row row--between"><span>' + r[0] + '</span><b>' + r[1] + '%</b></div><span class="meter"><i style="inline-size:' + r[1] + '%"></i></span></div>'; }).join('')) +
        card('Why messages failed', facts([['Number not on WhatsApp', n(61)], ['Window closed', n(28)], ['Blocked by the buyer', n(19)], ['Network error', n(13)]])) + '</div><p class="note">Sample figures.</p>';
      rerender(repRoot);
    }
    bind(repRoot, function () { return F; }, render, function () {});
    render();
    byId('rep-msg-export').addEventListener('click', function (e) {
      e.stopPropagation();
      var rows = [['Period', 'Channel', 'Section', 'Name', 'Sent', 'Delivered', 'Read', 'Failed', 'Reply time']];
      $$('table', repRoot).forEach(function (t, i) {
        $$('tbody tr', t).forEach(function (tr) { rows.push([F.period, F.channel, ['By person', 'By number'][i]].concat($$('td', tr).map(function (c) { return c.textContent.trim(); }))); });
      });
      saveCsv('message-report.csv', rows);
    });
  })();

  /* ================= messaging channels ================= */
  var chRoot = byId('channels-root');
  if (chRoot) (function () {
    var ch = 'whatsapp', err = '';
    var S = {
      wa: [{ no: '+91 40 4567 1200', name: 'Sunrise Developers', state: 'Ready to connect', quality: 'Not checked', limit: 'Not checked', checked: 'Never', waba: '1020 4455 7788 901', pid: '5566 7788 9900 112', t1: true, t2: false, t3: false, media: true },
        { no: '+91 40 4567 1201', name: 'Green Meadows', state: 'Ready to connect', quality: 'Not checked', limit: 'Not checked', checked: 'Never', waba: '1020 4455 7788 901', pid: '5566 7788 9900 113', t1: false, t2: true, t3: false, media: true }],
      ig: { page: 'Sunrise Developers', account: 'sunrise.developers', dm: true, comments: false, how: 'Reply under the comment, then send a DM', words: 'price, details, brochure' },
      fb: { page: 'Choose a page', on: false }, tg: { token: '', name: '', hook: 'Not set' }, sms: { provider: 'Choose a provider', header: '', dlt: '', reports: true }
    };
    var TABS = [['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['messenger', 'Messenger'], ['telegram', 'Telegram'], ['sms', 'SMS']];
    var TEAMS = ['Skyline sales', 'Green Meadows sales', 'Lake Vista sales'];
    function body() {
      if (ch === 'whatsapp') return '<p class="muted">Connect with the Meta sign-up. Your plan allows 3 numbers, ' + S.wa.length + ' used.</p><div class="row">' + btn('meta', 'Connect with Meta', 'whatsapp', 'btn--primary') + btn('sync', 'Sync templates from Meta', 'refresh') + '<a class="btn" href="#templates">Open templates</a></div><p class="xs muted">Templates last synced: ' + esc(tplSync) + '</p>' +
        S.wa.map(function (n, i) {
          return '<div class="ed-item"><div class="card-head"><h4>' + esc(n.no) + ' · ' + esc(n.name) + '</h4>' + tag(n.state, n.state === 'Connected' ? 'green' : 'line') + '</div>' +
            facts([['Quality', n.quality], ['Sending limit', n.limit], ['Last checked', n.checked + '. Checked every hour once connected.'], ['WhatsApp account ID (WABA)', n.waba], ['Phone number ID', n.pid], ['Access token', 'Stored. It is never shown again.']]) +
            '<span class="label">Teams that can use this number</span><div class="row">' + TEAMS.map(function (t, k) { return check('wa.' + i + '.t' + (k + 1), n['t' + (k + 1)], t); }).join('') + '</div>' +
            '<ul class="rows">' + sw('wa.' + i + '.media', n.media, 'Send and receive files', 'Images to 5 MB, video and audio to 16 MB, documents to 100 MB') + '</ul>' +
            '<div class="row">' + btn('health', 'Check now', 'refresh', '', i) + btn('media', 'Send a test image', 'photo', '', i) + btn('dropwa', 'Disconnect', '', 'btn--danger', i) + '</div></div>';
        }).join('') + (S.wa.length ? '' : '<div class="state">' + ico('whatsapp') + '<b>No WhatsApp number</b><p>Choose Connect with Meta to add one.</p></div>');
      if (ch === 'instagram') {
        var g = S.ig, mark = $('#v-connectors .conn[data-conn="instagram"] .conn-top .tag'), state = mark ? mark.textContent.trim() : 'Ready to connect';
        return '<div class="card-head"><h4>Instagram messages and comments</h4>' + tag(state, state === 'Connected' ? 'green' : state === 'Needs attention' ? 'red' : 'line') + '</div>' + (state === 'Connected' ? '' : '<p class="muted">Connect it on the Connectors page. Chats shown in the inbox are sample data.</p><div class="row"><a class="btn" href="#connectors">Open connectors</a></div>') + grid(sel('ig.page', ['Sunrise Developers', 'Sunrise Villas'], g.page, 'Connected Meta page') + sel('ig.account', ['sunrise.developers', 'sunrise.villas'], g.account, 'Instagram business account')) +'<ul class="rows">' + sw('ig.dm', g.dm, 'Direct messages in the inbox', 'Reply within the Instagram window') + sw('ig.comments', g.comments, 'Comments on posts', 'Bring them into the inbox') + '</ul>' + (g.comments ? grid(sel('ig.how', ['Reply under the comment, then send a DM', 'Send a DM only', 'Show in the inbox only'], g.how, 'What happens to a comment') + inp('ig.words', g.words, 'Only comments with these words', '', 'Separate with a comma. Leave empty for all.')) : '') + '<div class="row">' + btn('save', 'Save', '', 'btn--primary') + '</div>'; }
      if (ch === 'messenger') return '<div class="card-head"><h4>Facebook Messenger</h4>' + tag('Ready to connect') + '</div><p class="muted">Pick the Facebook page whose messages should land in the inbox.</p>' + grid(sel('fb.page', ['Choose a page', 'Sunrise Developers', 'Green Meadows by Sunrise', 'Lake Vista by Sunrise'], S.fb.page, 'Facebook page')) + '<div class="row">' + btn('fb', 'Connect page', 'facebook', 'btn--primary') + '</div>' + (S.fb.on ? note('Page saved. It shows Connected after the first real message.') : '');
      if (ch === 'telegram') { var t = S.tg; return '<div class="card-head"><h4>Telegram</h4>' + tag('Ready to connect') + '</div><p class="muted">Create a bot with @BotFather in Telegram, then paste its token here. One token for each connection.</p>' + grid(inp('tg.name', t.name, 'Name for this connection', ' placeholder="For example: Sunrise bot"') + inp('tg.token', t.token, 'Bot token', ' type="password"', 'Kept as a secret. It is never shown again.')) + facts([['Webhook status', t.hook]]) + '<div class="row">' + btn('tg', 'Save and set webhook', '', 'btn--primary') + btn('tgcheck', 'Check webhook', 'refresh') + '</div>'; }
      var s = S.sms; return '<div class="card-head"><h4>SMS</h4>' + tag('Ready to connect') + '</div>' + grid(sel('sms.provider', ['Choose a provider', 'MSG91', 'Textlocal', 'Exotel SMS', 'Other'], s.provider, 'Provider') + inp('sms.header', s.header, 'Sender header', ' placeholder="SUNRSE" maxlength="6"', 'Six letters, registered on DLT') + inp('sms.dlt', s.dlt, 'DLT entity ID', ' inputmode="numeric"')) + '<ul class="rows">' + sw('sms.reports', s.reports, 'Delivery reports', 'Show queued, sent, delivered or failed on each message') + '</ul>' + facts([['Delivery report status', 'Ready to connect. No report received yet.']]) + '<div class="row">' + btn('sms', 'Save', '', 'btn--primary') + '</div>';
    }
    function render() {
      chRoot.innerHTML = card('', tabs(TABS, ch, 'Channels') + error(err) + body()) + card('Website chat widget', '<p class="muted">A chat box for your own website that answers and captures the lead.</p><div class="row"><a class="btn" href="#webchat">Set up website chat</a></div>', tag('Ready to connect'), 't-gap');
      rerender(chRoot);
    }
    function embedded() {
      var STEPS = ['Sign in to Facebook', 'Choose your business', 'Choose the WhatsApp account', 'Choose the phone number', 'Finish'];
      modal({ title: 'Meta sign-up', s: { step: 0, biz: 'Sunrise Developers', acct: 'Sunrise WhatsApp account', no: '+91 40 4567 1202', fail: false, failed: false },
        yes: function (s) { return s.failed ? 'Start again' : s.step === 4 ? 'Save number' : 'Continue'; },
        body: function (s) {
          if (s.failed) return '<div class="alert alert--red" role="alert">' + ico('alert') + '<div><b>The sign-up did not finish.</b> Meta closed it before the number was shared. Start again and allow every permission.</div></div>';
          var inner = [note('A Meta window opens. You sign in there, never in VelBEE.') + check('fail', s.fail, 'Preview a failed sign-up'), sel('biz', ['Sunrise Developers', 'Sunrise Homes LLP'], s.biz, 'Business'), sel('acct', ['Sunrise WhatsApp account', 'Create a new account'], s.acct, 'WhatsApp account'), sel('no', ['+91 40 4567 1202', '+91 40 4567 1203'], s.no, 'Phone number'), facts([['Business', s.biz], ['Account', s.acct], ['Number', s.no], ['Saved by VelBEE', 'WABA ID, phone number ID and access token']])][s.step];
          return '<p class="muted">Step ' + (s.step + 1) + ' of 5: ' + STEPS[s.step] + '</p><span class="meter"><i style="inline-size:' + (s.step + 1) * 20 + '%"></i></span>' + inner + note('Sample steps. No window opens in the prototype.');
        },
        onYes: function (s) {
          if (s.failed) { s.failed = false; s.step = 0; s.fail = false; drawModal(); return false; }
          if (s.step === 1 && s.fail) { s.failed = true; drawModal(); return false; }
          if (s.step < 4) { s.step++; drawModal(); return false; }
          if (S.wa.length >= 3) return 'Your plan allows 3 numbers. Disconnect one or change the plan.';
          if (S.wa.some(function (n) { return n.no === s.no; })) return 'This number is already added.';
          S.wa.push({ no: s.no, name: s.biz, state: 'Ready to connect', quality: 'Not checked', limit: 'Not checked', checked: 'Never', waba: '1020 4455 7788 901', pid: '5566 7788 9900 114', t1: true, t2: false, t3: false, media: true }); render(); say('Number saved. It shows Connected after its first real message.');
        } });
      mbox.addEventListener('close', function once() { mbox.removeEventListener('close', once); if (M && M.title === 'Meta sign-up' && M.s.step > 0 && M.s.step < 4) say('Sign-up closed. Nothing was saved.'); });
    }
    bind(chRoot, function () { return S; }, render, function (t) {
      var a = t.dataset.act, i = +t.dataset.i;
      if (t.dataset.tab) { ch = t.dataset.tab; err = ''; render(); }
      else if (a === 'meta') embedded();
      else if (a === 'sync') { tplSync = 'Just now (sample)'; drawTpls(); render(); say('Sync asked for. In the prototype no statuses change.'); }
      else if (a === 'health') { var n = S.wa[i]; n.checked = n.state === 'Connected' ? 'Just now (sample)' : 'Never'; render(); say(n.state === 'Connected' ? 'Checked. Quality is ' + n.quality.toLowerCase() + '.' : 'Not checked. The number is ready to connect.'); }
      else if (a === 'media') { if (!S.wa[i].media) say('Switch on files for this number first.'); else modal({ title: 'Send a test image', s: { to: '' }, yes: 'Send test', body: function (s) { return inp('to', s.to, 'Your WhatsApp number', ' type="tel" placeholder="+91 98480 55001"'); }, onYes: function (s) { if (!phoneOk(s.to)) return 'Enter your number with 10 digits.'; say('No image is sent in the prototype.'); } }); }
      else if (a === 'dropwa') U.ask('Disconnect ' + S.wa[i].no + '?', 'No messages arrive or leave on this number until you connect it again.', 'Disconnect', function () { S.wa.splice(i, 1); render(); });
      else if (a === 'save') say('Instagram settings saved.');
      else if (a === 'fb') { err = S.fb.page === 'Choose a page' ? 'Choose the Facebook page first.' : ''; S.fb.on = !err; render(); }
      else if (a === 'tg') { err = !/^\d+:[\w-]{10,}$/.test(S.tg.token.trim()) ? 'Paste the whole token from @BotFather. It looks like 123456:ABC-def.' : ''; if (!err) { S.tg.hook = 'Address set. Waiting for the first message.'; say('Saved.'); } render(); }
      else if (a === 'tgcheck') { say(S.tg.hook === 'Not set' ? 'Save a bot token first.' : 'No message has arrived yet.'); }
      else if (a === 'sms') { err = S.sms.provider === 'Choose a provider' ? 'Choose an SMS provider.' : !/^[A-Za-z]{6}$/.test(S.sms.header) ? 'Enter the 6-letter sender header registered on DLT.' : ''; render(); if (!err) say('Saved. It is ready to connect.'); }
    });
    render();
    window.addEventListener('hashchange', function () { if (location.hash === '#channels') render(); });
    var con = $('#v-connectors .app-bar');
    if (con) con.insertAdjacentHTML('beforeend', '<div class="row"><a class="btn" href="#channels">Messaging channels</a><a class="btn" href="#webchat">Website chat</a></div>');
  })();

  /* ================= website chat widget ================= */
  var wcRoot = byId('webchat-root');
  if (wcRoot) (function () {
    var S = { name: 'Chat with Sunrise', colour: 'Burgundy', pos: 'Bottom right', welcome: 'Namaste. How can we help you find a home?', askName: true, askPhone: true, askConsent: true, who: 'AI chat agent', hours: 'Always', domains: 'www.sunrise.example', key: 'vb_web_7c21f4', say: '' };
    var chat = null, step = 0, lead = null, err = '';
    function preview() {
      var cls = S.colour === 'Lime' ? 'vb-w--lime' : S.colour === 'Ink' ? 'vb-w--ink' : '';
      var log = chat || [['them', S.welcome]];
      return '<div class="vb-web ' + (S.pos === 'Bottom left' ? 'vb-web--left' : '') + '"><div class="vb-w ' + cls + '"><div class="vb-w-head"><b>' + esc(S.name) + '</b></div><div class="vb-w-body">' + log.map(function (x) { return '<div class="bubble' + (x[0] === 'me' ? ' bubble--out' : '') + '">' + esc(x[1]) + '</div>'; }).join('') + '</div><div class="input-group">' + U.input('say', S.say, 'Type as a visitor', ' placeholder="Type a message"') + '<button type="button" class="icon-btn" data-act="send" aria-label="Send">' + ico('send') + '</button></div></div></div>';
    }
    function answer(t) {
      if (/bot|real person|human|ai\b/i.test(t)) return 'I am an AI assistant of Sunrise Developers. I can bring in a person.';
      if (step === 0) { step = 1; return (/price|cost/i.test(t) ? '3 BHK homes at Skyline Towers start at ₹1.05 Cr. ' : 'Happy to help. ') + (S.askName || S.askPhone ? 'May I have your ' + [S.askName ? 'name' : '', S.askPhone ? 'phone number' : ''].filter(Boolean).join(' and ') + '?' : 'Which project are you looking at?'); }
      if (step === 1 && S.askPhone && !/\d{10}/.test(t.replace(/\s/g, ''))) return 'Please share a 10-digit phone number so our team can reach you.';
      if (step === 1) { step = 2; lead = t; return S.askConsent ? 'May we call or WhatsApp you about this? Reply yes or no.' : 'Thank you. Our team will contact you.'; }
      return /^y/i.test(t) ? 'Thank you. Our team will contact you today.' : 'Noted. We will only answer here.';
    }
    var embed = function () { return '<script src="https://chat.velbee.example/w.js" data-key="' + S.key + '" async></scr' + 'ipt>'; };
    function render() {
      wcRoot.innerHTML = '<div class="split">' + card('Settings', error(err) + grid(inp('name', S.name, 'Widget name') + sel('colour', ['Burgundy', 'Lime', 'Ink'], S.colour, 'Colour') + sel('pos', ['Bottom right', 'Bottom left'], S.pos, 'Position') + sel('who', (ai() ? ['AI chat agent'] : []).concat(['Website enquiry bot', 'The team only']), ai() || S.who !== 'AI chat agent' ? S.who : 'Website enquiry bot', 'Who answers') + sel('hours', ['Always', 'Office hours, then take a message'], S.hours, 'Hours') + area('welcome', S.welcome, 'Welcome message', 2) + area('domains', S.domains, 'Websites allowed to show it', 2, 'One on each line.')) +
        '<span class="label">Details to ask for</span><div class="row">' + check('askName', S.askName, 'Name') + check('askPhone', S.askPhone, 'Phone') + check('askConsent', S.askConsent, 'Consent to contact') + '</div>' +
        '<div class="row">' + btn('save', 'Save', '', 'btn--primary') + '</div><h4>Add it to your website</h4><div class="field"><span class="label">Paste this just before the closing body tag</span><textarea class="textarea" rows="3" readonly aria-label="Embed script">' + esc(embed()) + '</textarea></div><div class="row">' + btn('copy', 'Copy script', 'copy', '', embed()) + btn('newkey', 'Make a new key', 'key') + '</div>', tag('Ready to connect')) +
        card('Preview', preview() + (lead ? note('Lead captured from the chat: ' + lead + '. A real one appears in Leads with source Website.') : '') + '<p class="note">A visitor keeps the same chat after reloading the page. ' + (ai() ? 'AI replies here are sample text.' : 'Replies here are sample text.') + '</p><div class="row">' + btn('reload', 'Reload the page', 'refresh') + btn('reset', 'New visitor', 'user') + '</div>') + '</div>';
      rerender(wcRoot);
      var b = $('.vb-w-body', wcRoot); b.scrollTop = b.scrollHeight;
    }
    bind(wcRoot, function () { return S; }, render, function (t) {
      var a = t.dataset.act;
      if (a === 'send') { var x = S.say.trim(); if (!x) { say('Type a message first.'); return; } chat = chat || [['them', S.welcome]]; chat.push(['me', x]); chat.push(['them', S.who === 'The team only' ? 'Thank you. A person will reply here.' : answer(x)]); S.say = ''; render(); $('[name="say"]', wcRoot).focus(); }
      else if (a === 'reload') { render(); say('Page reloaded. The visitor sees the same chat.'); }
      else if (a === 'reset') { chat = null; step = 0; lead = null; render(); }
      else if (a === 'newkey') U.ask('Make a new key?', 'The old script stops working. Paste the new one on your website.', 'Make new key', function () { S.key = 'vb_web_' + Math.random().toString(16).slice(2, 8); render(); });
      else if (a === 'save') { err = !S.name.trim() ? 'Enter a name for the widget.' : !S.welcome.trim() ? 'Write the welcome message.' : !/^([a-z0-9-]+\.)+[a-z]{2,}(\s+([a-z0-9-]+\.)+[a-z]{2,})*$/i.test(S.domains.trim()) ? 'List each website as a domain, such as www.yourcompany.in' : ''; render(); if (!err) say('Widget saved.'); }
    }, function (el) { if (el.name === 'name') $('.vb-w-head b', wcRoot).textContent = el.value; if (el.name === 'welcome' && !chat) $('.vb-w-body .bubble', wcRoot).textContent = el.value; });
    wcRoot.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.name === 'say') { e.preventDefault(); $('[data-act="send"]', wcRoot).click(); } });
    d.addEventListener('vb:ai', render);
    render();
  })();

  /* ================= sequences ================= */
  var seqsRoot = byId('seqs-root'), seqRoot = byId('seq-root');
  var TRIG = ['A lead comes from a portal', 'A visit is marked done', 'A buyer misses a visit', 'No reply for 30 days', 'A payment is due in 7 days', 'Added by hand, a rule or a broadcast'];
  var CONDS = ['Always', 'Only if no reply', 'Only if no visit booked', 'Only if the lead is hot'];
  var ACTIONS = ['Send an approved template', 'Remind the owner', 'Create a task'];
  function stp(delay, unit, at, cond, action, what) { return { delay: delay, unit: unit, at: at, cond: cond, action: action, template: action === ACTIONS[0] ? what : 'Welcome and price list', text: action === ACTIONS[0] ? '' : what }; }
  function seq(name, trig, on, inNow, replied, steps, enrolled) { return { name: name, trigger: trig, on: on, inNow: inNow, replied: replied, steps: steps, enrolled: enrolled || [], sReply: true, sStage: true, sVisit: true, handTo: 'The lead owner' }; }
  function en(n, step, next, state) { return { name: n, step: step, next: next, state: state || 'Active' }; }
  var seqs = [
    seq('New portal lead', TRIG[0], true, 64, '41%', [stp('0', 'days', 'At once', CONDS[0], ACTIONS[0], 'Welcome and price list'), stp('2', 'days', '11:00 am', CONDS[1], ACTIONS[0], 'Visit confirmation'), stp('5', 'days', '10:00 am', CONDS[1], ACTIONS[1], 'Call and ask if they have questions')], [en('Priya Sharma', 2, 'Tue, 15 Dec'), en('Arjun Reddy', 3, 'Mon, 14 Dec'), en('Kiran Tiwari', 1, 'Stopped: opted out', 'Stopped')]),
    seq('After a site visit', TRIG[1], true, 22, '58%', [stp('2', 'hours', 'At once', CONDS[0], ACTIONS[0], 'Welcome and price list'), stp('1', 'days', '11:00 am', CONDS[0], ACTIONS[1], 'Ask what they thought'), stp('4', 'days', '11:00 am', CONDS[1], ACTIONS[2], 'Send the cost sheet'), stp('10', 'days', '10:00 am', CONDS[1], ACTIONS[1], 'Offer a second visit')], [en('Sana Joshi', 2, 'Today, 11:00 am'), en('Meera Rao', 3, 'Wed, 16 Dec', 'Paused')]),
    seq('Missed the visit', TRIG[2], true, 9, '33%', [stp('1', 'hours', 'At once', CONDS[0], ACTIONS[0], 'Visit confirmation'), stp('1', 'days', '10:00 am', CONDS[1], ACTIONS[1], 'Call to move the visit')]),
    seq('Quiet for 30 days', TRIG[3], false, 0, '12%', [stp('0', 'days', '11:00 am', CONDS[0], ACTIONS[0], 'New tower launch, Lake Vista'), stp('3', 'days', '11:00 am', CONDS[1], ACTIONS[1], 'Call once'), stp('7', 'days', '11:00 am', CONDS[1], ACTIONS[2], 'Mark for review')]),
    seq('Payment step due', TRIG[4], true, 17, '71%', [stp('0', 'days', '10:00 am', CONDS[0], ACTIONS[0], 'Payment due reminder'), stp('5', 'days', '10:00 am', CONDS[1], ACTIONS[1], 'Call about the payment')])
  ];
  var sq = null, sqAt = -1, sqErr = '';
  function drawSeqs() {
    if (!seqsRoot) return;
    seqsRoot.innerHTML = '<div class="card card--pad0">' + table(['Sequence', 'Steps', 'In it now', 'Replied', 'On', '<span class="visually-hidden">Actions</span>'], seqs.map(function (s, i) {
      return '<tr><td><b>' + esc(s.name) + '</b><br><span class="muted xs">Starts when: ' + esc(s.trigger) + '</span></td><td>' + s.steps.length + '</td><td>' + s.inNow + '</td><td>' + esc(s.replied) + '</td><td>' + U.toggle('on.' + i, s.on, s.name + ' is on') + '</td><td>' + btn('open', 'Edit', 'edit', '', i) + '</td></tr>';
    }).join('')) + '<div class="table-foot"><span>' + seqs.length + ' sequences</span><span class="muted">A sequence stops when the buyer replies or opts out.</span></div></div>';
  }
  function openSeq(i) {
    sqAt = i; sqErr = '';
    sq = i < 0 ? seq('', TRIG[5], false, 0, 'No data', [stp('0', 'days', 'At once', CONDS[0], ACTIONS[0], 'Welcome and price list')]) : JSON.parse(JSON.stringify(seqs[i]));
    drawSeq(); go('sequence');
  }
  function drawSeq() {
    if (!seqRoot || !sq) return;
    byId('seq-title').textContent = byId('seq-crumb').textContent = sq.name || 'New sequence';
    seqRoot.innerHTML = error(sqErr) + card('Start', grid(inp('name', sq.name, 'Sequence name', ' placeholder="For example: Weekend open house"') + sel('trigger', TRIG, sq.trigger, 'Starts when'))) +
      card('Steps', sq.steps.map(function (s, i) {
        var p = 'steps.' + i + '.';
        return '<div class="ed-item"><div class="card-head"><h4>Step ' + (i + 1) + '</h4><div class="row">' + U.iconBtn('up', i, 'chevron-left', 'Move step up', i === 0) + U.iconBtn('down', i, 'chevron-right', 'Move step down', i === sq.steps.length - 1) + U.iconBtn('drop', i, 'trash', 'Remove step ' + (i + 1)) + '</div></div>' +
          grid(inp(p + 'delay', s.delay, 'Wait', ' inputmode="numeric"', i ? 'After the step before' : 'After the start') + sel(p + 'unit', ['hours', 'days'], s.unit, 'Days or hours') + sel(p + 'at', ['At once', '10:00 am', '11:00 am', '4:00 pm', '6:00 pm'], s.at, 'Send time') + sel(p + 'cond', CONDS, s.cond, 'Only when') + sel(p + 'action', ACTIONS, s.action, 'Do this') + (s.action === ACTIONS[0] ? sel(p + 'template', approved().map(function (t) { return t.name; }), s.template, 'Template') : inp(p + 'text', s.text, s.action === ACTIONS[1] ? 'Reminder text' : 'Task'))) + '</div>';
      }).join('') + '<div class="row">' + btn('add', 'Add a step', 'plus') + '</div>') +
      '<div class="grid-2">' + card('Stop when', check('sReply', sq.sReply, 'The buyer replies') + check('sStage', sq.sStage, 'The lead stage changes') + check('sVisit', sq.sVisit, 'A visit is booked') + check('_opt', true, 'The buyer opts out (always)', true)) +
      card('Hand over', sel('handTo', ['The lead owner', 'Sales manager', 'Next person in turn'], sq.handTo, 'When the buyer replies, give the chat to')) + '</div>' +
      card('Buyers in this sequence', (sq.enrolled.length ? table(['Buyer', 'Step', 'Next', 'State', '<span class="visually-hidden">Actions</span>'], sq.enrolled.map(function (e, i) {
        return '<tr><td><b>' + esc(e.name) + '</b></td><td>' + e.step + '</td><td>' + esc(e.next) + '</td><td>' + tag(e.state, e.state === 'Active' ? 'green' : e.state === 'Paused' ? 'amber' : 'line') + '</td><td>' + (e.state === 'Stopped' ? '' : btn('pause', e.state === 'Active' ? 'Pause' : 'Resume', '', '', i)) + U.iconBtn('out', i, 'trash', 'Remove ' + e.name) + '</td></tr>';
      }).join('')) : '<p class="muted">Nobody is in it yet.</p>') + '<div class="row">' + btn('enrol', 'Add a buyer', 'plus') + '</div>') +
      '<div class="row row--between">' + (sqAt >= 0 ? btn('del', 'Delete sequence', 'trash', 'btn--danger') : '<span></span>') + btn('save', 'Save sequence', '', 'btn--primary') + '</div>';
    seqRoot.classList.add('stack', 'gap-md');
    rerender(seqRoot);
  }
  var BUYERS = ['Priya Sharma', 'Neha Kapoor', 'Rahul Verma', 'Meera Rao', 'Arjun Reddy', 'Sana Joshi', 'Amit Mehta'];
  function enrol(name, list, done) {
    modal({ title: 'Add to sequence', s: { buyer: name || BUYERS[3], seq: list ? list[0] : seqs[0].name }, yes: 'Add',
      body: function (s) { return grid((name ? '' : sel('buyer', BUYERS, s.buyer, 'Buyer')) + (list ? sel('seq', list, s.seq, 'Sequence') : '')) + note('Buyers who opted out cannot be added.'); },
      onYes: function (s) { return done(name || s.buyer, s.seq); } });
  }
  function addTo(q, who) {
    if (who === 'Amit Mehta' || who === 'Kiran Tiwari') return who + ' opted out, so no sequence can message them.';
    if (q.enrolled.some(function (e) { return e.name === who && e.state !== 'Stopped'; })) return who + ' is already in this sequence.';
    q.enrolled.push(en(who, 1, 'Today')); q.inNow++;
  }
  window.vbEnrol = function (who) { enrol(who, seqs.map(function (s) { return s.name; }), function (n, name) { var q = seqs.filter(function (s) { return s.name === name; })[0], r = addTo(q, n); if (r) return r; drawSeqs(); if (sq && sqAt > -1 && seqs[sqAt] === q) { sq.enrolled = JSON.parse(JSON.stringify(q.enrolled)); drawSeq(); } say(n + ' added to ' + name + '.'); }); };
  if (seqsRoot) {
    U.own(seqsRoot, function () {}, function (el) { if (el.name && el.name.indexOf('on.') === 0) { var s = seqs[+el.name.slice(3)]; s.on = el.checked; say(s.name + (s.on ? ' is on.' : ' is off.')); } }, function (t) { if (t.dataset.act === 'open') openSeq(+t.dataset.i); });
    byId('seq-new').addEventListener('click', function (e) { e.stopPropagation(); openSeq(-1); });
  }
  if (seqRoot) {
    bind(seqRoot, function () { return sq; }, drawSeq, function (t) {
      var a = t.dataset.act, i = +t.dataset.i;
      if (a === 'add') { sq.steps.push(stp('2', 'days', '11:00 am', CONDS[1], ACTIONS[1], '')); drawSeq(); }
      else if (a === 'up' || a === 'down') { U.move(sq.steps, i, a === 'up' ? -1 : 1); drawSeq(); }
      else if (a === 'drop') { if (sq.steps.length === 1) { say('A sequence needs at least one step.'); return; } sq.steps.splice(i, 1); drawSeq(); }
      else if (a === 'pause') { var e = sq.enrolled[i]; e.state = e.state === 'Active' ? 'Paused' : 'Active'; drawSeq(); }
      else if (a === 'out') { sq.enrolled.splice(i, 1); drawSeq(); say('Removed.'); }
      else if (a === 'enrol') enrol('', null, function (n) { var r = addTo(sq, n); if (r) return r; drawSeq(); });
      else if (a === 'del') U.ask('Delete this sequence?', 'Buyers in it get no more steps.', 'Delete sequence', function () { seqs.splice(sqAt, 1); sq = null; drawSeqs(); go('sequences'); });
      else if (a === 'save') {
        sqErr = !sq.name.trim() ? 'Enter a name for the sequence.' : '';
        sq.steps.forEach(function (s, k) {
          if (!sqErr && !/^\d+$/.test(s.delay)) sqErr = 'Step ' + (k + 1) + ': enter the wait as a whole number.';
          if (!sqErr && s.action !== ACTIONS[0] && !s.text.trim()) sqErr = 'Step ' + (k + 1) + ': write the reminder or task.';
        });
        if (sqErr) { drawSeq(); seqRoot.scrollIntoView(); return; }
        if (sqAt < 0) { seqs.push(sq); sqAt = seqs.length - 1; } else seqs[sqAt] = sq;
        sq = JSON.parse(JSON.stringify(sq)); drawSeq(); drawSeqs(); say('Sequence saved.'); go('sequences');
      }
    });
    sqAt = 0; sq = JSON.parse(JSON.stringify(seqs[0])); drawSeq();
  }
  drawSeqs();

  /* ================= broadcasts ================= */
  var bcsRoot = byId('bcs-root'), bcRoot = byId('bc-root'), brRoot = byId('bres-root');
  function bc(name, when, audience, template, total, skipped, status, delivered, read, replied, failed) { return { name: name, when: when, audience: audience, template: template, total: total, skipped: skipped, status: status, delivered: delivered, read: read, replied: replied, failed: failed }; }
  /* skip = [sent STOP, no marketing consent]; cfg = the choices the builder reopens with */
  function withSkip(b, stop, noconsent, cfg) { b.skipStop = stop; b.skipConsent = noconsent; b.skipped = stop + noconsent; b.cfg = cfg || null; return b; }
  var bcs = [
    withSkip(bc('Tower C update', 'Today, 9:30 am', 'Hot and warm, Skyline Towers', 'New tower launch, Lake Vista', 100, 3, 'Sent', 95, 71, 14, 0), 1, 2),
    withSkip(bc('Early-booking offer', 'Tue, 15 Dec, 11:00 am', 'Hot and warm, Skyline Towers', 'New tower launch, Lake Vista', 486, 51, 'Scheduled', 0, 0, 0, 0), 22, 29, { project: 'Skyline Towers', when: 'Schedule', day: 'Tue, 15 Dec', time: '11:00 am' }),
    withSkip(bc('Lake Vista tower launch', '2 Dec, 10:30 am', 'All leads, last 90 days', 'New tower launch, Lake Vista', 3142, 37, 'Sent', 3012, 2240, 318, 41), 21, 16),
    withSkip(bc('Site visit weekend', '28 Nov, 5:00 pm', 'Contacted, no visit yet', 'Visit reminder, one day before', 650, 8, 'Sent', 630, 511, 97, 4), 8, 0),
    bc('Payment due, December', '1 Dec, 9:00 am', 'Booked buyers with a due step', 'Payment due reminder', 212, 0, 'Sent', 212, 198, 41, 0),
    bc('Diwali wishes', 'Waiting', 'All buyers who agreed', 'Welcome and price list', 640, 0, 'Held', 0, 0, 0, 0),
    withSkip(bc('Green Meadows price update', 'Not scheduled', 'Hot and warm, Green Meadows', 'Welcome and price list', 342, 15, 'Draft', 0, 0, 0, 0), 15, 0, { project: 'Green Meadows' })
  ];
  var DAYS = ['Today, Sun 13 Dec', 'Mon, 14 Dec', 'Tue, 15 Dec', 'Wed, 16 Dec'], TIMES = ['10:00 am', '11:00 am', '1:00 pm', '5:00 pm', '6:30 pm'];
  var PAST = 'That time has passed today. Pick a later time or another day.';
  function pastTime(day, time) { return /Today/.test(day) && time === '10:00 am'; }
  function canEdit(b) { return b.status === 'Draft' || b.status === 'Scheduled'; }
  var editBc = function () {};
  function reschedule(b) {
    var c = b.cfg || {};
    modal({ title: 'Change the time', s: { day: c.day || DAYS[2], time: c.time || TIMES[1] }, yes: 'Save time',
      body: function (s) { return '<p class="muted">' + esc(b.name) + ' is set for ' + esc(b.when) + '.</p>' + grid(sel('day', DAYS, s.day, 'Day') + sel('time', TIMES, s.time, 'Time', 'Messages go out between 9 am and 9 pm only.')); },
      onYes: function (s) {
        if (pastTime(s.day, s.time)) return PAST;
        b.cfg = Object.assign({}, b.cfg, { when: 'Schedule', day: s.day, time: s.time }); b.when = s.day + ', ' + s.time; drawBcs(); drawResult(); say('New time: ' + b.when + '.');
      } });
  }
  var BCT = { Scheduled: 'amber', Sending: 'blue', Sent: 'green', Draft: 'line', Held: 'red', Paused: 'amber', Cancelled: 'line' };
  var bcChip = 'All', brAt = 0, brF = { status: 'All', page: 0 }, bTimer;
  function sentOf(b) { return b.status === 'Sent' ? b.total - b.skipped : b.done || 0; }
  function num(v) { return v.toLocaleString('en-IN'); }
  function drawBcs() {
    if (!bcsRoot) return;
    var rows = bcs.map(function (b, i) { return [b, i]; }).filter(function (p) { return bcChip === 'All' || p[0].status === bcChip; });
    bcsRoot.innerHTML = '<div class="card card--pad0"><div class="toolbar">' + chips(['All', 'Scheduled', 'Sent', 'Held', 'Draft'], bcChip, 'chip') + '</div>' +
      table(['Name', 'Audience and template', 'Sent', 'Delivered', 'Read', 'Replied', 'Status', '<span class="visually-hidden">Actions</span>'], rows.length ? rows.map(function (p) {
        var b = p[0];
        return '<tr><td><b>' + esc(b.name) + '</b><br><span class="muted xs">' + esc(b.when) + '</span></td><td>' + esc(b.audience) + '<br><span class="muted xs">' + esc(b.template) + '</span></td><td>' + num(sentOf(b)) + '</td><td>' + num(b.delivered) + '</td><td>' + num(b.read) + '</td><td>' + num(b.replied) + '</td><td>' + tag(b.status, BCT[b.status]) + '</td><td><div class="row">' + U.iconBtn('open', p[1], 'eye', 'Open ' + b.name) + (canEdit(b) ? U.iconBtn('edit', p[1], 'edit', 'Edit ' + b.name) : '') + (b.status === 'Scheduled' ? U.iconBtn('time', p[1], 'clock', 'Change the time of ' + b.name) : '') + '</div></td></tr>';
      }).join('') : '<tr><td colspan="9">Nothing here. Pick All to see every broadcast.</td></tr>') + '<div class="table-foot"><span>Showing ' + rows.length + ' of ' + bcs.length + ' broadcasts</span><span class="muted">Buyers who opted out are always left out.</span></div></div>';
  }
  var FIRST = ['Priya', 'Rahul', 'Meera', 'Arjun', 'Neha', 'Vikram', 'Sana', 'Kiran', 'Anita', 'Amit', 'Deepa', 'Farhan', 'Gita', 'Harish', 'Isha', 'Jatin', 'Kavya', 'Lokesh', 'Manoj', 'Nisha'];
  function recipient(b, i) {
    var name = FIRST[i % 20] + ' ' + 'ABKMRS'.charAt(Math.floor(i / 20) % 6) + '.';
    var skipEvery = b.skipped ? Math.floor(b.total / b.skipped) : 0, status, why = '';
    if (b.skipped && i % skipEvery === 6 % skipEvery && i / skipEvery < b.skipped) {
      var nth = Math.floor(i / skipEvery), stops = b.skipStop === undefined ? b.skipped : b.skipStop;
      /* spread the two reasons through the list so both show on the first pages */
      var isStop = Math.floor((nth + 1) * stops / b.skipped) > Math.floor(nth * stops / b.skipped);
      status = 'Skipped'; why = isStop ? 'Sent STOP earlier' : 'No marketing consent recorded';
    }
    else if (b.status !== 'Sent' && (b.status !== 'Sending' && b.status !== 'Paused' || i >= (b.done || 0))) status = b.status === 'Cancelled' ? 'Cancelled' : 'Queued';
    else if (b.failed && i % 71 === 70) { status = 'Failed'; why = 'Number not on WhatsApp'; }
    else status = i % 11 === 10 ? 'Sent' : i % 7 === 2 ? 'Replied' : i % 4 === 3 ? 'Delivered' : 'Read';
    return { name: name, phone: '+91 9' + (8000 + i) + ' ' + (10000 + i * 37 % 89999), status: status, why: why };
  }
  var RT = { Queued: 'line', Sent: 'blue', Delivered: 'teal', Read: 'green', Replied: 'brand', Failed: 'red', Skipped: 'amber', Cancelled: 'line' };
  function drawResult() {
    if (!brRoot) return;
    var b = bcs[brAt] || bcs[0];
    byId('bres-title').textContent = byId('bres-crumb').textContent = b.name;
    var all = []; for (var i = 0; i < Math.min(b.total, 700); i++) all.push(recipient(b, i));
    var list = all.filter(function (r) { return brF.status === 'All' || r.status === brF.status; });
    var pages = Math.max(1, Math.ceil(list.length / 10)); if (brF.page >= pages) brF.page = 0;
    var done = sentOf(b), target = b.total - b.skipped;
    brRoot.innerHTML = (b.status === 'Held' ? '<div class="alert alert--red">' + ico('alert') + '<div><b>Bulk messaging is switched off by VelBEE.</b> This broadcast waits and sends nothing. It starts when bulk messaging is on again.</div></div>' : '') +
      kpis([['Recipients', num(b.total)], ['Sent', num(done)], ['Skipped', num(b.skipped)], ['Failed', num(b.failed)]]) +
      card('Progress', '<span class="meter"><i style="inline-size:' + (target ? Math.round(done / target * 100) : 0) + '%"></i></span><p>' + num(done) + ' of ' + num(target) + ' sent. ' + (b.skipped ? num(b.skipped) + ' skipped: ' + [b.skipStop ? num(b.skipStop) + ' sent STOP' : '', b.skipConsent ? num(b.skipConsent) + ' have no marketing consent' : ''].filter(Boolean).join(', ') + '. ' : '') + 'Sent at most ' + esc(b.rate || '60') + ' a minute.</p><div class="row">' +
        (canEdit(b) ? btn('edit', 'Edit', 'edit') : '') + (b.status === 'Scheduled' ? btn('time', 'Change time', 'clock') : '') +
        (b.status === 'Sending' ? btn('pause', 'Pause') : b.status === 'Paused' ? btn('resume', 'Resume', '', 'btn--primary') : b.status === 'Draft' || b.status === 'Scheduled' ? btn('sendnow', 'Send now', 'send', 'btn--primary') : '') +
        (/Sending|Paused|Scheduled|Held|Draft/.test(b.status) ? btn('cancel', 'Cancel broadcast', '', 'btn--danger') : '') + btn('toseq', 'Add to a sequence', 'plus') + '</div>', tag(b.status, BCT[b.status])) +
      '<div class="card card--pad0"><div class="toolbar">' + chips(['All', 'Queued', 'Sent', 'Delivered', 'Read', 'Replied', 'Failed', 'Skipped'], brF.status, 'filter') + '</div>' +
      table(['Buyer', 'Phone', 'Status', 'Reason'], list.slice(brF.page * 10, brF.page * 10 + 10).map(function (r) { return '<tr><td><b>' + esc(r.name) + '</b></td><td>' + r.phone + '</td><td>' + tag(r.status, RT[r.status]) + '</td><td>' + esc(r.why) + '</td></tr>'; }).join('') || '<tr><td colspan="4">No buyer has this status.</td></tr>') +
      '<div class="table-foot"><span>' + (list.length ? 'Showing ' + (brF.page * 10 + 1) + ' to ' + Math.min(list.length, brF.page * 10 + 10) + ' of ' + num(list.length) : 'None') + (b.total > 700 ? ' (first 700 shown in the prototype)' : '') + '</span><div class="row">' + btn('prev', 'Back', 'chevron-left', '', undefined, brF.page === 0) + btn('next', 'Next', 'chevron-right', '', undefined, brF.page >= pages - 1) + '</div></div></div>';
    brRoot.classList.add('stack', 'gap-md');
  }
  function run(b) {
    b.status = 'Sending'; b.done = b.done || 0; clearInterval(bTimer);
    bTimer = setInterval(function () {
      if (b.status !== 'Sending') return clearInterval(bTimer);
      var target = b.total - b.skipped; b.done = Math.min(target, b.done + Math.ceil(target / 8)); b.delivered = Math.round(b.done * .96); b.read = Math.round(b.done * .6); b.replied = Math.round(b.done * .08);
      if (b.done >= target) { b.status = 'Sent'; clearInterval(bTimer); say(b.name + ': finished (sample).'); }
      drawResult(); drawBcs();
    }, 900);
  }
  if (bcsRoot) bind(bcsRoot, function () { return {}; }, drawBcs, function (t) {
    if (t.dataset.act === 'chip') { bcChip = t.dataset.i; drawBcs(); }
    else if (t.dataset.act === 'open') { brAt = +t.dataset.i; brF = { status: 'All', page: 0 }; drawResult(); go('broadcastresult'); }
    else if (t.dataset.act === 'edit') editBc(bcs[+t.dataset.i]);
    else if (t.dataset.act === 'time') reschedule(bcs[+t.dataset.i]);
  });
  drawResult();
  if (brRoot) bind(brRoot, function () { return {}; }, drawResult, function (t) {
    var a = t.dataset.act, b = bcs[brAt];
    if (a === 'filter') { brF.status = t.dataset.i; brF.page = 0; drawResult(); }
    else if (a === 'prev' || a === 'next') { brF.page += a === 'prev' ? -1 : 1; drawResult(); }
    else if (a === 'edit') editBc(b);
    else if (a === 'time') reschedule(b);
    else if (a === 'pause') { b.status = 'Paused'; drawResult(); drawBcs(); }
    else if (a === 'resume') { run(b); drawResult(); }
    else if (a === 'sendnow') U.ask('Send to ' + num(b.total - b.skipped) + ' buyers now?', 'Buyers who opted out are left out. No message leaves in the prototype.', 'Send now', function () { b.when = 'Just now'; run(b); drawResult(); drawBcs(); });
    else if (a === 'cancel') U.ask('Cancel this broadcast?', 'Messages not yet sent are never sent.', 'Cancel broadcast', function () { b.status = 'Cancelled'; drawResult(); drawBcs(); });
    else if (a === 'toseq') modal({ title: 'Add these buyers to a sequence', s: { seq: seqs[0].name, who: 'Buyers who did not reply' }, yes: 'Add buyers', body: function (s) { return grid(sel('who', ['Buyers who did not reply', 'Buyers who replied', 'Everyone who got it'], s.who, 'Who') + sel('seq', seqs.map(function (q) { return q.name; }), s.seq, 'Sequence')) + note('Buyers who opted out are left out.'); }, onYes: function (s) { var q = seqs.filter(function (x) { return x.name === s.seq; })[0]; q.inNow += s.who === 'Buyers who replied' ? b.replied : Math.max(0, sentOf(b) - b.replied); drawSeqs(); say('Added to ' + s.seq + '.'); } });
  });
  drawBcs(); drawResult();

  if (bcRoot) (function () {
    var POOL = [['Priya Sharma', 'Hot', 'Visit booked yesterday'], ['Meera Rao', 'Hot', 'Opened the price list twice'], ['Neha Kapoor', 'Warm', 'No consent recorded'], ['Arjun Reddy', 'Warm', 'Asked for the price on 11 Dec'], ['Amit Mehta', 'Warm', 'Sent STOP'], ['Sana Joshi', 'Hot', 'Rated the visit 5 of 5'], ['Kiran Tiwari', 'Cold', 'Sent STOP'], ['Vikram Singh', 'Cold', 'Already booked']];
    var AIPICK = { 'Priya Sharma': 'Asked about the offer today', 'Meera Rao': 'Opened the price list twice this week', 'Arjun Reddy': 'Budget matches Tower C', 'Sana Joshi': 'Visited and rated 5 of 5' };
    var B, step, err, editing = null;
    function heading() {
      var v = byId('v-broadcast'), t = editing ? (editing.status === 'Draft' ? 'Edit draft' : 'Edit broadcast') : 'New broadcast';
      $('.app-bar h3', v).textContent = t; v.setAttribute('aria-label', t);
    }
    editBc = function (b) {
      fresh(); editing = b;
      B.name = b.name; B.template = tplByName(b.template).name; B.rate = b.rate || '60';
      var c = b.cfg || {}; Object.keys(c).forEach(function (k) { B[k] = typeof c[k] === 'object' && c[k] ? JSON.parse(JSON.stringify(c[k])) : c[k]; });
      heading(); render(); go('broadcast');
    };
    function fresh() {
      editing = null;
      B = { name: 'Early-booking offer', source: 'Lead filters', project: 'Skyline Towers', stage: 'Contacted or later', interest: 'Hot and warm', lsource: 'Any source', picked: {}, list: null, listName: '', aiWhy: false,
        template: approved()[approved().length - 1].name, map: {}, fields: { 'Buyer name': true, 'Project': true, 'Budget': false, 'Home type': false, 'Owner name': false }, at: 0, testNo: '',
        when: 'Schedule', day: 'Tue, 15 Dec', time: '11:00 am', rate: '60', replyInbox: true, mapFor: '' };
      step = 0; err = '';
    }
    function audience() {
      if (B.source === 'Lead filters') { var n = { 'All projects': 1120, 'Skyline Towers': 486, 'Green Meadows': 342, 'Lake Vista': 290 }[B.project]; n = Math.round(n * { 'Any stage': 1.4, 'Contacted or later': 1, 'Visit done': .34, 'Negotiation': .09 }[B.stage] * { 'Any interest': 1.3, 'Hot and warm': 1, 'Hot only': .3 }[B.interest] * (B.lsource === 'Any source' ? 1 : .28)); return { all: n, stop: Math.round(n * .045), noconsent: Math.round(n * .06) }; }
      if (B.source === 'Contacts') return { all: 860, stop: 21, noconsent: 112 };
      if (B.source === 'Uploaded list') { var u = B.list || 0; return { all: u, stop: Math.min(u, Math.round(u * .03)), noconsent: Math.round(u * .2) }; }
      var names = Object.keys(B.picked).filter(function (k) { return B.picked[k]; });
      return { all: names.length, stop: names.filter(function (k) { return k === 'Amit Mehta' || k === 'Kiran Tiwari'; }).length, noconsent: names.filter(function (k) { return k === 'Neha Kapoor'; }).length };
    }
    function left(a) { return B.template && tplByName(B.template).cat === 'Marketing' ? a.stop + a.noconsent : a.stop; }
    function banner() { var a = audience(), l = left(a); return '<div class="banner">' + ico('users') + '<span><b>' + num(Math.max(0, a.all - l)) + ' buyers</b> will get it. ' + num(a.stop) + ' opted out and ' + num(a.noconsent) + ' have no recorded consent.</span></div>'; }
    function vars() {
      var t = tplByName(B.template); if (B.mapFor !== t.name) { B.map = {}; t.vars.forEach(function (v, i) { B.map['v' + i] = v; }); B.mapFor = t.name; }
      return t.vars.map(function (v, i) { return B.map['v' + i]; });
    }
    var STEPS = ['Audience', 'Message', 'Schedule', 'Review'];
    function body() {
      if (step === 0) {
        var html = grid(inp('name', B.name, 'Broadcast name') + sel('source', ['Lead filters', 'Contacts', 'Pick leads', 'Uploaded list'], B.source, 'Who to message'));
        if (B.source === 'Lead filters') html += grid(sel('project', ['All projects', 'Skyline Towers', 'Green Meadows', 'Lake Vista'], B.project, 'Project') + sel('stage', ['Any stage', 'Contacted or later', 'Visit done', 'Negotiation'], B.stage, 'Stage') + sel('interest', ['Any interest', 'Hot and warm', 'Hot only'], B.interest, 'Interest') + sel('lsource', ['Any source', '99acres', 'MagicBricks', 'Meta ads', 'Website'], B.lsource, 'Source'));
        if (B.source === 'Contacts') html += note('All contacts that are buyers or co-buyers.');
        if (B.source === 'Uploaded list') html += '<div class="drop"><p>' + (B.list === null ? 'Choose a CSV file with a phone column, up to 10 MB.' : esc(B.listName) + ': ' + B.list + ' rows read') + '</p><div class="row">' + btn('file', 'Choose file', 'upload') + btn('sample', 'Use a sample list') + '</div><input type="file" name="_csv" accept=".csv,.txt" hidden></div>';
        var why = B.aiWhy && ai('audience');
        if (B.source === 'Pick leads') html += table(['', 'Buyer', 'Interest', why ? 'Why AI picked' : 'Note'], POOL.map(function (p) { return '<tr><td><label class="check"><input type="checkbox" name="picked.' + p[0] + '"' + (B.picked[p[0]] ? ' checked' : '') + ' aria-label="Pick ' + p[0] + '"></label></td><td><b>' + p[0] + '</b></td><td>' + p[1] + '</td><td>' + esc(why && AIPICK[p[0]] || p[2]) + '</td></tr>'; }).join(''));
        return html + '<div class="row" data-ai="audience">' + btn('aipick', 'Ask AI who to message', 'bolt') + '</div>' + banner();
      }
      if (step === 1) {
        var t = tplByName(B.template), map = vars(), names = ['Priya Sharma', 'Meera Rao', 'Arjun Reddy', 'Sana Joshi'], who = names[B.at % 4];
        var values = Object.assign({}, SAMPLE, { 'Buyer name': who.split(' ')[0] });
        Object.keys(B.fields).forEach(function (k) { if (!B.fields[k]) values[k] = k === 'Buyer name' ? 'there' : values[k]; });
        return '<div class="grid-2"><div class="stack gap-md">' + sel('template', approved().map(function (x) { return x.name; }), B.template, 'Approved template') +
          (map.length ? '<h4>What goes in the message</h4>' + grid(map.map(function (v, i) { return sel('map.v' + i, LEADFIELDS, v, '{' + (i + 1) + '} is'); }).join('')) : '') +
          '<h4>' + (ai('broadcast') ? 'AI may personalise with' : 'Lead details the message may use') + '</h4><div class="row">' + Object.keys(B.fields).map(function (k) { return check('fields.' + k, B.fields[k], k); }).join('') + '</div><p class="xs muted">Only these lead details are used. Everything else stays private.</p>' +
          '<div class="row" data-ai="broadcast">' + btn('aiwrite', 'Write new text with AI', 'bolt') + '</div></div>' +
          '<div class="stack gap-md"><span class="label">Preview for ' + esc(who) + '</span><div class="wa"><p>' + esc(fill(t, map, values)) + '</p></div><div class="row">' + btn('pv', 'Previous buyer', 'chevron-left') + btn('nx', 'Next buyer', 'chevron-right') + '</div>' +
          grid(inp('testNo', B.testNo, 'Send a test to this number', ' type="tel" placeholder="+91 98480 55001"')) + '<div class="row">' + btn('test', 'Send test', 'send') + '</div></div></div>';
      }
      if (step === 2) return grid(sel('when', ['Now', 'Schedule'], B.when, 'When') + (B.when === 'Schedule' ? sel('day', DAYS, B.day, 'Day') + sel('time', TIMES, B.time, 'Time', 'Messages go out between 9 am and 9 pm only.') : '') + sel('rate', ['20', '60', '200'], B.rate, 'Send at most this many a minute')) +
        '<div class="row" data-ai="besttime">' + btn('best', 'Suggest the best time', 'bolt') + '</div>' + check('replyInbox', B.replyInbox, 'Put replies in the shared inbox and give them to the lead owner');
      var a = audience(), l = left(a);
      return facts([['Name', B.name], ['Audience', B.source === 'Lead filters' ? B.interest + ', ' + B.project + ', ' + B.stage.toLowerCase() : B.source], ['Will get it', num(a.all - l) + ' buyers'], ['Skipped: sent STOP', num(a.stop)], ['Skipped: no consent', num(tplByName(B.template).cat === 'Marketing' ? a.noconsent : 0)], ['Template', B.template], ['When', B.when === 'Now' ? 'Now' : B.day + ', ' + B.time], ['Speed', B.rate + ' a minute'], ['From plan', num(a.all - l) + ' of the 1,800 messages left this month']]) +
        '<div class="alert alert--amber">' + ico('alert') + '<div><b>A buyer who sends STOP is opted out at once.</b> They get no more broadcasts unless they send START.</div></div>';
    }
    function problem() {
      var a = audience();
      if (step === 0) return !B.name.trim() ? 'Enter a name for the broadcast.' : B.source === 'Uploaded list' && B.list === null ? 'Choose a file or use the sample list.' : a.all - left(a) <= 0 ? 'Nobody can get this message. Widen the filters or pick other buyers.' : '';
      if (step === 2 && B.when === 'Schedule' && pastTime(B.day, B.time)) return PAST;
      if (step >= 1 && a.all - left(a) > 1800) return 'Your plan has 1,800 messages left this month. Narrow the audience or change the plan.';
      return '';
    }
    function render() {
      bcRoot.innerHTML = card('', '<ol class="steps">' + STEPS.map(function (s, i) { return '<li class="' + (i < step ? 'done' : i === step ? 'now' : '') + '"><b>' + s + '</b>' + (i < step ? 'Done' : i === step ? 'In progress' : 'Not started') + '</li>'; }).join('') + '</ol>' + error(err) + body() +
        '<div class="row row--between conn-foot">' + (step ? btn('back', 'Back') : '<a class="btn" href="#broadcasts">Cancel</a>') + '<div class="row">' + btn('savedraft', 'Save draft') + (step < 3 ? btn('next', 'Next: ' + STEPS[step + 1].toLowerCase(), '', 'btn--primary') : btn('launch', B.when === 'Now' ? 'Send broadcast' : 'Schedule broadcast', 'send', 'btn--primary')) + '</div></div>');
      rerender(bcRoot);
    }
    function record(status) {
      var a = audience(), l = left(a);
      var b = bc(B.name.trim() || 'Untitled broadcast', status === 'Draft' ? 'Not scheduled' : B.when === 'Now' ? 'Just now' : B.day + ', ' + B.time, B.source === 'Lead filters' ? B.interest + ', ' + B.project : B.source, B.template, a.all, l, status, 0, 0, 0, 0);
      var cfg = {}; ['source', 'project', 'stage', 'interest', 'lsource', 'picked', 'list', 'listName', 'aiWhy', 'map', 'mapFor', 'fields', 'when', 'day', 'time', 'replyInbox'].forEach(function (k) { cfg[k] = B[k]; });
      withSkip(b, a.stop, l - a.stop, JSON.parse(JSON.stringify(cfg)));
      b.rate = B.rate;
      /* an edited broadcast keeps its place in the list */
      if (editing) { brAt = bcs.indexOf(editing); bcs[brAt] = b; } else { bcs.unshift(b); brAt = 0; }
      brF = { status: 'All', page: 0 }; return b;
    }
    function done() { fresh(); heading(); render(); }
    bind(bcRoot, function () { return B; }, render, function (t) {
      var a = t.dataset.act;
      if (a === 'next') { err = problem(); if (!err) step++; render(); }
      else if (a === 'back') { step--; err = ''; render(); }
      else if (a === 'savedraft') { record('Draft'); drawBcs(); drawResult(); done(); say('Draft saved.'); go('broadcasts'); }
      else if (a === 'launch') { err = problem(); if (err) return render(); var b = record(B.when === 'Now' ? 'Sending' : 'Scheduled'); if (B.when === 'Now') run(b); drawBcs(); drawResult(); done(); say(b.status === 'Sending' ? 'Sending (sample). No message leaves.' : 'Scheduled. No message leaves in the prototype.'); go('broadcastresult'); }
      else if (a === 'file') $('[name="_csv"]', bcRoot).click();
      else if (a === 'sample') { B.list = 100; B.listName = 'Sample open-house list'; err = ''; render(); }
      else if (a === 'aipick') modal({ title: 'AI suggestion', body: function () { return '<p>4 buyers are most likely to reply now.</p><ul class="rows">' + Object.keys(AIPICK).map(function (k) { return '<li><div class="grow"><b>' + k + '</b><span>' + AIPICK[k] + '</span></div></li>'; }).join('') + '</ul>' + note('AI suggests. Untick anyone before you send.'); }, yes: 'Use these buyers', onYes: function () { B.source = 'Pick leads'; B.picked = {}; Object.keys(AIPICK).forEach(function (k) { B.picked[k] = true; }); B.aiWhy = true; err = ''; render(); } });
      else if (a === 'aiwrite') modal({ title: 'Write broadcast text', s: { goal: 'Invite to a site visit', body: '' }, yes: function (s) { return s.body ? 'Send for approval' : 'Write text'; }, body: function (s) { return sel('goal', ['Invite to a site visit', 'Tell about an offer', 'Share a project update'], s.goal, 'What should it do?') + (s.body ? grid(area('body', s.body, 'Draft. Edit it if you like.', 4)) + note('New text needs Meta approval before it can be sent.') : note('AI writes a draft for you to check.')); },
        onYes: function (s) { if (!s.body) { s.body = { 'Invite to a site visit': 'Namaste {1}. Would you like to see {2} this weekend? Reply with a time that suits you, or STOP to stop.', 'Tell about an offer': 'Namaste {1}. The early-booking offer at {2} closes on 31 December. Reply to know more, or STOP to stop.', 'Share a project update': 'Namaste {1}. Work at {2} has moved ahead. Reply for photos, or STOP to stop.' }[s.goal]; drawModal(); return false; } if (!s.body.trim()) return 'The text is empty.'; templates.unshift(tpl(s.goal + ', ' + B.name, 'Marketing', 'English', 'In review', 'Not used yet', 0, s.body, ['Buyer name', 'Project'])); drawTpls(); say('Sent for approval. Pick it here once Meta approves it.'); } });
      else if (a === 'pv' || a === 'nx') { B.at = (B.at + (a === 'pv' ? 3 : 1)) % 4; render(); }
      else if (a === 'test') { err = phoneOk(B.testNo) ? '' : 'Enter the test number with 10 digits.'; render(); if (!err) say('No test is sent in the prototype.'); }
      else if (a === 'best') modal({ title: 'Best time to send', body: function () { return '<p><b>Tuesday, 11:00 am.</b> These buyers replied most on weekday late mornings in the last 90 days.</p>'; }, yes: 'Use this time', onYes: function () { B.when = 'Schedule'; B.day = 'Tue, 15 Dec'; B.time = '11:00 am'; render(); } });
    }, function (el) {
      if (el.name !== '_csv') return;
      var f = el.files[0]; if (!f) return;
      var badFile = window.vbBadFile(f, 'csv|txt', 10, 'a CSV');
      if (badFile) { err = badFile; return render(); }
      var r = new FileReader(); r.onload = function () { var rows = String(r.result).split(/\r?\n/).filter(function (x) { return /\d{10}/.test(x.replace(/[\s-]/g, '')); }).length; if (!rows) { err = 'No phone numbers found. Add a phone column with 10-digit numbers.'; B.list = null; } else { err = ''; B.list = rows; B.listName = f.name; } render(); }; r.readAsText(f);
    });
    byId('bc-new').addEventListener('click', function (e) { e.stopPropagation(); done(); go('broadcast'); });
    d.addEventListener('vb:ai', render);
    fresh(); render();
  })();

  /* ================= chatbots ================= */
  var botsRoot = byId('bots-root'), botRoot = byId('bot-root');
  var TYPES = ['Message', 'Question', 'Choice', 'Condition', 'Wait', 'Create lead', 'Task', 'Assign', 'Order', 'Hand off', 'End'];
  var BF = ['Do not save', 'Buyer name', 'Phone', 'Project', 'Home type', 'Budget', 'Location'];
  function st(type, text, o) { return Object.assign({ type: type, text: text || '', options: '', save: 'Do not save', field: 'Budget', is: '', who: 'Next person in turn', minutes: '2' }, o || {}); }
  function ready() {
    return [st('Choice', 'Namaste. What is your budget?', { options: 'Up to ₹80 L, ₹80 L to 1.2 Cr, Above ₹1.2 Cr', save: 'Budget' }), st('Question', 'Which locality do you prefer?', { save: 'Location' }), st('Choice', 'How many bedrooms do you need?', { options: '2 BHK, 3 BHK, 4 BHK', save: 'Home type' }), st('Question', 'What is your name and phone number?', { save: 'Phone' }), st('Create lead'), st('Hand off', 'Thank you. A person from our team will reply soon.')];
  }
  function bot(name, on, channels, steps, stats, version) {
    return { name: name, on: on, channel: channels, hours: 'Always', after: 'Take details, reply next morning', steps: steps, stats: stats, version: version, versions: version ? [[version, '11 December, Ravi Kumar'], [1, '28 November, Sneha N.']].slice(0, version > 1 ? 2 : 1) : [], dirty: !version,
      keywords: [{ word: 'price', match: 'Contains', action: 'Start this flow' }, { word: 'agent', match: 'Exact', action: 'Hand to a person' }] };
  }
  var bots = [bot('Website enquiry bot', true, 'Website chat', ready(), [214, 131, 88, 47], 3), bot('WhatsApp greeter', true, 'WhatsApp', [st('Choice', 'Namaste. Which project are you looking at?', { options: 'Skyline Towers, Green Meadows, Lake Vista', save: 'Project' }), st('Question', 'What is your name?', { save: 'Buyer name' }), st('Hand off', 'Thank you. Connecting you to our team.')], [356, 240, 201, 62], 2), bot('After-hours helper', false, 'WhatsApp and Instagram', [st('Question', 'Our team is away. What can we help with?'), st('Task', 'Reply in the morning', { who: 'The lead owner' }), st('End', 'We will reply from 9 am.')], [0, 0, 0, 0], 0)];
  var paused = false, botAt = 0, botTab = 'flow', botErr = '', run_ = null;
  function drawBots() {
    if (!botsRoot) return;
    botsRoot.innerHTML = (paused ? '<div class="alert alert--red">' + ico('alert') + '<div><b>Bots are off; every chat waits for a person.</b></div>' + btn('resume', 'Turn bots on') + '</div>' : '') +
      '<div class="grid-2">' + bots.map(function (b, i) {
        return card(b.name, '<div class="row">' + tag(b.channel, 'blue') + tag(b.steps.length + ' steps') + tag(b.version ? 'Version ' + b.version : 'Draft', b.version ? 'green' : 'line') + '</div>' + facts([['Chats this week', String(b.stats[0])], ['Became leads', String(b.stats[1])], ['Handed to a person', String(b.stats[2])], ['Left midway', String(b.stats[3])]]) + '<div class="row">' + btn('open', 'Edit flow', 'edit', '', i) + '<a class="btn" href="#inbox">See chats</a>' + btn('drop', 'Delete', 'trash', '', i) + '</div>', '<label class="switch"><input type="checkbox" role="switch" name="on.' + i + '"' + (b.on ? ' checked' : '') + (paused ? ' disabled' : '') + ' aria-label="' + esc(b.name) + ' is on">' + (b.on && !paused ? 'On' : 'Off') + '</label>');
      }).join('') + '<div class="card stack gap-md" data-ai><div class="card-head"><h3>AI chat agent</h3></div><p>An AI agent answers from your price list and project facts. It says it is an assistant and hands over when unsure.</p><p class="note">Bots on this page follow fixed steps and work with AI off.</p><div class="row"><a class="btn btn--primary" href="#agents">Set up AI chat agent</a></div></div></div>' +
      (paused ? '' : '<div class="row">' + btn('pauseall', 'Turn all bots off', '', 'btn--danger') + '</div>');
    botsRoot.classList.add('stack', 'gap-md');
  }
  function openBot(i) { botAt = i; botTab = 'flow'; botErr = ''; run_ = null; drawBot(); go('chatbot'); }
  function flowProblem(b) {
    if (!b.steps.length) return 'Add at least one step.';
    if (b.steps.length > 50) return 'A flow can have 50 steps at most.';
    for (var i = 0; i < b.steps.length; i++) {
      var s = b.steps[i], n = 'Step ' + (i + 1) + ': ';
      if (/^(Message|Question|Choice|Hand off|End|Task)$/.test(s.type) && !s.text.trim()) return n + 'write the text.';
      if (s.type === 'Choice' && s.options.split(',').filter(function (x) { return x.trim(); }).length < 2) return n + 'give at least two choices, separated by commas.';
      if (s.type === 'Condition' && !s.is.trim()) return n + 'say what the answer should be.';
    }
    if (!/^(Hand off|End)$/.test(b.steps[b.steps.length - 1].type)) return 'End the flow with a Hand off or End step.';
    return '';
  }
  function stepHtml(s, i, n) {
    var p = 'steps.' + i + '.', f = sel(p + 'type', TYPES, s.type, 'Step type');
    if (/^(Message|Question|Choice|Hand off|End)$/.test(s.type)) f += inp(p + 'text', s.text, s.type === 'Question' || s.type === 'Choice' ? 'The bot asks' : 'The bot says');
    if (s.type === 'Choice') f += inp(p + 'options', s.options, 'Choices', ' placeholder="2 BHK, 3 BHK"', 'Separate with commas');
    if (s.type === 'Question' || s.type === 'Choice') f += sel(p + 'save', BF, s.save, 'Save the answer to');
    if (s.type === 'Condition') f += sel(p + 'field', BF.slice(1), s.field, 'If') + inp(p + 'is', s.is, 'Contains', '', 'Otherwise the next step is skipped');
    if (s.type === 'Wait') f += sel(p + 'minutes', ['1', '2', '10', '60'], s.minutes, 'Minutes to wait');
    if (s.type === 'Task') f += inp(p + 'text', s.text, 'Task') + sel(p + 'who', ['Next person in turn', 'The lead owner', 'Ravi Kumar'], s.who, 'For');
    if (s.type === 'Assign') f += sel(p + 'who', ['Next person in turn', 'The lead owner', 'Ravi Kumar', 'Sneha N.'], s.who, 'Assign to');
    if (s.type === 'Order') f += inp(p + 'text', s.text, 'What to offer', ' placeholder="For example: Site visit pass"');
    if (s.type === 'Create lead') f += '<p class="note">Creates the lead from the saved answers, or updates it.</p>';
    return '<div class="ed-item"><div class="card-head"><h4>Step ' + (i + 1) + '</h4><div class="row">' + U.iconBtn('up', i, 'chevron-left', 'Move step ' + (i + 1) + ' up', i === 0) + U.iconBtn('down', i, 'chevron-right', 'Move step ' + (i + 1) + ' down', i === n - 1) + U.iconBtn('drop', i, 'trash', 'Remove step ' + (i + 1)) + '</div></div>' + grid(f) + '</div>';
  }
  /* test run: walks the flow and says what it would do */
  function advance(r, b) {
    while (r.at < b.steps.length) {
      var s = b.steps[r.at++];
      if (s.type === 'Message') r.log.push(['bot', s.text]);
      else if (s.type === 'Question' || s.type === 'Choice') { r.log.push(['bot', s.text + (s.type === 'Choice' ? ' (' + s.options + ')' : '')]); r.wait = s; return; }
      else if (s.type === 'Condition') { if (String(r.data[s.field] || '').toLowerCase().indexOf(s.is.toLowerCase()) < 0) r.at++; }
      else if (s.type === 'Wait') r.log.push(['event', 'Would wait ' + s.minutes + ' minutes']);
      else if (s.type === 'Create lead') r.log.push(['event', 'Would create the lead: ' + (Object.keys(r.data).map(function (k) { return k + ' = ' + r.data[k]; }).join(', ') || 'no details yet')]);
      else if (s.type === 'Task') r.log.push(['event', 'Would add a task for ' + s.who.toLowerCase() + ': ' + s.text]);
      else if (s.type === 'Assign') r.log.push(['event', 'Would assign to ' + s.who.toLowerCase()]);
      else if (s.type === 'Order') r.log.push(['event', 'Would offer: ' + (s.text || 'an order')]);
      else { r.log.push(['bot', s.text]); r.log.push(['event', s.type === 'Hand off' ? 'Would hand the chat to a person' : 'Flow ends']); r.done = true; return; }
    }
    r.done = true;
  }
  function botBody(b) {
    if (botTab === 'flow') return '<div class="row row--between"><p class="muted">Steps run from top to bottom. No step can run code or call a web address.</p>' + tag(b.steps.length + ' of 50 steps', b.steps.length >= 50 ? 'amber' : 'line') + '</div>' + b.steps.map(function (s, i) { return stepHtml(s, i, b.steps.length); }).join('') + '<div class="row">' + btn('add', 'Add a step', 'plus', '', undefined, b.steps.length >= 50) + btn('ready', 'Use the budget, location, BHK flow', 'refresh') + '</div>';
    if (botTab === 'keys') return '<p class="muted">The first rule that matches wins. Matching is on whole words.</p>' + (b.keywords.length ? table(['Order', 'Keyword', 'Match', 'Do this', '<span class="visually-hidden">Actions</span>'], b.keywords.map(function (k, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + U.input('keywords.' + i + '.word', k.word, 'Keyword') + '</td><td>' + U.select('keywords.' + i + '.match', ['Exact', 'Starts with', 'Contains'], k.match, 'Match') + '</td><td>' + U.select('keywords.' + i + '.action', ['Start this flow', 'Hand to a person', 'Send the price list', 'Stop the bot'], k.action, 'Action') + '</td><td>' + U.iconBtn('kup', i, 'chevron-left', 'Move rule up', i === 0) + U.iconBtn('kdown', i, 'chevron-right', 'Move rule down', i === b.keywords.length - 1) + U.iconBtn('kdrop', i, 'trash', 'Remove rule') + '</td></tr>';
    }).join('')) : '<p class="muted">No keyword rules. The flow starts on the first message.</p>') + '<div class="row">' + btn('kadd', 'Add keyword rule', 'plus') + '</div>';
    if (botTab === 'channel') return grid(sel('channel', ['Website chat', 'WhatsApp', 'Instagram', 'WhatsApp and Instagram', 'Messenger', 'Telegram'], b.channel, 'Runs on') + sel('hours', ['Always', 'Office hours only', 'Outside office hours only'], b.hours, 'When it runs') + sel('after', ['Take details, reply next morning', 'Keep the chat open'], b.after, 'After hand-off outside office hours')) + note('A person replying pauses the bot in that chat. Asking for a person, a discount or a complaint hands over.');
    if (botTab === 'versions') return '<div class="row">' + btn('publish', 'Publish', 'check', 'btn--primary') + '</div>' + (b.dirty ? note('You have changes that are not published. Chats use the published version.', true) : '') + (b.versions.length ? table(['Version', 'Published', '<span class="visually-hidden">Actions</span>'], b.versions.map(function (v, i) { return '<tr><td><b>' + v[0] + '</b></td><td>' + esc(v[1]) + '</td><td>' + (i === 0 ? tag('In use', 'green') : btn('restore', 'Roll back to this', '', '', i)) + '</td></tr>'; }).join('')) : '<p class="muted">Not published yet.</p>');
    var r = run_;
    return note('A test run sends nothing and creates nothing.') + (r ? '<div class="stack ed-talk">' + r.log.map(function (x) { return x[0] === 'event' ? '<p class="event">' + esc(x[1]) + '</p>' : '<div class="bubble' + (x[0] === 'me' ? ' bubble--out' : '') + '">' + esc(x[1]) + '<span class="by">' + (x[0] === 'me' ? 'Test visitor' : x[0] === 'team' ? 'Your team' : 'Bot') + '</span></div>'; }).join('') + '</div>' + (r.paused ? '<div class="banner banner--brand">' + ico('user') + '<span><b>Bot paused.</b> A person replied, so the bot stays quiet.</span></div>' : '') +
      '<div class="input-group">' + U.input('_reply', '', 'Visitor reply', ' placeholder="Type as the visitor"') + btn('reply', 'Send', 'send') + '</div><div class="row">' + btn('team', 'Reply as your team', 'user') + btn('run', 'Start again', 'refresh') + '</div>' : '<div class="row">' + btn('run', 'Start test run', 'play', 'btn--primary') + '</div>');
  }
  function drawBot() {
    if (!botRoot) return;
    var b = bots[botAt]; if (!b) { botRoot.innerHTML = ''; return; }
    byId('bot-title').textContent = byId('bot-crumb').textContent = b.name;
    botRoot.innerHTML = card('', grid(inp('name', b.name, 'Chatbot name')) + tabs([['flow', 'Flow'], ['keys', 'Keywords'], ['channel', 'Channel and hours'], ['test', 'Test run'], ['versions', 'Versions']], botTab, 'Chatbot') + error(botErr) + botBody(b) + '<div class="row row--between conn-foot"><span class="muted xs"' + (b.ai ? ' data-ai="rules">Draft written by AI from your description. Check every step.' : '>') + '</span>' + btn('save', 'Save draft', '', 'btn--primary') + '</div>');
    rerender(botRoot);
  }
  if (botsRoot) {
    U.own(botsRoot, function () {}, function (el) { if (el.name && el.name.indexOf('on.') === 0) { var b = bots[+el.name.slice(3)]; if (el.checked && !b.version) { say('Publish ' + b.name + ' before switching it on.'); } else b.on = el.checked; setTimeout(drawBots, 0); } }, function (t) {
      var a = t.dataset.act, i = +t.dataset.i;
      if (a === 'open') openBot(i);
      else if (a === 'drop') U.ask('Delete ' + bots[i].name + '?', 'Chats it handled stay in the inbox.', 'Delete chatbot', function () { bots.splice(i, 1); botAt = 0; drawBots(); drawBot(); });
      else if (a === 'pauseall') U.ask('Turn all bots off?', 'Every chat waits for a person until you turn them on again.', 'Turn all off', function () { paused = true; drawBots(); });
      else if (a === 'resume') { paused = false; drawBots(); say('Bots are on again.'); }
    });
    byId('bot-new').addEventListener('click', function (e) {
      e.stopPropagation();
      modal({ title: 'New chatbot', s: { name: '', how: 'Budget, location, BHK flow', desc: '' }, yes: 'Create',
        body: function (s) { return grid(inp('name', s.name, 'Chatbot name', ' placeholder="For example: Hoarding enquiries"') + sel('how', ['Start blank', 'Budget, location, BHK flow'].concat(ai('rules') ? ['From a description (AI)'] : []), s.how, 'Start from') + (s.how === 'From a description (AI)' ? area('desc', s.desc, 'Say what the bot should do', 3, 'For example: ask budget and home size, then offer a site visit.') : '')); },
        onYes: function (s) {
          var name = s.name.trim();
          if (!name) return 'Enter a name for the chatbot.';
          if (bots.some(function (b) { return b.name.toLowerCase() === name.toLowerCase(); })) return 'A chatbot has this name. Choose another.';
          var ai = s.how === 'From a description (AI)';
          if (ai && s.desc.trim().length < 15) return 'Describe what the bot should ask, in a sentence or two.';
          var steps = s.how === 'Start blank' ? [] : ready();
          if (ai && /visit/i.test(s.desc)) steps.splice(steps.length - 1, 0, st('Choice', 'Would you like to visit this week?', { options: 'Yes, No' }));
          var b = bot(name, false, 'Website chat', steps, [0, 0, 0, 0], 0); b.ai = ai; b.keywords = []; bots.push(b); drawBots(); openBot(bots.length - 1); say('Draft created.');
        } });
    });
  }
  if (botRoot) {
    bind(botRoot, function () { return bots[botAt]; }, drawBot, function (t) {
      var b = bots[botAt], a = t.dataset.act, i = +t.dataset.i;
      function changed() { b.dirty = true; botErr = ''; drawBot(); }
      if (t.dataset.tab) { botTab = t.dataset.tab; botErr = ''; drawBot(); }
      else if (a === 'add') { b.steps.push(st('Message')); changed(); }
      else if (a === 'up' || a === 'down') { U.move(b.steps, i, a === 'up' ? -1 : 1); changed(); }
      else if (a === 'drop') { b.steps.splice(i, 1); changed(); }
      else if (a === 'ready') { var put = function () { b.steps = ready(); changed(); }; if (b.steps.length) U.ask('Replace these steps?', 'The current steps are swapped for the ready flow.', 'Replace steps', put); else put(); }
      else if (a === 'kadd') { b.keywords.push({ word: '', match: 'Contains', action: 'Start this flow' }); changed(); }
      else if (a === 'kup' || a === 'kdown') { U.move(b.keywords, i, a === 'kup' ? -1 : 1); changed(); }
      else if (a === 'kdrop') { b.keywords.splice(i, 1); changed(); }
      else if (a === 'save') { botErr = !b.name.trim() ? 'Enter a name for the chatbot.' : b.keywords.some(function (k) { return !k.word.trim(); }) ? 'Fill in or remove the empty keyword.' : ''; drawBot(); if (!botErr) { drawBots(); say('Draft saved. Publish it to use it in chats.'); } }
      else if (a === 'publish') { botErr = flowProblem(b); if (!botErr) { b.version = (b.versions[0] ? Math.max.apply(null, b.versions.map(function (v) { return v[0]; })) : 0) + 1; b.versions.unshift([b.version, '13 December, Ravi Kumar']); b.dirty = false; say('Version ' + b.version + ' published.'); } drawBot(); drawBots(); }
      else if (a === 'restore') { var v = b.versions.splice(i, 1)[0]; b.versions.unshift(v); b.version = v[0]; drawBot(); drawBots(); say('Version ' + v[0] + ' is in use.'); }
      else if (a === 'run') { botErr = flowProblem(b); if (botErr) { run_ = null; return drawBot(); } run_ = { at: 0, log: [], data: {} }; advance(run_, b); drawBot(); }
      else if (a === 'reply') {
        var box = $('[name="_reply"]', botRoot), x = box.value.trim(); if (!x) { say('Type a reply first.'); return; }
        run_.log.push(['me', x]);
        if (run_.paused) run_.log.push(['event', 'The bot stays quiet. A person handles this chat.']);
        else if (/discount|negotiat|person|human|complaint/i.test(x)) { run_.log.push(['bot', 'I will bring in a person from our sales team.'], ['event', 'Would hand the chat to a person']); run_.done = true; }
        else if (run_.done) run_.log.push(['event', 'The flow has ended. A person replies next.']);
        else { var w = run_.wait; if (w && w.save !== 'Do not save') run_.data[w.save] = x; run_.wait = null; advance(run_, b); }
        drawBot(); $('[name="_reply"]', botRoot).focus();
      }
      else if (a === 'team') { if (!run_.paused) { run_.paused = true; run_.log.push(['team', 'Hello, this is Ravi. I will help you from here.']); } drawBot(); }
    }, function (el) { if (el.name && el.name !== '_reply') { bots[botAt].dirty = true; if (el.name === 'name') byId('bot-title').textContent = byId('bot-crumb').textContent = el.value; } });
    botRoot.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.name === '_reply') { e.preventDefault(); $('[data-act="reply"]', botRoot).click(); } });
    drawBot();
  }
  drawBots();
})();
