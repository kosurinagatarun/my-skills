#!/usr/bin/env python3
"""Turn audited leads into a one-page "free website check" report (HTML, print to PDF).

  audit_report.py leads/leads.csv --top 10 --agency "Your Agency" --contact "+91 ... | hello@..." \
      [--demo-base https://demos.youragency.com] --out leads/reports
  audit_report.py leads/leads.csv --ids c0a61116a6,9e02a3d632 --agency ... --out leads/reports

Run audit_sites.py first. The user reviews and sends each report; this script sends nothing.
"""
from __future__ import annotations

import argparse
import html
import os
import re
import sys
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leads import read_csv, to_int  # noqa: E402

FINDINGS = [  # (note starts with, headline, why it matters, the fix)
    ("no website listed", "No website found",
     "People who search for you on Google find nothing, or find a competitor.",
     "A fast, mobile-friendly site with your services, location and a booking or enquiry button."),
    ("only a social", "Only a social or directory page",
     "You don't control it, it looks less trustworthy, and it ranks below real websites.",
     "Your own site on your own domain, linked from your social pages."),
    ("site not reachable", "Website did not open",
     "Visitors who click your link leave. Google drops sites that are down.",
     "Fix hosting / domain, then rebuild on reliable hosting with monitoring."),
    ("error page", "Website shows an error page", "Visitors see an error instead of your business.",
     "Fix the error and add uptime monitoring."),
    ("no valid https", "Marked 'Not secure'",
     "Browsers warn visitors before they reach you, and forms are unsafe.", "Free SSL certificate and HTTPS everywhere."),
    ("no mobile viewport", "Not built for phones",
     "Most visitors are on a phone; text is tiny and buttons are hard to tap, so they leave.",
     "A mobile-first, responsive design."),
    ("html took", "Slow to load", "Every extra second loses visitors and Google ranking.", "Lighter pages, optimised images, fast hosting."),
    ("html ", "Heavy page", "Large pages are slow on mobile data.", "Optimised code and images."),
    ("copyright", "Looks out of date", "An old year in the footer tells visitors the site isn't looked after.",
     "Fresh design and content, and a site that's kept updated."),
    ("no click-to-call", "No tap-to-call or WhatsApp",
     "Phone visitors can't contact you in one tap.", "Call and WhatsApp buttons on every page."),
    ("no online booking", "No online booking or enquiry form",
     "Customers who want to book after hours go elsewhere.", "A simple booking / enquiry form that reaches your phone or email."),
    ("missing page title", "Missing page title", "Your Google listing looks blank or wrong.", "Proper titles for every page."),
    ("no meta description", "No Google description", "Google shows random text under your name.", "A clear description that makes people click."),
    ("old platform", "Old website software", "Outdated software is a security risk and hard to update.", "A modern, maintained platform."),
]
UPSELL = {
    "no analytics": "No visitor analytics: you can't see how many people visit or what they do.",
    "no google business markup (schema)": "No Google business markup: Google can't show your hours, rating and address richly.",
    "no social share image": "No share image: links shared on WhatsApp/Facebook show no preview.",
    "no map": "No map: visitors can't get directions in one tap.",
    "no social links": "No social links: visitors can't find your reviews and posts.",
}
PACKAGES = {
    "clinic": "Clinic Online", "doctor": "Clinic Online", "hospital": "Hospital Digital Front Door",
    "restaurant": "Menu & Table", "gym": "Join Today", "sports": "Join Today", "real-estate": "Listings Pro",
    "school": "Admissions Ready", "ecommerce": "Store Launch", "saas-mobile-app": "Launch Page",
}

CSS = """
*{box-sizing:border-box}body{margin:0;font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#18202a;background:#f4f6f8}
.page{max-width:780px;margin:24px auto;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 10px 40px #0001}
header{background:#0f2a3d;color:#fff;padding:32px 36px}header small{opacity:.75;letter-spacing:.06em;text-transform:uppercase}
h1{margin:6px 0 4px;font-size:28px;line-height:1.2}main{padding:28px 36px}
.score{display:flex;gap:20px;align-items:center;background:#fff6e8;border-radius:14px;padding:18px 20px;margin-bottom:22px}
.score b{font-size:40px;color:#c2410c;min-width:70px}h2{font-size:18px;margin:26px 0 10px}
.f{border:1px solid #e5e9ee;border-radius:12px;padding:14px 16px;margin:10px 0}.f h3{margin:0 0 4px;font-size:16px}
.f p{margin:2px 0;color:#43505e}.f .fix{color:#0f766e}ul{padding-left:20px;color:#43505e}
.cta{background:#0f766e;color:#fff;border-radius:14px;padding:20px 22px;margin-top:26px}.cta a{color:#fff}
footer{padding:16px 36px 28px;color:#6b7785;font-size:13px}@media print{body{background:#fff}.page{box-shadow:none;margin:0}}
"""


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:50] or "lead"


