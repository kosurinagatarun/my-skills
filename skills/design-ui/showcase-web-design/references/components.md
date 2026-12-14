# Components: icons, pop-ups, forms and the small things

The parts that make a page feel like a finished product instead of a mock-up. All classes are
in `assets/base.css` (sections 11 to 13).

Contents: 1 Icons (Tabler), 2 The pop-up rule, 3 Modal shell, 4 Action form modal,
4b Dropdowns, choice chips and dates, 5 Login / sign-up modal, 6 Read-more modal,
7 Success and error states, 8 Mobile menu,
9 Sticky action bar, 10 The small things checklist, 11 Scripts.

---

## 1. Icons: Tabler Icons

Use Tabler Icons for every interface icon so the whole site shares one stroke style. Do not
mix in other icon sets, and do not use emoji as interface icons (emoji stay decorative, and
only in the soft and playful directions).

**Plain HTML** (webfont, one line in `<head>`):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.34.0/dist/tabler-icons.min.css">
<!-- for a live site, replace @latest with a fixed version number so icons never change unexpectedly -->
...
<i class="ti ti-arrow-up-right" aria-hidden="true"></i>
```

**React / Next.js**: `npm i @tabler/icons-react`, then
`import { IconArrowUpRight } from '@tabler/icons-react'` and
`<IconArrowUpRight size={20} stroke={1.75} />`. Vue: `@tabler/icons-vue`.

Rules:

- Sizes: 18 to 20px inside buttons and inputs, 24px in icon tiles and nav, 28 to 32px for
  feature icons. Stroke 1.5 to 2; keep one stroke width across the site.
- Icon colour is `currentColor`; inside `.icon-tile` it takes the brand colour.
- Decorative icons get `aria-hidden="true"`. An icon-only button needs `aria-label`.
- Filled icons (`ti-star-filled`, `ti-heart-filled`) are NOT in this stylesheet (they ship in a
  separate one that clashes with it). For rating stars use text stars in the `.stars` class
  (`<span class="stars" aria-label="4.9 out of 5">★★★★★</span>`); set `--star` in `:root` if
  the default amber does not suit the palette.
- If an icon name might not exist, pick a common one from the list below.
- The webfont loads from a CDN. Icon-only buttons therefore always carry an `aria-label`,
  and a preview without internet will show them blank; that is expected. For a site that must
  work offline, install the package and serve the font locally.

Reliable names by job:

| Job | Icons |
|---|---|
| Arrows / actions | `arrow-right`, `arrow-up-right`, `arrow-left`, `chevron-down`, `chevron-right`, `plus`, `x`, `check`, `external-link`, `download`, `player-play`, `search` |
| Navigation / UI | `menu-2`, `user`, `login`, `logout`, `shopping-cart`, `shopping-bag`, `heart`, `bell`, `settings`, `filter`, `adjustments-horizontal`, `dots`, `eye`, `eye-off` |
| Contact | `phone`, `mail`, `map-pin`, `clock`, `calendar`, `calendar-event`, `message-circle`, `brand-whatsapp`, `send` |
| Trust | `shield-check`, `lock`, `certificate`, `award`, `star`, `rosette-discount-check`, `thumb-up`, `users` |
| Commerce | `truck-delivery`, `package`, `credit-card`, `receipt`, `tag`, `discount`, `refresh`, `gift` |
| Health | `stethoscope`, `heartbeat`, `activity`, `first-aid-kit`, `pill`, `dental`, `yoga`, `run` |
| Business / tech | `chart-bar`, `chart-line`, `trending-up`, `rocket`, `bolt`, `code`, `cloud`, `database`, `cpu`, `world`, `building`, `briefcase`, `target`, `bulb` |
| Property / travel / food | `home`, `key`, `bed`, `plane`, `car`, `map`, `tools-kitchen-2`, `coffee`, `leaf` |
| Education | `school`, `book`, `certificate`, `pencil`, `brain` |
| Social | `brand-instagram`, `brand-facebook`, `brand-x`, `brand-linkedin`, `brand-youtube`, `brand-tiktok`, `brand-github` |

Buttons with icons: `<a class="btn">Book a visit <i class="ti ti-arrow-up-right" aria-hidden="true"></i></a>`.
For `.btn.has-dot`, put the icon inside the dot: `<span class="dot"><i class="ti ti-arrow-up-right"></i></span>`.
A `.link` adds its own arrow; add `.no-arrow` if you place a Tabler icon in it instead.

---

## 2. The pop-up rule

**Every action button that leads to a short form opens a modal on the same page** instead of
jumping the visitor to another page or far down the page. This keeps them in context and it
is what the user of this skill expects by default. Build these on every site:

| Trigger | Opens |
|---|---|
| Primary CTA ("Book a session", "Get a quote", "Start free", "Request a demo", "Enquire") | Action form modal (section 4) |
| "Log in" / "Sign up" / "My account" | Login / sign-up modal with tabs (section 5) |
| "Read more" / "Learn more" / "View details" on a card, service, team member, review, plan | Read-more modal with the full content (section 6) |
| "Play video", image thumbnails | Wide media modal (`.modal.wide`) |
| Quick view on a product card | Wide modal: gallery left, details and add-to-cart right |
| Newsletter, callback, "Notify me" | Small action form modal (one or two fields) |

When a modal is the wrong tool, use a page or an inline section instead:

- Long forms (more than about six fields, or multi-page checkout): a dedicated page. A short
  first step may still live in the modal.
- Content people will want to link to, share or find through search (articles, full product
  pages, legal text): a real page. "Read more" on a blog card goes to the article.
- Anything that opens on its own without a click: do not. No entry pop-ups, no exit pop-ups.
- A modal on top of a modal: never. Swap the content of the open one.

Always keep a working fallback: the trigger is a real link, `<a href="#contact" data-modal-open="#book">`,
so if scripting fails the visitor still reaches an inline form or contact section.

---

## 3. Modal shell

Built on the native `<dialog>` element: the browser handles focus trapping, the Escape key
and the backdrop. On phones it is a bottom sheet that slides up (thumb-friendly); from 640px
it is a centred card.

```html
<a class="btn" href="#contact" data-modal-open="#book">Book a session</a>

