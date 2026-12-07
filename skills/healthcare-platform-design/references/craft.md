# Craft rules

Contents: typography · spacing and layout · components · depth · motion · responsive · accessibility · performance · starter tokens · final review

## Typography

Type does more than any other choice to separate designed pages from generated ones.

**Pairings** (display / text). Choose by direction; do not default to the first row.

| Feel | Display | Text |
|---|---|---|
| Light, institutional | Onest 300-500, Albert Sans, Geist | same family or Hanken Grotesk |
| Warm, humanist | Bricolage Grotesque, Figtree 600, Red Hat Display | Figtree, Source Sans 3 |
| Heavy, graphic | Archivo 800-900, Familjen Grotesk, Unbounded (sparingly) | Instrument Sans, DM Sans |
| Tight neo-grotesk | Schibsted Grotesk, Host Grotesk, General Sans*, Switzer* | same family |
| Rounded, gentle | Outfit, Lexend, Nunito Sans | same family or Mulish |
| Editorial accent | Fraunces, Instrument Serif, Newsreader (for one italic word or pull quotes) | any quiet sans above |

*Fontshare (free); others are on Google Fonts. Load at most two families and only the weights used; set `font-display: swap`; preload the display face.

**Scale and setting**

- Fluid sizes with `clamp()`. Display: `clamp(2.5rem, 6vw + 1rem, 6rem)`; giant-word heroes go to `clamp(4rem, 17vw, 16rem)`. Section headings: `clamp(1.75rem, 3vw + 1rem, 3.25rem)`. Body 1.0625-1.125rem.
- Large type: line-height 0.95-1.1 and negative tracking (-0.02 to -0.045em). Body: line-height 1.5-1.65, no tracking. Small caps labels: 0.72-0.8rem, +0.06-0.1em tracking.
- Two or three weights in total. Contrast comes from size and colour, not from many weights.
- Line length 45-75 characters for paragraphs (`max-width: 60ch`).
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs. Fix orphans by hand in the hero.
- Emphasis inside headings: one phrase in the accent colour, or the unemphasised half in a muted ink. Never gradient text.
- Numbers: `font-variant-numeric: tabular-nums` in stats and prices; superscript "+" and units smaller than the figure.

## Spacing and layout

- 4/8px base. Section padding fluid: `clamp(3.5rem, 8vw, 8rem)` block, and vary it deliberately between sections.
- Container about 1200-1320px with fluid gutters `clamp(1rem, 4vw, 3rem)`; let some sections go full-bleed and some panels inset with a large radius.
- 12-column grid on desktop; favour asymmetric splits (5/7, 4/8, 7/5) over 6/6 and over centred stacks.
- Section intro pattern: eyebrow + heading on the left, supporting text or action on the right, aligned to the grid.
- Overlap is the fastest route to a designed look: cards crossing a section edge, people breaking out of their panels, chips overlapping images. Keep overlaps away from text on small screens.
- Give the eye a rest: at least one section per page that is mostly empty space and one line of large type.

## Components

**Buttons**
- One primary style, one secondary, one text link. Choose a shape for the whole site: pill, squared, or pill + detached circular arrow.
- Height 48-56px, label 15-16px medium weight, verb-first labels ("Book appointment", "Find a doctor", "Call the clinic").
- Hover: arrow slides or rotates from diagonal to horizontal, fill sweeps, or colours invert. Active: slight press. Focus: 2px outline offset by 2px in a contrasting colour.

**Eyebrows / labels** — pill with small icon, dot + label, `/ LABEL`, or `[LABEL]`. One style per site.

**Cards** — decide per card type whether it is defined by a tint, a border, or a shadow; do not stack all three. Inner padding 20-32px. Whole card clickable when it leads somewhere, with a single visible affordance.

**Chips and floating cards** — white, 12-16px radius, one soft shadow, 12-14px text, icon or avatar at left. Keep text real and short.

**Forms** — labels above fields, 48-52px field height, 16px+ text (prevents iOS zoom), clear focus ring, error text beneath the field with an icon, helper text for formats. Native date/time inputs or an accessible picker.

**Icons** — one family (Lucide, Phosphor, Tabler or custom), one stroke weight, sized 20-24px, aligned optically with the text beside them. Never emoji.

**Image masks** — build a small set (pill, arch, squircle, circle, notched) and reuse them. Notches: use an SVG `clip-path`/mask or layered pseudo-elements with matching background colour and inverted radii.

## Depth

Order of preference: colour blocking → overlap → hairline borders → shadow. When using shadow, use one soft, low-opacity, tinted shadow (for example `0 18px 40px -18px rgb(from var(--anchor) r g b / 0.25)`) and reserve it for floating elements. No glows, no heavy blurs.

Texture, when a flat fill feels empty: faint grid lines, fine vertical stripes, dot halftone, or a soft grain — at very low contrast, on one or two surfaces only.

