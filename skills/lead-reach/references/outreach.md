# Outreach

You draft; the user sends. Save drafts to `leads/outreach/<lead_id>.md` with the channel, the
message, and the one fact it is based on (with its source link) so the user can check it.

## The 3-line rule

1. **Their fact**: something true and specific you observed ("Your site doesn't open on a
   phone", "You have 340 Google reviews but no online booking", "You asked on r/<city> for a web designer").
2. **One fix + proof**: what you would do and one result or example ("We built <similar
   business>'s site with online booking; here is a 1-page mock-up for you: <link>").
3. **Low-friction ask**: "Want me to send the mock-up?" / "Worth a 10-minute call this week?"

Under 90 words. No "I hope this finds you well", no buzzwords, no fake urgency, no fake praise.

## By channel

| Channel | Rules |
|---|---|
| Reddit reply / DM | Read the sub's rules first: many ban self-promotion. Answer the question helpfully in the thread first; offer a DM only if the poster asked for recommendations. Never mass-DM |
| X reply | One helpful public reply, then DM only if they invite it |
| Email (business address from their site) | Honest subject (no "Re:" tricks), real sender name and business address, one-line opt-out ("Reply 'no' and I won't email again") |
| WhatsApp / phone | Only to the published business number, business hours, one message; many countries treat unsolicited WhatsApp as spam, so prefer a call or email |
| LinkedIn | Connection note ≤ 300 chars with the fact + ask |
| Walk-in | Print the audit + mock-up; the best close rate for local businesses |

## Follow-up cadence

Day 0 first touch → Day 3 short bump with one new piece of value (the mock-up or a 5-point audit)
→ Day 10 last note ("closing the loop"). Then stop. Set `next_action_date` each time. A "no" or
no reply after 3 touches → `lost`; "stop" → `do-not-contact`.

## Compliance (remind the user, do not give legal advice)

- **US (CAN-SPAM)**: truthful headers and subject, physical address, working opt-out honoured within 10 days.
- **EU/UK (GDPR, PECR)**: B2B email to a corporate address is generally allowed under legitimate
  interest with an opt-out; sole traders are treated like individuals and need more care.
- **India (DPDP Act 2023, TRAI rules)**: use published business contacts, state who you are,
  honour opt-outs; avoid unsolicited commercial SMS/calls to numbers on the DND registry.
- **Canada (CASL)**: stricter; implied consent only for published business addresses relevant to their role.
- Everywhere: honour do-not-contact forever, and do not buy or scrape personal email lists.

## Templates

**No website (local)**
> Hi <name>, I searched "<category> in <area>" and couldn't find a website for <business>, even
> though you have <N> great reviews. Patients/customers who search online end up at <nearby
> competitor>. I made a quick 1-page draft of what yours could look like, with <booking/menu>.
> Want me to send it over? – <user>, <agency>

**Weak site**
> Hi <name>, I opened <business>'s site on my phone and the <menu/booking/contact> is hard to reach
> (no mobile layout, and it shows "Not secure"). We fix exactly this for <category>s, usually in
> 2–3 weeks. Happy to send a free 5-point audit. Interested?

**Intent post reply (public, helpful first)**
> For a <clinic/restaurant> site the must-haves are: online booking, click-to-call, Google Maps,
> and fast mobile pages. Budget-wise, <range> is typical for <scope>. Happy to share examples if useful.

**Hiring post**
> Saw you're hiring a <role>. If the need is a defined project (a redesign or a new booking flow),
> a fixed-scope build might be faster and cheaper than a hire: <similar work>. Open to a quick chat?
