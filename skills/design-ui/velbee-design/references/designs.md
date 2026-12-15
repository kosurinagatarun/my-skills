# All VelBEE designs

Every approved design, how to open it and where its source lives. Read this first when the job is "make a page like the one we have". The brand rules are in `SKILL.md`; class names are in `components.md`.

## The six designs and their live links

| Design | Live link | File in this skill | Source in the VelBEE docs |
| --- | --- | --- | --- |
| Workspace (builder and broker teams) | https://claude.ai/artifact/MqK8KREofmsFsuqwfLuRbG | `assets/workspace.html`, `assets/prototype.html#name` | `docs/modules/02-design-system/ui-kit/` |
| Console (company owner) | https://claude.ai/artifact/CEfYkENmvMtTAurDiiAksN | `assets/console.html`, `assets/console.js` | same |
| Admin (VelBEE staff) | https://claude.ai/artifact/PojURZ1xnHXAeUw4TXVPYF | `assets/admin.html`, `assets/admin.js` | same |
| Website | https://claude.ai/artifact/5G7hsyB9sJUF2mwBJpK5NZ | `assets/website/*.html` (47 pages), `site.css`, `site.js` | `design/website/v2/site/` |
| Mobile app (design only) | https://claude.ai/artifact/XfC2AfToYdBmncCzrc9Cnk | `assets/mobile/index.html` and `s-*.js` | `docs/modules/02-design-system/ui-kit/mobile/` |
| Emails (34) | https://claude.ai/artifact/7MSZUwCw31SpNtjWoR649z | `assets/email/`, `references/email.md` | `docs/modules/02-design-system/emails/` |

They are separate links and are never mixed. The look differs by surface: **app surfaces** (Workspace, Console, Admin, Mobile) use the dark side rail and the kit; **Website and Emails** use the marketing look (white page, soft pink, yellow, blue and green blocks, photos, product cards, burgundy highlighted words and footer).

## How to open a page

- Workspace, Console, Admin and public pages are one clickable prototype: `assets/prototype.html#pagename` (216 pages). Console pages use `#con-...`, Admin pages `#adm-...`.
- Mobile: `assets/mobile/index.html#screenid` (168 screens, light and dark).
- Website: open the `.html` file.
- Emails: `assets/email/templates/*.html` (samples) and the full set in the docs repo.
- `references/screens-plan.md` is the full design plan by area (what every page has).

### Workspace, console, admin and public page names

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


## Mobile app screens (168)

- **Sell (24):** lead, tasks, calendar, visits, visitlist, checkin, visitsettings, calsync, pipeline, deals, stages, contacts, contact, orgs, org, import, duplicates, matching, buyerroom, leadrules, sources, recycle, held, leads
- **Parts (2):** parts, popups
- **Grow (3):** automations, rule, runs
- **Team tools (9):** store, order, leave, expenses, support, ticket, hr, employee, orgchart
- **Settings (19):** setup, team, teams, people, roles, connectors, connector, forms, domain, plan, billing, notify, privacy, audit, fields, modules, moduleoff, webhooks, events
- **Start (15):** today, more, search, notifications, notices, noaccess, notfound, start, help, velbeehelp, briefing, todayplan, speak, scan, qrcheckin
- **Account (13):** welcome, signin, signup, confirm-email, forgot, reset, invite, newworkspace, workspaces, signedout, suspended, maintenance, profile
- **App (7):** lock, permissions, offlinequeue, update, deleteaccount, diagnostics, appsettings
- **Home and reports (9):** dashboard, builder, reports, repsource, repteam, repproject, campaigns, saved, repask
- **Stock (16):** salescontrol, inventory, unitlist, unit, parking, projects, project, bookings, booking, newbooking, costsheet, quotation, receipt, pricelist, documents, listingsync
- **Broker (7):** broker, brokerbuilders, brokermatch, brokerlistings, brokerbuyers, brokerreport, brokerconnect
- **Partners (8):** partners, partner, network, listings, partnerset, claims, regs, netstock
- **Talk (19):** inbox, thread, templates, template, replies, broadcasts, broadcast, broadcastresult, sequences, sequence, chatbots, chatbot, inboxsettings, repmessages, channels, webchat, chat, chatroom, chatset
- **Calls (10):** calls, call, incoming, incall, numbers, phoneline, callcampaigns, repcalls, repvoice, callrules
- **AI (7):** voice, voiceagent, agents, agent, knowledge, aisettings, ailog

Phone-only: fingerprint unlock, QR check-in, speak an update, scan a card, offline queue, forced update, account deletion.

## Website pages (47)

- `404.html` Page not found
- `about.html` About
- `ads.html` Book a demo of the real estate CRM
- `app.html` App tour
- `changelog.html` Changelog
- `contact.html` Book a demo
- `data-deletion.html` Data deletion
- `index.html` VelBEE: the agentic CRM for real estate
- `integrations.html` Integrations
- `legal-data-processing.html` Data processing terms (draft)
- `legal-subprocessors.html` Sub-processors (draft)
- `legal.html` Legal documents
- `pricing.html` Pricing
- `privacy-request.html` Privacy request
- `privacy.html` Privacy Policy
- `product-ai.html` AI help
- `product-assignment.html` Assignment and lead score
- `product-automation.html` Automation
- `product-calls.html` Calls and telephony
- `product-custom-domain.html` Custom domain
- `product-inbox.html` Team inbox
- `product-lead-capture.html` Lead capture and Connect
- `product-marketing.html` Marketing and analytics
- `product-mobile.html` Mobile app
- `product-network.html` Company network
- `product-pipeline.html` Pipeline and follow-ups
- `product-real-estate.html` Real estate toolkit
- `product-security.html` Security and privacy
- `product-site-visits.html` Site visits and calendar
- `product-team-tools.html` Team tools
- `product-voice-agents.html` AI voice calls
- `product.html` Product
- `resources-api.html` API reference
- `resources-guides-connect-whatsapp.html` Connect WhatsApp
- `resources-guides-connect-your-website.html` Connect your website
- `resources-guides-outbound-webhooks.html` Webhooks
- `resources-guides-property-portals.html` Property portals
- `resources-guides-wordpress-plugin.html` Install the WordPress plugin
- `resources-guides-zapier-make-n8n.html` Zapier, Make and n8n
- `resources-portal-integration.html` Send leads from a property portal to VelBEE
- `resources-whats-new.html` What&#x27;s new and what&#x27;s next
- `resources.html` Resources
- `solutions-brokers-agencies.html` Brokers and agencies
- `solutions-builders-developers.html` Builders and developers
- `solutions-channel-partners.html` Channel partners
- `solutions.html` Solutions
- `terms.html` Terms of Service

## Emails (34)

Sign-in 9, Organisation 2, Billing 13, Data and privacy 6, Website and demos 2, Daily 2. Full list with subjects: `assets/email/README.md`.

## Not designed yet

Dark mode for the web workspace, a map view of all projects, and the remaining emails (support ticket replies, scheduled reports). Real project photos and the GST wording are still waiting for the owner.