<dialog class="modal" id="book" aria-labelledby="book-title">
  <button class="modal-close" data-modal-close aria-label="Close"><i class="ti ti-x" aria-hidden="true"></i></button>
  <div class="modal-body stack">
    <!-- content -->
  </div>
</dialog>
```

- Width: default 480px; `.modal.wide` is 860px (media, quick view, long read-more).
- Put all dialogs at the end of `<body>`, before the scripts.
- Give each one an `id`, an `aria-labelledby` pointing at its heading, and a close button.
- Closes on: the close button, Escape, a click on the backdrop.
- Design it like the rest of the site: same radius family, fonts and button style. A modal
  that looks like a default browser box breaks the illusion.

## 4. Action form modal

The modal behind the primary CTA. Structure, top to bottom:

1. An `.eyebrow` or `.badge` ("Free first consultation").
2. `h2`: restates the action ("Book your first session").
3. One muted line that removes a worry ("Takes a minute. We reply within one working day.").
4. The form: only the fields needed to act.
5. A full-width submit button repeating the action verb.
6. A reassurance row in small muted text with an icon (`ti-lock` "Your details stay private").

```html
<dialog class="modal" id="book" aria-labelledby="book-title">
  <button class="modal-close" data-modal-close aria-label="Close"><i class="ti ti-x" aria-hidden="true"></i></button>
  <div class="modal-body stack" style="--gap:1rem">
    <span class="badge"><i class="ti ti-calendar-event" aria-hidden="true"></i> Free first consultation</span>
    <h2 id="book-title">Book your first session</h2>
    <p class="muted small">Takes a minute. We call back within one working day to confirm.</p>
    <form class="form" data-form novalidate>
      <div class="field">
        <label for="b-name">Full name</label>
        <input id="b-name" name="name" autocomplete="name" required>
        <span class="error">Please enter your name.</span>
      </div>
      <div class="form-row">
        <div class="field">
          <label for="b-phone">Phone</label>
          <input id="b-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required>
          <span class="error">Please enter a phone number.</span>
        </div>
        <div class="field">
          <label for="b-date">Preferred date</label>
          <input id="b-date" name="date" type="date">
        </div>
      </div>
      <div class="field">
        <label for="b-service">What do you need help with?</label>
        <select id="b-service" name="service" required>
          <option value="">Choose one</option>
          <option>Back pain</option><option>Sports injury</option><option>Post-surgery recovery</option>
        </select>
        <span class="error">Please choose one.</span>
      </div>
      <div class="field">
        <span class="field-label" id="b-time">Preferred time</span>
        <div class="choices" role="radiogroup" aria-labelledby="b-time">
          <label><input type="radio" name="time" value="morning" checked><span>Morning</span></label>
          <label><input type="radio" name="time" value="afternoon"><span>Afternoon</span></label>
          <label><input type="radio" name="time" value="evening"><span>Evening</span></label>
        </div>
      </div>
      <button class="btn block" type="submit">Request appointment <i class="ti ti-arrow-right" aria-hidden="true"></i></button>
      <p class="small muted"><i class="ti ti-lock" aria-hidden="true"></i> Your details stay private. No spam.</p>
    </form>
    <div class="empty" data-form-done hidden>
      <i class="ti ti-circle-check" style="color:var(--brand)" aria-hidden="true"></i>
      <h2>Request received</h2>
      <p>We will call you on the number you gave within one working day.</p>
      <button class="btn ghost" data-modal-close>Close</button>
    </div>
  </div>
