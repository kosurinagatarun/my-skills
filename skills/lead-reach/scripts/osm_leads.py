#!/usr/bin/env python3
"""List local businesses from OpenStreetMap (free, no API key) as lead rows.

  osm_leads.py --category clinic,dentist --area "Pune, India" --out leads/local-pune.csv
  osm_leads.py --category restaurant --around 17.385,78.486,3000 --out leads/local-food.csv
  osm_leads.py --tag shop=bakery --bbox 18.45,73.75,18.6,73.95 --out leads/bakeries.csv
  osm_leads.py --list-categories

--area is geocoded once with Nominatim; businesses come from the Overpass API.
Data (c) OpenStreetMap contributors, ODbL 1.0 - keep this attribution when sharing exports.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leads import lead_key, make_id, priority, write_csv  # noqa: E402

UA = "lead-reach-skill/1.0 (OpenStreetMap lead lister)"
OVERPASS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
NOMINATIM = "https://nominatim.openstreetmap.org/search"

CATEGORIES = {
    "clinic": ['amenity=clinic', 'healthcare=clinic'],
    "doctor": ['amenity=doctors', 'healthcare=doctor'],
    "dentist": ['amenity=dentist', 'healthcare=dentist'],
    "hospital": ['amenity=hospital'],
    "physio": ['healthcare=physiotherapist'],
    "pharmacy": ['amenity=pharmacy'],
    "restaurant": ['amenity=restaurant'],
    "cafe": ['amenity=cafe'],
    "bar": ['amenity=bar', 'amenity=pub'],
    "bakery": ['shop=bakery'],
    "gym": ['leisure=fitness_centre'],
    "yoga": ['sport=yoga'],
    "sports": ['leisure=sports_centre', 'club=sport'],
    "salon": ['shop=hairdresser', 'shop=beauty'],
    "spa": ['leisure=spa', 'shop=massage'],
    "real-estate": ['office=estate_agent'],
    "school": ['amenity=school', 'amenity=kindergarten'],
    "coaching": ['amenity=prep_school', 'amenity=language_school', 'amenity=music_school', 'amenity=driving_school'],
    "college": ['amenity=college'],
    "hotel": ['tourism=hotel', 'tourism=guest_house'],
    "boutique": ['shop=clothes', 'shop=boutique', 'shop=jewelry', 'shop=cosmetics', 'shop=shoes'],
    "furniture": ['shop=furniture', 'shop=interior_decoration'],
    "lawyer": ['office=lawyer'],
    "accountant": ['office=accountant', 'office=tax_advisor'],
    "architect": ['office=architect'],
    "car": ['shop=car', 'shop=car_repair'],
    "vet": ['amenity=veterinary'],
}


def http_get(url: str, data: bytes | None = None, timeout: int = 180) -> bytes:
    req = urllib.request.Request(url, data=data, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def geocode(area: str) -> tuple[str, str]:
    """Return (overpass scope filter, label)."""
    q = urllib.parse.urlencode({"q": area, "format": "json", "limit": 5, "addressdetails": 0})
    hits = json.loads(http_get(f"{NOMINATIM}?{q}", timeout=30))
    if not hits:
        sys.exit(f"area not found: {area!r}. Try 'City, Country', --around or --bbox.")
    rel = next((h for h in hits if h.get("osm_type") == "relation"), None)
    if rel:
        return f"(area:{3600000000 + int(rel['osm_id'])})", rel.get("display_name", area)
    s, n, w, e = hits[0]["boundingbox"]
    return f"({s},{w},{n},{e})", hits[0].get("display_name", area)


def build_query(filters: list[str], scope: str) -> str:
    parts = []
    for f in filters:
        k, _, v = f.partition("=")
        sel = f'["{k}"="{v}"]' if v else f'["{k}"]'
        parts.append(f"  nwr{sel}{scope};")
    return "[out:json][timeout:90];\n(\n" + "\n".join(parts) + "\n);\nout center tags;"


def run_overpass(query: str) -> list[dict]:
    body = urllib.parse.urlencode({"data": query}).encode()
    last = ""
    for attempt in range(3):
        for ep in OVERPASS:
            try:
                raw = http_get(ep, body)
                return json.loads(raw).get("elements", [])
            except json.JSONDecodeError:  # server answered with an HTML error page
                msg = re.sub(r"<[^>]+>", " ", raw.decode("utf-8", "replace"))
                last = f"{ep}: " + " ".join(msg.split())[-200:]
            except Exception as e:  # noqa: BLE001 - busy server: try the next mirror
                last = f"{ep}: {e}"
            print(f"  overpass busy ({last[:90]}), trying next ...", file=sys.stderr)
        time.sleep(10 * (attempt + 1))
    sys.exit(f"Overpass failed after retries: {last}\nTry a smaller --around radius or retry later.")


def first(tags: dict, *keys: str) -> str:
    for k in keys:
        if tags.get(k):
            return tags[k].split(";")[0].strip()
    return ""


def category_of(tags: dict, wanted: dict[str, list[str]]) -> str:
    for cat, filters in wanted.items():
        for f in filters:
            k, _, v = f.partition("=")
            if tags.get(k) and (not v or tags[k] == v):
                return cat
    return ""


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--category", default="", help="comma list, see --list-categories")
    p.add_argument("--tag", action="append", default=[], help="raw OSM tag filter, e.g. shop=bakery")
    g = p.add_mutually_exclusive_group()
    g.add_argument("--area", help='place name, e.g. "Pune, India"')
    g.add_argument("--around", help="lat,lon,metres")
    g.add_argument("--bbox", help="south,west,north,east")
    p.add_argument("--city", default="", help="value for the city column (default: from data or --area)")
    p.add_argument("--only-no-website", action="store_true", help="keep only businesses with no website tag")
    p.add_argument("--out", help="CSV path")
    p.add_argument("--list-categories", action="store_true")
    a = p.parse_args()

    if a.list_categories:
        for c, f in CATEGORIES.items():
            print(f"{c:<12} {', '.join(f)}")
        return
    if not (a.area or a.around or a.bbox) or not a.out:
        p.error("give --out and one of --area / --around / --bbox")

    wanted: dict[str, list[str]] = {}
    for c in [c.strip() for c in a.category.split(",") if c.strip()]:
        if c not in CATEGORIES:
            p.error(f"unknown category {c!r}; see --list-categories or use --tag")
        wanted[c] = CATEGORIES[c]
    for t in a.tag:
        wanted[t] = [t]
    if not wanted:
        p.error("give --category and/or --tag")

    if a.area:
        scope, label = geocode(a.area)
        print(f"area: {label}")
    elif a.around:
        lat, lon, r = a.around.split(",")
        scope = f"(around:{float(r):.0f},{float(lat)},{float(lon)})"
    else:
        s, w, n, e = (float(x) for x in a.bbox.split(","))
        scope = f"({s},{w},{n},{e})"

    filters = [f for fs in wanted.values() for f in fs]
    elements = run_overpass(build_query(filters, scope))
    today = date.today().isoformat()
    default_city = a.city or (a.area.split(",")[0].strip() if a.area else "")
    rows, seen = [], set()
    for el in elements:
        t = el.get("tags", {})
        name = t.get("name") or t.get("brand")
        if not name:
            continue
        lat = el.get("lat") or (el.get("center") or {}).get("lat", "")
        lon = el.get("lon") or (el.get("center") or {}).get("lon", "")
        website = first(t, "website", "contact:website", "url", "brand:website")
        social = first(t, "contact:instagram", "instagram", "contact:facebook", "facebook")
        addr = ", ".join(x for x in [
            " ".join(x for x in [t.get("addr:housenumber", ""), t.get("addr:street", "")] if x),
            t.get("addr:suburb", ""), t.get("addr:city", ""), t.get("addr:postcode", "")] if x)
        osm_url = f"https://www.openstreetmap.org/{el['type']}/{el['id']}"
        row = {
            "type": "local", "source": "osm", "name": name,
            "category": category_of(t, wanted), "city": t.get("addr:city") or default_city,
            "address": addr, "website": website,
            "phone": first(t, "phone", "contact:phone", "contact:mobile", "mobile"),
            "email": first(t, "email", "contact:email"),
            "handle": social if social and not social.startswith("http") else "",
            "profile_url": social if social.startswith("http") else osm_url,
            "signal": "" if website else "no website on OSM listing (confirm before pitching)",
            "status": "new", "first_seen": today,
            "notes": f"{osm_url} | hours: {t.get('opening_hours', '-')} | brand: {t.get('brand', '-')} | "
                     f"lat,lon {lat},{lon} | (c) OpenStreetMap contributors, ODbL",
        }
        if a.only_no_website and website:
            continue
        k = lead_key(row)
        if k in seen:
            continue
        seen.add(k)
        row["lead_id"] = make_id(k)
        row["priority"] = priority(row)
        rows.append(row)

    rows.sort(key=lambda r: (bool(r["website"]), r["name"].lower()))
    write_csv(a.out, rows)
    no_site = sum(1 for r in rows if not r["website"])
    print(f"{len(rows)} businesses ({no_site} without a website tag) -> {a.out}")
    print("Data (c) OpenStreetMap contributors, ODbL 1.0")


if __name__ == "__main__":
    main()
