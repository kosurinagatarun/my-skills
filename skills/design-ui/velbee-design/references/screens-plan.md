# VelBEE workspace: every page, screen and component

Web only, responsive (works on a phone browser). The mobile app comes later.

**Every page below is now designed and clickable in [prototype.html](prototype.html)** (216 pages with their pop-ups, sample data only). Open a page by its name after `#`, for example `prototype.html#bookings`. The full list of names is in "Page names in the prototype" below; the tables that follow give the plan by area.

Every workspace page has the side menu (open with labels, or closed to icons), the top bar with search and notifications, and calm motion. Cards on the pipeline board can be dragged with a mouse.

Also designed: the organisation owner console, the VelBEE platform admin console, and the buyer, partner and public pages.

Not designed yet: dark mode, a map view of all projects and the mobile app. The VelBEE website has its own project.

This list is the design plan. It follows the modules in `docs/modules`. If a module changes, change this list.

## 1. Sign in and account

| Page | What it has | Status |
| --- | --- | --- |
| Sign in | Email, password, keep me signed in, forgot password | Prototype |
| Forgot password, reset password | Email field; new password | Prototype |
| Accept invite | Name, set password | Prototype |
| Create workspace | Company name, builder or broker, first project | Prototype |
| Switch workspace | List of workspaces | Prototype |
| My profile | Name, photo, phone, password, notification choices | Prototype |
| Signed out, no access, not found | Dead-end states | Prototype |

No OTP, MFA or 2-step screens (owner decision).

## 2. Home

| Page | What it has | Status |
| --- | --- | --- |
| Dashboard | Number cards, sales goal, bookings by month, team target, best time to call, unit status, due now | Prototype |
| Builder dashboard | Projects, inventory, bookings, channel partners | Prototype |
| Broker dashboard | Listings, enquiries, deals, builders worked with | Prototype |
| Quick search (Ctrl K) | Leads, units, people, actions | Prototype |
| Notifications panel | Unread, all, mark read | Prototype |
| Get started checklist | Setup steps with progress | Prototype |

## 3. Leads

| Page | What it has | Status |
| --- | --- | --- |
| Leads list | Search, filters, saved views, bulk actions, table, page numbers | Prototype |
| Lead page | Facts, stage, score, activity, notes, files, payments, next step, units they like | Prototype |
| New lead, edit lead | Modal form | Prototype |
| Import leads | Upload, match columns, review, result | Prototype |
| Export leads | Choose columns, download | Prototype |
| Duplicates | Possible duplicates, merge | Prototype |
| Lead drawer | Quick look without leaving the list | Prototype |
| Delete lead | Confirm modal | Prototype |
| Assignment rules | Round-robin, by project, by source | Prototype |
| Scoring rules | What adds and removes points | Prototype |
| Alerts | No reply, overdue follow-up | Prototype |

## 4. Contacts and organisations

| Page | What it has | Status |
| --- | --- | --- |
| Contacts list, contact page | People linked to leads and deals | Prototype |
| Organisations list, organisation page | Companies and their people | Prototype |

## 5. Pipeline, tasks and calendar

| Page | What it has | Status |
| --- | --- | --- |
| Pipeline board | Stage columns, deal cards | Prototype |
| Pipeline list | Same deals as a table | Prototype |
| Tasks | My tasks, team tasks, due, done | Prototype |
| Calendar | Month, week, day | Prototype |
| Pipeline settings | Stages, order, colours | Prototype |

## 6. Site visits

| Page | What it has | Status |
| --- | --- | --- |
| Site visits, week | Week grid, today list | Prototype |
| Site visits, list | Table with status | Prototype |
| Book a visit | Date, time slot, who, WhatsApp confirmation | Prototype |
| Check in and outcome | Liked it, wants another unit, not interested, note | Prototype |
| Reschedule, cancel | Confirm modal | Prototype |

## 7. Real estate: projects and inventory

| Page | What it has | Status |
| --- | --- | --- |
| Projects list | Project cards | Prototype |
| Project page | Photos, towers, price list, documents, RERA details | Prototype |
| Inventory grid | Tower, floors, units by status, unit panel | Prototype |
| Inventory list | Units as a table with filters | Prototype |
| Unit page | Type, size, price, plan, history | Prototype |
| Hold, release, book a unit | Buttons and confirm | Prototype |
| Booking | Buyer, unit, price, booking form | Prototype |
| Payment plan | Steps, due dates, paid, due | Prototype |
| Cost sheet, quotation | Page and PDF | Prototype |
| Price list | Edit prices, share link | Prototype |
| Documents | Brochures, plans, agreements | Prototype |

## 8. Builders, brokers and channel partners

| Page | What it has | Status |
| --- | --- | --- |
| Channel partners list, partner page | Partner details, leads brought, deals | Prototype |
| Invite a partner | Modal | Prototype |
| Network | Builders and brokers you work with, requests | Prototype |
| Shared listings | What a builder shares with brokers | Prototype |

VelBEE does not calculate or pay commission (owner decision). No commission calculator.

## 9. Inbox and messaging

