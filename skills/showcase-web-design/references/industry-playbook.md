# Industry playbook: what the visitor wants and where the buttons go

Where a button sits matters as much as how it looks. Different businesses have different
visitors: someone in pain wants a phone number now; someone choosing software wants to try it
without talking to anyone; someone hiring an agency wants to see the work first. This file
says, per industry, what the primary action is, where to place it, what the pop-up form asks,
and which sections and trust details the page needs.

Contents: Universal placement rules, then playbooks: Healthcare and wellness, Local services
and trades, Restaurants and hospitality, SaaS and apps, E-commerce, Agencies and freelancers,
Real estate, Education and courses, Finance, legal and consulting, Fitness and beauty,
Logistics and industrial, Events, Non-profit, Portfolio / personal brand. Then "Unlisted
industries".

## Universal placement rules

These hold for every site.

1. **One primary action per site**, worded identically everywhere it appears. One quieter
   secondary action for people who are not ready (see the work, watch a demo, call).
2. **The primary button appears in these places**: top-right of the nav; in the hero, close
   under the supporting sentence; again after the first proof (services or reviews); in the
   final CTA band; in the mobile sticky bar; at the bottom of the mobile menu; and at the end
   of every read-more modal. A visitor should never have to scroll back to act.
3. **Hero button position follows reading direction**: under left-aligned text it sits at the
   left edge of the text; under centred text it is centred. Primary first, secondary after
   (on phones: primary on top, both full width).
4. **Put proof next to the button**, not three sections later: a rating, client count,
   "no card needed", "replies in one day".
5. **On phones the thumb decides**: important actions in the lower half of the screen, at
   least 48px tall, with 8px or more between targets. The sticky action bar handles the rest.
6. **In cards**, the action sits at the bottom, aligned across the row (`margin-top: auto`),
   so buttons line up even when the text lengths differ.
7. **In forms and modals**, one full-width submit at the bottom; cancel is a quiet text
   button or the close icon, never a second filled button.
8. **Urgency decides the order**: the more urgent the need, the higher the phone number and
   the earlier the form. The more considered the purchase, the more proof comes before the ask.
9. **Destructive or secondary actions never share the primary's colour.**
10. **Never use more than two button styles on a page** (one filled, one quiet), plus text
    links. The filled button may change colour to stay readable on a coloured island (ink on
    an accent island, white on a brand island); that is the same style, not a third one.
11. **Keep the label identical, but the nav may shorten it** on narrow phones ("Book") or
    drop the nav button there, since the sticky bar carries it.

## Healthcare and wellness

Clinics, dentists, physiotherapy, therapy, hospitals, diagnostics, vets.

- **Visitor**: worried, often on a phone, wants reassurance and a quick way to be seen.
- **Primary**: "Book an appointment". **Secondary**: "Call" with the number visible.
- **Placement**: phone number in the nav as text with `ti-phone` (tap to call on phones);
  hero has Book plus Call; opening hours and location visible in the first screen or just
  under it; sticky bar on phones with call icon plus Book; emergency line in an announce bar
  if the clinic offers one.
- **Pop-up form**: name, phone, concern (select), preferred date and time. Never ask for
  medical history in a web form.
- **Sections**: hero, services (with read-more), doctors with qualifications, how the first
  visit works (three steps), reviews, insurance or pricing clarity, location with map and
  hours, FAQ, CTA.
- **Trust details**: qualifications and registrations, years in practice, review score,
  "your details stay private" under forms. No before/after claims or guaranteed outcomes.
- **Direction**: Soft Organic. Calm colour, real faces, generous space.

## Local services and trades

Plumbers, electricians, cleaners, repair, salons, movers, pest control, car service.

- **Visitor**: has a problem now, comparing two or three providers, mostly on a phone.
- **Primary**: "Get a free quote" or "Book a visit". **Secondary**: "Call now".
- **Placement**: big tappable phone number top-right; hero with a compact quote form visible
  on desktop (the same form in a modal on phones); service area named in the headline or
  sub-headline; sticky bar with Call plus Quote; WhatsApp `.fab` where customers use it.
- **Pop-up form**: name, phone, service (select), postcode or area, short message.
- **Sections**: hero, services grid, why us (four points), how it works, prices or "from"
  prices, reviews with location, service areas, FAQ, CTA.
