/* VelBEE UI kit: the few behaviours the kit needs. No library.
   - modals (data-open, data-close), toasts (data-toast), tabs, chips
   - themed dropdown: every <select class="select"> becomes a VelBEE listbox
   - themed date field: .dd--date with a calendar popover
   Without JavaScript the native select and the plain page still work. */
(function () {
  var d = document;
  var CHEVRON = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6l6-6"/></svg>';
  var uid = 0;
  var openPop = null;

  /* ---------- files ----------
     vbBadFile(file, 'pdf|jpe?g|png', 9, 'a PDF, JPG or PNG') gives a plain message, or '' when the file is fine.
     Every .drop area takes a dropped file: it goes to the file box inside it, or to the area's choose button
     (code that opens the file chooser reads window.vbDropped first). Pages with their own drop code go first. */
  window.vbBadFile = function (file, types, mb, words) {
    if (!file) return 'Choose a file first.';
    if (types && !new RegExp('\\.(' + types + ')$', 'i').test(file.name)) return 'This file type cannot be used. Choose ' + words + ' file.';
    if (!file.size) return 'This file is empty. Choose another one.';
    if (mb && file.size > mb * 1048576) return 'This file is over ' + mb + ' MB. Choose a smaller one.';
    return '';
  };
  function hasFiles(e) { return !!e.dataTransfer && [].indexOf.call(e.dataTransfer.types, 'Files') > -1; }
  function dropZone(e) { var t = e.target.nodeType === 1 ? e.target : e.target.parentNode; return t && t.closest ? t.closest('.drop') : null; }
  function over(z) { d.querySelectorAll('.drop.is-over').forEach(function (x) { if (x !== z) x.classList.remove('is-over'); }); if (z) z.classList.add('is-over'); }
  d.addEventListener('dragover', function (e) {
    if (!hasFiles(e)) return;
    var z = dropZone(e); over(z);
    if (e.defaultPrevented || e.target.type === 'file') return;
    /* a file dropped beside an area must not open in the browser and replace the page */
    e.preventDefault(); e.dataTransfer.dropEffect = z ? 'copy' : 'none';
  });
  d.addEventListener('dragleave', function (e) { if (!e.relatedTarget) over(null); });
  d.addEventListener('drop', function (e) {
    over(null);
    if (!hasFiles(e) || e.defaultPrevented || e.target.type === 'file') return;
    e.preventDefault();
    var z = dropZone(e), file = e.dataTransfer.files[0];
    if (!z || !file) return;
    var input = z.querySelector('input[type="file"]');
    if (input) { input.files = e.dataTransfer.files; input.dispatchEvent(new Event('change', { bubbles: true })); return; }
    var b = z.matches('button') ? z : z.querySelector('[data-act="choose"]') || z.querySelector('button');
    if (!b) return;
    window.vbDropped = file; b.click(); window.vbDropped = null;
  });

  /* ---------- popover placement, shared by dropdown and date field ---------- */
  function place(btn, pop) {
    var r = btn.getBoundingClientRect();
    pop.hidden = false;
    pop.style.minWidth = r.width + 'px';
    pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 8)) + 'px';
    var below = window.innerHeight - r.bottom;
    var top = below < pop.offsetHeight + 12 && r.top > below ? r.top - pop.offsetHeight - 4 : r.bottom + 4;
    pop.style.top = Math.max(8, top) + 'px';
  }
  function closePop() {
    if (!openPop) return;
    openPop.pop.hidden = true;
    openPop.btn.setAttribute('aria-expanded', 'false');
    openPop = null;
  }
  function showPop(btn, pop) {
    closePop();
    place(btn, pop);
    btn.setAttribute('aria-expanded', 'true');
    openPop = { btn: btn, pop: pop };
  }
  d.addEventListener('click', function (e) {
    if (openPop && !openPop.pop.contains(e.target) && !openPop.btn.contains(e.target)) closePop();
  });
  window.addEventListener('resize', closePop);
  window.addEventListener('scroll', function (e) { if (openPop && !openPop.pop.contains(e.target)) closePop(); }, true);

  /* ---------- themed dropdown ---------- */
  function enhanceSelect(sel) {
    var id = 'dd' + (++uid);
    var wrap = d.createElement('div'); wrap.className = 'dd';
    var btn = d.createElement('button'); btn.type = 'button'; btn.className = 'dd-btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    var val = d.createElement('span'); val.id = id + '-v';
    btn.appendChild(val); btn.insertAdjacentHTML('beforeend', CHEVRON);
    var list = d.createElement('ul'); list.className = 'dd-list'; list.setAttribute('role', 'listbox'); list.hidden = true;
    var active = sel.selectedIndex;
    var items = Array.prototype.map.call(sel.options, function (o, i) {
      var li = d.createElement('li'); li.setAttribute('role', 'option'); li.id = id + '-o' + i; li.textContent = o.textContent;
      li.addEventListener('click', function () { choose(i); });
      li.addEventListener('mousemove', function () { setActive(i); });
      list.appendChild(li); return li;
    });
    function sync() {
      val.textContent = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : '';
      items.forEach(function (li, i) { li.setAttribute('aria-selected', i === sel.selectedIndex ? 'true' : 'false'); });
    }
    function setActive(i) {
      active = Math.max(0, Math.min(items.length - 1, i));
      items.forEach(function (li, n) { li.classList.toggle('is-active', n === active); });
      btn.setAttribute('aria-activedescendant', items[active].id);
      if (!list.hidden) { /* scroll the list only: scrolling the page would close it */
        var it = items[active], top = it.offsetTop, end = top + it.offsetHeight;
        if (top < list.scrollTop) list.scrollTop = top; else if (end > list.scrollTop + list.clientHeight) list.scrollTop = end - list.clientHeight;
      }
    }
    function isOpen() { return openPop && openPop.pop === list; }
    function open() { showPop(btn, list); setActive(sel.selectedIndex); }
    function choose(i) {
      sel.selectedIndex = i; sync();
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      closePop(); btn.focus();
    }
    btn.addEventListener('click', function () { if (isOpen()) closePop(); else open(); });
    btn.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); if (!isOpen()) open(); else setActive(active + (k === 'ArrowDown' ? 1 : -1)); }
      else if (k === 'Home' && isOpen()) { e.preventDefault(); setActive(0); }
      else if (k === 'End' && isOpen()) { e.preventDefault(); setActive(items.length - 1); }
      else if ((k === 'Enter' || k === ' ') && isOpen()) { e.preventDefault(); choose(active); }
      else if (k === 'Escape' && isOpen()) { e.preventDefault(); e.stopPropagation(); closePop(); }
      else if (k === 'Tab') closePop();
    });
    var lab = sel.id ? d.querySelector('label[for="' + sel.id + '"]') : null;
    if (lab) {
      if (!lab.id) lab.id = id + '-l';
      btn.setAttribute('aria-labelledby', lab.id + ' ' + val.id);
      lab.addEventListener('click', function (e) { e.preventDefault(); btn.focus(); });
    } else if (sel.getAttribute('aria-label')) {
      btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
    }
    if (sel.disabled) btn.disabled = true;
    sel.addEventListener('change', sync);
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn); wrap.appendChild(list); wrap.appendChild(sel);
    sel.classList.add('is-enhanced'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    sync();
  }
  d.querySelectorAll('select.select').forEach(enhanceSelect);
  window.velbeeSelect = enhanceSelect; /* for dropdowns added later */

  /* ---------- themed date field ---------- */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var TODAY = [2026, 11, 13]; /* the sample data's "today" */
  /* Month arrows. `box` holds the arrows, the month label and the grid; the chosen day is remembered while other months are shown. */
  function months(box) {
    var cal = box.querySelector('.cal'), label = box.querySelector('.label');
    var prev = box.querySelector('[aria-label="Previous month"]'), next = box.querySelector('[aria-label="Next month"]');
    var start = ((box.closest('[data-month]') || box).getAttribute('data-month') || (TODAY[0] + '-' + (TODAY[1] + 1))).split('-');
    var view = new Date(+start[0], +start[1] - 1, 1), sel = null;
    function read() {
      var b = cal.querySelector('[aria-pressed="true"]');
      if (b) sel = new Date(view.getFullYear(), view.getMonth(), +b.textContent);
    }
    function draw() {
      cal.querySelectorAll('button').forEach(function (x) { x.remove(); });
      var y = view.getFullYear(), m = view.getMonth();
      var lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), cells = Math.ceil((lead + days) / 7) * 7;
      for (var i = 0; i < cells; i++) {
        var dt = new Date(y, m, i - lead + 1), x = d.createElement('button');
        x.type = 'button'; x.textContent = dt.getDate();
        if (dt.getMonth() !== m) x.className = 'out';
        else {
          if (y === TODAY[0] && m === TODAY[1] && dt.getDate() === TODAY[2]) x.className = 'today';
          if (sel && +dt === +sel) x.setAttribute('aria-pressed', 'true');
        }
        cal.appendChild(x);
      }
      if (label) label.textContent = FULL[m] + ' ' + y;
    }
    function move(step) { read(); view = new Date(view.getFullYear(), view.getMonth() + step, 1); draw(); }
    if (prev) prev.addEventListener('click', function () { move(-1); });
    if (next) next.addEventListener('click', function () { move(1); });
    return { view: function () { return view; }, pick: function (day) { sel = new Date(view.getFullYear(), view.getMonth(), day); return sel; } };
  }
  d.querySelectorAll('.dd--date').forEach(function (wrap) {
    var btn = wrap.querySelector('.dd-btn'), pop = wrap.querySelector('.dd-pop'), val = btn.querySelector('span');
    var month = months(pop);
    btn.addEventListener('click', function () { if (openPop && openPop.pop === pop) closePop(); else showPop(btn, pop); });
    btn.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openPop && openPop.pop === pop) { e.preventDefault(); e.stopPropagation(); closePop(); } });
    pop.addEventListener('click', function (e) {
      var day = e.target.closest('.cal button');
      if (!day || day.classList.contains('out')) return;
      pop.querySelectorAll('[aria-pressed]').forEach(function (x) { x.removeAttribute('aria-pressed'); });
      day.setAttribute('aria-pressed', 'true');
      var dt = month.pick(+day.textContent);
      val.textContent = DAYS[dt.getDay()] + ', ' + dt.getDate() + ' ' + MONTHS[dt.getMonth()] + (dt.getFullYear() === TODAY[0] ? '' : ' ' + dt.getFullYear());
      closePop(); btn.focus();
    });
  });

  /* ---------- modals, toasts, tabs, chips ---------- */
  d.querySelectorAll('[data-open]').forEach(function (b) {
    b.addEventListener('click', function () { d.getElementById(b.dataset.open).showModal(); });
  });
  d.querySelectorAll('dialog').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) m.close(); });
    m.addEventListener('close', closePop);
  });
  var live = d.querySelector('.toast-live');
  d.querySelectorAll('[data-toast]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!live) return;
      var t = d.createElement('div');
      t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = 'Saved';
      live.replaceChildren(t);
      setTimeout(function () { t.remove(); }, 2600);
    });
  });
  d.querySelectorAll('[role="tablist"]').forEach(function (l) {
    l.addEventListener('click', function (e) {
      var b = e.target.closest('[role="tab"]');
      if (!b) return;
      l.querySelectorAll('[role="tab"]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    });
  });
  d.querySelectorAll('.chip').forEach(function (b) {
    b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
  });
  d.querySelectorAll('.cal').forEach(function (cal) {
    if (cal.closest('.dd-pop')) return;
    var card = cal.closest('.card'), month = card && card.querySelector('[aria-label="Next month"]') ? months(card) : null;
    cal.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.classList.contains('out')) return;
      cal.querySelectorAll('[aria-pressed]').forEach(function (x) { x.removeAttribute('aria-pressed'); });
      b.setAttribute('aria-pressed', 'true');
      if (month) month.pick(+b.textContent);
    });
  });
})();
