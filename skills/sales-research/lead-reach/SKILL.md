---
name: lead-reach
description: >
  Bring more clients to a web design / development agency: find, qualify, pitch, close and grow
  them, and read platforms an
  agent normally cannot reach (Reddit, X/Twitter, Instagram, Facebook, LinkedIn jobs, YouTube,
  GitHub, Bilibili, Xiaohongshu, V2EX) through the Agent Reach CLI. Three lead engines: intent
  leads (people asking for a website or web designer right now), local-business leads
  (Google Maps Places API or free OpenStreetMap businesses with no or weak website, scored by a site audit) and hiring leads
  (companies hiring web designers who may hire an agency). Produces a deduplicated, scored lead
  CSV with a pitch angle and matching site template for each lead, a printable free website
  check report, drafted outreach the user sends, industry packages and pricing tiers, call
  scripts, proposals, objection answers, a daily sales list and funnel maths, plus inbound,
  partner, referral, tender and new-business lead sources. Use when the user says leads, prospects, find clients, lead generation, lead
  list, who needs a website, businesses without websites, outreach, cold email, pitch, sales
  pipeline, proposal, pricing packages, more clients, grow my agency, referrals, Agent Reach, or pastes a Reddit / X / Instagram / Facebook / LinkedIn link to read.
  Read-only: never posts, comments, likes, messages or sends email on the user's behalf.
metadata:
  version: "1.5.0"
  based-on: "Agent Reach (MIT) https://github.com/Panniantong/Agent-Reach"
---

# Lead Reach

Lead Reach turns "get me clients" into a repeatable pipeline:

```
 FIND ─────────▶ QUALIFY ──────▶ PITCH ─────────▶ CLOSE ─────────▶ GROW
 8 lead engines  site audit +    audit report +   call script,     monthly plans,
 (outbound +     intent score    mock-up + msg    proposal,        upsells, referrals,
  inbound)                                        objections       case studies
                         TRACK: leads.csv · today · plan
```

It sits on top of **Agent Reach** (`agent-reach` CLI), which gives the agent read access to
platforms behind logins, plus four local scripts that need only Python 3.10+ standard library.

## Files in this skill