- **Trust details**: licence and insurance, guarantee, response time, review score, real
  job photos.
- **Direction**: Shaped Block or Industrial Editorial.

## Restaurants and hospitality

Restaurants, cafes, bars, hotels, resorts, spas.

- **Visitor**: wants to see the place, the menu or rooms, the price level, and to reserve.
- **Primary**: "Reserve a table" / "Check availability". **Secondary**: "View menu" / "Explore rooms".
- **Placement**: Reserve in the nav and hero; for hotels a booking strip (dates, guests,
  button) overlapping the bottom of the hero image; opening hours and address in the hero or
  first fold; sticky bar with Call plus Reserve.
- **Pop-up form**: date, time, guests, name, phone (restaurant); dates, guests, room type
  (hotel). Menu and room details open in read-more modals.
- **Sections**: full-bleed imagery hero, story, menu highlights or rooms, gallery, reviews,
  events or offers, location and hours, CTA.
- **Direction**: Soft Organic for cafes and casual food; Immersive Colour or Photo Editorial for fine dining and hotels; Mega Type for bars and street food. Lead with large food and room photography.

## SaaS and apps

Software, dashboards, AI tools, developer products.

- **Visitor**: evaluating; wants to understand the product fast and try it without a call.
- **Primary**: "Start free" / "Get started". **Secondary**: "Book a demo" or "Watch demo".
- **Placement**: nav has "Log in" as a text link and the primary as a button; hero has both
  buttons with "No credit card required" beneath; product visual immediately under them;
  primary repeated after the feature bento, in the recommended pricing plan, and in the final
  CTA. Developer tools add a copyable install command beside the buttons.
- **Pop-ups**: sign-up modal (work email only, or email plus password); login modal; demo
  request modal (name, work email, company size); video modal for the demo.
- **Sections**: hero with product, logo row, problem to outcome, feature bento, how it works,
  integrations, stats, reviews wall, pricing, FAQ, CTA with product peek, full footer.
- **Trust details**: customer logos, security and compliance badges, uptime, review scores.
- **Direction**: Pastel Product, or Dark Glass for technical audiences.

## E-commerce

Stores for fashion, gadgets, furniture, beauty, food, sports gear.

- **Visitor**: browsing or hunting for a specific product; price and delivery matter.
- **Primary**: "Shop now" on the homepage; **"Add to cart"** on product cards and pages.
- **Placement**: nav has search, account and cart icons with a count badge on the right;
  hero has one Shop button and one secondary ("Explore the range"); every product card shows
  price and a quick-add or quick-view; on a product page the Add to cart button sits right
  beside the price, above the fold, and a sticky bar repeats price plus Add to cart on phones.
- **Pop-ups**: quick view (wide modal), size guide, login, a cart drawer sliding from the
  right. Checkout itself is a dedicated page, never a modal.
- **Sections**: hero, category tiles, bestsellers rail with filter chips, brand story,
  benefits strip (delivery, returns, warranty, secure payment), reviews with photos,
  FAQ, newsletter.
- **Trust details**: delivery time and cost, returns policy, payment icons, ratings with
  counts, stock status.
- **Direction**: Electric Commerce; Photo Editorial for boutique goods.

## Agencies and freelancers

Design, marketing, development, video, architecture studios.

- **Visitor**: wants to see the work and judge taste before talking.
- **Primary**: "Start a project" / "Let's talk". **Secondary**: "See our work".
- **Placement**: the primary in the nav; in the hero the *secondary* (See work) can be the
  more prominent button because proof must come first; a contact button after the case
  studies and a big final CTA; email address written out in the footer.
- **Pop-up form**: name, email, company, budget range (chips), what you need.
- **Sections**: bold hero, logo row, selected work (large case cards), services, process,
  statement paragraph, reviews, team, CTA.
- **Direction**: Mega Type, Shaped Block or Gallery Minimal.

## Real estate

Agents, developers, rentals, property portals.

- **Visitor**: searching by place, price and size; then wants to visit.
- **Primary**: the **search bar** (location, type, budget, Search) sitting on or just under
  the hero image; on a listing, "Schedule a visit". **Secondary**: "Call agent".
