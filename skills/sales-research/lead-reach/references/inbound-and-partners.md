# More lead sources: inbound, partners, past leads and tenders

Outbound (engines 1–3) fills the pipeline this week. These sources make leads come **to** the
user and compound over months. Suggest one or two at a time, and do them with the user.

## Engine 4 – Inbound: be found by people searching for a web designer

| Move | How (skills in this repo that help) |
|---|---|
| **Google Business Profile for the agency** | Category "Website designer", services per industry, photos of work, weekly posts, ask every client for a review. Top source of local inbound |
| **Niche landing pages** | One page per industry × city: "Website design for dentists in <city>", "Restaurant website with online menu – <city>". Show the template demo, packages and a case study. `seo-programmatic`, `seo-local`, `showcase-web-design` |
| **Live template demos** | Publish each `templates/<industry>` as a demo ("see a clinic site in action"); link from pitches and landing pages |
| **Case studies** | Before/after + one number. `blog-write` |
| **Agency directories** | Clutch, GoodFirms, DesignRush, Sortlist, local business directories, Behance and Dribbble for the templates |
| **Helpful answers** | Answer website questions on Reddit, Quora and Facebook groups with real advice (no pitch); profile links bring inbound. `blog-repurpose` turns one answer into posts |
| **LinkedIn / Instagram content** | Weekly before/after redesign of a (public) local site, a 30-second audit video, a template walkthrough |
| **Free tool / lead magnet** | "Free website check for <industry>": a form on the agency site; run `audit_sites.py --url` and send the report from `audit_report.py` |

## Engine 5 – Partners who already have your clients

People who serve the same small businesses and get asked "do you know a web designer?":

- Accountants / CAs and company-registration consultants (every new company needs a site)
- Logo / branding designers, printers, signage makers, photographers
- Digital-marketing and ads freelancers who don't build sites
- Interior designers and shop-fitters (new clinic, new restaurant fit-outs)
- POS, booking-software and clinic-software resellers
- Real-estate developers and co-working spaces (tenants opening businesses)
- Industry associations (dental association, restaurant association, chamber of commerce)

Find them with the local engine (`osm_leads.py --category accountant,architect` or
`--tag office=company`) and web search. Pitch: a referral fee or reciprocal referrals, plus a
white-label option for agencies. Track them in the same CSV with `type=partner`.

## Engine 6 – Past leads and past clients (cheapest leads you have)

- `leads.py today` shows follow-ups due. Leads marked `lost` with "not now" get one useful
  check-in after 60–90 days (new case study, new feature), never more than that.
- Past clients: yearly site refresh, new location page, booking system, AMC renewal, SEO.
- Old hosting / domain renewals coming up are a natural moment to propose a redesign.

## Engine 7 – Tenders and RFPs (bigger budgets)

Schools, colleges, hospitals and local government publish website tenders and requests for
proposals. Use web search: `"website development" tender <city/state>`, `"request for proposal"
website redesign <sector>`, and the country's public procurement portal. Read eligibility
(turnover, experience, registration) before suggesting one. Track as `type=tender` with the
deadline in `next_action_date`.

## Engine 8 – New-business signals

Every new business needs a website from day one:

- New company registrations (public registries publish them; many have no site yet)
- "Grand opening", "now open", "coming soon" posts and signboards (web search, Instagram, Facebook)
- New clinic or restaurant licences and fit-outs announced in local news
- Business-loan or franchise announcements, new branches of local chains

Pitch: "Congratulations on opening. Want your website live before launch day?"
