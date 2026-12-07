# Style directions

Eleven art directions, each distilled from the reference designs. Pick one. Leave
`assets/base.css` unchanged and paste the direction's `:root` block *after* it, so it
overrides the defaults. Add its Google Fonts link and follow its notes. If the user has brand colours, keep the structure (which colour is background, which
is the large brand fill, which is the rare spark) and swap in their values.

Contents: 1 Soft Organic, 2 Gallery Minimal, 3 Pastel Product, 4 Playful Pop, 5 Mega Type,
6 Immersive Colour, 7 Dark Glass, 8 Electric Commerce, 9 Industrial Editorial, 10 Shaped
Block, 11 Photo Editorial, then "Adapting a direction".

Font link pattern (replace the family part):
`<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">`
Add `<link rel="preconnect" href="https://fonts.googleapis.com">` and
`<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` before it.

---

## 1. Soft Organic

**For**: therapy, clinics, wellness, spa, yoga, hospitality, cafes, childcare.
**Feels**: calm, warm, human, trustworthy.

```css
:root {
  --bg: #ffffff; --surface: #f6f7f4; --ink: #14201a; --muted: #6a736e; --line: #e6e9e4;
  --brand: #235c43; --on-brand: #ffffff; --accent: #ffcb05; --on-accent: #14201a;
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-body: "Plus Jakarta Sans", system-ui, sans-serif;
  --weight-display: 600; --track-tight: -0.03em;
  --r-md: 20px; --r-lg: 28px; --r-xl: 44px;
}
```

Alternative palettes: cream `#f9f4ea` + coral `#e8625f` (spa); sand `#f4efe6` + terracotta
`#b8562f`; mist `#f2f6f7` + teal `#1f6f78`.
Fonts: Plus Jakarta Sans only (400 to 700). Add Caveat for handwritten notes.

**Signature moves**: notch (headline on white tabs carved into the hero photo), glass `pin`
labels on photos, spin badge on an image corner, handwritten `.hand` notes with a drawn
arrow, floating emoji circles on the accent CTA island, dashed-ring button.
**Buttons**: pill, brand fill, nested circle arrow (`.btn.has-dot`).
**Rhythm**: white hero, white services row of four soft cards, brand island with numbered
list and photo, white testimonials, accent island CTA, minimal footer.
**Avoid**: dark sections, sharp corners, heavy shadows, more than one emoji per card.

## 2. Gallery Minimal

**For**: creative tools, portfolios, studios, communities, AI image products, events.
**Feels**: confident, clean, the work is the hero.

```css
:root {
  --bg: #ffffff; --surface: #f4f4f4; --ink: #0d0d0d; --muted: #666666; --line: #e8e8e8;
  --brand: #151515; --on-brand: #ffffff; --accent: #2f5bea; --on-accent: #ffffff;
  --font-display: "Poppins", system-ui, sans-serif;
  --font-body: "Poppins", system-ui, sans-serif;
  --weight-display: 600; --track-tight: -0.04em;
  --r-md: 18px; --r-lg: 24px; --r-xl: 32px;
}
```

Fonts: Poppins only (400 to 600).

