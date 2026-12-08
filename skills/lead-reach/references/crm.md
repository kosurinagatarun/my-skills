# Lead CRM (Laravel + Next.js + MySQL)

A dashboard for working the leads this skill finds. It lives in its own project, not inside the
skill (default location `D:\knt\lead-crm`; ask the user if theirs differs). Its README has the
details; this page is how the skill and the CRM fit together.

## Flow

```
find (osm_leads / places_leads / agent-reach) -> merge -> audit_sites -> leads/leads.csv
        -> import into the CRM -> work the pipeline there -> export back when you want to re-audit
```

- **Import**: dashboard > Import / Export, or `php artisan leads:import <path to leads.csv>` in the CRM's
  `backend` folder. Safe to repeat: the CRM keeps statuses, notes, follow-up dates and deal values and only
  fills empty fields and raises scores.
- **Re-audit loop**: run `audit_sites.py` on the exported CSV, import again; fresh audit notes replace the old ones.
- **Source of truth**: once leads are in the CRM, status and notes live there. The CSV is for finding and
  scoring; don't edit statuses in both places.
- The CRM matches leads with the same key as `leads.py` (website domain, post link, phone, then name+city), so
  both stay deduplicated the same way.

## What the CRM adds over the CSV

Dashboard (due follow-ups, funnel, best leads), a drag-and-drop pipeline board, a timeline per lead, one-tap call /
WhatsApp / website buttons (they open the user's own apps; nothing is sent from the CRM), outreach drafts per
pitch angle, deal value and monthly plan tracking, and a do-not-contact lock.

## Always-on harvester (CRM only)

The CRM can fill itself while the laptop stays on. `start.ps1` runs `php artisan schedule:work`, which runs
`harvest:tick` every minute and starts each due source as a background process. Leads pass the same dedupe and
priority logic as `leads.csv` imports; CRM status, notes and deal fields are never overwritten.

| Source | Kind | Notes |
|---|---|---|
| Freelancer.com, Hacker News, RemoteOK, Remotive, We Work Remotely, Jobicy | Intent posts | Public APIs/RSS; a relevance gate keeps only "build me a site/app" posts |
| Reddit | Intent posts | Off until the user adds `REDDIT_CLIENT_ID` / `REDDIT_CLIENT_SECRET` to `backend\.env` |
| OpenStreetMap local | Local businesses | Rotates 12 cities x 6 categories, runs `osm_leads.py` + `audit_sites.py` |
| Google Places | Local businesses | Off by default (paid); needs the user's key, see `google-maps.md` |
| Agent Reach | X / LinkedIn public jobs | Off by default |

Manage it on the **Harvester** page: toggle sources, set intervals, "Run now", recent runs. Blocked sources back
off 6 hours; errors back off exponentially.

Expectations: thousands of local-business leads over weeks, but only tens of real intent posts per day (most job
board items are staff jobs and are filtered out). Tune `min_intent` and `boost` per source in its config.

Red lines: read-only, public data only. Do not add scrapers for Instagram, Threads, LinkedIn or Upwork, and do not
work around blocks or log in with the user's accounts; use manual search or the Agent Reach steps instead.

## Find leads by industry (on-demand panel)

The **Find leads** page runs a one-off search: pick an industry (clinic, dentist, restaurant, gym, salon, school,
real estate, lawyer, hotel and more, grouped by sector), type any city or area in the world, choose a source, and
optionally tick the website check. It runs `harvest:search` in the background (same engine as `osm_leads.py`,
`places_leads.py` and `audit_sites.py`), imports through the normal dedupe, and lists recent searches with
found / new / updated counts. At most two run at once.

- **OpenStreetMap** is free; coverage varies by country. **Google Places** is paid and needs the user's key.
- The industry list matches the categories in `osm_leads.py`; add a category there to add an industry.
- Google Places searches run the website check live, in batches while the search is still going, so scored leads (no website, broken, slow, not mobile friendly) appear as it works. If the check fails, leads still import, unscored.
- Leave the website check on for real prospecting: it is what separates weak or missing sites from good ones.

## Google Maps key (Settings page)

The **Settings** page lets the user paste their own Google Maps key. It is written to
`~/.lead-reach/google-maps-key.txt` (the file the scripts already read), is never sent back to the browser, and can be
removed there. Never ask for the key in chat or read the file yourself. Places searches from the Find leads panel have
**no request cap by default** (the user asked for full coverage): the search is split by the city's OSM suburbs
(`places_leads.py --auto-near 0`) because one query returns at most 60 places, so a big city can mean thousands of
billed requests. The panel shows a billing warning, needs a confirmation tick, and has an optional "max requests" box.
Always remind the user to set a Google Cloud budget alert and daily quota, and about the 30-day storage rule
(`google-maps.md`).

## WhatsApp queue (OpenWA)

The CRM's **WhatsApp** page queues outreach drafts and sends approved ones through a self-hosted OpenWA gateway
(unofficial client; see the OpenWA README). Rules to keep: dedicated number only, never the user's main one; every
message approved by the user; low daily cap (default 15, hard limit 40), working hours, random gaps; stop at the first
reply and treat "stop" as do-not-contact. Prefer opted-in recipients and replies; cold first messages to strangers are
the main cause of bans. An optional **AI reply helper** drafts answers to leads who replied (user's own Anthropic key on the
WhatsApp page); drafts are always approved by the user, never auto-sent. It follows a closing flow (qualify, book a call, offer a one-page proposal),
drafts one nudge at day 2 and one at day 5 for leads who went quiet, then stops; a daily 9:00 job can draft the next batch of hot
leads for the user to approve. For anything important or at scale, use the official WhatsApp Cloud API instead.

## AI calling (Sarvam Voice Agents)

The CRM prepares a call list and records outcomes; calls themselves run in Sarvam's campaigns from the user's Sarvam
number. The **AI calls** page exports India-mobile-only leads, receives Sarvam's call-result webhook (HMAC-signed when a stored
webhook config is used), logs the call, updates the lead and drafts a WhatsApp follow-up for approval. Rules: pilot of 20-30 first;
DND check before every campaign; the agent says it is an AI and stops when asked; no prices or promises on the call; no AI calls to
leads outside India; the user is responsible for telemarketing compliance (TRAI, DLT).

## Lead quality and junk

The CRM grades every lead: **hot** (reachable plus a verified need), **warm** (probably needs a site, verify the website first;
OpenStreetMap "no website" is often just a missing tag), **upsell** (site works), **needs check**, and marks **junk** (no contact route,
no usable name, chains and large brands, government bodies, duplicate phones, test records) with the reason shown. Junk is hidden from
lists, the pipeline, the WhatsApp queue and the call list. Work hot first, then warm after a quick Google check. Users' manual statuses
are never overridden. Rules live in `app/Services/LeadQuality.php` of the CRM.

## Rules that still apply

- The CRM never sends messages. Drafts are copied or opened by the user.
- Honour do-not-contact: the CRM asks for confirmation before changing it, and so should you.
- Keep the CRM login in `backend\.env`; never print or ask for it in chat. Don't commit `.env`.
- Google Maps data in the CRM falls under the 30-day storage limit (`google-maps.md`): re-run the search to
  refresh, and delete stale `gmaps` leads that were never worked.
