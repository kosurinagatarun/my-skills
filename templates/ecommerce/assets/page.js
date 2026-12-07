/* Carry: this site's behaviour (catalogue, cart, shop filters, product page, quick view).
   Loaded on every page after ui.js, so every block checks its elements exist. */

// Reveal on scroll. Mark elements with data-reveal; stagger with style="--i:1", "--i:2"...
(() => {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
})();

// Rail arrows: <button data-rail-prev="#rail">, <button data-rail-next="#rail">
document.querySelectorAll('[data-rail-prev],[data-rail-next]').forEach((b) => b.addEventListener('click', () => {
  const rail = document.querySelector(b.dataset.railPrev || b.dataset.railNext);
  if (rail) rail.scrollBy({ left: (b.dataset.railNext ? 1 : -1) * rail.clientWidth * 0.8, behavior: 'smooth' });
}));

// Shared read-more modal: copy the item's <template> into the modal before it opens
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-more]'); if (!t) return;
  const body = document.querySelector('#more [data-more-body]'), tpl = document.querySelector(t.dataset.more);
  if (body && tpl) body.replaceChildren(tpl.content.cloneNode(true));
}, true);   // capture phase, so it runs before the modal opens

/* The catalogue is the one source of product data. Strict JSON (double quotes, no trailing
   commas). TODO: replace with the shop's real products or load them from the shop back end. */
