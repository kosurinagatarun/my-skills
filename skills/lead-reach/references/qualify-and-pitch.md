# Qualify and pitch

## Opportunity score (from `audit_sites.py`, 0–100, higher = needs us more)

| Finding | Points | Pitch angle |
|---|---|---|
| No website, or only a social/directory link | 85 flat | `no-website`: "Customers who search for you find nothing" |
| Site unreachable (75), domain does not resolve after retries (80), or error page (+40). Blocked checks and our own network trouble give `manual-check` (0), never a false "broken" | 75–80 / +40 | `broken-site`: "Your site is down for visitors" |
| No HTTPS | +15 | `security`: "Browsers mark your site 'Not secure'" |
| No mobile viewport | +20 | `mobile`: "On a phone your site is hard to use" |
| Slow (> 3 s to load HTML) or heavy (> 3 MB HTML) | +10 | `speed` |
| Copyright year ≥ 3 years old | +10 | `outdated` |
| No click-to-call (`tel:`) or WhatsApp link | +5 | `contact` |
| No booking / enquiry form (booking industries) | +10 | `booking`: "Patients/guests can't book online" |
| No meta description / title | +5 | `seo` |
| Old builder signal (old WordPress, Joomla, plain Wix/GoDaddy builder) | +5 | `platform` |

Capped at 100. Priority = 0.8 × the stronger of opportunity and intent + 0.2 × the weaker, +5 when there is a phone, email, handle or post to reply to. A hot intent post therefore outranks a cold listing.

## Red flags: deprioritise or drop

- Chains, franchises, hospital groups with in-house teams (decisions made at head office).
- Site rebuilt in the last 12 months by an agency (fresh copyright, modern stack, agency credit in footer).
- Intent post older than 30 days, already marked solved, or with a hired comment from the poster.
- "Budget $50", "for exposure", equity only.
- Marked `do-not-contact`.

## Green flags: move up

- Active Instagram / Google reviews but weak or no site (they invest in marketing but have no website).
- Recent opening, expansion, new branch, or hiring.
- Booking-heavy industry (clinic, salon, gym, restaurant) with no online booking.
- Competitors nearby with good sites (a strong comparison for the pitch).

## Angle → template (this repo's `templates/`)

| Lead category | Template | Hook to show in the mock-up |
|---|---|---|
| clinic, dentist, physio | `templates/clinic` | Appointment pop-up, services, doctors |
| doctor (solo practice) | `templates/doctor` | Portrait hero, book-a-visit |
| hospital | `templates/hospital` | Appointment finder, departments |
| restaurant, cafe, bar | `templates/restaurant` | Tabbed menu with prices, table booking |
| gym, fitness, yoga | `templates/gym` | Membership plans, trial sign-up |
| sports club, academy | `templates/sports` | Programs, trial sessions |
| real estate agent | `templates/real-estate` | Working property search |
| school, coaching, preschool | `templates/school` | Admissions enquiry |
| shop, boutique, D2C | `templates/ecommerce` | Product cards, cart, quick view |
| app / SaaS / startup | `templates/saas-mobile-app` | Phone mock-ups, waitlist |
| other | closest template, or the `showcase-web-design` skill | Industry primary action from its `industry-playbook.md` |

`audit_sites.py` fills `template` with this mapping from the `category` column.

## Lead record (columns of `leads/leads.csv`)

`lead_id, type, source, name, category, city, address, website, phone, email, handle,
profile_url, post_url, post_title, post_date, signal, intent_score, opportunity_score,
priority, pitch_angle, template, audit_notes, status, next_action_date, notes, first_seen`

`type` is `intent`, `local` or `hiring`. `status` is one of `new, qualified, contacted, replied,
meeting, won, lost, do-not-contact`.
