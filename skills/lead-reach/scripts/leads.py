#!/usr/bin/env python3
"""Lead pipeline helper for the lead-reach skill. Standard library only.

  leads.py from-reach FILE.json [...] --out intent.csv [--type intent|hiring] [--max-age-days 30]
      Turn Agent Reach JSON output into scored lead rows.
  leads.py merge A.csv [B.csv ...] --into leads/leads.csv
      Merge and dedupe into the master file. Keeps status, notes and do-not-contact.
  leads.py stats leads/leads.csv [--top 15]
      Pipeline counts, top leads by priority, and follow-ups due today.
"""
from __future__ import annotations

import argparse
import csv
import glob
import hashlib
import json
import os
import re
import sys
from datetime import date, datetime, timezone
from urllib.parse import urlparse

COLUMNS = [
    "lead_id", "type", "source", "name", "category", "city", "address", "website", "phone",
    "email", "handle", "profile_url", "post_url", "post_title", "post_date", "signal",
    "intent_score", "opportunity_score", "priority", "pitch_angle", "template", "audit_notes",
    "status", "next_action_date", "notes", "first_seen",
]
STATUSES = ["new", "qualified", "contacted", "replied", "meeting", "won", "lost", "do-not-contact"]
KEEP_FROM_MASTER = {"status", "next_action_date", "notes", "first_seen"}

# ---------------------------------------------------------------- csv io


def read_csv(path: str) -> list[dict]:
    if not os.path.exists(path):
        return []
    with open(path, newline="", encoding="utf-8-sig") as f:
        return [dict(r) for r in csv.DictReader(f)]


def write_csv(path: str, rows: list[dict]) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    extra = sorted({k for r in rows for k in r if k not in COLUMNS and k})
    tmp = path + ".tmp"
    with open(tmp, "w", newline="", encoding="utf-8-sig") as f:  # BOM: opens cleanly in Excel
        w = csv.DictWriter(f, fieldnames=COLUMNS + extra, extrasaction="ignore")
        w.writeheader()
        for r in rows:
            w.writerow({k: ("" if r.get(k) is None else r.get(k)) for k in COLUMNS + extra})
    os.replace(tmp, path)


def expand(paths: list[str]) -> list[str]:
    out: list[str] = []
    for p in paths:  # PowerShell does not expand globs, so do it here
        hits = sorted(glob.glob(p))
        out.extend(hits if hits else [p])
    return out


# ---------------------------------------------------------------- keys and scores


def domain(url: str) -> str:
    if not url:
        return ""
    if "://" not in url:
        url = "http://" + url
    host = (urlparse(url).hostname or "").lower()
    return host[4:] if host.startswith("www.") else host


SOCIAL_HOSTS = ("facebook.com", "instagram.com", "linktr.ee", "wa.me", "whatsapp.com",
                "google.com", "goo.gl", "business.site", "justdial.com", "practo.com", "zomato.com")


def lead_key(r: dict) -> str:
    d = domain(r.get("website", ""))
    if d and not any(d.endswith(s) for s in SOCIAL_HOSTS):
        return "d:" + d
    if r.get("post_url"):
        return "u:" + r["post_url"].split("?")[0].rstrip("/").lower()
    phone = re.sub(r"\D", "", r.get("phone", ""))[-10:]
    if len(phone) >= 8:
        return "p:" + phone
    name = re.sub(r"[^a-z0-9]", "", (r.get("name") or "").lower())
    return "n:" + name + "|" + re.sub(r"[^a-z0-9]", "", (r.get("city") or "").lower())


def make_id(key: str) -> str:
    return hashlib.sha1(key.encode("utf-8")).hexdigest()[:10]


def to_int(v) -> int:
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return 0


def priority(r: dict) -> int:
    """Strongest signal leads (a hot post beats a cold listing); +5 if we can reach them."""
    o, i = to_int(r.get("opportunity_score")), to_int(r.get("intent_score"))
    reachable = any(r.get(k) for k in ("phone", "email", "post_url", "handle"))
    return min(100, round(0.8 * max(o, i) + 0.2 * min(o, i)) + (5 if reachable else 0))