| Page | What it has | Status |
| --- | --- | --- |
| Shared inbox | Folders, list, thread, buyer panel | Prototype |
| Conversation | Messages, events, call card, suggested reply, reply box | Prototype |
| Templates | WhatsApp templates list, preview, status | Prototype |
| Quick replies | Saved answers | Prototype |
| Broadcasts | Audience, template, schedule, results | Prototype |
| Sequences | Steps over days | Prototype |
| Chatbots | Flow and answers | Prototype |
| Channel settings | WhatsApp, Instagram, SMS numbers and status | Prototype |

No email mailbox inside the CRM (owner decision).

## 10. Calls

| Page | What it has | Status |
| --- | --- | --- |
| Live call bar | Name, timer, mute, note, end | Prototype |
| Call log | All calls, missed, recordings | Prototype |
| Call page | Recording player, notes, outcome | Prototype |
| Phone numbers | Numbers and who answers | Prototype |
| AI voice agents | Script, consent, DND check, calling hours, AI disclosure, call review | Prototype |

## 11. AI

| Page | What it has | Status |
| --- | --- | --- |
| Suggested reply | Dashed box, "not sent", Use this | Prototype |
| AI chat agent settings | Tone, what it may answer, hand-off rules | Prototype |
| AI activity log | What AI suggested or did | Prototype |
| AI on and off | Switch per workspace | Prototype |

Every screen must work with AI switched off.

## 12. Automation

| Page | What it has | Status |
| --- | --- | --- |
| Automations list | Rules, on or off, last run | Prototype |
| Rule builder | When, then steps | Prototype |
| Run history | What ran, what failed | Prototype |

## 13. Lead capture and connectors

| Page | What it has | Status |
| --- | --- | --- |
| Connectors | Cards with Connected, Ready to connect, Needs attention | Prototype |
| Connector setup | Steps, keys, test | Prototype |
| Enquiry forms | Form builder, link, embed | Prototype |
| Custom domain | Add and check a domain | Prototype |

Say "ready to connect" until a connector has carried real traffic.

## 14. Reports and marketing

| Page | What it has | Status |
| --- | --- | --- |
| Reports home | Funnel, trend, sources, team, units | Prototype |
| Source report, team report, project report | One table and one chart each | Prototype |
| Campaigns | Spend, leads, cost per lead | Prototype |
| Export | Download a report | Prototype |

## 15. Buyer room

| Page | What it has | Status |
| --- | --- | --- |
| Buyer room | Shared page for one buyer: units, documents, payments | Prototype |
| Matching | Units that fit a buyer | Prototype |

## 16. Team and company

| Page | What it has | Status |
| --- | --- | --- |
| Team | People, invite, status | Prototype |
| Roles | What each role can do | Prototype |
| Teams | Groups and managers | Prototype |
| Team chat | Channels and direct messages | Prototype |
| HR, expenses, support | Leave, expenses, tickets | Prototype |

## 17. Settings

| Page | What it has | Status |
| --- | --- | --- |
| Company profile | Name, logo, address | Prototype |
| Plan and usage | Plan, usage bars | Prototype |
| Billing | Invoices, payment method, change plan | Prototype |
| Notification settings | What to be told and where | Prototype |
| Privacy and consent | Consent records, data requests | Prototype |
| Audit log | Who did what | Prototype |
| Custom fields, labels | Add fields and labels | Prototype |
| Help | Questions and answers | Prototype |

## Outside the workspace

Designed in the prototype: the organisation owner console (`#con-overview`), the VelBEE platform admin (`#adm-overview`), the buyer, partner and public pages (`#public-pages`) and store and payments in chat (`#store`). Not part of this prototype: the VelBEE website and the mobile app (later).

## Components

All of these exist in the kit today.

**Buttons:** primary, outline, plain, lime, delete, loading, large, full width, icon button, button group, filter chip, removable chip.

**Form fields:** text, phone with +91, money with ₹, password with Show, copy link, dropdown, date field, calendar, time slots, text area, search, file drop, file input, labels input, slider, number stepper, choice cards, checkbox, radio, switch, search-and-pick a person, help text, error text, disabled field.

**Navigation:** side rail, wide menu, bottom bar for phones, page header, tabs, segment switch, pills, settings side list, breadcrumbs, page numbers, steps, accordion, filters in use, banners.

**Tags and people:** stage tags, status tags, heat tags, provider chips (14 providers, 3 sizes), counts, avatars, avatar stack, person, tooltip.

**Tables:** toolbar, bulk action bar, sortable header, pinned first column, row selection, totals row, expanded row, roles table, import matching, page footer, small table inside a card, share bar.

**Cards and charts:** card, burgundy card, lime card, tinted area, number card, goal gauge, bar chart, unit status blocks, heat map, lead funnel, trend line, donut, lead score ring, team ranking, plan usage, chart legend.

**Lists:** activity feed, files with upload progress, notifications, setup checklist, notes, due-now list, facts list, timeline.

**Real estate:** tower unit grid, unit panel, project card, photo slot, payment plan, week of site visits.

**Messages and calls:** conversation row, message bubbles, event line, call card, live call bar, recording player, suggested reply, reply box, WhatsApp template preview, automation rule.

