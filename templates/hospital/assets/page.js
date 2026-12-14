/* CityCare: this site's behaviour. Runs on every page, so every block checks its elements exist. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');
  const store = (kind) => ({
    get(k) { try { return window[kind].getItem(k); } catch { return null; } },
    set(k, v) { try { window[kind].setItem(k, v); } catch {} },
  });
  const session = store('sessionStorage'), local = store('localStorage');
  const params = new URLSearchParams(location.search);
  const setValue = (el, value) => {
    if (!el || !value) return;
    if (el.tagName === 'SELECT' && ![...el.options].some((o) => o.value === value)) return;
    el.value = value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  // Reveal on scroll
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));

    // Count up: <b data-count="220" data-suffix="+">
    const co = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return; co.unobserve(e.target);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const end = parseFloat(e.target.dataset.count), suf = e.target.dataset.suffix || '', t0 = performance.now();
      const step = (t) => {
        const p = Math.max(0, Math.min((t - t0) / 1400, 1)), v = end * (1 - Math.pow(1 - p, 3));
        e.target.textContent = (end % 1 ? v.toFixed(1) : Math.round(v).toLocaleString()) + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }));
    $$('[data-count]').forEach((el) => co.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // Rail arrows
  $$('[data-rail-prev],[data-rail-next]').forEach((b) => b.addEventListener('click', () => {
    const rail = $(b.dataset.railPrev || b.dataset.railNext);
    if (rail) rail.scrollBy({ left: (b.dataset.railNext ? 1 : -1) * rail.clientWidth * 0.8, behavior: 'smooth' });
  }));

  // Read-more: copy a <template> into the shared modal before it opens (capture phase)
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-more]'); if (!t) return;
    const tpl = $(t.dataset.more), body = $('#more [data-more-body]');
    if (tpl && body) body.replaceChildren(tpl.content.cloneNode(true));
  }, true);

  // Pre-select the speciality (and the date searched for) in the booking pop-up
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-modal-open="#book"], [data-prefill-spec]'); if (!t) return;
    setValue($('#b-spec'), t.dataset.prefillSpec);
    setValue($('#b-date'), params.get('date'));
  }, true);

  // Announcement: stays closed on the next page too
  const announce = $('[data-announce]');
  if (announce) {
    if (session.get('announce-closed')) announce.hidden = true;
    $('[data-announce-close]', announce)?.addEventListener('click', () => { announce.hidden = true; session.set('announce-closed', '1'); });
  }

  // Nav: leaves the notch and floats as a pill after scrolling
  const nv = $('#nav');
  if (nv) { const f = () => nv.classList.toggle('is-float', scrollY > 180); addEventListener('scroll', f, { passive: true }); f(); }

  // Filter chips (specialities, health library)
  $$('[data-filter]').forEach((group) => {
    const grid = $(group.dataset.filter); if (!grid) return;
    group.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      $$('[data-cat]', group).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $$('[data-cat]', grid).forEach((item) => { item.hidden = b.dataset.cat !== 'all' && item.dataset.cat !== b.dataset.cat; item.classList.add('is-in'); });
    });
  });

  // Doctor directory: filters, and the values sent by the home page finder
  const filter = $('#doc-filter');
  if (filter) {
    const cards = $$('#doc-grid [data-doc]'), count = $('[data-doc-count]'), empty = $('[data-doc-empty]'), f = filter.elements;
    const apply = () => {
      const q = f.q.value.trim().toLowerCase(), spec = f.speciality.value, branch = f.branch.value, lang = f.language.value, video = f.video.checked;
      let shown = 0;
      cards.forEach((c) => {
        const ok = (!q || c.dataset.name.includes(q)) && (!spec || c.dataset.spec === spec)
          && (!branch || c.dataset.branches.split(' ').includes(branch)) && (!lang || c.dataset.langs.split(' ').includes(lang))
          && (!video || c.dataset.video === '1');
        c.hidden = !ok; if (ok) shown++;
      });
      if (count) {
        const date = params.get('date'), when = date && /^\d{4}-\d{2}-\d{2}$/.test(date)
          ? ` for ${new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}` : '';
        count.textContent = (shown === cards.length ? `Showing all ${shown} doctors` : `Showing ${shown} of ${cards.length} doctors`) + when;
      }
      if (empty) empty.hidden = shown !== 0;
    };
    filter.addEventListener('input', apply);
    filter.addEventListener('change', apply);
    filter.addEventListener('submit', (e) => e.preventDefault());
    filter.addEventListener('reset', () => setTimeout(apply));
    setValue(f.speciality, params.get('speciality'));
    if (params.get('visit') === 'video') f.video.checked = true;
    apply();
    // A link to one doctor must show that card even if a filter is on
    addEventListener('hashchange', () => {
      const card = cards.find((c) => `#${c.id}` === location.hash);
      if (card && card.hidden) { filter.reset(); setTimeout(() => card.scrollIntoView()); }
    });
    if (params.get('speciality')) $('#doctors')?.scrollIntoView();
  }

  // Locations: pick a branch (list or map pin) to highlight it in both
  const branches = $$('[data-branch]'), pins = $$('[data-pin]');
  const pick = (id) => {
    branches.forEach((b) => { const on = b.dataset.branch === id; b.classList.toggle('is-active', on); $('.branch-pick', b)?.setAttribute('aria-pressed', String(on)); });
    pins.forEach((p) => p.classList.toggle('is-active', p.dataset.pin === id));
  };
  branches.forEach((b) => $('.branch-pick', b)?.addEventListener('click', () => pick(b.dataset.branch)));
  pins.forEach((p) => p.addEventListener('click', () => pick(p.dataset.pin)));

  // Patient guide: packing checklist, kept on this device
  const boxes = $$('[data-check]');
  if (boxes.length) {
    const bar = $('[data-check-progress]'), text = $('[data-check-text]');
    const saved = (local.get('citycare-checklist') || '').split(',');
    const update = () => {
      const done = boxes.filter((b) => b.checked);
      if (bar) bar.value = done.length;
      if (text) text.textContent = `${done.length} of ${boxes.length} packed`;
      local.set('citycare-checklist', done.map((b) => b.dataset.check).join(','));
    };
    boxes.forEach((b) => { b.checked = saved.includes(b.dataset.check); b.addEventListener('change', update); });
    $('[data-check-clear]')?.addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); update(); });
    update();
  }

  // Patient guide: rough room estimate (sample prices)
  const est = $('#estimator');
  if (est) {
    const room = $('#es-room'), nights = $('#es-nights'), meals = $('#es-attendant'), total = $('[data-est-total]');
    const calc = () => {
      if (!room || !nights || !total) return;
      const n = Math.min(30, Math.max(1, Math.round(+nights.value) || 1));
      total.textContent = `₹${((+room.value + (meals?.checked ? 600 : 0)) * n).toLocaleString('en-IN')}`;
    };
    est.addEventListener('input', calc);
    est.addEventListener('change', calc);
    est.addEventListener('submit', (e) => e.preventDefault());
    calc();
  }

  // Contact page: accept a speciality or date in the address, and "Book another"
  setValue($('#c-spec'), params.get('speciality'));
  setValue($('#c-date'), params.get('date'));
  $$('[data-form-again]').forEach((b) => b.addEventListener('click', () => {
    const done = b.closest('[data-form-done]'), form = done?.parentElement.querySelector('form[data-form]');
    if (!form) return;
    form.reset(); form.hidden = false; done.hidden = true;
  }));

  // Links to a closed <details> (privacy, terms, cookies) open it
  const openHash = () => {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === 'DETAILS') el.open = true;
  };
  addEventListener('hashchange', openHash); openHash();

  // Date fields: no past dates (local time, not UTC)
  const now = new Date(), pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  $$('input[type="date"]').forEach((i) => { i.min = today; });

  // Opening hours: mark today's row (data-days lists weekday numbers, Sunday = 0)
  $$('.hours [data-days]').forEach((row) => { if (row.dataset.days.includes(String(now.getDay()))) row.classList.add('is-today'); });

  // Footer year
  $$('[data-year]').forEach((el) => { el.textContent = now.getFullYear(); });
})();
