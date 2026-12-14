---
name: healthcare-platform-design
description: Design and build ultra-modern, distinctive, mobile-responsive healthcare websites and platforms - hospital and clinic sites, doctor/appointment booking, telemedicine, dental, pharmacy and health e-commerce, maternity, wellness, medical landing pages, patient portals and their sections (hero, services, doctors, testimonials, booking forms, footers). Use this skill whenever the user asks to design, build, redesign, restyle or improve anything medical, clinical, health, wellness, pharmacy, hospital, doctor or patient related, even if they only say "make a landing page for my clinic" or "improve this doctors section". It replaces generic template-looking output with an art-directed, award-level design system and an explicit check against AI-looking design.
---

# Healthcare Platform Design

Build healthcare interfaces that look like the work of a senior design studio, not a template and not a default AI layout. The standard: a visitor should remember one specific thing about the page an hour later, and a patient aged 70 on a small phone should still be able to book an appointment without help.

Two things decide whether the result is good, so spend your effort there:

1. **A committed art direction.** Generic output comes from averaging. Pick one direction, one signature move, one accent colour, and carry them through every section.
2. **Healthcare trust.** People arrive worried, in a hurry, or caring for someone else. Clarity, honesty and accessibility are part of the design, not a later pass.

## Workflow

### 1. Read the brief and the codebase

Find out, from the request and the project (ask only if it truly changes the design and cannot be inferred):

- What kind of organisation: hospital, single clinic, specialist practice, dental, telehealth, pharmacy/commerce, maternity, mental health, B2B health service.
- The single most important action: book, call, find a doctor, order, start a consultation.
- Who uses it: age range, language, urgency.
- Tone: when nobody says, assume **warm, modern and established**: friendly rounded shapes with a restrained brand palette (see "The house look"). Go louder only when the brief asks for it.
- Reference images. If the user supplied several references in different styles, do not average them and do not guess: ask which single one is closest (AskUserQuestion with the candidates described), then follow that one's composition closely. Two wrong guesses cost more than one question.
- Existing brand: logo, colours, fonts, photography. An existing brand overrides the directions below; apply the craft rules to it.
- The stack already in the project. Use it. With no project, build semantic HTML + modern CSS (custom properties, grid, `clamp()`, container queries) and small vanilla JS. When the user asks for Next.js, scaffold with `create-next-app`, read the `AGENTS.md` it writes and the docs it points to before coding, keep content in a typed data file, style with plain CSS custom properties, and keep interactive parts in small client components.

### 2. Commit to a direction before writing code

Read `references/design-directions.md` and choose **one** direction (or a deliberate blend of two). Then write down, in a few lines to the user, this design brief:

- **Direction** and why it fits this organisation.
- **Palette**: one dominant surface, one deep anchor colour, one accent, at most one secondary pop. Exact values.
- **Type**: display face + text face, and the scale.
- **Signature move**: the one thing that makes this page unlike the others (see the list in the directions file).
- **Shape language**: radius scale, image mask shapes, button shape.
- **Image plan**: what photographs are needed and how they are treated.

Do not reuse the same direction, palette and fonts across different projects. If you built a teal clinic site last time, this one starts somewhere else.

**MediSlash projects.** For any MediSlash website page, the approved style is Home v3: read `references/medislash-home-v3.md` first and build to it (tokens, components, section patterns, rejected ideas, canvas gotchas). It overrides the generic directions below for MediSlash.

**The house look.** After three attempts, the look this user praised most ("too nice") is *Soft Institutional* (direction 0 in `references/design-directions.md`): warm ivory page, large rounded panels, a glass pill navigation, bold friendly grotesk headlines, pill buttons with a detached circular arrow, one deep anchor colour, one tint and one bright accent taken from the brand. Start there unless the brief clearly asks for something else, and keep its level of finish in every section.

What was rejected, so do not drift back to it:

- *Too colourful*: three or more unrelated hues (tangerine + lilac + lime tiles). Tiles may differ, but only within the brand family: accent, white, deep.
- *Old corporate template*: navy and royal blue on white, a utility bar above the header, small headlines, 4px corners, hairline tables of icon cells, a navy stats band.
- *Cold poster style*: thin light-weight giant type on a full-bleed gradient with squared frames and duotone portraits. It read as unfinished, not premium.

**Colour discipline.** One brand hue family plus warm neutrals. Count the hues outside photographs: anchor, tint, accent, and nothing else. Spend colour in large calm areas (hero panel, one deep block, booking panel) and keep the bright accent for a few moments (one tile, the open accordion row, key buttons).

**Glass, used with intent.** This user asked for glassmorphism. Use it for things that float: the sticky navigation, chips over a portrait, a badge on a photograph, cards laid over a full-bleed photo, location cards on a tinted panel, the mobile action bar. Glass needs something behind it, so give those panels soft radial colour glows or a photograph; glass on a flat fill is just a grey box. Recipe: translucent gradient fill (about 70% to 40% white, or 50% to 22% deep for dark glass), `backdrop-filter: blur(18px) saturate(1.6)`, a 1px light border, an inset top highlight and one soft shadow, plus an `@supports not (backdrop-filter: blur(1px))` fallback to a near-opaque fill. Body text never sits on glass over a busy image without enough fill for AA contrast. Do not make every card glass: solid white cards and solid colour blocks stay the base.