POSITIVE = [
    (r"\blooking for (a |an )?(web|website|wordpress|shopify|front.?end|landing)", 30),
    (r"\bneed(s|ed)? (a |an |someone to )?(build |make |design )?(a |my |our )?(new )?(web ?site|web designer|web developer|landing page|online store)", 30),
    (r"\b(recommend|recommendation|suggest)\w* (a |any |for )?(good )?(web|website)", 25),
    (r"\b(hire|hiring|\[hiring\]|\[task\])\b", 15),
    (r"\b(quote|budget|how much (does|should|would)|cost of (a )?website|price for)\b", 15),
    (r"\b(redesign|revamp|rebuild|outdated|old website|looks old|hate (my|our) website)\b", 15),
    (r"\b(asap|urgent|this week|by next|deadline)\b", 10),
    (r"\b(my|our) (clinic|practice|restaurant|cafe|gym|studio|salon|shop|store|school|business|agency|startup)\b", 10),
    (r"\b(booking|appointment|reservation|online menu|online store)\b", 5),
]
NEGATIVE = [
    (r"\b(i|we) (just )?(built|made|launched|designed)\b", -30),
    (r"\b(showcase|portfolio|feedback on my|roast my|tutorial|course|template for sale)\b", -20),
    (r"\b(for exposure|unpaid|free of charge|volunteer|equity only)\b", -30),
    (r"\b(\[for hire\]|i am a web (designer|developer)|available for (work|hire))\b", -40),
    (r"\bfull[- ]time\b", -10),
    (r"\b(solved|found someone|position filled|closed)\b", -40),
]


def intent_score(text: str, kind: str) -> tuple[int, str]:
    t = text.lower()
    score, hits = 0, []
    for pat, w in POSITIVE + NEGATIVE:
        m = re.search(pat, t)
        if m:
            score += w
            if w > 0:
                hits.append(m.group(0).strip())
    if kind == "hiring":
        score += 25  # a job ad is already a need with a budget
    return max(0, min(100, score)), "; ".join(hits[:4])


def parse_date(v) -> datetime | None:
    if v in (None, ""):
        return None
    try:
        if isinstance(v, (int, float)) or str(v).isdigit():
            n = float(v)
            return datetime.fromtimestamp(n / 1000 if n > 1e12 else n, tz=timezone.utc)
        s = str(v).replace("Z", "+00:00")
        d = datetime.fromisoformat(s)
        return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
    except (ValueError, OSError, OverflowError):
        return None


def source_from_url(url: str) -> str:
    d = domain(url)
    for name in ("reddit", "twitter", "x.com", "instagram", "facebook", "linkedin", "youtube", "github"):
        if name in d:
            return "x" if name in ("twitter", "x.com") else name
    return d or "web"


# ---------------------------------------------------------------- commands


def items_from(obj) -> list[dict]:
    if isinstance(obj, list):
        return [i for i in obj if isinstance(i, dict)]
    if not isinstance(obj, dict):
        return []
    if obj.get("ok") is False:
        err = obj.get("error") or {}
        print(f"  skipped: ok=false ({err.get('code')}: {err.get('message', '')})", file=sys.stderr)
        return []
    for key in ("items", "results", "data"):
        if isinstance(obj.get(key), list):
            return obj[key]
    if isinstance(obj.get("result"), (dict, list)):
        return items_from(obj["result"])
    return [obj] if obj.get("url") else []


def cmd_from_reach(a) -> None:
    rows, now, today = [], datetime.now(timezone.utc), date.today().isoformat()
    for path in expand(a.files):
        try:
            with open(path, encoding="utf-8-sig") as f:
                raw = f.read().strip()
            try:
                objs = [json.loads(raw)]
            except json.JSONDecodeError:  # JSON lines
                objs = [json.loads(line) for line in raw.splitlines() if line.strip()]
        except (OSError, json.JSONDecodeError) as e:
            print(f"! {path}: {e}", file=sys.stderr)
            continue
        n = 0
        for obj in objs:
            for it in items_from(obj):
                url = it.get("url") or ""
                title = (it.get("title") or "").strip()
                text = (it.get("text") or it.get("description") or "").strip()
                when = parse_date(it.get("published_at") or it.get("created_at"))
                if a.max_age_days and when and (now - when).days > a.max_age_days:
                    continue
                score, signal = intent_score(f"{title}\n{text}", a.type)
                if score < a.min_score:
                    continue
                author = it.get("author") or ""
                if isinstance(author, dict):
                    author = author.get("name") or author.get("username") or ""
                row = {
                    "type": a.type, "source": a.source or source_from_url(url),
                    "name": it.get("company") or author, "handle": author,
                    "post_url": url, "post_title": title[:200],
                    "post_date": when.date().isoformat() if when else "",
                    "signal": signal, "intent_score": score, "status": "new", "first_seen": today,
                    "notes": text[:300].replace("\n", " "),
                    "city": a.city or it.get("location") or "", "category": a.category or "",
                }
                row["lead_id"] = make_id(lead_key(row))
                row["priority"] = priority(row)
                rows.append(row)
                n += 1
        print(f"  {path}: {n} leads")
    rows.sort(key=lambda r: -to_int(r["intent_score"]))
    write_csv(a.out, rows)
    print(f"wrote {len(rows)} leads -> {a.out}")


