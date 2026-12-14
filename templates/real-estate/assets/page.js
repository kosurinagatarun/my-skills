/* Harbourline Homes: this site's behaviour. Runs on every page after ui.js,
   so every block checks that its elements exist. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const store = {
    get() { try { const v = JSON.parse(localStorage.getItem('hh-saved')); return Array.isArray(v) ? v : []; } catch { return []; } },
    set(v) { try { localStorage.setItem('hh-saved', JSON.stringify(v)); } catch { /* private mode */ } }
  };
  // Set a <select> from script and let the themed dropdown redraw itself
  const setSelect = (sel, value) => {
    if (!sel || ![...sel.options].some((o) => o.value === value)) return;
    sel.value = value; sel.dispatchEvent(new Event('change', { bubbles: true }));
  };

  // --- Property page: swap in the home named by ?id= (before reveal and hearts are set up) ---
  const prop = $('[data-property]');
  if (prop) {
    const id = params.get('id');
    const tpl = id && /^l\d+$/.test(id) ? $(`#prop-${id}`) : null;
    if (id && !tpl) { const m = $('[data-missing]'); if (m) m.hidden = false; }
    if (tpl) {
      const frag = tpl.content.cloneNode(true);
      $$('[data-slot]', frag).forEach((slot) => { const into = $(`[data-prop-slot="${slot.dataset.slot}"]`); if (into) into.replaceChildren(...slot.childNodes); });
      Object.assign(prop.dataset, { title: tpl.dataset.title, area: tpl.dataset.area, deal: tpl.dataset.deal });
      document.title = `${tpl.dataset.title} | Harbourline Homes`;
      const crumb = $('[data-crumb]'); if (crumb) crumb.textContent = tpl.dataset.title;
      const name = $('[data-enq-name]'); if (name) name.textContent = tpl.dataset.title;
      const field = $('[data-enq-field]'); if (field) { field.value = tpl.dataset.title; field.defaultValue = tpl.dataset.title; }
    }
    // every general "Book a viewing" button on this page is about this home
    $$('[data-modal-open="#book"]:not([data-book-area])').forEach((b) => {
      Object.assign(b.dataset, { bookArea: prop.dataset.area, bookIntent: prop.dataset.deal, bookRef: prop.dataset.title });
    });
    // gallery thumbnails
    document.addEventListener('click', (e) => {
      const shot = e.target.closest('[data-shot]'); if (!shot) return;
      const main = $('.gallery-main img'); if (!main) return;
      e.preventDefault();
      main.src = shot.href; main.alt = shot.dataset.alt;
      $$('[data-shot]').forEach((s) => s.setAttribute('aria-current', String(s === shot)));
    });
  }

  // --- Reveal on scroll ---
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.05, rootMargin: '0px 0px -4% 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));

    const co = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return; co.unobserve(e.target);
      if (calm) return;
      const end = parseFloat(e.target.dataset.count), suf = e.target.dataset.suffix || '', t0 = performance.now();
      const step = (t) => { const p = Math.max(0, Math.min((t - t0) / 1400, 1)); const v = end * (1 - Math.pow(1 - p, 3));
        e.target.textContent = (end % 1 ? v.toFixed(1) : Math.round(v).toLocaleString('en-IN')) + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }));
    $$('[data-count]').forEach((el) => co.observe(el));
  }

  // --- Rail arrows ---
  $$('[data-rail-prev],[data-rail-next]').forEach((b) => b.addEventListener('click', () => {
    const rail = $(b.dataset.railPrev || b.dataset.railNext); if (!rail) return;
    rail.scrollBy({ left: (b.dataset.railNext ? 1 : -1) * rail.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' });
  }));

  // --- Shared read-more modal and the booking form's pre-fill (capture: run before the pop-up opens) ---
  document.addEventListener('click', (e) => {
    const more = e.target.closest('[data-more]');
    if (more) {
      const src = $(more.dataset.more), body = $('#more [data-more-body]');
      if (src && body) body.replaceChildren(src.content.cloneNode(true));
    }
    const open = e.target.closest('[data-modal-open="#book"]');
    if (!open) return;
    const { bookArea, bookIntent, bookRef } = open.dataset;
    if (bookArea) setSelect($('#b-area'), bookArea);
    const radio = bookIntent && $(`#book input[name="intent"][value="${bookIntent}"]`); if (radio) radio.checked = true;
    const note = $('[data-book-note]'), field = $('#book input[name="property"]');
    if (note) { note.hidden = !bookRef; $('b', note).textContent = bookRef || ''; }
    if (field) field.value = bookRef || '';
  }, true);

  // --- Shortlist (heart buttons), kept in this browser ---
  const paintSaved = () => { const saved = store.get(); $$('[data-save]').forEach((b) => b.setAttribute('aria-pressed', String(saved.includes(b.dataset.save)))); };
  paintSaved();
  document.addEventListener('click', (e) => {
    const s = e.target.closest('[data-save]'); if (!s) return;
    const on = s.getAttribute('aria-pressed') !== 'true', id = s.dataset.save;
    store.set(on ? [...new Set([...store.get(), id])] : store.get().filter((x) => x !== id));
    $$(`[data-save="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', String(on)));
    if (window.toast) window.toast(on ? 'Saved to your shortlist on this device.' : 'Removed from your shortlist.');
    document.dispatchEvent(new Event('hh:saved'));
  });

  // --- Home search: send the choices to the listings page in the address (nothing personal) ---
  const search = $('[data-search]');
  if (search) search.addEventListener('submit', (e) => {
    e.preventDefault();
    const out = new URLSearchParams();
    ['area', 'kind', 'budget'].forEach((n) => { const v = search.elements[n]?.value; if (v && v !== 'any') out.set(n, v); });
    location.href = search.getAttribute('action') + (out.toString() ? `?${out}` : '');
  });

  // --- Listings: filters, sort, tags and the query string ---
  const form = $('[data-filters]'), list = $('[data-listings]');
  if (form && list) {
    const cards = $$('[data-listing]', list), sort = $('#sort'), box = $('[data-filter-box]');
    const wide = matchMedia('(min-width: 960px)');
    const syncBox = () => { if (box && wide.matches) box.open = true; };
    syncBox(); wide.addEventListener?.('change', syncBox);

    const lakh = (v) => (v >= 100000 ? `₹${+(v / 100000).toFixed(2)} L` : `₹${v.toLocaleString('en-IN')}`);
    const PRICE = { b: { unit: 1e7, deal: 'buy', fmt: (v) => `₹${v} Cr`, name: 'Sale' }, r: { unit: 1, deal: 'rent', fmt: lakh, name: 'Rent' } };
    const BUDGET = { 'buy-u5': ['buy', 'b', null, 5], 'buy-5-10': ['buy', 'b', 5, 10], 'buy-10p': ['buy', 'b', 10, null],
      'rent-u75': ['rent', 'r', null, 75000], 'rent-75-150': ['rent', 'r', 75000, 150000], 'rent-150p': ['rent', 'r', 150000, null] };
    const slider = (k) => [form.elements[`${k}min`], form.elements[`${k}max`]];
    const boxes = (name) => $$(`input[type="checkbox"][name="${name}"]`, form);
    const picked = (name) => boxes(name).filter((c) => c.checked).map((c) => c.value);
    const radio = (name) => $(`input[name="${name}"]:checked`, form)?.value || 'any';
    const setRadio = (name, v) => { const r = $$(`input[name="${name}"]`, form).find((x) => x.value === v); if (r) r.checked = true; };
    const isFull = (el, end) => +el.value === +el[end];

    // read the query string
    const fromUrl = () => {
      ['area', 'kind', 'f'].forEach((n) => { const want = params.getAll(n); boxes(n).forEach((c) => { c.checked = want.includes(c.value); }); });
      const budget = BUDGET[params.get('budget')];
      if (budget) { const [deal, k, lo, hi] = budget; setRadio('deal', deal); const [a, z] = slider(k); if (lo !== null) a.value = lo; if (hi !== null) z.value = hi; }
      if (params.has('deal')) setRadio('deal', params.get('deal'));
      if (params.has('beds')) setRadio('beds', params.get('beds'));
      ['b', 'r'].forEach((k) => { const [a, z] = slider(k); ['min', 'max'].forEach((end, i) => { const v = parseFloat(params.get(k + end)); if (Number.isFinite(v)) [a, z][i].value = v; }); if (+a.value > +z.value) z.value = a.value; });
      boxes('saved').forEach((c) => { c.checked = params.get('saved') === '1'; });
      if (sort && params.has('sort')) setSelect(sort, params.get('sort'));
    };

    const apply = (write = true) => {
      const deal = radio('deal'), beds = radio('beds'), areas = picked('area'), kinds = picked('kind'), feats = picked('f');
      const onlySaved = picked('saved').length > 0, saved = store.get(), tags = [], out = new URLSearchParams();
      areas.forEach((v) => { out.append('area', v); tags.push([v, 'area', v]); });
      kinds.forEach((v) => { out.append('kind', v); tags.push([v, 'kind', v]); });
      feats.forEach((v) => { out.append('f', v); const c = boxes('f').find((x) => x.value === v); tags.push([c.nextElementSibling.firstChild.textContent.trim(), 'f', v]); });
      if (deal !== 'any') { out.set('deal', deal); tags.push([deal === 'buy' ? 'To buy' : 'To rent', 'deal']); }
      if (beds !== 'any') { out.set('beds', beds); tags.push([`${beds}+ bedrooms`, 'beds']); }
      if (onlySaved) { out.set('saved', '1'); tags.push(['Saved only', 'saved']); }

      const range = {};
      Object.entries(PRICE).forEach(([k, p]) => {
        const group = $(`[data-price="${k}"]`, form), [a, z] = slider(k), off = deal !== 'any' && deal !== p.deal;
        group.hidden = off;
        const lo = +a.value, hi = +z.value, noLo = isFull(a, 'min'), noHi = isFull(z, 'max');
        const span = +a.max - +a.min;
        const fill = $('[data-fill]', group);
        fill.style.setProperty('--from', `${((lo - +a.min) / span) * 100}%`);
        fill.style.setProperty('--to', `${100 - ((hi - +a.min) / span) * 100}%`);
        const top = p.fmt(+z.max) + '+';
        const text = `${noLo ? '₹0' : p.fmt(lo)} to ${noHi ? top : p.fmt(hi)}`;
        $('[data-read]', group).textContent = text;
        a.setAttribute('aria-valuetext', p.fmt(lo)); z.setAttribute('aria-valuetext', noHi ? top : p.fmt(hi));
        a.style.zIndex = lo > +a.min + span / 2 ? '2' : '';   // keep the lower thumb reachable at the right end
        if (off || (noLo && noHi)) return;
        range[p.deal] = [noLo ? 0 : lo * p.unit, noHi ? Infinity : hi * p.unit];
        if (!noLo) out.set(`${k}min`, lo);
        if (!noHi) out.set(`${k}max`, hi);
        tags.push([`${p.name}: ${text}`, 'price', k]);
      });

      let n = 0;
      cards.forEach((c) => {
        const d = c.dataset, r = range[d.deal], have = d.features.split(' ');
        const ok = (deal === 'any' || d.deal === deal) && (!areas.length || areas.includes(d.area)) && (!kinds.length || kinds.includes(d.kind))
          && (beds === 'any' || +d.beds >= +beds) && feats.every((f) => have.includes(f))
          && (!r || (+d.price >= r[0] && +d.price <= r[1])) && (!onlySaved || saved.includes(d.id));
        c.hidden = !ok; if (ok) n += 1;
      });

      const order = sort?.value || 'new';
      const by = { new: (a, b) => a.dataset.order - b.dataset.order, low: (a, b) => a.dataset.price - b.dataset.price,
        high: (a, b) => b.dataset.price - a.dataset.price, big: (a, b) => b.dataset.sqft - a.dataset.sqft }[order];
      if (by) [...cards].sort(by).forEach((c) => list.append(c));
      if (order !== 'new') out.set('sort', order);

      const res = $('[data-results]'); if (res) res.textContent = tags.length ? `${n} of ${cards.length} homes match` : `Showing all ${cards.length} homes`;
      const none = $('[data-empty]'); if (none) none.hidden = n > 0;
      list.hidden = n === 0;
      const count = $('[data-filter-count]'); if (count) { count.hidden = !tags.length; count.textContent = tags.length; }
      const holder = $('[data-tags]');
      if (holder) holder.replaceChildren(...tags.map(([text, name, value]) => {
        const li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.dataset.drop = name; b.dataset.value = value || '';
        b.setAttribute('aria-label', `Remove filter: ${text}`);
        b.append(`${text} `); b.insertAdjacentHTML('beforeend', '<i class="ti ti-x" aria-hidden="true"></i>');
        li.append(b); return li;
      }));
      if (write) history.replaceState(null, '', out.toString() ? `?${out}` : location.pathname);
    };

    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('input', (e) => {
      if (e.target.type === 'range') {       // the two thumbs never cross
        const k = e.target.name[0], [a, z] = slider(k);
        if (+a.value > +z.value) { if (e.target === a) a.value = z.value; else z.value = a.value; }
      }
      apply();
    });
    form.addEventListener('change', () => apply());
    form.addEventListener('reset', () => setTimeout(() => apply()));
    sort?.addEventListener('change', () => apply());
    document.addEventListener('hh:saved', () => apply());
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-reset]')) { form.reset(); return; }
      const t = e.target.closest('[data-drop]'); if (!t) return;
      const { drop, value } = t.dataset;
      if (drop === 'deal' || drop === 'beds') setRadio(drop, 'any');
      else if (drop === 'price') { const [a, z] = slider(value); a.value = a.min; z.value = z.max; }
      else boxes(drop).forEach((c) => { if (drop === 'saved' || c.value === value) c.checked = false; });
      apply();
    });
    fromUrl(); apply(false);
  }

  // --- Agents: show who covers an area ---
  const who = $('[data-agent-filter]');
  if (who) who.addEventListener('change', () => {
    const area = $('input:checked', who)?.value || 'any';
    let n = 0;
    $$('[data-agent]').forEach((a) => { a.hidden = area !== 'any' && !a.dataset.areas.split('|').includes(area); if (!a.hidden) n += 1; });
    const out = $('[data-agent-count]'); if (out) out.textContent = `${n} agents shown`;
  });

  // --- Guides: topic filter (?topic=) ---
  const topics = $('[data-topics]');
  if (topics) {
    const show = () => {
      const t = $('input:checked', topics)?.value || 'any';
      let n = 0;
      $$('.gcard').forEach((c) => { c.hidden = t !== 'any' && c.dataset.topic !== t; if (!c.hidden) n += 1; });
      const out = $('[data-topic-count]'); if (out) out.textContent = `${n} guides shown`;
    };
    const want = $$('input', topics).find((r) => r.value === params.get('topic')); if (want) want.checked = true;
    topics.addEventListener('change', show); show();
  }

  // --- Guides: monthly instalment estimate ---
  const emi = $('[data-emi]');
  if (emi) {
    const inr = (v) => `₹${Math.round(v).toLocaleString('en-IN')}`;
    const put = (k, v) => { const el = $(`[data-out="${k}"]`, emi); if (el) el.textContent = v; };
    const calc = () => {
      const p = +$('#c-amount').value, rate = +$('#c-rate').value, years = +$('#c-years').value;
      const r = rate / 1200, n = years * 12, m = (p * r) / (1 - Math.pow(1 + r, -n));
      put('amount', p >= 1e7 ? `₹${+(p / 1e7).toFixed(2)} Cr` : `₹${+(p / 1e5).toFixed(0)} L`);
      put('rate', `${rate.toFixed(1)}%`); put('years', `${years} years`);
      put('emi', inr(m)); put('interest', inr(m * n - p)); put('total', inr(m * n));
    };
    emi.addEventListener('input', calc); calc();
  }

  // --- Contact: ?topic= picks the dropdown value ---
  if (params.has('topic')) setSelect($('#c-topic'), params.get('topic'));

  // --- Buying / Renting tabs: both panels are in the HTML; show one at a time ---
  $$('[data-tabs-root]').forEach((root) => {
    const on = $('[data-tab-target][aria-selected="true"]', root); if (!on) return;
    $$('[data-tab-panel]', root).forEach((p) => { p.hidden = p.dataset.tabPanel !== on.dataset.tabTarget; });
  });

  // --- Date fields cannot be in the past; footer year ---
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $$('[data-min-today]').forEach((el) => { el.min = today.toISOString().slice(0, 10); });
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
