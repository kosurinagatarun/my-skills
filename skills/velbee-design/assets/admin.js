/* VelBEE prototype: the platform admin console, for VelBEE staff. Drawn with the frame in console.js.
   Sample data only. Nothing is saved or sent. */
(function () {
  'use strict';
  var U = window.vbUI, H = window.vbCx; if (!U || !H || !document.getElementById('v-adm-overview')) return;
  var d = document, esc = U.esc, ico = U.ico, say = U.say, $ = U.$, $$ = U.$$, ask = U.ask;
  var btn = H.btn, tag = H.tag, card = H.card, table = H.table, acts = H.acts, money = H.money, rows = H.rows, state = H.state, banner = H.banner, sel = H.sel, sw = H.sw, chk = H.chk, field = H.field, input = H.input, form = H.form, show = H.show, facts = H.facts, kpi = H.kpi;

  var S = {
    keep: {}, role: 'Super admin', ai: 'On', read: {},
    audit: [['13 Dec, 9:30 am', 'Asha', 'Viewed Sunrise Developers, read only', 'Customer asked about a form'], ['12 Dec, 5:12 pm', 'Nikhil', 'Published the Growth plan, version 3', 'New AI credit allowance'], ['11 Dec, 11:02 am', 'Priya M.', 'Suspended Lakeshore Homes', 'Payment 30 days late'], ['10 Dec, 4:40 pm', 'Nikhil', 'Turned on AI calls preview for one company', 'Pilot agreed with the owner']],
    tenants: [
      { n: 'Sunrise Group', owner: 'Anil Varma', plan: 'Growth', st: 'Active', health: 'Healthy', people: 16, ws: ['Sunrise Developers', 'Sunrise Realty Partners'], mrr: 5999, ai: 6200, numbers: 2, storage: 18, partners: 6, domains: 1, type: 'Builder', off: { 'AI chat': false, 'AI calls': false, 'Store and payments': false }, state: 'Telangana', last: 'Today', notes: ['Prefers phone calls after 4 pm. (Asha, 2 Dec)'], addons: { dom: 1, num: 0 }, over: ['Custom domain', 'Outgoing webhooks'] },
      { n: 'Lakeshore Homes', owner: 'Ritu Menon', plan: 'Starter', st: 'Suspended', health: 'At risk', people: 4, ws: ['Lakeshore Homes'], mrr: 1999, ai: 40, numbers: 1, storage: 2, partners: 0, domains: 0, state: 'Karnataka', last: '18 Nov', notes: ['Two reminders sent for the November invoice.'], addons: { dom: 0, num: 0 }, over: [] },
      { n: 'Metro Brokers', type: 'Broker', owner: 'Imran Sheikh', plan: 'Growth', st: 'Read only', health: 'At risk', people: 19, ws: ['Metro Brokers'], mrr: 5999, ai: 9100, numbers: 5, storage: 44, partners: 12, domains: 0, state: 'Karnataka', last: '4 Dec', notes: [], addons: { dom: 0, num: 2 }, over: [] },
      { n: 'Hillcrest Estates', owner: 'Leela Nair', plan: 'Scale', st: 'Active', health: 'Healthy', people: 76, ws: ['Hillcrest Estates', 'Hillcrest Villas'], mrr: 14999, ai: 27500, numbers: 9, storage: 120, partners: 88, domains: 1, state: 'Telangana', last: 'Today', notes: [], addons: { dom: 0, num: 0 }, over: ['AI calls preview'] },
      { n: 'Palm Realty', owner: 'George Paul', plan: 'Starter', st: 'Trial', health: 'Watch', people: 2, ws: ['Palm Realty'], mrr: 0, ai: 12, numbers: 1, storage: 1, partners: 0, domains: 0, state: 'Telangana', last: '8 Dec', notes: [], addons: { dom: 0, num: 0 }, over: [] }
    ],
    ten: null,
    users: [['Anil Varma', 'anil@sunrise.example', 'Sunrise Group', 'Active', 2], ['Ravi Kumar', 'ravi@sunrise.example', 'Sunrise Group', 'Active', 3], ['Ritu Menon', 'ritu@lakeshore.example', 'Lakeshore Homes', 'Active', 0], ['Imran Sheikh', 'imran@metro.example', 'Metro Brokers', 'Active', 1], ['Vikram Das', 'vikram@sunrise.example', 'Sunrise Group', 'Invited', 0], ['Deepa Iyer', 'deepa@sunrise.example', 'Sunrise Group', 'Disabled', 0]],
    grants: [{ t: 'Sunrise Group', why: 'Form not saving', until: 'Today, 4:00 pm', st: 'Active' }, { t: 'Metro Brokers', why: 'Leads stopped after read only', until: '14 Dec, 11:00 am', st: 'Active' }, { t: 'Hillcrest Estates', why: 'Invoice question', until: '6 Dec', st: 'Expired' }], viewing: null, vws: 0,
    reqs: [{ n: 'SR-108', t: 'Sunrise Group', s: 'GSTIN shows on the wrong invoice', st: 'Open', draft: '', m: [['Anil Varma', 'The GSTIN on the November invoice is our old one.']] }, { n: 'SR-106', t: 'Palm Realty', s: 'How do I add a second project', st: 'Waiting', draft: '', m: [['George Paul', 'I cannot find where to add a project.'], ['Asha', 'Open Inventory, then Projects, then Add project.']] }],
    mods: [['CRM core', 'available', true, true], ['Lead capture', 'available', true, true], ['Real estate pack', 'available', true, true], ['Team chat', 'available', true, true], ['Shared inbox', 'available', true, true], ['HR', 'available', false, true], ['AI chat', 'preview', false, true], ['AI calls', 'preview', false, false], ['Store and payments', 'preview', false, true], ['Custom domain', 'available', false, true], ['Outgoing webhooks', 'available', false, false], ['Old SMS inbox', 'retired', false, false]].map(function (m) { return { n: m[0], st: m[1], def: m[2], enf: m[3] }; }),
    providers: [['WhatsApp Cloud API', 'available'], ['Meta lead ads', 'available'], ['99acres', 'partner_required'], ['MagicBricks', 'partner_required'], ['Housing', 'unavailable']].map(function (p) { return { n: p[0], st: p[1] }; }),
    subs: [['Sunrise Group', 'Growth', 'Monthly', 'Active', '1 Jan'], ['Lakeshore Homes', 'Starter', 'Monthly', 'Past due', '2 Dec'], ['Metro Brokers', 'Growth', 'Monthly', 'Read only', '1 Nov'], ['Hillcrest Estates', 'Scale', 'Yearly', 'Active', '14 Jun'], ['Palm Realty', 'Starter', 'Monthly', 'Trial', '22 Dec']],
    invs: [
      { no: 'VB-2026-000415', t: 'Hillcrest Estates', date: '5 Dec 2026', month: 'December', due: '12 Dec 2026', base: 149990, st: 'Paid' },
      { no: 'VB-2026-000414', t: 'Metro Brokers', date: '2 Dec 2026', month: 'December', due: '9 Dec 2026', base: 7597, st: 'Past due' },
      { no: 'VB-2026-000413', t: 'Lakeshore Homes', date: '2 Dec 2026', month: 'December', due: '9 Dec 2026', base: 1999, st: 'Past due' },
      { no: 'VB-2026-000412', t: 'Sunrise Group', date: '2 Dec 2026', month: 'December', due: '9 Dec 2026', base: 5999, st: 'Paid' },
      { no: 'VB-2026-000371', t: 'Sunrise Group', date: '2 Nov 2026', month: 'November', due: '9 Nov 2026', base: 5999, st: 'Paid' },
      { no: 'VB-2026-000370', t: 'Metro Brokers', date: '2 Nov 2026', month: 'November', due: '9 Nov 2026', base: 7597, st: 'Paid' },
      { no: 'VB-2026-000329', t: 'Sunrise Group', date: '2 Oct 2026', month: 'October', due: '9 Oct 2026', base: 5999, st: 'Paid' }
    ], ifl: { st: 'All statuses', t: 'All companies', m: 'All months' },
    pays: [['2 Dec', 'Sunrise Group', 7079, 'Card', 'Success'], ['2 Nov', 'Metro Brokers', 8964, 'UPI', 'Success'], ['2 Nov', 'Metro Brokers', 8964, 'UPI', 'Success'], ['1 Dec', 'Lakeshore Homes', 2359, 'Card', 'Failed']],
    refunds: [['12 Dec', 'Metro Brokers', 8964, 'Waiting'], ['6 Nov', 'Sunrise Group', 236, 'Completed']], cnotes: [['VB-CN-2026-000018', 'Sunrise Group', 236, 'Custom domain, unused days']],
    unapplied: [{ d: '4 Dec', t: 'Sunrise Group', a: 500, st: 'Open' }, { d: '28 Nov', t: 'Unknown payer', a: 2359, st: 'Open' }],
    remind: [['3 days before the due date', true], ['On the due date', true], ['3 days after', true], ['7 days after, when the account becomes read only', true]],
    reminded: [['9 Dec, 9:00 am', 'VB-2026-000413', 'Lakeshore Homes', 'On the due date', 'Delivered'], ['12 Dec, 9:00 am', 'VB-2026-000413', 'Lakeshore Homes', '3 days after', 'Failed'], ['12 Dec, 9:00 am', 'VB-2026-000414', 'Metro Brokers', '3 days after', 'Delivered']],
    ad: [['Google ads', 42000, 1830, 41, 'December'], ['Meta ads', 28000, 1210, 26, 'December']],
    page: 0, aidraft: '',
    media: [
      { f: 'hero-dashboard.png', use: 'Home, hero', st: 'Added', alt: 'VelBEE dashboard with new leads and today\'s visits', size: '1600 x 900, 212 KB' },
      { f: 'builders-site-visit.jpg', use: 'Builders page, hero', st: 'Added', alt: 'A sales manager showing a buyer around a site', size: '1600 x 900, 340 KB' },
      { f: 'brokers-team.jpg', use: 'Brokers page, hero', st: 'Images to add', alt: '', size: 'Not uploaded' },
      { f: 'inbox-screen.png', use: 'Home, feature row 2', st: 'Images to add', alt: 'Shared inbox with a WhatsApp chat', size: 'Not uploaded' }
    ],
    shared: { header: 'Product, Pricing, Contact, Sign in', footer: 'VelBEE. Privacy, Terms, Sub-processors.', cta: 'Book a demo' },
    redirects: [['/features', '/', 'Permanent'], ['/plans', '/pricing', 'Permanent']],
    legal: [['Privacy policy', 4, 'Published', '13 Dec 2026'], ['Terms of service', 4, 'Published', '13 Dec 2026'], ['Data processing terms', 2, 'Published', '14 Jan 2026'], ['Data deletion', 1, 'Draft', 'Not published']].map(function (l) { return { n: l[0], v: l[1], st: l[2], at: l[3] }; }),
    subproc: [['Payment gateway', 'Takes payments', 'India'], ['Cloud hosting', 'Runs the servers', 'India'], ['AI model provider', 'Writes suggestions', 'United States']],
    leads: [
      { n: 'Kavya Reddy', co: '8 person builder', st: 'New', src: 'Google ads', camp: 'builder-crm-hyd', click: 'gclid EAIaIQob...', pages: 'Ads page, Pricing', wait: 7, own: 'Not assigned', ph: '+91 90000 11223' },
      { n: 'Mohit Jain', co: '3 person broker', st: 'New', src: 'Website', camp: 'None', click: 'None kept', pages: 'Home, Brokers', wait: 12, own: 'Sameer', ph: '+91 90000 55810' },
      { n: 'Joseph K.', co: 'Broker', st: 'Demo booked', src: 'Website', camp: 'None', click: 'None kept', pages: 'Home, Contact', own: 'Sameer', ph: '+91 90000 77214' },
      { n: 'Sunita Rao', co: 'Builder, 2 projects', st: 'Demo done', src: 'Meta ads', camp: 'diwali-demo', click: 'fbclid IwAR1x...', pages: 'Builders, Pricing', own: 'Ritika', ph: '+91 90000 39018' },
      { n: 'George Paul', co: 'Palm Realty', st: 'Trial', src: 'Referral', camp: 'None', click: 'None kept', pages: 'Pricing', own: 'Ritika', ph: '+91 90000 62230' },
      { n: 'Imran Sheikh', co: 'Metro Brokers', st: 'Subscribed', src: 'Google ads', camp: 'broker-crm', click: 'gclid Cj0KCQ...', pages: 'Brokers, Pricing', own: 'Sameer', ph: '+91 90000 18455' }
    ],
    lead: 0,
    demos: [{ n: 'Joseph K.', at: '14 Dec, 11:00 am', who: 'Sameer', st: 'Scheduled' }, { n: 'Anita Bose', at: '15 Dec, 4:00 pm', who: 'Ritika', st: 'Scheduled' }, { n: 'Sunita Rao', at: '9 Dec, 3:00 pm', who: 'Ritika', st: 'Completed' }],
    ann: [{ t: 'Planned maintenance, 20 Dec, 11 pm', k: 'Banner', aud: 'All customers', at: '18 Dec', st: 'Scheduled', sent: 0 }, { t: 'New: unit price list sharing', k: 'Email broadcast', aud: 'Growth and Scale owners', at: '1 Dec', st: 'Sent', sent: 38 }],
    email: { host: 'smtp.velbee.example', port: '587', user: 'mailer', from: 'hello@velbee.example', reply: 'support@velbee.example', breply: 'billing@velbee.example', checked: false },
    tpls: [
      ['Sign-in', 'Verify your email', 'Confirm your email for VelBEE', 'Hello {name}, open this link to confirm your email. It works for 24 hours.'],
      ['Sign-in', 'Welcome', 'Welcome to VelBEE, {name}', 'Hello {name}, your workspace for {company} is ready. Start by adding your first lead.'],
      ['Sign-in', 'Invite to a workspace', 'You are invited to {company}', 'Hello {name}, {by} invited you. Set your password within 7 days.'],
      ['Sign-in', 'Invite an organisation admin', '{by} made you an admin of {company}', 'Hello {name}, accept within 7 days to manage every workspace.'],
      ['Sign-in', 'Invite VelBEE staff', 'Your VelBEE staff account', 'Hello {name}, set your password within 7 days.'],
      ['Sign-in', 'Reset password', 'Reset your password', 'Hello {name}, this link works for 60 minutes and only once.'],
      ['Sign-in', 'Password changed', 'Your password was changed', 'Hello {name}, your password changed on {date}. If this was not you, reset it now.'],
      ['Sign-in', 'Confirm a new email', 'Confirm your new email', 'Hello {name}, confirm this address. Until then you sign in with your old email.'],
      ['Sign-in', 'Too many sign-in tries', 'Your account is locked for 15 minutes', 'Hello {name}, someone tried the wrong password several times.'],
      ['Organisation', 'Ownership transfer request', 'Will you own {company}?', 'Hello {name}, {by} asked you to take over. Sign in to accept or decline.'],
      ['Organisation', 'Support access given', 'VelBEE can view {company} for a short time', 'Access is read only and ends by itself on {date}.'],
      ['Billing', 'Trial ending', 'Your trial ends on {date}', 'Hello {name}, choose a plan to keep working after {date}.'],
      ['Billing', 'Invoice', 'Invoice {number} from VelBEE', 'Hello {name}, your invoice for {amount} is ready.'],
      ['Billing', 'Payment received', 'Receipt for invoice {number}', 'Hello {name}, we received {amount}. Thank you.'],
      ['Billing', 'Payment failed', 'Your payment did not go through', 'Hello {name}, no money was taken. Try again or use another way to pay.'],
      ['Billing', 'Reminder before the due date', 'Invoice {number} is due on {date}', 'Hello {name}, please pay {amount} by {date}.'],
      ['Billing', 'Payment overdue', 'Your payment is overdue', 'Hello {name}, pay by {date} to keep adding and editing.'],
      ['Billing', 'Account read only', '{company} is now read only', 'Your data is safe. Pay invoice {number} to start adding and editing again.'],
      ['Billing', 'Plan changed', 'Your plan changed', 'Hello {name}, the new plan starts on {date}.'],
      ['Billing', 'Subscription cancelled', 'Your subscription is cancelled', 'Everything works until {date}. After that the account is read only.'],
      ['Billing', 'Refund processed', 'Your refund of {amount}', 'Hello {name}, we sent {amount} back the way you paid.'],
      ['Billing', 'Credit note', 'Credit note from VelBEE', 'Hello {name}, a credit note for {amount} is ready.'],
      ['Billing', 'AI credits reply', 'Your request for more AI credits', 'Hello {name}, we replied to your request. Open Billing to see the price.'],
      ['Billing', 'Enterprise request received', 'We have your Enterprise request', 'Hello {name}, our team will call you on a working day.'],
      ['Data and privacy', 'Export ready', 'Your export is ready', 'Hello {name}, sign in to download it. The link works for 7 days.'],
      ['Data and privacy', 'Deletion requested', 'A deletion was requested for {company}', 'Nothing is deleted yet. A second person must approve it.'],
      ['Data and privacy', 'Deletion scheduled', '{company} will be deleted on {date}', 'You can cancel until then.'],
      ['Data and privacy', 'Privacy request received', 'We have your privacy request', 'Hello {name}, we will answer by {date}.'],
      ['Data and privacy', 'Privacy request answered', 'Your privacy request is done', 'Hello {name}, here is what we did.'],
      ['Data and privacy', 'Terms changed', 'Our terms have changed', 'Read and accept them at your next sign in.'],
      ['Website and demos', 'Demo booked', 'Your VelBEE demo on {date}', 'Hello {name}, we will call you at the time you chose.'],
      ['Website and demos', 'Demo reminder', 'Your demo is tomorrow', 'Hello {name}, see you on {date}.'],
      ['Daily', 'Daily digest', 'Your day in VelBEE', 'Hello {name}, here is what waits for you today.'],
      ['Daily', 'Domain or certificate problem', 'Check your web address', 'We could not renew the certificate for your domain. Check the records.']
    ].map(function (t) { return { g: t[0], n: t[1], s: t[2], b: t[3] }; }), tgroup: 'All emails',
    mail: [['13 Dec, 9:00 am', 'ravi@sunrise.example', 'Daily digest', 1, 'Delivered'], ['13 Dec, 8:12 am', 'ritu@lakeshore.example', 'Payment', 3, 'Failed'], ['12 Dec, 6:40 pm', 'old@metro.example', 'Product news', 0, 'Suppressed'], ['12 Dec, 2:05 pm', 'vikram@sunrise.example', 'Invite', 1, 'Delivered']],
    supp: [['old@metro.example', 'Unsubscribed', 'Product news'], ['noreply@gone.example', 'Bounced', 'All mail']],
    push: { web: false, mob: false, vapid: '', fcm: '' },
    brand: { p: '#61121F', s: '#B0D11C', files: { 'Logo for light': 'velbee-logo.svg', 'Logo for dark': 'velbee-logo-dark.svg', 'Mark': 'velbee-mark.svg', 'App icon': '', 'Email logo': 'velbee-email.png', 'Email hero image': '' }, desc: 'VelBEE logo', note: 'Your sales day, in one place.', on: 'website', saved: false, warn: '' },
    app: { min: '1.0.0', latest: '1.2.0', force: false, over: [['Hillcrest Estates', '1.2.0']], android: '', ios: '' }, cal: { gs: false, os: false },
    ai2: { key: true, model: 'claude-opus-5-5', effort: 'low', on: true, co: '300', conv: '15', usdco: '20', usdall: '200', changed: false, tested: null },
    flags: [{ n: 'New inbox layout', key: 'inbox_v2', d: 'The new three-pane inbox', on: false, who: [] }, { n: 'AI call pilot', key: 'ai_calls_pilot', d: 'Outbound AI calls for agreed pilots', on: true, who: ['Hillcrest Estates'] }, { n: 'Yearly billing toggle', key: 'yearly_toggle', d: 'Monthly or yearly switch on the plan screen', on: true, who: 'all' }],
    kill: [['bulk_messaging', 'Bulk messages', 'Broadcasts are held. Single replies still work.', false], ['chat_bots', 'Chat bots', 'Every chat waits for a person.', false], ['store_payment_links', 'Store payment links', 'No new payment links are made.', false], ['ai_all', 'All AI features', 'Screens keep working without suggestions.', false]].map(function (k) { return { id: k[0], n: k[1], e: k[2], on: k[3] }; }),
    maint: false,
    sec: { len: '10', breach: true, session: '12 hours', tries: '5', lock: '15 minutes', reauth: '10 minutes' },
    guard: { 'Form guard (captcha)': true, 'Intake limiter': true, 'Abuse rules': true, 'Upload inspection': true },
    files: [{ n: 'brochure-final.pdf', t: 'Palm Realty', why: 'Active content inside the file', st: 'Held' }, { n: 'leads.xlsm', t: 'Metro Brokers', why: 'Macros are not allowed', st: 'Blocked' }],
    retention: [['Sign-in logs', '1 year'], ['Audit log', '5 years'], ['Deleted records', '30 days'], ['Call recordings', '1 year'], ['Inbound events', '90 days']].map(function (r) { return { n: r[0], v: r[1] }; }),
    bin: [{ n: '112 leads, Sunrise Developers', at: '2 Dec', left: 19 }, { n: 'Workspace: Old trial', at: '20 Nov', left: 7 }],
    consentv: [['Terms of service', 4, '13 Dec 2026'], ['Privacy policy', 4, '13 Dec 2026'], ['Marketing consent', 1, '1 Feb 2026']],
    events: [['13 Dec, 9:41 am', '99acres lead', 'Sunrise Group', 'Processed'], ['13 Dec, 9:12 am', 'WhatsApp message', 'Hillcrest Estates', 'Failed'], ['13 Dec, 8:55 am', 'PayU callback', 'Sunrise Group', 'Processed'], ['13 Dec, 8:30 am', 'Meta lead', 'Palm Realty', 'Failed']].map(function (e) { return { at: e[0], k: e[1], t: e[2], st: e[3] }; }),
    jobs: [{ n: 'SendInvoiceEmail', q: 'mail', tries: 3, err: 'SMTP 421: too many connections', st: 'Failed', ex: '' }, { n: 'ProcessInboundEvent', q: 'intake', tries: 3, err: 'ModelNotFoundException: project 4412', st: 'Failed', ex: '' }, { n: 'BuildExportZip', q: 'exports', tries: 2, err: 'Disk write timeout', st: 'Retrying', ex: '' }],
    channels: [['Email', 'alerts@velbee.example', true], ['Webhook', 'https://hooks.velbee.example/alerts', false], ['Telegram', 'VelBEE on-call group', false]],
    incidents: [{ n: 'Delayed portal leads', sev: 'Minor', st: 'Monitoring', at: '12 Dec, 2:10 pm', up: [['2:10 pm', 'Some portal leads arrive 10 minutes late.'], ['3:00 pm', 'Queue is catching up. We are watching it.']] }, { n: 'Sign in was slow', sev: 'Minor', st: 'Resolved', at: '2 Dec', up: [['11:00 am', 'Fixed.']] }],
    records: [['12 Dec', 'Deploy', 'Version 1.8.2, smoke test passed', 'Nikhil'], ['6 Dec', 'Restore drill', 'Passed, 22 minutes', 'Nikhil']],
    staff: [['Priya M.', 'priya@velbee.example', 'super_admin', 'Active'], ['Nikhil', 'nikhil@velbee.example', 'operations', 'Active'], ['Asha', 'asha@velbee.example', 'support', 'Active'], ['Meera', 'meera@velbee.example', 'billing', 'Active'], ['Arun', 'arun@velbee.example', 'auditor', 'Active'], ['Kiran', 'kiran@velbee.example', 'support', 'Invited'], ['Divya', 'divya@velbee.example', 'content', 'Disabled']].map(function (s) { return { n: s[0], e: s[1], r: s[2], st: s[3] }; }),
    ips: [['103.21.44.0/24', 'VelBEE office'], ['49.36.101.7', 'Priya M. home']], myip: '103.21.44.10'
  };

  var ROLES = { 'Super admin': 'super_admin', Operations: 'operations', Support: 'support', Billing: 'billing', Auditor: 'auditor', Content: 'content' };
  /* who can do what (module 24). Per area, for super_admin, operations, support, billing, auditor, content:
     1 change, 2 see only, 0 no. Pages, menu, buttons and actions all read this one table. */
  var RL = ['super_admin', 'operations', 'support', 'billing', 'auditor', 'content'];
  var MATRIX = {
    customers: ['Companies, users and usage', [1, 1, 1, 2, 2, 0], ['adm-overview', 'adm-tenants', 'adm-tenant', 'adm-users', 'adm-health', 'adm-support', 'adm-requests', 'adm-usage']],
    viewas: ['View as a company (with its grant)', [1, 0, 1, 0, 0, 0], ['adm-viewas']],
    approvals: ['Approvals', [1, 1, 1, 1, 2, 0], ['adm-approvals']],
    queues: ['Request queues and legal holds', [1, 1, 1, 2, 2, 0], ['adm-queues']],
    money: ['Plans, billing and money reports', [1, 0, 0, 1, 2, 0], ['adm-plans', 'adm-plan', 'adm-billing', 'adm-tax', 'adm-reports']],
    sales: ['Sales and demos', [1, 1, 1, 0, 2, 0], ['adm-sales', 'adm-saleslead', 'adm-demos']],
    web: ['Website', [1, 1, 1, 0, 2, 1], ['adm-website', 'adm-page', 'adm-media', 'adm-shared', 'adm-legal']],
    platform: ['Messages, settings and operations', [1, 1, 2, 0, 2, 0], ['adm-announce', 'adm-email', 'adm-push', 'adm-modules', 'adm-brand', 'adm-settings', 'adm-security', 'adm-ops', 'adm-incidents', 'adm-backups', 'adm-control']],
    staff: ['Staff and roles', [1, 0, 0, 0, 2, 0], ['adm-staff']],
    audit: ['Audit log (nobody can edit it)', [2, 2, 2, 2, 2, 0], ['adm-audit']]
  };
  var AREA_OF = {};
  Object.keys(MATRIX).forEach(function (k) { MATRIX[k][2].forEach(function (p) { AREA_OF[p] = k; }); });
  /* actions that belong to another area than the page they sit on */
  var ACT_AREA = { viewas: 'viewas', viewgrant: 'viewas', askaccess: 'viewas', addonadd: 'money', addonrm: 'money', passign: 'money', entset: 'money', credprice: 'money', credfree: 'money', credno: 'money', credsim: 'money', entcall: 'money', entclose: 'money' };
  function lv(area, role) { return MATRIX[area][1][RL.indexOf(ROLES[role || S.role])]; }
  function allowed(p, role) { return !AREA_OF[p] || lv(AREA_OF[p], role) > 0; }
  function curTab(p) { return H.tab[p] || (PAGES[p] && PAGES[p].tabs ? PAGES[p].tabs[0][0] : ''); }
  function areaHere(p) { return p === 'adm-queues' && /^(credits|enterprise)$/.test(curTab(p)) ? 'money' : AREA_OF[p] || 'customers'; }
  /* actions that only look, open or filter */
  var READ = /^(tenant|lead|pageopen|pageprev|prevthis|vview|inv|tprev|evview|dl|rcp|maintprev|wsprev|sreq|inc|usess|bell|search|role|aistate|ifl|invcsv|usagecsv|usageper|usagenear|auditcsv|vws|vlead|mprev|redraw|tgroup|jobq|qopen|plopen|stopview|drop)$/;
  function me() { return { super_admin: 'Priya M.', operations: 'Nikhil', support: 'Asha', billing: 'Meera', auditor: 'Arun', content: 'Divya' }[ROLES[S.role]]; }
  function log(what, why) { S.audit.unshift(['13 Dec, just now', me(), what, why || '']); }
  /* every privileged action asks for a written reason */
  function priv(title, o, done) {
    var fields = (o.fields || []).concat([{ n: 'reason', l: 'Why are you doing this?', t: 'textarea', rows: 2, h: 'Kept in the audit log.' }]);
    form({ title: title, intro: o.intro, html: o.html, verb: o.verb, danger: o.danger, fields: fields, check: function (v) { return v.reason.length < 5 ? 'Write a short reason, at least 5 characters.' : (o.check ? o.check(v) : ''); }, done: function (v) { done(v); log(o.log || title, v.reason); say(o.said || 'Done. Added to the audit log.'); } });
  }
  function aiBlock(body) {
    if (S.ai === 'Off') return banner('', 'AI is off. Everything here works without it.');
    if (S.ai === 'Cap reached') return banner('amber', 'The monthly AI spend cap is reached. Suggestions come back next month or when the cap is raised.');
    return body;
  }
  function T() { return S.tenants[S.ten] || S.tenants[0]; }

  /* ================= data added for the new screens ================= */
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  var ALLMODS = ['CRM core', 'Lead capture', 'Real estate pack', 'Shared inbox', 'Team chat', 'HR', 'AI chat', 'AI calls', 'Store and payments', 'Custom domain', 'Outgoing webhooks'];
  function mods(list) { var o = {}; ALLMODS.forEach(function (n) { o[n] = list.indexOf(n) > -1; }); return o; }
  var M1 = ['CRM core', 'Lead capture', 'Real estate pack'], M2 = M1.concat(['Shared inbox', 'Team chat', 'HR', 'AI chat']), M3 = M2.concat(['AI calls', 'Store and payments', 'Custom domain', 'Outgoing webhooks']);
  function plan(n, v, st, m, y, p, w, num, credits, dom, storage, partners, md) { return { n: n, v: v, st: st, m: m, y: y, p: p, w: w, num: num, credits: credits, dom: dom, storage: storage, partners: partners, trial: 14, mods: mods(md), addon: { dom: 499, num: 799, credits: 600, person: 299 } }; }
  S.plans = [plan('Starter', 2, 'Published', 1999, 19990, 5, 1, 1, 2000, 0, 10, 20, M1), plan('Growth', 3, 'Published', 5999, 59990, 20, 3, 3, 10000, 0, 50, 100, M2), plan('Growth', 2, 'Retired', 5999, 59990, 20, 3, 3, 8000, 0, 50, 100, M2), plan('Scale', 1, 'Published', 14999, 149990, 75, 10, 10, 30000, 2, 250, 500, M3), plan('Enterprise', 1, 'Draft', 0, 0, 0, 0, 0, 0, 0, 0, 0, M3)];
  /* each company stays on the version it took until it is moved */
  S.tenants.forEach(function (t) { var p = S.plans.filter(function (x) { return x.n === t.plan && x.st === 'Published'; })[0]; t.pv = p ? p.v : 0; });
  S.q = {
    modules: [{ n: 'Hillcrest Estates', s: 'Outgoing webhooks', at: '12 Dec', st: 'Requested' }, { n: 'Palm Realty', s: 'AI chat', at: '9 Dec', st: 'Requested' }],
    setup: [{ n: 'Palm Realty', s: 'Set up 99acres and WhatsApp. Call 90000 22110', at: '11 Dec', st: 'New' }, { n: 'Metro Brokers', s: 'Move leads from a sheet', at: '5 Dec', st: 'In progress' }],
    demo: [
      { n: 'Kavya Reddy', co: '8 person builder', ph: '+91 90000 11223', mail: 'kavya@reddyhomes.example', slot: '14 Dec, 2:00 pm', src: 'Google ads', at: 'Today, 10:05 am', st: 'New', msg: 'We get enquiries from 99acres and lose track of call-backs.', log: [] },
      { n: 'Faizan Ali', co: '4 person broker', ph: '+91 90000 63018', mail: 'faizan@alirealty.example', slot: '', src: 'Website', at: 'Today, 9:20 am', st: 'New', msg: 'Please call after lunch.', log: [] },
      { n: 'Joseph K.', co: 'Broker', ph: '+91 90000 77214', mail: 'joseph@jkbrokers.example', slot: '14 Dec, 11:00 am', src: 'Website', at: '12 Dec', st: 'Added to sales', msg: '', log: ['Added to sales. (Asha, 12 Dec)'] }
    ],
    deletion: [{ n: 'Green Acres', by: 'Suresh Babu, owner', mail: 'suresh@greenacres.example', at: '10 Dec 2026', due: '9 Jan 2027', left: 27, who: 'Asha', st: 'Waiting', exp: 'Yes, 11 Dec', msg: 'We are closing the business. Please remove our data.', log: ['Export taken by the owner. (11 Dec)'] }],
    privacy: [
      { n: 'A visitor to velbee.com', k: 'Delete my data', mail: 'visitor@mail.example', ph: 'Not given', at: '11 Dec 2026', due: '10 Jan 2027', left: 28, who: 'Not assigned', checked: false, st: 'New', msg: 'I filled your demo form by mistake. Please delete my details.', log: [] },
      { n: 'Neha Kapoor', k: 'Copy of my data', mail: 'neha@mail.example', ph: '+91 90000 40017', at: '8 Nov 2026', due: '8 Dec 2026', left: -5, who: 'Asha', checked: true, st: 'In progress', msg: 'Send me everything you hold about me.', log: ['Identity checked. (Asha, 10 Nov)'] }
    ]
  };
  S.holds = [{ t: 'Lakeshore Homes', scope: 'Whole company', why: 'Payment dispute', on: '20 Nov', st: 'Waiting' }];
  S.approvals = [
    { w: 'Refund ₹8,964 to Metro Brokers', by: 'Meera (billing)', why: 'Charged twice in November', st: 'Pending', kind: 'refund', ref: S.refunds[0] },
    { w: 'Delete Green Acres (deletion request)', by: 'Asha (support)', why: 'Owner asked, export taken', st: 'Pending', kind: 'delete', ref: S.q.deletion[0] },
    { w: 'Release legal hold on Lakeshore Homes', by: 'Priya M.', why: 'Dispute closed', st: 'Pending', kind: 'hold', ref: S.holds[0] }
  ];
  S.domains = [{ h: 'homes.sunrise.example', t: 'Sunrise Group', st: 'Pending verification' }, { h: 'sales.hillcrest.example', t: 'Hillcrest Estates', st: 'Active' }];
  S.hours = { days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], from: '11:00 am', to: '6:00 pm', len: '30 minutes', gap: '1:00 pm to 2:00 pm', hosts: ['Sameer', 'Ritika'], notice: '4 hours', ahead: '14 days', off: ['25 Dec', '1 Jan'] };
  S.usage = { per: 'This month', near: false };
  S.alerts = [{ at: '13 Dec, 8:14 am', n: '3 jobs failed in the mail queue', sev: 'Warning', to: 'Email, on-call group', st: 'Open' }, { at: '13 Dec, 3:05 am', n: 'Off-site backup copy finished late', sev: 'Info', to: 'Email', st: 'Cleared' }, { at: '12 Dec, 9:00 am', n: 'Certificate for crm.sunrise.example ends in 20 days', sev: 'Warning', to: 'Email', st: 'Acknowledged' }, { at: '2 Dec, 10:58 am', n: 'Sign-in health probe failed', sev: 'Critical', to: 'Email, Telegram', st: 'Cleared' }];
  S.tasks = [['Send due reminders and move overdue accounts', 'velbee:subscriptions-tick', 'Every hour', '13 Dec, 9:00 am', 'Ok', '10:00 am'], ['Check payments with PayU', 'velbee:payments-reconcile', 'Every 30 minutes', '13 Dec, 9:30 am', 'Ok', '10:00 am'], ['Bring website leads into sales', 'velbee:sales-sync', 'Every minute', '13 Dec, 9:41 am', 'Ok', '9:42 am'], ['Nightly backup', 'backup:run', 'Daily, 2:30 am', '13 Dec, 2:30 am', 'Ok', '14 Dec, 2:30 am'], ['Remove data past its retention', 'velbee:retention-purge', 'Daily, 3:30 am', '13 Dec, 3:30 am', 'Ok', '14 Dec, 3:30 am'], ['Daily digest emails', 'velbee:digest', 'Daily, 8:00 am', '13 Dec, 8:00 am', 'Failed', '14 Dec, 8:00 am'], ['Check certificates', 'velbee:certificates-check', 'Daily, 6:00 am', '13 Dec, 6:00 am', 'Ok', '14 Dec, 6:00 am']].map(function (x) { return { n: x[0], cmd: x[1], every: x[2], last: x[3], res: x[4], next: x[5], on: true }; });
  S.done = [['13 Dec, 9:41 am', 'ProcessInboundEvent', 'intake', 'Done', '0.4 s'], ['13 Dec, 9:40 am', 'SendNotification', 'default', 'Done', '0.2 s'], ['13 Dec, 9:38 am', 'SendInvoiceEmail', 'mail', 'Queued', 'Waiting'], ['13 Dec, 9:36 am', 'SyncMetaLead', 'intake', 'Running', '12 s'], ['13 Dec, 9:30 am', 'ReconcilePayments', 'default', 'Done', '3.1 s'], ['13 Dec, 8:00 am', 'BuildExportZip', 'exports', 'Done', '41 s']];
  S.jq = 'All queues';

  /* ================= customers ================= */
  function gstinWarn() {
    return H.shared.seller.gstin ? '' : banner('red', 'VelBEE\'s own GSTIN is not saved. No invoice can be issued and online payment is off until you save it.', allowed('adm-tax') ? '<a class="btn" href="#adm-tax">Save GSTIN</a>' : '');
  }
  function overview() {
    var active = S.tenants.filter(function (t) { return t.st === 'Active'; }).length;
    var pend = S.approvals.filter(function (a) { return a.st === 'Pending'; }).length;
    var failed = S.jobs.filter(function (j) { return j.st === 'Failed'; }).length;
    return gstinWarn() + '<div class="grid-4">' + kpi('Companies', String(S.tenants.length), active + ' active') + (allowed('adm-billing') ? kpi('Monthly revenue', money(S.tenants.reduce(function (a, t) { return a + t.mrr; }, 0)), 'before GST') : kpi('People', String(S.tenants.reduce(function (a, t) { return a + t.people; }, 0)), 'across companies')) + kpi('Waiting for approval', String(pend), '<a class="link" href="#adm-approvals">Open approvals</a>') + kpi('Failed jobs', String(failed), '<a class="link" href="#adm-ops">Open operations</a>') + '</div>' +
      '<div class="grid-2">' + card('Needs attention', rows([
        { icon: 'alert', tone: 'red', title: 'Lakeshore Homes is suspended', sub: 'Payment 30 days late', right: btn('Open', 'tenant', 1) },
        { icon: 'clock', tone: 'amber', title: '2 demo requests not called', sub: 'Call within 5 minutes', right: '<a class="btn" href="#adm-sales">Open sales</a>' },
        { icon: 'shield', tone: 'amber', title: 'Certificate for one custom domain ends in 19 days', sub: 'Renewal runs by itself. Check it.', right: '<a class="btn" href="#adm-ops">Open health</a>' }
      ])) + card('Alerts, in plain words', aiBlock('<p>Most errors in the last day come from one cause: the mail server refuses new connections after about 40 a minute. 3 invoice emails are stuck.</p><p class="muted">Grouped: SMTP 421, 27 times. Missing project on portal lead, 4 times.</p>' + acts('<a class="btn" href="#adm-ops">See failed jobs</a>'))) + '</div>' +
      card('Recent staff actions', table(['When', 'Who', 'What', 'Reason'], S.audit.slice(0, 5).map(function (a) { return a.map(esc); })), '<a class="btn" href="#adm-audit">Audit log</a>');
  }
  /* limits of a company: its plan, plus overrides, add-ons and credits added on request */
  function planOf(t) {
    var taken = S.plans.filter(function (p) { return p.n === t.plan && p.v === t.pv && p.st !== 'Draft' && (!p.org || p.org === t.n); })[0];
    var mine = taken || S.plans.filter(function (p) { return p.n === t.plan && p.org === t.n && p.st !== 'Retired'; })[0];
    return mine || S.plans.filter(function (p) { return p.n === t.plan && p.st === 'Published'; })[0] || S.plans.filter(function (p) { return p.n === 'Scale' && p.st === 'Published'; })[0];
  }
  function subOf(t) { return S.subs.filter(function (s) { return s[0] === t.n; })[0]; }
  /* put a company on a plan version: its page, its limits and its subscription all follow */
  function give(t, p) {
    var s = subOf(t);
    if (!s) S.subs.push(s = [t.n, p.n, 'Monthly', 'Active', '1 Jan']);
    s[1] = p.n; t.plan = p.n; t.pv = p.v;
    t.mrr = s[3] === 'Trial' ? 0 : s[2] === 'Yearly' ? Math.round(p.y / 12) : p.m;
  }
  function has(t, x) { return t.over.filter(function (o) { return o === x; }).length; }
  function extraCredits(t) { return H.shared.credits.filter(function (r) { return r.org === t.n && r.st === 'Added'; }).reduce(function (a, r) { return a + r.n; }, 0); }
  function limits(t) {
    var p = planOf(t);
    return { people: p.p + 10 * has(t, '10 extra people'), ws: p.w + has(t, '1 extra workspace'), numbers: p.num + t.addons.num, credits: p.credits + 1000 * has(t, '1,000 extra AI credits') + extraCredits(t), storage: p.storage, partners: p.partners, domains: p.dom + t.addons.dom };
  }
  function tenants() {
    return card('', H.find('Search companies') + table(['Company', 'Owner', 'Plan', 'Status', 'Health', '>People', '>Workspaces', ''], S.tenants.map(function (t, i) {
      return ['<b>' + esc(t.n) + '</b>', esc(t.owner), t.plan, tag(t.st), tag(t.health, t.health === 'Healthy' ? 'green' : t.health === 'Watch' ? 'amber' : 'red'), t.people, t.ws.length, acts(btn('Open', 'tenant', i))];
    }))) + card('All workspaces', H.find('Search workspaces') + table(['Workspace', 'Company', 'Status'], [].concat.apply([], S.tenants.map(function (t) { return t.ws.map(function (w) { return ['<b>' + esc(w) + '</b>', esc(t.n), tag(t.st)]; }); }))));
  }
  function tenant(tab) {
    var t = T(), i = S.tenants.indexOf(t), L = limits(t), P = planOf(t), money_ = allowed('adm-billing');
    var top = t.st === 'Suspended' ? banner('red', 'Suspended. Nobody in this company can sign in.') : t.st === 'Read only' ? banner('amber', 'Read only. People can see data but cannot add or change it.') : '';
    if (tab === 'access') return top + card('Modules and overrides', table(['Module', 'State', 'On for this company'], S.mods.filter(function (m) { return m.st !== 'retired' && m.st !== 'draft'; }).map(function (m) {
      var on = t.off && t.off[m.n] !== undefined ? !t.off[m.n] : m.def || t.over.join(' ').indexOf(m.n) > -1;
      return ['<b>' + esc(m.n) + '</b>', tag(m.st), sw('tmod', m.n, on, m.n + ' for ' + t.n)];
    }))) + '<div class="grid-2">' + card('Add-ons', rows([['dom', 'Custom domain', 'globe'], ['num', 'Extra number', 'phone']].map(function (a) {
      return { icon: a[2], title: a[1], sub: (money_ ? money(P.addon[a[0]]) + ' a month each. ' : '') + 'This company has ' + t.addons[a[0]], right: acts(btn('Add', 'addonadd', a[0]), btn('Remove', 'addonrm', a[0], 'ghost', null, !t.addons[a[0]])) };
    })) + '<p class="note">A change shows on the next invoice.</p>') +
      card('Overrides', (t.over.length ? rows(t.over.map(function (a, j) { return { title: a, sub: 'Shows to the customer as "added for you"', right: btn('Remove', 'unover', j) }; })) : '<p class="muted">No overrides.</p>') + acts(btn('Add override', 'over', null, null, 'plus'))) + '</div>';
    if (tab === 'notes') return top + card('Staff notes', (t.notes.length ? rows(t.notes.map(function (n) { return { icon: 'edit', title: n, sub: 'Only staff see this' }; })) : '<p class="muted">No notes yet.</p>') + acts(btn('Add note', 'note', null, 'primary', 'plus')));
    if (tab === 'usage') return top + '<div class="grid-2">' + card('Usage', H.usage('People', t.people, L.people) + H.usage('Workspaces', t.ws.length, L.ws) + H.usage('Phone and WhatsApp numbers', t.numbers, L.numbers) + H.usage('AI credits this month', t.ai, L.credits) + H.usage('Storage', t.storage, L.storage, 'GB') + H.usage('Channel partners', t.partners, L.partners), '<a class="btn" href="#adm-usage">All companies</a>') + card('AI account summary', aiBlock('<p>' + esc(t.n) + ' last signed in: ' + esc(t.last) + '. ' + (t.health === 'Healthy' ? 'Use is steady, with leads added every day.' : 'Use has dropped. A call from the team may help.') + '</p><p class="note">A suggestion from usage numbers. It does not read customer records.</p>')) + '</div>';
    return top + '<div class="grid-2">' + card('Company', facts([['Owner', esc(t.owner)], ['Company type', t.type || 'Builder'], ['Plan', t.plan + ', version ' + P.v + (money_ ? ', ' + money(subOf(t) && subOf(t)[2] === 'Yearly' ? P.y : P.m) + (subOf(t) && subOf(t)[2] === 'Yearly' ? ' a year' : ' a month') : '')], ['Status', tag(t.st)], ['Health', esc(t.health)], ['Workspaces', t.ws.map(esc).join(', ')], ['State', esc(t.state)], ['Last sign in', esc(t.last)]])) +
      card('Actions', '<p>Each action needs a written reason and shows in the customer\'s access log.</p>' + acts(t.st === 'Suspended' || t.st === 'Read only' ? btn('Restore', 'trestore', i, 'primary') : btn('Make read only', 'tro', i) + btn('Suspend', 'tsusp', i, 'danger'), btn('View as, read only', 'viewas', i, null, 'eye'), btn('Place legal hold', 'holdnew', i), btn('Change company type', 'ctype', i))) + '</div>';
  }
  function users() {
    return card('', H.find('Search users by name or email') + table(['Name', 'Email', 'Company', 'Status', '>Sessions', ''], S.users.map(function (u, i) {
      return ['<b>' + esc(u[0]) + '</b>', esc(u[1]), esc(u[2]), tag(u[3]), u[4], u[3] === 'Invited' ? acts(btn('Resend invite', 'uresend', i), btn('Cancel invite', 'ucancel', i, 'danger')) : acts(btn('Sessions', 'usess', i), u[3] === 'Disabled' ? btn('Enable', 'uen', i) : btn('Disable', 'udis', i, 'danger'))];
    })));
  }
  function supportView() {
    return card('Support grants', table(['Company', 'Reason from the customer', 'Ends', 'Status', ''], S.grants.map(function (g, i) {
      return ['<b>' + esc(g.t) + '</b>', esc(g.why), esc(g.until), tag(g.st), acts(g.st === 'Active' ? btn('View as, read only', 'viewgrant', i, 'primary', 'eye') : btn('Ask for access again', 'askaccess', i))];
    }))) + '<p class="note">Staff can only look while the customer\'s grant is running. Nothing can be changed.</p>';
  }
  /* sample records of the company being viewed. Read only; phones are masked. */
  var SAMPLE = {
    'Sunrise Group': { kpi: [550, 9, 127, 9], leads: [['Priya Sharma', 'Contacted', '99acres', 'Skyline Towers', 'Sanjay Rao'], ['Meera Rao', 'Visit booked', 'Meta ads', 'Green Meadows', 'Sneha N.'], ['Rahul Verma', 'New', 'Website', 'Skyline Towers', 'Not assigned']], visits: [['Meera Rao', 'Green Meadows', '14 Dec, 11:00 am', 'Booked'], ['Arjun Reddy', 'Skyline Towers', '12 Dec, 4:00 pm', 'Done']], team: [['Ravi Kumar', 'Admin'], ['Sneha N.', 'Team Leader'], ['Sanjay Rao', 'Agent']], conn: [['WhatsApp', 'Ready to connect'], ['Meta lead ads', 'Ready to connect'], ['99acres', 'Ready to connect'], ['MagicBricks', 'Needs attention']], form: 'Website enquiry form: last saved 11 Dec, 6:12 pm. The last save failed: a required field has no label.' },
    'Metro Brokers': { kpi: [138, 31, 22, 1], leads: [['Faisal Khan', 'Negotiation', 'Housing', 'Resale, Kondapur', 'Imran Sheikh'], ['Divya Menon', 'Contacted', 'Walk-in', 'Rental, Gachibowli', 'Salim'], ['Harish T.', 'Lost', 'Call', 'Resale, Miyapur', 'Salim']], visits: [['Faisal Khan', 'Resale, Kondapur', '3 Dec, 10:00 am', 'Done']], team: [['Imran Sheikh', 'Admin'], ['Salim', 'Agent']], conn: [['WhatsApp', 'Ready to connect'], ['99acres', 'Needs attention'], ['Calls', 'Ready to connect']], form: 'Portal leads stopped on 4 Dec, the day the account became read only.' }
  };
  function viewData() { return SAMPLE[S.viewing.t] || SAMPLE['Sunrise Group']; }
  function viewAs(tab) {
    var v = S.viewing;
    if (!v) return card('', state('eye', 'You are not viewing a company', 'Open a running support grant to look at a workspace.', '<a class="btn" href="#adm-support">Support grants</a>'));
    var t = S.tenants[findT(v.t)], D = viewData(), ws = t.ws[S.vws] || t.ws[0];
    var head = banner('amber', 'VelBEE support is viewing ' + v.t + ' (read only). Ends ' + v.until + '. Asked about: ' + v.why + '.', btn('Stop viewing', 'stopview', null, 'primary')) +
      (t.ws.length > 1 ? '<div class="row"><span class="muted xs">Workspace</span>' + sel('vws', t.ws, ws, 'Workspace') + '</div>' : '');
    var note = '<p class="note">Phone numbers and sensitive fields are hidden from support. Buttons that change data are off.</p>';
    if (tab === 'leads') return head + card('Leads, ' + ws, H.find('Search leads') + table(['Buyer', 'Stage', 'Project', 'Source', 'Owner', ''], D.leads.map(function (l, i) { return ['<b>' + esc(l[0]) + '</b>', tag(l[1], { Contacted: 'teal', 'Visit booked': 'amber', Negotiation: 'orange', New: 'blue', Lost: 'line' }[l[1]]), esc(l[3]), esc(l[2]), esc(l[4]), acts(btn('Open', 'vlead', i), btn('Edit', 'x', i, null, null, true))]; })) + note);
    if (tab === 'visits') return head + card('Site visits, ' + ws, table(['Buyer', 'Project', 'When', 'Status'], D.visits.map(function (x) { return ['<b>' + esc(x[0]) + '</b>', esc(x[1]), esc(x[2]), tag(x[3], x[3] === 'Done' ? 'violet' : 'amber')]; })) + note);
    if (tab === 'team') return head + card('People, ' + ws, table(['Name', 'Role', ''], D.team.map(function (x) { return ['<b>' + esc(x[0]) + '</b>', esc(x[1]), acts(btn('Change role', 'x', 0, null, null, true))]; })) + note);
    if (tab === 'conn') return head + card('Connectors, ' + ws, table(['Connector', 'Status', ''], D.conn.map(function (x) { return ['<b>' + esc(x[0]) + '</b>', tag(x[1]), acts(btn('Open setup', 'x', 0, null, null, true))]; })) + banner('', D.form) + note);
    return head + '<div class="grid-4">' + kpi('Leads', String(D.kpi[0]), 'this month') + kpi('Waiting', String(D.kpi[1]), 'need a reply') + kpi('Site visits', String(D.kpi[2]), 'this month') + kpi('Bookings', String(D.kpi[3]), 'this month') + '</div>' +
      card('What they see', facts([['Plan', t.plan], ['Account', tag(t.st)], ['People', String(t.people)], ['AI credits used', t.ai.toLocaleString('en-IN') + ' of ' + limits(t).credits.toLocaleString('en-IN')]]) + note);
  }
  function health() {
    return card('Customer health', table(['Company', 'Health', 'Last sign in', 'Why', ''], S.tenants.map(function (t, i) {
      return ['<b>' + esc(t.n) + '</b>', tag(t.health, t.health === 'Healthy' ? 'green' : t.health === 'Watch' ? 'amber' : 'red'), esc(t.last), esc(t.health === 'Healthy' ? 'Daily use, leads coming in' : t.health === 'Watch' ? 'Trial, only 2 people signed in' : 'No sign in for a week or more'), acts(btn('Open', 'tenant', i))];
    }))) + card('Customers likely to leave', aiBlock(rows([{ icon: 'alert', tone: 'red', title: 'Lakeshore Homes', sub: 'Unpaid and no sign in since 18 November', right: btn('Open', 'tenant', 1) }, { icon: 'alert', tone: 'amber', title: 'Metro Brokers', sub: 'Read only for 9 days, leads stopped', right: btn('Open', 'tenant', 2) }]) + '<p class="note">A suggestion from usage and payments. A person decides what to do.</p>')) +
      (allowed('adm-billing') ? card('AI cost and margin per customer', aiBlock(table(['Company', '>Plan price', '>AI cost this month', '>Margin after AI'], S.tenants.map(function (t) { var cost = Math.round(t.ai * 0.42); return ['<b>' + esc(t.n) + '</b>', money(t.mrr), money(cost), t.mrr ? Math.round((t.mrr - cost) / t.mrr * 100) + '%' : 'Trial']; })) + '<p class="note">Sample cost rate. Real prices come from the AI price table in Settings.</p>')) : '');
  }

  /* ================= approvals and queues ================= */
  function moneyItem(a) { return a.kind === 'refund'; }
  function approvals() {
    var list = S.approvals.filter(function (a) { return !moneyItem(a) || allowed('adm-billing'); });
    return banner('', 'Sensitive actions need two people. You cannot approve your own request. Approving here moves the refund, hold or deletion.') + card('', table(['Action', 'Asked by', 'Reason', 'Status', ''], list.map(function (a) {
      var i = S.approvals.indexOf(a), mine = a.by.indexOf(me()) === 0, off = mine || (moneyItem(a) ? lv('money') !== 1 : S.role === 'Billing');
      return ['<b>' + esc(a.w) + '</b>', esc(a.by), esc(a.why), tag(a.st), a.st === 'Pending' ? acts(btn('Approve', 'apyes', i, 'primary', null, off), btn('Reject', 'apno', i, 'danger', null, off), mine ? tag('Your request', 'line') : '') : '<span class="muted">' + esc(a.after || '') + '</span>'];
    })));
  }
  /* approving or rejecting moves the thing the request was about */
  function settle(a, yes) {
    a.st = yes ? 'Approved' : 'Rejected';
    if (a.kind === 'refund') { a.ref[3] = yes ? 'Completed' : 'Rejected'; a.after = yes ? 'Refund sent to PayU' : 'No money moved'; }
    if (a.kind === 'hold') { a.ref.st = yes ? 'Released' : 'Active'; a.after = yes ? 'Hold released' : 'Hold stays'; }
    if (a.kind === 'delete') { a.ref.st = yes ? 'Scheduled' : 'Rejected'; a.ref.log.unshift((yes ? 'Approved' : 'Rejected') + ' as second person. (' + me() + ', today)'); a.after = yes ? 'Deletion scheduled' : 'Nothing is deleted'; }
  }
  function approvalFor(ref) { return S.approvals.filter(function (a) { return a.ref === ref && a.st === 'Pending'; })[0]; }
  var QT = { modules: ['Module', 'Approve', 'Decline', 'Approved', 'Declined'], setup: ['Request', 'Start', 'Close', 'In progress', 'Resolved'] };
  var STAFF_NAMES = ['Not assigned', 'Priya M.', 'Asha', 'Nikhil', 'Meera'];
  function closed(st) { return /^(Approved|Declined|Resolved|Accepted|Rejected|Completed|Cancelled|Closed|Added|Declined by customer|Not a lead|Added to sales)$/.test(st); }
  function dueTag(r) {
    if (closed(r.st)) return '<span class="muted">' + esc(r.due) + '</span>';
    var days = r.left;
    return '<span class="row">' + esc(r.due) + ' ' + tag(days < 0 ? 'Overdue' : days + ' days left', days < 0 ? 'red' : days <= 7 ? 'amber' : 'line') + '</span>';
  }
  function queues(tab) {
    if (tab === 'holds') return card('Legal holds', table(['Company', 'Scope', 'Reason', 'Placed', 'Status', ''], S.holds.map(function (h, i) { return ['<b>' + esc(h.t) + '</b>', esc(h.scope), esc(h.why), esc(h.on), tag(h.st), h.st === 'Active' ? acts(btn('Ask to release', 'holdrel', i)) : h.st === 'Waiting' ? '<a class="link" href="#adm-approvals">In approvals</a>' : '']; })) + '<p class="note">A held company cannot be purged or deleted. Releasing needs a second person.</p>', btn('Place a hold', 'holdnew', null, 'primary', 'plus'));
    if (tab === 'demo') return card('Demo requests', H.find('Search demo requests') + table(['Name', 'Phone', 'Email', 'Chosen time', 'From', 'Status', ''], S.q.demo.map(function (r, i) {
      return ['<b>' + esc(r.n) + '</b><br><span class="muted xs">' + esc(r.co) + '</span>', esc(r.ph), esc(r.mail), r.slot ? esc(r.slot) : tag('No time chosen', 'line'), esc(r.src), tag(r.st), acts(btn('Open', 'qopen', 'demo|' + i))];
    }), 'No demo requests.'), '<a class="btn" href="#adm-demos">Demo hours</a>');
    if (tab === 'privacy') return card('Privacy requests', H.find('Search privacy requests') + table(['From', 'Asks for', 'Received', 'Answer by', 'Assigned to', 'Status', ''], S.q.privacy.map(function (r, i) {
      return ['<b>' + esc(r.n) + '</b>', esc(r.k), esc(r.at), dueTag(r), esc(r.who), tag(r.st), acts(btn('Open', 'qopen', 'privacy|' + i))];
    }), 'No privacy requests.'));
    if (tab === 'deletion') return card('Deletion requests', H.find('Search deletion requests') + table(['Company', 'Asked by', 'Received', 'Delete on', 'Assigned to', 'Status', ''], S.q.deletion.map(function (r, i) {
      return ['<b>' + esc(r.n) + '</b>', esc(r.by), esc(r.at), dueTag(r), esc(r.who), tag(r.st), acts(btn('Open', 'qopen', 'deletion|' + i))];
    }), 'No deletion requests.'));
    if (tab === 'credits') return card('Requests for more AI credits', table(['Company', '>Asked for', '>Used this month', 'Received', 'Price', 'Status', ''], H.shared.credits.map(function (r, i) {
      var t = S.tenants[findT(r.org)], L = t && limits(t);
      return ['<b>' + esc(r.org) + '</b>' + (r.why ? '<br><span class="muted xs">' + esc(r.why) + '</span>' : ''), r.n.toLocaleString('en-IN'), t ? t.ai.toLocaleString('en-IN') + ' of ' + L.credits.toLocaleString('en-IN') : '', esc(r.at), r.price ? money(r.price) : '<span class="muted">Not set</span>', tag(r.st, r.st === 'Price sent' ? 'amber' : r.st === 'Added' ? 'green' : null),
        r.st === 'New' ? acts(btn('Send price', 'credprice', i, 'primary'), btn('Give free', 'credfree', i), btn('Decline', 'credno', i, 'danger')) : r.st === 'Price sent' ? acts(btn('Prototype: customer accepts', 'credsim', i, 'ghost')) : ''];
    }), 'No one is waiting for credits.') + '<p class="note">The customer accepts the price on their Billing page. Nothing is charged until then.</p>');
    if (tab === 'enterprise') return card('Enterprise requests', table(['Company', '>People wanted', 'What they need', 'Phone', 'Received', 'Status', ''], H.shared.enterprise.map(function (r, i) {
      return ['<b>' + esc(r.org) + '</b>', r.people || 'Not said', esc(r.need || 'Not said'), esc(r.phone), esc(r.at), tag(r.st, r.st === 'Plan drafted' ? 'amber' : null), acts(btn('Open', 'qopen', 'enterprise|' + i))];
    }), 'No Enterprise requests.'));
    var t = QT[tab];
    return card('', table(['From', t[0], 'Received', 'Status', ''], S.q[tab].map(function (r, i) {
      var open = !closed(r.st);
      return ['<b>' + esc(r.n) + '</b>', esc(r.s), esc(r.at), tag(r.st), acts(open ? btn(r.st === 'In progress' ? 'Mark resolved' : t[1], 'qyes', tab + '|' + i, 'primary') + btn(t[2], 'qno', tab + '|' + i) : '')];
    }), 'This queue is empty.'));
  }
  /* the detail of one request: who, what, by when, whose it is, and what happened */
  function openQ(k) {
    var p = k.split('|'), q = p[0], i = +p[1], r = q === 'enterprise' ? H.shared.enterprise[i] : S.q[q][i];
    var history = function (list) { return list && list.length ? '<h3>History</h3>' + rows(list.map(function (x) { return { icon: 'clock', title: x }; })) : ''; };
    var done = closed(r.st), acts_ = {}, foot = '', title, body;
    var redo = function () { H.draw(); openQ(k); };
    var assign = function () { form({ title: 'Assign this request', verb: 'Assign', fields: [{ n: 'w', l: 'Staff member', t: 'select', o: STAFF_NAMES, v: r.who, w: true }], done: function (v) { r.who = v.w; r.log.unshift('Assigned to ' + v.w + '. (' + me() + ', today)'); log('Assigned a request: ' + r.n, ''); redo(); } }); };
    var noteAct = function (list) { return function () { form({ title: 'Add a note', verb: 'Add note', fields: [{ n: 'n', l: 'Note', t: 'textarea' }], done: function (v) { list.unshift(v.n + ' (' + me() + ', today)'); redo(); } }); }; };
    if (q === 'demo') {
      title = 'Demo request from ' + r.n;
      body = facts([['Name', esc(r.n)], ['Business', esc(r.co)], ['Phone', esc(r.ph)], ['Email', esc(r.mail)], ['Chosen time', esc(r.slot || 'No time chosen')], ['Came from', esc(r.src)], ['Received', esc(r.at)], ['Status', tag(r.st)], ['Consent to call', 'Yes, ticked on the form']]) + (r.msg ? '<div class="well">' + esc(r.msg) + '</div>' : '') + history(r.log);
      if (!done) {
        foot = btn('Not a lead', 'no', null, 'danger') + btn(r.slot ? 'Change time' : 'Choose a time', 'time') + btn('Add to sales', 'yes', null, 'primary');
        acts_.time = function () { form({ title: 'Demo time for ' + r.n, verb: 'Save time', fields: [{ n: 's', l: 'Time', t: 'select', o: slots(), v: r.slot, w: true }], done: function (v) { r.slot = v.s; r.log.unshift('Time set to ' + v.s + '. (' + me() + ', today)'); redo(); } }); };
        acts_.yes = function () { priv('Add ' + r.n + ' to sales', { verb: 'Add to sales' }, function () { r.st = 'Added to sales'; S.leads.unshift({ n: r.n, co: r.co, st: r.slot ? 'Demo booked' : 'New', src: r.src, camp: 'None', click: 'None kept', pages: 'Contact', wait: 0, own: 'Not assigned', ph: r.ph, mail: r.mail }); if (r.slot) S.demos.unshift({ n: r.n, at: r.slot, who: S.hours.hosts[0] || 'Sameer', st: 'Scheduled' }); }); };
        acts_.no = function () { priv('Mark ' + r.n + ' as not a lead', { verb: 'Not a lead', danger: true }, function () { r.st = 'Not a lead'; }); };
      }
    } else if (q === 'privacy') {
      title = 'Privacy request from ' + r.n;
      body = (r.left < 0 && !done ? banner('red', 'This answer is late. Answer today.') : '') + facts([['Asks for', esc(r.k)], ['Email', esc(r.mail)], ['Phone', esc(r.ph)], ['Received', esc(r.at)], ['Answer by', dueTag(r)], ['Assigned to', esc(r.who)], ['Identity checked', r.checked ? 'Yes, by email link' : 'Not yet'], ['Status', tag(r.st)]]) + '<div class="well">' + esc(r.msg) + '</div>' + history(r.log);
      if (!done) {
        foot = btn('Assign', 'assign') + btn('Change date', 'due') + btn('Add note', 'note') + (r.checked ? btn('Reject', 'no', null, 'danger') + btn('Mark completed', 'yes', null, 'primary') : btn('Mark identity checked', 'check', null, 'primary'));
        acts_.assign = assign; acts_.note = noteAct(r.log);
        acts_.check = function () { priv('Mark identity checked for ' + r.n, { verb: 'Mark checked' }, function () { r.checked = true; r.st = 'In progress'; r.log.unshift('Identity checked. (' + me() + ', today)'); }); };
        acts_.due = function () { form({ title: 'Change the answer date', verb: 'Save date', intro: 'Say why in the note. The person is told the new date.', fields: [{ n: 'd', l: 'Answer by', t: 'select', o: ['20 Dec 2026', '27 Dec 2026', '10 Jan 2027'], w: true }, { n: 'why', l: 'Why', t: 'textarea' }], done: function (v) { r.due = v.d; r.left = { '20 Dec 2026': 7, '27 Dec 2026': 14, '10 Jan 2027': 28 }[v.d]; r.log.unshift('Date moved to ' + v.d + ': ' + v.why + ' (' + me() + ', today)'); log('Moved a privacy answer date', v.why); redo(); } }); };
        acts_.yes = function () { priv('Complete the request from ' + r.n, { verb: 'Mark completed', intro: 'Say what was done. The person gets it by email.' }, function (v) { r.st = 'Completed'; r.log.unshift('Completed: ' + v.reason + ' (' + me() + ', today)'); }); };
        acts_.no = function () { priv('Reject the request from ' + r.n, { verb: 'Reject', danger: true, intro: 'The person sees your reason.' }, function (v) { r.st = 'Rejected'; r.log.unshift('Rejected: ' + v.reason + ' (' + me() + ', today)'); }); };
      }
    } else if (q === 'deletion') {
      var held = S.holds.some(function (h) { return h.t === r.n && h.st !== 'Released'; });
      title = 'Deletion request, ' + r.n;
      body = (held ? banner('red', 'On legal hold, cannot be deleted.') : '') + facts([['Company', esc(r.n)], ['Asked by', esc(r.by)], ['Email', esc(r.mail)], ['Received', esc(r.at)], ['Delete on', dueTag(r)], ['Assigned to', esc(r.who)], ['Export taken', esc(r.exp)], ['Legal hold', held ? 'Yes' : 'None'], ['Status', tag(r.st)]]) + '<div class="well">' + esc(r.msg) + '</div>' + history(r.log);
      if (!done) {
        foot = btn('Assign', 'assign') + btn('Add note', 'note') + (r.st === 'Scheduled' ? btn('Cancel deletion', 'stop', null, 'danger') : btn('Reject', 'no', null, 'danger') + btn('Approve as second person', 'yes', null, 'primary', null, held));
        acts_.assign = assign; acts_.note = noteAct(r.log);
        var move = function (yes, verb) { return function () { priv(verb + ': ' + r.n, { verb: verb, danger: !yes, intro: yes ? 'The waiting period starts. The owner can still cancel.' : 'Nothing is deleted.' }, function () { var a = approvalFor(r); if (a) settle(a, yes); else { r.st = yes ? 'Scheduled' : 'Rejected'; r.log.unshift(verb + '. (' + me() + ', today)'); } }); }; };
        acts_.yes = move(true, 'Approve'); acts_.no = move(false, 'Reject');
        acts_.stop = function () { priv('Cancel the deletion of ' + r.n, { verb: 'Cancel deletion' }, function () { r.st = 'Cancelled'; r.log.unshift('Deletion cancelled. (' + me() + ', today)'); }); };
      }
    } else {
      title = 'Enterprise request, ' + r.org;
      body = facts([['Company', esc(r.org)], ['People wanted', String(r.people || 'Not said')], ['What they need', esc(r.need || 'Not said')], ['Phone', esc(r.phone)], ['Received', esc(r.at)], ['Status', tag(r.st)]]) + history(r.notes);
      if (r.st !== 'Closed') {
        foot = btn('Close request', 'entclose', null, 'ghost') + btn('Log a call', 'entcall') + (r.st === 'Plan drafted' ? btn('Open the draft plan', 'open', null, 'primary') : btn('Set up Enterprise plan', 'entset', null, 'primary'));
        acts_.entcall = function () { form({ title: 'Log a call to ' + r.org, verb: 'Save call', fields: [{ n: 'n', l: 'What was agreed', t: 'textarea' }], done: function (v) { r.notes.unshift(v.n + ' (' + me() + ', today)'); if (r.st === 'New') r.st = 'Contacted'; log('Logged an Enterprise call', r.org); redo(); } }); };
        acts_.entclose = function () { H.close(); priv('Close the Enterprise request from ' + r.org, { verb: 'Close request' }, function (v) { r.st = 'Closed'; r.notes.unshift('Closed: ' + v.reason); }); };
        acts_.entset = function () {
          var base = S.plans.filter(function (x) { return x.n === 'Scale' && x.st === 'Published'; })[0];
          var draft = copy(base); draft.n = 'Enterprise'; draft.org = r.org; draft.v = 1; draft.st = 'Draft'; draft.m = 0; draft.y = 0; draft.p = r.people || base.p; draft.credits = 50000;
          S.plans.push(draft); r.st = 'Plan drafted'; log('Drafted an Enterprise plan', r.org); H.close(); A.plopen(S.plans.length - 1);
        };
        acts_.open = function () { var n = S.plans.map(function (x) { return x.org + x.n; }).indexOf(r.org + 'Enterprise'); H.close(); A.plopen(n < 0 ? 0 : n); };
      }
    }
    show(title, body, foot, acts_, true);
  }
  function requests() {
    return card('', table(['Number', 'Company', 'Subject', 'Status', ''], S.reqs.map(function (r, i) { return [r.n, esc(r.t), '<b>' + esc(r.s) + '</b>', tag(r.st), acts(btn('Open', 'sreq', i))]; })));
  }
  function openReq(i) {
    var r = S.reqs[i];
    show(r.n + ', ' + r.s, r.m.map(function (m) { var staff = m[0] === 'Asha' || m[0] === me(); return '<div class="bubble' + (staff ? ' bubble--out' : '') + '">' + esc(m[1]) + '<span class="by">' + esc(m[0]) + '</span></div>'; }).join('') +
      '<div class="field"><label for="sr-text">Reply</label><textarea class="textarea" id="sr-text" name="reply" rows="4">' + esc(r.draft) + '</textarea><span class="help" data-rerr>' + (r.draft ? 'Drafted by AI. Read and change it. Nothing is sent until you press Send.' : '') + '</span></div>' + (S.ai !== 'On' ? aiBlock('') : ''),
      btn('Draft a reply', 'draft', null, null, 'bolt', S.ai !== 'On') + btn('Mark resolved', 'res') + btn('Send reply', 'send', null, 'primary'), {
        draft: function () { r.draft = 'Hello, thank you for telling us. We checked the invoice settings for ' + r.t + '. Please reply with the correct details and we will fix it today.'; openReq(i); },
        send: function () { var v = $('#sr-text').value.trim(); if (!v) { $('#cx-dlg [data-rerr]').textContent = 'Type a reply first.'; return; } r.m.push([me(), v]); r.draft = ''; r.st = 'Waiting'; log('Replied to ' + r.n, ''); openReq(i); H.draw(); say('Reply added.'); },
        res: function () { r.st = 'Resolved'; H.close(); H.draw(); say('Marked resolved.'); }
      }, true);
  }

  /* ================= plans and money ================= */
  function plans() {
    return banner('', 'A published plan is never edited. Make a new version, change it, then publish it.') + card('', table(['Plan', '>Version', 'Status', '>Monthly', '>Yearly', '>People', '>Workspaces', '>Numbers', '>AI credits', ''], S.plans.map(function (p, i) {
      return ['<b>' + p.n + '</b>' + (p.org ? '<br><span class="muted xs">For ' + esc(p.org) + '</span>' : ''), p.v, tag(p.st), p.m ? money(p.m) : 'Not set', p.y ? money(p.y) : 'Not set', p.p || 'Not set', p.w || 'Not set', p.num || 'Not set', p.credits ? p.credits.toLocaleString('en-IN') : 'Not set', acts(p.st === 'Draft' ? btn('Edit', 'plopen', i) + btn('Publish', 'ppub', i, 'primary') + (p.n === 'Enterprise' ? btn('Assign', 'passign', i) : '') : btn('View', 'plopen', i) + (p.st === 'Published' ? btn('New version', 'pdup', i) + btn('Assign', 'passign', i) : ''))];
    }))) + '<p class="note">Prices are before 18% GST.</p>';
  }
  function binp(path, value, label, type, off) { return '<input class="input" data-bind="' + path + '" type="' + (type || 'text') + '" autocomplete="off" aria-label="' + esc(label) + '" value="' + esc(value) + '"' + (off ? ' readonly' : '') + '>'; }
  function barea(path, value, label, n) { return '<textarea class="textarea" rows="' + (n || 3) + '" data-bind="' + path + '" aria-label="' + esc(label) + '">' + esc(value) + '</textarea>'; }
  function bsel(path, options, value, label, off) { return '<select class="select" data-bind="' + path + '" data-act="redraw" aria-label="' + esc(label) + '"' + (off ? ' disabled' : '') + '>' + options.map(function (o) { return '<option' + (o === value ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'; }
  function bchk(path, on, text, off) { return '<label class="check"><input type="checkbox" data-bind="' + path + '"' + (on ? ' checked' : '') + (off ? ' disabled' : '') + '>' + esc(text) + '</label>'; }
  function planEdit() {
    var p = S.pldraft || copy(S.plans[0]), ro = p.st !== 'Draft';
    var n = function (k, label, help) { return field(label, binp('pl.' + k, p[k] === undefined ? '' : p[k], label, 'number', ro), help); };
    var ad = function (k, label) { return field(label, binp('pl.addon.' + k, p.addon[k], label, 'number', ro)); };
    return (ro ? banner('', p.st + ' plans cannot be changed. Make a new version to change it.') : '') + (S.plerr ? banner('red', S.plerr) : '') +
      '<div class="grid-2">' + card('Price', field('Plan name', binp('pl.n', p.n, 'Plan name', 'text', ro || !!p.org)) + '<div class="grid-2">' + n('m', 'Monthly price, ₹') + n('y', 'Yearly price, ₹', 'Two months free is usual') + n('trial', 'Trial days') + '</div>') +
      card('Limits and AI credits', '<div class="grid-2">' + n('p', 'People') + n('w', 'Workspaces') + n('num', 'Phone and WhatsApp numbers') + n('dom', 'Custom domains included') + n('storage', 'Storage, GB') + n('partners', 'Channel partners') + '</div>' + n('credits', 'AI credits a month', 'Resets on the 1st. AI stops at the limit; everything else works.')) + '</div>' +
      card('Modules in this plan', '<div class="cx-checks">' + ALLMODS.map(function (m) { return bchk('pl.mods.' + m, p.mods[m], m, ro); }).join('') + '</div><p class="note">A module outside the plan can still be requested by the customer.</p>') +
      card('Add-on prices, ₹ a month', '<div class="grid-4">' + ad('dom', 'Custom domain') + ad('num', 'Extra number') + ad('person', 'Extra person') + ad('credits', '1,000 extra AI credits') + '</div>');
  }
  function usagePage() {
    var u = S.usage, k = u.per === 'Last month' ? 0.82 : 1, money_ = allowed('adm-billing');
    var list = S.tenants.map(function (t, i) {
      var L = limits(t), used = { people: t.people, ws: t.ws.length, numbers: t.numbers, credits: Math.round(t.ai * k), storage: t.storage };
      /* a plan with one workspace or one number is full by design, so that alone is not "near" */
      var worst = Math.max.apply(null, Object.keys(used).map(function (x) { var r = L[x] ? used[x] / L[x] : 0; return L[x] <= 1 && r <= 1 ? 0 : r; }));
      return { t: t, i: i, L: L, u: used, state: worst > 1 ? 'Over limit' : worst >= 0.8 ? 'Near limit' : 'Within limits' };
    });
    var all = function (x) { return list.reduce(function (a, r) { return a + r.u[x]; }, 0); };
    var shown = list.filter(function (r) { return !u.near || r.state !== 'Within limits'; });
    var cell = function (a, b, unit) { return '<div class="row">' + H.meter(a, b || 1) + '<span>' + a.toLocaleString('en-IN') + ' of ' + b.toLocaleString('en-IN') + (unit || '') + '</span></div>'; };
    return '<div class="grid-4">' + kpi('People', String(all('people')), 'across ' + list.length + ' companies') + kpi('Workspaces', String(all('ws')), all('numbers') + ' numbers') + kpi('AI credits used', all('credits').toLocaleString('en-IN'), u.per.toLowerCase()) + (money_ ? kpi('AI cost', money(Math.round(all('credits') * 0.42)), 'sample rate') : kpi('Storage', all('storage') + ' GB', 'all companies')) + '</div>' +
      card('AI credits by company', bars(list.map(function (r) { return [r.t.n, r.u.credits]; }))) +
      card('Usage against limits', H.find('Search companies') + '<div class="row"><button type="button" class="chip" data-act="usagenear" aria-pressed="' + u.near + '">Near or over a limit</button></div>' + table(['Company', 'Plan', 'People', 'Workspaces', 'Numbers', 'AI credits', 'Storage', 'State', ''], shown.map(function (r) {
        return ['<b>' + esc(r.t.n) + '</b>', r.t.plan, cell(r.u.people, r.L.people), cell(r.u.ws, r.L.ws), cell(r.u.numbers, r.L.numbers), cell(r.u.credits, r.L.credits), cell(r.u.storage, r.L.storage, ' GB'), tag(r.state, r.state === 'Over limit' ? 'red' : r.state === 'Near limit' ? 'amber' : 'green'), acts(btn('Open', 'tenant', r.i))];
      }), 'No company is near a limit.') + '<p class="note">Near means 80% or more. Over means an add-on or a bigger plan is needed; nothing is switched off without a warning.</p>');
  }
  var MST = ['draft', 'preview', 'available', 'coming_soon', 'deprecated', 'retired'], PST = ['available', 'partner_required', 'unavailable'];
  function catalog() {
    return card('Modules', table(['Module', 'Status', 'On by default', 'Enforced'], S.mods.map(function (m, i) { return ['<b>' + esc(m.n) + '</b>', sel('mst', MST, m.st, 'Status of ' + m.n, i), sw('mdef', i, m.def, m.n + ' on by default'), sw('menf', i, m.enf, m.n + ' enforced')]; })) + '<p class="note">Enforced means the server refuses requests when the module is off.</p>') +
      card('Integration providers', table(['Provider', 'Availability'], S.providers.map(function (p, i) { return ['<b>' + esc(p.n) + '</b>', sel('pst', PST, p.st, 'Availability of ' + p.n, i)]; })) + '<p class="note">partner_required means the portal must approve us before customers can connect.</p>');
  }
  /* GST: the same state as VelBEE pays CGST and SGST, any other state pays IGST */
  function gst(v) {
    var t = S.tenants[findT(v.t)], state = t ? t.state : 'Telangana', local = state === S.keep.sstate, tax = Math.round(v.base * 0.18);
    return { state: state, local: local, tax: tax, total: v.base + tax, lines: local ? [['CGST 9%', tax / 2], ['SGST 9%', tax / 2]] : [['IGST 18%', tax]] };
  }
  function invList() { var f = S.ifl; return S.invs.filter(function (v) { return (f.st === 'All statuses' || v.st === f.st) && (f.t === 'All companies' || v.t === f.t) && (f.m === 'All months' || v.month === f.m); }); }
  function billing(tab) {
    if (tab === 'subs') return gstinWarn() + card('', table(['Company', 'Plan', 'Period', '>Price before GST', 'Status', 'Next date', ''], S.subs.map(function (s, i) { var t = S.tenants[findT(s[0])], p = t && planOf(t); return ['<b>' + esc(s[0]) + '</b>', s[1] + (p ? '<br><span class="muted xs">Version ' + p.v + '</span>' : ''), s[2], p ? money(s[2] === 'Yearly' ? p.y : p.m) : '', tag(s[3]), s[4], acts(btn('Change', 'subch', i))]; })));
    if (tab === 'invoices') {
      var list = invList(), sum = list.reduce(function (a, v) { return a + gst(v).total; }, 0);
      var pick = function (k, label, opts) { return field(label, sel('ifl', opts, S.ifl[k], label, k)); };
      return gstinWarn() + card('Invoices', '<div class="grid-3">' + pick('st', 'Status', ['All statuses', 'Paid', 'Past due', 'Void']) + pick('t', 'Company', ['All companies'].concat(S.tenants.map(function (t) { return t.n; }))) + pick('m', 'Month', ['All months', 'December', 'November', 'October']) + '</div>' + H.find('Search invoices') +
        table(['Number', 'Company', 'Date', 'Due', '>Before GST', '>With GST', 'Status', ''], list.map(function (v) {
          var g = gst(v), i = S.invs.indexOf(v);
          return ['<b>' + v.no + '</b>', esc(v.t), v.date, v.due, money(v.base), money(g.total) + '<br><span class="muted xs">' + (g.local ? 'CGST + SGST' : 'IGST') + '</span>', tag(v.st), acts(btn('View', 'inv', i), btn('Credit note', 'cnew', i))];
        }), 'No invoice matches these filters.') + '<p class="muted">' + list.length + ' invoices, ' + money(sum) + ' with GST.</p>', btn('Export CSV', 'invcsv', null, null, 'download'));
    }
    if (tab === 'payments') return card('', table(['Date', 'Company', '>Amount', 'How', 'Result', ''], S.pays.map(function (p, i) { return [p[0], esc(p[1]), money(p[2]), p[3], tag(p[4]), p[4] === 'Success' ? acts(btn('Refund', 'refund', i)) : '']; })));
    if (tab === 'refunds') return card('Refunds', table(['Date', 'Company', '>Amount', 'Status'], S.refunds.map(function (r) { return [r[0], esc(r[1]), money(r[2]), tag(r[3]) + (r[3] === 'Waiting' ? ' <a class="link" href="#adm-approvals">In approvals</a>' : '')]; }))) + card('Credit notes', table(['Number', 'Company', '>Amount', 'Reason'], S.cnotes.map(function (c) { return [c[0], esc(c[1]), money(c[2]), esc(c[3])]; })));
    if (tab === 'remind') return card('When reminders are sent', S.remind.map(function (r, i) { return '<div class="row row--between"><span>' + esc(r[0]) + '</span>' + sw('remsw', i, r[1], r[0]) + '</div>'; }).join('') + '<p class="note">Sent by email to the billing address of the company. A paid invoice gets none.</p>') +
      card('Unpaid invoices', table(['Invoice', 'Company', 'Due', '>With GST', ''], S.invs.filter(function (v) { return v.st === 'Past due'; }).map(function (v) { return ['<b>' + v.no + '</b>', esc(v.t), v.due, money(gst(v).total), acts(btn('Send reminder', 'remsend', S.invs.indexOf(v), 'primary', 'send', !H.shared.seller.gstin))]; }), 'Nothing is overdue.')) +
      card('Reminder log', table(['Sent', 'Invoice', 'Company', 'Which', 'Result'], S.reminded.map(function (r) { return [r[0], r[1], esc(r[2]), esc(r[3]), tag(r[4])]; }), 'No reminders sent yet.'));
    return card('Unapplied payments', table(['Received', 'Payer', '>Amount', 'Status', ''], S.unapplied.map(function (u, i) { return [u.d, esc(u.t), money(u.a), tag(u.st), u.st === 'Open' ? acts(btn('Match to invoice', 'match', i, 'primary'), btn('Refund', 'urefund', i)) : '']; }), 'Every payment is matched.'));
  }
  var TAX = { sname: 'VelBEE', saddr: 'Office address, Hyderabad 500081', sgstin: '36AAAAA0000A1Z5', sac: '998314', sstate: 'Telangana', trial: '14', grace: '7', ro: '30' };
  Object.keys(TAX).forEach(function (k) { S.keep[k] = TAX[k]; });
  function taxPage() {
    var k = S.keep, have = !!H.shared.seller.gstin;
    return gstinWarn() + '<div class="grid-2">' + card('Tax and invoicing', field('Supplier name', input('sname', k.sname, 'Supplier name')) + field('Supplier address', input('saddr', k.saddr, 'Supplier address')) + field('VelBEE\'s GSTIN', input('sgstin', k.sgstin, 'Supplier GSTIN'), '15 characters. Invoices cannot be issued until it is saved.') + '<div class="grid-2">' + field('SAC code', input('sac', k.sac, 'SAC code')) + field('State', sel('sstate', ['Telangana', 'Andhra Pradesh', 'Karnataka', 'Maharashtra'], k.sstate, 'State')) + '</div>' + acts(btn('Save tax details', 'savetax', null, 'primary'), btn(have ? 'Prototype: show GSTIN not saved' : 'Prototype: fill a sample GSTIN', 'gstdemo', null, 'ghost')), tag(have ? 'Saved' : 'Not saved', have ? 'green' : 'red')) +
      card('Commercial rules', field('Trial length, days', input('trial', k.trial, 'Trial days', 'number')) + field('Grace after a missed payment, days', input('grace', k.grace, 'Grace days', 'number')) + field('Read only before closing, days', input('ro', k.ro, 'Read only days', 'number')) + '<p class="note">Sample values. They apply to new subscriptions and new missed payments.</p>' + acts(btn('Save rules', 'saverules', null, 'primary'))) + '</div>';
  }
  function bars(list, unit) {
    var max = Math.max.apply(null, list.map(function (x) { return x[1]; }));
    return '<div class="stack gap-md">' + list.map(function (x) { return '<div class="usage"><div class="row row--between"><span>' + esc(x[0]) + '</span><b>' + (unit === '₹' ? money(x[1]) : x[1].toLocaleString('en-IN') + (unit || '')) + '</b></div><div class="progress"><i style="width:' + Math.round(x[1] / max * 100) + '%"></i></div></div>'; }).join('') + '</div>';
  }
  function reports(tab) {
    if (tab === 'activation') return card('Activation, last 30 days', bars([['Signed up', 42], ['Created a workspace', 40], ['Invited a second person', 27], ['First lead captured', 22], ['First site visit booked', 14]]));
    if (tab === 'growth') return '<div class="grid-2">' + card('New companies by month', bars([['September', 18], ['October', 26], ['November', 31], ['December so far', 17]])) + card('Website', bars([['Visits', 3040], ['Demo requests', 67], ['Demos done', 31], ['Subscribed', 9]])) + '</div>';
    if (tab === 'revenue') return card('Revenue before GST', bars([['September', 184000], ['October', 212000], ['November', 241000], ['December so far', 96000]], '₹'));
    if (tab === 'recon') return card('Reconciliation with PayU, last run today 3:00 am', table(['Check', '>Count', 'Result'], [['Payments at PayU', 41, tag('Ok')], ['Matched to invoices', 39, tag('Ok')], ['Not matched', 2, tag('Needs attention')]]) + acts(btn('Run again', 'recon', null, null, 'refresh'), '<a class="btn" href="#adm-billing">Open unapplied payments</a>'));
    return card('Ad spend and visits', table(['Channel', '>Spend', '>Visits', '>Demo requests', 'Period'], S.ad.map(function (a) { return ['<b>' + esc(a[0]) + '</b>', money(a[1]), a[2].toLocaleString('en-IN'), a[3], a[4]]; })) + acts(btn('Add ad spend', 'adnew', null, 'primary', 'plus'))) +
      '<div class="grid-2">' + card('Google conversions', '<p>Upload this CSV in Google Ads. It lists click ids for demos and subscriptions.</p>' + acts(btn('Download CSV', 'convcsv', null, null, 'download'))) + card('Meta conversions', tag('Ready to connect') + '<p>Sends demo and subscription events to Meta once the pixel is set up.</p>' + acts(btn('Set up', 'metaconv'))) + '</div>';
  }

  /* ================= website ================= */
  var SECT = ['Hero', 'Feature rows', 'Index list', 'FAQ', 'CTA', 'Pricing from plans', 'Sample screen', 'Flow map', 'Picture', 'Table', 'Legal'];
  /* lists a section type holds: key, label, control */
  var ITEMS = {
    'Feature rows': ['row', [['a', 'Heading'], ['b', 'Text', 'area'], ['img', 'Image', 'img']]],
    'Index list': ['item', [['a', 'Title'], ['b', 'Text', 'area'], ['c', 'Link']]],
    FAQ: ['question', [['a', 'Question'], ['b', 'Answer', 'area']]],
    'Flow map': ['step', [['a', 'Step'], ['b', 'What happens']]]
  };
  var HAS_TEXT = ['Hero', 'CTA', 'Pricing from plans', 'Sample screen', 'Picture', 'Legal'], HAS_BTN = ['Hero', 'CTA'], HAS_IMG = ['Hero', 'Sample screen', 'Picture'];
  function sec(type, h, t, more) { return Object.assign({ type: type, h: h, t: t || '', buttons: [], items: [], image: 'No image', plans: ['Starter', 'Growth', 'Scale'], period: 'Monthly', hi: 'Growth', cols: ['Feature', 'Starter', 'Growth'], rows: [['', '', '']], doc: 'Privacy policy' }, more || {}); }
  function it(a, b, c) { return { a: a, b: b || '', c: c || '', img: 'No image' }; }
  function mkPage(n, u, st, title, desc, secs) {
    var p = { n: n, u: u, st: st, title: title, desc: desc, secs: secs, dirty: st === 'Draft', vers: [] };
    if (st !== 'Draft') {
      var older = copy(secs).filter(function (s) { return s.type !== 'FAQ'; }); if (older[0]) older[0].h = 'Never lose a site visit again';
      p.vers = [{ v: 3, at: '8 Dec', by: 'Nikhil', title: title, desc: desc, secs: copy(secs) }, { v: 2, at: '20 Nov', by: 'Nikhil', title: title, desc: 'An earlier description.', secs: older }];
    }
    return p;
  }
  var BOOK = { l: 'Book a demo', u: '/contact' };
  S.pages = [
    mkPage('Home', '/', 'Published', 'VelBEE: sales workspace for builders and brokers', 'Leads, site visits and bookings in one place for real estate teams.', [
      sec('Hero', 'Every lead, visit and booking in one place', 'Sales workspace for builders and brokers.', { buttons: [BOOK, { l: 'See pricing', u: '/pricing' }], image: 'hero-dashboard.png' }),
      sec('Feature rows', 'Answer faster', '', { items: [it('One list for every enquiry', 'Leads from portals and ads land in one place.'), it('A call-back for every buyer', 'Each new lead shows who should call and by when.')] }),
      sec('Pricing from plans', 'Plans', 'Prices are read from published plans.'),
      sec('FAQ', 'Common questions', '', { items: [it('Can I move my old leads?', 'Yes, from a sheet.'), it('Do I need a new WhatsApp number?', 'No. Your number can be connected.')] }),
      sec('CTA', 'See it on your own leads', 'Book a demo', { buttons: [BOOK] })]),
    mkPage('Builders', '/builders', 'Published', 'VelBEE for builders', 'Projects, units, visits and bookings for builder sales teams.', [
      sec('Hero', 'Sell your project, unit by unit', 'Inventory, visits and bookings together.', { buttons: [BOOK], image: 'builders-site-visit.jpg' }),
      sec('Flow map', 'From enquiry to booking', '', { items: [it('Enquiry', 'Portal, ad or walk-in'), it('Site visit', 'Booked and reminded'), it('Booking', 'Unit held and approved')] }),
      sec('Table', 'What builders use', '', { cols: ['Feature', 'Growth', 'Scale'], rows: [['Inventory and price list', 'Yes', 'Yes'], ['Channel partners', '100', '500']] })]),
    mkPage('Brokers', '/brokers', 'Published', 'VelBEE for brokers', 'Match buyers to builder stock and your own listings.', [
      sec('Hero', 'Match every buyer to a home', 'Your listings and builder stock in one search.', { buttons: [BOOK], image: 'brokers-team.jpg' }),
      sec('Index list', 'Start here', '', { items: [it('Connect with builders', 'Ask for access to their projects.', '/brokers#builders'), it('Add your listings', 'Resale and rental homes.', '/brokers#listings')] })]),
    mkPage('Pricing', '/pricing', 'Published', 'VelBEE pricing', 'Plans for teams of every size.', [sec('Pricing from plans', 'Pick a plan', 'GST is added.'), sec('CTA', 'Need your own limits?', 'Ask about Enterprise.', { buttons: [{ l: 'Contact us', u: '/contact' }] })]),
    mkPage('Contact', '/contact', 'Published', 'Contact VelBEE', 'Book a demo or ask a question.', [sec('Hero', 'Talk to us', 'Choose a time for a demo.')]),
    mkPage('Ads landing page', 'ads.velbee.com', 'Draft', 'VelBEE demo', 'See VelBEE on your own leads.', [sec('Hero', 'Stop losing enquiries', 'One list, one call-back for each.', { buttons: [BOOK] }), sec('Picture', 'The shared inbox', 'A real product screen goes here.', { image: 'inbox-screen.png' })])
  ];
  function artSvg(name) {
    var screen = /screen|inbox|dashboard/i.test(name);
    return '<svg viewBox="0 0 160 90" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">' + (screen
      ? '<rect x="14" y="10" width="132" height="70" rx="4"/><path d="M42 10v70M42 30h104M52 42h40M52 54h70M52 66h30M22 24h12M22 36h12M22 48h12"/>'
      : '<path d="M10 78h140M44 78V16h32v62M84 78V32h32v46M122 78V58h16v20M44 30h32M44 44h32M44 58h32M84 46h32M84 62h32"/><circle cx="24" cy="66" r="7"/><path d="M24 73v5"/>') + '</svg>';
  }
  function art(file) {
    var m = S.media.filter(function (x) { return x.f === file; })[0];
    if (!file || file === 'No image') return '';
    return '<div class="cx-art" role="img" aria-label="' + esc((m && m.alt) || 'Picture without a description') + '">' + artSvg(file) + '</div>' + (!m || m.st !== 'Added' ? '<span class="help">' + esc(file) + ' is not uploaded yet. The drawing holds its place.</span>' : '');
  }
  function images() { return ['No image'].concat(S.media.map(function (m) { return m.f; })); }
  function summary(s) {
    if (ITEMS[s.type]) return s.items.length + ' ' + ITEMS[s.type][0] + (s.items.length === 1 ? '' : 's') + ': ' + s.items.map(function (x) { return x.a; }).join(', ');
    if (s.type === 'Table') return s.rows.length + ' rows: ' + s.cols.join(', ');
    if (s.type === 'Pricing from plans') return 'Shows ' + s.plans.join(', ') + '. ' + s.hi + ' is highlighted.';
    if (s.type === 'Legal') return 'Shows the published ' + s.doc.toLowerCase() + '.';
    return s.t + (s.buttons.length ? ' Buttons: ' + s.buttons.map(function (b) { return b.l; }).join(', ') + '.' : '') + (s.image !== 'No image' ? ' Image: ' + s.image + '.' : '');
  }
  function website() {
    return card('', H.find('Search pages') + table(['Page', 'Address', 'Status', 'Version', ''], S.pages.map(function (p, i) { return ['<b>' + esc(p.n) + '</b>', esc(p.u), tag(p.st, p.st === 'Unpublished' ? 'line' : null) + (p.dirty && p.st === 'Published' ? ' ' + tag('Unpublished changes', 'amber') : ''), p.vers.length ? p.vers[0].v : 'None', acts(btn('Edit', 'pageopen', i, null, 'edit'), btn('Preview', 'pageprev', i, null, 'eye'))]; }), 'No pages yet.'));
  }
  function listHead(label, n, i, key) {
    return '<header><b>' + label + ' ' + (i + 1) + '</b><span class="row">' + U.iconBtn('itup', key + '.' + i, 'chevron-left', 'Move ' + label.toLowerCase() + ' up', i === 0) + U.iconBtn('itdown', key + '.' + i, 'chevron-right', 'Move ' + label.toLowerCase() + ' down', i === n - 1) + U.iconBtn('itdrop', key + '.' + i, 'trash', 'Remove ' + label.toLowerCase()) + '</span></header>';
  }
  function editor() {
    var s = S.sdraft, out = field('Section type', bsel('sec.type', SECT, s.type, 'Section type')) + field('Heading', binp('sec.h', s.h, 'Heading'));
    if (HAS_TEXT.indexOf(s.type) > -1) out += field(s.type === 'Sample screen' || s.type === 'Picture' ? 'Caption' : 'Text', barea('sec.t', s.t, 'Text', 2));
    if (HAS_IMG.indexOf(s.type) > -1) out += field('Image', bsel('sec.image', images(), s.image, 'Image'), 'Upload and describe images under Media.') + art(s.image);
    if (ITEMS[s.type]) {
      var spec = ITEMS[s.type], name = spec[0].charAt(0).toUpperCase() + spec[0].slice(1);
      out += s.items.map(function (x, i) {
        return '<div class="cx-item-row">' + listHead(name, s.items.length, i, 'items') + spec[1].map(function (f) {
          var path = 'sec.items.' + i + '.' + f[0], label = name + ' ' + (i + 1) + ' ' + f[1].toLowerCase();
          return field(f[1], f[2] === 'area' ? barea(path, x[f[0]], label, 2) : f[2] === 'img' ? bsel(path, images(), x.img, label) : binp(path, x[f[0]], label));
        }).join('') + '</div>';
      }).join('') + acts(btn('Add ' + spec[0], 'itadd', 'items', null, 'plus'));
    }
    if (HAS_BTN.indexOf(s.type) > -1) out += s.buttons.map(function (b, i) {
      return '<div class="cx-item-row">' + listHead('Button', s.buttons.length, i, 'buttons') + '<div class="grid-2">' + field('Words', binp('sec.buttons.' + i + '.l', b.l, 'Button ' + (i + 1) + ' words')) + field('Goes to', binp('sec.buttons.' + i + '.u', b.u, 'Button ' + (i + 1) + ' address')) + '</div></div>';
    }).join('') + acts(btn('Add button', 'itadd', 'buttons', null, 'plus', s.buttons.length >= 3));
    if (s.type === 'Pricing from plans') {
      var pub = S.plans.filter(function (p) { return p.st === 'Published'; });
      out += '<div class="field"><span class="label">Plans to show</span><div class="cx-checks">' + pub.map(function (p) { return '<label class="check"><input type="checkbox" data-act="planpick" data-i="' + p.n + '"' + (s.plans.indexOf(p.n) > -1 ? ' checked' : '') + '>' + esc(p.n + ', ' + money(p.m) + ' a month') + '</label>'; }).join('') + '</div></div>' +
        '<div class="grid-2">' + field('Highlight', bsel('sec.hi', ['None'].concat(s.plans), s.hi, 'Highlighted plan')) + field('Show first', bsel('sec.period', ['Monthly', 'Yearly'], s.period, 'Billing period shown first')) + '</div>';
    }
    if (s.type === 'Table') {
      var cols = 'style="--cols:' + s.cols.length + '"';
      out += '<div class="field"><span class="label">Column headings</span><div class="cx-cells" ' + cols + '>' + s.cols.map(function (c, i) { return binp('sec.cols.' + i, c, 'Column ' + (i + 1) + ' heading'); }).join('') + '<span></span></div></div>' +
        '<div class="field"><span class="label">Rows</span>' + s.rows.map(function (r, i) { return '<div class="cx-cells" ' + cols + '>' + r.map(function (c, j) { return binp('sec.rows.' + i + '.' + j, c, 'Row ' + (i + 1) + ', ' + (s.cols[j] || 'column ' + (j + 1))); }).join('') + U.iconBtn('rowdrop', i, 'trash', 'Remove row ' + (i + 1)) + '</div>'; }).join('') + '</div>' +
        acts(btn('Add row', 'rowadd', null, null, 'plus'), btn('Add column', 'coladd', null, null, 'plus', s.cols.length >= 5), btn('Remove last column', 'coldrop', null, 'ghost', null, s.cols.length <= 2));
    }
    if (s.type === 'Legal') out += field('Document', bsel('sec.doc', S.legal.map(function (l) { return l.n; }), s.doc, 'Legal document'));
    return '<div class="well stack cx-edit">' + (S.serr ? banner('red', S.serr) : '') + out + acts(btn('Save section', 'secsave', null, 'primary'), btn('Cancel', 'seccancel', null, 'ghost')) + '</div>';
  }
  function pageEdit(tab) {
    var p = S.pages[S.page];
    if (tab === 'versions') return card('Version history', table(['Version', 'Published', 'By', 'What is on it', ''], p.vers.map(function (v, i) { return [v.v, v.at, v.by, v.secs.length + (v.secs.length === 1 ? ' section' : ' sections'), acts(btn('View', 'vview', i, null, 'eye'), i === 0 && p.st === 'Published' ? tag('Live') : btn('Roll back', 'rollback', i))]; }), 'Nothing has been published yet.'));
    if (tab === 'settings') return card('Page settings', (S.pgerr ? banner('red', S.pgerr) : '') + field('Page name, used here only', binp('pg.n', S.pgdraft.n, 'Page name')) + field('Page title', binp('pg.title', S.pgdraft.title, 'Page title'), 'Shown on the browser tab and in search results.') + field('Description', barea('pg.desc', S.pgdraft.desc, 'Description', 2), 'One or two lines for search results, up to 160 characters.') + field('Address', binp('pg.u', S.pgdraft.u, 'Page address', 'text', p.u === '/'), p.u === '/' ? 'The home page address cannot change.' : 'Changing it adds a redirect from the old address.') + acts(btn('Save page settings', 'pgsave', null, 'primary'))) +
      card('Take down or delete', (p.u === '/' ? '<p class="muted">The home page cannot be taken down or deleted.</p>' : '<p>Unpublish takes the page off the website and keeps the draft. Delete removes the page and its versions.</p>' + acts(btn('Unpublish', 'pgunpub', null, null, null, p.st !== 'Published'), btn('Delete page', 'pgdel', null, 'danger', 'trash'))));
    return (S.aidraft ? card('AI draft, held for your review', '<p class="cx-pre">' + esc(S.aidraft) + '</p>' + acts(btn('Add to the page', 'aiuse', null, 'primary'), btn('Discard', 'aidrop', null, 'ghost'))) : '') +
      card('Sections', (p.secs.length ? '' : '<p class="muted">This page has no sections yet.</p>') + p.secs.map(function (s, i) {
        if (S.sedit === i) return editor();
        return '<div class="well stack"><div class="row row--between"><span class="tag tag--line">' + esc(s.type) + '</span><div class="row">' + U.iconBtn('secup', i, 'chevron-left', 'Move section up', i === 0 || S.sedit != null) + U.iconBtn('secdown', i, 'chevron-right', 'Move section down', i === p.secs.length - 1 || S.sedit != null) + U.iconBtn('secedit', i, 'edit', 'Edit section', S.sedit != null) + U.iconBtn('secdrop', i, 'trash', 'Remove section', S.sedit != null) + '</div></div><b>' + esc(s.h) + '</b><p class="muted">' + esc(summary(s)) + '</p></div>';
      }).join('') + (S.sedit === p.secs.length ? editor() : '') + (S.sedit == null ? acts(btn('Add section', 'secnew', null, null, 'plus'), '<span data-ai>' + btn('Draft page copy with AI', 'aidraft', null, null, 'bolt', S.ai !== 'On') + '</span>') : '') + (S.ai !== 'On' ? aiBlock('') : ''));
  }
  function renderSec(s) {
    var btns = s.buttons.length ? '<div class="row">' + s.buttons.map(function (b, i) { return '<span class="btn' + (i ? '' : ' btn--primary') + '">' + esc(b.l) + '</span>'; }).join('') + '</div>' : '';
    var body = '';
    if (s.type === 'FAQ') body = rows(s.items.map(function (x) { return { title: x.a, sub: x.b }; }));
    else if (s.type === 'Flow map') body = rows(s.items.map(function (x, i) { return { icon: 'check', title: (i + 1) + '. ' + x.a, sub: x.b }; }));
    else if (s.type === 'Index list') body = rows(s.items.map(function (x) { return { title: x.a, sub: x.b + (x.c ? ' ' + x.c : '') }; }));
    else if (s.type === 'Feature rows') body = s.items.map(function (x) { return '<div class="stack"><b>' + esc(x.a) + '</b><p>' + esc(x.b) + '</p>' + art(x.img) + '</div>'; }).join('');
    else if (s.type === 'Table') body = table(s.cols, s.rows.map(function (r) { return r.map(esc); }), 'No rows.');
    else if (s.type === 'Pricing from plans') body = '<div class="grid-3">' + S.plans.filter(function (p) { return p.st === 'Published' && s.plans.indexOf(p.n) > -1; }).map(function (p) { return '<div class="well stack"><b>' + p.n + '</b>' + (s.hi === p.n ? tag('Most chosen', 'brand') : '') + '<span class="kpi-val">' + money(s.period === 'Yearly' ? p.y : p.m) + '</span><span class="muted xs">a ' + (s.period === 'Yearly' ? 'year' : 'month') + ', plus GST. ' + p.p + ' people, ' + p.credits.toLocaleString('en-IN') + ' AI credits.</span></div>'; }).join('') + '</div>';
    else if (s.type === 'Legal') body = '<p class="muted">The published ' + esc(s.doc.toLowerCase()) + ' shows here in full.</p>';
    return '<div class="cx-pv ' + (s.type === 'CTA' ? 'card card--brand' : 'well') + '"><b>' + esc(s.h) + '</b>' + (s.t ? '<p>' + esc(s.t) + '</p>' : '') + (s.image !== 'No image' && HAS_IMG.indexOf(s.type) > -1 ? art(s.image) : '') + body + btns + '</div>';
  }
  function showPage(label, title, desc, u, secs) {
    show(label, '<div class="stack"><b>' + esc(title) + '</b><span class="muted xs">' + esc(u) + '. ' + esc(desc) + '</span></div>' + (secs.map(renderSec).join('') || '<p class="muted">This page has no sections yet.</p>'), '', {}, true);
  }
  function prevPage(i) { var p = S.pages[i]; showPage('Preview, ' + p.n, p.title, p.desc, p.u, p.secs); }
  function media() {
    return card('', H.find('Search images') + table(['Picture', 'File and where it is used', 'Description for screen readers', 'Status', ''], S.media.map(function (m, i) {
      return ['<div class="cx-thumb">' + artSvg(m.f) + '</div>', '<b>' + esc(m.f) + '</b><br><span class="muted xs">' + esc(m.use) + '</span>', m.alt ? esc(m.alt) : tag('No description', 'red'), tag(m.st, m.st === 'Added' ? 'green' : 'amber'), '<div class="cx-pick">' + btn('Preview', 'mprev', i, null, 'eye') + btn('Edit text', 'malt', i) + btn(m.st === 'Added' ? 'Replace' : 'Upload', 'mup', i, null, 'upload') + btn('Remove', 'mdel', i, 'danger') + '</div>'];
    }), 'No images yet.') + '<p class="note">Real product screens and site photos are still needed. Drawings hold their place.</p>');
  }
  function sharedPage(tab) {
    if (tab === 'redirects') return card('Redirects', table(['From', 'To', 'Type', ''], S.redirects.map(function (r, i) { return [esc(r[0]), esc(r[1]), r[2], acts(btn('Remove', 'rdel', i, 'danger'))]; }), 'No redirects yet.'), btn('Add redirect', 'radd', null, 'primary', 'plus'));
    return card('Header, footer and shared text', field('Header links', input('header', S.shared.header, 'Header links')) + field('Footer text', input('footer', S.shared.footer, 'Footer text')) + field('Main button text', input('cta', S.shared.cta, 'Main button text')) + '<p class="note">These show on every page.</p>' + acts(btn('Publish shared content', 'savesh', null, 'primary')));
  }
  Object.keys(S.shared).forEach(function (k) { S.keep[k] = S.shared[k]; });
  var LS = { entity: 'VelBEE', laddr: 'Office address, Hyderabad 500081', officer: 'Grievance officer name, grievance@velbee.example', courts: 'Hyderabad' };
  Object.keys(LS).forEach(function (k) { S.keep[k] = LS[k]; });
  function legal(tab) {
    if (tab === 'settings') return card('Legal settings', field('Company entity', input('entity', S.keep.entity, 'Company entity')) + field('Registered address', input('laddr', S.keep.laddr, 'Registered address')) + field('Grievance officer', input('officer', S.keep.officer, 'Grievance officer')) + field('Courts', input('courts', S.keep.courts, 'Courts')) + '<p class="note">These fill the legal pages. A lawyer should check the pages before you publish.</p>' + acts(btn('Save legal settings', 'savelegal', null, 'primary')));
    if (tab === 'subs') return card('Sub-processors', table(['Who', 'What they do', 'Where', ''], S.subproc.map(function (s, i) { return ['<b>' + esc(s[0]) + '</b>', esc(s[1]), esc(s[2]), acts(btn('Remove', 'spdel', i, 'danger'))]; })), btn('Add', 'spadd', null, 'primary', 'plus'));
    return card('Legal documents', table(['Document', 'Version', 'Status', 'Published', ''], S.legal.map(function (l, i) { return ['<b>' + esc(l.n) + '</b>', l.v, tag(l.st), l.at, acts(l.st === 'Draft' ? btn('Edit', 'ledit', i) + btn('Publish', 'lpub', i, 'primary') : btn('New version', 'lnew', i))]; })) + '<p class="note">A new published version asks every customer to accept it again.</p>') +
      card('Legal pack', '<p>All published documents and the sub-processor list in one zip, for customers who ask.</p>' + acts(btn('Download legal pack', 'legalzip', null, null, 'download')));
  }

  /* ================= sales ================= */
  var STAGES = ['New', 'Contacted', 'Demo booked', 'Demo done', 'Trial', 'Subscribed', 'Lost'];
  function due(l) {
    if (l.st !== 'New') return '';
    return l.wait >= 10 ? tag('call-overdue', 'red') : l.wait >= 5 ? tag('Call now, ' + l.wait + ' min', 'amber') : tag('Call in ' + (5 - l.wait) + ' min', 'green');
  }
  function sales() {
    return (S.leads.some(function (l) { return l.st === 'New' && l.wait >= 10; }) ? banner('red', 'A new lead has waited more than 10 minutes. It is escalated to the sales lead.') : '') + '<p class="muted">Call new leads within 5 minutes. Escalates after 10.</p><div class="cx-board">' + STAGES.map(function (s) {
      var list = S.leads.filter(function (l) { return l.st === s; });
      return '<div class="cx-col"><b><span>' + s + '</span><span class="muted">' + list.length + '</span></b>' + list.map(function (l) { var i = S.leads.indexOf(l); return '<div class="card"><span class="face" aria-hidden="true">' + esc(l.n.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2)) + '</span><b>' + esc(l.n) + '</b><span class="muted xs">' + esc(l.co) + '</span><span class="xs">' + esc(l.src) + '</span>' + due(l) + acts(btn('Open', 'lead', i)) + '</div>'; }).join('') + '</div>';
    }).join('') + '</div>';
  }
  function saleslead() {
    var l = S.leads[S.lead];
    return (l.st === 'New' ? banner(l.wait >= 10 ? 'red' : 'amber', 'Waiting ' + l.wait + ' minutes for the first call.' + (l.wait >= 10 ? ' Tagged call-overdue and escalated.' : ''), btn('Log first call', 'called', S.lead, 'primary')) : '') +
      '<div class="grid-2">' + card('Lead', facts([['Name', esc(l.n)], ['Business', esc(l.co)], ['Phone', esc(l.ph)], ['Owner', esc(l.own)], ['Source', esc(l.src)], ['Campaign', esc(l.camp)], ['Click id', esc(l.click)], ['Pages visited', esc(l.pages)]]) + field('Stage', sel('lstage', STAGES, l.st, 'Stage')) + acts(btn('Assign', 'lassign', S.lead), btn('Book a demo', 'demonew', S.lead, 'primary', 'calendar'))) +
      card('History', rows((l.hist || []).concat([['Came in from ' + l.src, 'Today']]).map(function (h) { return { icon: 'clock', title: h[0], sub: h[1] }; })) + acts(btn('Add note', 'lnote', S.lead, null, 'edit'))) + '</div>';
  }
  var TIMES = ['9:00 am', '10:00 am', '11:00 am', '12:00 pm', '1:00 pm', '2:00 pm', '3:00 pm', '4:00 pm', '5:00 pm', '6:00 pm', '7:00 pm'];
  function mins(s) { var m = /(\d+):(\d+) (am|pm)/.exec(s); return (+m[1] % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2]; }
  function clock(n) { var h = Math.floor(n / 60); return (h % 12 || 12) + ':' + ('0' + n % 60).slice(-2) + (h < 12 ? ' am' : ' pm'); }
  /* the times a visitor can pick, from the demo hours: "14 Dec, 11:00 am". The website's contact page can use this too. */
  function slots(limit) {
    var h = S.hours, out = [], len = parseInt(h.len, 10), gap = h.gap === 'No break' ? null : h.gap.split(' to ').map(mins), ahead = parseInt(h.ahead, 10);
    for (var n = 1; n <= ahead && out.length < (limit || 60); n++) {
      var dt = new Date(2026, 11, 13 + n), day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getDay()], label = dt.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][dt.getMonth()];
      if (h.days.indexOf(day) < 0 || h.off.indexOf(label) > -1 || !h.hosts.length) continue;
      for (var t = mins(h.from); t + len <= mins(h.to) && out.length < (limit || 60); t += len) {
        if (gap && t < gap[1] && t + len > gap[0]) continue;
        var at = label + ', ' + clock(t);
        if (S.demos.filter(function (x) { return x.at === at && x.st === 'Scheduled'; }).length < h.hosts.length) out.push(at);
      }
    }
    return out;
  }
  window.vbDemoSlots = slots;
  function demos(tab) {
    var h = S.hours;
    if (tab === 'hours') {
      var days = {}; slots(400).forEach(function (s) { var p = s.split(', '); (days[p[0]] = days[p[0]] || []).push(p[1]); });
      var pick = function (k, label, opts) { return field(label, sel('hrset', opts, h[k], label, k)); };
      var chips = function (list, on, act) { return '<div class="cx-pick">' + list.map(function (x) { return '<button type="button" class="chip" data-act="' + act + '" data-i="' + x + '" aria-pressed="' + (on.indexOf(x) > -1) + '">' + x + '</button>'; }).join('') + '</div>'; };
      var bad = mins(h.from) >= mins(h.to) ? 'The last time must be after the first one.' : !h.days.length ? 'Choose at least one day.' : !h.hosts.length ? 'Choose at least one person who takes demos.' : '';
      return (bad ? banner('red', bad + ' Visitors see no times until this is fixed.') : '') + '<div class="grid-2">' + card('When demos can be booked', '<div class="field"><span class="label">Days</span>' + chips(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], h.days, 'hrday') + '</div><div class="grid-2">' + pick('from', 'First demo starts', TIMES) + pick('to', 'Last demo ends', TIMES) + pick('len', 'Length', ['20 minutes', '30 minutes', '45 minutes', '60 minutes']) + pick('gap', 'Break', ['No break', '1:00 pm to 2:00 pm', '2:00 pm to 3:00 pm']) + pick('notice', 'Shortest notice', ['1 hour', '4 hours', '24 hours']) + pick('ahead', 'Book up to', ['7 days', '14 days', '30 days']) + '</div><div class="field"><span class="label">Who takes demos</span>' + chips(['Sameer', 'Ritika', 'Priya M.'], h.hosts, 'hrhost') + '</div>') +
        card('Days with no demos', (h.off.length ? rows(h.off.map(function (x, i) { return { icon: 'calendar', title: x, sub: 'No times are shown', right: btn('Remove', 'hroff', i) }; })) : '<p class="muted">None.</p>') + acts(btn('Add a day', 'hrofadd', null, null, 'plus'))) + '</div>' +
        card('What visitors can pick', table(['Day', 'Times'], Object.keys(days).slice(0, 5).map(function (k) { return ['<b>' + k + '</b>', esc(days[k].join(', '))]; }), 'No times are open.') + '<p class="note">The next five open days. A time goes away when every host is booked.</p>');
    }
    return card('Demo appointments', table(['Lead', 'When', 'Host', 'Status', ''], S.demos.map(function (x, i) { return ['<b>' + esc(x.n) + '</b>', esc(x.at), esc(x.who), tag(x.st), x.st === 'Scheduled' ? acts(btn('Done', 'ddone', i, 'primary'), btn('Move', 'dmove', i), btn('Cancel', 'dcancel', i, 'danger')) : '']; }), 'No demos booked.'));
  }

  /* ================= messages ================= */
  function announce() {
    return card('', table(['Message', 'Kind', 'Audience', 'When', 'Status', '>Sent to', ''], S.ann.map(function (a, i) { return ['<b>' + esc(a.t) + '</b>', esc(a.k), esc(a.aud), esc(a.at), tag(a.st), a.sent || 0, acts(a.st === 'Sent' ? btn('Recipients', 'rcp', i) : btn('Send now', 'annsend', i, 'primary') + btn('Cancel', 'anncancel', i, 'danger'))]; }), 'No announcements yet.')) + '<p class="note">A banner shows inside customers\' workspaces. An email broadcast skips people who unsubscribed.</p>';
  }
  Object.keys(S.email).forEach(function (k) { if (k !== 'checked') S.keep[k] = S.email[k]; });
  function emailPage(tab) {
    if (tab === 'templates') {
      var groups = ['All emails'].concat(S.tpls.map(function (t) { return t.g; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
      return card('Email templates', '<div class="row">' + sel('tgroup', groups, S.tgroup, 'Show group') + '<span class="muted">' + S.tpls.length + ' emails</span></div>' + H.find('Search templates') + table(['Template', 'Group', 'Subject', ''], S.tpls.filter(function (t) { return S.tgroup === 'All emails' || t.g === S.tgroup; }).map(function (t) { var i = S.tpls.indexOf(t); return ['<b>' + esc(t.n) + '</b>', esc(t.g), esc(t.s), acts(btn('Preview', 'tprev', i, null, 'eye'), btn('Edit', 'tedit', i, null, 'edit'))]; })) + '<p class="note">No email is sent from the prototype.</p>');
    }
    if (tab === 'log') return card('Email log', H.find('Search the email log') + table(['When', 'To', 'Category', '>Attempts', 'Status', ''], S.mail.map(function (m, i) { return [m[0], esc(m[1]), m[2], m[3], tag(m[4], m[4] === 'Suppressed' ? 'line' : null), m[4] === 'Failed' ? acts(btn('Send again', 'resend', i)) : '']; })));
    if (tab === 'supp') return card('Suppression list', table(['Address', 'Why', 'What is stopped', ''], S.supp.map(function (s, i) { return ['<b>' + esc(s[0]) + '</b>', s[1], s[2], acts(btn('Remove', 'unsupp', i))]; }), 'Nobody is suppressed.'), btn('Add address', 'suppadd', null, 'primary', 'plus'));
    var k = S.keep, ok = S.email.checked;
    return '<div class="grid-2">' + card('Sending settings', '<div class="grid-2">' + field('SMTP host', input('host', k.host, 'SMTP host')) + field('Port', input('port', k.port, 'Port', 'number')) + field('User', input('user', k.user, 'SMTP user')) + field('Password', '<input class="input" type="password" aria-label="SMTP password" autocomplete="off" placeholder="Saved. Type to replace">') + field('From', input('from', k.from, 'From address')) + field('Reply to', input('reply', k.reply, 'Reply to')) + field('Billing reply address', input('breply', k.breply, 'Billing reply address')) + '</div>' + acts(btn('Save', 'saveemail', null, 'primary'), btn('Send test', 'testmail', null, null, 'send'))) +
      card('DNS check', table(['Record', 'Result'], ['SPF', 'DKIM selector s1', 'DKIM selector s2', 'DMARC', 'MX', 'From alignment'].map(function (r, i) { return [r, tag(!ok ? 'Not tested' : i === 2 ? 'Failed' : 'Passed')]; })) + (ok ? banner('amber', 'DKIM selector s2 is missing. Add the record your mail provider gives, then check again.') : '') + acts(btn('Check DNS', 'dns', null, null, 'refresh'))) + '</div>';
  }
  function pushPage() {
    var p = S.push;
    return '<div class="grid-2">' + card('Web push', chk('pushweb', 0, p.web, 'Web push is on', !p.vapid) + (p.vapid ? '<span class="cx-code">Public key: ' + esc(p.vapid) + '</span>' : '<p class="muted">Make a key pair before you turn it on.</p>') + acts(btn(p.vapid ? 'Make new keys' : 'Generate VAPID keys', 'vapid', null, 'primary', 'key'))) +
      card('Mobile push (FCM)', chk('pushmob', 0, p.mob, 'Mobile push is on', !p.fcm) + (p.fcm ? '<p>Service file: ' + esc(p.fcm) + '</p>' : '<p class="muted">Upload the Firebase service file first.</p>') + acts(btn('Upload service file', 'fcm', null, null, 'upload'))) + '</div>' + (p.web || p.mob ? '' : banner('', 'Both are off. Customers see push as unavailable.'));
  }

  /* ================= branding ================= */
  function brandPage() {
    var b = S.brand, p = esc(S.keep.hexp || b.p), pc = H.hex(b.p) ? b.p : '#61121F', sc = H.hex(b.s) ? b.s : '#B0D11C';
    var fill = function (t, c, ink) { return '<span class="cx-fill" style="background:' + c + ';color:' + ink + '">' + t + '</span>'; };
    var pv = { website: '<b>Every lead, visit and booking in one place</b><p>Sales workspace for builders and brokers.</p>' + fill('Book a demo', pc, '#fff'), apps: '<b>VelBEE app</b><p>Home screen icon: ' + esc(b.files['App icon'] || 'not uploaded') + '</p>' + fill('Sign in', pc, '#fff') + fill('New lead', sc, '#1b1f0a'), email: '<p class="muted">' + esc(b.note) + '</p><b>Your invoice is ready</b><p>Email logo: ' + esc(b.files['Email logo'] || 'none') + '</p>' + fill('View invoice', pc, '#fff') }[b.on];
    return '<div class="grid-2">' + card('VelBEE brand', (b.warn ? banner('amber', b.warn) : '') + field('Primary colour', H.swatches('bp', ['#61121F', '#1D4E89', '#14584A', '#5B2A86', '#C4C4C4'], b.p)) + H.contrast(pc) + field('Secondary colour', H.swatches('bs', ['#B0D11C', '#F2B632', '#7FD4C1', '#2B2B2B'], b.s)) + banner(H.ratio(sc) < 4.5 ? 'green' : 'amber', H.ratio(sc) < 4.5 ? 'Dark text reads well on the secondary colour.' : 'The secondary colour is dark. Use light text on it.') +
      table(['Image', 'File', ''], Object.keys(b.files).map(function (k) { return ['<b>' + k + '</b>', esc(b.files[k] || 'Not uploaded'), acts(btn(b.files[k] ? 'Replace' : 'Upload', 'bup', k, null, 'upload'))]; })) + field('Logo description, read by screen readers', input('desc', b.desc, 'Logo description')) + field('Email header note', input('hnote', b.note, 'Email header note')) + acts(btn('Save platform brand', 'savebrand', null, 'primary', null, H.ratio(pc) < 4.5))) +
      card('Preview before saving', field('Show on', sel('bon', ['website', 'apps', 'email'], b.on, 'Preview place')) + '<div class="cx-shot"><header style="border-top:4px solid ' + pc + '"><b>VelBEE</b><span class="muted xs">' + esc(b.files['Logo for light'] || 'no logo') + '</span></header><div>' + pv + '</div></div>', tag(b.saved ? 'Saved' : 'Not saved', b.saved ? 'green' : 'amber')) + '</div>';
  }
  S.keep.desc = S.brand.desc; S.keep.hnote = S.brand.note;

  /* ================= settings ================= */
  var SET = { minv: '1.0.0', latv: '1.2.0', aico: '300', aiconv: '15', usdco: '20', usdall: '200', appid: '', domains: 'app.velbee.com', cname: 'pages.velbee.example' };
  Object.keys(SET).forEach(function (k) { S.keep[k] = SET[k]; });
  function aiChanged() { S.ai2.changed = true; S.ai2.tested = null; }
  function settings(tab) {
    var k = S.keep, a = S.ai2;
    if (tab === 'mobile') return '<div class="grid-2">' + card('Mobile app policy', field('Minimum version', input('minv', k.minv, 'Minimum version'), 'Older apps are asked to update before they open.') + field('Latest version', input('latv', k.latv, 'Latest version')) + field('Google Play link', input('android', k.android || '', 'Google Play link'), 'https://play.google.com/store/apps/details?id=…') + field('Apple App Store link', input('ios', k.ios || '', 'Apple App Store link'), 'https://apps.apple.com/…') + '<p class="note">The update screen and the website use these links. Leave one empty until the app is published.</p>' + acts(btn('Save policy', 'savemob', null, 'primary')), tag(S.app.android || S.app.ios ? 'Links saved' : 'No store links yet', S.app.android || S.app.ios ? 'green' : 'amber')) +
      card('Per company minimum', table(['Company', 'Minimum', ''], S.app.over.map(function (o, i) { return [esc(o[0]), esc(o[1]), acts(btn('Remove', 'mobdel', i, 'danger'))]; }), 'No company has its own minimum.') + acts(btn('Add company', 'mobadd', null, null, 'plus'))) + '</div>' +
      card('Diagnostics', table(['App version', 'Platform', '>Devices', 'State'], [['1.2.0', 'Android', 214, tag('Ok')], ['1.1.0', 'Android', 36, tag('Ok')], ['1.0.0', 'iOS', 11, tag('Ok')], ['0.9.4', 'Android', 3, tag('Blocked')]]));
    if (tab === 'meta') return '<div class="grid-2">' + card('Meta setup', field('App ID', input('appid', k.appid, 'Meta App ID')) + field('App secret', '<input class="input" type="password" aria-label="Meta app secret" autocomplete="off" placeholder="' + (S.metaSaved ? 'Saved. Type to replace' : 'Not set') + '">') + field('Allowed domains', input('domains', k.domains, 'Allowed domains')) + acts(btn('Save Meta setup', 'savemeta', null, 'primary')), tag('Ready to connect')) +
      card('Checklist', chk('mc', 'app', !!(S.metaSaved), 'App created and ID saved', true) + chk('mc', 'dns', S.mcDns, 'DNS verified for the domains') + chk('mc', 'legal', S.mcLegal, 'Privacy, terms and data deletion pages are live')) + '</div>';
    if (tab === 'calendar') {
      var secret = function (label, key) { return field(label, '<input class="input" type="password" data-keep="' + key + '" aria-label="' + label + '" autocomplete="off" placeholder="' + (S.cal[key] ? 'Saved. Type to replace' : 'Not set') + '">', 'Kept encrypted on the server. It is never shown again.'); };
      var side = function (title, p, idk, sk, path) { return card(title, field(title + ' client ID', input(idk, k[idk] || '', title + ' client ID')) + secret(title + ' client secret', sk) + field('Redirect address, paste it into the provider', '<span class="cx-code">https://api.velbee.com/v1/calendar/' + path + '/callback</span>') + acts(btn('Copy address', 'calcopy', path, null, 'copy'), btn('Save ' + title + ' setup', 'savecal', p, 'primary')), tag(S.cal[sk] ? 'Ready to connect' : 'Not set up', S.cal[sk] ? 'amber' : 'line')); };
      return '<div class="grid-2">' + side('Google calendar', 'g', 'gid', 'gs', 'google') + side('Outlook calendar', 'o', 'oid', 'os', 'outlook') + '</div>';
    }
    if (tab === 'ai') return '<div class="grid-2">' + card('AI service', (a.changed && a.tested !== true ? banner('amber', 'You changed the model or prompt. Run the test set before you save.') : '') + chk('aion', 0, a.on, 'AI is on for the platform') + field('API key', '<div class="input-group"><input class="input" type="password" aria-label="API key" value="sk-sample-hidden-key" readonly><button type="button" class="btn" data-act="newkey">Replace</button></div>', 'Only the last part is ever shown.') + field('Model', sel('aimodel', ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'], a.model, 'Model')) + field('Effort', sel('aieff', ['low', 'medium', 'high'], a.effort, 'Effort')) + field('Prompt for buyer replies', '<textarea class="textarea" rows="3" data-keep="prompt" aria-label="Prompt">' + esc(S.keep.prompt || 'You answer buyers for a real estate company. Say you are AI. Do not promise prices or dates.') + '</textarea>') + acts(btn('Run test set', 'aiset', null, null, 'play'), btn('Test connection', 'aitest'), btn('Save AI settings', 'saveai', null, 'primary', null, a.changed && a.tested !== true))) +
      card('Test set', table(['Language', 'Cases', 'Result'], ['English', 'Hindi', 'Telugu'].map(function (l) { return [l, '20', tag(a.tested ? 'Passed' : 'Not tested')]; })) + '<p class="note">All three must pass before a new model or prompt can be saved.</p>') + '</div>' +
      '<div class="grid-2">' + card('Limits', '<div class="grid-2">' + field('Replies per company per day', input('aico', k.aico, 'Replies per company per day', 'number')) + field('Replies per conversation per day', input('aiconv', k.aiconv, 'Replies per conversation per day', 'number')) + field('USD per company per month', input('usdco', k.usdco, 'USD per company per month', 'number')) + field('USD for the platform per month', input('usdall', k.usdall, 'USD for platform per month', 'number')) + '</div>' + acts(btn('Save limits', 'savelim', null, 'primary'))) +
      card('Price table, USD per million tokens', table(['Model', '>Input', '>Output', ''], (S.prices || (S.prices = [['claude-opus-5-5', '5.00', '25.00'], ['claude-sonnet-5-5', '3.00', '15.00'], ['claude-haiku-5-5', '1.00', '5.00']])).map(function (p, i) { return [p[0], p[1], p[2], acts(btn('Edit', 'price', i))]; })) + '<p class="note">Sample prices. Check the provider\'s price page before saving real ones.</p>') + '</div>';
    if (tab === 'chat') return '<div class="grid-2">' + card('AI chat', banner('green', 'Buyers are always told they are talking to AI. This cannot be turned off.') + chk('opt', 'handoff', S.handoff !== false, 'Hand to a person when the buyer asks') + chk('opt', 'night', !!S.night, 'Stop AI replies from 10 pm to 8 am') + field('Line shown to buyers', '<input class="input" aria-label="AI disclosure line" data-keep="disc" value="' + esc(S.keep.disc || 'I am an AI assistant. A person can join at any time.') + '">') + acts(btn('Save', 'savegen', 'AI chat settings', 'primary'))) +
      card('Team chat policy', field('Largest file, MB', input('chatmb', S.keep.chatmb || '25', 'Largest file in MB', 'number')) + field('Keep messages', sel('chatkeep', ['1 year', '2 years', '5 years'], S.chatkeep || '2 years', 'Keep messages')) + chk('opt', 'atall', S.atall !== false, 'Only managers can use @all') + chk('opt', 'chatexp', !!S.chatexp, 'Companies can give the chat export permission') + acts(btn('Save', 'savegen', 'Chat policy', 'primary'))) + '</div>';
    if (tab === 'domains') return '<div class="grid-2">' + card('Custom domain setup', field('CNAME target', input('cname', k.cname, 'CNAME target')) + chk('opt', 'autocert', S.autocert !== false, 'Ask for certificates by itself') + acts(btn('Save', 'savegen', 'Domain setup', 'primary'))) +
      card('Domains', table(['Domain', 'Company', 'Status', ''], S.domains.map(function (x, i) { return [esc(x.h), esc(x.t), tag(x.st), acts(x.st === 'Pending verification' ? btn('Check now', 'dchk', i) : btn(x.st === 'Disabled' ? 'Enable' : 'Disable', 'ddis', i, x.st === 'Disabled' ? null : 'danger'))]; }))) + '</div>';
    return card('Integrations', table(['Integration', 'Companies that switched it on', 'Status', 'Offered to customers'], ['WhatsApp Cloud API', 'Meta lead ads', 'Google ads', 'PayU', 'Calls', 'Razorpay store'].map(function (n, i) { return ['<b>' + n + '</b>', [3, 2, 1, 4, 0, 0][i], tag('Ready to connect'), sw('integ', i, !(S.integOff || {})[i], 'Offer ' + n)]; })));
  }
  S.keep.chatmb = '25';
  function security(tab) {
    var s = S.sec;
    if (tab === 'perimeter') return card('Guards', Object.keys(S.guard).map(function (g) { return chk('guard', g, S.guard[g], g); }).join('') + '<p class="note">Turning a guard off needs a reason.</p>') +
      card('Flagged files', table(['File', 'Company', 'Why', 'Status', ''], S.files.map(function (f, i) { return ['<b>' + esc(f.n) + '</b>', esc(f.t), esc(f.why), tag(f.st), f.st === 'Held' ? acts(btn('Release', 'frel', i), btn('Block', 'fblock', i, 'danger')) : f.st === 'Blocked' ? acts(btn('Delete file', 'fdel', i, 'danger')) : '']; }), 'No flagged files.'));
    if (tab === 'consent') return card('Consent versions', table(['Document', 'Version in force', 'Since', ''], S.consentv.map(function (c, i) { return ['<b>' + c[0] + '</b>', c[1], c[2], acts(btn('Require again', 'creq', i))]; })) + '<p class="note">The words are edited under Website, Legal.</p>', '<a class="btn" href="#adm-legal">Legal documents</a>');
    if (tab === 'retention') return card('Retention classes and policy', table(['Kind of data', 'Kept for'], S.retention.map(function (r, i) { return ['<b>' + r.n + '</b>', sel('ret', ['30 days', '90 days', '1 year', '2 years', '5 years'], r.v, r.n, i)]; })) + acts(btn('Save retention policy', 'saveret', null, 'primary')));
    if (tab === 'bin') return card('Recycle bin', table(['What', 'Deleted', '>Days left', ''], S.bin.map(function (b, i) { return ['<b>' + esc(b.n) + '</b>', b.at, b.left, acts(btn('Restore', 'brest', i), btn('Purge now', 'purge', i, 'danger'))]; }), 'The recycle bin is empty.'));
    return card('Security policy', '<div class="form-grid">' + field('Shortest password', sel('slen', ['8', '10', '12', '14'], s.len, 'Shortest password')) + field('Signed in for', sel('ssess', ['8 hours', '12 hours', '7 days', '30 days'], s.session, 'Session length')) + field('Wrong tries before lock', sel('stries', ['3', '5', '10'], s.tries, 'Tries before lock')) + field('Locked for', sel('slock', ['15 minutes', '30 minutes', '1 hour'], s.lock, 'Lock length')) + field('Ask password again after', sel('sre', ['5 minutes', '10 minutes', '30 minutes'], s.reauth, 'Re-entry window')) + '</div>' + chk('breach', 0, s.breach, 'Refuse passwords found in known breaches') + '<p class="note">Sign-in is email and password only.</p>' + acts(btn('Save security policy', 'savesec', null, 'primary')));
  }

  /* ================= operations ================= */
  function ops(tab) {
    if (tab === 'events') return card('Inbound events', H.find('Search events') + table(['When', 'Kind', 'Company', 'Status', ''], S.events.map(function (e, i) { return [e.at, e.k, esc(e.t), tag(e.st, e.st === 'Processed' ? 'green' : null), acts(btn('View', 'evview', i), btn('Replay', 'replay', i, null, 'refresh'))]; })));
    if (tab === 'jobs') {
      var qs = ['All queues', 'intake', 'mail', 'exports', 'default'];
      var mine = function (q) { return S.jq === 'All queues' || q === S.jq; };
      return '<div class="grid-4">' + [['intake', 2], ['mail', 27], ['exports', 1], ['default', 0]].map(function (q) { return kpi('Queue ' + q[0], String(q[1]), 'waiting'); }).join('') + '</div>' +
        card('Failed jobs', table(['Job', 'Queue', '>Tries', 'Error', 'Status', ''], S.jobs.map(function (j, i) { return ['<b>' + j.n + '</b>', j.q, j.tries, esc(j.err), tag(j.st), j.st === 'Failed' ? acts(btn('Retry', 'retry', i, 'primary'), '<span data-ai>' + btn('Explain', 'explain', i, null, 'bolt', S.ai !== 'On') + '</span>') : '']; }), 'No failed jobs.') +
          S.jobs.filter(function (j) { return j.ex; }).map(function (j) { return banner('', j.n + ': ' + j.ex); }).join('') + (S.ai !== 'On' ? aiBlock('') : ''), S.jobs.some(function (j) { return j.st === 'Failed'; }) ? btn('Retry all', 'retryall', null, null, 'refresh') : '') +
        card('Recent jobs', '<div class="row">' + sel('jobq', qs, S.jq, 'Queue') + '</div>' + table(['When', 'Job', 'Queue', 'Status', 'Time taken'], S.done.filter(function (x) { return mine(x[2]); }).map(function (x) { return [x[0], '<b>' + x[1] + '</b>', x[2], tag(x[3], x[3] === 'Done' ? 'green' : x[3] === 'Running' ? 'blue' : 'amber'), x[4]]; }), 'No jobs in this queue.'));
    }
    if (tab === 'tasks') return card('Scheduled tasks', table(['Task', 'Runs', 'Last run', 'Result', 'Next run', 'On', ''], S.tasks.map(function (x, i) { return ['<b>' + esc(x.n) + '</b><br><span class="muted xs">' + x.cmd + '</span>', x.every, x.last, tag(x.res), x.on ? x.next : 'Paused', sw('taskon', i, x.on, x.n + ' runs on schedule'), acts(btn('Run now', 'taskrun', i), btn('History', 'taskhist', i))]; })));
    if (tab === 'alerts') return card('Alert channels', table(['Channel', 'Goes to', 'On', ''], S.channels.map(function (c, i) { return ['<b>' + c[0] + '</b>', esc(c[1]), sw('chon', i, c[2], c[0] + ' alerts'), acts(btn('Edit', 'chedit', i), btn('Send test', 'chtest', i))]; }))) + card('What raises an alert', rows([{ title: 'A health probe fails', sub: 'Right away' }, { title: 'A certificate ends within 21 days', sub: 'Once a day' }, { title: 'Failed jobs above 20', sub: 'Once an hour' }, { title: 'Backup missing or checksum wrong', sub: 'Right away' }])) +
      card('Alert history', H.find('Search alerts') + table(['When', 'Alert', 'Size', 'Sent to', 'State', ''], S.alerts.map(function (a, i) { return [a.at, '<b>' + esc(a.n) + '</b>', tag(a.sev, a.sev === 'Critical' ? 'red' : a.sev === 'Warning' ? 'amber' : 'blue'), esc(a.to), tag(a.st, a.st === 'Cleared' ? 'green' : a.st === 'Open' ? 'red' : 'amber') + (a.by ? '<br><span class="muted xs">' + esc(a.by) + '</span>' : ''), a.st === 'Open' ? acts(btn('Acknowledge', 'alack', i, 'primary')) : a.st === 'Acknowledged' ? acts(btn('Mark cleared', 'alclear', i)) : '']; })));
    return card('System health', table(['Check', 'Result', 'Detail'], [['Database', tag('Ok'), '12 ms'], ['Redis', tag('Ok'), '2 ms'], ['Queue workers', tag('Ok'), '4 running'], ['Reverb (live updates)', tag('Ok'), '38 connections'], ['Disk', tag(S.probed ? 'Ok' : 'Due soon', S.probed ? 'green' : 'amber'), '71% used'], ['Certificate, app.velbee.com', tag('Ok'), 'Ends in 64 days'], ['Certificate, crm.sunrise.example', tag('Due soon', 'amber'), 'Ends in 19 days']]) + '<p class="note">Certificate alerts start 21 days before the end.</p>', btn('Check now', 'probe', null, null, 'refresh'));
  }
  var IST = ['Investigating', 'Identified', 'Monitoring', 'Resolved'], SEV = ['Minor', 'Major', 'Critical'];
  function incidents() {
    return card('', table(['Incident', 'Size', 'Started', 'Status', ''], S.incidents.map(function (n, i) { return ['<b>' + esc(n.n) + '</b>', n.sev, n.at, tag(n.st), acts(btn('Open', 'inc', i))]; }), 'No incidents.'));
  }
  function openInc(i) {
    var n = S.incidents[i];
    show(n.n, facts([['Status', tag(n.st)], ['Size', n.sev], ['Started', n.at]]) + rows(n.up.map(function (u) { return { icon: 'clock', title: u[1], sub: u[0] }; })) + '<div class="field"><label for="inc-t">New update</label><textarea class="textarea" id="inc-t" name="update"></textarea><span class="help help--error" data-rerr></span></div>', btn('Edit status', 'edit') + (n.st !== 'Resolved' ? btn('Resolve', 'res') : '') + btn('Post update', 'post', null, 'primary'), {
      edit: function () { form({ title: 'Edit incident', verb: 'Save', fields: [{ n: 'n', l: 'Title', v: n.n, w: true }, { n: 'st', l: 'Status', t: 'select', o: IST, v: n.st }, { n: 'sev', l: 'Size', t: 'select', o: SEV, v: n.sev }], done: function (v) { if (v.st !== n.st) n.up.push(['Just now', 'Status changed from ' + n.st + ' to ' + v.st + '.']); n.n = v.n; n.st = v.st; n.sev = v.sev; log('Changed an incident', n.n); H.draw(); openInc(i); say('Incident saved.'); } }); },
      post: function () { var v = $('#inc-t').value.trim(); if (!v) { $('#cx-dlg [data-rerr]').textContent = 'Write the update first.'; return; } n.up.push(['Just now', v]); log('Posted an incident update', n.n); openInc(i); H.draw(); },
      res: function () { n.st = 'Resolved'; n.up.push(['Just now', 'Resolved.']); log('Resolved an incident', n.n); H.close(); H.draw(); say('Incident resolved.'); }
    }, true);
  }
  function backups(tab) {
    if (tab === 'records') return card('Operations records and runtime', table(['Date', 'Kind', 'Note', 'By'], S.records.map(function (r) { return r.map(esc); })) + facts([['App version', '1.8.2'], ['PHP', '8.4'], ['Server', 'One VPS, India'], ['Running since', '12 Dec, 11:40 pm']]), btn('Add record', 'recadd', null, 'primary', 'plus'));
    return '<div class="grid-4">' + kpi('Last backup', '02:30', 'Today, passed checksum') + kpi('Kept', '14 + 8', 'daily and weekly') + kpi('Restore drill', 'Passed', '6 Dec, 22 minutes') + kpi('Off-site copy', 'Ok', 'Today, 03:05') + '</div>' +
      card('Backups', table(['Taken', 'Kind', 'Size', 'Checksum', 'Off-site', ''], (S.backups || (S.backups = [['13 Dec, 02:30', 'Daily', '3.1 GB'], ['12 Dec, 02:30', 'Daily', '3.1 GB'], ['7 Dec, 02:30', 'Weekly', '3.0 GB']])).map(function (b, i) { return [b[0], b[1], b[2], tag('Verified'), tag('Ok'), acts(btn('Verify', 'bver', i), btn('Start restore drill', 'drill', i))]; })) + '<p class="note">Nightly at 02:30. A restore drill runs every week on a separate server.</p>', btn('Back up now', 'bnow', null, 'primary'));
  }
  function control(tab) {
    if (tab === 'flags') return card('Feature flags', table(['Flag', 'Key', 'Turned on for', 'On', ''], S.flags.map(function (f, i) { return ['<b>' + esc(f.n) + '</b><br><span class="muted xs">' + esc(f.d) + '</span>', esc(f.key), esc(f.who === 'all' ? 'All companies' : f.who.length ? f.who.join(', ') : 'No companies'), sw('flag', i, f.on, f.n), acts(btn('Edit', 'flagedit', i), btn('Delete', 'flagdel', i, 'danger'))]; }), 'No feature flags.'), btn('New flag', 'flagnew', null, 'primary', 'plus'));
    if (tab === 'abuse') return card('Abuse controls', table(['Source', 'Why', 'Until', ''], (S.blocks || (S.blocks = [['IP 45.83.12.9', '400 form posts in 5 minutes', '14 Dec'], ['Domain spam.example', 'Fake sign ups', 'Removed by hand']])).map(function (b, i) { return [esc(b[0]), esc(b[1]), esc(b[2]), acts(btn('Unblock', 'unblock', i))]; }), 'Nothing is blocked.'), btn('Block a source', 'block', null, 'primary', 'plus'));
    return '<div class="grid-2">' + card('Maintenance mode', (S.maint ? banner('red', 'Maintenance is on. Customers see the maintenance page.') : '<p>Turns every workspace into a short "back soon" page. Lead capture keeps receiving.</p>') + acts(btn(S.maint ? 'Turn maintenance off' : 'Turn maintenance on', 'maint', null, S.maint ? 'primary' : 'danger'), btn('Preview the page', 'maintprev', null, null, 'eye'))) +
      card('What customers see', rows([['Announcement banner', 'announce'], ['Suspended company', 'suspended'], ['Read-only account', 'readonly'], ['Support is viewing', 'viewing']].map(function (x) { return { title: x[0], sub: 'Preview the workspace state', right: btn('Preview', 'wsprev', x[1]) }; }))) + '</div>' +
      card('Kill switches', table(['Switch', 'When it is off', 'Stopped'], S.kill.map(function (k, i) { return ['<b>' + esc(k.n) + '</b><br><span class="muted xs">' + k.id + '</span>', esc(k.e), sw('kill', i, k.on, 'Stop ' + k.n)]; })));
  }

  /* ================= staff ================= */
  function staff(tab) {
    if (tab === 'matrix') return card('Who can do what', table(['Area'].concat(RL), Object.keys(MATRIX).map(function (k) { return ['<b>' + MATRIX[k][0] + '</b>'].concat(MATRIX[k][1].map(function (v) { return v === 1 ? tag('Change', 'green') : v === 2 ? tag('See only', 'line') : '<span class="muted">No</span>'; })); })) + '<p class="note">Billing approves money requests only. The menu, pages and buttons follow this table. Use "Viewing as" at the top to try each role.</p>');
    if (tab === 'ip') return card('Allowed networks', table(['Address', 'Note', ''], S.ips.map(function (p, i) { return ['<b>' + esc(p[0]) + '</b>', esc(p[1]), acts(btn('Remove', 'ipdel', i, 'danger'))]; }), 'The list is empty, so staff can sign in from anywhere.') + '<p>You are on ' + S.myip + '.</p><p class="note">Locked out? Run the break-glass command on the server:</p><code class="cx-code">php artisan platform:allow-ip your.address --hours=1</code>', btn('Add address', 'ipadd', null, 'primary', 'plus'));
    return card('', table(['Name', 'Email', 'Role', 'Status', ''], S.staff.map(function (s, i) { return ['<b>' + esc(s.n) + '</b>', esc(s.e), s.r, tag(s.st), s.st === 'Invited' ? acts(btn('Resend invite', 'sresend', i), btn('Cancel invite', 'scancel', i, 'danger')) : acts(btn('Change role', 'srole', i), s.st === 'Active' ? btn('Disable', 'sdis', i, 'danger') : btn('Enable', 'sen', i))]; })));
  }
  function audit() {
    return card('', H.find('Search the audit log') + table(['When', 'Who', 'What', 'Reason'], S.audit.map(function (a) { return a.map(esc); })) + '<p class="note">Entries cannot be edited or removed.</p>');
  }

  /* ================= actions ================= */
  function findT(n) { return S.tenants.map(function (t) { return t.n; }).indexOf(n); }
  function go(h) { location.hash = h; }
  var PICTURE = { n: 'file', l: 'PNG, JPG or WebP, under 2 MB', t: 'file', w: true, types: 'png|jpe?g|webp', mb: 2, words: 'a PNG, JPG or WebP' };
  function upload(title, label, done) { form({ title: title, verb: 'Upload', fields: [{ n: 'file', l: label, t: 'file', w: true, types: 'json', mb: 1, words: 'a JSON' }], done: function (v) { done(v.file.split(/[\\/]/).pop()); } }); }
  function saved(what) { log('Changed ' + what, 'Settings page'); say(what + ' saved.'); }
  /* a setting that changes at once still needs a reason: put it back until one is given */
  function guardFlip(el, title, apply, offText) {
    var on = el.checked; el.checked = !on;
    priv(title, { intro: offText, verb: on ? 'Turn on' : 'Turn off' }, function () { apply(on); });
  }
  var A = {
    tenant: function (i) { S.ten = +i; H.tab['adm-tenant'] = 'summary'; H.close(); go('adm-tenant'); },
    tsusp: function (i) { var t = S.tenants[i]; priv('Suspend ' + t.n, { intro: 'Nobody in this company can sign in. Lead capture keeps receiving. Data is kept.', verb: 'Suspend', danger: true }, function () { t.st = 'Suspended'; }); },
    tro: function (i) { var t = S.tenants[i]; priv('Make ' + t.n + ' read only', { intro: 'People can sign in and see data, but cannot add or change anything.', verb: 'Make read only' }, function () { t.st = 'Read only'; }); },
    trestore: function (i) { var t = S.tenants[i]; priv('Restore ' + t.n, { intro: 'Full access comes back right away.', verb: 'Restore' }, function () { t.st = 'Active'; }); },
    tmod: function (n, el) { var t = T(); guardFlip(el, (el.checked ? 'Turn on ' : 'Turn off ') + n + ' for ' + t.n, function (on) { t.off = t.off || {}; t.off[n] = !on; }); },
    over: function () { var t = T(); priv('Add an override for ' + t.n, { verb: 'Add override', fields: [{ n: 'what', l: 'What', t: 'select', o: ['10 extra people', '1 extra workspace', 'AI calls preview', '1,000 extra AI credits'], w: true }] }, function (v) { t.over.push(v.what); }); },
    unover: function (j) { var t = T(); priv('Remove the override "' + t.over[j] + '"', { verb: 'Remove', danger: true }, function () { t.over.splice(j, 1); }); },
    addonadd: function (k) { var t = T(), name = k === 'dom' ? 'custom domain' : 'extra number', p = planOf(t).addon[k]; priv('Add one ' + name + ' for ' + t.n, { verb: 'Add add-on', intro: money(p) + ' a month plus GST, on the next invoice.' }, function () { t.addons[k]++; }); },
    addonrm: function (k) { var t = T(), name = k === 'dom' ? 'custom domain' : 'extra number'; priv('Remove one ' + name + ' from ' + t.n, { verb: 'Remove add-on', danger: true, intro: 'It stops on the next invoice.' }, function () { if (t.addons[k]) t.addons[k]--; }); },
    uresend: function (i) { var u = S.users[i]; log('Sent an invite again', u[1]); say('Invite sent again to ' + u[1] + '. It works for 7 days.'); },
    ucancel: function (i) { var u = S.users[i]; priv('Cancel the invite for ' + u[0], { verb: 'Cancel invite', danger: true, intro: 'The link stops working.' }, function () { S.users.splice(S.users.indexOf(u), 1); }); },
    vws: function (i, el) { S.vws = T0().ws.indexOf(el.value); },
    vlead: function (i) { var l = viewData().leads[i]; show(l[0] + ', read only', facts([['Phone', '+91 9****12345'], ['Stage', l[1]], ['Source', l[2]], ['Project', esc(l[3])], ['Owner', esc(l[4])]]) + '<p class="note">Notes and chats are hidden from support.</p>'); },
    x: function () {},
    note: function () { var t = T(); form({ title: 'Add a note', verb: 'Add note', fields: [{ n: 'n', l: 'Note', t: 'textarea' }], done: function (v) { t.notes.push(v.n + ' (' + me() + ', today)'); say('Note added.'); } }); },
    viewas: function (i) { var t = S.tenants[i], g = S.grants.filter(function (x) { return x.t === t.n && x.st === 'Active'; })[0]; if (!g) return show('No access yet', '<p>' + esc(t.n) + ' has not given read-only access. Ask them to turn it on under Support access in their console.</p>'); A.viewgrant(S.grants.indexOf(g)); },
    viewgrant: function (i) { var g = S.grants[i]; priv('View ' + g.t + ', read only', { intro: 'The customer sees this in their access log.', verb: 'Start viewing' }, function () { S.viewing = g; S.vws = 0; H.tab['adm-viewas'] = 'overview'; go('adm-viewas'); }); },
    stopview: function () { S.viewing = null; log('Stopped viewing a company', ''); go('adm-support'); },
    askaccess: function (i) { say('Request sent to the owner of ' + S.grants[i].t + '. Only they can allow it.'); },
    usess: function (i) { var u = S.users[i]; show('Sessions, ' + u[0], u[4] ? rows([['Chrome on Windows', 'Now'], ['Safari on iPhone', 'Today, 8:02 am'], ['Edge on Windows', '6 Dec']].slice(0, u[4]).map(function (s) { return { icon: 'globe', title: s[0], sub: s[1] }; })) : '<p class="muted">Not signed in anywhere.</p>', u[4] ? btn('End all sessions', 'end', null, 'danger') : '', { end: function () { H.close(); priv('End all sessions for ' + u[0], { verb: 'End sessions', danger: true, intro: 'They must sign in again.' }, function () { u[4] = 0; }); } }); },
    udis: function (i) { var u = S.users[i]; priv('Disable ' + u[0], { intro: 'They are signed out and cannot sign in to any company.', verb: 'Disable user', danger: true }, function () { u[3] = 'Disabled'; u[4] = 0; }); },
    uen: function (i) { var u = S.users[i]; priv('Enable ' + u[0], { verb: 'Enable user' }, function () { u[3] = 'Active'; }); },

    apyes: function (i) { var a = S.approvals[i]; priv('Approve: ' + a.w, { verb: 'Approve', intro: 'Asked by ' + a.by + '. Reason: ' + a.why }, function () { settle(a, true); }); },
    apno: function (i) { var a = S.approvals[i]; priv('Reject: ' + a.w, { verb: 'Reject', danger: true }, function () { settle(a, false); }); },
    qyes: function (k) { var p = k.split('|'), r = S.q[p[0]][p[1]], t = QT[p[0]]; priv((r.st === 'In progress' ? 'Mark resolved' : t[1]) + ': ' + r.n, { verb: r.st === 'In progress' ? 'Mark resolved' : t[1], intro: r.s }, function () { r.st = r.st === 'In progress' ? 'Resolved' : t[3]; }); },
    qno: function (k) { var p = k.split('|'), r = S.q[p[0]][p[1]], t = QT[p[0]]; priv(t[2] + ': ' + r.n, { verb: t[2], danger: true, intro: r.s }, function () { r.st = t[4]; }); },
    qopen: openQ,
    credprice: function (i) { var r = H.shared.credits[i]; priv('Send a price to ' + r.org, { verb: 'Send price', intro: r.n.toLocaleString('en-IN') + ' extra credits. They are added only when the customer accepts.', fields: [{ n: 'a', l: 'Price before GST, ₹', t: 'number', v: Math.round(r.n * 0.6), w: true }], check: function (v) { return +v.a > 0 ? '' : 'Enter a price above zero, or use Give free.'; }, said: 'Price sent.' }, function (v) { r.price = +v.a; r.st = 'Price sent'; }); },
    credfree: function (i) { var r = H.shared.credits[i]; priv('Give ' + r.n.toLocaleString('en-IN') + ' free credits to ' + r.org, { verb: 'Give credits', intro: 'They are added at once, for this month.', said: 'Credits added.' }, function () { r.price = 0; r.st = 'Added'; }); },
    credno: function (i) { var r = H.shared.credits[i]; priv('Decline the request from ' + r.org, { verb: 'Decline', danger: true, intro: 'The customer sees your reason.' }, function (v) { r.st = 'Declined'; r.reason = v.reason; }); },
    credsim: function (i) { var r = H.shared.credits[i]; r.st = 'Added'; log(r.org + ' accepted extra AI credits', 'Prototype step'); say('Accepted. ' + r.n.toLocaleString('en-IN') + ' credits added.'); },
    holdnew: function (i) { priv('Place a legal hold', { verb: 'Place hold', fields: [{ n: 't', l: 'Company', t: 'select', o: S.tenants.map(function (t) { return t.n; }), v: i != null && i !== '' ? S.tenants[i].n : null }, { n: 'scope', l: 'Scope', t: 'select', o: ['Whole company', 'One workspace', 'Messages and calls', 'Leads and contacts'] }] }, function (v) { S.holds.unshift({ t: v.t, scope: v.scope, why: v.reason, on: '13 Dec', st: 'Active' }); }); },
    holdrel: function (i) { var h = S.holds[i]; priv('Ask to release the hold on ' + h.t, { verb: 'Ask for release', intro: 'A second person must approve.' }, function (v) { h.st = 'Waiting'; S.approvals.unshift({ w: 'Release legal hold on ' + h.t, by: me() + ' (you)', why: v.reason, st: 'Pending', kind: 'hold', ref: h }); }); },
    sreq: openReq,

    pdup: function (i) { var p = S.plans[i]; if (S.plans.some(function (x) { return x.n === p.n && x.st === 'Draft'; })) return say('There is already a draft of ' + p.n + '. Edit that one.'); priv('New version of ' + p.n, { verb: 'Make draft' }, function () { var max = Math.max.apply(null, S.plans.filter(function (x) { return x.n === p.n; }).map(function (x) { return x.v; })); var c = copy(p); c.v = max + 1; c.st = 'Draft'; S.plans.splice(i, 0, c); if (location.hash === '#adm-plan') { S.plan = i; S.pldraft = copy(c); } }); },
    plopen: function (i) { S.plan = +i; S.pldraft = copy(S.plans[i]); S.plerr = ''; go('adm-plan'); },
    plsave: function () { if (!savePlan()) return; say('Draft saved.'); },
    plpub: function () { if (!savePlan()) return; A.ppub(S.plan); },
    ppub: function (i) { var p = S.plans[i], bad = planBad(p); if (bad) return show('Not ready to publish', banner('red', bad), btn('Open the plan', 'o', i, 'primary'), { o: function (k) { H.close(); A.plopen(k); } }); priv('Publish ' + p.n + ' version ' + p.v, { intro: 'New subscriptions use this version. It cannot be edited after publishing.', verb: 'Publish plan' }, function () { S.plans.forEach(function (x) { if (x.n === p.n && x.org === p.org && x.st === 'Published') x.st = 'Retired'; }); p.st = 'Published'; S.pldraft = copy(p); }); },
    passign: function (i) {
      var p = S.plans[i], bad = planBad(p);
      if (bad) return show('Not ready to assign', banner('red', bad), btn('Open the plan', 'o', i, 'primary'), { o: function (k) { H.close(); A.plopen(k); } });
      /* a published plan made for one company can only go to that company */
      var names = p.org && p.st === 'Published' ? [p.org] : S.tenants.map(function (t) { return t.n; });
      priv('Assign ' + p.n + ' version ' + p.v, { verb: 'Assign plan', intro: money(p.m) + ' a month or ' + money(p.y) + ' a year, plus GST. The new price is on the next invoice.', said: 'Plan assigned.',
        fields: [{ n: 't', l: 'Company', t: 'select', o: names, v: p.org || names[0], w: true }],
        check: function (v) { var t = S.tenants[findT(v.t)]; return t.plan === p.n && t.pv === p.v ? v.t + ' is already on this plan.' : ''; } }, function (v) {
        var t = S.tenants[findT(v.t)];
        if (p.n === 'Enterprise') { p.org = v.t; S.plans.forEach(function (x) { if (x !== p && x.n === p.n && x.org === v.t && x.st === 'Published') x.st = 'Retired'; }); H.shared.enterprise.forEach(function (r) { if (r.org === v.t) r.st = 'Closed'; }); }
        p.st = 'Published'; give(t, p);
      });
    },
    mst: function (i, el) { var m = S.mods[i], nv = el.value, old = m.st; el.value = old; priv('Change ' + m.n + ' to ' + nv, { verb: 'Change status' }, function () { m.st = nv; }); },
    mdef: function (i, el) { var m = S.mods[i]; guardFlip(el, (el.checked ? 'Turn on ' : 'Turn off ') + m.n + ' by default', function (on) { m.def = on; }); },
    menf: function (i, el) { var m = S.mods[i]; guardFlip(el, (el.checked ? 'Enforce ' : 'Stop enforcing ') + m.n, function (on) { m.enf = on; }); },
    pst: function (i, el) { var p = S.providers[i], nv = el.value; el.value = p.st; priv('Change ' + p.n + ' to ' + nv, { verb: 'Change availability' }, function () { p.st = nv; }); },
    subch: function (i) { var s = S.subs[i]; priv('Change subscription, ' + s[0], { verb: 'Apply change', fields: [{ n: 'p', l: 'Plan', t: 'select', o: ['Starter', 'Growth', 'Scale'].concat(S.plans.some(function (x) { return x.n === 'Enterprise' && x.org === s[0] && x.st === 'Published'; }) ? ['Enterprise'] : []), v: s[1], h: 'Enterprise shows once a plan is made and assigned for this company.' }, { n: 'st', l: 'Status', t: 'select', o: ['Trial', 'Active', 'Past due', 'Read only', 'Paused', 'Cancelled', 'Expired'], v: s[3] }] }, function (v) {
      var t = S.tenants[findT(s[0])], p = S.plans.filter(function (x) { return x.n === v.p && x.st === 'Published' && (!x.org || x.org === s[0]); })[0];
      s[3] = v.st;
      if (t && p && v.p !== s[1]) give(t, p); else s[1] = v.p;
    }); },
    inv: function (i) { var v = S.invs[i], g = gst(v); show('Invoice ' + v.no, facts([['Supplier', esc(H.shared.seller.name) + ', ' + esc(H.shared.seller.addr)], ['GSTIN', esc(H.shared.seller.gstin || 'Not saved')], ['SAC', esc(S.keep.sac)], ['Billed to', esc(v.t)], ['Invoice date', v.date], ['Due date', v.due], ['Place of supply', esc(g.state)], ['Status', tag(v.st)]]) + table(['Item', '>Amount'], [['Subscription, ' + v.month, money(v.base)]].concat(g.lines.map(function (l) { return [l[0], money(l[1])]; }), [['<b>Total</b>', '<b>' + money(g.total) + '</b>']])), btn('Download PDF', 'pdf', null, 'primary', 'download'), { pdf: function () { window.vbFile.pdf(v.no, 'Invoice ' + v.no, window.vbFile.lines(document.querySelector('dialog[open] .modal-body'))); } }, true); },
    cnew: function (i) { var v = S.invs[i], total = gst(v).total; priv('Credit note against ' + v.no, { verb: 'Make credit note', fields: [{ n: 'a', l: 'Amount with GST, ₹', t: 'number', w: true }], check: function (x) { return !H.shared.seller.gstin ? 'Save VelBEE\'s GSTIN first. No invoice or credit note can be issued without it.' : +x.a <= 0 || +x.a > total ? 'Enter an amount up to ' + money(total) + '.' : ''; } }, function (x) { S.cnotes.unshift(['VB-CN-2026-0000' + (19 + S.cnotes.length - 1), v.t, +x.a, x.reason]); }); },
    ifl: function (k, el) { S.ifl[k] = el.value; },
    invcsv: function () { H.csv('velbee-invoices.csv', [['Number', 'Company', 'Date', 'Due', 'Place of supply', 'Before GST', 'CGST', 'SGST', 'IGST', 'Total', 'Status']].concat(invList().map(function (v) { var g = gst(v); return [v.no, v.t, v.date, v.due, g.state, v.base, g.local ? g.tax / 2 : 0, g.local ? g.tax / 2 : 0, g.local ? 0 : g.tax, g.total, v.st]; }))); },
    remsw: function (i, el) { var r = S.remind[i]; guardFlip(el, (el.checked ? 'Turn on' : 'Turn off') + ' the reminder "' + r[0] + '"', function (on) { r[1] = on; }); },
    remsend: function (i) { var v = S.invs[i]; priv('Send a reminder for ' + v.no, { verb: 'Send reminder', intro: 'Goes to the billing email of ' + v.t + '.', said: 'Reminder queued.' }, function () { S.reminded.unshift(['13 Dec, just now', v.no, v.t, 'Sent by ' + me(), 'Queued']); }); },
    refund: function (i) { var p = S.pays[i]; priv('Refund to ' + p[1], { verb: 'Send for approval', intro: 'A second person must approve before money moves.', fields: [{ n: 'a', l: 'Amount, ₹', t: 'number', v: p[2], w: true }], check: function (x) { return +x.a <= 0 || +x.a > p[2] ? 'Enter an amount up to ' + money(p[2]) + '.' : ''; }, said: 'Sent for approval.' }, function (x) { var row = ['13 Dec', p[1], +x.a, 'Waiting']; S.refunds.unshift(row); S.approvals.unshift({ w: 'Refund ' + money(+x.a) + ' to ' + p[1], by: me() + ' (you)', why: x.reason, st: 'Pending', kind: 'refund', ref: row }); }); },
    match: function (i) { var u = S.unapplied[i]; priv('Match ' + money(u.a) + ' to an invoice', { verb: 'Match', fields: [{ n: 'v', l: 'Invoice', t: 'select', o: S.invs.map(function (v) { return v.no + ', ' + v.t; }), w: true }] }, function () { u.st = 'Resolved'; }); },
    urefund: function (i) { var u = S.unapplied[i]; priv('Refund ' + money(u.a) + ' to ' + u.t, { verb: 'Send for approval', said: 'Sent for approval.' }, function (x) { u.st = 'Waiting'; var row = ['13 Dec', u.t, u.a, 'Waiting']; S.refunds.unshift(row); S.approvals.unshift({ w: 'Refund ' + money(u.a) + ' to ' + u.t, by: me() + ' (you)', why: x.reason, st: 'Pending', kind: 'refund', ref: row }); }); },
    usagenear: function () { S.usage.near = !S.usage.near; },
    usageper: function (i, el) { S.usage.per = el.value; },
    usagecsv: function () { H.csv('velbee-usage.csv', [['Company', 'Plan', 'People', 'People limit', 'Workspaces', 'Workspace limit', 'Numbers', 'Number limit', 'AI credits', 'AI credit limit', 'Storage GB', 'Storage limit']].concat(S.tenants.map(function (t) { var L = limits(t); return [t.n, t.plan, t.people, L.people, t.ws.length, L.ws, t.numbers, L.numbers, Math.round(t.ai * (S.usage.per === 'Last month' ? 0.82 : 1)), L.credits, t.storage, L.storage]; }))); },
    auditcsv: function () { H.csv('velbee-audit-log.csv', [['When', 'Who', 'What', 'Reason']].concat(S.audit)); },
    gstdemo: function () { H.shared.seller.gstin = H.shared.seller.gstin ? '' : '36AAAAA0000A1Z5'; S.keep.sgstin = H.shared.seller.gstin; },
    savetax: function () {
      var g = S.keep.sgstin.trim().toUpperCase();
      if (g && !/^\d{2}[A-Z]{5}\d{4}[A-Z]\d[A-Z][A-Z\d]$/.test(g)) return show('Not saved', banner('red', 'Check the GSTIN. It has 15 characters, for example 36AAAAA0000A1Z5.'));
      if (!S.keep.sname.trim() || !S.keep.saddr.trim() || !S.keep.sac.trim()) return show('Not saved', banner('red', 'Fill in the supplier name, address and SAC code.'));
      priv('Save tax details', { verb: 'Save', intro: g ? 'New invoices use these details.' : 'The GSTIN is empty. No invoice can be issued and online payment turns off.' }, function () { S.keep.sgstin = g; H.shared.seller = { name: S.keep.sname, addr: S.keep.saddr, gstin: g }; });
    },
    sstate: function (i, el) { S.keep.sstate = el.value; },
    saverules: function () { if (['trial', 'grace', 'ro'].some(function (k) { return !(+S.keep[k] >= 0) || S.keep[k] === ''; })) return show('Not saved', banner('red', 'Use whole numbers of days, 0 or more.')); priv('Save commercial rules', { verb: 'Save' }, function () {}); },
    recon: function () { log('Ran reconciliation', 'Manual run'); say('Reconciliation done. 2 payments are still not matched.'); },
    adnew: function () { form({ title: 'Add ad spend', verb: 'Add', fields: [{ n: 'c', l: 'Channel', t: 'select', o: ['Google ads', 'Meta ads', 'Other'] }, { n: 'm', l: 'Month', t: 'select', o: ['December', 'November'] }, { n: 's', l: 'Spend, ₹', t: 'number' }, { n: 'v', l: 'Visits', t: 'number' }], done: function (v) { S.ad.unshift([v.c, +v.s, +v.v, 0, v.m]); say('Added.'); } }); },
    metaconv: function () { priv('Set up Meta conversions', { verb: 'Save', fields: [{ n: 'px', l: 'Pixel ID', w: true }] }, function () {}); },
    convcsv: function () { H.csv('velbee-google-conversions.csv', [['Google Click ID', 'Conversion name', 'Conversion time']].concat(['Demo request', 'Demo request', 'Subscription'].map(function (n, i) { return ['sample-click-' + (i + 1), n, '2026-12-' + (10 + i) + ' 10:00:00']; }))); },
    legalzip: function () {
      var about = ['Company entity: ' + S.keep.entity, 'Registered address: ' + S.keep.laddr, 'Grievance officer: ' + S.keep.officer, 'Courts: ' + S.keep.courts];
      var files = S.legal.filter(function (l) { return l.st !== 'Draft'; }).map(function (l) { return { name: l.n.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.pdf', data: window.vbFile.pdfText(l.n, ['Version ' + l.v + ', published ' + l.at, ' '].concat(about, [' ', 'The full wording of this document comes from the published page.'])) }; });
      files.push({ name: 'sub-processors.pdf', data: window.vbFile.pdfText('Sub-processors', S.subproc.map(function (s) { return s.join('  |  '); })) });
      window.vbFile.zip('velbee-legal-pack.zip', files);
    },

    pageopen: function (i) { openPage(+i); H.tab['adm-page'] = 'edit'; go('adm-page'); },
    pageprev: function (i) { prevPage(i); }, prevthis: function () { prevPage(S.page); },
    pagepub: function () {
      var p = S.pages[S.page];
      if (S.sedit != null) return say('Save or cancel the open section first.');
      if (!p.secs.length) return show('Not published', banner('red', 'Add at least one section first.'));
      priv('Publish ' + p.n, { intro: 'The live website changes right away.', verb: 'Publish' }, function () { publish(p, me()); });
    },
    vview: function (i) { var p = S.pages[S.page], v = p.vers[i]; showPage(p.n + ', version ' + v.v, v.title, v.desc, p.u, v.secs); },
    rollback: function (i) { var p = S.pages[S.page], v = p.vers[i]; priv('Roll back to version ' + v.v, { verb: 'Roll back', intro: 'That version goes live again as a new version. Unpublished changes are lost.' }, function () { p.secs = copy(v.secs); p.title = v.title; p.desc = v.desc; publish(p, me() + ', copy of ' + v.v); openPage(S.page); }); },
    secup: function (i) { var p = S.pages[S.page]; U.move(p.secs, +i, -1); p.dirty = true; },
    secdown: function (i) { var p = S.pages[S.page]; U.move(p.secs, +i, 1); p.dirty = true; },
    secdrop: function (i) { var p = S.pages[S.page]; ask('Remove this section?', p.secs[i].h + ' leaves the draft. The live page stays until you publish.', 'Remove section', function () { p.secs.splice(i, 1); p.dirty = true; H.draw(); }); },
    secedit: function (i) { S.sedit = +i; S.serr = ''; S.sdraft = copy(S.pages[S.page].secs[i]); },
    secnew: function () { S.sedit = S.pages[S.page].secs.length; S.serr = ''; S.sdraft = sec('Hero', ''); },
    seccancel: function () { S.sedit = null; S.serr = ''; },
    secsave: function () {
      var s = S.sdraft, p = S.pages[S.page], bad = '';
      var empty = function (v) { return !String(v || '').trim(); };
      if (empty(s.h)) bad = 'Add a heading.';
      else if (ITEMS[s.type] && !s.items.length) bad = 'Add at least one ' + ITEMS[s.type][0] + '.';
      else if (ITEMS[s.type] && s.items.some(function (x) { return empty(x.a) || (s.type === 'FAQ' && empty(x.b)); })) bad = s.type === 'FAQ' ? 'Every question needs an answer.' : 'Fill in the first field of every ' + ITEMS[s.type][0] + '.';
      else if (HAS_BTN.indexOf(s.type) > -1 && s.buttons.some(function (b) { return empty(b.l) || !/^(\/|https:\/\/)/.test(b.u); })) bad = 'Every button needs words and an address starting with / or https://.';
      else if (s.type === 'Table' && (s.cols.some(empty) || !s.rows.length || s.rows.some(function (r) { return empty(r[0]); }))) bad = 'Name every column, and fill the first cell of every row.';
      else if (s.type === 'Pricing from plans' && !s.plans.length) bad = 'Choose at least one plan.';
      if (bad) { S.serr = bad; return; }
      p.secs[S.sedit] = copy(s); p.dirty = true; S.sedit = null; S.serr = ''; say('Saved to the draft. Publish when you are ready.');
    },
    itadd: function (k) { var s = S.sdraft; if (k === 'buttons') s.buttons.push({ l: '', u: '/' }); else s.items.push(it('', '')); },
    itdrop: function (k) { var p = k.split('.'); S.sdraft[p[0]].splice(+p[1], 1); },
    itup: function (k) { var p = k.split('.'); U.move(S.sdraft[p[0]], +p[1], -1); },
    itdown: function (k) { var p = k.split('.'); U.move(S.sdraft[p[0]], +p[1], 1); },
    rowadd: function () { var s = S.sdraft; s.rows.push(s.cols.map(function () { return ''; })); },
    rowdrop: function (i) { S.sdraft.rows.splice(+i, 1); },
    coladd: function () { var s = S.sdraft; s.cols.push(''); s.rows.forEach(function (r) { r.push(''); }); },
    coldrop: function () { var s = S.sdraft; s.cols.pop(); s.rows.forEach(function (r) { r.pop(); }); },
    planpick: function (n, el) { var s = S.sdraft; if (el.checked) s.plans.push(n); else s.plans.splice(s.plans.indexOf(n), 1); if (s.plans.indexOf(s.hi) < 0) s.hi = 'None'; },
    redraw: function () { var s = S.sdraft; if (s && s.rows) s.rows.forEach(function (r) { while (r.length < s.cols.length) r.push(''); r.length = s.cols.length; }); },
    pgsave: function () {
      var p = S.pages[S.page], g = S.pgdraft;
      var bad = !g.n.trim() ? 'Add a page name.' : !g.title.trim() ? 'Add a page title.' : g.desc.length > 160 ? 'Shorten the description to 160 characters. It has ' + g.desc.length + '.' : p.u !== '/' && g.u !== p.u && !/^(\/[a-z0-9-\/]+|[a-z0-9.-]+\.[a-z]{2,})$/.test(g.u) ? 'Start the address with a slash and use small letters, such as /features.' : S.pages.some(function (x) { return x !== p && x.u === g.u; }) ? 'A page already uses that address.' : '';
      if (bad) { S.pgerr = bad; return; }
      if (g.u !== p.u && p.st === 'Published') { S.redirects.push([p.u, g.u, 'Permanent']); log('Added a redirect', p.u); }
      p.n = g.n; p.title = g.title; p.desc = g.desc; p.u = g.u; p.dirty = true; S.pgerr = ''; log('Changed page settings', p.n); say('Page settings saved to the draft.');
    },
    pgunpub: function () { var p = S.pages[S.page]; priv('Unpublish ' + p.n, { verb: 'Unpublish', danger: true, intro: 'Visitors to ' + p.u + ' get "page not found". The draft and versions stay.' }, function () { p.st = 'Unpublished'; p.dirty = true; }); },
    pgdel: function () { var p = S.pages[S.page]; priv('Delete ' + p.n, { verb: 'Delete page', danger: true, intro: 'The page and its versions are removed. This cannot be undone.', fields: [{ n: 'ok', l: 'Type the page name to confirm', w: true, h: p.n }], check: function (v) { return v.ok !== p.n ? 'Type the page name exactly: ' + p.n : ''; }, said: 'Page deleted.' }, function () { S.pages.splice(S.pages.indexOf(p), 1); openPage(0); go('adm-website'); }); },
    aidraft: function () { S.aidraft = 'Heading: Call buyers back while they are still looking\nText: Every new enquiry shows who should call and by when. Your team sees the next step on one screen.'; },
    aiuse: function () { var p = S.pages[S.page]; p.secs.push(sec('Feature rows', 'Call buyers back while they are still looking', '', { items: [it('A next step on every lead', 'Every new enquiry shows who should call and by when.')] })); p.dirty = true; S.aidraft = ''; say('Added to the draft. Publish when you are happy.'); },
    aidrop: function () { S.aidraft = ''; },
    mprev: function (i) { var m = S.media[i]; show(m.f, art(m.f) + facts([['Used on', esc(m.use)], ['Description', m.alt ? esc(m.alt) : 'None'], ['Size', esc(m.size)], ['Status', tag(m.st, m.st === 'Added' ? 'green' : 'amber')]]) + '<p class="note">The prototype shows a drawing, not the picture itself.</p>', btn('Edit text', 'e', i, 'primary'), { e: function (k) { H.close(); A.malt(k); } }, true); },
    malt: function (i) { var m = S.media[i]; form({ title: 'Describe ' + m.f, verb: 'Save description', fields: [{ n: 'a', l: 'What the picture shows', t: 'textarea', v: m.alt, h: 'Read aloud by screen readers. Up to 125 characters.' }], check: function (v) { return v.a.length > 125 ? 'Shorten it to 125 characters.' : ''; }, done: function (v) { m.alt = v.a; log('Changed an image description', m.f); say('Description saved.'); } }); },
    mup: function (i) { var m = S.media[i]; form({ title: m.st === 'Added' ? 'Replace ' + m.f : 'Upload ' + m.f, verb: 'Upload', fields: [PICTURE, { n: 'a', l: 'What the picture shows', t: 'textarea', v: m.alt, h: 'Read aloud by screen readers. Up to 125 characters.' }], check: function (v) { var name = v.file.split(/[\\/]/).pop(); return S.media.some(function (x) { return x !== m && x.f.toLowerCase() === name.toLowerCase(); }) ? 'Another picture is already called ' + name + '. Rename your file.' : v.a.length > 125 ? 'Shorten the description to 125 characters.' : ''; }, done: function (v) { renameImage(m, v.file.split(/[\\/]/).pop()); m.alt = v.a; m.st = 'Added'; m.size = 'Just uploaded'; say('Image added.'); } }); },
    madd: function () { form({ title: 'Upload image', verb: 'Upload', fields: [PICTURE, { n: 'use', l: 'Where it is used', w: true }, { n: 'a', l: 'What the picture shows', t: 'textarea', h: 'Read aloud by screen readers. Up to 125 characters.' }], check: function (v) { var name = v.file.split(/[\\/]/).pop(); return S.media.some(function (x) { return x.f.toLowerCase() === name.toLowerCase(); }) ? 'A picture called ' + name + ' is already here. Use Replace on it, or rename your file.' : v.a.length > 125 ? 'Shorten the description to 125 characters.' : ''; }, done: function (v) { S.media.unshift({ f: v.file.split(/[\\/]/).pop(), use: v.use, alt: v.a, st: 'Added', size: 'Just uploaded' }); say('Image added.'); } }); },
    mdel: function (i) { var m = S.media[i]; ask('Remove this image?', m.f + ' is removed. Pages that use it show an empty slot.', 'Remove image', function () { renameImage(m, 'No image'); S.media.splice(S.media.indexOf(m), 1); H.draw(); }); },
    savesh: function () { priv('Publish shared content', { verb: 'Publish', intro: 'Header, footer and button text change on every page.' }, function () { S.shared = { header: S.keep.header, footer: S.keep.footer, cta: S.keep.cta }; }); },
    radd: function () { form({ title: 'Add redirect', verb: 'Add redirect', fields: [{ n: 'f', l: 'From', ph: '/old-page', w: true }, { n: 't', l: 'To', ph: '/new-page', w: true }], check: function (v) { return v.f.charAt(0) !== '/' || v.t.charAt(0) !== '/' ? 'Both start with a slash, for example /pricing.' : v.f === v.t ? 'From and to must be different.' : S.redirects.some(function (r) { return r[0] === v.f; }) ? 'That address already redirects.' : ''; }, done: function (v) { S.redirects.push([v.f, v.t, 'Permanent']); log('Added a redirect', v.f); } }); },
    rdel: function (i) { ask('Remove this redirect?', S.redirects[i][0] + ' will show "page not found".', 'Remove redirect', function () { S.redirects.splice(i, 1); H.draw(); }); },
    ledit: function (i) { var l = S.legal[i]; form({ title: 'Edit ' + l.n + ', version ' + l.v, verb: 'Save draft', fields: [{ n: 'body', l: 'Text', t: 'textarea', rows: 8, v: l.body || 'Draft text of the ' + l.n.toLowerCase() + '.' }], done: function (v) { l.body = v.body; say('Draft saved.'); } }); },
    lnew: function (i) { var l = S.legal[i]; priv('New version of ' + l.n, { verb: 'Make draft' }, function () { l.v++; l.st = 'Draft'; l.at = 'Version ' + (l.v - 1) + ' is still live'; }); },
    lpub: function (i) { var l = S.legal[i]; priv('Publish ' + l.n + ', version ' + l.v, { intro: 'Every customer is asked to accept it at their next sign in.', verb: 'Publish' }, function () { l.st = 'Published'; l.at = '13 Dec 2026'; }); },
    savelegal: function () { if (['entity', 'laddr', 'officer', 'courts'].some(function (k) { return !S.keep[k].trim(); })) return show('Not saved', banner('red', 'Fill in all four fields.')); priv('Save legal settings', { verb: 'Save' }, function () {}); },
    spadd: function () { form({ title: 'Add a sub-processor', verb: 'Add', fields: [{ n: 'n', l: 'Who', w: true }, { n: 'w', l: 'What they do' }, { n: 'c', l: 'Country' }], done: function (v) { S.subproc.push([v.n, v.w, v.c]); log('Added a sub-processor', v.n); } }); },
    spdel: function (i) { priv('Remove the sub-processor "' + S.subproc[i][0] + '"', { verb: 'Remove', danger: true }, function () { S.subproc.splice(i, 1); }); },

    lead: function (i) { S.lead = +i; go('adm-saleslead'); },
    called: function (i) { var l = S.leads[i]; form({ title: 'Log the first call', verb: 'Save call', fields: [{ n: 'o', l: 'What happened', t: 'select', o: ['Spoke to them', 'No answer', 'Call back later'], w: true }, { n: 'n', l: 'Note', t: 'textarea', opt: true }], done: function (v) { l.st = 'Contacted'; (l.hist = l.hist || []).unshift(['Call: ' + v.o + (v.n ? '. ' + v.n : ''), 'Just now, ' + me()]); say('Call logged.'); } }); },
    lstage: function (i, el) { var l = S.leads[S.lead]; l.st = el.value; (l.hist = l.hist || []).unshift(['Stage changed to ' + l.st, 'Just now, ' + me()]); say('Stage changed.'); },
    lassign: function (i) { var l = S.leads[i]; form({ title: 'Assign lead', verb: 'Assign', fields: [{ n: 'o', l: 'Owner', t: 'select', o: ['Sameer', 'Ritika', 'Priya M.'], w: true }], done: function (v) { l.own = v.o; say('Assigned to ' + v.o + '.'); } }); },
    lnote: function (i) { var l = S.leads[i]; form({ title: 'Add note', verb: 'Add note', fields: [{ n: 'n', l: 'Note', t: 'textarea' }], done: function (v) { (l.hist = l.hist || []).unshift([v.n, 'Just now, ' + me()]); } }); },
    leadnew: function () { form({ title: 'New sales lead', verb: 'Add lead', fields: [{ n: 'n', l: 'Name', w: true }, { n: 'co', l: 'Business' }, { n: 'ph', l: 'Phone', t: 'tel' }, { n: 'src', l: 'Source', t: 'select', o: ['Website', 'Google ads', 'Meta ads', 'Referral', 'Phone call'], w: true }], done: function (v) { S.leads.unshift({ n: v.n, co: v.co, ph: v.ph, src: v.src, st: 'New', camp: 'None', click: 'None kept', pages: 'None', wait: 0, own: me() }); say('Lead added.'); } }); },
    demonew: function (i) { var l = i != null && i !== '' ? S.leads[i] : null, open = slots(); if (!open.length) return show('No open times', '<p>Set days and hours first.</p>', '<a class="btn btn--primary" href="#adm-demos">Demo hours</a>'); form({ title: 'Book a demo', verb: 'Book demo', fields: [{ n: 'n', l: 'Lead', t: 'select', o: l ? [l.n] : S.leads.map(function (x) { return x.n; }), w: true }, { n: 'at', l: 'Time', t: 'select', o: open, h: 'From the demo hours.' }, { n: 'who', l: 'Host', t: 'select', o: S.hours.hosts }], check: function (v) { return S.demos.some(function (x) { return x.who === v.who && x.st === 'Scheduled' && x.at === v.at; }) ? v.who + ' is busy then. Pick another time or host.' : ''; }, done: function (v) { S.demos.unshift({ n: v.n, at: v.at, who: v.who, st: 'Scheduled' }); var x = S.leads.filter(function (y) { return y.n === v.n; })[0]; if (x) x.st = 'Demo booked'; say('Demo booked.'); } }); },
    hrday: function (k) { flip(S.hours.days, k); },
    hrhost: function (k) { flip(S.hours.hosts, k); },
    hrset: function (k, el) { S.hours[k] = el.value; say('Demo hours saved.'); },
    hroff: function (i) { S.hours.off.splice(+i, 1); },
    hrofadd: function () { var o = []; for (var n = 14; n <= 31; n++) o.push(n + ' Dec'); form({ title: 'Add a day with no demos', verb: 'Add day', fields: [{ n: 'd', l: 'Day', t: 'select', o: o.filter(function (x) { return S.hours.off.indexOf(x) < 0; }), w: true }], done: function (v) { S.hours.off.push(v.d); log('Added a day with no demos', v.d); } }); },
    ddone: function (i) { var x = S.demos[i]; x.st = 'Completed'; var l = S.leads.filter(function (y) { return y.n === x.n; })[0]; if (l) l.st = 'Demo done'; say('Marked done.'); },
    dmove: function (i) { var x = S.demos[i]; form({ title: 'Move demo', verb: 'Move', fields: [{ n: 'at', l: 'New time', t: 'select', o: slots(), w: true }], done: function (v) { x.at = v.at; say('Demo moved.'); } }); },
    dcancel: function (i) { var x = S.demos[i]; ask('Cancel this demo?', 'With ' + x.n + ' on ' + x.at + '.', 'Cancel demo', function () { x.st = 'Cancelled'; H.draw(); }); },

    annnew: function () { form({ title: 'New announcement', verb: 'Schedule', fields: [{ n: 't', l: 'Message', w: true }, { n: 'body', l: 'Details', t: 'textarea' }, { n: 'k', l: 'Kind', t: 'select', o: ['Banner', 'Email broadcast'] }, { n: 'aud', l: 'Audience', t: 'select', o: ['All customers', 'Owners only', 'Growth and Scale owners', 'Trial companies'] }, { n: 'at', l: 'When', t: 'select', o: ['13 Dec', '14 Dec', '18 Dec', '1 Jan'], w: true }], done: function (v) { S.ann.unshift({ t: v.t, k: v.k, aud: v.aud, at: v.at, st: 'Scheduled', sent: 0 }); log('Scheduled an announcement', v.t); say('Scheduled.'); } }); },
    annsend: function (i) { var a = S.ann[i]; priv('Send "' + a.t + '" now', { verb: 'Send now', intro: 'Goes to: ' + a.aud + '. It cannot be unsent.' }, function () { a.st = 'Sent'; a.at = 'Today'; a.sent = 41; }); },
    anncancel: function (i) { var a = S.ann[i]; ask('Cancel this announcement?', a.t, 'Cancel announcement', function () { a.st = 'Cancelled'; S.ann.splice(S.ann.indexOf(a), 1); H.draw(); say('Cancelled.'); }); },
    rcp: function (i) { show('Recipients', table(['Person', 'Result'], [['anil@sunrise.example', tag('Delivered')], ['leela@hillcrest.example', tag('Delivered')], ['old@metro.example', tag('Suppressed', 'line')]]) + '<p class="muted">' + S.ann[i].sent + ' sent in total.</p>'); },
    saveemail: function () { priv('Save email settings', { verb: 'Save', check: function () { return !/^\S+@\S+\.\S+$/.test(S.keep.from) ? 'Enter a From address such as hello@velbee.com.' : ''; } }, function () {}); },
    testmail: function () { form({ title: 'Send a test email', verb: 'Send test', fields: [{ n: 'to', l: 'Send to', t: 'email', w: true }], done: function (v) { S.mail.unshift(['Just now', v.to, 'Test', 1, 'Queued']); say('Test queued. Check the email log.'); } }); },
    dns: function () { S.email.checked = true; say('DNS checked.'); },
    tgroup: function (i, el) { S.tgroup = el.value; },
    tprev: function (i) { var t = S.tpls[i], v = { '{company}': 'Sunrise Group', '{name}': 'Ravi', '{by}': 'Anil', '{number}': 'VB-2026-000412', '{amount}': '₹7,079', '{date}': '20 December' }; var f = function (s) { return esc(s.replace(/\{\w+\}/g, function (k) { return v[k] || k; })); }; show(t.n, '<div class="cx-shot"><header><b>' + f(t.s) + '</b></header><div><p class="muted">' + esc(S.brand.note) + '</p><p>' + f(t.b) + '</p></div></div>'); },
    tedit: function (i) { var t = S.tpls[i]; form({ title: 'Edit ' + t.n, verb: 'Save template', fields: [{ n: 's', l: 'Subject', v: t.s, w: true }, { n: 'b', l: 'Message', t: 'textarea', rows: 5, v: t.b, h: 'Words in curly brackets are filled in when it is sent.' }], done: function (v) { t.s = v.s; t.b = v.b; log('Changed an email template', t.n); say('Template saved.'); } }); },
    resend: function (i) { S.mail[i][3]++; S.mail[i][4] = 'Queued'; say('Queued again.'); },
    unsupp: function (i) { priv('Remove ' + S.supp[i][0] + ' from the suppression list', { verb: 'Remove', intro: 'Only do this if the person asked for mail again.' }, function () { S.supp.splice(i, 1); }); },
    suppadd: function () { form({ title: 'Stop mail to an address', verb: 'Add', fields: [{ n: 'e', l: 'Email', t: 'email', w: true }], done: function (v) { S.supp.push([v.e, 'Added by staff', 'All mail']); log('Suppressed an address', v.e); } }); },
    vapid: function () { priv(S.push.vapid ? 'Make new VAPID keys' : 'Generate VAPID keys', { verb: 'Generate', intro: S.push.vapid ? 'Every browser must subscribe again.' : 'Makes the key pair for web push.' }, function () { S.push.vapid = 'BEl6' + 'x9Qf2mVbT7sK4pLwA1cN8dRe0yHj5uZo3iGtCqMn'; }); },
    fcm: function () { upload('Upload service file', 'Firebase service file, JSON', function (f) { S.push.fcm = f; log('Uploaded the FCM service file', ''); }); },
    pushweb: function (i, el) { guardFlip(el, el.checked ? 'Turn web push on' : 'Turn web push off', function (on) { S.push.web = on; }); },
    pushmob: function (i, el) { guardFlip(el, el.checked ? 'Turn mobile push on' : 'Turn mobile push off', function (on) { S.push.mob = on; }); },

    bp: function (i) { S.brand.p = i; S.brand.saved = false; }, bs: function (i) { S.brand.s = i; S.brand.saved = false; },
    bup: function (k) { form({ title: 'Upload ' + k.toLowerCase(), verb: 'Use this image', fields: [{ n: 'file', l: 'SVG, PNG or JPG, under 1 MB', t: 'file', w: true, types: 'svg|png|jpe?g', mb: 1, words: 'an SVG, PNG or JPG' }], done: function (v) { var f = v.file.split(/[\\/]/).pop(); S.brand.files[k] = f; S.brand.saved = false; S.brand.warn = /\.svg$/i.test(f) ? '' : k + ': check the size. It may look blurred or cut off if it is too small or the wrong shape.'; } }); },
    bon: function (i, el) { S.brand.on = el.value; },
    savebrand: function () { priv('Save the platform brand', { verb: 'Save brand', intro: 'The website, apps and emails change.' }, function () { S.brand.saved = true; S.brand.desc = S.keep.desc; S.brand.note = S.keep.hnote; }); },

    savemob: function () { var re = /^\d+\.\d+\.\d+$/, a = S.keep.minv, b = S.keep.latv, g = (S.keep.android || '').trim(), o = (S.keep.ios || '').trim(); var num = function (v) { return v.split('.').reduce(function (t, x) { return t * 1000 + +x; }, 0); }; var bad = !re.test(a) || !re.test(b) ? 'Write versions as three numbers, such as 1.2.0.' : num(a) > num(b) ? 'The minimum version cannot be higher than the latest.' : g && g.indexOf('https://play.google.com/') !== 0 ? 'The Google Play link starts with https://play.google.com/.' : o && o.indexOf('https://apps.apple.com/') !== 0 ? 'The App Store link starts with https://apps.apple.com/.' : ''; if (bad) return show('Not saved', banner('red', bad)); priv('Save mobile app policy', { verb: 'Save' }, function () { S.app.min = a; S.app.latest = b; S.app.android = g; S.app.ios = o; }); },
    mobadd: function () { priv('Set a company minimum', { verb: 'Add', fields: [{ n: 't', l: 'Company', t: 'select', o: S.tenants.map(function (t) { return t.n; }) }, { n: 'v', l: 'Minimum version', ph: '1.1.0' }], check: function (v) { return /^\d+\.\d+\.\d+$/.test(v.v) ? '' : 'Write the version as three numbers, such as 1.2.0.'; } }, function (v) { S.app.over.push([v.t, v.v]); }); },
    mobdel: function (i) { priv('Remove the company minimum', { verb: 'Remove' }, function () { S.app.over.splice(i, 1); }); },
    savemeta: function () { if (!/^\d{6,}$/.test(S.keep.appid)) return show('Not saved', banner('red', 'Enter the App ID. It is a long number from the Meta app page.')); priv('Save Meta setup', { verb: 'Save' }, function () { S.metaSaved = true; }); },
    mc: function (i, el) { if (i === 'dns') S.mcDns = el.checked; else S.mcLegal = el.checked; say('Saved.'); },
    savecal: function (k) { var idk = k + 'id', sk = k + 's', name = k === 'g' ? 'Google' : 'Outlook'; if (!(S.keep[idk] || '').trim()) return show('Not saved', banner('red', 'Enter the ' + name + ' client ID.')); if (!S.cal[sk] && !(S.keep[sk] || '').trim()) return show('Not saved', banner('red', 'Enter the ' + name + ' client secret.')); priv('Save ' + name + ' calendar setup', { verb: 'Save' }, function () { if ((S.keep[sk] || '').trim()) S.cal[sk] = true; S.keep[sk] = ''; }); },
    calcopy: function (p) { U.copy('https://api.velbee.com/v1/calendar/' + p + '/callback'); },
    aion: function (i, el) { guardFlip(el, el.checked ? 'Turn AI on for the platform' : 'Turn AI off for the platform', function (on) { S.ai2.on = on; S.ai = on ? 'On' : 'Off'; }, el.checked ? '' : 'All AI suggestions stop. Every screen keeps working.'); },
    newkey: function () { priv('Replace the API key', { verb: 'Replace key', fields: [{ n: 'k', l: 'New key', t: 'password', w: true }] }, function () {}); },
    aimodel: function (i, el) { S.ai2.model = el.value; aiChanged(); }, aieff: function (i, el) { S.ai2.effort = el.value; aiChanged(); },
    aiset: function () { S.ai2.tested = true; log('Ran the AI test set', ''); say('Test set passed in English, Hindi and Telugu.'); },
    aitest: function () { say(S.ai2.on ? 'The AI service answered in 1.4 seconds.' : 'AI is off. Turn it on to test.'); },
    saveai: function () { priv('Save AI settings', { verb: 'Save', intro: 'Model ' + S.ai2.model + ', effort ' + S.ai2.effort + '.' }, function () { S.ai2.changed = false; }); },
    savelim: function () { if (['aico', 'aiconv', 'usdco', 'usdall'].some(function (k) { return !(+S.keep[k] > 0); })) return show('Not saved', banner('red', 'Every limit must be a number above zero.')); priv('Save AI limits', { verb: 'Save' }, function () {}); },
    price: function (i) { var p = S.prices[i]; priv('Price of ' + p[0], { verb: 'Save price', fields: [{ n: 'a', l: 'Input, USD', t: 'number', v: p[1] }, { n: 'b', l: 'Output, USD', t: 'number', v: p[2] }] }, function (v) { p[1] = (+v.a).toFixed(2); p[2] = (+v.b).toFixed(2); }); },
    savegen: function (what) { priv('Save ' + what.toLowerCase(), { verb: 'Save' }, function () {}); },
    opt: function (k, el) { S[k] = el.checked; say('Press Save to keep this.'); },
    chatkeep: function (i, el) { S.chatkeep = el.value; },
    ddis: function (i) { var x = S.domains[i], on = x.st === 'Disabled'; priv((on ? 'Enable ' : 'Disable ') + x.h, { verb: on ? 'Enable' : 'Disable', danger: !on }, function () { x.st = on ? 'Active' : 'Disabled'; }); },
    dchk: function () { say('The TXT record is not there yet. Still pending.'); },
    jobq: function (i, el) { S.jq = el.value; },
    taskon: function (i, el) { var x = S.tasks[i]; guardFlip(el, (el.checked ? 'Resume' : 'Pause') + ' "' + x.n + '"', function (on) { x.on = on; }); },
    taskrun: function (i) { var x = S.tasks[i]; priv('Run now: ' + x.n, { verb: 'Run now', said: 'Task ran.' }, function () { x.last = '13 Dec, just now'; x.res = 'Ok'; S.done.unshift(['13 Dec, just now', x.cmd, 'default', 'Done', '1.2 s']); }); },
    taskhist: function (i) { var x = S.tasks[i]; show(x.n, table(['Ran', 'Result'], [[x.last, tag(x.res)], ['12 Dec', tag('Ok')], ['11 Dec', tag('Ok')]]) + (x.res === 'Failed' ? banner('red', 'The mail server refused the connection. Run it again after the mail queue clears.') : ''), '', {}, true); },
    alack: function (i) { var a = S.alerts[i]; a.st = 'Acknowledged'; a.by = 'By ' + me() + ', just now'; log('Acknowledged an alert', a.n); },
    alclear: function (i) { var a = S.alerts[i]; priv('Mark cleared: ' + a.n, { verb: 'Mark cleared' }, function () { a.st = 'Cleared'; a.by = 'By ' + me() + ', just now'; }); },
    flagnew: function () { flagForm(null); },
    flagedit: function (i) { flagForm(S.flags[i]); },
    flagdel: function (i) { var f = S.flags[i]; priv('Delete the flag ' + f.key, { verb: 'Delete flag', danger: true, intro: 'Remove it from the code first. Anything behind it turns off.' }, function () { S.flags.splice(S.flags.indexOf(f), 1); }); },
    sresend: function (i) { var s = S.staff[i]; log('Sent a staff invite again', s.e); say('Invite sent again to ' + s.e + '. It works for 7 days.'); },
    scancel: function (i) { var s = S.staff[i]; priv('Cancel the invite for ' + s.n, { verb: 'Cancel invite', danger: true, intro: 'The link stops working.' }, function () { S.staff.splice(S.staff.indexOf(s), 1); }); },
    integ: function (i, el) { guardFlip(el, el.checked ? 'Offer this integration' : 'Stop offering this integration', function (on) { (S.integOff = S.integOff || {})[i] = !on; }); },

    guard: function (g, el) { guardFlip(el, (el.checked ? 'Turn on ' : 'Turn off ') + g.toLowerCase(), function (on) { S.guard[g] = on; }, el.checked ? '' : 'This lowers protection for every company.'); },
    frel: function (i) { var f = S.files[i]; priv('Release ' + f.n, { verb: 'Release file', intro: 'Only release a file you have checked. ' + f.why + '.' }, function () { S.files.splice(i, 1); }); },
    fblock: function (i) { var f = S.files[i]; priv('Block ' + f.n, { verb: 'Block file', danger: true }, function () { f.st = 'Blocked'; }); },
    fdel: function (i) { var f = S.files[i]; priv('Delete ' + f.n, { verb: 'Delete file', danger: true, intro: 'This cannot be undone.' }, function () { S.files.splice(i, 1); }); },
    creq: function (i) { var c = S.consentv[i]; priv('Ask everyone to accept ' + c[0] + ' again', { verb: 'Require again' }, function () {}); },
    ret: function (i, el) { S.retention[i].v = el.value; },
    saveret: function () { priv('Save retention policy', { verb: 'Save', intro: 'Shorter periods remove old data for good after the next nightly run.' }, function () {}); },
    brest: function (i) { priv('Restore ' + S.bin[i].n, { verb: 'Restore' }, function () { S.bin.splice(i, 1); }); },
    purge: function (i) { var b = S.bin[i]; if (S.holds.some(function (h) { return h.st !== 'Released' && b.n.indexOf(h.t) > -1; })) return show('On legal hold', banner('red', 'On legal hold, cannot be deleted.')); priv('Purge ' + b.n, { verb: 'Purge for good', danger: true, intro: 'This removes it for good. It cannot be undone.', fields: [{ n: 'ok', l: 'Type PURGE to confirm', w: true }], check: function (v) { return v.ok !== 'PURGE' ? 'Type PURGE in capital letters.' : ''; } }, function () { S.bin.splice(i, 1); }); },
    slen: function (i, el) { S.sec.len = el.value; }, ssess: function (i, el) { S.sec.session = el.value; }, stries: function (i, el) { S.sec.tries = el.value; }, slock: function (i, el) { S.sec.lock = el.value; }, sre: function (i, el) { S.sec.reauth = el.value; }, breach: function (i, el) { S.sec.breach = el.checked; },
    savesec: function () { priv('Save security policy', { verb: 'Save', intro: 'Applies at each person\'s next sign in.' }, function () {}); },

    evview: function (i) { var e = S.events[i]; show(e.k, facts([['Received', e.at], ['Company', esc(e.t)], ['Status', tag(e.st, e.st === 'Processed' ? 'green' : null)]]) + '<code class="cx-code">{ "name": "K*** R***", "phone": "+91 9****12345", "project": "Skyline Towers" }</code><p class="note">Personal details are masked.</p>'); },
    replay: function (i) { var e = S.events[i]; priv('Replay ' + e.k, { verb: 'Replay', intro: 'Runs the event again. A lead that already exists is not added twice.' }, function () { e.st = 'Processed'; }); },
    retry: function (i) { var j = S.jobs[i]; priv('Retry ' + j.n, { verb: 'Retry job' }, function () { j.st = 'Queued'; j.ex = ''; }); },
    retryall: function () { priv('Retry all failed jobs', { verb: 'Retry all' }, function () { S.jobs.forEach(function (j) { if (j.st === 'Failed') { j.st = 'Queued'; j.ex = ''; } }); }); },
    explain: function (i) { var j = S.jobs[i]; j.ex = /SMTP/.test(j.err) ? 'The mail server refused because we opened too many connections at once. Retry in a few minutes, or send fewer at a time.' : 'The job looked for a project that was deleted. Retrying will fail again until the lead is given another project.'; },
    chon: function (i, el) { var c = S.channels[i]; guardFlip(el, (el.checked ? 'Turn on ' : 'Turn off ') + c[0] + ' alerts', function (on) { c[2] = on; }); },
    chedit: function (i) { var c = S.channels[i]; priv('Edit ' + c[0] + ' channel', { verb: 'Save', fields: [{ n: 'to', l: 'Goes to', v: c[1], w: true }] }, function (v) { c[1] = v.to; }); },
    chtest: function (i) { say(S.channels[i][2] ? 'Test alert sent to the ' + S.channels[i][0].toLowerCase() + ' channel.' : 'Turn the channel on first.'); },
    probe: function () { say('Checks ran just now.'); },
    incnew: function () { priv('New incident', { verb: 'Open incident', fields: [{ n: 'n', l: 'Title', w: true }, { n: 'sev', l: 'Size', t: 'select', o: ['Minor', 'Major', 'Critical'] }, { n: 'u', l: 'First update', t: 'textarea' }] }, function (v) { S.incidents.unshift({ n: v.n, sev: v.sev, st: 'Investigating', at: 'Just now', up: [['Just now', v.u]] }); }); },
    inc: openInc,
    bnow: function () { priv('Back up now', { verb: 'Start backup' }, function () { S.backups.unshift(['13 Dec, just now', 'Manual', '3.1 GB']); }); },
    bver: function (i) { say('Checksum matches for ' + S.backups[i][0] + '.'); },
    drill: function (i) { var b = S.backups[i]; priv('Restore drill from ' + b[0], { verb: 'Start drill', intro: 'Restores to a separate server. Live data is not touched.' }, function () { S.records.unshift(['13 Dec', 'Restore drill', 'Started from ' + b[0], me()]); }); },
    recadd: function () { form({ title: 'Add operations record', verb: 'Add record', fields: [{ n: 'k', l: 'Kind', t: 'select', o: ['Deploy', 'Restore drill', 'Certificate', 'Secret changed', 'Other'], w: true }, { n: 'n', l: 'Note', t: 'textarea' }], done: function (v) { S.records.unshift(['13 Dec', v.k, v.n, me()]); log('Added an operations record', v.k); } }); },
    maint: function () { var on = !S.maint; priv(on ? 'Turn maintenance on' : 'Turn maintenance off', { verb: on ? 'Turn on' : 'Turn off', danger: on, intro: on ? 'Every customer is stopped from working until you turn it off.' : 'Customers can work again.' }, function () { S.maint = on; }); },
    maintprev: function () { show('Maintenance page', state('settings', 'VelBEE is being updated', 'We will be back soon. Your data is safe and new enquiries are still being received.'), '', {}, true); },
    wsprev: function (k) {
      var V = {
        announce: ['Announcement banner', banner('', 'Planned maintenance on 20 December from 11 pm to 11:30 pm.') + '<p class="muted">The workspace works as normal under the banner.</p>'],
        suspended: ['Suspended company', state('lock', 'This company is suspended', 'Ask your organisation owner to contact VelBEE support. Your data is safe.')],
        readonly: ['Read-only account', banner('amber', 'This account is read only. You can see everything but cannot change it.') + '<div class="row"><button type="button" class="btn btn--primary" disabled>New lead</button><button type="button" class="btn" disabled>Book visit</button></div>'],
        viewing: ['Support is viewing', banner('amber', 'VelBEE support is viewing (read only) until 4:00 pm today.') + '<p class="muted">Shown to everyone in the workspace while a grant is in use.</p>']
      }[k];
      show(V[0], V[1], '', {}, true);
    },
    kill: function (i, el) { var k = S.kill[i]; guardFlip(el, (el.checked ? 'Stop ' : 'Start ') + k.n.toLowerCase(), function (on) { k.on = on; if (k.id === 'ai_all') S.ai = on ? 'Off' : 'On'; }, el.checked ? k.e : ''); },
    flag: function (i, el) { var f = S.flags[i]; guardFlip(el, (el.checked ? 'Turn on ' : 'Turn off ') + f.n, function (on) { f.on = on; }); },
    block: function () { priv('Block a source', { verb: 'Block', fields: [{ n: 's', l: 'IP address or email domain', w: true }, { n: 'u', l: 'For', t: 'select', o: ['1 day', '7 days', '30 days', 'Until removed'], w: true }] }, function (v) { S.blocks.unshift([v.s, v.reason, v.u]); }); },
    unblock: function (i) { priv('Unblock ' + S.blocks[i][0], { verb: 'Unblock' }, function () { S.blocks.splice(i, 1); }); },

    staffnew: function () { priv('Add staff', { verb: 'Send invite', fields: [{ n: 'n', l: 'Name' }, { n: 'e', l: 'Email', t: 'email' }, { n: 'r', l: 'Role', t: 'select', o: RL, w: true }], check: function (v) { return S.staff.some(function (s) { return s.e === v.e; }) ? 'That email is already on the staff list.' : ''; } }, function (v) { S.staff.push({ n: v.n, e: v.e, r: v.r, st: 'Invited' }); }); },
    srole: function (i) { var s = S.staff[i]; priv('Change role, ' + s.n, { verb: 'Change role', fields: [{ n: 'r', l: 'Role', t: 'select', o: RL, v: s.r, w: true }, H.password], check: function (v) { return s.r === 'super_admin' && v.r !== 'super_admin' && S.staff.filter(function (x) { return x.r === 'super_admin' && x.st === 'Active'; }).length < 2 ? 'Make another person super_admin first.' : ''; } }, function (v) { s.r = v.r; }); },
    sdis: function (i) { var s = S.staff[i]; if (s.r === 'super_admin') return show('Cannot disable', banner('red', 'This is the only super_admin. Make another person super_admin first.')); priv('Disable ' + s.n, { verb: 'Disable', danger: true, intro: 'They are signed out at once.' }, function () { s.st = 'Disabled'; }); },
    sen: function (i) { var s = S.staff[i]; priv('Enable ' + s.n, { verb: 'Enable' }, function () { s.st = 'Active'; }); },
    ipadd: function () { priv('Add an allowed address', { verb: 'Add address', fields: [{ n: 'a', l: 'IP address or range', ph: '103.21.44.0/24', w: true }, { n: 'n', l: 'Note', w: true }], check: function (v) { if (!/^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/.test(v.a)) return 'Enter an address such as 103.21.44.10, or a range ending in /24.'; if (!S.ips.length && v.a.indexOf(S.myip.replace(/\d+$/, '')) !== 0) return 'This would lock you out, because you are on ' + S.myip + '. Add your own network first.'; return ''; } }, function (v) { S.ips.push([v.a, v.n]); }); },
    ipdel: function (i) { var p = S.ips[i], mine = p[0].indexOf(S.myip.replace(/\d+$/, '')) === 0, last = S.ips.length === 1; priv('Remove ' + p[0], { verb: 'Remove', danger: true, intro: mine && !last ? 'Warning: this is your own network. You would be locked out. Use the break-glass command to get back in.' : last ? 'The list becomes empty, so staff can sign in from anywhere.' : '' }, function () { S.ips.splice(i, 1); }); },

    bell: function () { var N = [['backup', 'Off-site backup copy finished', 'Today, 3:05 am'], ['dead', '3 jobs failed in the mail queue', 'Today, 8:14 am'], ['cert', 'A certificate ends in 19 days', 'Yesterday']]; show('Staff alerts', rows(N.map(function (n) { return { icon: 'bell', tone: S.read[n[0]] ? '' : 'amber', title: n[1], sub: n[2], right: S.read[n[0]] ? tag('Read', 'line') : btn('Mark as read', 'rd', n[0]) }; })), btn('Mark all as read', 'all'), { rd: function (k) { S.read[k] = true; A.bell(); H.draw(); }, all: function () { N.forEach(function (n) { S.read[n[0]] = true; }); A.bell(); H.draw(); } }); },
    search: function () {
      var list = [];
      var add = function (page, title, sub, go_) { if (allowed(page)) list.push({ title: title, sub: sub, right: btn('Open', 'o', go_) }); };
      S.tenants.forEach(function (t, i) { add('adm-tenant', t.n, 'Company, ' + t.plan, 't|' + i); t.ws.forEach(function (w) { add('adm-tenant', w, 'Workspace of ' + t.n, 't|' + i); }); });
      S.users.forEach(function (u) { add('adm-users', u[0], 'User, ' + u[1], 'h|adm-users'); });
      S.staff.forEach(function (s) { add('adm-staff', s.n, 'Staff, ' + s.e + ', ' + s.r, 'h|adm-staff'); });
      S.invs.forEach(function (v, i) { add('adm-billing', v.no, 'Invoice, ' + v.t, 'i|' + i); });
      S.pays.forEach(function (p) { add('adm-billing', money(p[2]) + ' by ' + p[3], 'Payment, ' + p[1] + ', ' + p[0] + ', ' + p[4], 'b|payments'); });
      S.domains.forEach(function (x) { add('adm-settings', x.h, 'Domain, ' + x.t + ', ' + x.st, 's|domains'); });
      S.leads.forEach(function (l, i) { add('adm-sales', l.n, 'Sales lead, ' + l.st, 'l|' + i); });
      show('Search the platform', '<div class="input-wrap">' + ico('search') + '<input class="input" type="search" id="adm-q" name="q" autocomplete="off" aria-label="Search" placeholder="Company, workspace, person, invoice, payment or domain"></div>' + rows(list) + '<p class="muted" id="adm-none" hidden>Nothing matches. Try a shorter word.</p>', '', { o: function (k) {
        var p = k.split('|'); H.close();
        if (p[0] === 't') A.tenant(p[1]); else if (p[0] === 'l') A.lead(p[1]); else if (p[0] === 'i') { H.tab['adm-billing'] = 'invoices'; go('adm-billing'); setTimeout(function () { A.inv(p[1]); }, 60); }
        else if (p[0] === 'b') { H.tab['adm-billing'] = p[1]; go('adm-billing'); } else if (p[0] === 's') { H.tab['adm-settings'] = p[1]; go('adm-settings'); } else go(p[1]);
      } });
      var q = $('#adm-q'); q.addEventListener('input', function () { var n = 0; $$('#cx-dlg .rows > li').forEach(function (li) { li.hidden = li.textContent.toLowerCase().indexOf(q.value.toLowerCase()) < 0; if (!li.hidden) n++; }); $('#adm-none').hidden = !!n; }); q.focus();
    },
    role: function (i, el) { S.role = el.value; say('Viewing as ' + el.value + '.'); },
    aistate: function (i, el) { S.ai = el.value; }
  };

  function T0() { return S.tenants[findT(S.viewing.t)]; }
  function flip(list, x) { var at = list.indexOf(x); if (at < 0) list.push(x); else list.splice(at, 1); }
  function planBad(p) {
    return !p.n.trim() ? 'Add a plan name.' : !(p.m > 0 && p.y > 0) ? 'Set the monthly and yearly price above zero.' : !(p.p > 0 && p.w > 0 && p.num > 0) ? 'Set people, workspaces and numbers above zero.' : !(p.credits > 0) ? 'Set the AI credits a month above zero.' : !(p.storage > 0 && p.partners > 0) ? 'Set storage and channel partners above zero.' : [p.dom, p.storage, p.partners, p.trial, p.addon.dom, p.addon.num, p.addon.person, p.addon.credits].some(function (x) { return !(x >= 0); }) ? 'Other numbers must be zero or more.' : '';
  }
  function savePlan() {
    var p = S.pldraft;
    ['m', 'y', 'p', 'w', 'num', 'credits', 'dom', 'storage', 'partners', 'trial'].forEach(function (k) { p[k] = p[k] === '' ? NaN : +p[k]; });
    Object.keys(p.addon).forEach(function (k) { p.addon[k] = p.addon[k] === '' ? NaN : +p.addon[k]; });
    S.plerr = planBad(p);
    if (S.plerr) { ['m', 'y', 'p', 'w', 'num', 'credits', 'dom', 'storage', 'partners', 'trial'].forEach(function (k) { if (p[k] !== p[k]) p[k] = ''; }); return false; }
    Object.assign(S.plans[S.plan], copy(p)); log('Saved a plan draft', p.n + ' version ' + p.v); return true;
  }
  function openPage(i) { S.page = i; var p = S.pages[i]; S.sedit = null; S.serr = ''; S.pgerr = ''; S.aidraft = ''; S.pgdraft = { n: p.n, title: p.title, desc: p.desc, u: p.u }; }
  function publish(p, by) { p.st = 'Published'; p.dirty = false; p.vers.unshift({ v: (p.vers.length ? p.vers[0].v : 0) + 1, at: '13 Dec', by: by, title: p.title, desc: p.desc, secs: copy(p.secs) }); }
  function renameImage(m, name) {
    var old = m.f; if (name !== 'No image') m.f = name;
    S.pages.forEach(function (p) { p.secs.forEach(function (s) { if (s.image === old) s.image = name; s.items.forEach(function (x) { if (x.img === old) x.img = name; }); }); });
  }
  function flagForm(f) {
    var names = S.tenants.map(function (t) { return t.n; });
    var fields = (f ? [] : [{ n: 'name', l: 'Flag name', w: true }, { n: 'key', l: 'Key used in code', ph: 'new_thing', h: 'Small letters, numbers and _' }, { n: 'd', l: 'What it turns on' }]).concat(
      [{ n: 'who', l: 'Turned on for', t: 'select', o: ['No companies', 'All companies', 'Chosen companies'], v: !f || !f.who.length ? 'No companies' : f.who === 'all' ? 'All companies' : 'Chosen companies', w: true }],
      names.map(function (n, i) { return { n: 'c' + i, l: 'Chosen: ' + n, t: 'check', v: !!f && f.who !== 'all' && f.who.indexOf(n) > -1 }; }));
    priv(f ? 'Who gets ' + f.n : 'New feature flag', { verb: f ? 'Save' : 'Create flag', fields: fields, check: function (v) {
      if (!f && !/^[a-z][a-z0-9_]+$/.test(v.key)) return 'Write the key in small letters, numbers and _, such as new_inbox.';
      if (!f && S.flags.some(function (x) { return x.key === v.key; })) return 'That key is already used.';
      return v.who === 'Chosen companies' && !names.some(function (n, i) { return v['c' + i]; }) ? 'Tick at least one company.' : '';
    } }, function (v) {
      var who = v.who === 'All companies' ? 'all' : v.who === 'No companies' ? [] : names.filter(function (n, i) { return v['c' + i]; });
      if (f) f.who = who; else S.flags.push({ n: v.name, key: v.key, d: v.d, on: false, who: who });
    });
  }
  openPage(0); S.sdraft = null; S.pldraft = null; S.plan = 0;

  /* a role that can only look at an area cannot run its actions, from the page or from a pop-up */
  var popArea = null, OWN = /^adm-(account|forgot|reset)$/;
  Object.keys(A).forEach(function (k) {
    var fn = A[k];
    A[k] = function (i, el) {
      var p = location.hash.slice(1);
      if (/^adm-/.test(p) && p !== 'adm-signin' && !OWN.test(p)) {
        if (READ.test(k)) popArea = null;
        else {
          var a = ACT_AREA[k] || areaHere(p);
          if (lv(a) !== 1) { say('Your role, ' + S.role + ', can only look here.'); return; }
          popArea = a;
        }
      }
      return fn(i, el);
    };
  });
  var signin = H.signin({ id: 'adm', name: 'VelBEE platform console', host: 'admin.velbee.com', line: 'For VelBEE staff only.', email: 'priya@velbee.example', who: 'a super admin', home: 'adm-overview', blocked: ['Network not allowed', 'You cannot sign in from this network. Use the office network or ask a super admin to add your address.'] });
  Object.keys(signin.acts).forEach(function (k) { A[k] = signin.acts[k]; });
  var recover = H.recover({ id: 'adm', name: 'VelBEE platform console', host: 'admin.velbee.com', email: 'priya@velbee.example' });
  Object.keys(recover.acts).forEach(function (k) { A[k] = recover.acts[k]; });

  /* ---------- my account ---------- */
  var mails = {};
  var mySessions = [['Chrome on Windows', 'Hyderabad office, now', true], ['Safari on iPhone', 'Hyderabad, today 8:05 am'], ['Edge on Windows', 'Bengaluru, 9 December']];
  function myMail() { return mails[me()] || me().split(' ')[0].toLowerCase() + '@velbee.example'; }
  function account() {
    return '<div class="grid-2">' + card('My details', facts([['Name', esc(me())], ['Role', esc(S.role)], ['Sign-in email', esc(myMail())]]) + acts(btn('Change email', 'mymail'), btn('Change password', 'mypass', null, 'primary'))) +
      card('Where you are signed in', rows(mySessions.map(function (s, i) { return { icon: 'globe', title: s[0], sub: s[1], right: s[2] ? tag('This device', 'green') : btn('Sign out', 'myout', i) }; })) + (mySessions.length > 1 ? acts(btn('Sign out all other devices', 'myoutall', null, null, 'logout')) : '')) + '</div>';
  }
  A.mymail = function () { form({ title: 'Change email', verb: 'Send confirmation', fields: [{ n: 'email', l: 'New email', t: 'email', w: true }, H.password], check: function (v) { return /^\S+@\S+\.\S+$/.test(v.email) ? '' : 'Enter an email such as name@velbee.com.'; }, done: function (v) { log('Asked to change sign-in email'); say('Open the link sent to ' + v.email + '. Until then you sign in with ' + myMail() + '.'); } }); };
  A.mypass = function () { form({ title: 'Change password', verb: 'Change password', intro: 'You are signed out of your other devices.', fields: [{ n: 'pw', l: 'Current password', t: 'password', w: true }, { n: 'a', l: 'New password', t: 'password', h: 'At least 10 characters, with a letter and a number.' }, { n: 'b', l: 'New password again', t: 'password' }], check: function (v) { return v.a.length < 10 || !/[a-z]/i.test(v.a) || !/[0-9]/.test(v.a) ? 'Use at least 10 characters, with a letter and a number.' : v.a !== v.b ? 'The two new passwords do not match. Type them again.' : ''; }, done: function () { mySessions = mySessions.filter(function (s) { return s[2]; }); log('Changed own password'); say('Password changed. Other devices are signed out.'); } }); };
  A.myout = function (i) { var s = mySessions.splice(+i, 1)[0]; log('Signed out own session', s[0]); say('Signed out of ' + s[0] + '.'); };
  A.myoutall = function () { mySessions = mySessions.filter(function (s) { return s[2]; }); log('Signed out other sessions'); say('Signed out of all other devices.'); };
  A.ctype = function (i) {
    var t = S.tenants[i], now = t.type || 'Builder', to = now === 'Builder' ? 'Broker' : 'Builder';
    priv('Change ' + t.n + ' to ' + (to === 'Broker' ? 'a broker' : 'a builder'), { intro: to === 'Broker' ? 'Their workspaces show broker screens: shared units from builders, no own projects. Nothing is deleted.' : 'Their workspaces show builder screens: projects, inventory and channel partners. Nothing is deleted.', verb: 'Change to ' + to, log: 'Changed company type of ' + t.n + ' to ' + to }, function () { t.type = to; });
  };

  function P(title, sub, body, o) { return Object.assign({ title: title, sub: sub, body: body }, o || {}); }
  function add(label, act) { return function () { return btn(label, act, null, 'primary', 'plus'); }; }
  var PAGES = {
    'adm-signin': signin,
    'adm-forgot': recover.forgot,
    'adm-reset': recover.reset,
    'adm-account': P('My account', 'Your email, password and sessions', account),
    'adm-overview': P('Overview', 'The platform today, Sunday 13 December', overview),
    'adm-tenants': P('Companies', 'Every customer and their workspaces', tenants),
    'adm-tenant': P(function () { return T().n; }, function () { return T().plan + ' plan, ' + T().people + ' people'; }, tenant, { parent: 'adm-tenants', back: ['adm-tenants', 'Companies'], tabs: [['summary', 'Summary'], ['access', 'Modules and overrides'], ['usage', 'Usage and health'], ['notes', 'Notes']] }),
    'adm-users': P('Users', 'One email can belong to many companies', users),
    'adm-support': P('Support access', 'Grants customers have given', supportView),
    'adm-viewas': P('Read-only view', function () { return S.viewing ? S.viewing.t : 'Nothing open'; }, viewAs, { parent: 'adm-support', back: ['adm-support', 'Support access'], tabs: [['overview', 'Overview'], ['leads', 'Leads'], ['visits', 'Site visits'], ['team', 'People'], ['conn', 'Connectors']] }),
    'adm-usage': P('Usage', 'Every company against its limits', usagePage, { top: function () { return '<label class="visually-hidden" for="adm-usage-per">Month</label>' + sel('usageper', ['This month', 'Last month'], S.usage.per, 'Month') + btn('Export CSV', 'usagecsv', null, null, 'download'); } }),
    'adm-plan': P(function () { var p = S.plans[S.plan]; return p.n + ', version ' + p.v; }, function () { var p = S.plans[S.plan]; return p.st + (p.org ? ', made for ' + p.org : ''); }, planEdit, { parent: 'adm-plans', back: ['adm-plans', 'Plans'], top: function () { var p = S.plans[S.plan]; return p.st === 'Draft' ? btn('Save draft', 'plsave') + btn('Publish', 'plpub', null, 'primary') + (p.n === 'Enterprise' ? btn('Assign', 'passign', S.plan) : '') : p.st === 'Published' ? btn('New version', 'pdup', S.plan, 'primary') : ''; } }),
    'adm-health': P('Customer health', 'Who is doing well and who needs a call', health),
    'adm-requests': P('Support requests', 'Questions from customers', requests),
    'adm-approvals': P('Approvals', 'Two people for sensitive actions', approvals),
    'adm-queues': P('Queues', 'Requests waiting for staff', queues, {}),
    'adm-plans': P('Plans', 'Versioned plans and limits', plans),
    'adm-modules': P('Module catalog', 'What can be sold and switched on', catalog),
    'adm-billing': P('Billing', 'Subscriptions and money', billing, { tabs: [['subs', 'Subscriptions'], ['invoices', 'Invoices'], ['payments', 'Payments'], ['refunds', 'Refunds and credit notes'], ['unapplied', 'Unapplied'], ['remind', 'Reminders']] }),
    'adm-tax': P('Tax and rules', 'What invoices say and what happens when someone does not pay', taxPage),
    'adm-reports': P('Reports', 'Activation, growth, money and ads', reports, { tabs: [['activation', 'Activation'], ['growth', 'Growth'], ['revenue', 'Revenue'], ['recon', 'Reconciliation'], ['ads', 'Ads and conversions']] }),
    'adm-website': P('Website pages', 'velbee.com and ads.velbee.com', website, { top: function () { return btn('New page', 'pagenew', null, 'primary', 'plus'); } }),
    'adm-page': P(function () { return S.pages[S.page].n; }, function () { var p = S.pages[S.page]; return p.u + ', ' + (p.st === 'Published' ? (p.dirty ? 'published, with unpublished changes' : 'published') : p.st === 'Unpublished' ? 'taken down' : 'draft not published'); }, pageEdit, { parent: 'adm-website', back: ['adm-website', 'Website pages'], tabs: [['edit', 'Sections'], ['settings', 'Page settings'], ['versions', 'Versions']], top: function () { return btn('Preview', 'prevthis', null, null, 'eye') + btn('Publish', 'pagepub', null, 'primary'); } }),
    'adm-media': P('Media library', 'Images for the website, and the ones still to add', media, { top: add('Upload image', 'madd') }),
    'adm-shared': P('Header, footer and redirects', 'Shared by every page', sharedPage, { tabs: [['shared', 'Shared content'], ['redirects', 'Redirects']] }),
    'adm-legal': P('Legal', 'Documents, settings and sub-processors', legal, { tabs: [['docs', 'Documents'], ['settings', 'Legal settings'], ['subs', 'Sub-processors']] }),
    'adm-sales': P('Sales pipeline', 'People who want to buy VelBEE', sales, { top: add('New lead', 'leadnew') }),
    'adm-saleslead': P(function () { return S.leads[S.lead].n; }, function () { return S.leads[S.lead].co; }, saleslead, { parent: 'adm-sales', back: ['adm-sales', 'Sales pipeline'] }),
    'adm-demos': P('Demo bookings', 'Booked from the website, the ads page or by staff', demos, { tabs: [['list', 'Appointments'], ['hours', 'Demo hours']], top: function (t) { return t === 'hours' ? '' : btn('Book demo', 'demonew', null, 'primary', 'plus'); } }),
    'adm-announce': P('Announcements', 'Banners and broadcasts to customers', announce, { top: add('New announcement', 'annnew') }),
    'adm-email': P('Email', 'Settings, templates and what was sent', emailPage, { tabs: [['settings', 'Settings'], ['templates', 'Templates'], ['log', 'Log'], ['supp', 'Suppression']] }),
    'adm-push': P('Push notifications', 'Off until you switch them on', pushPage),
    'adm-brand': P('Platform branding', 'VelBEE\'s own colours and logos', brandPage),
    'adm-settings': P('Platform settings', 'Apps, providers and AI', settings, { tabs: [['mobile', 'Mobile app'], ['meta', 'Meta'], ['calendar', 'Calendar'], ['ai', 'AI'], ['chat', 'Chat'], ['domains', 'Custom domains'], ['integrations', 'Integrations']] }),
    'adm-security': P('Security and data', 'Rules for everyone on the platform', security, { tabs: [['policy', 'Sign-in policy'], ['perimeter', 'Perimeter'], ['consent', 'Consent'], ['retention', 'Retention'], ['bin', 'Recycle bin']] }),
    'adm-ops': P('Operations', 'Events, jobs and health', ops, { tabs: [['health', 'Health'], ['events', 'Inbound events'], ['jobs', 'Jobs'], ['tasks', 'Scheduled tasks'], ['alerts', 'Alerts']] }),
    'adm-incidents': P('Incidents', 'What went wrong and the updates', incidents, { top: add('New incident', 'incnew') }),
    'adm-backups': P('Backups', 'Nightly copies and restore drills', backups, { tabs: [['backups', 'Backups'], ['records', 'Records and runtime']] }),
    'adm-control': P('Switches', 'Maintenance, kill switches and flags', control, { tabs: [['main', 'Maintenance and kill switches'], ['flags', 'Feature flags'], ['abuse', 'Abuse controls']] }),
    'adm-staff': P('Staff', 'VelBEE people and what they can do', staff, { tabs: [['list', 'Staff'], ['matrix', 'Permissions'], ['ip', 'Allowed networks']], top: function (t) { return t === 'list' ? btn('Add staff', 'staffnew', null, 'primary', 'plus') : ''; } }),
    'adm-audit': P('Audit log', 'Every staff action with its reason', audit, { top: function () { return btn('Export CSV', 'auditcsv', null, null, 'download'); } })
  };
  A.pagenew = function () { if (lv('web') !== 1) return say('Your role, ' + S.role + ', can only look here.'); popArea = 'web'; form({ title: 'New page', verb: 'Create draft', fields: [{ n: 'n', l: 'Page name', w: true }, { n: 'u', l: 'Address', ph: '/page-name', w: true }], check: function (v) { return !/^\/[a-z0-9-\/]+$/.test(v.u) ? 'Start with a slash and use small letters, such as /features.' : S.pages.some(function (p) { return p.u === v.u; }) ? 'A page already uses that address.' : ''; }, done: function (v) { S.pages.push(mkPage(v.n, v.u, 'Draft', v.n, '', [])); log('Created a page', v.n); openPage(S.pages.length - 1); H.tab['adm-page'] = 'edit'; go('adm-page'); say('Draft created. Add sections.'); } }); };
  /* queues: the money tabs show only to roles that may see money */
  Object.defineProperty(PAGES['adm-queues'], 'tabs', { get: function () { return [['modules', 'Modules'], ['setup', 'Setup help'], ['demo', 'Demo requests']].concat(lv('money') ? [['credits', 'AI credits'], ['enterprise', 'Enterprise']] : [], [['deletion', 'Deletions'], ['privacy', 'Privacy'], ['holds', 'Legal holds']]); } });

  function newLeads() { return S.leads.filter(function (l) { return l.st === 'New'; }).length; }
  function pending() { return S.approvals.filter(function (a) { return a.st === 'Pending'; }).length; }
  function unreadA() { return 3 - Object.keys(S.read).length; }

  H.app({
    pages: PAGES, act: A, keep: S.keep, home: 'adm-overview', out: 'adm-signin', title: 'Platform admin', org: 'VelBEE', badge: 'VB',
    bind: function (path, v) {
      var k = path.split('.'), o = { sec: S.sdraft, pg: S.pgdraft, pl: S.pldraft }[k[0]];
      for (var i = 1; o && i < k.length - 1; i++) o = o[k[i]];
      if (o) o[k[k.length - 1]] = v;
    },
    me: [function () { return me().split(' ').map(function (w) { return w.charAt(0); }).join('') || 'VB'; }, function () { return me(); }, function () { return S.role; }],
    hidden: function (p) { return !allowed(p); },
    groups: [['', [['adm-overview', 'home', 'Overview']]],
      ['Customers', [['adm-tenants', 'building', 'Companies'], ['adm-users', 'users', 'Users'], ['adm-usage', 'grid', 'Usage'], ['adm-health', 'chart', 'Customer health'], ['adm-support', 'eye', 'Support access'], ['adm-requests', 'help', 'Support requests']]],
      ['Waiting', [['adm-approvals', 'checks', 'Approvals', pending], ['adm-queues', 'inbox', 'Queues']]],
      ['Money', [['adm-plans', 'tag', 'Plans'], ['adm-billing', 'rupee', 'Billing'], ['adm-tax', 'file', 'Tax and rules'], ['adm-reports', 'report', 'Reports']]],
      ['Sales', [['adm-sales', 'briefcase', 'Pipeline', newLeads], ['adm-demos', 'calendar', 'Demo bookings']]],
      ['Website', [['adm-website', 'globe', 'Pages'], ['adm-media', 'photo', 'Media'], ['adm-shared', 'grid', 'Header and redirects'], ['adm-legal', 'lock', 'Legal']]],
      ['Messages', [['adm-announce', 'send', 'Announcements'], ['adm-email', 'sms', 'Email'], ['adm-push', 'bell', 'Push']]],
      ['Platform', [['adm-modules', 'grid', 'Module catalog'], ['adm-brand', 'star', 'Branding'], ['adm-settings', 'settings', 'Settings'], ['adm-security', 'shield', 'Security and data']]],
      ['Operations', [['adm-ops', 'bolt', 'Operations'], ['adm-incidents', 'alert', 'Incidents'], ['adm-backups', 'download', 'Backups'], ['adm-control', 'key', 'Switches']]],
      ['Team', [['adm-staff', 'user', 'Staff'], ['adm-audit', 'clock', 'Audit log']]]],
    bar: function () {
      return '<button type="button" class="btn" data-act="search">' + ico('search') + 'Search</button><div class="end"><label class="visually-hidden" for="adm-role">Viewing as</label>' + sel('role', Object.keys(ROLES), S.role, 'Viewing as role') +
        '<button type="button" class="icon-btn" data-act="bell" aria-label="Staff alerts, ' + unreadA() + ' unread">' + ico('bell') + (unreadA() ? '<span class="count count--lime">' + unreadA() + '</span>' : '') + '</button></div>';
    },
    strip: function (p) {
      var out = '';
      if (S.maint) out += banner('red', 'Maintenance mode is on for all customers.', '<a class="btn" href="#adm-control">Switches</a>');
      if (S.viewing && p !== 'adm-viewas') out += banner('amber', 'You are viewing ' + S.viewing.t + ' read only.', '<a class="btn" href="#adm-viewas">Open view</a>');
      if (allowed(p) && !OWN.test(p) && lv(areaHere(p)) === 2 && AREA_OF[p] !== 'audit') out += banner('', 'Your role, ' + S.role + ', can look here but not change.');
      if (p === 'adm-health' || p === 'adm-overview') out += '<div class="row"><span class="muted xs">Prototype: AI state</span>' + sel('aistate', ['On', 'Off', 'Cap reached'], S.ai, 'AI state') + '</div>';
      return out;
    },
    guard: function (p) {
      if (p === 'adm-queues' && !lv('money') && /^(credits|enterprise)$/.test(curTab(p))) H.tab[p] = 'modules';
      if (allowed(p)) return '';
      return card('', state('lock', 'Your role cannot open this', 'The ' + ROLES[S.role] + ' role has no access here. Ask a super admin if you need it.', '<a class="btn" href="#' + (S.role === 'Content' ? 'adm-website' : 'adm-overview') + '">Go back</a>'));
    },
    account: 'adm-account',
    after: function (root, name) {
      if (name === 'adm-account') return;
      $$('.cx-body button, .cx-head button, .cx-body input, .cx-body textarea, .cx-body select', root).forEach(function (el) {
        var act = el.dataset.act || '';
        if (el.dataset.tab || el.type === 'search' || READ.test(act)) return;
        if (lv(ACT_AREA[act] || areaHere(name)) !== 1) el.disabled = true;
      });
    }
  });
  /* in a pop-up opened by someone who can only look, nothing can be changed */
  var dlg = d.getElementById('cx-dlg');
  new MutationObserver(function () {
    var p = location.hash.slice(1);
    if (!/^adm-/.test(p) || OWN.test(p) || $('#adm-q', dlg) || $('[data-act="all"]', dlg)) return;
    if (lv(popArea || areaHere(p)) === 1) return;
    $$('.modal-foot button:not([data-close]):not([data-act="pdf"]), textarea', dlg).forEach(function (el) { el.disabled = true; });
  }).observe(dlg, { childList: true });
  window.addEventListener('hashchange', function () { popArea = null; });
})();