**Overlays:** form modal, confirm modal, drawer, row menu, filter popover, quick search, toast, alert.

**States:** empty, loading, error, no access, not found, signed out.

**Layouts:** app shell with rail, card grid, main plus side, side list plus main, three columns, inbox panes, board, sign-in split.

## Page names in the prototype

- **Sign-in, buyer, partner and public pages (25):** signin, signup, signin-states, confirm-email, forgot, reset, invite, newworkspace, workspaces, signedout, public-pages, consent-gate, privacy-request, unsubscribe, legal, room, roombook, visitpass, linkexpired, portal, maintenance, suspended, buyerchat, adsite, bookdemo
- **Home (9):** builder, start, notifications, notices, noaccess, notfound, briefing, salescontrol, moduleoff
- **Leads and contacts (13):** lead, contacts, contact, orgs, org, import, duplicates, matching, leadrules, buyerroom, recycle, held, sources
- **Broker workspace (6):** broker, brokerbuilders, brokermatch, brokerlistings, brokerbuyers, brokerreport
- **Pipeline and tasks (4):** deals, tasks, calendar, stages
- **Site visits (4):** visitlist, checkin, visitsettings, calsync
- **Inventory and bookings (14):** unitlist, unit, parking, projects, project, bookings, booking, listingsync, newbooking, costsheet, quotation, receipt, pricelist, documents
- **Inbox and messaging (14):** templates, template, replies, broadcasts, broadcast, sequences, chatbots, chatbot, broadcastresult, sequence, inboxsettings, repmessages, channels, webchat
- **Calls and AI voice (10):** repcalls, repvoice, callrules, calls, call, numbers, phoneline, callcampaigns, voice, voiceagent
- **Partners and network (8):** partners, partner, network, listings, partnerset, claims, regs, netstock
- **Automation and AI (8):** automations, rule, runs, agents, agent, knowledge, aisettings, ailog
- **Reports (6):** repsource, repteam, repproject, campaigns, saved, repask
- **Team, HR, support, store (13):** more, chat, leave, expenses, support, chatset, hr, employee, orgchart, ticket, velbeehelp, store, order
- **Settings (19):** profile, setup, team, teams, roles, connectors, connector, forms, domain, plan, billing, notify, privacy, audit, fields, people, modules, webhooks, events
- **Settings and other (8):** dashboard, inbox, leads, pipeline, inventory, visits, reports, help
- **Organisation owner console (19):** con-signin, con-consent, con-transfer, con-overview, con-workspaces, con-people, con-modules, con-billing, con-usage, con-access-log, con-security, con-data, con-privacy, con-support-access, con-integrations, con-domains, con-branding, con-notifications, con-support
- **VelBEE platform admin (36):** adm-signin, adm-overview, adm-tenants, adm-tenant, adm-users, adm-support, adm-viewas, adm-health, adm-requests, adm-approvals, adm-queues, adm-plans, adm-modules, adm-billing, adm-tax, adm-reports, adm-website, adm-page, adm-media, adm-shared, adm-legal, adm-sales, adm-saleslead, adm-demos, adm-announce, adm-email, adm-push, adm-brand, adm-settings, adm-security, adm-ops, adm-incidents, adm-backups, adm-control, adm-staff, adm-audit

## How the prototype is built

Page parts live in `source/proto/` (`a-in`, `a-out`, `b`, `c`, `d`, `e`, and `g-ai`, `g-work`, `g-console`, `g-admin`, `g-public`). Each area has its own script beside the pages: `crm.js`, `estate.js`, `messaging.js`, `agents.js`, `ai.js`, `work.js`, `connect.js`, `editors.js`, `settings.js`, `console.js`, `admin.js`, `public.js`. `python source/assemble.py .` joins the parts into `prototype.html` and adds the menu of each area. Give every new element an id that no other page uses: a repeated id silently breaks a page.

## Components still to make

Dark mode; a map view of all projects; rich text editor for notes and templates; chat bot flow canvas; image gallery; comparison of units; onboarding tour.

## To confirm before building

These are filled with sample values or assumptions in the prototype. The module documents do not settle them.

- Add-on prices, AI credit allowances, storage and partner limits, trial, grace and read-only days.
- Calling: what makes a call "held", which providers allow click to call, and the fields each provider asks for.
- AI calling hours (9 am to 9 pm) and the TRAI check: a lawyer must confirm both.
- Invite link 7 days, email confirmation link 24 hours.
- Legal wording, company and grievance officer details, sub-processor list.
- Module 36 asks for Live, Partly and Planned connector labels. The prototype keeps Connected, Ready to connect and Needs attention, as the standing rules say.
- "Booked" is kept as a unit status beside "Reserved"; the unit status list in the documents does not have it.

## Added 2026-12-14

- `#brokerconnect` (workspace): a broker asks a builder for access or accepts an invitation.
- `#adm-usage` (admin): usage across the whole platform.
- `#adm-plan` (admin): plan editor with modules, AI credits, add-on prices and limits.
- Screens are published as three links: workspace, console (`con-` pages) and admin (`adm-` pages).
