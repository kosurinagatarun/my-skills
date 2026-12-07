# CSS toolkit

How to use `assets/base.css`, the signature-move catalogue, and the small scripts.

Contents: Setup, Layout classes, Type classes, Buttons, Small parts, Signature moves (12),
Scripts, Using another stack.

## Setup

For a single-file page:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Brand: short benefit</title>
  <meta name="description" content="One sentence about the offer.">
  <meta name="theme-color" content="#ffffff">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23235c43'/%3E%3Ctext x='32' y='44' font-size='36' font-family='Arial' font-weight='700' text-anchor='middle' fill='white'%3EB%3C/text%3E%3C/svg%3E">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/dist/tabler-icons.min.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    /* 1. paste assets/base.css here */
    /* 2. then the chosen direction's :root block, so it overrides the defaults */
    /* 3. then page-specific rules */
  </style>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="wrap nav" data-nav> ... </header>
  <main id="main"> ... </main>
  <footer> ... </footer>
  <div class="action-bar" data-action-bar> ... </div>   <!-- phones: sticky primary action -->
  <button class="to-top" aria-label="Back to top"><i class="ti ti-arrow-up" aria-hidden="true"></i></button>
  <!-- dialogs: action form, auth, read-more, mobile menu (components.md) -->
  <div class="toast-zone" aria-live="polite"></div>
  <script>/* the script from components.md section 11, then any from this file */</script>
</body>
</html>
```

In a project with separate files, keep `base.css` as its own stylesheet and put the direction
tokens in a second one loaded after it. You may delete signature-move blocks you do not use.

## Layout classes

| Class | Does |
|---|---|
| `.wrap` | Centred content column with fluid gutters, max 1240px |
| `.section`, `.section-lg` | Vertical padding for a section (half / full `--section`) |
| `.grid` + `.cols-2/3/4` | One column on phones, two from 640px, three or four from 960px |
| `.split` | Stacked on phones; from 960px heading left (wider), copy right, bottom-aligned |
| `.btn-row` | Button group: stacked full width on phones, side by side from 480px |
| `.bleed-r`, `.bleed-l` | Let a full-width block inside `.wrap` run to the screen edge |
| `.only-mobile`, `.only-desktop` | Show below / from 960px only |
| `.row` | Flex row with wrap, centred vertically; set `--gap` |
| `.stack` | Vertical rhythm between children; set `--gap` |
| `.island` + `.brand/.accent/.dark` | Big rounded colour block inset from the page |
| `.bento` + `.w2/.w3/.w4/.w6` | Six-column bento grid |
| `.rail` | Horizontal snap carousel that peeks the next card |
| `.center`, `.measure`, `.measure-sm` | Centre content; limit text width |

Set gaps inline when needed: `<div class="grid cols-3" style="--gap:2rem">`.

## Type classes

`.mega` (one giant word), `.display` (hero), `.h1`, `.h2`, `.h3`, `.lead`, `.small`,
`.muted`, `.label` (add `data-prefix="/"` for slash labels), `.eyebrow` (pill with dot),
`.hand` (handwritten note; needs the Caveat font).

Headline emphasis: `<span class="hl">` brand colour, `<span class="hl-grad">` gradient,
`<span class="tone">` for the quiet half of a two-tone heading.

```html
<span class="eyebrow">Features</span>
<h2 class="h2">Everything you need to <span class="tone">stay organized</span></h2>
```

## Buttons

```html
<a class="btn" href="#">Book a session</a>
<a class="btn has-dot" href="#">Book a session <span class="dot" aria-hidden="true">&#8599;</span></a>
<a class="btn ink" href="#">Join for free</a>      <a class="btn ghost" href="#">Contact sales</a>  <!-- ghost = outline button -->
<a class="btn square" href="#">Start learning</a>  <a class="link" href="#">Get the help</a>
<a class="btn pop" href="#">Getting started</a>    <a class="btn ring" href="#">Book now</a>
<button class="icon-btn" aria-label="Next">&#8594;</button>
```

One filled style and one quiet style per page. Do not mix `.pop`, `.ring` and `.has-dot`.

Forms (`.form`, `.field`, `.form-row`, `.input-icon`, `.check`, `.subscribe`, `.tabs`),
overlays (`.modal`, `.drawer`, `.action-bar`, `.toast`, `.cookie`, `.to-top`, `.fab`) and other
small parts (`.badge`, `.announce`, `.crumbs`, `.pager`, `.dots`, `.skeleton`, `.empty`,
`.clamp`, `.sample`, `.skip-link`) are documented with markup in `components.md`.
`base.css` is mobile first: write page CSS for the phone, then add `@media (min-width: ...)`.

## Small parts

`.card` (+ `.white`, `.hover`), `.sticker` (tilted, hard shadow; set `--tilt`), `.glass`
(only over colour or imagery), `.chip` (+ `.solid`), `.icon-tile`, `.avatars`, `.stars`,
`.stat` inside `.stats`, `.media` + `.ratio-*` (+ `.zoom`), `.caption`, `.pin`, `.ph`
(placeholder), `.logos`, `.arrow-line`, `.steps`, `.faq` (+ `.boxed`), `.nav` (+ `.pill`).

```html
<div class="avatars"><span>AK</span><span>MR</span><span>JL</span></div>

