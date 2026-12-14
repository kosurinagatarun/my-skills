/* VelBEE prototype: leads, lead page, contacts, organisations, dashboard, lead rules, matching,
   builder sales control and the broker screens. Sample data only: nothing is saved or sent. */
(function () {
  'use strict';
  var U = window.vbUI, d = document, $ = U.$, $$ = U.$$, esc = U.esc, ico = U.ico, say = U.say;
  var BOARD = window.vbBoard || { add: function () {}, move: function () {}, remove: function () {} };

  /* ================= shared helpers ================= */
  var TONE = { 'New': 'blue', 'Contacted': 'teal', 'Visit booked': 'amber', 'Visit done': 'violet', 'Negotiation': 'orange', 'Booked': 'green', 'Lost': '' };
  var STAGES = ['New', 'Contacted', 'Visit booked', 'Visit done', 'Negotiation', 'Booked', 'Lost'];
  var PEOPLE = ['Ravi Kumar', 'Sneha N.', 'Sanjay Rao', 'Priya M.'];
  var PROJECTS = ['Skyline Towers', 'Green Meadows', 'Lake Vista'];
  var SOURCES = ['99acres', 'MagicBricks', 'Meta ads', 'WhatsApp', 'Instagram', 'Walk-in', 'Broker', 'Call', 'Website'];
  var LOCALITIES = ['Gachibowli', 'Kondapur', 'Narsingi', 'Tellapur', 'Miyapur'];
  var LOST = ['Budget', 'Location does not suit', 'Bought elsewhere', 'Loan not approved', 'Plan postponed', 'Not reachable'];
  var SRC = { '99acres': ['acres', '99'], 'MagicBricks': ['magicbricks', 'MB'], 'Meta ads': ['meta', 'facebook'], 'WhatsApp': ['whatsapp', 'whatsapp'], 'Instagram': ['instagram', 'instagram'], 'Walk-in': ['walkin', 'walk'], 'Broker': ['broker', 'briefcase'], 'Call': ['call', 'phone'], 'Website': ['web', 'globe'] };
  var TAGTONE = { 'NRI': 'violet', 'Loan needed': 'amber', 'Investor': 'teal', 'Vastu': 'blue', 'Ready to move': 'green' };

  function tag(text, tone, extra) { return '<span class="tag' + (tone ? ' tag--' + tone : '') + '"' + (extra || '') + '>' + esc(text) + '</span>'; }
  function src(name) {
    var s = SRC[name]; if (!s) return tag(name, 'line');
    return '<span class="src src--' + s[0] + '"><span class="src-mark" aria-hidden="true">' + (/^[A-Z0-9]/.test(s[1]) ? s[1] : ico(s[1])) + '</span>' + esc(name) + '</span>';
  }
  function initials(n) { return String(n).split(/\s+/).map(function (w) { return w[0] || ''; }).join('').slice(0, 2).toUpperCase(); }
  var AVT = ['avatar--lime', '', 'avatar--blue', 'avatar--orange'];
  function avatar(name, lg) { var h = 0; for (var i = 0; i < name.length; i++) h += name.charCodeAt(i); return '<span class="avatar ' + AVT[h % 4] + (lg ? ' avatar--lg' : '') + '">' + esc(initials(name)) + '</span>'; }
  function person(name, sub) { return '<div class="person">' + avatar(name) + '<div><b>' + esc(name) + '</b><span>' + esc(sub || '') + '</span></div></div>'; }
  function money(l) { if (l === '' || l == null || isNaN(l)) return 'Not set'; l = +l; return l >= 100 ? '₹' + (l / 100).toFixed(l % 10 ? 2 : 1).replace(/\.0$/, '') + ' Cr' : '₹' + l + ' L'; }
  function budgetText(a, b) { return a && b ? money(a) + ' to ' + money(b) : b ? 'Up to ' + money(b) : a ? 'From ' + money(a) : 'Not set'; }
  function digits(v) { var n = String(v || '').replace(/\D/g, ''); if (n.length === 12 && n.indexOf('91') === 0) n = n.slice(2); else if (n.length === 11 && n[0] === '0') n = n.slice(1); return n; }
  function phone(v) { var n = digits(v); return n.length === 10 ? '+91 ' + n.slice(0, 5) + ' ' + n.slice(5) : (v || ''); }
  function list(v) { return String(v || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean); }
  function opts(a, v) { return a.map(function (o) { var val = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(val) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join(''); }
  function sel(name, a, v, label, extra) { return '<select class="select" name="' + name + '" aria-label="' + esc(label) + '"' + (extra || '') + '>' + opts(a, v) + '</select>'; }
  function F(label, inner, help, wide) { return '<div class="field' + (wide ? ' wide' : '') + '"><span class="label">' + esc(label) + '</span>' + inner + (help ? '<span class="help">' + esc(help) + '</span>' : '') + '</div>'; }
  function inp(name, value, label, extra) { return '<input class="input" name="' + name + '" autocomplete="off" aria-label="' + esc(label) + '" value="' + esc(value) + '"' + (extra || '') + '>'; }
  function area(name, value, label, ph) { return '<textarea class="textarea" name="' + name + '" rows="3" aria-label="' + esc(label) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '>' + esc(value) + '</textarea>'; }
  function chk(name, value, on, text) { return '<label class="check"><input type="checkbox" name="' + name + '" value="' + esc(value) + '"' + (on ? ' checked' : '') + '>' + esc(text == null ? value : text) + '</label>'; }
  function radio(name, value, on, text) { return '<label class="check"><input type="radio" name="' + name + '" value="' + esc(value) + '"' + (on ? ' checked' : '') + '>' + esc(text) + '</label>'; }
  function sw(name, on, text, extra) { return '<label class="switch"><input type="checkbox" role="switch" name="' + name + '"' + (on ? ' checked' : '') + (extra || '') + '>' + esc(text) + '</label>'; }
  function btn(act, text, cls, icon, extra) { return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + (extra || '') + '>' + (icon ? ico(icon) : '') + esc(text) + '</button>'; }
  function ib(act, i, icon, label, extra) { return '<button type="button" class="icon-btn icon-btn--plain" data-act="' + act + '" data-i="' + esc(i) + '" aria-label="' + esc(label) + '"' + (extra || '') + '>' + ico(icon) + '</button>'; }
  function table(heads, rows, empty) {
    if (!rows.length) return '<div class="state">' + ico('search') + '<b>Nothing here</b><p>' + esc(empty || 'Nothing to show yet.') + '</p></div>';
    return '<div class="table-scroll"><table><thead><tr>' + heads.map(function (h) { return Array.isArray(h) ? '<th class="num">' + esc(h[0]) + '</th>' : '<th>' + (h ? esc(h) : '<span class="visually-hidden">Actions</span>') + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }
  function card(title, body, right, cls) { return '<div class="card stack gap-md' + (cls ? ' ' + cls : '') + '">' + (title ? '<div class="card-head"><h3>' + esc(title) + '</h3>' + (right || '') + '</div>' : '') + body + '</div>'; }
  function tabs(items, cur, label) { return '<div class="tabs" role="tablist" aria-label="' + esc(label) + '">' + items.map(function (t) { return '<button type="button" role="tab" data-act="tab" data-i="' + esc(t[0]) + '" aria-selected="' + (t[0] === cur) + '">' + esc(t[1]) + (t[2] ? '<span class="count">' + t[2] + '</span>' : '') + '</button>'; }).join('') + '</div>'; }

  /* AI help can be turned off on the AI settings page; every screen still works */
  function aiOn() { var m = d.getElementById('d-ai-master'); return !m || m.checked; }
  function aiFeat(f) { return window.vbState ? window.vbState.ai(f) : aiOn(); }

  /* the role preview in the top bar. A sales agent is Sanjay Rao and sees only his own records. */
  var AGENT = 'Sanjay Rao';
  function isAgent() { return !!window.vbState && window.vbState.role() === 'agent'; }
  function can(p) { return !window.vbState || window.vbState.can(p); }
  function me() { return isAgent() ? AGENT : 'Ravi Kumar'; }
  function perm(p) { return ' data-perm="' + p + '"'; }
  function amount(l) { return can('value') ? money(l) : 'Amount hidden'; }
  /* unit prices stay out for a role without money values, as on Inventory */
  function priced(u, before) { return can('value') ? before + (u.price === null ? 'price not shared' : money(u.price)) : ''; }
  /* say that no phone line is connected, and offer to connect one */
  function noLine(name, num) {
    U.ask('No phone line is connected', 'VelBEE cannot call ' + name + (num ? ' on ' + num : '') + ' yet. Calling is ready to connect. Connect a line to call from here and keep the call on the record, or ring from your own phone.', 'Connect a phone line', function () { location.hash = 'phoneline'; });
  }
  window.vbNoLine = noLine;
  function aiOff() { return '<p class="note">AI help is off, or this month’s AI limit is used up. An admin can change it in<a class="link" href="#aisettings">AI settings</a>. Everything on this page still works.</p>'; }

  /* a root keeps its own events, so the page-wide handlers leave it alone */
  function bind(root, onClick, onChange, onInput) {
    root.addEventListener('click', function (e) {
      if (e.target.closest('.dd')) return;
      e.stopPropagation();
      var t = e.target.closest('[data-act]');
      if (t && !t.disabled && !/^(SELECT|INPUT|TEXTAREA)$/.test(t.tagName)) onClick(t.dataset.act, t.dataset.i, t, e);
    });
    root.addEventListener('change', function (e) { e.stopPropagation(); if (onChange) onChange(e.target, e); });
    root.addEventListener('input', function (e) { e.stopPropagation(); if (onInput) onInput(e.target, e); });
    root.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); var b = $('[type="submit"]', e.target); if (b && b.dataset.act) onClick(b.dataset.act, b.dataset.i, b, e); });
  }
  function el(id) { return d.getElementById(id); }
  function on(id, fn) { var x = el(id); if (x) x.addEventListener('click', function (e) { e.stopPropagation(); fn(e); }); }
  function pageSelect(id, fn) { var x = el(id); if (x) x.addEventListener('change', function (e) { e.stopPropagation(); fn(x.value); }); }

  /* one pop-up, redrawn for each job. ok returns false to stay open. */
  var popBox = U.dialog('crm-pop'), popOk, popAct, popCh;
  function pop(o) {
    popOk = o.ok; popAct = o.act; popCh = o.change;
    popBox.className = 'modal' + (o.wide ? ' modal--wide' : '') + (o.small ? ' modal--sm' : '');
    popBox.innerHTML = '<form action="#" novalidate><div class="modal-head"><h2 id="crm-pop-h">' + esc(o.title) + '</h2><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body">' + o.body + '<div id="pop-err"></div></div><div class="modal-foot">' +
      (o.yes ? '<button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn ' + (o.danger ? 'btn--danger-fill' : 'btn--primary') + '">' + esc(o.yes) + '</button>' : '<button type="button" class="btn btn--primary" data-close>Close</button>') + '</div></form>';
    U.enhance(popBox);
    if (!popBox.open) popBox.showModal();
    popBox.scrollTop = 0;
  }
  function popErr(msg) { $('#pop-err', popBox).innerHTML = U.error(msg); $('#pop-err', popBox).scrollIntoView({ block: 'nearest' }); return false; }
  function val(name, box) {
    var all = $$('[name="' + name + '"]', box || popBox); if (!all.length) return '';
    if (all[0].type === 'radio') { var c = all.filter(function (x) { return x.checked; })[0]; return c ? c.value : ''; }
    if (all[0].type === 'checkbox') return all.length > 1 ? all.filter(function (x) { return x.checked; }).map(function (x) { return x.value; }) : all[0].checked;
    return all[0].value.trim();
  }
  function checked(name, box) { return $$('[name="' + name + '"]', box || popBox).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }); }
  popBox.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); if (!popOk || popOk(popBox) !== false) popBox.close(); });
  popBox.addEventListener('click', function (e) { e.stopPropagation(); var t = e.target.closest('[data-act]'); if (t && popAct && !/^(SELECT|INPUT|TEXTAREA)$/.test(t.tagName)) popAct(t.dataset.act, t.dataset.i, t); });
  popBox.addEventListener('change', function (e) { e.stopPropagation(); if (popCh) popCh(e.target); });
  popBox.addEventListener('input', function (e) { e.stopPropagation(); });
  function download(name, text) {
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; d.body.appendChild(a); a.click(); a.remove();
  }
  function csv(rows) { return rows.map(function (r) { return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'); }

  /* ================= lead data ================= */
  function L(o) {
    var x = Object.assign({ status: o.stage === 'Booked' ? 'won' : o.stage === 'Lost' ? 'lost' : 'open', score: 50, project: 'Skyline Towers', source: 'WhatsApp', campaign: 'None', bmin: '', bmax: '', bhk: '3 BHK', locs: [], facing: 'Not set', loan: 'Not sure', move: '', owner: 'Ravi Kumar', tags: [], last: 'Today', about: '', email: '', job: '', lostReason: '', noOne: false, utm: null, pages: [], touches: null, feed: [], notes: [], files: [], interests: [], offers: [], next: null, reasons: null, spam: false, spamWhy: '', junk: '', talk: [], custom: {} }, o);
    if (!x.touches) x.touches = [{ date: o.added || '2 December', source: x.source, campaign: x.campaign, utm: x.utm ? x.utm.utm_campaign || '' : '', click: x.utm ? (x.utm.gclid || x.utm.fbclid || x.utm.gbraid || x.utm.wbraid || '') : '' }];
    if (!x.feed.length) x.feed = [['user', '', 'Lead created from ' + x.source, (o.added || '2 December') + ', ' + x.project], ['users', '', 'Given to ' + x.owner, (o.added || '2 December') + ', by the lead rules']];
    if (!x.reasons) x.reasons = [['Budget matches an available unit', 20], ['Replied to a message', 15], ['Came from ' + x.source, x.score > 70 ? 25 : 10], ['No reply for a while', x.score < 50 ? -20 : 0]].filter(function (r) { return r[1]; });
    x.talk.forEach(function (m) { if (!x.feed.some(function (f) { return f[4] === m[2]; })) x.feed.unshift(['whatsapp', 'blue', 'WhatsApp from ' + x.name, m[1], m[2]]); });
    return x;
  }
  var leads = [
    L({ name: 'Amit Mehta', phone: '+91 98490 20934', email: 'amit.mehta@mail.example', stage: 'New', score: 55, project: 'Green Meadows', source: '99acres', bmin: 70, bmax: 80, bhk: '2 BHK', locs: ['Kondapur'], owner: 'Sanjay Rao', last: '3 hours ago', about: '2 BHK, Kondapur', tags: ['Ready to move'], added: '13 December' }),
    L({ name: 'Priya Sharma', phone: '+91 98480 12345', email: 'priya.sharma@mail.example', job: 'Software engineer, Hyderabad', stage: 'Visit booked', score: 86, source: '99acres', campaign: 'Year-end offer', bmin: 95, bmax: 110, locs: ['Gachibowli', 'Kondapur'], facing: 'East', loan: 'Yes', move: 'Mid 2028', last: '2 minutes ago', about: '3 BHK, east facing', tags: ['Loan needed', 'Vastu'],
      utm: { utm_source: '99acres', utm_medium: 'portal', utm_campaign: 'year-end-offer', utm_term: '3 bhk gachibowli', utm_content: 'card-a', referrer: 'www.portal.example', gclid: 'Cj0KCQ-sample-91', gbraid: '0AAAA-sample', wbraid: 'CkkK-sample', fbclid: 'IwAR-sample-22' }, pages: ['Skyline Towers', 'Floor plans', 'Price list'],
      touches: [{ date: '2 December, 7:12 pm', source: 'Meta ads', campaign: 'December launch', utm: 'december-launch', click: 'fbclid IwAR-sample-22' }, { date: '13 December, 9:41 am', source: '99acres', campaign: 'Year-end offer', utm: 'year-end-offer', click: 'gclid Cj0KCQ-sample-91' }],
      reasons: [['Replied within one hour', 15], ['Budget fits an available unit', 20], ['Opened the brochure and cost sheet', 10], ['Loan is pre-approved', 15], ['Liked a home in her buyer room', 26]],
      feed: [['help', 'amber', 'Question asked in the buyer room', 'Today, 9:55 am', 'Is covered parking included?'], ['x', '', 'Not for me: Lake Vista 1-1204, in the buyer room', 'Today, 9:53 am'], ['star', 'green', 'Liked A-1204 in the buyer room', 'Today, 9:52 am'],['eye', '', 'Buyer room opened', 'Today, 9:50 am'], ['phone', 'lime', 'Call answered by Ravi', 'Today, 10:12 am, 4 min 5 sec', '', true], ['edit', '', 'Note by Ravi', 'Today, 10:22 am', 'Wants east facing, above the 10th floor. Loan is pre-approved.'], ['whatsapp', 'blue', 'Price and floor plan sent', 'Today, 9:42 am, auto-reply from the price list'], ['refresh', 'amber', 'Asked again on 99acres', 'Today, 9:41 am, counted as touch 2. No second lead made.'], ['chart', '', 'Stage changed from Contacted to Visit booked', '5 December, 11:10 am, by Ravi Kumar, visit on 19 December'], ['chart', '', 'Stage changed from New to Contacted', '2 December, 7:40 pm, by Ravi Kumar'], ['users', '', 'Given to Ravi Kumar', '2 December, 7:13 pm, by the round-robin rule'], ['user', '', 'Lead created from Meta ads', '2 December, 7:12 pm, Skyline Towers']],
      notes: [['Ravi Kumar', 'Today, 10:22 am', 'Wants east facing, above the 10th floor. Loan is pre-approved with HDFC.']],
      files: [{ name: 'Cost sheet A-1204.pdf', size: '240 KB', note: 'Sent on WhatsApp', scan: 'ok' }, { name: 'Skyline brochure.pdf', size: '4.2 MB', note: 'Opened by Priya at 9:50 am', scan: 'ok' }, { name: 'salary-slip.zip', size: '2.1 MB', note: 'Uploaded from the enquiry form', scan: 'blocked' }],
      interests: [{ what: 'Skyline A-1204', status: 'shortlisted', budget: 105 }, { what: 'Skyline A-1403', status: 'interested', budget: 109 }],
      offers: [{ amount: 101, by: 'customer', status: 'countered', when: '11 December' }, { amount: 104, by: 'business', status: 'open', when: '12 December' }],
      next: { text: 'Call back about the early-booking offer before 12 pm.', due: 'Today, 12:00 pm' },
      talk: [['WhatsApp', 'Today, 9:44 am', 'Our budget is 95 lakh to 1.15 crore. We are looking in Gachibowli, Kondapur or Narsingi.'], ['WhatsApp', 'Today, 9:47 am', 'Saturday afternoon works for me to visit.']] }),
    L({ name: 'Meera Rao', phone: '+91 90000 71100', email: 'meera.rao@mail.example', job: 'Product manager', stage: 'Visit booked', score: 82, source: 'Meta ads', campaign: 'December launch', bmin: 100, bmax: 120, locs: ['Gachibowli'], last: 'Yesterday', about: '3 BHK, 12th floor', tags: ['NRI'], feed: [['calendar', 'amber', 'Visit booked from the buyer room', 'Yesterday, 8:05 pm, for Monday 10:00 am'], ['eye', '', 'Buyer room opened', 'Yesterday, 7:58 pm'], ['check', 'green', 'Booked A-1403, booking BK-0007', 'Yesterday, 6:20 pm, booking amount ₹2,00,000'], ['check', 'green', 'Checked in at the Skyline Towers site office', '5 December, 11:02 am, with the visit pass'], ['user', '', 'Lead created from Meta ads', '2 December, 4:30 pm']], talk: [['WhatsApp', 'Yesterday, 8:10 pm', 'Do the flats come with 2 covered parking bays? We want to move in by March 2028.']] }),
    L({ name: 'Anita Desai', phone: '+91 98765 43210', stage: 'Negotiation', score: 64, project: 'Green Meadows', source: 'Broker', bmin: 200, bmax: 230, bhk: '4 BHK or villa', locs: ['Narsingi'], owner: 'Sneha N.', last: '4 days ago', about: 'Villa V-14', tags: ['Investor'] }),
    L({ name: 'Arjun Reddy', phone: '+91 99890 44120', email: 'arjun.r@mail.example', stage: 'Visit done', score: 61, source: 'MagicBricks', bmin: 75, bmax: 82, bhk: '2 BHK', locs: ['Gachibowli'], owner: 'Sneha N.', last: 'Yesterday', about: '2 BHK, 8th floor', tags: ['Loan needed'], talk: [['WhatsApp', 'Yesterday, 6:05 pm', 'We now need a 3 BHK, my parents will live with us. We can go up to 90 lakh.']] }),
    L({ name: 'Rahul Verma', phone: '+91 98850 90412', stage: 'Visit booked', score: 68, project: 'Green Meadows', source: 'Call', bmin: 180, bmax: 240, bhk: '4 BHK or villa', locs: ['Kondapur', 'Tellapur'], owner: 'Sneha N.', last: '1 hour ago', about: 'Villa', notes: [['Sneha N.', 'Today, 9:20 am', 'On the call he asked for an east facing corner villa with a garden.']] }),
    L({ name: 'Neha Kapoor', phone: '+91 97010 66231', email: 'neha.k@mail.example', stage: 'New', score: 47, project: 'Green Meadows', source: 'Instagram', bmin: 70, bmax: 80, bhk: '2 BHK', locs: ['Kondapur'], owner: 'Ravi Kumar', last: '14 minutes ago', about: '2 BHK, asks about parking', talk: [['WhatsApp', '14 minutes ago', 'Is there covered parking? Our budget is up to 85 lakh. Can we come to see it on Sunday?']] }),
    L({ name: 'Farhan Ali', phone: '+91 96520 18840', stage: 'New', score: 38, project: 'Lake Vista', source: 'Website', bmin: 90, bmax: 100, locs: ['Narsingi'], owner: 'Sanjay Rao', noOne: true, last: 'Yesterday, 11:40 pm', about: 'Came in at night', added: '12 December' }),
    L({ name: 'Vikram Singh', phone: '+91 98660 71124', stage: 'Booked', project: 'Green Meadows', source: 'Broker', bmin: 100, bmax: 105, locs: ['Kondapur'], last: '12 Dec', about: 'B-1204' }),
    L({ name: 'Suresh K.', phone: '+91 99590 30455', stage: 'Negotiation', score: 72, project: 'Lake Vista', source: '99acres', bmin: 70, bmax: 75, owner: 'Sneha N.', locs: ['Narsingi'], last: '2 days ago', about: '3 BHK, Lake Vista' }),
    L({ name: 'Sana Joshi', phone: '+91 97040 11873', stage: 'Booked', source: 'WhatsApp', bmin: 80, bmax: 85, bhk: '2 BHK', owner: 'Sanjay Rao', locs: ['Gachibowli'], last: 'Yesterday', about: 'B-0601' }),
    L({ name: 'Divya Nair', phone: '+91 90100 55671', stage: 'New', score: 74, source: 'Meta ads', campaign: 'December launch', bmin: 130, bmax: 145, locs: ['Gachibowli'], last: '5 hours ago', about: '3 BHK, Tower C', tags: ['NRI'] }),
    L({ name: 'Imran Shaikh', phone: '+91 93470 88012', stage: 'Contacted', score: 33, project: 'Lake Vista', source: '99acres', bmin: 60, bmax: 70, bhk: '2 BHK', owner: 'Priya M.', locs: ['Miyapur'], last: '4 days ago', about: 'No reply yet' }),
    L({ name: 'Kiran Tiwari', phone: '+91 98220 41765', stage: 'Lost', project: 'Lake Vista', source: 'MagicBricks', bmin: 60, bmax: 65, bhk: '2 BHK', owner: 'Sneha N.', last: '28 Nov', about: '2 BHK', lostReason: 'Budget' }),
    L({ name: 'Ramesh Goud', phone: '+91 98491 22018', stage: 'New', score: 52, source: '99acres', bmin: 90, bmax: 105, locs: ['Gachibowli'], owner: 'Not assigned', last: '20 minutes ago', about: '3 BHK, Gachibowli', added: '13 December' }),
    L({ name: 'Lakshmi Devi', phone: '+91 90144 70362', stage: 'New', score: 41, project: 'Green Meadows', source: 'Website', bmin: 75, bmax: 85, bhk: '2 BHK', owner: 'Not assigned', last: '1 hour ago', about: '2 BHK, Kondapur', added: '13 December' }),
    L({ name: 'Harsha V.', phone: '+91 96181 05527', stage: 'New', score: 48, project: 'Lake Vista', source: 'Meta ads', owner: 'Not assigned', last: '2 hours ago', about: 'Asked for the price list', added: '13 December' }),
    L({ name: 'Easy Home Loans', phone: '+91 90000 12121', stage: 'New', score: 12, source: 'Website', bhk: 'Not sure', owner: 'Not assigned', last: '3 hours ago', about: 'Came from the website form', added: '13 December', junk: 'The message offers loans and has two web links. It does not ask about a home.' })
  ];
  var BROUGHT = { 'Arjun Reddy': ['Prime Homes Realty', '4 Nov'], 'Sana Joshi': ['Prime Homes Realty', '21 Nov'], 'Neha Kapoor': ['Prime Homes Realty', '6 Dec'], 'Suresh K.': ['Prime Homes Realty', '12 Dec'], 'Amit Mehta': ['Deccan Property Advisors', '29 Nov'], 'Anita Desai': ['Deccan Property Advisors', '20 Nov'], 'Rahul Verma': ['UrbanNest Brokers', '10 Dec'], 'Imran Shaikh': ['Keystone Realtors', '2 Dec'], 'Vikram Singh': ['Lake Vista Realty', '28 Nov'] };
  leads.forEach(function (x) { var b = BROUGHT[x.name]; if (b) { x.partner = b[0]; x.broughtOn = b[1]; } });
  var current = leads[1];
  function byName(n) { return leads.filter(function (x) { return x.name === n; })[0]; }
  function heat(x) { if (x.status !== 'open') return ''; return x.score >= 70 ? 'Hot' : x.score >= 40 ? 'Warm' : 'Cold'; }
  function heatTag(x) { var h = heat(x); if (x.spam) return tag('Spam', 'red'); return h ? tag(h, h === 'Hot' ? 'red' : h === 'Warm' ? 'amber' : 'blue') : '<span class="muted xs">' + (x.status === 'won' ? 'Won' : 'Lost') + ', no score</span>'; }
  /* settings.js keeps the company's own tag colours in window.vbTagColours */
  function tagList(a) { return a.map(function (t) { return tag(t, (window.vbTagColours || {})[t] || TAGTONE[t] || ''); }).join(' '); }

  var recycle = [
    { kind: 'Lead', name: 'Test enquiry', by: 'Sneha N.', when: '12 December', left: 29 },
    { kind: 'Contact', name: 'Old broker entry', by: 'Ravi Kumar', when: '1 December', left: 18 },
    { kind: 'Note', name: 'Duplicate call note on Arjun Reddy', by: 'Sanjay Rao', when: '20 November', left: 7 }
  ];
  var held = [
    { name: 'Deepak Rao', phone: '+91 98480 12345', why: 'Same phone as Priya Sharma, an open lead', source: 'MagicBricks', at: 'Today, 8:05 am' },
    { name: 'No name given', phone: '+91 90000 00000', why: 'The phone number looks made up', source: 'Website', at: 'Today, 2:14 am' },
    { name: 'Sunita Verma', phone: '+91 91230 44556', why: 'No rule fits and nobody is working', source: 'Meta ads', at: 'Yesterday, 11:52 pm' }
  ];
  var retain = '30';
  /* the firms on the Channel partners page */
  var PARTNERS = ['Prime Homes Realty', 'Deccan Property Advisors', 'UrbanNest Brokers', 'Keystone Realtors', 'Sri Homes Consultancy', 'Lakeside Property Desk', 'Lake Vista Realty'];

  /* ================= leads list ================= */
  var leadsRoot = el('leads-root');
  var sheets = [
    { name: 'All leads', f: {}, share: [] },
    { name: 'Skyline hot', f: { project: 'Skyline Towers', band: 'Hot' }, share: ['Sneha N.'] },
    { name: 'Portal leads', f: { source: '99acres' }, share: [] }
  ];
  var views = [{ name: 'My open leads', f: { owner: 'Ravi Kumar', status: 'open' } }, { name: 'Lost this month', f: { status: 'lost' } }];
  var LS = { sheet: 0, chip: 'All', q: '', f: {}, sel: {}, page: 0, sort: null };
  var PER = 10;

  function passes(x, f) {
    if (f.stage && x.stage !== f.stage) return false;
    if (f.source && x.source !== f.source) return false;
    if (f.partner && x.partner !== f.partner) return false;
    if (f.campaign && x.campaign !== f.campaign) return false;
    if (f.project && x.project !== f.project) return false;
    if (f.bmin && !(+x.bmax >= +f.bmin)) return false;
    if (f.bmax && !(x.bmin !== '' && +x.bmin <= +f.bmax)) return false;
    if (f.bhk && x.bhk !== f.bhk) return false;
    if (f.loc && x.locs.indexOf(f.loc) < 0) return false;
    if (f.tag && x.tags.indexOf(f.tag) < 0) return false;
    if (f.owner === 'Unassigned') { if (x.owner !== 'Not assigned') return false; }
    else if (f.owner === 'Assigned') { if (x.owner === 'Not assigned') return false; }
    else if (f.owner && x.owner !== f.owner) return false;
    if (f.band && heat(x) !== f.band) return false;
    if (f.status && x.status !== f.status) return false;
    if (f.facing && x.facing !== f.facing) return false;
    if (f.loan && x.loan !== f.loan) return false;
    return true;
  }
  function textHit(x, q) {
    if (!q) return true;
    var t = q.toLowerCase(), n = q.replace(/\D/g, '');
    if ((x.name + ' ' + x.about + ' ' + x.project + ' ' + x.email).toLowerCase().indexOf(t) >= 0) return true;
    /* digits only: letters never match a phone number */
    return !!n && !/[a-z]/i.test(q) && digits(x.phone).indexOf(digits(q) || n) >= 0;
  }
  /* a sales agent sees only their own leads; spam stays out of the everyday list */
  function mine(x) { return !isAgent() || x.owner === AGENT; }
  function visible() { return leads.filter(function (x) { return mine(x) && !x.spam; }); }
  function shownLeads() {
    var base = sheets[LS.sheet].f;
    return leads.filter(function (x) {
      if (!mine(x) || (LS.chip === 'Spam') !== x.spam) return false;
      if (!passes(x, base) || !passes(x, LS.f) || !textHit(x, LS.q)) return false;
      if (LS.chip === 'Hot') return heat(x) === 'Hot';
      if (LS.chip === 'Mine') return x.owner === me();
      if (LS.chip === 'No reply in 3 days') return /days ago|Nov/.test(x.last) && x.status === 'open';
      return true;
    });
  }
  var FNAME = { stage: 'Stage', source: 'Source', partner: 'Partner firm', campaign: 'Campaign', project: 'Project', bmin: 'Budget from ₹ L', bmax: 'Budget up to ₹ L', bhk: 'Bedrooms', loc: 'Locality', tag: 'Tag', owner: 'Owner', band: 'Score', status: 'Status', facing: 'Facing', loan: 'Loan needed' };
  function filterFields(f) {
    var any = function (a) { return [['', 'Any']].concat(a.map(function (v) { return [v, v]; })); };
    var tags = []; leads.forEach(function (x) { x.tags.forEach(function (t) { if (tags.indexOf(t) < 0) tags.push(t); }); });
    function s(k, a) { return F(FNAME[k], sel(k, any(a), f[k] || '', FNAME[k])); }
    return '<div class="form-grid">' + s('stage', STAGES) + F('Status', sel('status', [['', 'Any'], ['open', 'Open'], ['won', 'Won'], ['lost', 'Lost']], f.status || '', 'Status')) +
      s('source', SOURCES) + s('partner', PARTNERS) + s('campaign', ['December launch', 'Year-end offer', 'Weekend open house']) + s('project', PROJECTS) + s('band', ['Hot', 'Warm', 'Cold']) +
      F(FNAME.bmin, inp('bmin', f.bmin || '', FNAME.bmin, ' type="number"')) + F(FNAME.bmax, inp('bmax', f.bmax || '', FNAME.bmax, ' type="number"')) +
      s('bhk', ['1 BHK', '2 BHK', '3 BHK', '4 BHK or villa']) + s('loc', LOCALITIES) + s('tag', tags) + (isAgent() ? '' : s('owner', PEOPLE.concat(['Assigned', 'Unassigned']))) +
      s('facing', ['East', 'West', 'North', 'South']) + s('loan', ['Yes', 'No', 'Not sure']) + '</div><p class="note">Facing and Loan needed are your own fields, marked "Use in filters".</p>';
  }
  function readFilters() {
    var f = {}; Object.keys(FNAME).forEach(function (k) { var v = val(k); if (v) f[k] = v; }); return f;
  }
  /* a partner page asks for its own leads: window.vbLeadFirm */
  function firmFilter() {
    var firm = window.vbLeadFirm; if (!firm) return;
    window.vbLeadFirm = null; LS.sheet = 0; LS.f = { partner: firm }; LS.q = ''; LS.chip = 'All'; LS.page = 0; LS.sel = {};
  }
  function drawLeads() {
    if (!leadsRoot) return;
    var rows = shownLeads();
    if (LS.sort) {
      var k = LS.sort.key, dir = LS.sort.dir;
      rows = rows.slice().sort(function (a, b) { var x = k === 'budget' ? (+a.bmax || 0) - (+b.bmax || 0) : String(k === 'heat' ? heat(a) : a[k]).localeCompare(String(k === 'heat' ? heat(b) : b[k])); return x * dir; });
    }
    var pages = Math.max(1, Math.ceil(rows.length / PER)); if (LS.page >= pages) LS.page = 0;
    var part = rows.slice(LS.page * PER, LS.page * PER + PER);
    var ids = Object.keys(LS.sel).filter(function (n) { return byName(n); });
    var sh = sheets[LS.sheet];
    var tokens = Object.keys(LS.f).map(function (k) { return '<button type="button" class="chip chip--x" data-act="unfilter" data-i="' + k + '" aria-label="Remove filter ' + FNAME[k] + '">' + esc(FNAME[k] + ': ' + LS.f[k]) + ico('x') + '</button>'; }).join('');
    var head = function (key, text, cls) { var on = LS.sort && LS.sort.key === key; return '<th' + (cls ? ' class="' + cls + '"' : '') + ' aria-sort="' + (on ? (LS.sort.dir > 0 ? 'ascending' : 'descending') : 'none') + '"><button type="button" class="crm-sort" data-act="sort" data-i="' + key + '">' + text + (on ? (LS.sort.dir > 0 ? ' ↑' : ' ↓') : '') + '</button></th>'; };
    var keep = d.activeElement && d.activeElement.id === 'lq', pos = keep ? d.activeElement.selectionStart : 0;
    var junk = aiOn() && LS.chip === 'All' ? visible().filter(function (x) { return x.junk && !x.junkOk; }) : [];
    var chipList = ['All', 'Hot'].concat(isAgent() ? [] : ['Mine'], ['No reply in 3 days'], leads.some(function (x) { return x.spam && mine(x); }) || LS.chip === 'Spam' ? ['Spam'] : []);
    leadsRoot.innerHTML =
      (junk.length ? '<div class="alert alert--amber" data-ai>' + ico('alert') + '<div><b>AI thinks ' + esc(junk[0].name) + ' is junk' + (junk.length > 1 ? ', and ' + (junk.length - 1) + ' more' : '') + '.</b> ' + esc(junk[0].junk) + '<div class="row t-gap">' + btn('open', 'Check the lead', '', '', ' data-i="' + esc(junk[0].name) + '"') + '</div></div></div>' : '') +
      '<div class="row row--between crm-sheets"><div class="tabs" role="tablist" aria-label="Lead sheets">' + sheets.map(function (s, i) { return '<button type="button" role="tab" data-act="sheet" data-i="' + i + '" aria-selected="' + (i === LS.sheet) + '">' + esc(s.name) + (s.share.length ? ico('users') : '') + '</button>'; }).join('') + '</div>' +
      '<div class="row">' + btn('newsheet', 'New sheet', '', 'plus') + (LS.sheet ? btn('editsheet', 'Sheet settings', '', 'settings') : '') + '</div></div>' +
      (sh.share.length ? '<p class="note">' + esc(sh.name) + ' is shared with ' + esc(sh.share.join(', ')) + '. They see only the leads their role allows.</p>' : '') +
      '<div class="card card--pad0"><div class="toolbar"><div class="input-wrap">' + ico('search') + '<input class="input" type="search" id="lq" aria-label="Search leads" placeholder="Search name or phone" value="' + esc(LS.q) + '"></div>' +
      btn('filter', 'Filter', '', 'filter') + '<div class="chips">' + chipList.map(function (c) { return '<button type="button" class="chip" data-act="chip" data-i="' + c + '" aria-pressed="' + (LS.chip === c) + '">' + c + '</button>'; }).join('') + '</div>' +
      '<div class="end">' + sel('view', [['', 'Saved views']].concat(views.map(function (v, i) { return [i, v.name]; })), '', 'Saved views') + btn('saveview', 'Save view', '', 'star') + (views.length ? btn('manageviews', 'Edit views', 'btn--ghost') : '') + '</div></div>' +
      (tokens ? '<div class="toolbar crm-tokens">' + tokens + btn('clear', 'Clear all', 'btn--ghost') + '</div>' : '') +
      (ids.length ? '<div class="bulk"><b>' + ids.length + ' selected</b>' + btn('b-assign', 'Assign', '', 'users', perm('assign')) + btn('b-stage', 'Change stage', '', 'chart') + btn('b-tag', 'Add tag', '', 'tag') + btn('b-delete', 'Delete', '', 'trash', perm('delete')) + '<div class="end">' + btn('b-clear', 'Clear') + '</div></div>' : '') +
      (part.length ? '<div class="table-scroll"><table class="crm-leads"><thead><tr><th class="crm-sel"><label class="check"><input type="checkbox" name="all" aria-label="Select all leads on this page"' + (part.every(function (x) { return LS.sel[x.name]; }) ? ' checked' : '') + '></label></th>' + head('name', 'Buyer', 'pin') + head('stage', 'Stage') + head('heat', 'Heat') + '<th>Tags</th>' + head('project', 'Project') + head('source', 'Source') + head('budget', 'Budget', 'num') + head('owner', 'Owner') + '<th>Last contact</th></tr></thead><tbody>' +
        part.map(function (x) {
          return '<tr data-act="open" data-i="' + esc(x.name) + '"' + (LS.sel[x.name] ? ' class="is-selected"' : '') + '><td class="crm-sel"><label class="check"><input type="checkbox" name="row" value="' + esc(x.name) + '" aria-label="Select ' + esc(x.name) + '"' + (LS.sel[x.name] ? ' checked' : '') + '></label></td><td class="pin"><button type="button" class="crm-link" data-act="open" data-i="' + esc(x.name) + '">' + person(x.name, x.about) + '</button></td><td>' + tag(x.stage, TONE[x.stage]) + '</td><td>' + heatTag(x) + '</td><td>' + ((tagList(x.tags) + (x.junk && !x.junkOk && !x.spam && aiOn() ? ' ' + tag('Looks like junk', 'amber', ' data-ai') : '')) || '<span class="muted xs">None</span>') + '</td><td>' + esc(x.project) + '</td><td>' + src(x.source) + (x.partner ? '<div class="xs muted">' + esc(x.partner) + '</div>' : '') + '</td><td class="num">' + money(x.bmax) + '</td><td>' + (x.owner === 'Not assigned' ? tag('Not assigned', 'line') : esc(x.owner.split(' ')[0])) + (x.noOne ? '<div>' + tag('Nobody available', 'red') + '</div>' : '') + '</td><td>' + esc(x.last) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
        : '<div class="state">' + ico('search') + '<b>No leads match</b><p>Change the search or filters, or clear them.</p>' + btn('clear', 'Clear filters') + '</div>') +
      '<div class="table-foot"><span>Showing ' + (rows.length ? LS.page * PER + 1 : 0) + ' to ' + (LS.page * PER + part.length) + ' of ' + rows.length + ' sample leads</span><nav class="pager" aria-label="Lead pages">' + Array.apply(null, Array(pages)).map(function (_, i) { return '<a href="#leads" data-act="page" data-i="' + i + '"' + (i === LS.page ? ' aria-current="page"' : '') + '>' + (i + 1) + '</a>'; }).join('') + '</nav></div></div>';
    U.enhance(leadsRoot);
    if (keep) { var q = el('lq'); q.focus(); q.setSelectionRange(pos, pos); }
    var hc = el('held-count'); if (hc) hc.textContent = held.length;
  }
  function sheetBox(i) {
    var s = i == null ? { name: '', f: Object.assign({}, LS.f), share: [] } : sheets[i];
    pop({ title: i == null ? 'New lead sheet' : 'Sheet settings', wide: true, yes: i == null ? 'Create sheet' : 'Save sheet',
      body: F('Name', inp('name', s.name, 'Sheet name')) + '<b>Show leads where</b>' + filterFields(s.f) + '<div class="field"><span class="label">Share with</span><div class="row row--lg">' + PEOPLE.slice(1).map(function (p) { return chk('share', p, s.share.indexOf(p) >= 0); }).join('') + '</div><span class="help">Leave all empty to keep the sheet to yourself.</span></div>' + (i != null ? '<div>' + btn('delsheet', 'Delete sheet', 'btn--danger', 'trash') + '</div>' : ''),
      ok: function () {
        var name = val('name'); if (!name) return popErr('Enter a name for the sheet.');
        if (sheets.some(function (x, k) { return k !== i && x.name.toLowerCase() === name.toLowerCase(); })) return popErr('A sheet has this name. Choose another.');
        var next = { name: name, f: readFilters(), share: checked('share') };
        if (i == null) { sheets.push(next); LS.sheet = sheets.length - 1; } else sheets[i] = next;
        LS.f = {}; LS.page = 0; drawLeads(); say('Sheet saved.');
      },
      act: function (a) { if (a === 'delsheet') { popBox.close(); U.ask('Delete the sheet ' + s.name + '?', 'The sheet and its filters are removed. No lead is deleted.', 'Delete sheet', function () { sheets.splice(i, 1); LS.sheet = 0; drawLeads(); say('Sheet deleted.'); }); } } });
  }
  function picked() { return Object.keys(LS.sel).map(byName).filter(Boolean); }
  function blocked(x, stage) {
    if (x.status !== 'open') return 'The lead is ' + x.status + '. Reopen it first.';
    if (stage === 'Visit done' && STAGES.indexOf(x.stage) < 2) return 'No site visit is booked yet.';
    if (stage === 'Booked' && !x.bmax) return 'Add a budget first.';
    if (stage === 'Booked' && STAGES.indexOf(x.stage) < 3) return 'A visit must be done before booking.';
    return '';
  }
  function setStage(x, stage, reason, silent) {
    if (x.stage === stage) return;
    var from = x.stage; x.stage = stage; x.status = stage === 'Booked' ? 'won' : stage === 'Lost' ? 'lost' : 'open'; x.lostReason = stage === 'Lost' ? reason : ''; x.last = 'Just now';
    x.feed.unshift(['chart', stage === 'Lost' ? 'red' : stage === 'Booked' ? 'green' : '', 'Stage changed from ' + from + ' to ' + stage, 'Just now, by Ravi Kumar', reason ? 'Lost reason: ' + reason : '']);
    if (!silent) BOARD.move(x.name, stage);
  }
  /* call done once the question the stage rules opened is answered, or stop if it was closed */
  function watch(state, stop) {
    var open = $$('dialog[open]').pop();
    if (!open) { state.over = true; return stop('A stage rule kept it where it is.'); }
    open.addEventListener('close', function () { setTimeout(function () { if (state.over) return; if ($$('dialog[open]').length) return watch(state, stop); state.over = true; stop('Not moved. You closed the question.'); }, 80); }, { once: true });
  }
  /* every stage change from a lead goes through here */
  function askStage(x, stage, reason, done, stop) {
    if (x.stage === stage) return done();
    var state = { over: false };
    if (window.vbStages && window.vbStages.ask) {
      if (x.status !== 'open') return stop('The lead is ' + x.status + '. Reopen it first.');
      window.vbStages.ask(x.name, x.stage, stage, function (info) {
        if (state.over) return; state.over = true;
        var i = typeof info === 'string' ? { why: info } : info || {};
        setStage(x, stage, i.lost || i.reason || i.why || reason || ''); if (i.note) x.notes.unshift([me(), 'Just now', i.note]); done();
      });
      if (!state.over) watch(state, stop);
      return;
    }
    var msg = blocked(x, stage); if (msg) return stop(msg);
    if (stage === 'Lost' && !reason) { lostBox(x, function () { state.over = true; done(); }); return watch(state, stop); }
    setStage(x, stage, reason); done();
  }
  function bulkStage(list, stage, why) {
    var moved = 0, skipped = [], i = 0;
    (function next() {
      var x = list[i++];
      if (x) {
        if (x.stage === stage) { skipped.push([x.name, 'Already in ' + stage + '.']); return next(); }
        return askStage(x, stage, why, function () { moved++; next(); }, function (msg) { skipped.push([x.name, msg]); next(); });
      }
      LS.sel = {}; drawLeads(); drawLead();
      if (!skipped.length) return say(moved + (moved === 1 ? ' lead' : ' leads') + ' moved to ' + stage + '.');
      pop({ title: moved + ' moved, ' + skipped.length + ' skipped', body: table(['Lead', 'Why it stayed'], skipped.map(function (s) { return '<tr><td>' + esc(s[0]) + '</td><td class="is-long">' + esc(s[1]) + '</td></tr>'; })) });
    })();
  }
  function lostBox(x, after) {
    pop({ title: 'Why was ' + x.name + ' lost?', yes: 'Mark lost', body: F('Lost reason (required)', sel('why', [['', 'Choose a reason']].concat(LOST.map(function (r) { return [r, r]; })), '', 'Lost reason')) + F('Note', area('note', '', 'Note', 'Optional')),
      ok: function () { var why = val('why'); if (!why) return popErr('Choose a reason. It shows in your reports.'); setStage(x, 'Lost', why); if (val('note')) x.notes.unshift(['Ravi Kumar', 'Just now', val('note')]); if (after) after(); say(x.name + ' marked as lost.'); },
    });
  }
  function softDelete(x) {
    var i = leads.indexOf(x); if (i < 0) return;
    leads.splice(i, 1); delete LS.sel[x.name]; BOARD.remove(x.name);
    recycle.unshift({ kind: 'Lead', name: x.name, by: 'Ravi Kumar', when: 'Just now', left: +retain, lead: x });
    if (current === x) current = leads[0];
  }
  if (leadsRoot) bind(leadsRoot, function (act, i, t, e) {
    if (act === 'open') { if (e.target.closest('.crm-sel')) return; openLead(i); }
    else if (act === 'sheet') { LS.sheet = +i; LS.f = {}; LS.page = 0; LS.sel = {}; drawLeads(); }
    else if (act === 'newsheet') sheetBox(null);
    else if (act === 'editsheet') sheetBox(LS.sheet);
    else if (act === 'chip') { LS.chip = i; LS.page = 0; drawLeads(); }
    else if (act === 'sort') { LS.sort = { key: i, dir: LS.sort && LS.sort.key === i ? -LS.sort.dir : 1 }; drawLeads(); }
    else if (act === 'page') { e.preventDefault(); LS.page = +i; drawLeads(); }
    else if (act === 'clear') { LS.f = {}; LS.q = ''; LS.chip = 'All'; LS.page = 0; drawLeads(); }
    else if (act === 'unfilter') { delete LS.f[i]; drawLeads(); }
    else if (act === 'filter') pop({ title: 'Filter leads', wide: true, yes: 'Show results', body: filterFields(LS.f), ok: function () { LS.f = readFilters(); LS.page = 0; drawLeads(); say(shownLeads().length + ' leads match.'); } });
    else if (act === 'saveview') {
      var f = Object.assign({}, sheets[LS.sheet].f, LS.f);
      if (LS.chip === 'Hot') f.band = 'Hot'; if (LS.chip === 'Mine') f.owner = me();
      pop({ title: 'Save this view', yes: 'Save view', body: F('Name', inp('name', '', 'View name', ' placeholder="For example: Hot 3 BHK"')) + '<p class="muted">' + (Object.keys(f).length ? Object.keys(f).map(function (k) { return esc(FNAME[k] + ': ' + f[k]); }).join(', ') : 'No filters are on. This view shows every lead.') + '</p>',
        ok: function () { var n = val('name'); if (!n) return popErr('Enter a name for the view.'); views.push({ name: n, f: f }); drawLeads(); say('View saved. Find it under Saved views.'); } });
    }
    else if (act === 'manageviews') {
      var draw = function () { return '<ul class="rows">' + views.map(function (v, k) { return '<li><div class="grow"><b>' + esc(v.name) + '</b></div>' + ib('delview', k, 'trash', 'Delete view ' + v.name) + '</li>'; }).join('') + '</ul>' + (views.length ? '' : '<p class="muted">No saved views.</p>'); };
      pop({ title: 'Saved views', small: true, body: '<div id="view-list">' + draw() + '</div>', act: function (a, k) { if (a === 'delview') { views.splice(+k, 1); $('#view-list', popBox).innerHTML = draw(); drawLeads(); say('View deleted.'); } } });
    }
    else if (act === 'b-clear') { LS.sel = {}; drawLeads(); }
    else if (act === 'b-assign') pop({ title: 'Assign ' + picked().length + ' leads', yes: 'Assign', body: F('Give them to', sel('who', PEOPLE, PEOPLE[1], 'Give them to')),
      ok: function () { var w = val('who'), n = 0; picked().forEach(function (x) { if (x.owner !== w) { x.owner = w; x.noOne = false; x.feed.unshift(['users', '', 'Given to ' + w, 'Just now, by Ravi Kumar']); n++; } }); LS.sel = {}; drawLeads(); say(n + ' leads given to ' + w + '.'); } });
    else if (act === 'b-tag') pop({ title: 'Tag ' + picked().length + ' leads', yes: 'Add tag', body: F('Tag', inp('tag', '', 'Tag', ' placeholder="For example: Investor"')),
      ok: function () { var tg = val('tag'); if (!tg) return popErr('Type a tag.'); picked().forEach(function (x) { if (x.tags.indexOf(tg) < 0) x.tags.push(tg); }); LS.sel = {}; drawLeads(); say('Tag added.'); } });
    else if (act === 'b-stage') pop({ title: 'Move ' + picked().length + ' leads', yes: 'Move leads', body: F('New stage', sel('stage', STAGES, 'Contacted', 'New stage')) + (window.vbStages ? '' : F('Lost reason, only when moving to Lost', sel('why', [['', 'Choose a reason']].concat(LOST.map(function (r) { return [r, r]; })), '', 'Lost reason'))) + '<p class="note">Each lead is checked against your stage rules. If a lead needs a detail or a reason, you are asked for it.</p>',
      ok: function () {
        var stage = val('stage'), why = val('why'), list = picked(); if (stage === 'Lost' && !why && !window.vbStages) return popErr('Choose a lost reason.');
        setTimeout(function () { bulkStage(list, stage, why); }, 0);
      } });
    else if (act === 'b-delete') { var n = picked().length; U.ask('Delete ' + n + ' leads?', 'They go to the recycle bin with their history. You can restore them for ' + retain + ' days.', 'Delete ' + n + ' leads', function () { picked().forEach(softDelete); LS.sel = {}; drawLeads(); drawRecycle(); say(n + ' leads moved to the recycle bin.'); }); }
  }, function (t) {
    if (t.name === 'all') { var rows = shownLeads().slice(LS.page * PER, LS.page * PER + PER); rows.forEach(function (x) { if (t.checked) LS.sel[x.name] = 1; else delete LS.sel[x.name]; }); drawLeads(); }
    else if (t.name === 'row') { if (t.checked) LS.sel[t.value] = 1; else delete LS.sel[t.value]; drawLeads(); }
    else if (t.name === 'view' && t.value !== '') { var v = views[+t.value]; LS.f = Object.assign({}, v.f); LS.chip = 'All'; LS.sheet = 0; LS.page = 0; setTimeout(drawLeads, 0); say('Showing ' + v.name + '.'); }
  }, function (t) { if (t.id === 'lq') { LS.q = t.value; LS.page = 0; drawLeads(); } });

  on('leads-export', function () {
    var n = shownLeads().length, box = el('a-dlg-export'); var p = $('.modal-body .muted', box); if (p) p.textContent = n + ' leads match your filters. Choose what goes in the file.';
    box.showModal();
  });

  /* ================= new and edit lead ================= */
  var form = el('lead-form'), dlgLead = el('dlg-lead'), editing = null, allowDup = false;
  /* fields added under Settings, Lead fields. Facing, Loan needed and Move in by are already in the form. */
  function customFields() {
    return $$('#field-root tbody tr').filter(function (tr) { return !$('.tag--line', tr); }).map(function (tr) {
      var req = $('input[name="required"]', tr);
      return { name: $('td b', tr).textContent, type: (tr.cells[1] || {}).textContent || '', required: !!req && req.checked };
    }).filter(function (f) { return !/^(facing|loan needed|move.?in by)$/i.test(f.name); });
  }
  function drawCustom(x) {
    var grid = form.elements.note.closest('.form-grid') || form.elements.note.closest('.field').parentNode;
    $$('.crm-cf', form).forEach(function (n) { n.remove(); });
    var at = form.elements.note.closest('.field');
    customFields().forEach(function (f, i) {
      var v = x && x.custom ? x.custom[f.name] || '' : '', label = f.name + (f.required ? ' (required)' : '');
      var control = /yes/i.test(f.type) ? sel('cfl' + i, [['', 'Not set'], ['Yes', 'Yes'], ['No', 'No']], v, f.name) : inp('cfl' + i, v, f.name, /number|amount/i.test(f.type) ? ' type="number"' : '');
      var box = d.createElement('div'); box.className = 'field crm-cf' + (f.required ? ' crm-keep' : ''); box.dataset.field = f.name; box.dataset.req = f.required ? '1' : '';
      box.innerHTML = '<span class="label">' + esc(label) + '</span>' + control + '<span class="help"></span>';
      grid.insertBefore(box, at); U.enhance(box);
    });
  }
  /* when the source is Broker, ask which partner brought the lead */
  var partnerBox = null;
  function partnerField(x) {
    var sourceField = form.elements.source.closest('.field');
    if (!partnerBox) {
      partnerBox = d.createElement('div'); partnerBox.className = 'field crm-keep';
      partnerBox.innerHTML = '<span class="label">Partner firm</span>' + sel('partner', [['', 'Choose a partner']].concat(PARTNERS.map(function (n) { return [n, n]; })), '', 'Partner firm') + '<span class="help" id="nl-partner-e"></span>';
      sourceField.parentNode.insertBefore(partnerBox, sourceField.nextSibling);
      U.enhance(partnerBox);
      form.elements.source.addEventListener('change', partnerShow);
    }
    put('partner', x && x.partner || '');
    var e = el('nl-partner-e'); e.textContent = ''; e.className = 'help';
    partnerShow();
  }
  function partnerShow() {
    if (!partnerBox) return;
    var on = form.elements.source.value === 'Broker';
    partnerBox.hidden = !on;
    /* the short form shows it too */
    if (on) form.elements.source.closest('.field').classList.add('crm-keep');
  }
  /* a new lead starts short: name and phone are enough */
  var more = null;
  function quick(on) {
    form.classList.toggle('crm-quick', on);
    if (!more) {
      var grid = form.elements.note.closest('.field').parentNode;
      more = d.createElement('div'); more.className = 'row crm-more';
      more.innerHTML = '<button type="button" class="btn" data-act="more">' + ico('plus') + 'Add more details</button><span class="note">Name and phone are enough. The rest can wait.</span>';
      grid.parentNode.insertBefore(more, grid.nextSibling);
      form.elements.name.closest('.field').classList.add('crm-keep');
      form.elements.phone.closest('.field').classList.add('crm-keep');
    }
    more.hidden = !on;
  }
  function openLeadForm(x) {
    editing = x || null; allowDup = false; form.reset();
    $('#dl-h').textContent = x ? 'Edit ' + x.name : 'New lead';
    $('#nl-submit').textContent = x ? 'Save lead' : 'Add lead';
    $('#nl-ai').hidden = !!x; $('#nl-dup').innerHTML = '';
    ['nl-name-e', 'nl-phone-e', 'nl-email-e', 'nl-b-e'].forEach(function (i) { var e = el(i); e.textContent = ''; e.className = 'help'; });
    var on = aiOn(); $$('#nl-ai input, #nl-ai button').forEach(function (c) { c.disabled = !on; });
    $('#nl-ai-note').textContent = on ? 'AI fills the form. You check it and press the button. Nothing is saved on its own.' : 'AI help is off. Fill in the form below.';
    var set = { name: x ? x.name : '', phone: x ? digits(x.phone) : '', email: x ? x.email : '', project: x ? x.project : 'Skyline Towers', source: x ? x.source : 'Walk-in', campaign: x ? x.campaign : 'None', bmin: x ? x.bmin : '', bmax: x ? x.bmax : '', bhk: x ? x.bhk : 'Not sure', owner: x ? x.owner : 'Follow lead rules', stage: x ? x.stage : 'New', tags: x ? x.tags.join(', ') : '', facing: x ? x.facing : 'Not set', loan: x ? x.loan : 'Not sure', movein: x ? x.move : '', note: '' };
    Object.keys(set).forEach(function (k) { put(k, set[k]); });
    $$('[name="loc"]', form).forEach(function (c) { c.checked = !!x && x.locs.indexOf(c.value) >= 0; });
    var st = form.elements.stage; st.disabled = !!x && x.stage === 'Lost'; var dd = st.closest('.dd'); if (dd) $('.dd-btn', dd).disabled = st.disabled;
    drawCustom(x); quick(!x); partnerField(x);
    if (!dlgLead.open) dlgLead.showModal();
    dlgLead.scrollTop = 0; var body = $('.modal-body', dlgLead); if (body) body.scrollTop = 0;
  }
  function put(name, v) {
    var f = form.elements[name]; if (!f) return;
    if (f.tagName === 'SELECT') { var had = Array.prototype.some.call(f.options, function (o) { return o.value === v; }); if (had) f.value = v; f.dispatchEvent(new Event('change', { bubbles: false })); }
    else f.value = v;
  }
  function duplicate() {
    var p = digits(form.elements.phone.value), m = form.elements.email.value.trim().toLowerCase();
    return leads.filter(function (x) { return x !== editing && ((p.length === 10 && digits(x.phone) === p) || (m && x.email.toLowerCase() === m)); })[0];
  }
  function showDup(x) {
    $('#nl-dup').innerHTML = '<div class="alert alert--amber" role="alert">' + ico('alert') + '<div><b>' + esc(x.name) + ' already has this ' + (digits(x.phone) === digits(form.elements.phone.value) ? 'phone number' : 'email') + '.</b><br>Owner: ' + esc(x.owner) + ', stage ' + esc(x.stage) + '.<div class="row t-gap">' + btn('dupopen', 'Open lead', '', 'user') + btn('dupadd', 'Add anyway', 'btn--ghost') + '</div></div></div>';
    $('#nl-dup').scrollIntoView({ block: 'nearest' });
  }
  function err(id, msg) { var e = el(id); e.textContent = msg; e.className = 'help' + (msg ? ' help--error' : ''); return !!msg; }
  function parseSentence(s) {
    var out = {}, m;
    if ((m = s.match(/(\+?91[\s-]?)?\d{5}[\s-]?\d{5}/))) { out.phone = digits(m[0]); s = s.replace(m[0], ' '); }
    if ((m = s.match(/[\w.]+@[\w.]+\.\w+/))) out.email = m[0];
    if ((m = s.match(/(\d)\s*bhk/i))) out.bhk = +m[1] >= 4 ? '4 BHK or villa' : m[1] + ' BHK'; else if (/villa/i.test(s)) out.bhk = '4 BHK or villa';
    if ((m = s.match(/(\d+(\.\d+)?)\s*(to|-)\s*(\d+(\.\d+)?)\s*(cr|crore|l|lakh)/i))) { var k = /^c/i.test(m[6]) ? 100 : 1; out.bmin = Math.round(m[1] * k); out.bmax = Math.round(m[4] * k); }
    else if ((m = s.match(/(\d+(\.\d+)?)\s*(cr|crore|lakhs?|l\b)/i))) out.bmax = Math.round(m[1] * (/^c/i.test(m[3]) ? 100 : 1));
    out.locs = LOCALITIES.filter(function (l) { return s.toLowerCase().indexOf(l.toLowerCase()) >= 0; });
    if ((m = s.trim().match(/^([A-Z][a-z]+(\s[A-Z][a-z.]+)?)/))) out.name = m[1];
    PROJECTS.forEach(function (p) { if (s.toLowerCase().indexOf(p.toLowerCase()) >= 0) out.project = p; });
    return out;
  }
  function fill(o, from) {
    var n = 0;
    if (['email', 'bhk', 'bmin', 'bmax', 'project', 'note'].some(function (k) { return o[k]; }) || (o.locs || []).length) quick(false);
    ['name', 'phone', 'email', 'bhk', 'bmin', 'bmax', 'project', 'note'].forEach(function (k) { if (o[k]) { put(k, o[k]); n++; } });
    (o.locs || []).forEach(function (l) { $$('[name="loc"]', form).forEach(function (c) { if (c.value === l) { c.checked = true; n++; } }); });
    $('#nl-dup').innerHTML = n ? U.note('Filled ' + n + ' details from ' + from + '. Check each one, then press Add lead.', true) : U.error('Nothing could be read. Type the name, phone and what they want.');
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation();
      var f = form.elements, name = f.name.value.trim(), p = digits(f.phone.value), email = f.email.value.trim();
      var bad = err('nl-name-e', name ? '' : 'Enter the buyer name.');
      bad = err('nl-phone-e', p.length === 10 ? '' : (p ? 'Enter all 10 digits of the phone number.' : 'Enter the phone number.')) || bad;
      bad = err('nl-email-e', email && !/^\S+@\S+\.\S+$/.test(email) ? 'Enter an email such as name@mail.com' : '') || bad;
      bad = err('nl-b-e', f.bmin.value && f.bmax.value && +f.bmin.value > +f.bmax.value ? 'The lower figure is above the upper one. Swap them.' : '') || bad;
      var broker = f.source.value === 'Broker';
      bad = err('nl-partner-e', broker && !f.partner.value ? 'Choose the partner that brought this lead.' : '') || bad;
      var custom = {};
      $$('.crm-cf', form).forEach(function (box, i) {
        var c = $('input, select', box), v = c ? c.value.trim() : '', help = $('.help', box), miss = box.dataset.req && !v;
        help.textContent = miss ? 'Fill in ' + box.dataset.field + '.' : ''; help.className = 'help' + (miss ? ' help--error' : '');
        if (miss) bad = true; custom[box.dataset.field] = v;
      });
      if (bad) { var first = $('.help--error', form); if (first) first.closest('.field').scrollIntoView({ block: 'nearest' }); return; }
      var dup = duplicate(); if (dup && !allowDup) return showDup(dup);
      var locs = $$('[name="loc"]', form).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      var owner = f.owner.value === 'Follow lead rules' ? routeFor({ project: f.project.value, source: f.source.value, bmax: f.bmax.value, locs: locs }).owner : f.owner.value;
      var data = { name: name, phone: phone(p), email: email, project: f.project.value, source: f.source.value, campaign: f.campaign.value, bmin: f.bmin.value ? +f.bmin.value : '', bmax: f.bmax.value ? +f.bmax.value : '', bhk: f.bhk.value, locs: locs, tags: list(f.tags.value), facing: f.facing.value, loan: f.loan.value, move: f.movein.value.trim(), partner: broker ? f.partner.value : editing && editing.source !== 'Broker' ? editing.partner || '' : '' };
      data.custom = Object.assign({}, editing ? editing.custom : null, custom);
      var note = f.note.value.trim(), x;
      if (editing) {
        x = editing; var old = x.name, stage = f.stage.value, ownerWas = x.owner;
        data.owner = f.owner.value === 'Follow lead rules' ? x.owner : f.owner.value;
        Object.assign(x, data);
        if (ownerWas !== x.owner) x.feed.unshift(['users', '', 'Given to ' + x.owner, 'Just now, by Ravi Kumar']);
        x.feed.unshift(['edit', '', 'Details edited', 'Just now, by Ravi Kumar']);
        var wanted = stage !== x.stage && x.stage !== 'Lost' ? stage : '';
        if (old !== x.name) $$('#v-pipeline .deal').forEach(function (a) { var n = $('.name', a); if (n && n.textContent === old) { n.textContent = x.name; a.dataset.name = x.name; } });
      } else {
        data.owner = owner; data.stage = f.stage.value; data.score = 55; data.last = 'Just now'; data.about = (data.bhk === 'Not sure' ? 'New enquiry' : data.bhk) + (locs[0] ? ', ' + locs[0] : ''); data.added = 'Just now';
        x = L(data); leads.unshift(x); BOARD.add(x.name, x.project);
      }
      if (note) { x.notes.unshift(['Ravi Kumar', 'Just now', note]); x.feed.unshift(['edit', '', 'Note by Ravi', 'Just now', note]); }
      dlgLead.close(); drawLeads(); drawDash(); select(x.name);
      if (editing && wanted) setTimeout(function () { askStage(x, wanted, '', function () { drawLead(); drawLeads(); }, function (msg) { drawLead(); pop({ title: 'Stage not changed', small: true, body: '<p>' + esc(msg) + '</p>' }); }); }, 0);
      if (editing) { say('Lead saved.'); } else { LS.f = {}; LS.q = ''; LS.sheet = 0; LS.chip = 'All'; LS.page = 0; LS.sort = null; drawLeads(); location.hash = 'leads'; say(x.name + ' was added and given to ' + x.owner + '.'); }
      drawMatch(); drawRoom();
    });
    dlgLead.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t || t.closest('.dd') || t.hasAttribute('data-close') || t.type === 'submit') return;
      e.stopPropagation();
      if (t.dataset.act === 'more') { quick(false); form.elements.email.focus(); }
      else if (t.dataset.act === 'dupopen') { var x = duplicate(); dlgLead.close(); if (x) openLead(x.name); }
      else if (t.dataset.act === 'dupadd') { allowDup = true; form.requestSubmit ? form.requestSubmit() : $('#nl-submit').click(); }
      else if (t.id === 'nl-mic') { $('#nl-say').value = 'Anil Kumar 98765 11223 wants 3 BHK in Kondapur between 90 lakh and 1 crore'; say('Heard one sentence. Check it, then press Fill form.'); }
      else if (t.id === 'nl-fill') { var s = $('#nl-say').value.trim(); if (!s) { say('Type or speak a sentence first.'); $('#nl-say').focus(); return; } fill(parseSentence(s), 'your sentence'); }
      else if (t.id === 'nl-card') $('#nl-card-file').click();
      else if (t.id === 'nl-card-sample') fill({ name: 'Harish Menon', phone: '9988012345', email: 'harish.menon@mail.example', bhk: '3 BHK', note: 'Read from a business card: Manager, Orbit Logistics.' }, 'the sample card');
    });
    $('#nl-card-file').addEventListener('change', function (e) {
      e.stopPropagation(); var f = e.target.files[0]; if (!f) return;
      var badFile = !/^image\//.test(f.type) ? 'Choose a photo or screenshot.' : window.vbBadFile(f, '', 9);
      if (badFile) { $('#nl-dup').innerHTML = U.error(badFile); e.target.value = ''; return; }
      fill({ name: 'Harish Menon', phone: '9988012345', email: 'harish.menon@mail.example', note: 'Read from ' + f.name + ' (sample values in the prototype).' }, f.name);
    });
    $('#nl-say').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#nl-fill').click(); } });
  }
  $$('[data-open="dlg-lead"]').forEach(function (b) { b.addEventListener('click', function () { openLeadForm(null); }); });
  d.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t || t.closest('dialog') || t.dataset.open) return;
    if (t.textContent.trim() === 'New lead') openLeadForm(null);
  });

  /* ================= lead page ================= */
  var leadRoot = el('lead-root');
  var JOURNEY = ['Enquiry', 'Site visit', 'Negotiation', 'Booking'];
  var STEP_OF = { 'New': 0, 'Contacted': 0, 'Visit booked': 1, 'Visit done': 1, 'Negotiation': 2, 'Booked': 3, 'Lost': 0 };
  var leadTab = 'activity', showReasons = false, aiState = {};
  function ai(x) { return aiState[x.name] || (aiState[x.name] = { sum: false, nba: true, done: {}, visit: true, like: true }); }
  function select(name) {
    var x = byName(name);
    if (!x) { x = L({ name: name, phone: '+91 90000 ' + (10000 + name.length * 731), stage: 'Contacted', score: 55, about: 'Buyer' }); leads.push(x); drawLeads(); }
    if (x !== current) { leadTab = 'activity'; showReasons = false; }
    current = x; drawLead(); return x;
  }
  function openLead(name) { select(name); location.hash = 'lead'; }
  function bookingsOf(x) { var b = window.vbEstate && window.vbEstate.bookings; return b ? b.filter(function (k) { return k.buyer === x.name && k.status !== 'Cancelled'; }) : []; }
  function paymentsHtml(x) {
    var list = bookingsOf(x), E = window.vbEstate;
    if (!list.length) return '<div class="state">' + ico('rupee') + '<b>' + (x.status === 'won' ? 'Payments are on the booking' : 'No booking yet') + '</b><p>The payment plan shows here once a unit is booked for this buyer.</p><a class="btn" href="#' + (x.status === 'won' ? 'bookings' : 'inventory') + '">' + (x.status === 'won' ? 'Open bookings' : 'See units') + '</a></div>';
    return list.map(function (b) {
      return '<div class="stack"><div class="row row--between"><b>' + esc(b.no + ', ' + b.unit) + '</b>' + tag(b.approval === 'waiting' ? 'Needs approval' : b.status, b.approval === 'waiting' ? 'amber' : 'blue') + '</div>' +
        '<dl class="facts"><dt>Agreed value</dt><dd>' + E.full(b.value) + '</dd><dt>Paid so far</dt><dd>' + E.full(b.paid) + '</dd><dt>Balance</dt><dd>' + E.full(b.value - b.paid) + '</dd><dt>Next due</dt><dd>' + b.due + '</dd></dl>' +
        E.scheduleHtml(b) + '<div class="row">' + btn('openbooking', 'Open booking', '', 'rupee', ' data-i="' + b.no + '"') + '</div></div>';
    }).join('');
  }
  function stepper(x) {
    var at = x.status === 'lost' ? STEP_OF[x.wasStage || 'New'] : STEP_OF[x.stage], won = x.status === 'won';
    var booked = bookingsOf(x).filter(function (b) { return b.approval === 'approved'; })[0];
    return '<ol class="steps crm-journey" aria-label="Sales journey">' + JOURNEY.map(function (n, k) {
      var done = won || k < at || (k === 3 && !!booked), now = !done && k === at;
      return '<li class="' + (done ? 'done' : now ? 'now' : '') + '"><b>' + n + '</b>' + (x.status === 'lost' && now ? 'Lost here' : done ? 'Done' : now ? 'In progress' : 'Not started') + '</li>';
    }).join('') + '</ol>';
  }
  function scoreBlock(x) {
    if (x.status !== 'open') return '<p class="muted">' + (x.status === 'won' ? 'Booked leads are not scored.' : 'Lost leads are not scored.') + '</p>';
    var total = x.score;
    return '<div class="row"><span class="score" role="img" aria-label="Score ' + total + ', ' + heat(x) + '"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20"/><circle class="on" cx="24" cy="24" r="20" pathLength="100" stroke-dasharray="' + total + ' ' + (100 - total) + '"/></svg>' + total + '</span><div><b>' + heat(x) + '</b><div class="muted xs">Refreshed ' + (x.refreshed || 'last night') + ', and on every change</div></div></div>' +
      '<div class="row">' + btn('reasons', showReasons ? 'Hide reasons' : 'Why this score', 'btn--ghost', showReasons ? 'minus' : 'plus', ' aria-expanded="' + showReasons + '"') + '</div>' +
      (showReasons ? '<ul class="rows crm-points">' + x.reasons.map(function (r) { return '<li><div class="grow"><span>' + esc(r[0]) + '</span></div>' + tag((r[1] > 0 ? '+' : '') + r[1], r[1] > 0 ? 'green' : 'red') + '</li>'; }).join('') + '</ul><div class="row">' + btn('rescore', 'Refresh score', '', 'refresh') + '</div>' : '');
  }
  function feedHtml(x) {
    var hide = function (t) { return !can('value') && /^Offer/.test(t) ? t.replace(/₹[\d.]+ (L|Cr)/g, 'a hidden amount') : t; };
    return '<p class="note">History cannot be edited or removed.</p><ol class="feed" id="lead-feed">' + x.feed.map(function (f) {
      return '<li><span class="feed-ico' + (f[1] ? ' feed-ico--' + f[1] : '') + '">' + ico(f[0]) + '</span><div><b>' + esc(hide(f[2])) + '</b><time>' + esc(f[3]) + '</time>' + (f[4] ? '<p class="quote">' + esc(f[4]) + '</p>' : '') +
        (f[5] ? '<div class="row">' + btn('play', 'Play recording', '', 'play') + '</div>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  var SCAN = { ok: ['Checked', 'green'], pending: ['Scanning for malware', 'amber'], blocked: ['Blocked, failed the scan', 'red'] };
  function filesHtml(x) {
    return '<div class="drop">' + ico('upload') + '<span><b>Add a file</b></span><span class="xs">PDF, photo or document, up to 9 MB. Every file is scanned before anyone can open it.</span><div class="row">' + btn('upload', 'Choose a file', '', 'clip') + btn('samplefile', 'Use a sample file', 'btn--ghost') + '</div><input type="file" name="leadfile" hidden></div><div id="file-err"></div>' +
      (x.files.length ? '<ul class="rows">' + x.files.map(function (f, i) {
        return '<li><span class="tile">' + ico('file') + '</span><div class="grow"><b>' + esc(f.name) + '</b><span>' + esc(f.size + ', ' + f.note) + '</span><div>' + tag(SCAN[f.scan][0], SCAN[f.scan][1]) + '</div>' + (f.scan === 'blocked' ? '<p class="note">It cannot be opened or downloaded. Ask the buyer to send it again as a PDF or photo.</p>' : '') + '</div>' + (f.scan === 'blocked' ? '' : ib('dl', i, 'download', 'Download ' + f.name, f.scan === 'ok' ? '' : ' disabled')) + ib('delfile', i, 'trash', 'Delete ' + f.name, perm('delete')) + '</li>';
      }).join('') + '</ul>' : '<p class="muted">No files yet.</p>');
  }
  var INTEREST = [['interested', 'Interested'], ['shortlisted', 'Shortlisted'], ['visited', 'Visited'], ['rejected', 'Rejected'], ['booked', 'Booked']];
  var UNITLIST = ['Skyline A-1204', 'Skyline A-1403', 'Skyline B-1106', 'Skyline A-1505', 'Lake Vista 1-1204', 'Green Meadows F-204', 'Green Meadows V-14', 'Skyline Towers, any unit', 'Lake Vista, any unit'];
  function interestsHtml(x) {
    return table(['Project or unit', 'Interest', ['Budget'], ''], x.interests.map(function (n, i) {
      return '<tr><td><b>' + esc(n.what) + '</b></td><td>' + sel('int-' + i, INTEREST, n.status, 'Interest in ' + n.what) + '</td><td class="num">' + money(n.budget) + '</td><td>' + ib('delint', i, 'trash', 'Remove ' + n.what) + '</td></tr>';
    }), 'No project or unit is linked yet.') + '<div class="row">' + btn('addint', 'Add a project or unit', '', 'plus') + '</div>';
  }
  var OFFT = { open: 'blue', accepted: 'green', rejected: 'red', countered: 'amber', withdrawn: '' };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function offersHtml(x) {
    return '<p class="muted">Every round of the price talk, oldest first. Recording an offer sends nothing to the buyer.</p>' + (x.offers.length ? '<ul class="rows">' + x.offers.map(function (o, i) {
      return '<li class="crm-offer"><span class="rank-no">' + (i + 1) + '</span><div class="grow"><b>' + amount(o.amount) + ' by ' + (o.by === 'customer' ? 'the customer' : 'the business') + '</b><span>' + esc(o.when) + '</span>' +
        (o.status === 'open' && can('value') ? '<div class="row">' + btn('accept', 'Accept', '', '', ' data-i="' + i + '"') + btn('counter', 'Counter', '', '', ' data-i="' + i + '"') + btn('reject', 'Reject', 'btn--ghost', '', ' data-i="' + i + '"') + btn('withdraw', 'Withdraw', 'btn--ghost', '', ' data-i="' + i + '"') + '</div>' : '') + '</div>' + tag(cap(o.status), OFFT[o.status]) + '</li>';
    }).join('') + '</ul>' : '<p class="muted">No offers yet.</p>') + (can('value') ? '<div class="row">' + btn('addoffer', 'Record an offer', '', 'plus') + '</div>' : '<p class="note">Your role does not show booking amounts.</p>');
  }
  function fromCard(x) {
    var u = x.utm || {};
    var got = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'referrer', 'gclid', 'gbraid', 'wbraid', 'fbclid'].filter(function (k) { return u[k]; });
    return card('Where they came from', '<dl class="facts"><dt>Source</dt><dd>' + src(x.source) + '</dd>' + (x.partner ? '<dt>Partner firm</dt><dd>' + esc(x.partner) + '</dd>' : '') + '<dt>Campaign</dt><dd>' + esc(x.campaign) + '</dd><dt>Enquiries</dt><dd>' + x.touches.length + (x.touches.length > 1 ? ', ' + (x.touches.length - 1) + ' repeat' : '') + '</dd>' + (x.pages.length ? '<dt>Pages visited</dt><dd>' + esc(x.pages.join(', ')) + '</dd>' : '') + '</dl>' +
      (got.length ? '<details class="acc"><summary>Campaign tags and click ids</summary><dl class="facts crm-break">' + got.map(function (k) { return '<dt>' + k + '</dt><dd>' + esc(u[k]) + '</dd>'; }).join('') + '</dl></details>' : '<p class="note">No campaign tags or click ids came with this lead.</p>') +
      '<b>Every enquiry</b>' + table(['When', 'Source', 'Campaign', 'UTM campaign', 'Click id'], x.touches.map(function (t) { return '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.source) + '</td><td>' + esc(t.campaign) + '</td><td>' + esc(t.utm || 'None') + '</td><td>' + esc(t.click || 'None') + '</td></tr>'; })));
  }
  /* AI suggestions come only from this lead's own chats and notes */
  function chatSources(x) {
    return x.notes.slice().reverse().filter(function (n) { return !/^(Likes|Merged)/.test(n[2]); }).map(function (n) { return { from: 'Note by ' + n[0] + ', ' + n[1], text: n[2] }; })
      .concat(x.talk.map(function (m) { return { from: m[0] + ', ' + m[1], text: m[2] }; }));
  }
  function readText(t) {
    var o = {}, m, amts = [], re = /(\d+(?:\.\d+)?)\s*(crore|cr\b|lakhs?\b|l\b)/gi;
    while ((m = re.exec(t))) amts.push(Math.round(m[1] * (/^c/i.test(m[2]) ? 100 : 1)));
    if (amts.length > 1) { o.bmin = Math.min.apply(null, amts); o.bmax = Math.max.apply(null, amts); } else if (amts.length) o.bmax = amts[0];
    if ((m = t.match(/(\d)\s*bhk/i))) o.bhk = +m[1] >= 4 ? '4 BHK or villa' : m[1] + ' BHK';
    var locs = LOCALITIES.filter(function (l) { return t.toLowerCase().indexOf(l.toLowerCase()) >= 0; }); if (locs.length) o.locs = locs;
    if ((m = t.match(/\b(east|west|north|south)[ -]facing/i))) o.facing = cap(m[1].toLowerCase());
    if (/loan[^.]*approved|need[^.]*loan/i.test(t)) o.loan = 'Yes';
    if ((m = t.match(/move in by ((mid )?[A-Za-z]* ?\d{4})/i))) o.move = m[1];
    if ((m = t.match(/\b(saturday|sunday)\b/i)) && /visit|see it|come|works for me/i.test(t)) o.visit = /sat/i.test(m[1]) ? 'Sat 19 December, 3:30 pm' : 'Sun 20 December, 11:00 am';
    return o;
  }
  function suggestions(x) {
    var got = {}, from = {}, likes = [];
    chatSources(x).forEach(function (s) {
      var o = readText(s.text); Object.keys(o).forEach(function (k) { got[k] = o[k]; from[k] = s; });
      var floor = s.text.match(/above the (\d+\w\w) floor/i);
      [[/east[ -]facing/i, 'east-facing homes'], [floor && /above the/i, floor ? 'floors above the ' + floor[1] : ''], [/parking/i, 'covered parking'], [/corner/i, 'a corner home'], [/garden/i, 'a garden']].forEach(function (p) { if (p[0] && p[0].test(s.text) && likes.indexOf(p[1]) < 0) likes.push(p[1]); });
    });
    var rows = [];
    function row(k, label, show, apply, src) { rows.push({ k: k, label: label, show: show, apply: apply, key: k + '=' + show, from: src.from, quote: src.text }); }
    if (got.bmax && (got.bmax !== +x.bmax || (got.bmin && got.bmin !== +x.bmin))) row('budget', 'Budget', budgetText(got.bmin || x.bmin, got.bmax), function () { if (got.bmin) x.bmin = got.bmin; x.bmax = got.bmax; if (x.bmin !== '' && +x.bmin > +x.bmax) x.bmin = ''; }, from.bmax);
    if (got.bhk && got.bhk !== x.bhk) row('bhk', 'Bedrooms', got.bhk, function () { x.bhk = got.bhk; }, from.bhk);
    var more = (got.locs || []).filter(function (l) { return x.locs.indexOf(l) < 0; });
    if (more.length) row('locs', 'Localities', x.locs.concat(more).join(', '), function () { x.locs = x.locs.concat(more); }, from.locs);
    [['facing', 'Facing'], ['loan', 'Loan needed'], ['move', 'Move in by']].forEach(function (f) { var k = f[0]; if (got[k] && got[k] !== x[k]) row(k, f[1], got[k], function () { x[k] = got[k]; }, from[k]); });
    return { rows: rows, visit: got.visit ? { when: got.visit, from: from.visit } : null, likes: likes };
  }
  function short(t) { return t.length > 90 ? t.slice(0, 87).replace(/\s+\S*$/, '') + '...' : t; }
  function nextBest(x, sug) {
    var all = chatSources(x), last = all[all.length - 1]; if (!last) return null;
    var at = STAGES.indexOf(x.stage), text;
    if (sug.visit && at < 2) return { text: 'Book the visit for ' + sug.visit.when + '.', why: sug.visit.from.from + ' asks to visit: “' + short(sug.visit.from.text) + '”' };
    if (/parking/i.test(last.text)) text = 'Answer the parking question.';
    else text = ['Call and confirm budget and locality.', 'Offer a site visit this weekend.', 'Confirm the visit a day before.', 'Call and ask what they thought of the visit.', 'Send the revised cost sheet.'][at] || 'Follow up with ' + x.name + '.';
    return { text: text, why: last.from + ': “' + short(last.text) + '”' };
  }
  function aiCard(x) {
    if (!aiOn()) return card('AI suggestions', aiOff());
    var s = ai(x), out = '', all = chatSources(x), sug = suggestions(x), open = x.status === 'open';
    if (aiFeat('summary') && all.length) {
      var last = all[all.length - 1];
      out += '<div class="stack" data-ai="summary"><b>Summary</b>' + (s.sum ? '<ol class="crm-lines"><li>' + esc(x.name + ' wants ' + (x.bhk === 'Not sure' ? 'a home' : x.bhk) + (x.locs.length ? ' in ' + x.locs.join(' or ') : '') + '.') + '</li><li>' + esc('Budget: ' + budgetText(x.bmin, x.bmax) + '. Loan needed: ' + x.loan.toLowerCase() + '.') + '</li><li>' + esc('Latest, ' + last.from + ': ' + short(last.text)) + '</li><li>' + esc('Stage: ' + x.stage + '. Last contact: ' + x.last + '.') + '</li><li>' + esc(x.next ? 'Next: ' + x.next.text : 'No next step is set.') + '</li></ol><p class="note">Made from this lead’s own history. Check before you rely on it.</p>' : '<div class="row">' + btn('sum', 'Summarise in five lines', '', 'star') + '</div>') + '</div>';
    }
    var nba = open && aiFeat('summary') && s.nba ? nextBest(x, sug) : null;
    s.nbaText = nba ? nba.text.replace(/\.$/, '') : '';
    if (nba) out += '<div class="stack crm-well" data-ai="summary"><b>Next best action</b><p>' + esc(nba.text) + '</p><p class="note">Why: ' + esc(nba.why) + '</p><div class="row">' + btn('usenba', 'Set as next step') + btn('nonba', 'Dismiss', 'btn--ghost') + '</div></div>';
    var rows = open && aiFeat('fields') ? sug.rows.filter(function (r) { return !s.done[r.key]; }) : [];
    if (rows.length) out += '<div class="stack" data-ai="fields"><b>Suggested from chats and notes</b><ul class="rows crm-wrap">' + rows.map(function (r) { return '<li><div class="grow"><b>' + r.label + ': ' + esc(r.show) + '</b><span>From ' + esc(r.from) + ': “' + esc(short(r.quote)) + '”</span></div>' + ib('accsug', r.key, 'check', 'Accept suggested ' + r.label.toLowerCase()) + ib('rejsug', r.key, 'x', 'Reject suggested ' + r.label.toLowerCase()) + '</li>'; }).join('') + '</ul></div>';
    if (open && aiFeat('fields') && s.visit && sug.visit && STAGES.indexOf(x.stage) < 2) out += '<div class="stack" data-ai="fields"><b>Visit from chat</b><p class="muted">“' + esc(short(sug.visit.from.text)) + '” Suggested: ' + sug.visit.when + '.</p><div class="row">' + btn('bookai', 'Review and book', '', 'calendar') + btn('novisit', 'Dismiss', 'btn--ghost') + '</div></div>';
    s.likes = sug.likes;
    if (open && aiFeat('fields') && s.like && sug.likes.length) out += '<div class="stack" data-ai="fields"><b>What the buyer seems to like</b><p class="muted">Mentioned in chats and notes: ' + esc(sug.likes.join(', ')) + '.</p><div class="row">' + btn('likenote', 'Save as note') + btn('nolike', 'Dismiss', 'btn--ghost') + '</div></div>';
    if (!all.length) out = '<div class="state">' + ico('star') + '<b>Nothing to suggest yet</b><p>Suggestions come from this lead’s own chats and notes. Add a note after your next call.</p></div><div class="row">' + btn('note', 'Add a note', '', 'plus') + '</div>';
    else if (!out) out = '<p class="muted">Nothing to suggest yet. The record already matches the chats and notes.</p>';
    return card('AI suggestions', (all.length ? '<p class="note">Nothing changes until you accept it.</p>' : '') + out, '', 'crm-aicard').replace('<div class="card', '<div data-ai class="card');
  }
  /* support tickets raised by this buyer, from the Support page */
  function ticketsCard(name) {
    if (!window.vbWork || !window.vbWork.ticketsFor) return '';
    var t = window.vbWork.ticketsFor(name) || [];
    return card('Tickets', t.length ? '<ul class="rows crm-wrap">' + t.map(function (k, i) { return '<li><div class="grow"><b>' + esc(k.subject) + '</b><span>' + esc(k.id) + '</span></div>' + tag(k.status, /resolved|closed/i.test(k.status) ? 'green' : 'amber') + btn('ticket', 'Open', '', '', ' data-i="' + i + '" aria-label="Open ticket ' + esc(k.id) + '"') + '</li>'; }).join('') + '</ul>' : '<p class="muted">No tickets from this buyer.</p>');
  }
  function openTicket(name, i) { var t = window.vbWork.ticketsFor(name)[+i]; if (t && t.open) t.open(); }
  function drawLead() {
    var x = current;
    $$('[data-lead-name]').forEach(function (e) { if (!e.closest('#v-buyerroom')) e.textContent = x.name; });
    $$('[data-lead-initials]').forEach(function (e) { e.textContent = initials(x.name); });
    var sub = $('#dlg-visit [data-lead-name] + span'); if (sub) sub.textContent = x.bhk + ', ' + x.project;
    if (!leadRoot) return;
    var locked = !mine(x), view = el('v-lead'); if (view) view.classList.toggle('crm-locked', locked);
    if (locked) {
      $$('#v-lead .app-bar [data-lead-name]').forEach(function (e) { e.textContent = 'Lead'; });
      leadRoot.innerHTML = card('', '<div class="state">' + ico('shield') + '<b>This lead is with another person</b><p>As a sales agent you see only your own leads. Ask your team leader if it should be yours.</p><a class="btn btn--primary" href="#leads">Open my leads</a></div>');
      return;
    }
    if (leadTab === 'pay' && !can('value')) leadTab = 'activity';
    var statusLine = x.status === 'lost' ? '<div class="alert alert--red">' + ico('alert') + '<div><b>Lost' + (x.lostReason ? ': ' + esc(x.lostReason) : '') + '</b><div class="row t-gap">' + btn('reopen', 'Reopen lead', '', 'refresh') + '</div></div></div>' : x.status === 'won' ? '<div class="alert alert--green">' + ico('check') + '<div><b>Won. This buyer has booked.</b> <a class="link" href="#bookings">Open bookings</a></div></div>' : '';
    var none = x.noOne ? '<div class="alert alert--amber">' + ico('alert') + '<div><b>Nobody available.</b> Everyone was off or away when this lead arrived, so it was still given to ' + esc(x.owner) + '.<div class="row t-gap">' + btn('reassign', 'Give to someone else', '', '', perm('assign')) + '</div></div></div>' : '';
    var spam = x.spam ? '<div class="alert alert--red">' + ico('alert') + '<div><b>Marked as spam: ' + esc(x.spamWhy) + '.</b> It is out of the lead list and the pipeline.<div class="row t-gap">' + btn('unspam', 'Not spam, undo', '', 'refresh') + '</div></div></div>'
      : x.junk && !x.junkOk && aiOn() ? '<div class="alert alert--amber" data-ai>' + ico('alert') + '<div><b>AI thinks this is junk.</b> ' + esc(x.junk) + '<div class="row t-gap">' + btn('spam', 'Mark as spam') + btn('notjunk', 'It is a real buyer', 'btn--ghost') + '</div></div></div>' : '';
    var held_ = x.status === 'open' ? bookingsOf(x)[0] : null;
    if (held_) statusLine += '<div class="alert alert--green">' + ico('check') + '<div class="grow"><b>' + esc(held_.unit + ' is ' + (held_.approval === 'waiting' ? 'reserved' : 'booked') + ' for this buyer, ' + held_.no + '.') + '</b> The stage is for the enquiry still open.' + (can('value') ? '<div class="row t-gap">' + btn('tab', 'See payments', '', 'rupee', ' data-i="pay"') + '</div>' : '') + '</div></div>';
    var left = card('', person(x.name, x.job || x.about) +
      '<div class="row">' + tag(x.stage, TONE[x.stage], ' id="lead-stage"') + (heat(x) ? heatTag(x) : '') + src(x.source) + '</div>' +
      (x.tags.length ? '<div class="row">' + tagList(x.tags) + '</div>' : '') +
      '<div class="stack">' + scoreBlock(x) + '</div>' +
      '<dl class="facts crm-break"><dt>Phone</dt><dd>' + esc(x.phone) + '</dd><dt>Email</dt><dd>' + esc(x.email || 'Not given') + '</dd><dt>Budget</dt><dd>' + budgetText(x.bmin, x.bmax) + '</dd><dt>Looking for</dt><dd>' + esc(x.bhk) + '</dd><dt>Localities</dt><dd>' + esc(x.locs.join(', ') || 'Not set') + '</dd><dt>Project</dt><dd>' + esc(x.project) + '</dd>' + (x.partner ? '<dt>Partner firm</dt><dd><a class="link" href="#partners">' + esc(x.partner) + '</a></dd>' : '') + '<dt>Owner</dt><dd>' + esc(x.owner) + '</dd><dt>Facing</dt><dd>' + esc(x.facing) + '</dd><dt>Loan needed</dt><dd>' + esc(x.loan) + '</dd><dt>Move in by</dt><dd>' + esc(x.move || 'Not said') + '</dd>' + customFields().map(function (f) { return '<dt>' + esc(f.name) + '</dt><dd>' + esc((x.custom || {})[f.name] || 'Not set') + '</dd>'; }).join('') + '</dl>' +
      F('Stage', '<select class="select" id="lead-stage-sel" name="stage" aria-label="Stage"' + (x.status === 'lost' ? ' disabled' : '') + '>' + opts(STAGES, x.stage) + '</select>') +
      (x.status === 'open' && !x.spam ? '<div class="row">' + btn('lost', 'Mark lost', 'btn--danger') + btn('spam', 'Mark as spam', 'btn--ghost') + '</div>' : ''));
    var T = [['activity', 'Activity'], ['notes', 'Notes'], ['files', 'Files'], ['interests', 'Interests'], ['offers', 'Offers']].concat(can('value') ? [['pay', 'Payments']] : []);
    var panel = leadTab === 'activity' ? feedHtml(x)
      : leadTab === 'notes' ? (x.notes.length ? x.notes.map(function (n) { return '<div class="stack">' + person(n[0], n[1]) + '<p>' + esc(n[2]) + '</p></div>'; }).join('') : '<p class="muted">No notes yet.</p>') + '<div class="row">' + btn('note', 'Add a note', '', 'plus') + '</div>'
        : leadTab === 'files' ? filesHtml(x) : leadTab === 'interests' ? interestsHtml(x) : leadTab === 'offers' ? offersHtml(x)
          : paymentsHtml(x);
    var mid = '<div class="stack gap-md crm-mid">' + card('', tabs(T, leadTab, 'Lead sections') + panel) + fromCard(x) + '</div>';
    var right = '<div class="stack gap-md"><div class="card card--lime stack"><b>Next step</b>' + (x.next ? '<p id="lead-next">' + esc(x.next.text) + '</p><p class="xs">Due ' + esc(x.next.due) + '. It is also in Tasks.</p><div class="row">' + btn('done', 'Mark done', '', 'check') + btn('next', 'Change') + '</div>' : '<p id="lead-next">No next step is set.</p><div class="row">' + btn('next', 'Set next step', '', 'plus') + '</div>') + '</div>' +
      aiCard(x) + ticketsCard(x.name) +
      card('Matching units', '<p class="muted">Homes that fit this budget, bedrooms and locality.</p><div class="row">' + btn('match', 'See matching units', '', 'checks') + '<a class="btn" href="#costsheet">' + ico('file') + 'Make cost sheet</a></div>') + '</div>';
    leadRoot.innerHTML = spam + statusLine + none + stepper(x) + '<div class="split split--3 crm-lead">' + left + mid + right + '</div>';
    U.enhance(leadRoot);
  }
  function addFile(x, name, size) {
    var f = { name: name, size: size, note: 'uploaded by Ravi just now', scan: 'pending' }; x.files.unshift(f); x.feed.unshift(['clip', '', 'File added: ' + name, 'Just now, by Ravi Kumar']); drawLead();
    setTimeout(function () { f.scan = 'ok'; drawLead(); }, 2500);
    say('File added. It can be opened after the scan.');
  }
  function nextBox(x, text) {
    pop({ title: 'Next step for ' + x.name, yes: 'Save step', body: F('What to do', inp('text', text || (x.next ? x.next.text : ''), 'What to do', ' placeholder="For example: Call about the price"')) +
      '<div class="form-grid">' + F('Due on', sel('day', ['Today', 'Tomorrow', 'Tue 15 Dec', 'Wed 16 Dec', 'Fri 18 Dec', 'Mon 21 Dec'], 'Tomorrow', 'Due on')) + F('Time', sel('time', ['10:00 am', '12:00 pm', '3:00 pm', '6:00 pm'], '10:00 am', 'Time')) + '</div><p class="note">Saving also creates a task for ' + esc(x.owner) + '.</p>',
      ok: function () { var t = val('text'); if (!t) return popErr('Say what to do next.'); x.next = { text: t, due: val('day') + ', ' + val('time') }; x.feed.unshift(['check', '', 'Next step set: ' + t, 'Just now, due ' + x.next.due]); drawLead(); say('Next step saved. A task was added to Tasks.'); } });
  }
  function assignBox(x) {
    pop({ title: 'Give ' + x.name + ' to', yes: 'Assign', small: true, body: F('Team member', sel('who', PEOPLE, x.owner, 'Team member')),
      ok: function () { x.owner = val('who'); x.noOne = false; x.feed.unshift(['users', '', 'Given to ' + x.owner, 'Just now, by Ravi Kumar']); drawLead(); drawLeads(); say(x.name + ' is with ' + x.owner + '.'); } });
  }
  if (leadRoot) bind(leadRoot, function (act, i) {
    var x = current, s = ai(x), n = +i;
    if (act === 'tab') { leadTab = i; drawLead(); }
    else if (act === 'openbooking') window.vbEstate.openBooking(i);
    else if (act === 'reasons') { showReasons = !showReasons; drawLead(); }
    else if (act === 'rescore') { x.refreshed = 'just now'; drawLead(); say('Score refreshed.'); }
    else if (act === 'play') say('Recordings do not play in the prototype.');
    else if (act === 'note') el('dlg-note').showModal();
    else if (act === 'upload') $('[name="leadfile"]', leadRoot).click();
    else if (act === 'samplefile') addFile(x, 'Booking form draft.pdf', '380 KB');
    else if (act === 'dl') {
      var file = x.files[n], about = ['File: ' + file.name, 'Lead: ' + x.name, 'Size: ' + file.size, 'Note: ' + file.note, ' ', 'Sample copy. The prototype does not keep file contents.'];
      if (/\.zip$/i.test(file.name)) window.vbFile.zip(file.name, [{ name: 'about-this-file.txt', data: about.join('\r\n') + '\r\n' }]);
      else window.vbFile.pdf(file.name.replace(/\.\w+$/, ''), file.name, about);
    }
    else if (act === 'delfile') U.ask('Delete ' + x.files[n].name + '?', 'It goes to the recycle bin. You can restore it for ' + retain + ' days.', 'Delete file', function () { var f = x.files.splice(n, 1)[0]; recycle.unshift({ kind: 'File', name: f.name, by: 'Ravi Kumar', when: 'Just now', left: +retain, file: f, lead: x }); drawLead(); drawRecycle(); say('File deleted.'); });
    else if (act === 'addint') pop({ title: 'Add a project or unit', yes: 'Add to lead', body: F('Project or unit', sel('what', UNITLIST, UNITLIST[0], 'Project or unit')) + F('Interest', sel('status', INTEREST, 'interested', 'Interest')) + F('Budget in ₹ lakh', inp('budget', x.bmax, 'Budget in lakh', ' type="number"')),
      ok: function () { var w = val('what'); if (x.interests.some(function (q) { return q.what === w; })) return popErr('This is already linked. Change its interest in the list.'); x.interests.push({ what: w, status: val('status'), budget: val('budget') }); drawLead(); say('Added.'); } });
    else if (act === 'delint') { var gone = x.interests.splice(n, 1)[0]; drawLead(); say(gone.what + ' removed.'); }
    else if (act === 'addoffer' || act === 'counter') {
      var prev = act === 'counter' ? x.offers[n] : null;
      pop({ title: prev ? 'Counter the offer of ' + money(prev.amount) : 'Record an offer', yes: prev ? 'Save counter' : 'Save offer', body: F('Amount in ₹ lakh', inp('amt', '', 'Amount in lakh', ' type="number" placeholder="102"')) + F('Offered by', sel('by', [['customer', 'Customer'], ['business', 'Business']], prev ? (prev.by === 'customer' ? 'business' : 'customer') : 'customer', 'Offered by')),
        ok: function () { var a = +val('amt'); if (!(a > 0)) return popErr('Enter the amount in lakh, such as 102.'); if (prev) prev.status = 'countered'; x.offers.push({ amount: a, by: val('by'), status: 'open', when: '13 December' }); x.feed.unshift(['rupee', '', 'Offer of ' + money(a) + ' by the ' + val('by'), 'Just now']); drawLead(); say('Offer saved.'); } });
    }
    else if (act === 'accept' || act === 'reject' || act === 'withdraw') { var o = x.offers[n]; o.status = { accept: 'accepted', reject: 'rejected', withdraw: 'withdrawn' }[act]; x.feed.unshift(['rupee', act === 'accept' ? 'green' : '', 'Offer of ' + money(o.amount) + ' ' + o.status, 'Just now, by Ravi Kumar']); drawLead(); say('Offer ' + o.status + '.'); }
    else if (act === 'lost') askStage(x, 'Lost', '', function () { drawLead(); drawLeads(); }, function () { drawLead(); });
    else if (act === 'spam') pop({ title: 'Mark ' + x.name + ' as spam?', yes: 'Mark as spam', danger: true, body: F('Why', sel('why', ['Advertising', 'Wrong number', 'Fake details', 'Job seeker or seller', 'Something else'], 'Advertising', 'Why it is spam')) + '<p class="note">The lead leaves the list and the pipeline. You can undo this at any time.</p>',
      ok: function () { x.spam = true; x.spamWhy = val('why'); x.feed.unshift(['alert', 'red', 'Marked as spam: ' + x.spamWhy, 'Just now, by ' + me()]); BOARD.remove(x.name); drawLead(); drawLeads(); say(x.name + ' marked as spam. Use Undo on the lead if this was a mistake.'); } });
    else if (act === 'unspam') { x.spam = false; x.junkOk = true; x.spamWhy = ''; x.feed.unshift(['refresh', '', 'Spam mark removed', 'Just now, by ' + me()]); BOARD.add(x.name, x.project); if (LS.chip === 'Spam') LS.chip = 'All'; drawLead(); drawLeads(); say(x.name + ' is back in your leads.'); }
    else if (act === 'notjunk') { x.junkOk = true; drawLead(); drawLeads(); say('Kept as a real lead.'); }
    else if (act === 'ticket') openTicket(x.name, i);
    else if (act === 'reopen') { x.feed.unshift(['refresh', '', 'Lead reopened', 'Just now, by Ravi Kumar']); setStage(x, 'Contacted'); drawLead(); drawLeads(); say(x.name + ' is open again.'); }
    else if (act === 'reassign') assignBox(x);
    else if (act === 'next') nextBox(x);
    else if (act === 'done') { x.feed.unshift(['check', 'green', 'Done: ' + x.next.text, 'Just now, by Ravi Kumar']); x.next = null; drawLead(); say('Marked as done.'); }
    else if (act === 'sum') { s.sum = true; drawLead(); }
    else if (act === 'usenba') { var todo = s.nbaText; s.nba = false; drawLead(); nextBox(x, todo); }
    else if (act === 'nonba') { s.nba = false; drawLead(); say('Suggestion dismissed.'); }
    else if (act === 'accsug' || act === 'rejsug') {
      var r = suggestions(x).rows.filter(function (q) { return q.key === i; })[0];
      s.done[i] = true;
      if (act === 'accsug' && r) { r.apply(); x.feed.unshift(['edit', '', 'Accepted suggested ' + r.label.toLowerCase() + ': ' + r.show, 'Just now, by ' + me()]); drawLeads(); drawMatch(); }
      drawLead(); say(act === 'accsug' ? 'Saved on the lead.' : 'Suggestion rejected.');
    }
    else if (act === 'bookai') el('dlg-visit').showModal();
    else if (act === 'novisit') { s.visit = false; drawLead(); say('Suggestion dismissed.'); }
    else if (act === 'likenote') { s.like = false; x.notes.unshift([me(), 'Just now', 'Likes: ' + s.likes.join(', ') + '.']); drawLead(); say('Saved as a note.'); }
    else if (act === 'nolike') { s.like = false; drawLead(); say('Dismissed.'); }
    else if (act === 'match') { var bs = el('a-mt-buyer'); if (bs) { var has = Array.prototype.some.call(bs.options, function (o) { return o.value === x.name; }); if (has) { bs.value = x.name; bs.dispatchEvent(new Event('change')); } else say('Choose ' + x.name + ' in the buyer list once a budget is set.'); } location.hash = 'matching'; }
  }, function (t) {
    var x = current;
    if (t.id === 'lead-stage-sel') {
      var v = t.value;
      if (v === x.stage) return;
      setTimeout(function () {
        drawLead();
        askStage(x, v, '', function () { drawLead(); drawLeads(); say('Stage changed to ' + v + '.'); }, function (why) { drawLead(); pop({ title: 'Not moved to ' + v, body: '<p>' + esc(why) + '</p>', small: true }); });
      }, 0);
    } else if (t.name === 'leadfile') {
      var f = t.files[0]; if (!f) return;
      var badFile = window.vbBadFile(f, 'pdf|jpe?g|png|webp|heic|docx?|xlsx?|txt', 9, 'a PDF, photo or document');
      if (badFile) { $('#file-err', leadRoot).innerHTML = U.error(badFile); t.value = ''; return; }
      addFile(x, f.name, f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB');
    } else if (/^int-/.test(t.name)) {
      var it = x.interests[+t.name.slice(4)]; it.status = t.value; x.feed.unshift(['building', '', it.what + ' marked ' + t.value, 'Just now, by Ravi Kumar']); say('Saved: ' + it.what + ', ' + t.value + '.');
    }
  });
  on('lead-edit', function () { openLeadForm(current); });
  var delBtn = el('lead-delete'); if (delBtn) delBtn.addEventListener('click', function () { el('del-what').textContent = current.name + ' and this lead’s notes, files and history will be removed for everyone on your team.'; });
  var delForm = el('del-form');
  if (delForm) delForm.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); var x = current; el('a-dlg-delete').close(); softDelete(x); drawLeads(); drawRecycle(); drawLead(); location.hash = 'leads'; say(x.name + ' moved to the recycle bin.'); });

  window.vbCrm = {
    select: select,
    current: function () { return current; },
    partnerLeads: function (firm) { return leads.filter(function (x) { return x.partner === firm; }).map(function (x) { return [x.name, x.project, x.stage, TONE[x.stage], x.broughtOn || x.added || 'Today']; }); },
    owns: function (name) { var x = byName(name); return x ? mine(x) : !isAgent(); },
    feed: function (ic, tone, title, time, quote) { current.feed.unshift([ic, tone, title, time, quote || '']); if (ic === 'edit' && quote) current.notes.unshift(['Ravi Kumar', time, quote]); current.last = 'Just now'; drawLead(); },
    visit: function (when) { if (current.status === 'open' && STAGES.indexOf(current.stage) < 2) { current.feed.unshift(['chart', '', 'Stage changed from ' + current.stage + ' to Visit booked', 'Just now, by Ravi Kumar']); current.stage = 'Visit booked'; } current.feed.unshift(['calendar', 'amber', 'Site visit booked', 'Just now, for ' + when]); drawLead(); drawLeads(); },
    setStage: function (name, stage) { var x = byName(name); if (x) { setStage(x, stage, '', true); drawLead(); drawLeads(); } }
  };

  /* ================= recycle bin and held leads ================= */
  var recRoot = el('recycle-root');
  function drawRecycle() {
    if (!recRoot) return;
    recRoot.innerHTML = card('', '<div class="row row--between"><span class="muted">' + recycle.length + ' deleted records</span><div class="row"><span class="label">Keep deleted records for</span>' + sel('retain', [['30', '30 days'], ['60', '60 days'], ['90', '90 days']], retain, 'Keep deleted records for') + '</div></div>' +
      table(['Record', 'Type', 'Deleted by', 'When', 'Gone for good in', ''], recycle.map(function (r, i) {
        return '<tr><td><b>' + esc(r.name) + '</b></td><td>' + tag(r.kind, 'line') + '</td><td>' + esc(r.by) + '</td><td>' + esc(r.when) + '</td><td>' + r.left + ' days</td><td><div class="row row--end">' + btn('restore', 'Restore', '', 'refresh', ' data-i="' + i + '"') + btn('purge', 'Delete for good', 'btn--danger', '', ' data-i="' + i + '"' + perm('delete')) + '</div></td></tr>';
      }), 'Nothing has been deleted.'));
    U.enhance(recRoot);
  }
  if (recRoot) bind(recRoot, function (act, i) {
    var r = recycle[+i];
    if (act === 'restore') {
      if (r.kind === 'Lead') { var x = r.lead || L({ name: r.name, phone: '+91 90000 55512', stage: 'New', added: r.when }); x.feed.unshift(['refresh', '', 'Restored from the recycle bin', 'Just now, by Ravi Kumar']); leads.unshift(x); drawLeads(); }
      else if (r.kind === 'Contact') { contacts.push(r.contact || C({ name: r.name, phone: '+91 90000 55513', type: 'Broker' })); drawContacts(); }
      else if (r.kind === 'File' && r.lead) { r.lead.files.unshift(r.file); drawLead(); }
      recycle.splice(+i, 1); drawRecycle(); say(r.name + ' restored.');
    } else if (act === 'purge') U.ask('Delete ' + r.name + ' for good?', 'This cannot be undone.', 'Delete for good', function () { recycle.splice(+i, 1); drawRecycle(); say('Deleted for good.'); });
  }, function (t) { if (t.name === 'retain') { retain = t.value; say('Deleted records are now kept for ' + retain + ' days.'); } });

  var heldRoot = el('held-root');
  function drawHeld() {
    if (!heldRoot) return;
    heldRoot.innerHTML = card('', '<p class="muted">These enquiries are saved but not given to anyone yet. Release one to send it through your lead rules, or give it to a person.</p>' +
      table(['Buyer', 'Source', 'Arrived', 'Why it is held', ''], held.map(function (h, i) {
        return '<tr><td>' + person(h.name, h.phone) + '</td><td>' + src(h.source) + '</td><td>' + esc(h.at) + '</td><td class="is-long">' + esc(h.why) + '</td><td><div class="row row--end">' + btn('release', 'Release', '', '', ' data-i="' + i + '"') + btn('assign', 'Assign', '', '', ' data-i="' + i + '"' + perm('assign')) + btn('drop', 'Delete', 'btn--ghost', '', ' data-i="' + i + '"' + perm('delete')) + '</div></td></tr>';
      }), 'No leads are waiting.'));
    var hc = el('held-count'); if (hc) hc.textContent = held.length;
  }
  function releaseHeld(i, owner) {
    var h = held.splice(i, 1)[0];
    var x = L({ name: h.name, phone: h.phone, source: h.source, stage: 'New', owner: owner, last: 'Just now', about: 'Released from held', added: 'Just now' });
    leads.unshift(x); BOARD.add(x.name, x.project); drawHeld(); drawLeads(); say(h.name + ' is now with ' + owner + '.');
  }
  if (heldRoot) bind(heldRoot, function (act, i) {
    var h = held[+i];
    if (act === 'release') releaseHeld(+i, routeFor({ project: 'Skyline Towers', source: h.source, bmax: '', locs: [] }).owner);
    else if (act === 'assign') pop({ title: 'Give ' + h.name + ' to', yes: 'Assign', small: true, body: F('Team member', sel('who', PEOPLE, PEOPLE[0], 'Team member')), ok: function () { releaseHeld(+i, val('who')); } });
    else if (act === 'drop') U.ask('Delete ' + h.name + '?', 'It goes to the recycle bin for ' + retain + ' days.', 'Delete lead', function () { held.splice(+i, 1); recycle.unshift({ kind: 'Lead', name: h.name, by: 'Ravi Kumar', when: 'Just now', left: +retain }); drawHeld(); drawRecycle(); say('Deleted.'); });
  });

  /* ================= contacts ================= */
  var CTYPE = { 'Buyer': 'brand', 'Co-buyer': 'line', 'Broker': 'teal', 'Bank and loan': 'amber' };
  var CHANNELS = ['WhatsApp', 'Call', 'SMS', 'Email'];
  function C(o) {
    var x = Object.assign({ name: '', phone: '', email: '', type: 'Buyer', company: '', linked: false, job: '', city: 'Hyderabad', leads: 0, last: 'Today', ids: [], consent: {}, notes: [], files: [], custom: {} }, o);
    CHANNELS.forEach(function (c) { if (!x.consent[c]) x.consent[c] = { on: false, how: 'Not asked' }; });
    return x;
  }
  function yes(chs, how) { var o = {}; chs.forEach(function (c) { o[c] = { on: true, how: how }; }); return o; }
  var contacts = [
    C({ name: 'Priya Sharma', phone: '+91 98480 12345', email: 'priya.sharma@mail.example', company: 'Infotech Systems', job: 'Software engineer', leads: 1, last: 'Today, 10:12 am, call', consent: yes(['WhatsApp', 'Call', 'Email'], '99acres enquiry, 13 December') }),
    C({ name: 'Arjun Reddy', phone: '+91 99890 44120', email: 'arjun.r@mail.example', company: 'Reddy Exports', leads: 2, last: 'Yesterday, WhatsApp', consent: yes(['WhatsApp'], 'Chat, 2 December') }),
    C({ name: 'Kiran Rao', phone: '+91 90000 71188', email: 'kiran.rao@mail.example', type: 'Co-buyer', company: 'Infotech Systems', linked: true, job: 'Project manager', leads: 1, last: 'Sat 12 Dec, site visit', consent: yes(['WhatsApp', 'Call'], 'Site office, 2 December'), notes: [['Sneha N.', '8 December', 'Asked about home loan papers. Shared the HDFC desk number.']], files: [{ name: 'PAN copy.pdf', size: '180 KB', scan: 'ok' }], custom: { 'Relation to buyer': 'Husband of Meera Rao' } }),
    C({ name: 'Vikram Nair', phone: '+91 98660 30021', email: 'vikram@propnest.example', type: 'Broker', company: 'PropNest Advisors', linked: true, leads: 18, last: 'Thursday, call', consent: yes(['Call', 'Email'], 'Partner sign-up, March') }),
    C({ name: 'Divya Shah', phone: '+91 91000 55402', type: 'Bank and loan', company: 'HDFC Bank, Gachibowli', linked: true, job: 'Home loans desk', leads: 6, last: '10 December, call' }),
    C({ name: 'Neha Kapoor', phone: '+91 97010 66231', email: 'neha.k@mail.example', company: 'Self-employed', leads: 1, last: '9 December, Instagram', ids: [['Instagram', '@neha.k.homes']] }),
    C({ name: '@sunny_homes_hyd', ids: [['Instagram', '@sunny_homes_hyd']], last: 'Today, Instagram message', leads: 0 }),
    C({ name: 'WhatsApp user 4471', ids: [['WhatsApp', 'Profile name “Sai”, number hidden']], last: 'Yesterday, WhatsApp', leads: 1, consent: yes(['WhatsApp'], 'Sent us a message first') }),
    C({ name: 'Amit Mehta', phone: '+91 98490 20934', email: 'amit.mehta@mail.example', company: 'Mehta Textiles', linked: true, leads: 1, last: '6 December, call' }),
    C({ name: 'amit  MEHTA', phone: '+91 98490 20935', company: 'Mehta Textile', leads: 0, last: 'Old CRM import' }),
    C({ name: 'Ganesh Kumar', phone: '098660-71245', email: 'ganesh.k@mail.example', company: 'Deccan Motors', leads: 1, last: 'Old CRM import' }),
    C({ name: 'Shalini Iyer', phone: '919000 442 718', email: 'shalini@mail.example', type: 'Broker', company: 'Hyderabad Realty Hub', linked: true, leads: 4, last: '2 December, call' }),
    C({ name: 'Mahesh Babu K.', phone: '+91 98491 30877', type: 'Bank and loan', company: 'HDFC Bank, Gachibowli', linked: true, job: 'Valuer', leads: 2, last: '30 November, call' }),
    C({ name: 'Farah Khan', phone: '+91 96520 77120', email: 'farah.k@mail.example', type: 'Co-buyer', company: 'Self-employed', leads: 1, last: '8 December, site visit' }),
    C({ name: 'Joseph Mathew', phone: '+91 90100 23845', email: 'joseph.m@mail.example', company: 'Infotech Systems', leads: 1, last: '27 November, email' })
  ];
  var cfields = [['Relation to buyer', 'Short text']];
  var CS = { q: '', chip: 'All', consent: 'Any consent', sel: [], page: 0 }, CPER = 8;
  var curContact = contacts[2];
  function channelOnly(x) { return !x.phone && !x.email; }
  function consentText(x) { var on = CHANNELS.filter(function (c) { return x.consent[c].on; }); return on.length ? on.join(', ') : 'None'; }
  function leadOf(x) { return byName(x.name) || (x.name === 'Kiran Rao' ? byName('Meera Rao') : null); }
  /* a contact whose lead belongs to someone else is not shown to a sales agent */
  function seen(x) { var l = leadOf(x); return !isAgent() || (l ? mine(l) : x.by === AGENT); }
  function shownContacts() {
    return contacts.filter(function (x) {
      if (!seen(x)) return false;
      var t = CS.q.toLowerCase(), n = CS.q.replace(/\D/g, '');
      if (t && (x.name + ' ' + x.company + ' ' + x.email).toLowerCase().indexOf(t) < 0 && !(n && !/[a-z]/i.test(t) && digits(x.phone).indexOf(n) >= 0)) return false;
      if (CS.chip !== 'All' && x.type !== CS.chip) return false;
      var any = CHANNELS.some(function (c) { return x.consent[c].on; });
      if (CS.consent === 'Has consent' && !any) return false;
      if (CS.consent === 'No consent' && any) return false;
      if (CHANNELS.indexOf(CS.consent) >= 0 && !x.consent[CS.consent].on) return false;
      return true;
    });
  }
  var ctRoot = el('contacts-root');
  function pager(n, per, cur, what) {
    var pages = Math.max(1, Math.ceil(n / per));
    return pages < 2 ? '' : '<nav class="pager" aria-label="' + what + ' pages">' + Array.apply(null, Array(pages)).map(function (_, i) { return '<a href="#' + what.toLowerCase() + '" data-act="page" data-i="' + i + '"' + (i === cur ? ' aria-current="page"' : '') + '>' + (i + 1) + '</a>'; }).join('') + '</nav>';
  }
  /* untidy names, companies and phone numbers that the clean-up can fix */
  function untidy() {
    var out = [];
    contacts.filter(seen).forEach(function (x) {
      if (x.name === 'amit  MEHTA') { out.push({ who: x, label: 'Name', key: 'name', old: x.name, next: 'Amit Mehta' }); if (x.company === 'Mehta Textile') out.push({ who: x, label: 'Company', key: 'company', old: x.company, next: 'Mehta Textiles' }); }
      var n = digits(x.phone); if (x.phone && n.length === 10 && x.phone !== phone(x.phone)) out.push({ who: x, label: 'Phone', key: 'phone', old: x.phone, next: phone(x.phone) });
    });
    return out;
  }
  function drawContacts() {
    if (!ctRoot) return;
    var rows = shownContacts(), keep = d.activeElement && d.activeElement.id === 'ctq';
    var chips = [['All', 'All'], ['Buyer', 'Buyers'], ['Co-buyer', 'Co-buyers'], ['Broker', 'Brokers'], ['Bank and loan', 'Bank and loan']];
    var dirty = untidy().length, pages = Math.max(1, Math.ceil(rows.length / CPER)); if (CS.page >= pages) CS.page = 0;
    var part = rows.slice(CS.page * CPER, CS.page * CPER + CPER), total = contacts.filter(seen).length;
    ctRoot.innerHTML = (dirty && aiFeat('fields') ? '<div class="alert" data-ai="fields">' + ico('star') + '<div><b>AI found ' + dirty + (dirty === 1 ? ' detail that looks' : ' details that look') + ' untidy.</b> Review them before anything changes.<div class="row t-gap">' + btn('cleanup', 'Review clean-up') + '</div></div></div>' : '') +
      '<div class="card card--pad0"><div class="toolbar"><div class="input-wrap">' + ico('search') + '<input class="input" type="search" id="ctq" aria-label="Search contacts" placeholder="Search name, phone or company" value="' + esc(CS.q) + '"></div><div class="chips">' + chips.map(function (c) { return '<button type="button" class="chip" data-act="chip" data-i="' + c[0] + '" aria-pressed="' + (CS.chip === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div><div class="end">' + sel('consent', ['Any consent', 'Has consent', 'No consent'].concat(CHANNELS), CS.consent, 'Filter by consent') + '</div></div>' +
      (CS.sel.length ? '<div class="bulk"><b>' + CS.sel.length + ' selected</b>' + btn('merge', 'Merge two contacts', '', 'users', (CS.sel.length === 2 ? '' : ' disabled') + perm('delete')) + '<span class="xs">Select exactly two to merge.</span><div class="end">' + btn('clearsel', 'Clear') + '</div></div>' : '') +
      table(['', 'Person', 'Phone', 'Company', 'Type', 'Consent', ['Leads'], 'Last contact'], part.map(function (x) {
        var i = contacts.indexOf(x), on = consentText(x);
        return '<tr data-act="open" data-i="' + i + '"><td class="crm-sel"><label class="check"><input type="checkbox" name="pick" value="' + i + '" aria-label="Select ' + esc(x.name) + '"' + (CS.sel.indexOf(x) >= 0 ? ' checked' : '') + '></label></td><td><button type="button" class="crm-link" data-act="open" data-i="' + i + '">' + person(x.name, channelOnly(x) ? x.ids[0][0] + ' only, no phone or email' : x.email || x.job) + '</button></td><td>' + (x.phone ? esc(x.phone) : tag(x.ids[0] ? x.ids[0][0] + ' only' : 'No phone', 'violet')) + '</td><td>' + esc(x.company || 'Not set') + '</td><td>' + tag(x.type, CTYPE[x.type]) + '</td><td>' + tag(on, on === 'None' ? '' : 'green') + '</td><td class="num">' + x.leads + '</td><td>' + esc(x.last) + '</td></tr>';
      }), 'No contact matches. Clear the search or filters.') +
      '<div class="table-foot"><span>Showing ' + (rows.length ? CS.page * CPER + 1 : 0) + ' to ' + (CS.page * CPER + part.length) + ' of ' + rows.length + (rows.length === total ? ' sample contacts' : ' that match, out of ' + total) + '</span>' + pager(rows.length, CPER, CS.page, 'Contacts') + '</div></div>';
    U.enhance(ctRoot);
    if (keep) { var q = el('ctq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }
  function openContact(x) { curContact = x; drawContact(); location.hash = 'contact'; }
  function orgFor(name) {
    var t = String(name || '').toLowerCase().replace(/\b(ltd|limited|pvt|private|llp|inc)\b|[^a-z0-9]/g, ''); if (t.length < 3) return null;
    return orgs.filter(function (o) { var n = o.name.toLowerCase().replace(/[^a-z0-9]/g, ''); return n.indexOf(t) === 0 || t.indexOf(n) === 0; })[0] || null;
  }
  function contactBox(x, preset) {
    var v = x || C(Object.assign({ name: '' }, preset || {}));
    var dupAt = null;
    pop({ title: x ? 'Edit ' + x.name : 'New contact', wide: true, yes: x ? 'Save contact' : 'Add contact',
      body: '<div class="form-grid">' + F('Name', inp('name', v.name, 'Name'), '', true) + F('Phone', '<div class="input-group"><span class="addon">+91</span>' + inp('phone', digits(v.phone), 'Phone', ' type="tel" inputmode="tel"') + '</div>') + F('Email', inp('email', v.email, 'Email', ' type="email"')) +
        F('Type', sel('type', Object.keys(CTYPE), v.type, 'Type')) + F('Job', inp('job', v.job, 'Job')) + F('City', inp('city', v.city, 'City')) +
        '<div class="field wide"><span class="label">Company</span>' + inp('company', v.company, 'Company', ' placeholder="Type any company name"') + '<span class="help" id="co-help">' + (orgFor(v.company) ? 'Linked to ' + esc(orgFor(v.company).name) + '.' : 'A matching organisation is linked automatically.') + '</span></div>' +
        cfields.map(function (f, i) { return F(f[0], inp('cf' + i, v.custom[f[0]] || '', f[0], f[1] === 'Number' ? ' type="number"' : '')); }).join('') +
        '</div>' + (x ? '' : chk('consent', 'yes', false, 'This person agreed to calls and WhatsApp from us')),
      change: function (t) { if (t.name === 'company') { var o = orgFor(t.value); $('#co-help', popBox).textContent = o ? 'Linked to ' + o.name + '.' : t.value ? 'No organisation matches. It is kept as typed.' : 'A matching organisation is linked automatically.'; } },
      act: function (a) { if (a === 'seecontact' && dupAt) { popBox.close(); openContact(dupAt); } },
      ok: function () {
        var name = val('name'), p = digits(val('phone')), email = val('email').toLowerCase();
        if (!name) return popErr('Enter a name.');
        if (val('phone') && p.length !== 10) return popErr('Enter all 10 digits of the phone number.');
        if (email && !/^\S+@\S+\.\S+$/.test(email)) return popErr('Enter an email such as name@mail.com');
        if (!p && !email && !(x && x.ids.length)) return popErr('Enter a phone number or an email.');
        dupAt = contacts.filter(function (c) { return c !== x && ((p && digits(c.phone) === p) || (email && c.email.toLowerCase() === email)); })[0];
        if (dupAt) { $('#pop-err', popBox).innerHTML = '<div class="alert alert--red" role="alert">' + ico('alert') + '<div>' + esc(dupAt.name + ' already uses this ' + (p && digits(dupAt.phone) === p ? 'phone number' : 'email') + '. Each can belong to one contact only.') + '<div class="row t-gap">' + btn('seecontact', 'Open ' + dupAt.name) + '</div></div></div>'; return false; }
        var o = orgFor(val('company'));
        var data = { name: name, phone: p ? phone(p) : '', email: email, type: val('type'), job: val('job'), city: val('city'), company: o ? o.name : val('company'), linked: !!o };
        var t = x || C(data); Object.assign(t, data);
        cfields.forEach(function (f, i) { t.custom[f[0]] = val('cf' + i); });
        if (!x) { if (val('consent')) Object.assign(t.consent, yes(['WhatsApp', 'Call'], 'Told Ravi, 13 December')); t.by = me(); contacts.unshift(t); }
        if (o && o.people.indexOf(t) < 0) o.people.push(t);
        drawContacts(); drawContact(); drawOrgs(); drawOrg(); say(x ? 'Contact saved.' : name + ' added.' + (o ? ' Linked automatically to ' + o.name + '.' : ''));
      } });
  }
  function mergeBox(a, b) {
    var F2 = [['name', 'Name'], ['phone', 'Phone'], ['email', 'Email'], ['company', 'Company'], ['type', 'Type']];
    pop({ title: 'Merge two contacts', wide: true, yes: 'Merge contacts', body: '<p class="muted">Choose the value to keep. Notes, files, consent records and history from both are kept.</p>' +
      F2.map(function (f) { return '<div class="field"><span class="label">' + f[1] + '</span><div class="row row--lg">' + radio('m-' + f[0], 'a', !!a[f[0]] || !b[f[0]], a[f[0]] || 'None') + radio('m-' + f[0], 'b', !a[f[0]] && !!b[f[0]], b[f[0]] || 'None') + '</div></div>'; }).join(''),
      ok: function () {
        F2.forEach(function (f) { if (val('m-' + f[0]) === 'b') a[f[0]] = b[f[0]]; });
        a.notes = a.notes.concat(b.notes); a.files = a.files.concat(b.files); a.ids = a.ids.concat(b.ids); a.leads += b.leads;
        CHANNELS.forEach(function (c) { if (!a.consent[c].on && b.consent[c].on) a.consent[c] = b.consent[c]; });
        a.notes.unshift(['Ravi Kumar', 'Just now', 'Merged with ' + b.name + '. History from both is kept.']);
        contacts.splice(contacts.indexOf(b), 1); CS.sel = []; drawContacts(); drawContact(); say('Contacts merged.');
      } });
  }
  function cleanupBox() {
    var items = untidy(); if (!items.length) return;
    var draw = function () { return table(['Contact', 'Field', 'Now', 'Suggested', ''], items.map(function (it, i) { return '<tr><td>' + esc(it.who.name) + '</td><td>' + it.label + '</td><td>' + esc(it.old) + '</td><td><b>' + esc(it.next) + '</b></td><td>' + (it.done ? tag(it.done, it.done === 'Accepted' ? 'green' : '') : '<div class="row">' + btn('cacc', 'Accept', '', '', ' data-i="' + i + '"') + btn('cskip', 'Skip', 'btn--ghost', '', ' data-i="' + i + '"') + '</div>') + '</td></tr>'; })); };
    pop({ title: 'AI clean-up', wide: true, body: '<p class="muted">Each change waits for you. Nothing is changed on its own.</p><div id="clean-list">' + draw() + '</div>',
      act: function (a, i) {
        var it = items[+i]; if (!it) return;
        if (a === 'cacc') { it.who[it.key] = it.next; it.done = 'Accepted'; } else if (a === 'cskip') it.done = 'Skipped';
        $('#clean-list', popBox).innerHTML = draw(); drawContacts(); drawContact();
      } });
  }
  if (ctRoot) bind(ctRoot, function (act, i, t, e) {
    if (act === 'open') { if (e.target.closest('.crm-sel')) return; openContact(contacts[+i]); }
    else if (act === 'chip') { CS.chip = i; CS.page = 0; drawContacts(); }
    else if (act === 'page') { e.preventDefault(); CS.page = +i; drawContacts(); }
    else if (act === 'merge') mergeBox(CS.sel[0], CS.sel[1]);
    else if (act === 'clearsel') { CS.sel = []; drawContacts(); }
    else if (act === 'cleanup') cleanupBox();
  }, function (t) {
    if (t.name === 'pick') { var x = contacts[+t.value]; if (t.checked) CS.sel.push(x); else CS.sel.splice(CS.sel.indexOf(x), 1); drawContacts(); }
    else if (t.name === 'consent') { CS.consent = t.value; CS.page = 0; setTimeout(drawContacts, 0); }
  }, function (t) { if (t.id === 'ctq') { CS.q = t.value; CS.page = 0; drawContacts(); } });
  on('ct-new', function () { contactBox(null); });
  var CT_COLS = [['Name', function (x) { return x.name; }, 1], ['Phone', function (x) { return x.phone; }, 1], ['Email', function (x) { return x.email; }, 1], ['Company', function (x) { return x.company; }, 1], ['Type', function (x) { return x.type; }, 1], ['City', function (x) { return x.city; }, 0], ['Consent', consentText, 1], ['Last contact', function (x) { return x.last; }, 0]];
  on('ct-export', function () {
    var cols = CT_COLS.concat(cfields.map(function (f) { return [f[0], function (x) { return x.custom[f[0]] || ''; }, 0]; }));
    var shown = shownContacts(), all = contacts.filter(seen), sel2 = CS.sel.slice();
    pop({ title: 'Export contacts', yes: 'Download CSV',
      body: '<div class="field"><span class="label">Which contacts</span><div class="stack gap-sm">' + radio('which', 'shown', !sel2.length, 'The ' + shown.length + ' that match your search and filters') + (sel2.length ? radio('which', 'sel', true, 'The ' + sel2.length + ' you selected') : '') + radio('which', 'all', false, 'All ' + all.length + ' contacts') + '</div></div>' +
        '<div class="field"><span class="label">Columns</span><div class="grid-2">' + cols.map(function (c, i) { return chk('col', String(i), !!c[2], c[0]); }).join('') + '</div></div><p class="note">Every export is written to the audit log with your name.</p>',
      ok: function () {
        var use = checked('col').map(function (i) { return cols[+i]; }); if (!use.length) return popErr('Tick at least one column.');
        var w = val('which'), rows = w === 'sel' ? sel2 : w === 'all' ? all : shown; if (!rows.length) return popErr('No contacts to export. Change your filters.');
        download('velbee-contacts.csv', csv([use.map(function (c) { return c[0]; })].concat(rows.map(function (x) { return use.map(function (c) { return c[1](x); }); }))));
        say(rows.length + ' contacts exported to velbee-contacts.csv.');
      } });
  });
  on('ct-fields', function () {
    var editing2 = -1;
    var draw = function () { return '<ul class="rows">' + cfields.map(function (f, i) { return i === editing2
      ? '<li><div class="grow">' + inp('rename', f[0], 'New name for ' + f[0]) + '</div>' + btn('savecf', 'Save name', '', '', ' data-i="' + i + '"') + btn('cancelcf', 'Cancel', 'btn--ghost') + '</li>'
      : '<li><div class="grow"><b>' + esc(f[0]) + '</b><span>' + f[1] + '</span></div>' + ib('rencf', i, 'edit', 'Rename field ' + f[0]) + ib('delcf', i, 'trash', 'Delete field ' + f[0], perm('delete')) + '</li>'; }).join('') + '</ul>' + (cfields.length ? '' : '<p class="muted">No extra fields yet.</p>'); };
    var redraw = function () { $('#cf-list', popBox).innerHTML = draw(); };
    var rename = function (i) {
      var n = val('rename'), old = cfields[i][0];
      if (!n) return popErr('Enter a name for the field.');
      if (cfields.some(function (f, k) { return k !== i && f[0].toLowerCase() === n.toLowerCase(); })) return popErr('A field has this name. Choose another.');
      cfields[i][0] = n; contacts.forEach(function (c) { if (n !== old && old in c.custom) { c.custom[n] = c.custom[old]; delete c.custom[old]; } });
      editing2 = -1; redraw(); $('#pop-err', popBox).innerHTML = ''; drawContact(); say('Field renamed. What was filled in is kept.'); return false;
    };
    pop({ title: 'Contact fields', yes: 'Add field', body: '<div id="cf-list">' + draw() + '</div><div class="form-grid">' + F('New field name', inp('fname', '', 'New field name', ' placeholder="For example: Birthday month"')) + F('Type', sel('ftype', ['Short text', 'Number', 'Yes or no'], 'Short text', 'Type')) + '</div>',
      act: function (a, i) {
        if (a === 'delcf') { cfields.splice(+i, 1); editing2 = -1; redraw(); drawContact(); say('Field deleted.'); }
        else if (a === 'rencf') { editing2 = +i; redraw(); var r = $('[name="rename"]', popBox); r.focus(); r.select(); }
        else if (a === 'cancelcf') { editing2 = -1; redraw(); }
        else if (a === 'savecf') rename(+i);
      },
      ok: function () { if (editing2 >= 0) { rename(editing2); return false; } var n = val('fname'); if (!n) return popErr('Enter a name for the field.'); if (cfields.some(function (f) { return f[0].toLowerCase() === n.toLowerCase(); })) return popErr('A field has this name. Choose another.'); cfields.push([n, val('ftype')]); drawContact(); say('Field added to contacts.'); } });
  });

  var coRoot = el('contact-root'), coSum = false;
  function drawContact() {
    var x = curContact; if (!coRoot || !x) return;
    var view = el('v-contact'), locked = !seen(x); if (view) view.classList.toggle('crm-locked', locked);
    $$('[data-ct-name]').forEach(function (e) { e.textContent = locked ? 'Contact' : x.name; });
    if (locked) { coRoot.innerHTML = card('', '<div class="state">' + ico('shield') + '<b>This contact is with another person</b><p>As a sales agent you see only the contacts of your own leads.</p><a class="btn btn--primary" href="#contacts">Open contacts</a></div>'); return; }
    var lead = leadOf(x);
    var ids = (x.phone ? [['Phone', x.phone]] : []).concat(x.email ? [['Email', x.email]] : []).concat(x.ids);
    var left = card('', person(x.name, [x.job, x.company].filter(Boolean).join(', ') || (channelOnly(x) ? 'Known only on ' + x.ids[0][0] : 'Contact')) +
      '<div class="row">' + tag(x.type, CTYPE[x.type]) + (channelOnly(x) ? tag(x.ids[0][0] + ' only', 'violet') : '') + (x.linked ? tag('Linked automatically', 'blue') : '') + '</div>' +
      '<dl class="facts crm-break"><dt>City</dt><dd>' + esc(x.city || 'Not set') + '</dd><dt>Company</dt><dd>' + (x.company ? (orgFor(x.company) ? '<button type="button" class="crm-link link" data-act="org">' + esc(x.company) + '</button>' : esc(x.company)) : 'Not set') + '</dd>' + cfields.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(x.custom[f[0]] || 'Not set') + '</dd>'; }).join('') + '</dl>') +
      card('How to reach them', '<ul class="rows crm-wrap">' + ids.map(function (i) { return '<li><div class="grow"><b>' + esc(i[1]) + '</b><span>' + i[0] + '</span></div></li>'; }).join('') + '</ul>') +
      card('Consent', '<ul class="rows crm-wrap">' + CHANNELS.map(function (c) { var k = x.consent[c]; return '<li><div class="grow"><b>' + c + '</b><span>' + esc(k.how) + '</span></div>' + tag(k.on ? 'Given' : k.how === 'Not asked' ? 'Not asked' : 'Withdrawn', k.on ? 'green' : '') + btn('consent', k.on ? 'Withdraw' : 'Record', '', '', ' data-i="' + c + '" aria-label="' + (k.on ? 'Withdraw ' : 'Record ') + c + ' consent"') + '</li>'; }).join('') + '</ul><a class="link" href="#privacy">Open consent records</a>');
    var mid = card('Linked leads and deals', lead ? '<ul class="rows"><li>' + avatar(lead.name) + '<div class="grow"><b>' + esc(lead.name) + '</b><span>' + esc(lead.project + ', owner ' + lead.owner) + '</span></div>' + tag(lead.stage, TONE[lead.stage]) + btn('openlead', 'Open', '', '', ' data-i="' + esc(lead.name) + '"') + '</li></ul>' : '<p class="muted">No lead is linked.</p><div class="row">' + btn('mklead', 'Create a lead', '', 'plus') + '</div>') +
      card('Notes', '<p class="note">Notes are added, never edited or removed.</p><div class="field"><textarea class="textarea" name="note" rows="2" aria-label="New note" placeholder="Only your team can see notes"></textarea></div><div class="row">' + btn('addnote', 'Add note', 'btn--primary') + '</div>' + (x.notes.length ? x.notes.map(function (n) { return '<div class="stack">' + person(n[0], n[1]) + '<p>' + esc(n[2]) + '</p></div>'; }).join('') : '<p class="muted">No notes yet.</p>')) +
      card('Files', (x.files.length ? '<ul class="rows">' + x.files.map(function (f, i) { return '<li><span class="tile">' + ico('file') + '</span><div class="grow"><b>' + esc(f.name) + '</b><span>' + esc(f.size) + '</span></div>' + tag(SCAN[f.scan][0], SCAN[f.scan][1]) + ib('delcfile', i, 'trash', 'Delete ' + f.name, perm('delete')) + '</li>'; }).join('') + '</ul>' : '<p class="muted">No files yet.</p>') + '<div id="co-file-err"></div><div class="row">' + btn('upload', 'Add a file', '', 'upload') + '<span class="note">Up to 9 MB, scanned before opening.</span></div><input type="file" name="cofile" hidden>');
    var right = card('History summary', !aiFeat('summary') ? aiOff() : coSum ? '<p data-ai="summary">' + esc(x.name + ' is a ' + x.type.toLowerCase() + (x.company ? ' from ' + x.company : '') + '. Last contact: ' + x.last + '. ' + x.leads + ' linked leads. Consent: ' + consentText(x) + '.') + '</p><p class="note">Made by AI from this contact’s history. Check before you rely on it.</p>' : '<p class="muted">A short summary of everything on this contact.</p><div class="row">' + btn('sum', 'Summarise', '', 'star') + '</div>') + ticketsCard(x.name) +
      '<div class="card stack gap-md"' + perm('delete') + '><div class="row">' + btn('delco', 'Delete contact', 'btn--danger', 'trash') + '</div></div>';
    coRoot.innerHTML = '<div class="split split--3"><div class="stack gap-md">' + left + '</div><div class="stack gap-md">' + mid + '</div><div class="stack gap-md">' + right + '</div></div>';
  }
  if (coRoot) bind(coRoot, function (act, i) {
    var x = curContact;
    if (act === 'consent') {
      var k = x.consent[i];
      if (k.on) pop({ title: 'Withdraw ' + i + ' consent?', yes: 'Withdraw consent', body: '<p>' + esc(x.name + ' will get no more ' + i + ' messages or calls of this kind.') + '</p>' + F('How did they tell you?', sel('how', ['Told us on a call', 'Replied STOP', 'Asked by email', 'Told us in person'], 'Told us on a call', 'How they told you')),
        ok: function () { x.consent[i] = { on: false, how: val('how') + ', 13 December' }; drawContact(); drawContacts(); say('Consent withdrawn and recorded.'); } });
      else pop({ title: 'Record ' + i + ' consent', yes: 'Record consent', body: F('How did they agree?', sel('how', ['Told us on a call', 'Signed at the site office', 'Ticked a box on our form', 'Sent us a message first'], 'Told us on a call', 'How they agreed')),
        ok: function () { x.consent[i] = { on: true, how: val('how') + ', 13 December' }; drawContact(); drawContacts(); say('Consent recorded.'); } });
    }
    else if (act === 'addnote') { var v = $('[name="note"]', coRoot).value.trim(); if (!v) { say('Type the note first.'); $('[name="note"]', coRoot).focus(); return; } x.notes.unshift(['Ravi Kumar', 'Just now', v]); drawContact(); say('Note added.'); }
    else if (act === 'upload') $('[name="cofile"]', coRoot).click();
    else if (act === 'delcfile') U.ask('Delete ' + x.files[+i].name + '?', 'It goes to the recycle bin for ' + retain + ' days.', 'Delete file', function () { var f = x.files.splice(+i, 1)[0]; recycle.unshift({ kind: 'File', name: f.name, by: 'Ravi Kumar', when: 'Just now', left: +retain }); drawContact(); drawRecycle(); say('File deleted.'); });
    else if (act === 'sum') { coSum = true; drawContact(); }
    else if (act === 'ticket') openTicket(x.name, i);
    else if (act === 'openlead') openLead(i);
    else if (act === 'mklead') { openLeadForm(null); put('name', x.name); put('phone', digits(x.phone)); put('email', x.email); }
    else if (act === 'org') { curOrg = orgFor(x.company); drawOrg(); location.hash = 'org'; }
    else if (act === 'delco') U.ask('Delete ' + x.name + '?', 'The contact goes to the recycle bin for ' + retain + ' days. Linked leads stay.', 'Delete contact', function () { contacts.splice(contacts.indexOf(x), 1); recycle.unshift({ kind: 'Contact', name: x.name, by: 'Ravi Kumar', when: 'Just now', left: +retain, contact: x }); curContact = contacts[0]; drawContacts(); drawRecycle(); drawContact(); location.hash = 'contacts'; say('Contact moved to the recycle bin.'); });
  }, function (t) {
    if (t.name !== 'cofile') return;
    var f = t.files[0]; if (!f) return;
    var badFile = window.vbBadFile(f, 'pdf|jpe?g|png|webp|heic|docx?|xlsx?|txt', 9, 'a PDF, photo or document');
    if (badFile) { $('#co-file-err', coRoot).innerHTML = U.error(badFile); t.value = ''; return; }
    var x = curContact, file = { name: f.name, size: Math.max(1, Math.round(f.size / 1024)) + ' KB', scan: 'pending' }; x.files.unshift(file); drawContact(); setTimeout(function () { file.scan = 'ok'; drawContact(); }, 2500);
  });
  on('ct-edit', function () { contactBox(curContact); });
  on('ct-call', function () { if (!curContact.phone) return say(curContact.name + ' has no phone number. Message them on ' + curContact.ids[0][0] + '.'); noLine(curContact.name, curContact.phone); });

  /* ================= organisations ================= */
  var ORGT = { 'Employer': 'blue', 'Broker firm': 'teal', 'Bank': 'amber' };
  function O(name, type, industry, office, website, city, deals, booked, note) { return { name: name, type: type, industry: industry, office: office, website: website, city: city || 'Hyderabad', deals: deals || 0, booked: booked || 0, note: note || [], people: [] }; }
  var orgs = [
    O('Infotech Systems', 'Employer', 'IT services', 'HITEC City', 'infotech.example', 'Hyderabad', 5, 2, [['Ravi Kumar', '4 December', 'Their HR team shares our brochure on the staff board. A group visit for staff is planned for January.']]),
    O('PropNest Advisors', 'Broker firm', 'Real estate broking', 'Kondapur', 'propnest.example', 'Hyderabad', 7, 1),
    O('HDFC Bank, Gachibowli', 'Bank', 'Banking', 'Gachibowli', 'bank.example', 'Hyderabad', 6, 3),
    O('Hyderabad Realty Hub', 'Broker firm', 'Real estate broking', 'Madhapur', 'realtyhub.example', 'Hyderabad', 9, 2),
    O('Mehta Textiles', 'Employer', 'Textiles', 'Secunderabad', '', 'Secunderabad', 1, 0),
    O('Deccan Motors', 'Employer', 'Automobile dealer', 'Kukatpally', 'deccanmotors.example', 'Hyderabad', 2, 0),
    O('SBI, Kondapur', 'Bank', 'Banking', 'Kondapur', 'bank2.example', 'Hyderabad', 3, 1),
    O('Reddy Exports', 'Employer', 'Exports', 'Banjara Hills', 'reddyexports.example', 'Hyderabad', 1, 0),
    O('Urban Roots', 'Broker firm', 'Real estate broking', 'Narsingi', 'urbanroots.example', 'Hyderabad', 4, 0),
    O('Kondapur Homes', 'Broker firm', 'Real estate broking', 'Kondapur', 'kondapurhomes.example', 'Hyderabad', 3, 0)
  ];
  contacts.forEach(function (c) { var o = orgFor(c.company); if (o) o.people.push(c); });
  var OS = { q: '', type: 'All types', page: 0 }, OPER = 8, curOrg = orgs[0];
  var orgRoot = el('orgs-root'), oneRoot = el('org-root');
  function drawOrgs() {
    if (!orgRoot) return;
    var rows = orgs.filter(function (o) { return (OS.type === 'All types' || o.type === OS.type) && (o.name + ' ' + o.industry + ' ' + o.city).toLowerCase().indexOf(OS.q.toLowerCase()) >= 0; });
    var keep = d.activeElement && d.activeElement.id === 'ogq';
    if (OS.page >= Math.max(1, Math.ceil(rows.length / OPER))) OS.page = 0;
    var part = rows.slice(OS.page * OPER, OS.page * OPER + OPER);
    orgRoot.innerHTML = '<div class="card card--pad0"><div class="toolbar"><div class="input-wrap">' + ico('search') + '<input class="input" type="search" id="ogq" aria-label="Search organisations" placeholder="Search organisations" value="' + esc(OS.q) + '"></div>' + sel('type', ['All types'].concat(Object.keys(ORGT)), OS.type, 'Type') + '</div>' +
      table(['Organisation', 'Type', 'City', ['People'], ['Open deals'], ['Booked']], part.map(function (o) {
        var i = orgs.indexOf(o);
        return '<tr data-act="open" data-i="' + i + '"><td><button type="button" class="crm-link" data-act="open" data-i="' + i + '"><div class="person"><span class="tile">' + ico(o.type === 'Bank' ? 'rupee' : 'briefcase') + '</span><div><b>' + esc(o.name) + '</b><span>' + esc([o.industry, o.office].filter(Boolean).join(', ')) + '</span></div></div></button></td><td>' + tag(o.type, ORGT[o.type]) + '</td><td>' + esc(o.city) + '</td><td class="num">' + o.people.length + '</td><td class="num">' + o.deals + '</td><td class="num">' + o.booked + '</td></tr>';
      }), 'No organisation matches.') + '<div class="table-foot"><span>Showing ' + (rows.length ? OS.page * OPER + 1 : 0) + ' to ' + (OS.page * OPER + part.length) + ' of ' + rows.length + (rows.length === orgs.length ? ' sample organisations' : ' that match, out of ' + orgs.length) + '</span>' + pager(rows.length, OPER, OS.page, 'Orgs') + '</div></div>';
    U.enhance(orgRoot);
    if (keep) { var q = el('ogq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }
  function drawOrg() {
    var o = curOrg; if (!oneRoot || !o) return;
    $$('[data-org-name]').forEach(function (e) { e.textContent = o.name; });
    var people = card('People', table(['Person', 'Job', 'Lead stage', 'Phone'], o.people.map(function (p) {
      var l = byName(p.name), i = contacts.indexOf(p);
      return '<tr data-act="person" data-i="' + i + '"><td><button type="button" class="crm-link" data-act="person" data-i="' + i + '">' + person(p.name, p.type) + '</button></td><td>' + esc(p.job || 'Not set') + '</td><td>' + (l ? tag(l.stage, TONE[l.stage]) : '<span class="muted xs">No lead</span>') + '</td><td>' + esc(p.phone || 'Not set') + '</td></tr>';
    }), 'Nobody is linked yet. Add a person, or type this company name on a contact.'));
    var notes = card('Notes', '<div class="field"><textarea class="textarea" name="note" rows="2" aria-label="New note" placeholder="Only your team can see notes"></textarea></div><div class="row">' + btn('addnote', 'Add note', 'btn--primary') + '</div>' + o.note.map(function (n) { return '<div class="stack">' + person(n[0], n[1]) + '<p>' + esc(n[2]) + '</p></div>'; }).join(''));
    oneRoot.innerHTML = '<div class="split"><div class="stack gap-md">' + people + notes + '</div><div class="stack gap-md">' + card('', '<div class="row">' + tag(o.type, ORGT[o.type]) + '</div><dl class="facts crm-break"><dt>Industry</dt><dd>' + esc(o.industry || 'Not set') + '</dd><dt>City</dt><dd>' + esc(o.city || 'Not set') + '</dd><dt>Office</dt><dd>' + esc(o.office || 'Not set') + '</dd><dt>Website</dt><dd>' + esc(o.website || 'Not set') + '</dd><dt>People</dt><dd>' + o.people.length + '</dd><dt>Open deals</dt><dd>' + o.deals + '</dd><dt>Booked</dt><dd>' + o.booked + ' units</dd></dl>') +
      (o.type === 'Employer' ? '<div class="card card--lime stack"><b>Idea</b><p>Several buyers from one office. A group site visit could move them forward.</p><a class="btn" href="#visits">' + ico('calendar') + 'Plan a visit</a></div>' : '') + '</div></div>';
  }
  function orgBox(o) {
    var v = o || O('', 'Employer', '', '', '', 'Hyderabad');
    pop({ title: o ? 'Edit ' + o.name : 'New organisation', wide: true, yes: o ? 'Save organisation' : 'Add organisation',
      body: '<div class="form-grid">' + F('Name', inp('name', v.name, 'Name'), '', true) + F('Type', sel('type', Object.keys(ORGT), v.type, 'Type')) + F('City', inp('city', v.city, 'City')) + F('Industry', inp('industry', v.industry, 'Industry')) + F('Office', inp('office', v.office, 'Office')) + F('Website', inp('website', v.website, 'Website', ' placeholder="company.example"'), '', true) + '</div>',
      ok: function () {
        var name = val('name'); if (!name) return popErr('Enter the organisation name.');
        if (orgs.some(function (q) { return q !== o && q.name.toLowerCase() === name.toLowerCase(); })) return popErr('An organisation has this name. Open it instead.');
        var t = o || O(name), old = t.name;
        Object.assign(t, { name: name, type: val('type'), city: val('city'), industry: val('industry'), office: val('office'), website: val('website') });
        if (!o) orgs.unshift(t);
        contacts.forEach(function (c) { if (o && c.company === old) c.company = name; else if (!o && orgFor(c.company) === t) { c.linked = true; t.people.push(c); } });
        curOrg = t; drawOrgs(); drawOrg(); drawContacts(); drawContact(); say(o ? 'Organisation saved.' : name + ' added.' + (t.people.length ? ' ' + t.people.length + ' contacts linked automatically.' : ''));
        if (!o) location.hash = 'org';
      } });
  }
  if (orgRoot) bind(orgRoot, function (act, i, t, e) { if (act === 'open') { curOrg = orgs[+i]; drawOrg(); location.hash = 'org'; } else if (act === 'page') { e.preventDefault(); OS.page = +i; drawOrgs(); } },
    function (t) { if (t.name === 'type') { OS.type = t.value; OS.page = 0; setTimeout(drawOrgs, 0); } },
    function (t) { if (t.id === 'ogq') { OS.q = t.value; OS.page = 0; drawOrgs(); } });
  if (oneRoot) bind(oneRoot, function (act, i) {
    if (act === 'person') openContact(contacts[+i]);
    else if (act === 'addnote') { var v = $('[name="note"]', oneRoot).value.trim(); if (!v) { say('Type the note first.'); return; } curOrg.note.unshift(['Ravi Kumar', 'Just now', v]); drawOrg(); say('Note added.'); }
  });
  on('org-new', function () { orgBox(null); });
  on('org-edit', function () { orgBox(curOrg); });
  on('org-person', function () { contactBox(null, { company: curOrg.name }); });

  /* ================= import: portal file and skipped rows ================= */
  var portalRoot = el('portal-root'), PS = { portal: '99acres', step: 1, file: '' }, pastSkips = {};
  var PORTAL_ROWS = [
    ['99A-771203', 'Ritu Anand', '98480 22110', 'New lead', '', 'Skyline 3BHK Gachibowli'], ['99A-771204', 'Karan Malhotra', '99120 33881', 'New lead', '', 'Green Meadow Villas'], ['99A-771209', 'Priya Sharma', '98480 12345', 'Repeat touch', 'Open lead with this phone. Counted as another enquiry.', 'Skyline Towers'],
    ['99A-771210', 'Meera Rao', '90000 71100', 'Repeat touch', 'Open lead with this phone. Counted as another enquiry.', 'Skyline Towers'], ['99A-771203', 'Ritu Anand', '98480 22110', 'Skipped', 'Same portal enquiry id as row 2.', 'Skyline 3BHK Gachibowli'], ['99A-770118', 'Arjun Reddy', '99890 44120', 'Skipped', 'This portal enquiry id was imported on 2 December.', 'Skyline Towers'],
    ['99A-771215', 'Sameer', '98765', 'Skipped', 'Phone has 5 digits. It needs 10.', 'Lake View Narsingi'], ['99A-771216', 'Nisha Pillai', '90520 44019', 'New lead', '', 'Lake View Narsingi']
  ];
  var GUESS = { 'Skyline 3BHK Gachibowli': 'Skyline Towers', 'Green Meadow Villas': 'Green Meadows', 'Lake View Narsingi': 'Lake Vista' };
  function portalNames() { var out = []; PORTAL_ROWS.forEach(function (r) { if (PROJECTS.indexOf(r[5]) < 0 && out.indexOf(r[5]) < 0) out.push(r[5]); }); return out; }
  function projectFor(raw) { if (PROJECTS.indexOf(raw) >= 0) return raw; var m = (PS.map || {})[raw]; if (m !== undefined) return m; return aiFeat('fields') && !(PS.no || {})[raw] ? GUESS[raw] : ''; }
  function skipFile(name, rows) { download('skipped-rows-' + name.replace(/\.\w+$/, '') + '.csv', csv([['Row', 'Name', 'Phone', 'Why it was left out']].concat(rows))); say(rows.length + ' skipped rows saved.'); }
  function skippedBox(name, rows) {
    pop({ title: 'Skipped rows in ' + name, wide: true, body: (rows.length ? table(['Row', 'Name', 'Phone', 'Why'], rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td class="is-long">' + esc(r[3]) + '</td></tr>'; })) + '<div class="row">' + btn('dlskip', 'Download these rows', '', 'download') + '</div>' : '<p>No rows were left out.</p>'), act: function (a) { if (a === 'dlskip') skipFile(name, rows); } });
  }
  function counts() { var c = { 'New lead': 0, 'Repeat touch': 0, 'Skipped': 0 }; PORTAL_ROWS.forEach(function (r) { c[r[3]]++; }); return c; }
  function portalSkips() { return PORTAL_ROWS.map(function (r, i) { return [i + 2, r[1], r[2], r[4], r[3]]; }).filter(function (r) { return r[4] === 'Skipped'; }).map(function (r) { return r.slice(0, 4); }); }
  function drawPortal() {
    if (!portalRoot) return;
    var c = counts(), fig = function (l, n) { return '<div class="stack"><span class="muted">' + l + '</span><b class="t-h1">' + n + '</b></div>'; };
    var body;
    if (PS.step === 1) body = '<p class="muted">Download the enquiry file from the portal yourself, then add it here. VelBEE never asks for your portal password.</p><div class="form-grid">' + F('Portal', sel('portal', ['99acres', 'MagicBricks', 'Housing', 'NoBroker'], PS.portal, 'Portal')) + F('Give new leads to', sel('owner', ['Follow lead rules'].concat(PEOPLE), 'Follow lead rules', 'Give new leads to')) + '</div>' +
      '<div class="drop">' + ico('upload') + '<span><b>Add the ' + esc(PS.portal) + ' file</b></span><span class="xs">CSV or Excel, up to 10 MB. The portal enquiry id is used to stop the same enquiry coming in twice.</span><div class="row">' + btn('choose', 'Choose a file') + btn('sample', 'Use a sample file', 'btn--ghost') + '</div><input type="file" name="pfile" accept=".csv,.xls,.xlsx" hidden></div><div id="portal-err"></div>';
    else if (PS.step === 2) body = '<p><b>' + esc(PS.file) + '</b>, ' + PORTAL_ROWS.length + ' rows from ' + esc(PS.portal) + '.</p><div class="grid-3">' + fig('New leads', c['New lead']) + fig('Repeat touches on open leads', c['Repeat touch']) + fig('Left out', c.Skipped) + '</div>' +
      '<div class="stack crm-well"><b>Match the project names</b><p class="note">The portal writes project names its own way. Choose which of your projects each one means.</p>' + portalNames().map(function (raw, i) {
        var guess = GUESS[raw], tagged = aiFeat('fields') && !(PS.no || {})[raw] && (PS.map || {})[raw] === undefined;
        return '<div class="crm-map"><span><b>' + esc(raw) + '</b>' + (tagged ? '<span class="xs muted" data-ai="fields">Suggested by AI</span>' : '') + '</span>' + sel('map-' + i, [['', 'Leave project empty']].concat(PROJECTS.map(function (p) { return [p, p]; })), projectFor(raw), 'Project for ' + raw) + (tagged ? btn('mapok', 'Accept', '', '', ' data-i="' + i + '" data-ai="fields" aria-label="Accept ' + esc(guess) + ' for ' + esc(raw) + '"') + btn('mapno', 'Reject', 'btn--ghost', '', ' data-i="' + i + '" data-ai="fields" aria-label="Reject ' + esc(guess) + ' for ' + esc(raw) + '"') : (PS.map || {})[raw] ? tag('Matched', 'green') : '') + '</div>';
      }).join('') + '</div>' +
      table(['Portal enquiry id', 'Name', 'Phone', 'Project in file', 'Your project', 'What happens', 'Why'], PORTAL_ROWS.map(function (r) { var to = projectFor(r[5]); return '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[5]) + '</td><td>' + (to ? esc(to) : '<span class="muted">Empty</span>') + '</td><td>' + tag(r[3], r[3] === 'New lead' ? 'green' : r[3] === 'Skipped' ? 'red' : 'amber') + '</td><td class="is-long">' + esc(r[4]) + '</td></tr>'; })) +
      '<div class="row row--end">' + btn('back', 'Back') + btn('run', 'Import ' + (c['New lead'] + c['Repeat touch']) + ' rows', 'btn--primary') + '</div>';
    else body = '<div class="state">' + ico('check') + '<b>' + c['New lead'] + ' leads added, ' + c['Repeat touch'] + ' repeat touches</b><p>' + c.Skipped + ' rows were left out. Repeat enquiries show in the history of each lead.</p><p class="xs">Prototype: nothing is really added.</p><div class="row"><a class="btn btn--primary" href="#leads">See leads</a>' + btn('dl', 'Download skipped rows', '', 'download') + btn('again', 'Import another file', 'btn--ghost') + '</div></div>';
    portalRoot.innerHTML = body; U.enhance(portalRoot);
  }
  if (portalRoot) bind(portalRoot, function (act, i) {
    if (act === 'choose') $('[name="pfile"]', portalRoot).click();
    else if (act === 'sample') { PS.file = PS.portal.toLowerCase() + '-enquiries-december.csv'; PS.step = 2; drawPortal(); }
    else if (act === 'back') { PS.step = 1; drawPortal(); }
    else if (act === 'mapok' || act === 'mapno') { var raw = portalNames()[+i]; PS.map = PS.map || {}; PS.no = PS.no || {}; if (act === 'mapok') PS.map[raw] = GUESS[raw]; else { PS.no[raw] = true; PS.map[raw] = ''; } drawPortal(); say(act === 'mapok' ? 'Matched.' : 'Choose the project yourself, or leave it empty.'); }
    else if (act === 'again') { PS.step = 1; drawPortal(); }
    else if (act === 'dl') skipFile(PS.file, portalSkips());
    else if (act === 'run') {
      PS.step = 3; drawPortal(); var c = counts(); pastSkips[PS.file] = portalSkips();
      var tr = d.createElement('tr'); tr.innerHTML = '<td>' + esc(PS.file) + '</td><td>Ravi Kumar</td><td>Today</td><td class="num">' + c['New lead'] + '</td><td class="num">' + c.Skipped + '</td><td>' + tag('Finished', 'green') + '</td>';
      el('import-past').prepend(tr); say('Import finished.');
    }
  }, function (t) {
    if (/^map-/.test(t.name)) { PS.map = PS.map || {}; PS.map[portalNames()[+t.name.slice(4)]] = t.value; setTimeout(drawPortal, 0); return; }
    if (t.name === 'portal') { PS.portal = t.value; setTimeout(drawPortal, 0); }
    else if (t.name === 'pfile') { var f = t.files[0]; if (!f) return; var badFile = window.vbBadFile(f, 'csv|xlsx?', 10, 'a CSV or Excel'); if (badFile) { $('#portal-err', portalRoot).innerHTML = U.error(badFile); t.value = ''; return; } PS.file = f.name; PS.step = 2; drawPortal(); say('Prototype: the sample rows are shown, not your file.'); }
  });
  var past = el('import-past');
  if (past) {
    var WHY = ['Phone has 9 digits. It needs 10.', 'The name is empty.', 'Same phone as an open lead.', 'The email is not complete.'];
    var openSkips = function (tr) {
      var name = tr.cells[0].textContent, n = +tr.cells[4].textContent || 0;
      var rows = pastSkips[name] || Array.apply(null, Array(n)).map(function (_, i) { return [i * 7 + 3, ['Anita Desai', 'Rohit Gupta', 'No name', 'Kavya Nair'][i % 4], '98' + (480100 + i * 37), WHY[i % 4]]; });
      skippedBox(name, rows);
    };
    var mark = function () { $$('tr', past).forEach(function (tr) { var c = tr.cells[4]; if (!c || $('button', c)) return; var n = c.textContent.trim(); if (+n > 0) c.innerHTML = '<button type="button" class="crm-link link" aria-label="See ' + n + ' skipped rows">' + n + '</button>'; }); };
    mark(); new MutationObserver(mark).observe(past, { childList: true });
    past.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('button'); if (b) openSkips(b.closest('tr')); else { var tr = e.target.closest('tr'); if (tr) openSkips(tr); } });
  }

  /* ================= import: AI clean-up of messy columns ================= */
  var imRoot = el('import-root'), IM = { head: '', list: [], state: {} };
  function cleanIdeas() {
    var rows = $$('tr[data-c]', imRoot); if (!rows.length) return null;
    var head = rows.map(function (tr) { return $('td b', tr).textContent; }).join('|');
    if (head !== IM.head) { IM.head = head; IM.state = {}; }
    var out = [];
    rows.forEach(function (tr) {
      var col = $('td b', tr).textContent, first = tr.cells[1].textContent.trim(), map = ($('select', tr) || {}).value;
      if (map === 'Phone' && !/^\+91 /.test(first)) out.push({ id: col + ':phone', col: col, text: 'Write every number the same way', eg: first + ' becomes ' + phone(digits(first)) });
      if (map === 'Buyer name') out.push({ id: col + ':name', col: col, text: 'Fix capitals and extra spaces in names', eg: 'anita  DESAI becomes Anita Desai' });
      if (map === 'Budget' && /^\d+(\.\d+)?$/.test(first)) out.push({ id: col + ':budget', col: col, text: 'Read the numbers as ₹ lakh', eg: first + ' becomes ' + money(+first) });
      if (/^(Project|Home type)$/.test(map) && /\d\s*bhk\s+\w/i.test(first)) { var m = first.match(/(\d)\s*bhk\s+(.+)/i), p = PROJECTS.filter(function (q) { return q.toLowerCase().indexOf(m[2].toLowerCase()) === 0; })[0] || m[2]; out.push({ id: col + ':split', col: col, text: 'Split into project and home type', eg: first + ' becomes ' + p + ' and ' + m[1] + ' BHK' }); }
    });
    return out;
  }
  function drawClean() {
    var old = $('.crm-clean', imRoot); if (old) old.remove();
    var table2 = $('tr[data-c]', imRoot);
    if (table2) {
      IM.list = cleanIdeas(); if (!IM.list.length || !aiFeat('fields')) return;
      var box = d.createElement('div'); box.className = 'stack crm-well crm-clean'; box.setAttribute('data-ai', 'fields');
      box.innerHTML = '<b>AI suggestions to tidy these columns</b><p class="note">Accept or reject each one. Your file is not changed. Nothing is tidied until you accept it.</p><ul class="rows crm-wrap">' + IM.list.map(function (it, i) {
        var st = IM.state[it.id];
        return '<li><div class="grow"><b>' + esc(it.col + ': ' + it.text) + '</b><span>' + esc(it.eg) + '</span></div>' + (st ? tag(st, st === 'Accepted' ? 'green' : '') + btn('clundo', 'Undo', 'btn--ghost', '', ' data-i="' + i + '"') : btn('clyes', 'Accept', '', 'check', ' data-i="' + i + '" aria-label="Accept: ' + esc(it.text) + '"') + btn('clno', 'Reject', 'btn--ghost', '', ' data-i="' + i + '" aria-label="Reject: ' + esc(it.text) + '"')) + '</li>';
      }).join('') + '</ul>';
      table2.closest('.table-scroll').after(box);
      return;
    }
    /* the review step says what will be tidied */
    var done = IM.list.filter(function (it) { return IM.state[it.id] === 'Accepted'; });
    var fig = $('.grid-3', imRoot);
    if (fig && done.length && aiFeat('fields')) fig.insertAdjacentHTML('afterend', '<p class="note crm-clean" data-ai="fields">Tidied as they come in: ' + esc(done.map(function (it) { return it.col + ', ' + it.text.toLowerCase(); }).join('. ')) + '.</p>');
  }
  if (imRoot && window.MutationObserver) {
    var watching = new MutationObserver(function () { watching.disconnect(); drawClean(); watching.observe(imRoot, { childList: true }); });
    watching.observe(imRoot, { childList: true });
    imRoot.addEventListener('click', function (e) {
      var t = e.target.closest('.crm-clean [data-act]'); if (!t) return; e.stopPropagation();
      var it = IM.list[+t.dataset.i];
      if (t.dataset.act === 'clundo') delete IM.state[it.id]; else IM.state[it.id] = t.dataset.act === 'clyes' ? 'Accepted' : 'Rejected';
      watching.disconnect(); drawClean(); watching.observe(imRoot, { childList: true });
    }, true);
  }

  /* ================= dashboard ================= */
  var dashRoot = el('dash-root'), period = 'This month';
  var PF = { 'This month': 1, 'Last month': 0.86, 'This quarter': 2.7, 'Last 7 days': 0.27 };
  var DAYS = { 'This month': [22, 31, 28, 40, 35, 18, 26, 44, 39, 52, 47, 30, 58], 'Last month': [30, 26, 33, 21, 38, 29, 41, 34, 27, 36, 31, 24, 28], 'This quarter': [20, 24, 23, 29, 27, 33, 31, 36, 34, 40, 38, 45, 49], 'Last 7 days': [44, 39, 52, 47, 30, 58, 41] };
  function goFiltered(f, chip) { LS.sheet = 0; LS.f = f || {}; LS.q = ''; LS.chip = chip || 'All'; LS.page = 0; drawLeads(); location.hash = 'leads'; }
  function goVisits(status) {
    location.hash = 'visitlist';
    setTimeout(function () { var x = $('#v-visitlist select[name="status"]'); if (x) { x.value = status; x.dispatchEvent(new Event('change', { bubbles: true })); } }, 80);
  }
  function goPage(page, word) {
    location.hash = page;
    setTimeout(function () { var c = $$('#v-' + page + ' .chip, #v-' + page + ' [role="tab"]').filter(function (b) { return b.textContent.toLowerCase().indexOf(word) >= 0; })[0]; if (c) c.click(); }, 60);
  }
  var due = [['Call Priya Sharma', 'Asked for a call 2 min ago', 'Call', 'Priya Sharma'], ['Confirm Rahul’s visit', 'Today, 5:15 pm', 'Confirm', 'Rahul Verma'], ['Send Arjun the price', 'Promised yesterday', 'Send', 'Arjun Reddy'], ['Call Amit Mehta', 'First call, came in 3 hours ago', 'Call', 'Amit Mehta'], ['Send Sana the payment plan', 'Due today', 'Send', 'Sana Joshi']];
  var AGENTS = [['Ravi Kumar', 118, 96, 31, 2, 1, 'Sales head'], ['Sneha N.', 126, 89, 27, 2, 4, 'Sales'], ['Sanjay Rao', 104, 61, 22, 0, 2, 'Sales'], ['Priya M.', 55, 22, 16, 0, 1, 'Sales']];
  function dueNow() { return due.filter(function (x) { var l = byName(x[3]); return isAgent() ? l && l.owner === AGENT : x[3] !== 'Amit Mehta' && x[3] !== 'Sana Joshi'; }); }
  function drawDash() {
    if (!dashRoot) return;
    var hello = $('#v-dashboard .app-bar h3'); if (hello) hello.textContent = 'Good morning, ' + (isAgent() ? AGENT : 'Ravi Kumar').split(' ')[0];
    var k = PF[period], n = function (v) { return Math.round(v * k); }, agent = isAgent();
    var total = n(agent ? 104 : 412), un = agent ? 0 : period === 'This month' ? 9 : n(12), fresh = n(agent ? 9 : 31);
    var lk = function (act, text) { return '<button type="button" class="crm-link link" data-act="' + act + '">' + text + '</button>'; };
    var kpi = function (cls, title, value, foot, act) { return '<div class="card kpi s3 ' + cls + '"><div class="kpi-top"><span>' + title + '</span><button type="button" class="icon-btn" data-act="' + act + '" aria-label="Open ' + title.toLowerCase() + '">' + ico('arrow-ur') + '</button></div><div class="kpi-val">' + value + '</div><div class="kpi-foot crm-foot">' + foot + '</div></div>'; };
    var days = DAYS[period].map(function (v) { return agent ? Math.max(1, Math.round(v / 4)) : v; }), max = Math.max.apply(null, days), w = 320, step = w / (days.length - 1);
    var pts = days.map(function (v, i) { return Math.round(i * step) + ' ' + Math.round(130 - (v / max) * 110); });
    var avg = Math.round(days.reduce(function (a, b) { return a + b; }, 0) / days.length);
    var now = dueNow();
    dashRoot.innerHTML = '<div class="dash">' +
      kpi('card--brand', agent ? 'My bookings' : 'Bookings', agent ? n(2) + ' units' : money(n(510)), (agent ? '' : '<span class="tag tag--lime">' + n(4) + ' units</span>') + period.toLowerCase(), 'bookings') +
      kpi('', agent ? 'My leads' : 'Total leads', total, lk('fresh', fresh + ' new') + (agent ? '' : lk('assigned', (total - un) + ' assigned') + lk('unassigned', un + ' unassigned')), 'leads') +
      kpi('', 'Visits done', n(agent ? 22 : 96), lk('scheduled', n(agent ? 29 : 128) + ' scheduled') + '<span>' + n(agent ? 3 : 14) + ' did not come</span>', 'visits') +
      kpi('', 'Overdue tasks', agent ? 2 : period === 'Last month' ? 11 : 8, agent ? '<span>oldest is 1 day late</span>' : tag('3 escalated', 'red') + '<span>to the team leader</span>', 'tasks') +
      '<div class="card s8"><div class="card-head"><h3>' + (agent ? 'My leads per day' : 'Leads per day') + '</h3><span class="tag tag--line">' + avg + ' a day on average</span></div><svg class="chart-svg crm-chart" viewBox="0 0 320 140" preserveAspectRatio="none" role="img" aria-label="Leads per day, ' + period.toLowerCase() + ': from ' + days[0] + ' to ' + days[days.length - 1] + '"><path class="chart-grid" d="M0 20H320M0 75H320M0 139H320"/><path class="chart-area" d="M' + pts.join('L') + 'V139H0z"/><path class="chart-line" d="M' + pts.join('L') + '"/></svg><div class="chart-x"><span>' + (period === 'Last month' ? '1 Nov' : period === 'This quarter' ? 'October' : period === 'Last 7 days' ? '7 Dec' : '1 Dec') + '</span><span>Highest ' + max + '</span><span>' + (period === 'Last month' ? '30 Nov' : '13 Dec') + '</span></div></div>' +
      '<div class="card s4"><div class="card-head"><h3>Due now</h3><span class="count count--lime">' + now.length + '</span></div>' + (now.length ? '<ul class="due">' + now.map(function (x, i) { return '<li><div><b class="label">' + esc(x[0]) + '</b><div class="xs">' + esc(x[1]) + '</div></div><button type="button" class="btn' + (i ? '' : ' btn--lime') + '" data-act="due" data-i="' + due.indexOf(x) + '">' + x[2] + '</button></li>'; }).join('') + '</ul>' : '<p class="muted">Nothing is due. Good work.</p>') + '</div>' +
      (agent ? '' : '<div class="card card--pad0 s8"><div class="toolbar"><h3 class="t-h2">Agent performance</h3><div class="end">' + btn('agents', AGENTS.length + ' active agents', 'btn--ghost', 'users') + '</div></div>' +
      table(['Agent', ['Leads'], ['Contacted'], ['Visits'], ['Booked'], ['Late']], AGENTS.map(function (a) { return '<tr data-act="agent" data-i="' + esc(a[0]) + '"><td><button type="button" class="crm-link" data-act="agent" data-i="' + esc(a[0]) + '">' + person(a[0], a[6]) + '</button></td><td class="num">' + n(a[1]) + '</td><td class="num">' + n(a[2]) + '</td><td class="num">' + n(a[3]) + '</td><td class="num">' + n(a[4]) + '</td><td class="num">' + a[5] + '</td></tr>'; })) + '</div>') +
      '<div class="card s4"><div class="card-head"><h3>Unit status</h3><span class="tag tag--line">412 units</span></div><button type="button" class="crm-link crm-block" data-act="units" aria-label="Open inventory"><div class="cols" role="img" aria-label="131 available, 273 booked or sold, 8 on hold"><div class="c-grey" style="height:48%">131</div><div class="c-brand" style="height:100%">273</div><div class="c-lime" style="height:12%">8</div></div></button><div class="key"><span><i class="k-grey"></i>Available</span><span><i class="k-brand"></i>Booked or sold</span><span><i class="k-lime"></i>On hold</span></div></div>' +
      (can('value') ? goalCard() +
      '<div class="card s4"><div class="card-head"><h3>Bookings by month</h3><span class="tag tag--line">Last 6 months</span></div><button type="button" class="crm-link crm-block" data-act="bookings" aria-label="Open bookings"><div class="bars" role="img" aria-label="Booking value from July to December, highest ₹5.8 Cr in October, ₹5.1 Cr in December"><div class="bar" style="height:40%"></div><div class="bar" style="height:51%"></div><div class="bar" style="height:46%"></div><div class="bar" style="height:80%"></div><div class="bar" style="height:58%"></div><div class="bar now" style="height:70%"><b>₹5.1 Cr</b></div></div></button><div class="bars-x"><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span class="now">Dec</span></div></div>' : '') +
      '<div class="card s4"><div class="card-head"><h3>Best time to call</h3><span class="tag tag--line">This week</span></div><div class="heat" role="img" aria-label="Calls answered by day and time, Thursday evening is best"><span></span><span class="hd">Mon</span><span class="hd">Tue</span><span class="hd">Wed</span><span class="hd">Thu</span><span class="hd">Fri</span><span class="hd">Sat</span><span class="hd">Sun</span><span>Morning</span><i class="l1"></i><i></i><i class="l2"></i><i class="l1"></i><i></i><i class="l3"></i><i class="l2"></i><span>Noon</span><i></i><i class="l1"></i><i></i><i class="l2"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><span>Evening</span><i class="l3"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l2"></i><i class="l3"></i><i class="l1"></i></div></div>' +
      '</div>';
  }
  var goal = 'Quarter';
  function goalCard() {
    var g = goal === 'Quarter' ? [74, '₹14.1 Cr of ₹19 Cr', 'M20 100A80 80 0 0 1 154.8 41.7'] : [61, '₹46 Cr of ₹75 Cr', 'M20 100A80 80 0 0 1 127.1 24.8'];
    return '<div class="card s4"><div class="card-head"><h3>Sales goal</h3><div class="seg" role="group" aria-label="Goal period">' + ['Quarter', 'Year'].map(function (k) { return '<button type="button" data-act="goal" data-i="' + k + '" aria-selected="' + (goal === k) + '" aria-pressed="' + (goal === k) + '">' + k + '</button>'; }).join('') + '</div></div><div class="gauge"><svg viewBox="0 0 200 112" role="img" aria-label="' + g[0] + ' percent of the sales goal reached"><path class="track" d="M20 100A80 80 0 0 1 180 100" fill="none" stroke-width="22" stroke-dasharray="7 5"/><path class="value" d="' + g[2] + '" fill="none" stroke-width="22" stroke-dasharray="7 5"/></svg><div class="gauge-val"><b>' + g[0] + '%</b><span class="muted num">' + g[1] + '</span></div></div></div>';
  }
  if (dashRoot) bind(dashRoot, function (act, i) {
    if (act === 'leads') goFiltered({});
    else if (act === 'fresh') goFiltered({ stage: 'New' });
    else if (act === 'assigned') goFiltered({ owner: 'Assigned' });
    else if (act === 'unassigned') goFiltered({ owner: 'Unassigned' });
    else if (act === 'scheduled') goVisits('Scheduled');
    else if (act === 'agents') pop({ title: AGENTS.length + ' active agents', body: '<ul class="rows crm-wrap">' + AGENTS.map(function (a) { return '<li>' + avatar(a[0]) + '<div class="grow"><b>' + esc(a[0]) + '</b><span>' + a[1] + ' leads, ' + a[5] + ' late</span></div>' + btn('agentleads', 'See leads', '', '', ' data-i="' + esc(a[0]) + '"') + '</li>'; }).join('') + '</ul><p class="note">Active means signed in and taking new leads this week.</p>', act: function (x, who) { if (x === 'agentleads') { popBox.close(); goFiltered({ owner: who }); } } });
    else if (act === 'agent') goFiltered({ owner: i });
    else if (act === 'bookings') location.hash = 'bookings';
    else if (act === 'goal') { goal = i; drawDash(); }
    else if (act === 'units') location.hash = 'inventory';
    else if (act === 'visits') goVisits('Completed');
    else if (act === 'tasks') goPage('tasks', isAgent() ? 'my tasks' : 'team');
    else if (act === 'due') {
      if (due[+i][2] === 'Call') { var lead = byName(due[+i][3]); noLine(due[+i][3], lead && lead.phone); return; }
      var x = due.splice(+i, 1)[0]; drawDash(); say(x[0] + ': done.');
    }
  });
  pageSelect('dash-period', function (v) { period = v; drawDash(); say('Showing ' + v.toLowerCase() + '.'); });

  /* ================= briefing: the AI home ================= */
  var briefRoot = el('brief-root');
  var BS = { who: 'Ravi Kumar', q: '', ans: null, alert: true, plan: null, desc: '', applied: false };
  var BRIEF = {
    'Ravi Kumar': ['3 things are due: call Priya Sharma, confirm Rahul Verma’s visit, send Arjun Reddy the price.', 'Neha Kapoor visits today at 11:00 am. Meera Rao visits tomorrow at 10:00 am.', '1 new hot lead since last night: Priya Sharma.'],
    'Sneha N.': ['4 overdue tasks. The oldest is 3 days late.', 'Suresh K. asked for a price change.', 'You have 2 visits on Wednesday.'],
    'Sanjay Rao': ['2 overdue tasks.', 'Amit Mehta came from 99acres 3 hours ago and waits for a first call.', 'Farhan Ali arrived when nobody was working.'],
    'Priya M.': ['1 overdue task.', 'Imran Shaikh has not replied for 4 days.', 'No visits this week.']
  };
  var ASKS = ['Which hot leads have no visit booked?', 'Show bookings by project', 'Who came from 99acres?', 'Leads by source'];
  function answer(q) {
    var t = q.toLowerCase(), leads = visible();
    if (/hot/.test(t)) return { kind: 'list', title: 'Hot leads with no visit booked', rows: leads.filter(function (x) { return heat(x) === 'Hot' && x.stage !== 'Visit booked'; }), f: { band: 'Hot' } };
    if (/99acres|magicbricks|walk|broker|whatsapp/.test(t) && !/by source/.test(t)) { var s = SOURCES.filter(function (v) { return t.indexOf(v.toLowerCase().split('-')[0]) >= 0; })[0] || '99acres'; return { kind: 'list', title: 'Leads from ' + s, rows: leads.filter(function (x) { return x.source === s; }), f: { source: s } }; }
    if (/booking|booked/.test(t)) return { kind: 'chart', title: 'Bookings this month by project', bars: [['Skyline Towers', 4], ['Green Meadows', 2], ['Lake Vista', 1]] };
    if (/source/.test(t)) return { kind: 'chart', title: 'Leads this month by source', bars: [['99acres', 140], ['Meta ads', 99], ['MagicBricks', 74], ['WhatsApp', 58], ['Walk-in', 41]] };
    return { kind: 'none' };
  }
  function bars(list) { var max = Math.max.apply(null, list.map(function (b) { return b[1]; })); return '<div class="funnel crm-funnel" role="img" aria-label="' + esc(list.map(function (b) { return b[0] + ' ' + b[1]; }).join(', ')) + '">' + list.map(function (b) { return '<div><span>' + esc(b[0]) + '</span><i style="width:' + Math.max(3, Math.round(b[1] / max * 100)) + '%"></i><b>' + b[1] + '</b></div>'; }).join('') + '</div>'; }
  function drawBrief() {
    if (!briefRoot) return;
    if (isAgent()) BS.who = AGENT; else if (BS.was === AGENT) BS.who = 'Ravi Kumar';
    BS.was = isAgent() ? AGENT : '';
    if (!aiOn()) { briefRoot.innerHTML = card('', '<div class="state">' + ico('star') + '<b>AI help is off</b><p>The briefing and questions need AI. Your dashboard and reports show the same numbers without it.</p><div class="row"><a class="btn btn--primary" href="#dashboard">Open dashboard</a><a class="btn" href="#aisettings">AI settings</a></div></div>'); return; }
    var a = BS.ans, ansHtml = '';
    if (a) ansHtml = a.kind === 'none' ? '<div class="alert alert--amber">' + ico('info') + '<div>I could not answer that from your data. Ask about leads, sources, visits or bookings.</div></div>'
      : a.kind === 'chart' ? '<b>' + esc(a.title) + '</b>' + bars(a.bars) + '<p class="note">Read only. Only data you are allowed to see.</p>'
        : '<b>' + esc(a.title) + ': ' + a.rows.length + '</b>' + (a.rows.length ? '<ul class="rows">' + a.rows.map(function (x) { return '<li>' + avatar(x.name) + '<div class="grow"><b>' + esc(x.name) + '</b><span>' + esc(x.project + ', ' + x.stage) + '</span></div>' + btn('open', 'Open', '', '', ' data-i="' + esc(x.name) + '" aria-label="Open ' + esc(x.name) + '"') + '</li>'; }).join('') + '</ul><div class="row">' + btn('aslist', 'Open as a lead list', '', 'users') + '</div>' : '<p class="muted">No leads match.</p>') + '<p class="note">Read only. Only data you are allowed to see.</p>';
    var plan = BS.plan ? '<div class="grid-2"><div class="stack"><b>Pipeline stages</b>' + BS.plan.stages.map(function (s) { return chk('stage', s, true); }).join('') + '</div><div class="stack"><b>Lead fields</b>' + BS.plan.fields.map(function (s) { return chk('field', s, true); }).join('') + '</div></div><div class="row">' + btn('apply', BS.applied ? 'Applied' : 'Apply what is ticked', 'btn--primary', 'check', BS.applied ? ' disabled' : '') + btn('discard', 'Discard', 'btn--ghost') + '</div>' : '';
    briefRoot.innerHTML = (BS.alert ? '<div class="alert alert--amber t-gap">' + ico('alert') + '<div><b>Unusual drop: MagicBricks sent no leads for 2 days.</b> It usually sends about 3 a day. Check the portal listing and the connector.<div class="row t-gap"><a class="btn" href="#connectors">Check connector</a>' + btn('seen', 'Dismiss', 'btn--ghost') + '</div></div></div>' : '') +
      '<div class="grid-2 t-gap"><div class="stack gap-md">' +
      card('Morning briefing', F('For', sel('who', isAgent() ? [AGENT] : Object.keys(BRIEF), BS.who, 'Briefing for')) + '<ul class="crm-lines">' + BRIEF[BS.who].map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><p class="note">Written by AI at 8:00 am from this person’s own records.</p>') +
      (isAgent() ? '' : card('Yesterday, for the manager', '<p>Saturday 12 December: 31 new leads, 26 contacted, 6 visits done, 1 booking' + (can('value') ? ' (₹62 L)' : '') + '.</p><ul class="crm-lines"><li>Fastest first reply: Ravi Kumar, 4 minutes.</li><li>5 leads had no reply by the end of the day.</li><li>Sneha N. has the most overdue tasks: 4.</li></ul><div class="row">' + btn('yesterday', 'See yesterday’s leads', '', 'users') + '<a class="btn btn--ghost" href="#notify">Email settings</a></div>')) +
      '</div><div class="stack gap-md">' +
      card('Ask VelBEE', '<div class="input-group"><input class="input" name="q" autocomplete="off" aria-label="Ask a question about your data" placeholder="Ask about leads, visits or bookings" value="' + esc(BS.q) + '"><button type="button" class="btn btn--primary" data-act="ask">Ask</button></div><div class="row">' + ASKS.map(function (q, i) { return '<button type="button" class="chip" data-act="preset" data-i="' + i + '">' + esc(q) + '</button>'; }).join('') + '</div>' + ansHtml) +
      card('Describe your business', '<p class="muted">Get a suggested pipeline and lead fields. Nothing changes until you apply.</p>' + area('desc', BS.desc, 'Describe your business', 'For example: We build flats and villas in west Hyderabad and sell through our team and brokers.') + '<div class="row">' + btn('suggest', 'Suggest a setup', '', 'star') + '</div>' + plan) +
      '</div></div>';
    U.enhance(briefRoot);
  }
  if (briefRoot) bind(briefRoot, function (act, i) {
    if (act === 'seen') { BS.alert = false; drawBrief(); }
    else if (act === 'ask') { var q = $('[name="q"]', briefRoot).value.trim(); if (!q) { say('Type a question first.'); return; } BS.q = q; BS.ans = answer(q); drawBrief(); }
    else if (act === 'preset') { BS.q = ASKS[+i]; BS.ans = answer(BS.q); drawBrief(); }
    else if (act === 'open') openLead(i);
    else if (act === 'aslist') goFiltered(BS.ans.f);
    else if (act === 'yesterday') goFiltered({});
    else if (act === 'suggest') { var v = $('[name="desc"]', briefRoot).value.trim(); if (!v) { say('Describe your business in a sentence first.'); return; } BS.desc = v; BS.applied = false; BS.plan = { stages: ['New', 'Contacted', 'Visit booked', 'Visit done', 'Negotiation', 'Booked'], fields: ['Home type', 'Facing', 'Loan needed', /villa/i.test(v) ? 'Plot size wanted' : 'Floor wanted', /broker/i.test(v) ? 'Broker name' : 'Move in by'] }; drawBrief(); }
    else if (act === 'apply') { var s = checked('stage', briefRoot).length, f = checked('field', briefRoot).length; if (!s && !f) { say('Tick at least one item.'); return; } BS.applied = true; drawBrief(); say(s + ' stages and ' + f + ' fields applied. You can change them in Stages and Fields.'); }
    else if (act === 'discard') { BS.plan = null; drawBrief(); }
  }, function (t) { if (t.name === 'who') { BS.who = t.value; setTimeout(drawBrief, 0); } });
  if (briefRoot) briefRoot.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.name === 'q') { e.preventDefault(); $('[data-act="ask"]', briefRoot).click(); } });

  /* ================= get started extras ================= */
  var startRoot = el('start-extra'), ST = { sample: false, sent: false };
  function sampleBanner() {
    var old = $$('.crm-sample'); old.forEach(function (x) { x.remove(); });
    if (!ST.sample) return;
    ['v-dashboard', 'v-leads', 'v-start'].forEach(function (id) {
      var h = $('#' + id + ' .app-bar'); if (!h) return;
      var b = d.createElement('div'); b.className = 'alert alert--amber crm-sample'; b.innerHTML = ico('info') + '<div><b>Sample data is on.</b> Records marked “Sample” are not real buyers. <a class="link" href="#start">Remove them</a></div>';
      h.parentNode.insertBefore(b, $('#' + id + ' .subtabs') ? $('#' + id + ' .subtabs').nextSibling : h.nextSibling);
    });
  }
  function drawStart() {
    if (!startRoot) return;
    startRoot.innerHTML = card('Try it with sample data', '<p class="muted">Adds sample leads, a project and a few visits, so your team can practise. Each one is tagged Sample and can be removed in one click.</p>' + (ST.sample ? '<div class="alert alert--green">' + ico('check') + '<div><b>Sample workspace added:</b> 3 sample leads, tagged Sample.</div></div><div class="row">' + btn('seesample', 'See sample leads', '', 'users') + btn('unsample', 'Remove sample data', 'btn--danger', 'trash') + '</div>' : '<div class="row">' + btn('sample', 'Add sample data', 'btn--primary', 'plus') + '</div>')) +
      card('Need a hand setting up?', ST.sent ? '<div class="alert alert--green">' + ico('check') + '<div><b>Request sent.</b> The VelBEE team will reply in Support.</div></div><div class="row"><a class="btn" href="#support">Open Support</a>' + btn('newreq', 'Send another', 'btn--ghost') + '</div>' : F('What do you need help with?', sel('topic', ['Importing our leads', 'Connecting WhatsApp', 'Connecting portals', 'Projects and units', 'Something else'], 'Importing our leads', 'What you need help with')) + F('Best time to call', sel('slot', ['Morning', 'Afternoon', 'Evening'], 'Morning', 'Best time to call')) + F('Anything else', area('msg', '', 'Anything else', 'Optional')) + '<div class="row">' + btn('help', 'Request setup help', '', 'send') + '</div>');
    U.enhance(startRoot);
  }
  function removeSample() { for (var i = leads.length - 1; i >= 0; i--) if (leads[i].sample) { BOARD.remove(leads[i].name); leads.splice(i, 1); } if (current.sample) current = leads[0]; ST.sample = false; drawStart(); drawLeads(); drawLead(); sampleBanner(); say('Sample data removed.'); }
  if (startRoot) bind(startRoot, function (act) {
    if (act === 'sample') { ['Sample buyer A', 'Sample buyer B', 'Sample buyer C'].forEach(function (n, i) { var x = L({ name: n, phone: '+91 90000 0000' + i, stage: ['New', 'Contacted', 'Visit booked'][i], tags: ['Sample'], sample: true, source: 'Website', bmin: 80, bmax: 100, last: 'Just now', about: 'Sample record' }); leads.unshift(x); }); ST.sample = true; drawStart(); drawLeads(); sampleBanner(); say('Sample data added.'); }
    else if (act === 'unsample') U.ask('Remove sample data?', 'Only records tagged Sample are removed. Your own data stays.', 'Remove sample data', removeSample);
    else if (act === 'seesample') goFiltered({ tag: 'Sample' });
    else if (act === 'help') { ST.sent = true; drawStart(); }
    else if (act === 'newreq') { ST.sent = false; drawStart(); }
  });

  /* ================= quick search ================= */
  var qs = el('a-qs-q'), results = el('qs-results');
  var PAGES_QS = [['visits', 'Site visits', 'calendar'], ['bookings', 'Bookings', 'rupee'], ['leads', 'Leads', 'users'], ['contacts', 'Contacts', 'user'], ['inventory', 'Inventory', 'building'], ['reports', 'Reports', 'report'], ['tasks', 'Tasks', 'checks']];
  var UNITS_QS = [['A-1403', 'booked for Meera Rao', 'Skyline'], ['A-1204', 'available, ₹1.05 Cr', 'Skyline'], ['V-14', 'villa, in negotiation', 'Green Meadows'], ['B-1204', 'booked for Vikram Singh', 'Green Meadows']];
  function drawSearch() {
    var q = qs.value.trim(), t = q.toLowerCase(), n = /[a-z]/i.test(q) ? '' : q.replace(/\D/g, '');
    var hit = function (s) { return String(s).toLowerCase().indexOf(t) >= 0; };
    var row = function (go, i, icon, text, side) { return '<button type="button" data-go2="' + go + '" data-i="' + i + '">' + ico(icon) + '<span>' + esc(text) + '</span><kbd>' + esc(side) + '</kbd></button>'; };
    var html = '';
    if (!q) html = '<div class="grp">Pages</div>' + PAGES_QS.slice(0, 5).map(function (p) { return row('page', p[0], p[2], p[1], 'Page'); }).join('');
    else {
      var l = leads.filter(function (x) { return mine(x) && textHit(x, q); }).slice(0, 5);
      var c = contacts.filter(function (x) { return !byName(x.name) && seen(x) && (hit(x.name) || hit(x.company) || (n && digits(x.phone).indexOf(n) >= 0)); }).slice(0, 4);
      var o = orgs.filter(function (x) { return hit(x.name); }).slice(0, 3);
      var u = UNITS_QS.filter(function (x) { return hit(x[0]) || hit(x[1]); }).slice(0, 3);
      var p = PAGES_QS.filter(function (x) { return hit(x[1]); });
      if (l.length) html += '<div class="grp">Leads</div>' + l.map(function (x) { return row('lead', x.name, 'user', x.name + ', ' + x.phone, x.stage); }).join('');
      if (c.length) html += '<div class="grp">Contacts</div>' + c.map(function (x) { return row('contact', contacts.indexOf(x), 'user', x.name + (x.company ? ', ' + x.company : ''), 'Contact'); }).join('');
      if (o.length) html += '<div class="grp">Companies</div>' + o.map(function (x) { return row('org', orgs.indexOf(x), 'briefcase', x.name, x.type); }).join('');
      if (u.length) html += '<div class="grp">Units</div>' + u.map(function (x) { return row('page', 'inventory', 'building', x[0] + ', ' + x[1], x[2]); }).join('');
      if (p.length) html += '<div class="grp">Pages</div>' + p.map(function (x) { return row('page', x[0], x[2], x[1], 'Page'); }).join('');
      if (!html) html = '<div class="state">' + ico('search') + '<b>No results for “' + esc(q) + '”</b><p>Try a name, a phone number or a company.</p></div>';
      html += '<div class="grp">Actions</div>' + row('new', q, 'plus', 'New lead named “' + q + '”', 'Add');
    }
    results.innerHTML = html;
  }
  if (qs) {
    var sdlg = el('a-dlg-search');
    qs.addEventListener('input', function (e) { e.stopPropagation(); drawSearch(); });
    new MutationObserver(function () { if (sdlg.open) { qs.value = ''; drawSearch(); setTimeout(function () { qs.focus(); }, 0); } }).observe(sdlg, { attributes: true, attributeFilter: ['open'] });
    results.addEventListener('click', function (e) {
      e.stopPropagation(); var t = e.target.closest('[data-go2]'); if (!t) return; var i = t.dataset.i, go = t.dataset.go2; sdlg.close();
      if (go === 'lead') openLead(i); else if (go === 'contact') openContact(contacts[+i]); else if (go === 'org') { curOrg = orgs[+i]; drawOrg(); location.hash = 'org'; } else if (go === 'page') location.hash = i; else { openLeadForm(null); put('name', i); }
    });
    sdlg.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === qs) { e.preventDefault(); var f = $('[data-go2]', results); if (f) f.click(); } });
  }

  /* ================= lead rules, team hours and AI help ================= */
  var LANGS = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Gujarati', 'Bengali', 'Punjabi', 'Odia', 'Urdu', 'Assamese'];
  var WDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  function T(name, langs, days, from, to, away, open) { return { name: name, langs: langs, days: days, from: from, to: to, away: away, open: open }; }
  var team = [
    T('Ravi Kumar', ['English', 'Hindi', 'Telugu'], WDAYS.slice(0, 6), '9:30 am', '6:30 pm', false, 38),
    T('Sneha N.', ['English', 'Kannada'], WDAYS.slice(0, 6), '10:00 am', '7:00 pm', false, 71),
    T('Sanjay Rao', ['Hindi', 'Telugu', 'Urdu'], ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], '10:00 am', '7:00 pm', false, 29),
    T('Priya M.', ['English', 'Tamil'], WDAYS.slice(0, 5), '9:30 am', '6:00 pm', true, 16)
  ];
  var mode = 'rules', pool = ['Ravi Kumar', 'Sneha N.', 'Sanjay Rao', 'Priya M.'], turn = 0;
  var cb = { on: true, hours: '2' }, esc_to = 'Team leader';
  var FIELDS = { 'Project': PROJECTS, 'Source': SOURCES, 'Budget': null, 'Locality': LOCALITIES, 'Language': LANGS };
  function R(field, value, min, max, to, on, count) { return { field: field, value: value, min: min, max: max, to: to, on: on, count: count }; }
  var rules = [R('Project', 'Lake Vista', '', '', 'Sneha N.', true, 44), R('Source', 'Broker', '', '', 'Sanjay Rao', true, 64), R('Budget', '', 200, '', 'Ravi Kumar', false, 9)];
  function ruleName(r) { var w = r.field === 'Budget' ? (r.min && r.max ? 'Budget ' + money(r.min) + ' to ' + money(r.max) : r.min ? 'Budget above ' + money(r.min) : 'Budget up to ' + money(r.max)) : r.field === 'Language' ? r.value + ' speakers' : r.value + (r.field === 'Source' ? ' leads by source' : r.field === 'Locality' ? ' locality' : ' leads'); return w + ' go to ' + r.to; }
  function ruleFits(r, l) {
    if (r.field === 'Project') return l.project === r.value;
    if (r.field === 'Source') return l.source === r.value;
    if (r.field === 'Locality') return (l.locs || []).indexOf(r.value) >= 0;
    if (r.field === 'Language') return l.lang === r.value;
    var b = +l.bmax; return !!b && (!r.min || b >= +r.min) && (!r.max || b <= +r.max);
  }
  function free(name) { var t = team.filter(function (m) { return m.name === name; })[0]; return !!t && !t.away; }
  function nextInPool() {
    var a = pool.filter(free); if (!a.length) return pool[0] || 'Ravi Kumar';
    return a[turn % a.length];
  }
  function routeFor(l) {
    if (mode === 'manual') return { owner: 'Not assigned', rule: 'Manual: a manager gives each lead by hand' };
    if (mode === 'rules') {
      for (var i = 0; i < rules.length; i++) if (rules[i].on && ruleFits(rules[i], l)) {
        if (rules[i].to === 'Take turns in a team') return { owner: nextInPool(), rule: 'Rule ' + (i + 1) + ': ' + ruleName(rules[i]) };
        return { owner: rules[i].to, rule: 'Rule ' + (i + 1) + ': ' + ruleName(rules[i]), away: !free(rules[i].to) };
      }
    }
    return { owner: nextInPool(), rule: mode === 'rules' ? 'No rule fits, so the team takes turns' : 'Round-robin', away: !pool.filter(free).length };
  }
  var rulesRoot = el('rules-root'), testOut = '';
  var tv = { project: 'Skyline Towers', source: '99acres', bmax: '105', lang: 'Telugu' };
  function drawRules() {
    if (!rulesRoot) return;
    var listHtml = '<ul class="rows crm-wrap">' + rules.map(function (r, i) {
      return '<li class="crm-rule"><span class="rank-no">' + (i + 1) + '</span><div class="grow"><b>' + esc(ruleName(r)) + '</b><span>By ' + r.field.toLowerCase() + '. ' + r.count + ' leads this month.</span></div><label class="switch"><input type="checkbox" role="switch" name="on" value="' + i + '" aria-label="' + esc(ruleName(r)) + ' on"' + (r.on ? ' checked' : '') + '></label>' +
        ib('up', i, 'chevron-left', 'Move rule ' + (i + 1) + ' up', i ? '' : ' disabled') + ib('down', i, 'chevron-right', 'Move rule ' + (i + 1) + ' down', i === rules.length - 1 ? ' disabled' : '') + ib('edit', i, 'edit', 'Edit rule ' + (i + 1)) + ib('del', i, 'trash', 'Delete rule ' + (i + 1)) + '</li>';
    }).join('') + '</ul>';
    var poolHtml = '<div class="stack"><span class="label">Who takes turns</span><div class="row row--lg">' + PEOPLE.map(function (p) { return chk('pool', p, pool.indexOf(p) >= 0); }).join('') + '</div><p class="note">People who are away are skipped. Next in line: ' + esc(nextInPool()) + '.</p></div>';
    rulesRoot.innerHTML = '<div class="stack"><span class="label">How new leads are given out</span><div class="row row--lg">' + radio('mode', 'manual', mode === 'manual', 'Manual') + radio('mode', 'robin', mode === 'robin', 'Round-robin') + radio('mode', 'rules', mode === 'rules', 'Rules in order') + '</div></div>' +
      (mode === 'manual' ? U.note('New leads wait as Not assigned. A manager gives each one by hand from the lead list.')
        : mode === 'robin' ? poolHtml
          : '<p class="muted">Rules run from top to bottom. The first one that fits decides. If none fits, the team takes turns.</p>' + (rules.length ? listHtml : '<p class="muted">No rules yet.</p>') + '<div class="row">' + btn('add', 'Add rule', 'btn--primary', 'plus') + '</div>' + poolHtml) +
      '<div class="grid-2 crm-top">' +
      '<div class="stack crm-well"><b>Call-back rule</b>' + sw('cbon', cb.on, 'Require a call-back on every new lead') + F('First call-back within', sel('cbh', [['1', '1 hour'], ['2', '2 hours'], ['4', '4 hours'], ['24', '24 hours']], cb.hours, 'First call-back within', cb.on ? '' : ' disabled')) + '<b>Escalation</b>' + F('Send overdue items to', sel('escto', ['Team leader', 'Owner and manager', 'Owner only'], esc_to, 'Send overdue items to')) + '</div>' +
      '<div class="stack crm-well"><b>Test a rule</b><p class="note">Try a pretend lead. Nothing is created.</p><div class="form-grid">' + F('Project', sel('t-project', PROJECTS, tv.project, 'Test project')) + F('Source', sel('t-source', SOURCES, tv.source, 'Test source')) + F('Budget in ₹ lakh', inp('t-bmax', tv.bmax, 'Test budget', ' type="number"')) + F('Language', sel('t-lang', LANGS, tv.lang, 'Test language')) + '</div><div class="row">' + btn('test', 'Test rule', '', 'play') + '</div><div aria-live="polite">' + testOut + '</div></div></div>';
    U.enhance(rulesRoot);
  }
  function ruleBox(i) {
    var r = i == null ? R('Project', 'Green Meadows', '', '', 'Priya M.', true, 0) : rules[i];
    var valueBox = function (field, value) {
      if (field === 'Budget') return '<div class="form-grid">' + F('From ₹ lakh', inp('min', r.min, 'Budget from', ' type="number"')) + F('Up to ₹ lakh', inp('max', r.max, 'Budget up to', ' type="number"')) + '</div>';
      return F('Is', sel('value', FIELDS[field], value, 'Is'));
    };
    pop({ title: i == null ? 'Add a rule' : 'Edit rule ' + (i + 1), yes: i == null ? 'Add rule' : 'Save rule',
      body: F('When the lead’s', sel('field', Object.keys(FIELDS), r.field, 'When the lead’s')) + '<div id="rule-value">' + valueBox(r.field, r.value) + '</div>' + F('Give it to', sel('to', PEOPLE.concat(['Take turns in a team']), r.to, 'Give it to')),
      change: function (t) { if (t.name === 'field') { var f = t.value; setTimeout(function () { var box = $('#rule-value', popBox); box.innerHTML = valueBox(f, ''); U.enhance(box); }, 0); } },
      ok: function () {
        var f = val('field'), min = f === 'Budget' ? val('min') : '', max = f === 'Budget' ? val('max') : '';
        if (f === 'Budget' && !min && !max) return popErr('Enter at least one budget figure.');
        if (f === 'Budget' && min && max && +min > +max) return popErr('The lower figure is above the upper one. Swap them.');
        var next = R(f, f === 'Budget' ? '' : val('value'), min, max, val('to'), r.on, r.count);
        if (i == null) rules.unshift(next); else rules[i] = next;
        drawRules(); say(i == null ? 'Rule added at the top of the list.' : 'Rule saved.');
      } });
  }
  if (rulesRoot) bind(rulesRoot, function (act, i) {
    var n = +i;
    if (act === 'add') ruleBox(null);
    else if (act === 'edit') ruleBox(n);
    else if (act === 'up' || act === 'down') { var x = rules.splice(n, 1)[0]; rules.splice(n + (act === 'up' ? -1 : 1), 0, x); drawRules(); say('Order changed.'); }
    else if (act === 'del') U.ask('Delete this rule?', ruleName(rules[n]) + '. Leads already given stay where they are.', 'Delete rule', function () { rules.splice(n, 1); drawRules(); say('Rule deleted.'); });
    else if (act === 'test') {
      ['project', 'source', 'bmax', 'lang'].forEach(function (k) { tv[k] = val('t-' + k, rulesRoot); });
      var res = routeFor({ project: tv.project, source: tv.source, bmax: tv.bmax, lang: tv.lang, locs: [] });
      testOut = '<div class="alert alert--green">' + ico('check') + '<div><b>' + esc(res.owner === 'Not assigned' ? 'Stays unassigned' : 'Goes to ' + res.owner) + '</b><br>' + esc(res.rule) + (res.away ? '<br>Nobody available: the lead is still given out and marked.' : '') + '</div></div>';
      drawRules();
    }
  }, function (t) {
    if (t.name === 'mode') { mode = t.value; testOut = ''; drawRules(); say('Saved.'); }
    else if (t.name === 'pool') { if (t.checked) pool.push(t.value); else if (pool.length > 1) pool.splice(pool.indexOf(t.value), 1); else say('Keep at least one person in the pool.'); testOut = ''; drawRules(); }
    else if (t.name === 'on') { rules[+t.value].on = t.checked; testOut = ''; say(t.checked ? 'Rule is on.' : 'Rule is off.'); }
    else if (t.name === 'cbon') { cb.on = t.checked; drawRules(); }
    else if (t.name === 'cbh') { cb.hours = t.value; say('Saved.'); }
    else if (t.name === 'escto') { esc_to = t.value; say('Overdue items go to: ' + t.value.toLowerCase() + '.'); }
    else if (/^t-/.test(t.name)) tv[t.name.slice(2)] = t.value;
  });

  var teamRoot = el('lr-team-root'), availRoot = el('avail-root');
  var TIMES = ['8:00 am', '9:00 am', '9:30 am', '10:00 am', '11:00 am', '5:00 pm', '6:00 pm', '6:30 pm', '7:00 pm', '8:00 pm', '9:00 pm'];
  function hoursBody(m) {
    return '<div class="field"><span class="label">Languages spoken</span><div class="row row--lg">' + LANGS.map(function (l) { return chk('lang', l, m.langs.indexOf(l) >= 0); }).join('') + '</div></div><div class="field"><span class="label">Work days</span><div class="row row--lg">' + WDAYS.map(function (w) { return chk('day', w, m.days.indexOf(w) >= 0); }).join('') + '</div></div><div class="form-grid">' + F('Starts', sel('from', TIMES, m.from, 'Starts')) + F('Ends', sel('to', TIMES, m.to, 'Ends')) + '</div>' + sw('away', m.away, 'Away now, give me no new leads');
  }
  function drawTeam() {
    if (teamRoot) teamRoot.innerHTML = '<p class="muted">Rules use this to choose who can take a lead. If nobody is available, the lead still gets an owner and is marked “Nobody available”.</p>' + table(['Person', 'Languages', 'Work days', 'Hours', 'Away', ''], team.map(function (m, i) { return '<tr><td>' + person(m.name, m.open + ' open leads') + '</td><td class="is-long">' + esc(m.langs.join(', ')) + '</td><td>' + esc(m.days.length === 7 ? 'Every day' : m.days.join(' ')) + '</td><td>' + m.from + ' to ' + m.to + '</td><td><label class="switch"><input type="checkbox" role="switch" name="tm-away" value="' + i + '" aria-label="' + esc(m.name) + ' is away"' + (m.away ? ' checked' : '') + '></label></td><td>' + btn('hours', 'Edit', '', 'edit', ' data-i="' + i + '" aria-label="Edit ' + esc(m.name) + '"') + '</td></tr>'; }));
    if (availRoot) { availRoot.innerHTML = '<div class="card-head"><h3>My availability</h3></div>' + hoursBody(team[0]) + '<div class="row row--end">' + btn('saveavail', 'Save availability', 'btn--primary') + '</div>'; U.enhance(availRoot); }
  }
  function saveHours(m, box) {
    var langs = checked('lang', box), days = checked('day', box);
    if (!langs.length) return 'Tick at least one language.';
    if (!days.length) return 'Tick at least one work day, or switch Away on.';
    m.langs = langs; m.days = days; m.from = val('from', box); m.to = val('to', box); m.away = val('away', box) === true; return '';
  }
  if (teamRoot) bind(teamRoot, function (act, i) {
    if (act !== 'hours') return;
    var m = team[+i];
    pop({ title: 'Availability of ' + m.name, wide: true, yes: 'Save', body: hoursBody(m), ok: function () { var e = saveHours(m, popBox); if (e) return popErr(e); drawTeam(); drawRules(); drawRulesAi(); say('Saved.'); } });
  }, function (t) { if (t.name === 'tm-away') { var m = team[+t.value]; m.away = t.checked; drawTeam(); drawRules(); say(m.name + (t.checked ? ' is away.' : ' is available.')); } });
  if (availRoot) bind(availRoot, function (act) { if (act !== 'saveavail') return; var e = saveHours(team[0], availRoot); if (e) return say(e); drawTeam(); drawRules(); say('Availability saved.'); }, function () {});

  var rulesAiRoot = el('rulesai-root'), RA = { intent: false, urgent: true, over: true, done: false };
  function drawRulesAi() {
    if (!rulesAiRoot) return;
    if (!aiOn()) { rulesAiRoot.innerHTML = aiOff(); return; }
    var busy = team[1];
    rulesAiRoot.innerHTML = '<p class="muted">AI suggests. Your rules and your people decide.</p>' +
      sw('intent', RA.intent, 'Add an intent score from what the buyer writes') + (RA.intent ? '<div class="alert">' + ico('star') + '<div><b>Priya Sharma: intent high (82 of 100)</b><br>Reason: she asked about the offer end date and parking, and opened the cost sheet twice. The points score stays 86.</div></div>' : '') +
      sw('urgent', RA.urgent, 'Move urgent messages to the front') + (RA.urgent ? '<ul class="rows crm-wrap"><li><span class="tile tile--amber">' + ico('bolt') + '</span><div class="grow"><b>Neha Kapoor moved to the front</b><span>“I decide this evening between you and one more project.”</span></div>' + btn('openlead', 'Open lead', '', '', ' data-i="Neha Kapoor"') + '</li></ul>' : '') +
      '<div class="stack crm-well"><b>Suggested agent for Amit Mehta</b>' + (RA.done ? '<p class="muted">Assigned to Ravi Kumar.</p>' : '<p>Ravi Kumar</p><p class="note">Why: speaks Hindi, has 38 open leads, and closed 3 buyers in Kondapur.</p><div class="row">' + btn('useagent', 'Assign to Ravi', '', 'users') + '</div>') + '</div>' +
      (RA.over ? '<div class="alert alert--amber">' + ico('alert') + '<div><b>' + esc(busy.name) + ' looks overloaded: ' + busy.open + ' open leads and 4 overdue tasks.</b><div class="row t-gap">' + btn('rest', 'Skip for new leads today') + btn('nover', 'Dismiss', 'btn--ghost') + '</div></div></div>' : '');
  }
  if (rulesAiRoot) bind(rulesAiRoot, function (act, i) {
    if (act === 'openlead') openLead(i);
    else if (act === 'useagent') { var x = byName('Amit Mehta'); if (x) { x.owner = 'Ravi Kumar'; x.feed.unshift(['users', '', 'Given to Ravi Kumar', 'Just now, suggestion accepted']); drawLeads(); } RA.done = true; drawRulesAi(); say('Amit Mehta is with Ravi Kumar.'); }
    else if (act === 'rest') { var k = pool.indexOf('Sneha N.'); if (k > -1 && pool.length > 1) pool.splice(k, 1); RA.over = false; drawRulesAi(); drawRules(); say('Sneha N. gets no new round-robin leads today.'); }
    else if (act === 'nover') { RA.over = false; drawRulesAi(); }
  }, function (t) { if (t.name === 'intent' || t.name === 'urgent') { RA[t.name] = t.checked; drawRulesAi(); } });

  /* ================= matching ================= */
  function Un(id, project, loc, bhk, price, areaSq, facing, floor, status, builder) { return { id: id, project: project, loc: loc, bhk: bhk, price: price, area: areaSq, facing: facing, floor: floor, status: status, builder: builder || 'Sunrise Developers' }; }
  var UNITS = [
    Un('Skyline A-1204', 'Skyline Towers', 'Gachibowli', '3 BHK', 105, 1650, 'East', 12, 'Available'), Un('Skyline A-1403', 'Skyline Towers', 'Gachibowli', '3 BHK', 109, 1650, 'East', 14, 'Booked'),
    Un('Skyline B-1106', 'Skyline Towers', 'Gachibowli', '3 BHK', 101, 1580, 'East', 11, 'Available'), Un('Skyline A-1208', 'Skyline Towers', 'Gachibowli', '3 BHK', 103, 1650, 'West', 12, 'On hold'),
    Un('Skyline A-1505', 'Skyline Towers', 'Gachibowli', '3 BHK', 116, 1720, 'East', 15, 'Available'), Un('Skyline B-0404', 'Skyline Towers', 'Gachibowli', '2 BHK', 79, 1180, 'North', 4, 'Available'),
    Un('Lake Vista 1-1204', 'Lake Vista', 'Narsingi', '3 BHK', 98, 1710, 'East', 12, 'Available'), Un('Lake Vista 2-0310', 'Lake Vista', 'Narsingi', '2 BHK', 72, 1150, 'West', 3, 'Available'),
    Un('Green Meadows F-204', 'Green Meadows', 'Kondapur', '2 BHK', 78, 1220, 'East', 2, 'Available'), Un('Green Meadows F-305', 'Green Meadows', 'Kondapur', '3 BHK', 96, 1540, 'North', 3, 'Available'),
    Un('Green Meadows V-08', 'Green Meadows', 'Kondapur', '4 BHK or villa', 230, 3100, 'East', 0, 'Available'), Un('Green Meadows V-11', 'Green Meadows', 'Kondapur', '4 BHK or villa', 252, 3300, 'North', 0, 'Available')
  ];
  var BUILDER_UNITS = [
    Un('Palm Grove V-08', 'Palm Grove', 'Tellapur', '4 BHK or villa', 240, 3050, 'East', 0, 'Available', 'Aster Homes'), Un('Palm Grove V-12', 'Palm Grove', 'Tellapur', '4 BHK or villa', 215, 2900, 'West', 0, 'On hold', 'Aster Homes'),
    Un('Palm Grove A-502', 'Palm Grove', 'Tellapur', '3 BHK', 112, 1600, 'East', 5, 'Available', 'Aster Homes'), Un('Orchid Park 3-0411', 'Orchid Park', 'Miyapur', '2 BHK', 82, 1160, 'East', 4, 'Booked', 'Vertex Infra'),
    Un('Orchid Park 1-0902', 'Orchid Park', 'Miyapur', '3 BHK', 94, 1450, 'North', 9, 'Available', 'Vertex Infra'), Un('Orchid Park 2-0604', 'Orchid Park', 'Miyapur', '2 BHK', 66, 1090, 'East', 6, 'Available', 'Vertex Infra')
  ];
  function score(u, l) {
    var price = !l.bmax || u.price === null ? 0 : u.price <= l.bmax ? 50 : u.price <= l.bmax * 1.1 ? 25 : 0;
    var bed = u.bhk === l.bhk ? 30 : 0, loc = l.locs.indexOf(u.loc) >= 0 ? 20 : 0;
    return { total: price + bed + loc, price: price, bed: bed, loc: loc };
  }
  function why(u, l, s) {
    return '<div class="stack crm-why"><span>' + tag('Price ' + s.price + ' of 50', s.price === 50 ? 'green' : s.price ? 'amber' : '') + '<span class="muted xs">' + (s.price === 50 ? 'within budget' : s.price ? (can('value') ? money(u.price - l.bmax) + ' over, under 10%' : 'a little over budget') : u.price === null ? 'price not shared' : l.bmax ? 'over budget' : 'no budget set') + '</span></span><span>' + tag('Bedrooms ' + s.bed + ' of 30', s.bed ? 'green' : '') + '<span class="muted xs">' + esc(u.bhk) + '</span></span><span>' + tag('Locality ' + s.loc + ' of 20', s.loc ? 'green' : '') + '<span class="muted xs">' + esc(u.loc) + '</span></span></div>';
  }
  var MS = {}, matchRoot = el('match-root');
  function buyerName() { var s = el('a-mt-buyer'); return s ? s.value : 'Priya Sharma'; }
  function mset(name) { return MS[name] || (MS[name] = { added: [], removed: [], shared: [], pitch: {} }); }
  function buyerUnits(l) {
    var s = mset(l.name);
    return UNITS.filter(function (u) { return u.status === 'Available' && s.removed.indexOf(u.id) < 0 && (score(u, l).total >= 45 || s.added.indexOf(u.id) >= 0); })
      .sort(function (a, b) { return score(b, l).total - score(a, l).total; });
  }
  var within = false;
  /* a sales agent may pick only their own buyers */
  var allBuyers = null;
  function ownBuyers() {
    var sel = el('a-mt-buyer'); if (!sel) return;
    if (allBuyers === null) allBuyers = sel.innerHTML;
    var key = isAgent() ? 'agent' : 'all';
    if (sel.dataset.who === key || (key === 'all' && !sel.dataset.who)) return;
    var was = sel.value; sel.dataset.who = key; sel.innerHTML = allBuyers;
    if (isAgent()) {
      $$('option', sel).forEach(function (o) { var x = byName(o.textContent); if (!x || !mine(x)) o.remove(); });
      if (!sel.options.length) leads.filter(mine).forEach(function (x) { var o = d.createElement('option'); o.textContent = x.name; sel.appendChild(o); });
    }
    if ($$('option', sel).some(function (o) { return o.value === was; })) sel.value = was;
    U.enhance(sel.parentNode);
  }
  function drawMatch() {
    if (!matchRoot) return;
    ownBuyers();
    var l = byName(buyerName()); if (!l) { matchRoot.innerHTML = card('', '<p class="muted">This buyer is not in the lead list any more. Choose another.</p>'); return; }
    var s = mset(l.name), rows = buyerUnits(l).filter(function (u) { return !within || u.price <= l.bmax; });
    var left = card('', person(l.name, (heat(l) || cap(l.status)) + ', ' + l.stage.toLowerCase()) + '<dl class="facts"><dt>Budget</dt><dd>' + budgetText(l.bmin, l.bmax) + '</dd><dt>Bedrooms</dt><dd>' + esc(l.bhk) + '</dd><dt>Localities</dt><dd>' + esc(l.locs.join(', ') || 'Not set') + '</dd></dl><div class="row">' + btn('needs', 'Change needs', '', 'edit') + '</div><p class="note">Fit is out of 100: price within budget 50 (up to 10% above gets 25), bedrooms 30, locality 20. Only available units are matched.</p>');
    var right = '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">' + rows.length + (rows.length === 1 ? ' unit fits' : ' units fit') + '</h3><button type="button" class="chip" data-act="within" aria-pressed="' + within + '">Within budget only</button><div class="end">' + btn('addunit', 'Add a unit', '', 'plus') + btn('share3', 'Share top 3', 'btn--primary', 'send', rows.length ? '' : ' disabled') + '</div></div>' +
      (rows.length ? '<ul class="rows crm-units">' + rows.map(function (u) {
        var sc = score(u, l);
        return '<li><div class="crm-fit"><b class="t-h2">' + sc.total + '</b><span class="meter"><i style="width:' + sc.total + '%"></i></span></div><div class="grow"><b>' + esc(u.id) + '</b><span>' + u.area.toLocaleString('en-IN') + ' sq ft, ' + u.facing.toLowerCase() + priced(u, ', ') + (s.added.indexOf(u.id) >= 0 ? ', added by you' : '') + (s.shared.indexOf(u.id) >= 0 ? ', shared' : '') + '</span>' + why(u, l, sc) + '<div class="row">' + (aiOn() ? btn('pitch', 'Write pitch', '', 'star', ' data-i="' + u.id + '" data-ai="template"') : '') + btn('share', 'Share', '', 'send', ' data-i="' + u.id + '"') + btn('hold', 'Hold', '', 'clock', ' data-i="' + u.id + '"') + btn('remove', 'Remove', 'btn--ghost', 'x', ' data-i="' + u.id + '"') + '</div></div></li>';
      }).join('') + '</ul>' : '<div class="state">' + ico('search') + '<b>No unit fits yet</b><p>Change the needs, or add a unit yourself.</p>' + btn('addunit', 'Add a unit') + '</div>') + '</div>';
    matchRoot.innerHTML = '<div class="split split--left">' + left + right + '</div>';
  }
  function sendBox(l, units, title, extra) {
    var text = 'Hello ' + l.name.split(' ')[0] + ', here ' + (units.length === 1 ? 'is a home' : 'are ' + units.length + ' homes') + ' that fit what you asked for:\n' + units.map(function (u) { return u.id + ', ' + u.bhk + ', ' + u.area + ' sq ft' + priced(u, ', '); }).join('\n') + '\nShall we visit this weekend? Ravi';
    pop({ title: title, wide: true, yes: 'Send on WhatsApp', body: F('Message preview, you can change it', '<textarea class="textarea" name="msg" rows="8" aria-label="Message">' + esc(extra || text) + '</textarea>') + '<p class="note">It goes to ' + esc(l.phone) + ' only when you press send. Prototype: nothing is sent.</p>',
      ok: function () { if (!val('msg')) return popErr('Type the message.'); var s = mset(l.name); units.forEach(function (u) { if (s.shared.indexOf(u.id) < 0) s.shared.push(u.id); }); l.feed.unshift(['whatsapp', 'blue', 'Shared ' + units.map(function (u) { return u.id; }).join(', '), 'Just now, by Ravi Kumar']); drawMatch(); drawRoom(); drawLead(); say('Message added to the chat with ' + l.name + '.'); } });
  }
  function addUnitBox(l, after) {
    var s = mset(l.name), have = buyerUnits(l).map(function (u) { return u.id; });
    var more = UNITS.filter(function (u) { return u.status === 'Available' && have.indexOf(u.id) < 0; });
    pop({ title: 'Add a unit for ' + l.name, yes: 'Add unit', body: more.length ? F('Available unit', sel('unit', more.map(function (u) { return [u.id, u.id + ', ' + u.bhk + priced(u, ', ') + ', fit ' + score(u, l).total]; }), more[0].id, 'Available unit')) : '<p>Every available unit is already on the list.</p>',
      ok: function () { var id = val('unit'); if (!id) return; s.added.push(id); var k = s.removed.indexOf(id); if (k > -1) s.removed.splice(k, 1); after(); say(id + ' added.'); } });
  }
  if (matchRoot) bind(matchRoot, function (act, i) {
    var l = byName(buyerName()), s = mset(l.name), u = UNITS.filter(function (x) { return x.id === i; })[0];
    if (act === 'within') { within = !within; drawMatch(); }
    else if (act === 'needs') { current = l; drawLead(); openLeadForm(l); }
    else if (act === 'addunit') addUnitBox(l, function () { drawMatch(); drawRoom(); });
    else if (act === 'remove') { s.removed.push(u.id); var k = s.added.indexOf(u.id); if (k > -1) s.added.splice(k, 1); drawMatch(); drawRoom(); say(u.id + ' removed from this buyer’s set.'); }
    else if (act === 'share') sendBox(l, [u], 'Share ' + u.id);
    else if (act === 'share3') { var top = buyerUnits(l).filter(function (x) { return !within || x.price <= l.bmax; }).slice(0, 3); sendBox(l, top, 'Share the top ' + top.length); }
    else if (act === 'hold') U.ask('Hold ' + u.id + ' for ' + l.name + '?', 'The unit is kept for this buyer for ' + holdFor() + ', then frees itself.', 'Hold unit', function () { u.status = 'On hold'; l.feed.unshift(['clock', 'amber', u.id + ' held for ' + holdFor(), 'Just now, by Ravi Kumar']); drawMatch(); drawRoom(); drawLead(); say(u.id + ' is on hold.'); });
    else if (act === 'pitch') sendBox(l, [u], 'AI pitch for ' + u.id, 'Hello ' + l.name.split(' ')[0] + ', ' + u.id + ' may suit you: ' + u.bhk + ', ' + u.area + ' sq ft, ' + u.facing.toLowerCase() + ' facing, in ' + u.loc + priced(u, ', listed at ') + '. Would you like to see it this weekend?');
  });
  pageSelect('a-mt-buyer', function () { drawMatch(); drawRoom(); });

  /* ================= buyer room, staff side ================= */
  var roomRoot = el('room-root');
  /* only these buyers have a room so far; anyone else is offered a new one */
  var RM = { 'Meera Rao': { token: '3Kd8-9rk2', made: '5 December', until: '4 January 2027', state: 'Active', prices: true, answer: null } };
  var roomFor = 'Priya Sharma';
  function hasRoom(name) { return name === 'Priya Sharma' || !!RM[name]; }
  function room(l) { return RM[l.name] || (RM[l.name] = { token: '7Kq4-' + l.name.length + 'mx9', made: '12 December', until: '11 January 2027', state: 'Active', prices: true, answer: l.name === 'Priya Sharma' ? '' : null }); }
  function roomLink(r) { return 'https://sunrise.velbee.com/room/' + r.token; }
  function roomUnits(l) { return buyerUnits(l).slice(0, 3); }
  /* the buyer's own page (#room) shows whichever buyer's room was opened or changed last */
  var pageFor = 'Priya Sharma';
  window.vbRoomData = function () {
    var l = byName(pageFor); if (!l) return null;
    var r = room(l);
    return { name: l.name, until: r.until, prices: r.prices, wants: [l.bhk === 'Not sure' ? '' : l.bhk, l.locs.join(' or ')].filter(Boolean).join(' in '),
      units: roomUnits(l).map(function (u) { return { no: u.id.replace(u.project === 'Skyline Towers' ? 'Skyline ' : u.project + ' ', ''), project: u.project, where: u.project + (u.floor ? ', floor ' + u.floor : '') + ', ' + u.facing.toLowerCase() + ' facing', size: u.area.toLocaleString('en-IN') + ' sq ft', price: money(u.price), bhk: u.bhk, why: (score(u, l).price === 50 ? 'Within your budget, ' : '') + u.bhk + ', ' + u.loc + '.', pitch: 'Picked for you by Ravi from the homes that are free now.' }; }) };
  };
  function buyerPage(l) {
    pageFor = l.name;
    var r = room(l), v = r.state !== 'Active' ? 'gone' : r.prices ? 'live' : 'noprice';
    window.vbRoomUntil = r.until;
    var b = d.querySelector('#pub-room .pub-demo [data-v="' + v + '"]'), y = window.scrollY;
    if (b) { b.click(); window.scrollTo(0, y); }
  }
  function drawRoom() {
    if (!roomRoot) return;
    var l = byName(roomFor); if (!l) return;
    $$('#v-buyerroom [data-lead-name]').forEach(function (e) { e.textContent = l.name; });
    var made = hasRoom(l.name), tools = $('#v-buyerroom .app-bar .row'); if (tools) tools.hidden = !made;
    if (!made) {
      roomRoot.innerHTML = card('', '<div class="state">' + ico('eye') + '<b>No buyer room for ' + esc(l.name) + ' yet</b><p>A buyer room is a private page of homes picked for one buyer. Making it sends nothing.</p>' + btn('make', 'Make buyer room', 'btn--primary', 'plus') + '</div>');
      return;
    }
    var sb = el('room-send'); if (sb) { sb.lastChild.textContent = 'Send to ' + l.name.split(' ')[0]; sb.disabled = room(l).state !== 'Active'; }
    var r = room(l), units = roomUnits(l), priya = l.name === 'Priya Sharma';
    var TONES = { Active: 'green', Expired: 'amber', Revoked: 'red' };
    var link = card('Room link', '<div class="row">' + tag(r.state, TONES[r.state]) + '<span class="muted">Made ' + r.made + ', ' + (r.state === 'Active' ? 'works until ' + r.until + ' (30 days)' : r.state === 'Expired' ? 'ran out after 30 days' : 'turned off by you') + '</span></div><div class="input-group"><input class="input" name="link" readonly aria-label="Buyer room link" value="' + roomLink(r) + '"><button type="button" class="btn" data-act="copy"' + (r.state === 'Active' ? '' : ' disabled') + '>' + ico('copy') + 'Copy</button></div><p class="note">No sign-in is needed. Anyone with the link can see these homes, never your phone list or theirs.</p><div class="row">' + (r.state === 'Active' ? btn('revoke', 'Revoke link', 'btn--danger') + btn('expire', 'Preview expired', 'btn--ghost') : '') + btn('new', 'Make a new link', '', 'refresh') + '</div>' + sw('prices', r.prices, 'Show prices to buyers') + '<p class="note">This setting applies to this room only.</p>');
    var activity = card('Activity', priya ? '<div class="crm-figs"><div><b class="t-h1">3</b><span class="muted xs">Views</span></div><div><b class="t-h1">1</b><span class="muted xs">Liked</span></div><div><b class="t-h1">1</b><span class="muted xs">Not for me</span></div><div><b class="t-h1">0</b><span class="muted xs">Visits booked</span></div></div><ul class="rows crm-wrap"><li><span class="tile tile--green">' + ico('star') + '</span><div class="grow"><b>Liked A-1204</b><span>Today, 9:52 am</span></div></li><li><span class="tile">' + ico('x') + '</span><div class="grow"><b>Not for me: Lake Vista 1-1204</b><span>Today, 9:53 am</span></div></li><li><span class="tile tile--amber">' + ico('help') + '</span><div class="grow"><b>“Is covered parking included?”</b><span>' + (r.answer ? 'You answered: ' + esc(r.answer) : 'Today, 9:55 am, waiting for an answer') + '</span></div></li></ul>' + (r.answer ? '' : F('Your answer', area('answer', '', 'Your answer', 'Type the answer. The buyer sees it in the room.')) + '<div class="row">' + btn('answer', 'Send answer', 'btn--primary', 'send') + (aiOn() ? btn('draft', 'Draft from company facts', '', 'star', ' data-ai="template"') : '') + '</div>') : l.name === 'Meera Rao' ? '<ul class="rows crm-wrap"><li><span class="tile tile--amber">' + ico('calendar') + '</span><div class="grow"><b>Booked a visit for Monday 10:00 am</b><span>Yesterday, 8:05 pm</span></div></li><li><span class="tile">' + ico('eye') + '</span><div class="grow"><b>Opened the room</b><span>Yesterday, 7:58 pm</span></div></li></ul>' : '<p class="muted">Nothing yet. Views, likes, questions and bookings show here once ' + esc(l.name) + ' opens the link.</p>');
    var manage = card('Homes in this room', units.length ? '<ul class="rows">' + units.map(function (u) { return '<li><span class="tile">' + ico('building') + '</span><div class="grow"><b>' + esc(u.id) + '</b><span>' + u.bhk + priced(u, ', ') + '</span></div>' + ib('remove', u.id, 'x', 'Remove ' + u.id + ' from the room') + '</li>'; }).join('') + '</ul><div class="row">' + btn('addunit', 'Add a unit', '', 'plus') + '</div>' : '<p class="muted">No homes yet.</p><div class="row">' + btn('addunit', 'Add a unit', '', 'plus') + '</div>');
    var preview = '<div class="banner banner--brand">' + ico('eye') + '<span>Preview: this is what the buyer sees.</span></div>' +
      (r.state !== 'Active' ? card('', '<div class="state">' + ico('lock') + '<b>This link no longer works</b><p>Ask the person who sent it for a new one.</p></div>')
        : '<div class="card stack" id="room-preview"><h3 class="t-h1">Hello ' + esc(l.name.split(' ')[0]) + ', here are the homes we picked for you</h3><p class="muted">From Ravi Kumar at Sunrise Developers.</p></div>' +
        (units.length ? '<div class="grid-3">' + units.map(function (u) { return '<div class="card prop"><div class="photo photo--art photo--plan"><span>Floor plan</span></div><div class="row row--between"><h4>' + esc(u.id.replace('Skyline ', '')) + '</h4>' + tag('Available', 'green') + '</div><p class="muted">' + esc(u.project) + ', floor ' + u.floor + ', ' + u.facing.toLowerCase() + ' facing, ' + u.loc + '.</p><dl class="facts"><dt>Size</dt><dd>' + u.area.toLocaleString('en-IN') + ' sq ft</dd><dt>Price</dt><dd>' + (r.prices ? money(u.price) : 'Ask your contact') + '</dd></dl><button type="button" class="btn btn--primary" data-act="ask" data-i="' + u.id + '">Ask for a visit</button></div>'; }).join('') + '</div>' : ''));
    roomRoot.innerHTML = '<div class="split"><div class="stack gap-md">' + activity + preview + '</div><div class="stack gap-md">' + link + manage + '</div></div>';
  }
  if (roomRoot) bind(roomRoot, function (act, i) {
    var l = byName(roomFor);
    if (act === 'make') { RM[l.name] = { token: '5Hn3-' + l.name.length + 'qt4', made: '13 December', until: '12 January 2027', state: 'Active', prices: true, answer: null }; l.feed.unshift(['eye', '', 'Buyer room made', 'Just now, by Ravi Kumar']); drawRoom(); drawLead(); say('Buyer room made. Send the link when you are ready.'); return; }
    var r = room(l), s = mset(l.name);
    if (act === 'copy') U.copy(roomLink(r));
    else if (act === 'revoke') U.ask('Revoke this link?', l.name + ' can no longer open the room. You can make a new link later.', 'Revoke link', function () { r.state = 'Revoked'; drawRoom(); buyerPage(l); say('Link revoked.'); });
    else if (act === 'expire') { r.state = 'Expired'; drawRoom(); buyerPage(l); say('This is what an expired link shows.'); }
    else if (act === 'new') { r.token = '9Vt2-' + (Math.floor(Math.random() * 9000) + 1000); r.state = 'Active'; r.made = '13 December'; r.until = '12 January 2027'; drawRoom(); buyerPage(l); say('New link made. The old one no longer works.'); }
    else if (act === 'answer') { var v = $('[name="answer"]', roomRoot).value.trim(); if (!v) { say('Type the answer first.'); return; } r.answer = v; l.feed.unshift(['help', 'green', 'Question answered in the buyer room', 'Just now, by Ravi Kumar', v]); drawRoom(); drawLead(); say('Answer added to the room.'); }
    else if (act === 'draft') { $('[name="answer"]', roomRoot).value = 'Yes, one covered parking place is included with every 3 BHK home.'; say('Draft ready. Check it before you send.'); }
    else if (act === 'addunit') addUnitBox(l, function () { drawRoom(); drawMatch(); });
    else if (act === 'remove') { s.removed.push(i); drawRoom(); drawMatch(); say(i + ' removed from the room.'); }
    else if (act === 'ask') say('The buyer would pick a day and time. You get a notification.');
  }, function (t) { if (t.name === 'prices') { room(byName(roomFor)).prices = t.checked; drawRoom(); buyerPage(byName(roomFor)); say(t.checked ? 'Buyers can see prices.' : 'Prices are hidden from buyers.'); } });
  on('room-copy', function () { var l = byName(roomFor), r = room(l); if (r.state !== 'Active') return say('This link is ' + r.state.toLowerCase() + '. Make a new link first.'); U.copy(roomLink(r)); });
  /* every way into the room says which buyer it is for */
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go="buyerroom"], a[href="#buyerroom"], #v-buyerroom a[href="#lead"], #v-buyerroom a[href="#room"]'); if (!t) return;
    var to = t.getAttribute('href');
    if (to === '#lead') select(roomFor);
    else if (to === '#room') buyerPage(byName(roomFor));
    else { roomFor = t.dataset.name || (t.closest('#v-lead') ? current.name : t.closest('#v-matching') ? buyerName() : 'Priya Sharma'); drawRoom(); }
  }, true);
  on('room-send', function () { var l = byName(roomFor), r = room(l); sendBox(l, roomUnits(l), 'Send the room link', 'Hello ' + l.name.split(' ')[0] + ', here are the homes we picked for you: ' + roomLink(r)); });

  /* ================= lead sources ================= */
  var srcRoot = el('sources-root');
  var CHANS = ['Property portal', 'Paid ads', 'Social', 'Messaging', 'Walk-in', 'Broker', 'Phone', 'Website', 'Other'];
  var sources = [['99acres', 'Property portal', 140], ['MagicBricks', 'Property portal', 74], ['Meta ads', 'Paid ads', 99], ['WhatsApp', 'Messaging', 58], ['Walk-in', 'Walk-in', 41], ['Broker', 'Broker', 18], ['Instagram', 'Social', 12], ['Call', 'Phone', 9], ['Website', 'Website', 6], ['Property expo', 'Other', 0]].map(function (s) { return { name: s[0], chan: s[1], leads: s[2], on: true }; });
  function drawSources() {
    if (!srcRoot) return;
    srcRoot.innerHTML = '<div class="card card--pad0">' + table(['Source', 'Channel', ['Leads this month'], 'Status', ''], sources.map(function (s, i) {
      return '<tr><td>' + src(s.name) + '</td><td>' + sel('chan-' + i, CHANS, s.chan, 'Channel of ' + s.name) + '</td><td class="num">' + s.leads + '</td><td>' + tag(s.on ? 'Active' : 'Deactivated', s.on ? 'green' : '') + '</td><td><div class="row row--end">' + btn('rename', 'Rename', '', '', ' data-i="' + i + '"') + btn('merge', 'Merge', '', '', ' data-i="' + i + '"') + btn('toggle', s.on ? 'Deactivate' : 'Activate', 'btn--ghost', '', ' data-i="' + i + '"') + '</div></td></tr>';
    })) + '<div class="table-foot"><span>A deactivated source stays on old leads and reports. It cannot be picked for new leads.</span></div></div>';
    U.enhance(srcRoot);
  }
  function sourceBox(s) {
    pop({ title: s ? 'Rename ' + s.name : 'Add a source', yes: s ? 'Save name' : 'Add source', body: F('Source name', inp('name', s ? s.name : '', 'Source name', ' placeholder="For example: Hoarding on ORR"')) + (s ? '' : F('Channel', sel('chan', CHANS, 'Other', 'Channel'))),
      ok: function () {
        var n = val('name'); if (!n) return popErr('Enter a name.'); if (sources.some(function (q) { return q !== s && q.name.toLowerCase() === n.toLowerCase(); })) return popErr('A source has this name. Choose another, or merge them.');
        if (s) { var old = s.name; s.name = n; leads.forEach(function (x) { if (x.source === old) x.source = n; }); var k = SOURCES.indexOf(old); if (k > -1) SOURCES[k] = n; if (SRC[old]) SRC[n] = SRC[old]; } else { sources.push({ name: n, chan: val('chan'), leads: 0, on: true }); SOURCES.push(n); }
        drawSources(); drawLeads(); syncSources(); say(s ? 'Source renamed on its leads too.' : 'Source added.');
      } });
  }
  function syncSources() {
    var f = el('nl-src'); if (!f) return;
    f.innerHTML = opts(sources.filter(function (s) { return s.on; }).map(function (s) { return s.name; }), 'Walk-in');
    var dd = f.closest('.dd'); if (dd) { dd.parentNode.insertBefore(f, dd); dd.remove(); f.classList.remove('is-enhanced'); f.removeAttribute('aria-hidden'); f.tabIndex = 0; window.velbeeSelect(f); }
  }
  if (srcRoot) bind(srcRoot, function (act, i) {
    var s = sources[+i];
    if (act === 'rename') sourceBox(s);
    else if (act === 'toggle') { s.on = !s.on; drawSources(); syncSources(); say(s.name + (s.on ? ' is active.' : ' is deactivated.')); }
    else if (act === 'merge') pop({ title: 'Merge ' + s.name + ' into another', yes: 'Merge sources', body: F('Keep this source', sel('into', sources.filter(function (q) { return q !== s; }).map(function (q) { return q.name; }), '', 'Keep this source')) + '<p class="note">' + esc(s.leads + ' leads move to it. ' + s.name + ' is removed from the list.') + '</p>',
      ok: function () { var t = sources.filter(function (q) { return q.name === val('into'); })[0]; t.leads += s.leads; leads.forEach(function (x) { if (x.source === s.name) x.source = t.name; }); sources.splice(sources.indexOf(s), 1); drawSources(); drawLeads(); syncSources(); say('Merged into ' + t.name + '.'); } });
  }, function (t) { if (/^chan-/.test(t.name)) { sources[+t.name.slice(5)].chan = t.value; say('Channel saved.'); } });
  on('src-new', function () { sourceBox(null); });

  /* ================= builder view extras ================= */
  var bxRoot = el('builder-extra'), bxProj = 'All projects', bxAi = null;
  /* leads and visits are December samples. Units, holds, bookings and dues are read from the project, unit and booking records. */
  var BXD = {
    'Skyline Towers': { leads: 212, visits: 58, src: [[50, 72000], [26, 60000], [28, 36000], [22, 0], [8, 6000]] },
    'Green Meadows': { leads: 124, visits: 26, src: [[27, 38000], [16, 36000], [12, 17000], [10, 0], [6, 10000]] },
    'Lake Vista': { leads: 76, visits: 12, src: [[12, 16000], [22, 52000], [6, 8000], [4, 0], [3, 2000]] }
  };
  var SHORT = { 'Skyline Towers': 'Skyline', 'Green Meadows': 'Green Meadows', 'Lake Vista': 'Lake Vista' };
  /* each partner's totals on Channel partners, split by project: Skyline, Green Meadows, Lake Vista */
  var PSPLIT = {
    'Prime Homes Realty': { leads: [28, 12, 6], visits: [9, 4, 2], books: [3, 0, 0], last: '12 Dec' },
    'Deccan Property Advisors': { leads: [18, 13, 0], visits: [7, 4, 0], books: [1, 0, 0], last: '29 Nov', quiet: true },
    'UrbanNest Brokers': { leads: [10, 12, 2], visits: [3, 5, 0], books: [0, 1, 0], last: '10 Dec' },
    'Keystone Realtors': { leads: [0, 0, 17], visits: [0, 0, 3], books: [0, 0, 0], last: '2 Dec' },
    'Lake Vista Realty': { leads: [22, 16, 4], visits: [10, 7, 1], books: [0, 1, 0], last: '28 Nov', quiet: true }
  };
  function picked() { return bxProj === 'All projects' ? PROJECTS : [bxProj]; }
  function add(a) { return a.reduce(function (t, x) { return t + x; }, 0); }
  function initials2(n) { return n.split(' ').map(function (x) { return x[0]; }).join('').slice(0, 2); }
  function partnerRows() {
    var all = window.vbPartners ? window.vbPartners.list() : [], names = picked();
    return all.filter(function (p) { return PSPLIT[p.name] && p.status !== 'Ended'; }).map(function (p) {
      var q = PSPLIT[p.name], get = function (k) { return add(names.map(function (n) { return q[k][PROJECTS.indexOf(n)]; })); };
      var top = PROJECTS[q.leads.indexOf(Math.max.apply(null, q.leads))];
      return { name: p.name, cls: p.cls, leads: bxProj === 'All projects' ? p.leads : get('leads'), visits: bxProj === 'All projects' ? p.visits : get('visits'), books: bxProj === 'All projects' ? p.bookings : get('books'), split: q, top: top, last: q.last, quiet: !!q.quiet };
    }).filter(function (b) { return b.leads > 0; }).sort(function (a, b) { return b.books - a.books || b.leads - a.leads; });
  }
  /* bookings dated December, and what each booking still has to collect now */
  function records(names) {
    var E = window.vbEstate, bk = ((E && E.bookings) || []).filter(function (k) { return k.status !== 'Cancelled' && names.indexOf(k.project) >= 0; });
    var dec = bk.filter(function (k) { return k.status !== 'Negotiation' && /Dec 2026/.test(k.date); }), due = [];
    if (E && E.schedule) bk.forEach(function (k) {
      var open = E.schedule(k).filter(function (r) { return r.state === 'Overdue' || r.state === 'Due'; });
      if (open.length) due.push({ k: k, row: open[0], sum: add(open.map(function (r) { return r.left; })), late: open[0].state === 'Overdue' });
    });
    due.sort(function (a, b) { return (b.late - a.late) || a.row.date.localeCompare(b.row.date); });
    return { dec: dec, value: add(dec.map(function (k) { return k.value; })), due: due, dueSum: Math.round(add(due.map(function (x) { return x.sum; })) * 10) / 10, late: due.filter(function (x) { return x.late; }).length };
  }
  function unitsOf(project) {
    var E = window.vbEstate, t = (E && E.projectTotals && E.projectTotals[project]) || [0, 0];
    var held = ((E && E.units) || []).filter(function (u) { return u.project === project && u.st === 'h'; });
    return { total: t[1], free: t[0], held: held.length, heldIn: function (tower) { return held.filter(function (u) { return u.tower === tower; }).length; } };
  }
  function dueWhen(t) { var p = t.split('-'), M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; return p.length === 3 ? +p[2] + ' ' + M[p[1] - 1].slice(0, 3) : M[p[1] - 1] + ' ' + p[0]; }
  function drawBuilderTop() {
    var v = el('v-builder'); if (!v || !window.vbEstate || !window.vbEstate.projectTotals) return;
    var all = bxProj === 'All projects', names = picked(), r = records(names), U_ = names.map(unitsOf), pr = partnerRows();
    var sub = $('.app-bar .muted', v); if (sub) sub.textContent = 'Sunrise Developers, ' + (all ? '3 projects' : bxProj) + ', December';
    var kpis = $$('.dash > .kpi', v), set = function (k, value, chip, rest) {
      if (!k) return;
      $('.kpi-val', k).textContent = value;
      var foot = $('.kpi-foot', k), t = $('.tag', foot); t.textContent = chip;
      while (t.nextSibling) foot.removeChild(t.nextSibling);
      foot.appendChild(d.createTextNode(rest));
    };
    set(kpis[0], r.dec.length ? money(r.value) : '₹0', r.dec.length + (r.dec.length === 1 ? ' unit' : ' units'), 'this month');
    set(kpis[1], String(add(U_.map(function (u) { return u.free; }))), 'of ' + add(U_.map(function (u) { return u.total; })), all ? 'across 3 projects' : 'in ' + bxProj);
    set(kpis[2], r.due.length ? money(r.dueSum) : '₹0', r.late + ' overdue', 'from ' + r.due.length + (r.due.length === 1 ? ' buyer' : ' buyers'));
    set(kpis[3], String(add(pr.map(function (b) { return b.leads; }))), pr.length + (pr.length === 1 ? ' partner' : ' partners'), 'since they joined');
    var tables = $$('.dash table', v);
    if (tables[0]) {
      var sum = [0, 0, 0, 0];
      $$('tbody tr', tables[0]).forEach(function (tr) {
        var n = $('.person b', tr); if (!n) return;
        var name = n.textContent, u = unitsOf(name), booked = records([name]).dec.length;
        tr.hidden = !all && name !== bxProj;
        tr.cells[2].textContent = u.total; tr.cells[3].textContent = u.free; tr.cells[4].textContent = u.held; tr.cells[5].textContent = booked;
        $('i', tr.cells[1]).style.width = Math.round((u.total - u.free - u.held) / u.total * 100) + '%';
        $('.person span:last-child', tr).textContent = { 'Skyline Towers': 'Gachibowli, 2 towers', 'Green Meadows': 'Kondapur, villas and flats', 'Lake Vista': 'Narsingi, 1 tower, new launch' }[name];
        if (!tr.hidden) [u.total, u.free, u.held, booked].forEach(function (x, i) { sum[i] += x; });
      });
      var f = $$('tfoot td', tables[0]); if (f.length === 6) sum.forEach(function (x, i) { f[i + 2].textContent = x; });
    }
    if (tables[1]) {
      var th = $$('thead th', tables[1]); if (th[4]) th[4].textContent = 'Booked or sold';
      var sky = unitsOf('Skyline Towers'), gm = unitsOf('Green Meadows'), lv = unitsOf('Lake Vista');
      var rows = [['Skyline Towers', 'Skyline, Tower A', 112, 34, sky.heldIn('Tower A')], ['Skyline Towers', 'Skyline, Tower B', 80, 24, sky.heldIn('Tower B')], ['Green Meadows', 'Green Meadows, all homes', gm.total, gm.free, gm.held], ['Lake Vista', 'Lake Vista, Tower 1', lv.total, lv.free, lv.held]];
      $('tbody', tables[1]).innerHTML = rows.filter(function (x) { return names.indexOf(x[0]) >= 0; }).map(function (x) { var gone = x[2] - x[3] - x[4]; return '<tr><td>' + x[1] + '</td><td><span class="meter"><i style="width:' + Math.round(gone / x[2] * 100) + '%"></i></span></td><td class="num">' + x[3] + '</td><td class="num">' + x[4] + '</td><td class="num">' + gone + '</td></tr>'; }).join('');
    }
    var due = $('.dash > .s4', v);
    if (due) {
      var c = $('.count', due); if (c) c.textContent = r.due.length;
      $('.rows', due).innerHTML = r.due.slice(0, 4).map(function (x) { return '<li><span class="tile tile--' + (x.late ? 'brand' : 'amber') + '">' + ico(x.late ? 'alert' : 'rupee') + '</span><div class="grow"><b>' + esc(x.k.buyer + ', ' + x.k.unit) + '</b><span>' + esc(x.row.stage.split(',')[0] + (x.late ? ', was due ' : ', due ') + dueWhen(x.row.date)) + '</span></div><span class="money">' + money(Math.round(x.row.left * 10) / 10) + '</span></li>'; }).join('');
      var none = $('.crm-nodue', due);
      if (!none) { none = d.createElement('p'); none.className = 'muted crm-nodue'; none.textContent = 'No payment to follow up for this project.'; due.appendChild(none); }
      none.hidden = r.due.length > 0;
    }
    var list = $('.dash > .s5 ol.rows', v);
    if (list) {
      var h3 = $('.dash > .s5 h3', v); if (h3) h3.textContent = 'Channel partners, since joining';
      var best = pr.length ? Math.max.apply(null, pr.map(function (b) { return b.leads; })) : 1;
      list.innerHTML = pr.slice(0, 5).map(function (b, i) { return '<li><span class="rank-no">' + (i + 1) + '</span><span class="avatar' + (b.cls ? ' avatar--' + b.cls : '') + '">' + initials2(b.name) + '</span><div class="grow"><b>' + esc(b.name) + '</b><span>' + b.leads + ' leads, ' + b.visits + ' visits' + (b.books ? ', ' + b.books + (b.books === 1 ? ' booking' : ' bookings') : '') + '</span></div><span class="meter"><i style="width:' + Math.round(b.leads / best * 90) + '%"></i></span></li>'; }).join('');
    }
  }
  function drawBuilder() {
    drawBuilderTop();
    if (!bxRoot) return;
    var names = bxProj === 'All projects' ? PROJECTS : [bxProj];
    var funnels = names.map(function (p) { var f = BXD[p]; return '<div class="stack"><b>' + p + '</b>' + bars([['Leads', f.leads], ['Visits', f.visits], ['Bookings', records([p]).dec.length]]) + '</div>'; }).join('');
    var dec = records(names).dec, pr = partnerRows();
    var buyerOf = function (k) { return byName(k.buyer) || {}; };
    var sources2 = ['99acres', 'Meta ads', 'MagicBricks', 'WhatsApp', 'Walk-in', 'Broker'].map(function (n, k) {
      /* a booking by a partner's buyer counts under Broker, whatever first brought the enquiry */
      var got = dec.filter(function (b) { var x = buyerOf(b); return (x.partner ? 'Broker' : x.source) === n; }).length;
      if (n === 'Broker') return [n, add(names.map(function (p) { return add(Object.keys(PSPLIT).map(function (f) { return PSPLIT[f].leads[PROJECTS.indexOf(p)]; })); })), got, 0];
      return [n, add(names.map(function (p) { return BXD[p].src[k][0]; })), got, add(names.map(function (p) { return BXD[p].src[k][1]; }))];
    });
    var team = ['Ravi Kumar', 'Sneha N.', 'Sanjay Rao', 'Priya M.'].map(function (m) { var mineB = dec.filter(function (k) { return k.owner === m; }); return [m, mineB.length, add(mineB.map(function (k) { return k.value; }))]; }).sort(function (a, b) { return b[2] - a[2]; });
    var best = team[0][2] || 1;
    var viaBroker = dec.filter(function (k) { return !!buyerOf(k).partner; }).length, own = [dec.length - viaBroker, viaBroker];
    var ai2 = !aiOn() ? aiOff() : '<div class="row">' + btn('ai', 'Weekly sales story', '', 'star', ' data-i="story"') + btn('ai', 'Why units are unsold', '', 'help', ' data-i="unsold"') + btn('ai', 'Price and offer ideas', '', 'rupee', ' data-i="price"') + btn('ai', 'Booking forecast', '', 'chart', ' data-i="forecast"') + '</div>' + (bxAi ? aiText(bxAi) : '<p class="muted">Pick one. AI reads your own records and suggests; it changes nothing.</p>');
    bxRoot.innerHTML =
      card('Leads to visits to bookings', '<div class="grid-3">' + funnels + '</div>', '<span class="tag tag--line">December</span>') +
      '<div class="grid-2">' +
      card('Leads by source and cost per booking', table(['Source', ['Leads'], ['Bookings'], ['Spend'], ['Cost per booking']], sources2.map(function (s) { return '<tr data-act="source" data-i="' + s[0] + '"><td><button type="button" class="crm-link" data-act="source" data-i="' + s[0] + '">' + src(s[0]) + '</button></td><td class="num">' + s[1] + '</td><td class="num">' + s[2] + '</td><td class="num">₹' + s[3].toLocaleString('en-IN') + '</td><td class="num">' + (!s[2] ? 'No booking yet' : s[3] ? '₹' + Math.round(s[3] / s[2]).toLocaleString('en-IN') : 'No spend') + '</td></tr>'; })) + '<p class="note">Spend comes from your <a class="link" href="#campaigns">campaigns</a>. Broker leads count from the day each partner joined.</p>') +
      card('Sales team ranking', '<ol class="rows">' + team.map(function (a, i) { return '<li><span class="rank-no">' + (i + 1) + '</span>' + avatar(a[0]) + '<div class="grow"><b>' + a[0] + '</b><span>' + (a[1] ? a[1] + (a[1] === 1 ? ' booking, ' : ' bookings, ') + money(a[2]) : 'No booking yet') + '</span></div><span class="meter"><i style="width:' + Math.max(8, Math.round(a[2] / best * 92)) + '%"></i></span></li>'; }).join('') + '</ol><b>Share of bookings</b>' + bars([['Own team', own[0]], ['Brokers', own[1]]])) +
      '</div>' +
      card('Brokers', table(['Broker', ['Leads'], ['Visits'], ['Bookings'], ['Conversion'], 'Top project', 'Last lead'], pr.map(function (b) { return '<tr><td><b>' + esc(b.name) + '</b></td><td class="num">' + b.leads + '</td><td class="num">' + b.visits + '</td><td class="num">' + b.books + '</td><td class="num">' + Math.round(b.books / b.leads * 100) + '%</td><td>' + b.top + '</td><td>' + b.last + (b.quiet ? ' ' + tag('Gone quiet', 'amber') : '') + '</td></tr>'; }), 'No broker sent leads for this project.') + '<b>Top brokers by project</b><ul class="rows">' + names.map(function (p) { var at = PROJECTS.indexOf(p), t = pr.slice().sort(function (a, b) { return b.split.books[at] - a.split.books[at] || b.split.leads[at] - a.split.leads[at]; })[0]; var n = t ? t.split.books[at] : 0; return '<li><div class="grow"><b>' + p + '</b><span>' + (t ? esc(t.name) + ', ' + (n ? n + (n === 1 ? ' booking' : ' bookings') : t.split.leads[at] + ' leads') : 'No partner lead yet') + '</span></div></li>'; }).join('') + '</ul><p class="note">Figures count from the day each partner joined.</p><div class="row">' + btn('nudge', 'Message quiet brokers', '', 'send') + '</div>') +
      card('AI sales help', ai2).replace('<div class="card', '<div' + (aiOn() ? ' data-ai' : '') + ' class="card');
  }
  function aiText(k) {
    var T2 = {
      story: ['This week at Skyline Towers', 'Leads rose from 44 to 58 after the year-end offer. 9 visits, 1 booking. East-facing 3 BHK homes got most questions. Parking was asked 6 times.'],
      unsold: ['Why units may be unsold', 'West-facing homes on floors 2 to 5: 14 unsold, few visits. Lake Vista 2 BHK: price is above most Narsingi enquiries (₹60 to 70 L).'],
      price: ['Ideas to consider', 'Enquiries cluster at ₹95 L to 1.05 Cr. A limited floor-rise waiver on floors 10 to 12 may help. These are ideas, not price changes.'],
      forecast: ['Booking forecast for December', 'Likely 9 to 11 bookings: 7 done, 3 in negotiation with a recent reply. An estimate, not a promise.']
    }[k];
    var now = records(picked()).dec.length;
    if (k === 'forecast') T2[1] = 'Likely ' + (now + 1) + ' to ' + (now + 2) + ' bookings: ' + now + ' done, and deals with a recent reply decide the rest. An estimate, not a promise.';
    if (bxProj !== 'All projects' && !(k === 'story' && bxProj === 'Skyline Towers')) {
      var u = unitsOf(bxProj), pl = add(partnerRows().map(function (x) { return x.leads; })), head = { story: 'This week at ' + bxProj, unsold: 'Why units may be unsold at ' + bxProj, price: 'Ideas to consider for ' + bxProj, forecast: 'Booking forecast for ' + bxProj }[k];
      T2 = [head, {
        story: now + (now === 1 ? ' booking' : ' bookings') + ' this month and ' + pl + ' partner leads since partners joined.',
        unsold: u.free + ' of ' + u.total + ' units are free and ' + u.held + ' are on hold. Compare visit numbers by floor and facing before changing anything.',
        price: 'Check the asking price against the budgets of this month’s enquiries. These are ideas, not price changes.',
        forecast: now + ' booked so far. Deals with a recent reply decide the rest. An estimate, not a promise.'
      }[k]];
    }
    return '<div class="alert">' + ico('star') + '<div><b>' + T2[0] + '</b><br>' + T2[1] + '<br><span class="xs muted">Suggested by AI from your records.</span></div></div>';
  }
  if (bxRoot) bind(bxRoot, function (act, i) {
    if (act === 'ai') { bxAi = i; drawBuilder(); }
    else if (act === 'source') goFiltered({ source: i });
    else if (act === 'nudge') pop({ title: 'Message quiet brokers', yes: 'Send message', body: F('To', sel('to', Object.keys(PSPLIT).filter(function (f) { return PSPLIT[f].quiet; }), 'Deccan Property Advisors', 'To')) + F('Message', area('msg', 'Hello, we have fresh availability at Green Meadows and Lake Vista. Shall we share the list?', 'Message')) + (aiOn() ? '<p class="note" data-ai="template">Drafted by AI. Change it as you like.</p>' : ''), ok: function () { if (!val('msg')) return popErr('Type the message.'); say('Message ready for ' + val('to') + '. Prototype: nothing is sent.'); } });
  });
  pageSelect('a-bd-proj', function (v) { bxProj = v; bxAi = null; drawBuilder(); say('Showing ' + (v === 'All projects' ? 'all projects' : v) + '.'); });

  /* ================= project sales control ================= */
  var salesRoot = el('sales-root'), scTab = 'launch', scProj = 'Skyline Towers';
  var LAUNCH = ['RERA number added', 'Price list published', 'Floor plans and photos uploaded', 'Payment plan set', 'Unit hold rules set', 'Sales team assigned', 'Channel partners invited', 'Launch campaign ready'];
  var launch = { 'Skyline Towers': [1, 1, 1, 1, 1, 1, 1, 1], 'Green Meadows': [1, 1, 1, 1, 1, 1, 0, 0], 'Lake Vista': [1, 0, 0, 1, 0, 1, 0, 0] };
  var versions = [{ v: 'v3', from: '1 December 2026', by: 'Ravi Kumar', state: 'Current', rates: [6200, 25, 3.5] }, { v: 'v2', from: '1 September 2026', by: 'Ravi Kumar', state: 'Replaced', rates: [6000, 20, 3.5] }, { v: 'v1', from: '1 June 2026', by: 'Sanjay Rao', state: 'Replaced', rates: [5800, 20, 3] }];
  var holds = { days: '2', extend: true, max: '3', warn: '6' };
  function holdFor() { return holds.days + (holds.days === '1' ? ' day' : ' days'); }
  var approvals = [{ buyer: 'Suresh K.', unit: 'Lake Vista 1-0905', price: 72, off: '₹1.5 L', by: 'Sneha N.', state: 'Pending', why: '' }, { buyer: 'Anita Desai', unit: 'Green Meadows V-14', price: 224, off: '₹6 L', by: 'Sneha N.', state: 'Pending', why: '' }, { buyer: 'Meera Rao', unit: 'Skyline A-1403', price: 109, off: 'None', by: 'Ravi Kumar', state: 'Approved', why: '' }, { buyer: 'Old enquiry', unit: 'Skyline B-0202', price: 88, off: '₹8 L', by: 'Sanjay Rao', state: 'Rejected', why: 'Discount is above the limit' }];
  var apState = 'Pending';
  function syncApprovals() {
    var bk = window.vbEstate && window.vbEstate.bookings; if (!bk) return false;
    approvals = bk.filter(function (b) { return b.approval; }).map(function (b) {
      return { no: b.no, buyer: b.buyer, unit: b.project + ' ' + b.unit, price: b.value, off: b.discount ? money(b.discount) : 'None', by: b.owner, why: b.approval === 'rejected' ? b.reason : '', state: b.approval === 'waiting' ? (b.status === 'Cancelled' ? '' : 'Pending') : b.approval === 'rejected' ? 'Rejected' : 'Approved' };
    });
    return true;
  }
  function drawSales() {
    if (!salesRoot) return;
    var real = syncApprovals();
    var done = launch[scProj], n = done.filter(Boolean).length, body = '';
    if (scTab === 'launch') body = '<p><b>' + n + ' of ' + LAUNCH.length + ' done</b> for ' + scProj + '.</p><div class="progress" role="progressbar" aria-label="Launch checks done" aria-valuenow="' + Math.round(n / LAUNCH.length * 100) + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + Math.round(n / LAUNCH.length * 100) + '%"></i></div><div class="stack">' + LAUNCH.map(function (t, i) { return '<label class="check"><input type="checkbox" name="launch" value="' + i + '"' + (done[i] ? ' checked' : '') + '>' + t + '</label>'; }).join('') + '</div><div class="row">' + btn('golive', 'Mark as launched', 'btn--primary', 'check', n === LAUNCH.length ? '' : ' disabled') + '</div>';
    else if (scTab === 'prices') body = '<p class="muted">Every saved price list is kept. A new version never overwrites an old one.</p>' + table(['Version', 'Starts on', 'Saved by', ['Base rate per sq ft'], 'Status', ''], versions.map(function (v, i) { return '<tr><td><b>' + v.v + '</b></td><td>' + v.from + '</td><td>' + v.by + '</td><td class="num">₹' + v.rates[0].toLocaleString('en-IN') + '</td><td>' + tag(v.state, v.state === 'Current' ? 'green' : v.state === 'Scheduled' ? 'blue' : '') + '</td><td>' + btn('viewv', 'View', '', 'eye', ' data-i="' + i + '" aria-label="View ' + v.v + '"') + '</td></tr>'; })) + '<div class="row">' + F('Compare', sel('ca', versions.map(function (v) { return v.v; }), versions[1].v, 'First version')) + F('With', sel('cb', versions.map(function (v) { return v.v; }), versions[0].v, 'Second version')) + btn('compare', 'Compare', '', 'sort') + btn('newv', 'New version', '', 'plus') + '</div>';
    else if (scTab === 'holds') body = '<div class="form-grid">' + F('A hold lasts, in days', sel('days', ['1', '2', '3', '5', '7'], holds.days, 'Hold days')) + F('Warn the owner, hours before it ends', sel('warn', ['2', '6', '12', '24'], holds.warn, 'Warn hours before')) + F('Active holds allowed per person', sel('max', ['1', '2', '3', '5'], holds.max, 'Holds per person')) + '</div>' + sw('extend', holds.extend, 'A manager can extend a hold once') + '<p class="note">An hourly check warns first, then releases the unit.</p><div class="row">' + btn('saveholds', 'Save hold rules', 'btn--primary') + '</div>';
    else {
      var rows = approvals.filter(function (a) { return a.state === apState; });
      body = (real ? '<p class="muted">The same bookings as on the Bookings page. Open one to approve or reject it.</p>' : '') + '<div class="row">' + ['Pending', 'Approved', 'Rejected'].map(function (s) { return '<button type="button" class="chip" data-act="apstate" data-i="' + s + '" aria-pressed="' + (apState === s) + '">' + s + ' (' + approvals.filter(function (a) { return a.state === s; }).length + ')</button>'; }).join('') + '</div>' +
        table(['Buyer', 'Unit', ['Price'], 'Discount', 'Asked by', 'Status', ''], rows.map(function (a) { var i = approvals.indexOf(a); return '<tr><td><b>' + esc(a.buyer) + '</b></td><td>' + a.unit + '</td><td class="num">' + money(a.price) + '</td><td>' + a.off + '</td><td>' + a.by + '</td><td>' + tag(a.state, a.state === 'Approved' ? 'green' : a.state === 'Rejected' ? 'red' : 'amber') + (a.why ? '<div class="muted xs">' + esc(a.why) + '</div>' : '') + '</td><td>' + (real ? btn('openbk', 'Open booking', '', 'eye', ' data-i="' + a.no + '"') : a.state === 'Pending' ? '<div class="row">' + btn('approve', 'Approve', '', '', ' data-i="' + i + '"') + btn('reject', 'Reject', 'btn--danger', '', ' data-i="' + i + '"') + '</div>' : '') + '</td></tr>'; }), 'No bookings are ' + apState.toLowerCase() + '.');
    }
    salesRoot.innerHTML = card('', tabs([['launch', 'Launch checklist'], ['prices', 'Price versions'], ['holds', 'Hold rules'], ['approve', 'Booking approvals', approvals.filter(function (a) { return a.state === 'Pending'; }).length]], scTab, 'Sales control') + body);
    U.enhance(salesRoot);
  }
  function priceRows(v) { return [['Base rate per sq ft', '₹' + v.rates[0].toLocaleString('en-IN')], ['Floor rise per sq ft, per floor', '₹' + v.rates[1]], ['East facing extra', v.rates[2] + '%'], ['3 BHK, 1,650 sq ft, floor 10', '₹' + ((v.rates[0] + v.rates[1] * 10) * 1650 * (1 + v.rates[2] / 100) / 1e7).toFixed(3) + ' Cr']]; }
  if (salesRoot) bind(salesRoot, function (act, i) {
    if (act === 'tab') { scTab = i; drawSales(); }
    else if (act === 'golive') { say(scProj + ' marked as launched.'); }
    else if (act === 'viewv') { var v = versions[+i]; pop({ title: scProj + ' price list ' + v.v, body: '<p class="muted">Starts ' + v.from + '. Read only.</p><dl class="facts">' + priceRows(v).map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>' }); }
    else if (act === 'compare') {
      var a = versions.filter(function (v) { return v.v === val('ca', salesRoot); })[0], b = versions.filter(function (v) { return v.v === val('cb', salesRoot); })[0];
      if (a === b) return say('Choose two different versions.');
      var ra = priceRows(a), rb = priceRows(b);
      pop({ title: a.v + ' compared with ' + b.v, wide: true, body: table(['Item', a.v, b.v, 'Change'], ra.map(function (r, k) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + rb[k][1] + '</td><td>' + tag(r[1] === rb[k][1] ? 'Same' : 'Changed', r[1] === rb[k][1] ? '' : 'amber') + '</td></tr>'; })) });
    }
    else if (act === 'newv') pop({ title: 'New price version', yes: 'Save version', body: F('Base rate per sq ft, ₹', inp('rate', versions[0].rates[0], 'Base rate', ' type="number"')) + F('Floor rise per sq ft, ₹', inp('rise', versions[0].rates[1], 'Floor rise', ' type="number"')) + F('Starts on', sel('from', ['13 December 2026', '1 January 2027', '1 February 2027'], '1 January 2027', 'Starts on')),
      ok: function () { var r = +val('rate'); if (!(r > 0)) return popErr('Enter the base rate.'); var from = val('from'), now = from === '13 December 2026'; if (now) versions.forEach(function (v) { if (v.state === 'Current') v.state = 'Replaced'; }); versions.unshift({ v: 'v' + (versions.length + 1), from: from, by: 'Ravi Kumar', state: now ? 'Current' : 'Scheduled', rates: [r, +val('rise'), versions[0].rates[2]] }); drawSales(); say('Version saved. Older versions are kept.'); } });
    else if (act === 'saveholds') say('Hold rules saved. Holds now last ' + holds.days + ' days.');
    else if (act === 'apstate') { apState = i; drawSales(); }
    else if (act === 'openbk') { var row = d.querySelector('#v-bookings [data-act="bk-open"][data-id="' + i + '"]'); if (row) row.click(); else location.hash = 'bookings'; }
    else if (act === 'approve') { approvals[+i].state = 'Approved'; drawSales(); say('Booking approved.'); }
    else if (act === 'reject') pop({ title: 'Reject the booking for ' + approvals[+i].buyer + '?', yes: 'Reject booking', danger: true, body: F('Reason (required)', inp('why', '', 'Reason', ' placeholder="For example: discount is above the limit"')), ok: function () { if (!val('why')) return popErr('Give a reason. The salesperson sees it.'); approvals[+i].state = 'Rejected'; approvals[+i].why = val('why'); drawSales(); say('Booking rejected.'); } });
  }, function (t) {
    if (t.name === 'launch') { launch[scProj][+t.value] = t.checked ? 1 : 0; drawSales(); }
    else if (t.name === 'extend') holds.extend = t.checked;
    else if (t.name in holds) holds[t.name] = t.value;
  });
  pageSelect('sc-proj', function (v) { scProj = v; drawSales(); });

  /* ================= broker workspace ================= */
  var allUnits = function () { return UNITS.concat(BUILDER_UNITS); };
  var BUILDERS = [
    { name: 'Sunrise Developers', city: 'Hyderabad', contact: 'Sales desk, +91 90000 10001', since: 'March 2025', projects: ['Skyline Towers', 'Green Meadows', 'Lake Vista'], offer: 'Year-end offer: no floor rise on floors 10 to 12, until 31 December.', sent: 42, visits: 18, booked: 1, updated: 'Today' },
    { name: 'Aster Homes', city: 'Hyderabad', contact: 'Sales desk, +91 90000 10002', since: 'August 2025', projects: ['Palm Grove'], offer: 'Free club membership on villas booked in December.', sent: 17, visits: 7, booked: 1, updated: '2 days ago' },
    { name: 'Vertex Infra', city: 'Hyderabad', contact: 'Sales desk, +91 90000 10003', since: 'January 2026', projects: ['Orchid Park'], offer: 'No current offer.', sent: 21, visits: 6, booked: 2, updated: '12 days ago' }
  ];
  var bstatus = [
    { buyer: 'Arjun Reddy', builder: 'Sunrise Developers', project: 'Skyline Towers', unit: 'B-0902', status: 'Visit done', when: 'Today' },
    { buyer: 'Neha Kapoor', builder: 'Sunrise Developers', project: 'Green Meadows', unit: 'F-204', status: 'Visit done', when: 'Thursday' },
    { buyer: 'Kiran Tiwari', builder: 'Sunrise Developers', project: 'Lake Vista', unit: '1-0906', status: 'Contacted', when: 'Yesterday' },
    { buyer: 'Rahul Verma', builder: 'Aster Homes', project: 'Palm Grove', unit: 'V-08', status: 'Visit booked', when: '2 days ago' },
    { buyer: 'Sana Joshi', builder: 'Vertex Infra', project: 'Orchid Park', unit: '3-0411', status: 'Booked', when: '12 days ago' },
    { buyer: 'Imran Shaikh', builder: 'Vertex Infra', project: 'Orchid Park', unit: 'Not chosen', status: 'New', when: '14 days ago' }
  ];
  var values = [{ buyer: 'Sana Joshi', builder: 'Vertex Infra', project: 'Orchid Park', unit: '3-0411', value: 82, date: '1 December' }, { buyer: 'Vikram Singh', builder: 'Sunrise Developers', project: 'Green Meadows', unit: 'B-1204', value: 105, date: '12 December' }];
  /* which builders are connected, as last shown on the Connections page */
  var CONN = {}, connRoot = $('#v-brokerconnect [data-root]');
  function connected(name) { return CONN[name] !== false; }
  function liveBuilders() { return BUILDERS.filter(function (b) { return connected(b.name); }); }
  /* Sunrise's own units follow the switches on Shared listings */
  function shared(u) {
    if (u.builder !== 'Sunrise Developers' || !window.vbPartners) return u;
    var s2 = window.vbPartners.broker(u.project, u.id);
    return s2 ? Object.assign({}, u, { price: s2.price ? u.price : null, status: s2.avail ? u.status : 'Not shared' }) : null;
  }
  function liveUnits() { return allUnits().filter(function (u) { return connected(u.builder); }).map(shared).filter(Boolean); }
  function projectsOf(b) { return b.name === 'Sunrise Developers' && window.vbPartners ? b.projects.filter(function (p) { return window.vbPartners.broker(p); }) : b.projects; }
  function offerOf(b) { return b.name !== 'Sunrise Developers' || !window.vbPartners || projectsOf(b).some(function (p) { return window.vbPartners.broker(p).offers; }) ? b.offer : 'Not shared'; }
  function readConn() {
    var tab = connRoot && $('[role="tab"][aria-selected="true"]', connRoot); if (!tab || !/^Connected/.test(tab.textContent)) return;
    var now = {}; $$('li', connRoot).forEach(function (li) { var b = $('.grow b', li), t = $('.tag', li); if (b && t) now[b.textContent] = t.textContent === 'Connected'; });
    BUILDERS.forEach(function (b) { CONN[b.name] = now[b.name] === true; });
  }
  if (connRoot && window.MutationObserver) new MutationObserver(function () { readConn(); drawBuilders(); drawBrokerMatch(); }).observe(connRoot, { childList: true });
  var bbRoot = el('bb-root'), BB = { b: 'All builders', q: '', bhk: 'Any', status: 'Available', open: 0 };
  function unitTable(rows, withBuilder) {
    return table((withBuilder ? ['Builder'] : []).concat(['Unit', 'Locality', 'Bedrooms', ['Size sq ft'], ['Price'], 'Status']), rows.map(function (u) { return '<tr>' + (withBuilder ? '<td>' + u.builder + '</td>' : '') + '<td><b>' + u.id + '</b></td><td>' + u.loc + '</td><td>' + u.bhk + '</td><td class="num">' + u.area.toLocaleString('en-IN') + '</td><td class="num">' + (u.price == null ? 'Not shared' : money(u.price)) + '</td><td>' + tag(u.status, u.status === 'Available' ? 'green' : u.status === 'On hold' ? 'amber' : u.status === 'Not shared' ? '' : 'blue') + '</td></tr>'; }), 'No unit matches. Change the search or filters.');
  }
  function drawBuilders() {
    if (!bbRoot) return;
    var list = liveBuilders(), b = list.indexOf(BUILDERS[BB.open]) >= 0 ? BUILDERS[BB.open] : list[0];
    if (!b) { bbRoot.innerHTML = card('', '<div class="state">' + ico('building') + '<b>No builder is connected</b><p>Paused and ended connections share no stock.</p><a class="btn btn--primary" href="#brokerconnect">Open connections</a></div>'); return; }
    if (BB.b !== 'All builders' && !connected(BB.b)) BB.b = 'All builders';
    var rows = liveUnits().filter(function (u) { return (BB.b === 'All builders' || u.builder === BB.b) && (BB.bhk === 'Any' || u.bhk === BB.bhk) && (BB.status === 'Any' || u.status === BB.status || (BB.status === 'Available' && u.status === 'Not shared')) && (u.id + ' ' + u.loc + ' ' + u.builder).toLowerCase().indexOf(BB.q.toLowerCase()) >= 0; });
    var keep = d.activeElement && d.activeElement.id === 'bbq';
    bbRoot.innerHTML = '<div class="grid-3">' + list.map(function (x) { var i = BUILDERS.indexOf(x); return '<div class="card stack"><div class="person">' + avatar(x.name) + '<div><b>' + x.name + '</b><span>' + projectsOf(x).length + (projectsOf(x).length === 1 ? ' project' : ' projects') + ', ' + liveUnits().filter(function (u) { return u.builder === x.name && u.status === 'Available'; }).length + ' units available</span></div></div><div class="row">' + btn('open', x === b ? 'Showing details' : 'See details', '', 'eye', ' data-i="' + i + '" aria-pressed="' + (x === b) + '"') + '</div></div>'; }).join('') + '</div>' +
      card(b.name, '<dl class="facts"><dt>City</dt><dd>' + b.city + '</dd><dt>Contact</dt><dd>' + b.contact + '</dd><dt>Working together since</dt><dd>' + b.since + '</dd><dt>Projects</dt><dd>' + (projectsOf(b).join(', ') || 'No project is shared with you now') + '</dd><dt>Latest offer</dt><dd>' + offerOf(b) + '</dd></dl>', tag('Read only', 'line')) +
      '<div class="card card--pad0"><div class="toolbar"><div class="input-wrap">' + ico('search') + '<input class="input" type="search" id="bbq" aria-label="Search units across builders" placeholder="Search unit or locality" value="' + esc(BB.q) + '"></div>' + sel('b', ['All builders'].concat(list.map(function (x) { return x.name; })), BB.b, 'Builder') + sel('bhk', ['Any', '2 BHK', '3 BHK', '4 BHK or villa'], BB.bhk, 'Bedrooms') + sel('status', ['Any', 'Available', 'On hold', 'Booked'].concat(rows.some(function (u) { return u.status === 'Not shared'; }) ? ['Not shared'] : []), BB.status, 'Status') + '<div class="end"><span class="tag tag--line">' + rows.length + ' units</span></div></div>' + unitTable(rows, true) + '</div>';
    U.enhance(bbRoot);
    if (keep) { var q = el('bbq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }
  if (bbRoot) bind(bbRoot, function (act, i) { if (act === 'open') { BB.open = +i; drawBuilders(); } }, function (t) { if (t.name in BB) { BB[t.name] = t.value; setTimeout(drawBuilders, 0); } }, function (t) { if (t.id === 'bbq') { BB.q = t.value; drawBuilders(); } });

  var bmRoot = el('bm-root'), BM = { buyer: 'Arjun Reddy', picked: [], why: false };
  function drawBrokerMatch() {
    if (!bmRoot) return;
    var l = byName(BM.buyer) || leads[0];
    BM.picked = BM.picked.filter(function (id) { return liveUnits().some(function (u) { return u.id === id; }); });
    var rows = liveUnits().filter(function (u) { return (u.status === 'Available' || u.status === 'Not shared') && score(u, l).total >= 30; }).sort(function (a, b) { return score(b, l).total - score(a, l).total; }).slice(0, 9);
    var best = rows[0];
    bmRoot.innerHTML = '<div class="split split--left">' + card('', F('Buyer', sel('buyer', ['Arjun Reddy', 'Neha Kapoor', 'Rahul Verma', 'Priya Sharma'], BM.buyer, 'Buyer')) + '<dl class="facts"><dt>Budget</dt><dd>' + budgetText(l.bmin, l.bmax) + '</dd><dt>Bedrooms</dt><dd>' + esc(l.bhk) + '</dd><dt>Localities</dt><dd>' + esc(l.locs.join(', ') || 'Not set') + '</dd></dl>' +
      (!aiOn() ? aiOff() : BM.why && best ? '<div class="alert" data-ai>' + ico('star') + '<div><b>' + esc(best.builder + ', ' + best.project) + '</b><br>' + esc(best.id + ' scores ' + score(best, l).total + ': ' + (best.price === null ? 'price not shared' : score(best, l).price === 50 ? 'within budget' : score(best, l).price ? 'close to budget' : 'over budget') + (score(best, l).bed ? ', right bedrooms' : '') + (score(best, l).loc ? ', wanted locality' : '') + '.') + '</div></div>' : '<div class="row">' + btn('why', 'Suggest a builder', '', 'star', ' data-ai') + '</div>')) +
      '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">' + rows.length + (rows.length === 1 ? ' home' : ' homes') + ' across ' + liveBuilders().length + (liveBuilders().length === 1 ? ' builder' : ' builders') + '</h3><div class="end">' + btn('compare', 'Compare projects', '', 'sort', BM.picked.length > 1 ? '' : ' disabled') + btn('send', 'Send ' + BM.picked.length + ' in one message', 'btn--primary', 'send', BM.picked.length ? '' : ' disabled') + '</div></div>' +
      '<ul class="rows crm-units">' + rows.map(function (u) { var s = score(u, l); return '<li><label class="check"><input type="checkbox" name="pick" value="' + u.id + '" aria-label="Choose ' + u.id + '"' + (BM.picked.indexOf(u.id) >= 0 ? ' checked' : '') + '></label><div class="crm-fit"><b class="t-h2">' + s.total + '</b><span class="meter"><i style="width:' + s.total + '%"></i></span></div><div class="grow"><b>' + u.id + '</b><span>' + u.builder + ', ' + u.bhk + priced(u, ', ') + '</span>' + why(u, l, s) + '</div></li>'; }).join('') + '</ul></div></div>';
    U.enhance(bmRoot);
  }
  if (bmRoot) bind(bmRoot, function (act) {
    var l = byName(BM.buyer), units = BM.picked.map(function (id) { return liveUnits().filter(function (u) { return u.id === id; })[0]; });
    if (act === 'why') { BM.why = true; drawBrokerMatch(); }
    else if (act === 'send') sendBox(l, units, 'Send ' + units.length + (units.length === 1 ? ' project' : ' projects') + ' to ' + l.name);
    else if (act === 'compare') {
      var names = []; units.forEach(function (u) { if (names.indexOf(u.project) < 0) names.push(u.project); });
      if (names.length < 2) return say('Tick homes from two or more projects to compare them.');
      var of = function (p) { return liveUnits().filter(function (u) { return u.project === p && (u.status === 'Available' || u.status === 'Not shared'); }); };
      var range = function (a, fmt) { var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a); return lo === hi ? fmt(lo) : fmt(lo) + ' to ' + fmt(hi); };
      var uniq = function (a) { return a.filter(function (v, k) { return a.indexOf(v) === k; }).join(', '); };
      var line = function (t, fn) { return '<tr><td><b>' + t + '</b></td>' + names.map(function (p) { return '<td class="is-long">' + fn(p, of(p)) + '</td>'; }).join('') + '</tr>'; };
      pop({ title: 'Projects side by side for ' + l.name, wide: true, body: '<div class="table-scroll"><table><thead><tr><th></th>' + names.map(function (p) { return '<th>' + p + '</th>'; }).join('') + '</tr></thead><tbody>' +
        line('Builder', function (p, a) { return a[0].builder; }) + line('Locality', function (p, a) { return uniq(a.map(function (u) { return u.loc; })); }) + line('Bedrooms', function (p, a) { return uniq(a.map(function (u) { return u.bhk; })); }) +
        line('Size', function (p, a) { return range(a.map(function (u) { return u.area; }), function (v) { return v.toLocaleString('en-IN'); }) + ' sq ft'; }) + line('Price', function (p, a) { var known = a.map(function (u) { return u.price; }).filter(function (v) { return v != null; }); return known.length ? range(known, money) : 'Not shared'; }) +
        line('Homes free', function (p, a) { return a[0].status === 'Not shared' ? 'Not shared' : a.length; }) + line('Best fit', function (p, a) { return Math.max.apply(null, a.map(function (u) { return score(u, l).total; })) + ' of 100'; }) +
        line('Offer', function (p, a) { var b = BUILDERS.filter(function (x) { return x.name === a[0].builder; })[0]; return b ? offerOf(b) : 'None'; }) + '</tbody></table></div>' });
    }
  }, function (t) {
    if (t.name === 'buyer') { BM.buyer = t.value; BM.picked = []; BM.why = false; setTimeout(drawBrokerMatch, 0); }
    else if (t.name === 'pick') { if (t.checked) BM.picked.push(t.value); else BM.picked.splice(BM.picked.indexOf(t.value), 1); drawBrokerMatch(); }
  });

  var blRoot = el('bl-root'), blKind = 'All';
  var listings = [
    { title: 'Flat 604, Rainbow Residency', kind: 'Flat', deal: 'Resale', loc: 'Kondapur', bhk: '2 BHK', area: 1140, price: 68, status: 'Available' },
    { title: 'Villa 9, Silver Oaks', kind: 'Villa', deal: 'Resale', loc: 'Tellapur', bhk: '4 BHK or villa', area: 2800, price: 195, status: 'On hold' },
    { title: 'Flat 1202, Sky Court', kind: 'Flat', deal: 'Rent', loc: 'Gachibowli', bhk: '3 BHK', area: 1610, price: 48000, status: 'Available' },
    { title: 'Shop 3, Market Square', kind: 'Shop', deal: 'Rent', loc: 'Miyapur', bhk: 'Not sure', area: 420, price: 36000, status: 'Rented' }
  ];
  function drawListings() {
    if (!blRoot) return;
    var rows = listings.filter(function (x) { return blKind === 'All' || x.deal === blKind; });
    blRoot.innerHTML = '<div class="row">' + ['All', 'Resale', 'Rent'].map(function (k) { return '<button type="button" class="chip" data-act="kind" data-i="' + k + '" aria-pressed="' + (blKind === k) + '">' + k + '</button>'; }).join('') + '</div><div class="card card--pad0">' +
      table(['Home', 'For', 'Kind', 'Locality', ['Size sq ft'], ['Price or rent'], 'Status', ''], rows.map(function (x) { var i = listings.indexOf(x); return '<tr><td><b>' + esc(x.title) + '</b><div class="muted xs">' + (x.bhk === 'Not sure' ? '' : x.bhk) + '</div></td><td>' + tag(x.deal, x.deal === 'Rent' ? 'teal' : 'blue') + '</td><td>' + x.kind + '</td><td>' + esc(x.loc) + '</td><td class="num">' + x.area.toLocaleString('en-IN') + '</td><td class="num">' + (x.deal === 'Rent' ? '₹' + (+x.price).toLocaleString('en-IN') + ' a month' : money(x.price)) + '</td><td>' + tag(x.status, x.status === 'Available' ? 'green' : x.status === 'On hold' ? 'amber' : '') + '</td><td>' + btn('edit', 'Edit', '', 'edit', ' data-i="' + i + '" aria-label="Edit ' + esc(x.title) + '"') + '</td></tr>'; }), 'No listings of this kind yet.') + '</div>';
  }
  function listingBox(x) {
    var v = x || { title: '', kind: 'Flat', deal: 'Resale', loc: '', bhk: '2 BHK', area: '', price: '', status: 'Available' };
    pop({ title: x ? 'Edit listing' : 'Add listing', wide: true, yes: x ? 'Save listing' : 'Add listing',
      body: '<div class="form-grid">' + F('Name of the home', inp('title', v.title, 'Name of the home', ' placeholder="For example: Flat 302, Maple Heights"'), '', true) + F('For', sel('deal', ['Resale', 'Rent'], v.deal, 'For')) + F('Kind', sel('kind', ['Flat', 'Villa', 'Plot', 'Shop', 'Office', 'Other'], v.kind, 'Kind')) + F('Locality', inp('loc', v.loc, 'Locality')) + F('Bedrooms', sel('bhk', ['Not sure', '1 BHK', '2 BHK', '3 BHK', '4 BHK or villa'], v.bhk, 'Bedrooms')) + F('Size in sq ft', inp('area', v.area, 'Size in sq ft', ' type="number"')) + F('Price in ₹ lakh, or rent in ₹ a month', inp('price', v.price, 'Price or rent', ' type="number"')) + F('Status', sel('status', ['Available', 'On hold', 'Sold', 'Rented', 'Blocked'], v.status, 'Status')) + '</div>',
      ok: function () {
        if (!val('title')) return popErr('Enter the name of the home.'); if (!val('loc')) return popErr('Enter the locality.'); if (!(+val('price') > 0)) return popErr('Enter the price or the rent.');
        var t = x || {}; ['title', 'deal', 'kind', 'loc', 'bhk', 'status'].forEach(function (k) { t[k] = val(k); }); t.area = +val('area') || 0; t.price = +val('price'); if (!x) listings.unshift(t); drawListings(); say('Listing saved.');
      } });
  }
  if (blRoot) bind(blRoot, function (act, i) { if (act === 'kind') { blKind = i; drawListings(); } else if (act === 'edit') listingBox(listings[+i]); });
  on('bl-new', function () { listingBox(null); });

  var byRoot = el('by-root'), BY = { b: 'All builders', flag: true, sent: {} };
  function drawStatus() {
    if (!byRoot) return;
    var rows = bstatus.filter(function (x) { return BY.b === 'All builders' || x.builder === BY.b; });
    var follow = BUILDERS.filter(function (b) { return BY.b === 'All builders' || b.name === BY.b; }).map(function (b) {
      var who = bstatus.filter(function (x) { return x.builder === b.name && x.status !== 'Booked'; });
      return '<li><span class="tile">' + ico('building') + '</span><div class="grow"><b>' + b.name + '</b><span>' + (who.length ? 'Today: follow up ' + who.map(function (x) { return x.buyer; }).join(', ') + '.' : 'Nothing to follow up.') + '</span></div>' + (who.length ? BY.sent[b.name] ? tag('Asked just now', 'blue') : btn('askb', 'Ask for update', '', 'send', ' data-i="' + b.name + '"') : '') + '</li>';
    }).join('');
    byRoot.innerHTML = (BY.flag && aiOn() ? '<div class="alert alert--amber" data-ai>' + ico('alert') + '<div><b>Vertex Infra has not updated a buyer’s status for 12 days.</b><div class="row t-gap">' + btn('askb', 'Ask for update', '', 'send', ' data-i="Vertex Infra"') + btn('flagoff', 'Dismiss', 'btn--ghost') + '</div></div></div>' : '') +
      '<div class="card card--pad0"><div class="toolbar"><h3 class="t-h2">Every buyer, every builder</h3><div class="end">' + sel('b', ['All builders'].concat(BUILDERS.map(function (x) { return x.name; })), BY.b, 'Builder') + '</div></div>' +
      table(['Buyer', 'Builder', 'Project', 'Unit', 'Status', 'Last update'], rows.map(function (x) { return '<tr data-act="buyer" data-i="' + x.buyer + '"><td><button type="button" class="crm-link" data-act="buyer" data-i="' + x.buyer + '">' + person(x.buyer, '') + '</button></td><td>' + x.builder + '</td><td>' + x.project + '</td><td>' + x.unit + '</td><td>' + tag(x.status, TONE[x.status]) + '</td><td>' + x.when + '</td></tr>'; })) + '</div>' +
      '<div class="grid-2">' + card('Daily follow-up', aiOn() ? '<ul class="rows crm-wrap" data-ai="summary">' + follow + '</ul>' : aiOff()) + card('Latest offers', aiOn() ? '<ul class="rows crm-wrap">' + BUILDERS.map(function (b) { return '<li><div class="grow"><b>' + b.name + '</b><span>' + b.offer + '</span></div></li>'; }).join('') + '</ul><p class="note">Summarised by AI from what each builder shared. Check the offer terms before you tell a buyer.</p>' : aiOff()) + '</div>';
    U.enhance(byRoot);
  }
  if (byRoot) bind(byRoot, function (act, i) {
    if (act === 'askb') { BY.sent[i] = 1; if (i === 'Vertex Infra') BY.flag = false; drawStatus(); say('Update request added for ' + i + '.'); }
    else if (act === 'flagoff') { BY.flag = false; drawStatus(); }
    else if (act === 'buyer') openLead(i);
  }, function (t) { if (t.name === 'b') { BY.b = t.value; setTimeout(drawStatus, 0); } });

  var brRoot = el('br-root'), brExtra = el('broker-extra');
  function pct(a, b) { return b ? Math.round(a / b * 100) + '%' : '0%'; }
  function drawResults() {
    if (brRoot) {
      var best = BUILDERS.slice().sort(function (a, b) { return b.booked / b.sent - a.booked / a.sent; });
      var projects = [['Skyline Towers', 'Sunrise Developers', 22, 11, 3], ['Green Meadows', 'Sunrise Developers', 14, 5, 1], ['Lake Vista', 'Sunrise Developers', 6, 2, 0], ['Palm Grove', 'Aster Homes', 17, 7, 1], ['Orchid Park', 'Vertex Infra', 21, 6, 2]];
      var total = values.reduce(function (s, v) { return s + v.value; }, 0);
      brRoot.innerHTML = card('By builder', table(['Builder', ['Leads sent'], ['Visits'], ['Bookings'], ['Conversion']], BUILDERS.map(function (b) { return '<tr><td><b>' + b.name + '</b></td><td class="num">' + b.sent + '</td><td class="num">' + b.visits + '</td><td class="num">' + b.booked + '</td><td class="num">' + pct(b.booked, b.sent) + '</td></tr>'; })) + '<p class="note">Best converting builder: ' + best[0].name + ', ' + pct(best[0].booked, best[0].sent) + '.</p>') +
        card('By project', table(['Project', 'Builder', ['Leads sent'], ['Visits'], ['Bookings'], ['Conversion']], projects.map(function (p) { return '<tr><td><b>' + p[0] + '</b></td><td>' + p[1] + '</td><td class="num">' + p[2] + '</td><td class="num">' + p[3] + '</td><td class="num">' + p[4] + '</td><td class="num">' + pct(p[4], p[2]) + '</td></tr>'; })) + '<p class="note">Best converting project: Skyline Towers, 14%.</p>') +
        '<div class="grid-2">' + card('Team performance', '<ol class="rows">' + [['Asha Varma', '34 leads, 3 bookings'], ['Naveen Goud', '29 leads, 2 bookings'], ['Rekha Iyer', '17 leads, 1 booking']].map(function (a, i) { return '<li><span class="rank-no">' + (i + 1) + '</span>' + avatar(a[0]) + '<div class="grow"><b>' + a[0] + '</b><span>' + a[1] + '</span></div></li>'; }).join('') + '</ol>') +
        card('Bookings this month', '<p class="t-h1">' + values.length + ' bookings, ' + money(total) + '</p><ul class="rows crm-wrap">' + values.map(function (v) { return '<li><span class="tile tile--green">' + ico('rupee') + '</span><div class="grow"><b>' + esc(v.buyer) + ', ' + money(v.value) + '</b><span>' + esc(v.builder + ', ' + v.project + ' ' + v.unit + ', ' + v.date) + '</span></div></li>'; }).join('') + '</ul>') + '</div>';
    }
    if (brExtra) brExtra.innerHTML = '<div class="grid-2">' + card('Bookings this month', '<p class="t-h1">' + values.length + ' bookings, ' + money(values.reduce(function (s, v) { return s + v.value; }, 0)) + '</p><p class="note">Values you record are for reports only. VelBEE does not work out or pay commission.</p><div class="row">' + btn('record', 'Record booking value', '', 'rupee') + '<a class="btn" href="#brokerreport">See results</a></div>') +
      card('Team this month', '<ol class="rows">' + [['Asha Varma', '34 leads, 3 bookings', 90], ['Naveen Goud', '29 leads, 2 bookings', 62], ['Rekha Iyer', '17 leads, 1 booking', 34]].map(function (a, i) { return '<li><span class="rank-no">' + (i + 1) + '</span>' + avatar(a[0]) + '<div class="grow"><b>' + a[0] + '</b><span>' + a[1] + '</span></div><span class="meter"><i style="width:' + a[2] + '%"></i></span></li>'; }).join('') + '</ol>') + '</div>';
  }
  function recordBox() {
    var proj = function (b) { return BUILDERS.filter(function (x) { return x.name === b; })[0].projects; };
    pop({ title: 'Record booking value', wide: true, yes: 'Save record', body: '<div class="form-grid">' + F('Buyer', sel('buyer', bstatus.map(function (x) { return x.buyer; }), bstatus[0].buyer, 'Buyer')) + F('Builder', sel('builder', BUILDERS.map(function (x) { return x.name; }), BUILDERS[0].name, 'Builder')) + F('Project', '<div id="rec-proj">' + sel('project', proj(BUILDERS[0].name), '', 'Project') + '</div>') + F('Unit', inp('unit', '', 'Unit', ' placeholder="A-1403"')) + F('Value in ₹ lakh', inp('value', '', 'Value in lakh', ' type="number"')) + F('Booking date', sel('date', ['13 December', '12 December', '11 December', '10 December', '5 December', '1 December'], '13 December', 'Booking date')) + '</div><p class="note">For your reports only. No commission is calculated or paid.</p>',
      change: function (t) { if (t.name === 'builder') { var p = proj(t.value); setTimeout(function () { var box = $('#rec-proj', popBox); box.innerHTML = sel('project', p, p[0], 'Project'); U.enhance(box); }, 0); } },
      ok: function () {
        if (!val('unit')) return popErr('Enter the unit.'); if (!(+val('value') > 0)) return popErr('Enter the value in lakh, such as 109.');
        var v = { buyer: val('buyer'), builder: val('builder'), project: val('project'), unit: val('unit'), value: +val('value'), date: val('date') };
        if (values.some(function (x) { return x.builder === v.builder && x.project === v.project && x.unit === v.unit; })) return popErr('A value is already recorded for this unit.');
        values.push(v); var s = bstatus.filter(function (x) { return x.buyer === v.buyer; })[0]; if (s) s.status = 'Booked'; drawResults(); drawStatus(); say('Booking value recorded.');
      } });
  }
  if (brExtra) bind(brExtra, function (act) { if (act === 'record') recordBox(); });
  on('br-record', recordBox);

  function drawBrokerHome() {
    var li = d.querySelector('#v-broker .dash > .s4 .rows li'); if (!li || !window.vbPartners) return;
    var b = BUILDERS[0], p = projectsOf(b).length, u = liveUnits().filter(function (x) { return x.builder === b.name; }).length;
    $('.grow span', li).textContent = p ? p + (p === 1 ? ' project, ' : ' projects, ') + u + (u === 1 ? ' unit shared' : ' units shared') : 'Nothing is shared with you now';
  }

  /* ================= duplicates: each pair is merged or kept on its own ================= */
  function P(name, phone, email, source, when, owner) { return { name: name, phone: phone, email: email, source: source, when: when, owner: owner }; }
  var pairs = [
    { why: 'Same phone, +91 98480 12345', sure: 'Very likely', tone: 'red', a: P('Priya Sharma', '+91 98480 12345', 'priya.sharma@mail.example', '99acres', 'today', 'Ravi Kumar'), b: P('Kavita Rao', '+91 98480 12345', 'kavita.rao@mail.example', 'Walk-in', 'Expo import, row 88', 'Sneha N.') },
    { why: 'Same email, close name', sure: 'Very likely', tone: 'red', a: P('Arjun Reddy', '+91 99890 44120', 'arjun.r@mail.example', 'MagicBricks', '2 December', 'Sneha N.'), b: P('Arjun K. Reddy', '+91 99890 44199', 'arjun.r@mail.example', 'Meta ads', '9 December', 'Sanjay Rao') },
    { why: 'Same phone, different email', sure: 'Likely', tone: 'amber', a: P('Neha Kapoor', '+91 97010 66231', 'neha.k@mail.example', 'Instagram', '28 November', 'Ravi Kumar'), b: P('Neha K.', '+91 97010 66231', 'nehak.homes@mail.example', 'Walk-in', '6 December', 'Sneha N.') },
    { why: 'Same name and project, different phone', sure: 'Possible', tone: 'line', a: P('Amit Mehta', '+91 98490 20934', 'amit.mehta@mail.example', 'Call', '5 December', 'Sanjay Rao'), b: P('Amit Mehta', '+91 98490 77310', '', 'Broker', '11 December, PropNest', 'Sanjay Rao'), broker: 'PropNest Advisors' }
  ];
  var dupRoot = el('a-dup-root');
  function myPairs() { return pairs.filter(function (q) { return !isAgent() || q.a.owner === AGENT || q.b.owner === AGENT; }); }
  function drawDup() {
    if (!dupRoot) return;
    var rows = myPairs(), sub = $('#v-duplicates .app-bar .muted');
    var say2 = rows.length ? rows.length + (rows.length === 1 ? ' pair looks' : ' pairs look') + ' like the same buyer' : 'No pairs to check';
    if (sub) sub.textContent = say2;
    var who = function (p) { return '<div class="person">' + avatar(p.name) + '<div><b>' + esc(p.name) + '</b><span>' + esc(p.phone) + '</span><span>' + src(p.source) + ' ' + esc(p.when + ', owner ' + p.owner.split(' ')[0]) + '</span></div></div>'; };
    dupRoot.innerHTML = '<div class="card card--pad0">' + (rows.length ? table(['First lead', 'Second lead', 'Why they match', ''], rows.map(function (q) {
      var i = pairs.indexOf(q), names = q.a.name + ' and ' + q.b.name;
      return '<tr><td>' + who(q.a) + '</td><td>' + who(q.b) + '</td><td class="is-long">' + tag(q.sure, q.tone) + '<div>' + esc(q.why) + '</div></td><td><div class="stack">' + btn('nodup', 'Not a duplicate', '', '', ' data-i="' + i + '" aria-label="' + esc(names) + ' are not the same buyer"') + btn('dmerge', 'Merge', '', 'users', ' data-i="' + i + '" aria-label="Merge ' + esc(names) + '"' + perm('delete')) + '</div></td></tr>';
    })) + '<div class="table-foot"><span>' + rows.length + (rows.length === 1 ? ' pair' : ' pairs') + ' to check. New leads are checked as they arrive.</span></div>'
      : '<div class="state">' + ico('check') + '<b>No duplicates to check</b><p>New leads are checked as they arrive.</p><a class="btn" href="#leads">Open leads</a></div>') + '</div>';
  }
  function mergePair(q) {
    var a = q.a, b = q.b, FIELDS2 = [['name', 'Name'], ['phone', 'Phone'], ['email', 'Email'], ['source', 'Source'], ['owner', 'Owner']];
    var rows = FIELDS2.map(function (f) {
      var va = a[f[0]], vb = b[f[0]];
      var inner = va === vb || !vb ? '<span>' + esc(va || 'None') + (vb ? ' <span class="muted xs">Same on both</span>' : '') + '</span>'
        : f[0] === 'owner' && q.broker ? '<span>' + esc(va) + ' <span class="muted xs">The first owner stays</span></span>'
          : radio('d-' + f[0], 'a', !!va, va || 'None') + radio('d-' + f[0], 'b', !va, vb);
      return '<div class="field"><span class="label">' + f[1] + '</span><div class="row row--lg">' + inner + '</div></div>';
    }).join('');
    pop({ title: 'Merge ' + a.name + ' and ' + b.name, wide: true, yes: 'Merge leads', body: '<p class="muted">Choose the value to keep. Every call, chat and note from both leads stays.' + (q.broker ? ' ' + esc(q.broker) + ' is told that the buyer was already yours.' : '') + '</p>' + rows,
      ok: function () {
        var keep = {}; FIELDS2.forEach(function (f) { keep[f[0]] = val('d-' + f[0]) === 'b' ? b[f[0]] : a[f[0]] || b[f[0]]; });
        var x = byName(a.name);
        if (x) {
          var other = b.name !== a.name ? byName(b.name) : null;
          if (other) { x.notes = x.notes.concat(other.notes); x.feed = x.feed.concat(other.feed); leads.splice(leads.indexOf(other), 1); BOARD.remove(other.name); }
          x.name = keep.name; x.phone = keep.phone; x.email = keep.email; x.source = keep.source; x.owner = keep.owner;
          x.touches.push({ date: b.when, source: b.source, campaign: 'None', utm: '', click: '' });
          x.feed.unshift(['users', '', 'Merged with ' + b.name, 'Just now, by ' + me(), 'Phone ' + b.phone + (b.email ? ', email ' + b.email : '')]);
        }
        pairs.splice(pairs.indexOf(q), 1); drawDup(); drawLeads(); drawLead(); say(a.name + ' and ' + b.name + ' are now one lead.');
      } });
  }
  if (dupRoot) bind(dupRoot, function (act, i) {
    var q = pairs[+i]; if (!q) return;
    if (act === 'dmerge') mergePair(q);
    else if (act === 'nodup') { pairs.splice(+i, 1); drawDup(); say(q.a.name + ' and ' + q.b.name + ' are kept as two leads.'); }
  });
  on('a-dup-check', function () { var n = myPairs().length; say(n ? 'Checked again. ' + n + (n === 1 ? ' pair' : ' pairs') + ' to look at.' : 'Checked again. No new pairs.'); });

  /* ================= notifications ================= */
  on('a-nt-read', function () {
    var v = el('v-notifications');
    $$('li.is-new', v).forEach(function (li) { li.classList.remove('is-new'); });
    var panel = $('[data-panel="a-nt:unread"]', v); if (panel) panel.innerHTML = '<div class="state">' + ico('checks') + '<b>Nothing unread</b><p>New alerts show here.</p></div>';
    var count = $('[data-tab="unread"] .count', v); if (count) count.remove();
    var sub = $('.app-bar .muted', v); if (sub) sub.textContent = '0 unread';
    var bell = el('bell-count'); if (bell) { bell.hidden = true; bell.textContent = '0'; var b = bell.closest('a, button'); if (b) b.setAttribute('aria-label', 'Notifications, none unread'); }
    el('a-nt-read').disabled = true; say('All notifications marked as read.');
  });

  /* ================= what a role sees outside this file's own lists ================= */
  var WHO = { admin: ['Ravi Kumar', 'RK', 'Workspace admin'], leader: ['Ravi Kumar', 'RK', 'Team leader'], agent: [AGENT, 'SR', 'Agent'] };
  function roleChrome() {
    var w = WHO[window.vbState ? window.vbState.role() : 'admin'];
    $$('.rail-me').forEach(function (a) { $('.avatar', a).textContent = w[1]; $('.rail-text b', a).textContent = w[0]; $('.rail-text span', a).textContent = w[2]; a.dataset.tip = w[0]; });
    $$('#v-notifications li [data-name]').forEach(function (b) { var x = byName(b.dataset.name); b.closest('li').classList.toggle('crm-notmine', isAgent() && !(x && x.owner === AGENT)); });
    pipeRole();
  }
  /* pipeline and deal list: own deals only, and no booking or deal values without the permission */
  var pipeView = el('v-pipeline'), dealsView = el('v-deals');
  function text(node, v) { if (node.textContent !== v) node.textContent = v; }
  function pipeRole() {
    var a = isAgent();
    if (pipeView) {
      $$('.deal, .e-lost', pipeView).forEach(function (c) {
        var nm = c.dataset.name || ($('.name', c) || {}).textContent, l = byName(nm), av = $('.avatar', c);
        var own = !a || (av && av.textContent.trim() === 'SR') || !!(l && l.owner === AGENT);
        if (c.classList.contains('crm-notmine') === own) c.classList.toggle('crm-notmine', !own);
      });
      $$('.board .col', pipeView).forEach(function (col) {
        var n = $('.col-head .count', col); if (!n) return;
        if (a) { if (n.dataset.was === undefined) n.dataset.was = n.textContent; text(n, String($$('.deal:not(.crm-notmine):not(.e-off), .e-lost:not(.crm-notmine):not(.e-off)', col).length)); }
        else if (n.dataset.was !== undefined) { n.textContent = n.dataset.was; delete n.dataset.was; }
      });
      var sub = $('.app-bar .muted', pipeView);
      if (sub) {
        if (a) { if (!/of your deals$/.test(sub.textContent)) sub.dataset.was = sub.textContent; text(sub, $$('.deal:not(.crm-notmine):not(.e-off), .e-lost:not(.crm-notmine):not(.e-off)', pipeView).length + ' of your deals'); }
        else if (/of your deals$/.test(sub.textContent)) sub.textContent = sub.dataset.was;
      }
    }
    if (dealsView) {
      var at = $$('thead th', dealsView).map(function (h) { return h.textContent.trim(); }).indexOf('Value');
      if (at >= 0) $$('tr', dealsView).forEach(function (tr) { var c = tr.cells[at]; if (c && c.classList.contains('crm-notmine') !== a) c.classList.toggle('crm-notmine', a); });
    }
    if (dealsView && a) {
      var shown = 0;
      $$('tbody tr', dealsView).forEach(function (tr) { var own = $$('td', tr).some(function (c) { return c.textContent === AGENT; }); if (own) shown++; if (tr.classList.contains('crm-notmine') === own) tr.classList.toggle('crm-notmine', !own); });
      var foot = $('.table-foot span', dealsView); if (foot) text(foot, 'Showing ' + shown + ' of your deals');
    }
  }
  if (window.MutationObserver) [pipeView, dealsView].forEach(function (v) { if (v) new MutationObserver(function () { if (isAgent()) pipeRole(); }).observe(v, { childList: true, subtree: true, characterData: true }); });

  /* ================= the broker workspace has its own side menu ================= */
  var BROKER_VIEWS = ['broker', 'brokerbuilders', 'brokerconnect', 'brokermatch', 'brokerlistings', 'brokerbuyers', 'brokerreport'];
  /* everyday pages a broker opens from the broker side menu; any other page shows the builder menu again */
  var SHARED = ['lead', 'leads', 'contact', 'contacts', 'pipeline', 'deals', 'visits', 'visitlist', 'inbox', 'calls', 'notifications', 'start', 'import', 'noaccess'];
  var brokerMode = false;
  /* sign-up and New workspace say which kind of company was made */
  var company = null;
  d.addEventListener('vb:workspace', function (e) {
    var w = e.detail || {};
    company = { broker: w.kind === 'Broker', name: w.name || '' };
    brokerMode = company.broker;
    workspace();
  });
  function startPage() {
    var v = el('v-start'); if (!v) return;
    var broker = !!company && company.broker, b = el('a-start-builder'), k = el('a-start-broker');
    if (b) b.hidden = broker; if (k) k.hidden = !broker;
    var sub = $('.app-bar .muted', v); if (sub) sub.textContent = broker ? '1 of 6 steps done. About 20 minutes left.' : '4 of 6 steps done. About 10 minutes left.';
  }
  function workspace() {
    var h = (location.hash || '#dashboard').slice(1), shell = el('shell'), rail = $('.rail--side', shell); if (!rail) return;
    /* a broker company's home is the broker home */
    if (company && company.broker && h === 'dashboard') { location.replace('#broker'); return; }
    if (BROKER_VIEWS.indexOf(h) >= 0) brokerMode = true; else if (!(company && company.broker) && SHARED.indexOf(h) < 0) brokerMode = false;
    startPage();
    shell.classList.toggle('is-broker', brokerMode);
    var ws = $('.rail-ws', rail);
    var wsName = company && company.broker === brokerMode && company.name ? company.name : brokerMode ? 'Lake Vista Realty' : 'Sunrise Developers';
    if (ws) { $('.avatar', ws).textContent = initials(wsName); $('b', ws).textContent = wsName; $('.rail-text span', ws).textContent = brokerMode ? 'Broker workspace' : 'Builder workspace'; ws.dataset.tip = $('b', ws).textContent; }
    var home = $('a[data-tip="Dashboard"]', rail) || $('a[data-tip="Broker home"]', rail);
    if (brokerMode && !$('.crm-broker', rail)) {
      var links = [['brokerbuilders', 'building', 'Builders'], ['brokermatch', 'checks', 'Match'], ['brokerlistings', 'tag', 'My listings'], ['brokerbuyers', 'users', 'Buyer status'], ['brokerreport', 'report', 'Results']];
      var box = d.createElement('div'); box.className = 'crm-broker';
      box.innerHTML = '<span class="rail-grp"><span class="rail-text">Broker</span></span>' + links.map(function (l) { return '<a href="#' + l[0] + '" data-tip="' + l[2] + '"><svg class="ico ico--lg" aria-hidden="true"><use href="#i-' + l[1] + '"/></svg><span class="rail-text">' + l[2] + '</span></a>'; }).join('');
      home.parentNode.insertBefore(box, home.nextSibling);
    }
    if (home) { home.setAttribute('href', brokerMode ? '#broker' : '#dashboard'); $('.rail-text', home).textContent = brokerMode ? 'Broker home' : 'Dashboard'; home.dataset.tip = brokerMode ? 'Broker home' : 'Dashboard'; if (h === 'broker' || h === 'dashboard') home.setAttribute('aria-current', 'page'); else home.removeAttribute('aria-current'); }
    /* hide side-menu headings that have nothing under them in the broker workspace */
    $$('.rail-grp', rail).forEach(function (g) {
      if (g.parentNode.classList.contains('crm-broker')) return;
      var n = g.nextElementSibling, seen = false;
      while (n && !n.classList.contains('rail-grp')) { if (n.tagName === 'A' && getComputedStyle(n).display !== 'none') seen = true; n = n.nextElementSibling; }
      g.hidden = brokerMode && !seen;
    });
    $$('.crm-broker a', rail).forEach(function (a) { if (a.getAttribute('href') === '#' + h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }

  /* ================= draw, and redraw when a page opens ================= */
  function drawAll() { drawDup(); drawLeads(); drawLead(); drawRecycle(); drawHeld(); drawContacts(); drawContact(); drawOrgs(); drawOrg(); drawPortal(); drawDash(); drawBrief(); drawStart(); drawRules(); drawTeam(); drawRulesAi(); drawMatch(); drawRoom(); drawSources(); drawBuilder(); drawSales(); drawBuilders(); drawBrokerMatch(); drawListings(); drawStatus(); drawResults(); }
  drawAll();
  window.addEventListener('hashchange', function () {
    var h = location.hash.slice(1);
    /* AI settings may have changed since a page was drawn */
    if (h === 'lead') drawLead(); else if (h === 'contacts') drawContacts(); else if (h === 'contact') drawContact(); else if (h === 'briefing') drawBrief(); else if (h === 'matching') drawMatch(); else if (h === 'salescontrol') drawSales(); else if (h === 'buyerroom') drawRoom(); else if (h === 'leadrules') { drawRulesAi(); drawRules(); } else if (h === 'builder') drawBuilder(); else if (h === 'brokerbuilders') drawBuilders(); else if (h === 'broker') drawBrokerHome(); else if (h === 'brokermatch') drawBrokerMatch(); else if (h === 'brokerbuyers') drawStatus(); else if (h === 'leads') { firmFilter(); drawLeads(); } else if (h === 'dashboard') drawDash(); else if (h === 'duplicates') drawDup();
    workspace();
    if (h === 'pipeline' || h === 'deals' || h === 'notifications') setTimeout(roleChrome, 0);
  });
  /* the role preview in the top bar */
  d.addEventListener('vb:role', function () { LS.sel = {}; LS.page = 0; LS.f = {}; CS.sel = []; CS.page = 0; if (!mine(current) && location.hash.slice(1) !== 'lead') current = leads.filter(mine)[0] || current; drawAll(); roleChrome(); });
  d.addEventListener('vb:tags', function () { drawLead(); });
  d.addEventListener('vb:ai', function () { drawLeads(); drawLead(); drawContacts(); drawContact(); drawPortal(); drawBrief(); if (imRoot) drawClean(); });
  /* other page scripts load after this one */
  window.addEventListener('load', function () { drawLead(); drawContact(); drawBuilder(); drawBuilders(); drawBrokerMatch(); drawBrokerHome(); roleChrome(); });
  workspace();
})();
