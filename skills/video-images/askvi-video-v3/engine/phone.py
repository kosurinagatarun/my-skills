"""The iPhone mockup and the app screens inside it. Wording follows the live app; the company is a
made-up sample. A reel screen {"type": "phone", "view": "..."} picks one view; "duo" shows two phones."""
import html

VIEWS = ("home", "add", "docs", "dates", "remind", "books")


def e(t):
    return html.escape(str(t), quote=True)


def ico(name):
    return f'<svg><use href="#i-{name}"/></svg>'


STAR = '<svg viewBox="0 0 100 100" fill="currentColor"><use href="#i-star"/></svg>'
CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>'


def head(title, sub="", right=""):
    s = f"<small>{e(sub)}</small>" if sub else ""
    return f'<div class="ph-head"><div><h5>{e(title)}</h5>{s}</div>{right}</div>'


def row(icon, name, note, tag="", cls="", tone=""):
    t = f'<em class="{tone}">{e(tag)}</em>' if tag else ""
    return f'<div class="ph-row {cls}"><i class="ph-ico">{ico(icon)}</i><div><b>{e(name)}</b><small>{e(note)}</small></div>{t}</div>'


def field(label, cls, value=""):
    return f'<label>{e(label)}</label><div class="ph-input"><span class="{cls}">{e(value)}</span></div>'


def keyboard():
    keys = lambda letters: '<div>' + "".join(f"<span>{c}</span>" for c in letters) + "</div>"
    return (f'<div class="ph-kb">{keys("QWERTYUIOP")}{keys("ASDFGHJKL")}{keys("ZXCVBNM")}'
            '<div><span class="wide">123</span><span class="space">space</span><span class="wide">return</span></div></div>')


