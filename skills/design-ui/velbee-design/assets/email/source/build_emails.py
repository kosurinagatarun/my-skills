import base64, html, json, math, pathlib, re

A = pathlib.Path(r"C:\Users\kosur\.claude\skills\velbee-design\assets")
OUT = pathlib.Path(r"D:\cimu-2026\velbee\velbee-email-templates.html")

# ---------- colours: kit tokens are oklch, email clients need hex ----------
def oklch(L, C, h):
    a, b = C * math.cos(math.radians(h)), C * math.sin(math.radians(h))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
           -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
           -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s]
    def g(x):
        x = min(max(x, 0), 1)
        return 12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055
    return "#" + "".join(f"{round(g(x) * 255):02X}" for x in rgb)

H = dict(
    paper=oklch(.963, .006, 75), surface=oklch(.994, .003, 80), rule=oklch(.905, .012, 70),
    ink=oklch(.20, .012, 50), ink2=oklch(.34, .012, 55), muted=oklch(.48, .012, 60),
    brand="#61121F", lime="#B0D11C",
)
CHIP = dict(
    green=(oklch(.935, .05, 155), oklch(.36, .09, 155)), red=(oklch(.94, .04, 30), oklch(.46, .17, 29)),
    amber=(oklch(.95, .07, 98), oklch(.40, .08, 90)), grey=(oklch(.935, .005, 70), oklch(.38, .01, 60)),
    blue=(oklch(.94, .03, 245), oklch(.40, .12, 250)),
)
FONT = "'Velbee Neo',Arial,Helvetica,sans-serif"

SAMPLE = dict(name="Priya", company="Sunrise Developers", by="Rahul Mehta", date="20 Dec 2026", number="INV-2026-0142",
              amount="₹5,999", plan="Growth", time="11:00 am", address="sunrise-developers.velbee.com",
              domain="crm.sunrisedevelopers.in", slug="sunrise-developers", new_leads="6", tasks="9", visits="3", overdue="2")

# ---------- the 34 emails ----------
# (group, name, when, subject, preview, headline, paragraphs, rows, chip, button, note, why)
G1, G2, G3, G4, G5, G6 = "Sign-in", "Organisation", "Billing", "Data and privacy", "Website and demos", "Daily"
E = []
def add(g, n, when, s, pre, h, p, rows=None, chip=None, btn=None, note=None, why=None):
    E.append(dict(g=g, n=n, when=when, s=s, pre=pre, h=h, p=p, rows=rows or [], chip=chip, btn=btn, note=note, why=why))

add(G1, "Verify your email", "Right after sign-up", "Confirm your email for VelBEE", "One tap and your account is ready.",
    "Confirm your email", ["Hello {name}, welcome to VelBEE. Confirm your email address to finish signing up."],
    btn="Confirm email", note="This link works for 24 hours. If you did not sign up, you can ignore this email.")
add(G1, "Welcome", "After the email is confirmed", "Welcome to VelBEE, {name}", "Your workspace is ready. Add your first lead.",
    "Your workspace is ready", ["Hello {name}, your workspace for {company} is ready."],
    rows=[("Your address", "{address}")], btn="Open your workspace", note="Need a hand? Reply to this email.")
add(G1, "Invite to a workspace", "When an admin invites a person", "You are invited to {company}", "{by} invited you to work on VelBEE.",
    "Join {company} on VelBEE", ["Hello {name}, {by} invited you to work in {company}.", "Set your password to get started."],
    btn="Set your password", note="This invitation works for 7 days.")
add(G1, "Invite an organisation admin", "When an owner adds an admin", "{by} made you an admin of {company}", "You can now manage every workspace.",
    "You are now an admin of {company}", ["Hello {name}, {by} made you an admin of {company}.", "You can manage every workspace, person and plan of the company."],
    btn="Accept the role", note="Accept within 7 days.")
add(G1, "Invite VelBEE staff", "When platform staff are added", "Your VelBEE staff account", "Set your password to start.",
    "Your staff account is ready", ["Hello {name}, a VelBEE staff account was made for you.", "You will use it to help customers and look after the platform."],
    btn="Set your password", note="This link works for 7 days. Open it only if you expected it.")
add(G1, "Reset password", "When someone asks to reset", "Reset your password", "Choose a new password.",
    "Reset your password", ["Hello {name}, we got a request to reset your VelBEE password."],
    btn="Choose a new password", note="This link works for 60 minutes and only once. If you did not ask for it, ignore this email. Your password stays the same.")
add(G1, "Password changed", "After a password change", "Your password was changed", "If this was not you, reset it now.",
    "Your password was changed", ["Hello {name}, your password changed on {date}.", "If this was you, there is nothing to do. If not, reset it now."],
    btn="Reset password")
add(G1, "Confirm a new email", "When someone changes their email", "Confirm your new email", "Until you confirm, your old email stays.",
    "Confirm your new email", ["Hello {name}, confirm this address to use it for VelBEE."],
    btn="Confirm new email", note="Until you confirm, you sign in with your old email. If you did not ask for this, sign in and change your password.")
add(G1, "Too many sign-in tries", "After several wrong passwords", "Your account is locked for 15 minutes", "Someone tried the wrong password.",
    "Your account is locked for 15 minutes", ["Hello {name}, someone tried the wrong password several times, so we locked your account to keep it safe.", "You can try again after 15 minutes. If it was not you, reset your password now."],
    chip=("Locked", "red"), btn="Reset password")