**3D, when asked for.** With three.js / React Three Fiber, build one hero object from the brand itself (for Olive Hospitals: the logo's ring and leaf in polished olive and gold, with glass droplets) rather than abstract blobs. Put the canvas behind a cut-out person, keep it out of the text column's box, light it with drei `Environment` + `Lightformer` (no network HDR), follow the pointer gently, cap `dpr` at about 1.75, stop the loop for `prefers-reduced-motion`, and load it client-only (`next/dynamic` with `ssr: false` inside a client component). One canvas per page.

### 2a. A real organisation: collect the brand first

When the user names a real hospital or gives a URL, do this before any design work:

1. Open the site and read the home, about, doctors, specialities/services, facilities and contact pages. Record phones, emergency line, addresses, hours, accreditations, founding year, bed count, leadership, departments, doctors (name, title, qualifications), packages, published patient feedback and social links. Banner images often carry facts (unit counts, service hours): look at them.
2. Take the logo and sample its colours; read the site's computed colours too. Build the palette from the logo (anchor = darkest brand shade, accent = brightest, tint = a pale wash of the hue). If the logo has a solid background, key it out to a transparent PNG and make a version without the tagline for small sizes.
3. Download the images you will use into the project, resize them (WebP, sensible widths) and look at a contact sheet before placing them. Cut-out (alpha) portraits go in the hero; portraits on white sit on a tinted card with `mix-blend-mode: multiply`. Skip images with baked-in checkerboards or frames.
4. Use only facts found on their site. Rewrite clumsy copy into plain sentences without changing its meaning. Anything you add (stock photographs, FAQ wording) is listed when handing back. Never invent figures, qualifications or reviews for a real organisation.
5. Keep their real links working: point "all doctors", department and patient-information links at the existing pages until those pages are rebuilt.

### 2b. Make it complete

A page built from empty boxes and "00" figures looks unfinished, and the user cannot judge the design from it. A demo must look like a live site:

- **Real photographs in every image slot.** Use the client's photos if supplied; otherwise hotlink licensed stock (for example `https://images.unsplash.com/photo-<id>?w=900&q=70&auto=format&fit=crop`). Load every candidate in a browser and look at it before using it: confirm it exists and suits the slot. Never ship striped or grey placeholder boxes.
- **Realistic sample content** for a fictional organisation: names, figures, quotes, hours. Mark each one in the markup with a `data-sample` attribute (no visible underline or tag) and list them when handing back. Still no invented qualifications, accreditation logos or real insurer names.
- **The parts a real hospital site has**, which generic pages forget: the emergency number in the navigation, a quick appointment finder docked to the hero, key figures, doctor cards with availability, contact details with hours and address beside the booking form, articles, and a full footer with a closing call to action. Fold these into the composition; do not add a separate bar or band for each.

### 3. Structure the page as a patient journey

Read `references/sections.md` for the pattern library. Order sections by what the visitor needs to decide next, not by a fixed template:

orient (hero) → prove (trust numbers, accreditations) → what you treat (services) → who treats me (doctors) → how it works (process) → others' experience (testimonials) → act (booking) → learn (articles/FAQ) → footer.

Drop sections that have no real content. Every section must change layout rhythm from the one before it: alternate full-bleed and contained, light and deep surfaces, left-weighted and right-weighted, dense and airy. Three consecutive "centred heading + three cards" sections is the most recognisable template tell there is.

### 4. Build mobile-first

Read `references/craft.md` for the type, colour, layout, motion, responsive and accessibility rules. Design the 375px view first, then let it expand; do not shrink a desktop comp. The booking action stays reachable with a thumb at all times on mobile.

### 5. Run the checks, then look at it

Before calling it done, go through "The AI-look check" and "Healthcare trust rules" below, then open the page in a browser at 375px, 768px and 1280px+ and look at screenshots. Fix what you see: orphaned words in headlines, cramped cards, weak contrast, a section that feels like the previous one.

## The AI-look check

These are the patterns that make a page read as machine-generated or as a bought template. Each one is a symptom of not making a decision. If the page has one, replace it with a decision.

| Tell | Do instead |
|---|---|
| Purple-to-blue or teal-to-blue gradient hero on white, gradient text headline | A flat, confident colour field or a real photograph; gradients only as a subtle tonal shift within one hue |
| Default fonts: Inter, Roboto, Poppins, Arial, system-ui for everything | A chosen display face with character plus a quiet text face (pairings in `craft.md`) |
| Centred hero: badge, headline, sub, two buttons, screenshot below | An asymmetric composition with a real focal point: person, oversized type, or a mosaic |
| Three or four identical cards: icon in a tinted circle, title, two lines, "Learn more" | Vary the cards: one featured and larger, mixed media, numbered rows, photo tiles, colour-blocked tiles |
| Every card the same radius, same soft shadow, same border | A radius scale with intent; depth from colour blocks and overlap before shadows |
| Emoji as icons, or a mixed bag of icon styles | One icon family at one stroke weight, or custom line illustrations |
| Glass on everything, glowing blobs, neon, abstract floating 3D shapes with no meaning | Solid surfaces as the base; glass only on floating elements over colour or photos; 3D only as a brand-derived object |
| Heartbeat-line / stethoscope / generic cross logo, stock "doctor with crossed arms on white" used flat | A simple wordmark; photography that is cut out, masked, layered with type or treated in duotone |
| Filler copy: "Empowering wellness through innovative solutions", "Your health, our priority", lorem ipsum | Specific, plain sentences: what is treated, by whom, where, how fast, what it costs |
| Invented numbers and fake reviews presented as real | Real data from the client, or clearly marked placeholders (see trust rules) |
| Everything fades up on scroll with the same animation | One orchestrated hero entrance, then restraint |
| Uniform section padding and a single column width top to bottom | Changing rhythm: tight bands, wide breaths, full-bleed moments |
| Hover effect that only scales the card 1.05 | Hover that reveals something: arrow travel, colour fill, image shift |

A quick self-test: cover the logo. Could this page belong to any SaaS company? If yes, it has no direction yet.

## Healthcare trust rules

These exist because a healthcare page can mislead or exclude someone at a bad moment.

- **Never fabricate medical credibility for a real organisation.** On a real client's site, do not invent doctors, qualifications, testimonials, success rates, accreditation logos or "150K+ patients" figures. In a demo for a fictional organisation, realistic sample content is expected (see 2b), marked with `data-sample` and listed for the user so nothing sample reaches a live site.
- **No outcome promises.** Avoid "cure", "guaranteed", "no more medications" style claims in generated copy. Describe the service, not the result.
- **Urgent help is always findable.** Emergency number or "call us" visible in the header on desktop and within one tap on mobile.
- **Doctors are shown with what a patient checks:** name, speciality, qualifications, languages, next availability, and a direct book action.
- **Forms ask for the minimum.** Name, contact, reason, preferred time. No ID numbers, insurance numbers or detailed medical history on a public marketing form; say what happens after submitting and how fast someone replies. Mention to the user that real patient data handling needs their own compliance review (HIPAA, GDPR, local law) — the design does not provide it.
- **Readable for everyone.** Body text at least 16px (17-18px preferred), contrast at WCAG AA or better, touch targets at least 44px, no information carried by colour alone, visible focus states, real `<label>`s, alt text that describes the image.
- **Calm, not clinical-cold and not salesy.** No countdown timers, fake scarcity or pop-ups over medical content.

## Images

Photography carries most award-level healthcare design. You usually will not have the client's photos, so:

- Fill every slot with a verified stock photograph (see 2b), with the final crop and treatment applied and sized with `aspect-ratio`. Give the user a shot list of what the client's own photography should replace.
- **Cut-out effect without cut-out files.** The reference look depends on people with no background. With ordinary stock, pick a portrait on a plain light background, place it directly on the colour field and set `mix-blend-mode: luminosity` on the `<img>` so it takes the hue of whatever is behind it, then fade the edges with `mask-image` (side and top linear fades on desktop, a radial fade when stacked on mobile). The image must share a stacking context with the background: none of its ancestors up to the coloured element may have `z-index`, `transform`, `opacity` or an animation that leaves a transform. Do not put text behind the image (it shows through as grey letter shapes); stagger headline lines beside the face instead. Use the same luminosity treatment on doctor cards (image over a brand-colour gradient) to unify portraits shot on different backgrounds.
- Do not present stock or AI-generated faces as a real clinic's doctors on a live site.
- When a local file preview shows no images or fallback fonts, it has no network: serve the folder on localhost and check there before judging the design.
- Treat every image: cut-outs on colour shapes, pill/arch/squircle masks, duotone or black-and-white with a colour block behind, type running behind or in front of a person. An untreated rectangular stock photo is a template tell.
- Use `<picture>`/`srcset`, explicit dimensions, lazy loading below the fold, and an eager, prioritised hero image.

## What to hand back

1. The working code.
2. The design brief from step 2 (direction, palette, type, signature move).
3. A short list of placeholders to replace: photos (with shot list), names, numbers, testimonials, legal links.
4. Anything not verified (for example: not tested in Safari, booking form not connected to a backend).

## Reference files

- `references/medislash-home-v3.md` — the approved MediSlash Home v3 style (2026-12-07). Read first for any MediSlash page.

- `references/design-directions.md` — the approved house direction plus eight alternatives, with palettes, type, shapes and signature moves. Read before choosing a direction.
- `references/sections.md` — pattern library for every section, with several non-generic variants each. Read when structuring the page.
- `references/craft.md` — type, colour, spacing, components, motion, responsive behaviour, accessibility and performance rules. Read before writing CSS.