</dialog>
```

Field rules (they apply to every form on the site, inline or in a modal). Use a dropdown or
choice chips only where the form really asks the visitor to choose something: an action form
does, a login form and a one-field newsletter form do not, so never invent a field to fit one in:

- Label above the field, always visible. Placeholders are examples, never the label.
- Fields 52px tall, text 16px (smaller text makes iPhones zoom in), one column on phones,
  short pairs side by side from 480px (`.form-row`).
- Set `type`, `inputmode` and `autocomplete` correctly (`email`, `tel`, `name`,
  `current-password`, `new-password`) so phones show the right keyboard and offer autofill.
- Ask for three to five fields. Each extra field loses people.
- Validate when the field loses focus and on submit; show the message under the field
  (`.field.is-invalid` reveals `.error`). Never clear what the visitor typed.
- Submit button: full width, the action in words ("Request appointment", not "Submit"),
  `.is-loading` while sending.
- The form has no back end unless the project has one. Wire it to the project's API if it
  exists; otherwise leave a clear `TODO` at the submit handler and tell the user. Do not
  pretend the data went somewhere.

Choose the fields by industry (see `industry-playbook.md`): a clinic asks name, phone,
concern and date; a SaaS trial asks work email only; an agency asks name, email, budget range
and a message; a restaurant asks date, time, guests, name and phone.

## 4b. Dropdowns, choice chips and dates

**Never leave a browser-default dropdown on the page.** The native list (blue highlight,
square box, system font) ignores the site's design and is the first thing that makes a
polished form look unfinished. This applies to every dropdown anywhere on the site: forms,
filters, sort menus, language and currency pickers, quantity selectors.

- **Six or more options**: write a normal `<select>` inside a `.field`. The script in
  section 11 replaces it with the themed dropdown (`.select`): a button showing the current
  value with a Tabler chevron, and a rounded menu in the site's font and colours, with a soft
  shadow, a tinted highlight and a check mark on the chosen option. The real `<select>` stays
  in the page, hidden, so the form value, `required` validation and the no-script fallback
  all keep working. Add `data-native` to a select to leave it alone.
- **Five options or fewer**: use `.choices` (radio pills) instead. One tap instead of two, and
  every option is visible. Good for time of day, plan, budget range, party size, yes/no.
- **First option as the prompt**: `<option value="">Choose one</option>` shows as muted
  placeholder text until something is picked. It is a prompt, not one of the choices: when a
  brief asks for "8 options", that means 8 real options, with or without a prompt.
- **Keyboard**: the themed dropdown opens with Enter, Space or the arrow keys, moves with the
  arrows, Home and End, chooses with Enter, closes with Escape, and supports typing the
  first letter. It opens upward when there is no room below.
- **Dates and times**: write `type="date"` / `type="time"`; `assets/ui.js` turns them into a
  themed calendar and a themed list of time slots, so no browser picker appears. When only a
  few slots exist, offer them as `.choices` chips ("Mon 12", "Tue 13") instead.
- **Without JavaScript**: give every form `method="post"` (and an `action` once there is a back
  end), so names and phone numbers never end up in the address bar.
- **Nav dropdowns and menus** (a "Services" menu, account menu, sort menu) use the same look:
  white rounded panel, `--shadow-lift`, 44px rows, hover tint. Reuse `.select-menu` styling.
- In React or Vue, build the same component or use a headless one (Radix Select, Headless UI
  Listbox) styled with these tokens. Do not ship the default.

## 5. Login / sign-up modal

One modal with two tabs, so "Log in" and "Sign up" buttons both open it on the right tab.

```html
<a class="link no-arrow" href="/login" data-modal-open="#auth" data-tab="login">Log in</a>
<a class="btn" href="/signup" data-modal-open="#auth" data-tab="signup">Sign up</a>

