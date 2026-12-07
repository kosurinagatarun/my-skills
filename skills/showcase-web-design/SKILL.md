---
name: showcase-web-design
description: Design and build websites, landing pages and individual sections (hero, navbar, services, features, bento grid, stats, process, testimonials, pricing, FAQ, CTA, footer, product cards, team, blog, contact, login and sign-up, booking and enquiry forms, pop-up modals) at the level of award-showcase and Dribbble-quality work, in any industry, mobile first and fully responsive. Use this skill whenever the user asks to design, build, create, redesign, restyle, modernize or improve a website, web page, landing page, homepage, portfolio, store front, SaaS marketing page, form, modal or any single section of one, or says the result should look premium, modern, advanced, unique, professional, responsive, or "not like AI made it", even if they only say "make me a site for my business" or "make this section look better". It supplies concrete art directions, exact design tokens, section recipes, industry-specific button placement, Tabler icons, pop-up forms and a ready mobile-first CSS toolkit, so it works with any model and any stack (plain HTML/CSS, React, Next.js, Tailwind, Vue, WordPress).
---

# Showcase Web Design

This skill turns "build me a website" into work that looks art-directed. It was distilled from
a close study of fifteen showcase-grade designs (wellness, SaaS, agency, e-commerce, logistics,
music, education, creative tools). The patterns below are what those designs have in common
and what generic generated pages lack.

The core idea: **a great page is a small number of deliberate decisions, applied consistently,
plus one memorable move.** Generic pages come from skipping the decisions and using defaults.
So the workflow forces the decisions first, then gives you exact values so nothing is left to
guesswork.

## Files in this skill

| File | Read it when |
|---|---|
| `references/style-directions.md` | Always, in step 2, to pick the art direction and copy its tokens |
| `references/palettes.md` | Always, in step 2: 40 contrast-checked colour palettes and how to pick one so sites do not all come out the same colour |
| `references/stock-photos.md` | Always, in step 4: the stock photo library, address pattern, crops, treatments and fallbacks |
| `references/sections.md` | Always, in step 4, for the recipe of each section you are building |
| `references/industry-playbook.md` | Always, in step 1: the primary action for this industry, where its buttons go, what the pop-up form asks |
| `references/components.md` | Always, in step 4: Tabler icons, pop-up modals (action form, login/sign-up, read more), form rules, mobile menu, sticky action bar, the small-things checklist and the script |
| `references/responsive.md` | Always, before writing CSS: the mobile-first method and what each part does on a phone |
| `references/css-toolkit.md` | When writing code: how to use each class in `assets/base.css`, plus the small scripts |
| `scripts/palettes.py` | When the user gives brand colours: checks contrast and prints safe text colours (`--check`) |
| `references/multipage.md` | Whenever the request is for a website or template: page structure, shared files, footer concepts and themed controls |
| `assets/ui.js` | Copy it unchanged: pop-ups, tabs, forms, themed dropdown, calendar, time and number controls |
| `assets/base.css` | Copy it into the page. It holds the tokens, layout, components, forms, overlays and signature moves, written mobile first |

If you cannot open files, the rules in this document are enough to produce good work on their
own. The references make it faster and richer.

## Workflow

Follow the steps in order. Steps 1 to 3 are quick thinking, not output. Do not ask the user a
list of questions first: infer sensible answers, state them in two or three lines, and build.
Ask only if the business itself is unknown.

### Step 1. Read the brief

Work out, from the request and any existing code or content:

- **What it is**: business type, the offer, and the one action a visitor should take.
- **Who it is for**, and the feeling it should leave (calm, energetic, luxurious, trustworthy, playful, technical).
- **Scope**: a whole page, or one section going into an existing site.
- **Stack**: use what the project already uses. If there is no project, deliver static HTML: one self-contained file for a landing page or section, the multi-page layout in `references/multipage.md` for a website or template.
- **Primary action and button placement**: look the industry up in
  `references/industry-playbook.md`. It tells you the one primary action, the secondary, where
  each button sits, what the pop-up form asks, and which sections and trust details the page
  needs. A clinic, a store and a SaaS product place their buttons differently for good reasons.

**If the work goes into an existing site**, its design system wins. Read its colours, fonts,
radius and spacing first and reuse them. Take only the layout ideas and signature moves from
this skill. A beautiful section that does not match the rest of the site is a failure.

### Step 2. Choose one art direction

Open `references/style-directions.md` and choose the direction that fits the feeling from
step 1. Paste its `:root` token block after the unchanged contents of `assets/base.css`, so it overrides the defaults. If the user has
brand colours or fonts, keep the direction's structure and substitute their values.

