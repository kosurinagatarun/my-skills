/* Pocketly page behaviour. Runs on every page: each part checks its elements exist. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // keep the dialog heading in step with the tab (login / sign up)
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab-target], [data-tab]'); if (!b) return;
    setTimeout(() => $$('dialog[open]').forEach((d) => { const a = $('[data-tab-target][aria-selected="true"]', d), h = $('[data-tab-title]', d); if (a && h && a.dataset.title) h.textContent = a.dataset.title; }));
  });

  // --- Read-more: copy a <template> into the shared modal before it opens (capture phase) ---
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-more]'); if (!t) return;
    const src = $(t.dataset.more), body = $('#more [data-more-body]');
    if (src && body) body.replaceChildren(src.content.cloneNode(true));
  }, true);

  // --- Tabs on the page: all panels are in the HTML; hide the inactive ones here ---
  $$('[data-tabs-root]').filter((r) => !r.closest('dialog')).forEach((root) => {
    const on = $('[data-tab-target][aria-selected="true"]', root); if (!on) return;
    $$('[data-tab-panel]', root).forEach((p) => { p.hidden = p.dataset.tabPanel !== on.dataset.tabTarget; });
  });

  // --- Pricing: monthly / yearly toggle ---
  const bill = $('[data-billing]');
  if (bill) bill.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bill]'); if (!b) return;
    $$('[data-bill]', bill).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    const yearly = b.dataset.bill === 'yearly';
    $$('[data-price]').forEach((p) => { p.textContent = yearly ? p.dataset.y : p.dataset.m; });
    $$('[data-bill-note]').forEach((n) => { n.textContent = yearly ? n.dataset.y : n.dataset.m; });
  });

  // reads a number input and keeps it inside its min and max
  const num = (el) => Math.min(+el.max, Math.max(+el.min, Math.round(+el.value) || +el.min));
  const watch = (box, fn) => { ['input', 'change'].forEach((t) => box.addEventListener(t, fn)); fn(); };

  // --- Features: split calculator ---
  const split = $('[data-split]');
  if (split) watch(split, () => {
    const cents = num($('#sp-total', split)) * 100, n = num($('#sp-people', split));
    const mode = $('[name="mode"]:checked', split).value;
    const weights = Array.from({ length: n }, (_, i) => (i === 0 ? { equal: 1, double: 2, away: 0 }[mode] : 1));
    const sum = weights.reduce((a, b) => a + b, 0);
    const shares = weights.map((w) => Math.floor(cents * w / sum));
    let left = cents - shares.reduce((a, b) => a + b, 0);
    for (let i = 0; left > 0; i = (i + 1) % n) if (weights[i]) { shares[i]++; left--; }
    $$('.calc-rows li', split).forEach((li, i) => {
      li.hidden = i >= n;
      if (i < n) $('[data-owe]', li).textContent = '$' + (shares[i] / 100).toFixed(2);
    });
  });

  // --- Pricing: estimator (sample prices; change them here too) ---
  const est = $('[data-estimate]');
  if (est) watch(est, () => {
    const people = num($('#es-people', est)), groups = num($('#es-groups', est));
    const needs = $$('[data-need]', est).some((c) => c.checked);
    const y = $('[name="period"]:checked', est).value === 'y';
    const plus = y ? 3 : 4, house = y ? 7 : 9;
    let plan = 'Free', total = 0;
    if (needs || groups > 1) {
      const each = plus * people, home = house + plus * Math.max(0, people - 8);
      if (each <= home) { plan = people > 1 ? `Plus for ${people} people` : 'Plus'; total = each; }
      else { plan = people > 8 ? `Household + ${people - 8} Plus` : 'Household'; total = home; }
    }
    const money = (v) => '$' + (Number.isInteger(v) ? v : v.toFixed(2));
    $('[data-es-plan]', est).textContent = plan;
    $('[data-es-total]', est).textContent = total ? `${money(total)} a month` : '$0, free';
    $('[data-es-each]', est).textContent = !total ? 'One group, unlimited expenses' : `About ${money(total / people)} each${y ? ', billed yearly' : ''}`;
  });

  // --- Filters: feature list (chips) and help answers (chips + search) ---
  const box = $('[data-filter]') || $('#answers');
  if (box) {
    const items = $$('[data-in]', box), chips = $$('[data-cat]', box), out = $('[data-count-out]', box), empty = $('[data-empty]', box);
    const q = $('#q'), noun = box.id === 'answers' ? 'answer' : 'feature';
    let cat = 'all';
    const apply = () => {
      const words = (q ? q.value : '').toLowerCase().split(/\s+/).filter(Boolean);
      let n = 0;
      items.forEach((el) => {
        const text = el.textContent.toLowerCase();
        const show = (cat === 'all' || el.dataset.in === cat) && words.every((w) => text.includes(w));
        el.hidden = !show; if (show) n++;
      });
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === cat)));
      if (out) out.textContent = `${n} ${noun}${n === 1 ? '' : 's'}`;
      if (empty) empty.hidden = n > 0;
    };
    chips.forEach((c) => c.addEventListener('click', () => { cat = c.dataset.cat; apply(); }));
    if (q) {
      const jump = () => $('#answers')?.scrollIntoView();
      q.addEventListener('input', () => { cat = 'all'; apply(); });
      $('[data-finder]')?.addEventListener('submit', (e) => { e.preventDefault(); cat = 'all'; apply(); jump(); });
      $$('[data-suggest]').forEach((b) => b.addEventListener('click', () => { q.value = b.dataset.suggest; cat = 'all'; apply(); jump(); }));
      $$('[data-topic]').forEach((a) => a.addEventListener('click', () => { q.value = ''; cat = a.dataset.topic; apply(); }));
      const start = new URLSearchParams(location.search).get('q');
      if (start) { q.value = start; apply(); jump(); }
    }
  }

  // --- Search from other pages (404): carry the words to the help centre ---
  if (!$('#q')) $$('[data-finder]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    location.href = 'help.html?q=' + encodeURIComponent($('input', f).value.trim());
  }));

  // --- Open a <details> that is linked to directly (legal text on the help page) ---
  const openHash = () => { const el = location.hash && document.getElementById(location.hash.slice(1)); if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); } };
  addEventListener('hashchange', openHash); openHash();

  // --- Date limits: data-future starts today, data-past ends today ---
  const now = new Date(), today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $$('[data-future]').forEach((el) => { el.min = today; });
  $$('[data-past]').forEach((el) => { el.max = today; });

  // --- Inline forms: "write another" brings the empty form back ---
  $$('[data-again]').forEach((b) => b.addEventListener('click', () => {
    const done = b.closest('[data-form-done]'), form = $('form', done.parentElement); if (!form) return;
    form.reset(); form.hidden = false; done.hidden = true;
  }));

  // --- Buttons that need a real service behind them ---
  $$('[data-demo]').forEach((b) => b.addEventListener('click', () => window.toast?.(b.dataset.demo)));

  // --- Reveal on scroll (mark elements with data-reveal; stagger with style="--i:1") ---
  const reveals = $$('[data-reveal]'), counts = $$('[data-count]');
  if (!('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));

    // --- Count up (final value is already in the HTML) ---
    const co = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return; co.unobserve(e.target);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const endv = parseFloat(e.target.dataset.count), suf = e.target.dataset.suffix || '', t0 = performance.now();
      const step = (t) => { const p = Math.min((t - t0) / 1400, 1); const v = endv * (1 - Math.pow(1 - p, 3));
        e.target.textContent = (endv % 1 ? v.toFixed(1) : Math.round(v).toLocaleString()) + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }));
    counts.forEach((el) => co.observe(el));
  }

  // --- Footer year ---
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