def view_body(view, company):
    if view.startswith("shot:"):  # a real screenshot of the AskVi app (media/app-shots), shown as it is
        files = view[5:].split("|")  # "shot:a|b|c": a first, b and c fade in later (the books swings)
        return "".join(f'<img class="ph-shot{f" ph-shot-b ph-shot-b{k}" if k else ""}" src="assets/app/{e(f)}.png" alt="">'
                       for k, f in enumerate(files))
    if view == "home":
        return (head("What do you need today?", company)
                + '<div class="ph-card blue"><small>Next date</small><b>VAT return</b><span>28 Jan 2027</span></div>'
                + row("doc", "Compliance", "Dates and deadlines", cls="in0") + row("doc", "Documents", "Your company files", cls="in1")
                + row("id", "People", "Visas and Emirates IDs", cls="in2") + row("tax", "Books", "Invoices, VAT, payroll", cls="in3")
                + f'<div class="ph-ask">{STAR}<span>Ask about your company</span></div>')
    if view == "add":
        intro = ('<div class="ph-p1"><p class="ph-hand">Let’s begin</p><h4>Let’s add your company.</h4>'
                 + row("doc", "Add the basics", "Upload documents or type details") + row("id", "Review with Vi", "Check what Vi found")
                 + row("tax", "Activate", "Goes live once you confirm") + '<div class="ph-btn go">Let’s get started</div></div>')
        form = ('<div class="ph-p2"><p class="ph-hand">Step 2 of 3</p><h4>Enter company details</h4>'
                + field("Company legal name *", "t-name") + field("Licence number", "t-num") + field("Jurisdiction", "t-jur", "Dubai")
                + field("Licence expiry", "t-exp", "2 Mar 2027") + "</div>" + keyboard())
        return intro + form
    if view == "docs":
        up = '<div class="ph-up go">Upload</div>'
        new = ('<div class="ph-row ph-new"><i class="ph-ico">' + ico("doc") + '</i><div><b>Establishment card</b>'
               '<div class="ph-bar"><i></i></div></div><em class="done">Added</em></div>')
        rows = "".join(row(i, n, d, "Added", tone="ok") for i, n, d in [
            ("doc", "Trade licence", "Expires 2 Mar 2027"), ("id", "Passport", "Expires 14 Aug 2029"),
            ("pass", "Residence visa", "Expires 4 Feb 2027"), ("id", "Emirates ID", "Expires 18 Mar 2027"),
            ("tax", "VAT certificate", "On file"), ("doc", "Share certificate", "On file"), ("doc", "Lease or Ejari", "On file")])
        return head("Documents", company, up) + f'<div class="ph-scroll"><div class="ph-list">{new}{rows}</div></div>'
    if view == "dates":
        chips = '<div class="ph-chips"><span class="sel">All</span><span>Needs action</span><span>Upcoming</span></div>'
        rows = "".join(row(i, n, d, "Upcoming", cls=f"d{k}", tone="soon") for k, (i, n, d) in enumerate([
            ("tax", "VAT return", "28 Jan 2027"), ("pass", "Visa expiry", "4 Feb 2027"), ("doc", "Licence expiry", "2 Mar 2027"),
            ("id", "Emirates ID", "18 Mar 2027"), ("pass", "Visa expiry", "9 Apr 2027"), ("tax", "VAT return", "28 Apr 2027"),
            ("doc", "Lease or Ejari", "31 May 2027")]))
        return head("Compliance", "The next six months") + chips + f'<div class="ph-scroll low"><div class="ph-list">{rows}</div></div>'
    if view == "remind":
        kinds = "".join(f'<div class="ph-check k{k}"><span>{e(n)}</span><i>{CHECK}</i></div>' for k, n in enumerate(
            ["Trade licence", "Residence visa", "Emirates ID", "VAT", "Corporate tax"]))
        return ('<div class="ph-page">' + head("Reminders", "Reminders before anything expires.")
                + '<div class="ph-card"><div class="ph-line"><b>Reminder emails</b><div class="badge"><span class="off">Off</span><span class="on">On</span></div></div>'
                + '<div class="ph-acts"><div class="ph-btn go">Email me reminders</div><div class="ph-btn stop">Stop reminder emails</div></div></div>'
                + f'<div class="ph-card"><small>Which reminders to email me</small>{kinds}</div></div>'
                + '<div class="ph-note"><i>' + '<svg viewBox="0 0 24 24"><path d="M3 6h18v12H3z M3 7l9 7 9-7" fill="none" stroke="#fff" stroke-width="2"/></svg></i>'
                  '<div><small>Mail · now</small><b>AskVi reminder: 1 date needs your attention</b><span>Visa expiry · 4 Feb 2027</span></div></div>')
    if view == "books":
        sec = lambda i, title, rows: f'<div class="ph-sec s{i}"><h6>{title}</h6>{rows}</div>'
        return (head("Books", company) + '<div class="ph-scroll"><div class="ph-list">'
                + sec(0, "Accounting", row("tax", "Reports", "Profit and loss", "View", tone="soon") + row("tax", "VAT", "Return · due 28 Jan", "Draft", tone="soon")
                      + row("doc", "Bank", "3 lines to match", "Open", tone="soon"))
                + sec(1, "Bookkeeping", row("doc", "Invoice INV-0012", "AED 4,200", "Paid", tone="ok") + row("doc", "Invoice INV-0013", "AED 1,850", "Sent", tone="soon")
                      + row("doc", "Expense", "Office rent · AED 6,000", "Saved", tone="ok"))
                + sec(2, "Payroll", row("id", "December payroll", "4 employees", "Draft", tone="soon") + row("pass", "Payslips", "Ready after approval", "")
                      + row("doc", "Gratuity", "End of service", "")) + "</div></div>")
    raise SystemExit(f"phone.py: view {view} is not one of {VIEWS}")


def _mix(a, b, k):
    return "#" + "".join(f"{round(int(a[i:i + 2], 16) * (1 - k) + int(b[i:i + 2], 16) * k):02X}" for i in (1, 3, 5))