**Then choose the colours.** The direction fixes the structure (fonts, radius, layout,
signature moves); the colours come from `references/palettes.md`, which lists eight palettes
for each mood. Pick the one that matches the business's world, not the first in the list, and
not blue or purple by habit. If nothing points to one, use the rotation rule in that file so
different businesses get different colours. Name the palette, and two alternatives, in the
hand-over note.

Commit to one direction. Mixing two produces the average of both, which is exactly the generic
look this skill exists to avoid.

Quick guide (details in the reference):

| Feeling / business | Direction |
|---|---|
| Wellness, therapy, clinics, spa, cafes, casual food, family hospitality | Soft Organic |
| Creative tools, portfolios, studios, communities | Gallery Minimal |
| SaaS, apps, dashboards, fintech, B2B tools | Pastel Product |
| Education, kids, youth brands, consumer apps | Playful Pop |
| Agencies, events, fashion, anything loud and confident | Mega Type |
| Music, beauty, luxury, entertainment, launches | Immersive Colour |
| Developer tools, AI, crypto, analytics, cyber | Dark Glass |
| E-commerce, sport, gadgets, automotive | Electric Commerce |
| Logistics, construction, manufacturing, law, finance | Industrial Editorial |
| Startups, agencies, bold service businesses | Shaped Block |
| Fine dining, hotels, books, boutique retail, consulting, premium services | Photo Editorial |

### Step 3. Decide the signature move and the page rhythm

**Signature move.** Every reference design has one idea a visitor would remember: a headline
carved into a photo, a fan of tilted cards, people bursting out of coloured shapes, a wall of
scrolling reviews, crossing ribbons. Choose **one for the hero** and at most **two more for the
whole page**. The catalogue is in `references/css-toolkit.md` (section "Signature moves"). More
than three and the page turns into a demo reel; none and it turns into a template.

**Rhythm.** List the sections, then give each a different *container* and *layout* so no two
neighbours look alike. Vary across these axes:

- Background: page colour, soft tinted panel, brand-colour island, dark band, accent island.
- Layout: centred, split (heading left, copy right), asymmetric grid, full-bleed media, rail.
- Density: an airy section follows a dense one.

A typical strong page: nav, hero (signature move), logo row, services or features, a
brand-colour island with an interactive list, stats band, testimonials, FAQ, an accent CTA
island, footer. `references/sections.md` has the recipe for each.

### Step 4. Build

Use the recipes in `references/sections.md` and the classes in `assets/base.css`. Write real,
specific copy for the business (see "Copy" below).

Build in this order, because it is the order visitors experience on a phone:

1. The phone layout of every section (one column; `base.css` is mobile first, see
   `references/responsive.md`), then the enhancements at 640px and 960px.
2. The pop-ups from `references/components.md`: the action form modal behind every primary
   button, the login / sign-up modal if the site has accounts, a read-more modal for every
   summarised item, the mobile menu drawer and the sticky action bar.
3. The small things checklist in `components.md` section 10 (head tags, favicon, skip link,
   stuck nav state, back to top, form states, footer details).

**A website or template is multi-page** (see `references/multipage.md`): a home page plus one
page per nav item and a 404, sharing `assets/base.css`, `assets/ui.js`, `assets/theme.css`
and `assets/page.js`. Design the footer for the business, not from habit, and theme every
control, including the calendar and the scrollbars.

### Step 5. Run the quality check

Go through "Quality check" at the bottom before delivering. If you have a browser or screenshot
tool, look at the page at 1440px and 390px wide and fix what you see. If not, re-read your code
against the list.

### Step 6. Deliver

Give the file(s), then a few short lines: the direction chosen, the signature move(s), the
palette used plus two alternatives, the primary action and where its pop-up form needs
connecting, and the dummy content to replace before launch (stock photos, logos, numbers,
sample reviews).

## The design rules

These are the rules the reference designs all follow. They are stated as exact values because
"clean and modern" means nothing to act on.

### Colour: 60 / 30 / 10, with one spark

- About 60% neutral background (white, off-white, cream, or near-black), 30% ink and soft
  surfaces, 10% brand colour.
- One brand colour does the heavy lifting. One accent appears only two to four times on the
  whole page (a CTA island, a highlighted word, a badge). Scarcity is what makes it work.
- Never pure `#000` text on pure `#fff` for long copy: use ink like `#111312` and body copy in
  a muted grey around 55 to 60% lightness. Headings stay near-black for contrast.