add(G2, "Ownership transfer request", "When an owner offers ownership", "Will you own {company}?", "{by} asked you to take over.",
    "Will you own {company}?", ["Hello {name}, {by} asked you to take over {company}.", "Sign in to accept or decline. Nothing changes until you accept."],
    btn="Review the request", note="If you do not know {by}, decline the request.")
add(G2, "Support access given", "When an owner allows support to look in", "VelBEE can view {company} for a short time", "Read only, and it ends by itself.",
    "VelBEE can view {company} for a short time", ["Hello {name}, {by} let VelBEE support staff look into {company} so they can help with a request."],
    rows=[("Access", "Read only"), ("Ends on", "{date}")], chip=("Read only", "grey"), btn="Manage access", note="Access ends by itself on {date}. Everything staff do is logged.")

add(G3, "Trial ending", "A few days before the trial ends", "Your trial ends on {date}", "Choose a plan to keep working.",
    "Your trial ends on {date}", ["Hello {name}, your free trial of VelBEE ends on {date}.", "Choose a plan to keep working after that."],
    chip=("Trial ends {date}", "amber"), btn="Choose a plan", note="Questions about plans? Reply to this email.")
add(G3, "Invoice", "When an invoice is made", "Invoice {number} from VelBEE", "Your invoice for {amount} is ready.",
    "Your invoice is ready", ["Hello {name}, your invoice for {amount} is ready."],
    rows=[("Invoice", "{number}"), ("Amount", "{amount}"), ("Due on", "{date}")], chip=("Due", "amber"), btn="Pay invoice")
add(G3, "Payment received", "After a payment", "Receipt for invoice {number}", "We received {amount}. Thank you.",
    "Thank you, we received your payment", ["Hello {name}, we received {amount}. Thank you."],
    rows=[("Invoice", "{number}"), ("Amount paid", "{amount}"), ("Paid on", "{date}")], chip=("Paid", "green"), btn="Download receipt")
add(G3, "Payment failed", "When a payment does not go through", "Your payment did not go through", "No money was taken.",
    "Your payment did not go through", ["Hello {name}, no money was taken.", "Try again, or use another way to pay."],
    chip=("Not paid", "red"), btn="Pay now", note="Need help? Reply to this email.")
add(G3, "Reminder before the due date", "A few days before the due date", "Invoice {number} is due on {date}", "Please pay {amount} by {date}.",
    "Your invoice is due soon", ["Hello {name}, please pay {amount} by {date}."],
    rows=[("Invoice", "{number}"), ("Amount", "{amount}"), ("Due on", "{date}")], chip=("Due soon", "amber"), btn="Pay invoice")
add(G3, "Payment overdue", "After the due date", "Your payment is overdue", "Pay to keep adding and editing.",
    "Your payment is overdue", ["Hello {name}, invoice {number} for {amount} is not paid yet.", "Pay by {date} to keep adding and editing."],
    chip=("Overdue", "red"), btn="Pay invoice", note="After {date}, your account becomes read only. Your data stays safe.")
add(G3, "Account read only", "When an overdue account is locked", "{company} is now read only", "Your data is safe.",
    "{company} is now read only", ["Your data is safe, and everyone can still look at it.", "Pay invoice {number} to start adding and editing again."],
    chip=("Read only", "amber"), btn="Pay invoice")
add(G3, "Plan changed", "After a plan change", "Your plan changed", "The new plan starts on {date}.",
    "Your plan changed", ["Hello {name}, the new plan starts on {date}."],
    rows=[("New plan", "{plan}"), ("Starts on", "{date}")], btn="See your plan")
add(G3, "Subscription cancelled", "After a cancellation", "Your subscription is cancelled", "Everything works until {date}.",
    "Your subscription is cancelled", ["Hello {name}, we cancelled the subscription of {company}.", "Everything works until {date}. After that the account is read only."],
    chip=("Cancelled", "grey"), btn="Restart subscription")
add(G3, "Refund processed", "After a refund", "Your refund of {amount}", "We sent it back the way you paid.",
    "Your refund is on its way", ["Hello {name}, we sent {amount} back the way you paid."],
    rows=[("Refund", "{amount}"), ("Sent on", "{date}")], chip=("Refunded", "green"), btn="View billing", note="Your bank may take a few days to show it.")
add(G3, "Credit note", "When a credit note is made", "Credit note from VelBEE", "A credit note for {amount} is ready.",
    "Your credit note is ready", ["Hello {name}, a credit note for {amount} is ready."],
    rows=[("Credit note", "{number}"), ("Amount", "{amount}")], btn="Download credit note")
add(G3, "AI credits reply", "When staff answer a credit request", "Your request for more AI credits", "Open Billing to see the price.",
    "We replied to your request", ["Hello {name}, we replied to your request for more AI credits.", "Open Billing to see the price."],
    btn="Open Billing")
add(G3, "Enterprise request received", "After the Enterprise form", "We have your Enterprise request", "Our team will call you.",
    "We have your request", ["Hello {name}, thank you for asking about the Enterprise plan.", "Our team will call you on a working day."],
    note="Want to add something? Reply to this email.", why="You get this email because you sent an Enterprise request.")

