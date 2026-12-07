---
name: lead-reach
description: >
  Find, qualify and work client leads for a web design / development agency, and read platforms an
  agent normally cannot reach (Reddit, X/Twitter, Instagram, Facebook, LinkedIn jobs, YouTube,
  GitHub, Bilibili, Xiaohongshu, V2EX) through the Agent Reach CLI. Three lead engines: intent
  leads (people asking for a website or web designer right now), local-business leads
  (OpenStreetMap businesses with no or weak website, scored by a site audit) and hiring leads
  (companies hiring web designers who may hire an agency). Produces a deduplicated, scored lead
  CSV with a pitch angle and matching site template for each lead, plus drafted outreach that
  the user sends. Use when the user says leads, prospects, find clients, lead generation, lead
  list, who needs a website, businesses without websites, outreach, cold email, pitch, sales
  pipeline, Agent Reach, or pastes a Reddit / X / Instagram / Facebook / LinkedIn link to read.
  Read-only: never posts, comments, likes, messages or sends email on the user's behalf.
metadata:
  version: "1.0.0"
  based-on: "Agent Reach (MIT) https://github.com/Panniantong/Agent-Reach"
---

# Lead Reach

Lead Reach turns "get me clients" into a repeatable pipeline:

```
 FIND ──────────────▶ QUALIFY ─────────▶ PITCH ──────────▶ TRACK
 intent / local /     site audit +       angle + template  leads.csv status,
 hiring signals       intent score       + drafted message follow-up dates
```

It sits on top of **Agent Reach** (`agent-reach` CLI), which gives the agent read access to
platforms behind logins, plus three local scripts that need only Python 3.10+ standard library.

## Files in this skill

| File | Read it when |
|---|---|
| `references/agent-reach-cli.md` | Before the first `agent-reach` command: install, channels, error codes, login, maintenance |
| `references/lead-engines.md` | Always, in step 1: the three engines, which to run for the user's goal, exact commands |
| `references/query-bank.md` | When searching for intent or hiring leads: ready phrases per platform and industry |
| `references/qualify-and-pitch.md` | In steps 3–4: scoring rules, red flags, pitch angle → template mapping |
| `references/outreach.md` | In step 4: message frameworks, follow-up cadence, compliance and platform etiquette |
| `scripts/osm_leads.py` | Local-business engine: businesses by category in a city from OpenStreetMap (free, no key) |
| `scripts/audit_sites.py` | Qualify step: fetches each website and scores how much it needs a redesign |
| `scripts/leads.py` | Converts Agent Reach JSON into intent leads, merges and dedupes into the master CSV, stats |

## Workflow

### 0. Set the brief (ask only what you cannot infer)

Settle four things, in one short question if they are not already clear:

1. **Who** – industries (default: the agency's template industries: clinic, doctor, hospital,
   dental, restaurant, gym, sports, real estate, school, e-commerce, SaaS/app).
2. **Where** – city / region / country, or "remote, anywhere".
3. **How many** – a target, e.g. 50 qualified leads.
4. **Offer** – what the user sells (new site, redesign, booking system, SEO, maintenance) and
   any price band. This shapes the pitch.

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

Prefer your own web search/fetch for public pages; use `agent-reach` when you need search
results from a platform behind a login, comment threads, profiles or a result your tools miss.

### 2. Capture

- Agent Reach results: save the raw JSON (`agent-reach reddit search "..." > leads/raw/reddit-<slug>.json`),
  then `python scripts/leads.py from-reach leads/raw/*.json --out leads/intent.csv`.
- Local businesses: `python scripts/osm_leads.py --category clinic --area "Hyderabad" --out leads/local-clinic.csv`.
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
3. Optional power move: offer a **free 1-page mock-up** built from the matching template with
   their name, logo colour and real photos (use the `showcase-web-design` or
   `healthcare-platform-design` skill). It turns a cold pitch into a "here's yours".

Drafts go to `leads/outreach/<lead_id>.md`. **The user sends them.** You never send, post,
comment, DM or email.

### 5. Track

`leads.csv` has `status` (new → qualified → contacted → replied → meeting → won / lost /
do-not-contact) and `next_action_date`. On request, show the pipeline with
`python scripts/leads.py stats leads/leads.csv` and list what is due today. Anyone who says no
or asks not to be contacted goes to `do-not-contact` and is never drafted again; `merge`
keeps that status when the same lead turns up later.

## Ideas that make it "ultimate"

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
- **Free audit as bait**: send a 5-point audit (from `audit_sites.py` output) instead of a pitch.
  The `seo-audit` / `seo-page` skills can deepen it.

## Red lines (from Agent Reach, plus lead-gen rules)

- Read only. Never post, comment, like, message, email or submit a form for the user.
- Never log in for the user; never ask for or print passwords, cookies or keys. Recommend a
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
