/* Page extras. Runs on every page: every block checks its elements exist first. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Reveal on scroll. Mark elements with data-reveal; stagger with style="--i:1".
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-in'));

  // Interactive list: <div class="steps" data-steps="#img"> buttons with data-img (+ data-alt)
  $$('[data-steps]').forEach((list) => {
    const img = $(list.dataset.steps);
    $$('button', list).forEach((btn) => btn.addEventListener('click', () => {
      $$('button', list).forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('is-active'); btn.setAttribute('aria-pressed', 'true');
      if (img && btn.dataset.img) { img.src = btn.dataset.img; if (btn.dataset.alt) img.alt = btn.dataset.alt; }
    }));
  });

  // Condition filter chips
  const count = $('[data-filter-count]');
  const filter = (name) => {
    let n = 0;
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === name)));
    $$('[data-cat]').forEach((t) => { t.hidden = name !== 'all' && t.dataset.cat !== name; if (!t.hidden) n += 1; });
    if (count) count.textContent = name === 'all' ? `Showing all ${n}` : `Showing ${n}`;
  };
  $$('[data-filter]').forEach((btn) => btn.addEventListener('click', () => filter(btn.dataset.filter)));
  // A jump link to a filtered-out condition shows everything again
  if (count) addEventListener('hashchange', () => {
    const el = document.getElementById(location.hash.slice(1));
    if (el && el.hidden && el.dataset.cat) { filter('all'); el.scrollIntoView(); }
  });

  // Read-more: copy the named <template> into the shared modal before it opens (capture phase)
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-more]'); if (!t) return;
    const tpl = $(t.dataset.more), body = $('#more [data-more-body]');
    if (tpl && body) body.replaceChildren(tpl.content.cloneNode(true));
  }, true);

  // "Book" buttons on a condition preselect that concern in the pop-up (nothing goes in the address)
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-concern]'), sel = $('#book [data-concern-field]');
    if (!t || !sel) return;
    sel.value = t.dataset.concern;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }, true);

  // Gallery: fill the viewer before it opens (capture phase)
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-photo]'); if (!t) return;
    const img = $('#photo [data-photo-img]'), cap = $('#photo [data-photo-cap]');
    if (img) { img.src = t.dataset.photo; img.alt = t.dataset.cap || ''; }
    if (cap) cap.textContent = t.dataset.cap || '';
  }, true);

  // Test explorer: show only the selected panel (all stay visible without JavaScript)
  const firstTab = $('[data-tabs] [data-tab-target][aria-selected="true"]');
  if (firstTab) $$('[data-tabs] [data-tab-panel]').forEach((p) => { p.hidden = p.dataset.tabPanel !== firstTab.dataset.tabTarget; });

  // Visit bag checklist, remembered on this device
  const bag = $$('input[data-bring]');
  if (bag.length) {
    const KEY = 'dr-visit-bag', out = $('[data-bring-count]');
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
    const tally = () => { if (out) out.textContent = `${bag.filter((b) => b.checked).length} of ${bag.length} packed`; };
    bag.forEach((b) => {
      b.checked = Array.isArray(saved) && saved.includes(b.dataset.bring);
      b.addEventListener('change', () => {
        try { localStorage.setItem(KEY, JSON.stringify(bag.filter((x) => x.checked).map((x) => x.dataset.bring))); } catch {}
        tally();
      });
    });
    tally();
  }
  $$('[data-print]').forEach((b) => b.addEventListener('click', () => print()));

  // Fee estimate
  const est = $('[data-estimate]');
  if (est) {
    const total = $('[data-total]', est), hint = $('[data-pack-hint]', est), follow = $('[data-unit]', est);
    const sum = () => {
      const ticked = $$('input[data-price]:checked', est);
      let n = ticked.reduce((s, i) => s + Number(i.dataset.price), 0);
      if (follow) n += Math.max(0, Math.min(8, Number(follow.value) || 0)) * Number(follow.dataset.unit);
      if (total) total.textContent = `₹${n.toLocaleString('en-IN')}`;
      // consultation (1200) + echo (2000) + blood tests (1600) are all ticked
      if (hint) hint.hidden = !['1200', '2000', '1600'].every((p) => ticked.some((i) => i.dataset.price === p));
    };
    est.addEventListener('change', sum);
    est.addEventListener('input', sum);
    sum();
  }

  // Mark today in the hours tables
  const day = new Date().getDay();
  $$('.hours tr[data-weekday]').forEach((r) => { r.classList.toggle('is-today', Number(r.dataset.weekday) === day); });
  $$('[data-open-note]').forEach((el) => { el.textContent = day === 0 ? 'Closed today. Open again Monday, 9 am.' : 'Today: 9 am to 6 pm, by appointment.'; });

  // Dates can not be in the past (local date, not UTC); footer year
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  $$('input[type="date"]').forEach((i) => { i.min = today; });
  $$('[data-year]').forEach((el) => { el.textContent = now.getFullYear(); });
})();
