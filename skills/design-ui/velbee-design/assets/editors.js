/* VelBEE prototype: the enquiry form editor, lead fields and the lead import.
   Sample data. A chosen CSV file is read in the browser and never sent anywhere. Nothing is saved. */
(function () {
  'use strict';
  var d = document;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ico(n) { return '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }

  var live = $('.toast-live'), timer;
  function say(msg) {
    var t = d.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    live.replaceChildren(t); clearTimeout(timer); timer = setTimeout(function () { t.remove(); }, 3200);
  }
  function copy(text) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { say('Copied.'); }, function () { say('Select the text and copy it.'); });
    else say('Select the text and copy it.');
  }
  function enhance(c) { if (window.velbeeSelect) $$('select.select', c).forEach(function (s) { if (!s.classList.contains('is-enhanced')) window.velbeeSelect(s); }); }
  function select(name, options, value, label, id, off) {
    return '<select class="select" name="' + name + '"' + (id ? ' id="' + id + '"' : '') + (label ? ' aria-label="' + esc(label) + '"' : '') + (off ? ' disabled' : '') + '>' +
      options.map(function (o) { return '<option' + (o === value ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
  }
  function input(name, value, label, extra) { return '<input class="input" name="' + name + '" autocomplete="off" aria-label="' + esc(label) + '" value="' + esc(value) + '"' + (extra || '') + '>'; }
  function field(label, inner, help, bad) { return '<div class="field"><span class="label">' + label + '</span>' + inner + (help ? '<span class="help' + (bad ? ' help--error' : '') + '">' + esc(help) + '</span>' : '') + '</div>'; }
  function check(name, on, text, off) { return '<label class="check"><input type="checkbox" name="' + name + '"' + (on ? ' checked' : '') + (off ? ' disabled' : '') + '>' + text + '</label>'; }
  function toggle(name, on, text, off) { return '<label class="switch"><input type="checkbox" role="switch" name="' + name + '"' + (on ? ' checked' : '') + (off ? ' disabled' : '') + ' aria-label="' + esc(text) + '"></label>'; }
  function error(msg) { return msg ? '<div class="alert alert--red" role="alert">' + ico('alert') + '<div>' + esc(msg) + '</div></div>' : ''; }
  function note(text, amber) { return '<div class="alert' + (amber ? ' alert--amber' : '') + '">' + ico(amber ? 'alert' : 'info') + '<div>' + esc(text) + '</div></div>'; }
  function iconBtn(act, i, icon, label, off) { return '<button type="button" class="icon-btn icon-btn--plain" data-act="' + act + '" data-i="' + i + '" aria-label="' + esc(label) + '"' + (off ? ' disabled' : '') + '>' + ico(icon) + '</button>'; }
  function move(list, i, by) { var x = list.splice(i, 1)[0]; list.splice(i + by, 0, x); }

  /* a small QR encoder: byte mode, error level L, versions 1 to 5 (up to 106 characters) */
  function qr(text) {
    var bytes = Array.prototype.slice.call(new TextEncoder().encode(text)), DATA = [19, 34, 55, 80, 108], ECC = [7, 10, 15, 20, 26], v = 0;
    while (v < 5 && bytes.length > DATA[v] - 2) v++;
    if (v === 5) return '<p class="note">This link is too long for a code. Give the form a shorter name.</p>';
    var n = 17 + 4 * (v + 1), bits = [], put = function (val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, DATA[v] * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    var data = []; for (var i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (var p = 0; data.length < DATA[v]; p++) data.push(p % 2 ? 17 : 236);
    var mul = function (a, b) { var r = 0; for (var k = 7; k >= 0; k--) { r = (r << 1) ^ ((r >> 7) * 285); if ((b >> k) & 1) r ^= a; } return r; };
    var gen = [1], root = 1;
    for (var g = 0; g < ECC[v]; g++) { var nx = gen.concat(0); for (var j = 0; j < gen.length; j++) nx[j + 1] ^= mul(gen[j], root); gen = nx; root = mul(root, 2); }
    var rem = data.concat(new Array(ECC[v]).fill(0));
    for (var a = 0; a < data.length; a++) { var f = rem[a]; if (f) for (var c = 0; c < gen.length; c++) rem[a + c] ^= mul(gen[c], f); }
    var all = data.concat(rem.slice(data.length)), m = [], used = [];
    for (var y = 0; y < n; y++) { m.push(new Array(n).fill(0)); used.push(new Array(n).fill(false)); }
    var set = function (x, y, on) { if (x < 0 || y < 0 || x >= n || y >= n) return; m[y][x] = on ? 1 : 0; used[y][x] = true; };
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (o) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var r = Math.max(Math.abs(dx), Math.abs(dy)); set(o[0] + dx, o[1] + dy, r !== 2 && r !== 4); } });
    for (var t = 8; t < n - 8; t++) { set(t, 6, t % 2 === 0); set(6, t, t % 2 === 0); }
    if (v) for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) set(n - 7 + ax, n - 7 + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
    var fmt = 0x77c4, bit = function (k) { return (fmt >> k) & 1; };
    for (var q = 0; q < 6; q++) set(8, q, bit(q));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (var q2 = 9; q2 < 15; q2++) set(14 - q2, 8, bit(q2));
    for (var h = 0; h < 8; h++) set(n - 1 - h, 8, bit(h));
    for (var h2 = 8; h2 < 15; h2++) set(8, n - 15 + h2, bit(h2));
    set(8, n - 8, 1);
    var at = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < n; vert++) for (var side = 0; side < 2; side++) {
        var x = right - side, yy = ((right + 1) & 2) === 0 ? n - 1 - vert : vert;
        if (used[yy][x]) continue;
        var on = at < all.length * 8 ? (all[at >> 3] >> (7 - (at & 7))) & 1 : 0; at++;
        m[yy][x] = on ^ ((x + yy) % 2 === 0 ? 1 : 0);
      }
    }
    var cells = '';
    m.forEach(function (row, y) { row.forEach(function (on, x) { if (on) cells += '<rect class="on" x="' + (x + 4) + '" y="' + (y + 4) + '" width="1" height="1"/>'; }); });
    return '<svg class="qr" viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" shape-rendering="crispEdges" role="img" aria-label="QR code for ' + esc(text) + '">' + cells + '</svg>';
  }

  /* lead fields, shared with the form editor, the import and the connector mapping */
  var VB = window.velbeeFields || ['Buyer name', 'Phone', 'Email', 'Project', 'Home type', 'Budget', 'Location', 'Note', 'Source detail', 'Campaign', 'Consent to contact', 'Add as a new field', 'Do not import'];
  function addShared(name) { if (VB.indexOf(name) < 0) VB.splice(VB.indexOf('Add as a new field'), 0, name); }
  function dropShared(name) { var i = VB.indexOf(name); if (i > -1) VB.splice(i, 1); }

  /* a root keeps its own events, so the page-wide handlers leave it alone */
  function own(root, onInput, onChange, onClick) {
    root.addEventListener('input', function (e) { e.stopPropagation(); onInput(e.target); });
    root.addEventListener('change', function (e) { e.stopPropagation(); onChange(e.target); });
    root.addEventListener('click', function (e) {
      if (e.target.closest('.dd')) return;
      e.stopPropagation();
      var t = e.target.closest('button, a'); if (t && t.tagName === 'BUTTON') onClick(t, e);
    });
    root.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); });
  }

  function dialog(id, small) {
    var m = d.createElement('dialog'); m.className = 'modal' + (small ? ' modal--sm' : ''); m.id = id; m.setAttribute('aria-labelledby', id + '-h');
    d.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) m.close(); });
    return m;
  }
  var confirmBox = dialog('ed-confirm', true), onYes;
  function ask(title, text, yes, fn) {
    onYes = fn;
    confirmBox.innerHTML = '<div class="modal-head"><h3 id="ed-confirm-h">' + esc(title) + '</h3></div><div class="modal-body"><p>' + esc(text) + '</p></div><div class="modal-foot"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn btn--danger" data-yes>' + esc(yes) + '</button></div>';
    confirmBox.showModal();
  }
  confirmBox.addEventListener('click', function (e) { if (e.target.closest('[data-yes]')) { confirmBox.close(); onYes(); } });

  window.vbUI = { $: $, $$: $$, esc: esc, ico: ico, say: say, copy: copy, enhance: enhance, select: select, input: input, field: field, check: check, toggle: toggle, error: error, note: note, iconBtn: iconBtn, move: move, own: own, dialog: dialog, ask: ask };

  /* ================= enquiry forms ================= */
  var formRoot = d.getElementById('form-root');
  if (formRoot) (function () {
    var TYPES = ['Short text', 'Long text', 'Phone', 'Email', 'Number', 'Date', 'Choice', 'Yes or no'];
    var PROJECTS = ['Skyline Towers', 'Green Meadows', 'Lake Vista'];
    function f(label, type, to, required, choices, locked) { return { label: label, type: type, to: to, required: required, choices: choices || '', locked: locked }; }
    function fields() {
      return [f('Name', 'Short text', 'Buyer name', true, '', true), f('Phone', 'Phone', 'Phone', true, '', true),
        f('Home type', 'Choice', 'Home type', true, '2 bedrooms, 3 bedrooms, 4 bedrooms'), f('Budget', 'Choice', 'Budget', true, '₹80 L to 1 Cr, ₹1 Cr to 1.25 Cr, Above ₹1.25 Cr'),
        f('Message', 'Long text', 'Note', false)];
    }
    function make(name, project, live, entries, last) {
      return { name: name, project: project, live: live, entries: entries, last: last, fields: fields(), heading: name, button: 'Send enquiry',
        captcha: false, place: 'Website', consent: 'Sunrise Developers may call or WhatsApp me about this enquiry', after: 'Show a thank-you message', thanks: 'Thank you. We will call you today.', url: '', owner: 'Follow lead rules', spam: true, dup: true };
    }
    var forms = [make('Skyline enquiry', 'Skyline Towers', true, 38, 'Today, 9:12 am'), make('Green Meadows site visit', 'Green Meadows', true, 14, 'Yesterday'), make('Lake Vista launch list', 'Lake Vista', false, 0, 'No entries yet')];
    var at = 0, tab = 'fields', err = '', sent = null;
    var TABS = [['fields', 'Fields'], ['words', 'Words and consent'], ['after', 'After sending'], ['share', 'Share']];

    function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

    function list() {
      return '<div class="card card--pad0"><div class="table-scroll"><table><thead><tr><th>Form</th><th>Project</th><th class="num">Entries this month</th><th>Last entry</th><th>Status</th></tr></thead><tbody>' +
        forms.map(function (x, i) {
          return '<tr' + (i === at ? ' class="is-selected"' : '') + '><td><button type="button" class="btn btn--ghost" data-act="pick" data-i="' + i + '" aria-pressed="' + (i === at) + '">' + esc(x.name) + '</button></td><td>' + esc(x.project) + '</td><td class="num">' + x.entries + '</td><td>' + esc(x.last) + '</td><td><span class="tag' + (x.live ? ' tag--green">Live' : '">Draft') + '</span></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }
    function fieldsTab(x) {
      return '<p class="muted">Each field fills one lead field. Name and Phone are always asked.</p><div class="stack">' + x.fields.map(function (q, i) {
        return '<fieldset class="ed-item" data-i="' + i + '"><legend class="visually-hidden">' + esc(q.label || 'New field') + '</legend><div class="form-grid">' +
          field('Question', input('label', q.label, 'Question')) +
          field('Answer type', select('type', TYPES, q.type, 'Answer type', null, q.locked)) +
          field('Fills this lead field', select('to', VB.filter(function (v) { return v !== 'Do not import' && v !== 'Consent to contact'; }), q.to, 'Fills this lead field', null, q.locked)) +
          (q.type === 'Choice' ? field('Choices, separated by commas', input('choices', q.choices, 'Choices')) : '') +
          '</div><div class="row row--between">' + check('required', q.required, 'Required', q.locked) + '<div class="row">' +
          iconBtn('up', i, 'chevron-left', 'Move ' + q.label + ' up', i === 0) + iconBtn('down', i, 'chevron-right', 'Move ' + q.label + ' down', i === x.fields.length - 1) +
          iconBtn('drop', i, 'trash', 'Remove ' + q.label, q.locked) + '</div></div></fieldset>';
      }).join('') + '</div><div class="row"><button type="button" class="btn" data-act="add">' + ico('plus') + 'Add a question</button></div>';
    }
    function wordsTab(x) {
      return '<div class="form-grid">' + field('Heading', input('heading', x.heading, 'Heading')) + field('Button text', input('button', x.button, 'Button text')) +
        '<div class="field wide"><span class="label">Consent line, shown with a tick box</span>' + input('consent', x.consent, 'Consent line') + '<span class="help">The tick is always asked. It records that the buyer agreed to be contacted.</span></div></div>';
    }
    function afterTab(x) {
      return '<div class="form-grid">' + field('What the buyer sees', select('after', ['Show a thank-you message', 'Open the brochure', 'Go to my web page'], x.after, 'After sending')) +
        (x.after === 'Show a thank-you message' ? field('Message', input('thanks', x.thanks, 'Thank-you message')) : '') +
        (x.after === 'Go to my web page' ? field('Web address', input('url', x.url, 'Web address', ' placeholder="https://"')) : '') +
        field('Project for these leads', select('project', PROJECTS, x.project, 'Project')) +
        field('Give new leads to', select('owner', ['Follow lead rules', 'Ravi Kumar', 'Sneha N.', 'Sanjay Rao'], x.owner, 'Give new leads to')) + '</div>' +
        check('dup', x.dup, 'If the phone is already a lead, add this as a new enquiry on it') + check('spam', x.spam, 'Block spam and repeated entries') + check('captcha', x.captcha, 'Ask a human check (captcha) before sending') +
        (x.captcha ? note('The human check is set up by VelBEE. It appears above the send button.') : '');
    }
    function codes(x) {
      return { link: 'https://forms.velbee.example/sunrise/' + slug(x.name), embed: '<script src="https://forms.velbee.example/embed.js" data-form="' + slug(x.name) + '"><\/script>' };
    }
    function shareTab(x) {
      var c = codes(x);
      var tracked = c.link + (x.place === 'Website' ? '' : '?src=' + slug(x.place));
      return (x.live ? '' : note('This form is a draft. The link and code work after you publish it.', true)) +
        field('Share link', '<div class="input-group">' + input('link', c.link, 'Share link', ' readonly') + '<button type="button" class="btn" data-act="copylink">' + ico('copy') + 'Copy</button></div>') +
        field('Embed code', '<div class="input-group">' + input('embed', c.embed, 'Embed code', ' readonly') + '<button type="button" class="btn" data-act="copyembed">' + ico('copy') + 'Copy</button></div>', 'Give this to whoever looks after your website.') +
        '<h4 class="sub">QR code</h4>' + field('Where will it be printed', select('place', ['Website', 'Hoarding', 'Brochure', 'Site office', 'Newspaper'], x.place, 'Where will it be printed'), 'Leads from this code carry that place as their source detail.') +
        '<div class="row row--top">' + qr(tracked) + '<div class="stack"><span class="muted xs">' + esc(tracked) + '</span><button type="button" class="btn" data-act="qrdown">' + ico('download') + 'Download</button></div></div>';
    }
    function control(q, i) {
      var id = 'pv-' + i, opts = q.choices.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var label = '<label for="' + id + '">' + esc(q.label) + (q.required ? '' : ' <span class="muted">optional</span>') + '</label>';
      var c = q.type === 'Long text' ? '<textarea class="textarea" id="' + id + '" name="pv" rows="3"></textarea>'
        : q.type === 'Choice' || q.type === 'Yes or no' ? select('pv', ['Choose one'].concat(q.type === 'Choice' ? opts : ['Yes', 'No']), 'Choose one', null, id)
          : q.type === 'Phone' ? '<div class="input-group"><span class="addon">+91</span><input class="input" id="' + id + '" name="pv" type="tel" inputmode="tel" autocomplete="off"></div>'
            : '<input class="input" id="' + id + '" name="pv" autocomplete="off" type="' + ({ Email: 'email', Number: 'number' }[q.type] || 'text') + '"' + (q.type === 'Date' ? ' placeholder="dd/mm/yyyy"' : '') + '>';
      return '<div class="field" data-q="' + i + '">' + label + c + '<span class="help help--error" hidden></span></div>';
    }
    function preview(x) {
      return '<div class="card-head"><h3>Preview</h3><span class="tag tag--line">As buyers see it</span></div>' +
        (sent ? '<div class="state">' + ico('check') + '<b>' + esc(x.after === 'Show a thank-you message' ? x.thanks : x.after) + '</b><p>The lead gets: ' + esc(sent) + '</p><button type="button" class="btn" data-act="again">Fill it again</button></div>'
          : '<form class="stack gap-md" action="#" novalidate><h4>' + esc(x.heading) + '</h4>' + x.fields.map(control).join('') + '<label class="check"><input type="checkbox" name="pv-consent">' + esc(x.consent) + '</label><span class="help help--error" data-consent hidden></span>' + (x.captcha ? '<label class="check"><input type="checkbox" name="pv-human">I am not a robot</label><span class="help help--error" data-human hidden></span>' : '') + '<button type="button" class="btn btn--primary btn--block" data-act="send">' + esc(x.button) + '</button></form>');
    }
    function drawPreview() { var p = $('#form-preview', formRoot); p.innerHTML = preview(forms[at]); enhance(p); }
    function render() {
      var x = forms[at];
      var panel = { fields: fieldsTab, words: wordsTab, after: afterTab, share: shareTab }[tab](x);
      formRoot.innerHTML = list() + '<div class="grid-2 t-gap ed-grid"><div class="card stack gap-md"><div class="card-head"><h3>' + esc(x.name) + '</h3><span class="tag' + (x.live ? ' tag--green">Live' : '">Draft') + '</span></div>' +
        '<div class="tabs" role="tablist" aria-label="Form settings">' + TABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        error(err) + panel + '<div class="row row--between conn-foot"><button type="button" class="btn' + (x.live ? ' btn--danger' : '') + '" data-act="publish">' + (x.live ? 'Unpublish' : 'Publish') + '</button><button type="button" class="btn btn--primary" data-act="save">Save form</button></div></div>' +
        '<div class="card stack gap-md" id="form-preview"></div></div>';
      enhance(formRoot); drawPreview();
    }
    function problem(x) {
      var used = {};
      for (var i = 0; i < x.fields.length; i++) {
        var q = x.fields[i];
        if (!q.label.trim()) return 'Enter the question for field ' + (i + 1) + ', or remove it.';
        if (q.type === 'Choice' && q.choices.split(',').filter(function (s) { return s.trim(); }).length < 2) return 'Give at least two choices for "' + q.label + '".';
        if (q.to !== 'Note' && q.to !== 'Add as a new field') { if (used[q.to]) return 'Two questions fill ' + q.to + '. Change one of them.'; used[q.to] = 1; }
      }
      if (!x.consent.trim()) return 'Enter the consent line.';
      if (x.after === 'Go to my web page' && !/^https:\/\/\S+\.\S+$/.test(x.url)) return 'Start the web address with https://';
      return '';
    }
    function send() {
      var x = forms[at], bad = null, got = [];
      $$('[data-q]', formRoot).forEach(function (box) {
        var q = x.fields[box.dataset.q], el = $('[name="pv"]', box), v = el.value === 'Choose one' ? '' : el.value.trim(), msg = '';
        if (!v && q.required) msg = 'Fill in ' + q.label.toLowerCase() + '.';
        else if (v && q.type === 'Phone' && !/^\d{10}$/.test(v.replace(/\s/g, ''))) msg = 'Enter 10 digits.';
        else if (v && q.type === 'Email' && !/^\S+@\S+\.\S+$/.test(v)) msg = 'Enter an email such as name@mail.com';
        var help = $('.help--error', box); help.textContent = msg; help.hidden = !msg;
        if (msg) { el.setAttribute('aria-invalid', 'true'); bad = bad || el; } else { el.removeAttribute('aria-invalid'); if (v) got.push(q.to + ' ' + v); }
      });
      var tick = $('[name="pv-consent"]', formRoot), c = $('[data-consent]', formRoot);
      c.textContent = tick.checked ? '' : 'Tick the box so we can contact you.'; c.hidden = tick.checked;
      if (!tick.checked) bad = bad || tick;
      var human = $('[name="pv-human"]', formRoot);
      if (human) { var hm = $('[data-human]', formRoot); hm.textContent = human.checked ? '' : 'Tick the box to show you are a person.'; hm.hidden = human.checked; if (!human.checked) bad = bad || human; }
      if (bad) { bad.focus(); return; }
      sent = got.join(', ') + ', Consent yes, Project ' + x.project + '.'; drawPreview();
    }

    function typed(el) {
      var x = forms[at], item = el.closest('.ed-item');
      if (!el.name || el.name.indexOf('pv') === 0) return false;
      var v = el.type === 'checkbox' ? el.checked : el.value;
      if (item) x.fields[item.dataset.i][el.name] = v; else x[el.name] = v;
      return true;
    }
    own(formRoot, function (el) { if (typed(el)) { sent = null; drawPreview(); } }, function (el) {
      if (!typed(el)) return;
      sent = null; err = '';
      if (el.tagName === 'SELECT') setTimeout(render, 0); else drawPreview();
    }, function (t) {
      var x = forms[at], i = +t.dataset.i, act = t.dataset.act;
      if (t.dataset.tab) { tab = t.dataset.tab; err = ''; render(); }
      else if (act === 'pick') { at = i; err = ''; sent = null; render(); }
      else if (act === 'add') { x.fields.push(f('', 'Short text', 'Note', false)); render(); var all = $$('.ed-item [name="label"]', formRoot); all[all.length - 1].focus(); }
      else if (act === 'up' || act === 'down') { move(x.fields, i, act === 'up' ? -1 : 1); render(); }
      else if (act === 'drop') { x.fields.splice(i, 1); err = ''; render(); }
      else if (act === 'save') { err = problem(x); render(); if (!err) say('Form saved.'); }
      else if (act === 'publish') {
        if (x.live) return ask('Unpublish this form?', 'The link and the embedded form stop taking entries until you publish again.', 'Unpublish', function () { x.live = false; render(); say('Form is a draft again.'); });
        err = problem(x); if (!err) x.live = true; render(); if (!err) say('Form published.');
      }
      else if (act === 'copylink') copy(codes(x).link);
      else if (act === 'copyembed') copy(codes(x).embed);
      else if (act === 'qrdown') {
        if (!$('.qr', formRoot)) { say('This link is too long for a code. Give the form a shorter name.'); return; }
        var svg = $('.qr', formRoot).outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" ').replace(/class="on"/g, 'fill="black"').replace('>', '><rect width="100%" height="100%" fill="white"/>');
        var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); a.download = slug(x.name) + '-qr.svg'; d.body.appendChild(a); a.click(); a.remove(); say('QR code saved.');
      }
      else if (act === 'send') send();
      else if (act === 'again') { sent = null; drawPreview(); }
    });

    var newBox = dialog('ed-newform'), add = d.getElementById('form-new');
    newBox.innerHTML = '<form action="#" novalidate><div class="modal-head"><h2 id="ed-newform-h">New form</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body"><div class="field"><label for="nf-name">Form name</label><input class="input" id="nf-name" autocomplete="off" placeholder="For example: Weekend open house"><span class="help help--error" id="nf-err"></span></div><div class="field"><label for="nf-proj">Project</label>' + select('nf-proj', PROJECTS, PROJECTS[0], null, 'nf-proj') + '</div></div><div class="modal-foot"><button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn btn--primary btn--lg">Create form</button></div></form>';
    enhance(newBox);
    add.addEventListener('click', function (e) { e.stopPropagation(); $('#nf-name').value = ''; $('#nf-err').textContent = ''; newBox.showModal(); });
    newBox.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation();
      var name = $('#nf-name').value.trim();
      if (!name) { $('#nf-err').textContent = 'Enter a name for the form.'; return; }
      if (forms.some(function (x) { return x.name.toLowerCase() === name.toLowerCase(); })) { $('#nf-err').textContent = 'A form has this name. Choose another.'; return; }
      forms.push(make(name, $('#nf-proj').value, false, 0, 'No entries yet')); at = forms.length - 1; tab = 'fields'; err = ''; sent = null; newBox.close(); render(); say('Draft form created.');
    });
    render();
  })();

  /* ================= lead fields ================= */
  var fieldRoot = d.getElementById('field-root');
  if (fieldRoot) (function () {
    var TYPES = ['Short text', 'Long text', 'Number', 'Money', 'Date', 'Yes or no', 'Choice from a list', 'More than one choice', 'Phone number', 'Email', 'Web link'];
    var WHO = ['Everyone', 'Managers and admin', 'Admin only'];
    function f(name, type, o) { return Object.assign({ name: name, type: type, built: false, required: false, list: false, filter: false, choices: '', help: '', fallback: '', who: 'Everyone', locked: '' }, o || {}); }
    var B = { built: true };
    var fields = [
      f('Buyer name', 'Short text', { built: true, required: true, list: true, locked: 'rl' }), f('Phone', 'Phone number', { built: true, required: true, list: true, locked: 'r' }),
      f('Budget', 'Money range', { built: true, list: true, filter: true }), f('Project', 'Choice from projects', { built: true, required: true, list: true, filter: true }),
      f('Source', 'Choice from providers', { built: true, required: true, list: true, filter: true, locked: 'r' }),
      f('Facing', 'Choice from a list', { choices: 'East, West, North, South', filter: true }), f('Loan needed', 'Yes or no', { list: true, filter: true }), f('Move-in by', 'Date', {})
    ];
    fields.forEach(function (x) { if (!x.built) addShared(x.name); });
    var editing = -1;
    var box = dialog('ed-field');

    function render() {
      var mine = fields.filter(function (x) { return !x.built; }).length;
      fieldRoot.innerHTML = '<div class="row row--between"><span class="muted">' + fields.length + ' fields, ' + mine + ' added by you</span><button type="button" class="btn btn--primary" data-act="new">' + ico('plus') + 'Add field</button></div>' +
        '<div class="table-scroll"><table class="table--plain map-table"><thead><tr><th>Field</th><th>Type</th><th>Required</th><th>In list</th><th>In filters</th><th><span class="visually-hidden">Actions</span></th></tr></thead><tbody>' +
        fields.map(function (x, i) {
          var actions = x.built ? '<span class="tag tag--line">Built in</span>' : '<div class="row">' + iconBtn('up', i, 'chevron-left', 'Move ' + x.name + ' up', i === 0 || fields[i - 1].built) + iconBtn('down', i, 'chevron-right', 'Move ' + x.name + ' down', i === fields.length - 1) + iconBtn('edit', i, 'edit', 'Edit ' + x.name) + iconBtn('drop', i, 'trash', 'Delete ' + x.name).replace('<button', '<button data-perm="delete"') + '</div>';
          return '<tr data-i="' + i + '"><td data-label="Field"><b>' + esc(x.name) + '</b></td><td data-label="Type">' + esc(x.type) + '</td><td data-label="Required">' + toggle('required', x.required, x.name + ' is required', x.locked.indexOf('r') > -1) +
            '</td><td data-label="In list">' + toggle('list', x.list, 'Show ' + x.name + ' in list', x.locked.indexOf('l') > -1) + '</td><td data-label="In filters">' + toggle('filter', x.filter, 'Filter by ' + x.name) + '</td><td>' + actions + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    function choiceType(t) { return t === 'Choice from a list' || t === 'More than one choice'; }
    function openBox(i) {
      editing = i;
      var x = i < 0 ? f('', 'Short text') : fields[i];
      box.innerHTML = '<form action="#" novalidate><div class="modal-head"><h2 id="ed-field-h">' + (i < 0 ? 'Add a lead field' : 'Edit ' + esc(x.name)) + '</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body"><div class="form-grid">' +
        '<div class="field wide"><label for="fd-name">Field name</label><input class="input" id="fd-name" autocomplete="off" placeholder="For example: Parking needed" value="' + esc(x.name) + '"><span class="help help--error" id="fd-name-err"></span></div>' +
        '<div class="field"><label for="fd-type">Type</label>' + select('type', TYPES, x.type, null, 'fd-type', i >= 0) + (i >= 0 ? '<span class="help">The type cannot change once leads have values.</span>' : '') + '</div>' +
        '<div class="field"><label for="fd-who">Who can change it</label>' + select('who', WHO, x.who, null, 'fd-who') + '</div>' +
        '<div class="field wide" id="fd-choices-box"><label for="fd-choices">Choices</label><input class="input" id="fd-choices" autocomplete="off" placeholder="Separate choices with a comma" value="' + esc(x.choices) + '"><span class="help help--error" id="fd-choices-err"></span></div>' +
        '<div class="field"><label for="fd-help">Hint under the field</label><input class="input" id="fd-help" autocomplete="off" value="' + esc(x.help) + '"></div>' +
        '<div class="field"><label for="fd-def">Value for new leads</label><input class="input" id="fd-def" autocomplete="off" placeholder="Leave empty" value="' + esc(x.fallback) + '"></div></div>' +
        check('fd-req', x.required, 'Required when a lead is added') + check('fd-list', x.list, 'Show in the leads list') + check('fd-filter', x.filter, 'Use in filters and reports') +
        '</div><div class="modal-foot"><button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn btn--primary btn--lg">Save field</button></div></form>';
      enhance(box);
      var sync = function () { $('#fd-choices-box', box).hidden = !choiceType($('#fd-type', box).value); };
      $('#fd-type', box).addEventListener('change', function (e) { e.stopPropagation(); sync(); });
      sync(); box.showModal(); $('#fd-name', box).focus();
    }
    box.addEventListener('change', function (e) { e.stopPropagation(); });
    box.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation();
      var name = $('#fd-name', box).value.trim(), type = $('#fd-type', box).value, choices = $('#fd-choices', box).value;
      var nameErr = !name ? 'Enter a name for the field.' : fields.some(function (x, i) { return i !== editing && x.name.toLowerCase() === name.toLowerCase(); }) ? 'A field has this name. Choose another.' : '';
      var choiceErr = choiceType(type) && choices.split(',').filter(function (s) { return s.trim(); }).length < 2 ? 'Give at least two choices, separated by commas.' : '';
      $('#fd-name-err', box).textContent = nameErr; $('#fd-choices-err', box).textContent = choiceErr;
      if (nameErr || choiceErr) return;
      var x = editing < 0 ? f(name, type) : fields[editing];
      if (x.name !== name) dropShared(x.name);
      Object.assign(x, { name: name, type: type, choices: choices, who: $('#fd-who', box).value, help: $('#fd-help', box).value, fallback: $('#fd-def', box).value,
        required: $('[name="fd-req"]', box).checked, list: $('[name="fd-list"]', box).checked, filter: $('[name="fd-filter"]', box).checked });
      if (editing < 0) fields.push(x);
      addShared(name); box.close(); render(); say('Field saved. It can be used in forms, imports and connectors.');
    });
    own(fieldRoot, function () {}, function (el) {
      var tr = el.closest('tr[data-i]'); if (!tr) return;
      var x = fields[tr.dataset.i]; x[el.name] = el.checked;
      say(el.getAttribute('aria-label') + (el.checked ? ': yes.' : ': no.'));
    }, function (t) {
      var i = +t.dataset.i, act = t.dataset.act;
      if (act === 'new') openBox(-1);
      else if (act === 'edit') openBox(i);
      else if (act === 'up' || act === 'down') { move(fields, i, act === 'up' ? -1 : 1); render(); }
      else if (act === 'drop') ask('Delete ' + fields[i].name + '?', 'The field and what was typed in it are removed from every lead. This cannot be undone.', 'Delete field', function () { var x = fields.splice(i, 1)[0]; dropShared(x.name); render(); say(x.name + ' deleted.'); });
    });
    render();
  })();

  /* ================= import leads ================= */
  var imRoot = d.getElementById('import-root');
  if (imRoot) (function () {
    var OPEN_PHONES = { '9848012345': 'Priya Sharma' };
    var s;
    function fresh() { s = { step: 1, file: '', size: '', head: [], rows: [], map: [], err: '', source: 'Property expo', owner: 'Share across the team', project: 'No default project', dup: 'skip', consent: false, result: null }; }
    fresh();

    function sample() {
      var first = ['Anita', 'Rohit', 'Meera', 'Arjun', 'Kavya', 'Vikram', 'Sneha', 'Imran', 'Lakshmi', 'Farah', 'Suresh'], last = ['Desai', 'Gupta', 'Nair', 'Reddy', 'Iyer', 'Shah', 'Khan', 'Menon', 'Bose', 'Patel', 'Rao'];
      var want = ['3 BHK Skyline', '2 BHK Lake Vista', 'Villa Green Meadows'], remark = ['Wants a call after 6 pm', 'Visit on Sunday', 'Loan needed', ''];
      var rows = [];
      for (var i = 0; i < 121; i++) {
        var name = first[i % 11] + ' ' + last[(i * 3 + Math.floor(i / 11)) % 11];
        rows.push([name, '98' + String(76500000 + i * 137), name.toLowerCase().replace(' ', '.') + (i + 1) + '@mail.example', String(75 + (i * 5) % 90), want[i % 3], remark[i % 4]]);
      }
      rows[0] = ['Anita Desai', '98765 43210', 'anita@mail.example', '95', '3 BHK Skyline', 'Wants a call after 6 pm'];
      rows[16][0] = 'Rohit Gupta'; rows[16][1] = '98765 4321';
      rows[51][0] = ''; rows[51][1] = '99000 12876';
      rows[87][0] = 'Kavita Rao'; rows[87][1] = '98480 12345';
      return { head: ['Customer Name', 'Mobile', 'Email ID', 'Budget (Lakhs)', 'Interested In', 'Stall Remarks'], rows: rows };
    }
    function parse(text) {
      var rows = [], row = [], cell = '', quoted = false;
      text = text.replace(/^﻿/, '');
      var sep = (text.split('\n')[0].split(';').length > text.split('\n')[0].split(',').length) ? ';' : ',';
      for (var i = 0; i < text.length; i++) {
        var c = text[i];
        if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
        else if (c === '"' && !cell) quoted = true;
        else if (c === sep) { row.push(cell); cell = ''; }
        else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
        else cell += c;
      }
      if (cell || row.length) { row.push(cell); rows.push(row); }
      return rows.filter(function (r) { return r.some(function (v) { return v.trim(); }); });
    }
    function guess(h) {
      var t = h.toLowerCase();
      var rules = [[/phone|mobile|contact no|whatsapp/, 'Phone'], [/mail/, 'Email'], [/name/, 'Buyer name'], [/budget|price/, 'Budget'], [/project|interest/, 'Project'], [/bhk|type/, 'Home type'], [/city|area|locality|location/, 'Location'], [/remark|note|comment/, 'Note'], [/campaign/, 'Campaign'], [/consent/, 'Consent to contact']];
      for (var i = 0; i < rules.length; i++) if (rules[i][0].test(t)) return rules[i][1];
      var exact = VB.filter(function (v) { return v.toLowerCase() === t; })[0];
      return exact || 'Choose a field';
    }
    function load(name, size, head, rows) {
      s.file = name; s.size = size; s.head = head; s.rows = rows; s.err = '';
      var taken = {};
      s.map = head.map(function (h) { var g = guess(h); if (taken[g] && g !== 'Note') g = 'Choose a field'; taken[g] = 1; return g; });
      render();
    }
    function read(file) {
      if (!file) return;
      if (/\.xlsx?$/i.test(file.name)) { s.err = 'Excel files are read in the real product. In this prototype, save the sheet as CSV or use the sample file.'; return render(); }
      if (!/\.csv$/i.test(file.name)) { s.err = 'Choose a CSV or Excel file.'; return render(); }
      if (file.size > 10 * 1024 * 1024) { s.err = 'This file is over 10 MB. Split it into smaller files.'; return render(); }
      var r = new FileReader();
      r.onload = function () {
        var rows = parse(String(r.result));
        if (rows.length < 2) { s.err = 'The file needs a header row and at least one lead.'; return render(); }
        if (rows.length > 20001) { s.err = 'This file has over 20,000 rows. Split it into smaller files.'; return render(); }
        load(file.name, Math.max(1, Math.round(file.size / 1024)) + ' KB', rows[0].map(function (h, i) { return h.trim() || 'Column ' + (i + 1); }), rows.slice(1));
      };
      r.onerror = function () { s.err = 'The file could not be read. Choose it again.'; render(); };
      r.readAsText(file);
    }

    function col(name) { return s.map.indexOf(name); }
    function digits(v) { var n = String(v || '').replace(/\D/g, ''); if (n.length === 12 && n.indexOf('91') === 0) n = n.slice(2); else if (n.length === 11 && n[0] === '0') n = n.slice(1); return n; }
    function judge() {
      var p = col('Phone'), n = col('Buyer name'), m = col('Email'), seen = {}, out = { good: [], bad: [], old: [] };
      s.rows.forEach(function (r, i) {
        var phone = digits(r[p]), item = { i: i, row: r };
        if (phone.length !== 10) { item.col = p; item.why = 'Phone has ' + phone.length + ' digits. It needs 10.'; }
        else if (!String(r[n] || '').trim()) { item.col = n; item.why = 'The name is empty.'; }
        else if (m > -1 && String(r[m] || '').trim() && !/^\S+@\S+\.\S+$/.test(String(r[m]).trim())) { item.col = m; item.why = 'The email is not complete.'; }
        else if (seen[phone]) item.why = 'Same phone as row ' + seen[phone] + ' in this file.';
        else if (OPEN_PHONES[phone] && s.dup !== 'add') { item.why = 'Same phone as ' + OPEN_PHONES[phone] + ', an open lead.'; out.old.push(item); seen[phone] = i + 1; return; }
        if (item.why) out.bad.push(item); else { out.good.push(item); seen[phone] = i + 1; }
      });
      return out;
    }
    function mapProblem() {
      var used = {};
      for (var i = 0; i < s.map.length; i++) {
        var v = s.map[i];
        if (v === 'Choose a field') return 'Choose a field for "' + s.head[i] + '", or set it to Do not import.';
        if (v !== 'Note' && v !== 'Do not import' && v !== 'Add as a new field') { if (used[v]) return 'Two columns fill ' + v + '. Change one of them.'; used[v] = 1; }
      }
      if (col('Phone') < 0) return 'Match one column to Phone. VelBEE needs it to make a lead.';
      if (col('Buyer name') < 0) return 'Match one column to Buyer name. VelBEE needs it to make a lead.';
      return '';
    }

    function steps() {
      var names = ['Upload', 'Match columns', 'Review', 'Done'];
      return '<ol class="steps">' + names.map(function (n, i) { var k = i + 1, done = k < s.step || s.step === 4; return '<li class="' + (done ? 'done' : k === s.step ? 'now' : '') + '"><b>' + n + '</b>' + (done ? 'Done' : k === s.step ? 'In progress' : 'Not started') + '</li>'; }).join('') + '</ol>';
    }
    function upload() {
      return '<div class="drop" id="im-drop">' + ico('upload') + '<span><b>Drop a CSV or Excel file here</b></span><span class="xs">Up to 10 MB, 20,000 rows. The first row must hold the column names.</span>' +
        '<div class="row"><button type="button" class="btn" data-act="choose">Choose a file</button><button type="button" class="btn btn--ghost" data-act="sample">Use the sample file</button></div><input type="file" id="im-file" accept=".csv,.xls,.xlsx" hidden></div>' +
        (s.file ? '<ul class="rows"><li><span class="tile tile--green">' + ico('file') + '</span><div class="grow"><b>' + esc(s.file) + '</b><span>' + s.rows.length + ' rows, ' + esc(s.size) + ', ' + s.head.length + ' columns</span></div>' + iconBtn('unload', 0, 'x', 'Remove file') + '</li></ul>' : '') +
        '<div class="form-grid">' + field('Source for these leads', select('source', ['Property expo', 'Walk-in', 'Broker', 'Old CRM'], s.source, 'Source for these leads')) +
        field('Give them to', select('owner', ['Share across the team', 'Ravi Kumar', 'Sneha N.', 'Sanjay Rao'], s.owner, 'Give them to')) +
        field('Project, when a row has none', select('project', ['No default project', 'Skyline Towers', 'Green Meadows', 'Lake Vista'], s.project, 'Default project')) + '</div>' +
        '<div class="row row--end"><a class="btn" href="#leads">Cancel</a><button type="button" class="btn btn--primary" data-act="tomap">Next: match columns</button></div>';
    }
    function match() {
      var options = ['Choose a field'].concat(VB);
      var left = s.map.filter(function (v) { return v === 'Choose a field'; }).length;
      return '<p class="muted">We matched ' + (s.map.length - left) + ' of ' + s.map.length + ' columns. Check them' + (left ? ', and choose what to do with the rest.' : '.') + ' Phone and Buyer name are required.</p>' +
        '<div class="table-scroll"><table class="table--plain map-table"><thead><tr><th>Column in your file</th><th>First row</th><th>VelBEE field</th><th>Status</th></tr></thead><tbody>' + s.head.map(function (h, i) {
          var v = s.map[i], tag = v === 'Choose a field' ? 'amber">Choose a field' : v === 'Do not import' ? 'line">Left out' : 'green">Matched';
          return '<tr data-c="' + i + '"><td data-label="Column in your file"><b>' + esc(h) + '</b></td><td data-label="First row" class="muted">' + esc((s.rows[0] || [])[i] || 'Empty') + '</td><td data-label="VelBEE field">' + select('col', options, v, 'Field for ' + h) + '</td><td data-label="Status"><span class="tag tag--' + tag + '</span></td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="stack"><span class="label">When a phone number is already a lead</span>' + [['skip', 'Skip the row'], ['update', 'Fill the empty fields of that lead'], ['add', 'Add a separate lead']].map(function (o) { return '<label class="check"><input type="radio" name="dup" value="' + o[0] + '"' + (s.dup === o[0] ? ' checked' : '') + '>' + o[1] + '</label>'; }).join('') + '</div>' +
        check('consent', s.consent, 'These people agreed to be contacted') + (s.consent ? '' : note('Without this, the leads are added but get no promotional messages or AI calls.', true)) +
        '<div class="row row--end"><button type="button" class="btn" data-act="back" data-i="1">Back</button><button type="button" class="btn btn--primary" data-act="toreview">Next: review</button></div>';
    }
    function figure(label, n) { return '<div class="stack"><span class="muted">' + label + '</span><b class="t-h1">' + n + '</b></div>'; }
    function review() {
      var j = judge(), skip = j.bad.length + j.old.length, n = j.good.length;
      var shown = j.bad.concat(j.old).slice(0, 50);
      return '<div class="grid-3">' + figure('Ready to import', n) + figure('Need a look', j.bad.length) + figure('Already leads', j.old.length) + '</div>' +
        (skip ? note(skip + (skip === 1 ? ' row is' : ' rows are') + ' left out. Fix them here, or import without them.', true) +
          '<div class="table-scroll"><table class="table--plain map-table"><thead><tr><th>Row</th><th>Buyer name</th><th>Phone</th><th>What is wrong</th></tr></thead><tbody>' + shown.map(function (x) {
            var cell = function (c, label) { return x.col === c ? input('fix', x.row[c] || '', label + ' for row ' + (x.i + 2), ' data-r="' + x.i + '" data-c="' + c + '" aria-invalid="true"') : esc(x.row[c] || ''); };
            var extra = x.col > -1 && x.col !== col('Buyer name') && x.col !== col('Phone') ? '<br>' + cell(x.col, 'Email') : '';
            return '<tr><td data-label="Row">' + (x.i + 2) + '</td><td data-label="Buyer name">' + cell(col('Buyer name'), 'Name') + '</td><td data-label="Phone">' + cell(col('Phone'), 'Phone') + '</td><td data-label="What is wrong" class="is-long">' + esc(x.why) + extra + '</td></tr>';
          }).join('') + '</tbody></table></div>' + (skip > 50 ? '<p class="muted">Showing 50 of ' + skip + ' rows.</p>' : '') : '') +
        '<div class="row row--end"><button type="button" class="btn" data-act="back" data-i="2">Back</button><button type="button" class="btn btn--primary" data-act="run"' + (n ? '' : ' disabled') + '>Import ' + n + (skip ? ', skip ' + skip : '') + '</button></div>';
    }
    function done() {
      var r = s.result;
      return '<div class="state">' + ico('check') + '<b>' + r.added + (r.added === 1 ? ' lead was' : ' leads were') + ' added</b><p>' + esc((s.owner === 'Share across the team' ? 'They are shared across the team' : 'They are given to ' + s.owner) + ', with the source ' + s.source + '.' + (r.skipped ? ' ' + r.skipped + ' rows were left out.' : '')) + '</p><p class="xs">Prototype: no leads are really added.</p><div class="row"><a class="btn btn--primary" href="#leads">See leads</a><button type="button" class="btn" data-act="restart">Import another file</button></div></div>';
    }
    function render() {
      var body = [upload, match, review, done][s.step - 1]();
      imRoot.innerHTML = steps() + error(s.err) + body;
      enhance(imRoot);
      if (s.step === 1) {
        var drop = $('#im-drop', imRoot), file = $('#im-file', imRoot);
        file.addEventListener('change', function (e) { e.stopPropagation(); read(file.files[0]); });
        drop.addEventListener('dragover', function (e) { e.preventDefault(); });
        drop.addEventListener('drop', function (e) { e.preventDefault(); read(e.dataTransfer.files[0]); });
      }
    }
    own(imRoot, function () {}, function (el) {
      var tr = el.closest('tr[data-c]');
      if (el.type === 'file') return;
      if (tr) { s.map[tr.dataset.c] = el.value; s.err = ''; setTimeout(render, 0); }
      else if (el.name === 'fix') { s.rows[el.dataset.r][el.dataset.c] = el.value; setTimeout(render, 0); }
      else if (el.name) { s[el.name] = el.type === 'checkbox' ? el.checked : el.value; if (el.name === 'consent') setTimeout(render, 0); }
    }, function (t) {
      var act = t.dataset.act;
      if (act === 'choose') $('#im-file', imRoot).click();
      else if (act === 'sample') { var x = sample(); load('expo-leads-december.csv', '9 KB', x.head, x.rows); }
      else if (act === 'unload') { s.file = ''; s.rows = []; s.head = []; s.map = []; render(); }
      else if (act === 'tomap') { if (!s.file) { s.err = 'Choose a file, or use the sample file.'; return render(); } s.step = 2; s.err = ''; render(); }
      else if (act === 'back') { s.step = +t.dataset.i; s.err = ''; render(); }
      else if (act === 'toreview') { s.err = mapProblem(); if (!s.err) s.step = 3; render(); if (s.err) $('[role="alert"]', imRoot).scrollIntoView({ block: 'nearest' }); }
      else if (act === 'run') {
        var j = judge(); s.result = { added: j.good.length, skipped: j.bad.length + j.old.length }; s.step = 4; render();
        var tr = d.createElement('tr');
        tr.innerHTML = '<td>' + esc(s.file) + '</td><td>Ravi Kumar</td><td>Today</td><td class="num">' + s.result.added + '</td><td class="num">' + s.result.skipped + '</td><td><span class="tag tag--green">Finished</span></td>';
        $('#import-past').prepend(tr);
      }
      else if (act === 'restart') { fresh(); render(); }
    });
    d.getElementById('import-sample').addEventListener('click', function (e) {
      e.stopPropagation();
      var x = sample(), csv = [x.head].concat(x.rows).map(function (r) { return r.map(function (v) { return '"' + v.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'velbee-sample-leads.csv'; d.body.appendChild(a); a.click(); a.remove();
      say('Sample file saved. If your browser blocks it, use the sample file in step one.');
    });
    render();
  })();
})();
