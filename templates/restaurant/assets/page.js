/* Tamarind House: page behaviour. Runs on every page after ui.js, so each block
   checks that its elements exist. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // --- Reveal on scroll (elements marked data-reveal; the "js" class is set in <head>) ---
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // --- Set a themed dropdown from code ---
  const pick = (sel, test) => {
    if (!sel) return;
    const i = [...sel.options].findIndex(test);
    if (i > -1) { sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); }
  };
  const pickRoom = (key) => pick($('[data-room-select]'), (o) => o.dataset.key === key);

  // Capture phase, so the content is in place before ui.js opens the modal
  document.addEventListener('click', (e) => {
    // Read more: copy the item's <template> into the shared modal
    const more = e.target.closest('[data-more]');
    if (more) {
      const tpl = $(more.dataset.more), body = $('#more [data-more-body]');
      if (tpl && body) body.replaceChildren(tpl.content.cloneNode(true));
    }
    // Gallery: show the tapped photo in the wide modal
    const zoom = e.target.closest('[data-zoom]');
    if (zoom) {
      const img = $('[data-light-img]'), cap = $('[data-light-cap]');
      if (img) { img.src = zoom.dataset.zoom; img.alt = zoom.dataset.alt || ''; }
      if (cap) cap.textContent = zoom.dataset.caption || '';
    }
    // Buttons with data-occasion pre-select the occasion in the reservation pop-up
    const occ = e.target.closest('[data-occasion]');
    if (occ) pick($('[data-occasion-select]'), (o) => o.textContent === occ.dataset.occasion);
    // "Enquire for this room" pre-selects the room (the link still scrolls to the form)
    const room = e.target.closest('[data-room]');
    if (room) pickRoom(room.dataset.room);
  }, true);

  const params = new URLSearchParams(location.search);
  if (params.has('room')) pickRoom(params.get('room'));

  // --- Dates: never in the past; table bookings open 30 days ahead; footer year ---
  const now = new Date();
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $$('[data-min-today]').forEach((el) => { el.min = iso(now); });
  $$('[data-max-days]').forEach((el) => { el.max = iso(new Date(now.getTime() + el.dataset.maxDays * 864e5)); });
  $$('[data-year]').forEach((el) => { el.textContent = now.getFullYear(); });

  // --- Booking rules: closed Mondays, brunch at the weekend only ---
  const flag = (el, message) => {
    const field = el.closest('.field'), error = field && $('.error', field);
    el.setCustomValidity(message);
    if (!error) return;
    error.dataset.usual ||= error.textContent;
    error.textContent = message || error.dataset.usual;
    setTimeout(() => field.classList.toggle('is-invalid', !!message));   // after ui.js clears the state
  };
  $$('form[data-booking]').forEach((form) => {
    const date = $('input[name="date"]', form), time = $('select[name="time"]', form);
    if (!date || !time) return;
    const check = () => {
      const day = date.value ? new Date(`${date.value}T00:00:00`).getDay() : -1;
      flag(date, day === 1 ? 'We are closed on Mondays. Please pick another day.' : '');
      flag(time, time.value.startsWith('Brunch') && day > 0 && day < 6 ? 'Brunch is Saturday and Sunday only.' : '');
    };
    date.addEventListener('change', check);
    time.addEventListener('change', check);
    form.addEventListener('reset', () => setTimeout(check));
  });

  // --- Open tonight ---------------------------------------------------------------
  // HOURS: change these to the real ones (minutes after midnight, India time).
  const HOURS = { closedDay: 1, brunchDays: [6, 0], brunch: [11 * 60, 15 * 60], dinner: [18 * 60 + 30, 23 * 60 + 30], barLate: 30 };
  const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const venueTime = () => {
    try {
      const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
      return { day: NAMES.indexOf(parts.weekday), mins: Number(parts.hour) * 60 + Number(parts.minute) };
    } catch {
      return { day: now.getDay(), mins: now.getHours() * 60 + now.getMinutes() };
    }
  };
  const tonight = ({ day, mins }) => {
    const closed = day === HOURS.closedDay, weekend = HOURS.brunchDays.includes(day), yesterday = (day + 6) % 7;
    const out = {
      day: `${NAMES[day]} in Indiranagar`, open: true,
      brunch: weekend ? '11 am to 3 pm' : 'Sat and Sun',
      dinner: closed ? 'Closed' : '6:30 to 11:30 pm',
      bar: closed ? 'Closed' : 'Till 12:30 am',
    };
    if (mins < HOURS.barLate && yesterday !== HOURS.closedDay) {
      return { ...out, head: 'Bar open now', sub: 'Last pour at 12:30 am. Come quickly.' };
    }
    if (closed) {
      return { ...out, open: false, head: 'Closed tonight', sub: 'We rest on Mondays. Dinner is back tomorrow from 6:30 pm.' };
    }
    if (weekend && mins >= HOURS.brunch[0] && mins < HOURS.brunch[1]) {
      return { ...out, head: 'Brunch is on', sub: 'Until 3 pm. Dinner starts again at 6:30 pm.' };
    }
    if (mins < HOURS.dinner[0]) {
      return { ...out, head: 'Open tonight', sub: weekend && mins < HOURS.brunch[0] ? 'Brunch from 11 am, then dinner from 6:30 pm.' : 'Dinner from 6:30 pm. Last food orders by 11 pm.' };
    }
    if (mins < HOURS.dinner[1]) {
      return { ...out, head: 'Serving now', sub: 'Kitchen till 11:30 pm, bar till 12:30 am.' };
    }
    return { ...out, head: 'Bar open now', sub: 'The kitchen has closed. The bar pours till 12:30 am.' };
  };
  const blocks = $$('[data-tonight]');
  if (blocks.length) {
    const clock = venueTime(), state = tonight(clock);
    blocks.forEach((block) => {
      ['day', 'head', 'sub', 'brunch', 'dinner', 'bar'].forEach((key) => {
        const el = $(`[data-tonight-${key}]`, block);
        if (el) el.textContent = state[key];
      });
      block.classList.toggle('is-closed', !state.open);
    });
    const row = $(`[data-weekday="${clock.day}"]`);
    if (row) row.classList.add('is-today');
  }

  // --- Menu: course tabs from ?course=, vegetarian and mild filters ---
  const menu = $('[data-menu]');
  if (menu) {
    const tabs = $$('[data-tab-target]', menu), count = $('[data-menu-count]', menu);
    const veg = $('[data-filter="veg"]', menu), mild = $('[data-filter="mild"]', menu);
    const apply = () => {
      $$('.menu-item', menu).forEach((item) => {
        item.hidden = (veg && veg.checked && item.dataset.kind !== 'veg') || (mild && mild.checked && item.dataset.heat !== '0');
      });
      const panel = $$('[data-tab-panel]', menu).find((p) => !p.hidden);
      if (panel && count) {
        const all = $$('.menu-item', panel), shown = all.filter((i) => !i.hidden).length;
        count.textContent = `Showing ${shown} of ${all.length}`;
      }
    };
    // Without JavaScript every course stays visible; with it, one course at a time
    const wanted = tabs.find((t) => t.dataset.tabTarget === params.get('course')) || tabs[0];
    if (wanted) wanted.click();
    menu.addEventListener('change', apply);
    tabs.forEach((t) => t.addEventListener('click', () => setTimeout(apply)));
    apply();
    if (params.has('course')) menu.scrollIntoView();
  }

  // --- Gallery filter chips ---
  const filter = $('[data-gallery-filter]');
  if (filter) {
    const apply = () => {
      const on = $('input:checked', filter), value = on ? on.value : 'all';
      $$('.shot').forEach((s) => { s.hidden = value !== 'all' && s.dataset.cat !== value; });
    };
    filter.addEventListener('change', apply);
    apply();
  }
})();
