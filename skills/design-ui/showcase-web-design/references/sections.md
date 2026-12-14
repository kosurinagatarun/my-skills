# Section recipes

A recipe for every common website section: what it is for, the layout variants seen in
showcase work, exact structure, and the mistakes to avoid. Class names refer to
`assets/base.css`. Choose the variant that suits the chosen art direction and that differs
from the neighbouring sections.

Contents: Navbar, Hero (8 variants), Logo row, Services / feature cards, Feature bento,
Interactive list with media, About / statement, Stats, Process / steps, Product or showcase
grid, Product cards (commerce), Testimonials (5 variants), Pricing, Team, FAQ, Blog cards,
Contact / booking form, CTA band, Footer, More section types (19), Page blueprints by site
type, Other pages and sections.

Use `.section-lg` for normal sections and `.section` (half the padding) when two sections
belong together, such as a logo row under a hero. Any "Read more" or action button in a
recipe opens a modal (see `components.md`); icons are Tabler Icons; every image slot is filled
with a stock photo from `stock-photos.md`; every dropdown is the themed `.select`.

Every section follows the same skeleton:

```html
<section class="section-lg" id="services">
  <div class="wrap">
    <!-- section header -->
    <!-- section body -->
  </div>
</section>
```

**Section header patterns** (rotate between them, do not repeat one five times):

- *Split*: `.split` with `h2.h2` on the left and a two-line `.lead` (plus optional button) on the right.
- *Arrow line*: a `.row` with `h2`, then `.arrow-line`, then a short paragraph (`.measure-sm`).
- *Centred*: `.center` with `.eyebrow`, `h2` (two-tone with `.tone`), one line of `.lead`.
- *Label first*: `.label[data-prefix="/"]`, then a large `h2`, body in the right column.
- *Sticky side*: heading column stays `position: sticky; top: 6rem` while content scrolls on the right.

---

## Navbar

Purpose: orientation and the one primary action.

- Layout: logo left, four or five links centred, one button right. Height 72 to 88px.
- Variants: plain on the page background; floating `.nav.pill` (blurred, bordered capsule,
  `position: sticky; top: 1rem`); nav inside a `.notch.tc` at the top of a colour hero;
  glass pill group for links on an immersive hero.
- Mark the current page with full opacity and a tiny dot below, not an underline bar.
- Under 960px the links hide (base.css does this) and a `.nav-toggle` button opens the
  `.drawer` menu; markup and script are in `components.md` section 8.
- Avoid: more than six links, two competing buttons, a heavy bottom border or shadow.

## Hero

Purpose: say what this is in five seconds and show the one signature move. Minimum height
about 86vh on desktop; the top of the next section should peek in.

Every hero has: a headline (`h1`), one supporting sentence, a primary button (optionally a
secondary), one proof detail (avatar stack, rating, stat, logo strip) and one visual.

**H1. Carved photo (Soft Organic)**
Grid of three columns: text (about 22%), wide photo (about 50%), side card (about 22%).
The photo is a `.media` with `position: relative`. The headline lives in `.notch.tl` tabs so
it reads as cut out of the photo: put each headline line in its own block so the white tab
steps with the text. Add two `.pin` labels on the photo. The side column holds a small
titled card with a second image, glass chips over it, and an avatar-stack proof line.
On phones do not carve the headline into the photo: the `h1` sits above the photo as normal
text and the notch holds only a small card or chip (a rating, "First visit free"). The carved
headline starts at 960px.
Simpler version: text column plus photo; headline overlaps the photo's left edge by 15%
using a negative margin and a `--bg` background on the heading.

**H2. Centred fan (Gallery Minimal)**
`.center`: nav, `h1.display` over two lines, then `.fan` with seven `.fan-item` (`--i` from
-3 to 3), then a one-sentence `.lead` and the button pair *below* the visual. Float two tilted
name tags near the ends of the headline. Let the outer fan cards bleed past the wrap.

**H3. Hanging portraits (Gallery Minimal, testimonial or team hero)**
`.col-lines` background. `.hang` row of eight to nine portrait cards with `--drop` values
forming a wave (120, 220, 60, 0, 90, 0, 60, 130, 120px). Centred headline, sentence and one
button beneath.

