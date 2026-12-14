# The three lead engines

Paths below use `$S` for this skill's `scripts/` folder. Run commands from the user's project
root so output lands in `leads/`.

---

## Engine 1 – Intent leads (warmest, lowest volume)

People who have publicly said they need a website, a redesign or a web designer **right now**.
Expect a few good leads a week per platform. Reply fast: these threads go cold in 48–72 hours.

**Where**

| Platform | How | Notes |
|---|---|---|
| Reddit | `agent-reach reddit search "<phrase>" --limit 25` | Best source. Also read city subs (r/<city>), niche subs (r/smallbusiness, r/Dentistry, r/restaurantowners, r/realtors, r/fitness business subs) |
| Reddit hiring subs | `agent-reach reddit subreddit forhire` / `slavelabour` / `hiring` | Filter `[Hiring]` titles |
| X / Twitter | `agent-reach twitter search "<phrase>" --limit 25` | Look for owners, not other agencies |
| Web | your web search with `site:` | `site:reddit.com`, `site:quora.com`, `site:indiehackers.com`, Facebook groups via `site:facebook.com/groups` (snippets only) |

**Run**

```bash
mkdir -p leads/raw
agent-reach reddit search "looking for a web designer" --limit 25 > leads/raw/reddit-web-designer.json
agent-reach twitter search "need a website for my clinic" --limit 25 > leads/raw/x-clinic.json
python $S/leads.py from-reach leads/raw/*.json --out leads/intent.csv --max-age-days 30
```

`from-reach` scores each item on buyer phrases (looking for, need, recommend, budget, hire,
quote, ASAP) minus noise (I built, showcase, tutorial, hiring full-time, unpaid) and drops
items older than `--max-age-days`. Then **read the top threads yourself** with
`agent-reach read <url>` and note budget, deadline, location and whether someone was already hired.

Phrases: `query-bank.md`.

---

## Engine 2 – Local-business leads (volume, best for "clients in my city")

Businesses of a category in an area, then audited to find the ones with no website or a weak one.

**Step A: list businesses (free, no key)**

```bash
python $S/osm_leads.py --category clinic,dentist --area "Pune" --out leads/local-pune-health.csv
python $S/osm_leads.py --category restaurant --around 17.385,78.486,3000 --out leads/local-hyd-food.csv
python $S/osm_leads.py --list-categories
```

Data from OpenStreetMap through the Overpass API. Rows carry name, category, phone, website,
email, address, opening hours, lat/lon and an OSM link, and `has_website` = yes/no.
Coverage varies by city: OSM is strong in Europe and in big Indian and US cities, patchier
elsewhere. Use `--area` with the city's name as it appears in OSM, or `--around lat,lon,metres`.

**Step B: fill gaps (optional)**

- **Google Maps** has better coverage plus ratings and review counts. With the user's Places API
  key: `python $S/places_leads.py --city "<city>" --preset clinic --dry-run`, get a yes on the
  request count, then rerun with `--out leads/gmaps-clinic.csv`. Setup, cost and terms:
  `google-maps.md`. DataForSEO (`seo-dataforseo`, `seo-maps` skills) is another option. Never
  scrape Google Maps pages.
- Instagram / Facebook: `agent-reach instagram search "<category> <city>"`, then
  `agent-reach instagram profile <handle>`. A business with an active profile but **no link in
  bio** or only a WhatsApp link is a strong "no website" lead.
- Directories (Justdial, Practo, Zomato, Yelp, Houzz, 99acres, etc.) via web search: note the
  business and its own site, then verify on its own site. Do not bulk-copy directory listings.

**Step C: audit and rank**

```bash
python $S/leads.py merge leads/local-*.csv --into leads/leads.csv
python $S/audit_sites.py leads/leads.csv --out leads/leads.csv
```

No-website businesses get opportunity 85 automatically; the rest are scored on the audit.

---

## Engine 3 – Hiring leads (mid-warm, bigger budgets)

A company advertising for a "web designer", "WordPress developer" or "front-end developer"
(contract, part-time or freelance) has budget and a need. Many would take an agency or a
fixed-price project instead of a hire.

```bash
agent-reach linkedin jobs "wordpress developer" --location "Bangalore" > leads/raw/li-wp-blr.json
agent-reach reddit subreddit forhire > leads/raw/forhire.json
python $S/leads.py from-reach leads/raw/li-*.json leads/raw/forhire.json --type hiring --out leads/hiring.csv
```

Qualify: company size small to mid (a 10k-person company hires in-house), the role is
contract or freelance, or the post sat open for weeks. Pitch: "Instead of a hire, a fixed-scope
build in N weeks, plus maintenance."

Also try: Upwork / Freelancer / Contra via web search (public job pages only), and
`agent-reach boss search` only for China-market leads.

---

## Running all three in one pass

1. Intent: 6–10 searches across Reddit + X from `query-bank.md` for the user's niche and city.
2. Local: `osm_leads.py` for each target category in the city.
3. Hiring: 2–3 LinkedIn job searches in the city.
4. `leads.py merge` → `audit_sites.py` → `leads.py stats`.
5. Report: counts per engine, top 15 by priority with one reason each, and the 3 you would
   contact first with drafted openers.
