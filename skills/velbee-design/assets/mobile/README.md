# VelBEE mobile app design

Design and clickable prototype of the staff app (builder and broker teams). Not the Flutter build.
`s-kit.js` is the Components and Pop-ups pages. `node mobile/contact.mjs --out DIR [dark]` makes picture sheets of every screen.
Build: `python mobile/build.py` then open `mobile/dist/index.html`. Check: `node mobile/check.mjs [s-file.js]`.
Workspace content to copy: `node mobile/wsdump.mjs leads lead contacts`.

Files: `m.css` (look), `m.js` (framework), `data.js` (shared sample data), `s-*.js` (screens, one file per area).

## Writing screens

Each `s-*.js` is wrapped in `(function () { var D = M.data; ... })();`.

```js
M.screen('leads', {
  group: 'Sell',              // heading in the screen index
  name: 'Leads',              // index label when title is a function
  title: 'Leads',             // string or function(ctx); ctx.arg is the part after "#lead/"
  sub: '412 leads',           // optional small line under the title
  kind: 'tab',                // 'tab' (menu button), 'page' (back button, default), 'full' (back, no bottom tabs), 'auth' (no bars)
  tab: 'leads',               // bottom tab to light: today, leads, calendar, inbox, more
  ws: ['leads'],              // Workspace screen ids this covers (required, for the coverage check; [] for phone-only screens)
  actions: [{ icon: 'filter', label: 'Filter leads', sheet: 'leadfilter' }],   // max 2 top bar buttons
  body: function (ctx) { return M.search('Search leads') + M.chips(['All', 'Hot']) + M.list(D.leads.map(function (l) {
    return M.row({ av: l.name, title: l.name, sub: l.about, tags: M.tag(l.stage), filter: l.heat, go: 'lead/' + encodeURIComponent(l.name) }); })); },
  footer: null,               // optional html of 1 or 2 buttons fixed above the tabs (forms, detail actions)
  compose: null,              // optional html of a message bar (threads)
  fab: { label: 'Add lead', icon: 'plus', sheet: 'newlead' },
  empty: ['No leads yet', 'Add your first lead or connect a source.', 'Add lead', { sheet: 'newlead' }]
});

M.sheet('newlead', function (arg) { return { title: 'New lead', ok: 'Add lead', done: 'Lead added',
  body: M.form(M.field('Name', { req: true }) + M.field('Project', { type: 'select', options: ['Skyline Towers'] })) }; });
M.menu('leadmore', function (arg) { return { title: arg, items: [{ icon: 'edit', label: 'Edit', sheet: 'newlead' },
  { icon: 'trash', label: 'Delete', danger: true, confirm: 'Delete this lead?|You can restore it from the recycle bin for 30 days.|Delete lead|Lead moved to the recycle bin|leads' }] }; });
M.act('donetask', function (el) { el.classList.add('is-done'); M.toast('Marked done'); });
```

Every clickable thing takes one of: `go` (screen), `sheet`, `menu`, `act`, `toast` (only a message), `confirm`
(`'Title|Body|Button|Toast|goTo'`), plus `arg`. Never leave a button that does nothing.

Helpers (see m.js): `ico tag av src tile row list card head link btn btns quick kpis facts chips search tabs banner
ai toggle check progress bars time bubbles hero field form show confirm actions toast go back paint`.
Extra classes in m.css: `.m-units/.m-unit(--hold|--booked|--sold)` unit grid, `.m-photo`, `.m-camera`, `.m-logo`, `.m-muted`.

Icons: home inbox users chart building calendar phone search bell settings plus x check chevron-down chevron-right
chevron-left dots filter sort download upload clip send trash edit eye pin clock star tag bolt alert info user chat
arrow-ur copy rupee menu help key whatsapp instagram facebook google globe sms walk briefcase checks play minus mic
lock refresh shield photo logout report grid file camera qr finger wifi-off navigate share signal battery.

## Rules (same as the Workspace, skill velbee-design)

- Tokens and kit classes only. No raw colours, no new fonts, no emoji, no gradients, no native select or date input.
- One burgundy primary button per screen or sheet. Lime rarely. Status colours as in the Workspace (`M.tag` knows them).
- Plain short English. Buttons are verbs. Errors say what to do next.
- A phone screen is not a shrunk table: lists of rows, a few key facts, details one tap deeper, actions in sheets.
- Every screen must work with AI off; AI text sits in `M.ai(...)` and is never sent by itself.
- Say "ready to connect" for connectors. Email and password only: no OTP, no 2-step. No commission calculations.
  No email mailbox. Fingerprint only unlocks an already signed-in app.
- Sample data comes from `M.data` and must agree with the Workspace (412 leads, 4 bookings, Rs 5.1 Cr, 131 of 412 units).
