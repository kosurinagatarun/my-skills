/* VelBEE workspace prototype. Sample data only: nothing is saved or sent.
   Routes on a plain #name. kit.js (loaded first) handles dropdowns, dates, modals, tabs and chips. */
(function () {
  var d = document;
  var shell = d.getElementById('shell'), bar = d.querySelector('.proto-bar');
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* ---------- toast ---------- */
  var live = $('.toast-live'), toastTimer;
  function say(msg) {
    var t = d.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    live.replaceChildren(t); clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 3200);
  }

  /* ---------- routing ---------- */
  /* every element with id v-<name> is a page. Pages outside #shell (sign in, reset password) fill the window. */
  var PAGES = {};
  $$('[id^="v-"]').forEach(function (el) { PAGES[el.id.slice(2)] = el; });
  function route() {
    var name = (location.hash || '#dashboard').slice(1);
    var split = window.vbSplit || { home: 'dashboard' };
    if (!PAGES[name]) name = PAGES.notfound && location.hash ? 'notfound' : split.home;
    var page = PAGES[name], outside = !shell.contains(page);
    shell.hidden = outside; bar.hidden = outside;
    Object.keys(PAGES).forEach(function (k) { PAGES[k].hidden = k !== name; });
    var area = page.getAttribute('data-rail') || name;
    $$('.rail a, .proto-bar a').forEach(function (a) {
      if (a.getAttribute('href') === '#' + area && !a.classList.contains('rail-brand')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    d.title = (page.getAttribute('aria-label') || page.getAttribute('data-title') || 'Workspace') + ', VelBEE prototype';
    var main = $('.app-main'); if (main) main.scrollTop = 0; window.scrollTo(0, 0);
    var cur = $('.subtabs [aria-current]', page); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function go(name) { if (location.hash === '#' + name) route(); else location.hash = name; }
  window.addEventListener('hashchange', route);
  /* Console and Admin are separate links: they need only the routing above. */
  if (window.vbSplit && window.vbSplit.part !== 'workspace') { route(); return; }

  /* ---------- the current lead ---------- */
  function initials(n) { return n.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
  function setLead(name) {
    if (window.vbCrm) return window.vbCrm.select(name);
    $$('[data-lead-name]').forEach(function (e) { e.textContent = name; });
    $$('[data-lead-initials]').forEach(function (e) { e.textContent = initials(name); });
  }
  function openLead(name) { if (name) setLead(name); go('lead'); }

  /* rows, deals and conversations open things */
  $$('#v-pipeline .deal').forEach(function (a) { a.setAttribute('href', '#lead'); a.dataset.name = $('.name', a).textContent; a.setAttribute('data-go', 'lead'); });
  $$('#v-inbox .convo').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      $$('#v-inbox .convo').forEach(function (x) { x.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
      var name = $('.name', a).textContent; setLead(name);
      var head = $$('#v-inbox .pane')[2];
      $('.person b', head).textContent = name; $('.person .avatar', head).textContent = initials(name);
      var from = $('.src', a), when = $('time', a).textContent;
      $('.person b + span', head).textContent = name === 'Priya Sharma' ? 'From 99acres, today 9:41 am' : (from ? from.lastChild.textContent : 'WhatsApp') + ', ' + when;
      var prof = $('#v-inbox .pane--profile');
      $('.profile-top b', prof).textContent = name; $('.profile-top .avatar', prof).textContent = initials(name);
    });
  });
  $$('#v-inbox .folders a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      $$('#v-inbox .folders a').forEach(function (x) { x.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
    });
  });

  /* ---------- one click handler for the simple things ---------- */
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go], [data-say], button, a');
    if (!t) return;
    if (t.dataset.go) { e.preventDefault(); var dgo = t.closest('dialog'); if (dgo) dgo.close(); if (t.dataset.go === 'lead') openLead(t.dataset.name); else go(t.dataset.go); if (t.dataset.say) say(t.dataset.say); return; }
    if (t.dataset.say) { e.preventDefault(); say(t.dataset.say); var dg = t.closest('dialog'); if (dg && t.hasAttribute('data-close')) dg.close(); return; }
    if (t.tagName !== 'BUTTON' || t.closest('dialog')) return;
    var label = t.textContent.trim();
    if (label === 'New lead') d.getElementById('dlg-lead').showModal();
    else if (label === 'Book visit' && !t.dataset.open) d.getElementById('dlg-visit').showModal();
    else if (label === 'Use this') { var ta = $('#reply'); ta.value = $('.draft p').textContent; ta.focus(); }
    else if (label === 'Import') go('import');
    else if (t.getAttribute('aria-label') === 'Notifications') go('notifications');
  });

  /* ---------- generic: show a panel, finish a form ---------- */
  function showPanel(key) {
    var group = key.split(':')[0];
    $$('[data-panel^="' + group + ':"]').forEach(function (p) { p.hidden = p.dataset.panel !== key; });
    $$('[data-tabs="' + group + '"] [data-tab]').forEach(function (x) {
      var on = group + ':' + x.dataset.tab === key;
      if (x.getAttribute('role') === 'tab') x.setAttribute('aria-selected', on ? 'true' : 'false');
      else if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current');
    });
  }
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-show]'); if (!t) return;
    e.preventDefault(); showPanel(t.dataset.show);
  });
  d.addEventListener('submit', function (e) {
    var f = e.target; if (!f.hasAttribute('data-done')) return;
    e.preventDefault();
    var dlg = f.closest('dialog'); if (dlg) dlg.close();
    if (f.dataset.then) go(f.dataset.then);
    if (f.dataset.done) say(f.dataset.done);
  });

  /* ---------- tabs with panels (lead page, settings) ---------- */
  $$('[data-tabs]').forEach(function (list) {
    var group = list.dataset.tabs;
    list.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-tab]'); if (!tab) return;
      e.preventDefault();
      $$('[data-tab]', list).forEach(function (x) {
        if (x.getAttribute('role') === 'tab') x.setAttribute('aria-selected', x === tab ? 'true' : 'false');
        else if (x === tab) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current');
      });
      $$('[data-panel^="' + group + ':"]').forEach(function (p) { p.hidden = p.dataset.panel !== group + ':' + tab.dataset.tab; });
    });
  });

  /* leads, the lead form and the lead page live in crm.js */
  $('#visit-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var when = $('#bv-date-v').textContent + ', ' + ($('#bv-slots [aria-pressed="true"]') || { textContent: '3:30 pm' }).textContent;
    d.getElementById('dlg-visit').close();
    if (window.vbCrm) window.vbCrm.visit(when);
    say('Visit booked for ' + when + '.');
  });
  $('#bv-slots').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c || c.disabled) return;
    setTimeout(function () { $$('#bv-slots .chip').forEach(function (x) { if (!x.disabled) x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); }); }, 0);
  });
  $('#note-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = e.target.note.value.trim(); d.getElementById('dlg-note').close();
    if (!text) return;
    addFeed('edit', '', 'Note by Ravi', 'Just now', text); e.target.reset(); say('Note saved.');
  });
  function addFeed(ic, tone, title, time, quote) { if (window.vbCrm) window.vbCrm.feed(ic, tone, title, time, quote); }

  /* ---------- inbox reply ---------- */
  var composer = $('#v-inbox .composer');
  if (composer) composer.addEventListener('submit', function (e) {
    e.preventDefault();
    var ta = $('#reply'), text = ta.value.trim(); if (!text) { ta.focus(); return; }
    var b = d.createElement('div'); b.className = 'bubble bubble--out'; b.textContent = text;
    var by = d.createElement('span'); by.className = 'by'; by.textContent = 'You, just now'; b.appendChild(by);
    var thread = $('#v-inbox .thread'); thread.insertBefore(b, $('.draft', thread)); ta.value = ''; b.scrollIntoView({ block: 'nearest' });
  });

  /* ---------- a call ---------- */
  /* no phone line is connected yet, so say so and offer to connect one */
  function ring(name) {
    var lead = window.vbCrm && window.vbCrm.current && window.vbCrm.current();
    if (window.vbNoLine) window.vbNoLine(name || (lead && lead.name) || 'this buyer', !name && lead ? lead.phone : '');
  }
  d.getElementById('lead-call').addEventListener('click', function () { ring(); });
  ['inbox-ring', 'inbox-call'].forEach(function (id) { var b = d.getElementById(id); if (b) b.addEventListener('click', function () { ring('Priya Sharma'); }); });

  /* ---------- inventory ---------- */
  var units = d.getElementById('units'), picked;
  var PLAN = { 14: 'abahbasa', 13: 'bbaashab', 12: 'asbaabbh', 11: 'ssbabsab', 10: 'babbasba', 9: 'bbsbabba' };
  var CLS = { a: '', h: ' unit--hold', b: ' unit--booked', s: ' unit--sold' }, WORD = { a: 'Available', h: 'On hold', b: 'Booked', s: 'Sold' }, TAG = { a: 'green', h: 'amber', b: 'blue', s: '' };
  Object.keys(PLAN).sort(function (a, b) { return b - a; }).forEach(function (fl) {
    var row = d.createElement('div'); row.className = 'floor';
    var lab = d.createElement('span'); lab.textContent = 'Floor ' + fl; row.appendChild(lab);
    PLAN[fl].split('').forEach(function (st, i) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'unit' + CLS[st]; b.textContent = fl + '0' + (i + 1);
      b.dataset.st = st; b.dataset.floor = fl; b.setAttribute('aria-label', 'Unit A-' + b.textContent + ', ' + WORD[st]);
      row.appendChild(b);
    });
    units.appendChild(row);
  });
  function pick(b) {
    if (picked) picked.removeAttribute('aria-pressed');
    picked = b; b.setAttribute('aria-pressed', 'true');
    var st = b.dataset.st, tag = $('#unit-status');
    $('#unit-no').textContent = 'A-' + b.textContent; $('#unit-floor').textContent = b.dataset.floor;
    $('#unit-price').textContent = '₹' + (1 + (b.dataset.floor - 9) * 0.0175).toFixed(2) + ' Cr';
    tag.textContent = WORD[st]; tag.className = 'tag' + (TAG[st] ? ' tag--' + TAG[st] : '');
    $('#unit-hold').disabled = st !== 'a'; $('#unit-book').disabled = st === 'b' || st === 's';
  }
  units.addEventListener('click', function (e) { var b = e.target.closest('.unit'); if (b) pick(b); });
  function setUnit(st) { picked.dataset.st = st; picked.className = 'unit' + CLS[st]; picked.setAttribute('aria-label', 'Unit A-' + picked.textContent + ', ' + WORD[st]); pick(picked); }
  $('#unit-hold').addEventListener('click', function () { var n = picked.textContent; setUnit('h'); say('A-' + n + ' is on hold for 24 hours.'); });
  $('#unit-book').addEventListener('click', function () { var n = picked.textContent; setUnit('b'); say('A-' + n + ' is booked for ' + $('[data-lead-name]').textContent + '.'); });
  pick($$('.unit', units).filter(function (b) { return b.textContent === '1204'; })[0]);

  /* ---------- date grid for the visit modal ---------- */
  var cal = d.getElementById('bv-cal');
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (w) { var s = d.createElement('span'); s.textContent = w; cal.appendChild(s); });
  var lead = d.createElement('button'); lead.type = 'button'; lead.className = 'out'; lead.textContent = '30'; cal.appendChild(lead);
  for (var i = 1; i <= 31; i++) { var b = d.createElement('button'); b.type = 'button'; b.textContent = i; if (i === 13) b.className = 'today'; if (i === 19) b.setAttribute('aria-pressed', 'true'); cal.appendChild(b); }

  /* ---------- sign in ---------- */
  $('#signin-form').addEventListener('submit', function (e) { e.preventDefault(); go('dashboard'); say('Signed in as Ravi Kumar.'); });
  $('#si-show').addEventListener('click', function () { var p = $('#si-pass'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; this.textContent = on ? 'Hide' : 'Show'; });

  /* password fields: Show and Hide */
  $$('[data-reveal]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var p = $('input', b.closest('.input-group')), on = p.type === 'password';
      p.type = on ? 'text' : 'password'; b.textContent = on ? 'Hide' : 'Show';
    });
  });

  /* inbox on a phone: tap a conversation to open it, Back returns to the list */
  var inbox = $('#v-inbox .inbox');
  if (inbox) {
    var back = d.createElement('button'); back.type = 'button'; back.className = 'icon-btn icon-btn--plain inbox-back';
    back.setAttribute('aria-label', 'Back to conversations');
    back.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-chevron-left"/></svg>';
    var thead = $$('.pane', inbox)[2].querySelector('.pane-head'); thead.insertBefore(back, thead.firstChild);
    back.addEventListener('click', function (e) { e.stopPropagation(); inbox.classList.remove('is-thread'); });
    $$('.convo', inbox).forEach(function (a) { a.addEventListener('click', function () { inbox.classList.add('is-thread'); }); });
  }

  /* new message */
  var msgForm = d.getElementById('msg-form'), msgBtn = $('#v-inbox [aria-label="New message"]');
  if (msgForm && msgBtn) {
    msgBtn.addEventListener('click', function (e) { e.stopPropagation(); d.getElementById('dlg-msg').showModal(); });
    msgForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var to = $('#dm-to').value, via = $('#dm-via').value, text = $('#dm-text').value.trim();
      if (!text) { say('Type a message first.'); return; }
      var convo = $$('#v-inbox .convo').filter(function (a) { return $('.name', a).textContent.trim() === to; })[0];
      if (convo) { convo.hidden = false; convo.click(); }
      var thread = $('#v-inbox .thread'), b = d.createElement('div'); b.className = 'bubble bubble--out'; b.textContent = text;
      var by = d.createElement('span'); by.className = 'by'; by.textContent = via + ', just now'; b.appendChild(by);
      thread.insertBefore(b, $('.draft', thread)); msgForm.reset(); d.getElementById('dlg-msg').close(); b.scrollIntoView({ block: 'nearest' });
      say('Message added. Nothing is sent in the prototype.');
    });
  }

  /* quick search: the dashboard search box and Ctrl K open it */
  var palette = d.getElementById('a-dlg-search');
  if (palette) {
    $$('.app-bar input[type="search"]').forEach(function (inp) {
      if (inp.closest('#v-leads, #v-contacts, #v-orgs')) return;
      inp.addEventListener('focus', function () { inp.blur(); palette.showModal(); });
    });
    d.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!palette.open) palette.showModal(); } });
  }

  /* side menu: open with labels or closed to icons. Starts closed on narrow windows. */
  var toggle = d.getElementById('rail-toggle');
  function setMenu(open) {
    shell.classList.toggle('is-collapsed', !open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(shell.classList.contains('is-collapsed')); });
    setMenu(window.innerWidth >= 1180);
  }

  route();
})();