<dialog class="modal" id="auth" aria-labelledby="auth-title">
  <button class="modal-close" data-modal-close aria-label="Close"><i class="ti ti-x" aria-hidden="true"></i></button>
  <div class="modal-body stack" style="--gap:1.1rem">
    <b class="logo">Brand</b>
    <h2 id="auth-title">Welcome back</h2>
    <div class="tabs" role="tablist" data-tabs>
      <button role="tab" aria-selected="true" data-tab-target="login">Log in</button>
      <button role="tab" aria-selected="false" data-tab-target="signup">Sign up</button>
    </div>

    <form class="form" data-tab-panel="login" data-form novalidate>
      <div class="field">
        <label for="l-email">Email</label>
        <div class="input-icon"><i class="ti ti-mail" aria-hidden="true"></i><input id="l-email" type="email" autocomplete="email" required></div>
        <span class="error">Enter a valid email address.</span>
      </div>
      <div class="field">
        <label for="l-pass">Password</label>
        <div class="input-icon"><i class="ti ti-lock" aria-hidden="true"></i><input id="l-pass" type="password" autocomplete="current-password" required>
          <button type="button" class="peek" data-peek aria-label="Show password"><i class="ti ti-eye" aria-hidden="true"></i></button></div>
        <span class="error">Enter your password.</span>
      </div>
      <div class="row" style="justify-content:space-between">
        <label class="check"><input type="checkbox" name="remember"> Remember me</label>
        <a class="small" href="/forgot" style="font-weight:600">Forgot password?</a>
      </div>
      <button class="btn block" type="submit">Log in</button>
    </form>

    <form class="form" data-tab-panel="signup" data-form novalidate hidden>
      <!-- name, email, password (autocomplete="new-password", hint: "At least 8 characters") -->
      <label class="check"><input type="checkbox" required> I agree to the <a href="/terms" style="text-decoration:underline">Terms</a> and <a href="/privacy" style="text-decoration:underline">Privacy Policy</a></label>
      <button class="btn block" type="submit">Create account</button>
    </form>

    <div class="or">or</div>
    <button class="btn ghost block" type="button"><i class="ti ti-brand-google" aria-hidden="true"></i> Continue with Google</button>
  </div>
</dialog>
```

- The heading changes with the tab ("Welcome back" / "Create your account").
- Include: show/hide password, "Forgot password?", remember me, terms consent on sign-up,
  one or two social sign-in buttons only if the product supports them.
- From 860px you may use `.modal.wide` split in two: the form on one side and a brand panel
  (colour, one line of value, a testimonial) on the other. On phones show the form only.
- These forms are front-end only. Real authentication needs a back end; say so, and never
  store or log passwords in page scripts.
- If the site has no accounts at all (a simple brochure site), leave login out entirely
  rather than adding a fake one.

## 6. Read-more modal

For anything shown as a summary: services, team members, long reviews, plan details, case
studies, policies.

- On the card, clamp the text (`.clamp`, 3 lines) and end with a "Read more" trigger.
- The modal repeats the image or icon, the title, a `.badge` or meta line, the full text
  in short paragraphs or a checked list, and ends with the **primary action** for that item
  ("Book this service"), which swaps to the action form modal.
- Use `.modal.wide` when there is an image: image left, text right from 640px; stacked on phones.

```html
<article class="card">
  <span class="icon-tile"><i class="ti ti-run" aria-hidden="true"></i></span>
  <h3 class="h3">Sports injury rehab</h3>
  <p class="muted clamp">Short summary of the service that is cut after three lines so every card stays the same height...</p>
  <a class="link" href="#services" data-modal-open="#svc-sports">Read more</a>
