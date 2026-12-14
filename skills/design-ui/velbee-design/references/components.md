# VelBEE components

Class names from `assets/kit.css`. For full markup, open `assets/components.html` (parts) and `assets/screens.html` (layouts) and copy from there.

## Contents

- Shell and layout
- Buttons
- Form fields
- Navigation
- Tags, counts, people
- Tables
- Cards and charts
- Modals, drawers, menus, feedback
- States
- Inbox parts
- Pipeline parts
- Phone parts
- Icons

## Shell and layout

| Class | What it is |
| --- | --- |
| `.app` | The app shell. Children: `nav.rail` and `.app-main`. |
| `.rail` | Dark icon rail. Links are 40px squares; the current one has `aria-current="page"`. `.rail-logo` on top, `.end` pushes help, settings and the avatar to the bottom. A `.count.count--lime` badge sits on a link. |
| `.rail.rail--side` | The workspace side menu with labels and groups (`.rail-top`, `.rail-ws`, `.rail-grp`, `.rail-text`, `.rail-me`). `.app.is-collapsed` closes it to icons; `#rail-toggle` switches. |
| `.app-main` | The page area on warm paper. |
| `.shellbar` | Top bar on every workspace page: `.shellbar-search` and, in `.end`, New lead and the bell with its count. |
| `.app-bar` | Page header: title block on the left, `.row` of search, icon buttons and the primary button on the right. |
| `.dash` | 12-column card grid. Children take `.s3`, `.s4`, `.s5`, `.s6`, `.s7`, `.s8`, `.s9` and `.r2` (two rows tall). One column under 60rem. |
| `.card` | White surface, 20px radius, 24px padding. `.card--pad0` for tables. `.card--brand` burgundy with light text. `.card--lime` lime with dark text. |
| `.card-head` | Title on the left, a tag, switch or icon button on the right. |
| `.well` | Tinted area with no border. |
| `.grid-2`, `.grid-3`, `.grid-4` | Equal columns that collapse on smaller screens. |
| `.row`, `.stack` | Horizontal and vertical groups. `.row--lg`, `.row--between`, `.row--end`, `.gap-sm`, `.gap-md`, `.gap-lg`. |

```html
<div class="app">
  <nav class="rail" aria-label="Areas">…</nav>
  <div class="app-main">
    <header class="app-bar">
      <div><h3>Leads</h3><p class="muted">412 this month, 9 waiting for a reply</p></div>
      <div class="row"><button type="button" class="btn btn--primary">New lead</button></div>
    </header>
    <!-- cards, tables -->
  </div>
</div>
```

## Buttons

| Class | Use |
| --- | --- |
| `.btn` | Outline button, the default. |
| `.btn.btn--primary` | Burgundy. One per screen or modal. |
| `.btn.btn--lime` | Urgent and live only, such as Answer. |
| `.btn.btn--ghost` | Plain text button, such as Cancel. |
| `.btn.btn--danger` | Red outline: Delete in a menu or toolbar. |
| `.btn.btn--danger-fill` | Red fill: the confirm button in a delete modal only. |
| `.btn--lg` | 44px, for phones and the main modal action. `.btn--block` is full width. |
| `.is-loading` | Adds a spinner; also set `disabled`. |
| `.icon-btn` | Round 36px icon button; `.icon-btn--plain` has no border. Always give `aria-label`. |
| `.btn-group` | Joined buttons for a view switch. |
| `.chip` | Filter chip; `aria-pressed="true"` when on. |

Icons sit before the word. Every `<button>` has an explicit `type`.

## Form fields

```html
<div class="field">
  <label for="phone">Phone</label>
  <input class="input" id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel"
         aria-invalid="true" aria-describedby="phone-e">
  <span class="help help--error" id="phone-e">Enter all 10 digits of the phone number.</span>
</div>
```

| Class | What it is |
| --- | --- |
| `.field` | Label, control, `.help` line (keep the empty `.help` so rows align). |
| `.input`, `.textarea` | 44px controls with one `--color-edge` border. |
| `select.select` | Write a normal select. `kit.js` wraps it in `.dd` and shows `.dd-btn` (the field) and `.dd-list` (the options). The real select stays in the form and gets `change` events. |
| `.dd.dd--date` | Date field: a `.dd-btn` with the date and a calendar icon, and a hidden `.dd-pop` holding `.cal-head` and `.cal`. Set `data-month="2026-12"`. |
| `.input-wrap` | Input with a leading icon and optional `kbd` hint. |
| `.check` | Label wrapping a checkbox or radio. Checked checkbox: burgundy with a white tick. Some-selected (`indeterminate`): a dash. Checked radio: burgundy ring and dot. |
| `.switch` | Label wrapping `<input type="checkbox" role="switch">`. |
| `.form-grid` | Two columns; `.wide` spans both. |
| `.drop` | Dashed file drop area. |
| `.cal` | Month grid date picker. Today has `.today`; the chosen day has `aria-pressed="true"`. |

Errors are a red border plus a sentence that says how to fix it. Disabled inputs are tinted, not faded.

