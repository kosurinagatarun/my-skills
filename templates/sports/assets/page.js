/* page behaviour. Every block checks that its elements exist, so it is safe on all pages. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');
  const qs = new URLSearchParams(location.search);
  const fire = (el) => el && el.dispatchEvent(new Event('change', { bubbles: true }));
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nextDate = (weekday, time) => {
    const now = new Date(), d = new Date(now); d.setHours(0, 0, 0, 0);
    let add = (weekday - now.getDay() + 7) % 7;
    if (add === 0 && time) { const [h, m] = time.split(':').map(Number); if (now.getHours() * 60 + now.getMinutes() >= h * 60 + m) add = 7; }
    d.setDate(d.getDate() + add); return d;
  };

  // --- Read-more content: copy a <template> into the shared modal before it opens ---
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-more]'); if (!t) return;
    const tpl = $(t.dataset.more), body = $('#more [data-more-body]');
    if (tpl && body) body.replaceChildren(tpl.content.cloneNode(true));
  }, true);

  // --- Booking buttons can pre-fill the pop-up (data-prog, data-day) ---
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-modal-open="#book"]'); if (!t) return;
    const sel = $('#b-prog'), date = $('#b-date');
    if (sel && t.dataset.prog) { const i = [...sel.options].findIndex((o) => o.textContent.startsWith(t.dataset.prog)); if (i > 0) { sel.selectedIndex = i; fire(sel); } }
    if (date && t.dataset.day) { date.value = iso(nextDate(+t.dataset.day)); fire(date); }
  }, true);

  // --- Date fields cannot be in the past ---
  $$('input[type="date"]').forEach((d) => { d.min = iso(new Date()); });

  // --- Day tabs on the page: hide inactive panels once JS runs (all visible without it) ---
  $$('[data-tabs-root]').forEach((root) => {
    const sel = $('[data-tab-target][aria-selected="true"]', root);
    $$('[data-tab-panel]', root).forEach((p) => { p.hidden = !sel || p.dataset.tabPanel !== sel.dataset.tabTarget; });
  });

  // --- Programmes: filter by sport chips and age ---
  const pf = $('[data-prog-filter]');
  if (pf) {
    const cards = $$('.sheet'), chips = $$('[data-filter]', pf), age = $('select', pf), out = $('[data-count-out]', pf), empty = $('[data-empty]');
    let sport = 'all';
    const apply = () => {
      const a = age && age.value ? +age.value : null; let n = 0;
      cards.forEach((c) => { const ok = (sport === 'all' || c.dataset.sport.split(' ').includes(sport)) && (a === null || (a >= +c.dataset.lo && a <= +c.dataset.hi)); c.hidden = !ok; if (ok) n++; });
      if (out) out.textContent = n + (n === 1 ? ' group' : ' groups');
      if (empty) empty.hidden = n > 0;
    };
    chips.forEach((c) => c.addEventListener('click', () => { sport = c.dataset.filter; chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c))); apply(); }));
    if (age) age.addEventListener('change', apply);
    const reset = $('[data-reset]'); if (reset) reset.addEventListener('click', () => { sport = 'all'; chips.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.filter === 'all'))); if (age) { age.selectedIndex = 0; fire(age); } apply(); });
    if (qs.get('sport') && chips.some((c) => c.dataset.filter === qs.get('sport'))) sport = qs.get('sport');
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.filter === sport)));
    apply();
  }

  // --- Schedule: filter by sport, day, age, date and level ---
  const sf = $('[data-sched-filter]');
  if (sf) {
    const blocks = $$('[data-day-block]'), out = $('[data-count-out]', sf), empty = $('[data-empty]');
    const age = $('[name="age"]', sf), date = $('[name="date"]', sf), beg = $('[name="beg"]', sf);
    const val = (n) => ($(`[name="${n}"]:checked`, sf) || {}).value || 'all';
    const dayOfDate = (v) => { if (!v) return null; const w = new Date(v + 'T00:00:00').getDay(); return ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][w]; };
    const apply = () => {
      const sp = val('sport'), dy = val('day'), a = age.value ? +age.value : null, dd = dayOfDate(date.value); let n = 0;
      blocks.forEach((b) => {
        let c = 0;
        $$('.slot', b).forEach((s) => {
          const ok = (sp === 'all' || s.dataset.sport.split(' ').includes(sp)) && (a === null || (a >= +s.dataset.lo && a <= +s.dataset.hi)) && (!beg.checked || s.dataset.beg === '1');
          s.hidden = !ok; if (ok) c++;
        });
        const dayOk = (dy === 'all' || dy === b.dataset.dayBlock) && (!dd || dd === b.dataset.dayBlock);
        b.hidden = !dayOk || c === 0; if (!b.hidden) n += c;
        const cnt = $('[data-day-count]', b); if (cnt) cnt.textContent = c + (c === 1 ? ' session' : ' sessions');
      });
      out.textContent = n + (n === 1 ? ' session shown' : ' sessions shown'); empty.hidden = n > 0;
    };
    sf.addEventListener('change', apply); sf.addEventListener('input', apply);
    sf.addEventListener('reset', () => setTimeout(() => { fire(age); fire(date); apply(); }));
    $('[data-reset]').addEventListener('click', () => sf.reset());
    const q = qs.get('sport'), r = q && $(`[name="sport"][value="${q}"]`, sf); if (r) r.checked = true;
    const qa = qs.get('age'); if (qa && age) { const i = [...age.options].findIndex((o) => o.value === qa); if (i > 0) { age.selectedIndex = i; fire(age); } }
    apply();
  }

  // --- Footer scoreboard: put real dates on the fixtures and order them by next start ---
  const fx = $$('.fx');
  if (fx.length) {
    const list = fx[0].parentElement, mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    fx.forEach((r) => {
      const d = nextDate(+r.dataset.weekday, r.dataset.time); r._d = new Date(d.getTime() + (+r.dataset.time.split(':')[0] * 60 + +r.dataset.time.split(':')[1]) * 60000);
      $('[data-fx-num]', r).textContent = String(d.getDate()).padStart(2, '0'); $('[data-fx-sub]', r).textContent = day[d.getDay()] + ' ' + mon[d.getMonth()];
    });
    fx.sort((a, b) => a._d - b._d).forEach((r) => list.append(r));
  }

  // --- Fee calculator ---
  const calc = $('[data-calc]');
  if (calc) {
    const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN'), o = (k) => $(`[data-out="${k}"]`, calc);
    const run = () => {
      const price = +$('[name="plan"]', calc).value, kids = Math.max(1, Math.min(5, +$('[name="kids"]', calc).value || 1)), months = +($('[name="months"]:checked', calc) || { value: 3 }).value, reg = $('[name="reg"]', calc).checked;
      const monthly = price * (1 + 0.9 * (kids - 1)), save = price * 0.1 * (kids - 1), total = monthly * months + (reg ? 1000 * kids : 0);
      o('month').textContent = inr(monthly); o('save').textContent = inr(save); o('total').textContent = inr(total);
    };
    calc.addEventListener('change', run); calc.addEventListener('input', run); run();
  }

  // --- Contact form: pre-fill from ?group= ---
  const cp = $('#c-prog'), g = qs.get('group');
  if (cp && g) { const i = [...cp.options].findIndex((o) => o.textContent.startsWith(g)); if (i > 0) { cp.selectedIndex = i; fire(cp); } }

  // --- Count-up numbers, year ---
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return; co.unobserve(e.target);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const endv = parseFloat(e.target.dataset.count), suf = e.target.dataset.suffix || '', t0 = performance.now();
      const step = (t) => { const p = Math.min((t - t0) / 1400, 1), v = endv * (1 - Math.pow(1 - p, 3));
        e.target.textContent = (endv % 1 ? v.toFixed(1) : Math.round(v).toLocaleString()) + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }));
    $$('[data-count]').forEach((el) => co.observe(el));
  }
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