</article>

<dialog class="modal wide" id="svc-sports" aria-labelledby="svc-sports-title">
  <button class="modal-close" data-modal-close aria-label="Close"><i class="ti ti-x" aria-hidden="true"></i></button>
  <div class="modal-body stack">
    <span class="badge">45 minute sessions</span>
    <h2 id="svc-sports-title">Sports injury rehab</h2>
    <p class="muted">Full description...</p>
    <ul class="stack" style="--gap:.5rem">
      <li><i class="ti ti-check" style="color:var(--brand)" aria-hidden="true"></i> Assessment and movement screening</li>
    </ul>
    <a class="btn" href="#contact" data-modal-open="#book">Book this service</a>
  </div>
</dialog>
```

With many similar items, use one shared modal and keep each item's full content in a
`<template id="more-sports">` next to its card. The trigger carries `data-more="#more-sports"`;
on click, copy the template's content into the modal body before it opens:

```js
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-more]'); if (!t) return;
  document.querySelector('#more [data-more-body]').replaceChildren(document.querySelector(t.dataset.more).content.cloneNode(true));
}, true);   // capture phase, so it runs before the modal opens
```

## 6b. Shops: cart drawer, quick view, tabs on the page

- **A shop has no action form behind its primary button.** The primary actions are "Add to
  cart" on every product and "Shop" in the hero. Build instead: a cart drawer (the `.drawer`
  shell, opened from the nav cart button with a live count; rows with photo, name, a
  quantity stepper, remove, then subtotal and a Checkout link), a quick-view modal (wide
  `.modal` with photo, price, option `.choices`, quantity stepper, Add to cart) and the
  login modal. Keep one small enquiry form ("Ask the team") for the help section.
- **Quantity stepper**: two `.icon-btn` buttons (`ti-minus`, `ti-plus`) around a number, in
  one pill-shaped border; 44px tall.
- **Tabs on the page** (menus, timetables, monthly/yearly prices): wrap the `.tabs` buttons
  and their panels in an element with `data-tabs-root`; the script switches them. Leave
  every panel visible in the HTML and hide the inactive ones from the script at load, so
  the content still shows without JavaScript. With five or more tabs give `.tabs`
  `overflow-x: auto` on phones.
- **Re-opened forms**: reset a form and hide its success message when its dialog closes,
  so a second visit to the pop-up shows the empty form again.

## 7. Success and error states

Every form shows what happened:

- **Success**: replace the form with the `.empty` block (check icon, "Request received", what
  happens next and when, a close button). Optionally also a `.toast`.
- **Error**: keep the form and its values, show a short message above the button
  ("Could not send. Check your connection and try again.").
- **Loading**: `.btn.is-loading`, button disabled, so it cannot be sent twice.

## 8. Mobile menu

Under 960px the nav links hide and a `.nav-toggle` button appears. It opens a `.drawer`:

```html
<button class="nav-toggle" data-modal-open="#menu" aria-label="Open menu"><i class="ti ti-menu-2" aria-hidden="true"></i></button>

<dialog class="drawer" id="menu" aria-label="Menu">
  <div class="drawer-body">
    <div class="row" style="justify-content:space-between">
      <b class="logo">Brand</b>
      <button class="nav-toggle" data-modal-close aria-label="Close menu"><i class="ti ti-x" aria-hidden="true"></i></button>
    </div>
    <nav class="drawer-links">
      <a href="#services" data-modal-close>Services <i class="ti ti-arrow-up-right" aria-hidden="true"></i></a>
      ...
    </nav>
    <a class="btn block" href="#contact" data-modal-open="#book">Book a session</a>
    <p class="small muted" style="margin-top:1rem"><i class="ti ti-phone" aria-hidden="true"></i> 020 1234 5678</p>
  </div>
</dialog>
```

Large display-font links, the primary CTA at the bottom within thumb reach, and the phone
number or social links under it. Links inside close the drawer.

## 9. Sticky action bar (phones)

On phones the hero button scrolls away, so the primary action follows the visitor in a bar
at the bottom of the screen. It appears after the hero leaves the screen and hides when the
footer or final CTA is visible. It is hidden from 960px up.

```html
<div class="action-bar" data-action-bar>
  <a class="btn ghost icon-only" href="tel:+912012345678" aria-label="Call us"><i class="ti ti-phone" aria-hidden="true"></i></a>
  <a class="btn" href="#contact" data-modal-open="#book">Book a session</a>