Dropdown behaviour: click or Arrow Down opens; arrows, Home and End move; Enter or Space chooses; Escape or a click outside closes. The chosen option has a soft burgundy row and a tick. The list is placed with `position: fixed`, flips above the field when there is no room below, and works inside modals. In React, build the same look with a headless listbox (Radix Select or React Aria) rather than porting `kit.js`.

```html
<div class="field">
  <label for="proj">Project</label>
  <select class="select" id="proj" name="project"><option>Skyline Towers</option><option>Green Meadows</option></select>
</div>

<div class="field">
  <label for="vd" id="vd-l">Visit date</label>
  <div class="dd dd--date" data-month="2026-12">
    <button type="button" class="dd-btn" id="vd" aria-haspopup="dialog" aria-expanded="false" aria-labelledby="vd-l vd-v"><span id="vd-v">Sat, 19 Dec</span><!-- calendar icon --></button>
    <div class="dd-pop" role="dialog" aria-label="Choose a date" hidden><!-- .cal-head and .cal --></div>
  </div>
</div>
```

Search, number and file inputs, placeholder, text cursor, text selection, autofill and scrollbars are themed in `kit.css` already.

## Navigation

| Class | Use |
| --- | --- |
| `.rail` | Main navigation, in the shell. |
| `.tabs` | Tabs inside a page, underline style. Buttons with `role="tab"` and `aria-selected`. |
| `.seg` | Small switch for a view or period. |
| `.pillnav` | Row of outlined pills for sub-sections. Not for main navigation. |
| `.crumbs` | Breadcrumb. |
| `.pager` | Page numbers; current has `aria-current="page"`. |
| `.steps` | Four-step progress: `.done` burgundy, `.now` lime. |

## Tags, counts, people

| Class | Use |
| --- | --- |
| `.tag` | Grey tag. Colours: `.tag--blue`, `--teal`, `--amber`, `--violet`, `--orange`, `--green`, `--red`. Meanings are in SKILL.md. |
| `.tag--line` | Outlined: neutral facts such as a period or a count. Not for channels. |
| `.src.src--whatsapp` | Provider chip: `<span class="src src--whatsapp"><span class="src-mark">icon</span>WhatsApp</span>`. Names: `whatsapp`, `instagram`, `facebook`, `meta`, `google`, `call`, `sms`, `web`, `walkin`, `broker`, `acres` (99acres), `magicbricks`, `housing`, `nobroker`. Portals use letter marks (99, MB, H, NB). `.src--only` is the mark alone (give `role="img"` and `aria-label`). `.src-mark--lg` is the 44px mark for connector cards. |
| `.tag--lime` | Needs you now. `.tag--brand`: assigned to me. |
| `.count` | Small number badge; `.count--lime` for due or unread. |
| `.avatar` | Initials circle; `.avatar--lime`, `--blue`, `--orange` to tell people apart; `.avatar--lg` 64px. `.avatar-stack` overlaps them. |
| `.person` | Avatar plus name and a muted second line. |
| `.tooltip` | Small dark label. |

## Tables

```html
<div class="card card--pad0">
  <div class="toolbar">… search, filter button, chips, <div class="end">export, primary</div></div>
  <div class="bulk">2 selected … buttons … <button class="btn end">Clear</button></div>
  <div class="table-scroll"><table>
    <thead><tr><th class="sel">checkbox</th><th class="pin">Buyer</th><th>Stage</th><th class="num">Budget</th></tr></thead>
    <tbody><tr class="is-selected"><td class="sel">…</td><td class="pin"><div class="person">…</div></td><td><span class="tag tag--amber">Visit booked</span></td><td class="num">₹1.1 Cr</td></tr></tbody>
  </table></div>
  <div class="table-foot"><span>Showing 26 to 50 of 412 leads</span><nav class="pager">…</nav></div>
</div>
```

- `.num` right-aligns numbers with tabular figures.
- `.pin` keeps the naming column in view when the table scrolls sideways on a phone; `.sel` hides the checkbox column there.
- `.bulk` shows only while rows are selected.
- `.table--plain` is a light table inside a card; `.meter` is a small share bar.

## Cards and charts

| Class | What it is |
| --- | --- |
| `.kpi` | Number card: `.kpi-top` (label and an arrow icon button), `.kpi-val`, `.kpi-foot` (a tag and a few words). The first on a dashboard is `.card--brand`. |
| `.gauge` | Half-circle goal gauge (inline SVG, segmented stroke) with `.gauge-val`. |
| `.bars` | Six-bar chart. Bars are hatched grey; the one that matters is `.bar.now` in burgundy with a lime label. `.bars-x` holds the labels. |
| `.cols` | Three tall blocks for unit status: `.c-grey`, `.c-brand`, `.c-lime`. |
| `.heat` | Day by time grid: levels `.l1` to `.l3` in burgundy tints, `.l4` lime for the best slot. |
| `.targets` | Three tall pills for monthly target; `.now` is tinted. |
| `.key` | Chart legend. |
| `.due` | List of things due now on lime tint. |

A chart argues one point. Only one value per chart is highlighted.

## Modals, drawers, menus, feedback

