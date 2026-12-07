# MediSlash Home v3: the approved house style (2026-12-07)

This is the home page style the MediSlash owner shaped and approved step by step in the canvas. For any MediSlash website page (medislash.in v2), build to this style. Do not drift back to anything listed under "Rejected".

- Canvas: https://claude.ai/artifact/2DRm1WxBrM1VduMT6o3Huc. The boards are `HomeV3.dc.html` (desktop, 1440) and `Phone_HomeV3.dc.html` (390, which imports HomeV3 with `mobile=true`).
- All design work happens in the canvas artifact only, never on production sites, folders or the database.

## Tokens

| Token | Value | Use |
|---|---|---|
| Page | `#F3F6F1` (sections `#F4F7F8`) | Body background |
| Anchor | `#0B3446` | Headings, primary button, dark tiles |
| Ink soft | `#50636B`, `#3E525A` | Secondary text |
| Blue | `#1E75BD` / `#1E8AD6` | Arrow circles, eyebrows, the Find a doctor tile |
| Green | `#1A8A57` / `#2FBF7A` | Savings, "% off" badges, ticks |
| Mint tint | `#E6F5EE` / `#E3F5EC` | Offer pills, green soft buttons |
| Red | `#D9544B` | Emergency only |

- **Font:** Geist from Google Fonts, weights 300 to 700.
  - Display class `.d`: weight 600, letter-spacing -.045em, line-height 1.02.
  - Body text is 14 to 17px.
- **Container:** `.w` is max 1320px wide, with side padding `clamp(16px, 3vw, 40px)`.
- **Radius:** big panels 30 to 44, cards 22 to 30, inner photos 16 to 20, buttons and chips pill-shaped.
- **Colours:** blue and green only, with red only for emergency. Never put large solid blue and solid green blocks side by side.

## Components (copy these)

- **`.pb` primary button:**
  - 54px tall pill on the anchor colour, with a detached 42px blue round arrow `i` on the right.
  - On hover the arrow rotates 45 degrees.
  - Can be inverted to a white fill with anchor text.
- **`.da` arrow circle:** 38 to 44px round, with the arrow icon `M7 17 17 7M8 7h9v9`. On hover inside a link it rotates 45 degrees.
- **`.eb` eyebrow:** 16px, weight 500, blue, sentence case. Never use "/" in titles or labels.
- **`.glass`:** 135-degree white gradient (.62 to .34), `backdrop-filter: blur(32px) saturate(1.9)`, a light border and an inset top highlight.
  - Use it only on things that float over colour or photos.
  - Put soft blurred colour orbs behind it (`filter: blur(110-140px)`, inside an `isolation: isolate` panel, at `z-index: -1`).