- Tint the neutrals slightly toward the brand hue (a green brand gets `#f5f7f4`, not `#f5f5f5`).
  This is why professional palettes feel coherent.
- Brand colour should fill large areas at least once (an island or band). Colour used only on
  buttons reads as timid.
- Body text contrast at least 4.5:1, large headings at least 3:1.

### Typography: big contrast, tight headings, quiet body

- Headline size: 56 to 96px on desktop (`clamp()` down to 36 to 44px on phones). Body copy
  14 to 17px. The gap between them is the design. Mid-size everything is the generic look.
- Headings: line-height 0.95 to 1.1, letter-spacing -0.02em to -0.04em, weight 500 to 700.
  Body: line-height 1.55 to 1.65, max width 32 to 38rem.
- **Approved fonts only.** These are the faces used in the reference designs; use the ones
  your chosen direction names and no others:
  Plus Jakarta Sans, Poppins, Urbanist, Outfit, Inter Tight with Inter, Archivo and Archivo
  Black, Source Sans 3, and Caveat (handwritten notes only). All are on Google Fonts; load
  with `display=swap`. At most two families per site.
- **Never use**: any serif for headlines (Playfair Display, Cormorant, DM Serif, Fraunces,
  Lora, Instrument Serif), italic coloured accent words, Space Grotesk, monospace labels,
  Montserrat, Roboto, Open Sans, Lato, Raleway, Nunito or system defaults. These are the
  faces generated sites reach for, and readers recognise them at once.
- Highlight one to three words in a headline (brand colour, gradient, lighter tone, or an
  inline image pill). Not the whole line.
- Two-tone headings (first half ink, second half 40% ink) are an easy, reliable upgrade.
- Small labels are uppercase 11 to 12px with 0.1em tracking, or sit in a pill with a dot.
- Supporting paragraphs are short: two or three lines. Showcase designs are never text-heavy.

### Shape and space

- Pick one radius family and keep it: either soft (cards 24 to 32px, islands 40px, pill
  buttons) or sharp (0 to 8px, rectangular buttons). Mixing them looks accidental.
- Section spacing is generous: 96 to 144px desktop, 64 to 80px mobile. Inside a section,
  related things sit close (8 to 24px) and groups sit apart (48 to 72px). Unequal spacing
  creates hierarchy; equal spacing everywhere creates mush.
- Content width about 1200 to 1280px with fluid side gutters. Let at least one element per
  page break the grid: bleed off the edge, overlap the next section, or pop out of its frame.
- Use an 8px spacing scale. Avoid odd values like 13px or 27px.

### Depth and layering

Flat stacks of boxes are the main giveaway of generated pages. The references create depth by
overlap, not by heavy shadows:

- Text overlapping an image, an image overlapping a section boundary, a card tucked into a
  panel's corner, a subject's head breaking out of its coloured shape.
- Small floating details on top of media: a glass pill label, a rating chip, an avatar stack,
  a cursor tag, a callout with a leader line.
- Shadows are soft and large (`0 28px 60px -24px rgb(0 0 0 / .28)`) or deliberately hard
  (`5px 5px 0 #111`) for playful styles. Never the small grey default blur.

### Micro-details that signal craft

Sprinkle these; each section should have at least one:

- Eyebrow pill with a coloured dot above headings.
- Button with a nested circle arrow that rotates on hover; text link with an arrow that slides.
- Avatar stack plus a short proof line ("Trusted by 1,200 teams").
- Numbered items as `01`, `02`, `03` in small type.
- A long thin arrow line connecting a heading to its side copy.
- A rotating circular text badge sitting on an image corner.
- One highlighted logo in an otherwise grey logo row.

### Imagery: real stock photos, never empty boxes

Deliver every page with real photographs in place so the design can be judged as it will
look. A page of grey placeholder boxes cannot be evaluated and looks unfinished.

1. Use the user's own images or product screenshots when they exist.
2. Otherwise choose stock photos from `references/stock-photos.md`: 206 checked Unsplash
   photos listed by subject, with the address pattern, crop sizes and an automatic fallback.
   Use only IDs from that file, because a guessed ID gives a broken image.
3. For SaaS and apps, build the product visual in HTML/CSS (a mock dashboard with stat tiles,
   bars, a list). It looks sharper than any stock picture.
4. Use the labelled `.ph` block only for things stock cannot supply (a specific product
   shot, a map, an app screen you cannot mock).