| File | Read it when |
|---|---|
| `references/agent-reach-cli.md` | Before the first `agent-reach` command: install, channels, error codes, login, maintenance |
| `references/lead-engines.md` | Always, in step 1: the three engines, which to run for the user's goal, exact commands |
| `references/query-bank.md` | When searching for intent or hiring leads: ready phrases per platform and industry |
| `references/qualify-and-pitch.md` | In steps 3–4: scoring rules, red flags, pitch angle → template mapping |
| `references/outreach.md` | In step 4: message frameworks, follow-up cadence, compliance and platform etiquette |
| `references/offers-and-pricing.md` | In step 0 (once) and step 4: industry packages, 3 tiers, monthly plans, risk reversal, upsell ladder |
| `references/close-the-deal.md` | Step 6: discovery call, one-page proposal, objection answers, onboarding, testimonials, referrals |
| `references/inbound-and-partners.md` | Step 7, or when outbound is slow: inbound, partners, past leads, tenders, new-business signals |
| `references/crm.md` | When the user wants a dashboard or automatic lead harvesting: how `leads.csv` and the always-on harvester feed the Laravel + Next.js + MySQL CRM |
| `references/google-maps.md` | Before the first Google Maps run: key setup (user-side), cost consent, terms |
| `scripts/places_leads.py` | Local-business engine with Google Maps (Places API, user's key): ratings, reviews, phones, websites |
| `scripts/osm_leads.py` | Local-business engine: businesses by category in a city from OpenStreetMap (free, no key) |
| `scripts/audit_sites.py` | Qualify step: fetches each website and scores how much it needs a redesign |
| `scripts/leads.py` | Agent Reach JSON → intent leads; `merge`, `stats`, `today` (daily list), `update` (log a touch), `plan` (funnel maths) |
| `scripts/audit_report.py` | Step 4: a branded one-page "free website check" per lead (HTML, prints to PDF) |

## Workflow

### 0. Set the brief (ask only what you cannot infer)

Settle these, in one short question if they are not already clear:

1. **Who** – industries (default: the agency's template industries: clinic, doctor, hospital,
   dental, restaurant, gym, sports, real estate, school, e-commerce, SaaS/app).
2. **Where** – city / region / country, or "remote, anywhere".
3. **How many** – a target, e.g. 50 qualified leads.
4. **Offer** – what the user sells and the price per tier. If they have no packages yet, build
   them once with `references/offers-and-pricing.md` and save to `leads/offer.md`; every
   pitch and proposal then reuses it. Never invent prices.
5. **Goal** – clients per month. `leads.py plan --goal <n> --value <avg project>` turns it into
   contacts per day, so the user knows how much outreach the goal needs.

Work in a `leads/` folder in the user's current project (create it). The master file is
`leads/leads.csv`. Never put lead data inside this skill folder.

### 1. Find – pick the engines

Read `references/lead-engines.md`. Rule of thumb:

| User goal | Engines, in order |
|---|---|
| "Find people who need a website now" | Intent → Hiring |
| "Clients in my city" / a named area | Local → Intent (city subreddits, local hashtags) |
| "A list of N businesses to pitch" | Local (volume) → Qualify |
| Specific niche, e.g. "dentists in Pune" | Local with that category → Intent for that niche |
| "I want leads to come to me" / long term | Inbound → Partners (`inbound-and-partners.md`) |
| Pipeline is empty this week | Past leads (`leads.py today`) → Intent → Local |
| Bigger projects | Tenders → Hiring |

Prefer your own web search/fetch for public pages; use `agent-reach` when you need search
results from a platform behind a login, comment threads, profiles or a result your tools miss.

### 2. Capture

- Agent Reach results: save the raw JSON (`agent-reach reddit search "..." > leads/raw/reddit-<slug>.json`),
  then `python scripts/leads.py from-reach leads/raw/*.json --out leads/intent.csv`.
- Local businesses: Google Maps if the user has a key (`python scripts/places_leads.py --city "Hyderabad"
  --preset clinic --out leads/gmaps-clinic.csv`, after a `--dry-run` and the user's yes), else
  OpenStreetMap (`python scripts/osm_leads.py --category clinic --area "Hyderabad" --out leads/local-clinic.csv`).
  Running both and merging gives the best coverage.
- Merge everything: `python scripts/leads.py merge leads/*.csv --into leads/leads.csv`.

Scripts live in this skill's `scripts/` folder; call them by their full path.

### 3. Qualify

- Websites: `python scripts/audit_sites.py leads/leads.csv --out leads/leads.csv` adds an
  **opportunity score** (0–100, higher = needs us more) and a pitch angle per lead.
- Intent leads: `leads.py` already scored buyer intent. Open the top ones and read the
  thread yourself: budget, deadline, location, already-hired? Drop the stale and the solved.
- Apply the red flags in `references/qualify-and-pitch.md` (chains/franchises, sites built
  last year by an agency, posts older than 30 days, "for free / for exposure").

Rank by `priority = 0.8 × max(opportunity, intent) + 0.2 × min(...)`, +5 if reachable (the scripts do this). Hand the user the
top 10–20 with one line each on **why this lead, why now**.

### 4. Pitch

For each lead the user wants to pursue:

1. Pick the pitch angle from the audit (no site, not mobile-friendly, no booking, slow,
   outdated, no HTTPS) and the matching template from `templates/` in this repo, for example a
   clinic with no online booking → `templates/clinic`. The table is in `qualify-and-pitch.md`.
2. Draft a short, specific message with `references/outreach.md`: one observed fact about
   *their* business, one concrete fix, one low-friction ask. No generic praise.
3. Attach a **free website check**: `python scripts/audit_report.py leads/leads.csv --top 10
   --agency "<name>" --contact "<phone | email>" --out leads/reports`. One page in plain
   language: what's wrong, why it costs them customers, the fix and the recommended package.
   Give something useful before asking for anything. Review every report before it goes out.
4. For the best 3–5 leads, offer a **free 1-page mock-up** built from the matching template with
   their name, logo colour and real photos (use the `showcase-web-design` or
   `healthcare-platform-design` skill). It turns a cold pitch into "here's yours".
5. Name the **package** from `offers-and-pricing.md` (e.g. "Clinic Online – Growth") instead
   of "a website".

Drafts go to `leads/outreach/<lead_id>.md`. **The user sends them.** You never send, post,
comment, DM or email.

### 5. Track: the daily 45-minute sales routine

`leads.csv` has `status` (new → qualified → contacted → replied → meeting → won / lost /
do-not-contact) and `next_action_date`.

- `python scripts/leads.py today leads/leads.csv` shows follow-ups due plus the best new leads
  for today, with how to reach each (reply on post, call/WhatsApp, email).
- After every touch: `leads.py update leads/leads.csv <lead_id> --status contacted` (sets the
  next follow-up automatically: 3 days after contact, 2 after a reply, 1 after a meeting).
- Weekly: `leads.py stats` and `leads.py plan --goal <n>`. Once there are ~30 contacts, `plan`
  uses the user's own reply and win rates instead of starting assumptions.

Anyone who says no or asks not to be contacted goes to `do-not-contact` and is never drafted
again; `merge` keeps that status when the same lead turns up later, and `update` refuses to
change it without `--force`.

**Dashboard:** if the user runs the Lead CRM (`references/crm.md`), import `leads.csv` there and work
the pipeline in the browser: follow-ups, call logging, drafts, deal values. Re-importing never
overwrites its statuses or notes.

### 6. Close

When a lead replies, read `references/close-the-deal.md`: prepare a call sheet with what is
already known, draft the one-page proposal from `leads/offer.md`, and keep the objection answers
at hand. After a yes: agreement, first invoice, kick-off checklist, `--status won`.

### 7. Grow: every client should bring the next one

- Sell a monthly plan (Care / Grow / Book more) with every build: recurring income.
- At launch ask for a testimonial; after 30–60 days write a case study (`blog-write`).
- Ask for referrals, then run the lookalike search in nearby areas.
- Walk the upsell ladder using the audit's `upsell:` notes.
- Build inbound and partner sources (`inbound-and-partners.md`) so leads arrive without outreach.

## Growth plays

Suggest these when they fit; each is a few commands:

- **Weekly radar**: schedule the intent searches weekly (the `schedule` skill or a cron job) and
  merge new posts only; report the fresh top 5.
- **Competitor-client mining**: search `"website by <competitor agency>"` or their portfolio
  pages; old work (copyright 2019, not responsive) shows clients who are due for a redesign.
- **Review mining**: businesses whose reviews say "couldn't book online", "website down",
  "menu outdated" are pre-qualified. Search reviews via web search with those phrases + city.
- **New-business signals**: newly registered companies, "grand opening", "coming soon"
  Instagram bios and new clinic or restaurant announcements need a site from day one.
- **Lookalikes**: after a win, run the local engine for the same category in nearby cities and
  pitch with that case study.
- **Free audit as bait**: send the `audit_report.py` page instead of a pitch. The `seo-audit` /
  `seo-page` skills can deepen it for a bigger prospect.
- **Industry landing pages**: "Website for dentists in <city>" pages with the live template demo
  and packages (`seo-programmatic`, `seo-local`). Inbound that compounds.
- **Partner network**: accountants, branding designers, photographers, printers, interior
  designers and software resellers are asked for web designers every week. Offer a referral fee.
- **Reactivation**: leads marked `lost` with "not now" get one check-in after 60–90 days with
  something new (a case study, a demo).
- **Tenders**: schools, hospitals and local bodies publish website tenders with real budgets.
- **Before/after content**: a weekly public "30-second redesign" post on LinkedIn or Instagram
  using a template; it shows skill and brings inbound.
- **Speed-to-lead**: intent posts go cold in 48–72 hours. Run the intent searches daily during a
  push and reply first; the first helpful reply wins most threads.

## Red lines (from Agent Reach, plus lead-gen rules)

- Read only. Never post, comment, like, message, email or submit a form for the user.
- Never log in for the user; never ask for or print passwords, cookies or keys. API keys are
  saved by the user on their own machine (`references/google-maps.md`); scripts read them from there. Recommend a
  spare account for logged-in platforms: platforms may restrict accounts used for automation.
- Collect **business** contact details that the business itself published (site, listing,
  profile). Do not hunt for personal phone numbers, home addresses or private emails, and do
  not combine sources to profile private individuals. For intent leads keep only the public
  post link and handle; the user replies on the platform.
- Respect rate limits and platform blocks: on `RATE_LIMITED`, `PLATFORM_BLOCKED`, `NEED_LOGIN`
  or `BUSY`, stop and tell the user. Never rotate accounts, proxies or backends to get around
  a block, and never solve captchas.
- Outreach must follow the user's local law (see `outreach.md`): honest sender identity,
  an opt-out, and no messages to anyone marked do-not-contact.
- OpenStreetMap data is © OpenStreetMap contributors (ODbL); keep the attribution in exports.
- Reports, proposals and messages state only what was observed or agreed. No fake scarcity,
  fake reviews, invented case studies or invented results.