- **Stats:** a small icon tile plus a number plus a label.
- **Offer pill:** green fill with white text ("50% off OPD"), or mint fill with green text.
- **Icons: Tabler icons only (outline, MIT, https://tabler.io/icons), across the whole site** (owner decision 2026-12-07). Use the official path data, viewBox 24, `fill="none" stroke="currentColor" stroke-width="2"` (1.75 at 24px and up), round caps and joins. Sizes: 18 to 24, 16 in chips. No emoji, no other sets, no hand-drawn paths. Phone, WhatsApp, user and location icons go next to those actions in the header and footer. Common picks: phone, brand-whatsapp, user, map-pin, search, arrow-up-right, chevron-right, check, calendar-event, stethoscope, building-hospital, microscope, test-pipe, ambulance, report-medical, rosette-discount, currency-rupee.

## Section patterns that were approved

1. **Header:** a glass pill containing:
   - the logo mark and wordmark;
   - the nav links;
   - the location;
   - red "Emergency 87904 06635";
   - a WhatsApp circle;
   - Sign in with a user icon;
   - a Book `.pb`.
2. **Partners strip:** a slim white pill reading "Our trusted partners" with a marquee of logo chips, faded at both edges.
3. **Hero:**
   - A frosted light panel holding:
     - the headline ("Hospital visits and top doctors, for less.");
     - one concrete line;
     - two buttons and a text link;
     - a partner logo stack;
     - 4 stat cards.
   - A glass finder bar docked to the bottom edge, with Doctor, Hospital and Lab test tabs, a search field and a Search button.
   - A deep packages card on the right with All, Men and Women tabs and real package prices.
   - A small emergency card under the packages card. Emergency lives only in the hero: no separate emergency band.
4. **Three service tiles:** Find a doctor (blue), Hospitals (white) and Lab tests (dark navy).
   - Each is about 200px tall on desktop and about 185px on phones.
   - Title and line sit low, just above the bottom content. Not top-left.
   - Find a doctor: three real doctor photos fanned on white frames on the right; speciality chips, then the arrow right after the chips.
   - Hospitals: a 2-by-2 grid of real hospital photos on the right, with the "100% off OPD" green circle centred where the four photos meet. The action is one mint pill button, "Free OPD at Sravani" plus a green arrow circle, under the text.
   - Lab tests: the photo sits in a curved shape on the right, fully visible with nothing on it. On the left is a plain tick list (Up to 75% off, Reports online, Sample from home) with the blue arrow right after it.
   - No gradient fades over tile photos and no frosted labels on photos.
5. **Offers marquee:** a white pill marquee of real offers separated by green asterisks.
6. **Care beyond the clinic visit:** six photo cards. Each has the photo on top with a white fade at its foot, a tag chip, title, one line and a blue arrow.
   - Desktop shows 3 across. Phones get a sideways swipe row, not a long stack.
7. **Specialties:** copied from the tourism site's SpecialtyShowcase.
   - Header block: an uppercase kicker with a short blue line, "Specialties", a lead line, a white "1,560+ Verified doctors" pill with three faces, and prev/next round arrows (next filled blue).
   - Grid: 5 across on desktop and 2 on phones, 10 per page.
   - Each white card has:
     - a soft blue or green corner wash;
     - a faded copy of the icon at the top right;
     - a 72px icon tile;
     - the name and "248 + doctors";
     - a white round chevron.
   - Below the grid: an "All 40 departments" `.pb`, then the "What's bothering you?" chips.
8. **Hospitals:** heading "Save on every hospital visit. Up to 100% off OPD." with no hospital named or featured.
   - 8 equal cards, 4 across, ordered by OPD discount. Each has:
     - a photo with a green "% off OPD" badge;
     - the logo tile half over the photo seam;
     - name and "N locations in Hyderabad";
     - grey "Labs x% off" and "IPD x% off" chips;
     - a blue arrow.
   - Phones get a swipe row.
9. **Diagnostics:** a mint-to-sky rounded panel.
   - Left: the heading, one line, three glass stat chips, and the `.pb` "View all 113 lab centres".
   - Right: 2-by-2 full-photo lab cards. The photo covers the whole card, with a green offer pill at the top left and a frosted white strip at the bottom holding the name, area and arrow.
   - Phones stack them one per row.
10. **Remaining sections, in this order:** doctors (neutral `#EEF1F4` photo backgrounds, never colour-blended), our promise and why us, patient stories, how a visit works, articles (image cards with gradient fades), FAQ, then explore services and cities.
11. **Closing call to action:** "Need help booking?" with phone and WhatsApp buttons, app links and a cut-out doctor.
    - Then a dark footer with icons for phone, WhatsApp, email and address, social buttons and a giant faded wordmark.
    - Desktop has floating WhatsApp and Call buttons. Phones have a sticky bar with Call, WhatsApp and Book.

**Section order follows current medislash.in:** partners, hero, services, specialties, hospitals, labs, doctors, promise, stories, how it works, articles, FAQ, explore, CTA, footer.

## Rejected (do not repeat)

- Anything that looks AI-made:
  - gradient promo tiles;
  - only-green palettes;
  - "/" in titles;
  - doctors blended into colour.
- A separate emergency section after the hero.
- Gradient-faded photos inside the three service tiles.
- Frosted labels or arrows sitting on top of photos in tiles.
- A featured (larger) hospital card, or a heading that names one hospital.
- Small thumbnail lab cards. Lab cards are full-photo.
- Tall service tiles with the title at the top left.

## Canvas gotchas

- **Images:**
  - Every image must be uploaded as an artifact asset and referenced as `/_blob/<id>`.
  - Relative `img/x.webp` paths break in the canvas whenever they come from data (`{{ h.photo }}`), even though they work in a local preview.
  - Keep a key-to-id map (`const B = {...}; const im = k => '/_blob/' + B[k]`).
- **Spaces around holes:** text around `{{ hole }}` loses its spaces ("Labs {{x}} off" renders as "Labs10%off"). Build the whole string in `renderVals()`.
- **Box sizing:** tiles are content-box, so `min-height` excludes padding.
- **Frame height:** the canvas caps frames at 8000px tall and may rewrite `canvas.json` itself. Read the live index before sending one, and prefer publishing only the page files.
- **Before every publish:** read the live page file. The owner also edits in the canvas.