**H4. Product rise (Pastel Product)**
`.sky` background. Centred: proof pill (avatars + "More than 1,000 teams"), `h1` with the last
two words in `.hl` or `.hl-grad`, a two-line sentence, button pair. Then a wide white card
holding an HTML product mock (app bar, greeting, four pastel stat tiles, two chart cards)
whose bottom fades out with a mask so it seems to rise from the page. Logo row follows.

**H5. Big left type + shape visual (Playful Pop)**
Two columns. Left: `h1.display` over three short lines, a small decorative row of pills and
circles, a three-line paragraph, a `.btn.pop`, then two `.stat`. Right: `.blob` with a
cut-out person, a column of `.chip` tags at its top-right, a tilted `.sticker` info card
overlapping its lower right.

**H6. Mega word (Mega Type)**
One short word in `h1.mega` filling the width inside `.mega-wrap`, with a `.mega-tag`
overlapping it ("We Are"). Beneath: a four-column row of `.popout` figures, each with a
different `--shape` colour and `--shape-r`. Bottom strip: `.stats` on the left, sentence plus
button pair on the right. Two `.glow` lights in opposite corners.

**H7. Immersive card (Immersive Colour)**
A single `.island` with the gradient fill, `min-height: 88vh`, `overflow: hidden`. Layers,
back to front: `.ghost-word` word, centred subject image anchored to the bottom, then content in a
three-column grid: left (small caption row, thin uppercase `h1` over two offset lines,
button, a small video card at the bottom), centre (empty, for the subject), right (a titled
list of three `.glass` rows, then a small image card at the bottom).

**H8. Split statement + full photo (Industrial Editorial, Electric Commerce)**
`.split`: `h1.h1` left, short paragraph plus one button right. Directly beneath, a product or
place photograph at full wrap width (or bleeding to the page edges), 55 to 65vh tall.
Commerce version: the product image overlaps up into the headline area and carries two
`.callout` annotations; follow the hero with `.ribbons`.

**H9. Colour block with notches (Shaped Block)**
A brand `.island` with `.notch.tc` containing the pill nav. Inside: `h1.display` in white
over two lines with a proof pill (avatars + "Liked by 100+ clients") sitting inline after the
first line, a thin rule, then a row: emoji in a white circle, a big number with label, and a
short paragraph. A `.notch.br` holds a dark stat card with a mini bar chart. Two sparkles.

**H10. Dark tool hero (Dark Glass)**
Centred on dark. Pill nav. Greyscale image or gradient spotlight behind. `h1` at light weight
with a phrase wrapped in `.select-box`, three `.cursor-tag` names placed around it, a sentence,
a white pill button plus a dark outlined one. Greyed logo row at the bottom edge.

Hero mistakes: a headline longer than nine words, three or more buttons, a visual that is
merely a rectangle beside the text, no proof detail, text over a busy part of an image
without a scrim.

## Logo row

Purpose: borrowed trust. Place directly after the hero.

- One line of small muted text ("Trusted by fast-growing teams"), then `.logos`.
- Five to seven items, all grey at 30 to 40% ink, one optionally at full ink as a highlight.
- More than six: use `.marquee`.
- Without real logo files, invent neutral dummy wordmarks ("Northwind", "Lumen", "Acme Co")
  set in the display font with a small Tabler icon, add one `.sample` tag to the row, and
  tell the user. Do not use real company names the user has not provided.

## Services / feature cards

Purpose: what is offered, at a glance.

- **Four soft cards**: `.grid.cols-4` of `.card`. Each: a row with `.icon-tile` and a short
  title, then two lines of `.small.muted`. Header: arrow-line pattern.
- **Line columns** (editorial): no cards. Four columns each with a thin line icon, a title and
  three lines of text, separated from the header by a hairline.
- **Image cards**: `.media` with a `.caption` holding title and one line; make the grid
  asymmetric (one wide card, two narrow) rather than three equal.
- **Dark/light mix**: a row of white cards where one card is `--ink` filled to break rhythm.

Keep to three to six items. If every card has the same weight, promote one: make it wider,
filled with brand colour, or give it an image.

## Feature bento

Purpose: show several capabilities with small visuals. Best for products.