<figure class="media ratio-portrait zoom">
  <img src="team.jpg" alt="Therapist greeting a client">
  <span class="pin" style="--x:12%;--y:68%">Your seat</span>
  <figcaption class="caption"><b>Family therapy</b></figcaption>
</figure>

<!-- stock photo with treatment and fallback: see stock-photos.md -->
<figure class="media ratio-wide tone-soft">
  <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&h=900&q=75" alt="Modern office interior" width="1600" height="900" loading="lazy"
       onerror="this.onerror=null;this.src='https://picsum.photos/seed/office-1/1600/900'">
</figure>

<div class="stats">
  <div class="stat"><b>99k+</b><span>Happy customers</span></div>
  <div class="stat"><b>4.9</b><span>Average review score</span></div>
</div>
```

## Signature moves

Choose one for the hero and at most two more for the page.

### 1. Notch (carved corner)

A tab in the page colour cut into the corner of a photo or colour panel, with smooth inverted
corners. Used for headlines carved into a hero image, a nav sunk into the top of a colour
block, or a card nested in a panel's bottom corner.

```html
<div class="media" style="aspect-ratio:16/10; overflow:visible">
  <img src="room.jpg" alt="" style="border-radius:var(--r-lg)">
  <div class="notch tl" style="--notch-pad:0 1.25rem 0.75rem 0">
    <h1 class="h1">Compassionate</h1>
  </div>
</div>
```

- Variants: `tl`, `tr`, `bl`, `br`, `tc` (top centre).
- The parent needs `position: relative`. `.media` hides overflow, which is fine for corner
  notches; the image itself must have the radius if you set `overflow: visible`.
- `--notch-bg` must equal the colour behind the panel (default `--bg`).
- `--nr` is the notch radius. Keep it equal to the panel's radius or smaller.
- To step a multi-line headline, stack two notches, or put the heading on a white tab that
  wraps per line: give each line its own `span` with `background: var(--bg)`, padding, and a
  bottom-right radius.

### 2. Marquee (horizontal ticker and vertical wall)

```html
<div class="marquee" style="--speed:30s">
  <div class="marquee-track">
    <span>Analytics</span><span>&bull;</span><span>Insights</span><span>&bull;</span>
    <!-- repeat the same items once more -->
    <span aria-hidden="true">Analytics</span><span aria-hidden="true">&bull;</span> ...
  </div>
</div>

<div class="grid cols-3">
  <div class="marquee vertical" style="height:560px; --speed:28s"><div class="marquee-track"> cards, then the same cards again </div></div>
  <div class="marquee vertical reverse" style="height:560px; --speed:36s"> ... </div>
  <div class="marquee vertical" style="height:560px; --speed:31s"> ... </div>
</div>
```

The content must appear exactly twice in each track; the animation moves by 50%. Write the
copy in the HTML (so it works without scripts) and mark the second copy `aria-hidden="true"`.
Pauses on hover.

### 3. Ribbons

```html
<div class="ribbons" aria-hidden="true">
  <div class="ribbon"><div class="marquee plain"><div class="marquee-track" style="--gap:1.5rem"> CYCLIC - CYCLIC - ... twice </div></div></div>
  <div class="ribbon"><div class="marquee plain reverse"><div class="marquee-track" style="--gap:1.5rem"> ... </div></div></div>
