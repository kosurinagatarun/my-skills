# From reply to signed client

## The 15-minute discovery call

Draft this as a call sheet in `leads/outreach/<lead_id>-call.md` before each meeting, filled in
with what is already known (audit findings, their post, their reviews).

1. **Their goal (3 min)**: "What would a great website do for you in the next 6 months?"
   (more bookings, fewer phone calls, look professional, rank on Google, sell online).
2. **Current pain (3 min)**: "Where do customers come from today? What happens when they search
   for you?" Show one audit finding on their phone, live.
3. **Numbers (3 min)**: "How much is one new patient / table / member worth to you?" One
   extra customer a week usually pays for the site within months. Let *them* do the maths.
4. **Decision (3 min)**: "Who else decides? What's your timeline? Have you set a budget?"
5. **Next step (3 min)**: offer the mock-up or the proposal with a date: "I'll send the
   proposal by Thursday; can we look at it together on Friday at 5?"

## One-page proposal (draft it, the user sends it)

1. Their goal, in their words.
2. What we found (3 audit points, with screenshots if available).
3. The package and tier (from `offers-and-pricing.md`), what is included, what is not.
4. Timeline with dates (design → content → build → launch).
5. Price, payment milestones, monthly plan.
6. Proof: 1–2 similar projects or the template demo link.
7. One clear next step and an expiry date for the quote (e.g. 14 days).

Save to `leads/proposals/<lead_id>.md`. Never include anything not discussed or agreed.

## Objections and answers

| They say | Answer (adapt, don't recite) |
|---|---|
| "Too expensive" | Break it down per month or per customer: "If it brings 2 extra patients a month it has paid for itself." Offer Starter or milestones, don't cut the price on Growth |
| "My nephew / a friend will do it" | "Great. Here's a checklist of what the site must have (booking, mobile, SSL, Google profile). If any of it gets stuck, I'm here." Then follow up in 30 days |
| "I get customers from Instagram / word of mouth" | "Those people Google you before they come. Right now they find <competitor> / nothing." Show the search |
| "I already have a website" | Show the audit on their phone: not secure, no booking, old. "It exists, but does it bring bookings?" |
| "Send me details" (brush-off) | Send the 1-page audit + mock-up + one question, and book the follow-up date |
| "Not now" | "When should I check back?" Set `next_action_date`; send one useful tip in between |
| "Wix is cheaper" | Total cost over 3 years, time they'd spend, and what they'd still be missing (design, SEO, booking setup) |

## After the "yes"

- Send a simple agreement (scope, price, milestones, ownership) and the first invoice the same day.
- Kick-off checklist: logo, photos, services and prices, doctor/staff profiles, domain access,
  Google Business Profile access.
- Mark the lead `won` and record the value in `notes` (`leads.py update <id> --status won --note "Growth + Care"`).

## After launch: turn one client into three

- **Testimonial**: ask at the "wow" moment (launch day) for a 2-line review + permission to show the site.
- **Case study**: before/after screenshots + one number (bookings, calls, ranking) after 30–60 days.
  Write it with the `blog-write` skill; use it in every pitch to that industry.
- **Referral ask**: "Who else do you know who runs a <clinic/restaurant> and complains about their website?"
  Offer a referral reward (a month of care free, or a fee).
- **Lookalike run**: `osm_leads.py` for the same category in nearby areas; pitch with "we just
  launched <client> in <area>".
