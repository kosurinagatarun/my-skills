/* VelBEE prototype: makes every control do something and makes the sample data change.
   Loaded after kit.js and proto.js. Works by reading the page: no page needs its own script.
   Nothing is saved: a reload brings the sample data back. */
(function () {
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var live = $('.toast-live'), timer;
  function say(msg) {
    var t = d.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    live.replaceChildren(t); clearTimeout(timer); timer = setTimeout(function () { t.remove(); }, 3200);
  }
  function go(name) { location.hash = name; }
  function pageOf(el) { return el.closest('[id^="v-"]'); }
  function label(el) { return (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function rowOf(el) { return el.closest('tbody tr, .rows > li, .card.conn, .due > li, .feed > li, .deal, .node, .prop'); }
  function flash(el) { el.classList.add('is-changed'); setTimeout(function () { el.classList.remove('is-changed'); }, 1400); }
  function title(row) { var b = row && $('b, .name, h4', row); return b ? b.textContent.trim() : (row ? row.textContent.trim().slice(0, 40) : 'Item'); }

  /* ---------- status tags ---------- */
  var TONES = ['blue', 'teal', 'amber', 'violet', 'orange', 'green', 'red', 'lime', 'brand'];
  function setTag(row, text, tone) {
    var tags = $$('.tag', row).filter(function (t) { return !t.classList.contains('tag--line') || $$('.tag', row).length === 1; });
    var tag = tags[tags.length - 1];
    if (!tag) {
      tag = d.createElement('span'); tag.className = 'tag';
      var host = row.tagName === 'TR' ? row.lastElementChild : row;
      host.insertBefore(tag, row.tagName === 'TR' ? host.firstChild : $('button, a.btn', row));
    }
    tag.textContent = text; tag.className = 'tag' + (tone ? ' tag--' + tone : '');
    flash(row);
  }
  function bump(scope, by) {
    /* counts near a list: "3" badges and "5 this week" style lines */
    var card = scope.closest('.card') || scope; var c = $('.card-head .count, .toolbar .count', card);
    if (c && /^\d+$/.test(c.textContent.trim())) c.textContent = Math.max(0, +c.textContent + by);
  }
  function removeRow(row) {
    var list = row.parentNode; bump(row, -1);
    row.classList.add('is-leaving');
    setTimeout(function () {
      row.remove(); recount(list);
      if (list && !list.children.length) {
        var e = d.createElement(list.tagName === 'TBODY' ? 'tr' : (list.tagName === 'UL' || list.tagName === 'OL' ? 'li' : 'div'));
        e.className = 'none-left'; e.innerHTML = list.tagName === 'TBODY' ? '<td colspan="12">Nothing left here.</td>' : 'Nothing left here.';
        list.appendChild(e);
      }
    }, 220);
  }

  /* ---------- what a button does to its row ---------- */
  var ACTS = [
    [/^(delete|remove|decline|dismiss|reject|not a duplicate|archive|clear|discard|sign out of this device|leave)\b/i, 'remove'],
    [/^(merge)\b/i, 'remove', 'Merged into one lead.'],
    [/^(approve|accept)\b/i, 'tag', 'Approved', 'green', 'Approved'],
    [/^(check in)\b/i, 'tag', 'Checked in', 'green', 'Checked in'],
    [/^(mark done|mark as done|done|complete|finish|mark paid|mark as paid)\b/i, 'tag', 'Done', 'green'],
    [/^(mark as sent|mark sent)\b/i, 'tag', 'Sent', 'green'],
    [/^(mark as read|mark read)\b/i, 'read'],
    [/^(pause|turn off|stop|deactivate|disable)\b/i, 'toggle', 'Paused', 'amber', { pause: 'Resume', 'turn off': 'Turn on', stop: 'Start', deactivate: 'Activate', disable: 'Enable' }],
    [/^(resume|turn on|start|activate|enable)\b/i, 'toggle', 'Active', 'green', { resume: 'Pause', 'turn on': 'Turn off', start: 'Stop', activate: 'Deactivate', enable: 'Disable' }],
    [/^(hold)\b/i, 'tag', 'On hold', 'amber'],
    [/^(release)\b/i, 'tag', 'Available', 'green'],
    [/^(book)\b(?! visit)/i, 'tag', 'Booked', 'blue'],
    [/^(send for approval|submit)\b/i, 'tag', 'In review', 'amber'],
    [/^(publish|go live)\b/i, 'tag', 'Live', 'green'],
    [/^(resend|send again|remind|send reminder|nudge)\b/i, 'tag', 'Reminder sent', 'blue'],
    [/^(send|share)\b/i, 'tag', 'Sent just now', 'blue'],
    [/^(try again|retry|run again|check again)\b/i, 'tag', 'Done', 'green'],
    [/^(call back|call)\b/i, 'tag', 'Called just now', 'green'],
    [/^(invite)\b/i, 'tag', 'Invited', 'amber'],
    [/^(follow|star|pin|save)\b/i, 'tag', 'Saved', 'lime'],
    [/^(confirm)\b/i, 'tag', 'Confirmed', 'green'],
    [/^(reschedule)\b/i, 'tag', 'Rescheduled', 'amber'],
    [/^(cancel)\b/i, 'tag', 'Cancelled', 'red']
  ];
  function act(btn, row, text) {
    for (var i = 0; i < ACTS.length; i++) {
      var a = ACTS[i], m = text.match(a[0]); if (!m) continue;
      if (a[1] === 'remove') { removeRow(row); say(a[2] || title(row) + ' removed.'); return true; }
      if (a[1] === 'read') { row.classList.remove('is-new'); btn.remove(); bump(row, -1); return true; }
      if (a[1] === 'toggle') {
        setTag(row, a[2], a[3]);
        var next = a[4][m[1].toLowerCase()], node = btn.lastChild;
        if (next && node && node.nodeType === 3) node.textContent = text.replace(a[0], next); else if (next && !btn.children.length) btn.textContent = next;
        var sw = $('.switch input', row); if (sw) sw.checked = a[2] === 'Active';
        say(title(row) + ': ' + a[2].toLowerCase() + '.'); return true;
      }
      setTag(row, a[2], a[3]);
      if (/^(mark done|mark as done|done|complete|finish)/i.test(text)) { var b = $('b', row); if (b) b.classList.add('done-text'); btn.disabled = true; bump(row, -1); }
      if (!btn.dataset.say) say(title(row) + ': ' + a[2].toLowerCase() + '.');
      return true;
    }
    return false;
  }

  /* ---------- details of any row ---------- */
  var detail = d.createElement('dialog'); detail.className = 'modal'; detail.id = 'live-detail'; detail.setAttribute('aria-labelledby', 'live-detail-h');
  detail.innerHTML = '<div class="modal-head"><h2 id="live-detail-h"></h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button></div><div class="modal-body"><dl class="facts"></dl></div><div class="modal-foot"><button type="button" class="btn btn--danger" id="live-detail-del">Delete</button><button type="button" class="btn btn--primary" data-close>Close</button></div>';
  d.body.appendChild(detail);
  var detailRow;
  function openDetail(row) {
    detailRow = row; var dl = $('dl', detail); dl.replaceChildren();
    $('h2', detail).textContent = title(row);
    if (row.tagName === 'TR') {
      var heads = $$('thead th', row.closest('table'));
      $$('td', row).forEach(function (td, i) {
        var k = heads[i] ? heads[i].textContent.trim() : '', v = td.textContent.replace(/\s+/g, ' ').trim();
        if (!k || !v) return;
        var dt = d.createElement('dt'); dt.textContent = k; var dd = d.createElement('dd'); dd.textContent = v; dl.appendChild(dt); dl.appendChild(dd);
      });
    } else {
      $$('span, time, p', row).forEach(function (el, i) {
        var v = el.textContent.replace(/\s+/g, ' ').trim(); if (!v || el.children.length || el.closest('button, a')) return;
        var dt = d.createElement('dt'); dt.textContent = el.classList.contains('tag') ? 'Status' : (i ? 'More' : 'About'); var dd = d.createElement('dd'); dd.textContent = v; dl.appendChild(dt); dl.appendChild(dd);
      });
    }
    detail.showModal();
  }
  $('#live-detail-del').addEventListener('click', function () { detail.close(); if (detailRow) { say(title(detailRow) + ' deleted.'); removeRow(detailRow); } });
  detail.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) detail.close(); });

  /* ---------- tables: sort, search, filter, select, pages ---------- */
  function num(s) {
    var m = String(s).replace(/,/g, '').match(/-?\d+(\.\d+)?/); if (!m) return NaN;
    var n = parseFloat(m[0]); if (/\bCr\b/.test(s)) n *= 100; return n;
  }
  function recount(list) {
    if (!list || list.tagName !== 'TBODY') return;
    var card = list.closest('.card') || pageOf(list), foot = card && $('.table-foot span, .table-foot p', card);
    var rows = $$('tr', list).filter(function (r) { return !r.classList.contains('none-left') && !r.classList.contains('detail'); });
    var shown = rows.filter(function (r) { return !r.hidden; }).length;
    if (foot && /\d/.test(foot.textContent)) { if (!foot.dataset.orig) foot.dataset.orig = foot.textContent; foot.textContent = shown === rows.length ? foot.dataset.orig : 'Showing ' + shown + ' of ' + rows.length + ' on this page'; }
    var none = $('.none-match', list);
    if (!shown && rows.length) {
      if (!none) { none = d.createElement('tr'); none.className = 'none-match'; none.innerHTML = '<td colspan="12">Nothing matches. <button type="button" class="btn" data-clear-filters>Clear filters</button></td>'; list.appendChild(none); }
    } else if (none) none.remove();
  }
  function scopeOf(el) { return el.closest('.card') && $('table, .rows, .convo', el.closest('.card')) ? el.closest('.card') : pageOf(el); }
  function itemsIn(scope) {
    var rows = $$('tbody tr', scope).filter(function (r) { return !r.classList.contains('none-match') && !r.classList.contains('detail'); });
    if ($('.board', scope)) return $$('.board .deal, .board .e-lost', scope);
    if (!rows.length) rows = $$('.rows > li, .grid-3 > .card, .grid-2 > .card, .grid-4 > .card, .prop, .convo', scope).filter(function (r) { return !r.closest('dialog'); });
    return rows;
  }
  var state = new WeakMap();
  function applyFilters(scope) {
    var st = state.get(scope) || {}, q = (st.q || '').toLowerCase(), chip = (st.chip || '').toLowerCase(), sel = (st.sel || '').toLowerCase();
    var rows = itemsIn(scope), lists = [];
    rows.forEach(function (r) {
      var t = r.textContent.toLowerCase(), ok = t.indexOf(q) >= 0;
      if (ok && chip) ok = chipMatch(t, chip);
      if (ok && sel) ok = t.indexOf(sel) >= 0;
      r.hidden = !ok; if (lists.indexOf(r.parentNode) < 0) lists.push(r.parentNode);
    });
    lists.forEach(recount);
    /* lists that are not tables say so too, when nothing is left */
    lists.forEach(function (list) {
      if (list.tagName === 'TBODY') return;
      var any = rows.some(function (r) { return r.parentNode === list && !r.hidden; });
      if (any) { if (list.vbNote) { list.vbNote.remove(); list.vbNote = null; } return; }
      if (list.vbNote) return;
      var note = list.vbNote = d.createElement('p'); note.className = 'muted vb-nomatch'; note.textContent = 'Nothing matches. Clear the search or pick another filter.';
      if (rows[0].classList.contains('convo')) list.appendChild(note); else list.parentNode.insertBefore(note, list.nextSibling);
    });
    return rows.filter(function (r) { return !r.hidden; }).length;
  }
  var ALIAS = { mine: 'ravi', 'assigned to me': 'ravi', 'my tasks': 'ravi', unread: 'new', recorded: 'play', 'this week': 'dec', today: 'today', overdue: 'overdue', 'available only': 'available', 'within budget': 'cr', buyers: 'buyer', brokers: 'broker', 'co-buyers': 'co-buyer', 'bank and loan': 'bank', 'no reply in 3 days': 'ago' };
  function chipMatch(text, chip) {
    if (/^(all|everything|any)\b/.test(chip)) return true;
    var key = ALIAS[chip] || chip.replace(/s$/, '');
    return text.indexOf(key) >= 0;
  }
  function setState(scope, k, v) { var st = state.get(scope) || {}; st[k] = v; state.set(scope, st); return applyFilters(scope); }

  d.addEventListener('input', function (e) {
    var inp = e.target; if (!inp.matches('input[type="search"], .toolbar .input, .app-bar .input') || inp.closest('#v-leads, dialog, .palette')) return;
    setState(scopeOf(inp), 'q', inp.value);
  });

  d.addEventListener('click', function (e) {
    var clear = e.target.closest('[data-clear-filters]');
    if (clear) {
      var sc = scopeOf(clear); state.set(sc, {}); applyFilters(sc);
      $$('input[type="search"], .toolbar .input', sc).forEach(function (i) { i.value = ''; });
      $$('.toolbar .chip, .app-bar .chip', sc).forEach(function (c, i) { c.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'); });
      return;
    }
    /* sort */
    var th = e.target.closest('thead th');
    if (th && !e.target.closest('input, button, label') && th.textContent.trim()) {
      var table = th.closest('table'), body = $('tbody', table), idx = Array.prototype.indexOf.call(th.parentNode.children, th);
      var dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
      $$('th', th.parentNode).forEach(function (x) { x.removeAttribute('aria-sort'); }); th.setAttribute('aria-sort', dir);
      var rows = $$('tr', body).filter(function (r) { return !r.classList.contains('detail') && !r.classList.contains('none-match'); });
      var numeric = rows.every(function (r) { return r.children[idx] && !isNaN(num(r.children[idx].textContent)); }) && rows.some(function (r) { return /^\W*[\d₹]/.test(r.children[idx].textContent.trim()); });
      rows.sort(function (a, b) {
        var x = a.children[idx] ? a.children[idx].textContent.trim() : '', y = b.children[idx] ? b.children[idx].textContent.trim() : '';
        var r = numeric ? num(x) - num(y) : x.localeCompare(y); return dir === 'ascending' ? r : -r;
      });
      rows.forEach(function (r) { body.appendChild(r); });
      return;
    }
    /* pages */
    var pg = e.target.closest('.pager a');
    if (pg) {
      e.preventDefault();
      var pager = pg.closest('.pager'), links = $$('a', pager), cur = $('[aria-current]', pager), nums = links.filter(function (a) { return /^\d+$/.test(a.textContent.trim()); });
      var target = pg; var lab = label(pg).toLowerCase();
      if (!/^\d+$/.test(pg.textContent.trim())) { var ci = nums.indexOf(cur); target = nums[Math.max(0, Math.min(nums.length - 1, ci + (/prev|back/.test(lab) ? -1 : 1)))] || cur; }
      if (!target || target === cur) { say(/^\d+$/.test(pg.textContent.trim()) ? 'You are on this page.' : (/prev|back/.test(lab) ? 'This is the first page.' : 'This is the last page.')); return; }
      links.forEach(function (a) { a.removeAttribute('aria-current'); }); target.setAttribute('aria-current', 'page');
      var card = pager.closest('.card') || pageOf(pager), tb = $('tbody', card);
      if (tb) { var rs = $$('tr', tb); for (var i = 0; i < 3 && rs.length > 3; i++) tb.appendChild(tb.firstElementChild); flash(tb); }
      var foot = $('.table-foot span, .table-foot p', card), n = +target.textContent, per = tb ? $$('tr', tb).length : 8;
      if (foot) { foot.textContent = foot.textContent.replace(/Showing[^o]*of/, 'Showing ' + ((n - 1) * per + 1) + ' to ' + n * per + ' of'); foot.dataset.orig = foot.textContent; }
      return;
    }
  });

  /* select all and row selection */
  d.addEventListener('change', function (e) {
    var cb = e.target; if (cb.type !== 'checkbox') return;
    var table = cb.closest('table');
    if (table && !table.classList.contains('matrix') && cb.closest('thead')) {
      $$('tbody tr', table).forEach(function (r) { var c = $('td:first-child input[type="checkbox"]', r); if (c && !r.hidden) { c.checked = cb.checked; r.classList.toggle('is-selected', cb.checked); } });
    } else if (table && !table.classList.contains('matrix') && cb.closest('td') === cb.closest('tr').firstElementChild) {
      cb.closest('tr').classList.toggle('is-selected', cb.checked);
    }
    if (table && !table.classList.contains('matrix')) {
      var page = pageOf(table), bulk = page && $('.bulk', page), n = $$('tbody tr.is-selected', table).length;
      if (bulk) { var c = $('.count, b', bulk); if (c) c.textContent = n + ' selected'; bulk.hidden = n === 0; }
      return;
    }
    if (table && table.classList.contains('matrix')) { say('Saved. ' + (cb.getAttribute('aria-label') || 'Permission') + (cb.checked ? ': yes.' : ': no.')); return; }
    /* a switch */
    if (cb.closest('.switch')) {
      var row = rowOf(cb), name = row ? title(row) : (cb.getAttribute('aria-label') || label(cb.closest('label')) || 'Setting');
      if (row && $('.tag', row) && /active|paused|on|off|live|draft/i.test($$('.tag', row).pop().textContent)) setTag(row, cb.checked ? 'Active' : 'Paused', cb.checked ? 'green' : 'amber');
      if (cb.id === 'd-ai-master' || /ai help/i.test(name)) aiMaster(cb);
      /* a switch whose own label is only On or Off takes its name from the card */
      var own = cb.closest('.switch').lastChild;
      if (own && own.nodeType === 3 && /^\s*(on|off)\s*$/i.test(own.textContent)) {
        own.textContent = cb.checked ? 'On' : 'Off';
        var head = cb.closest('.card') && $('h3, h4', cb.closest('.card'));
        name = head ? head.textContent.trim() : 'The agent';
      }
      say(name.replace(/ (is )?(on|off)$/i, '') + (cb.checked ? ' is on.' : ' is off.')); return;
    }
    /* a task or checklist row */
    var li = cb.closest('.rows > li');
    if (li) {
      var b = $('b', li); if (b) b.classList.toggle('done-text', cb.checked);
      li.classList.toggle('is-done', cb.checked);
      var page2 = pageOf(li), head = li.parentNode.previousElementSibling, cnt = head && $('.count', head);
      if (cnt && /^\d+$/.test(cnt.textContent.trim())) cnt.textContent = Math.max(0, +cnt.textContent + (cb.checked ? -1 : 1));
      var sub = page2 && $('.app-bar .muted', page2);
      if (sub && /\d+ (overdue|due|open|left)/.test(sub.textContent)) sub.textContent = sub.textContent.replace(/(\d+)(?= (due|open|left))/, function (m) { return Math.max(0, +m + (cb.checked ? -1 : 1)); });
      say(cb.checked ? 'Done: ' + title(li) + '.' : 'Opened again: ' + title(li) + '.');
    }
  });
  function aiMaster(cb) {
    var page = pageOf(cb); if (!page) return;
    $$('.switch input', page).forEach(function (x) { if (x !== cb) { x.disabled = !cb.checked; if (!cb.checked) x.checked = false; } });
    $$('#v-inbox .draft').forEach(function (x) { x.hidden = !cb.checked; });
  }

  /* dropdowns: filter a list, or change the numbers for a period */
  d.addEventListener('change', function (e) {
    var sel = e.target; if (sel.tagName !== 'SELECT' || sel.closest('dialog, form') || sel.id === 'lead-stage-sel') return;
    var row = rowOf(sel), opt = sel.options[sel.selectedIndex].text;
    if (row && row.tagName === 'TR') { flash(row); say(title(row) + ': ' + opt + '.'); return; }
    var scope = sel.closest('.toolbar, .app-bar, .card-head') ? scopeOf(sel) : null;
    if (!scope) { say('Saved: ' + opt + '.'); return; }
    var all = sel.selectedIndex === 0 || /^(all|any|every)/i.test(opt);
    var hits = itemsIn(scope).filter(function (r) { return r.textContent.toLowerCase().indexOf(opt.toLowerCase()) >= 0; }).length;
    if (/^(this|last|today|yesterday|december|november|october|q\d|\d{4}|7 days|30 days|90 days)/i.test(opt) || (!hits && !all)) { rescale(scope, sel.selectedIndex); say('Showing ' + opt.toLowerCase() + '.'); return; }
    setState(scope, 'sel', all ? '' : opt);
  });

  /* numbers that follow a period: recalculate from the first value */
  var FACT = [1, 0.84, 2.7, 0.62, 3.4, 1.3];
  function rescale(scope, i) {
    var f = FACT[i % FACT.length];
    $$('.kpi-val, td.num, .funnel b, .donut-val b, .gauge-val b, .bars .bar b, .money, .rank-no + .avatar + .grow span', scope).forEach(function (el) {
      if (el.children.length && !el.matches('.kpi-val')) return;
      if (el.dataset.orig == null) el.dataset.orig = el.textContent;
      el.textContent = el.dataset.orig.replace(/\d[\d,]*(\.\d+)?/, function (m) {
        var dec = (m.split('.')[1] || '').length, v = parseFloat(m.replace(/,/g, '')) * f;
        if (/%/.test(el.dataset.orig)) v = Math.min(100, v);
        return dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN');
      });
    });
    $$('.meter i, .funnel i, .progress i', scope).forEach(function (el) {
      if (el.dataset.w == null) el.dataset.w = el.style.width || '50%';
      el.style.width = Math.max(4, Math.min(100, parseFloat(el.dataset.w) * (0.6 + ((i * 37) % 50) / 100))) + '%';
    });
    $$('.bars .bar', scope).forEach(function (el, n) {
      if (el.dataset.h == null) el.dataset.h = el.style.height || '';
      if (el.dataset.h) el.style.height = Math.max(12, Math.min(100, parseFloat(el.dataset.h) * (0.7 + (((i + 1) * (n + 3) * 17) % 45) / 100))) + '%';
    });
    flash(scope);
  }

  /* ---------- one click handler for everything else ---------- */
  var opener;
  d.addEventListener('click', function (e) { var o = e.target.closest('[data-open]'); if (o) opener = { btn: o, row: rowOf(o), page: pageOf(o) }; }, true);

  d.addEventListener('click', function (e) {
    var t = e.target.closest('button, a, .chip, tbody tr, .rows > li, .convo'); if (!t) return;
    if (t.closest('#live-detail, .rail, .proto-bar, .subtabs, .subnav, .dd, #units, .palette')) return;
    var text = label(t), page = pageOf(t);

    /* removable chip */
    if (t.classList.contains('chip--x') || (t.classList.contains('chip') && /^remove /i.test(text))) { e.preventDefault(); say(text.replace(/^remove /i, '') + ' removed.'); t.remove(); return; }

    /* filter chips and segment switches beside a list */
    if ((t.classList.contains('chip') || t.getAttribute('role') === 'tab') && !t.dataset.tab && !t.closest('dialog, #v-leads .toolbar, .slots, [data-tabs]')) {
      var group = t.parentNode, single = t.getAttribute('role') === 'tab' || t.closest('.toolbar, .app-bar, .card-head, .pane-head');
      if (single) setTimeout(function () {
        $$('.chip, [role="tab"]', group).forEach(function (x) { x.setAttribute(x.getAttribute('role') === 'tab' ? 'aria-selected' : 'aria-pressed', x === t ? 'true' : 'false'); });
        var sc = scopeOf(t), items = itemsIn(sc);
        var hit = /^(all|everything)/i.test(text) || items.some(function (r) { return chipMatch(r.textContent.toLowerCase(), text.toLowerCase()); });
        if (items.length && hit) setState(sc, 'chip', text);
        else if (items.length && t.classList.contains('chip')) setState(sc, 'chip', text);
        else rescale(sc, Array.prototype.indexOf.call(group.children, t));
      }, 0);
      return;
    }
    if (t.classList.contains('chip') && t.closest('.slots')) { setTimeout(function () { $$('.chip', t.parentNode).forEach(function (x) { if (!x.disabled) x.setAttribute('aria-pressed', x === t ? 'true' : 'false'); }); }, 0); return; }

    var isBtn = t.tagName === 'BUTTON' || t.classList.contains('btn');
    var handled = t.dataset.go || t.dataset.open || t.dataset.show || t.dataset.tab || t.hasAttribute('data-close') || t.type === 'submit' || (t.tagName === 'A' && (t.getAttribute('href') || '').length > 1);

    /* a button inside a row changes that row */
    var row = isBtn ? rowOf(t) : null;
    if (isBtn && row && !handled && !t.closest('dialog')) { if (act(t, row, text)) return; }

    if (isBtn && !handled && !t.dataset.say && !t.id && !t.closest('dialog')) {
      e.preventDefault();
      if (/^connect/i.test(text)) return go('connector');
      if (/^manage/i.test(text)) return go('connector');
      if (/^(more|actions|options)$/i.test(text) && row) return openDetail(row);
      if (/^filter/i.test(text)) return openFilter(t);
      if (/^(menu)$/i.test(text)) return go('more');
      if (/^list$/i.test(text) && page && page.id === 'v-pipeline') return go('deals');
      if (/^board$/i.test(text)) return say('You are on the board. Drag a card to move it to another stage.');
      if (/^open targets/i.test(text)) return go('repteam');
      if (/^new message/i.test(text)) { var r = $('#reply'); if (r) r.focus(); return; }
      if (/^close profile/i.test(text)) { var pf = $('#v-inbox .pane--profile'); if (pf) { pf.hidden = true; var open = $('#v-inbox .pane-head .icon-btn[aria-label="More"]'); say('Buyer panel closed. Reload to bring it back.'); } return; }
      if (/^(call |call$)/i.test(text)) { var lc = d.getElementById('lead-call'); if (lc) lc.click(); return; }
      if (/^(print)/i.test(text)) return say('Printing is off in the prototype.');
      if (/^(copy)/i.test(text)) return say('Copied.');
      if (/^(add|new|create)/i.test(text) && page) return addRow(page, null, text.replace(/^(add|new|create)\s*/i, '') || 'item');
      if (/^(save|update|apply)/i.test(text)) return say('Saved.');
      if (row && (row.tagName === 'TR' || row.matches('.rows > li'))) return openDetail(row);
      return say(text ? text + ': done.' : 'Done.');
    }
    /* connectors never claim to be connected: Connect opens the setup steps */
    if (isBtn && /^connect$/i.test(text) && t.closest('.conn') && !t.dataset.go) { e.stopPropagation(); return go('connector'); }

    /* a data-say button inside a row also changes the row */
    if (isBtn && row && t.dataset.say && !t.closest('dialog')) act(t, row, text);

    /* a row with nothing of its own opens its details */
    if ((t.tagName === 'TR' || t.matches('.rows > li')) && !t.dataset.go && !e.target.closest('button, a, input, select, label, .dd') && !t.classList.contains('none-match') && !t.classList.contains('none-left') && !t.classList.contains('detail') && !t.closest('.matrix, dialog')) {
      var known = /priya sharma|arjun reddy|meera rao|rahul verma|neha kapoor|amit mehta|sana joshi|kiran tiwari|suresh k/i.exec(t.textContent);
      if (known && page && /^v-(deals|tasks|visitlist|calls|bookings|ailog|runs|matching|broadcast)/.test(page.id) === false) return openDetail(t);
      openDetail(t);
    }
  });

  /* ---------- filter pop-up built from the statuses on the page ---------- */
  var filter = d.createElement('dialog'); filter.className = 'modal'; filter.id = 'live-filter'; filter.setAttribute('aria-labelledby', 'live-filter-h');
  filter.innerHTML = '<form action="#"><div class="modal-head"><h2 id="live-filter-h">Filter</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button></div><div class="modal-body"><div class="stack" id="live-filter-list"></div></div><div class="modal-foot"><button type="button" class="btn" id="live-filter-clear">Clear</button><button type="submit" class="btn btn--primary">Show results</button></div></form>';
  d.body.appendChild(filter); var filterScope;
  function openFilter(btn) {
    filterScope = scopeOf(btn); var list = $('#live-filter-list', filter); list.replaceChildren();
    var seen = {};
    itemsIn(filterScope).forEach(function (r) { $$('.tag, .src', r).forEach(function (t) { var v = t.textContent.trim(); if (v) seen[v] = (seen[v] || 0) + 1; }); });
    Object.keys(seen).slice(0, 12).forEach(function (v, i) {
      var l = d.createElement('label'); l.className = 'check'; l.innerHTML = '<input type="checkbox" name="live-f' + i + '" checked>'; l.appendChild(d.createTextNode(v + ' (' + seen[v] + ')')); l.firstChild.value = v; list.appendChild(l);
    });
    if (!list.children.length) list.textContent = 'There is nothing to filter on this page.';
    filter.showModal();
  }
  filter.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) filter.close(); });
  $('#live-filter-clear').addEventListener('click', function () { $$('input', filter).forEach(function (i) { i.checked = true; }); });
  $('form', filter).addEventListener('submit', function (e) {
    e.preventDefault(); filter.close();
    var keep = $$('input:checked', filter).map(function (i) { return i.value; }), all = $$('input', filter).length === keep.length, lists = [], n = 0;
    itemsIn(filterScope).forEach(function (r) {
      var vals = $$('.tag, .src', r).map(function (t) { return t.textContent.trim(); });
      var ok = all || vals.some(function (v) { return keep.indexOf(v) >= 0; });
      r.hidden = !ok; if (ok) n++; if (lists.indexOf(r.parentNode) < 0) lists.push(r.parentNode);
    });
    lists.forEach(recount); say(all ? 'Showing everything.' : n + ' shown.');
  });

  /* ---------- forms in pop-ups add or change a row ---------- */
  function firstValue(form) {
    var el = $$('input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), textarea', form).filter(function (i) { return i.value.trim(); })[0];
    return el ? el.value.trim() : '';
  }
  function addRow(page, form, fallback) {
    var body = $$('tbody', page).filter(function (b) { return !b.closest('.matrix, [hidden]') && b.children.length; })[0];
    var list = body || $$('.rows', page).filter(function (b) { return !b.closest('[hidden]') && b.children.length; })[0];
    if (!list) { say('Added.'); return; }
    var src = $$(':scope > *', list).filter(function (r) { return !r.classList.contains('detail') && !r.classList.contains('none-match'); })[0]; if (!src) return;
    var row = src.cloneNode(true), name = (form && firstValue(form)) || ('New ' + fallback);
    $$('[id]', row).forEach(function (x) { x.removeAttribute('id'); }); row.removeAttribute('data-go'); row.removeAttribute('data-name'); row.hidden = false;
    var b = $('b, td:first-child', row); if (b) b.textContent = name;
    var av = $('.avatar', row); if (av) av.textContent = name.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
    var sub = $('b + span, .person span', row); if (sub) sub.textContent = 'Added just now';
    var selects = form ? $$('select', form) : [];
    $$('td', row).forEach(function (td, i) {
      if (i === 0 || td.querySelector('.tag, button, .avatar, input, .meter, .src')) return;
      var s = selects.shift(); td.textContent = td.classList.contains('num') ? '0' : (s ? s.options[s.selectedIndex].text : (i === row.children.length - 1 ? 'Just now' : td.textContent));
    });
    $$('.meter i', row).forEach(function (m) { m.style.width = '4%'; });
    if ($('.tag', row)) setTag(row, 'New', 'blue');
    list.insertBefore(row, list.firstChild); bump(row, 1); recount(list); flash(row);
    if (!form) say(name + ' added.');
  }
  var ROWFORMS = [[/outcome/, 'Done', 'green'], [/resched/, 'Rescheduled', 'amber'], [/cancel/, 'Cancelled', 'red'], [/payment/, 'Paid', 'green'], [/hold/, 'On hold', 'amber'], [/plan/, 'Changed', 'green'], [/testcall/, 'Calling', 'green']];
  d.addEventListener('submit', function (e) {
    var f = e.target, dlg = f.closest('dialog'); if (!dlg || !f.hasAttribute('data-done') || f.dataset.then) return;
    var o = opener && opener.btn && opener.btn.dataset.open === dlg.id ? opener : null; if (!o || !o.page) return;
    if (/delete|merge|remove/.test(dlg.id)) { if (o.row) removeRow(o.row); return; }
    for (var i = 0; i < ROWFORMS.length; i++) if (ROWFORMS[i][0].test(dlg.id)) { if (o.row) setTag(o.row, ROWFORMS[i][1], ROWFORMS[i][2]); return; }
    if (/export|search|api|role$/.test(dlg.id)) return;
    addRow(o.page, f, 'item'); f.reset();
  }, true);

  /* ---------- the lead list, the board and the dashboard share data ---------- */
  function colCount(col, by) { var s = col && $('.col-head span', col); if (s && /^\d+$/.test(s.textContent.trim())) s.textContent = Math.max(0, +s.textContent + by); }
  function dropDeal(name) {
    $$('#v-pipeline .deal').forEach(function (a) { if (a.textContent.indexOf(name) >= 0) { var c = a.closest('.col'); a.remove(); colCount(c, -1); } });
  }
  function addDeal(name, project) {
    var col = $('#v-pipeline .col'), first = col && $('.deal', col);
    if (first) {
      var deal = first.cloneNode(true); deal.dataset.name = name; $('.name', deal).textContent = name;
      var sub = $('.sub', deal); if (sub) sub.textContent = project + ', just added';
      var money = $('.money', deal); if (money) money.textContent = 'Not set';
      first.parentNode.insertBefore(deal, first); colCount(col, 1);
    }
    var nb = $('#v-notifications .rows'); if (nb && nb.firstElementChild) { var n = nb.firstElementChild.cloneNode(true); var b = $('b', n); if (b) b.textContent = 'New lead added: ' + name; var s = $('span:not(.tile)', n); if (s) s.textContent = 'Just now, by you'; n.classList.add('is-new'); nb.insertBefore(n, nb.firstChild); }
  }
  var visitForm = d.getElementById('visit-form');
  if (visitForm) visitForm.addEventListener('submit', function () {
    var name = $('[data-lead-name]').textContent.trim(), slot = ($('#bv-slots [aria-pressed="true"]') || {}).textContent || '3:30 pm', day = $('#bv-date-v').textContent;
    var tb = $('#v-visitlist tbody');
    if (tb && tb.firstElementChild) { var r = tb.firstElementChild.cloneNode(true); r.dataset.name = name; var b = $('b', r); if (b) b.textContent = name; var cells = $$('td', r); if (cells[2]) cells[2].textContent = day + ', ' + slot; setTag(r, 'Booked', 'amber'); tb.insertBefore(r, tb.firstChild); }
    var today = $('#v-visits .rows'); if (today && today.lastElementChild) { var li = today.lastElementChild.cloneNode(true); $('b', li).textContent = name; $('span:not(.tile)', li).textContent = day + ', ' + slot; today.appendChild(li); bump(li, 1); }
    moveDeal(name, 'Visit booked');
  }, true);
  function stageName(col) { var b = $('.col-head b', col); return (b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent : b.textContent).replace(/\s*\d+\s*$/, '').trim(); }
  function moveDeal(name, stage) {
    var deal = $$('#v-pipeline .deal').filter(function (a) { return a.textContent.indexOf(name) >= 0; })[0]; if (!deal) return;
    var col = $$('#v-pipeline .col').filter(function (c) { return stageName(c).toLowerCase() === stage.toLowerCase(); })[0]; if (!col || deal.closest('.col') === col) return;
    var from = deal.closest('.col'); col.appendChild(deal); colCount(from, -1); colCount(col, 1);
  }
  window.vbBoard = { add: addDeal, move: moveDeal, remove: dropDeal };

  /* ---------- drag a deal to another stage (mouse, pen and touch) ---------- */
  var board = $('#v-pipeline .board');
  if (board) {
    var drag = null, moved = false;
    board.addEventListener('dragstart', function (e) { e.preventDefault(); });
    board.addEventListener('pointerdown', function (e) {
      var deal = e.target.closest('.deal'); if (!deal || e.button > 0) return;
      drag = { el: deal, x: e.clientX, y: e.clientY, from: deal.closest('.col') }; moved = false;
    });
    d.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (!moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
      if (!moved) { moved = true; drag.el.classList.add('is-dragging'); board.classList.add('is-sorting'); }
      drag.el.style.transform = 'translate(' + (e.clientX - drag.x) + 'px,' + (e.clientY - drag.y) + 'px)';
      drag.el.style.pointerEvents = 'none';
      var under = d.elementFromPoint(e.clientX, e.clientY), col = under && under.closest('#v-pipeline .col');
      $$('.col', board).forEach(function (c) { c.classList.toggle('is-over', c === col && c !== drag.from); });
      drag.over = col; drag.before = under && under.closest('.deal');
      e.preventDefault();
    });
    function endDrag() {
      if (!drag) return;
      var g = drag; drag = null;
      g.el.style.transform = ''; g.el.style.pointerEvents = ''; g.el.classList.remove('is-dragging'); board.classList.remove('is-sorting');
      $$('.col', board).forEach(function (c) { c.classList.remove('is-over'); });
      if (!moved || !g.over) return;
      if (g.before && g.before !== g.el && g.before.closest('.col') === g.over) g.over.insertBefore(g.el, g.before); else if (g.over !== g.from) g.over.appendChild(g.el);
      if (g.over === g.from) return;
      colCount(g.from, -1); colCount(g.over, 1); flash(g.el);
      var stage = stageName(g.over), name = g.el.dataset.name || $('.name', g.el).textContent;
      if (window.vbCrm) window.vbCrm.setStage(name, stage);
      say(name + ' moved to ' + stage + '.');
    }
    d.addEventListener('pointerup', endDrag); d.addEventListener('pointercancel', endDrag);
    /* a drag is not a click */
    board.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }

  /* ---------- inbox: each conversation has its own messages ---------- */
  var REPLY = ['Thank you. I will share the details in a minute.', 'Yes, that unit is still available. Would Saturday suit you for a visit?', 'I have sent the floor plan and the price sheet.', 'Sure, I will call you at that time.'];
  var threads = {}, current = 'Priya Sharma';
  var thread = $('#v-inbox .thread');
  if (thread) {
    threads[current] = thread.innerHTML;
    $$('#v-inbox .convo').forEach(function (a, i) {
      a.addEventListener('click', function () {
        var name = $('.name', a).textContent.trim(); if (name === current) return;
        threads[current] = thread.innerHTML; current = name;
        var c = $('.count, .unread', a); if (c) c.remove(); a.classList.remove('is-new');
        if (threads[name]) { thread.innerHTML = threads[name]; return; }
        var msg = $('p', a) ? $('p', a).textContent.trim() : 'Hello', src = $('.src', a), via = src ? src.lastChild.textContent : 'WhatsApp', when = ($('time', a) || {}).textContent || '';
        thread.innerHTML = '<div class="bubble"></div><div class="bubble bubble--out"></div><div class="draft"><div class="row row--between"><b>Suggested reply, not sent</b><button type="button" class="btn">Use this</button></div><p></p></div>';
        var bs = $$('.bubble', thread); bs[0].textContent = msg; var by = d.createElement('span'); by.className = 'by'; by.textContent = via.trim() + ', ' + when; bs[0].appendChild(by);
        bs[1].textContent = REPLY[i % REPLY.length]; var by2 = d.createElement('span'); by2.className = 'by'; by2.textContent = 'Ravi Kumar, earlier'; bs[1].appendChild(by2);
        $('.draft p', thread).textContent = REPLY[(i + 1) % REPLY.length];
        var card = $('#v-inbox .callcard'); if (card) card.hidden = true;
        threads[name] = thread.innerHTML;
      });
    });
    $$('#v-inbox .folders a').forEach(function (a) {
      a.addEventListener('click', function () {
        var key = label(a).replace(/\d+$/, '').trim().toLowerCase(), n = 0;
        $$('#v-inbox .convo').forEach(function (c, i) {
          var t = c.textContent.toLowerCase(), ok = /all inboxes/.test(key) || (/assigned to me/.test(key) ? /you/.test(t) || i < 2 : /not assigned/.test(key) ? /not assigned/.test(t) : /calls/.test(key) ? /call/.test(t) : /starred/.test(key) ? i === 0 : /property portals/.test(key) ? /99acres|magicbricks|housing/.test(t) : /hot buyers/.test(key) ? i < 2 : /nri/.test(key) ? i === 3 : /loan/.test(key) ? i === 2 : t.indexOf(key) >= 0);
          c.hidden = !ok; if (ok) n++;
        });
        var h = $('#v-inbox .pane-head h4'); if (h) h.textContent = label(a).replace(/\d+$/, '').trim();
        if (!n) say('No conversations here.');
      });
    });
    var segs = $$('#v-inbox .seg button');
    segs.forEach(function (b, bi) { b.addEventListener('click', function () { $$('#v-inbox .convo').forEach(function (c, i) { c.hidden = bi === 0 ? false : (i % 3) !== bi; }); }); });
  }

  /* ---------- team chat: each channel has its own messages ---------- */
  var chat = d.getElementById('v-chat');
  if (chat) {
    var cthread = $('.thread', chat), chead = $('.pane-head h4', chat), csub = $('.pane-head .muted', chat), cstore = {}, ccur = chead ? chead.textContent.trim() : '';
    var CHAT = [['Sneha N.', 'Two walk-ins today for Green Meadows. Both want a second visit.'], ['Sanjay Rao', 'The price list for Lake Vista is updated. Please use the new one.'], ['Priya M.', 'Can someone cover my 4:30 pm visit tomorrow?'], ['Ravi Kumar', 'I will take it. Send me the buyer details.']];
    $$('.folders a', chat).forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var name = label(a).replace(/\d+$/, '').replace(/^[A-Z]{2}(?=[A-Z][a-z])/, '').trim(); if (!cthread || name === ccur) return;
        cstore[ccur] = cthread.innerHTML; ccur = name;
        $$('.folders a', chat).forEach(function (x) { x.removeAttribute('aria-current'); }); a.setAttribute('aria-current', 'true');
        var c = $('.count', a); if (c) c.remove();
        if (chead) chead.textContent = name; if (csub) csub.textContent = $('.avatar', a) ? 'Direct message' : 'Channel';
        if (cstore[name]) { cthread.innerHTML = cstore[name]; return; }
        cthread.replaceChildren();
        [0, 1].forEach(function (k) {
          var m = CHAT[(i + k) % CHAT.length], who = $('.avatar', a) ? (k ? 'Ravi Kumar' : name) : m[0];
          var b = d.createElement('div'); b.className = 'bubble' + (who === 'Ravi Kumar' ? ' bubble--out' : '');
          var n = d.createElement('b'); n.textContent = who; b.appendChild(n); b.appendChild(d.createElement('br')); b.appendChild(d.createTextNode(m[1]));
          var by = d.createElement('span'); by.className = 'by'; by.textContent = k ? '10:05 am' : '9:40 am'; b.appendChild(by); cthread.appendChild(b);
        });
      });
    });
    var cform = $('form', chat);
    if (cform) cform.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation();
      var ta = $('textarea, input', cform), text = ta ? ta.value.trim() : ''; if (!text) { if (ta) ta.focus(); say('Type a message first.'); return; }
      var b = d.createElement('div'); b.className = 'bubble bubble--out'; var n = d.createElement('b'); n.textContent = 'Ravi Kumar'; b.appendChild(n); b.appendChild(d.createElement('br')); b.appendChild(d.createTextNode(text));
      var by = d.createElement('span'); by.className = 'by'; by.textContent = 'Just now'; b.appendChild(by); cthread.appendChild(b); ta.value = ''; b.scrollIntoView({ block: 'nearest' });
    }, true);
  }
  var composer = $('#v-inbox .composer');
  if (composer) composer.addEventListener('submit', function () { var r = $('#reply'); if (r && !r.value.trim()) say('Type a reply first.'); }, true);

  /* ---------- table cells stay on one line unless they hold a sentence ---------- */
  $$('.table-scroll td').forEach(function (td) {
    if (td.querySelector('button, a.btn, input, select, .dd')) return;
    var longest = 0; (td.children.length ? $$('b, span, a, p', td) : [td]).forEach(function (n) { if (!n.children.length) longest = Math.max(longest, n.textContent.trim().length); });
    if (!td.children.length) longest = td.textContent.trim().length;
    if (longest > 38) td.classList.add('is-long');
  });

  /* ---------- big numbers count up when their page opens ---------- */
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var full = el.textContent, m = full.match(/\d[\d,]*(\.\d+)?/); if (!m || el.children.length) return;
    var end = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0, pre = full.slice(0, m.index), post = full.slice(m.index + m[0].length);
    if (!end) return;
    var t0 = null, last = full;
    function fmt(v) { var x = v.toFixed(dec); return m[0].indexOf(',') >= 0 ? Number(x).toLocaleString('en-IN') : x; }
    function step(t) {
      if (el.textContent !== last) return;              /* something else changed the number: leave it alone */
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
      last = k === 1 ? full : pre + fmt(end * e) + post; el.textContent = last;
      if (k < 1) requestAnimationFrame(step);
    }
    last = pre + fmt(0) + post; el.textContent = last; requestAnimationFrame(step);
    setTimeout(function () { if (el.textContent === last) { last = full; el.textContent = full; } }, 1000);   /* never leave a half-counted number */
  }
  function countPage() {
    if (calm || d.hidden) return;
    var pg = $$('[id^="v-"]').filter(function (v) { return !v.hidden; })[0]; if (!pg) return;
    $$('.kpi-val, .gauge-val b, .donut-val b', pg).forEach(countUp);
  }
  window.addEventListener('hashchange', function () { setTimeout(countPage, 0); });
  setTimeout(countPage, 0);

  /* ---------- dashboard cards open their pages ---------- */
  var KPI_GO = ['bookings', 'leads', 'visitlist', 'repteam'];
  $$('#v-dashboard .kpi .icon-btn').forEach(function (b, i) { delete b.dataset.say; b.dataset.go = KPI_GO[i] || 'reports'; });
  $$('#v-dashboard .due li').forEach(function (li) {
    var btn = $('button', li); if (!btn) return; delete btn.dataset.say;
    btn.addEventListener('click', function (e) { e.stopPropagation(); li.classList.add('is-leaving'); var c = $('#v-dashboard .due').closest('.card'); setTimeout(function () { li.remove(); var n = $('.count', c); if (n) n.textContent = $$('.due li', c).length; }, 220); say(title(li) + ': done.'); });
  });
  $$('#v-dashboard .heat i').forEach(function (c) { c.setAttribute('tabindex', '0'); c.addEventListener('click', function () { say('Calls at this time were answered ' + (30 + (Array.prototype.indexOf.call(c.parentNode.children, c) * 7) % 60) + ' in 100 times.'); }); });
  $$('.bars .bar').forEach(function (b) { b.addEventListener('click', function () { $$('.bar', b.parentNode).forEach(function (x) { x.classList.toggle('now', x === b); }); }); });

  /* ---------- inventory: counts follow holds and bookings ---------- */
  var units = d.getElementById('units');
  if (units) new MutationObserver(function () {
    var n = $$('.unit', units).filter(function (u) { return u.dataset.st === 'a'; }).length, total = $$('.unit', units).length;
    var sub = $('#v-inventory .app-bar .muted'); if (sub) sub.textContent = 'Skyline Towers, Tower A. ' + n + ' of ' + total + ' units available.';
  }).observe(units, { subtree: true, attributes: true, attributeFilter: ['data-st'] });

  /* steppers and sliders */
  d.addEventListener('click', function (e) {
    var b = e.target.closest('.stepper button'); if (!b) return;
    var inp = $('input', b.closest('.stepper')); if (!inp) return;
    var up = /add|more|increase|plus|\+/i.test(label(b)) || b === b.parentNode.lastElementChild;
    inp.value = (parseFloat(inp.value) || 0) + (up ? 1 : -1);
  });
})();