</div>
```

What goes in it depends on the industry (see `industry-playbook.md`): call plus book for
local services; price plus "Add to cart" on a product page; "Start free" for SaaS.

## 10. The small things checklist

Finished sites have all of these. Add each one that applies; they take little code and are
what people notice is missing.

**In `<head>`**
- `<title>` (brand plus benefit, under 60 characters) and a meta description (under 155).
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
- `<meta name="theme-color" content="...">` matching the top of the page.
- A favicon. Without a file, use an inline SVG data URI in the brand colour with the initial.
- Open Graph tags: `og:title`, `og:description`, `og:image`, `og:type`.
- `lang` on `<html>`. Font preconnect. Tabler stylesheet.

**Global**
- `.skip-link` ("Skip to content") as the first element in `body`.
- Sticky nav that gains a background and hairline after scrolling 20px.
- Active nav link state; smooth scrolling to anchors with `scroll-margin-top` on sections so
  headings are not hidden under the sticky nav.
- `::selection` colour (already in base.css), visible focus rings.
- Hover, active, focus and disabled states for every button, link, card and field.
- `.to-top` button after 600px of scrolling.
- Custom scrollbar only if subtle; never hide the page scrollbar.

**Trust and conversion**
- An optional `.announce` bar above the nav (offer, opening hours, new feature), closable.
- A proof detail beside the hero button (rating, client count, guarantee).
- A reassurance line under every form button.
- `.fab` WhatsApp or chat button where that is how customers reach the business.
- `.cookie` notice only if the site uses analytics or tracking: Accept and Decline with equal
  weight, remembered after the choice.

**Content states**
- Image loading: `loading="lazy"` below the fold, `width` and `height` or `aspect-ratio` set
  so nothing jumps, `.skeleton` while data loads.
- Empty states (`.empty`) for search, cart, filters: icon, one line, one action.
- A 404 page: large "404", one friendly line, a button home and a search or key links.
- Long text clamped with a read-more trigger rather than uneven cards.
- External links marked with `ti-external-link` and `rel="noopener"`.
- `tel:` and `mailto:` links on every phone number and email; the address links to a map.

**Footer**
- Logo and one-line description, link columns, contact details, social icons (Tabler
  `brand-*`), newsletter `.subscribe`, the current year, and links to Privacy and Terms.

## 11. Scripts

The script is a file: `assets/ui.js`. Copy it into the project unchanged and load it at the
end of `<body>`, before any page-specific script. For a single-file page paste its whole
contents into a `<script>`. No dependencies.

```html
<div class="toast-zone" aria-live="polite"></div>
<script src="assets/ui.js"></script>
```

What it does, and the hooks it looks for:

| Behaviour | Hook |
|---|---|
| Pop-ups and drawer | `data-modal-open="#id"`, `data-modal-close`, `data-tab` |
| Tabs, in pop-ups or on the page | `data-tabs-root`, `data-tab-target`, `data-tab-panel` |
| Themed dropdown | any `.field select` (opt out with `data-native`) |
| Themed calendar | any `input[type="date"]`; `min`, `max` and `data-placeholder` are honoured |
| Time slots | any `input[type="time"]`; `min`, `max`, `step` set the slots |
| Number stepper | any `input[type="number"]` |
| Forms | `form[data-form]` with a sibling `[data-form-done]`; themed errors; reset on close |
| Toast | `toast("message")` |
| Nav, back to top, action bar | `data-nav`, `data-hero`, `data-action-bar`, `data-bar-hide`, `.to-top` |
| Current page | `aria-current="page"` is set on matching header and drawer links |

Pages share this file, so page-specific code must check an element exists before using it.
Style the stuck nav, for example
`[data-nav].is-stuck { background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(14px); box-shadow: 0 1px 0 var(--line); }`
and give sections `scroll-margin-top: 90px`.

In React or Vue, the same behaviour maps to one `Modal` component wrapping `<dialog>` with an
`open` prop, and a small context or store that holds which modal is open.