add(G4, "Export ready", "When a data export is done", "Your export is ready", "Sign in to download it.",
    "Your export is ready", ["Hello {name}, your data export is ready. Sign in to download it."],
    chip=("Ready", "green"), btn="Download export", note="The link works for 7 days.")
add(G4, "Deletion requested", "When a deletion is asked for", "A deletion was requested for {company}", "Nothing is deleted yet.",
    "A deletion was requested for {company}", ["{by} asked to delete {company}.", "Nothing is deleted yet. A second person must approve it."],
    chip=("Waiting for approval", "amber"), btn="Review the request", note="If this was not expected, sign in and change your password.")
add(G4, "Deletion scheduled", "When a deletion is approved", "{company} will be deleted on {date}", "You can cancel until then.",
    "{company} will be deleted on {date}", ["Hello {name}, the deletion of {company} is approved.", "You can cancel until {date}. After that, the data is deleted."],
    chip=("Deletion on {date}", "red"), btn="Cancel the deletion")
add(G4, "Privacy request received", "After a privacy request", "We have your privacy request", "We will answer by {date}.",
    "We have your privacy request", ["Hello {name}, we received your request.", "We will answer by {date}."],
    rows=[("Received on", "{date}"), ("Answer by", "{date}")], why="You get this email because you sent a privacy request.")
add(G4, "Privacy request answered", "When the request is done", "Your privacy request is done", "Here is what we did.",
    "Your privacy request is done", ["Hello {name}, we finished your request.", "Sign in to read what we did."],
    chip=("Done", "green"), btn="Read the answer")
add(G4, "Terms changed", "When the terms change", "Our terms have changed", "Read and accept them at your next sign in.",
    "Our terms have changed", ["Hello {name}, we updated our terms.", "Read and accept them at your next sign in."],
    btn="Read the terms")

add(G5, "Demo booked", "After a demo is booked", "Your VelBEE demo on {date}", "We will call you at the time you chose.",
    "Your demo is booked", ["Hello {name}, we will call you at the time you chose."],
    rows=[("Date", "{date}"), ("Time", "{time}")], chip=("Booked", "green"), btn="Change the time",
    why="You get this email because you booked a demo on velbee.com.")
add(G5, "Demo reminder", "The day before the demo", "Your demo is tomorrow", "See you on {date}.",
    "Your demo is tomorrow", ["Hello {name}, see you on {date}."],
    rows=[("Date", "{date}"), ("Time", "{time}")], btn="Change the time",
    why="You get this email because you booked a demo on velbee.com.")

add(G6, "Daily digest", "Every morning", "Your day in VelBEE", "Here is what waits for you today.",
    "Your day in VelBEE", ["Hello {name}, here is what waits for you today."],
    rows=[("New leads", "{new_leads}"), ("Tasks due today", "{tasks}"), ("Site visits today", "{visits}"), ("Overdue follow-ups", "{overdue}")],
    btn="Open your day", note="Change or stop this email in Settings, under Notifications.")
add(G6, "Domain or certificate problem", "When a certificate cannot renew", "Check your web address", "We could not renew the certificate.",
    "Check your web address", ["We could not renew the certificate for {domain}.", "Your workspace still opens at {slug}.velbee.com. Check the records and try again."],
    rows=[("Address", "{domain}"), ("Problem", "Certificate not renewed")], chip=("Needs action", "red"), btn="Check the records")
assert len(E) == 34, len(E)
GROUPS = [G1, G2, G3, G4, G5, G6]
for i, e in enumerate(E, 1):
    e["id"] = f"e{i:02d}"; e["no"] = i

# ---------- render ----------
VAR = re.compile(r"\{(\w+)\}")
def esc(t): return html.escape(t, quote=False)
def fill(t, mode):
    t = esc(t)
    if mode == "raw":
        return t
    if mode == "plain":
        return VAR.sub(lambda m: SAMPLE[m.group(1)], t)
    return VAR.sub(lambda m: f'<span class="v" data-k="{m.group(1)}" data-s="{html.escape(SAMPLE[m.group(1)])}">{html.escape(SAMPLE[m.group(1)])}</span>', t)

BURG = "#61121F"; INK = "#1C1014"; MUT = "#6F6367"; LINE = "#EEE6E8"; SOFT = "#F9F5F5"
ROSE, MINT, BUTTER, SKY = "#FBE4EA", "#EEF9D3", "#FFF2C2", "#E3EEFC"
TAGC = dict(red=("#A3102F"), amber=("#8A5300"), green=("#233000"), grey=("#4A4044"), blue=("#1F4F9C"))
GOOD = {"Payment received","Refund processed","Export ready","Demo booked","Demo reminder","Welcome","Privacy request answered","Daily digest"}
WARN = {"Password changed","Too many sign-in tries","Payment failed","Payment overdue","Account read only","Deletion requested","Deletion scheduled",
        "Domain or certificate problem","Subscription cancelled","Support access given"}
def tint(e):
    if e["n"] in GOOD: return MINT
    if e["n"] in WARN: return ROSE
    if e["g"] == "Billing": return BUTTER
    if e["g"] == "Data and privacy": return SKY
    return ROSE
PHOTO = {"Welcome":"keys","Invite to a workspace":"team","Invite an organisation admin":"team","Invite VelBEE staff":"team","Ownership transfer request":"towers",
         "Trial ending":"skyline","Plan changed":"arch","Enterprise request received":"skyline","Demo booked":"towers","Demo reminder":"house","Terms changed":"arch"}
