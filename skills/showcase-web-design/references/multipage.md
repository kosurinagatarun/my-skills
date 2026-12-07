# Multi-page sites, footers and themed controls

## When to build more than one page

A request for a "website" or a "template" for a business means several pages. A request for
a "landing page" or a single section means one. Static HTML, no build step, so any project
can reuse it.

```
site/
  index.html            home: a tour of the business, each block linking to its page
  <page>.html           one per main nav item
  404.html
  assets/
    base.css            copied unchanged from this skill
    ui.js               copied unchanged from this skill
    theme.css           :root tokens and every page-specific style for this site
    page.js             this site's own behaviour (filters, cart, search)
```

Every page links, in this order: fonts, Tabler icons, `assets/base.css`, `assets/theme.css`,
and at the end of `<body>`, `assets/ui.js` then `assets/page.js`. No `<style>` blocks in the
pages and no copies of the shared CSS.

## What each page needs

- **Same header, footer, pop-ups and action bar** on every page, with real page links
  (`services.html`), never `#section` links to another page. Booking, login and the mobile
  menu must work everywhere.
- **Its own `<title>`, meta description and one `<h1>`.**
- **A page header in the site's style**, shorter than the home hero but designed with the
  same signature shapes, with a breadcrumb. Vary its layout between pages.
- **Real depth.** An inner page is not a home section moved to a new file. Give it the detail
  the home page only hints at: full lists, filters, comparison tables, timelines, a detail
  view. At least four sections before the footer.
- **A next step** at the bottom: the primary action or a link to the page a visitor would
  want next.

## Home page

Keep the hero and signature moves. Show a short version of each topic (three items, not
twelve) with a link to the full page. Do not repeat the whole inner page on the home page.

## State across pages

`page.js` runs on every page, so check an element exists before using it. Anything that must
survive a page change (a cart, saved items) goes in `localStorage`, wrapped in `try`. Values
passed from one page to another (a search, a chosen product) go in the query string; never
put personal data there.

## Footers: never the same twice

The footer is the last thing a visitor sees, so design it for the business. Pick a concept,
not "logo, four link columns, copyright":

| Concept | Built from |
|---|---|
| Emergency desk | Huge phone number, department directory, branch cards with hours |
| Letterhead | A paper card with signature, hours table, address and map |
| Week strip | Seven day tiles with hours, today highlighted, team faces |
| Giant word | A keyword ticker, then an oversized cropped wordmark |
| Scoreboard | Next sessions as a fixtures board, ribbon edge |
| Floating island | A dark rounded island with store buttons and a product visual |
| Photo strip | A row of dishes or rooms, tonight's hours, a reservation line |
| Directory index | Every area and property type as a dense, scannable index |
| Shop counter | Benefits row, newsletter, payment and delivery notes, policies |
| Campus map | Colourful tiles for each part of the school, bell times |

Whatever the concept, a footer still carries: contact details, hours where they matter, links
to every page, legal links, and the year.

Across a set of sites, no two footers share a layout, background treatment and headline idea.

## Themed controls

Nothing on a themed site may keep the browser's default look. `base.css` and `ui.js` cover
scrollbars, text selection, caret, checkbox, radio, range, number, search, file, progress,
autofill, dropdowns, calendar, time slots and form errors. Each theme tunes them in `:root`:

```css
:root {
  color-scheme: light;             /* dark themes: dark */
  --sb-thumb: var(--brand);        /* scrollbar thumb */
  --sb-track: var(--surface);      /* scrollbar track */
  --sb-radius: 999px;              /* sharp themes: 0 */
  --sb-size: 12px;
  --danger: #c62828;               /* dark themes: a lighter red */
}
```

Then restyle the calendar and dropdown to the direction in `theme.css` where the tokens are
not enough: hard borders and offset shadows for playful styles, square days for sharp
styles, the display font in the month heading.

Never write `scrollbar-width` or `scrollbar-color` on `html` or `body`: Chrome then ignores
the themed `::-webkit-scrollbar` rules. Never add a native `<input type="date">` with
`data-native`.