</div>
```

Use as a divider after a hero. The wrapper clips the rotated ends.

### 4. Fan

```html
<div class="fan">
  <div class="fan-item" style="--i:-3"><img src="a.jpg" alt=""></div>
  <div class="fan-item" style="--i:-2"><img src="b.jpg" alt=""></div>
  <div class="fan-item" style="--i:-1"><img src="c.jpg" alt=""></div>
  <div class="fan-item" style="--i:0"><img src="d.jpg" alt=""></div>
  <div class="fan-item" style="--i:1"><img src="e.jpg" alt=""></div>
  <div class="fan-item" style="--i:2"><img src="f.jpg" alt=""></div>
  <div class="fan-item" style="--i:3"><img src="g.jpg" alt=""></div>
</div>
```

Seven items read best. Outer items hide automatically on small screens.

### 5. Hang

```html
<section class="col-lines">
  <div class="hang">
    <figure style="--drop:120px"><img src="p1.jpg" alt="Client portrait"></figure>
    <figure style="--drop:220px"> ... </figure>
    <figure style="--drop:60px"> ... </figure>
    <figure style="--drop:0px"> ... </figure>
    ...
  </div>
</section>
```

The section should have `overflow: hidden` so the hanging lines end at its top edge.

### 6. Pop-out and blob

```html
<div class="grid cols-4">
  <div class="popout" style="--shape:var(--s1)"><img src="person-1.png" alt="Portrait of Sam"></div>
  <div class="popout" style="--shape:var(--s2); --shape-r:50% 50% 50% 50% / 30% 30% 50% 50%"> ... </div>
  <div class="popout" style="--shape:var(--s3); --shape-r:8% 8% 50% 50%"> ... </div>
  <div class="popout" style="--shape:var(--s4); --shape-r:50% 8% 8% 50%"> ... </div>
</div>

<div class="blob"><img src="student.png" alt="Student holding a phone"></div>
```

Both need transparent-background cut-out images to work properly. Without cut-outs, use a
`.media` with a strongly shaped radius (for example `border-radius: 50% 50% 16px 16px`) on a
coloured ground instead, and say so.

### 7. Ghost word

```html
<div class="island brand has-ghost" style="min-height:88vh">
  <div class="ghost-word" style="top:14%" aria-hidden="true">FEEL SOUND</div>
  ...
</div>
```

Add `.outline` for stroked letters. The parent must have `.has-ghost` (it positions and clips
the word). For a cropped wordmark along the bottom of a footer or section, add
`style="bottom:-0.18em"` and give the parent enough bottom padding (about `14vw`) for it.
`.ghost-word` is unrelated to `.btn.ghost`, the outline button.

### 8. Tag on mega type

```html
<h1 class="mega mega-wrap">Creatives <span class="mega-tag">We are</span></h1>
```

Write the heading so a screen reader hears it sensibly, or give the `h1` an `aria-label`.

### 9. Spin badge

```html
<div class="spin-badge" aria-hidden="true">
  <svg viewBox="0 0 100 100">
    <defs><path id="ring" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/></defs>
    <text><textPath href="#ring">We provide a confidential space &#8226; </textPath></text>
  </svg>
  <span style="font-size:1.4rem">&#10022;</span>
</div>
```

Position it over an image edge with `position:absolute`. The ring holds 30 to 34 lowercase characters (about 27 in capitals)
including the trailing bullet; shorten the text or reduce the font size if it overlaps itself.

### 10. Cursor tags and selection box

```html
<h1 class="display" style="position:relative">
  Grow with <span class="select-box">Platform, Docs.</span>
  <span class="cursor-tag" style="--x:-4%;--y:-30%;--c:#93c5fd"><span>Jodi</span></span>
  <span class="cursor-tag" style="--x:92%;--y:-40%;--c:#a78bfa"><span>Tiana</span></span>
</h1>
```

Mark cursor tags `aria-hidden="true"`. Two or three tags, each a different `--c`.

### 11. Callout

```html
<div style="position:relative">
  <img src="bike.png" alt="Electric mountain bike">
  <span class="callout" style="--x:68%;--y:34%">Carbon fibre<br>frame</span>
</div>
```

### 12. Glow, sky and floats

```html
<section style="position:relative; overflow:hidden">
  <span class="glow" style="--c:#ff7a3d; --x:0%; --y:70%" aria-hidden="true"></span>
  <span class="glow" style="--c:#b877d9; --x:100%; --y:80%" aria-hidden="true"></span>
  <div class="wrap" style="position:relative; z-index:1"> ... </div>