const CATALOGUE = [
  {"id": "halo", "name": "Halo Wireless Headphones", "short": "Halo Headphones", "cat": "audio", "price": 149, "was": 189, "rating": 4.8, "reviews": 412, "added": "2026-06-12", "isNew": false,
   "colours": ["Black", "Graphite"], "sizes": ["One size"], "img": "1505740420928-5e560c06d30e", "seed": "carry-headphones", "alt": "Black headphones on a yellow background",
   "desc": "Forty hours of battery, soft memory-foam cushions and noise cancelling that takes the edge off trains and open offices.",
   "specs": [["Battery", "40 hours, 10 minutes gives 4 hours"], ["Weight", "254 g"], ["Connection", "Bluetooth 5.3 and 3.5 mm cable"], ["Noise cancelling", "Active, with a hear-through mode"], ["Charging", "USB-C"]],
   "box": ["Headphones", "Flat travel case", "USB-C cable", "3.5 mm audio cable"],
   "test": ["Cushions felt firm and sealed well on the train.", "One charge so far. The folding hinge has not creaked.", "Cushions softened to the right shape. Calls stayed clear on a windy platform."],
   "quote": ["Charged on Sundays, forgotten all week", "Marcus L.", "The battery claim is real: I charge them on Sundays and forget about it for the rest of the week."]},
  {"id": "transit", "name": "Transit Backpack 22L", "short": "Transit Backpack", "cat": "bags", "price": 89, "was": 0, "rating": 4.9, "reviews": 530, "added": "2026-03-04", "isNew": false,
   "colours": ["Navy", "Black"], "sizes": ["22L", "18L", "28L"], "img": "1553062407-98eeb64c6a62", "seed": "carry-backpack", "alt": "Navy backpack on a light floor",
   "desc": "Water-resistant shell, a padded sleeve for a 16 inch laptop and a side pocket sized for the Summit bottle.",
   "specs": [["Volume", "18, 22 or 28 litres"], ["Weight", "910 g at 22L"], ["Shell", "Water-resistant recycled nylon"], ["Laptop", "Up to 16 inch, held off the base"], ["Zips", "Weather-sealed"]],
   "box": ["Backpack", "Removable chest strap", "Care card"],
   "test": ["Straps sat flat with a laptop, charger and lunch inside.", "Caught in rain on day 11. Contents stayed dry.", "No loose threads. The chest strap squeaked for the first week only."],
   "quote": ["Still looks new after six months", "Priya N.", "The bottle pocket actually fits a bottle, which sounds obvious until you have owned three bags where it does not."]},
  {"id": "stride", "name": "Stride Everyday Sneakers", "short": "Stride Sneakers", "cat": "wearables", "price": 95, "was": 0, "rating": 4.8, "reviews": 604, "added": "2026-11-18", "isNew": true,
   "colours": ["White", "Off-white"], "sizes": ["7", "8", "9", "10", "11"], "img": "1491553895911-0055eca6402d", "seed": "carry-sneaker", "alt": "Sneaker on a white background",
   "desc": "A light knit upper on a cushioned sole. Built for ten thousand steps and washable at 30 degrees.",
   "specs": [["Upper", "Breathable knit"], ["Sole", "Cushioned foam, rubber tread"], ["Weight", "270 g per shoe at size 9"], ["Care", "Machine wash at 30 degrees"], ["Fit", "Runs about half a size small"]],
   "box": ["Pair of sneakers", "Spare laces"],
   "test": ["Snug at the toe. No blisters after a full day.", "Washed once. Shape and colour held.", "Tread shows light wear at the heel. Still the pair our tester reaches for."],
   "quote": ["The easiest exchange I have had", "Tom H.", "They run about half a size small. Once they fit, they are the most comfortable shoes I own."]},
  {"id": "summit", "name": "Summit Steel Bottle", "short": "Summit Bottle", "cat": "bags", "price": 32, "was": 0, "rating": 4.7, "reviews": 860, "added": "2026-01-20", "isNew": false,
   "colours": ["Forest", "Steel"], "sizes": ["750 ml", "500 ml", "1 L"], "img": "1602143407151-7111542de6e8", "seed": "carry-bottle", "alt": "Green steel water bottle",
   "desc": "Double-wall steel keeps water cold for 24 hours and coffee hot for 12. The lid does not leak in a bag.",
   "specs": [["Sizes", "500 ml, 750 ml, 1 litre"], ["Keeps cold", "24 hours"], ["Keeps hot", "12 hours"], ["Material", "Double-wall stainless steel"], ["Care", "Hand wash"]],
   "box": ["Bottle", "Screw lid with carry loop"],
   "test": ["Ice at 7 am was still ice at 6 pm.", "Carried upside down in a tote for a day. Dry.", "Paint picked up small scratches. No coffee smell."],
   "quote": ["Ice until the evening, no leaks", "Elena R.", "The lid has never leaked in my bag. The forest green scratches more easily than I expected."]},
  {"id": "meridian", "name": "Meridian Smartwatch", "short": "Meridian Watch", "cat": "wearables", "price": 199, "was": 249, "rating": 4.4, "reviews": 276, "added": "2026-05-02", "isNew": false,
   "colours": ["White", "Black"], "sizes": ["40 mm", "44 mm"], "img": "1523275335684-37898b6baf30", "seed": "carry-watch", "alt": "White smartwatch on a white background",
   "desc": "Seven days between charges, heart rate and sleep tracking, and a screen you can read in direct sun.",
   "specs": [["Battery", "Up to 7 days"], ["Case", "40 or 44 mm aluminium"], ["Water", "Safe for swimming"], ["Sensors", "Heart rate, sleep, steps"], ["Works with", "Recent Android and iOS phones"]],
   "box": ["Watch", "Silicone strap", "Magnetic charger"],
   "test": ["Set up in five minutes. Notifications arrived on time.", "First recharge on day 7.", "Screen unmarked. Step counts matched a second device closely."],
   "quote": ["A week between charges is the feature", "Sam O.", "I stopped carrying the charger on work trips. The sleep tracking is a bonus."]},
  {"id": "snap", "name": "Snap Instant Camera", "short": "Snap Camera", "cat": "cameras", "price": 79, "was": 0, "rating": 4.7, "reviews": 143, "added": "2026-11-02", "isNew": true,
   "colours": ["Grey", "Cream"], "sizes": ["One size"], "img": "1526170375885-4d8ecf77b99f", "seed": "carry-camera", "alt": "Instant camera on a grey background",
   "desc": "Point, press, and hold a print ninety seconds later. Automatic exposure and a built-in selfie mirror.",
   "specs": [["Print", "Credit-card sized instant film"], ["Develops in", "About 90 seconds"], ["Flash", "Automatic"], ["Power", "2 AA batteries"], ["Weight", "307 g without film"]],
   "box": ["Camera", "Wrist strap", "2 AA batteries"],
   "test": ["First pack: nine good prints out of ten.", "Indoor shots needed the flash, which fired by itself.", "Same batteries after about ten packs."],
   "quote": ["Friends keep the prints", "Aisha K.", "Friends keep the prints, which is the whole point. The film is not cheap, so you learn to wait."]},
  {"id": "coast", "name": "Coast Sunglasses", "short": "Coast Sunglasses", "cat": "wearables", "price": 64, "was": 0, "rating": 4.6, "reviews": 321, "added": "2026-04-15", "isNew": false,
   "colours": ["Black", "Tortoise"], "sizes": ["One size"], "img": "1572635196237-14b3f281503f", "seed": "carry-sunglasses", "alt": "Sunglasses on a white surface",
   "desc": "Polarised lenses in a light acetate frame, with spring hinges that survive being sat on.",
   "specs": [["Lenses", "Polarised, UV400"], ["Frame", "Acetate"], ["Hinges", "Spring-loaded"], ["Weight", "29 g"]],
   "box": ["Sunglasses", "Soft case", "Cleaning cloth"],
   "test": ["Glare off wet roads gone.", "Sat on once. Hinges sprang back.", "No lens scratches with the case used."],
   "quote": ["Survived the back pocket", "Jon P.", "I have sat on them twice. Both times they bent and came back."]},
  {"id": "drift", "name": "Drift Over-Ear Headphones", "short": "Drift Headphones", "cat": "audio", "price": 119, "was": 0, "rating": 4.6, "reviews": 198, "added": "2026-02-09", "isNew": false,
   "colours": ["Stone grey", "Black"], "sizes": ["One size"], "img": "1583394838336-acd977736f90", "seed": "carry-headphones-2", "alt": "Grey headphones on white, seen from above",
   "desc": "A wired and wireless pair tuned for long listening, with a fabric headband that folds flat into a bag.",
   "specs": [["Battery", "30 hours"], ["Weight", "218 g"], ["Connection", "Bluetooth 5.2 and cable"], ["Noise cancelling", "Passive only"], ["Charging", "USB-C"]],
   "box": ["Headphones", "Drawstring pouch", "USB-C cable", "3.5 mm audio cable"],
   "test": ["Light enough to forget at a desk.", "Fabric headband stayed clean.", "Still comfortable through four-hour sessions."],
   "quote": ["Comfortable for a whole shift", "Dana F.", "No noise cancelling, which I knew, but they are the lightest pair I have worn all day."]},
  {"id": "tempo", "name": "Tempo Running Shoes", "short": "Tempo Runners", "cat": "wearables", "price": 109, "was": 135, "rating": 4.5, "reviews": 187, "added": "2026-09-27", "isNew": false,
   "colours": ["Signal red"], "sizes": ["7", "8", "9", "10", "11"], "img": "1542291026-7eec264c27ff", "seed": "carry-runner", "alt": "Red running shoe on a red background",
   "desc": "A springy midsole and a locked-in heel for short runs and long walks to the station.",
   "specs": [["Upper", "Engineered mesh"], ["Sole", "Responsive foam, rubber tread"], ["Weight", "255 g per shoe at size 9"], ["Drop", "8 mm"], ["Fit", "True to size"]],
   "box": ["Pair of running shoes"],
   "test": ["Heel held firm on the first 5 km.", "No hot spots after 40 km.", "Foam still springy. Mesh unmarked."],
   "quote": ["Bright and quick", "Noor A.", "True to size for me, and nobody misses me crossing the road in these."]}
];
/* end catalogue */