FIG = {"Invoice": ("Amount due", "{amount}"), "Payment received": ("Amount paid", "{amount}"), "Reminder before the due date": ("Amount due", "{amount}"),
       "Refund processed": ("Refund", "{amount}"), "Credit note": ("Credit", "{amount}")}
STEPS = {
 "Welcome": [("Add your first lead", "Type it in, or import a CSV file."), ("Set up your pipeline", "Name the stages your team uses."), ("Invite your team", "Add people and choose what each can see.")],
 "Demo booked": [("We call you", "At the time you chose."), ("We show VelBEE", "With the kind of projects you sell."), ("You choose", "Start a trial or ask more questions.")],
 "Enterprise request received": [("We read your request", "We check what your company needs."), ("We call you", "On a working day."), ("You get a plan", "Made for your company.")],
 "Deletion scheduled": [("Today", "The deletion is approved."), ("Until {date}", "You can cancel at any time."), ("On {date}", "The data is deleted.")],
 "Privacy request received": [("Received", "We have your request."), ("In progress", "We check and prepare the answer."), ("By {date}", "You get an email with the answer.")],
}
TILES = {"Daily digest"}
LEADS = [("face1", "Priya Sharma", "3 BHK, Tower A", "WhatsApp", "Hot", "red"), ("face2", "Amit Mehta", "2 BHK, Tower B", "99acres", "Visit booked", "amber"),
         (None, "Meera Rao", "3 BHK, Tower A", "Meta ads", "Negotiation", "org"), ("woman", "Karan Shah", "Plot, Phase 2", "Website", "New", "blue")]
LEADTAG = dict(red=("#FBE1E1", "#A3102F"), amber=("#FFF2C2", "#8A5300"), org=("#FFE6D3", "#98400B"), blue=("#E3EEFC", "#1F4F9C"))

def IMG(key, mode, w, extra=""):
    if mode == "raw":
        return f'<img src="{{img_{key}_url}}" width="{w}" alt="" style="display:block;border:0;height:auto;{extra}">'
    return f'<img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" data-i="{key}" width="{w}" alt="" style="display:block;border:0;height:auto;{extra}">'

def hl(text):
    # highlight the first {variable}, else the last two words
    if re.search(r"\{\w+\}", text):
        return re.sub(r"(\{\w+\})", "\x01\\1\x02", text, count=1)
    w = text.split(" ")
    k = 1 if len(w) <= 4 else 2
    if len(w) <= k: return "\x01" + text + "\x02"
    return " ".join(w[:-k]) + " \x01" + " ".join(w[-k:]) + "\x02"