- `.bento`: first row `w3 + w3`, second row `w2 + w2 + w2` (or `w4 + w2`).
- Each cell: title (18 to 20px, medium weight), two lines of muted text, then a *mini visual*
  that bleeds off the bottom or right edge of the cell: a cropped product mock, a dotted map
  with a location card, a deal list, stacked coloured tiles, an orbit of app icons.
- The mini visual is what makes a bento. A bento of text-only cells is just cards.

## Interactive list with media

Purpose: explain three or four offerings in depth without a wall of text. Seen as the green
panel in the therapy reference.

- A brand `.island`. Above it, the section heading sits on a `.notch.tl` so the heading is on
  the page colour and flows into the panel; a short intro with a star icon sits top-right
  inside the panel.
- Body: two columns. Left: `.steps` with three rows, each a `button` containing `.num`
  ("01"), a title (`.h3`) and one line. Inside the `button` use `span` elements, never `p` or
  headings (they are not valid inside a button). Right: a `.media` photo, with a `.spin-badge`
  overlapping its left edge.
- The active row is full opacity, the others 42%. A few lines of script switch the active row
  and swap the image (see css-toolkit.md). Without script, the first row stays active.
  With no real images, the rows can instead swap a short text panel or just the active state.

## About / statement

Purpose: who we are, in one confident paragraph.

- **Statement paragraph**: body copy set at `--fs-h2` size, weight 500, line-height 1.25,
  max 22 words per line group, with the opening phrase in `.hl`. No heading needed.
- **Split story**: text left (label, heading, two short paragraphs, link), image collage right
  made of two or three overlapping `.media` with small chips on them.
- Follow with an icon stat row.

## Stats

Purpose: proof in numbers.

- `.stats` with three or four `.stat` (number + caption). Vertical rules between them.
- Variants: inline strip under a hero; a full `.island.dark` band with an intro sentence and a
  small outline button above the numbers; a two-by-two grid beside a chart card.
- Numbers are short ("20K+", "98%", "4.9"). Captions are one line. Use real figures from the
  user, or mark them as samples.
- Optional: count up on reveal (script in css-toolkit.md).

## Process / steps

Purpose: reduce anxiety about what happens next.

- **Numbered columns**: three or four columns with a big light number (`01`), title, two lines.
  Connect them with a dashed line behind the numbers.
- **List beside a visual**: left, a heading and three rows (icon tile, title, line) where one
  row is highlighted as a white card; right, a gradient card holding a product visual.
- **Vertical timeline** for longer journeys: a line down the left with dots, content right.

## Product or showcase grid

Purpose: show work, categories, or a gallery.

- **Masonry bleed**: a row of images with mixed aspect ratios (one tall, two stacked, one
  square) that runs off the bottom or sides of the section. Add one `.hand` note with a
  hand-drawn arrow pointing at it.
- **Category grid with offset labels**: four columns; labels alternate above and below the
  images so the row zigzags.
- **Portfolio cards**: large image, then a row with project name left and tags right.

## Product cards (commerce)

- Card: `--surface` background, product image on a clean ground, a small status badge in the
  top-left corner ("Available", "Limited"), name in uppercase bold, variant in muted small,
  price in bold, `.stars` with a count.
- Above the grid: section title left, filter `.chip` group right (one solid, others outline).
- Show four cards with a round arrow button over the right edge suggesting more, or use `.rail`.

## Testimonials

Purpose: let customers do the selling. Choose one variant.

**T1. Cards with controls**: left column has large quote marks (120px, 12% ink), an `h2`
over three lines and two `.icon-btn` arrows; right, a `.rail` of `.card` (the arrows use the
`data-rail-prev` / `data-rail-next` script in css-toolkit.md; with three cards or fewer use a
plain grid and leave the arrows out), each with the quote,
then a row of avatar, name, time and `.stars`.

**T2. Review wall**: sticky heading column on the left (eyebrow, `h2`, a line,
a button). On the right three `.marquee.vertical` columns of quote cards, heights about
560px, with speeds 28s, 36s, 31s and the middle one reversed. Each card: italic quote, a
short rule, name, stars. Remember to duplicate the cards inside each track.

**T3. Photo cards**: header left with headline and sentence, two `.stat` on the right, square
`.icon-btn` controls. Then a `.rail` of tall `.media.ratio-tall` cards with role and name in a
`.caption`, and the quote as plain text *below* each card.

