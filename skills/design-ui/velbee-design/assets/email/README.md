# Email templates

Status: **Not built.** This folder is the design and the ready-to-fill HTML for the 34 emails VelBEE sends. Nothing is sent yet.

Open [preview.html](preview.html) in a browser to see every email on desktop and phone width, with the subject, the preview text and a Copy HTML button. The live preview link is in [docs/LINKS.md](../../../LINKS.md).

## The 34 emails

| No. | Email | Group | When it is sent | Subject |
| --- | --- | --- | --- | --- |
| 1 | [Verify your email](templates/01-verify-your-email.html) | Sign-in | Right after sign-up | Confirm your email for VelBEE |
| 2 | [Welcome](templates/02-welcome.html) | Sign-in | After the email is confirmed | Welcome to VelBEE, {name} |
| 3 | [Invite to a workspace](templates/03-invite-to-a-workspace.html) | Sign-in | When an admin invites a person | You are invited to {company} |
| 4 | [Invite an organisation admin](templates/04-invite-an-organisation-admin.html) | Sign-in | When an owner adds an admin | {by} made you an admin of {company} |
| 5 | [Invite VelBEE staff](templates/05-invite-velbee-staff.html) | Sign-in | When platform staff are added | Your VelBEE staff account |
| 6 | [Reset password](templates/06-reset-password.html) | Sign-in | When someone asks to reset | Reset your password |
| 7 | [Password changed](templates/07-password-changed.html) | Sign-in | After a password change | Your password was changed |
| 8 | [Confirm a new email](templates/08-confirm-a-new-email.html) | Sign-in | When someone changes their email | Confirm your new email |
| 9 | [Too many sign-in tries](templates/09-too-many-sign-in-tries.html) | Sign-in | After several wrong passwords | Your account is locked for 15 minutes |
| 10 | [Ownership transfer request](templates/10-ownership-transfer-request.html) | Organisation | When an owner offers ownership | Will you own {company}? |
| 11 | [Support access given](templates/11-support-access-given.html) | Organisation | When an owner allows support to look in | VelBEE can view {company} for a short time |
| 12 | [Trial ending](templates/12-trial-ending.html) | Billing | A few days before the trial ends | Your trial ends on {date} |
| 13 | [Invoice](templates/13-invoice.html) | Billing | When an invoice is made | Invoice {number} from VelBEE |
| 14 | [Payment received](templates/14-payment-received.html) | Billing | After a payment | Receipt for invoice {number} |
| 15 | [Payment failed](templates/15-payment-failed.html) | Billing | When a payment does not go through | Your payment did not go through |
| 16 | [Reminder before the due date](templates/16-reminder-before-the-due-date.html) | Billing | A few days before the due date | Invoice {number} is due on {date} |
| 17 | [Payment overdue](templates/17-payment-overdue.html) | Billing | After the due date | Your payment is overdue |
| 18 | [Account read only](templates/18-account-read-only.html) | Billing | When an overdue account is locked | {company} is now read only |
| 19 | [Plan changed](templates/19-plan-changed.html) | Billing | After a plan change | Your plan changed |
| 20 | [Subscription cancelled](templates/20-subscription-cancelled.html) | Billing | After a cancellation | Your subscription is cancelled |
| 21 | [Refund processed](templates/21-refund-processed.html) | Billing | After a refund | Your refund of {amount} |
| 22 | [Credit note](templates/22-credit-note.html) | Billing | When a credit note is made | Credit note from VelBEE |
| 23 | [AI credits reply](templates/23-ai-credits-reply.html) | Billing | When staff answer a credit request | Your request for more AI credits |
| 24 | [Enterprise request received](templates/24-enterprise-request-received.html) | Billing | After the Enterprise form | We have your Enterprise request |
| 25 | [Export ready](templates/25-export-ready.html) | Data and privacy | When a data export is done | Your export is ready |
| 26 | [Deletion requested](templates/26-deletion-requested.html) | Data and privacy | When a deletion is asked for | A deletion was requested for {company} |
| 27 | [Deletion scheduled](templates/27-deletion-scheduled.html) | Data and privacy | When a deletion is approved | {company} will be deleted on {date} |
| 28 | [Privacy request received](templates/28-privacy-request-received.html) | Data and privacy | After a privacy request | We have your privacy request |
| 29 | [Privacy request answered](templates/29-privacy-request-answered.html) | Data and privacy | When the request is done | Your privacy request is done |
| 30 | [Terms changed](templates/30-terms-changed.html) | Data and privacy | When the terms change | Our terms have changed |
| 31 | [Demo booked](templates/31-demo-booked.html) | Website and demos | After a demo is booked | Your VelBEE demo on {date} |
| 32 | [Demo reminder](templates/32-demo-reminder.html) | Website and demos | The day before the demo | Your demo is tomorrow |
| 33 | [Daily digest](templates/33-daily-digest.html) | Daily | Every morning | Your day in VelBEE |
| 34 | [Domain or certificate problem](templates/34-domain-or-certificate-problem.html) | Daily | When a certificate cannot renew | Check your web address |

Words in curly brackets are filled in when the email is sent.

## Values to fill in

`{address}`, `{amount}`, `{by}`, `{company}`, `{date}`, `{domain}`, `{name}`, `{new_leads}`, `{number}`, `{overdue}`, `{plan}`, `{slug}`, `{tasks}`, `{time}`, `{visits}`

## Images and links to replace

Every file in [templates/](templates/) is one complete email: table layout, inline styles, a phone rule, and the hidden preview text. Before you send:

- Host the files in [images/](images/) as PNG or JPG on velbee.com (Gmail and Outlook do not show SVG). Replace `{img_logo_url}`, `{img_logodark_url}`, `{img_markdark_url}` and the photo tags such as `{img_keys_url}`.
- Replace `{link}` (the button), `{app_url}`, `{help_url}`, `{settings_url}` and `{privacy_url}`.
- Send each email from a template engine that fills the `{values}`.

## Look

Made in the style of the VelBEE website ([velbee-design skill](../../../../.claude/skills/velbee-design/SKILL.md)): white page, soft colour block with the headline, burgundy highlighted words, photos, product cards, rounded burgundy footer. Velbee Neo, with Arial where a mail app cannot load the font.

| Block colour | Used for |
| --- | --- |
| Pink | Sign-in, organisation, and problems (locked, failed, overdue, deletion) |
| Yellow | Billing |
| Blue | Data and privacy |
| Green | Good news (paid, refund, export ready, demo, welcome, daily digest) |

## Rules these emails follow

- Sign-in is email and password only: no code or two-step emails.
- No commission emails. No mailbox inside the CRM.
- Short plain words. Buttons are verbs. Errors say what to do next.
- Names, company, amounts and the sample leads in the preview are made up.

## Still open

- The wording and the list are a plan. The module 24 platform admin screens (Email templates, Email log) decide the final list.
- Emails not yet designed: support ticket replies and scheduled report emails.
- Not tested in Gmail, Outlook or Apple Mail. Round photo corners may show square in Outlook.
- `source/build_emails.py` builds the preview and the templates. It uses folder paths from the founder's PC. Change them before you run it.