def body_slices():
    """The thickness of the phone: stacked outlines, brightest in the middle like a polished band."""
    out = ""
    for z in range(-30, 31, 3):
        k = 1 - abs(z) / 30
        mid = " mid" if z == 0 else ""
        out += f'<div class="ph-slice{mid}" style="transform:translateZ({z}px);background:{_mix("#1C327F", "#8EA9F7", k)}"></div>'
    return out


def back_face():
    bump = "".join(f'<div class="ph-bump" style="transform:translateZ({-z}px) rotateY(180deg)"></div>' for z in (34, 37, 40))
    return ('<div class="ph-back"><img class="ph-mark" src="assets/brand/askvi-mark-white.svg" alt=""><div class="ph-glare"><i></i></div></div>'
            + bump + '<div class="ph-cam"><i class="ph-lens a"></i><i class="ph-lens b"></i></div><div class="ph-flash"></div>')


def device(inner, pid, tab="Company"):
    """A solid iPhone that can be turned: front screen, thickness, side buttons, back with cameras."""
    tabs = "".join(f'<span class="{"sel" if t == tab else ""}"><i></i>{t}</span>' for t in ("Home", "Company", "Ask Vi", "Books", "More"))
    front = (f'<div class="ph-front"><div class="ph-screen">{inner}<div class="ph-tabs">{tabs}</div>'
             '<div class="ph-status"><b>9:41</b><span class="ph-island"></span><span class="ph-batt"><i></i></span></div>'
             '<div class="ph-homebar"></div><div class="ph-tap"></div></div><div class="ph-glare"><i></i></div></div>')
    walls = ('<div class="ph-wall l"><i style="top:150px;height:70px"></i><i style="top:260px;height:130px"></i><i style="top:420px;height:130px"></i></div>'
             '<div class="ph-wall r"><i style="top:260px;height:200px"></i><i style="top:690px;height:110px"></i></div>'
             '<div class="ph-wall t"></div><div class="ph-wall b"></div>')
    keys = "".join(f'<div class="ph-key {k}"></div>' for k in ("k1", "k2", "k3", "k4"))
    app = " app" if ('class="ph-shot"' in inner or 'class="ph-shot ' in inner) else ""
    return f'<div class="iphone{app}" id="{pid}"><div class="ph-3d">{body_slices()}{keys}{walls}{back_face()}{front}</div></div>'


TABS = {"home": "Home", "books": "Books"}


def phone(pid, views, company):
    """One iPhone that shows several views in turn. views = [(view id, view name)]."""
    def body(vid, v):
        if v.startswith("rec:"):  # a screen recording of the real app; reel.py fills in when it plays
            return (f'<video class="ph-shot ph-rec clip" id="{vid}-rec" src="assets/app/{e(v[4:])}.mp4" muted playsinline '
                    f'data-start="@S_{vid}@" data-duration="@D_{vid}@" data-track-index="3"></video>')
        return view_body(v, company)
    inner = "".join(f'<div class="ph-view v-{v.split(':')[0]}" id="{vid}">{body(vid, v)}</div>' for vid, v in views)
    return device(inner, pid, TABS.get(views[0][1], "Company"))


def duo(pid, company):
    left = device(f'<div class="ph-view v-dates">{view_body("dates", company)}</div>', pid + "-l")
    right = device(f'<div class="ph-view v-docs">{view_body("docs", company)}</div>', pid + "-r")
    return f'<div class="duo" id="{pid}">{left}{right}</div>'


def hero(pid, view, company):
    """One big iPhone alone on the page, below the words: back and cameras first, then it turns."""
    inner = f'<div class="ph-view v-{view}">{view_body(view, company)}</div>'
    return f'<div class="showbox" id="{pid}">{device(inner, pid + "-p", TABS.get(view, "Company"))}</div>'


def fan(pid, views, company):
    """Three iPhones side by side, never touching, each with its own screen."""
    phones = "".join(device(f'<div class="ph-view v-{v}">{view_body(v, company)}</div>', f"{pid}-{k}", TABS.get(v, "Company"))
                     for k, v in enumerate(views[:3]))
    return f'<div class="fan" id="{pid}">{phones}</div>'