**T4. Masonry**: three columns of white cards of differing lengths, stars above each quote,
the top and bottom rows faded with a mask.

**T5. Single spotlight**: one very large quote (`--fs-h2`), portrait beside it, name and role,
pagination dots. Good for premium and editorial directions.

Always: quotes of one to three sentences, a name and a role or location, and an avatar (a
library portrait with `crop=faces`, or initials). Put the `.sample` tag beside invented
reviewer names.

## Pricing

- Three plans in `.grid.cols-3`. The recommended plan is visually different: brand or ink
  fill, lifted 12px, with a small "Most popular" pill.
- Each plan: name, one-line description, price at 48 to 56px with a small "/month", the
  button, a hairline, then five to seven features with check marks.
- Add a monthly/yearly toggle above only if both prices exist.
- Avoid a comparison table as the first view; put it below, collapsed.

## Team

- Portrait cards (`.media.ratio-portrait`) with name and role beneath, or in a `.caption`.
- More character: `.popout` shapes in varied colours, or the `.hang` arrangement.
- On hover, reveal a one-line bio or social links.

## FAQ

- **Line accordion**: `.faq` with `details` rows separated by hairlines. Header on the left in
  a sticky column, questions on the right.
- **Boxed two-column**: `.faq.boxed` in `.grid.cols-2`, centred header with eyebrow.
- Five to eight questions, real ones (price, timing, guarantees, how to start). First one open.

## Blog cards

- One featured post (wide `.media` plus title at `.h2` size) beside two or three compact
  posts, rather than three equal cards.
- Card: image with radius, a category `.chip`, title (two lines max), date and read time.

## Contact / booking form

- Two columns: left, heading, sentence, then contact rows (icon tile, label, value) and
  opening hours; right, a `.card.white` form.
- Use the `.form`, `.field` and `.form-row` classes from base.css (label above, 52px inputs,
  brand focus ring); the rules and markup are in `components.md` section 4. The same form
  also lives in the action modal that the CTA buttons open.
- Ask only for what is needed. State what happens next under the button.

## CTA band

Purpose: the final push. One per page, just before the footer.

- **Accent island**: `.island.accent.center`, `h2` over two lines, a dark button plus a text
  link, and four to six `.float` decorations (emoji circles or sparkles) placed around the
  edges. This is where the accent colour finally fills a large area.
- **Product peek**: centred headline and buttons on `.sky`, with the product mock cropped at
  the bottom edge.
- **Dark band**: `.island.dark` split, headline left, button right, `.ghost-word` word behind.
- Repeat the hero's primary action in the same words.

## Footer

- **Minimal**: one row with logo left, the nav links centred, copyright right.
- **Full**: a top row with a big line ("Stay in the loop") and an email field; then logo plus
  a two-line description, and four link columns; then a hairline and a row with copyright and
  legal links.
- **Statement**: the brand name set as a giant cropped `.ghost-word` wordmark along the bottom.
- Keep it calm: small type, muted colour, plenty of padding. Do not introduce new colours.

## More section types

Short recipes for the remaining sections a full website may need. Each still needs a header
pattern, a focal point and one micro-detail.

- **Announcement bar**: one line above the nav (`.announce`) with an icon, a short message
  and a link. Closable. Use only when there is real news.
- **Trust strip**: directly under the hero, four short facts in a row with Tabler icons
  (years, certifications, response time, rating). No cards, hairline dividers.
- **Why choose us / benefits**: not another card row. Use a split with a large photo on one
  side and four numbered points on the other, or a comparison of "us" and "the usual way".
- **Specialities / departments** (health): a searchable or filterable chip row above a grid
  of compact tiles (icon, name, doctor count), each opening a read-more modal.
- **Doctor / expert profiles**: portrait card with name, speciality, experience and next
  available slot, with a Book button on every card.
- **Timetable / schedule** (gym, classes, clinics): day tabs above rows of time, class,
  coach and a Book button; on phones each row becomes a small card.
- **Membership / plans**: the pricing recipe, with a monthly / yearly `.tabs` toggle.
- **Before and after / results**: two photos side by side with a label each, or one stat per
  result. Never promise outcomes in health contexts.
- **App download**: phone mock on one side, heading, three bullet points and two store
  buttons on the other; a QR placeholder on desktop.