def render(r: dict, a) -> str:
    e = html.escape
    notes = [n.strip() for n in (r.get("audit_notes") or "").split(";") if n.strip()]
    found, upsell = [], []
    for n in notes:
        nl = n.lower()
        if nl.startswith("upsell:"):
            upsell = [UPSELL.get(x.strip().lower(), x.strip()) for x in n[7:].split(",")]
            continue
        for key, head, why, fix in FINDINGS:
            if nl.startswith(key):
                found.append((head, why, fix, n))
                break
    template = (r.get("template") or "").split("/")[-1]
    package = PACKAGES.get(template, "Growth website")
    demo = f'{a.demo_base.rstrip("/")}/{template}/' if a.demo_base and "/" in (r.get("template") or "") else ""
    name = r.get("name") or r.get("handle") or "your business"
    site = r.get("website") or "no website found"
    score = to_int(r.get("opportunity_score"))
    items = "".join(
        f'<div class="f"><h3>{e(h)}</h3><p>{e(w)}</p><p class="fix"><b>Fix:</b> {e(f)}</p></div>'
        for h, w, f, _ in found) or "<p>Your site covers the basics. The growth ideas below are where the next customers are.</p>"
    ups = "".join(f"<li>{e(u)}</li>" for u in upsell)
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Website check: {e(name)}</title>
<style>{CSS}</style></head><body><div class="page">
<header><small>Free website check · {date.today().strftime('%d %b %Y')}</small><h1>{e(name)}</h1>
<div>{e(site)}</div></header><main>
<div class="score"><b>{score}</b><div><strong>Improvement score (out of 100)</strong><br>
Higher means more customers are being lost to fixable problems. We found {len(found)} issue{'s' if len(found) != 1 else ''}.</div></div>
<h2>What we found</h2>{items}
{f'<h2>Growth opportunities</h2><ul>{ups}</ul>' if ups else ''}
<div class="cta"><strong>Recommended: {e(package)}</strong><br>
We fix all of the above{(f', live in about {a.days} days') if a.days else ''}.
{f'See a working example: <a href="{e(demo)}">{e(demo)}</a><br>' if demo else ''}
Reply to this message or contact {e(a.agency)}: {e(a.contact)}</div>
</main><footer>Checked from the public home page on {date.today().isoformat()}. Automated checks can miss things;
we're happy to walk you through it. Prepared by {e(a.agency)}.</footer></div></body></html>"""


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("csv")
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--ids", help="comma list of lead_id")
    g.add_argument("--top", type=int, help="best N open leads that have audit notes")
    p.add_argument("--agency", required=True)
    p.add_argument("--contact", required=True, help="phone / email / website shown on the report")
    p.add_argument("--demo-base", default="", help="URL where templates are published as demos")
    p.add_argument("--days", type=int, default=14, help="typical launch time to promise (0 = omit)")
    p.add_argument("--out", default="leads/reports")
    a = p.parse_args()

    rows = read_csv(a.csv)
    if a.ids:
        want = {i.strip() for i in a.ids.split(",")}
        picked = [r for r in rows if r.get("lead_id") in want]
    else:
        picked = [r for r in rows if r.get("audit_notes") and r.get("status") in ("new", "qualified")]
        picked.sort(key=lambda r: -to_int(r.get("priority")))
        picked = picked[: a.top]
    if not picked:
        sys.exit("no matching audited leads; run audit_sites.py first")
    os.makedirs(a.out, exist_ok=True)
    for r in picked:
        path = os.path.join(a.out, f"{r.get('lead_id')}-{slug(r.get('name') or r.get('handle') or '')}.html")
        with open(path, "w", encoding="utf-8") as f:
            f.write(render(r, a))
        print(path)


if __name__ == "__main__":
    main()
