/* Greenfield site behaviour. Runs on every page after ui.js, so every block checks
   that its elements exist. Without JavaScript all content stays visible. */
(() => {
  // Dates to update each admissions year
  const DEADLINE = new Date(2027, 0, 31);      // applications close
  const CUTOFF_YEAR = 2027;                    // age is counted on 31 May of this year

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = new Date(); today.setHours(0, 0, 0, 0);

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));
  }

  // Rail arrows
  $$('[data-rail-prev],[data-rail-next]').forEach((b) => b.addEventListener('click', () => {
    const rail = $(b.dataset.railPrev || b.dataset.railNext);
    if (rail) rail.scrollBy({ left: (b.dataset.railNext ? 1 : -1) * rail.clientWidth * 0.8, behavior: 'smooth' });
  }));

  // Shared read-more pop-up: copy the item's <template> into #more before it opens
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-more]'); if (!t) return;
    const tpl = $(t.dataset.more), body = $('#more [data-more-body]');
    if (tpl && body) body.replaceChildren(tpl.content.cloneNode(true));
  }, true);   // capture phase, so it runs before the pop-up opens

  // Tabs on the page: hide inactive panels, arrow keys move between tabs
  $$('[data-tabs-root]').forEach((root) => {
    const tabs = $$('[data-tab-target]', root);
    if (!tabs.length) return;
    const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    $$('[data-tab-panel]', root).forEach((p) => { p.hidden = p.dataset.tabPanel !== current.dataset.tabTarget; });
    tabs.forEach((t, i) => t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); next.click();
    }));
  });

  // A link such as academics.html#stage-mid opens that tab
  const openFromHash = () => {
    const root = $('[data-hash-tabs]'), id = location.hash.slice(1);
    if (!root || !id) return;
    const panel = $$('[data-tab-panel]', root).find((p) => p.id === id);
    if (!panel) return;
    const tab = $$('[data-tab-target]', root).find((t) => t.dataset.tabTarget === panel.dataset.tabPanel);
    if (tab) { tab.click(); root.scrollIntoView(); }
  };
  addEventListener('hashchange', openFromHash); openFromHash();

  // Filter chips (clubs, facilities, news, events)
  $$('[data-filter-root]').forEach((root) => {
    const apply = () => {
      const value = $('.filter-chips input:checked', root)?.value || 'all';
      root.toggleAttribute('data-filtered', value !== 'all');
      $$('[data-cat]', root).forEach((el) => { el.hidden = value !== 'all' && el.dataset.cat !== value; });
    };
    root.addEventListener('change', (e) => { if (e.target.closest('.filter-chips')) apply(); });
    apply();
  });

  // Closable announcement, remembered while the browser tab is open
  const announce = $('.announce'), closeBtn = $('[data-announce-close]');
  if (announce && closeBtn) {
    try { if (sessionStorage.getItem('gf-announce') === 'closed') announce.hidden = true; } catch {}
    closeBtn.addEventListener('click', () => { announce.hidden = true; try { sessionStorage.setItem('gf-announce', 'closed'); } catch {} });
  }

  // Footer year
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Bell strip: mark the next bell on a school day
  const bellNote = $('[data-next-bell]'), bells = $$('[data-bell]');
  if (bellNote && bells.length) {
    const now = new Date(), day = now.getDay(), hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const next = day >= 1 && day <= 5 ? bells.find((b) => b.dataset.bell > hm) : null;
    if (next) {
      next.classList.add('is-next');
      bellNote.textContent = `Next bell: ${next.dataset.name}, ${$('time', next).textContent}`;
    } else {
      bellNote.textContent = day >= 1 && day <= 4 ? 'School is out. Back at 7:45 tomorrow' : 'School is out. Back Monday, 7:45';
    }
  }

  // Calendar helpers. ui.js rebuilds the calendar's contents on every month change,
  // so these watch for the rebuild and decorate it again.
  const decorate = (input, fn) => {
    const wrap = input.closest('.datepicker'); if (!wrap) return;
    const cal = $('.cal', wrap); if (!cal) return;
    new MutationObserver(() => fn(cal)).observe(cal, { childList: true });
    return { wrap, cal };
  };

  // Campus tours run on Saturdays only
  $$('input[data-saturdays]').forEach((input) => {
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    if (!input.min || input.min < iso(tomorrow)) input.min = iso(tomorrow);
    const made = decorate(input, (cal) => {
      $$('[data-day]', cal).forEach((b) => {
        if (new Date(`${b.dataset.day}T00:00:00`).getDay() !== 6) b.setAttribute('aria-disabled', 'true');
      });
      const t = $('[data-today]', cal); if (t) t.hidden = true;
    });
    if (!made) return;
    made.wrap.setAttribute('data-sat', '');
    // aria-disabled keeps keyboard movement working; stop the choice here
    made.cal.addEventListener('click', (e) => {
      if (e.target.closest('[aria-disabled="true"]')) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  });

  // Date of birth: suggest the right year from the grade, jump by years, show the age
  const dob = $('input[data-dob]');
  if (dob) {
    const grade = $('select[data-grade]'), hint = $('[data-age-hint]');
    const ageFor = (name) => {
      if (name === 'Nursery') return 3;
      if (name === 'Junior KG') return 4;
      if (name === 'Senior KG') return 5;
      const n = /Grade (\d+)/.exec(name || '');
      return n ? 5 + +n[1] : null;
    };
    const clamp = (v) => (v < dob.min ? dob.min : v > dob.max ? dob.max : v);
    // move the calendar to a month by pressing its own previous / next buttons
    const goTo = (cal, target) => {
      const first = $('[data-day]', cal); if (!first) return;
      const [y, m] = first.dataset.day.split('-').map(Number), [ty, tm] = clamp(target).split('-').map(Number);
      const steps = (ty - y) * 12 + (tm - m);
      for (let i = 0; i < Math.abs(steps); i++) $(`[data-step="${Math.sign(steps)}"]`, cal)?.click();
    };
    const made = decorate(dob, (cal) => {
      const head = $('.cal-head', cal), first = $('[data-day]', cal);
      if (!head || !first || $('.cal-years', cal)) return;
      const [y, m] = first.dataset.day.split('-').map(Number);
      const row = document.createElement('div'); row.className = 'cal-years';
      [[-1, 'Year earlier'], [1, 'Year later']].forEach(([d, text]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = text;
        const target = `${y + d}-${pad(m)}-01`;
        b.disabled = target.slice(0, 4) < dob.min.slice(0, 4) || target.slice(0, 4) > dob.max.slice(0, 4);
        b.addEventListener('click', () => goTo(cal, target));
        row.append(b);
      });
      head.after(row);
    });
    if (made) {
      $('.date-btn', made.wrap).addEventListener('click', () => {
        if (!made.wrap.classList.contains('is-open')) return;
        const age = ageFor(grade?.value) || 6;
        goTo(made.cal, dob.value || `${CUTOFF_YEAR - 1 - age}-09-01`);
      });
    }
    const showAge = () => {
      if (!hint) return;
      const wanted = ageFor(grade?.value);
      $$('.age-grid li').forEach((li) => li.classList.toggle('is-on', !!wanted && li.querySelector('b').textContent === (grade.value || '').replace(/ (Science|Commerce|Humanities)$/, '')));
      if (!dob.value) { hint.textContent = `Age is counted on 31 May ${CUTOFF_YEAR}.`; return; }
      const born = new Date(`${dob.value}T00:00:00`);
      let age = CUTOFF_YEAR - born.getFullYear();
      if (born.getMonth() > 4) age -= 1;
      hint.textContent = `Age on 31 May ${CUTOFF_YEAR}: ${age} years.` + (wanted ? (age === wanted ? ` Right for ${grade.value}.` : ` ${grade.value} is usually age ${wanted}; we will talk it through.`) : '');
    };
    dob.addEventListener('change', showAge); grade?.addEventListener('change', showAge);
    dob.form?.addEventListener('reset', () => setTimeout(showAge));
  }

  // Countdown to the closing date
  const count = $('[data-countdown]'), unit = $('[data-countdown-unit]');
  if (count && unit) {
    const days = Math.round((DEADLINE - today) / 864e5);
    if (days > 0) { count.textContent = days; unit.textContent = days === 1 ? 'day, on 31 January' : 'days, on 31 January'; }
    else if (days === 0) { count.textContent = 'Today'; unit.textContent = 'is the last day'; }
    else { count.textContent = 'Closed'; unit.textContent = 'ask about spare seats'; }
  }

  // Documents checklist, kept on this device
  const docs = $$('input[data-doc]');
  if (docs.length) {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem('gf-docs')) || []; } catch {}
    const update = () => {
      const ticked = docs.filter((d) => d.checked).map((d) => d.dataset.doc);
      const n = $('[data-doc-count]'), bar = $('[data-doc-progress]');
      if (n) n.textContent = ticked.length;
      if (bar) bar.value = ticked.length;
      return ticked;
    };
    docs.forEach((d) => {
      d.checked = Array.isArray(saved) && saved.includes(d.dataset.doc);
      d.addEventListener('change', () => { const t = update(); try { localStorage.setItem('gf-docs', JSON.stringify(t)); } catch {} });
    });
    update();
  }

  // Fee estimator (sample figures: keep in step with the table on fees.html)
  const est = $('[data-estimator]');
  if (est) {
    const stage = $('[data-est="stage"]', est), kids = $('[data-est="kids"]', est);
    const money = (n) => `₹${n.toLocaleString('en-IN')}`;
    const run = () => {
      if (!stage || !kids) return;
      const n = Math.min(3, Math.max(1, Math.round(+kids.value) || 1)), each = +stage.value;
      const tuition = each * n;
      const discount = Math.round(each * [0, 0, 0.1, 0.25][n]);   // 10% second child, 15% third
      const bus = +($('input[name="es-bus"]:checked', est)?.value || 0);
      const lunch = $('input[name="es-lunch"]', est)?.checked ? 24000 : 0;
      const extras = (bus + lunch) * n, books = 9000 * n;
      const admission = $('input[name="es-first"]', est)?.checked ? 40000 * n : 0;
      const values = { tuition, discount, extras, books, admission, total: tuition - discount + extras + books + admission };
      Object.entries(values).forEach(([k, v]) => {
        const el = $(`[data-out="${k}"]`, est);
        if (el) el.textContent = (k === 'discount' && v ? '- ' : '') + money(v);
      });
    };
    est.addEventListener('change', run); est.addEventListener('input', run);
    const wanted = new URLSearchParams(location.search).get('stage');
    const option = stage && [...stage.options].find((o) => o.dataset.key === wanted);
    if (option) { stage.value = option.value; stage.dispatchEvent(new Event('change', { bubbles: true })); }
    run();
  }

  // Bus route finder
  const area = $('[data-bus-area]'), result = $('[data-bus-result] span');
  if (area && result) {
    area.addEventListener('change', () => {
      $$('.bus-table [data-area]').forEach((row) => {
        const on = row.dataset.area === area.value;
        row.classList.toggle('is-on', on);
        if (on) {
          const [route, pickup, drop] = $$('td', row).map((td) => td.textContent);
          result.textContent = `${row.dataset.area}: ${route}, pickup ${pickup}, home by ${drop}.`;
        }
      });
    });
  }
})();
