---
name: velbee-design
description: The approved VelBEE brand and UI kit (deep burgundy and lime, the Velbee Neo typeface, dark side rail) and its five designs, the Workspace, Console, Admin, Website and Mobile app. Use whenever designing, building, restyling or reviewing any VelBEE screen, website page, mobile app screen, component, page, modal, table, form, chart, animation, clickable prototype, client demo, email or mobile-responsive view, in HTML or Next.js with Tailwind, even if the user only says "make the leads page" or "add a popup". It supplies the tokens, the component kit, the layout shell, the stage and status colour meanings, and the checks that keep VelBEE looking like one product and not AI-made.
---

# VelBEE design

VelBEE is a sales CRM for Indian real estate builders and brokers. The founder approved this kit on 2026-12-13 after rejecting seven earlier looks, mostly for looking AI-made, and approved the full clickable prototype with its side menu and motion the same day. Treat it as fixed: build from it, do not redesign it. If the founder asks for a change to the look, change the kit first, then the screens.

## The designs (all listed in `references/designs.md`)

One brand, six designs: Workspace, Console, Admin, Website, Mobile app and Emails. Pick the surface first, then copy its layout. They are published as separate links and are never mixed.

| Surface | Who uses it | Look at | Shell | Notes |
| --- | --- | --- | --- | --- |
| Workspace | Builder and broker teams | `assets/workspace.html#page` | Dark side menu, top bar, `.dash` grid and tables | The main product. Sell, Talk, Stock, Grow. |
| Console | The customer company's owner | `assets/console.html#con-page` | Same shell, its own menu: organisation, workspaces, people, modules, plan, usage, security | No leads or sales data here. |
| Admin | VelBEE's own staff | `assets/admin.html#adm-page` | Same shell, platform menu: companies, plans, billing, support, health, website, staff, audit | Looking into a company is view-only, has a reason and is logged. |
| Website | Visitors | `assets/website/*.html` | Marketing layout (`website/site.css`, `website/site.js`): big headlines, layered sections, product screens in laptop and phone frames | Same colours and font, richer composition. No plain stacked sections. Never claim a connector works: "Ready to connect". |
| Mobile app | Builder and broker teams on a phone | `assets/mobile/index.html#screen` | Top bar, five bottom tabs (Today, Leads, Calendar, Inbox, More), side drawer, bottom sheets; light and dark | See "Mobile app" below. |

Console and Admin pages come from the same `kit.css`; change the kit, not one surface, when a part changes.

## Mobile app

Staff app for Android and iPhone, to be built in Flutter later (design only now). Source: `ui-kit/mobile/` in the docs, described in `assets/mobile/README.md`; `python mobile/build.py` builds it and `node mobile/check.mjs` tests it.

- Same tokens, font, icons, tags, status colours and sample data as the Workspace. Only the layout changes.
- Night bottom tab bar with a burgundy active tab. One burgundy floating or footer button per screen. 44px controls.
- Lists of rows and cards, never shrunk tables. Actions and short forms open as bottom sheets; yes/no questions as a centred box; main navigation also as a night side drawer.
- No native select or date picker: `M.field` opens the VelBEE option sheet and calendar.
- Every list has empty, loading, error and offline states.
- Dark mode is a token override on the phone frame (`m.css`); burgundy and lime stay the same.
- Phone-only screens: fingerprint unlock, QR check-in, speak an update, scan a card, offline queue, forced update, account deletion.

## Emails

Emails use the **website** look (white page, soft pink, yellow, blue or green hero block, photos, product cards, burgundy footer card), not the app shell. Read `references/email.md` and copy a template from `assets/email/templates/`. The 34 approved emails and their subjects are in the VelBEE docs, `docs/modules/02-design-system/emails/`.

## Logo

The logo is the bee V beside the name VelBEE (burgundy `#61121F` Vel, lime `#B0D11C` BEE). The tagline lockup, Grow. Innovate. Lead., is for large uses only (`velbee-logo-tagline-*` in the pack). Use the files in `assets/logo/`, never redraw or type it: `velbee-logo-colour.svg` on light, `velbee-logo-on-dark.svg` on burgundy or night, `velbee-logo-burgundy.svg` on lime, the `velbee-mark-*` files where only the bee fits. Classes: `.brand-logo`, `.brand-mark`. Copy `assets/logo/` with the kit. All other formats are in `D:/cimu-2026/velbee/velbee-logo/`.