Apply one photo treatment to every photo on the page (`.tone-soft`, `.tone-warm`,
`.tone-cool`, `.tone-mono` or `.tint`) so pictures from different photographers look like one
shoot. Give every image a deliberate crop (`aspect-ratio` plus `object-fit: cover`), a radius
from the chosen family, `alt` text, and `width` / `height`.

Stock photos, sample reviews, sample numbers and sample logos are all dummy content. That is
fine for a design, as long as it is honest: put the small `.sample` tag
(`<span class="sample">Sample</span>`) beside invented reviews, numbers and names on the page,
and list every dummy item in the hand-over note so nothing invented goes live by accident.

### Icons: Tabler Icons only

Every interface icon comes from Tabler Icons (`<i class="ti ti-arrow-up-right">` from the
webfont, or `@tabler/icons-react`). One icon family at one stroke width is a large part of why
a site looks consistent. Setup, sizes and a list of reliable icon names by purpose are in
`references/components.md` section 1. Emoji are decoration only, never interface icons.

### Buttons open pop-ups

Unless the user says otherwise, every action button that leads to a short form opens a modal
on the same page: the primary CTA opens the action form (booking, quote, trial, enquiry),
"Log in" and "Sign up" open the tabbed auth modal, and every "Read more" / "Learn more" /
"View details" opens a modal with the full content that ends in the primary action. Visitors
stay in context, and on phones the modal is a bottom sheet under the thumb. Use the native
`<dialog>` shell from `components.md`; keep a real `href` on each trigger as a fallback.
Exceptions (long forms, articles, checkout, anything that would open by itself) are listed
there too. Forms without a back end must say so in a `TODO` and in the hand-over note.

### Button placement follows the industry

Where a button sits is a design decision, not a habit. The universal rules: one primary
action worded the same everywhere; it appears in the nav, the hero, after the first proof, in
the final CTA, in the phone sticky bar, at the bottom of the mobile menu and at the end of
every read-more modal; proof sits beside it; card buttons align along the bottom of the row.
The industry decides the rest (a clinic shows the phone number and Book together; a store
puts Add to cart beside the price; a SaaS pairs Start free with "no card needed"; an agency
leads with See our work). Follow `references/industry-playbook.md`.

### Motion

Motion is seasoning. Use it in three places only:

- **Entrance**: fade and rise 24px over 0.8 to 0.9s, staggered 90ms, eased with
  `cubic-bezier(.22,1,.36,1)`. Once per element.
- **Hover**: buttons lift 2px, cards lift 6px, images scale 1.05, arrows nudge.
- **Ambient**: one continuous element per page at most (a marquee, a pair of ribbons, a
  slow-spinning badge, or gently bobbing decorations).

Always include the `prefers-reduced-motion` block from `base.css`. Content must be visible
without JavaScript.

### Copy

Design falls apart around placeholder text. Write copy as a good copywriter would:

- Headline: 4 to 9 words, a concrete benefit or a confident statement in the brand's voice.
  "Compassionate therapy for real-life challenges", not "Welcome to our website".
- Sub-headline: one sentence, under 25 words, saying what it is and who it is for.
- Buttons: a verb and an object ("Book a session", "Start free"). One primary action repeated
  down the page, with a quieter secondary.
- No lorem ipsum, and avoid filler such as "unlock", "elevate", "seamless", "revolutionize".

### Responsive: mobile first

Most visitors are on phones, so the phone layout is the real design. Write the phone styles
first and add to them with `min-width` queries at 480, 640, 960 and 1280px; never write
desktop styles and patch them with `max-width`. Full method in `references/responsive.md`.

- Phone: one column, headline 36 to 44px, side padding 20px, tap targets at least 44px (48px
  for primary actions), stacked full-width buttons, 16px form text.
- Grids grow 1 to 2 to 3 or 4 columns. Splits stack with the heading first. More than four
  similar cards become a swipeable rail on phones.
- The primary action follows the visitor on phones in the sticky action bar; pop-ups are
  bottom sheets; the nav links move into the drawer below 960px.
- Signature moves simplify, they do not vanish: a fan shows three cards, a review wall shows
  one column, notches use a smaller radius.
- Nothing may cause horizontal scrolling. Clip wide decorative elements; give grid children
  `min-width: 0`.
- Prefer fluid values (`clamp()`, `auto-fit` grids) so in-between widths also look right.
- Check at 360, 390, 768, 1024, 1440 and 1920px.

### Accessibility and code quality

- Semantic HTML: one `h1`, ordered headings, `nav`, `main`, `section`, `footer`, real
  `button` and `a` elements, `details` for accordions.