(() => {
  const CURRENCY = '$';          // TODO: set the shop's currency symbol
  const FREE_DELIVERY = 60;      // TODO: set the real free-delivery threshold (also in the page copy)
  const DELIVERY = { standard: 5, express: 9, pickup: 0 };   // TODO: real delivery prices (also in the page copy)
  const GIFT_WRAP = 3, PROMO = { code: 'CARRY10', rate: 0.1 };   // TODO: real offer, checked by the back end
  const CART_KEY = 'carry-cart-v1', PROMO_KEY = 'carry-promo-v1';
  const CATS = { audio: 'Audio', bags: 'Bags and bottles', wearables: 'Wearables', cameras: 'Cameras' };
  const MOOD = {
    audio: ['1513258496099-48168024aec0', 'Person wearing headphones at a laptop'],
    bags: ['1476514525535-07fb3b4ae5f1', 'Boat on a mountain lake'],
    wearables: ['1449824913935-59a10b8d2000', 'City street between towers'],
    cameras: ['1507525428034-b723cf961d3e', 'Beach and sea on a clear day'],
  };

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n, dp = 2) => CURRENCY + Number(n).toFixed(dp);
  const byId = (id) => CATALOGUE.find((p) => p.id === id);
  const url = (id) => `product.html?id=${encodeURIComponent(id)}`;
  const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
  const photo = (id, w, h, extra = '') => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=75${extra}`;
  const setPhoto = (img, id, w, h, alt, extra) => {
    img.onerror = () => { img.onerror = null; img.src = `https://picsum.photos/seed/carry-${id.slice(-6)}/${w}/${h}`; };
    img.src = photo(id, w, h, extra); img.alt = alt;
  };
  const text = (el, value) => { if (el) el.textContent = value; };
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const openDialog = (dlg) => { if (!dlg || !dlg.showModal) return; $$('dialog[open]').forEach((d) => d.close()); dlg.showModal(); };

  /* ------------------------------------------------------------------ cart */
  const clampQty = (n) => Math.max(1, Math.min(20, Math.round(+n) || 1));
  const lineKey = (l) => [l.id, l.colour, l.size].join('|');
  const loadCart = () => {
    const saved = read(CART_KEY, []);
    return (Array.isArray(saved) ? saved : [])
      .filter((l) => l && byId(l.id))
      .map((l) => ({ id: l.id, colour: String(l.colour || ''), size: String(l.size || ''), qty: clampQty(l.qty) }));
  };
  let cart = loadCart();
  let promo = read(PROMO_KEY, '') === PROMO.code;
  const subtotalOf = () => cart.reduce((s, l) => s + l.qty * byId(l.id).price, 0);

  const cartRow = (line) => {
    const p = byId(line.id), li = document.createElement('li');
    li.className = 'cart-item'; li.dataset.key = lineKey(line);
    li.innerHTML = '<a class="media tone-soft"><img width="200" height="200" alt=""></a>'
      + '<div class="cart-info"><a class="cart-name"></a><span class="small muted cart-variant"></span>'
      + '<div class="stepper" role="group" aria-label="Quantity">'
      + '<button type="button" data-cart-step="-1" aria-label="Decrease quantity"><i class="ti ti-minus" aria-hidden="true"></i></button>'
      + '<output></output>'
      + '<button type="button" data-cart-step="1" aria-label="Increase quantity"><i class="ti ti-plus" aria-hidden="true"></i></button>'
      + '</div></div>'
      + '<div class="cart-side"><b class="cart-line"></b><button type="button" class="cart-remove" data-cart-remove><i class="ti ti-trash" aria-hidden="true"></i></button></div>';
    setPhoto($('img', li), p.img, 200, 200, p.alt);
    $('a.media', li).href = url(p.id); $('a.media', li).setAttribute('aria-label', p.name);
    $('.cart-name', li).href = url(p.id); $('.cart-name', li).textContent = p.name;
    $('.cart-variant', li).textContent = [line.colour, line.size].filter(Boolean).join(' / ');
    $('output', li).textContent = line.qty;
    $('.cart-line', li).textContent = money(line.qty * p.price);
    $('.cart-remove', li).setAttribute('aria-label', `Remove ${p.name}`);
    return li;
  };

  const page = $('[data-cart-page]');
  const renderSummary = () => {
    if (!page) return;
    const sub = subtotalOf();
    const method = $('#c-delivery')?.value || 'standard';
    let delivery = DELIVERY[method] ?? DELIVERY.standard;
    if (method === 'standard' && sub >= FREE_DELIVERY) delivery = 0;
    const wrap = $('#c-wrap')?.checked ? GIFT_WRAP : 0;
    const off = promo ? sub * PROMO.rate : 0;
    text($('[data-sum-sub]', page), money(sub));
    text($('[data-sum-delivery]', page), delivery ? money(delivery) : 'Free');
    text($('[data-sum-wrap]', page), money(wrap));
    text($('[data-sum-off]', page), `-${money(off)}`);
    const wrapRow = $('[data-row-wrap]', page), offRow = $('[data-row-off]', page);
    if (wrapRow) wrapRow.hidden = !wrap;
    if (offRow) offRow.hidden = !off;
    $$('[data-sum-total]').forEach((el) => { el.textContent = money(sub - off + delivery + wrap); });
    const order = $('[data-order-field]', page);
    if (order) order.value = JSON.stringify({ lines: cart, promo: promo ? PROMO.code : '' });
  };

  const renderCart = () => {
    const qty = cart.reduce((s, l) => s + l.qty, 0), sub = subtotalOf();
    $$('[data-cart-count]').forEach((el) => { el.textContent = qty; });
    $$('[data-cart-btn]').forEach((b) => b.setAttribute('aria-label', `Open cart, ${qty} ${qty === 1 ? 'item' : 'items'}`));
    $$('[data-cart-summary]').forEach((el) => { el.textContent = qty ? `(${qty})` : ''; });
    $$('[data-cart-subtotal]').forEach((el) => { el.textContent = money(sub); });
    $$('[data-cart-empty]').forEach((el) => { el.hidden = qty > 0; });
    $$('[data-cart-filled]').forEach((el) => { el.hidden = qty === 0; });
    $$('[data-ship]').forEach((ship) => {
      ship.hidden = qty === 0;
      const left = FREE_DELIVERY - sub;
      text($('[data-ship-text]', ship), left > 0 ? `Add ${money(left)} more for free delivery.` : 'You have free standard delivery on this order.');
      $('[data-ship-bar]', ship)?.style.setProperty('--p', Math.min(sub / FREE_DELIVERY, 1));
    });
    $$('[data-cart-items]').forEach((list) => list.replaceChildren(...cart.map(cartRow)));
    renderSummary();
  };
  const saveCart = () => { write(CART_KEY, cart); renderCart(); };

  const put = (id, { colour, size, qty = 1 } = {}) => {
    const p = byId(id); if (!p) return false;
    const line = { id, colour: colour || p.colours[0] || '', size: size || p.sizes[0] || '', qty: clampQty(qty) };
    const found = cart.find((l) => lineKey(l) === lineKey(line));
    if (found) found.qty = clampQty(found.qty + line.qty); else cart.push(line);
    return true;
  };
  const added = (message) => {
    saveCart();
    $$('[data-cart-btn]').forEach((b) => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
    const drawer = $('#cart');
    if (page || !drawer || !drawer.showModal) { $$('dialog[open]').forEach((d) => d.close()); window.toast?.(message); }
    else openDialog(drawer);
  };
  const addToCart = (id, options) => { if (put(id, options)) added(`${byId(id).name} added to your cart.`); };

  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      e.preventDefault();
      const ids = add.dataset.add.split(',');
      if (ids.length === 1) addToCart(ids[0]);
      else if (ids.filter((id) => put(id)).length) added('Kit added to your cart.');
      return;
    }
    const step = e.target.closest('[data-cart-step]'), remove = e.target.closest('[data-cart-remove]');
    if (!step && !remove) return;
    const row = (step || remove).closest('.cart-item'), key = row.dataset.key;
    const list = row.parentElement;
    const i = cart.findIndex((l) => lineKey(l) === key); if (i < 0) return;
    if (remove) cart.splice(i, 1);
    else { cart[i].qty += +step.dataset.cartStep; if (cart[i].qty < 1) cart.splice(i, 1); else cart[i].qty = clampQty(cart[i].qty); }
    saveCart();
    // the list was rebuilt: put the keyboard back where it was
    const again = $$('.cart-item', list).find((li) => li.dataset.key === key);
    if (again && step) $(`[data-cart-step="${step.dataset.cartStep}"]`, again)?.focus();
  });
  // keep the count right after Back / Forward and when another tab changes the cart
  const reload = () => { cart = loadCart(); promo = read(PROMO_KEY, '') === PROMO.code; renderCart(); };
  addEventListener('pageshow', (e) => { if (e.persisted) reload(); });
  addEventListener('storage', (e) => { if (!e.key || e.key === CART_KEY || e.key === PROMO_KEY) reload(); });

  /* ------------------------------------------------------------- cart page */
  if (page) {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const date = $('#c-date');
    if (date) date.min = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
    ['#c-delivery', '#c-wrap'].forEach((s) => $(s)?.addEventListener('change', renderSummary));
    $('#checkout-form')?.addEventListener('reset', () => setTimeout(renderSummary));
    const promoForm = $('[data-promo]'), note = $('[data-promo-note]');
    if (promoForm) {
      if (promo) { $('input', promoForm).value = PROMO.code; text(note, `${PROMO.code} applied: 10% off. (Sample offer)`); }
      promoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = $('input', promoForm).value.trim().toUpperCase();
        promo = code === PROMO.code;
        write(PROMO_KEY, promo ? PROMO.code : '');
        text(note, promo ? `${PROMO.code} applied: 10% off. (Sample offer)` : code ? 'That code is not one we know.' : 'Code removed.');
        renderSummary();
      });
    }
  }
  renderCart();

  /* ------------------------------------------------------------ quick view */
  const quick = $('#quick'), qForm = $('[data-quick-form]'), qQty = $('[data-q-qty]');
  let quickId = CATALOGUE[0].id;
  const fillChoices = (box, name, values) => {
    if (!box) return;
    box.replaceChildren(...values.map((v, i) => {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'radio', name, value: v });
      input.checked = i === 0;
      const span = document.createElement('span'); span.textContent = v;
      label.append(input, span); return label;
    }));
  };
  const openQuick = (id) => {
    const p = byId(id); if (!p || !quick) return;
    quickId = id;
    setPhoto($('[data-q-img]', quick), p.img, 800, 800, p.alt);
    text($('[data-q-cat]', quick), CATS[p.cat]);
    text($('[data-q-name]', quick), p.name);
    const s = $('[data-q-stars]', quick);
    s.textContent = stars(p.rating); s.setAttribute('aria-label', `${p.rating} out of 5`);
    text($('[data-q-rating]', quick), `${p.rating} (${p.reviews} reviews)`);
    text($('[data-q-price]', quick), money(p.price, 0));
    const was = $('[data-q-was]', quick); was.hidden = !p.was; was.textContent = p.was ? money(p.was, 0) : '';
    text($('[data-q-desc]', quick), p.desc);
    fillChoices($('[data-q-colours]', quick), 'colour', p.colours);
    fillChoices($('[data-q-sizes]', quick), 'size', p.sizes);
    $('[data-q-link]', quick)?.setAttribute('href', url(id));
    text(qQty, 1);
    openDialog(quick);
  };
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-quick]');
    if (q && quick && quick.showModal) { e.preventDefault(); openQuick(q.dataset.quick); return; }
    const s = e.target.closest('[data-q-step]');
    if (s && qQty) qQty.textContent = Math.max(1, Math.min(9, +qQty.textContent + +s.dataset.qStep));
  });
  if (qForm) qForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(qForm);
    addToCart(quickId, { colour: data.get('colour'), size: data.get('size'), qty: +qQty.textContent });
  });

  /* ------------------------------------------------------------- shop page */
  const shop = $('[data-shop]');
  if (shop) {
    const grid = $('[data-products]', shop), cards = $$('.product', grid);
    const cats = $$('input[name="cat"]', shop), flags = $$('input[name="flag"]', shop), ratings = $$('input[name="rating"]', shop);
    const range = $('[data-price-range]', shop), priceOut = $('[data-price-out]', shop), sort = $('#sort');
    const count = $('[data-result-count]', shop), none = $('[data-no-results]', shop), panel = $('[data-filters]', shop);
    const active = $('[data-active-count]', shop);
    const params = new URLSearchParams(location.search);
    const wanted = (params.get('cat') || '').split(',');
    cats.forEach((c) => { c.checked = wanted.includes(c.value); });
    flags.forEach((f) => { f.checked = params.get(f.value) === '1'; });

    const sorters = {
      featured: (a, b) => a.dataset.order - b.dataset.order,
      'price-asc': (a, b) => a.dataset.price - b.dataset.price,
      'price-desc': (a, b) => b.dataset.price - a.dataset.price,
      rating: (a, b) => b.dataset.rating - a.dataset.rating || b.dataset.reviews - a.dataset.reviews,
      reviews: (a, b) => b.dataset.reviews - a.dataset.reviews,
      newest: (a, b) => b.dataset.added.localeCompare(a.dataset.added),
    };
    const apply = () => {
      const on = cats.filter((c) => c.checked).map((c) => c.value);
      const max = range ? +range.value : Infinity;
      const min = +(ratings.find((r) => r.checked)?.value || 0);
      const sale = flags.some((f) => f.value === 'sale' && f.checked), fresh = flags.some((f) => f.value === 'new' && f.checked);
      let shown = 0;
      cards.forEach((c) => {
        const d = c.dataset;
        const ok = (!on.length || on.includes(d.cat)) && +d.price <= max && +d.rating >= min && (!sale || +d.was > 0) && (!fresh || d.new === '1');
        c.hidden = !ok; if (ok) shown += 1;
      });
      text(count, `Showing ${shown} of ${cards.length} products`);
      if (none) none.hidden = shown > 0;
      text(priceOut, money(max, 0));
      if (range) range.style.setProperty('--p', `${((max - range.min) / (range.max - range.min)) * 100}%`);
      const n = on.length + (sale ? 1 : 0) + (fresh ? 1 : 0) + (min ? 1 : 0) + (range && max < +range.max ? 1 : 0);
      if (active) { active.textContent = n; active.hidden = !n; }
      const q = new URLSearchParams();
      if (on.length) q.set('cat', on.join(','));
      if (sale) q.set('sale', '1');
      if (fresh) q.set('new', '1');
      try { history.replaceState(null, '', q.toString() ? `?${q}` : location.pathname); } catch {}
    };
    shop.addEventListener('change', (e) => { if (e.target.matches('input')) apply(); });
    range?.addEventListener('input', apply);
    sort?.addEventListener('change', () => { [...cards].sort(sorters[sort.value] || sorters.featured).forEach((c) => grid.append(c)); });
    $$('[data-clear-filters]', shop).forEach((b) => b.addEventListener('click', () => {
      [...cats, ...flags].forEach((i) => { i.checked = false; });
      ratings.forEach((r) => { r.checked = r.value === '0'; });
      if (range) range.value = range.max;
      apply();
    }));
    // filters stay open beside the grid on wide screens, folded away on phones
    const wide = matchMedia('(min-width: 960px)');
    const fold = () => { if (panel) panel.open = wide.matches; };
    wide.addEventListener?.('change', fold); fold();
    apply();
  }

  /* ---------------------------------------------------------- product page */
  const pdp = $('[data-pdp]');
  if (pdp) {
    const asked = new URLSearchParams(location.search).get('id');
    const p = asked ? byId(asked) : CATALOGUE[0];
    if (!p) {
      $$('[data-pdp-only]').forEach((el) => { el.hidden = true; });
      const missing = $('[data-pdp-missing]'); if (missing) missing.hidden = false;
      document.title = 'Product not found | Carry';
    } else {
      const field = (name) => $$(`[data-p="${name}"]`);
      const fill = (name, value) => field(name).forEach((el) => { el.textContent = value; });
      document.title = `${p.name} | Carry`;
      $('meta[name="description"]')?.setAttribute('content', p.desc);
      fill('name', p.name); fill('short', p.short); fill('cat', CATS[p.cat]); fill('desc', p.desc);
      fill('price', money(p.price, 0)); fill('was', p.was ? money(p.was, 0) : '');
      field('was').forEach((el) => { el.hidden = !p.was; });
      fill('rating', `${p.rating} (${p.reviews} reviews)`);
      field('stars').forEach((el) => { el.textContent = stars(p.rating); el.setAttribute('aria-label', `${p.rating} out of 5`); });
      field('badge').forEach((el) => { el.hidden = !(p.was || p.isNew); el.textContent = p.was ? `Save ${money(p.was - p.price, 0)}` : 'New in'; });
      field('cat-link').forEach((el) => { el.href = `shop.html?cat=${p.cat}`; el.textContent = CATS[p.cat]; });
      fillChoices($('[data-p-colours]'), 'colour', p.colours);
      fillChoices($('[data-p-sizes]'), 'size', p.sizes);

      // gallery: three crops of the product photo and one mood shot
      const mood = MOOD[p.cat];
      const shots = [
        [p.img, p.alt, '', 'Full view'],
        [p.img, `${p.name}, close detail`, '&crop=focalpoint&fp-x=0.5&fp-y=0.4&fp-z=1.8', 'Close detail'],
        [p.img, `${p.name}, lower detail`, '&crop=focalpoint&fp-x=0.45&fp-y=0.7&fp-z=1.6', 'Finish'],
        [mood[0], mood[1], '', 'Where it goes'],
      ];
      const main = $('[data-gallery-main]'), thumbs = $('[data-gallery-thumbs]');
      const show = (i) => {
        if (!main) return;
        const [id, alt, extra, label] = shots[i];
        setPhoto(main, id, 1000, 1000, alt, extra);
        text($('[data-gallery-label]'), label);
        $$('button', thumbs).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      };
      if (thumbs) {
        thumbs.replaceChildren(...shots.map(([id, , extra, label], i) => {
          const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Show picture: ${label}`);
          const img = Object.assign(document.createElement('img'), { width: 200, height: 200, loading: 'lazy' });
          setPhoto(img, id, 200, 200, '', extra);
          b.append(img); b.addEventListener('click', () => show(i)); return b;
        }));
        show(0);
      }

      const rows = (el, items, build) => { if (el) el.replaceChildren(...items.map(build)); };
      const make = (tag, textContent, className) => Object.assign(document.createElement(tag), { textContent, className: className || '' });
      rows($('[data-p-specs]'), p.specs, ([k, v]) => { const li = make('li', ''); li.append(make('span', k), make('b', v)); return li; });
      rows($('[data-p-box]'), p.box, (v) => { const li = make('li', ''); const i = make('i', '', 'ti ti-check'); i.setAttribute('aria-hidden', 'true'); li.append(i, make('span', v)); return li; });
      $$('[data-p-test]').forEach((el) => { el.textContent = p.test[+el.dataset.pTest]; });
      fill('quote-title', p.quote[0]); fill('quote-who', p.quote[1]); fill('quote-text', p.quote[2]);

      const related = [...CATALOGUE.filter((x) => x.cat === p.cat && x.id !== p.id), ...CATALOGUE.filter((x) => x.cat !== p.cat)].slice(0, 4);
      $$('[data-related] > li').forEach((li) => { li.hidden = !related.some((x) => x.id === li.dataset.id); });

      const buy = $('[data-pdp-form]'), qty = $('#p-qty');
      qty?.addEventListener('change', () => { qty.value = Math.max(1, Math.min(9, Math.round(+qty.value) || 1)); });
      buy?.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(buy);
        addToCart(p.id, { colour: data.get('colour'), size: data.get('size'), qty: Math.min(9, +data.get('qty') || 1) });
      });
    }
  }

  /* ---------------------------------------------------------- small things */
  // open the accordion item a link points at (help.html#warranty)
  const openHash = () => {
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === 'DETAILS') el.open = true;
  };
  addEventListener('hashchange', openHash); openHash();

  // auth heading follows the tab, closable announcement, footer year and today's date
  const authTitle = $('#auth-title');
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab-target], [data-modal-open="#auth"]');
    if (!t || !authTitle || (t.dataset.tabTarget && !t.closest('#auth'))) return;
    const name = t.dataset.tabTarget || t.dataset.tab || 'login';
    authTitle.textContent = name === 'signup' ? 'Create your account' : 'Welcome back';
  });
  const dismissed = () => { try { return sessionStorage.getItem('carry-announce') === '1'; } catch { return false; } };
  if (dismissed()) { const a = $('#announcement'); if (a) a.hidden = true; }
  document.addEventListener('click', (e) => {
    const d = e.target.closest('[data-dismiss]'); if (!d) return;
    const el = $(d.dataset.dismiss); if (el) el.hidden = true;
    try { sessionStorage.setItem('carry-announce', '1'); } catch {}
  });
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  $$('[data-receipt-date]').forEach((el) => { el.textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }); });
})();
