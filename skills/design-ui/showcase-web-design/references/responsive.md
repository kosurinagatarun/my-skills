# Responsive: mobile first

Most visitors arrive on a phone, so the phone layout is the real design and larger screens
are enhancements of it. `assets/base.css` is written this way: every class describes the
phone layout, and `@media (min-width: ...)` steps add columns and size. Write page-specific
CSS the same way. Do not write desktop styles and then patch them with `max-width` queries;
that is how phone layouts end up broken and cramped.

## Breakpoints

| From | Device | What changes |
|---|---|---|
| 0 (design at 360 to 390px) | Phones | One column. Stacked buttons. Bottom-sheet pop-ups. Sticky action bar. |
| 480px | Large phones | Buttons sit side by side. Short form fields pair up. |
| 640px | Small tablets | Two-column grids. Pop-ups become centred cards. Larger radii. |
| 960px | Laptops | Full nav. Three and four columns. Split layouts. Action bar hidden. |
| 1280px | Desktops | The design as art-directed. |
| 1600px | Wide screens | Content width grows slightly; backgrounds keep filling the screen. |

Check the page at **360, 390, 768, 1024, 1440 and 1920px**. It must look intentional at
every one, including the in-between widths (drag slowly and watch for breakage).

## Writing mobile-first CSS

```css
.hero-grid { display: grid; gap: 2rem; }                 /* phone: one column */
@media (min-width: 960px) {
  .hero-grid { grid-template-columns: 1fr 1.2fr; gap: 4rem; align-items: center; }
}
```

- Prefer fluid values to breakpoints: `clamp()` for font sizes, padding and gaps;
  `repeat(auto-fit, minmax(260px, 1fr))` for card grids; `min()` for widths.
- Use `min-width` queries only. The one exception is `(hover: none)` and
  `(prefers-reduced-motion)`, which are about capability, not size.
- Give grid and flex children `min-width: 0` so long words and wide media cannot push the
  layout sideways.
- Use `dvh` instead of `vh` for full-height areas so phone browser bars do not cut content.
- Respect notches and home indicators with `env(safe-area-inset-*)` on fixed bars.

## What each part does on a phone

**Navigation**: logo left; on the right the menu button, and the primary button if it fits
(shorten its label, or show it only in the sticky bar). Links live in the drawer.

**Hero**: order is eyebrow, headline, sentence, buttons, proof, then the visual. The headline
is 36 to 44px over at most four lines. Buttons are full width and stacked. The visual is
simplified, not removed: crop the photo taller (4:5), show three fan cards, shrink the mega
word so it still fills the width. The first screen must show the headline and the button.

**Section headers**: split headers stack, heading first. Remove long arrow lines. Left-align
text that was centred if it runs beyond three lines.

**Card grids**: one column, or a horizontal `.rail` when there are more than four similar
cards (products, reviews, team) so the page does not become endless. Show a sliver of the
next card so people know it scrolls.

**Bento**: every cell full width; keep each mini visual but cap its height.

**Stats**: two by two.

**Tables and comparisons**: turn rows into stacked cards, or let the table scroll sideways
inside its own container with a visible edge fade. Never shrink the text.

**Pricing**: recommended plan first.

**Testimonial wall**: one marquee column, or a rail.

**Islands and notches**: smaller radius and padding; notch tabs shrink or become a normal
heading above the panel if the text no longer fits.

**Forms**: one column, 52px fields, 16px text, the right keyboard per field, a full-width
submit. The pop-up is a bottom sheet with the close button within reach.

**Footer**: stack to one column; link groups may become `details` accordions; social icons
and contact details stay visible.

**Decoration**: keep one or two floats, glows and tags; remove the rest. Ghost text and mega
type scale with the viewport and must not cause sideways scrolling: clip them with
`overflow: hidden` on their section.

## Touch rules

- Tap targets at least 44 by 44px (48px for primary actions) with 8px between them.
- Nothing important depends on hover. Anything revealed on hover is visible by default on
  touch screens.
- Primary actions in the lower half of the screen: the sticky action bar and bottom-sheet
  pop-ups exist for this.
- Carousels scroll with a finger (`scroll-snap`), not only with arrow buttons.
- Body text never below 15px; labels never below 12px.
- Phone numbers are `tel:` links, emails `mailto:`, addresses open a map.

## Larger screens

- From 960px bring in the art direction: asymmetry, overlap, the full signature move.
- Above 1440px keep the content column at 1240 to 1360px and let backgrounds, islands'
  outer margins and bleeding images absorb the extra width. Text lines stay under about
  75 characters.
- Tablets in portrait (768px) deserve a look of their own: two columns, hero visual below
  the text, nav usually still collapsed.

## Performance (it is part of responsive)

- Images: correct size per screen (`srcset` and `sizes`, or the framework's image
  component), modern formats, `loading="lazy"` below the fold, explicit dimensions.
- Load two font families at most, only the weights used, with `display=swap`.
- Animate only `transform` and `opacity`. Blur filters and big shadows are costly on phones:
  use them sparingly and never on large scrolling areas.
- Keep scripts small; everything in this skill works without a framework.

## Final responsive check

1. No sideways scrolling at 360px (test by scrolling right on every section).
2. Headline and primary button visible on the first phone screen.
3. Every button and link easy to tap; nothing overlapping.
4. Pop-ups open as bottom sheets on phones, fit the screen, and scroll inside if long.
5. Sticky bar appears after the hero and does not cover the footer or the cookie notice.
6. Text readable without zooming; no line longer than the screen.
7. Images crop sensibly at every width; no stretched or squashed media.
8. At 768px and 1920px the layout still looks deliberate.