- Visible focus styles, alt text, labels on form fields, `aria-label` on icon-only buttons.
- Decorative elements get `aria-hidden="true"`.
- CSS custom properties for every colour, font, radius and spacing value so the whole design
  can be re-themed from `:root`.
- In Tailwind or a component framework, map the same tokens into the theme config rather than
  scattering hex values. The design rules do not change with the stack.

## What makes a page look generated (avoid all of these)

The test: cover the logo. If the page could belong to any business in any industry, it is
generic, however tidy it is. The reference designs are specific: one bold layout idea, real
photography doing real work, and type with confidence.

**The five most common generated looks. Do not produce any of them:**

1. *The boutique serif*: beige page, serif headline with one italic word in terracotta,
   small photo on the right, dark announcement strip on top.
2. *The safe split*: headline left, rounded photo right, two buttons, three icon cards
   below. A hero must be one of the named recipes H1 to H10 in `sections.md`, built with its
   signature move at full strength, not a split with a small decoration added.
3. *The purple gradient SaaS*: centred text on a violet gradient, glowing blobs, glass cards.
4. *The dark neon tech*: black page, neon green or cyan glow, monospace labels, grid lines.
5. *The card stack*: every section a centred heading over a row of equal cards.

If your first idea is one of these, pick a different hero recipe and start again.


- The same blue or purple palette on every site, whatever the business.
- Grey placeholder boxes where photographs should be.
- Browser-default dropdowns, checkboxes and date fields left unstyled.
- A purple-to-blue gradient hero with centred text and two buttons, and nothing else.
- Three identical cards with an icon, a title and two lines, repeated section after section.
- Every section centred, the same width, the same white background, the same spacing.
- Timid type: 40px headline, 18px body, everything medium weight.
- Five colours used equally. Gradients on every button and heading.
- Emoji as the only visual. (One emoji per card inside an icon tile is fine in soft styles.)
- Default grey box shadows on everything. Borders *and* shadows *and* gradients on one card.
- Glassmorphism on a plain white background, where there is nothing to blur.
- Stock phrases, lorem ipsum, "Feature 1 / Feature 2".
- Decoration with no purpose: random blobs, floating dots, meaningless icons.

## Quality check

Before delivering, confirm each line. Fix anything that fails.

1. **Squint test**: blur your eyes at the hero. Is there one clear focal point and one obvious button?
2. **One direction**: do the colours, radius and buttons all come from the chosen direction's tokens, and are the fonts only the approved ones it names (no serif, no monospace labels)?
3. **Logo test**: cover the logo. Could this page belong to any business? Is the hero a named recipe (H1 to H10) with its signature move at full strength, and none of the five generated looks?
4. **Signature move**: is there exactly one in the hero, and no more than three on the page?
5. **Rhythm**: do any two neighbouring sections share the same background *and* layout? Change one.
6. **Type contrast**: is the main headline at least 3.5 times the body size on desktop?
7. **Accent discipline**: does the accent colour appear four times or fewer?
8. **Depth**: does at least one element overlap another or break out of its container?
9. **Details**: does every section carry at least one micro-detail?
10. **Copy**: is all text specific to this business, with no placeholder wording?
11. **Mobile first**: at 360 and 390px is it one clean column with no sideways scroll, the headline and primary button on the first screen, and 44px tap targets? Does it also look deliberate at 768, 1440 and 1920px?
12. **Buttons**: is there one primary action, worded identically, placed where the industry playbook says, including the phone sticky bar and the mobile menu?
13. **Pop-ups**: does every primary button open the action form modal, every "Read more" open a modal, and login / sign-up open the auth modal (if the site has accounts)? Do they close with the button, Escape and a backdrop click, and show a success state?
14. **Photos and colour**: are real stock photos (from the library) in every image slot, all with one treatment, alt text and the fallback? Is the palette one from `palettes.md` (or the user's, checked), chosen for this business?
15. **Form controls**: are all dropdowns the themed `.select` or `.choices` chips, with no browser-default menus?
16. **Icons**: are all interface icons Tabler Icons at one stroke width, with `aria-hidden` or `aria-label`?
17. **Small things**: title, description, favicon, theme colour, skip link, stuck nav, hover / focus / disabled states, back to top, `tel:` and `mailto:` links, footer year and legal links?
18. **Access**: one `h1`, alt text, labels on fields, focus styles, sufficient contrast, reduced-motion support?
19. **Honesty**: are sample reviews, logos and numbers marked with the `.sample` tag on the page, and listed with the placeholder images and unconnected forms for the user to replace?