**Signature moves**: fan (curved 3D row of cards under a huge centred headline), hang
(portraits at staggered heights on thin lines over `.col-lines`), tilted chat-bubble tags
(`.cursor-tag` or a small rotated pill) in two accent colours.
**Buttons**: ink pill (`.btn.ink`, the palette's `--ink`, not its brand colour) plus a plain text link beside it.
**Rhythm**: almost everything white and centred, so vary with scale: giant headline, then a
wide visual, then a narrow text block. Colour comes only from the imagery and two small tags.
**Avoid**: strong coloured backgrounds in the hero and galleries (lower sections may still use a soft tinted panel and one brand island for rhythm), borders on cards, more than one button style.

## 3. Pastel Product

**For**: SaaS, CRMs, dashboards, fintech, productivity, B2B tools, apps.
**Feels**: friendly, clear, modern, capable.

```css
:root {
  --bg: #fbfbfd; --surface: #f4f5f9; --ink: #14151a; --muted: #686b78; --line: #e7e8ef;
  --brand: #4b5fd6; --on-brand: #ffffff; --accent: #c9b6ff; --on-accent: #14151a;
  --font-display: "Inter Tight", "Inter", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --weight-display: 500; --track-tight: -0.035em;
  --r-md: 14px; --r-lg: 20px; --r-xl: 28px;
  /* tile pastels for the product mock */
  --t-pink: #ffc9f0; --t-lilac: #d9cffc; --t-yellow: #ffe94d; --t-blue: #cfe3fb;
}
```

Fonts: Inter Tight for headings, Inter for body.

**Signature moves**: `.sky` pastel gradient behind the hero, a product dashboard built in
HTML rising out of the hero (white card, pastel stat tiles, mini bar chart), two-tone
headings (`.tone`), gradient key words (`.hl-grad`), bento feature grid, integrations orbit,
vertical review wall.
**Buttons**: small (40 to 44px), radius 10 to 12px, dark fill, with a white outlined twin.
**Rhythm**: sky hero centred, logo row, eyebrow + two-tone heading before every block,
bento (2 wide, then 3), steps beside a visual, stats grid, review wall, two-column FAQ,
CTA with a product peek, newsletter footer.
**Avoid**: saturated primaries, big type weights above 600, stock photos.

## 4. Playful Pop

**For**: education, courses, kids and youth brands, consumer apps, community, creators.
**Feels**: energetic, friendly, bold.

```css
:root {
  --bg: #f6f6f4; --surface: #ffffff; --ink: #0b0b0b; --muted: #55585a; --line: #0b0b0b;
  --brand: #26c06b; --on-brand: #0b0b0b; --accent: #ffd633; --on-accent: #0b0b0b;
  --font-display: "Urbanist", system-ui, sans-serif;
  --font-body: "Urbanist", system-ui, sans-serif;
  --weight-display: 800; --track-tight: -0.045em;
  --r-md: 18px; --r-lg: 26px; --r-xl: 40px;
}
```

Fonts: Urbanist only (500 to 800).

**Signature moves**: blob with hard offset shadow behind a cut-out person, `.sticker` cards
tilted 3 to 5 degrees, `.btn.pop` hard-shadow buttons, a stack of outline `.chip` tags with
one solid, a pill-shaped video thumbnail, a row of overlapping round icon buttons, a small
decorative row of pills and circles in brand colours.
**Buttons**: pill, brand fill, 2px ink border, 4px hard shadow.
**Rhythm**: very large left-aligned headline over three lines, visual on the right, stats and
media strip beneath. Borders are 2px ink throughout.
**Avoid**: soft blurry shadows, thin fonts, gradients.

## 5. Mega Type

**For**: agencies, festivals, fashion, sport, bold personal brands.
**Feels**: loud, confident, graphic.

```css
:root {
  --bg: #ffffff; --surface: #f5f5f5; --ink: #050505; --muted: #4a4a4a; --line: #1a1a1a;
  --brand: #ff5a26; --on-brand: #ffffff; --accent: #ff5a26; --on-accent: #ffffff;
  --font-display: "Archivo Black", "Archivo", system-ui, sans-serif;
  --font-body: "Urbanist", system-ui, sans-serif;
  --weight-display: 900; --track-tight: -0.04em;
  --r-sm: 6px; --r-md: 10px; --r-lg: 16px; --r-xl: 24px;
  /* one distinct colour per person / item shape */
  --s1: #ff5a26; --s2: #2f6bff; --s3: #7a6cf0; --s4: #b877d9;
}
```

Fonts: Archivo Black for the mega word and headings, Urbanist for body.

**Signature moves**: one word set at `--fs-mega` spanning the full width with a small
`.mega-tag` label overlapping it, `.popout` people rising out of four different coloured
geometric shapes, corner `.glow` lights, stats separated by vertical rules.
**Buttons**: rectangular (`.btn.square`), accent fill, with a text link plus arrow.
**Rhythm**: hero is word, then row of four shapes, then a bottom strip with stats left and
copy plus buttons right. Later sections stay black on white with one dark band.
**Avoid**: long headlines (the mega word must be one short word), rounded pills, pastel.

## 6. Immersive Colour

**For**: music, audio, beauty, fragrance, luxury, entertainment, product launches.
**Feels**: cinematic, sensual, premium.

```css
:root {
  --bg: #fdeefb; --surface: rgb(255 255 255 / 0.12); --ink: #ffffff; --muted: rgb(255 255 255 / 0.74);
  --line: rgb(255 255 255 / 0.22);
  --brand: #c4138f; --on-brand: #ffffff; --accent: #ffffff; --on-accent: #6b0d50;
  --font-display: "Outfit", system-ui, sans-serif;
  --font-body: "Outfit", system-ui, sans-serif;
  --weight-display: 300; --field: color-mix(in srgb, var(--brand) 78%, #000); --track-tight: -0.02em;
  --r-md: 14px; --r-lg: 22px; --r-xl: 48px;
}
```

The hero is one huge rounded card filled with
`radial-gradient(120% 90% at 30% 20%, #e21ba6, #b0107f 45%, #6b0d50)` sitting on a pale tint
of the same hue. Other hue families: deep emerald, midnight blue, burnt amber.
Fonts: Outfit only (300 for headlines, 400 for body). Headlines are thin, uppercase, and large.

**Signature moves**: `.ghost-word` giant word behind a centred portrait or product, `.glass` pill
nav and glass list rows, thin uppercase headline offset over two lines, small media cards in
the corners, white pill buttons with a faint ring.
**Buttons**: white pill, uppercase 12px, 0.12em tracking.
**Rhythm**: full-viewport hero card; following sections alternate the pale tint and the deep
colour. Keep one hue family.
**Avoid**: a second hue, bold weights, small cluttered text over busy image areas.

## 7. Dark Glass

**For**: developer tools, AI, analytics, crypto, security, gaming.
**Feels**: technical, sleek, in control.

```css
:root {
  --bg: #0a0b0c; --surface: #131516; --ink: #f2f4f3; --muted: #8b9391; --line: #23272a;
  --brand: #2dd4bf; --on-brand: #04110f; --accent: #2dd4bf; --on-accent: #04110f;
  --font-display: "Inter Tight", "Inter", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --weight-display: 400; --field: var(--surface); --track-tight: -0.03em;
  --r-md: 12px; --r-lg: 18px; --r-xl: 26px;
  --shadow-soft: 0 0 0 1px #23272a, 0 24px 60px -30px rgb(0 0 0 / 0.9);
}
```

Fonts: Inter Tight 400 for headlines (light weight, large size), Inter for body. A monospace face appears only inside a code snippet card, never for labels or headings.

**Signature moves**: `.select-box` around a headline phrase with multiplayer `.cursor-tag`
names in teal, green and violet, bento of dark cards with 1px borders and a faint top inner
glow, a code snippet card, a keyword marquee separated by dots, a greyscale image lit by a
soft spotlight gradient.
**Buttons**: white pill for primary, dark pill with border for secondary, small icon inside.
**Rhythm**: everything dark, so separate sections with 1px lines and spacing, not colour.
Cards use `background: linear-gradient(180deg, #17191b, #101213)`.
**Avoid**: pure `#000`, neon glow everywhere, more than one accent hue for UI (cursor tags
may differ).

## 8. Electric Commerce

**For**: online stores, sport, bikes, gadgets, automotive, sneakers.
**Feels**: fast, sharp, product-first.

```css
:root {
  --bg: #ffffff; --surface: #f1f1f3; --ink: #0c0c10; --muted: #5c5f6a; --line: #dedfe5;
  --brand: #3a22f5; --on-brand: #ffffff; --accent: #b9a9ff; --on-accent: #0c0c10;
  --font-display: "Archivo", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --weight-display: 700; --track-tight: -0.04em;
  --r-sm: 2px; --r-md: 4px; --r-lg: 6px; --r-xl: 8px;
}
```

Fonts: Archivo (500 to 800) for headings, Inter for body. Section titles are uppercase and mix a light
weight with a bold weight in one line ("LEVEL UP **YOUR PROTECTION GEAR**").

**Signature moves**: headline with coloured key words and an inline image pill replacing a
letter or sitting between words, a huge product photo overlapping the headline and bleeding
right, `.callout` annotations with leader lines, crossing `.ribbons` marquee as the section
divider, product cards with a status badge, giant cropped wordmark at a section edge, black
stats band with vertical rules.
**Buttons**: small, rectangular, brand fill, uppercase 12px, with an outline twin.
**Rhythm**: hero, ribbons, product rail with filter chips, split image story, black stats
band, category grid with offset labels, line FAQ.
**Avoid**: rounded pills (except filter chips), soft pastels, centred hero.

## 9. Industrial Editorial

**For**: logistics, construction, manufacturing, energy, law, finance, architecture.
**Feels**: solid, precise, grown-up.

```css
:root {
  --bg: #ffffff; --surface: #f1f1ef; --ink: #161616; --muted: #5d5f5c; --line: #dcdcd8;
  --brand: #4a6648; --on-brand: #ffffff; --accent: #161616; --on-accent: #ffffff;
  --font-display: "Source Sans 3", system-ui, sans-serif;
  --font-body: "Source Sans 3", system-ui, sans-serif;
  --weight-display: 600; --track-tight: -0.02em;
  --r-md: 10px; --r-lg: 14px; --r-xl: 18px;
}
```

Other brand hues: steel blue `#2f4a63`, safety orange `#d9541e` used very sparingly, graphite.
Fonts: Source Sans 3 only (400 to 700).

**Signature moves**: `.label[data-prefix="/"]` slash labels ("/WHY CHOOSE US"), split hero
with a big headline left and a short paragraph plus button right, then one enormous product
photograph full width, `.split` intros before every block, four-column features with thin
line icons and no cards, image cards with a `.caption` gradient overlay, one dark card among
light ones.
**Buttons**: black pill, small (40px), with an outline twin.
**Rhythm**: white hero, grey `--surface` body sections, white cards. Restrained: the photo
carries the colour.
**Avoid**: gradients, emoji, playful shapes, more than one brand colour.

## 10. Shaped Block

**For**: agencies, startups, consultancies, bold service businesses, personal brands.
**Feels**: confident, friendly-bold, modern.

```css
:root {
  --bg: #f6f6f7; --surface: #ffffff; --ink: #17171a; --muted: #5e6068; --line: #e3e4e8;
  --brand: #3d4df5; --on-brand: #ffffff; --accent: #ff5b1f; --on-accent: #ffffff;
  --font-display: "Inter Tight", "Inter", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --weight-display: 700; --track-tight: -0.035em;
  --r-md: 18px; --r-lg: 30px; --r-xl: 48px;
}
```

Other block colours: emerald `#0f8a5f`, hot coral `#ff4d4d`, deep violet `#5b2ee0`, black.
Fonts: Inter Tight 700 for headings, Inter for body.

**Signature moves**: one big brand-colour `.island` as the hero with a `.notch.tc` holding the
pill nav at the top and a `.notch.br` holding a dark stat card at the bottom-right corner,
a proof pill with avatars sitting inline at the end of the headline, small four-point
sparkles, an emoji in a white circle beside a big number, a statement paragraph at heading
size whose opening phrase is in brand colour, an icon stat row.
**Buttons**: dark pill with a small dot or arrow.
**Rhythm**: colour hero block, grey logo row with one logo highlighted, statement paragraph,
icon stats, then cards on white.
**Avoid**: a second large colour block right after the hero, thin type.

## 11. Photo Editorial

**For**: hotels, fine dining, coaching, consulting, premium services, boutique retail, magazines.
**Feels**: considered, quietly premium, led by photography.

```css
:root {
  --bg: #f1f1f0; --surface: #ffffff; --ink: #161616; --muted: #5c5c5c; --line: #dededb;
  --brand: #16384a; --on-brand: #ffffff; --accent: #f59e0b; --on-accent: #161616;
  --font-display: "Urbanist", system-ui, sans-serif;
  --font-body: "Urbanist", system-ui, sans-serif;
  --weight-display: 700; --track-tight: -0.035em;
  --r-md: 14px; --r-lg: 20px; --r-xl: 28px;
}
```

Fonts: Urbanist only (500 to 700). No serif faces: a serif headline with an italic coloured
word on a beige page is the most recognisable generated look there is.

**Hero**: a large left-aligned headline over two lines with a muted sentence beneath, two
`.stat` numbers on the right, then a `.rail` of tall photo cards (`.media.ratio-tall.scrim`)
with role and name in the `.caption` and a short quote as plain text under each card; square
`.icon-btn.square` arrows above the rail. Or H8 (split statement, then one large photo).
**Signature moves**: the tall photo-card rail, a review wall of three vertical marquee
columns with a sticky heading column, a full-bleed `.has-photo` band with text over a scrim.
**Buttons**: small square-cornered or soft rectangle, dark fill, with square arrow buttons.
**Rhythm**: light grey page, white cards, big left-aligned headings, photography as the only
strong colour, one dark photo band.
**Avoid**: serif or italic headlines, beige-and-terracotta "boutique" styling, centred heroes,
bright accents.

---

## Notes that apply to every direction

- **Immersive Colour needs two scopes.** The white-on-colour tokens in its block belong to the
  filled areas only. Keep `:root` for the pale page (dark `--ink`, a muted grey, a light
  `--line`, `--field: #fff`, all checked with `scripts/palettes.py --check`) and put the
  block's white ink, white-alpha muted and line, and dark `--field` in a `.deep` class that
  you add to every filled card, island and band. Modals, the drawer and the action bar stay
  on the pale tokens. Put the gradient's darkest stop behind the headline. The "subject" in
  the hero can be a round, from-above photo (a plate, a product) when there is no cut-out.
- **Playful Pop uses hard edges everywhere.** In its token block also set
  `--shadow-soft` and `--shadow-lift` to hard offsets (`4px 4px 0 var(--ink)` and
  `6px 6px 0 var(--ink)`) and give cards, fields, modals and FAQ boxes a 2px ink border, so
  nothing on the page has a soft blurred shadow. Keep the palette's `--line` for hairlines.
  Without cut-out photos, the "people bursting out of shapes" move is a photo in an arch
  frame (`border-radius: 999px 999px var(--r-md) var(--r-md)`, 2px ink border) sitting on a
  larger offset colour shape of the same outline.
- **Buttons in a sharp direction** are at least 44px tall on touch screens whatever the
  direction's desktop size says. "Black pill" always means `.btn.ink`.

- **Dark versions of any direction.** When the palette is dark (light `--ink` on a dark `--bg`),
  add `--field: var(--surface);` to the token block. `--field` is the background of inputs,
  dropdown menus, choice chips, icon tiles and `.card.white`; left at white, light ink on it
  is unreadable.
- **Archivo Black has one weight (400).** When it is the display font set
  `--weight-display: 400`, or the browser fake-bolds it.
- **Mega Type squares everything.** Set `--r-pill: 8px` in that direction so chips, tabs and
  badges match the sharp buttons. To make the mega word fill the column exactly, scale it
  with a few lines of script (measure the word at a known font size, then set
  `font-size = size * columnWidth / wordWidth`) and keep the `clamp()` as the no-script fallback.

- **Fonts are fixed.** Use the fonts named in the chosen direction and nothing else. The
  full approved list is in SKILL.md under "Typography". Never substitute a serif, a
  monospace or another sans because it "feels right".

- The colour values in each block are that direction's default. For variety, and to suit
  the business, replace the nine colour tokens with a palette from `palettes.md`.
- Every photo slot gets a stock photo from `stock-photos.md` with one treatment class.

- Hero recipes are named H1 to H10 in `sections.md`; each direction's signature moves say
  which one it is built on.
- "Inline image pill" means a small rounded image (or a coloured pill with a short label
  when there is no image) set inside the headline: `display:inline-block; height:0.8em;
  aspect-ratio:2/1; border-radius:999px; vertical-align:-0.05em; object-fit:cover`.
- Ribbons count as the page's one ambient animation. If you use them, keep review walls
  and badges static.
- Filter chips must really filter, or be left out.

## Adapting a direction

- **User brand colour given**: put it in `--brand`. Derive `--surface` as the background with
  3 to 5% of the brand mixed in, `--line` as 10 to 12%. Choose an accent that is either a
  warm/cool opposite at high lightness, or drop the accent and use ink.
- **Dark version of a light direction**: `--bg` near-black tinted with the brand hue,
  `--surface` 4 to 6% lighter, `--ink` off-white, `--muted` 60% white, `--line` 12% white.
  Raise brand lightness until it passes contrast on the dark background.
- **Two directions seem to fit**: take the one that matches the *feeling*, not the industry.
  A playful fintech for teenagers is Playful Pop, not Pastel Product.
- **Nothing fits**: build from Shaped Block (most neutral structure) with the user's palette.
