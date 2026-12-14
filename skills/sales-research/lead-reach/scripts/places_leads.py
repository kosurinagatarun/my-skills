#!/usr/bin/env python3
"""Find businesses with the Google Places API (New) Text Search, as lead rows.

  places_leads.py --city "Pune" --preset clinic --out leads/gmaps-clinic.csv
  places_leads.py --city "Pune" --query "dental clinic,skin clinic" --near "Kothrud,Baner,Aundh" --out ...
  places_leads.py --city "Pune" --preset clinic --dry-run          # show the plan and request count, no calls

Key: the user stores it themselves (never paste it in chat). The script reads, in order:
  1. the GOOGLE_MAPS_API_KEY environment variable
  2. ~/.lead-reach/google-maps-key.txt (one line)
The key is never printed. Each request returns up to 20 places; a query pages up to 60.

PAID API: requests are billed to the key's Google Cloud project after the monthly free usage.
--max-requests caps the run (default 40; 0 = no cap, Google Cloud quota is then the only limit);
the plan is printed before any call. --auto-near N splits the city by its OpenStreetMap suburbs
(N suburbs, 0 = all) because one search returns at most 60 places.

Google Maps Platform terms limit storing Places content: keep place_id (in notes) long term;
treat names, phones and websites as a working list and refresh or delete them within 30 days.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import date
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leads import lead_key, make_id, priority, write_csv  # noqa: E402

ENDPOINT = "https://places.googleapis.com/v1/places:searchText"
FIELDS = ",".join([
    "places.id", "places.displayName", "places.formattedAddress", "places.nationalPhoneNumber",
    "places.internationalPhoneNumber", "places.websiteUri", "places.rating", "places.userRatingCount",
    "places.googleMapsUri", "places.businessStatus", "places.primaryType", "nextPageToken",
])
PRESETS = {
    "clinic": ["clinic", "dental clinic", "skin clinic", "eye clinic", "physiotherapy clinic",
               "child specialist clinic", "gynecologist clinic", "orthopedic clinic", "ENT clinic",
               "diabetes clinic", "homeopathy clinic", "ayurvedic clinic"],
    "dentist": ["dental clinic", "dentist", "orthodontist", "dental implant clinic"],
    "doctor": ["doctor", "physician", "pediatrician", "dermatologist", "cardiologist"],
    "hospital": ["hospital", "multispeciality hospital", "nursing home", "maternity hospital"],
    "restaurant": ["restaurant", "cafe", "bakery", "fine dining restaurant", "cloud kitchen"],
    "gym": ["gym", "fitness studio", "yoga studio", "crossfit", "martial arts academy"],
    "salon": ["salon", "beauty parlour", "spa", "bridal makeup studio"],
    "real-estate": ["real estate agent", "property dealer", "real estate developer"],
    "school": ["school", "preschool", "coaching institute", "tuition classes"],
}
CATEGORY_OF = {"dental": "dentist", "dentist": "dentist", "orthodont": "dentist", "hospital": "hospital",
               "nursing home": "hospital", "doctor": "doctor", "physician": "doctor", "pediatrician": "doctor",
               "dermatologist": "doctor", "cardiologist": "doctor"}


def load_key() -> str:
    key = os.environ.get("GOOGLE_MAPS_API_KEY", "").strip()
    f = Path.home() / ".lead-reach" / "google-maps-key.txt"
    if not key and f.exists():
        key = f.read_text(encoding="utf-8-sig").strip()
    return key


def category_for(query: str, preset: str) -> str:
    q = query.lower()
    for k, v in CATEGORY_OF.items():
        if k in q:
            return v
    return preset or query.split(" in ")[0].strip()


def search(key: str, text: str, page_token: str = "") -> dict:
    body = {"textQuery": text, "pageSize": 20}
    if page_token:
        body["pageToken"] = page_token
    req = urllib.request.Request(ENDPOINT, data=json.dumps(body).encode(), method="POST", headers={
        "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read()).get("error", {}).get("message", "")
        except Exception:  # noqa: BLE001
            msg = ""
        hint = {400: "bad request", 403: "key not allowed: enable 'Places API (New)' and billing, "
                "and check the key's API / IP restrictions", 429: "quota exceeded"}.get(e.code, "")
        sys.exit(f"Google Places error {e.code}: {msg[:200]} {('(' + hint + ')') if hint else ''}")


def suburbs(city: str, limit: int) -> list[str]:
    """Suburb / neighbourhood names inside the city from OpenStreetMap, to split one big search into many."""
    try:
        import osm_leads as osm
        scope, _ = osm.geocode(city)
        q = ("[out:json][timeout:90];nwr[\"place\"~\"^(suburb|neighbourhood|quarter)$\"][\"name\"]" + scope + ";out tags;")
        names = sorted({e["tags"]["name"] for e in osm.run_overpass(q) if e.get("tags", {}).get("name")})
    except SystemExit as e:  # area not found / Overpass down: fall back to a single city-wide search
        print(f"auto-near skipped: {e}", file=sys.stderr)
        return []
    return names[:limit] if limit else names


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--city", required=True)
    p.add_argument("--preset", choices=sorted(PRESETS), help="ready list of search phrases")
    p.add_argument("--query", default="", help="comma list of phrases, e.g. 'dental clinic,skin clinic'")
    p.add_argument("--near", default="", help="comma list of neighbourhoods to split the city (more coverage)")
    p.add_argument("--pages", type=int, default=3, choices=[1, 2, 3], help="pages per search (20 places each)")
    p.add_argument("--max-requests", type=int, default=40, help="0 = no cap")
    p.add_argument("--auto-near", type=int, default=None, metavar="N",
                   help="split the city by its OSM suburbs/neighbourhoods (N of them, 0 = all) to get past 60 results per search")
    p.add_argument("--only-no-website", action="store_true")
    p.add_argument("--out")
    p.add_argument("--dry-run", action="store_true")
    a = p.parse_args()

    phrases = [q.strip() for q in a.query.split(",") if q.strip()] or PRESETS.get(a.preset or "", [])
    if not phrases:
        p.error("give --preset or --query")
    areas = [n.strip() for n in a.near.split(",") if n.strip()]
    if a.auto_near is not None and not areas:
        areas = suburbs(a.city, a.auto_near)
        print(f"auto-near: {len(areas)} suburbs found" + (f" ({', '.join(areas[:8])}...)" if areas else ""))
    cap = a.max_requests if a.max_requests > 0 else float("inf")
    searches = [f"{q} in {n}, {a.city}" for q in phrases for n in areas] if areas else [f"{q} in {a.city}" for q in phrases]
    worst = len(searches) * a.pages
    print(f"{len(searches)} searches x up to {a.pages} pages = up to {worst} requests (cap {a.max_requests or 'none'})")
    if a.dry_run:
        for s in searches:
            print("  ", s)
        print("dry run: no requests sent")
        return
    if not a.out:
        p.error("give --out")
    key = load_key()
    if not key:
        sys.exit("No API key. Set GOOGLE_MAPS_API_KEY or save it to ~/.lead-reach/google-maps-key.txt "
                 "(see the skill's references/google-maps.md). Do not paste keys into chat.")

    today, rows, seen, used, closed = date.today().isoformat(), [], set(), 0, 0
    for n_done, s in enumerate(searches, 1):
        if n_done % 5 == 0:  # save as we go so a long run shows results (and survives a stop)
            write_csv(a.out, rows)
            print(f"progress: {n_done}/{len(searches)} searches, {used} requests, {len(rows)} places", flush=True)
        token = ""
        for _ in range(a.pages):
            if used >= cap:
                break
            data = search(key, s, token)
            used += 1
            for pl in data.get("places", []):
                if pl.get("businessStatus") in ("CLOSED_PERMANENTLY", "CLOSED_TEMPORARILY"):
                    closed += 1
                    continue
                pid = pl.get("id", "")
                if pid in seen:
                    continue
                seen.add(pid)
                website = pl.get("websiteUri", "")
                if a.only_no_website and website:
                    continue
                reviews = pl.get("userRatingCount") or 0
                row = {
                    "type": "local", "source": "gmaps",
                    "name": (pl.get("displayName") or {}).get("text", ""),
                    "category": category_for(s, a.preset or ""), "city": a.city.split(",")[0].strip(),
                    "address": pl.get("formattedAddress", ""), "website": website,
                    "phone": pl.get("internationalPhoneNumber") or pl.get("nationalPhoneNumber", ""),
                    "profile_url": pl.get("googleMapsUri", ""),
                    "signal": ("no website on Google Maps" if not website else "")
                              + (f"; {reviews} reviews" if reviews else ""),
                    "rating": pl.get("rating", ""), "reviews": reviews,
                    "status": "new", "first_seen": today,
                    "notes": f"place_id {pid} | Google Maps data, refresh within 30 days",
                }
                row["lead_id"] = make_id(lead_key(row))
                row["priority"] = priority(row)
                rows.append(row)
            token = data.get("nextPageToken", "")
            if not token:
                break
            time.sleep(1)
        if used >= cap:
            print(f"request cap reached ({a.max_requests}); remaining searches skipped")
            break

    write_csv(a.out, rows)
    no_site = sum(1 for r in rows if not r["website"])
    print(f"{used} requests, {len(rows)} places ({no_site} without a website, {closed} closed skipped) -> {a.out}")


if __name__ == "__main__":
    main()