## What this skill can do

| Ask for | You get |
| --- | --- |
| "Make the VelBEE leads page" | One screen in the app shell, built from kit parts, with sample data, empty and error states, desktop and phone layout |
| "Add a pop-up to book a visit" | A modal, drawer or menu from the kit, with themed dropdowns, date field and validation wording |
| "Add a new module to the prototype" | New pages in `prototype.html`, linked from the side menu, with every control doing something |
| "Make this animated" | The kit's calm motion (see Motion), never anything louder |
| "Prepare a client demo" | The clickable prototype tuned for the story: sample data, flows from enquiry to booking |
| "Build it in Next.js" | The same screens as React components on the tokens (`references/stack.md`) |
| "Colours for Flutter or PDF" | Token values and layout rules for other tools |
| "Make an email" | A table-based HTML email in the website look, with subject, preview text, hero colour for its group, placeholders for images and links (`references/email.md`) |
| "Review this screen" | A check against this file: what is off-brand, unprofessional or missing |

The workspace covers: account and sign-in, dashboards, leads and contacts, pipeline and tasks, site visits, inventory and bookings, price lists and documents, inbox and WhatsApp tools, calls and AI voice agents, partners, automation, reports, team tools and settings.

## Files

| File | Use it for |
| --- | --- |
| `assets/tokens.css` | Every colour, font, radius, space and size. The source of truth. |
| `assets/kit.css` | Every component and the screen shells. Copy it, do not rewrite it. |
| `assets/base.css` | Base rules (focus ring, reduced motion, overflow). |
| `assets/kit.js` | Behaviour: themed dropdown, date field, dialog open and close, toast, tabs, chips. No library. |
| `assets/index.html` | Brand page: logo, colours, status meanings, type, shape, icons, wording. |
| `assets/components.html` | Every component, rendered. Copy markup from here. |
| `assets/screens.html` | Dashboard, inbox, leads, pipeline. Copy layouts from here. |
| `assets/prototype.html` + `assets/proto.js` | The whole product, clickable: 216 pages (account, workspace, organisation owner console, VelBEE platform admin, buyer, partner and public pages). Before designing any VelBEE page, open its page here (`prototype.html#name`) and copy that layout. `assets/proto.css` has the month calendar, printed-sheet and motion styles. |
| `assets/connect.js` | The connector setup pages (field mapping, rules, test, history). |
| `assets/editors.js` | Enquiry form editor, lead fields and lead import. |
| `assets/proto-live.js` | Makes the prototype work: sort, search, filter, row actions, forms that add rows, board drag, numbers that change by period and count up. Nothing is saved. |
| `assets/crm.js`, `assets/estate.js` | Prototype scripts: leads, contacts, dashboards, rules, broker view; pipeline, visits, inventory, bookings. |
| `assets/messaging.js`, `assets/agents.js`, `assets/ai.js` | Inbox tools and chatbots; phone lines (SIP or provider), AI voice agents, call campaigns; AI chat agents, knowledge, automation. |
| `assets/work.js`, `assets/settings.js` | Partners, reports, team, HR, support, store; company settings, plan and billing. |
| `assets/console.js`, `assets/admin.js`, `assets/public.js` | Organisation owner console, VelBEE platform admin, sign-in, buyer and partner pages. |
| `references/components.md` | Class names and markup for each component. Read before building. |
| `references/tokens.md` | Hex value of every colour token, for Flutter and other tools. |
| `references/designs.md` | Catalogue of every design: live links, files, how to open a page, all page and screen names. Read first when copying an existing page. |
| `references/screens-plan.md` | The full design plan by area: what every workspace page has. |
| `references/email.md` | Email layout, hero colours, type, email-safe rules and words. Read before any email. |
| `assets/email/` | Email build script, images and four sample templates (welcome, invoice, payment failed, daily digest). |
| `references/stack.md` | How to use the kit in Next.js with Tailwind and in Flutter. |

Open the three HTML files in a browser to see the kit. They need tokens.css, kit.css, base.css and kit.js beside them.

The kit's home in the project is `velbee-docs/docs/modules/02-design-system/ui-kit/` (with the page sources and `assemble.py` in `source/`). The `assets/` folder here is a copy. When the kit changes, change it there and copy the files here, so the two stay the same.

## How to work