| Class | Use |
| --- | --- |
| `dialog.modal` | Real modal: `.modal-head` (title and close), `.modal-body`, `.modal-foot` (cancel left of the primary). `.modal--sm` for confirms. Open with `showModal()`; `kit.js` wires `data-open` and `data-close`. |
| `.drawer` | Side panel that shows a record without leaving the list. Same head, body, foot. |
| `.menu` | Row actions menu. Delete is last, after a rule, with `.danger`. |
| `.popover` | Small panel for filters. |
| `.palette` | Quick search (Ctrl K). |
| `.toast` | Dark message at the bottom right with one action such as Undo. `.toast--error` is red. |
| `.alert` | In-page message: default blue, `.alert--green`, `.alert--amber`, `.alert--red`. |
| `.sheet` | Phone bottom sheet, used instead of a modal. |

A delete confirm names what will be removed and says it cannot be undone. Its buttons are "Keep lead" and "Delete lead", not Yes and No.

## States

| Class | Use |
| --- | --- |
| `.state` | Empty state: icon, short title, one sentence, one button. `.state--error` for a failed load with "Try again". |
| `.skel` | Loading placeholder lines. |
| `.progress` | Progress bar for imports. |

## Inbox parts

`.inbox` (five columns: rail, folders, list, thread, profile), `.pane`, `.pane-head`, `.folders`, `.list-tools`, `.convo` (current has `aria-current="true"`), `.thread`, `.bubble` and `.bubble--out`, `.event`, `.callcard` (lime: a buyer is calling, with the one primary Answer button), `.draft` (dashed: suggested reply, not sent), `.composer`, `.profile`, `.facts`, `.ticks`, `.timeline`.

## Pipeline parts

`.board` (five columns), `.col` with `.col--blue`, `--amber`, `--violet`, `--orange` for the stage colour on the column top, `.col--booked` (burgundy column with a lime top), `.col-head`, `.deal` (name, amount, one line, a tag and the owner avatar).

## Phone parts (not in use: the mobile app comes later)

`.phone` and `.phone-screen` (kit frame only), `.phone-top`, `.phone-body`, `.visit` (time, buyer, actions), `.tabbar` with a round `.fab` in the middle, `.sheet`.

## Parts added after approval

All rendered on `assets/components.html`; copy markup from there.

| Class | What it is |
| --- | --- |
| `.input-group` + `.addon` | Field with a fixed start (+91, ₹) or an end button (Show, Copy). |
| `.tokens` + `.chip.chip--x` | Labels input. A removable chip is one 32px button. Also used for filters in use. |
| `.slots` | Grid of time-slot chips; a taken slot is `disabled`. |
| `.range`, `.stepper` | Budget slider; plus and minus number. |
| `.check.pick` | Choice card with a radio. |
| `.dd-list.dd-list--inline` | Search-and-pick list of people. |
| `.side` | Wide dark menu with labels, for phones and first use. |
| `.subnav` | Settings side list. `details.acc` is the accordion. `.banner` is a page strip. |
| `.feed` + `.feed-ico--green/amber/blue/red/lime` | Activity history. |
| `.rows` + `.tile` + `.grow` | Any list of rows: files, notifications, checklist, ranking (`.rank-no`). `.is-new` marks unread. |
| `.funnel`, `.chart-svg` (`.chart-line`, `.chart-area`, `.chart-dot`), `.donut`, `.score` | Funnel, trend line, donut, lead score ring. |
| `.units` > `.floor` > `.unit` (`--hold`, `--booked`, `--sold`) | Tower grid, one button per unit. Chosen unit has `aria-pressed="true"`. Wrap in `.x-scroll`. |
| `.prop`, `.photo` | Project card and a photo slot. |
| `.week` + `.ev` (`--green`, `--blue`, `--red`, `--lime`) | Week of site visits; place events with `grid-column` and `grid-row`. |
| `.callbar`, `.player` | Live call bar; call recording player. |
| `.wa` + `.var` | WhatsApp template preview with filled-in words and delivery status. |
| `.flow` > `.node` (`.node--when`) | Automation rule: when, then steps. |
| `table.matrix`, `tfoot`, `tr.detail` | Roles table, totals row, expanded row. |
| `.conn` | Connector card: large provider mark, status tag, one button. Status words: Connected, Ready to connect, Needs attention. |
| `.auth`, `.auth-side`, `.auth-form` | Sign in: email and password only. |
| `.split`, `.split--left`, `.split--3` | Page layouts: main plus side, side list plus main, three columns. |
| `.proto`, `.view` | Full-window shell used by the prototype. |

## Icons

The kit pages draw icons from an inline SVG sprite: `<svg class="ico" aria-hidden="true"><use href="#i-phone"/></svg>`. `.ico--lg` is 22px. In the product use Tabler Icons at stroke 1.75 with the same names where possible (home, inbox, users, chart-pie, building, calendar, phone, search, bell, settings, plus, x, check, filter, arrows-sort, download, upload, paperclip, send, trash, pencil, eye, map-pin, clock, star, tag, bolt, alert-triangle, info-circle, user, message-circle, arrow-up-right, copy, currency-rupee, menu-2, help).
