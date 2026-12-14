# Google Maps engine (Places API)

Better coverage than OpenStreetMap for local businesses, plus ratings and review counts. A clinic
with 300 reviews and no website is the best local lead there is. Script: `scripts/places_leads.py`.

## One-time setup (the user does this, not you)

1. In Google Cloud Console: pick or create a project, **enable billing**, and enable
   **Places API (New)**.
2. Create an API key. Restrict it: *API restrictions* → Places API (New) only.
   Optionally set a daily quota on the API to cap spend.
3. Save the key on the user's own computer. **Never ask for the key in chat, and never print,
   log or commit it.** If the user pastes a key into chat anyway, don't repeat it. Tell them to
   save it with the command below and to consider rotating it.

   The user runs this in their own PowerShell window. It asks for the key without showing it:
   ```powershell
   New-Item -ItemType Directory -Force "$HOME\.lead-reach" | Out-Null; $k = Read-Host "Paste Google Maps API key" -AsSecureString; [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($k)) | Set-Content -NoNewline -Encoding ascii "$HOME\.lead-reach\google-maps-key.txt"
   ```
   macOS / Linux: `mkdir -p ~/.lead-reach && read -s -p "Key: " k && printf %s "$k" > ~/.lead-reach/google-maps-key.txt && chmod 600 ~/.lead-reach/google-maps-key.txt`

   Alternative: the `GOOGLE_MAPS_API_KEY` environment variable.
4. Check whether a key is present without reading it:
   `python -c "import pathlib;print((pathlib.Path.home()/'.lead-reach'/'google-maps-key.txt').exists())"`

## Cost and consent

Text Search is a paid API: requests are billed to the user's project after Google's monthly free
usage. Before the first real run, show the plan (`--dry-run` prints every search and the maximum
request count) and get a yes. Keep `--max-requests` modest (default 40, about 800 places at most).
Don't quote prices from memory; point the user to Google's current pricing page if they ask.

## Running it

```bash
# plan first, free
python $S/places_leads.py --city "Pune" --preset clinic --dry-run
# real run
python $S/places_leads.py --city "Pune" --preset clinic --out leads/gmaps-clinic.csv
# bigger city: split by neighbourhood for more coverage (each search returns at most 60 places)
python $S/places_leads.py --city "Pune" --query "dental clinic,skin clinic" --near "Kothrud,Baner,Aundh,Viman Nagar" --out leads/gmaps-clinic-2.csv
```

Presets: clinic, dentist, doctor, hospital, restaurant, gym, salon, real-estate, school.
`--only-no-website` keeps just the businesses without a website.

Then do the usual: `leads.py merge` → `audit_sites.py` → `leads.py today` / `audit_report.py`.

Rows carry `rating` and `reviews` columns. Leads with 50+ reviews get a priority bonus, and the
review count is a strong opener: *"You have 300+ Google reviews, but patients who search for you
can't book online."*

## Terms of use (tell the user once)

Google Maps Platform terms limit storing Places content. The script keeps the `place_id` in
`notes` and marks rows "refresh within 30 days". Treat the CSV as a short-lived working list for
the user's own prospecting: refresh it (re-run) or delete stale Google-sourced rows after 30 days,
and don't resell or publish it. OpenStreetMap leads have no such limit (ODbL attribution only).


## Saving the key from the CRM

If the user runs the Lead CRM, they can paste the key on its **Settings** page instead of using the PowerShell command; it writes the same `~/.lead-reach/google-maps-key.txt`. Then **Find leads** with the Google Places source works from the dashboard. Still never ask for the key in chat.

`places_leads.py --max-requests 0` removes the cap and `--auto-near N` (0 = all) splits the city by OpenStreetMap suburbs to get past the 60-results-per-search limit. Without a cap, Google Cloud quota and budget alerts are the only guard, so run `--dry-run` first to see the request count.
