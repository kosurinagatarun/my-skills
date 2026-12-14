/* Stock, bookings, partners, broker views, dashboard and reports. Same records and figures as the Workspace. */
(function () {
  var D = M.data, esc = M.esc, enc = encodeURIComponent, row = M.row, list = M.list, btn = M.btn, btns = M.btns, tag = M.tag, field = M.field, form = M.form;

  /* ---------- small helpers ---------- */
  var STACK = '<div style="display:grid;grid-template-columns:minmax(0,1fr);gap:var(--space-xs)">';
  function card(title, body, opt) { return M.card(title, STACK + body + '</div>', opt); }
  function trio(items) { return M.kpis(items).replace('class="m-kpis"', 'class="m-kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))"'); }
  function regtag(s) { return tag(s, s === 'Accepted' ? 'green' : s === 'Waiting' ? 'amber' : 'red'); }
  function paint() { M.paint(); }
  function rs(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  function money(l) { return l >= 100 ? '₹' + (l / 100).toFixed(2).replace(/\.?0+$/, '') + ' Cr' : '₹' + +l.toFixed(2) + ' L'; }
  function names(o) { return o.map(function (x) { return x.name; }); }
  var PROJ = names(D.projects), BUYERS = ['Priya Sharma', 'Arjun Reddy', 'Meera Rao', 'Sana Joshi', 'Rahul Verma', 'Neha Kapoor', 'Amit Mehta', 'Suresh K.'];
  function nav(items, on) { return '<div class="m-chips">' + items.map(function (i) { return '<button type="button" class="chip" data-go="' + i[1] + '" aria-pressed="' + (i[1] === on) + '">' + esc(i[0]) + '</button>'; }).join('') + '</div>'; }
  function pills(key, opts, on) { return '<div class="m-chips">' + opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<button type="button" class="chip" data-act="stock_set" data-arg="' + esc(key + '|' + v) + '" aria-pressed="' + (v === on) + '">' + esc(l) + '</button>'; }).join('') + '</div>'; }
  var S = { proj: 'Skyline Towers', tower: 'Tower A', ust: 'All', deal: 'All', period: 'This month', lproj: 'All projects', ltower: 'All towers', ltype: 'All types', lst: 'All statuses', ldeal: 'Sale and rent', bproj: 'All projects', hide: false, sc: 'Skyline Towers', builder: 'All', mbuyer: 'Arjun Reddy', msel: {}, mtip: false, pproj: 'Skyline Towers', docproj: 'Skyline Towers', nproj: 'Skyline Towers', lsproj: 'Skyline Towers', dis: false, nb: 1, nbv: {}, ask: '', asked: '', week: false, slow: true };
  M.act('stock_set', function (el) { var p = el.dataset.arg.split('|'); S[p[0]] = p[1]; paint(); });
  /* keep the chosen tab when a screen repaints */
  var TAB = {};
  document.addEventListener('click', function (e) { var t = e.target.closest('.m-view [data-tab]'); if (t) TAB[location.hash] = t.dataset.tab; }, true);
  function keep(box) { var i = TAB[location.hash]; if (i && i !== '0') { var b = box.querySelector('[data-tab="' + i + '"]'); if (b) b.click(); } }
  function toastSheet(title, body, ok, done, then, onOk) { return { title: title, body: body, ok: ok, done: done, then: then, onOk: onOk }; }
  function copy(label, what) { return btn(label, { icon: 'copy', toast: what || 'Copied' }); }
  function stack(parts) {
    var total = parts.reduce(function (a, p) { return a + p[1]; }, 0) || 1;
    return '<div role="img" aria-label="' + esc(parts.map(function (p) { return p[0] + ' ' + p[1]; }).join(', ')) + '" style="display:flex;gap:2px;height:12px;border-radius:var(--radius-pill);overflow:hidden">' + parts.map(function (p) { return p[1] ? '<i style="display:block;width:' + p[1] / total * 100 + '%;background:var(' + p[2] + ')"></i>' : ''; }).join('') + '</div>';
  }
  /* own bar chart: M.bars draws zero-height bars in Chrome */
  function bars(vals, labels, label) {
    var max = Math.max.apply(null, vals) || 1;
    return '<div role="img" aria-label="' + esc(label) + '" style="display:flex;gap:var(--space-xs);height:130px">' + vals.map(function (v, i) { return '<div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:var(--space-2xs);font-size:var(--text-2xs);color:var(--color-muted)"><span>' + v + '</span><i style="display:block;width:100%;height:' + Math.round(v / max * 90) + 'px;border-radius:var(--radius-sm) var(--radius-sm) 0 0;background:var(' + (i === vals.length - 1 ? '--color-brand-700' : '--color-brand-200') + ')"></i><span style="white-space:nowrap;height:14px">' + labels[i] + '</span></div>'; }).join('') + '</div>';
  }
  function legend(parts) { return '<div style="display:flex;flex-wrap:wrap;gap:var(--space-xs) var(--space-sm);margin-top:var(--space-xs)">' + parts.map(function (p) { return '<span class="m-muted" style="display:inline-flex;align-items:center;gap:var(--space-2xs)"><i style="width:10px;height:10px;border-radius:3px;background:var(' + p[2] + ')"></i>' + esc(p[0]) + (p[1] !== '' ? ' <b style="color:var(--color-ink)">' + p[1] + '</b>' : '') + '</span>'; }).join('') + '</div>'; }
  function meter(label, value, pct, sub, o) {
    return row({ title: label, sub: sub, end: '<b>' + esc(value) + '</b>', tags: '<span style="display:block;width:220px">' + M.progress(pct, label + ' ' + value) + '</span>', go: o && o.go, sheet: o && o.sheet, arg: o && o.arg });
  }
  function lines(items) {
    return '<dl style="margin:0;display:grid;gap:var(--space-xs);font-size:var(--text-sm)">' + items.map(function (i) { return '<div style="display:flex;justify-content:space-between;gap:var(--space-sm)' + (i[3] ? ';border-top:var(--rule-hair) solid var(--color-rule);padding-top:var(--space-xs);font-weight:600;font-size:var(--text-md)' : '') + '"><dt>' + esc(i[0]) + (i[2] ? '<br><span class="m-muted">' + esc(i[2]) + '</span>' : '') + '</dt><dd style="margin:0;white-space:nowrap;font-variant-numeric:tabular-nums">' + esc(i[1]) + '</dd></div>'; }).join('') + '</dl>';
  }
  function plan(label) {
    var r = function (t, area) { return '<span style="grid-area:' + area + ';display:grid;place-content:center;border:2px solid var(--color-edge);border-radius:4px;font-size:var(--text-xs);color:var(--color-muted)">' + t + '</span>'; };
    return '<div role="img" aria-label="' + esc(label) + ' drawing" style="display:grid;grid-template-columns:2fr 1fr 1.4fr;grid-template-rows:72px 72px;grid-template-areas:\'l k b\' \'l t c\';gap:3px;padding:var(--space-xs);background:var(--color-paper-2);border-radius:var(--radius-input)">' + r('Living', 'l') + r('Kitchen', 'k') + r('Bedroom', 'b') + r('Bath', 't') + r('Bedroom', 'c') + '</div><p class="m-muted">' + esc(label) + ', drawing</p>';
  }
  var ART = '<svg class="m-art" viewBox="0 0 120 80" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle class="a-sun" cx="96" cy="20" r="9"/><path class="a-back" d="M8 80V38h24v42zM84 80V44h28v36z"/><path class="a-main" d="M36 80V14h22v66zM58 80V28h24v52z"/><path class="a-win" d="M40 20h5v6h-5zM49 20h5v6h-5zM40 32h5v6h-5zM49 32h5v6h-5zM40 44h5v6h-5zM49 44h5v6h-5zM40 56h5v6h-5zM49 56h5v6h-5zM62 34h6v6h-6zM72 34h6v6h-6zM62 46h6v6h-6zM72 46h6v6h-6zM62 58h6v6h-6zM72 58h6v6h-6z"/><path class="a-ground" d="M-300 76h720v4h-720z"/></svg>';
  function photos(list_) { return '<div style="display:flex;gap:var(--space-xs);overflow:hidden">' + list_.map(function (p) { return '<div style="flex:1;min-width:0"><div class="m-photo" style="height:84px">' + ART + '</div><p class="m-muted" style="font-size:var(--text-xs)">' + esc(p) + '</p></div>'; }).join('') + '</div>'; }

  /* ---------- units, built the same way as the Workspace grid ---------- */
  var ST = { a: ['Available', 'green'], h: ['On hold', 'amber'], r: ['Reserved', 'violet'], b: ['Booked', 'blue'], s: ['Sold', 'grey'], t: ['Rented', 'teal'], x: ['Blocked', 'red'] };
  function utag(u) { return tag(ST[u.st][0], ST[u.st][1] === 'grey' ? '' : ST[u.st][1]); }
  var units = [], byId = {};
  function add(o) {
    var u = Object.assign({ project: 'Skyline Towers', tower: 'Tower A', kind: 'Flat', floor: 1, beds: 3, carpet: 1155, built: 1650, listing: 'sale', price: 105, rent: 0, facing: 'East', st: 'a', buyer: '' }, o);
    if (byId[u.id]) return Object.assign(byId[u.id], o);
    units.push(u); byId[u.id] = u; return u;
  }
  [[14, 'hbbhbasa'], [13, 'bbaashab'], [12, 'asbaabbh'], [11, 'rsbabsab'], [10, 'babbasba'], [9, 'bbxbabbt']].forEach(function (f) {
    f[1].split('').forEach(function (st, i) { var col = i + 1, two = col === 2 || col === 7; add({ id: 'A-' + (f[0] * 100 + col), floor: f[0], st: st, beds: two ? 2 : 3, built: two ? 1180 : 1650, carpet: two ? 830 : 1155, price: Math.round((two ? 76 : 100) + (f[0] - 9) * 1.75), facing: col % 2 ? 'East' : 'West' }); });
  });
  [['A-1204', { price: 105, facing: 'East' }], ['A-1401', { price: 109, buyer: 'Priya Sharma' }], ['A-1403', { price: 109, buyer: 'Meera Rao' }], ['A-1102', { price: 76, buyer: 'Lakshmi S.', facing: 'West' }], ['A-1208', { buyer: 'Sana Joshi' }], ['A-1404', { buyer: 'Arjun Reddy' }], ['A-1306', { buyer: 'Rahul Verma' }], ['A-1101', { buyer: 'Company allotment' }], ['A-908', { listing: 'rent', price: 0, rent: 32000, buyer: 'Tenant, till Nov 2027' }], ['A-1008', { listing: 'rent', price: 0, rent: 34000 }], ['A-903', { buyer: 'Kept as the sample flat' }]].forEach(function (x) { Object.assign(byId[x[0]], x[1]); });
  [['B-0902', 9, 3, 1620, 102, 'North', 'a'], ['B-1101', 11, 3, 1650, 104, 'East', 'a'], ['B-1504', 15, 4, 2240, 162, 'East', 'a'], ['B-0601', 6, 2, 1180, 72, 'West', 'b']].forEach(function (x) { add({ id: x[0], tower: 'Tower B', floor: x[1], beds: x[2], built: x[3], carpet: Math.round(x[3] * 0.7), price: x[4], facing: x[5], st: x[6], buyer: x[0] === 'B-0601' ? 'Sana Joshi' : '' }); });
  add({ id: 'B-1204', project: 'Green Meadows', tower: 'Tower B', floor: 12, price: 105, st: 'b', buyer: 'Vikram Singh' });
  'aasaabhsaaabsaaahsbaaaab'.split('').forEach(function (st, i) {
    var id = 'Villa ' + (i + 1), big = i % 3 === 1;
    add({ id: id, project: 'Green Meadows', tower: 'No tower', kind: 'Villa', floor: 0, beds: big ? 4 : 3, built: big ? 3200 : 2600, carpet: big ? 2400 : 1950, price: big ? 240 : 185, facing: i % 2 ? 'West' : 'East', st: st, buyer: st === 'h' ? 'Rahul Verma' : st === 'a' ? '' : 'Booked buyer' });
  });
  Object.assign(byId['Villa 14'], { beds: 4, built: 3200, carpet: 2400, price: 240, st: 'r', buyer: 'Anita Desai' });
  Object.assign(byId['Villa 22'], { st: 'b', buyer: 'Divya Patel' });
  Object.assign(byId['Villa 9'], { st: 'a', buyer: '' });
  ['aaaaaa', 'aaaaha', 'aaaaaa', 'abaaaa', 'aaaaaa', 'aaaasa', 'abaaha'].forEach(function (r, i) {
    var fl = 7 - i;
    r.split('').forEach(function (st, k) { var two = k < 3; add({ id: 'L-' + fl + '0' + (k + 1), project: 'Lake Vista', tower: 'Tower 1', floor: fl, beds: two ? 2 : 3, built: two ? 1150 : 1420, carpet: two ? 810 : 990, price: fl === 3 && k === 1 ? 68 : Math.round((two ? 68 : 90) + (fl - 3)), facing: k % 2 ? 'West' : 'East', st: st, buyer: st === 'h' ? 'Neha Kapoor' : st === 'a' ? '' : 'Booked buyer' }); });
  });
  Object.assign(byId['L-705'], { st: 'r', price: 72, buyer: 'Suresh K.' });
  function unit(id) { return byId[id] || byId['A-1204']; }
  function uprice(u) { return S.hide ? 'Hidden' : u.listing === 'rent' ? rs(u.rent) + ' a month' : money(u.price); }
  function ukind(u) { return u.kind + ', ' + u.beds + ' BHK'; }
  function uwhere(u) { return u.project + (u.tower !== 'No tower' ? ', ' + u.tower : '') + (u.floor ? ', floor ' + u.floor : ''); }
  function ubtn(u) {
    var extra = { r: 'background:var(--st-violet-bg);color:var(--st-violet-fg)', x: 'background:var(--st-red-bg);color:var(--st-red-fg)', t: 'background:var(--st-teal-bg);color:var(--st-teal-fg)' }[u.st];
    var cls = { h: ' m-unit--hold', b: ' m-unit--booked', s: ' m-unit--sold' }[u.st] || '';
    return '<button type="button" class="m-unit' + cls + '"' + (extra ? ' style="' + extra + '"' : '') + ' data-sheet="stock_unit" data-arg="' + esc(u.id) + '" aria-label="Unit ' + esc(u.id) + ', ' + ST[u.st][0] + '">' + esc(u.id.replace('Villa ', 'V ').replace(/^[AL]-/, '')) + '<small>' + ST[u.st][0] + '</small></button>';
  }

  /* ---------- bookings ---------- */
  var BK = [
    ['BK-0010', 'Vikram Singh', 'B-1204', 'Green Meadows', '12 Dec 2026', 105, 5, '₹16 L on 27 Dec', 'Booked', 'Part paid', 'Ravi Kumar'],
    ['BK-0009', 'Anita Desai', 'Villa 14', 'Green Meadows', '13 Dec 2026', 224, 0, '₹44.8 L on 28 Dec', 'Reserved', 'Not paid', 'Sneha N.', true],
    ['BK-0008', 'Suresh K.', 'L-705', 'Lake Vista', '12 Dec 2026', 72, 1, '₹14.4 L on 27 Dec', 'Reserved', 'Part paid', 'Sneha N.', true],
    ['BK-0007', 'Meera Rao', 'A-1403', 'Skyline Towers', '12 Dec 2026', 109, 2, '₹21.8 L on 27 Dec', 'Booked', 'Part paid', 'Ravi Kumar'],
    ['BK-0006', 'Sana Joshi', 'B-0601', 'Skyline Towers', '28 Nov 2026', 72, 14.4, '₹21.6 L in March 2027', 'Booked', 'Part paid', 'Ravi Kumar'],
    ['BK-0005', 'Vikram Nair', 'A-903', 'Skyline Towers', '14 Nov 2026', 101, 20.2, '₹10.1 L was due 5 Dec', 'Reserved', 'Payment overdue', 'Sneha N.'],
    ['BK-0004', 'Divya Patel', 'Villa 22', 'Green Meadows', '2 Nov 2026', 210, 105, '₹42 L in January 2027', 'Booked', 'Part paid', 'Sanjay Rao'],
    ['BK-0003', 'Imran Khan', 'B-1203', 'Skyline Towers', '19 Oct 2026', 106, 31.8, '₹10.6 L was due 9 Dec', 'Booked', 'Payment overdue', 'Sneha N.'],
    ['BK-0002', 'Anand Rao', 'A-1005', 'Skyline Towers', '2 Sep 2026', 99, 0, 'Nothing due', 'Negotiation', 'Not paid', 'Sanjay Rao'],
    ['BK-0001', 'Lakshmi S.', 'A-1102', 'Skyline Towers', '6 Jul 2026', 76, 76, 'Nothing due', 'Completed', 'Paid in full', 'Ravi Kumar']
  ].map(function (b) { return { no: b[0], buyer: b[1], unit: b[2], project: b[3], date: b[4], value: b[5], paid: b[6], next: b[7], status: b[8], pay: b[9], owner: b[10], wait: !!b[11] }; });
  function bk(no) { return BK.filter(function (b) { return b.no === no; })[0] || BK[3]; }
  function bval(l) { return S.hide ? 'Hidden' : rs(l * 100000); }
  var PAYTONE = { 'Part paid': 'blue', 'Not paid': '', 'Payment overdue': 'red', 'Paid in full': 'green' };
  var STATUSTONE = { Negotiation: 'orange', Reserved: 'violet', Booked: 'green', Completed: 'green', Cancelled: 'red' };

  /* ---------- shared sheets ---------- */
  M.sheet('stock_call', function (who) {
    var p = who === 'Vikram Shetty' ? '+91 98490 55528' : D.lead(who).phone;
    return toastSheet('Call ' + who, M.facts([['Phone', p]]) + '<p class="m-muted">The call opens in your phone app. Save the outcome on the lead after you hang up.</p>', 'Copy number', 'Number copied');
  });
  M.sheet('stock_whats', function (who) {
    return toastSheet('WhatsApp ' + who, form(field('Message', { type: 'area', value: 'Hello ' + who.split(' ')[0] + ', ', req: true })) + '<p class="m-muted">It opens in WhatsApp. You press send there.</p>', 'Open WhatsApp', 'Opening WhatsApp');
  });
  M.sheet('stock_send', function (arg) {
    var p = arg.split('|');
    return toastSheet('Send ' + p[0] + ' on WhatsApp', form(field('To', { type: 'select', value: p[1] || 'Priya Sharma', options: BUYERS }) + field('Message', { type: 'area', value: 'Here is your ' + p[0] + '. Tell me if you have a question.' })), 'Send', 'Ready to send from WhatsApp');
  });
  M.sheet('stock_export', function (arg) {
    var p = arg.split('|');
    return toastSheet('Export ' + p[0], '<p>' + esc(p[1]) + '</p><p class="m-muted">A CSV file, which opens in Excel and Google Sheets. Every export is noted in the audit log.</p>', 'Download file', 'File saved to your downloads. It holds sample data.');
  });
  M.sheet('stock_share', function (proj) {
    proj = proj || 'Skyline Towers';
    return toastSheet('Share price list', '<p>' + esc(proj) + ', in use since 1 December 2026.</p><p class="m-muted">Anyone with the link sees prices and availability. No buyer names.</p>' + btns([copy('Copy link', 'The price list link was copied'), btn('Send on WhatsApp', { icon: 'whatsapp', sheet: 'stock_send', arg: 'price list|Priya Sharma' })]), 'Done', '');
  });

  /* ---------- dashboard ---------- */
  var PERIODS = ['This month', 'Last month', 'This quarter', 'Last 7 days'];
  var PF = { 'This month': 1, 'Last month': 0.86, 'This quarter': 2.7, 'Last 7 days': 0.27 };
  var BOOKV = { 'This month': ['₹5.1 Cr', '4 units'], 'Last month': ['₹4.2 Cr', '3 units'], 'This quarter': ['₹14.1 Cr', '11 units'], 'Last 7 days': ['₹1.38 Cr', '1 unit'] };
  var DAYS = { 'This month': [22, 31, 28, 40, 35, 18, 26, 44, 39, 52, 47, 30, 58], 'Last month': [30, 26, 33, 21, 38, 29, 41, 34, 27, 36, 31, 24, 28], 'This quarter': [20, 24, 23, 29, 27, 33, 31, 36, 34, 40, 38, 45, 49], 'Last 7 days': [44, 39, 52, 47, 30, 58, 41] };
  M.sheet('stock_period', function () {
    return { title: 'Period', ok: 'Show', body: form(field('Period', { type: 'select', value: S.period, options: PERIODS })), onOk: function (v) { S.period = v.Period; paint(); M.toast('Showing ' + S.period.toLowerCase()); } };
  });
  M.menu('stock_dashmore', function () { return { title: 'Dashboard views', items: [{ icon: 'building', label: 'Projects view', go: 'builder' }, { icon: 'star', label: 'Briefing', go: 'briefing' }, { icon: 'checks', label: 'Sales control', go: 'salescontrol' }, { icon: 'check', label: 'Get started', go: 'start' }, { icon: 'briefcase', label: 'Broker view', go: 'broker' }, { icon: 'report', label: 'Reports', go: 'reports' }] }; });
  var DASHNAV = [['Overview', 'dashboard'], ['Projects view', 'builder'], ['Briefing', 'briefing'], ['Sales control', 'salescontrol'], ['Get started', 'start']];
  function area(vals, label) {
    var w = 320, max = Math.max.apply(null, vals), step = w / (vals.length - 1), pts = vals.map(function (v, i) { return Math.round(i * step) + ' ' + Math.round(96 - v / max * 84); }).join('L');
    return '<svg viewBox="0 0 320 100" preserveAspectRatio="none" role="img" aria-label="' + esc(label) + '" style="width:100%;height:110px;display:block;color:var(--m-accent-text)"><path d="M' + pts + 'V100H0z" style="fill:var(--color-brand-100)"/><path d="M' + pts + '" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
  }
  function heat() {
    var rows = [['Morning', '1021032'.split('')], ['Noon', '0102123'.split('')], ['Evening', '3234231'.split('').map(function (v, i) { return i === 3 ? 4 : v; })]];
    var bg = ['var(--color-paper-2)', 'var(--color-brand-100)', 'var(--color-brand-200)', 'var(--color-brand-500)', 'var(--color-brand-700)'];
    return '<div role="img" aria-label="Calls answered by day and time, Thursday evening is best" style="display:grid;grid-template-columns:60px repeat(7,minmax(0,1fr));gap:3px;font-size:var(--text-2xs);color:var(--color-muted);align-items:center"><span></span>' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (d) { return '<span style="text-align:center">' + d + '</span>'; }).join('') +
      rows.map(function (r) { return '<span>' + r[0] + '</span>' + r[1].map(function (v) { return '<i style="height:26px;border-radius:5px;background:' + bg[v] + '"></i>'; }).join(''); }).join('') + '</div><p class="m-muted">Thursday evening is answered most.</p>';
  }
  var AGENTS = [['Ravi Kumar', 118, 96, 31, 2, 1, 'Sales head'], ['Sneha N.', 126, 89, 27, 2, 4, 'Sales'], ['Sanjay Rao', 104, 61, 22, 0, 2, 'Sales'], ['Priya M.', 55, 22, 16, 0, 1, 'Sales']];
  M.sheet('stock_agent', function (n) {
    var a = AGENTS.filter(function (x) { return x[0] === n; })[0] || AGENTS[0];
    return { title: a[0], ok: 'Open their leads', then: 'leads', body: '<p class="m-muted">' + a[6] + '</p>' + M.facts([['Leads', a[1]], ['Contacted', a[2]], ['Visits', a[3]], ['Booked', a[4]], ['Late tasks', a[5]]]) };
  });
  M.sheet('stock_confirmvisit', function (who) { return toastSheet('Confirm ' + who.split(' ')[0] + '’s visit', '<p>Today, 5:15 pm at Green Meadows, with Sneha N.</p>' + form(field('Message', { type: 'area', value: 'Hello Rahul, see you today at 5:15 pm at Green Meadows.' })), 'Send confirmation', 'Confirmation ready to send from WhatsApp'); });
  M.screen('dashboard', {
    group: 'Home and reports', title: 'Dashboard', sub: function () { return D.today; }, kind: 'page', tab: 'today', ws: ['dashboard'],
    actions: [{ icon: 'calendar', label: 'Choose period', sheet: 'stock_period' }, { icon: 'dots', label: 'More views', menu: 'stock_dashmore' }],
    body: function () {
      var k = PF[S.period], n = function (v) { return Math.round(v * k); }, total = n(412), un = S.period === 'This month' ? 9 : n(12), days = DAYS[S.period];
      var avg = Math.round(days.reduce(function (a, b) { return a + b; }, 0) / days.length);
      return nav(DASHNAV, 'dashboard') + '<p class="m-muted">Good morning, Ravi. ' + S.period + '.</p>' +
        M.kpis([['Bookings', BOOKV[S.period][0], BOOKV[S.period][1], { go: 'bookings' }], ['Total leads', total, n(31) + ' new, ' + un + ' unassigned', { go: 'leads' }], ['Visits done', n(96), n(128) + ' scheduled, ' + n(14) + ' did not come', { go: 'visits' }], ['Overdue tasks', S.period === 'Last month' ? 11 : 8, '3 escalated to the team leader', { go: 'tasks' }]]) +
        card('Leads per day', '<p class="m-muted">' + avg + ' a day on average. Highest ' + Math.max.apply(null, days) + '.</p>' + area(days, 'Leads per day, ' + S.period)) +
        M.head('Due now') + list([
          row({ av: 'Priya Sharma', title: 'Call Priya Sharma', sub: 'Asked for a call 2 min ago', end: btn('Call', { sheet: 'stock_call', arg: 'Priya Sharma' }) }),
          row({ av: 'Rahul Verma', title: 'Confirm Rahul’s visit', sub: 'Today, 5:15 pm', end: btn('Confirm', { sheet: 'stock_confirmvisit', arg: 'Rahul Verma' }) }),
          row({ av: 'Arjun Reddy', title: 'Send Arjun the price', sub: 'Promised yesterday', end: btn('Send', { sheet: 'stock_send', arg: 'price list|Arjun Reddy' }) })]) +
        M.head('Agent performance', ['4 active agents', { go: 'team' }]) +
        list(AGENTS.map(function (a) { return row({ av: a[0], title: a[0], sub: a[1] + ' leads, ' + a[2] + ' contacted, ' + a[3] + ' visits', end: '<b>' + a[4] + ' booked</b>' + a[5] + ' late', sheet: 'stock_agent', arg: a[0] }); })) +
        card('Unit status', stack([['Available', 131, '--st-green'], ['Booked or sold', 273, '--st-blue'], ['On hold', 8, '--st-amber']]) + legend([['Available', 131, '--st-green'], ['Booked or sold', 273, '--st-blue'], ['On hold', 8, '--st-amber']]) + btns([btn('Open inventory', { icon: 'building', go: 'inventory' })]), { tag: tag('412 units', '') }) +
        card('Sales goal', M.tabs([['Quarter', '<p><strong>74%</strong> <span class="m-muted">₹14.1 Cr of ₹19 Cr</span></p>' + M.progress(74, 'Quarter goal 74%')], ['Year', '<p><strong>61%</strong> <span class="m-muted">₹46 Cr of ₹75 Cr</span></p>' + M.progress(61, 'Year goal 61%')]])) +
        card('Bookings by month', '<p class="m-muted">Last 6 months, ₹ crore. December ₹5.1 Cr.</p>' + bars(D.months[1], D.months[0], 'Bookings by month, July to December, in crore rupees'), { link: ['Open bookings', { go: 'bookings' }] }) +
        card('Best time to call', heat(), { tag: tag('This week', '') });
    },
    mount: keep,
    empty: ['No activity yet', 'Numbers appear once your first leads come in.', 'Add lead', { sheet: 'newlead' }]
  });

  /* ---------- builder view ---------- */
  var PSTAT = [['Skyline Towers', 'Gachibowli, 2 towers', 192, 58, 4, 1, 212, 58], ['Green Meadows', 'Kondapur, villas and flats', 64, 21, 2, 2, 124, 26], ['Lake Vista', 'Narsingi, 1 tower, new launch', 156, 52, 2, 1, 76, 12]];
  var TOWERS = [['Skyline, Tower A', 34, 4, 74, 'Skyline Towers'], ['Skyline, Tower B', 24, 0, 56, 'Skyline Towers'], ['Green Meadows, all homes', 21, 2, 41, 'Green Meadows'], ['Lake Vista, Tower 1', 52, 2, 102, 'Lake Vista']];
  var PART = [
    { name: 'Prime Homes Realty', person: 'Vikram Shetty', rera: 'A02400001234', area: 'Gachibowli', since: 'March 2026', leads: 46, visits: 15, books: 3, st: 'Active', conv: '7%', top: 'Skyline Towers', last: '12 Dec' },
    { name: 'Lake Vista Realty', person: 'Asha Varma', rera: 'A02400007215', area: 'Gachibowli', since: 'March 2026', leads: 42, visits: 18, books: 1, st: 'Active', conv: '2%', top: 'Skyline Towers', last: '28 Nov', quiet: true },
    { name: 'Deccan Property Advisors', person: 'Farah Khan', rera: 'A02400002871', area: 'Banjara Hills', since: 'June 2026', leads: 31, visits: 11, books: 1, st: 'Active', conv: '3%', top: 'Skyline Towers', last: '29 Nov', quiet: true },
    { name: 'UrbanNest Brokers', person: 'Rohit Agarwal', rera: 'A02400003390', area: 'Kondapur', since: 'August 2026', leads: 24, visits: 8, books: 1, st: 'Active', conv: '4%', top: 'Green Meadows', last: '10 Dec' },
    { name: 'Keystone Realtors', person: 'Anita Desai', rera: 'A02400004102', area: 'Madhapur', since: 'October 2026', leads: 17, visits: 3, books: 0, st: 'Active', conv: '0%', top: 'Lake Vista', last: '2 Dec' },
    { name: 'Sri Homes Consultancy', person: 'Mahesh Babu', rera: 'A02400004877', area: 'Kukatpally', since: '', leads: 0, visits: 0, books: 0, st: 'Invited' },
    { name: 'Lakeside Property Desk', person: 'Joseph Thomas', rera: 'A02400001968', area: 'Nallagandla', since: 'May 2026', leads: 0, visits: 0, books: 0, st: 'Paused' }
  ];
  function partner(n) { return PART.filter(function (p) { return p.name === n; })[0] || PART[0]; }
  var AIHELP = { story: ['Weekly sales story', 'This week Skyline Towers led with most visits. 99acres brought the most leads. Two payments are overdue, from A-903 and B-1203.'], unsold: ['Why units are unsold', 'West-facing homes on floors 2 to 5 get few visits. Lake Vista 2 BHK: price is above most Narsingi enquiries of ₹60 to 70 L.'], price: ['Price and offer ideas', 'Consider no floor rise on floors 10 to 12 until 31 December, and one covered parking with Lake Vista 3 BHK.'], forecast: ['Booking forecast', 'Likely 9 to 11 bookings in December: 7 done, 3 in negotiation with a recent reply. An estimate, not a promise.'] };
  M.sheet('stock_ai', function (k) { var a = AIHELP[k]; return { title: a[0], ok: 'Copy', done: 'Copied', body: M.ai('AI suggestion', a[1]) + '<p class="m-muted">Written from your own records. It changes nothing.</p>' }; });
  M.sheet('stock_nudge', function () { return toastSheet('Message quiet brokers', form(field('To', { type: 'select', value: 'Deccan Property Advisors', options: ['Deccan Property Advisors', 'Lake Vista Realty'] }) + field('Message', { type: 'area', value: 'Hello, we have fresh availability at Green Meadows this week. Do you have buyers looking?', help: 'Drafted by AI. Change it as you like.', req: true })), 'Send message', 'Message sent'); });
  M.sheet('stock_bproj', function () { return { title: 'Project', ok: 'Show', body: form(field('Project', { type: 'select', value: S.bproj, options: ['All projects'].concat(PROJ) })), onOk: function (v) { S.bproj = v.Project; paint(); } }; });
  M.screen('builder', {
    group: 'Home and reports', title: 'Projects view', sub: 'Sunrise Developers, 3 projects', kind: 'page', ws: ['builder'],
    actions: [{ icon: 'filter', label: 'Choose project', sheet: 'stock_bproj' }, { icon: 'checks', label: 'Sales control', go: 'salescontrol' }],
    body: function () {
      var all = S.bproj === 'All projects', ps = PSTAT.filter(function (p) { return all || p[0] === S.bproj; }), sum = function (i) { return ps.reduce(function (a, p) { return a + p[i]; }, 0); };
      var follow = [['Vikram Nair, A-903', 'Foundation slab, was due 5 Dec', '₹10.1 L', 'BK-0005', 'Skyline Towers'], ['Imran Khan, B-1203', 'Foundation slab, was due 9 Dec', '₹10.6 L', 'BK-0003', 'Skyline Towers'], ['Vikram Singh, B-1204', 'Agreement, due 27 Dec', '₹16 L', 'BK-0010', 'Green Meadows'], ['Suresh K., L-705', 'Agreement, due 27 Dec', '₹14.4 L', 'BK-0008', 'Lake Vista']].filter(function (f) { return all || f[4] === S.bproj; });
      var stock = card('Projects', list(ps.map(function (p) { return meter(p[0], p[3] + ' left', Math.round((p[2] - p[3]) / p[2] * 100), p[1] + '. ' + p[2] + ' units, ' + p[4] + ' on hold, ' + p[5] + ' booked in Dec', { go: 'project/' + enc(p[0]) }); })), { link: ['See all', { go: 'projects' }] }) +
        card('Availability by tower', TOWERS.filter(function (t) { return all || t[4] === S.bproj; }).map(function (t) { return '<p style="margin:var(--space-xs) 0 var(--space-2xs)"><b>' + t[0] + '</b> <span class="m-muted">' + t[1] + ' available, ' + t[2] + ' on hold, ' + t[3] + ' booked or sold</span></p>' + stack([['Available', t[1], '--st-green'], ['On hold', t[2], '--st-amber'], ['Booked or sold', t[3], '--st-blue']]); }).join('') + legend([['Available', '', '--st-green'], ['On hold', '', '--st-amber'], ['Booked or sold', '', '--st-blue']])) +
        card('Leads to visits to bookings', ps.map(function (p) { return '<p style="margin:var(--space-xs) 0 0"><b>' + p[0] + '</b></p>' + M.facts([['Leads', p[6]], ['Visits', p[7]], ['Bookings', p[5]]]); }).join(''), { tag: tag('December', '') });
      var money_ = M.head('Payments to follow up, 8 buyers') + (follow.length ? list(follow.map(function (f) { return row({ icon: /was/.test(f[1]) ? 'alert' : 'rupee', tone: /was/.test(f[1]) ? 'red' : '', title: f[0], sub: f[1], end: '<b>' + f[2] + '</b>', go: 'booking/' + f[3] }); })) : M.banner('No payment to follow up for this project.', 'green', 'check')) +
        card('Sales team ranking', list([['Sneha N.', '2 bookings, ₹2.96 Cr'], ['Ravi Kumar', '2 bookings, ₹2.14 Cr'], ['Sanjay Rao', 'No booking yet'], ['Priya M.', 'No booking yet']].map(function (r, i) { return row({ av: r[0], title: (i + 1) + '. ' + r[0], sub: r[1], sheet: 'stock_agent', arg: r[0] }); }))) +
        card('Share of bookings', stack([['Own team', 1, '--st-blue'], ['Brokers', 3, '--st-violet']]) + legend([['Own team', 1, '--st-blue'], ['Brokers', 3, '--st-violet']]));
      var brokers = M.head('Channel partners, since joining', ['Open partners', { go: 'partners' }]) +
        list(PART.slice(0, 5).map(function (p, i) { return row({ av: p.name, title: (i + 1) + '. ' + p.name, sub: p.leads + ' leads, ' + p.visits + ' visits, ' + p.books + (p.books === 1 ? ' booking, ' : ' bookings, ') + p.conv + '. Top: ' + p.top, tags: tag('Last lead ' + p.last, '') + (p.quiet ? tag('Gone quiet', 'amber') : ''), go: 'partner/' + enc(p.name) }); })) +
        card('Top brokers by project', M.facts([['Skyline Towers', 'Prime Homes Realty, 3 bookings'], ['Green Meadows', 'Lake Vista Realty, 1 booking'], ['Lake Vista', 'Keystone Realtors, 17 leads']]) + '<p class="m-muted">Figures count from the day each partner joined.</p>') + btns([btn('Message quiet brokers', { icon: 'send', sheet: 'stock_nudge' })]);
      var src = card('Leads by source and cost per booking', list([['99acres', 89, 0, '₹1,26,000', 'No booking yet'], ['Meta ads', 64, 1, '₹1,48,000', '₹1,48,000'], ['MagicBricks', 46, 0, '₹61,000', 'No booking yet'], ['WhatsApp', 36, 0, '₹0', 'No booking yet'], ['Walk-in', 17, 0, '₹18,000', 'No booking yet'], ['Broker', 160, 3, '₹0', 'No spend']].map(function (s) { return row({ lead: M.tile('globe'), title: s[0], sub: s[1] + ' leads, ' + s[2] + ' booked, spend ' + s[3], end: '<b>' + s[4] + '</b>', go: 'leads' }); })) + '<p class="m-muted">Spend comes from your campaigns. Broker leads count from the day each partner joined.</p>') +
        card('AI sales help', '<p class="m-muted">Pick one. AI reads your own records and suggests. It changes nothing.</p>' + btns([btn('Weekly sales story', { sheet: 'stock_ai', arg: 'story' }), btn('Why units are unsold', { sheet: 'stock_ai', arg: 'unsold' }), btn('Price and offer ideas', { sheet: 'stock_ai', arg: 'price' }), btn('Booking forecast', { sheet: 'stock_ai', arg: 'forecast' })]));
      return nav(DASHNAV, 'builder') + (all ? '' : M.banner('Showing ' + S.bproj + ' only.', '', 'filter')) +
        M.kpis([['Bookings this month', all ? '₹5.1 Cr' : sum(5) + (sum(5) === 1 ? ' unit' : ' units'), all ? '4 units' : 'December', { go: 'bookings' }], ['Units available', sum(3), 'of ' + sum(2) + (all ? ' across 3 projects' : ''), { go: 'inventory' }], ['Payments due', '₹2.23 Cr', '2 overdue, from 8 buyers', { go: 'bookings' }], ['Partner leads', '160', '5 partners, since they joined', { go: 'partners' }]]) +
        M.tabs([['Stock', stock], ['Money', money_], ['Partners', brokers], ['Sources', src]]);
    },
    mount: keep,
    empty: ['No projects yet', 'Add your first project to see sales by project.', 'Add project', { sheet: 'stock_project' }]
  });

  var LAUNCH = ['RERA number added', 'Price list published', 'Floor plans and photos uploaded', 'Payment plan set', 'Unit hold rules set', 'Sales team assigned', 'Channel partners invited', 'Launch campaign ready'];
  var VERS = [['v3', '1 December 2026', 'Ravi Kumar', '₹6,200', 'Current'], ['v2', '1 September 2026', 'Ravi Kumar', '₹6,000', 'Replaced'], ['v1', '1 June 2026', 'Sanjay Rao', '₹5,800', 'Replaced']], LAUNCHED = {};
  var RULE = { days: '2', warn: '6', per: '3', extend: true };
  function version(v) { return VERS.filter(function (x) { return x[0] === v; })[0] || VERS[0]; }
  M.sheet('stock_version', function (v) { var x = version(v); return { title: 'Price list ' + x[0], ok: 'Open price list', cancel: 'Close', then: 'pricelist', body: M.facts([['Starts on', x[1]], ['Saved by', x[2]], ['Base rate', x[3] + ' per sq ft'], ['Status', x[4]]]) }; });
  M.sheet('stock_newversion', function () { return toastSheet('New price version', form(field('Starts on', { type: 'date', value: '1 Jan 2027' }) + field('Base rate per sq ft, ₹', { type: 'number', req: true })) + '<p class="m-muted">The new version is added beside the old ones. Nothing is overwritten.</p>', 'Save version', 'New version saved'); });
  M.sheet('stock_vcompare', function () { return { title: 'Compare versions', ok: 'Compare', body: form(field('Compare', { type: 'select', value: 'v2', options: ['v3', 'v2', 'v1'] }) + field('With', { type: 'select', value: 'v3', options: ['v3', 'v2', 'v1'] })), onOk: function (f) { var a = version(f.Compare), b = version(f.With); M.show({ title: a[0] + ' and ' + b[0], ok: 'Close', cancel: false, body: M.facts([[a[0] + ' from ' + a[1], a[3] + ' per sq ft'], [b[0] + ' from ' + b[1], b[3] + ' per sq ft']]) }); } }; });
  M.screen('salescontrol', {
    group: 'Stock', title: 'Sales control', sub: 'Launch, prices, holds and approvals', kind: 'page', ws: ['salescontrol'],
    body: function () {
      var wait = BK.filter(function (b) { return b.wait; });
      var check = card('', (LAUNCHED[S.sc] ? M.banner(S.sc + ' is marked as launched.', 'green', 'check') : '<p><b>8 of 8 done</b> for ' + S.sc + '.</p>') + M.progress(100, '8 of 8 done')) + list(LAUNCH.map(function (l) { return row({ icon: 'check', tone: 'green', title: l }); })) + (LAUNCHED[S.sc] ? '' : btns([btn('Mark as launched', { kind: 'primary', act: 'stock_launch' })]));
      var vers = '<p class="m-muted">Every saved price list is kept. A new version never overwrites an old one.</p>' + list(VERS.map(function (v) { return row({ icon: 'rupee', title: v[0] + ', starts ' + v[1], sub: v[2] + '. Base rate ' + v[3] + ' per sq ft', tags: tag(v[4], v[4] === 'Current' ? 'green' : ''), sheet: 'stock_version', arg: v[0] }); })) + btns([btn('Compare', { sheet: 'stock_vcompare' }), btn('New version', { icon: 'plus', sheet: 'stock_newversion' })]);
      var f = function (l, v, o) { return field(l, { type: 'select', value: v, options: o }); };
      var rules = form(f('A hold lasts, in days', RULE.days, ['1', '2', '3', '5', '7']) + f('Warn the owner, hours before it ends', RULE.warn, ['2', '6', '12', '24']) + f('Active holds allowed per person', RULE.per, ['1', '2', '3', '5'])) + list([M.toggle('A manager can extend a hold once', '', RULE.extend)]) + '<p class="m-muted">An hourly check warns first, then releases the unit.</p>' + btns([btn('Save hold rules', { kind: 'primary', toast: 'Hold rules saved. They apply to new holds.' })]);
      var appr = '<p class="m-muted">The same bookings as on Bookings. Open one to approve or reject it.</p>' + M.chips(['All ' + (wait.length + 7), 'Pending', 'Approved', 'Rejected']) +
        list(wait.map(function (b) { return row({ av: b.buyer, title: b.buyer, sub: b.project + ' ' + b.unit + ', ' + money(b.value) + '. Discount ' + (b.no === 'BK-0009' ? '₹6 L' : b.no === 'BK-0008' ? '₹1.5 L' : 'none') + '. Asked by ' + b.owner.replace(/\.$/, ''), tags: tag('Pending'), go: 'booking/' + b.no, filter: 'Pending' }); }).concat(BK.filter(function (b) { return !b.wait && b.status !== 'Cancelled' && b.status !== 'Negotiation'; }).slice(0, 7).map(function (b) { return row({ av: b.buyer, title: b.buyer, sub: b.project + ' ' + b.unit + ', ' + money(b.value), tags: tag('Approved'), go: 'booking/' + b.no, filter: 'Approved' }); })));
      return pills('sc', PROJ, S.sc) + M.tabs([['Checks', check], ['Prices', vers], ['Holds', rules], ['Approve ' + wait.length, appr]]);
    },
    mount: keep,
    empty: ['No project to control', 'Add a project to run its launch, prices and holds.', 'Add project', { sheet: 'stock_project' }]
  });
  M.act('stock_launch', function () { LAUNCHED[S.sc] = true; paint(); M.toast(S.sc + ' marked as launched'); });

  /* ---------- broker workspace ---------- */
  var BNAV = [['Home', 'broker'], ['Builders', 'brokerbuilders'], ['Match', 'brokermatch'], ['My listings', 'brokerlistings'], ['Buyer status', 'brokerbuyers'], ['Results', 'brokerreport']];
  var BUILDERS = [['Sunrise Developers', '3 projects, 10 units available', 'Sales desk, +91 90000 10001', 'March 2025', 'Skyline Towers, Green Meadows, Lake Vista', 'Year-end offer: no floor rise on floors 10 to 12, until 31 December.', 'Gachibowli, since March 2026'], ['Aster Homes', '1 project, 2 units available', 'Sales desk, +91 90000 10002', 'June 2026', 'Palm Grove', 'Free club membership on villas booked in December.', 'Kokapet, since June 2026'], ['Vertex Infra', '1 project, 2 units available', 'Sales desk, +91 90000 10003', 'August 2026', 'Orchid Park', 'No current offer.', 'Kompally, since August 2026']];
  var BU = [['Sunrise', 'Skyline A-1204', 'Gachibowli', '3 BHK', 1650, 105], ['Sunrise', 'Skyline B-1106', 'Gachibowli', '3 BHK', 1580, 101], ['Sunrise', 'Skyline A-1505', 'Gachibowli', '3 BHK', 1720, 116], ['Sunrise', 'Skyline B-0404', 'Gachibowli', '2 BHK', 1180, 79], ['Sunrise', 'Lake Vista 1-1204', 'Narsingi', '3 BHK', 1710, 98], ['Sunrise', 'Lake Vista 2-0310', 'Narsingi', '2 BHK', 1150, 72], ['Sunrise', 'Green Meadows F-204', 'Kondapur', '2 BHK', 1220, 78], ['Sunrise', 'Green Meadows F-305', 'Kondapur', '3 BHK', 1540, 96], ['Sunrise', 'Green Meadows V-08', 'Kondapur', '4 BHK or villa', 3100, 230], ['Sunrise', 'Green Meadows V-11', 'Kondapur', '4 BHK or villa', 3300, 252], ['Aster', 'Palm Grove V-08', 'Tellapur', '4 BHK or villa', 3050, 240], ['Aster', 'Palm Grove A-502', 'Tellapur', '3 BHK', 1600, 112], ['Vertex', 'Orchid Park 1-0902', 'Miyapur', '3 BHK', 1450, 94], ['Vertex', 'Orchid Park 2-0604', 'Miyapur', '2 BHK', 1090, 66]];
  var BFULL = { Sunrise: 'Sunrise Developers', Aster: 'Aster Homes', Vertex: 'Vertex Infra' };
  var DEALS = [['Arjun Reddy', '3 BHK, ₹1.2 Cr', 'Skyline B-0902', 'Sunrise Developers', 'Visit done', 'Send revised cost sheet'], ['Neha Kapoor', '2 BHK, ₹78 L', 'Green Meadows F-204', 'Sunrise Developers', 'Visit done', 'Call about parking'], ['Rahul Verma', 'Villa, ₹2.4 Cr', 'Palm Grove V-08', 'Aster Homes', 'Visit booked', 'Visit on Sunday, 11 am'], ['Kiran Tiwari', '3 BHK, ₹1.05 Cr', 'Lake Vista 1-0906', 'Sunrise Developers', 'Contacted', 'Share floor plan'], ['Sana Joshi', '2 BHK, ₹82 L', 'Orchid Park 3-0411', 'Vertex Infra', 'Booked', 'Collect agreement papers']];
  M.sheet('stock_deal', function (n) {
    var d = DEALS.filter(function (x) { return x[0] === n; })[0] || DEALS[0];
    return { title: n, ok: 'Open lead', then: 'lead/' + enc(n), body: M.facts([['Wants', d[1]], ['Unit', d[2]], ['Builder', d[3]], ['Stage', tag(d[4]), true], ['Next step', d[5]]]) };
  });
  M.sheet('stock_register', function (unit_) { return toastSheet('Register a buyer', form(field('Project and builder', { type: 'select', value: 'Skyline Towers, Sunrise Developers', options: ['Skyline Towers, Sunrise Developers', 'Green Meadows, Sunrise Developers', 'Lake Vista, Sunrise Developers', 'Palm Grove, Aster Homes', 'Orchid Park, Vertex Infra'] }) + field('Buyer name', { req: true }) + field('Buyer phone', { type: 'tel', req: true, placeholder: '+91' })) + '<p class="m-muted">The builder checks it against their own leads. You see only buyers you registered.</p>', 'Register', 'Buyer registered. The builder checks it now.'); });
  M.sheet('stock_bhold', function (u) { var opts = BU.map(function (x) { return x[1] + ', ' + x[3] + ', ' + money(x[5]) + ', ' + BFULL[x[0]]; }); return toastSheet('Ask to hold a unit', form(field('Unit', { type: 'select', value: u ? opts.filter(function (o) { return o.indexOf(u + ',') === 0; })[0] : opts[0], options: opts }) + field('Buyer you registered', { type: 'select', value: 'Arjun Reddy', options: ['Arjun Reddy', 'Neha Kapoor', 'Kiran Tiwari', 'Rahul Verma'] }) + field('Hold for', { type: 'select', value: '24 hours', options: ['24 hours', '48 hours', '72 hours'] })) + '<p class="m-muted">The builder approves or declines. A hold ends by itself.</p>', 'Send request', 'Hold request sent'); });
  M.sheet('stock_dispute', function () { return toastSheet('Dispute: Farida Begum', form(field('What should the builder look at', { type: 'area', req: true })) + btn('Add proof', { icon: 'clip', toast: 'Sample file added. It is scanned before anyone can open it.' }) + '<p class="m-muted">PDF, photo or document, up to 9 MB. The builder reads it and decides. You see the result here.</p>', 'Raise dispute', 'Dispute raised'); });
  M.sheet('stock_record', function () { return toastSheet('Record booking value', form(field('Buyer', { type: 'select', value: 'Arjun Reddy', options: ['Arjun Reddy', 'Neha Kapoor', 'Kiran Tiwari', 'Rahul Verma', 'Sana Joshi', 'Imran Shaikh'] }) + field('Builder', { type: 'select', value: 'Sunrise Developers', options: names(BUILDERS.map(function (b) { return { name: b[0] }; })) }) + field('Project', { type: 'select', value: 'Skyline Towers', options: PROJ }) + field('Unit') + field('Value in ₹ lakh', { type: 'number', req: true }) + field('Booking date', { type: 'date', value: '13 Dec 2026' })) + '<p class="m-muted">For your reports only. No commission is calculated or paid.</p>', 'Save record', 'Booking value saved'); });
  var brokerTools = function () { return M.quick([{ icon: 'users', label: 'Register buyer', sheet: 'stock_register' }, { icon: 'lock', label: 'Hold a unit', sheet: 'stock_bhold' }, { icon: 'file', label: 'Brochures', go: 'brokerbuilders' }, { icon: 'alert', label: 'Dispute', sheet: 'stock_dispute' }]); };
  M.screen('broker', {
    group: 'Broker', title: 'Broker home', sub: 'Lake Vista Realty, sample', kind: 'page', ws: ['broker'],
    actions: [{ icon: 'briefcase', label: 'Connections', go: 'brokerconnect' }],
    body: function () {
      return nav(BNAV, 'broker') + M.kpis([['Active listings', '38', '3 builders share units', { go: 'brokerbuilders' }], ['Enquiries', '126', '19 more than November', { go: 'leads' }], ['Site visits', '31', '4 next week, none today', { go: 'visits' }], ['Deals in progress', '9', '2 in negotiation', { go: 'pipeline' }]]) +
        card('Work with your builders', '<p class="m-muted">Waiting for builders: 0 registrations, 0 holds.</p>') + brokerTools() +
        M.head('Deals in progress', ['Open pipeline', { go: 'pipeline' }]) + list(DEALS.map(function (d) { return row({ av: d[0], title: d[0], sub: d[2] + ', ' + d[5], tags: tag(d[4]), sheet: 'stock_deal', arg: d[0] }); })) +
        M.head('Builders you work with', ['Manage', { go: 'brokerconnect' }]) + list([['Sunrise Developers', '3 projects, 12 units shared'], ['Aster Homes', '1 project, 3 units shared'], ['Vertex Infra', '1 project, 3 units shared']].map(function (b) { return row({ av: b[0], title: b[0], sub: b[1], end: tag('Active'), go: 'brokerbuilders' }); }).concat([row({ av: 'Nirmaan Constructions', title: 'Nirmaan Constructions', sub: 'Asked to work with you', end: btn('Request', { go: 'brokerconnect' }) })])) +
        card('Enquiries by source', [['99acres', 44], ['MagicBricks', 31], ['WhatsApp', 24], ['Walk-in', 15], ['Instagram', 12]].map(function (s) { return '<p style="margin:var(--space-xs) 0 var(--space-2xs);display:flex;justify-content:space-between"><span>' + s[0] + '</span><b>' + s[1] + '</b></p>' + M.progress(Math.round(s[1] / 44 * 100), s[0] + ' ' + s[1]); }).join(''), { tag: tag('December', '') }) +
        M.head('Visits this week', ['Open visits', { go: 'visits' }]) + list([['Neha Kapoor', 'Thu, Green Meadows, liked F-204'], ['Rahul Verma', 'Sun 11 am, Palm Grove, with Aster Homes'], ['Arjun Reddy', 'Sun 4 pm, Skyline Tower A, second visit']].map(function (v) { return row({ icon: 'calendar', title: v[0], sub: v[1], go: 'lead/' + enc(v[0]) }); })) +
        M.banner('VelBEE tracks your deals and visits. It does not work out or pay brokerage.') +
        card('Bookings this month', '<p><strong>2 bookings, ₹1.87 Cr</strong></p><p class="m-muted">Values you record are for reports only.</p>' + btns([btn('Record value', { sheet: 'stock_record' }), btn('See results', { go: 'brokerreport' })])) +
        card('Team this month', list([['Asha Varma', '34 leads, 3 bookings'], ['Naveen Goud', '29 leads, 2 bookings'], ['Rekha Iyer', '17 leads, 1 booking']].map(function (t, i) { return row({ av: t[0], title: (i + 1) + '. ' + t[0], sub: t[1] }); })));
    },
    fab: { label: 'Add lead', sheet: 'newlead' },
    empty: ['No builders yet', 'Connect a builder to see their units here.', 'Find a builder', { go: 'brokerconnect' }]
  });

  M.sheet('stock_bunit', function (name) {
    var u = BU.filter(function (x) { return x[1] === name; })[0];
    return { title: name, ok: 'Close', cancel: false, body: M.facts([['Builder', BFULL[u[0]]], ['Locality', u[2]], ['Home', u[3]], ['Size', u[4].toLocaleString('en-IN') + ' sq ft'], ['Price', money(u[5])], ['Status', tag('Available'), true]]) + btns([btn('Ask to hold', { icon: 'lock', sheet: 'stock_bhold', arg: name }), btn('Register a buyer', { sheet: 'stock_register' })]) };
  });
  M.sheet('stock_builder', function (n) {
    var b = BUILDERS.filter(function (x) { return x[0] === n; })[0] || BUILDERS[0];
    return { title: b[0], ok: 'Close', cancel: false, body: '<div>' + tag('Read only', '') + '</div>' + M.facts([['City', 'Hyderabad'], ['Contact', b[2]], ['Working since', b[3]], ['Projects', b[4]], ['Latest offer', b[5]]]) + list([row({ icon: 'file', title: b[4].split(', ')[0] + ' brochure.pdf', sub: 'Shared by the builder. It disappears when sharing stops.', end: btn('View', { toast: 'Preview opened. Sample file.' }) })]) };
  });
  M.screen('brokerbuilders', {
    group: 'Broker', title: 'Builders', sub: 'Live inventory, read only', kind: 'page', ws: ['brokerbuilders'],
    actions: [{ icon: 'search', label: 'Find or manage builders', go: 'brokerconnect' }],
    body: function () {
      return nav(BNAV, 'brokerbuilders') + list(BUILDERS.map(function (b) { return row({ av: b[0], title: b[0], sub: b[1], end: '<b>Details</b>', sheet: 'stock_builder', arg: b[0] }); })) +
        brokerTools() + M.head('14 units') + M.search('Search unit or locality') + M.chips(['All builders', 'Sunrise Developers', 'Aster Homes', 'Vertex Infra']) + M.chips(['All sizes', '2 BHK', '3 BHK', '4 BHK or villa']) +
        list(BU.map(function (u) { return row({ icon: 'building', tone: 'green', title: u[1], sub: u[3] + ', ' + u[4].toLocaleString('en-IN') + ' sq ft, ' + u[2], end: '<b>' + money(u[5]) + '</b>Available', sheet: 'stock_bunit', arg: u[1], filter: BFULL[u[0]] + '|' + u[3] }); }));
    },
    empty: ['No builder shares units yet', 'Ask a builder for access, then their units show here.', 'Find a builder', { go: 'brokerconnect' }]
  });

  var MB = { 'Arjun Reddy': [75, 82, '2 BHK', 'Gachibowli'], 'Neha Kapoor': [75, 80, '2 BHK', 'Kondapur'], 'Rahul Verma': [220, 260, '4 BHK or villa', 'Tellapur'], 'Priya Sharma': [95, 110, '3 BHK', 'Gachibowli'] };
  function matches() {
    var b = MB[S.mbuyer];
    return BU.map(function (u) { var p = u[5] <= b[1] ? 50 : u[5] <= b[1] * 1.1 ? 25 : 0, r = u[3] === b[2] ? 30 : 0, l = u[2] === b[3] ? 20 : 0; return { u: u, p: p, r: r, l: l, t: p + r + l }; }).filter(function (m) { return m.t >= 80; }).sort(function (a, c) { return c.t - a.t; });
  }
  M.act('stock_pick', function (el) { S.msel[el.dataset.arg] = !S.msel[el.dataset.arg]; paint(); });
  M.sheet('stock_matchbuyer', function () { return { title: 'Buyer', ok: 'Match homes', body: form(field('Buyer', { type: 'select', value: S.mbuyer, options: Object.keys(MB) })), onOk: function (v) { S.mbuyer = v.Buyer; S.msel = {}; S.mtip = false; paint(); } }; });
  M.sheet('stock_compare', function () {
    return { title: 'Compare homes', ok: 'Close', cancel: false, body: matches().slice(0, 4).map(function (m) { return card(m.u[1], M.facts([['Builder', BFULL[m.u[0]]], ['Price', money(m.u[5])], ['Size', m.u[4].toLocaleString('en-IN') + ' sq ft'], ['Locality', m.u[2]], ['Score', m.t + ' of 100']])); }).join('') };
  });
  M.sheet('stock_matchsend', function () {
    var picked = Object.keys(S.msel).filter(function (k) { return S.msel[k]; });
    return picked.length ? toastSheet('Send ' + picked.length + ' in one message', form(field('Message', { type: 'area', value: 'Hello ' + S.mbuyer.split(' ')[0] + ', these homes fit you: ' + picked.join(', ') + '.' })), 'Open WhatsApp', 'Opening WhatsApp') : { title: 'Choose homes first', ok: 'Got it', cancel: false, body: '<p>Tick at least one home, then send them together.</p>' };
  });
  M.act('stock_mtip', function () { S.mtip = true; paint(); });
  M.screen('brokermatch', {
    group: 'Broker', title: 'Match', sub: 'Homes across every connected builder', kind: 'page', ws: ['brokermatch'],
    body: function () {
      var b = MB[S.mbuyer], res = matches(), n = Object.keys(S.msel).filter(function (k) { return S.msel[k]; }).length;
      return nav(BNAV, 'brokermatch') + card('', list([row({ av: S.mbuyer, title: S.mbuyer, sub: money(b[0]) + ' to ' + money(b[1]) + ', ' + b[2] + ', ' + b[3], end: '<b>Change</b>', sheet: 'stock_matchbuyer' })])) +
        btns([btn('Suggest a builder', { icon: 'bolt', act: 'stock_mtip' }), btn('Compare projects', { icon: 'grid', sheet: 'stock_compare' })]) +
        (S.mtip && res.length ? M.ai('AI suggestion', BFULL[res[0].u[0]] + ': ' + res[0].u[1] + ' scores ' + res[0].t + '. Start with this builder.') : '') +
        M.head(res.length + (res.length === 1 ? ' home' : ' homes')) +
        res.map(function (m) { return card('', '<div style="display:flex;justify-content:space-between;gap:var(--space-sm)"><div><b>' + esc(m.u[1]) + '</b><br><span class="m-muted">' + BFULL[m.u[0]] + ', ' + m.u[3] + ', ' + money(m.u[5]) + '</span></div><strong style="font-size:var(--text-xl)">' + m.t + '</strong></div>' + M.progress(m.t, 'Score ' + m.t) + '<p class="m-muted">Price ' + m.p + ' of 50. Bedrooms ' + m.r + ' of 30. Locality ' + m.l + ' of 20, ' + m.u[2] + '.</p>' + btns([btn(S.msel[m.u[1]] ? 'Added to message' : 'Add to message', { icon: S.msel[m.u[1]] ? 'check' : 'plus', act: 'stock_pick', arg: m.u[1] }), btn('Details', { sheet: 'stock_bunit', arg: m.u[1] })])); }).join('') +
        (res.length ? '' : M.banner('No home fits this buyer yet. Try another buyer or find more builders.', 'amber'));
    },
    footer: function () { var n = Object.keys(S.msel).filter(function (k) { return S.msel[k]; }).length; return btn('Send ' + n + ' in one message', { kind: 'primary', icon: 'send', sheet: 'stock_matchsend' }); },
    empty: ['No buyer to match', 'Add a buyer with a budget to see homes that fit.', 'Add lead', { sheet: 'newlead' }]
  });

  var LISTINGS = [['Flat 604, Rainbow Residency', '2 BHK', 'Resale', 'Flat', 'Kondapur', '1,140', '₹68 L', 'Available'], ['Villa 9, Silver Oaks', '4 BHK or villa', 'Resale', 'Villa', 'Tellapur', '2,800', '₹1.95 Cr', 'On hold'], ['Flat 1202, Sky Court', '3 BHK', 'Rent', 'Flat', 'Gachibowli', '1,610', '₹48,000 a month', 'Available'], ['Shop 3, Market Square', 'Not sure', 'Rent', 'Shop', 'Miyapur', '420', '₹36,000 a month', 'Rented']];
  M.sheet('stock_listing', function (n) {
    var l = LISTINGS.filter(function (x) { return x[0] === n; })[0];
    return {
      title: l ? 'Edit listing' : 'Add listing', ok: l ? 'Save listing' : 'Add listing', done: l ? 'Listing saved' : 'Listing added',
      body: form(field('Name of the home', { value: l ? l[0] : '', req: true }) + field('For', { type: 'select', value: l ? l[2] : 'Resale', options: ['Resale', 'Rent'] }) + field('Kind', { type: 'select', value: l ? l[3] : 'Flat', options: ['Flat', 'Villa', 'Plot', 'Shop', 'Office', 'Other'] }) + field('Locality', { value: l ? l[4] : '' }) + field('Bedrooms', { type: 'select', value: l ? l[1] : '2 BHK', options: ['Not sure', '1 BHK', '2 BHK', '3 BHK', '4 BHK or villa'] }) + field('Size in sq ft', { type: 'number', value: l ? l[5] : '' }) + field('Price in ₹ lakh, or rent in ₹ a month', { value: l ? l[6] : '', req: true }) + field('Status', { type: 'select', value: l ? l[7] : 'Available', options: ['Available', 'On hold', 'Sold', 'Rented', 'Blocked'] })),
      onOk: function (v) { var nv = [v['Name of the home'], v.Bedrooms, v.For, v.Kind, v.Locality, v['Size in sq ft'], v['Price in ₹ lakh, or rent in ₹ a month'], v.Status]; if (l) LISTINGS[LISTINGS.indexOf(l)] = nv; else LISTINGS.push(nv); paint(); }
    };
  });
  M.screen('brokerlistings', {
    group: 'Broker', title: 'My listings', sub: 'Your own resale and rental homes', kind: 'page', ws: ['brokerlistings'],
    body: function () {
      return nav(BNAV, 'brokerlistings') + M.chips(['All', 'Resale', 'Rent']) +
        list(LISTINGS.map(function (l) { return row({ icon: l[3] === 'Shop' ? 'briefcase' : 'home', title: l[0], sub: l[1] + ', ' + l[3] + ', ' + l[4] + ', ' + l[5] + ' sq ft', tags: tag(l[2], '') + tag(l[7], l[7] === 'Rented' ? 'teal' : undefined), end: '<b>' + esc(l[6]) + '</b>', sheet: 'stock_listing', arg: l[0], filter: l[2] }); })) + '<p class="m-muted">Tap a home to edit it.</p>';
    },
    fab: { label: 'Add listing', sheet: 'stock_listing' },
    empty: ['No listings yet', 'Add a resale or rental home of your own.', 'Add listing', { sheet: 'stock_listing' }]
  });

  var REGB = [['Kiran Tiwari', '98220 41765', '9 Dec', 'Sunrise Developers', 'Lake Vista', '9 Mar 2027', 'Accepted', 'Contacted'], ['Vikram Singh', '98660 71124', '15 Nov', 'Sunrise Developers', 'Green Meadows', '13 Feb 2027', 'Accepted', 'Booked'], ['Farida Begum', '91000 52266', '4 Dec', 'Sunrise Developers', 'Skyline Towers', 'Not protected', 'Rejected', 'Registered']];
  M.sheet('stock_myreg', function (n) {
    var r = REGB.filter(function (x) { return x[0] === n; })[0] || REGB[0];
    return { title: r[0], ok: 'Close', cancel: false, body: M.facts([['Phone', r[1]], ['Builder', r[3]], ['Project', r[4]], ['Registered', r[2]], ['Status', regtag(r[6]), true], ['Stage', r[7]], ['Protected until', r[5]]]) + (r[6] === 'Rejected' ? btns([btn('Raise a dispute', { icon: 'alert', sheet: 'stock_dispute' })]) : '') };
  });
  M.act('stock_askupd', function (el) { el.disabled = true; el.textContent = 'Asked'; M.toast('Update request added for ' + el.dataset.arg); });
  M.act('stock_dismiss', function () { S.dis = true; paint(); });
  M.screen('brokerbuyers', {
    group: 'Broker', title: 'Buyer status', sub: 'As each builder reports', kind: 'page', ws: ['brokerbuyers'],
    body: function () {
      var rows = [['Arjun Reddy', 'Sunrise Developers', 'Skyline Towers', 'B-0902', 'Visit done', 'Today'], ['Neha Kapoor', 'Sunrise Developers', 'Green Meadows', 'F-204', 'Visit done', 'Thursday'], ['Kiran Tiwari', 'Sunrise Developers', 'Lake Vista', '1-0906', 'Contacted', 'Yesterday'], ['Rahul Verma', 'Aster Homes', 'Palm Grove', 'V-08', 'Visit booked', '2 days ago'], ['Sana Joshi', 'Vertex Infra', 'Orchid Park', '3-0411', 'Booked', '12 days ago'], ['Imran Shaikh', 'Vertex Infra', 'Orchid Park', 'Unit not chosen', 'New', '14 days ago']];
      var fu = [['Sunrise Developers', 'Follow up Arjun Reddy, Neha Kapoor, Kiran Tiwari.', BUILDERS[0][5]], ['Aster Homes', 'Follow up Rahul Verma.', BUILDERS[1][5]], ['Vertex Infra', 'Follow up Imran Shaikh.', BUILDERS[2][5]]];
      return nav(BNAV, 'brokerbuyers') + (S.dis ? '' : card('', M.banner('Vertex Infra has not updated a buyer’s status for 12 days.', 'amber', 'clock') + btns([btn('Ask for update', { act: 'stock_askupd', arg: 'Vertex Infra' }), btn('Dismiss', { act: 'stock_dismiss' })]))) +
        brokerTools() + M.tabs([
          ['Buyers', M.chips(['All builders', 'Sunrise Developers', 'Aster Homes', 'Vertex Infra']) + list(rows.map(function (r) { return row({ av: r[0], title: r[0], sub: r[2] + ', ' + r[3] + '. ' + r[1] + ', ' + r[5], tags: tag(r[4]), go: 'lead/' + enc(r[0]), filter: r[1] }); }))],
          ['Follow-up', fu.map(function (f) { return card(f[0], '<p>Today: ' + f[1] + '</p><p class="m-muted">Offer: ' + f[2] + '</p>' + btns([btn('Ask for update', { act: 'stock_askupd', arg: f[0] })])); }).join('') + M.ai('Summarised by AI', 'Offers come from what each builder shared. Check the terms before you tell a buyer.')],
          ['My registrations', list(REGB.map(function (r) { return row({ av: r[0], title: r[0], sub: r[4] + ', ' + r[3] + '. Protected until ' + r[5], tags: regtag(r[6]), sheet: 'stock_myreg', arg: r[0] }); })) + btns([btn('Dispute', { icon: 'alert', sheet: 'stock_dispute' })])]]);
    },
    mount: keep,
    empty: ['No buyers sent yet', 'Register a buyer with a builder and follow their status here.', 'Register a buyer', { sheet: 'stock_register' }]
  });

  M.screen('brokerreport', {
    group: 'Broker', title: 'Results', sub: 'December', kind: 'page', ws: ['brokerreport'],
    body: function () {
      var line = function (r) { return meter(r[0], r[1] + '%', r[1] * 7, r[2]); };
      return nav(BNAV, 'brokerreport') + M.banner('For reports only. VelBEE never works out or pays commission.') +
        M.tabs([
          ['By builder', list([['Sunrise Developers', 2, '42 sent, 18 visits, 1 booking'], ['Aster Homes', 6, '17 sent, 7 visits, 1 booking'], ['Vertex Infra', 10, '21 sent, 6 visits, 2 bookings']].map(line)) + '<p class="m-muted">Best converting builder: Vertex Infra, 10%.</p>'],
          ['By project', list([['Skyline Towers', 14, 'Sunrise. 22 sent, 11 visits, 3 bookings'], ['Green Meadows', 7, 'Sunrise. 14 sent, 5 visits, 1 booking'], ['Lake Vista', 0, 'Sunrise. 6 sent, 2 visits, 0 bookings'], ['Palm Grove', 6, 'Aster. 17 sent, 7 visits, 1 booking'], ['Orchid Park', 10, 'Vertex. 21 sent, 6 visits, 2 bookings']].map(line)) + '<p class="m-muted">Best converting project: Skyline Towers, 14%.</p>'],
          ['Team', list([['Asha Varma', '34 leads, 3 bookings'], ['Naveen Goud', '29 leads, 2 bookings'], ['Rekha Iyer', '17 leads, 1 booking']].map(function (t, i) { return row({ av: t[0], title: (i + 1) + '. ' + t[0], sub: t[1] }); }))]]) +
        card('Bookings this month', '<p><strong>2 bookings, ₹1.87 Cr</strong></p>' + list([row({ av: 'Sana Joshi', title: 'Sana Joshi, ₹82 L', sub: 'Vertex Infra, Orchid Park 3-0411, 1 December' }), row({ av: 'Vikram Singh', title: 'Vikram Singh, ₹1.05 Cr', sub: 'Sunrise, Green Meadows B-1204, 12 December' })]));
    },
    mount: keep,
    footer: function () { return btn('Record booking value', { kind: 'primary', icon: 'rupee', sheet: 'stock_record' }); },
    empty: ['No results yet', 'Send your first buyer to a builder to see results.', 'Register a buyer', { sheet: 'stock_register' }]
  });

  var CONN = { 'Sunrise Developers': 'Connected', 'Aster Homes': 'Connected', 'Vertex Infra': 'Connected' }, INV = 'open', REQ = 'Waiting', ASKED = {};
  M.menu('stock_conn', function (n) {
    var paused = CONN[n] === 'Paused';
    return { title: n, items: [{ icon: 'eye', label: 'View', sheet: 'stock_builder', arg: n }, { icon: 'building', label: 'See units', go: 'brokerbuilders' }, { icon: paused ? 'play' : 'clock', label: paused ? 'Resume' : 'Pause', sheet: paused ? 'stock_resume' : 'stock_pause', arg: n }, { icon: 'x', label: 'End connection', danger: true, confirm: 'End the connection with ' + n + '?|Sharing stops at once. Buyers you already registered stay in your records.|End connection|Connection ended' }] };
  });
  M.sheet('stock_pause', function (n) { return { title: 'Pause ' + n + '?', ok: 'Pause', done: n + ' paused', body: '<p>You stop seeing their stock and cannot register buyers until you resume.</p>', onOk: function () { CONN[n] = 'Paused'; paint(); } }; });
  M.sheet('stock_resume', function (n) { return { title: 'Resume ' + n + '?', ok: 'Resume', done: n + ' connected', body: '<p>Their stock shows again.</p>', onOk: function () { CONN[n] = 'Connected'; paint(); } }; });
  M.act('stock_inv', function (el) { INV = el.dataset.arg; paint(); M.toast(INV === 'yes' ? 'Meridian Infra connected' : 'Invitation declined'); });
  M.act('stock_withdrawreq', function () { REQ = 'Withdrawn'; paint(); M.toast('Request withdrawn'); });
  M.act('stock_access', function (el) { ASKED[el.dataset.arg] = 1; paint(); M.toast('Request sent to ' + el.dataset.arg); });
  M.screen('brokerconnect', {
    group: 'Broker', title: 'Connections', sub: 'Builders who share stock with you', kind: 'page', ws: ['brokerconnect'],
    body: function () {
      var find = [['Cedar Grove Developers', 'Tellapur, 1 project, villas'], ['Bluestone Habitat', 'Miyapur, 3 projects, 2 and 3 BHK'], ['Harbor Line Homes', 'Kondapur, 2 projects']];
      return btns([btn('Broker home', { go: 'broker' }), btn('Builders and units', { go: 'brokerbuilders' })]) + M.tabs([
        ['Connected, 3', list(BUILDERS.map(function (b) { return row({ av: b[0], title: b[0], sub: b[6] + '. Shares ' + b[4], tags: tag(CONN[b[0]], CONN[b[0]] === 'Paused' ? 'amber' : 'green'), end: M.ico('dots'), menu: 'stock_conn', arg: b[0] }); }))],
        ['Invitations, 1', M.head('Invitations to you') + (INV === 'open' ? card('Meridian Infra', '<p class="m-muted">Kokapet, 2 projects. Invited you yesterday.</p><p>“We open our new tower to brokers from January.”</p>' + btns([btn('Decline', { act: 'stock_inv', arg: 'no' }), btn('Accept', { kind: 'primary', act: 'stock_inv', arg: 'yes' })])) : M.banner(INV === 'yes' ? 'You are connected with Meridian Infra.' : 'Invitation declined.', INV === 'yes' ? 'green' : '')) +
          M.head('Requests you sent') + list([row({ av: 'Northfield Estates', title: 'Northfield Estates', sub: 'Tellapur, asked 10 Dec', tags: tag(REQ, REQ === 'Waiting' ? 'amber' : ''), end: REQ === 'Waiting' ? btn('Withdraw', { act: 'stock_withdrawreq' }) : '' })])],
        ['Find a builder', M.search('Search builders') + list(find.map(function (f) { return row({ av: f[0], title: f[0], sub: f[1], end: ASKED[f[0]] ? 'Request sent' : btn('Ask', { act: 'stock_access', arg: f[0] }) }); }).concat([row({ av: 'Northfield Estates', title: 'Northfield Estates', sub: 'Tellapur, 2 projects', end: 'Request sent' }), row({ av: 'Meridian Infra', title: 'Meridian Infra', sub: 'Kokapet, 2 projects', end: 'Invited you' }), row({ av: 'Sunrise Developers', title: 'Sunrise Developers', sub: 'Gachibowli, 3 projects', end: 'Connected' })])) + '<p class="m-muted">Only builders who chose to be listed appear here.</p>']]);
    },
    mount: keep,
    empty: ['No connections yet', 'Find a builder and ask for access to their stock.']
  });

  /* ---------- inventory ---------- */
  var SKYTOT = { 'Skyline Towers': 192, 'Green Meadows': 64, 'Lake Vista': 156 };
  M.menu('stock_invmore', function () {
    return { title: 'Stock', items: [{ icon: 'file', label: 'Unit list', go: 'unitlist' }, { icon: 'building', label: 'Projects', go: 'projects' }, { icon: 'check', label: 'Bookings', go: 'bookings' }, { icon: 'rupee', label: 'Price list', go: 'pricelist' }, { icon: 'clip', label: 'Documents', go: 'documents' }, { icon: 'grid', label: 'Parking', go: 'parking' }, { icon: 'globe', label: 'Portal listings', go: 'listingsync' }, { icon: 'upload', label: 'Import units', sheet: 'stock_import' }] };
  });
  M.sheet('stock_unit', function (id) {
    var u = unit(id), free = u.st === 'a', held = u.st === 'h';
    return { title: u.id, ok: 'Open unit page', cancel: 'Close', then: 'unit/' + enc(u.id), body: '<div>' + utag(u) + '</div>' + M.facts([['Type', u.beds + ' BHK, ' + u.facing.toLowerCase() + ' facing'], ['Size', u.built.toLocaleString('en-IN') + ' sq ft'], ['Floor', u.floor || 'Ground'], [u.listing === 'rent' ? 'Rent' : 'Price', uprice(u)]].concat(u.buyer ? [[held ? 'Held for' : 'Buyer', u.buyer]] : [])) +
      (free ? btns([btn('Hold for 2 days', { icon: 'clock', sheet: 'stock_hold', arg: u.id }), btn('Book for a lead', { icon: 'check', sheet: 'stock_book', arg: u.id })]) + '<p class="m-muted">A hold keeps the unit for one buyer. It warns you, then frees itself after 2 days.</p>' : held ? btns([btn('Extend hold', { sheet: 'stock_extend', arg: u.id }), btn('Release hold', { sheet: 'stock_release', arg: u.id }), btn('Book for a lead', { sheet: 'stock_book', arg: u.id })]) : '') +
      btns([btn('Cost sheet', { icon: 'file', go: 'costsheet/' + enc(u.id) }), btn('Booking form', { go: 'newbooking/' + enc(u.id) })]) };
  });
  M.sheet('stock_hold', function (id) {
    var u = unit(id);
    return { title: 'Hold ' + u.id, ok: 'Hold unit', done: u.id + ' is on hold for 2 days', body: form(field('Hold for', { type: 'select', value: 'Priya Sharma', options: BUYERS.slice(0, 5) })) + '<p class="m-muted">The hold lasts 2 days. Nobody else can book the unit. You get a warning before it ends, then the unit is released.</p>', onOk: function (v) { u.st = 'h'; u.buyer = v['Hold for']; paint(); } };
  });
  M.sheet('stock_extend', function (id) { return toastSheet('Extend hold on ' + id, '<p>The hold is extended to Thu 17 Dec, 6:00 am. A manager can extend a hold once.</p>', 'Extend hold', 'Hold extended to Thu 17 Dec, 6:00 am'); });
  M.sheet('stock_release', function (id) { var u = unit(id); return { title: 'Release ' + u.id + '?', ok: 'Release hold', done: u.id + ' is available', body: '<p>The hold for ' + esc(u.buyer) + ' ends and anyone can book the unit.</p>', onOk: function () { u.st = 'a'; u.buyer = ''; paint(); } }; });
  M.sheet('stock_book', function (id) {
    var u = unit(id);
    return { title: 'Book ' + u.id, ok: 'Save booking', done: 'Booking saved. A manager must approve it.', body: '<p class="m-muted">' + u.beds + ' BHK, ' + uwhere(u) + '</p>' + form(field('Lead', { type: 'select', value: u.buyer && BUYERS.indexOf(u.buyer) >= 0 ? u.buyer : 'Priya Sharma', options: BUYERS }) + field('Booking date', { type: 'date', value: '13 Dec 2026' }) + field('Price before taxes, ₹', { type: 'number', value: String(Math.round(u.price * 100000)), req: true, help: 'List price of ' + u.id + '.' }) + field('Discount, ₹', { type: 'number', help: 'The manager sees it when approving.' }) + field('Payment plan', { type: 'select', value: 'Construction linked', options: ['Construction linked', 'Down payment', 'Flexi'] }) + field('Booking amount, ₹', { type: 'number', value: '200000' }) + field('Paid by', { type: 'select', value: 'UPI', options: ['UPI', 'Cheque', 'Bank transfer', 'Not paid yet'] })),
      onOk: function (v) { u.st = 'r'; u.buyer = v.Lead; BK.unshift({ no: 'BK-00' + (BK.length + 1), buyer: v.Lead, unit: u.id, project: u.project, date: v['Booking date'], value: u.price, paid: 0, next: 'As per the payment plan', status: 'Reserved', pay: 'Not paid', owner: D.me.name, wait: true }); paint(); } };
  });
  M.sheet('stock_addunit', function (id) {
    var u = id ? unit(id) : null;
    return {
      title: u ? 'Edit ' + u.id : 'Add a unit', ok: u ? 'Save unit' : 'Add unit', done: u ? 'Unit saved' : 'Unit added',
      body: form(field('Unit number', { value: u ? u.id : '', req: true }) + field('Kind', { type: 'select', value: u ? u.kind : 'Flat', options: ['Flat', 'Villa', 'Plot', 'Shop', 'Office', 'Other'] }) + field('Project', { type: 'select', value: u ? u.project : 'Skyline Towers', options: PROJ }) + field('Tower', { type: 'select', value: u ? u.tower : 'Tower A', options: ['Tower A', 'Tower B', 'Tower 1', 'No tower'] }) + field('Floor', { type: 'number', value: u ? String(u.floor) : '1' }) + field('Bedrooms', { type: 'number', value: u ? String(u.beds) : '2' }) + field('Carpet area, sq ft', { type: 'number', value: u ? String(u.carpet) : '' }) + field('Built-up area, sq ft', { type: 'number', value: u ? String(u.built) : '' }) + field('Listed for', { type: 'select', value: u && u.listing === 'rent' ? 'Rent' : 'Sale', options: ['Sale', 'Rent'] }) + field('List price or rent, ₹', { type: 'number', value: u ? String(u.listing === 'rent' ? u.rent : Math.round(u.price * 100000)) : '', req: true }) + field('Facing', { type: 'select', value: u ? u.facing : 'East', options: ['East', 'West', 'North', 'South'] }) + field('Status', { type: 'select', value: u ? ST[u.st][0] : 'Available', options: Object.keys(ST).map(function (k) { return ST[k][0]; }) })),
      onOk: function (v) {
        var rent = v['Listed for'] === 'Rent', amt = +String(v['List price or rent, ₹']).replace(/\D/g, ''), st = Object.keys(ST).filter(function (k) { return ST[k][0] === v.Status; })[0];
        var o = { id: v['Unit number'], kind: v.Kind, project: v.Project, tower: v.Tower, floor: +v.Floor, beds: +v.Bedrooms, carpet: +v['Carpet area, sq ft'], built: +v['Built-up area, sq ft'], listing: rent ? 'rent' : 'sale', price: rent ? 0 : amt / 100000, rent: rent ? amt : 0, facing: v.Facing, st: st };
        if (u) Object.assign(u, o); else add(o); paint();
      }
    };
  });
  M.sheet('stock_import', function () { return { title: 'Import units', ok: 'Use a sample file', done: 'Sample file read. 4 rows are good, 3 need a fix. Check them before you add.', body: '<p>Choose a CSV file with one unit on each line, up to 1,000 rows.</p><p class="m-muted">Columns: unit, tower, kind, bedrooms, carpet_sqft, builtup_sqft, listing, price</p>' + btns([btn('Choose file', { icon: 'upload', toast: 'Pick a CSV file from your phone' })]) + '<p class="m-muted">Nothing is added until you have checked the rows.</p>' }; });
  M.screen('inventory', {
    group: 'Stock', title: 'Inventory', sub: function () { return '131 of 412 units available'; }, kind: 'page', ws: ['inventory'],
    actions: [{ icon: 'share', label: 'Share price list', sheet: 'stock_share' }, { icon: 'dots', label: 'More stock actions', menu: 'stock_invmore' }],
    body: function () {
      var towers = S.proj === 'Skyline Towers' ? ['Tower A', 'Tower B'] : [], tw = towers.length ? S.tower : null;
      var all = units.filter(function (u) { return u.project === S.proj && (!tw || u.tower === tw) && !(S.proj === 'Green Meadows' && u.kind !== 'Villa'); });
      var scoped = all.filter(function (u) { return S.deal === 'All' || (S.deal === 'Rent') === (u.listing === 'rent'); });
      var shown = scoped.filter(function (u) { return S.ust === 'All' || u.st === S.ust; });
      var floors = []; shown.forEach(function (u) { if (floors.indexOf(u.floor) < 0) floors.push(u.floor); }); floors.sort(function (a, b) { return b - a; });
      var count = function (k) { return scoped.filter(function (u) { return u.st === k; }).length; };
      var label = S.proj + (tw ? ', ' + tw : S.proj === 'Lake Vista' ? ', Tower 1' : '');
      return pills('proj', PROJ, S.proj) + (towers.length ? pills('tower', towers, S.tower) : '') +
        card('', '<p><strong style="font-size:var(--text-xl)">' + all.filter(function (u) { return u.st === 'a'; }).length + '</strong> of ' + all.length + ' units available</p><p class="m-muted">' + label + '</p>' + stack(Object.keys(ST).map(function (k) { return [ST[k][0], count(k), '--st-' + ST[k][1]]; }))) +
        pills('ust', [['All', 'All']].concat(Object.keys(ST).filter(function (k) { return count(k) || S.ust === k; }).map(function (k) { return [k, ST[k][0] + ' ' + count(k)]; })), S.ust) +
        pills('deal', [['All', 'Sale and rent'], ['Sale', 'Sale'], ['Rent', 'Rent']], S.deal) +
        (floors.length ? floors.map(function (f) { return '<p class="m-muted">' + (f ? 'Floor ' + f : 'Villas') + '</p><div class="m-units">' + shown.filter(function (u) { return u.floor === f; }).sort(function (a, b) { return a.id.localeCompare(b.id, 'en', { numeric: true }); }).map(ubtn).join('') + '</div>'; }).join('') : M.banner('No unit matches. Choose another status or sale type.', 'amber'));
    },
    fab: { label: 'Add unit', sheet: 'stock_addunit' },
    empty: ['No units yet', 'Add units one at a time, or import a CSV file.', 'Add unit', { sheet: 'stock_addunit' }]
  });

  M.sheet('stock_unitfilter', function () {
    var f = function (l, k, o) { return field(l, { type: 'select', value: S[k], options: o }); };
    return { title: 'Filter units', ok: 'Show units', done: 'Filter applied', body: form(f('Project', 'lproj', ['All projects'].concat(PROJ)) + f('Tower', 'ltower', ['All towers', 'Tower A', 'Tower B', 'No tower', 'Tower 1']) + f('Type', 'ltype', ['All types', '2 BHK', '3 BHK', '4 BHK']) + f('Status', 'lst', ['All statuses'].concat(Object.keys(ST).map(function (k) { return ST[k][0]; }))) + f('Sale or rent', 'ldeal', ['Sale and rent', 'Sale', 'Rent'])) + btns([btn('Clear filters', { act: 'stock_clearunits' })]), onOk: function (v) { S.lproj = v.Project; S.ltower = v.Tower; S.ltype = v.Type; S.lst = v.Status; S.ldeal = v['Sale or rent']; paint(); } };
  });
  M.act('stock_clearunits', function () { S.lproj = 'All projects'; S.ltower = 'All towers'; S.ltype = 'All types'; S.lst = 'All statuses'; S.ldeal = 'Sale and rent'; M.close(); paint(); M.toast('Filters cleared'); });
  function filtered() {
    return units.filter(function (u) {
      return (S.lproj === 'All projects' || u.project === S.lproj) && (S.ltower === 'All towers' || u.tower === S.ltower) && (S.ltype === 'All types' || u.beds + ' BHK' === S.ltype) && (S.lst === 'All statuses' || ST[u.st][0] === S.lst) && (S.ldeal === 'Sale and rent' || (S.ldeal === 'Rent') === (u.listing === 'rent'));
    });
  }
  M.menu('stock_unitmore', function () { return { title: 'Unit list', items: [{ icon: 'grid', label: 'Grid view', go: 'inventory' }, { icon: 'download', label: 'Export', sheet: 'stock_export', arg: 'units|The ' + filtered().length + ' units shown by your search and filters.' }, { icon: 'upload', label: 'Import units', sheet: 'stock_import' }, { icon: 'clock', label: 'Hold days: 2', sheet: 'stock_holdrule' }, { icon: 'grid', label: 'Parking', go: 'parking' }, { icon: 'globe', label: 'Portal listings', go: 'listingsync' }] }; });
  M.sheet('stock_holdrule', function () { return { title: 'Hold rule', ok: 'Open Sales control', then: 'salescontrol', body: '<p>A hold lasts <b>2 days</b>. A check runs every hour. It warns the owner, then releases holds that have ended.</p><p class="m-muted">The rule is set in one place: Sales control, Hold rules.</p>' }; });
  M.screen('unitlist', {
    group: 'Stock', title: 'Unit list', sub: function () { return filtered().length + ' units'; }, kind: 'page', ws: ['unitlist'],
    actions: [{ icon: 'filter', label: 'Filter units', sheet: 'stock_unitfilter' }, { icon: 'dots', label: 'More unit actions', menu: 'stock_unitmore' }],
    body: function () {
      var f = filtered();
      return M.search('Search unit or buyer') + (f.length ? list(f.map(function (u) { return row({ icon: u.kind === 'Villa' ? 'home' : 'building', tone: ST[u.st][1] === 'grey' || ST[u.st][1] === 'violet' || ST[u.st][1] === 'teal' ? '' : ST[u.st][1], title: u.id, sub: u.beds + ' BHK, ' + u.built.toLocaleString('en-IN') + ' sq ft, ' + u.project + (u.buyer && u.buyer !== 'Booked buyer' ? '. ' + u.buyer : ''), tags: utag(u), end: '<b>' + uprice(u) + '</b>', go: 'unit/' + enc(u.id) }); })) : M.banner('No unit matches these filters. Clear a filter and try again.', 'amber'));
    },
    fab: { label: 'Add unit', sheet: 'stock_addunit' },
    empty: ['No units yet', 'Add units one at a time, or import a CSV file.', 'Add unit', { sheet: 'stock_addunit' }]
  });

  var OFFER = 'Open', DESC = '', INTEREST = { 'Priya Sharma': 'Interested', 'Arjun Reddy': 'Shortlisted' };
  M.act('stock_offer', function (el) { OFFER = el.dataset.arg; paint(); M.toast('Offer ' + OFFER.toLowerCase()); });
  M.sheet('stock_counter', function () { return { title: 'Counter offer', ok: 'Send counter', done: 'Counter offer saved', body: '<p class="m-muted">Priya Sharma: ₹1.04 Cr from the business.</p>' + form(field('Amount, in rupees', { type: 'number', req: true })) }; });
  M.sheet('stock_addoffer', function () { return toastSheet('Add offer', form(field('Buyer', { type: 'select', value: 'Priya Sharma', options: BUYERS.slice(0, 5) }) + field('Offered by', { type: 'select', value: 'Customer', options: ['Customer', 'Business'] }) + field('Amount, in rupees', { type: 'number', req: true })), 'Add offer', 'Offer added'); });
  M.sheet('stock_addbuyer', function (id) { return { title: 'Add an interested buyer', ok: 'Add buyer', done: 'Buyer added to this unit', body: form(field('Buyer', { type: 'select', value: 'Neha Kapoor', options: ['Neha Kapoor', 'Sana Joshi', 'Amit Mehta', 'Rahul Verma', 'Meera Rao'] }) + field('Interest', { type: 'select', value: 'Interested', options: ['Interested', 'Shortlisted', 'Visited', 'Rejected', 'Booked'] })), onOk: function (v) { INTEREST[v.Buyer] = v.Interest; paint(); } }; });
  M.sheet('stock_interest', function (n) { return { title: n, ok: 'Save', done: 'Interest saved', body: form(field('Interest', { type: 'select', value: INTEREST[n], options: ['Interested', 'Shortlisted', 'Visited', 'Rejected', 'Booked'] })) + btns([btn('Open lead', { go: 'lead/' + enc(n) })]), onOk: function (v) { INTEREST[n] = v.Interest; paint(); } }; });
  M.sheet('stock_describe', function (what) { return { title: 'Suggested description', ok: 'Use this text', cancel: 'Discard', done: 'Description saved', body: M.ai('Written from the facts on ' + what + '. Check it and edit it first.', byId[what] ? 'A ' + byId[what].beds + ' BHK home of ' + byId[what].built.toLocaleString('en-IN') + ' sq ft, ' + byId[what].facing.toLowerCase() + ' facing, in ' + byId[what].project + '.' : 'Homes in ' + what + ', close to work and schools, with a clubhouse and covered parking.'), onOk: function () { DESC = what; paint(); } }; });
  M.menu('stock_unitpage', function (id) {
    var u = unit(id);
    return { title: u.id, items: [{ icon: 'edit', label: 'Edit unit', sheet: 'stock_addunit', arg: u.id }, { icon: 'file', label: 'Short quotation', go: 'quotation/' + enc(u.id) }, { icon: 'globe', label: 'Portal listings', go: 'listingsync' }, { icon: 'trash', label: 'Delete unit', danger: true, confirm: 'Delete ' + u.id + '?|Its parking slot becomes free. The unit goes to the recycle bin.|Delete unit|Unit moved to the recycle bin|unitlist' }] };
  });
  function breakup(u) {
    if (u.id === 'A-1204') return [['Base price', '₹95,70,000', u.built.toLocaleString('en-IN') + ' sq ft'], ['Floor rise', '₹2,88,750', 'Floor 12'], ['Covered parking', '₹3,50,000', '1 slot'], ['Club and amenities', '₹2,91,250', 'One time'], ['Price before taxes', '₹1,05,00,000', '', true]];
    var total = Math.round(u.price * 100000);
    return [['Base price', rs(total - 641250), u.built.toLocaleString('en-IN') + ' sq ft'], ['Covered parking', '₹3,50,000', '1 slot'], ['Club and amenities', '₹2,91,250', 'One time'], ['Price before taxes', rs(total), '', true]];
  }
  M.screen('unit', {
    group: 'Stock', name: 'Unit page', title: function (c) { var u = unit(c.arg); return u.id + ', ' + u.beds + ' BHK'; }, sub: function (c) { return uwhere(unit(c.arg)); }, kind: 'page', ws: ['unit'],
    actions: function (c) { var u = unit(c.arg); return [{ icon: 'file', label: 'Cost sheet', go: 'costsheet/' + enc(u.id) }, { icon: 'dots', label: 'More unit actions', menu: 'stock_unitpage', arg: u.id }]; },
    body: function (c) {
      var u = unit(c.arg), main = u.id === 'A-1204';
      var status = u.st === 'h' ? M.banner('Held for ' + u.buyer + '. Frees itself in 1 day 20 hours.', 'amber', 'clock') : u.buyer && u.st !== 'a' && u.buyer !== 'Booked buyer' ? M.banner((u.st === 't' || u.st === 'x' || u.buyer === 'Company allotment' ? u.buyer : 'Buyer: ' + u.buyer) + '.', '', 'user') : '';
      var price = card('Price', (u.listing === 'rent' ? M.facts([['Rent', uprice(u)]]) : lines(breakup(u))) + '<p class="m-muted">Price list of 1 Dec.</p>', { link: ['Price list', { go: 'pricelist' }] });
      var offers = card('Offers', (main ? list([row({ icon: 'rupee', title: '₹1.01 Cr', sub: 'Round 1, from the customer: Priya Sharma, 10 Dec', tags: tag('Countered', 'amber') }), row({ icon: 'rupee', title: '₹1.04 Cr', sub: 'Round 2, from the business, 11 Dec', tags: tag(OFFER, OFFER === 'Accepted' ? 'green' : OFFER === 'Withdrawn' ? '' : 'blue') })]) + (OFFER === 'Open' ? btns([btn('Accept', { act: 'stock_offer', arg: 'Accepted' }), btn('Counter', { sheet: 'stock_counter' }), btn('Withdraw', { act: 'stock_offer', arg: 'Withdrawn' })]) : '') : '<p class="m-muted">No offers yet.</p>') + btns([btn('Add offer', { icon: 'plus', sheet: 'stock_addoffer' })]));
      var history = card('History', M.time(main ? [['clock', 'Hold ended, unit is available', '10 Dec, 6:00 pm, freed by itself'], ['lock', 'Held for Arjun Reddy by Sneha N.', '8 Dec, 6:00 pm, for 2 days'], ['rupee', 'Price changed from ₹1.03 Cr to ₹1.05 Cr', '1 Dec, new price list']] : [['rupee', 'Price set on the price list', '1 Dec, new price list'], ['plus', 'Unit added', 'Ravi Kumar']]));
      var buyers = card('Interested buyers', (main ? list(Object.keys(INTEREST).map(function (n) { var b = n === 'Priya Sharma' ? 'Budget ₹1.10 Cr' : n === 'Arjun Reddy' ? 'Budget ₹1.02 Cr' : 'Added today'; return row({ av: n, title: n, sub: b, tags: tag(INTEREST[n], 'blue'), sheet: 'stock_interest', arg: n }); })) : '<p class="m-muted">No buyer linked yet.</p>') + btns([btn('Add buyer', { icon: 'plus', sheet: 'stock_addbuyer', arg: u.id }), btn('Find buyers', { icon: 'search', go: 'matching' })]));
      return '<div style="display:flex;justify-content:space-between;align-items:center">' + utag(u) + '<strong style="font-size:var(--text-xl)">' + uprice(u) + '</strong></div>' + status +
        M.tabs([['Details', card('', M.facts([['Kind', u.kind + ', ' + u.beds + ' bedrooms'], ['Carpet', u.carpet.toLocaleString('en-IN') + ' sq ft'], ['Built-up', u.built.toLocaleString('en-IN') + ' sq ft'], ['Listed for', u.listing === 'rent' ? 'Rent' : 'Sale'], ['Facing', u.facing]])) +
          card('Floor plan', plan(u.beds + ' BHK floor plan') + btns([btn('Add floor plan', { icon: 'upload', toast: 'Choose a PNG, JPG or PDF up to 9 MB' })])) + card('Photos', btns([btn('Add photo', { icon: 'camera', toast: 'Choose a PNG, JPG or PDF up to 9 MB' })])) +
          card('Description', (DESC === u.id ? '<p>A ' + u.beds + ' BHK home of ' + u.built.toLocaleString('en-IN') + ' sq ft, ' + u.facing.toLowerCase() + ' facing.</p>' : '<p class="m-muted">No description yet.</p>') + btns([btn('Suggest a description', { icon: 'bolt', sheet: 'stock_describe', arg: u.id })]))], ['Price', price + offers], ['Buyers', buyers], ['History', history]]);
    },
    mount: keep,
    footer: function (c) {
      var u = unit(c.arg);
      if (u.st === 'a') return btn('Hold', { icon: 'clock', sheet: 'stock_hold', arg: u.id }) + btn('Book', { kind: 'primary', sheet: 'stock_book', arg: u.id });
      if (u.st === 'h') return btn('Release', { sheet: 'stock_release', arg: u.id }) + btn('Book', { kind: 'primary', sheet: 'stock_book', arg: u.id });
      return btn('Cost sheet', { icon: 'file', go: 'costsheet/' + enc(u.id) });
    }
  });

  var SLOTS = []; (function () { var a = { 1: 'A-1403', 2: 'A-1102', 3: 'B-0601', 5: 'A-1401', 6: 'A-1203', 9: 'A-1302', 10: 'A-1402' }; for (var i = 1; i <= 24; i++) SLOTS.push({ id: 'P-' + (i < 10 ? '0' : '') + i, unit: a[i] || '', blocked: i === 12 || i === 13 }); })();
  function slotst(s) { return s.unit ? 'Assigned' : s.blocked ? 'Blocked' : 'Free'; }
  M.sheet('stock_slot', function (id) {
    var s = SLOTS.filter(function (x) { return x.id === id; })[0];
    if (s.unit) return { title: 'Slot ' + s.id, ok: 'Free the slot', done: s.id + ' is free', body: '<p>Assigned to ' + s.unit + '.</p>' + btns([btn('Open unit', { go: 'unit/' + s.unit })]), onOk: function () { s.unit = ''; paint(); } };
    if (s.blocked) return { title: 'Slot ' + s.id, ok: 'Open the slot', done: s.id + ' is open', body: '<p>Blocked. It cannot be assigned until it is opened again.</p>', onOk: function () { s.blocked = false; paint(); } };
    return { title: 'Slot ' + s.id, ok: 'Assign', done: s.id + ' assigned', body: form(field('Assign to unit', { type: 'select', options: units.filter(function (u) { return u.project === 'Skyline Towers' && !SLOTS.some(function (x) { return x.unit === u.id; }); }).slice(0, 12).map(function (u) { return u.id; }), req: true })) + btns([btn('Block slot', { sheet: 'stock_block', arg: s.id })]), onOk: function (v) { s.unit = v['Assign to unit']; paint(); } };
  });
  M.sheet('stock_block', function (id) { var s = SLOTS.filter(function (x) { return x.id === id; })[0]; return { title: 'Block ' + id + '?', ok: 'Block slot', done: id + ' blocked', body: '<p>Nobody can assign it until you open it again.</p>', onOk: function () { s.blocked = true; paint(); } }; });
  M.sheet('stock_addslots', function () { return { title: 'Add slots', ok: 'Add slots', done: 'Slots added', body: form(field('How many', { type: 'number', value: '4', req: true })), onOk: function (v) { var n = Math.min(+v['How many'] || 0, 24); for (var i = 0; i < n; i++) SLOTS.push({ id: 'P-' + (SLOTS.length + 1), unit: '', blocked: false }); paint(); } }; });
  M.screen('parking', {
    group: 'Stock', title: 'Parking', sub: 'Skyline Towers, no prices here', kind: 'page', ws: ['parking'],
    actions: [{ icon: 'file', label: 'Unit list', go: 'unitlist' }, { icon: 'plus', label: 'Add slots', sheet: 'stock_addslots' }],
    body: function () {
      var n = function (s) { return SLOTS.filter(function (x) { return slotst(x) === s; }).length; };
      return M.chips(['All ' + SLOTS.length, 'Free', 'Assigned', 'Blocked']) + legend([['Free', n('Free'), '--st-green'], ['Assigned', n('Assigned'), '--st-blue'], ['Blocked', n('Blocked'), '--st-red']]) +
        '<div class="m-units">' + SLOTS.map(function (s) { var st = slotst(s); return '<button type="button" class="m-unit' + (st === 'Assigned' ? ' m-unit--booked' : '') + '"' + (st === 'Blocked' ? ' style="background:var(--st-red-bg);color:var(--st-red-fg)"' : '') + ' data-sheet="stock_slot" data-arg="' + s.id + '" data-tags="' + st + '">' + s.id + '<small>' + (s.unit || st) + '</small></button>'; }).join('') + '</div>' +
        '<p class="m-muted">A slot belongs to one unit at most. It is freed when the unit is deleted.</p>';
    },
    empty: ['No parking slots yet', 'Add slots, then assign each one to a unit.', 'Add slots', { sheet: 'stock_addslots' }]
  });

  /* ---------- projects ---------- */
  var PI = {
    'Skyline Towers': { kind: 'Residential', loc: 'Gachibowli', launch: 'March 2025', rera: 'P0240000XXXX (sample)', geo: '17.4401, 78.3489', desc: '2, 3 and 4 BHK homes in two towers on 4.2 acres, a short drive from the financial district.' },
    'Green Meadows': { kind: 'Plotted', loc: 'Kondapur', launch: 'June 2023', rera: 'P0240000XXXX (sample)', geo: '17.4700, 78.3570', desc: 'Villas and flats in Kondapur, with open green space.' },
    'Lake Vista': { kind: 'Residential', loc: 'Narsingi', launch: 'January 2027', rera: 'Applied for', geo: '17.3890, 78.3560', desc: '2 and 3 BHK homes in one tower by the lake at Narsingi.' }
  };
  function proj(n) { return D.projects.filter(function (p) { return p.name === n; })[0] || D.projects[0]; }
  M.sheet('stock_project', function (n) {
    var p = n ? proj(n) : null, i = p ? PI[p.name] : null;
    return toastSheet(p ? 'Edit ' + p.name : 'Add a project', form(field('Name', { value: p ? p.name : '', req: true }) + field('Type', { type: 'select', value: i ? i.kind : 'Residential', options: ['Residential', 'Commercial', 'Mixed', 'Plotted', 'Other'] }) + field('Status', { type: 'select', value: p ? p.status : 'Upcoming', options: ['Upcoming', 'Active', 'Completed', 'On hold', 'Archived'] }) + field('RERA number', { value: i ? i.rera : '' }) + field('Launch month and year', { value: i ? i.launch : '' }) + field('Possession month and year', { value: p ? p.possession : '' }) + field('Location', { value: i ? i.loc : '' })), p ? 'Save project' : 'Add project', p ? 'Project saved' : 'Project added');
  });
  M.sheet('stock_brochure', function () { return toastSheet('Read a brochure or price sheet', '<p>Choose a PDF or picture, up to 25 MB.</p>' + btns([btn('Choose file', { icon: 'upload', toast: 'Pick a file from your phone' })]) + '<p class="m-muted">The project and units are filled in for you to check. Nothing is added until you press Create.</p>', 'Use a sample brochure', 'Sample brochure read. Check the details before you create.'); });
  M.sheet('stock_draft', function (n) { return { title: 'Message to ' + n, ok: 'Open WhatsApp', cancel: 'Discard', done: 'Opening WhatsApp', body: form(field('Message', { type: 'area', value: 'Hello ' + n.split(' ')[0] + ', we have a home that fits what you asked for. Would you like to see it this week?' })) + '<p class="m-muted">A draft. No price or discount is promised. You send it.</p>' }; });
  M.screen('projects', {
    group: 'Stock', title: 'Projects', sub: '3 projects', kind: 'page', ws: ['projects'],
    actions: [{ icon: 'file', label: 'Read a brochure', sheet: 'stock_brochure' }, { icon: 'dots', label: 'More stock actions', menu: 'stock_invmore' }],
    body: function () {
      return M.chips(['All statuses', 'Upcoming', 'Active', 'Completed', 'On hold', 'Archived']) + D.projects.map(function (p) {
        var i = PI[p.name];
        return '<section class="m-card" data-tags="' + p.status + '">' + STACK + '<div class="m-photo" style="height:96px">' + ART + '</div><div class="m-head"><h2>' + p.name + '</h2>' + tag(p.status, p.status === 'Upcoming' ? 'blue' : 'green') + '</div><p class="m-muted">' + i.loc + ', Hyderabad. ' + i.kind + '.</p>' + M.progress(Math.round((p.units - p.avail) / p.units * 100), p.units - p.avail + ' of ' + p.units + ' taken') + M.facts([['Available', p.avail + ' of ' + p.units + ' units'], ['Price', p.price], ['Possession', p.possession], ['RERA', i.rera]]) + btns([btn('Open', { go: 'project/' + enc(p.name) }), btn('Units', { go: 'unitlist' }), btn('Edit', { icon: 'edit', sheet: 'stock_project', arg: p.name })]) + '</div></section>';
      }).join('') +
        card('Slow-moving stock', '<p class="m-muted">Suggested by AI. Why it is here and who may want it.</p>' + list([['B-1504', '4 BHK, 120 days unsold', 'Rahul Verma', 'Asked for 4 BHK and has ₹1.6 Cr budget'], ['A-1204', '3 BHK, 96 days unsold', 'Sana Joshi', 'Wants 3 BHK in Gachibowli'], ['A-1008', '2 BHK for rent, 60 days', 'Amit Mehta', 'Asked about ready to move homes']].map(function (s) { return row({ icon: 'clock', tone: 'amber', title: s[0] + ' for ' + s[2], sub: s[1] + '. ' + s[3], end: btn('Draft', { sheet: 'stock_draft', arg: s[2] }) }); })));
    },
    fab: { label: 'Add project', sheet: 'stock_project' },
    empty: ['No projects yet', 'Add a project, or read one from a brochure.', 'Add project', { sheet: 'stock_project' }]
  });

  var AMEN = ['Clubhouse', 'Swimming pool', 'Gym', 'Children’s play area', 'Jogging track', 'Power backup', 'Covered parking', '24 hour security', 'Rainwater harvesting'];
  var TOWER = [['Tower A', 14, 8, '48 units listed, 14 available'], ['Tower B', 15, 6, '4 units listed, 3 available']];
  M.sheet('stock_amen', function () { return { title: 'Amenities', ok: 'Save', done: 'Amenities saved', body: form(field('Amenities', { type: 'multi', value: AMEN.join(', '), options: ['Clubhouse', 'Swimming pool', 'Gym', 'Children’s play area', 'Jogging track', 'Power backup', 'Covered parking', '24 hour security', 'Rainwater harvesting', 'Lift', 'Indoor games'] })), onOk: function (v) { AMEN = v.Amenities ? v.Amenities.split(', ') : []; paint(); } }; });
  M.sheet('stock_tower', function (n) {
    var t = TOWER.filter(function (x) { return x[0] === n; })[0];
    return toastSheet(t ? 'Edit ' + n : 'Add tower', form(field('Name', { value: t ? t[0] : '', req: true }) + field('Floors', { type: 'number', value: t ? String(t[1]) : '' }) + field('Units on a floor', { type: 'number', value: t ? String(t[2]) : '' })), t ? 'Save tower' : 'Add tower', t ? 'Tower saved' : 'Tower added');
  });
  M.menu('stock_towermenu', function (n) { return { title: n, items: [{ icon: 'edit', label: 'Edit tower', sheet: 'stock_tower', arg: n }, { icon: 'grid', label: 'See units', go: 'inventory' }, { icon: 'trash', label: 'Delete tower', danger: true, toast: n + ' has units. Move or delete them first.' }] }; });
  M.screen('project', {
    group: 'Stock', name: 'Project page', title: function (c) { return proj(c.arg).name; }, sub: function (c) { var i = PI[proj(c.arg).name]; return i.kind + ' in ' + i.loc; }, kind: 'page', ws: ['project'],
    actions: function (c) { var n = proj(c.arg).name; return [{ icon: 'copy', label: 'Copy link', toast: 'The project link was copied' }, { icon: 'edit', label: 'Edit project', sheet: 'stock_project', arg: n }]; },
    body: function (c) {
      var p = proj(c.arg), i = PI[p.name], sky = p.name === 'Skyline Towers', st = PSTAT.filter(function (x) { return x[0] === p.name; })[0];
      return M.tabs([
        ['Overview', card('', photos(sky ? ['Front view', 'Clubhouse', 'Sample flat'] : ['Front view', 'Entrance']) + btns([btn('Add photo', { icon: 'camera', toast: 'Choose a PNG, JPG or PDF up to 9 MB' })])) +
          card('About', M.facts([['Type', i.kind], ['Status', p.status], ['Launch', i.launch], ['Possession', p.possession], ['Units', p.avail + ' of ' + p.units + ' available'], ['Price', p.price], ['RERA', i.rera]])) +
          card('This month', M.kpis([['New leads', st[6], 'December', { go: 'leads' }], ['Site visits', st[7], 'December', { go: 'visits' }], ['Bookings', st[5], p.name === 'Skyline Towers' ? '₹1.09 Cr' : p.name === 'Green Meadows' ? '₹3.29 Cr' : '₹72 L', { go: 'bookings' }], ['On hold now', st[4], 'units', { go: 'inventory' }]])) +
          card('Description', '<p>' + i.desc + '</p>' + btns([btn('Suggest a description', { icon: 'bolt', sheet: 'stock_describe', arg: p.name })])) +
          card('Amenities', '<div style="display:flex;flex-wrap:wrap;gap:var(--space-2xs)">' + AMEN.map(function (a) { return tag(a, ''); }).join('') + '</div>', { link: ['Edit list', { sheet: 'stock_amen' }] }) +
          card('Location', '<div class="m-photo" style="height:110px">' + M.ico('pin') + '</div><p>' + i.loc + ', Hyderabad<br><span class="m-muted">' + i.geo + '</span></p>' + btns([copy('Copy map link', 'Map link copied'), btn('Move pin', { icon: 'pin', sheet: 'stock_project', arg: p.name })]))],
        ['Towers', (sky ? list(TOWER.map(function (t) { return row({ icon: 'building', title: t[0], sub: t[1] + ' floors, ' + t[2] + ' on each. ' + t[3], end: M.ico('dots'), menu: 'stock_towermenu', arg: t[0] }); })) : list([row({ icon: 'building', title: p.name === 'Lake Vista' ? 'Tower 1' : 'Villas and flats', sub: p.units + ' units, ' + p.avail + ' available', go: 'inventory' })])) + btns([btn('Add tower', { icon: 'plus', sheet: 'stock_tower' })]) + card('Floor plans', plan('3 BHK floor plan') + btns([btn('Add floor plan', { icon: 'upload', toast: 'Choose a PNG, JPG or PDF up to 9 MB' })]))],
        ['Documents', list((sky ? [['Skyline brochure.pdf', '8.2 MB'], ['Floor plans, 2 BHK.pdf', '2.4 MB'], ['Floor plans, 3 BHK.pdf', '3.1 MB']] : [[p.name + ' brochure.pdf', '4 MB']]).map(function (f) { return row({ icon: 'file', title: f[0], sub: f[1], end: btn('Share', { toast: 'The link to ' + f[0] + ' was copied' }) }); })) + btns([btn('See all documents', { go: 'documents' }), btn('See bookings', { go: 'bookings' })])]]);
    },
    mount: keep,
    footer: function () { return btn('Price list', { icon: 'rupee', go: 'pricelist' }) + btn('See units', { kind: 'primary', go: 'inventory' }); }
  });

  /* ---------- bookings ---------- */
  M.menu('stock_bkmore', function () { return { title: 'Bookings', items: [{ icon: 'download', label: 'Export', sheet: 'stock_export', arg: 'bookings|The ' + BK.length + ' bookings shown by your search and filters.' }, { icon: S.hide ? 'eye' : 'lock', label: S.hide ? 'Preview as admin' : 'Preview as agent without values', sheet: 'stock_preview' }, { icon: 'building', label: 'Projects', go: 'projects' }, { icon: 'grid', label: 'Inventory', go: 'inventory' }] }; });
  M.sheet('stock_preview', function () { return { title: 'Preview as', ok: 'Show', body: form(field('Preview as', { type: 'select', value: S.hide ? 'Agent without booking values' : 'Admin, sees values', options: ['Admin, sees values', 'Agent without booking values'] })), onOk: function (v) { S.hide = v['Preview as'] !== 'Admin, sees values'; paint(); } }; });
  M.act('stock_needs', function () { var c = document.querySelector('.m-view [data-chip="Needs approval"]'); if (c) c.click(); });
  M.screen('bookings', {
    group: 'Stock', title: 'Bookings', sub: '4 this month, ₹5.10 Cr agreed value', kind: 'page', ws: ['bookings'],
    actions: [{ icon: 'dots', label: 'More booking actions', menu: 'stock_bkmore' }],
    body: function () {
      var wait = BK.filter(function (b) { return b.wait; }).length;
      return M.banner('2 payments are overdue. Open the booking to follow up.', 'red', 'alert') + (wait ? M.banner(wait + (wait === 1 ? ' booking waits' : ' bookings wait') + ' for a manager. Open one to approve or reject it.', 'amber', 'clock') + M.link('Show them', { act: 'stock_needs' }) : '') +
        M.search('Search buyer, unit or number') + M.chips(['All statuses', 'Needs approval', 'Negotiation', 'Reserved', 'Booked', 'Completed', 'Cancelled']) +
        list(BK.map(function (b) { return row({ av: b.buyer, title: b.buyer, sub: b.no + ', ' + b.unit + ', ' + b.project + '. Next: ' + (S.hide ? 'hidden' : b.next), tags: tag(b.status, STATUSTONE[b.status]) + (b.wait ? tag('Needs approval', 'amber') : '') + tag(b.pay, PAYTONE[b.pay]), end: '<b>' + (S.hide ? 'Hidden' : money(b.value)) + '</b>' + b.date.replace(' 2026', ''), go: 'booking/' + b.no, filter: b.status + (b.wait ? '|Needs approval' : '') }); }));
    },
    fab: { label: 'New booking', go: 'newbooking' },
    empty: ['No bookings yet', 'Book a unit for a buyer and it shows here.', 'New booking', { go: 'newbooking' }]
  });

  var DOCS_BK = [['booking-form-signed.pdf', 'Booking form'], ['pan-meera.jpg', 'ID proof'], ['receipt-SD-2026-0412.pdf', 'Receipt']];
  M.sheet('stock_pay', function (no) {
    var b = bk(no);
    return { title: 'Record payment', ok: 'Record payment', done: 'Payment recorded', body: form(field('Amount received, in rupees', { type: 'number', req: true }) + field('Paid by', { type: 'select', value: 'Bank transfer', options: ['Bank transfer', 'Cheque', 'UPI', 'Loan disbursal'] }) + field('Reference number')) + '<p class="m-muted">VelBEE only records it. Money is collected in your own bank account.</p>', onOk: function (v) { b.paid += (+String(v['Amount received, in rupees']).replace(/\D/g, '') || 0) / 100000; b.pay = b.paid >= b.value ? 'Paid in full' : 'Part paid'; paint(); } };
  });
  M.sheet('stock_status', function (no) { var b = bk(no); return { title: 'Change status', ok: 'Save status', done: 'Status saved', body: form(field('Status', { type: 'select', value: b.status, options: ['Negotiation', 'Reserved', 'Booked', 'Completed'] })), onOk: function (v) { b.status = v.Status; paint(); } }; });
  M.sheet('stock_paystatus', function (no) { var b = bk(no); return { title: 'Payment status', ok: 'Save', done: 'Payment status saved', body: form(field('As told by your accounts', { type: 'select', value: b.pay, options: ['Not paid', 'Part paid', 'Payment overdue', 'Paid in full'] })) + '<p class="m-muted">Recorded only. VelBEE does not collect or check money.</p>', onOk: function (v) { b.pay = v['As told by your accounts']; paint(); } }; });
  M.sheet('stock_cancelbk', function (no) { var b = bk(no); return { title: 'Cancel ' + b.no + '?', ok: 'Cancel booking', cancel: 'Keep booking', danger: true, done: 'Booking cancelled. ' + b.unit + ' is available again.', body: '<p>The unit becomes available again. The booking stays in the list as cancelled.</p>' + form(field('Reason', { type: 'area', req: true })), onOk: function () { b.status = 'Cancelled'; b.wait = false; if (byId[b.unit]) { byId[b.unit].st = 'a'; byId[b.unit].buyer = ''; } paint(); } }; });
  M.sheet('stock_approve', function (no) { var b = bk(no); return { title: 'Approve ' + b.no + '?', ok: 'Approve booking', done: 'Booking approved', body: M.facts([['Buyer', b.buyer], ['Unit', b.unit], ['Price', money(b.value)], ['Discount', b.no === 'BK-0009' ? '₹6 L' : b.no === 'BK-0008' ? '₹1.5 L' : 'None'], ['Asked by', b.owner]]), onOk: function () { b.wait = false; b.status = 'Booked'; if (byId[b.unit]) byId[b.unit].st = 'b'; paint(); } }; });
  M.sheet('stock_reject', function (no) { var b = bk(no); return { title: 'Reject ' + b.no + '?', ok: 'Reject booking', danger: true, done: 'Booking rejected', body: form(field('Reason', { type: 'area', req: true })) + '<p class="m-muted">' + esc(b.owner) + ' sees your reason.</p>', onOk: function () { b.wait = false; b.status = 'Cancelled'; if (byId[b.unit]) { byId[b.unit].st = 'a'; byId[b.unit].buyer = ''; } paint(); } }; });
  M.sheet('stock_upload_bk', function () { return { title: 'Upload to booking', ok: 'Upload', done: 'Document added', body: form(field('Document type', { type: 'select', value: 'Booking form', options: ['Booking form', 'Receipt', 'Agreement', 'ID proof', 'Other'] })) + btns([btn('Choose file', { icon: 'upload', toast: 'Pick a file from your phone' })]), onOk: function (v) { DOCS_BK.push([v['Document type'].toLowerCase().replace(/ /g, '-') + '.pdf', v['Document type']]); paint(); } }; });
  M.menu('stock_bkdoc', function (n) { return { title: n, items: [{ icon: 'eye', label: 'View', toast: 'Only checked pictures are previewed. Other files are downloaded to open.' }, { icon: 'download', label: 'Download', toast: n + ' saved to your downloads' }, { icon: 'trash', label: 'Delete', danger: true, sheet: 'stock_deldoc', arg: n }] }; });
  M.sheet('stock_deldoc', function (n) { return { title: 'Delete this document?', ok: 'Delete document', danger: true, done: 'Document deleted', body: '<p>' + esc(n) + ' is removed from the booking.</p>', onOk: function () { DOCS_BK = DOCS_BK.filter(function (d) { return d[0] !== n; }); paint(); } }; });
  M.menu('stock_bkpage', function (no) { var b = bk(no); return { title: b.no, items: [{ icon: 'file', label: 'Make receipt', go: 'receipt/' + b.no }, { icon: 'edit', label: 'Change status', sheet: 'stock_status', arg: b.no }, { icon: 'rupee', label: 'Payment status', sheet: 'stock_paystatus', arg: b.no }, { icon: 'x', label: 'Cancel booking', danger: true, sheet: 'stock_cancelbk', arg: b.no }] }; });
  function schedule(b) {
    var v = b.value * 100000, first = b.no === 'BK-0007' ? 200000 : Math.min(200000, v), ag = Math.round(v * 0.2), sl = Math.round(v * 0.15), last = v - first - ag - sl * 4;
    var left = Math.round(b.paid * 100000);
    var items = [['Booking amount', 'Was due ' + b.date, first], ['Agreement, 20%', 'Due 27 Dec 2026', ag], ['Foundation slab, 15%', 'Due Mar 2027', sl], ['4th floor slab, 15%', 'Due Jun 2027', sl], ['9th floor slab, 15%', 'Due Sep 2027', sl], ['14th floor slab, 15%', 'Due Dec 2027', sl], ['Possession', 'Due Jun 2028', last]];
    return items.map(function (it, i) { var st = left >= it[2] ? 'Paid' : i <= 1 ? (b.pay === 'Payment overdue' ? 'Overdue' : 'Due') : 'Later'; left = Math.max(0, left - it[2]); return row({ icon: st === 'Paid' ? 'check' : 'clock', tone: st === 'Paid' ? 'green' : st === 'Overdue' ? 'red' : st === 'Due' ? 'amber' : '', title: it[0], sub: it[1], end: '<b>' + (S.hide ? 'Hidden' : rs(it[2])) + '</b>' + st }); });
  }
  M.screen('booking', {
    group: 'Stock', name: 'Booking', title: function (c) { return bk(c.arg).buyer + ', ' + bk(c.arg).unit; }, sub: function (c) { var b = bk(c.arg); return b.no + ', ' + b.project; }, kind: 'page', ws: ['booking'],
    actions: function (c) { return [{ icon: 'dots', label: 'More booking actions', menu: 'stock_bkpage', arg: bk(c.arg).no }]; },
    body: function (c) {
      var b = bk(c.arg), steps = ['Negotiation', 'Reserved', 'Approval', 'Booked', 'Completed'];
      var at = { Negotiation: 0, Reserved: 1, Booked: 3, Completed: 4, Cancelled: -1 }[b.status];
      var stepper = '<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px">' + steps.map(function (s, i) { var done = i <= at, now = b.wait && i === 2; return '<div style="text-align:center;font-size:var(--text-2xs);color:var(--color-muted)"><i style="display:block;height:6px;border-radius:var(--radius-pill);margin-bottom:4px;background:var(' + (now ? '--st-amber' : done ? '--color-brand-500' : '--color-paper-3') + ')"></i>' + s + '</div>'; }).join('') + '</div>';
      var money_ = card('Money', M.facts([['Agreed value', bval(b.value)], ['Paid so far', bval(b.paid)], ['Balance', bval(b.value - b.paid)], ['Next due', S.hide ? 'Hidden' : b.next]]) + '<p style="margin-top:var(--space-sm)">' + tag(b.pay, PAYTONE[b.pay]) + ' <span class="m-muted">as told by your accounts</span></p>' + '<p class="m-muted">Recorded only. VelBEE does not collect or check money.</p>');
      var docs = list(DOCS_BK.map(function (d) { var n = b.no === 'BK-0007' ? d[0] : d[0].replace('meera', b.buyer.split(' ')[0].toLowerCase()); return row({ icon: 'file', title: n, sub: d[1], end: M.ico('dots'), menu: 'stock_bkdoc', arg: d[0] }); })) + btns([btn('Upload', { icon: 'upload', sheet: 'stock_upload_bk' })]);
      var hist = card('History', M.time([['file', 'Receipt added', b.date + ', by ' + b.owner], ['rupee', 'Token payment recorded', b.date + ', by ' + b.owner], ['check', 'Status is ' + b.status.toLowerCase(), b.date + ', by ' + b.owner], ['plus', 'Booking made, ' + b.unit, (b.no === 'BK-0007' ? '11 Dec 2026' : b.date) + ', by ' + b.owner]]));
      return '<div>' + tag(b.status, STATUSTONE[b.status]) + '</div>' + stepper +
        (b.wait ? card('Manager approval', '<p class="m-muted">Asked by ' + b.owner.replace(/\.$/, '') + '. Discount ' + (b.no === 'BK-0009' ? '₹6 L' : b.no === 'BK-0008' ? '₹1.5 L' : 'none') + '.</p>' + btns([btn('Reject', { sheet: 'stock_reject', arg: b.no }), btn('Approve', { sheet: 'stock_approve', arg: b.no })])) : '') +
        M.tabs([['Money', money_ + M.head('Payment schedule') + list(schedule(b))], ['Documents', docs], ['History', hist]]) +
        card('Links', list([row({ av: b.buyer, title: b.buyer, sub: 'Sales person ' + b.owner.replace(/\.$/, '') + '. Booked on ' + b.date, go: 'lead/' + enc(b.buyer) }), row({ icon: 'building', title: 'Unit ' + b.unit, sub: b.project, go: 'unit/' + enc(b.unit) }), row({ icon: 'globe', title: 'Buyer room', sub: 'What the buyer sees', go: 'buyerroom' })]));
    },
    mount: keep,
    footer: function (c) { var b = bk(c.arg); return btn('Make receipt', { icon: 'file', go: 'receipt/' + b.no }) + btn('Record payment', { kind: 'primary', sheet: 'stock_pay', arg: b.no }); }
  });

  /* new booking, one step at a time */
  var PLANS = [['Construction linked', '20% at agreement, the rest as each slab is cast.'], ['Down payment', '90% in 45 days, 10% at possession.'], ['Flexi', '40% now, 60% at possession.']];
  var NBSTEPS = ['Buyer details', 'Unit and price', 'Payment plan', 'Check and save'];
  function nbv(k, d) { return S.nbv[k] !== undefined ? S.nbv[k] : d; }
  function nbRead() { document.querySelectorAll('.m-view [data-name]').forEach(function (f) { S.nbv[f.dataset.name] = f.dataset.pick ? f.dataset.value : f.value; }); var p = document.querySelector('.m-view input[name=stock_plan]:checked'); if (p) S.nbv.plan = p.parentNode.textContent.trim(); var w = document.querySelector('.m-view .switch input'); if (w) S.nbv.send = w.checked; }
  function nbUnit(v) { return unit(String(v || nbv('Unit', 'A-1401')).split(',')[0]); }
  M.act('stock_nbback', function () { nbRead(); S.nb--; paint(); document.querySelector('.m-scroll').scrollTop = 0; });
  M.act('stock_nbnext', function () {
    nbRead();
    var bad = null;
    document.querySelectorAll('.m-view [data-req]').forEach(function (f) { var miss = !String(f.dataset.pick ? f.dataset.value : f.value).trim(); f.setAttribute('aria-invalid', miss); var h = f.parentNode.querySelector('.help'); if (h) { h.className = 'help' + (miss ? ' help--error' : ''); h.textContent = miss ? 'Add ' + f.parentNode.querySelector('label').textContent.toLowerCase() + ' to continue.' : ''; } if (miss && !bad) bad = f; });
    if (bad) { bad.focus(); return; }
    S.nb++; paint(); document.querySelector('.m-scroll').scrollTop = 0;
  });
  M.act('stock_nbsave', function () {
    var u = nbUnit(), no = 'BK-00' + (BK.length + 1), name = S.nbv['Buyer name'] || 'New buyer';
    BK.unshift({ no: no, buyer: name, unit: u.id, project: u.project, date: '13 Dec 2026', value: u.price, paid: 0, next: 'As per the payment plan', status: 'Reserved', pay: 'Not paid', owner: D.me.name, wait: true });
    u.st = 'r'; u.buyer = name; S.nb = 1; S.nbv = {}; M.go('booking/' + no); M.toast('Booking saved. A manager approves it next.');
  });
  M.screen('newbooking', {
    group: 'Stock', title: 'New booking', sub: function () { return 'Step ' + S.nb + ' of 4, ' + NBSTEPS[S.nb - 1].toLowerCase(); }, kind: 'full', ws: ['newbooking'],
    actions: [{ icon: 'x', label: 'Cancel booking form', go: 'bookings' }],
    body: function (c) {
      if (c.arg && S.nbarg !== c.arg) { var u0 = unit(c.arg); S.nbarg = c.arg; S.nbv.Unit = u0.id; S.nbv.Project = u0.project; }
      var head = '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px">' + [1, 2, 3, 4].map(function (i) { return '<i style="height:6px;border-radius:var(--radius-pill);background:var(' + (i <= S.nb ? '--color-brand-500' : '--color-paper-3') + ')"></i>'; }).join('') + '</div>';
      if (S.nb === 1) return head + form(field('Buyer name', { value: nbv('Buyer name', ''), req: true }) + field('Co-buyer name', { value: nbv('Co-buyer name', '') }) + field('Phone', { type: 'tel', value: nbv('Phone', ''), placeholder: '+91', req: true }) + field('Email', { type: 'email', value: nbv('Email', '') }) + field('Address', { value: nbv('Address', ''), placeholder: 'Kondapur, Hyderabad 500084' }) + field('PAN', { value: nbv('PAN', ''), help: 'Needed for the agreement. You can add it later.' }) + field('Paying with', { type: 'select', value: nbv('Paying with', 'Home loan'), options: ['Home loan', 'Own funds', 'Part loan, part own funds'] }));
      if (S.nb === 2) {
        var u = nbUnit(), opts = units.filter(function (x) { return x.project === nbv('Project', 'Skyline Towers') && (x.st === 'a' || x.st === 'h' || x.id === u.id); }).map(function (x) { return x.id + ', ' + x.beds + ' BHK, ' + (x.st === 'h' ? 'on hold for ' + x.buyer : ST[x.st][0].toLowerCase()); });
        return head + form(field('Project', { type: 'select', value: nbv('Project', 'Skyline Towers'), options: PROJ }) + field('Unit', { type: 'select', value: u.id + ', ' + u.beds + ' BHK, ' + (u.st === 'h' ? 'on hold for ' + u.buyer : ST[u.st][0].toLowerCase()), options: opts, req: true }) + field('Price before taxes, ₹', { type: 'number', value: nbv('Price before taxes, ₹', String(Math.round(u.price * 100000))), req: true, help: 'Taken from the unit. Change it only if agreed.' }) + field('Discount, ₹', { type: 'number', value: nbv('Discount, ₹', ''), help: 'The manager sees it when approving.' }) + field('Parking', { type: 'select', value: nbv('Parking', '1 covered, included'), options: ['1 covered, included', '2 covered, add ₹3,50,000'] }) + field('Booking date', { type: 'date', value: nbv('Booking date', '13 Dec 2026') }));
      }
      if (S.nb === 3) return head + card('Payment plan', PLANS.map(function (p, i) { return '<div>' + M.check(p[0], nbv('plan', PLANS[0][0]) === p[0], 'radio', 'stock_plan') + '<p class="m-muted">' + p[1] + '</p></div>'; }).join('')) + form(field('Booking amount, ₹', { type: 'number', value: nbv('Booking amount, ₹', '200000'), req: true }) + field('Paid by', { type: 'select', value: nbv('Paid by', 'UPI'), options: ['UPI', 'Cheque', 'Bank transfer', 'Not paid yet'] }));
      var v = nbUnit();
      return head + card('Check the details', M.facts([['Buyer', nbv('Buyer name', '') || 'Not added'], ['Phone', nbv('Phone', '') || 'Not added'], ['Project', v.project], ['Unit', v.id + ', ' + v.beds + ' BHK'], ['Price', '₹' + Number(String(nbv('Price before taxes, ₹', v.price * 100000)).replace(/\D/g, '')).toLocaleString('en-IN')], ['Discount', nbv('Discount, ₹', '') ? '₹' + nbv('Discount, ₹', '') : 'None'], ['Plan', nbv('plan', PLANS[0][0])], ['Booking amount', '₹' + Number(String(nbv('Booking amount, ₹', '200000')).replace(/\D/g, '')).toLocaleString('en-IN')], ['Paid by', nbv('Paid by', 'UPI')]])) +
        M.banner('Saving reserves the unit. A manager approves the booking before it is marked as booked.') + list([M.toggle('Send a confirmation on WhatsApp', 'After the manager approves', nbv('send', true))]);
    },
    footer: function () { return (S.nb > 1 ? btn('Back', { act: 'stock_nbback' }) : btn('Cancel', { go: 'bookings' })) + (S.nb < 4 ? btn('Next', { kind: 'primary', act: 'stock_nbnext' }) : btn('Save booking', { kind: 'primary', act: 'stock_nbsave' })); }
  });

  /* ---------- documents for the buyer ---------- */
  function sheetDoc(title, no, rows) { return card('', '<div class="m-head"><h2>Sunrise Developers</h2>' + tag(title, '') + '</div><p class="m-muted">' + no + '</p>' + rows); }
  function docFooter(kind, who) { return btn('Download PDF', { icon: 'download', toast: kind + ' saved to your downloads. It holds sample data.' }) + btn('WhatsApp', { kind: 'primary', icon: 'whatsapp', sheet: 'stock_send', arg: kind.toLowerCase() + '|' + who }); }
  M.screen('costsheet', {
    group: 'Stock', title: 'Cost sheet', sub: function (c) { return unit(c.arg).id + ', ' + unit(c.arg).project; }, kind: 'full', ws: ['costsheet'],
    actions: function (c) { return [{ icon: 'file', label: 'Short quotation', go: 'quotation/' + enc(unit(c.arg).id) }]; },
    body: function (c) {
      var u = unit(c.arg), main = u.id === 'A-1204', price = u.price * 100000, gst = Math.round(price * 0.05), duty = Math.round(price * 0.076);
      return sheetDoc('Cost sheet', 'CS-2026-1187, 13 December 2026. Valid until 31 December 2026.', M.facts([['Prepared for', 'Priya Sharma'], ['Phone', '+91 98480 12345'], ['Prepared by', 'Ravi Kumar'], ['Unit', u.id + ', ' + uwhere(u)], ['Home', u.beds + ' BHK, ' + u.built.toLocaleString('en-IN') + ' sq ft, ' + u.facing.toLowerCase()]])) +
        card('Price', lines((main ? [['Base price', '₹95,70,000', '1,650 sq ft at ₹5,800'], ['Floor rise', '₹2,88,750', 'Floor 12'], ['Covered parking', '₹3,50,000', '1 slot'], ['Club and amenities', '₹2,91,250', 'One time'], ['Price before taxes', '₹1,05,00,000', '', true], ['GST, estimate', '₹5,25,000', '5%'], ['Stamp duty and registration', '₹7,98,000', 'Estimate, government rates on the day'], ['Maintenance deposit', '₹1,18,800', '24 months'], ['Total, estimate', '₹1,19,41,800', '', true]] : [['Price before taxes', rs(price), '', true], ['GST, estimate', rs(gst), '5%'], ['Stamp duty and registration', rs(duty), 'Estimate, government rates on the day'], ['Maintenance deposit', rs(u.built * 72), '24 months'], ['Total, estimate', rs(price + gst + duty + u.built * 72), '', true]]))) +
        '<p class="m-muted">Taxes, stamp duty and registration are estimates and are paid at the rates that apply on the day. This sheet is not an allotment. The unit is kept for a buyer only after the booking amount is paid.</p>';
    },
    footer: function () { return docFooter('Cost sheet', 'Priya Sharma'); }
  });
  M.screen('quotation', {
    group: 'Stock', title: 'Quotation', sub: function (c) { return unit(c.arg).id + ', ' + unit(c.arg).project; }, kind: 'full', ws: ['quotation'],
    actions: function (c) { return [{ icon: 'rupee', label: 'Full cost sheet', go: 'costsheet/' + enc(unit(c.arg).id) }]; },
    body: function (c) {
      var u = unit(c.arg), main = u.id === 'A-1204', price = u.price * 100000, tax = Math.round(price * 0.126);
      return sheetDoc('Quotation', 'Q-2026-0934, 13 December 2026. Valid until 31 December 2026.', '<p><b>' + u.id + ', ' + u.project + '</b><br><span class="m-muted">' + u.beds + ' BHK, ' + u.built.toLocaleString('en-IN') + ' sq ft, ' + u.facing.toLowerCase() + ' facing, floor ' + (u.floor || 'ground') + ', for Priya Sharma</span></p>') +
        card('You pay', lines([['Price before taxes', main ? '₹1,05,00,000' : rs(price)], ['Early-booking offer, until 31 December', 'minus ₹1,50,000'], ['Taxes and registration, estimate', main ? '₹13,23,000' : rs(tax)], ['You pay, estimate', main ? '₹1,16,73,000' : rs(price - 150000 + tax), '', true]])) +
        '<p class="m-muted">Book with ₹2,00,000. The offer price holds if the booking amount is paid by 31 December 2026.</p><p class="m-muted">Ravi Kumar, +91 98480 00121, for Sunrise Developers</p>';
    },
    footer: function () { return docFooter('Quotation', 'Priya Sharma'); }
  });
  M.screen('receipt', {
    group: 'Stock', title: 'Payment receipt', sub: function (c) { var b = bk(c.arg); return b.buyer + ', ' + b.unit; }, kind: 'full', ws: ['receipt'],
    body: function (c) {
      var b = bk(c.arg), main = b.no === 'BK-0007';
      return sheetDoc('Receipt', (main ? 'SD-2026-0412' : 'SD-2026-' + b.no.slice(3)) + ', 12 December 2026', '<p class="m-muted">Received with thanks from</p><p><b>' + (main ? 'Meera Rao and Kiran Rao' : b.buyer) + '</b></p><p style="margin-top:var(--space-sm)"><strong style="font-size:var(--text-display)">' + (main ? '₹2,00,000' : rs(b.paid * 100000)) + '</strong>' + (main ? '<br><span class="m-muted">Two lakh rupees only</span>' : '') + '</p>') +
        card('', M.facts([['Towards', 'Booking amount, ' + b.unit + ', ' + b.project], ['Paid by', 'UPI'], ['Reference', 'UPI ref ending 4471'], ['Received by', 'Ravi Kumar']])) +
        card('', lines([['Agreement value', rs(b.value * 100000)], ['Paid so far', rs(b.paid * 100000)], ['Balance', rs((b.value - b.paid) * 100000), '', true]])) +
        '<p class="m-muted">This receipt is valid once the payment is credited to the company account. Buyer copy.</p>';
    },
    footer: function (c) { return docFooter('Receipt', bk(c.arg).buyer); }
  });

  /* ---------- price list, documents, portals ---------- */
  var RATES = [['2 BHK, west', 1180, 5700, 25, '₹72.5 L', 1], ['3 BHK, north', 1620, 5700, 25, '₹98.8 L', 1], ['3 BHK, east', 1650, 5800, 25, '₹1.02 Cr', 7], ['4 BHK, east', 2240, 5900, 30, '₹1.43 Cr', 1]];
  var CHG = { 'Covered parking': '₹3,50,000 a slot', 'Club and amenities': '₹2,91,250', 'Maintenance deposit': '₹3 per sq ft, 24 months', Offer: '₹1,50,000 off until 31 Dec' }, DIRTY = false;
  M.sheet('stock_rate', function (n) { var r = RATES.filter(function (x) { return x[0] === n; })[0]; return { title: n, ok: 'Keep change', body: form(field('Base rate per sq ft, ₹', { type: 'number', value: String(r[2]), req: true }) + field('Floor rise per sq ft, ₹', { type: 'number', value: String(r[3]) })) + '<p class="m-muted">Floor rise is added for every floor above floor 5.</p>', onOk: function (v) { r[2] = +v['Base rate per sq ft, ₹']; r[3] = +v['Floor rise per sq ft, ₹']; DIRTY = true; paint(); M.toast('Press Save prices to keep it'); } }; });
  M.sheet('stock_charges', function () { return { title: 'Other charges', ok: 'Save charges', done: 'Charges saved', body: form(field('Covered parking', { value: CHG['Covered parking'], help: 'Enter 0 if parking is included.' }) + field('Club and amenities', { value: CHG['Club and amenities'] }) + field('Maintenance deposit', { value: CHG['Maintenance deposit'] }) + field('Offer', { value: CHG.Offer })), onOk: function (v) { Object.keys(CHG).forEach(function (k) { CHG[k] = v[k]; }); paint(); } }; });
  M.act('stock_saveprices', function () { M.toast(DIRTY ? 'Prices saved as a new version' : 'Nothing changed. Edit a rate, then save.'); DIRTY = false; });
  M.screen('pricelist', {
    group: 'Stock', title: 'Price list', sub: function () { return S.pproj + ', in use since 1 December'; }, kind: 'page', ws: ['pricelist'],
    actions: function () { return [{ icon: 'share', label: 'Share link', sheet: 'stock_share', arg: S.pproj }]; },
    body: function () {
      return pills('pproj', PROJ, S.pproj) + M.head('Rates by home type') +
        list((S.pproj === 'Skyline Towers' ? RATES.map(function (r) { return row({ icon: 'rupee', title: r[0], sub: r[1].toLocaleString('en-IN') + ' sq ft. ₹' + r[2].toLocaleString('en-IN') + ' per sq ft, floor rise ₹' + r[3], end: '<b>' + r[4] + '</b>' + r[5] + ' available', sheet: 'stock_rate', arg: r[0] }); }) : [row({ icon: 'rupee', title: 'All homes', sub: proj(S.pproj).loc, end: '<b>' + proj(S.pproj).price + '</b>', go: 'project/' + enc(S.pproj) })])) +
        '<p class="m-muted">Floor rise is added for every floor above floor 5. Starts at includes parking and club charges.</p>' +
        card('Other charges', M.facts(Object.keys(CHG).map(function (k) { return [k, CHG[k]]; })), { link: ['Edit charges', { sheet: 'stock_charges' }] }) +
        card('Changes', M.time([['rupee', '3 BHK east went from ₹5,700 to ₹5,800', '1 Dec 2026, by Ravi Kumar'], ['star', 'Early-booking offer added', '15 Nov 2026, by Ravi Kumar'], ['building', 'Floor rise for 4 BHK set to ₹30', '1 Oct 2026, by Sneha N.']]));
    },
    footer: function () { return btn('Share link', { icon: 'share', sheet: 'stock_share', arg: S.pproj }) + btn('Save prices', { kind: 'primary', act: 'stock_saveprices' }); },
    empty: ['No price list yet', 'Add units, then set a rate for each home type.', 'Open inventory', { go: 'inventory' }]
  });

  var FILES = [['Skyline brochure.pdf', 'Brochure', '8.2 MB', 214, '2 Dec, Ravi Kumar'], ['Floor plans, 2 BHK.pdf', 'Floor plan', '2.4 MB', 58, '14 Nov, Sneha N.'], ['Floor plans, 3 BHK.pdf', 'Floor plan', '3.1 MB', 96, '14 Nov, Sneha N.'], ['Master plan.pdf', 'Floor plan', '5.6 MB', 41, '20 Aug, Ravi Kumar'], ['Agreement for sale, draft.pdf', 'Agreement', '640 KB', 12, '1 Dec, Ravi Kumar'], ['Booking form.pdf', 'Agreement', '210 KB', 31, '1 Oct, Ravi Kumar'], ['RERA certificate.pdf', 'Approval', '420 KB', 77, '14 Aug, Ravi Kumar'], ['Building permission.pdf', 'Approval', '1.1 MB', 23, '14 Aug, Ravi Kumar']];
  M.menu('stock_file', function (n) { return { title: n, items: [{ icon: 'share', label: 'Share', toast: 'Link copied' }, { icon: 'whatsapp', label: 'Send on WhatsApp', sheet: 'stock_send', arg: n + '|Priya Sharma' }, { icon: 'download', label: 'Download', toast: n + ' saved to your downloads. It holds sample data.' }, { icon: 'trash', label: 'Delete', danger: true, sheet: 'stock_delfile', arg: n }] }; });
  M.sheet('stock_delfile', function (n) { return { title: 'Delete ' + n + '?', ok: 'Delete file', danger: true, done: 'File deleted', body: '<p>Links you shared stop working. This cannot be undone.</p>', onOk: function () { FILES = FILES.filter(function (f) { return f[0] !== n; }); paint(); } }; });
  M.sheet('stock_upload', function () { return { title: 'Upload a file', ok: 'Upload file', done: 'File uploaded', body: btns([btn('Choose a file', { icon: 'upload', toast: 'Pick a file from your phone' })]) + '<p class="m-muted">PDF, PNG or JPG, up to 25 MB.</p>' + form(field('Project', { type: 'select', value: S.docproj, options: PROJ }) + field('File type', { type: 'select', value: 'Brochure', options: ['Brochure', 'Floor plan', 'Agreement', 'Approval'] }) + field('Name shown to buyers', { req: true })), onOk: function (v) { FILES.push([v['Name shown to buyers'] + '.pdf', v['File type'], '1 MB', 0, 'Today, Ravi Kumar']); paint(); } }; });
  M.screen('documents', {
    group: 'Stock', title: 'Documents', sub: function () { return S.docproj + ', ' + (S.docproj === 'Skyline Towers' ? FILES.length : 0) + ' files your team can share'; }, kind: 'page', ws: ['documents'],
    actions: [{ icon: 'upload', label: 'Upload', sheet: 'stock_upload' }],
    body: function () {
      if (S.docproj !== 'Skyline Towers') return pills('docproj', PROJ, S.docproj) + M.hero('file', 'No files for ' + S.docproj, 'Upload a brochure or a floor plan for your team to share.', '', btn('Upload', { kind: 'primary', sheet: 'stock_upload' }));
      return pills('docproj', PROJ, S.docproj) + M.chips(['All', 'Brochure', 'Floor plan', 'Agreement', 'Approval']) +
        list(FILES.map(function (f) { return row({ icon: 'file', title: f[0], sub: f[1] + ', ' + f[2] + '. Shared ' + f[3] + ' times. Updated ' + f[4], end: M.ico('dots'), menu: 'stock_file', arg: f[0], filter: f[1] }); })) +
        '<p class="m-muted">Showing ' + FILES.length + ' files, 21.6 MB used.</p>' + M.banner('Shared files show on the lead. When a buyer opens a file you shared, it is noted in their activity.');
    },
    fab: { label: 'Upload', icon: 'upload', sheet: 'stock_upload' },
    empty: ['No files yet', 'Upload a brochure or a floor plan for your team to share.', 'Upload', { sheet: 'stock_upload' }]
  });

  var PORTALS = ['99acres', 'MagicBricks', 'Housing', 'NoBroker'];
  var LUNITS = [['A-1204', '₹1.05 Cr', ['Text to review', 'Ready to send', 'Not listed', 'Not listed']], ['A-1008', '₹34,000 a month', 0], ['B-0902', '₹1.02 Cr', 0], ['B-1101', '₹1.04 Cr', 0], ['B-1504', '₹1.62 Cr', ['Text to review', 'Not listed', 'Not listed', 'Not listed']], ['L-302', '₹68 L', 0]].map(function (u) { return { id: u[0], price: u[1], st: u[2] || PORTALS.map(function () { return 'Not listed'; }) }; });
  M.sheet('stock_access', function (p) { return { title: 'Ask ' + p + ' for access', ok: 'Copy message', done: 'Message copied. Send it from your own email.', body: form(field('Message to your account manager', { type: 'area', value: 'Hello, we would like to send our project listings to ' + p + ' through your official feed or partner access. Please tell us how to turn it on.' })) + '<p class="m-muted">VelBEE does not send it. Copy it, or open it in your own email.</p>' }; });
  M.sheet('stock_portal', function (p) { return toastSheet(p + ' access', form(field('How ' + p + ' takes your listings', { type: 'select', value: 'Portal reads our feed address', options: ['Portal reads our feed address', 'Portal gave partner access'] }) + field('Account manager at ' + p)) + M.facts([['Feed address', 'feed.velbee.example/sunrise']]) + copy('Copy address', 'Feed address copied') + '<p class="m-muted">Save the details first. Mark access granted when ' + p + ' tells you it is on.</p>', 'Save details', 'Details saved'); });
  M.sheet('stock_listtext', function (arg) {
    var a = arg.split('|'), u = unit(a[0]), l = LUNITS.filter(function (x) { return x.id === a[0]; })[0], i = +a[1];
    return { title: a[0] + ' on ' + PORTALS[i], ok: 'Approve text', done: 'Text approved. It waits for portal access.', body: '<p class="m-muted">Suggested by AI from the unit facts. Edit it as you like. Nothing is published until you approve.</p>' + form(field('Listing text for ' + PORTALS[i], { type: 'area', req: true, value: u.beds + ' BHK ' + u.kind.toLowerCase() + ' in ' + u.project + ', ' + u.built + ' sq ft, ' + u.facing.toLowerCase() + ' facing.' })) + M.facts([['Property', u.project + ', ' + u.id], ['Type', ukind(u) + ', for ' + (u.listing === 'rent' ? 'rent' : 'sale')], ['Area', u.built + ' sq ft built-up'], [u.listing === 'rent' ? 'Rent' : 'Price', l.price], ['RERA', 'P0240000XXXX (sample)']]) + btns([btn('Write again', { icon: 'refresh', toast: 'A new draft is ready. Check it.' }), btn('Write it myself', { icon: 'edit', act: 'stock_blank' })]), onOk: function () { l.st[i] = 'Ready to send'; paint(); } };
  });
  M.act('stock_blank', function (el) { var t = el.closest('.m-sheet-body').querySelector('textarea'); t.value = ''; t.focus(); M.toast('Write your own text'); });
  M.sheet('stock_punit', function (id) {
    var l = LUNITS.filter(function (x) { return x.id === id; })[0];
    return { title: id, ok: 'Close', cancel: false, body: '<p class="m-muted">Press a portal to read or write the text.</p>' + list(PORTALS.map(function (p, i) { return row({ icon: 'globe', title: p, tags: tag(l.st[i], l.st[i] === 'Ready to send' ? 'green' : l.st[i] === 'Text to review' ? 'amber' : ''), sheet: 'stock_listtext', arg: id + '|' + i, end: M.ico('chevron-right') }); })) };
  });
  M.sheet('stock_addportal', function () { return { title: 'Add a unit', ok: 'Add unit', done: 'Unit added for portals', body: form(field('Available unit', { type: 'select', value: 'A-1002', options: ['A-1002', 'A-1005', 'A-1104', 'A-1107', 'A-1201', 'A-1205', 'L-101', 'Villa 1'] })), onOk: function (v) { LUNITS.push({ id: v['Available unit'], price: money(unit(v['Available unit']).price), st: PORTALS.map(function () { return 'Not listed'; }) }); paint(); } }; });
  M.sheet('stock_feed', function () { return toastSheet('Feed file', '<p class="m-muted">Available units only. Give it to a portal that accepts a file.</p>' + card('', '<code style="font-size:var(--text-xs);overflow-wrap:anywhere">listing unit="A-1204" type="sale" bedrooms="3" builtup="1650" price="10500000" status="available"</code><p class="m-muted">and one line for each other unit.</p>'), 'Download feed file', 'Feed file saved to your downloads'); });
  M.screen('listingsync', {
    group: 'Stock', title: 'Portal listings', sub: 'Official feeds only', kind: 'page', ws: ['listingsync'],
    actions: [{ icon: 'download', label: 'Download feed file', sheet: 'stock_feed' }],
    body: function () {
      return M.banner('Listings go only through a portal’s official feed or partner access. No portal has confirmed a listing yet. VelBEE never asks for your portal password.', 'amber') +
        M.tabs([
          ['Portals', PORTALS.map(function (p) { return card('', '<div style="display:flex;flex-wrap:wrap;gap:var(--space-xs);align-items:center">' + M.src(p) + tag('Ready to connect') + '</div><p class="m-muted">Needs feed or partner access from your ' + p + ' account manager.</p>' + btns([btn('Request access', { sheet: 'stock_access', arg: p }), btn('Add details', { sheet: 'stock_portal', arg: p })])); }).join('')],
          ['Units on portals', '<p class="m-muted">' + LUNITS.length + ' units chosen for portals. Updates waiting 3.</p>' + list(LUNITS.map(function (u) { var ready = u.st.filter(function (s) { return s !== 'Not listed'; }).length; return row({ icon: 'building', title: u.id, sub: unit(u.id).beds + ' BHK, ' + unit(u.id).project, tags: ready ? u.st.map(function (s, i) { return s === 'Not listed' ? '' : tag(PORTALS[i] + ': ' + s.toLowerCase(), s === 'Ready to send' ? 'green' : 'amber'); }).join('') : tag('Not listed', ''), end: '<b>' + u.price + '</b>', sheet: 'stock_punit', arg: u.id }); })) + btns([btn('Add a unit', { icon: 'plus', sheet: 'stock_addportal' }), btn('Queue ready units', { icon: 'send', toast: '1 unit waits for portal access' })])]]);
    },
    mount: keep,
    empty: ['No units chosen', 'Add a unit to prepare its portal listing.', 'Add a unit', { sheet: 'stock_addportal' }]
  });

  /* ---------- channel partners ---------- */
  var PNAV = [['Partners', 'partners'], ['Claims', 'claims'], ['Network', 'network'], ['Registrations', 'regs'], ['Listings', 'listings'], ['Stock and holds', 'netstock'], ['Settings', 'partnerset']];
  M.menu('stock_pmore', function () { return { title: 'Channel partners', items: [{ icon: 'alert', label: 'Claims', go: 'claims' }, { icon: 'settings', label: 'Partner settings', go: 'partnerset' }, { icon: 'download', label: 'Export', sheet: 'stock_export', arg: 'partners|' + PART.length + ' partners.' }, { icon: 'briefcase', label: 'Broker view', go: 'broker' }] }; });
  M.sheet('stock_invite', function () { return { title: 'Invite a partner', ok: 'Send invite', done: 'Invite sent', body: form(field('Firm name', { req: true }) + field('Contact person', { req: true }) + field('Phone', { type: 'tel', req: true, placeholder: '+91' }) + field('Email', { type: 'email' }) + field('RERA agent number', { help: 'Optional. You can add it later.' }) + field('Projects to share', { type: 'multi', options: PROJ })) + '<p class="m-muted">The invite goes by email, WhatsApp and SMS. You use 7 of 100 partner places. VelBEE does not calculate commission.</p>', onOk: function (v) { PART.push({ name: v['Firm name'], person: v['Contact person'], rera: v['RERA agent number'] || 'Not added', area: 'Hyderabad', since: '', leads: 0, visits: 0, books: 0, st: 'Invited' }); paint(); } }; });
  M.act('stock_pstate', function (el) { var a = el.dataset.arg.split('|'); partner(a[0]).st = a[1]; paint(); M.toast(a[0] + ': ' + a[1].toLowerCase()); });
  M.screen('partners', {
    group: 'Partners', title: 'Partners', sub: 'Firms that bring buyers to you', kind: 'page', ws: ['partners'],
    actions: [{ icon: 'search', label: 'Find firms in the network', go: 'network' }, { icon: 'dots', label: 'More partner actions', menu: 'stock_pmore' }],
    body: function () {
      return nav(PNAV, 'partners') + M.kpis([['Active partners', '5', '7 of 100 places used', { go: 'partnerset' }], ['Leads brought', '160', 'since each partner joined', { go: 'leads' }], ['Site visits', '55', 'since each partner joined', { go: 'visits' }], ['Bookings', '6', 'since each partner joined', { go: 'bookings' }]]) +
        '<div>' + M.banner('2 claims wait for an admin.', 'amber', 'alert') + M.link('Decide them', { go: 'claims' }) + '</div>' + M.search('Search partners') + M.chips(['All', 'Active', 'Invited', 'Paused', 'Ended']) +
        list(PART.map(function (p) { return row({ av: p.name, title: p.name, sub: p.person + ', ' + p.area + '. ' + (p.st === 'Invited' ? 'Invite not accepted yet' : p.leads + ' leads, ' + p.visits + ' visits, ' + p.books + ' booked'), tags: tag(p.st, p.st === 'Invited' ? 'blue' : p.st === 'Ended' ? '' : undefined), go: 'partner/' + enc(p.name), filter: p.st }); })) + '<p class="m-muted">RERA numbers here are sample values.</p>';
    },
    fab: { label: 'Invite partner', sheet: 'stock_invite' },
    empty: ['No partners yet', 'Invite a broker firm to share your projects with.', 'Invite partner', { sheet: 'stock_invite' }]
  });
  var SHARED = { 'Skyline Towers': ['Tower A, Tower B. Can hold a unit'], 'Green Meadows': ['Villas, Flats'], 'Lake Vista': ['Tower 1. Can hold a unit'] };
  M.sheet('stock_sharep', function (n) { return toastSheet('Projects shared with ' + n, form(field('Projects they can see and sell', { type: 'multi', value: PROJ.join(', '), options: PROJ }) + field('Projects where they can ask to hold', { type: 'multi', value: 'Skyline Towers, Lake Vista', options: PROJ })) + '<p class="m-muted">They never see your other leads, your team or buyers they did not bring.</p>', 'Save sharing', 'Sharing saved'); });
  M.sheet('stock_pedit', function (n) { var p = partner(n); return { title: 'Edit ' + n, ok: 'Save details', done: 'Details saved', body: form(field('Contact person', { value: p.person, req: true }) + field('Phone', { type: 'tel', value: '+91 98490 55528' }) + field('Email', { type: 'email' }) + field('RERA agent number', { value: p.rera }) + field('Looked after by', { type: 'select', value: 'Sneha N.', options: D.team })), onOk: function (v) { p.person = v['Contact person']; p.rera = v['RERA agent number']; paint(); } }; });
  M.sheet('stock_pdraft', function (n) { return toastSheet('Update for ' + n, form(field('Message to the partner', { type: 'area', req: true, value: 'Hello, Suresh K. is in negotiation and Arjun Reddy visited Skyline Towers. We will share the next step on Monday.' })) + '<p class="m-muted">Check it, then send. Nothing goes without you.</p>', 'Send update', 'Update sent'); });
  M.sheet('stock_adddoc', function () { return toastSheet('Add a document', form(field('Name', { req: true })) + btns([btn('Choose file', { icon: 'upload', toast: 'Pick a file from your phone' })]), 'Add document', 'Document added'); });
  M.menu('stock_pm', function (n) { var p = partner(n), paused = p.st === 'Paused'; return { title: n, items: [{ icon: 'edit', label: 'Edit details', sheet: 'stock_pedit', arg: n }, { icon: 'share', label: 'Change sharing', sheet: 'stock_sharep', arg: n }, { icon: paused ? 'play' : 'clock', label: paused ? 'Resume' : 'Pause', sheet: paused ? 'stock_presume' : 'stock_ppause', arg: n }, { icon: 'x', label: 'End connection', danger: true, sheet: 'stock_pend', arg: n }] }; });
  M.sheet('stock_ppause', function (n) { return { title: 'Pause ' + n + '?', ok: 'Pause', done: n + ': paused', body: '<p>They stop seeing your stock until you resume. Leads they brought stay.</p>', onOk: function () { partner(n).st = 'Paused'; paint(); } }; });
  M.sheet('stock_presume', function (n) { return { title: 'Resume ' + n + '?', ok: 'Resume', done: n + ': active', body: '<p>They see the shared projects again.</p>', onOk: function () { partner(n).st = 'Active'; paint(); } }; });
  M.sheet('stock_pend', function (n) { return { title: 'End the connection with ' + n + '?', ok: 'End connection', danger: true, done: 'Connection ended', body: '<p>Sharing stops at once and they lose access to your inventory. Leads they already brought stay in your records.</p>', onOk: function () { partner(n).st = 'Ended'; paint(); } }; });
  M.screen('partner', {
    group: 'Partners', name: 'Partner page', title: function (c) { return partner(c.arg).name; }, sub: function (c) { return 'Broker firm, ' + partner(c.arg).area; }, kind: 'page', ws: ['partner'],
    actions: function (c) { return [{ icon: 'dots', label: 'More partner actions', menu: 'stock_pm', arg: partner(c.arg).name }]; },
    body: function (c) {
      var p = partner(c.arg), main = p.name === 'Prime Homes Realty';
      var leads = main ? [['Arjun Reddy', 'Skyline Towers', 'Visit done', '4 Nov'], ['Neha Kapoor', 'Green Meadows', 'New', '6 Dec'], ['Suresh K.', 'Lake Vista', 'Negotiation', '12 Dec'], ['Sana Joshi', 'Skyline Towers', 'Booked', '21 Nov']] : [];
      var act_ = main ? [['users', 'Suresh K. is in negotiation', 'Lake Vista'], ['plus', 'Brought a new lead, Suresh K.', '12 Dec, Lake Vista'], ['plus', 'Brought a new lead, Neha Kapoor', '6 Dec, Green Meadows'], ['check', 'Sana Joshi booked B-0601', '28 Nov 2026'], ['walk', 'Arjun Reddy visited Skyline Towers', 'Visit done'], ['plus', 'Brought a new lead, Arjun Reddy', '4 Nov, Skyline Towers']] : [['briefcase', p.st === 'Invited' ? 'Invite sent' : 'Partner since ' + p.since, 'Sunrise Developers']];
      return '<div style="display:flex;gap:var(--space-sm);align-items:center">' + M.av(p.name) + tag(p.st, p.st === 'Invited' ? 'blue' : p.st === 'Ended' ? '' : undefined) + '<span class="m-muted">' + (p.since ? 'Since ' + p.since : 'Invite pending') + '</span></div>' +
        M.quick([{ icon: 'phone', label: 'Call', sheet: 'stock_call', arg: 'Vikram Shetty' }, { icon: 'whatsapp', label: 'WhatsApp', sheet: 'stock_whats', arg: p.person }, { icon: 'share', label: 'Share project', sheet: 'stock_sharep', arg: p.name }, { icon: 'edit', label: 'Edit', sheet: 'stock_pedit', arg: p.name }]) +
        trio([['Leads', p.leads, 'brought', { go: 'leads' }], ['Visits', p.visits, 'done', { go: 'visits' }], ['Bookings', p.books, 'since joining', { go: 'bookings' }]]) +
        card('', M.facts([['Contact', p.person], ['Phone', '+91 98490 55528'], ['Email', p.person.split(' ')[0].toLowerCase() + '@' + p.name.split(' ')[0].toLowerCase() + 'homes.example'], ['RERA agent', p.rera], ['Looked after by', 'Sneha N.']]) + '<p class="m-muted">VelBEE does not calculate commission. It shows the leads, visits and bookings this partner brought.</p>' + (p.st === 'Invited' ? btns([btn('Send invite again', { toast: 'Invite sent again to ' + p.name })]) : '')) +
        M.tabs([
          ['Leads', leads.length ? list(leads.map(function (l) { return row({ av: l[0], title: l[0], sub: l[1] + ', brought ' + l[3], tags: tag(l[2]), go: 'lead/' + enc(l[0]) }); })) + '<p class="m-muted">Showing 4 of 46 leads.</p>' + btns([btn('See all in Leads', { go: 'leads' })]) : M.banner(p.leads ? p.leads + ' leads brought. Open Leads to see them.' : 'No leads yet. Share a project so they can start.')],
          ['Activity', card('', M.time(act_))],
          ['People', list([row({ av: p.person, title: p.person, sub: 'Owner, main contact', sheet: 'stock_call', arg: 'Vikram Shetty' })].concat(main ? [row({ av: 'Lavanya Nair', title: 'Lavanya Nair', sub: 'Sales, can add leads. +91 98490 55518', sheet: 'stock_whats', arg: 'Lavanya Nair' })] : []))],
          ['Documents', list([row({ icon: 'file', title: 'Channel partner agreement.pdf', sub: 'Signed, 310 KB', end: btn('Open', { toast: 'Preview opened. Sample file.' }) }), row({ icon: 'file', title: 'RERA agent certificate.pdf', sub: 'Valid to March 2031, 180 KB', end: btn('Open', { toast: 'Preview opened. Sample file.' }) })]) + btns([btn('Add a document', { icon: 'plus', sheet: 'stock_adddoc' })])]]) +
        card('Shared projects', list(PROJ.map(function (n) { return row({ icon: 'building', title: n, sub: SHARED[n][0], tags: tag('Shared', 'green'), go: 'project/' + enc(n) }); })) + btns([btn('Change', { sheet: 'stock_sharep', arg: p.name }), btn('All sharing', { go: 'listings' })])) +
        M.ai('AI suggestion', 'Send a short update on this partner’s buyers.', [btn('Draft an update', { sheet: 'stock_pdraft', arg: p.name }), btn('Write it myself', { sheet: 'stock_whats', arg: p.person })]);
    },
    mount: keep
  });

  var NET = PART.slice(0, 5).map(function (p) { return { n: p.name, sub: 'Broker, ' + p.area + ', sees your shared projects', st: 'Connected' }; }).filter(function (x) { return x.n !== 'Lake Vista Realty'; });
  NET.push({ n: 'Lakeside Property Desk', sub: 'Broker, Nallagandla, sees nothing now', st: 'Paused' }, { n: 'Lake Vista Realty', sub: 'Broker, Gachibowli, sees your shared projects', st: 'Connected' });
  var REQS = { 'Hitech Property Partners': '', 'Green Valley Estates': '' }, SENT = {}, SUGG = false;
  function netrow(n) { return NET.filter(function (x) { return x.n === n; })[0]; }
  M.menu('stock_netm', function (n) { var x = netrow(n), paused = x.st === 'Paused'; return { title: n, items: [{ icon: 'eye', label: 'Open', go: 'partner/' + enc(n) }, { icon: paused ? 'play' : 'clock', label: paused ? 'Resume' : 'Pause', sheet: paused ? 'stock_nresume' : 'stock_npause', arg: n }, { icon: 'x', label: 'End connection', danger: true, sheet: 'stock_pend', arg: n }] }; });
  M.sheet('stock_npause', function (n) { return { title: 'Pause ' + n + '?', ok: 'Pause', done: n + ': paused', body: '<p>They stop seeing your stock until you resume.</p>', onOk: function () { netrow(n).st = 'Paused'; netrow(n).sub = 'Broker, sees nothing now'; paint(); } }; });
  M.sheet('stock_nresume', function (n) { return { title: 'Resume ' + n + '?', ok: 'Resume', done: n + ': active', body: '<p>They see your shared projects again.</p>', onOk: function () { netrow(n).st = 'Connected'; netrow(n).sub = 'Broker, sees your shared projects'; paint(); } }; });
  M.act('stock_req', function (el) { var a = el.dataset.arg.split('|'); REQS[a[0]] = a[1]; paint(); M.toast(a[0] + ' ' + a[1].toLowerCase()); });
  M.act('stock_netsend', function (el) { SENT[el.dataset.arg] = 1; paint(); M.toast('Request sent to ' + el.dataset.arg); });
  M.act('stock_suggest', function () { SUGG = true; paint(); });
  M.screen('network', {
    group: 'Partners', title: 'Network', sub: 'Builders and brokers on VelBEE', kind: 'page', ws: ['network'],
    actions: [{ icon: 'plus', label: 'Invite a firm', sheet: 'stock_invite' }],
    body: function () {
      var log = [['13 Dec, 9:40 am', 'Stage: Sana Joshi moved to Booked', 'Sent to broker', 'Prime Homes Realty'], ['12 Dec, 6:05 pm', 'Lead registration: Rohan Das', 'Received', 'Prime Homes Realty'], ['12 Dec, 11:20 am', 'Price list: Skyline Towers', 'Sent to broker', 'UrbanNest Brokers'], ['11 Dec, 4:00 pm', 'Unit hold request: A-1403', 'Received', 'Prime Homes Realty'], ['10 Dec, 2:15 pm', 'Visit done: Kavya Iyer', 'Sent to broker', 'Prime Homes Realty'], ['9 Dec, 10:00 am', 'Brochure: Lake Vista', 'Sent to broker', 'Keystone Realtors']];
      var find = [['Cyber Square Realty', 'Broker, Gachibowli, RERA agent A02400005519', 'Brokers'], ['Nest and Home Advisors', 'Broker, Kondapur, RERA agent A02400005730', 'Brokers'], ['Trident Property Consultants', 'Broker, Manikonda, RERA agent A02400006044', 'Brokers'], ['Meridian Infra', 'Builder, Kokapet, 2 projects', 'Builders']];
      return nav(PNAV, 'network') + btns([btn('Lead registrations', { go: 'regs' }), btn('Shared stock', { go: 'netstock' })]) + M.tabs([
        ['Linked 5', list(NET.map(function (x) { return row({ av: x.n, title: x.n, sub: x.sub, tags: tag(x.st, x.st === 'Paused' ? 'amber' : 'green'), end: M.ico('dots'), menu: 'stock_netm', arg: x.n }); }))],
        ['Requests 2', Object.keys(REQS).map(function (n) { var s = REQS[n]; return card(n, '<p class="m-muted">' + (n[0] === 'H' ? 'Broker, Hitech City, wants to sell Skyline Towers, asked 2 days ago' : 'Broker, Miyapur, wants to sell Green Meadows, asked 5 days ago') + '</p>' + (s ? '<div>' + tag(s, s === 'Accepted' ? 'green' : '') + '</div>' : btns([btn('Decline', { act: 'stock_req', arg: n + '|Declined' }), btn('Accept', { act: 'stock_req', arg: n + '|Accepted' })]))); }).join('') + '<p class="m-muted">Accepting only connects the firm. They see a project after you share it.</p>'],
        ['Find', M.chips(['All firms', 'Brokers', 'Builders']) + list(find.map(function (f) { return row({ av: f[0], title: f[0], sub: f[1], end: SENT[f[0]] ? 'Request sent' : btn('Send', { act: 'stock_netsend', arg: f[0] }), filter: f[2] }); })) + '<p class="m-muted">Only firms that chose to be listed appear here.</p>' +
          card('Brokers for a new project', pills('nproj', PROJ, S.nproj) + btns([btn('Suggest brokers', { icon: 'bolt', act: 'stock_suggest' })]) + (SUGG ? M.ai('AI suggestion for ' + S.nproj, 'UrbanNest Brokers sold 3 and 4 BHK nearby, 1 booking in 24 leads. Prime Homes Realty brings the most leads.') : ''))],
        ['Log', list(log.map(function (l) { return row({ icon: l[2] === 'Received' ? 'download' : 'send', title: l[1], sub: l[0] + ', ' + l[2].toLowerCase() + ', ' + l[3] }); })) + btns([btn('Export log', { icon: 'download', sheet: 'stock_export', arg: 'sharing log|Every record that crossed between your company and another.' })])]]);
    },
    mount: keep,
    empty: ['No connections yet', 'Invite a firm to work together.', 'Invite a firm', { sheet: 'stock_invite' }]
  });

  var SEE = {};
  PROJ.forEach(function (n) { SEE[n] = {}; PART.forEach(function (p) { var on = p.name === 'Prime Homes Realty' || p.name === 'UrbanNest Brokers' || p.name === 'Lake Vista Realty' || (p.name === 'Deccan Property Advisors' && n !== 'Lake Vista') || (p.name === 'Keystone Realtors' && n === 'Lake Vista'); SEE[n][p.name] = [on, on, on && p.name !== 'UrbanNest Brokers']; }); });
  function towersOf(n) { return n === 'Skyline Towers' ? ['Tower A', 'Tower B'] : n === 'Lake Vista' ? ['Tower 1'] : ['Villas', 'Flats']; }
  M.sheet('stock_see', function (name) {
    var v = SEE[S.lsproj][name] || [false, false, false], t = towersOf(S.lsproj);
    return { title: name, ok: 'Done', body: '<p class="m-muted">' + S.lsproj + '</p>' + list(t.map(function (x, i) { return M.toggle('Sees ' + x, '', v[i]); }).concat([M.toggle('Can hold a unit', '', v[2])])) };
  });
  document.addEventListener('change', function (e) {
    var h = e.target.closest && e.target.closest('.m-sheet'); if (!h) return;
    var title = h.querySelector('h2').textContent, v = SEE[S.lsproj][title]; if (!v) return;
    var boxes = [].slice.call(h.querySelectorAll('input[type=checkbox]')), i = boxes.indexOf(e.target);
    v[i === boxes.length - 1 ? 2 : i] = e.target.checked; M.paint();
  });
  M.screen('listings', {
    group: 'Partners', title: 'Shared listings', sub: 'What each partner can see and sell', kind: 'page', ws: ['listings'],
    actions: [{ icon: 'lock', label: 'Hold requests', go: 'netstock' }],
    body: function () {
      var st = PSTAT.filter(function (x) { return x[0] === S.lsproj; })[0], t = towersOf(S.lsproj);
      return nav(PNAV, 'listings') + pills('lsproj', PROJ, S.lsproj) + card('', M.facts([['Units open', st[3] + ' of ' + st[2]], ['Locality', st[1]]])) + M.head('Partners for ' + S.lsproj) +
        list(PART.map(function (p) { var v = SEE[S.lsproj][p.name] || [false, false, false], see = t.filter(function (x, i) { return v[i]; }); return row({ av: p.name, title: p.name, sub: see.length ? 'Sees ' + see.join(', ') + (v[2] ? '. Can hold' : '. Cannot hold') : 'Sees nothing', tags: p.st !== 'Active' ? tag(p.st, p.st === 'Invited' ? 'blue' : 'amber') : '', end: M.ico('chevron-right'), sheet: 'stock_see', arg: p.name }); })) +
        card('What partners can see', list(['Price of each unit', 'Which units are available', 'Floor plans and brochure', 'Photos and videos', 'Payment plan', 'Offers and discounts'].map(function (x, i) { return M.toggle(x, '', i !== 5); })) + '<p class="m-muted">Partners never see your other leads, your team or buyer phone numbers they did not bring.</p>') +
        card('Share with a link', '<p class="m-muted">Send a partner a read-only price list of ' + S.lsproj + '. The link stops working when you turn sharing off.</p>' + btns([copy('Copy link', 'Copied')]));
    },
    footer: function () { return btn('Save sharing', { kind: 'primary', toast: 'Sharing saved for ' + S.lsproj }); },
    empty: ['No project to share', 'Add a project, then choose which partners see it.', 'Add project', { sheet: 'stock_project' }]
  });

  M.screen('partnerset', {
    group: 'Partners', title: 'Partner settings', kind: 'page', ws: ['partnerset'],
    body: function () {
      return card('When two partners claim one buyer', M.check('First claim wins', true, 'radio', 'stock_claimrule') + '<p class="m-muted">The partner who registered first keeps the buyer.</p>' + M.check('Admin decides', false, 'radio', 'stock_claimrule') + '<p class="m-muted">Every clash goes to the claims queue.</p>') +
        card('Protection window', form(field('Protection period', { type: 'select', value: '90 days', options: ['30 days', '60 days', '90 days', '180 days'] })) + '<p class="m-muted">The first partner keeps the buyer for this long. After that a new claim can win.</p>') +
        card('Partner limit', '<p><b>7 of 100</b> places used, 93 free</p>' + M.progress(7, '7 of 100 places used') + '<p class="m-muted">The limit comes from your plan. New invites are blocked when it is full.</p>' + btns([btn('See plan', { go: 'plan' })])) +
        card('AI for partners', list([M.toggle('Flag clashing claims', 'Marks a likely duplicate buyer. An admin still decides.', true), M.toggle('Draft partner updates', 'You read and send every message.', true)]));
    },
    footer: function () { return btn('Save', { kind: 'primary', toast: 'Partner settings saved' }); }
  });

  var CLAIMS = [{ no: 'CL-31', who: 'Kavya Iyer', ph: '98480 21xxx', a: 'Prime Homes Realty', ad: '2 Dec', b: 'UrbanNest Brokers', bd: '11 Dec', st: 'Waiting for admin' }, { no: 'CL-30', who: 'Manoj Pillai', ph: '99890 47xxx', a: 'Deccan Property Advisors', ad: '10 Nov', b: 'Keystone Realtors', bd: '9 Dec', st: 'Waiting for admin' }, { no: 'CL-28', who: 'Deepa Menon', ph: '90000 63xxx', a: 'UrbanNest Brokers', ad: '27 Oct', b: 'Prime Homes Realty', bd: '1 Dec', st: 'Decided for first', why: 'UrbanNest registered first and visited the site with the buyer.' }];
  M.sheet('stock_claim', function (no) {
    var c = CLAIMS.filter(function (x) { return x.no === no; })[0];
    var facts = M.facts([['Buyer', c.who], ['Phone', c.ph], ['First claim', c.a + ', ' + c.ad], ['Second claim', c.b + ', ' + c.bd]].concat(c.why ? [['Result', c.st], ['Reason', c.why]] : []));
    return c.why ? { title: 'Claim ' + no, ok: 'Close', cancel: false, body: facts } : { title: 'Decide claim ' + no, ok: 'Save decision', done: 'Decision saved. Both partners see it.', body: facts + form(field('Give the buyer to', { type: 'select', options: [c.a, c.b], req: true }) + field('Reason', { type: 'area', req: true, help: '' })) + '<p class="m-muted">Both partners see the result and your reason.</p>', onOk: function (v) { c.st = 'Decided for ' + (v['Give the buyer to'] === c.a ? 'first' : 'second'); c.why = v.Reason; paint(); } };
  });
  M.screen('claims', {
    group: 'Partners', title: 'Claims', sub: 'Two partners, one buyer. An admin decides.', kind: 'page', ws: ['claims'],
    actions: [{ icon: 'settings', label: 'Claim rules', go: 'partnerset' }],
    body: function () {
      return nav(PNAV, 'claims') + M.banner('Rule now: First claim wins') + CLAIMS.map(function (c) {
        return card(c.who, '<p class="m-muted">' + c.no + ', ' + c.ph + '</p>' + list([row({ av: c.a, title: c.a, sub: 'First claim, ' + c.ad }), row({ av: c.b, title: c.b, sub: 'Second claim, ' + c.bd })]) + btns([btn(c.why ? 'View' : 'Decide', { sheet: 'stock_claim', arg: c.no })]), { tag: tag(c.why ? 'Decided' : 'Waiting', c.why ? 'green' : 'amber') });
      }).join('') + (CLAIMS[0].why ? '' : M.ai('Possible duplicate, AI suggestion', 'Kavya Iyer: the phone number and project match in both claims. Prime Homes Realty registered 9 days earlier. A hint only. You decide.'));
    },
    empty: ['No claims', 'When two partners register the same buyer, it shows here.']
  });

  var REG = [['Rohan Das', '98480 31207', '12 Dec', 'Prime Homes Realty', 'Skyline Towers', 'No match', '12 Mar 2027', 'Waiting'], ['Kavya Iyer', '98480 21555', '2 Dec', 'Prime Homes Realty', 'Skyline Towers', 'No match', '2 Mar 2027', 'Accepted'], ['Kavya Iyer', '98480 21555', '11 Dec', 'UrbanNest Brokers', 'Skyline Towers', 'Second broker', 'Not protected', 'Waiting'], ['Arjun Reddy', '99890 44120', '4 Nov', 'Prime Homes Realty', 'Skyline Towers', 'No match', '2 Feb 2027', 'Accepted'], ['Neha Kapoor', '97010 66231', '6 Dec', 'Prime Homes Realty', 'Green Meadows', 'No match', '6 Mar 2027', 'Accepted'], ['Farhan Ali', '96520 18840', '12 Dec', 'Deccan Property Advisors', 'Lake Vista', 'Already a lead', 'Not protected', 'Waiting'], ['Deepa Menon', '90000 63214', '1 Dec', 'Prime Homes Realty', 'Lake Vista', 'No match', 'Not protected', 'Rejected'], ['Kiran Tiwari', '98220 41765', '9 Dec', 'Lake Vista Realty', 'Lake Vista', 'No match', '9 Mar 2027', 'Accepted'], ['Vikram Singh', '98660 71124', '15 Nov', 'Lake Vista Realty', 'Green Meadows', 'No match', '13 Feb 2027', 'Accepted'], ['Farida Begum', '91000 52266', '4 Dec', 'Lake Vista Realty', 'Skyline Towers', 'No match', 'Not protected', 'Rejected']];
  M.sheet('stock_reg', function (i) {
    var r = REG[+i], wait = r[7] === 'Waiting';
    return { title: r[0], ok: wait ? 'Accept' : 'Close', cancel: wait ? 'Not now' : false, done: wait ? 'Accepted. Protected until ' + (r[6] === 'Not protected' ? '12 Mar 2027' : r[6]) : '', body: M.facts([['Phone', r[1]], ['Broker', r[3]], ['Project', r[4]], ['Registered', r[2]], ['Status', regtag(r[7]), true], ['Duplicate check', r[5]], ['Protected until', r[6]]]) + (wait ? btns([btn('Reject', { sheet: 'stock_regreject', arg: i })]) : ''), onOk: wait ? function () { r[7] = 'Accepted'; if (r[6] === 'Not protected') r[6] = '12 Mar 2027'; paint(); } : null };
  });
  M.sheet('stock_regreject', function (i) { var r = REG[+i]; return { title: 'Reject ' + r[0] + '?', ok: 'Reject', danger: true, done: 'Registration rejected', body: form(field('Reason', { type: 'select', options: ['Already our lead', 'Another broker registered first', 'Wrong or incomplete details', 'Project not shared with you'], req: true }) + field('Explain in one or two lines', { type: 'area' })) + '<p class="m-muted">' + r[3] + ' reads this reason.</p>', onOk: function () { r[7] = 'Rejected'; r[6] = 'Not protected'; paint(); } }; });
  M.sheet('stock_summary', function () { return { title: 'Dispute summary: Deepa Menon', ok: 'Decide now', cancel: 'Close', onOk: function () { M.show(M.sheets.stock_decidedis()); }, body: M.ai('AI summary', 'Prime Homes Realty says they reached the buyer first. Your records show the earlier contact below. Check the records, then decide.') + M.time([['walk', '14 Oct, walk-in at the site office', 'Your lead record'], ['briefcase', '1 Dec, registration by Prime Homes Realty', 'Network'], ['chat', 'Not dated: they say they spoke on 12 October', 'Broker statement']]) }; });
  M.sheet('stock_decidedis', function () { return toastSheet('Decide the dispute on Deepa Menon', form(field('Decision', { type: 'select', options: ['Keep the rejection', 'Accept the broker claim'], req: true }) + field('Reason', { type: 'area', req: true })), 'Save decision', 'Decision saved'); });
  M.screen('regs', {
    group: 'Partners', title: 'Registrations', sub: 'The first broker is protected', kind: 'page', ws: ['regs'],
    actions: [{ icon: 'building', label: 'Shared stock', go: 'netstock' }],
    body: function () {
      var st = { 'Rohan Das': ['Registered', 'None', 'None'], 'Kavya Iyer': ['Visit done', 'Done 10 Dec', 'None'], 'Arjun Reddy': ['Visit done', 'Done 7 Dec', 'None'], 'Neha Kapoor': ['New', 'Booked 14 Dec', 'None'], 'Deepa Menon': ['Registered', 'None', 'None'] };
      var mine = REG.filter(function (r) { return r[3] === 'Prime Homes Realty' || r[0] === 'Rohan Das'; });
      return nav(PNAV, 'regs') + M.tabs([
        ['Builder side', '<p class="m-muted">Registrations to check</p>' + M.chips(['All', 'Waiting', 'Accepted', 'Rejected']) + list(REG.map(function (r, i) { return row({ av: r[0], title: r[0], sub: r[3] + ', ' + r[4] + ', ' + r[2], tags: regtag(r[7]) + (r[5] === 'No match' ? '' : tag(r[5], 'orange')), sheet: 'stock_reg', arg: i, filter: r[7] }); })) +
          M.ai('Same buyer from two brokers, AI suggestion', 'Kavya Iyer was registered by two brokers. Prime Homes Realty registered this buyer on 2 Dec and is protected. A hint only. You accept or reject.') +
          card('Disputes', '<p><b>Deepa Menon, Prime Homes Realty</b></p><p class="m-muted">“We spoke to this buyer on 12 October, before the walk-in.”</p>' + btns([btn('Summarise', { icon: 'bolt', sheet: 'stock_summary' }), btn('Decide', { sheet: 'stock_decidedis' })])) +
          card('Protection period', form(field('Protection period', { type: 'select', value: '90 days', options: ['30 days', '60 days', '90 days', '180 days'] })) + '<p class="m-muted">A second broker inside the period is flagged and never accepted without you.</p>')],
        ['Broker side', '<p class="m-muted">What Prime Homes Realty sees in their workspace</p>' + M.chips(['All', 'Waiting', 'Accepted', 'Rejected']) + list(mine.map(function (r) { var s = st[r[0]] || ['Registered', 'None', 'None']; return row({ av: r[0], title: r[0], sub: r[4] + '. Stage ' + s[0].toLowerCase() + ', visit ' + s[1].toLowerCase() + ', booking ' + s[2].toLowerCase(), tags: regtag(r[7]), sheet: 'stock_myreg2', arg: r[0], filter: r[7] }); })) + btns([btn('Register a buyer', { icon: 'plus', sheet: 'stock_register' }), btn('Dispute', { sheet: 'stock_dispute2' })]) + '<p class="m-muted">Builder stage changes, visits and bookings appear here. You see only buyers you registered.</p>']]);
    },
    mount: keep,
    empty: ['No registrations yet', 'When a broker registers a buyer, you check it here.']
  });
  M.sheet('stock_myreg2', function (n) { var r = REG.filter(function (x) { return x[0] === n; })[0]; return { title: n, ok: 'Close', cancel: false, body: M.facts([['Phone', r[1]], ['Builder', 'Sunrise Developers'], ['Project', r[4]], ['Registered', r[2]], ['Status', r[7]], ['Protected until', r[6]]]) }; });
  M.sheet('stock_dispute2', function () { return toastSheet('Dispute: Deepa Menon', form(field('What should the builder look at', { type: 'area', req: true, value: 'We spoke to this buyer on 12 October, before the walk-in.' })), 'Raise dispute', 'Dispute raised'); });

  var HREQ = [{ u: 'A-1403', br: 'Prime Homes Realty', who: 'Kavya Iyer', h: '48 hours', end: '15 Dec, 6 pm', st: 'Waiting' }, { u: 'B-0706', br: 'Prime Homes Realty', who: 'Rohan Das', h: '24 hours', end: '12 Dec, 5 pm', st: 'Expired' }, { u: 'L-0803', br: 'UrbanNest Brokers', who: 'Manoj Pillai', h: '24 hours', end: '14 Dec, 11 am', st: 'Held' }];
  M.act('stock_hreq', function (el) { var a = el.dataset.arg.split('|'), h = HREQ.filter(function (x) { return x.u === a[0]; })[0]; h.st = a[1]; paint(); M.toast('Hold request on ' + a[0] + ': ' + a[1].toLowerCase()); });
  M.sheet('stock_nhold', function (u) { return toastSheet('Ask to hold ' + u, form(field('Buyer you registered', { type: 'select', value: 'Kavya Iyer', options: ['Kavya Iyer', 'Arjun Reddy', 'Neha Kapoor'] }) + field('Hold for', { type: 'select', value: '24 hours', options: ['24 hours', '48 hours', '72 hours'] })) + '<p class="m-muted">The builder approves or declines. A hold ends by itself.</p>', 'Send request', 'Hold request sent'); });
  M.screen('netstock', {
    group: 'Partners', title: 'Stock and holds', sub: 'Only shared projects appear', kind: 'page', ws: ['netstock'],
    actions: [{ icon: 'settings', label: 'Sharing choices', go: 'listings' }],
    body: function () {
      var rows = [['A-1403', '3 BHK', '1,850', '₹1.24 Cr', 'Hold asked'], ['A-1201', '3 BHK', '1,850', '₹1.19 Cr', 'Available'], ['B-0904', '2 BHK', '1,240', '₹84 L', 'Available'], ['B-0706', '2 BHK', '1,240', '₹81 L', 'Available']];
      var tstat = function (s) { return tag(s, s === 'Waiting' ? 'amber' : s === 'Held' || s === 'Approved' ? 'green' : ''); };
      return nav(PNAV, 'netstock') + M.tabs([
        ['Broker side', M.banner('What Prime Homes Realty sees. Unshared projects never show.') + pills('proj', PROJ, S.proj) + M.head('Availability and price list') + list(rows.map(function (r) { return row({ icon: 'building', tone: r[4] === 'Available' ? 'green' : 'amber', title: r[0], sub: r[1] + ', ' + r[2] + ' sq ft, ' + r[3], end: r[4] === 'Available' ? btn('Ask to hold', { sheet: 'stock_nhold', arg: r[0] }) : tag(r[4], 'amber') }); })) + btns([btn('Price list', { icon: 'download', sheet: 'stock_export', arg: 'price list|4 units of ' + S.proj + '.' })]) +
          M.head('Brochures and media') + list([[S.proj + ' brochure.pdf', '4.2 MB'], [S.proj + ' floor plans.pdf', '2.1 MB'], [S.proj + ' site photos', '18 photos']].map(function (f) { return row({ icon: 'file', title: f[0], sub: f[1], end: btn('View', { toast: 'Preview opened. It disappears when sharing stops.' }) }); })) +
          M.head('My hold requests') + list(HREQ.slice(0, 2).map(function (h) { return row({ icon: 'lock', title: h.u + ', ' + h.who, sub: h.h + ', ends ' + h.end, tags: tstat(h.st), end: h.st === 'Waiting' ? btn('Withdraw', { act: 'stock_hreq', arg: h.u + '|Withdrawn' }) : '' }); }))],
        ['Builder side', M.head('Hold requests from your brokers') + HREQ.map(function (h) { return card(h.u + ', ' + h.who, '<p class="m-muted">' + h.br + '. ' + h.h + ', ends ' + h.end + '</p>' + (h.st === 'Waiting' ? btns([btn('Decline', { act: 'stock_hreq', arg: h.u + '|Declined' }), btn('Approve', { act: 'stock_hreq', arg: h.u + '|Approved' })]) : h.st === 'Held' ? btns([btn('Release', { act: 'stock_hreq', arg: h.u + '|Released' })]) : ''), { tag: tstat(h.st) }); }).join('')]]);
    },
    mount: keep,
    empty: ['Nothing shared yet', 'Share a project and hold requests show here.', 'Choose sharing', { go: 'listings' }]
  });

  /* ---------- reports ---------- */
  var RNAV = [['Overview', 'reports'], ['Sources', 'repsource'], ['Team', 'repteam'], ['Projects', 'repproject'], ['Campaigns', 'campaigns'], ['Saved', 'saved'], ['Ask', 'repask']];
  var RACT = [{ icon: 'calendar', label: 'Choose period', sheet: 'stock_period' }, { icon: 'dots', label: 'More report actions', menu: 'stock_repmore' }];
  M.menu('stock_repmore', function () { return { title: 'Reports', items: [{ icon: 'download', label: 'Export', sheet: 'stock_export', arg: 'report|The numbers on this screen, ' + S.period.toLowerCase() + '.' }, { icon: 'star', label: 'Saved reports', go: 'saved' }, { icon: 'bolt', label: 'Ask and forecast', go: 'repask' }, { icon: 'star', label: 'Save a report', sheet: 'stock_savereport' }] }; });
  var SAMPLE = [['Meera Verma', 'Skyline Towers', '99acres', 'Ravi Kumar', '1 Dec'], ['Vivek Varma', 'Lake Vista', 'Broker', 'Sneha N.', '4 Dec'], ['Rekha Nair', 'Green Meadows', 'Walk-in', 'Sanjay Rao', '7 Dec'], ['Nikhil Bose', 'Skyline Towers', 'WhatsApp', 'Priya M.', '10 Dec'], ['Anjali Gupta', 'Lake Vista', 'MagicBricks', 'Ravi Kumar', '13 Dec']];
  M.sheet('stock_drill', function (arg) {
    var a = arg.split('|'), n = +a[1], rows = SAMPLE.slice(0, Math.min(n, 5));
    return { title: a[0] + ': ' + n, ok: n ? 'Open in Leads' : 'Close', cancel: n ? 'Close' : false, then: n ? 'leads' : null, body: n ? list(rows.map(function (r) { return row({ av: r[0], title: r[0], sub: r[1] + ', ' + r[2] + ', ' + r[3] + ', ' + r[4] }); })) + '<p class="m-muted">Showing ' + rows.length + ' of ' + n + ' records.</p>' + btn('Export CSV', { icon: 'download', toast: 'File saved to your downloads' }) : '<p>No records.</p>' };
  });
  function drill(title, n) { return { sheet: 'stock_drill', arg: title + '|' + n }; }
  M.sheet('stock_why', function (what) {
    var t = { leads: ['Why did portal leads change?', ['99acres brought 34 more leads', 'The featured listing started on 1 December'], 'See the 99acres leads'], speed: ['Why is first reply faster?', ['Auto-assign was turned on for portal leads', 'First reply fell from 6 minutes to 4 minutes'], 'See the team'], project: ['Why did bookings fall?', ['Skyline had 1 booking, 1 fewer than November', 'Three buyers wait for a manager or a payment'], 'See bookings'], cost: ['Why did cost per lead change?', ['99acres brought 34 more leads', 'First reply got faster, 6 min to 4 min', 'Google ads brought 8 fewer leads'], 'See the 99acres leads'] }[what];
    return { title: t[0], ok: t[2], cancel: 'Close', then: what === 'speed' ? 'repteam' : what === 'project' ? 'bookings' : 'leads', body: M.ai('Compared with 1 to 13 November', t[1].join('. ') + '.') + '<p class="m-muted">An explanation from your own records. Check the lists before you act.</p>' };
  });
  function period(scaled) { if (S.period === 'This month') return '<p class="m-muted">This month, December.</p>'; return scaled ? '<p class="m-muted">' + S.period + '. Sample estimates.</p>' : M.banner('This sample has figures for December only. The numbers below are for December.', 'amber'); }
  M.screen('reports', {
    group: 'Home and reports', title: 'Reports', sub: 'December, all projects', kind: 'page', ws: ['reports'], actions: RACT,
    body: function () {
      var k = PF[S.period], n = function (v) { return Math.round(v * k); };
      var funnel = [['New', 412], ['Contacted', 268], ['Visit done', 96], ['Negotiation', 31], ['Booked', 4]];
      return nav(RNAV, 'reports') + period(true) +
        card('Lead funnel', list(funnel.map(function (f) { return meter(f[0], String(n(f[1])), Math.max(4, Math.round(f[1] / 412 * 100)), '', drill('Funnel, ' + f[0].toLowerCase(), n(f[1]))); }))) +
        card('New leads by week', bars([62, 69, 66, 80, 77, 96, 104, 118], ['20 Oct', '', '', '', '17 Nov', '', '', '8 Dec'], 'New leads for the last 8 weeks, from 62 to 118'), { tag: tag('Last 8 weeks', '') }) +
        card('Team this month', list([['Sneha N.', '₹3 Cr', 2], ['Ravi Kumar', '₹2.1 Cr', 2], ['Sanjay Rao', 'Nil', 0]].map(function (t, i) { return row({ av: t[0], title: (i + 1) + '. ' + t[0], sub: 'Bookings', end: '<b>' + t[1] + '</b>', sheet: 'stock_drill', arg: t[0] + ', bookings|' + t[2] }); })), { link: ['Team report', { go: 'repteam' }] }) +
        card('Where leads came from', list(D.sources.map(function (s) { return meter(s[0], String(n(s[1])), Math.round(s[1] / 140 * 100), n(s[2]) + ' visits, ' + s[3] + ' booked', drill(s[0] + ' leads', n(s[1]))); })) + '<p class="m-muted">Total ' + n(412) + ' leads, ' + n(96) + ' visits, ' + n(4) + ' booked.</p>', { link: ['Sources', { go: 'repsource' }] }) +
        card('Units by status', '<p class="m-muted">Skyline Towers, Tower A, 112 units</p>' + stack([['Available', 34, '--st-green'], ['On hold', 4, '--st-amber'], ['Booked', 1, '--st-blue'], ['Sold', 73, '--st-grey']]) + list([['Booked', 1], ['Available', 34], ['On hold', 4], ['Sold', 73]].map(function (s) { return row({ icon: 'building', title: s[0], end: '<b>' + s[1] + '</b>', sheet: 'stock_drill', arg: 'Tower A units, ' + s[0].toLowerCase() + '|' + s[1] }); })));
    },
    empty: ['Nothing to report yet', 'Reports fill up as leads and visits come in.', 'Add lead', { sheet: 'newlead' }]
  });
  M.screen('repsource', {
    group: 'Home and reports', name: 'Report: sources', title: 'Sources', sub: 'Where leads came from', kind: 'page', ws: ['repsource'], actions: RACT,
    body: function () {
      var src = [['99acres', 140, 96, 31, 3, '3 min'], ['Meta ads', 99, 58, 22, 1, '6 min'], ['MagicBricks', 74, 49, 18, 1, '4 min'], ['WhatsApp', 58, 44, 16, 1, '2 min'], ['Walk-in', 27, 27, 6, 1, 'At the desk'], ['Broker', 14, 12, 3, 0, '18 min']];
      return nav(RNAV, 'repsource') + pills('rproj', ['All projects'].concat(PROJ), S.rproj || 'All projects') + period() +
        M.ai('Portal leads are up 34 this month.', 'Choose any number to open the list behind it.', [btn('Why did this change?', { sheet: 'stock_why', arg: 'leads' })]) +
        card('Leads by week', bars([62, 69, 66, 80, 77, 96, 104, 118], ['20 Oct', '', '', '', '17 Nov', '', '', '8 Dec'], 'Leads by week, portals, ads and social')) +
        M.kpis([['Best source', '99acres', '140 leads, 3 bookings', { sheet: 'stock_drill', arg: '99acres leads|140' }], ['Share of leads', '34%', '99acres'], ['Lead to visit', '22%', '99acres'], ['First reply', '3 min', '99acres']]) +
        M.banner('Walk-ins book most often for each lead, 1 in 14.', 'green', 'walk') + M.head('All sources') +
        list(src.map(function (s) { return meter(s[0], String(s[1]), Math.round(s[1] / 140 * 100), s[2] + ' contacted, ' + s[3] + ' visits, ' + s[4] + ' booked. First reply: ' + s[5], drill(s[0] + ' leads', s[1])); })) +
        '<p class="m-muted">Total 412 leads, 286 contacted, 96 visits, 7 bookings. First reply 4 min.</p>';
    },
    empty: ['No sources yet', 'Connect a source or add a lead to see where enquiries come from.', 'Lead sources', { go: 'sources' }]
  });
  var TEAMR = [['Ravi Kumar', 'Admin', 142, '3 min', 214, 38, 2, '₹2.1 Cr'], ['Sneha N.', 'Sales', 118, '4 min', 176, 29, 2, '₹3 Cr'], ['Sanjay Rao', 'Sales', 96, '7 min', 131, 21, 0, 'Nil'], ['Priya M.', 'Sales, joined 1 December', 56, '5 min', 72, 8, 0, 'Nil']];
  M.sheet('stock_person', function (n) { var t = TEAMR.filter(function (x) { return x[0] === n; })[0]; return { title: n, ok: 'Open their leads', cancel: 'Close', then: 'leads', body: '<p class="m-muted">' + t[1] + '</p>' + M.facts([['Leads handled', t[2]], ['First reply', t[3]], ['Calls', t[4]], ['Visits done', t[5]], ['Bookings', t[6]], ['Value', t[7]]]) }; });
  M.screen('repteam', {
    group: 'Home and reports', name: 'Report: team', title: 'Team', sub: 'How each person did', kind: 'page', ws: ['repteam'], actions: RACT,
    body: function () {
      return nav(RNAV, 'repteam') + period() + M.ai('First reply is 2 minutes faster than November.', 'First reply time for the whole team is 4 min.', [btn('Why did this change?', { sheet: 'stock_why', arg: 'speed' })]) +
        card('Ranking by booking value', list([['Sneha N.', '₹3 Cr'], ['Ravi Kumar', '₹2.1 Cr'], ['Sanjay Rao', 'Nil'], ['Priya M.', 'No booking yet']].map(function (t, i) { return row({ av: t[0], title: (i + 1) + '. ' + t[0], end: '<b>' + t[1] + '</b>', sheet: 'stock_person', arg: t[0] }); }))) +
        card('Site visits done by week', '<p class="m-muted">Whole team, 28 visits this week.</p>' + bars([11, 14, 17, 20, 25, 28], ['9 Nov', '16 Nov', '23 Nov', '30 Nov', '7 Dec', 'Now'], 'Visits by week, rising to 28')) +
        M.head('Each person') + list(TEAMR.map(function (t) { return row({ av: t[0], title: t[0], sub: t[2] + ' leads, ' + t[4] + ' calls, ' + t[5] + ' visits. First reply ' + t[3], end: '<b>' + t[7] + '</b>' + t[6] + ' booked', sheet: 'stock_person', arg: t[0] }); })) +
        '<p class="m-muted">Total 412 leads, 593 calls, 96 visits, 4 bookings, ₹5.1 Cr.</p>';
    },
    empty: ['No team activity yet', 'Invite your team, then their work shows here.', 'Open team', { go: 'team' }]
  });
  M.screen('repproject', {
    group: 'Home and reports', name: 'Report: projects', title: 'Projects report', sub: 'Enquiries, visits and bookings', kind: 'page', ws: ['repproject'], actions: RACT,
    body: function () {
      var each = [['Skyline Towers', 'Gachibowli', 214, 52, 1, '58 of 192', '₹1.09 Cr'], ['Lake Vista', 'Narsingi', 121, 29, 1, '52 of 156', '₹72 L'], ['Green Meadows', 'Kondapur', 77, 15, 2, '21 of 64', '₹3.29 Cr']];
      var interest = [['Skyline Towers', 96, 41, 52, 18, 4], ['Lake Vista', 58, 17, 29, 12, 2], ['Green Meadows', 31, 9, 15, 8, 1]], vis = [['Skyline Towers', 52, 39, 6, 3, 4], ['Lake Vista', 29, 19, 5, 4, 1], ['Green Meadows', 15, 11, 2, 1, 1]];
      return nav(RNAV, 'repproject') + period() + M.ai('Skyline Towers has 1 booking, 1 fewer than November.', 'Choose any number to open the list behind it. Funnels are built from the stage-change history of each lead.', [btn('Why did this change?', { sheet: 'stock_why', arg: 'project' })]) +
        M.tabs([
          ['Summary', each.map(function (e) { return card(e[0], '<p class="m-muted">' + e[1] + '. Booking value ' + e[6] + '. Units left ' + e[5] + '.</p>' + trio([['Enquiries', e[2], '', drill(e[0] + ' enquiries', e[2])], ['Visits', e[3], '', drill(e[0] + ' visits', e[3])], ['Bookings', e[4], '', { go: 'bookings' }]])); }).join('') + '<p class="m-muted">Total 412 enquiries, 96 visits, 4 bookings, 131 of 412 units left, ₹5.1 Cr.</p>' + card('Units by status', '<p class="m-muted">All projects, 412 units</p>' + stack([['Available', 131, '--st-green'], ['On hold', 8, '--st-amber'], ['Booked or sold', 273, '--st-blue']]) + legend([['Available', 131, '--st-green'], ['On hold', 8, '--st-amber'], ['Booked or sold', 273, '--st-blue']]))],
          ['Funnel', card('Skyline Towers funnel', list([['Enquiries', 214], ['Contacted', 139], ['Visit done', 52], ['Negotiation', 17], ['Booked', 1]].map(function (f) { return meter(f[0], String(f[1]), Math.max(3, Math.round(f[1] / 214 * 100)), '', drill('Skyline, ' + f[0].toLowerCase(), f[1])); }))) + card('Bookings by month', '<p class="m-muted">All projects, ₹ crore. December ₹5.1 Cr.</p>' + bars(D.months[1], D.months[0], 'Bookings by month in crore rupees'))],
          ['Interest and visits', card('Buyer interest', interest.map(function (i) { return '<p><b>' + i[0] + '</b></p>' + M.facts([['Interested', i[1]], ['Shortlisted', i[2]], ['Visited', i[3]], ['Rejected', i[4]], ['Booked', i[5]]]); }).join('')) + card('Visits by project', vis.map(function (v) { return '<p><b>' + v[0] + '</b></p>' + M.facts([['Booked', v[1]], ['Completed', v[2]], ['No-show', v[3]], ['Cancelled', v[4]], ['To come', v[5]]]); }).join(''))]]);
    },
    mount: keep,
    empty: ['No project data yet', 'Add a project and link leads to it.', 'Add project', { sheet: 'stock_project' }]
  });

  var CAMP = [['Skyline 3 BHK, featured listing', '99acres', '1 Dec to 31 Dec', '₹1,50,000', '₹1,20,000', 140, '₹857', 31, '₹3,871', 1, '₹1,20,000', 'Running'], ['Lake Vista launch, lead form', 'Meta ads', '24 Nov to 20 Dec', '₹1,60,000', '₹1,35,000', 99, '₹1,364', 22, '₹6,136', 1, '₹1,35,000', 'Running'], ['Skyline premium listing', 'MagicBricks', '1 Dec to 31 Dec', '₹90,000', '₹80,000', 74, '₹1,081', 18, '₹4,444', 1, '₹80,000', 'Running'], ['Villas in Kondapur, search', 'Google ads', '5 Dec to 25 Dec', '₹60,000', '₹45,000', 11, '₹4,091', 2, '₹22,500', 0, 'No data', 'Running'], ['Weekend open house reels', 'Instagram', '6 Dec to 14 Dec', '₹20,000', '₹18,000', 5, '₹3,600', 1, '₹18,000', 0, 'No data', 'Running'], ['Green Meadows listing', 'Housing', '1 Oct to 30 Nov', '₹12,000', '₹12,000', 2, '₹6,000', 0, 'No data', 0, 'No data', 'Ended']];
  var ADS = true;
  M.sheet('stock_camp', function (n) { var c = CAMP.filter(function (x) { return x[0] === n; })[0]; return { title: c[0], ok: 'See the leads', cancel: 'Close', then: 'leads', body: M.src(c[1]) + M.facts([['Dates', c[2]], ['Budget', c[3]], ['Spend', c[4]], ['Leads', c[5]], ['Cost per lead', c[6]], ['Visits', c[7]], ['Cost per visit', c[8]], ['Bookings', c[9]], ['Cost per booking', c[10]]]) }; });
  M.sheet('stock_addcamp', function () { return { title: 'Add a campaign', ok: 'Add campaign', done: 'Campaign added', body: form(field('Campaign name', { req: true }) + field('Channel', { type: 'select', value: '99acres', options: ['99acres', 'Meta ads', 'MagicBricks', 'WhatsApp', 'Walk-in', 'Broker', 'Google ads', 'Instagram', 'Housing', 'Website form'] }) + field('Project', { type: 'select', value: 'Skyline Towers', options: PROJ }) + field('From', { type: 'date', value: '13 Dec 2026' }) + field('To', { type: 'date' }) + field('Budget, ₹', { type: 'number', req: true }) + field('Spend so far, ₹', { type: 'number' })), onOk: function (v) { CAMP.push([v['Campaign name'], v.Channel, v.From + ' to ' + (v.To || 'now'), '₹' + v['Budget, ₹'], '₹' + (v['Spend so far, ₹'] || 0), 0, 'No data', 0, 'No data', 0, 'No data', 'Running']); paint(); } }; });
  M.sheet('stock_budgets', function () { return toastSheet('Change budgets', form(field('99acres budget, ₹', { type: 'number', value: '165000' }) + field('Google ads budget, ₹', { type: 'number', value: '45000' })) + '<p class="m-muted">This changes your records only.</p>', 'Save budgets', 'Budgets saved'); });
  M.act('stock_noads', function () { ADS = false; paint(); });
  M.screen('campaigns', {
    group: 'Home and reports', title: 'Campaigns', sub: 'Spend and what came back', kind: 'page', ws: ['campaigns'],
    actions: [{ icon: 'globe', label: 'Lead sources', go: 'sources' }, { icon: 'dots', label: 'More report actions', menu: 'stock_repmore' }],
    body: function () {
      return nav(RNAV, 'campaigns') + M.kpis([['Spend', '₹4,10,000', 'of ₹4,92,000 budget'], ['Leads', '331', 'from 6 campaigns', { go: 'leads' }], ['Cost per lead', '₹1,239', 'why it changed', { sheet: 'stock_why', arg: 'cost' }], ['Bookings', '3', '₹1,36,667 each', { go: 'bookings' }]]) +
        M.chips(['All', 'Running', 'Ended']) +
        list(CAMP.map(function (c) { return row({ icon: 'globe', title: c[0], sub: c[1] + ', ' + c[2] + '. Spent ' + c[4] + ' of ' + c[3], tags: tag(c[11], c[11] === 'Running' ? 'green' : ''), end: '<b>' + c[5] + ' leads</b>' + c[6], sheet: 'stock_camp', arg: c[0], filter: c[11] }); })) +
        '<p class="m-muted">You enter the spend. Leads are matched by source and date.</p>' +
        (ADS ? M.ai('Where to move ad money, AI suggestion', 'Google ads cost ₹4,091 a lead against ₹857 on 99acres. You could move ₹15,000 of the unspent Google budget to the 99acres listing. VelBEE never moves money or changes an ad.', [btn('Change budgets', { sheet: 'stock_budgets' }), btn('Dismiss', { act: 'stock_noads' })]) : '');
    },
    fab: { label: 'Add campaign', sheet: 'stock_addcamp' },
    empty: ['No campaigns yet', 'Add a campaign with its spend to see cost per lead.', 'Add campaign', { sheet: 'stock_addcamp' }]
  });

  var SREP = [['Portal leads by week', 'Sources', 'Portals only', 'This month'], ['Team visits and bookings', 'Team', 'Whole team', 'This month'], ['Skyline funnel', 'Funnel', 'Skyline Towers', 'This quarter']];
  var SCHED = [['Team visits and bookings', 'Every Monday, 9 am', 'Ravi Kumar, Sneha N.', '7 Dec, 9:00 am', true], ['Portal leads by week', 'Every day, 8 am', 'Ravi Kumar', '2 Dec, 8:00 am', false]];
  M.sheet('stock_savereport', function (n) {
    var r = SREP.filter(function (x) { return x[0] === n; })[0];
    return { title: r ? 'Change report' : 'Save a report', ok: 'Save', done: 'Report saved', body: form(field('Name', { value: r ? r[0] : '', req: true }) + field('Report type', { type: 'select', value: r ? r[1] : 'Sources', options: ['Sources', 'Team', 'Projects', 'Campaigns', 'Funnel', 'Response time'] }) + field('Period', { type: 'select', value: r ? r[3] : 'This month', options: ['This month', 'Last month', 'This quarter', 'This week'] }) + field('Filter', { type: 'select', value: r ? r[2] : 'All projects', options: ['All projects', 'Skyline Towers', 'Green Meadows', 'Lake Vista', 'Portals only', 'Whole team'] })), onOk: function (v) { var nv = [v.Name, v['Report type'], v.Filter, v.Period]; if (r) SREP[SREP.indexOf(r)] = nv; else SREP.push(nv); paint(); } };
  });
  M.sheet('stock_schedule', function (n) { return { title: 'Email a report', ok: 'Save schedule', done: 'Schedule saved. Ready to connect your email provider.', body: form(field('Saved report', { type: 'select', value: n || SREP[0][0], options: SREP.map(function (r) { return r[0]; }) }) + field('How often', { type: 'select', value: 'Every Monday', options: ['Every day', 'Every Monday', 'On the 1st of each month'] }) + field('Time', { type: 'select', value: '9 am', options: ['8 am', '9 am', '12 pm', '6 pm'] }) + field('Recipients', { type: 'multi', value: D.me.name, options: D.team, req: true })) + '<p class="m-muted">Each email contains only the records the person who saved it can see. The CSV file is attached.</p>', onOk: function (v) { SCHED.push([v['Saved report'], v['How often'] + ', ' + v.Time, v.Recipients, 'Not sent yet', true]); paint(); } }; });
  M.sheet('stock_openrep', function (n) {
    var src = [['99acres', 140, 31, 3], ['Meta ads', 99, 22, 1], ['MagicBricks', 74, 18, 1], ['WhatsApp', 58, 16, 1], ['Walk-in', 27, 6, 0], ['Broker', 14, 3, 0]];
    var r = SREP.filter(function (x) { return x[0] === n; })[0];
    return { title: n, ok: 'Open full report', cancel: 'Close', then: r[1] === 'Team' ? 'repteam' : r[1] === 'Funnel' || r[1] === 'Projects' ? 'repproject' : 'repsource', body: '<p class="m-muted">' + r[1] + ', ' + r[2] + ', ' + r[3] + '</p>' + list(src.map(function (s) { return row({ icon: 'globe', title: s[0], sub: s[2] + ' visits, ' + s[3] + ' bookings', end: '<b>' + s[1] + ' leads</b>' }); })) + btn('Export CSV', { icon: 'download', toast: 'File saved to your downloads' }) };
  });
  M.sheet('stock_delrep', function (n) { return { title: 'Delete ' + n + '?', ok: 'Delete report', danger: true, done: 'Report deleted', body: '<p>Its email schedules stop too.</p>', onOk: function () { SREP = SREP.filter(function (r) { return r[0] !== n; }); SCHED = SCHED.filter(function (r) { return r[0] !== n; }); paint(); } }; });
  M.menu('stock_rep', function (n) { return { title: n, items: [{ icon: 'eye', label: 'Open', sheet: 'stock_openrep', arg: n }, { icon: 'send', label: 'Email on a schedule', sheet: 'stock_schedule', arg: n }, { icon: 'edit', label: 'Edit', sheet: 'stock_savereport', arg: n }, { icon: 'trash', label: 'Delete', danger: true, sheet: 'stock_delrep', arg: n }] }; });
  M.menu('stock_sched', function (i) { var s = SCHED[+i]; return { title: s[0], items: [{ icon: s[4] ? 'clock' : 'play', label: s[4] ? 'Pause' : 'Resume', sheet: 'stock_toggle', arg: i }, { icon: 'edit', label: 'Edit', sheet: 'stock_schedule', arg: s[0] }, { icon: 'trash', label: 'Delete schedule', danger: true, sheet: 'stock_delsched', arg: i }] }; });
  M.sheet('stock_toggle', function (i) { var s = SCHED[+i]; return { title: (s[4] ? 'Pause' : 'Resume') + ' this schedule?', ok: s[4] ? 'Pause' : 'Resume', done: s[4] ? 'Paused' : 'Emails are on again', body: '<p>' + esc(s[0]) + ', ' + s[1] + '</p>', onOk: function () { s[4] = !s[4]; paint(); } }; });
  M.sheet('stock_delsched', function (i) { return { title: 'Delete this schedule?', ok: 'Delete schedule', danger: true, done: 'Schedule deleted', body: '<p>No more emails go out for it. The saved report stays.</p>', onOk: function () { SCHED.splice(+i, 1); paint(); } }; });
  M.screen('saved', {
    group: 'Home and reports', title: 'Saved reports', sub: 'Reports you kept and their emails', kind: 'page', ws: ['saved'],
    actions: [{ icon: 'bolt', label: 'Ask and forecast', go: 'repask' }, { icon: 'plus', label: 'Save a report', sheet: 'stock_savereport' }],
    body: function () {
      return nav(RNAV, 'saved') + M.head('Saved reports') + list(SREP.map(function (r) { return row({ icon: 'report', title: r[0], sub: r[1] + ', ' + r[2] + ', ' + r[3], end: M.ico('dots'), menu: 'stock_rep', arg: r[0] }); })) +
        M.head('Email schedules', ['Add schedule', { sheet: 'stock_schedule' }]) + (SCHED.length ? list(SCHED.map(function (s, i) { return row({ icon: 'send', title: s[0], sub: s[1] + '. To ' + s[2].replace(/\.$/, '') + '. CSV attached. Last sent ' + s[3], tags: tag(s[4] ? 'On' : 'Paused', s[4] ? 'green' : 'amber'), end: M.ico('dots'), menu: 'stock_sched', arg: i }); })) : M.banner('No schedules yet. Add one to get a report by email.')) +
        '<p class="m-muted">Each email contains only the records the person who saved it can see. A team leader gets only their team’s rows.</p>';
    },
    empty: ['No saved reports', 'Save a report to open it again in one tap.', 'Save a report', { sheet: 'stock_savereport' }]
  });

  var ASKS = { 'Which source booked the most this month?': '99acres brought the most leads, 140 of 412, and 3 bookings.', 'Visits by person': 'Ravi Kumar 38, Sneha N. 29, Sanjay Rao 21, Priya M. 8. 96 visits in all.', 'Cost per campaign': '99acres ₹857 a lead, MagicBricks ₹1,081, Meta ads ₹1,364, Instagram ₹3,600, Google ads ₹4,091, Housing ₹6,000.', 'Funnel for Skyline': 'Enquiries 214, contacted 139, visit done 52, negotiation 17, booked 1.' };
  M.act('stock_askfill', function (el) { S.ask = el.dataset.arg; S.asked = el.dataset.arg; paint(); });
  M.act('stock_build', function () { var t = document.querySelector('.m-view textarea'); S.ask = t.value.trim(); if (!S.ask) { t.setAttribute('aria-invalid', 'true'); t.focus(); M.toast('Type a question to continue'); return; } S.asked = S.ask; paint(); });
  M.act('stock_week', function () { S.week = true; paint(); });
  M.screen('repask', {
    group: 'Home and reports', title: 'Ask and forecast', sub: 'Every answer is a report you can check', kind: 'page', ws: ['repask'],
    actions: [{ icon: 'star', label: 'Saved reports', go: 'saved' }],
    body: function () {
      var a = S.asked;
      return nav(RNAV, 'repask') + card('Ask for a report', form(field('Your question', { type: 'area', value: S.ask, placeholder: 'Which source booked the most this month?' })) + btns([btn('Build report', { kind: 'primary', icon: 'bolt', act: 'stock_build' })]) + '<div class="m-chips">' + ['Visits by person', 'Cost per campaign', 'Funnel for Skyline'].map(function (x) { return '<button type="button" class="chip" data-act="stock_askfill" data-arg="' + x + '" aria-pressed="' + (a === x) + '">' + x + '</button>'; }).join('') + '</div>', { tag: tag('AI suggestion', 'violet') }) +
        (a ? M.ai('Answer to: ' + a, ASKS[a] || 'I can report on sources, team, projects and campaigns. Try one of the suggestions.', [btn('Open the report', { go: /visit|person/i.test(a) ? 'repteam' : /cost|campaign/i.test(a) ? 'campaigns' : /funnel|project/i.test(a) ? 'repproject' : 'repsource' }), btn('Save', { sheet: 'stock_savereport' })]) : '') +
        card('Weekly summary', (S.week ? M.ai('AI suggestion', '7 to 13 December: 118 new leads, 28 site visits and 3 bookings worth ₹2.1 Cr. 99acres brought the most leads. 9 buyers still wait for a first reply.', [copy('Copy', 'Summary copied')]) : '<p class="m-muted">A short written summary of the week.</p>' + btns([btn('Write summary', { act: 'stock_week' })]))) +
        card('Booking forecast', '<p><strong style="font-size:var(--text-display)">6 to 9</strong> bookings expected by 31 January, about ₹5.4 Cr to ₹8.1 Cr.</p><p class="m-muted">From 17 deals in negotiation and 41 visits done.</p>' + btns([btn('See the 17 deals', { icon: 'eye', sheet: 'stock_drill', arg: 'Deals in negotiation|17' })]), { tag: tag('Estimate', 'amber') });
    },
    empty: ['Nothing to ask about yet', 'Add leads first, then ask a question.', 'Add lead', { sheet: 'newlead' }]
  });

  /* bring the chosen chip into view when a row of chips is wider than the phone */
  M.order.forEach(function (id) {
    var sc = M.screens[id];
    if (!sc.ws || !/^(dashboard|builder|broker|salescontrol|inventory|unitlist|pricelist|documents|partners|claims|network|regs|listings|netstock|reports|rep|campaigns|saved)/.test(id)) return;
    var before = sc.mount;
    sc.mount = function (box, ctx) {
      box.querySelectorAll('.m-chips').forEach(function (c) { var on = c.querySelector('[aria-pressed="true"]'); if (on) c.scrollLeft += on.getBoundingClientRect().right - c.getBoundingClientRect().right + 16; });
      if (before) before(box, ctx);
    };
  });
})();