## Motion

- One orchestrated entrance in the hero: headline lines rise in sequence, portrait settles, chips arrive last (total under 1.2s, 60-90ms stagger).
- Elsewhere: restrained reveals on scroll (opacity + 12-20px translate, once), a slow marquee, counters that count up once, accordion height transitions, carousel snap.
- Durations 150-250ms for controls, 400-700ms for entrances; ease-out curves such as `cubic-bezier(0.22, 1, 0.36, 1)`.
- Animate `transform` and `opacity` only. CSS first; add a library only if the project already has one.
- `@media (prefers-reduced-motion: reduce)`: remove transforms, stop the marquee, keep quick opacity changes.
- Nothing moves under the user's finger while they try to tap, and nothing autoplays with sound.

## Responsive

Mobile is the primary canvas for patients. Design at 375px, verify at 768px and 1280px, and check 1536px+ does not look stranded.

- Mobile-first CSS; add complexity with `min-width` queries (about 640, 900, 1200) and container queries for cards that live in different widths.
- Fluid everything with `clamp()`; no fixed pixel widths on content; `min()` / `max()` for containers.
- No horizontal page scroll at any width. Test long words and long doctor names.
- Recompose rather than stack blindly: reorder so the action comes before decoration, crop images to the subject, reduce chips, turn grids into snap carousels with a visible peek.
- Touch targets 44px minimum with 8px between them; primary actions within thumb reach; sticky bottom action bar on key pages.
- Navigation: full-screen or sheet menu with large links, the phone number and the booking button; trap focus and restore it on close.
- Use `svh`/`dvh` for full-height heroes so mobile browser bars do not hide the CTA.
- Images: art-directed crops per breakpoint via `<picture>` when the desktop crop loses the face on mobile.
- Tables (prices, opening hours) become stacked rows.

## Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `section` with headings, `footer`), one `h1`, ordered heading levels, skip link.
- Contrast: 4.5:1 body, 3:1 large text and UI boundaries. Check text over photos — add a scrim.
- Everything operable by keyboard with a visible focus indicator; accordions, tabs, carousels and menus follow WAI-ARIA patterns with correct roles and states.
- Carousels: buttons with labels, pause control if auto-advancing, no content only reachable by swipe.
- Decorative images `alt=""`; meaningful ones described. Icon-only buttons get `aria-label`.
- Form errors linked with `aria-describedby`, announced politely; required fields marked in text.
- Honour 200% zoom and user font-size settings (use rem).
- Set `lang`, and plan for longer strings and right-to-left if the audience needs other languages.

## Performance

- Hero image prioritised (`fetchpriority="high"`), modern formats (AVIF/WebP), width and height set to prevent layout shift.
- Lazy-load below-the-fold media; no autoplaying video heavier than a few hundred KB above the fold.
- Inline critical CSS for small sites; avoid large UI kits for a marketing page.
- Aim for LCP under 2.5s on mid-range mobile, CLS under 0.1, and responsive interactions.

## Starter tokens

Adapt values to the chosen direction; keep the structure.

```css
:root {
  /* colour */
  --surface: #fbf6ee;
  --surface-tint: #ddefe6;
  --anchor: #0f4b3a;
  --accent: #f5b93a;
  --ink: #14241d;
  --ink-soft: #55655e;
  --line: color-mix(in srgb, var(--ink) 12%, transparent);

  /* type */
  --font-display: "Bricolage Grotesque", sans-serif;
  --font-text: "Figtree", sans-serif;
  --fs-display: clamp(2.5rem, 6vw + 1rem, 6rem);
  --fs-h2: clamp(1.75rem, 3vw + 1rem, 3.25rem);
  --fs-h3: clamp(1.25rem, 1vw + 1rem, 1.625rem);
  --fs-body: 1.0625rem;
  --fs-small: 0.875rem;

  /* space and shape */
  --gutter: clamp(1rem, 4vw, 3rem);
  --section: clamp(3.5rem, 8vw, 8rem);
  --r-sm: 10px;
  --r-md: 18px;
  --r-lg: 28px;
  --r-pill: 999px;

  /* motion */
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --t-fast: 180ms;
  --t-slow: 600ms;
}
```

## Final review

Look at real screenshots and answer honestly:

1. What is the one thing someone will remember? If nothing, strengthen the signature move.
2. Does any section share its skeleton with its neighbour? Recompose one.
3. Squint: is there a clear order of attention — headline, person, action?
4. Does every colour belong to the defined palette, every radius to the scale, every size to the type scale?
5. At 375px: can a thumb reach "Book"? Is anything cut off, overlapping text, or scrolling sideways?
6. Does any item from the AI-look check in SKILL.md still apply?
7. Is every number, name and quote either real or flagged as a placeholder?