def email_body(e, mode, im=None):
    f = lambda t: fill(t, mode)
    tn = tint(e)
    F = f'font-family:{FONT}'
    why = f(e["why"] or "You get this email because you have a VelBEE account.")
    o = []
    A = lambda k: "{" + k + "}" if mode == "raw" else "#"
    o.append(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="background:#FFFFFF"><tr><td align="center" style="padding:20px 12px 32px">')
    o.append('<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">')
    # top bar
    o.append(f'<tr><td style="padding:6px 8px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
             f'<td>{IMG("logo", mode, 120)}</td>'
             f'<td align="right" style="{F};font-size:14px;font-weight:500"><a href="{A("app_url")}" style="color:{INK};text-decoration:none">Open VelBEE&nbsp;&rarr;</a></td></tr></table></td></tr>')
    # hero
    h = esc_h = fill(hl(e["h"]), mode).replace("\x01", f'<span style="color:{BURG}">').replace("\x02", "</span>")
    o.append(f'<tr><td bgcolor="{tn}" class="em-hero" style="background:{tn};border-radius:28px;padding:44px 40px 40px;{F}">')
    if e["chip"]:
        c = TAGC[e["chip"][1]]
        o.append(f'<p style="margin:0 0 18px"><span style="display:inline-block;padding:5px 14px;border-radius:999px;background:#FFFFFF;color:{c};font:500 14px/20px {FONT}">{f(e["chip"][0])}</span></p>')
    o.append(f'<h1 class="em-h" style="margin:0;font:500 38px/1.1 {FONT};letter-spacing:-0.03em;color:{INK}">{h}</h1>')
    o.append(f'<p style="margin:16px 0 0;font:400 17px/1.55 {FONT};color:#4A3F43">{f(e["p"][0])}</p>')
    if e["btn"]:
        o.append(f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 0"><tr><td bgcolor="{BURG}" style="border-radius:12px;background:{BURG}">'
                 f'<a href="{A("link")}" style="display:inline-block;padding:15px 28px;border-radius:12px;font:500 16px/20px {FONT};color:#FFFFFF;text-decoration:none">{esc(e["btn"])}&nbsp;&rarr;</a></td></tr></table>')
    if e["note"]:
        o.append(f'<p style="margin:16px 0 0;font:400 14px/1.5 {FONT};color:#6B5E63">{f(e["note"])}</p>')
    o.append('</td></tr>')
    # photo
    ph = PHOTO.get(e["n"])
    if ph:
        o.append(f'<tr><td style="padding-top:14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-radius:28px;overflow:hidden;font-size:0;line-height:0">{IMG(ph, mode, 600, "width:100%;border-radius:28px")}</td></tr></table></td></tr>')
    body = []
    for para in e["p"][1:]:
        body.append(f'<p style="margin:0 0 14px;font:400 16px/1.6 {FONT};color:#4A3F43">{f(para)}</p>')
    fg_ = FIG.get(e["n"])
    if fg_:
        body.append(f'<p style="margin:0 0 4px;font:400 14px/1.4 {FONT};color:{MUT}">{esc(fg_[0])}</p><p style="margin:0 0 14px;font:500 52px/1.05 {FONT};letter-spacing:-0.03em;color:{INK}">{f(fg_[1])}</p>')
    if e["n"] in TILES:
        tl = e["rows"]; tcol = [ROSE, MINT, BUTTER, SKY]
        body.append('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 6px">')
        for i in (0, 2):
            body.append('<tr>')
            for j in (i, i+1):
                k, v = tl[j]; pad = "padding:0 6px 12px 0" if j % 2 == 0 else "padding:0 0 12px 6px"
                col = ROSE if j == 3 else tcol[j]
                vc = "#A3102F" if j == 3 else INK
                body.append(f'<td width="50%" valign="top" style="{pad}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="{col}" style="background:{col};border-radius:20px;padding:20px 22px;{F}">'
                            f'<p style="margin:0;font:500 38px/1.1 {FONT};letter-spacing:-0.03em;color:{vc}">{f(v)}</p><p style="margin:6px 0 0;font:400 14px/1.3 {FONT};color:#4A3F43">{esc(k)}</p></td></tr></table></td>')
            body.append('</tr>')
        body.append('</table>')
        body.append(f'<p style="margin:18px 0 10px;font:500 18px/1.3 {FONT};color:{INK}">Needs a reply</p>')
        body.append(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid {LINE};border-radius:20px;border-collapse:separate">')
        for i, (face, nm, sub, src, tg, tc) in enumerate(LEADS):
            bd = "" if i == len(LEADS)-1 else f"border-bottom:1px solid {LINE};"
            if face: av = IMG(face, mode, 40, "border-radius:20px")
            else: av = f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="40" height="40" align="center" bgcolor="{ROSE}" style="width:40px;height:40px;border-radius:20px;background:{ROSE};font:500 14px/40px {FONT};color:{BURG}">MR</td></tr></table>'
            tb, tf = LEADTAG[tc]
            body.append(f'<tr><td width="56" valign="middle" style="padding:12px 0 12px 14px;{bd}">{av}</td>'
                        f'<td valign="middle" style="padding:12px 8px;{bd}{F}"><p style="margin:0;font:500 15px/1.3 {FONT};color:{INK}">{nm}</p><p style="margin:2px 0 0;font:400 13px/1.3 {FONT};color:{MUT}">{sub} &nbsp;{src}</p></td>'
                        f'<td align="right" valign="middle" style="padding:12px 14px 12px 0;{bd}"><span style="display:inline-block;padding:3px 12px;border-radius:999px;background:{tb};color:{tf};font:500 13px/20px {FONT};white-space:nowrap">{tg}</span></td></tr>')
        body.append('</table>')
    elif [r for r in e["rows"] if not (fg_ and r[0] in ("Amount","Amount paid","Refund"))]:
        rws = [r for r in e["rows"] if not (fg_ and r[0] in ("Amount","Amount paid","Refund"))]
        body.append(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{SOFT}" style="background:{SOFT};border:1px solid {LINE};border-radius:20px;border-collapse:separate;margin:0 0 6px"><tr><td style="padding:6px 24px">'
                    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">')
        for i, (k, v) in enumerate(rws):
            bd = "" if i == len(rws)-1 else f"border-bottom:1px solid {LINE};"
            body.append(f'<tr><td style="padding:14px 0;{bd}{F};font-size:15px;color:{MUT}">{esc(k)}</td><td align="right" style="padding:14px 0;{bd}font:500 15px/1.4 {FONT};color:{INK}">{f(v)}</td></tr>')
        body.append('</table></td></tr></table>')
    steps = STEPS.get(e["n"])
    if steps:
        body.append('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 0">')
        for i, (t, d) in enumerate(steps, 1):
            body.append(f'<tr><td width="52" valign="top" style="padding:12px 0"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="40" height="40" align="center" bgcolor="{ROSE}" style="width:40px;height:40px;background:{ROSE};border-radius:20px;font:500 17px/40px {FONT};color:{BURG}">{i}</td></tr></table></td>'
                        f'<td valign="top" style="padding:12px 0"><p style="margin:0;font:500 17px/1.4 {FONT};color:{INK}">{f(t)}</p><p style="margin:2px 0 0;font:400 15px/1.5 {FONT};color:{MUT}">{f(d)}</p></td></tr>')
        body.append('</table>')
    if body:
        o.append(f'<tr><td class="em-pad" style="padding:30px 12px 4px;{F}">{"".join(body)}</td></tr>')
    # footer card
    o.append(f'<tr><td style="padding-top:22px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="{BURG}" class="em-foot" style="background:{BURG};border-radius:28px;padding:30px 36px;{F}">'
             f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle">{IMG("logodark", mode, 104)}</td>'
             f'<td align="right" valign="middle" class="em-mark">{IMG("markdark", mode, 44)}</td></tr></table>'
             f'<p style="margin:18px 0 0;font:400 14px/1.6 {FONT};color:#E9C9D0">{why}</p>'
             f'<p style="margin:14px 0 0;font:500 14px/1.6 {FONT}"><a href="{A("help_url")}" style="color:#FFFFFF;text-decoration:underline">Help</a>&nbsp;&nbsp;&nbsp;&nbsp;'
             f'<a href="{A("settings_url")}" style="color:#FFFFFF;text-decoration:underline">Email settings</a>&nbsp;&nbsp;&nbsp;&nbsp;'
             f'<a href="{A("privacy_url")}" style="color:#FFFFFF;text-decoration:underline">Privacy</a></p>'
             f'<p style="margin:14px 0 0;font:400 13px/1.5 {FONT};color:#C98E9B">VelBEE, made in Hyderabad. velbee.com</p></td></tr></table></td></tr>')
    o.append('</table></td></tr></table>')
    return "".join(o)

def email_doc(e):
    inner = email_body(e, "raw")
    return ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
            f"<title>{esc(e['s'])}</title>\n<!-- Replace the {{img_..._url}} images (host them as PNG or JPG), {{link}}, {{app_url}}, {{help_url}}, {{settings_url}}, {{privacy_url}} and the {{values}} when the email is sent. -->\n"
            "<style>@media (max-width:480px){.em-hero{padding:32px 24px 30px!important}.em-pad{padding:24px 0 0!important}.em-foot{padding:26px 24px!important}.em-h{font-size:30px!important}.em-mark{display:none!important}}</style></head>\n"
            f"<body style=\"margin:0;background:#FFFFFF\"><span style=\"display:none;max-height:0;overflow:hidden\">{esc(e['pre'])}</span>\n{inner}\n</body></html>")

b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
logo_uri = "data:image/svg+xml;base64," + b64(A / "logo" / "velbee-logo-colour.svg")
EM = pathlib.Path(r"C:\Users\kosur\AppData\Local\Temp\claude\s\570354721282\scratchpad\emimg")
IMGS = {k: "data:image/jpeg;base64," + b64(EM / f"{k}.jpg") for k in ["towers","keys","skyline","arch","house","team","face1","face2","woman"]}
IMGS["logo"] = logo_uri
IMGS["logodark"] = "data:image/svg+xml;base64," + b64(A / "logo" / "velbee-logo-on-dark.svg")
IMGS["markdark"] = "data:image/svg+xml;base64," + b64(A / "logo" / "velbee-mark-on-dark.svg")
mark_uri = "data:image/svg+xml;base64," + b64(A / "logo" / "velbee-mark-colour.svg")
font_b64 = b64(A / "fonts" / "VelbeeNeo-Variable.woff2")

rows_html, cards_html, docs = [], [], {}
for e in E:
    rows_html.append(
        f'<tr data-g="{e["g"]}"><td class="num">{e["no"]}</td><td><a href="#{e["id"]}"><b>{esc(e["n"])}</b></a></td>'
        f'<td><span class="tag">{esc(e["g"])}</span></td><td>{esc(e["when"])}</td><td>{esc(e["s"])}</td></tr>')
    cards_html.append(
        f'<article class="pv" id="{e["id"]}" data-g="{e["g"]}"><header><h3>{e["no"]}. {esc(e["n"])}</h3><span class="tag">{esc(e["g"])}</span></header>'
        f'<dl><dt>Subject</dt><dd>{fill(e["s"],"var")}</dd><dt>Preview text</dt><dd>{fill(e["pre"],"var")}</dd><dt>Sent</dt><dd>{esc(e["when"])}</dd></dl>'
        f'<div class="acts"><button class="btn" data-copy="s" data-id="{e["id"]}">Copy subject</button><button class="btn" data-copy="h" data-id="{e["id"]}">Copy HTML</button></div>'
        f'<div class="canvas em">{email_body(e, "var")}</div></article>')
    docs[e["id"]] = dict(s=e["s"], h=email_doc(e))

counts = {g: sum(1 for e in E if e["g"] == g) for g in GROUPS}
chips = '<button class="chip is-on" data-g="all" aria-pressed="true">All emails <span>34</span></button>' + "".join(
    f'<button class="chip" data-g="{g}" aria-pressed="false">{g} <span>{counts[g]}</span></button>' for g in GROUPS)

CSS = f"""
:root{{--paper:oklch(96.3% .006 75);--paper-2:oklch(94.4% .008 75);--paper-3:oklch(90.5% .012 70);--surface:oklch(99.4% .003 80);
--ink:oklch(20% .012 50);--ink-2:oklch(34% .012 55);--muted:oklch(48% .012 60);--edge:oklch(60% .012 65);--night:oklch(20% .012 50);
--brand:#61121F;--brand-100:oklch(95.5% .02 10);--lime:#B0D11C;--lime-ink:oklch(28% .07 130);
--amber-bg:oklch(95% .07 98);--amber-fg:oklch(40% .08 90);--grey-bg:oklch(93.5% .005 70);--grey-fg:oklch(38% .01 60);
--font:"Velbee Neo",Arial,Helvetica,sans-serif;--ease:cubic-bezier(.22,1,.36,1)}}
@font-face{{font-family:"Velbee Neo";src:url(data:font/woff2;base64,{font_b64}) format("woff2");font-weight:100 900;font-style:normal;font-display:swap}}
*{{box-sizing:border-box}}
html,body{{overflow-x:clip}}
body{{margin:0;background:var(--surface);color:var(--ink);font:400 16px/1.55 var(--font)}}
a{{color:inherit}}
:focus-visible{{outline:2px solid var(--brand);outline-offset:2px}}
.wrap{{max-width:1320px;margin:0 auto;padding:0 24px}}
header.top{{padding:36px 0 28px;border-bottom:1px solid var(--paper-3)}}
header.top img{{display:block;height:34px;width:auto;margin-bottom:28px}}
h1{{font:700 clamp(32px,5vw,52px)/1.08 var(--font);margin:0 0 14px;max-width:18ch}}
.lead{{max-width:62ch;color:var(--ink-2);margin:0 0 6px}}
.fine{{max-width:70ch;color:var(--muted);font-size:14px;margin:0}}
.tag{{display:inline-block;border-radius:999px;padding:2px 10px;font:500 13px/20px var(--font);background:var(--grey-bg);color:var(--grey-fg);white-space:nowrap}}
.tag.st{{background:var(--amber-bg);color:var(--amber-fg);margin-bottom:16px}}
.bar{{position:sticky;top:0;z-index:5;background:var(--surface);border-bottom:1px solid var(--paper-3)}}
.bar .wrap{{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;padding-top:12px;padding-bottom:12px}}
.chips,.seg{{display:flex;flex-wrap:wrap;gap:8px}}
.chip,.btn,.seg button{{font:500 15px/1 var(--font);min-height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--edge);background:var(--surface);color:var(--ink);cursor:pointer;transition:background .15s var(--ease),border-color .15s var(--ease)}}
.chip span{{color:var(--muted);margin-left:4px}}
.chip:hover,.btn:hover,.seg button:hover{{background:var(--paper-2)}}
.chip.is-on,.seg button.is-on{{background:var(--brand);border-color:var(--brand);color:#fff}}
.chip.is-on span{{color:#fff}}
.btn{{border-radius:12px}}
.seg{{gap:0;border:1px solid var(--edge);border-radius:999px;overflow:hidden}}
.seg button{{border:0;border-radius:0;min-height:34px}}
.ctl{{display:flex;flex-wrap:wrap;gap:8px 20px;margin-left:auto;align-items:center}}
.ctl label{{color:var(--muted);font-size:14px;margin-right:8px}}
section{{padding:44px 0 8px}}
h2{{font:700 clamp(24px,3vw,32px)/1.2 var(--font);margin:0 0 8px}}
.sub{{color:var(--muted);margin:0 0 20px;max-width:64ch}}
.scroll{{overflow-x:auto;border:1px solid var(--paper-3);border-radius:20px}}
table.list{{width:100%;border-collapse:collapse;font-size:15px}}
.list th{{text-align:left;font-weight:600;padding:12px 16px;background:var(--paper);color:var(--ink-2);white-space:nowrap}}
.list td{{padding:0 16px;height:48px;border-top:1px solid var(--paper-3);white-space:nowrap}}
.list td.num{{color:var(--muted);width:48px}}
.list tr:hover td{{background:var(--paper)}}
.list a{{text-decoration:none}}
.list a:hover{{text-decoration:underline}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,calc(var(--w,600px) + 48px)),1fr));gap:40px 32px;padding:8px 0 64px}}
.pv{{min-width:0;scroll-margin-top:72px}}
.pv header{{display:flex;gap:12px;align-items:center;justify-content:space-between;margin-bottom:10px}}
.pv h3{{font:600 20px/1.3 var(--font);margin:0}}
.pv dl{{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;margin:0 0 12px;font-size:15px}}
.pv dt{{color:var(--muted)}}
.pv dd{{margin:0}}
.acts{{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}}
.canvas{{border:1px solid #EEE6E8;background:#fff;border-radius:20px;overflow:hidden;max-width:var(--w,600px)}}
.canvas img{{max-width:100%}}
.ph{{--w:375px}}
.ph .em-pad{{padding:28px 22px!important}}
.ph .em-h{{font-size:24px!important}}
.hide{{display:none!important}}
dialog{{border:0;border-radius:20px;padding:24px;width:min(720px,92vw);box-shadow:0 20px 60px oklch(20% .012 50 / .3)}}
dialog::backdrop{{background:oklch(20% .012 50 / .5)}}
dialog textarea{{width:100%;height:320px;font:13px/1.4 ui-monospace,Consolas,monospace;border:1px solid var(--edge);border-radius:12px;padding:12px}}
dialog .acts{{margin:12px 0 0;justify-content:flex-end}}
.btn.primary{{background:var(--brand);border-color:var(--brand);color:#fff}}
.toast{{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--night);color:#fff;border-radius:12px;padding:12px 18px;font-size:15px;opacity:0;pointer-events:none;transition:opacity .2s var(--ease)}}
.toast.on{{opacity:1}}
footer.end{{border-top:1px solid var(--paper-3);padding:24px 0 48px;color:var(--muted);font-size:14px}}
@media (prefers-reduced-motion:reduce){{*{{transition:none!important}}}}
@media (max-width:640px){{.bar{{position:static}}.wrap{{padding:0 16px}}.ctl{{margin-left:0}}.pv dl{{grid-template-columns:1fr;gap:0}}.pv dd{{margin-bottom:8px}}}}
"""

JS = r"""
var DOCS=__DOCS__;var IMGS=__IMGS__;
(function(){Array.prototype.slice.call(document.querySelectorAll('img[data-i]')).forEach(function(i){i.src=IMGS[i.dataset.i]})})();
var grid=document.getElementById('grid');
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function toast(t){var x=$('.toast');x.textContent=t;x.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){x.classList.remove('on')},1800)}
$$('.chip').forEach(function(c){c.addEventListener('click',function(){
  var g=c.dataset.g;
  $$('.chip').forEach(function(o){var on=o===c;o.classList.toggle('is-on',on);o.setAttribute('aria-pressed',on)});
  $$('[data-g].pv,tbody tr[data-g]').forEach(function(el){el.classList.toggle('hide',g!=='all'&&el.dataset.g!==g)});
})});
$$('.seg [data-w]').forEach(function(b){b.addEventListener('click',function(){
  $$('.seg [data-w]').forEach(function(o){o.classList.toggle('is-on',o===b)});
  grid.classList.toggle('ph',b.dataset.w==='phone');
})});
$$('.seg [data-v]').forEach(function(b){b.addEventListener('click',function(){
  $$('.seg [data-v]').forEach(function(o){o.classList.toggle('is-on',o===b)});
  var raw=b.dataset.v==='raw';
  $$('.v').forEach(function(s){s.textContent=raw?'{'+s.dataset.k+'}':s.dataset.s});
})});
$$('.em a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault()})});
var dlg=$('dialog'),ta=$('dialog textarea');
function fallback(text){ta.value=text;dlg.showModal();ta.select()}
$$('[data-copy]').forEach(function(b){b.addEventListener('click',function(){
  var d=DOCS[b.dataset.id],text=b.dataset.copy==='s'?d.s:d.h;
  var ok=function(){toast(b.dataset.copy==='s'?'Subject copied':'HTML copied')};
  try{navigator.clipboard.writeText(text).then(ok,function(){fallback(text)})}catch(e){fallback(text)}
})});
$('dialog .close').addEventListener('click',function(){dlg.close()});
$('dialog .sel').addEventListener('click',function(){ta.select();try{document.execCommand('copy');toast('HTML copied')}catch(e){}});
""".replace("__DOCS__", json.dumps(docs, ensure_ascii=False).replace("</", "<\\/")).replace("__IMGS__", json.dumps(IMGS))

PAGE = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>VelBEE email templates</title>
<meta name="claude:search" content="VelBEE email templates: all 34 emails the CRM sends in six groups (sign-in, organisation, billing, data and privacy, demos, daily), with subjects, when each is sent, a designed preview on desktop and phone width, and copyable email HTML. Light page in burgundy and lime.">
<style>{CSS}</style></head>
<body>
<header class="top"><div class="wrap">
<img src="{logo_uri}" alt="VelBEE">
<span class="tag st">Build status: Not built</span>
<h1>Email templates</h1>
<p class="lead">34 emails in six groups: what each one is called, when it is sent, its subject, and how it looks. Words in curly brackets, like {{name}}, are filled in when the email is sent.</p>
<p class="fine">Design only. Nothing is sent from this page. The names, company and amounts are made up. The logo and button links are placeholders until the logo is hosted on velbee.com. Velbee Neo shows in mail apps that load web fonts. Other mail apps show Arial.</p>
</div></header>
<div class="bar"><div class="wrap">
<div class="chips" role="group" aria-label="Show a group">{chips}</div>
<div class="ctl">
<div class="seg" role="group" aria-label="Email width"><button class="is-on" data-w="desk">Desktop</button><button data-w="phone">Phone</button></div>
<div class="seg" role="group" aria-label="Show values"><button class="is-on" data-v="sample">Sample values</button><button data-v="raw">Variables</button></div>
</div></div></div>
<main class="wrap">
<section aria-labelledby="l"><h2 id="l">All emails and subjects</h2><p class="sub">Choose an email name to see its design.</p>
<div class="scroll"><table class="list"><thead><tr><th>No.</th><th>Email</th><th>Group</th><th>When it is sent</th><th>Subject</th></tr></thead><tbody>{"".join(rows_html)}</tbody></table></div></section>
<section aria-labelledby="d"><h2 id="d">The designs</h2><p class="sub">Made in the style of the VelBEE website: a white page, a soft colour block with the headline, photos, product cards and a burgundy footer. Pink is for sign-in and problems, yellow for billing, blue for data and privacy, and green for good news.</p>
<div class="grid" id="grid">{"".join(cards_html)}</div></section>
</main>
<footer class="end"><div class="wrap">Copy HTML gives a table-based email with inline styles. Replace the logo, link and values before sending.</div></footer>
<dialog><p style="margin:0 0 12px;font-weight:600">Copy was blocked. Select this text and copy it.</p><textarea readonly aria-label="Email HTML"></textarea>
<div class="acts"><button class="btn sel">Copy HTML</button><button class="btn primary close">Close</button></div></dialog>
<div class="toast" role="status" aria-live="polite"></div>
<script>{JS}</script>
</body></html>"""

OUT.write_bytes(PAGE.encode("utf-8"))
print("written", OUT, round(len(PAGE) / 1024), "KB; emails", len(E), counts)
print({k: v for k, v in H.items()})
