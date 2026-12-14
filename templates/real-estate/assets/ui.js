/* showcase-web-design: shared interface script (pop-ups, tabs, forms, themed dropdown,
   calendar, time and number controls, toast, scroll behaviours). No dependencies.
   Load at the end of <body>, before the page's own script. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // --- Modals and drawer (native <dialog>) ---
  const selectTab = (root, name) => {
    $$('[data-tab-target]', root).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tabTarget === name)));
    $$('[data-tab-panel]', root).forEach((p) => { p.hidden = p.dataset.tabPanel !== name; });
  };
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-modal-open]');
    if (opener) {
      const dlg = $(opener.dataset.modalOpen);
      if (!dlg || !dlg.showModal) return;            // fallback: the link's href still works
      e.preventDefault();
      $$('dialog[open]').forEach((d) => d.close());   // never stack pop-ups
      if (opener.dataset.tab) selectTab(dlg, opener.dataset.tab);
      dlg.showModal();
      return;
    }
    const closer = e.target.closest('[data-modal-close]');
    if (closer) { const d = closer.closest('dialog'); if (d) d.close(); return; }
    if (e.target.matches('dialog[open]')) e.target.close();   // click on the backdrop
    const tab = e.target.closest('[data-tab-target]');
    if (tab) selectTab(tab.closest('dialog, [data-tabs-root]') || document, tab.dataset.tabTarget);
    const peek = e.target.closest('[data-peek]');
    if (peek) { const i = $('input', peek.parentElement); i.type = i.type === 'password' ? 'text' : 'password'; }
  });

  // --- Time inputs become themed dropdowns of slots (uses min, max, step) ---
  $$('input[type="time"]:not([data-native])').forEach((inp) => {
    const mins = (v, d) => (v ? v.split(':').reduce((h, m) => +h * 60 + +m) : d);
    const from = mins(inp.min, 9 * 60), to = mins(inp.max, 20 * 60), step = Math.max(15, (+inp.step || 1800) / 60);
    const sel = document.createElement('select');
    ['id', 'name', 'required'].forEach((a) => { if (inp.hasAttribute(a)) sel.setAttribute(a, inp.getAttribute(a)); });
    sel.setAttribute('data-select', '');
    sel.add(new Option('Choose a time', ''));
    for (let t = from; t <= to; t += step) {
      const h = Math.floor(t / 60), m = String(t % 60).padStart(2, '0');
      sel.add(new Option(`${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`, `${String(h).padStart(2, '0')}:${m}`));
    }
    inp.replaceWith(sel);
  });

  // --- Custom dropdowns: replaces every <select> in a .field (or [data-select]) with a themed menu ---
  const closeSelects = (except) => $$('.select.is-open').forEach((s) => { if (s !== except) { s.classList.remove('is-open'); $('.select-btn', s).setAttribute('aria-expanded', 'false'); } });
  $$('.field select:not([data-native]), select[data-select]').forEach((sel, n) => {
    if (sel.multiple || sel.closest('.select')) return;
    const wrap = Object.assign(document.createElement('div'), { className: 'select' });
    const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'select-btn' });
    const menu = Object.assign(document.createElement('ul'), { className: 'select-menu', id: `select-menu-${n}` });
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', menu.id);
    menu.setAttribute('role', 'listbox'); menu.tabIndex = -1;
    const label = sel.id && $(`label[for="${sel.id}"]`); if (label) { label.id ||= `select-label-${n}`; btn.setAttribute('aria-labelledby', label.id); label.addEventListener('click', (e) => { e.preventDefault(); btn.focus(); }); }
    btn.innerHTML = '<span></span><i class="ti ti-chevron-down" aria-hidden="true"></i>';
    const items = [...sel.options].map((o, i) => {
      if (o.value === '' ) return null;                               // empty value = placeholder, not a choice
      const li = Object.assign(document.createElement('li'), { textContent: o.textContent, id: `${menu.id}-${i}` });
      li.setAttribute('role', 'option'); li.dataset.index = i; menu.append(li); return li;
    }).filter(Boolean);
    sel.before(wrap); wrap.append(sel, btn, menu); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    let active = -1;
    const render = () => {
      const o = sel.options[sel.selectedIndex];
      $('span', btn).textContent = o ? o.textContent : '';
      btn.classList.toggle('is-placeholder', !o || o.value === '');
      items.forEach((li) => li.setAttribute('aria-selected', String(+li.dataset.index === sel.selectedIndex)));
    };
    const setActive = (i) => { active = Math.max(0, Math.min(items.length - 1, i)); items.forEach((li, k) => li.classList.toggle('is-active', k === active)); items[active]?.scrollIntoView({ block: 'nearest' }); btn.setAttribute('aria-activedescendant', items[active]?.id || ''); };
    const open = () => { closeSelects(wrap); const r = btn.getBoundingClientRect(); wrap.classList.toggle('drop-up', innerHeight - r.bottom < 280 && r.top > 280); wrap.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); setActive(Math.max(0, items.findIndex((li) => +li.dataset.index === sel.selectedIndex))); };
    const close = () => { wrap.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
    const choose = (li) => { sel.selectedIndex = +li.dataset.index; sel.dispatchEvent(new Event('change', { bubbles: true })); render(); close(); btn.focus(); wrap.closest('.field')?.classList.remove('is-invalid'); };
    btn.addEventListener('click', () => (wrap.classList.contains('is-open') ? close() : open()));
    menu.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) choose(li); });
    menu.addEventListener('mousemove', (e) => { const li = e.target.closest('li'); if (li) setActive(items.indexOf(li)); });
    btn.addEventListener('keydown', (e) => {
      const isOpen = wrap.classList.contains('is-open');
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key) && !isOpen) { e.preventDefault(); open(); return; }
      if (!isOpen) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(items.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (items[active]) choose(items[active]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') close();
      else if (e.key.length === 1) { const k = items.findIndex((li) => li.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase())); if (k > -1) setActive(k); }
    });
    sel.addEventListener('change', render); sel.form?.addEventListener('reset', () => setTimeout(render));
    render();
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.select')) closeSelects(); });

  // --- Themed calendar: replaces every date input; the real input stays (hidden) for the value ---
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (v) => (v ? new Date(`${v}T00:00:00`) : null);
  const closeDates = (except) => $$('.datepicker.is-open').forEach((w) => { if (w !== except) { w.classList.remove('is-open'); $('.date-btn', w).setAttribute('aria-expanded', 'false'); } });
  $$('input[type="date"]:not([data-native])').forEach((inp, n) => {
    const wrap = Object.assign(document.createElement('div'), { className: 'datepicker' });
    const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'date-btn' });
    const pop = Object.assign(document.createElement('div'), { className: 'cal', id: `cal-${n}` });
    btn.innerHTML = '<span></span><i class="ti ti-calendar" aria-hidden="true"></i>';
    btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', pop.id);
    pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', 'Choose a date');
    const label = inp.id && $(`label[for="${inp.id}"]`);
    if (label) { label.id ||= `date-label-${n}`; btn.setAttribute('aria-describedby', label.id); label.addEventListener('click', (e) => { e.preventDefault(); btn.focus(); }); }
    inp.before(wrap); wrap.append(inp, btn, pop); inp.tabIndex = -1; inp.setAttribute('aria-hidden', 'true');
    let view = new Date(), focus = new Date();
    const allowed = (d) => { const v = iso(d); return !(inp.min && v < inp.min) && !(inp.max && v > inp.max); };
    const label_ = () => {
      const d = parse(inp.value);
      $('span', btn).textContent = d ? d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : (inp.dataset.placeholder || 'Choose a date');
      btn.classList.toggle('is-placeholder', !d);
    };
    const draw = () => {
      const y = view.getFullYear(), m = view.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      const today = iso(new Date());
      let cells = '<span></span>'.repeat(first);
      for (let i = 1; i <= days; i++) {
        const d = new Date(y, m, i), v = iso(d);
        cells += `<button type="button" data-day="${v}" tabindex="${v === iso(focus) ? 0 : -1}" aria-label="${d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}" aria-pressed="${v === inp.value}" class="${v === today ? 'is-today' : ''}" ${allowed(d) ? '' : 'disabled'}>${i}</button>`;
      }
      pop.innerHTML = `<div class="cal-head"><button type="button" data-step="-1" aria-label="Previous month"><i class="ti ti-chevron-left" aria-hidden="true"></i></button><b aria-live="polite">${view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b><button type="button" data-step="1" aria-label="Next month"><i class="ti ti-chevron-right" aria-hidden="true"></i></button></div><div class="cal-week" aria-hidden="true">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => `<span>${w}</span>`).join('')}</div><div class="cal-days">${cells}</div><div class="cal-foot"><button type="button" data-clear>Clear</button><button type="button" data-today ${allowed(new Date()) ? '' : 'disabled'}>Today</button></div>`;
    };
    const close = () => { wrap.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
    const open = () => {
      closeDates(wrap); closeSelects();
      focus = parse(inp.value) || parse(inp.min && inp.min > iso(new Date()) ? inp.min : '') || new Date();
      view = new Date(focus.getFullYear(), focus.getMonth(), 1); draw();
      const r = btn.getBoundingClientRect();
      wrap.classList.toggle('drop-up', innerHeight - r.bottom < 380 && r.top > 380);
      wrap.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => { $('.cal-days [tabindex="0"]', pop)?.focus({ preventScroll: true }); if (wrap.closest('dialog')) pop.scrollIntoView({ block: 'nearest' }); });
    };
    const set = (v) => { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); label_(); close(); btn.focus(); wrap.closest('.field')?.classList.remove('is-invalid'); };
    btn.addEventListener('click', () => (wrap.classList.contains('is-open') ? close() : open()));
    pop.addEventListener('click', (e) => {
      e.stopPropagation();
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.step) { view.setMonth(view.getMonth() + +b.dataset.step); focus = new Date(view); draw(); $(`[data-step="${b.dataset.step}"]`, pop).focus(); }
      else if (b.dataset.day) set(b.dataset.day);
      else if (b.hasAttribute('data-today')) set(iso(new Date()));
      else if (b.hasAttribute('data-clear')) set('');
    });
    wrap.addEventListener('keydown', (e) => {
      if (!wrap.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); btn.focus(); return; }
      if (!e.target.dataset.day) return;
      const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      const page = { PageUp: -1, PageDown: 1 }[e.key];
      if (!move && !page) return;
      e.preventDefault();
      if (move) focus.setDate(focus.getDate() + move); else focus.setMonth(focus.getMonth() + page);
      view = new Date(focus.getFullYear(), focus.getMonth(), 1); draw();
      $(`[data-day="${iso(focus)}"]`, pop)?.focus();
    });
    inp.addEventListener('change', label_); inp.form?.addEventListener('reset', () => setTimeout(label_));
    label_();
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.datepicker')) closeDates(); });

  // --- Number inputs get themed minus / plus buttons ---
  $$('input[type="number"]:not([data-native])').forEach((inp) => {
    if (inp.closest('.stepper')) return;
    const wrap = Object.assign(document.createElement('div'), { className: 'stepper' });
    const mk = (dir, icon, text) => { const b = Object.assign(document.createElement('button'), { type: 'button' }); b.setAttribute('aria-label', text); b.innerHTML = `<i class="ti ti-${icon}" aria-hidden="true"></i>`; b.addEventListener('click', () => { if (dir < 0) inp.stepDown(); else inp.stepUp(); inp.dispatchEvent(new Event('change', { bubbles: true })); }); return b; };
    inp.before(wrap); wrap.append(mk(-1, 'minus', 'Decrease'), inp, mk(1, 'plus', 'Increase'));
  });

  // --- A re-opened pop-up starts with an empty form ---
  $$('dialog').forEach((d) => d.addEventListener('close', () => {
    $$('form[data-form]', d).forEach((f) => { if (f.hidden) { f.reset(); f.hidden = false; const done = f.parentElement.querySelector('[data-form-done]'); if (done) done.hidden = true; } });
    closeSelects(); closeDates();
  }));

  // --- Current page in the navigation ---
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('header nav a[href], [data-site-nav] a[href], .drawer a[href]').forEach((a) => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });

  // --- Toast ---
  window.toast = (msg) => {
    const z = $('.toast-zone'); if (!z) return;
    const t = Object.assign(document.createElement('div'), { className: 'toast', textContent: msg });
    z.append(t); setTimeout(() => t.remove(), 4000);
  };

  // --- Forms: validate, loading state, success state ---
  $$('form[data-form]').forEach((form) => {
    form.noValidate = true;
    const check = (el) => { const f = el.closest('.field'); if (f) f.classList.toggle('is-invalid', !el.checkValidity()); return el.checkValidity(); };
    form.addEventListener('focusout', (e) => { if (e.target.matches('input, select, textarea')) check(e.target); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fields = $$('input, select, textarea', form);
      if (!fields.map(check).every(Boolean)) { const bad = fields.find((el) => !el.checkValidity()); (bad?.closest('.select, .datepicker')?.querySelector('.select-btn, .date-btn') || bad)?.focus(); return; }
      const btn = $('[type="submit"]', form); btn.classList.add('is-loading');
      try {
        // TODO: send new FormData(form) to the real endpoint here.
        await new Promise((r) => setTimeout(r, 700));
        const done = form.parentElement.querySelector('[data-form-done]');
        if (done) { form.hidden = true; done.hidden = false; } else { toast('Thanks. We will be in touch.'); form.reset(); }
      } catch { toast('Could not send. Please try again.'); }
      finally { btn.classList.remove('is-loading'); }
    });
  });

  // --- Scroll behaviours: nav state, back to top, sticky action bar ---
  const nav = $('[data-nav]'), top = $('.to-top'), bar = $('[data-action-bar]'), hero = $('[data-hero]'), ends = [...$$('[data-bar-hide]'), $$('footer').filter((f) => !f.closest('dialog, article, blockquote')).pop()].filter(Boolean);
  const onScroll = () => {
    const y = scrollY;
    if (nav) nav.classList.toggle('is-stuck', y > 20);
    if (top) top.classList.toggle('is-shown', y > 600 && y + innerHeight < document.documentElement.scrollHeight - 90);
    if (bar) {
      const pastHero = hero ? hero.getBoundingClientRect().bottom < 0 : y > 500;
      const atEnd = ends.some((el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
      bar.classList.toggle('is-shown', pastHero && !atEnd);
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (top) top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // --- Cookie notice (only if the element exists) ---
  const cookie = $('.cookie');
  if (cookie) {
    let saved = null; try { saved = localStorage.getItem('cookie-choice'); } catch {}
    cookie.hidden = !!saved;
    $$('[data-cookie]', cookie).forEach((b) => b.addEventListener('click', () => { try { localStorage.setItem('cookie-choice', b.dataset.cookie); } catch {} cookie.hidden = true; }));
  }
})();
