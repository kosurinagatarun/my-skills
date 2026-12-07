/* IRONHOUSE page behaviour. Runs on every page after ui.js, so every block checks that
   its elements exist. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // --- Mega words: scale to exactly fill their column (CSS gives a fallback size without JS) ---
  const fit = () => $$('[data-fit]').forEach((el) => {
    const col = el.parentElement; el.style.fontSize = '100px';
    const w = el.getBoundingClientRect().width;
    if (w && col.clientWidth) el.style.fontSize = (100 * col.clientWidth / w * 0.995) + 'px';
  });
  fit(); addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // --- Reveal on scroll and count up (content stays visible without JS) ---
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));

    const co = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return; co.unobserve(e.target);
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

  // --- Programmes (home): pick a row, swap the photo ---
  $$('[data-prog]').forEach((list) => {
    const img = $(list.dataset.prog), pin = $('#prog-pin');
    $$('.prog-head', list).forEach((b) => b.addEventListener('click', () => {
      $$('.prog', list).forEach((r) => r.classList.toggle('is-active', r === b.closest('.prog')));
      $$('.prog-head', list).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (img && b.dataset.img) { img.src = b.dataset.img; img.alt = b.dataset.alt || ''; }
      if (pin) pin.textContent = b.dataset.pin || '';
    }));
  });

  // --- Read-more modal: copy the item's <template> into the shared modal before it opens ---
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-more]'); if (!t) return;
    const body = $('#more [data-more-body]'), tpl = $(t.dataset.more);
    if (!body || !tpl) return;
    body.replaceChildren(tpl.content.cloneNode(true));
    const h = $('h2', body); if (h) h.id = 'more-title';
  }, true);

  // --- Gallery lightbox ---
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-photo]'); if (!t) return;
    const img = $('#photo-img'), cap = $('#photo-cap'); if (!img) return;
    img.src = t.dataset.photo; img.alt = t.dataset.alt || '';
    if (cap) cap.textContent = t.dataset.alt || '';
  }, true);

  // --- Pre-select the class in the booking form from any button carrying data-class ---
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-class]'); if (!t) return;
    const s = $('#b-prog'); if (!s) return;
    const i = [...s.options].findIndex((o) => o.textContent.trim() === t.dataset.class);
    if (i > -1) { s.selectedIndex = i; s.dispatchEvent(new Event('change', { bubbles: true })); }
  }, true);

  // --- Rail arrows ---
  $$('[data-rail-prev],[data-rail-next]').forEach((b) => b.addEventListener('click', () => {
    const rail = $(b.dataset.railPrev || b.dataset.railNext); if (!rail) return;
    rail.scrollBy({ left: (b.dataset.railNext ? 1 : -1) * rail.clientWidth * 0.8, behavior: 'smooth' });
  }));

  // --- Visit dates cannot be in the past ---
  const now = new Date(), two = (n) => String(n).padStart(2, '0');
  $$('input[data-future]').forEach((i) => { i.min = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`; });

  // --- Highlight today in hour tables, day boards and the timetable ---
  $$(`[data-weekday="${now.getDay()}"]`).forEach((el) => el.classList.add('is-today'));

  // --- Timetable filters: day, class, beginner friendly (?class=Spin%20Ride preselects) ---
  const filters = $('[data-filters]');
  if (filters) {
    const sel = $('select[name="class"]', filters), easy = $('input[name="easy"]', filters);
    const count = $('[data-filter-count]'), empty = $('[data-tt-empty]');
    const apply = () => {
      const day = ($('input[name="day"]:checked', filters) || {}).value || 'all';
      let total = 0;
      $$('.tt-day').forEach((d) => {
        let shown = 0;
        $$('.tt-row', d).forEach((r) => {
          const ok = (day === 'all' || d.dataset.day === day) && (!sel || sel.value === 'all' || r.dataset.kind === sel.value) && (!easy || !easy.checked || r.dataset.easy === '1');
          r.hidden = !ok; if (ok) shown++;
        });
        d.hidden = !shown; total += shown;
      });
      if (count) count.textContent = total;
      if (empty) empty.hidden = total > 0;
    };
    filters.addEventListener('change', apply);
    const reset = $('[data-filter-reset]');
    if (reset) reset.addEventListener('click', () => {
      filters.reset();
      if (sel) { sel.value = 'all'; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      apply();
    });
    const wanted = new URLSearchParams(location.search).get('class');
    if (wanted && sel && [...sel.options].some((o) => o.value === wanted)) {
      sel.value = wanted; sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    apply();
  }

  // --- Gallery area filter ---
  const zones = $('[data-zones]');
  if (zones) {
    zones.addEventListener('change', (e) => {
      const z = e.target.value, wall = $('.wall'); if (!wall) return;
      wall.classList.toggle('is-filtered', z !== 'all');
      $$('[data-zone]', wall).forEach((a) => { a.hidden = z !== 'all' && a.dataset.zone !== z; });
    });
  }

  // --- Membership estimator ---
  const est = $('[data-estimator]');
  if (est) {
    const total = $('[data-est-total]', est), note = $('[data-est-note]', est), pt = $('input[name="pt"]', est);
    const calc = () => {
      const plan = $('input[name="plan"]:checked', est); if (!plan || !total) return;
      const q = $('input[name="quarterly"]', est).checked;
      const base = +plan.value.split(',')[q ? 1 : 0];
      const extra = Math.max(0, Math.min(12, parseInt(pt && pt.value, 10) || 0)) * 1800;
      total.textContent = '₹' + (base + extra).toLocaleString('en-IN');
      if (note) note.textContent = q ? `Plan billed quarterly: ₹${(base * 3).toLocaleString('en-IN')} every three months. No joining fee.` : 'Billed monthly. No joining fee.';
    };
    est.addEventListener('change', calc); est.addEventListener('input', calc);
    calc();
  }

  // --- Open the matching <details> when a link points at it (privacy, terms) ---
  const openHash = () => {
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === 'DETAILS') el.open = true;
  };
  openHash(); addEventListener('hashchange', openHash);

  // --- Footer year ---
  $$('[data-year]').forEach((y) => { y.textContent = new Date().getFullYear(); });
})();
