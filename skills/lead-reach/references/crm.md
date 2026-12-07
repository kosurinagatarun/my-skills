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

## Rules that still apply

- The CRM never sends messages. Drafts are copied or opened by the user.
- Honour do-not-contact: the CRM asks for confirmation before changing it, and so should you.
- Keep the CRM login in `backend\.env`; never print or ask for it in chat. Don't commit `.env`.
- Google Maps data in the CRM falls under the 30-day storage limit (`google-maps.md`): re-run the search to
  refresh, and delete stale `gmaps` leads that were never worked.
