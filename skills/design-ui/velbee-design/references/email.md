# VelBEE emails

The approved email look (founder approved the direction on 2026-12-15). It copies the **website** look, not the app look: white page, soft colour block, photos, product cards, burgundy footer. Never the dark app shell.

Source of truth: `docs/modules/02-design-system/emails/` in the VelBEE docs (34 emails, `README.md` lists them with subjects). A copy of the build script, images and four sample templates is in `assets/email/`. Rebuild with `python assets/email/source/build_emails.py` (change its folder paths first).

## Layout of one email (600px wide, white page)

1. **Top bar.** Colour logo left (`logo`), "Open VelBEE" link right.
2. **Hero block.** One soft colour block, radius 28, padding 44/40. Inside: a white tag pill (status word), the headline, one sentence, the one burgundy button, a small note. No gradients.
3. **Photo** (only where it helps: welcome, invites, plan, demo): a website photo, full width, radius 28.
4. **Body.** Extra sentences, then at most one of: big figure (52px, weight 500) for money; rows card (soft `#F9F5F5`, border `#EEE6E8`, radius 20); four number tiles; numbered steps in pink circles; the lead list with faces and tags (daily digest).
5. **Footer card.** Burgundy, radius 28: logo on dark and bee mark, why you got this email, Help, Email settings, Privacy, "VelBEE, made in Hyderabad".

## Colour of the hero block

| Block | Hex | Use |
| --- | --- | --- |
| Pink | `#FBE4EA` | Sign-in, organisation, and every problem (locked, failed, overdue, read only, deletion) |
| Yellow | `#FFF2C2` | Billing |
| Blue | `#E3EEFC` | Data and privacy |
| Green | `#EEF9D3` | Good news (paid, refund, export ready, demo, welcome, daily digest) |

Burgundy `#61121F` is for the button, the highlighted headline words and the footer. Lime appears only in the logo. Tag text colours: red `#A3102F`, amber `#8A5300`, green `#233000`, blue `#1F4F9C`, grey `#4A4044`.

## Type

Velbee Neo, with `Arial,Helvetica,sans-serif` after it. Headline 38px weight 500, letter-spacing -0.03em, height 1.1; burgundy on the first `{variable}` or on the last one or two words. Body 16px/1.6 weight 400, colour `#4A3F43`; muted `#6F6367`; ink `#1C1014`. Button 16px weight 500, radius 12, 15px by 28px padding, ends with an arrow.

## Email-safe rules

- Tables only, inline styles, `bgcolor` beside every background colour, `role="presentation"`, hidden preview text at the top, one `@media (max-width:480px)` rule for padding and headline size.
- Images are hosted PNG or JPG, never SVG (Gmail and Outlook do not show it). In the templates every image and link is a placeholder: `{img_logo_url}`, `{img_keys_url}`, `{link}`, `{app_url}`, `{help_url}`, `{settings_url}`, `{privacy_url}`. Values use `{name}`, `{company}`, `{amount}` and so on.
- Round corners may show square in Outlook. Say so, do not fake it.
- Photos come from the website (`towers, keys, skyline, arch, house, team`), faces from `face1, face2, woman`. Real project photos are still needed.

## Words

Plain and short. One verb button ("Pay invoice", "Reset password"). Say what happens next and what to do if it was not the reader. No emoji, no capitals for emphasis. Sign-in is email and password only: never an OTP or code email. No commission emails.

## Before you hand over

1. Hero colour matches the table; one burgundy button; no gradient, no lime except in the logo.
2. Subject, preview text and "when it is sent" written for every email.
3. Look at it at 600px and 375px; no sideways scroll.
4. Say plainly: not tested in Gmail, Outlook or Apple Mail unless it was; images and links are placeholders.