- **Placement**: listing cards show price, location, beds/baths/area with Tabler icons and a
  heart to save; listing page has a sticky enquiry card on the right (agent, phone, Schedule
  a visit), which becomes the sticky bar on phones.
- **Pop-up form**: name, phone, preferred date, message. Gallery opens in a wide modal.
- **Sections**: search hero, featured listings, neighbourhoods, why us, numbers, reviews,
  agents, CTA.
- **Direction**: Industrial Editorial or Photo Editorial.

## Education and courses

Schools, coaching, online courses, bootcamps, tutors.

- **Visitor**: a learner or a parent comparing outcomes, price and schedule.
- **Primary**: "Enrol now" / "Start learning". **Secondary**: "Download syllabus" / "Book a free class".
- **Placement**: hero buttons plus outcome numbers; each course card has price, duration,
  level and its own button; next batch date near every enrol button; sticky bar on phones.
- **Pop-up form**: name, email, phone, course (select). Course details in read-more modals.
- **Sections**: hero, course catalogue with filters, outcomes and numbers, mentors, how it
  works, learner stories, pricing, FAQ, CTA.
- **Direction**: Playful Pop for young audiences; Pastel Product for professional courses.

## Finance, legal and consulting

Accountants, law firms, advisers, insurance, B2B consulting.

- **Visitor**: cautious; needs to trust competence before sharing anything.
- **Primary**: "Book a consultation" / "Speak to an adviser". **Secondary**: "Our expertise".
- **Placement**: restrained: one button in the nav, one in the hero, one after the proof,
  one final CTA. No sticky gimmicks on desktop; a sticky bar on phones is fine. Phone number
  and office address in the footer and contact section.
- **Pop-up form**: name, email, phone, topic (select), short message; a confidentiality line.
- **Sections**: split hero, practice areas, approach, credentials and numbers, people,
  insights or articles, reviews or client names, CTA.
- **Trust details**: registrations, memberships, years, named partners. No performance promises.
- **Direction**: Industrial Editorial or Photo Editorial.

## Fitness and beauty

Gyms, studios, trainers, salons, skincare clinics.

- **Primary**: "Book a free trial" / "Book now". **Secondary**: "View classes" / "View prices".
- **Placement**: hero buttons over strong imagery; a class timetable or price list with a
  button on each row; sticky bar with Book; Instagram link in the footer.
- **Pop-up form**: name, phone, class or treatment, date.
- **Direction**: Mega Type or Immersive Colour for gyms; Soft Organic for salons and skincare.

## Logistics and industrial

Freight, manufacturing, construction, energy, B2B suppliers.

- **Primary**: "Request a quote" / "Contact sales". **Secondary**: "Track shipment" or "Our services".
- **Placement**: Contact button in the nav; hero button beside a short paragraph; a tracking
  field in the hero for logistics; quote button after services and in the final band.
- **Pop-up form**: name, company, email, phone, requirement, volume or project size.
- **Sections**: split hero with one large photo, why us (four columns), services, industries
  served, technology, numbers, client logos, CTA.
- **Direction**: Industrial Editorial.

## Events

Conferences, festivals, workshops, weddings.

- **Primary**: "Get tickets" / "Register". The date and place are part of the hero headline.
- **Placement**: a countdown and the ticket button in the hero; ticket tiers as pricing
  cards; sticky bar on phones with date plus Get tickets.
- **Direction**: Mega Type or Immersive Colour.

## Non-profit

- **Primary**: "Donate". **Secondary**: "Volunteer" / "Our impact".
- **Placement**: Donate in the accent colour in the nav and hero; preset amount chips in the
  pop-up with what each amount achieves; impact numbers beside every ask.
- **Direction**: Soft Organic or Shaped Block.

## Portfolio / personal brand

- **Primary**: "Hire me" / "Get in touch". **Secondary**: "View work" / "Download CV".
- **Placement**: name and role as the headline; work immediately after; contact button in the
  nav and final band; social icons in the hero or footer.
- **Direction**: Gallery Minimal or Mega Type.

## Unlisted industries

Answer four questions and apply the universal rules:

1. What is the one action that earns the business money or a lead?
2. How urgent is the visitor's need? (Urgent: phone and form early. Considered: proof first.)
3. What do they need to see before they trust the business? Put that before the second ask.
4. Are they mostly on a phone? If so, design the sticky bar and the pop-up form first.