def cmd_merge(a) -> None:
    master = read_csv(a.into)
    by_key = {lead_key(r): r for r in master}
    added = updated = 0
    for path in expand(a.files):
        if os.path.abspath(path) == os.path.abspath(a.into):
            continue
        for r in read_csv(path):
            k = lead_key(r)
            if k in by_key:
                cur = by_key[k]
                for col, v in r.items():
                    if col in KEEP_FROM_MASTER or not v:
                        continue
                    if col in ("intent_score", "opportunity_score"):
                        if to_int(v) > to_int(cur.get(col)):
                            cur[col] = v
                    elif not cur.get(col):
                        cur[col] = v
                updated += 1
            else:
                r.setdefault("status", "new")
                r["status"] = r.get("status") or "new"
                r["first_seen"] = r.get("first_seen") or date.today().isoformat()
                by_key[k] = r
                added += 1
    rows = list(by_key.values())
    for k, r in by_key.items():
        r["lead_id"] = r.get("lead_id") or make_id(k)
        r["priority"] = priority(r)
    rows.sort(key=lambda r: (r.get("status") == "do-not-contact", -to_int(r.get("priority"))))
    write_csv(a.into, rows)
    print(f"merged: {added} new, {updated} existing updated, {len(rows)} total -> {a.into}")


def cmd_stats(a) -> None:
    rows = read_csv(a.file)
    if not rows:
        print("no leads yet")
        return
    print(f"{len(rows)} leads in {a.file}\n")
    for field in ("status", "type", "source"):
        counts: dict[str, int] = {}
        for r in rows:
            counts[r.get(field) or "-"] = counts.get(r.get(field) or "-", 0) + 1
        print(f"by {field}: " + ", ".join(f"{k} {v}" for k, v in sorted(counts.items(), key=lambda x: -x[1])))
    today = date.today().isoformat()
    due = [r for r in rows if r.get("next_action_date") and r["next_action_date"] <= today
           and r.get("status") not in ("won", "lost", "do-not-contact")]
    if due:
        print(f"\nfollow-ups due ({len(due)}):")
        for r in due:
            print(f"  {r['next_action_date']}  {r.get('name') or r.get('handle')}  [{r.get('status')}]")
    active = [r for r in rows if r.get("status") in ("new", "qualified")]
    active.sort(key=lambda r: -to_int(r.get("priority")))
    print(f"\ntop {min(a.top, len(active))} open leads by priority:")
    for r in active[: a.top]:
        who = r.get("name") or r.get("handle") or r.get("post_title", "")[:40]
        why = r.get("pitch_angle") or r.get("signal") or ""
        link = r.get("website") or r.get("post_url") or r.get("profile_url") or ""
        print(f"  {to_int(r.get('priority')):>3}  {r.get('type', ''):<7} {who[:38]:<38} {why[:40]:<40} {link}")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    f = sub.add_parser("from-reach", help="Agent Reach JSON -> lead CSV")
    f.add_argument("files", nargs="+")
    f.add_argument("--out", required=True)
    f.add_argument("--type", choices=["intent", "hiring"], default="intent")
    f.add_argument("--source", default="", help="override source (default: from URL)")
    f.add_argument("--city", default="")
    f.add_argument("--category", default="")
    f.add_argument("--max-age-days", type=int, default=30, help="0 = keep all")
    f.add_argument("--min-score", type=int, default=15)
    m = sub.add_parser("merge", help="merge and dedupe into the master CSV")
    m.add_argument("files", nargs="+")
    m.add_argument("--into", required=True)
    s = sub.add_parser("stats", help="pipeline summary")
    s.add_argument("file")
    s.add_argument("--top", type=int, default=15)
    a = p.parse_args()
    {"from-reach": cmd_from_reach, "merge": cmd_merge, "stats": cmd_stats}[a.cmd](a)


if __name__ == "__main__":
    main()
