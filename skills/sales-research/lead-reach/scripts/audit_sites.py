#!/usr/bin/env python3
"""Score how much each lead's website needs a rebuild (opportunity 0-100) and pick a pitch.

  audit_sites.py leads/leads.csv --out leads/leads.csv      # audit rows not audited yet
  audit_sites.py leads/leads.csv --out leads/leads.csv --force
  audit_sites.py --url https://example-clinic.com           # one site, printed as JSON

Fetches only the home page HTML (no assets, no crawling), politely: one request per site,
8 sites in parallel, 15 s timeout. Scoring rules: references/qualify-and-pitch.md.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leads import SOCIAL_HOSTS, domain, priority, read_csv, to_int, write_csv  # noqa: E402

UA = "Mozilla/5.0 (compatible; lead-reach-audit/1.0)"
MAX_BYTES = 5_000_000
BOOKING_INDUSTRIES = ("clinic", "dent", "doctor", "hospital", "physio", "restaurant", "cafe", "bar",
                      "gym", "yoga", "fitness", "sports", "salon", "spa", "beauty", "hotel", "vet",
                      "coaching", "school")
TEMPLATES = [  # (substring in category, template folder)
    ("hospital", "templates/hospital"), ("doctor", "templates/doctor"),
    ("dent", "templates/clinic"), ("clinic", "templates/clinic"), ("physio", "templates/clinic"),
    ("vet", "templates/clinic"), ("pharmacy", "templates/clinic"),
    ("restaurant", "templates/restaurant"), ("cafe", "templates/restaurant"),
    ("bar", "templates/restaurant"), ("bakery", "templates/restaurant"), ("hotel", "templates/restaurant"),
    ("gym", "templates/gym"), ("yoga", "templates/gym"), ("fitness", "templates/gym"),
    ("salon", "templates/gym"), ("spa", "templates/gym"),
    ("sport", "templates/sports"), ("real", "templates/real-estate"), ("estate", "templates/real-estate"),
    ("school", "templates/school"), ("coaching", "templates/school"), ("college", "templates/school"),
    ("boutique", "templates/ecommerce"), ("shop", "templates/ecommerce"), ("furniture", "templates/ecommerce"),
    ("store", "templates/ecommerce"), ("saas", "templates/saas-mobile-app"), ("app", "templates/saas-mobile-app"),
]


def template_for(category: str) -> str:
    c = (category or "").lower()
    return next((t for key, t in TEMPLATES if key in c), "showcase-web-design skill")


_NET: list[bool] = []


def is_dns_error(r: dict) -> bool:
    e = (r.get("error") or "").lower()
    return not r.get("ok") and not r.get("status") and any(
        k in e for k in ("getaddrinfo", "name or service", "nodename", "name resolution"))


def network_ok() -> bool:
    """Can this machine load well-known pages the same way the audit does?
    Separates our own network/proxy trouble from a genuinely dead domain."""
    if not _NET:
        _NET.append(all(fetch(u)["status"] for u in ("https://example.com/", "https://www.wikipedia.org/")))
    return _NET[0]


def fetch(url: str) -> dict:
    out = {"ok": False, "final_url": url, "status": 0, "seconds": 0.0, "html": "", "error": "", "cert_error": False}
    ctx = ssl.create_default_context()
    for attempt in ("verified", "unverified"):
        t0 = time.monotonic()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,*/*"})
            with urllib.request.urlopen(req, timeout=15, context=ctx) as r:
                raw = r.read(MAX_BYTES)
                charset = r.headers.get_content_charset() or "utf-8"
                out.update(ok=True, final_url=r.geturl(), status=r.status,
                           seconds=round(time.monotonic() - t0, 2),
                           html=raw.decode(charset, "replace"), bytes=len(raw))
                return out
        except urllib.error.HTTPError as e:
            out.update(status=e.code, error=f"HTTP {e.code}", seconds=round(time.monotonic() - t0, 2))
            return out
        except (ssl.SSLError, ssl.CertificateError) as e:
            out.update(cert_error=True, error=f"certificate: {e}")
        except urllib.error.URLError as e:
            if isinstance(e.reason, ssl.SSLError) and attempt == "verified":
                out.update(cert_error=True, error=f"certificate: {e.reason}")
            else:
                out.update(error=str(e.reason)[:120])
                return out
        except Exception as e:  # noqa: BLE001 - any failure is a finding, not a crash
            out.update(error=str(e)[:120])
            return out
        ctx = ssl._create_unverified_context()  # audit the page anyway; the bad cert is scored
    return out


def audit(website: str, category: str) -> dict:
    """Return opportunity_score, pitch_angle, audit_notes."""
    if not website or any(domain(website).endswith(s) for s in SOCIAL_HOSTS):
        what = "only a social/directory link" if website else "no website listed"
        return {"opportunity_score": 85, "pitch_angle": "no-website",
                "audit_notes": f"{what}; confirm with a web search for the business name before pitching"}
    url = website if "://" in website else "http://" + website
    r = fetch(url)
    if r["status"] == 404 and urllib.parse.urlparse(url).path not in ("", "/"):
        p = urllib.parse.urlparse(url)  # listing points at a deep link: judge the home page
        r = fetch(f"{p.scheme}://{p.netloc}/")
    for wait in (2, 5):  # flaky DNS is common: only a repeatable lookup failure counts
        if not is_dns_error(r):
            break
        time.sleep(wait)
        r = fetch(url)
    if not r["ok"] and not r["html"]:
        err = r["error"] or str(r["status"])
        if r["status"] in (401, 403, 406, 429, 503) or "reset" in err.lower() or "timed out" in err.lower():
            return {"opportunity_score": 0, "pitch_angle": "manual-check",
                    "audit_notes": f"check blocked or timed out ({err}); open the site yourself"}
        if is_dns_error(r):
            if not network_ok():
                return {"opportunity_score": 0, "pitch_angle": "manual-check",
                        "audit_notes": "not checked: this computer's DNS/network is unreliable; rerun later"}
            return {"opportunity_score": 80, "pitch_angle": "broken-site",
                    "audit_notes": "domain does not resolve (expired or misconfigured?); confirm in a browser"}
        return {"opportunity_score": 75, "pitch_angle": "broken-site",
                "audit_notes": f"site not reachable: {err}; confirm in a browser"}

    html = r["html"]
    low = html.lower()
    score, notes, angles = 0, [], []

    def hit(points: int, angle: str, note: str) -> None:
        nonlocal score
        score += points
        angles.append((points, angle))
        notes.append(note)

    if not r["final_url"].startswith("https://") or r["cert_error"]:
        hit(15, "security", "no valid HTTPS ('Not secure')")
    if not re.search(r"<meta[^>]+name=[\"']?viewport", low):
        hit(20, "mobile", "no mobile viewport")
    if r["seconds"] > 3:
        hit(10, "speed", f"HTML took {r['seconds']}s")
    if r.get("bytes", 0) > 3_000_000:
        hit(10, "speed", f"HTML {r['bytes'] // 1000} KB")
    years = [int(y) for y in re.findall(
        r"(?:©|&copy;|&#169;|copyright)\s*(?:\d{4}\s*(?:-|–|&ndash;)\s*)?((?:19|20)\d{2})", low)]
    if years and date.today().year - max(years) >= 3:
        hit(10, "outdated", f"copyright {max(years)}")
    if "tel:" not in low and "wa.me" not in low and "whatsapp" not in low:
        hit(5, "contact", "no click-to-call or WhatsApp")
    cat = (category or "").lower()
    if any(k in cat for k in BOOKING_INDUSTRIES):
        mentions = re.search(r"(book|appointment|reserv|schedule|enquir|inquir|admission)", low)
        widget = re.search(r"(calendly|practo|opentable|zomato|mindbody|setmore|simplybook|acuity)", low)
        if not (mentions and ("<form" in low or widget)):
            hit(10, "booking", "no online booking / enquiry form")
    if not re.search(r"<title>[^<]{3,}", low):
        hit(5, "seo", "missing page title")
    if not re.search(r"<meta[^>]+name=[\"']?description[\"']?[^>]+content=[\"'][^\"']{20,}", low):
        hit(5, "seo", "no meta description")
    gen = re.search(r"<meta[^>]+name=[\"']?generator[\"']?[^>]+content=[\"']([^\"']+)", low)
    if gen:
        g = gen.group(1)
        m = re.search(r"wordpress (\d+)", g)
        if (m and int(m.group(1)) < 6) or any(x in g for x in ("joomla", "frontpage", "dreamweaver", "godaddy")):
            hit(5, "platform", f"old platform: {g[:40]}")
        else:
            notes.append(f"built with {g[:40]}")
    if not r["ok"]:
        hit(40, "broken-site", f"error page: {r['error']}")

    # Not scored: talking points for the Growth tier and monthly plans (offers-and-pricing.md).
    upsell = []
    if not re.search(r"(googletagmanager|google-analytics|gtag\(|clarity\.ms|plausible|matomo|fbq\()", low):
        upsell.append("no analytics")
    if not re.search(r"application/ld\+json", low):
        upsell.append("no Google business markup (schema)")
    if not re.search(r"property=[\"']og:image", low):
        upsell.append("no social share image")
    if not re.search(r"(google\.[a-z.]+/maps|maps\.google|maps\.app\.goo\.gl|openstreetmap\.org)", low):
        upsell.append("no map")
    if not re.search(r"(instagram\.com|facebook\.com|linkedin\.com|youtube\.com)/", low):
        upsell.append("no social links")
    if upsell:
        notes.append("upsell: " + ", ".join(upsell))

    angle = max(angles)[1] if angles else ("growth" if upsell else "polish")
    if not angles and not upsell:
        notes.append("site looks healthy: pitch SEO, speed or conversion instead")
    return {"opportunity_score": min(100, score), "pitch_angle": angle, "audit_notes": "; ".join(notes)}


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("csv", nargs="?")
    p.add_argument("--out")
    p.add_argument("--url", help="audit one URL and print JSON")
    p.add_argument("--category", default="", help="category for --url")
    p.add_argument("--force", action="store_true", help="re-audit rows that already have audit_notes")
    p.add_argument("--workers", type=int, default=8)
    a = p.parse_args()

    if a.url:
        print(json.dumps({**audit(a.url, a.category), "template": template_for(a.category)}, indent=2))
        return
    if not a.csv or not a.out:
        p.error("give a CSV and --out, or --url")

    rows = read_csv(a.csv)
    todo = [r for r in rows if r.get("type") != "intent" or r.get("website")]
    todo = [r for r in todo if a.force or not r.get("audit_notes")]
    print(f"auditing {len(todo)} of {len(rows)} leads ...")

    def work(r: dict) -> None:
        r.update(audit(r.get("website", ""), r.get("category", "")))
        r["template"] = r.get("template") or template_for(r.get("category", ""))
        r["priority"] = priority(r)

    done = 0
    with ThreadPoolExecutor(max_workers=max(1, a.workers)) as ex:
        for _ in ex.map(work, todo):
            done += 1
            if done % 10 == 0:
                print(f"  {done}/{len(todo)}")
    for r in rows:
        r["priority"] = priority(r)
    rows.sort(key=lambda r: (r.get("status") == "do-not-contact", -to_int(r.get("priority"))))
    write_csv(a.out, rows)
    print(f"done -> {a.out}")


if __name__ == "__main__":
    main()