</section>

<section class="sky"> ... </section>

<div class="island accent center" style="overflow:hidden">
  <span class="float" style="--x:8%;--y:18%" aria-hidden="true">&#128172;</span>
  <span class="float" style="--x:88%;--y:22%;--d:1.2s" aria-hidden="true">&#128221;</span>
  ...
</div>
```

### Hand-drawn arrow (for `.hand` notes)

```html
<svg width="90" height="70" viewBox="0 0 90 70" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
  <path d="M84 6C50 4 14 18 12 58"/><path d="M4 48l8 12 10-10"/>
</svg>
```

### Product mock (for SaaS heroes and bento cells)

Build it from plain elements; it needs no library:

```html
<div class="card white" style="padding:1.5rem">
  <div class="row" style="justify-content:space-between">
    <b class="logo" style="font-size:1rem">FlowReach</b>
    <div class="row small" style="--gap:.25rem"><span class="btn ink" style="min-height:32px;padding:.4rem .9rem">Overview</span><span class="muted" style="padding:.4rem .7rem">Contacts</span><span class="muted" style="padding:.4rem .7rem">Sales</span></div>
  </div>
  <p class="h3" style="margin-top:1.5rem">Hello, Esther</p>
  <div class="grid cols-4" style="--gap:.75rem; margin-top:1rem">
    <div style="background:var(--t-pink); border-radius:12px; padding:1rem"><b style="font-size:1.25rem">$600,000</b><div class="small">Profit by sale</div></div>
    <!-- lilac, yellow, blue tiles -->
  </div>
  <!-- bar chart: a flex row of divs with different heights and radius 999px -->
</div>
```

## Scripts

Small, dependency-free. Put them at the end of `body`.

```html
<script>
  // Reveal on scroll. Mark elements with data-reveal; stagger with style="--i:1", "--i:2"...
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  // Interactive list: <div class="steps" data-steps> buttons with data-img="url"; <img data-steps-img>
  document.querySelectorAll('[data-steps]').forEach((list) => {
    const img = document.querySelector(list.dataset.steps || '[data-steps-img]');
    list.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => {
      list.querySelectorAll('button').forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('is-active'); btn.setAttribute('aria-pressed', 'true');
      if (img && btn.dataset.img) img.src = btn.dataset.img;
    }));
  });

  // Rail arrows: <button data-rail-prev="#rail">, <button data-rail-next="#rail">
  document.querySelectorAll('[data-rail-prev],[data-rail-next]').forEach((b) => b.addEventListener('click', () => {
    const rail = document.querySelector(b.dataset.railPrev || b.dataset.railNext);
    rail.scrollBy({ left: (b.dataset.railNext ? 1 : -1) * rail.clientWidth * 0.8, behavior: 'smooth' });
  }));

  // Count up: <b data-count="1200" data-suffix="+">1,200+</b>. The element must contain only the number
  // text (put units in data-suffix, not in a child tag). The final value is already in the HTML.
  const co = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const end = parseFloat(e.target.dataset.count), suf = e.target.dataset.suffix || '', t0 = performance.now();
    const step = (t) => { const p = Math.min((t - t0) / 1400, 1); const v = end * (1 - Math.pow(1 - p, 3));
      e.target.textContent = (end % 1 ? v.toFixed(1) : Math.round(v).toLocaleString()) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }));
  document.querySelectorAll('[data-count]').forEach((el) => co.observe(el));
</script>
```

Accordions use `details` and need no script. Marquees, badges and floats are pure CSS.

## Using another stack

- **Tailwind**: put the direction tokens in `:root`, then map them in the theme
  (`colors: { bg: 'var(--bg)', ink: 'var(--ink)', brand: 'var(--brand)', ... }`,
  `borderRadius`, `fontFamily`). Keep the signature-move blocks from `base.css` in a global
  stylesheet inside `@layer components`, since they rely on pseudo-elements and custom
  properties that are awkward as utilities.
- **React / Next.js / Vue**: one component per section, global tokens in the root stylesheet,
  the scripts become small effects (`useEffect` with the same observers). Use the framework's
  image component with explicit sizes.
- **WordPress / page builders**: add `base.css` as custom CSS and apply the classes through
  the builder's "CSS class" field; the HTML structures above work in custom HTML blocks.
