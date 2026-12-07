/* BrightSmile: this site's behaviour. Runs on every page, after ui.js,
   so each block checks that its elements exist before using them. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const CLINIC_TZ = 'Asia/Kolkata';   // the clinic's own time zone: "today" and "open now" follow it
  const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

  // --- Reveal on scroll and count-up numbers (content stays visible without JS) ---
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));

    const co = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const end = parseFloat(e.target.dataset.count), suf = e.target.dataset.suffix || '', t0 = performance.now();
      const step = (t) => {
        const p = Math.max(0, Math.min((t - t0) / 1400, 1)), v = end * (1 - Math.pow(1 - p, 3));
        e.target.textContent = (end % 1 ? v.toFixed(1) : Math.round(v).toLocaleString('en-IN')) + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }));
    $$('[data-count]').forEach((el) => co.observe(el));
  }

  // --- Read more: copy the matching <template> into the shared pop-up BEFORE it opens (capture phase) ---
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-more]'); if (!t) return;
    const tpl = $(t.dataset.more), body = $('#more [data-more-body]');
    if (tpl && body) body.replaceChildren(tpl.content.cloneNode(true));
  }, true);

  // --- Pre-choose the concern: from the button that opened the pop-up, or from ?need= ---
  const choose = (sel, value) => {
    if (!sel || ![...sel.options].some((o) => o.value === value)) return;
    sel.value = value;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-need]');
    if (t) choose($('#book [data-concern]'), t.dataset.need);
  });
  const need = new URLSearchParams(location.search).get('need');
  if (need) $$('[data-concern]').forEach((sel) => choose(sel, need));

  // --- Clinic date and hour ---
  const now = (() => {
    try {
      const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
        timeZone: CLINIC_TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).formatToParts(new Date()).map((p) => [p.type, p.value]));
      const iso = `${parts.year}-${parts.month}-${parts.day}`;
      return { iso, dow: new Date(`${iso}T12:00:00Z`).getUTCDay(), hour: +parts.hour + parts.minute / 60 };
    } catch {
      const d = new Date(), pad = (n) => String(n).padStart(2, '0');
      return { iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, dow: d.getDay(), hour: d.getHours() + d.getMinutes() / 60 };
    }
  })();

  // Calendars: visits can only be requested from today; reviews are about the past
  $$('input[type="date"][data-future]').forEach((i) => { i.min = now.iso; });
  $$('input[type="date"][data-past]').forEach((i) => { i.max = now.iso; });

  const yr = $('#year'); if (yr) yr.textContent = now.iso.slice(0, 4);

  // --- Week strip: mark today, say whether the door is open ---
  $$('[data-dow]').forEach((el) => { if (+el.dataset.dow === now.dow) el.classList.add('is-today'); });
  const today = $('.week-strip li.is-today');
  if (today) {
    today.setAttribute('aria-current', 'date');
    const clock = (h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
    const open = +today.dataset.open, close = +today.dataset.close;
    const isOpen = now.hour >= open && now.hour < close;
    let line;
    if (isOpen) line = `Open now, until ${clock(close)}`;
    else if (now.hour < open) line = `Opens today at ${clock(open)}`;
    else {
      const next = $(`.week-strip li[data-dow="${(now.dow + 1) % 7}"]`);
      line = next ? `Closed for today. Opens ${next.dataset.dayName} at ${clock(+next.dataset.open)}` : 'Closed for today';
    }
    const status = $('[data-week-status] span');
    if (status) status.textContent = `${today.dataset.dayName}: ${line.charAt(0).toLowerCase()}${line.slice(1)}`;
    $$('[data-today-line]').forEach((el) => { el.textContent = line; });
    const sign = $('[data-sign-state]'); if (sign) sign.textContent = isOpen ? 'Open' : 'Closed';
  }

  // --- First-visit steps (home) ---
  const stepList = $('[data-steps-list]'), stepCap = $('[data-step-cap]');
  if (stepList) $$('button', stepList).forEach((b) => b.addEventListener('click', () => {
    $$('button', stepList).forEach((x) => { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); });
    b.classList.add('is-active'); b.setAttribute('aria-pressed', 'true');
    if (stepCap && b.dataset.cap) stepCap.textContent = b.dataset.cap;
  }));

  // --- On-page tabs: every panel is visible in the HTML, hide the inactive ones here ---
  $$('[data-tabs-root]').forEach((root) => {
    const on = $('[data-tab-target][aria-selected="true"]', root);
    if (on) $$('[data-tab-panel]', root).forEach((p) => { p.hidden = p.dataset.tabPanel !== on.dataset.tabTarget; });
  });

  // --- Filter chips (treatments, reviews) ---
  $$('[data-filter]').forEach((box) => {
    const list = $(box.dataset.filter); if (!list) return;
    const items = $$('[data-cat]', list), count = $('[data-filter-count]', list.parentElement);
    const noun = list.id === 'rv-all' ? 'reviews' : 'treatments';
    const apply = (value) => {
      let n = 0;
      items.forEach((it) => {
        it.hidden = value !== 'all' && it.dataset.cat !== value;
        if (!it.hidden) { n += 1; it.classList.add('is-in'); }
      });
      if (count) count.textContent = value === 'all' ? `Showing all ${n} ${noun}` : `Showing ${n} of ${items.length} ${noun}`;
    };
    box.addEventListener('change', (e) => apply(e.target.value));
    const checked = $('input:checked', box); if (checked) apply(checked.value);
    // a link to a hidden item (the symptom guide) brings the full list back first
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const target = items.find((it) => `#${it.id}` === a.getAttribute('href'));
      if (target && target.hidden) { const all = $('input[value="all"]', box); if (all) { all.checked = true; apply('all'); } }
    });
  });

  // --- Aligner self-check ---
  const self = $('[data-selfcheck]');
  if (self) {
    const bar = $('progress', self), out = $('[data-self-result]', self);
    const update = () => {
      const n = $$('input:checked', self).length;
      if (bar) bar.value = n;
      if (out) out.textContent = n === 0 ? 'Tick a few statements to see our suggestion.'
        : n < 3 ? 'Worth a chat. A consultation will show whether aligners or something simpler fits.'
          : 'Aligners could well suit you. Book a scan to see the planned movement.';
    };
    self.addEventListener('change', update); update();
  }

  // --- Aligner instalment guide ---
  const calc = $('[data-calc]');
  if (calc) {
    const kase = $('[data-calc-case]', calc), months = $('[data-calc-months]', calc), retain = $('[data-calc-retain]', calc);
    const monthly = $('[data-calc-monthly]', calc), total = $('[data-calc-total]', calc), count = $('[data-calc-n]', calc);
    if (kase && months && retain && monthly && total && count) {
      const update = () => {
        const m = Math.min(12, Math.max(3, Math.round(+months.value) || 6));
        const sum = +kase.value + (retain.checked ? 6000 : 0);
        monthly.textContent = rupees(sum / m); total.textContent = rupees(sum); count.textContent = m;
      };
      calc.addEventListener('change', update); calc.addEventListener('input', update); update();
    }
  }

  // --- Estimate builder (pricing) ---
  const est = $('[data-estimate]');
  if (est) {
    const lines = $('[data-est-lines]', est), total = $('[data-est-total]', est);
    const update = () => {
      if (!lines || !total) return;
      const rows = $$('input[data-price]:checked', est).map((i) => [i.dataset.item, +i.dataset.price]);
      $$('input[data-qty]', est).forEach((i) => {
        const q = Math.min(+i.max || 99, Math.max(0, Math.round(+i.value) || 0));
        if (q) rows.push([`${i.dataset.item} × ${q}`, q * +i.dataset.qty]);
      });
      lines.replaceChildren(...(rows.length ? rows : [['Nothing ticked yet', null]]).map(([name, price]) => {
        const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
        a.textContent = name; b.textContent = price === null ? '' : rupees(price); li.append(a, b); return li;
      }));
      total.textContent = rupees(rows.reduce((s, r) => s + r[1], 0));
    };
    est.addEventListener('change', update); est.addEventListener('input', update); update();
  }
})();