- **Product tour / how the app works**: three or four phone mock screens in a row, the
  middle one raised, each with a caption; on phones a swipeable rail.
- **Integrations**: an orbit or grid of round app icons around the product logo.
- **Comparison table**: features as rows, plans or competitors as columns, check and dash
  icons; on phones it scrolls sideways inside its own container.
- **Gallery**: masonry of mixed ratios, opening a wide modal on click.
- **Video**: one large poster frame with a round play button, opening a media modal.
- **Insurance / partners / accreditations**: a quiet logo row with one line of explanation.
- **Locations**: a list of branches (name, address, hours, phone) beside a map area; picking
  a branch highlights it.
- **Careers**: open roles as rows (title, team, location, type) with an arrow.
- **Newsletter**: a heading, one line and the `.subscribe` field, usually in the footer.
- **Emergency / helpline band** (health): a slim strong-colour band with the number as a
  large `tel:` link.

## Page blueprints by site type

In every blueprint the nav is a `<header>` and the footer a `<footer>`; everything between
is a `<section>` with an id. Two additions the lists below assume: a dark page footer on
phones needs the sticky action bar's space moved into the footer
(`body:has(.action-bar){padding-bottom:0}` plus `footer{padding-bottom:76px}` below 960px),
and when the nav has more than five links plus a phone number, keep the drawer until 1100px.
For an app, build the phone screens in HTML/CSS (a rounded frame with a notch and real mini
screens: a balance card, a list, a chart) rather than using a stock photo of a phone.

A full homepage uses 10 to 14 of these, in this order, each in a different container.

- **Hospital**: announcement (emergency line), nav, hero with appointment finder, trust
  strip, specialities, why us, doctors, how to book, numbers, patient stories, insurance
  partners, health articles, locations, FAQ, emergency band, footer.
- **Doctor / single practice**: nav, hero with portrait, credentials strip, about the
  doctor, conditions treated, how a visit works, clinic gallery, reviews, fees and insurance,
  FAQ, visit and booking, footer.
- **Clinic / healthcare service**: nav, hero, trust strip, services, team, process, numbers,
  reviews, pricing or packages, FAQ, booking with map, CTA, footer.
- **Gym / fitness**: nav, hero, marquee, programmes, timetable, coaches, results and
  numbers, membership plans, gallery, reviews, FAQ, free-trial CTA, footer.
- **Sports club / academy**: nav, hero, programmes by age or level, coaches, schedule,
  achievements, facilities gallery, fees, parent or player stories, FAQ, trial CTA, footer.
- **SaaS / mobile app**: nav, hero with product, logo row, problem to outcome, feature
  bento, product tour, integrations, numbers, reviews, pricing, comparison, FAQ, app
  download CTA, footer with newsletter.
- **Shop**: announcement, nav with cart, hero, categories, bestsellers, benefits strip,
  story, reviews, FAQ, newsletter, footer.
- **Restaurant / cafe**: nav with Reserve, hero, opening hours and location strip, signature
  dishes, menu with category tabs and prices, our story and chef, gallery, private dining
  and events, reviews, reservation with map, FAQ, CTA, footer.
- **Real estate**: nav, hero with property search (location, type, budget), featured
  listings, browse by neighbourhood or type, why us, how buying or renting works, numbers,
  agents, client stories, valuation or sell-with-us band, guides, FAQ, CTA, footer.
- **School / education**: announcement (admissions open), nav, hero, quick facts strip,
  programmes by stage, why this school, campus and facilities gallery, a day at school,
  results and numbers, faculty, admissions steps with dates, fees and scholarships, parent
  stories, news and events, FAQ, visit or apply CTA, footer.
- **Service business / agency**: nav, hero, logo row, services, selected work, process,
  statement, numbers, reviews, team, FAQ, CTA, footer.

## Other pages and sections

The same rules build anything else. For a section not listed (gallery, comparison, map,
newsletter, integrations, careers, case study, 404): give it a header from the patterns
above, pick a layout that differs from its neighbours, make one element the clear focal
point, and add one micro-detail. For inner pages, start with a short hero (a `.label`, an
`h1.h1`, one sentence, about 40vh) and reuse the site's section styles so the pages feel
related.