1. Read `references/components.md`. Find the parts the screen needs in `assets/components.html` and the closest layout in `assets/screens.html`.
2. Build the screen only from kit parts and tokens. If a part is missing, design it in the kit's language, add it to the kit in the VelBEE docs (module 02, `ui-kit/`), copy it to `assets/` here, then use it.
3. Fill it with believable Indian real estate sample data (₹ in L and Cr, BHK, project and locality names). Never real builder names, never invented metrics presented as real.
4. Check it against "Before you hand over" below.

## The brand in one minute

- **Two brand colours only.** Deep burgundy (`--color-brand-700`, #61121F) does the work: the primary button, the main number card, the booked column, charts, selected items. Lime (`--color-lime-500`, #B0D11C) is the highlight: a call waiting, a due count, the one chart value that matters.
- **Lime is rare.** More than three lime things on a screen means remove some. Text on lime is `--color-lime-ink`, never white.
- **Night** (`--color-night`) is the near-black of the side rail, toasts and the bulk action bar. It is not a brand colour.
- **Neutrals are warm:** `--color-paper` for the page, `--color-surface` for cards, `--color-ink` and `--color-muted` for text, `--color-edge` for field and button borders.
- **Fonts:** Velbee Neo only (VelBEE's own typeface, `assets/fonts/`, copy it with the kit). 700 for headlines and large numbers, 600 for titles, 500 for labels and buttons, 400 for body. Sentence case, no capitals for emphasis, no letter-spacing, no italics. Source and all formats: `D:/cimu-2026/velbee/font/velbee-neo/`.
- **Shape:** radius 8 inside controls, 12 for buttons and fields, 20 for cards and modals, pill for tags, avatars and icon buttons. Controls are 36px high, 44px on phones and for the main action in a modal. Table rows are 48px.
- **Depth comes from colour:** white cards on warm paper. Only floating things (menus, modals, toasts) have a shadow.
- **Icons:** Tabler Icons, outline, 1.75 stroke. Never emoji.
- **Form controls:** no browser-default control anywhere. Checkbox is a burgundy box with a white tick, radio a burgundy ring and dot, switch burgundy when on. A dropdown is a normal `<select class="select">` that `kit.js` turns into the VelBEE list (soft burgundy row and a tick on the chosen option). A date is a `.dd--date` field that opens the kit calendar. Never ship a native select menu or native date picker.

## Stage, status and action colours

These are not brand colours. Each means one thing everywhere, and the word is always shown beside the colour.

| Colour | Lead stage | Also means |
| --- | --- | --- |
| Blue | New | Unit booked, cold lead, info |
| Teal | Contacted | |
| Amber | Visit booked | Warm lead, on hold, payment due, warning |
| Violet | Visit done | |
| Orange | Negotiation | |
| Green | Booked | Available, paid, success |
| Red | | Hot lead, overdue, error, delete |
| Grey | Lost | Sold, closed, not assigned |

Each colour has `--st-<name>-bg` (soft fill), `--st-<name>-fg` (text on the fill) and `--st-<name>` (solid, for a column top or chart).

Channels, portals and lead sources are never plain tags. Use a provider chip (`.src`): a small mark in the provider's own colour (`--src-<name>` tokens), then the name. WhatsApp, Instagram, Facebook, Meta ads, Google ads, Call, SMS, Website, Walk-in, Broker, 99acres, MagicBricks, Housing and NoBroker are in the kit. For a new provider add a `--src-` token and a `.src--name` class. The marks are simple icons and letter marks, not official logo files: use the official file where the provider's brand rules ask for it.

Buttons: burgundy is the main action, one per screen or modal. Lime is urgent and live, such as answering a ringing call. Outline is everything else. Red removes something and always asks first in a confirm modal.

## Layout

- Every desktop screen sits in the app shell: a dark side menu on the left (`.app` > `.rail.rail--side` + `.app-main`). It is open by default with the VelBEE name, the workspace, items with labels grouped Sell, Talk, Stock and Grow, then All areas, Help, Settings and the person. An arrow closes it to icons (`.is-collapsed`), where each icon shows its name on hover. The active item is burgundy. The kit's icon-only `.rail` is not used for the workspace.
- Above every page is a top bar (`.shellbar`): search with Ctrl K, New lead, and the notification bell with its count.
- Area tabs (`.subtabs`) show only on an area's main pages, never on a detail page such as one lead or one booking.
- The top pill menu is not used for main navigation.
- The inbox puts its folders, conversation list, thread and buyer panes inside the same shell (`.inbox`).
- A page starts with `.app-bar`: title and one line of context on the left, the page's own buttons on the right. Search and the bell live in the top bar, not here.
- The dashboard is a 12-column grid of cards (`.dash`, with `.s3` to `.s9` spans). The first number card is burgundy; the rest are white.
- Lists are tables first, cards second. A table has a toolbar (search, filter, chips), the rows, and a footer with the count and page numbers.
- The mobile app design was started on the founder's request on 2026-12-14; building it in Flutter waits until all prototypes are approved. Every web screen must still be responsive: on a phone browser the rail becomes a bottom bar, columns stack, tables scroll sideways with the first column pinned (`.pin`), and modals sit at the bottom of the screen.

## Tables, boards and pictures

- Table cells stay on one line; a sentence cell (`.is-long`) may wrap. A table that is too wide scrolls sideways inside its card. Never let names or dates wrap to three lines.
- Buttons in a table row sit side by side.
- The pipeline board is one row of stages that scrolls sideways. Stages never wrap to a second row.
- Where a photo will go, use the drawn floor plan or building (`.photo--art`), never an empty grey box. Say plainly that real project photos are still needed.

## Motion

Calm and corporate: things settle into place, nothing bounces, spins or loops (a loading spinner and skeleton are the only exceptions).

- A page's blocks rise in one after another; number cards follow each other and their numbers count up once.
- Bars grow from the bottom, funnel and meter bars fill from the left, gauge and donut ease in, table rows fade in from the top.
- Pop-ups ease up with the scrim fading in, and slide up as a sheet on phones. Toasts, menus, the call bar and chat bubbles ease in.
- Hover: deal cards lift 2px, arrow buttons nudge, menu icons grow slightly, primary buttons gain a soft shadow.
- 120 to 700ms with `--ease-out`. Animate only `transform` and `opacity`. Everything is inside `@media (prefers-reduced-motion: no-preference)`, and a count-up must always end on the true number.

The source is `ui-kit/source/proto/motion.css` in the docs.

## What must never appear

The founder rejected these. Any of them makes the screen look AI-made:

- Purple or violet as a brand colour, purple-to-blue gradients, neon glow, glowing orbs, glass blur cards.
- A gradient "AI" or "Premium" promo card. AI features look like the rest of the product.
- Gradients on buttons, headings or cards. Colours are flat.
- Emoji as icons, decorative dots, eyebrow labels, capitals with letter-spacing.
- A third brand colour, or brand burgundy used for a status.
- Browser-default dropdown menus, date pickers, checkboxes or blue selection colours.
- Card inside a card, a border and a shadow on the same card, icon tiles on number cards.
- Trend arrows or percentages nobody measured.

## Product rules that affect design

- Every list and card has empty, loading and error states, and each says what to do next.
- Every screen works with AI switched off. AI text is always marked "Suggested reply, not sent" in a dashed box and is never sent on its own.
- Wording is plain and short. Buttons are verbs ("Book a site visit", not "Submit"). Errors say what to do next and never blame the user.
- Say "ready to connect" for a connector until it has carried real traffic.
- Sign-in is email and password only: never design OTP, MFA or 2-step screens.
- VelBEE never calculates or pays commission: never design a commission calculator.
- No email mailbox inside the CRM.

## Before you hand over

1. Every colour, font, radius and space is a token. No raw hex, px radius or font name in the screen.
2. One burgundy primary button per screen or modal. Lime used three times or fewer.
3. Each status tag uses the colour from the table above, with its word.
4. The screen sits in the app shell with the rail. On a 375px phone there is no sideways scroll and tap targets are at least 44px.
5. Empty, loading and error states exist.
6. No browser-default control is visible: dropdowns, dates, ticks, radios, search and file inputs all use the kit.
7. Every control has a visible focus ring; on dark and burgundy surfaces the ring is lime.
8. Nothing from "What must never appear" is on the screen.
9. Look at every changed page by eye at 1280, 1440 and 375px before saying it is done: no squeezed or overlapping parts, no menu that does not belong, no empty grey boxes, no dead control. Say plainly what is still a placeholder.
10. If Node and the Hallmark skill are available, run `node <hallmark-dir>/scripts/sloplint.mjs <files> --genre modern-minimal --scope app --render` and fix every FAIL.
