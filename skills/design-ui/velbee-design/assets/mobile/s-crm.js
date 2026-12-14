/* Leads (one lead, contacts, organisations, tools), pipeline, tasks, calendar and site visits.
   Same people, figures and actions as the Workspace. Sheet, menu and action ids start with crm_. */
(function () {
  var D = M.data, esc = M.esc, ico = M.ico, enc = encodeURIComponent;
  var TODAY = 13, ME = 'Ravi Kumar';
  var PEOPLE = D.team, PROJECTS = D.projects.map(function (p) { return p.name; });
  var LOST = ['Budget', 'Location does not suit', 'Bought elsewhere', 'Loan not approved', 'Plan postponed', 'Not reachable'];

  var css = document.createElement('style');
  css.textContent =
    '.m-device .m-card--lime .btn{color:var(--color-lime-ink);border-color:var(--color-lime-ink);background:transparent}.m-device .m-card .field+.btn{margin-top:var(--space-sm)}' +
    '.crm-feed time+.m-link{display:flex;width:fit-content}.crm-2x2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-xs)}' +
    '.crm-top{display:flex;gap:var(--space-sm);align-items:center}.crm-top .m-grow{flex:1;min-width:0}.crm-top h2{font-size:var(--text-lg)}' +
    '.crm-tags{display:flex;flex-wrap:wrap;gap:var(--space-2xs);align-items:center}' +
    '.crm-score{display:grid;justify-items:center;gap:var(--space-3xs);min-width:56px;min-height:64px;border:0;background:none;color:inherit;padding:0;cursor:pointer;font-size:var(--text-2xs)}' +
    '.crm-journey{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-2xs);list-style:none;margin:var(--space-sm) 0 0;padding:0}' +
    '.crm-journey li{border-top:3px solid var(--color-paper-3);padding-top:var(--space-2xs);font-size:var(--text-2xs);color:var(--color-muted)}' +
    '.crm-journey li.done{border-top-color:var(--color-brand-500);color:var(--color-ink)}.crm-journey li.now{border-top-color:var(--color-lime-600);color:var(--color-ink);font-weight:600}' +
    '.crm-acts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-xs)}' +
    '.crm-acts button{display:grid;justify-items:center;gap:var(--space-2xs);min-height:64px;padding:var(--space-xs) var(--space-3xs);border:0;border-radius:var(--radius-input);background:var(--color-surface);color:inherit;font-size:var(--text-xs);font-weight:500;cursor:pointer}' +
    '.crm-acts button.is-main{background:var(--color-brand-700);color:var(--color-accent-ink)}' +
    '.crm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-sm);margin:0}' +
    '.crm-grid dt{font-size:var(--text-xs);color:var(--color-muted)}.crm-grid dd{margin:0;font-weight:500;overflow-wrap:anywhere}' +
    '.crm-feed{list-style:none;margin:0;padding:0}.crm-feed li{display:flex;gap:var(--space-sm);position:relative;padding-bottom:var(--space-md)}' +
    '.crm-feed li:last-child{padding-bottom:0}.crm-feed li:not(:last-child)::before{content:"";position:absolute;left:17px;top:38px;bottom:2px;width:1px;background:var(--color-rule)}' +
    '.crm-feed .m-tile{width:36px;height:36px}.crm-feed li>div{flex:1;min-width:0}.crm-feed b{font-weight:500;font-size:var(--text-sm);display:block}.crm-feed time{font-size:var(--text-xs);color:var(--color-muted)}' +
    '.crm-quote{margin:var(--space-2xs) 0 0;padding:var(--space-xs) var(--space-sm);border-radius:var(--radius-sm);background:var(--color-paper-2);font-size:var(--text-sm)}' +
    '.crm-item{padding:var(--space-sm) 0;border-bottom:var(--rule-hair) solid var(--color-rule)}.crm-item:last-of-type{border-bottom:0}.crm-item>*+*{margin-top:var(--space-2xs)}' +
    '.crm-line{display:flex;gap:var(--space-sm);align-items:center;justify-content:space-between}.crm-line>.m-grow{flex:1;min-width:0;display:grid}' +
    '.crm-line b{font-weight:500;overflow-wrap:anywhere}' +
    '.crm-mini{display:inline-grid;place-items:center;min-width:44px;height:44px;flex-shrink:0;border:0;border-radius:var(--radius-pill);background:var(--color-paper-2);color:inherit;cursor:pointer}' +
    '.crm-card>*+*{margin-top:var(--space-sm)}.m-card>.m-btns,.m-card>*+.m-btns{margin-top:var(--space-sm)}.m-card>.m-muted+*,.m-card>.m-facts+*{margin-top:var(--space-sm)}' +
    '.crm-deal{display:block;width:100%;border:0;background:none;color:inherit;text-align:left;padding:0;cursor:pointer;min-height:48px}' +
    '.crm-money{font-size:var(--text-lg);font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.crm-stages{display:flex;gap:var(--space-xs);overflow-x:auto;scrollbar-width:none}' +
    '.crm-stages button{flex:0 0 auto;display:grid;text-align:left;gap:var(--space-3xs);min-width:104px;min-height:60px;padding:var(--space-xs) var(--space-sm);border:0;border-radius:var(--radius-input);background:var(--color-surface);color:inherit;font-size:var(--text-xs);cursor:pointer}' +
    '.crm-stages strong{font-size:var(--text-xl);line-height:1.1;font-variant-numeric:tabular-nums}.crm-stages button[aria-selected="true"]{background:var(--color-brand-700);color:var(--color-accent-ink)}' +
    '.crm-days{display:flex;gap:var(--space-2xs);overflow-x:auto;scrollbar-width:none}' +
    '.crm-days button,.crm-month button{display:grid;justify-items:center;align-content:center;gap:var(--space-3xs);border:0;border-radius:var(--radius-input);background:var(--color-surface);color:inherit;cursor:pointer;font-size:var(--text-2xs);padding:0}' +
    '.crm-days button{flex:0 0 46px;height:64px}.crm-days strong,.crm-month strong{font-size:var(--text-md);font-weight:600}' +
    '.crm-month{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--space-3xs);text-align:center;font-size:var(--text-2xs);color:var(--color-muted)}' +
    '.crm-month button{height:46px;color:var(--color-ink)}.crm-month button.is-out{background:none;color:var(--color-muted)}' +
    '.crm-days button.is-today,.crm-month button.is-today{box-shadow:inset 0 0 0 2px var(--color-lime-600)}' +
    '.crm-days button[aria-pressed="true"],.crm-month button[aria-pressed="true"]{background:var(--color-brand-700);color:var(--color-accent-ink)}' +
    '.crm-dots{display:flex;gap:2px;height:6px}.crm-dots i{width:6px;height:6px;border-radius:var(--radius-pill);background:var(--st-amber)}.crm-dots i.t{background:var(--st-blue)}.crm-dots i.r{background:var(--st-red)}.crm-dots i.g{background:var(--st-green)}' +
    '.crm-ev{display:flex;gap:var(--space-sm);align-items:stretch;width:100%;border:0;background:var(--color-surface);color:inherit;text-align:left;border-radius:var(--radius-input);padding:var(--space-sm);min-height:64px;cursor:pointer}' +
    '.crm-ev i{width:4px;border-radius:var(--radius-pill);background:var(--st-amber);flex-shrink:0}.crm-ev--t i{background:var(--st-blue)}.crm-ev--r i{background:var(--st-red)}.crm-ev--g i{background:var(--st-green)}' +
    '.crm-ev time{width:60px;flex-shrink:0;font-size:var(--text-sm);font-weight:600}.crm-ev span{flex:1;min-width:0;display:grid}.crm-ev b{font-weight:500}.crm-ev small{color:var(--color-muted);font-size:var(--text-xs)}' +
    '.crm-day{font-size:var(--text-sm);font-weight:600;padding-top:var(--space-2xs)}' +
    '.crm-task{display:flex;align-items:center;gap:var(--space-2xs);border-bottom:var(--rule-hair) solid var(--color-rule);padding-left:var(--space-sm)}.crm-task:last-child{border-bottom:0}' +
    '.m-device .crm-task .check{min-width:44px;justify-content:center}.crm-task .m-row{border:0;flex:1;min-width:0;padding-left:var(--space-2xs)}.crm-task.is-done b{text-decoration:line-through;color:var(--color-muted)}' +
    '.crm-fit{display:flex;gap:var(--space-sm);align-items:center}.crm-fit strong{font-size:var(--text-xl);min-width:40px}.crm-fit .meter{flex:1}' +
    '.m-device .crm-switch{display:flex;justify-content:space-between;align-items:center;gap:var(--space-sm);min-height:48px}' +
    '.crm-slots{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-2xs)}.crm-slots span{display:grid;text-align:center;border-radius:var(--radius-sm);background:var(--color-paper-2);padding:var(--space-2xs) 0;font-size:var(--text-xs)}.crm-slots span.full{background:var(--st-red-bg);color:var(--st-red-fg)}';
  document.head.appendChild(css);

  /* ---------- small helpers ---------- */
  function money(l) { if (l === '' || l == null) return 'Not set'; if (l < 1) return '₹' + Math.round(l * 100000).toLocaleString('en-IN'); return l >= 100 ? '₹' + (l / 100).toFixed(2).replace(/\.?0+$/, '') + ' Cr' : '₹' + l + ' L'; }
  var WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  function wd(n) { return WD[((n % 7) + 7) % 7]; }
  function dt(n) { if (n < 1) return (30 + n) + ' Nov'; if (n > 31) return (n - 31) + ' Jan'; return n + ' Dec'; }
  function day(n) { return n === TODAY ? 'Today' : wd(n) + ' ' + dt(n); }
  function mins(t) { var m = /(\d+):(\d+) (am|pm)/.exec(t) || [0, 10, 0, 'am']; return (+m[1] % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2]; }
  function first(n) { return n.split(' ')[0]; }
  function seg(act, list, cur, label) { return '<div class="m-seg" role="tablist" aria-label="' + esc(label) + '">' + list.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t[0] === cur) + '" data-act="' + act + '" data-arg="' + esc(t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>'; }
  function chips(act, list, cur) { return '<div class="m-chips">' + list.map(function (c) { var v = Array.isArray(c) ? c[0] : c, t = Array.isArray(c) ? c[1] : c; return '<button type="button" class="chip" aria-pressed="' + (v === cur) + '" data-act="' + act + '" data-arg="' + esc(v) + '">' + esc(t) + '</button>'; }).join('') + '</div>'; }
  function mini(icon, label, o) { return '<button type="button" class="crm-mini" aria-label="' + esc(label) + '"' + M.at(o) + '>' + ico(icon) + '</button>'; }
  function card(title, body, extra) { return M.card(title, body, extra); }
  function empty(text) { return '<p class="m-muted">' + esc(text) + '</p>'; }
  function none(icon, title, text, extra) { return '<div class="m-state">' + M.tile(icon) + '<h2>' + esc(title) + '</h2><p class="m-muted">' + esc(text) + '</p>' + (extra || '') + '</div>'; }
  function swRow(label, sub, on, act, arg) { return '<label class="m-row"><span class="m-grow"><b>' + esc(label) + '</b>' + (sub ? '<span class="m-sub">' + esc(sub) + '</span>' : '') + '</span><span class="switch"><input type="checkbox" role="switch"' + (on ? ' checked' : '') + ' data-act="' + act + '" data-arg="' + esc(arg == null ? '' : arg) + '" aria-label="' + esc(label) + '"></span></label>'; }
  /* a question with its own change to the data */
  function ask(title, text, ok, fn, done, then) { M.show({ title: title, body: '<p>' + esc(text) + '</p>', ok: ok, danger: /delete|remove|cancel|revoke|disconnect|missed/i.test(ok), center: true, done: done, onOk: function () { fn(); M.paint(); }, then: then }); }
  function redraw(msg) { M.paint(); if (msg) M.toast(msg); }
  /* a sheet that saves: onOk changes the data, then the screen is drawn again */
  function form(title, ok, body, fn, done) { return { title: title, ok: ok, body: M.form(body), onOk: function (v) { var r = fn(v); M.paint(); if (r !== false && (r || done)) M.toast(r || done); } }; }

  /* ---------- leads: shared rows plus the Workspace detail for each ---------- */
  var EXTRA = {};
  function extra(name, o) { EXTRA[name] = Object.assign({ name: name, stage: 'New', score: 50, heat: 'Warm', project: 'Skyline Towers', about: 'Buyer', source: 'Website', owner: ME, budget: 'Not set', phone: '+91 90000 00000', last: 'Today' }, o); }
  extra('Divya Patel', { stage: 'Visit booked', about: '3 BHK, B-1504', phone: '+91 98491 20045' });
  extra('Imran Khan', { stage: 'Booked', about: 'B-1203', owner: 'Sanjay Rao', budget: '₹1.06 Cr', phone: '+91 98491 66120' });
  extra('Farhan Ali', { score: 38, heat: 'Cold', project: 'Lake Vista', about: 'Came in at night', owner: 'Sanjay Rao', budget: '₹90 L to ₹1 Cr', phone: '+91 96520 18840', last: 'Yesterday, 11:40 pm' });
  extra('Kiran Tiwari', { stage: 'Lost', heat: '', project: 'Lake Vista', about: '2 BHK', source: 'MagicBricks', owner: 'Sneha N.', budget: '₹60 L to ₹65 L', phone: '+91 98220 41765', last: '28 Nov' });
  extra('Vikram Nair', { stage: 'Contacted', about: 'A-1403', source: 'Broker', phone: '+91 98660 30021', last: 'Thursday' });
  function has(name) { return D.leads.some(function (l) { return l.name === name; }) || !!EXTRA[name]; }
  function lead(name) {
    if (!name) name = 'Priya Sharma';
    if (D.leads.some(function (l) { return l.name === name; })) return D.lead(name);
    if (!EXTRA[name]) extra(name, {});
    return EXTRA[name];
  }
  /* take a lead off the lists; the function it returns puts it back */
  function takeLead(name) {
    var i = D.leads.map(function (l) { return l.name; }).indexOf(name), l = i < 0 ? null : D.leads.splice(i, 1)[0], d = dealOf(name), k = d ? deals.indexOf(d) : -1;
    if (l) EXTRA[name] = l;
    if (d) { deals.splice(k, 1); COUNTS[l ? l.stage : lead(name).stage]--; }
    return function () { if (l) { D.leads.splice(i, 0, l); delete EXTRA[name]; } if (d) { deals.splice(k, 0, d); COUNTS[lead(name).stage]++; } };
  }
  function leadNames() { return D.leads.map(function (l) { return l.name; }).concat('Kiran Tiwari'); }

  var BROUGHT = { 'Arjun Reddy': 'Prime Homes Realty', 'Sana Joshi': 'Prime Homes Realty', 'Neha Kapoor': 'Prime Homes Realty', 'Suresh K.': 'Prime Homes Realty', 'Amit Mehta': 'Deccan Property Advisors', 'Anita Desai': 'Deccan Property Advisors', 'Rahul Verma': 'UrbanNest Brokers', 'Imran Shaikh': 'Keystone Realtors', 'Vikram Singh': 'Lake Vista Realty' };
  var EMAIL = { 'Priya Sharma': 'priya.sharma@mail.example', 'Amit Mehta': 'amit.mehta@mail.example', 'Meera Rao': 'meera.rao@mail.example', 'Arjun Reddy': 'arjun.r@mail.example', 'Neha Kapoor': 'neha.k@mail.example' };
  var NEEDS = { 'Priya Sharma': ['3 BHK', 'Gachibowli, Kondapur', 'East', 'Yes', 'Mid 2028'], 'Amit Mehta': ['2 BHK', 'Kondapur'], 'Meera Rao': ['3 BHK', 'Gachibowli'], 'Arjun Reddy': ['2 BHK', 'Gachibowli', '', 'Yes'], 'Rahul Verma': ['4 BHK or villa', 'Kondapur, Tellapur'], 'Neha Kapoor': ['2 BHK', 'Kondapur'], 'Anita Desai': ['4 BHK or villa', 'Narsingi'], 'Imran Shaikh': ['2 BHK', 'Miyapur'], 'Suresh K.': ['3 BHK', 'Narsingi'], 'Divya Nair': ['3 BHK', 'Gachibowli'], 'Sana Joshi': ['2 BHK', 'Gachibowli'], 'Vikram Singh': ['3 BHK', 'Kondapur'], 'Kiran Tiwari': ['2 BHK', ''] };

  var INFO = {};
  function info(name) {
    if (INFO[name]) return INFO[name];
    var l = lead(name), n = NEEDS[name] || ['3 BHK', ''];
    var x = INFO[name] = {
      job: '', email: EMAIL[name] || '', bhk: n[0], locs: n[1], facing: n[2] || 'Not set', loan: n[3] || 'Not sure', move: n[4] || '', tags: [], campaign: 'None', enquiries: '1', pages: '', touches: [['2 December', l.source]], utm: [],
      reasons: [['Budget matches an available unit', 20], ['Replied to a message', 15], ['Came from ' + l.source, l.score > 70 ? 25 : 10]].concat(l.score < 50 ? [['No reply for a while', -20]] : []),
      feed: [['user', '', 'Lead created from ' + l.source, '2 December, ' + l.project], ['users', '', 'Given to ' + l.owner, '2 December, by the lead rules']],
      notes: [], files: [], interests: [], offers: [], next: null, nba: null, sug: [], likes: '', visit: null, call: null, done: {}, sum: false, spam: ''
    };
    if (name === 'Priya Sharma') {
      Object.assign(x, {
        job: 'Software engineer, Hyderabad', tags: ['Loan needed', 'Vastu'], campaign: 'Year-end offer', enquiries: '2, 1 repeat', pages: 'Skyline Towers, Floor plans, Price list',
        touches: [['2 December, 7:12 pm', 'Meta ads', 'December launch', 'december-launch', 'fbclid IwAR-sample-22'], ['13 December, 9:41 am', '99acres', 'Year-end offer', 'year-end-offer', 'gclid Cj0KCQ-sample-91']],
        utm: [['utm_source', '99acres'], ['utm_medium', 'portal'], ['utm_campaign', 'year-end-offer'], ['utm_term', '3 bhk gachibowli'], ['utm_content', 'card-a'], ['referrer', 'www.portal.example'], ['gclid', 'Cj0KCQ-sample-91'], ['gbraid', '0AAAA-sample'], ['wbraid', 'CkkK-sample'], ['fbclid', 'IwAR-sample-22']],
        reasons: [['Replied within one hour', 15], ['Budget fits an available unit', 20], ['Opened the brochure and cost sheet', 10], ['Loan is pre-approved', 15], ['Liked a home in her buyer room', 26]],
        feed: [['edit', '', 'Note by Ravi', 'Today, 10:22 am', 'Wants east facing, above the 10th floor. Loan is pre-approved.'], ['phone', 'lime', 'Call answered by Ravi', 'Today, 10:12 am, 4 min 5 sec', '', true], ['help', 'amber', 'Question asked in the buyer room', 'Today, 9:55 am', 'Is covered parking included?'], ['x', '', 'Not for me: Lake Vista 1-1204, in the buyer room', 'Today, 9:53 am'], ['star', 'green', 'Liked A-1204 in the buyer room', 'Today, 9:52 am'], ['eye', '', 'Buyer room opened', 'Today, 9:50 am'], ['whatsapp', 'blue', 'WhatsApp from Priya Sharma', 'Today, 9:47 am', 'Saturday afternoon works for me to visit.'], ['whatsapp', 'blue', 'WhatsApp from Priya Sharma', 'Today, 9:44 am', 'Our budget is 95 lakh to 1.15 crore. We are looking in Gachibowli, Kondapur or Narsingi.'], ['whatsapp', 'blue', 'Price and floor plan sent', 'Today, 9:42 am, auto-reply from the price list'], ['refresh', 'amber', 'Asked again on 99acres', 'Today, 9:41 am, counted as touch 2. No second lead made.'], ['chart', '', 'Stage changed from Contacted to Visit booked', '5 December, 11:10 am, by Ravi Kumar, visit on 19 December'], ['chart', '', 'Stage changed from New to Contacted', '2 December, 7:40 pm, by Ravi Kumar'], ['users', '', 'Given to Ravi Kumar', '2 December, 7:13 pm, by the round-robin rule'], ['user', '', 'Lead created from Meta ads', '2 December, 7:12 pm, Skyline Towers']],
        notes: [['Ravi Kumar', 'Today, 10:22 am', 'Wants east facing, above the 10th floor. Loan is pre-approved with HDFC.']],
        files: [['Cost sheet A-1204.pdf', '240 KB', 'Sent on WhatsApp', 'ok'], ['Skyline brochure.pdf', '4.2 MB', 'Opened by Priya at 9:50 am', 'ok'], ['salary-slip.zip', '2.1 MB', 'Uploaded from the enquiry form', 'blocked']],
        interests: [['Skyline A-1204', 'Shortlisted', 105], ['Skyline A-1403', 'Interested', 109]],
        offers: [{ amt: 101, by: 'customer', status: 'Countered', when: '11 December' }, { amt: 104, by: 'business', status: 'Open', when: '12 December' }],
        next: { text: 'Call back about the early-booking offer before 12 pm.', due: 'Today, 12:00 pm' },
        nba: ['Confirm the visit a day before.', 'WhatsApp, Today, 9:47 am: “Saturday afternoon works for me to visit.”'],
        sug: [['budget', 'Budget', '₹95 L to ₹1.15 Cr', 'WhatsApp, Today, 9:44 am: “Our budget is 95 lakh to 1.15 crore.”'], ['locs', 'Localities', 'Gachibowli, Kondapur, Narsingi', 'WhatsApp, Today, 9:44 am: “We are looking in Gachibowli, Kondapur or Narsingi.”']],
        likes: 'east-facing homes, floors above the 10th',
        summary: 'Looking for an east-facing 3 BHK near ₹1.1 Cr. Saw the floor plan, asked about the offer and wants to visit on Saturday.',
        call: [['Last call', 'Today, 10:12 am, Ravi Kumar'], ['Outcome', 'Wants a visit'], ['Summary', 'Asked about an east-facing 3 BHK at Skyline Towers. Price for the 12th floor was given. Wants to see it on Saturday.'], ['Next step', 'Book the visit for Saturday, 3:30 pm and send the cost sheet.'], ['Transcript', '6 lines'], ['AI call consent', 'Agreed, 13 Dec 2026, 9:41 am (Enquiry form tick box)']]
      });
    }
    if (name === 'Meera Rao') {
      x.job = 'Product manager'; x.tags = ['NRI']; x.campaign = 'December launch';
      x.feed = [['calendar', 'amber', 'Visit booked from the buyer room', 'Yesterday, 8:05 pm, for Monday 10:00 am'], ['whatsapp', 'blue', 'WhatsApp from Meera Rao', 'Yesterday, 8:10 pm', 'Do the flats come with 2 covered parking bays? We want to move in by March 2028.'], ['eye', '', 'Buyer room opened', 'Yesterday, 7:58 pm'], ['check', 'green', 'Booked A-1403, booking BK-0007', 'Yesterday, 6:20 pm, booking amount ₹2,00,000'], ['check', 'green', 'Checked in at the Skyline Towers site office', '5 December, 11:02 am, with the visit pass'], ['user', '', 'Lead created from Meta ads', '2 December, 4:30 pm']];
      x.nba = ['Answer the parking question.', 'WhatsApp, Yesterday, 8:10 pm: “Do the flats come with 2 covered parking bays?”'];
      x.sug = [['move', 'Move in by', 'March 2028', 'WhatsApp, Yesterday, 8:10 pm: “We want to move in by March 2028.”']]; x.likes = 'covered parking';
    }
    if (name === 'Arjun Reddy') {
      x.feed.unshift(['whatsapp', 'blue', 'WhatsApp from Arjun Reddy', 'Yesterday, 6:05 pm', 'We now need a 3 BHK, my parents will live with us. We can go up to 90 lakh.']);
      x.nba = ['Send the revised cost sheet.', 'WhatsApp, Yesterday, 6:05 pm: “We now need a 3 BHK, my parents will live with us.”'];
      x.sug = [['budget', 'Budget', 'Up to ₹90 L', 'WhatsApp, Yesterday, 6:05 pm: “We can go up to 90 lakh.”'], ['bhk', 'Bedrooms', '3 BHK', 'WhatsApp, Yesterday, 6:05 pm: “We now need a 3 BHK.”']];
      x.next = { text: 'Send Arjun the price.', due: 'Yesterday' };
    }
    if (name === 'Rahul Verma') {
      x.notes = [['Sneha N.', 'Today, 9:20 am', 'On the call he asked for an east facing corner villa with a garden.']];
      x.feed.unshift(['edit', '', 'Note by Sneha N.', 'Today, 9:20 am', x.notes[0][2]]);
      x.nba = ['Share the payment plan.', 'Note by Sneha N., Today, 9:20 am']; x.likes = 'east-facing homes, a corner home, a garden';
      x.sug = [['facing', 'Facing', 'East', 'Note by Sneha N.: “east facing corner villa with a garden.”']];
    }
    if (name === 'Neha Kapoor') {
      x.feed.unshift(['whatsapp', 'blue', 'WhatsApp from Neha Kapoor', '14 minutes ago', 'Is there covered parking? Our budget is up to 85 lakh. Can we come to see it on Sunday?']);
      x.visit = ['Sun 20 December, 11:00 am', 'Can we come to see it on Sunday?'];
      x.nba = ['Book the visit for Sun 20 December, 11:00 am.', 'WhatsApp, 14 minutes ago asks to visit.'];
      x.sug = [['budget', 'Budget', 'Up to ₹85 L', 'WhatsApp, 14 minutes ago: “Our budget is up to 85 lakh.”']];
    }
    if (name === 'Kiran Tiwari') x.lost = 'Bought elsewhere';
    return x;
  }
  function addFeed(name, ic, tone, title, when, quote) { info(name).feed.unshift([ic, tone, title, when || 'Just now, by Ravi Kumar', quote || '']); }

  /* ---------- deals and stage rules ---------- */
  function DL(name, unit, project, val, owner, days, next, pipe, stage) { return { name: name, unit: unit, project: project, val: val, owner: owner, days: days, next: next, pipe: pipe || 'Sales pipeline', st: stage }; }
  var deals = [
    DL('Amit Mehta', '2 BHK, ready to move', 'Green Meadows', 80, 'Sanjay Rao', 0, 'First call, today'), DL('Neha Kapoor', '2 BHK, Kondapur', 'Green Meadows', 80, ME, 0, 'Reply about parking'), DL('Divya Nair', '3 BHK, Tower C', 'Skyline Towers', 140, ME, 1, 'First call'),
    DL('Imran Shaikh', '2 BHK, Miyapur', 'Lake Vista', 65, 'Priya M.', 4, 'Call again, no reply yet'), DL('Meera Rao', 'B-1101, 3 BHK', 'Skyline Towers', 120, ME, 3, 'Confirm the visit, today'), DL('Priya Sharma', 'A-1204, 3 BHK', 'Skyline Towers', 105, ME, 1, 'Site visit, 19 Dec, 3:30 pm'),
    DL('Arjun Reddy', 'B-0902, 3 BHK', 'Skyline Towers', 78, 'Sneha N.', 6, 'Call about loan papers, Mon'), DL('Rahul Verma', 'Villa, 4 BHK', 'Green Meadows', 240, 'Sneha N.', 4, 'Share payment plan, Tue'), DL('Suresh K.', 'L-705, 3 BHK', 'Lake Vista', 72, 'Sneha N.', 5, 'Visit on 16 Dec'),
    DL('Anita Desai', 'V-14', 'Green Meadows', 230, 'Sneha N.', 9, 'Reply to counter offer'), DL('Vikram Singh', 'B-1204', 'Green Meadows', 105, ME, 2, 'Agreement papers'), DL('Sana Joshi', 'B-0601, 2 BHK', 'Skyline Towers', 72, 'Sanjay Rao', 2, 'Agreement papers'), DL('Kiran Tiwari', '2 BHK', 'Lake Vista', 62, 'Sneha N.', 4, 'Nothing'),
    DL('Farhan Ali', '2 BHK resale, Kondapur', 'Own listing', 68, 'Sanjay Rao', 1, 'Call back', 'Resale and rent', 'Enquiry'), DL('Lakshmi S.', '3 BHK rent, Gachibowli', 'Own listing', 0.45, ME, 3, 'Viewing on Tue', 'Resale and rent', 'Viewing'), DL('Imran Khan', 'Shop, Narsingi', 'Own listing', 55, 'Sanjay Rao', 6, 'Owner to answer', 'Resale and rent', 'Offer')
  ];
  var COUNTS = {}; D.stages.forEach(function (s) { COUNTS[s] = D.stageCounts[s]; });
  var VALUES = { New: '₹9.8 Cr', 'Visit booked': '₹7.2 Cr', 'Visit done': '₹5.1 Cr', Negotiation: '₹8.9 Cr', Booked: '₹5.1 Cr this month' };
  var COLD = { 'Anita Desai': 'No reply for 9 days', 'Arjun Reddy': 'No call or message for 6 days' };
  function S(n, tone, type, desc, req, noBack) { return { n: n, tone: tone, type: type || 'Open', desc: desc || '', req: req || [], noBack: !!noBack, reason: false }; }
  var pipes = [
    { name: 'Sales pipeline', stages: [S('New', 'blue', 'Open', 'Lead just came in, nobody has spoken to them'), S('Contacted', 'teal', 'Open', 'First call or chat is done'), S('Visit booked', 'amber', 'Open', 'A site visit has a date and time'), S('Visit done', 'violet', 'Open', 'The buyer came and saw the home'), S('Negotiation', 'orange', 'Open', 'Price, unit or payment plan is being agreed', ['Unit', 'Budget']), S('Booked', 'green', 'Won', 'A unit is booked for the buyer', ['Unit', 'Budget'], true), S('Lost', '', 'Lost', 'The buyer will not go ahead')] },
    { name: 'Resale and rent', stages: [S('Enquiry', 'blue'), S('Viewing', 'amber'), S('Offer', 'orange'), S('Closed', 'green', 'Won'), S('Lost', '', 'Lost')] }
  ];
  function pipe(n) { return pipes.filter(function (p) { return p.name === n; })[0] || pipes[0]; }
  function stageOf(x) { return x.pipe === 'Sales pipeline' ? lead(x.name).stage : x.st; }
  function dealOf(name) { return deals.filter(function (x) { return x.name === name; })[0]; }
  function tone(stage) { var t = ''; pipes.forEach(function (p) { p.stages.forEach(function (s) { if (s.n === stage) t = s.tone; }); }); return t; }
  function stageTag(s) { return M.tag(s, tone(s)); }

  function applyStage(name, to, why, pipeName) {
    var x = dealOf(name), from;
    if (x && x.pipe !== 'Sales pipeline' && pipeName !== 'Sales pipeline') { x.st = to; x.days = 0; return; }
    var l = lead(name); from = l.stage; if (from === to) return;
    if (to === 'Lost') { info(name).was = from; info(name).lost = why; l.heat = ''; }
    if (from === 'Lost') { info(name).lost = ''; l.heat = l.heat || 'Warm'; }
    l.stage = to; l.last = 'Just now'; if (x) x.days = 0;
    COUNTS[from]--; COUNTS[to]++;
    addFeed(name, 'chart', to === 'Lost' ? 'red' : to === 'Booked' ? 'green' : '', 'Stage changed from ' + from + ' to ' + to, 'Just now, by Ravi Kumar', why ? (to === 'Lost' ? 'Lost reason: ' : 'Reason: ') + why : '');
  }
  /* every stage change goes through here: stage rules first, then the move */
  function move(name, to) {
    var x = dealOf(name), p = x ? pipe(x.pipe) : pipes[0], from = x ? stageOf(x) : lead(name).stage;
    if (from === to) return M.toast(name + ' is already at ' + to + '.');
    var a = p.stages.filter(function (s) { return s.n === from; })[0], b = p.stages.filter(function (s) { return s.n === to; })[0];
    if (!b) return;
    if (b.type === 'Lost') return M.show(lostSheet(name));
    var back = a && a.noBack && p.stages.indexOf(b) < p.stages.indexOf(a);
    var need = x && p === pipes[0] ? b.req.filter(function (f) { return f === 'Unit' ? !/\b[A-Z]-\d+|V-\d+|Villa \d+/.test(x.unit) : !x.val; }) : [];
    if (need.length) return M.show(form('This move needs a little more', 'Save and move', '<p class="m-muted">' + esc(name) + ', ' + esc(from) + ' to ' + esc(to) + '. Fill these first.</p>' + need.map(function (f) { return f === 'Unit' ? M.field('Unit', { req: true, placeholder: 'A-1204' }) : M.field('Budget', { req: true, placeholder: '95 lakh' }); }).join(''), function (v) {
      if (v.Unit) x.unit = v.Unit; if (v.Budget) x.val = parseFloat(v.Budget) || x.val; applyStage(name, to, '', p.name); return name + ' moved to ' + to + '.';
    }));
    if (back || b.reason) return M.show(form(back ? 'Deals in ' + from + ' cannot move back' : 'Reason for this move', back ? 'Move anyway' : 'Save and move', '<p class="m-muted">' + (back ? 'You are an admin, so you can skip the rule. The reason is kept in the audit log with your name.' : esc(name) + ', ' + esc(from) + ' to ' + esc(to)) + '</p>' + M.field('Reason', { req: true }), function (v) { applyStage(name, to, v.Reason, p.name); return name + ' moved to ' + to + '.'; }));
    applyStage(name, to, '', p.name); redraw(name + ' moved to ' + to + '.');
  }
  function lostSheet(name) {
    return form('Why was ' + name + ' lost?', 'Mark lost', M.field('Lost reason', { type: 'select', req: true, options: LOST, placeholder: 'Choose a reason' }) + M.field('Note', { type: 'area', placeholder: 'Optional' }), function (v) {
      var x = dealOf(name); applyStage(name, 'Lost', v['Lost reason'], x && x.pipe); if (v.Note) info(name).notes.unshift([ME, 'Just now', v.Note]); return name + ' marked as lost.';
    });
  }
  M.sheet('crm_lost', function (name) { return lostSheet(name); });
  M.sheet('crm_stage', function (name) {
    var x = dealOf(name), p = x ? pipe(x.pipe) : pipes[0], cur = x ? stageOf(x) : lead(name).stage;
    return { title: 'Move ' + name, body: '<p class="m-muted">Now at ' + esc(cur) + '. Stage rules are checked before the move.</p>' + M.list(p.stages.map(function (s) {
      return M.row({ title: s.n, sub: s.req.length ? 'Needs ' + s.req.join(' and ') : s.type === 'Lost' ? 'Asks for a lost reason' : s.desc, lead: M.tile(s.n === cur ? 'check' : s.type === 'Lost' ? 'x' : 'chevron-right', s.n === cur ? 'lime' : s.type === 'Lost' ? 'red' : ''), end: s.n === cur ? 'Now' : '', act: 'crm_moveto', arg: name + '|' + s.n });
    })) };
  });
  M.act('crm_moveto', function (el) { var a = el.dataset.arg.split('|'); M.close(true); move(a[0], a[1]); });
  M.act('crm_reopen', function (el) { var n = el.dataset.arg, was = info(n).was || 'Contacted'; addFeed(n, 'refresh', '', 'Lead reopened'); applyStage(n, was, '', 'Sales pipeline'); redraw(n + ' is open again, at ' + was + '.'); });

  /* ================= one lead ================= */
  var LT = { name: '', tab: 'activity', all: false };
  var JOURNEY = ['Enquiry', 'Site visit', 'Negotiation', 'Booking'], STEP = { New: 0, Contacted: 0, 'Visit booked': 1, 'Visit done': 1, Negotiation: 2, Booked: 3 };
  function scoreRing(score, heat) {
    return '<button type="button" class="crm-score" data-sheet="crm_score" data-arg="' + esc(LT.name) + '" aria-label="Score ' + score + ', ' + heat + '. Why this score"><span class="score' + (heat === 'Hot' ? '' : heat === 'Warm' ? ' score--warm' : ' score--cold') + '"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20"/><circle class="on" cx="24" cy="24" r="20" pathLength="100" stroke-dasharray="' + score + ' ' + (100 - score) + '"/></svg>' + score + '</span>Why</button>';
  }
  function bookingOf(name) { return D.bookings.filter(function (b) { return b.buyer === name; })[0]; }
  function feedHtml(x, name) {
    var list = LT.all ? x.feed : x.feed.slice(0, 5);
    return card('', '<p class="m-muted">History cannot be edited or removed.</p><ol class="crm-feed">' + list.map(function (f) {
      return '<li>' + M.tile(f[0], f[1]) + '<div><b>' + esc(f[2]) + '</b><time>' + esc(f[3]) + '</time>' + (f[4] ? '<p class="crm-quote">' + esc(f[4]) + '</p>' : '') + (f[5] ? M.link('Play recording', { toast: 'Recordings do not play in the prototype.' }) : '') + '</div></li>';
    }).join('') + '</ol>' + (x.feed.length > 5 ? M.btn(LT.all ? 'Show less' : 'Show all ' + x.feed.length + ' entries', { block: true, act: 'crm_feedall' }) : ''), { kind: 'x crm-card' });
  }
  function aiHtml(x, l) {
    var name = l.name, open = l.stage !== 'Lost' && l.stage !== 'Booked', out = '';
    var head = '<p class="m-muted">AI suggestions. Nothing changes until you accept it.</p>';
    var sum = x.summary || (x.feed.length > 2 ? name + ' wants ' + x.bhk + (x.locs ? ' in ' + x.locs : '') + '. Stage: ' + l.stage + '. Last contact: ' + l.last + '.' : '');
    if (open && x.nba && !x.done.nba) out += M.ai('Next best action', x.nba[0] + ' Why: ' + x.nba[1], [M.btn('Set as next step', { sheet: 'crm_next', arg: name + '|' + x.nba[0] }), M.btn('Dismiss', { kind: 'ghost', act: 'crm_dismiss', arg: 'nba' })]);
    if (open) x.sug.forEach(function (s) { if (!x.done[s[0]]) out += M.ai('Suggested ' + s[1].toLowerCase() + ': ' + s[2], 'From ' + s[3], [M.btn('Accept', { icon: 'check', act: 'crm_accept', arg: s[0] }), M.btn('Reject', { kind: 'ghost', act: 'crm_dismiss', arg: s[0] })]); });
    if (open && x.visit && !x.done.visit && STEP[l.stage] < 1) out += M.ai('Visit from chat', '“' + x.visit[1] + '” Suggested: ' + x.visit[0] + '.', [M.btn('Review and book', { icon: 'calendar', sheet: 'crm_bookvisit', arg: name }), M.btn('Dismiss', { kind: 'ghost', act: 'crm_dismiss', arg: 'visit' })]);
    if (open && x.likes && !x.done.likes) out += M.ai('What the buyer seems to like', 'Mentioned in chats and notes: ' + x.likes + '.', [M.btn('Save as note', { act: 'crm_likes' }), M.btn('Dismiss', { kind: 'ghost', act: 'crm_dismiss', arg: 'likes' })]);
    if (sum && !x.done.hide) out += M.ai('AI lead summary, written by AI and saved', x.sum ? sum + ' Refreshed just now.' : sum, [M.btn('Refresh', { icon: 'refresh', act: 'crm_sum' }), M.btn('Hide', { kind: 'ghost', act: 'crm_dismiss', arg: 'hide' })]);
    else if (x.done.hide) out += M.btn('Summarise in five lines', { block: true, icon: 'star', act: 'crm_unhide' });
    if (!out) return none('star', 'Nothing to suggest yet', 'Suggestions come from this lead’s own chats and notes. Add a note after your next call.', M.btn('Add a note', { icon: 'plus', sheet: 'crm_note', arg: name }));
    return head + out;
  }
  function notesHtml(x, name) {
    return card('', x.notes.length ? x.notes.map(function (n) { return '<div class="crm-item"><div class="crm-top">' + M.av(n[0]) + '<span class="m-grow"><b>' + esc(n[0]) + '</b><br><span class="m-muted">' + esc(n[1]) + '</span></span></div><p>' + esc(n[2]) + '</p></div>'; }).join('') : empty('No notes yet. Write what you learned on the last call.')) + M.btn('Add a note', { block: true, icon: 'plus', sheet: 'crm_note', arg: name });
  }
  function filesHtml(x, name) {
    return (x.files.length ? M.list(x.files.map(function (f, i) { return M.row({ icon: f[3] === 'blocked' ? 'alert' : 'file', tone: f[3] === 'blocked' ? 'red' : '', title: f[0], sub: f[1] + ', ' + f[2], tags: M.tag(f[3] === 'ok' ? 'Checked' : f[3] === 'pending' ? 'Scanning for malware' : 'Blocked, failed the scan', f[3] === 'ok' ? 'green' : f[3] === 'pending' ? 'amber' : 'red'), menu: 'crm_file', arg: name + '|' + i, end: ico('dots') }); })) : card('', empty('No files yet.'))) +
      '<p class="m-muted">PDF, photo or document, up to 9 MB. Every file is scanned before anyone can open it.</p>' + M.btn('Add a file', { block: true, icon: 'clip', menu: 'crm_addfile', arg: name });
  }
  function interestHtml(x, name) {
    return (x.interests.length ? M.list(x.interests.map(function (n, i) { return M.row({ icon: 'building', title: n[0], sub: 'Budget ' + money(n[2]), tags: M.tag(n[1], n[1] === 'Booked' ? 'green' : n[1] === 'Rejected' ? 'red' : n[1] === 'Shortlisted' ? 'violet' : 'blue'), menu: 'crm_interest', arg: name + '|' + i, end: ico('dots') }); })) : card('', empty('No project or unit is linked yet.'))) +
      M.btn('Add a project or unit', { block: true, icon: 'plus', sheet: 'crm_addint', arg: name });
  }
  function offersHtml(x, name) {
    return card('', '<p class="m-muted">Every round of the price talk, oldest first. Recording an offer sends nothing to the buyer.</p>' + (x.offers.length ? x.offers.map(function (o, i) {
      return '<div class="crm-item"><div class="crm-line"><span class="m-grow"><b>' + money(o.amt) + ' by the ' + o.by + '</b><span class="m-muted">Round ' + (i + 1) + ', ' + esc(o.when) + '</span></span>' + M.tag(o.status, { Open: 'blue', Accepted: 'green', Rejected: 'red', Countered: 'amber', Withdrawn: '' }[o.status]) + '</div>' +
        (o.status === 'Open' ? '<div class="crm-2x2">' + M.btn('Accept', { act: 'crm_offer', arg: name + '|' + i + '|Accepted' }) + M.btn('Counter', { sheet: 'crm_addoffer', arg: name + '|' + i }) + M.btn('Reject', { act: 'crm_offer', arg: name + '|' + i + '|Rejected' }) + M.btn('Withdraw', { act: 'crm_offer', arg: name + '|' + i + '|Withdrawn' }) + '</div>' : '') + '</div>';
    }).join('') : empty('No offers yet.'))) + M.btn('Record an offer', { block: true, icon: 'plus', sheet: 'crm_addoffer', arg: name });
  }
  function payHtml(x, l) {
    var b = bookingOf(l.name);
    if (!b) return none('rupee', 'No booking yet', 'The payment plan shows here once a unit is booked for this buyer.', M.btn('See units', { icon: 'building', sheet: 'crm_units' }));
    return card(b.no + ', ' + b.unit, M.facts([['Project', b.project], ['Booked on', b.date], ['Agreed value', b.value], ['Paid so far', b.paid], ['Next due', b.next]]) + M.btns([M.btn('Open booking', { icon: 'rupee', go: 'bookings' })]), { tag: M.tag(b.pay, b.pay === 'Payment overdue' ? 'red' : b.pay === 'Part paid' ? 'amber' : 'blue') });
  }
  M.screen('lead', {
    group: 'Sell', name: 'One lead', title: function (c) { return lead(c.arg).name; }, sub: function (c) { return lead(c.arg).phone; }, tab: 'leads', ws: ['lead'],
    actions: function (c) { var n = lead(c.arg).name; return [{ icon: 'edit', label: 'Edit lead', sheet: 'crm_edit', arg: n }, { icon: 'dots', label: 'More for this lead', menu: 'crm_leadmore', arg: n }]; },
    body: function (c) {
      var l = lead(c.arg), x = info(l.name), open = l.stage !== 'Lost' && l.stage !== 'Booked' && !x.spam, bk = bookingOf(l.name);
      if (LT.name !== l.name) { LT.name = l.name; LT.tab = 'activity'; LT.all = false; }
      var at = STEP[l.stage === 'Lost' ? x.was || 'New' : l.stage];
      var alerts = (x.spam ? M.banner('Marked as spam: ' + x.spam + '. It is out of the lead list and the pipeline.', 'red', 'alert') + M.btn('Not spam, undo', { block: true, icon: 'refresh', act: 'crm_unspam' }) : '') +
        (l.stage === 'Lost' ? M.banner('Lost' + (x.lost ? ': ' + x.lost : '') + '.', 'red', 'alert') + M.btn('Reopen lead', { block: true, icon: 'refresh', act: 'crm_reopen', arg: l.name }) : '') +
        (l.stage === 'Booked' ? M.banner('Won. This buyer has booked.', 'green', 'check') : '') +
        (open && bk ? M.banner(bk.unit + ' is ' + (bk.status === 'Reserved' ? 'reserved' : 'booked') + ' for this buyer, ' + bk.no + '. The stage is for the enquiry still open.', 'green', 'check') : '');
      var head = card('', '<div class="crm-top"><span class="avatar avatar--lg">' + esc((l.name.split(' ')[0][0] || '') + ((l.name.split(' ')[1] || '')[0] || '')) + '</span><span class="m-grow"><h2>' + esc(l.name) + '</h2><span class="m-muted">' + esc(x.job || l.about) + '</span></span>' + (open ? scoreRing(l.score, l.heat) : '') + '</div>' +
        '<div class="crm-tags">' + stageTag(l.stage) + (open ? M.tag(l.heat) : '') + M.src(l.source) + x.tags.map(function (t) { return M.tag(t, 'line'); }).join('') + '</div>' +
        '<ol class="crm-journey" aria-label="Sales journey">' + JOURNEY.map(function (n, k) { var done = l.stage === 'Booked' || k < at; return '<li class="' + (done ? 'done' : k === at ? 'now' : '') + '">' + n + (l.stage === 'Lost' && k === at ? ', lost' : '') + '</li>'; }).join('') + '</ol>', { kind: 'x crm-card' });
      var acts = '<div class="crm-acts">' + [['phone', 'Call', { sheet: 'crm_call', arg: l.name }], ['whatsapp', 'WhatsApp', { go: 'thread/' + enc(l.name) }], ['eye', 'Buyer room', { go: 'buyerroom/' + enc(l.name) }], ['calendar', 'Book visit', { sheet: 'crm_bookvisit', arg: l.name }]].map(function (a, i) { return '<button type="button"' + (i === 3 ? ' class="is-main"' : '') + M.at(a[2]) + '>' + ico(a[0]) + a[1] + '</button>'; }).join('') + '</div>';
      var next = !open ? '' : card('', '<p class="m-muted">Next step</p><p><b>' + esc(x.next ? x.next.text : 'No next step is set.') + '</b></p>' + (x.next ? '<p class="m-muted">Due ' + esc(x.next.due) + '. It is also in Tasks.</p>' : '') +
        M.btns(x.next ? [M.btn('Mark done', { icon: 'check', act: 'crm_done' }), M.btn('Change', { sheet: 'crm_next', arg: l.name })] : [M.btn('Set next step', { icon: 'plus', sheet: 'crm_next', arg: l.name })]), { kind: 'lime' });
      var facts = card('Looking for', '<dl class="crm-grid">' + [['Budget', l.budget], ['Home', x.bhk + (x.facing !== 'Not set' ? ', ' + x.facing.toLowerCase() : '')], ['Project', l.project], ['Owner', l.owner]].map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>', { link: ['All details', { sheet: 'crm_details', arg: l.name }] });
      var tabs = seg('crm_tab', [['activity', 'Activity'], ['ai', 'AI suggestions'], ['notes', 'Notes'], ['files', 'Files'], ['interests', 'Interests'], ['offers', 'Offers'], ['pay', 'Payments']], LT.tab, 'Lead sections');
      var panel = { activity: function () { return feedHtml(x, l.name); }, ai: function () { return aiHtml(x, l); }, notes: function () { return notesHtml(x, l.name); }, files: function () { return filesHtml(x, l.name); }, interests: function () { return interestHtml(x, l.name); }, offers: function () { return offersHtml(x, l.name); }, pay: function () { return payHtml(x, l); } }[LT.tab]();
      var more = M.head('More on this lead') + M.list([
        M.row({ icon: 'globe', title: 'Where they came from', sub: l.source + ', enquiries: ' + x.enquiries, sheet: 'crm_from', arg: l.name, end: ico('chevron-right') }),
        M.row({ icon: 'phone', title: 'Calls and consent', sub: x.call ? 'Last call today, 10:12 am' : 'No call on record', sheet: 'crm_calls', arg: l.name, end: ico('chevron-right') }),
        M.row({ icon: 'checks', title: 'Matching units', sub: 'Homes that fit budget, bedrooms and locality', go: 'matching/' + enc(l.name) }),
        M.row({ icon: 'file', title: 'Make cost sheet', sub: l.project, go: 'costsheet' }),
        M.row({ icon: 'help', title: 'Tickets', sub: 'No tickets from this buyer', toast: 'No tickets from this buyer.' })
      ]);
      return alerts + head + acts + next + facts + tabs + panel + more;
    },
    mount: function (box) { var s = box.querySelector('.m-seg [aria-selected="true"]'); if (s) s.parentNode.scrollLeft = s.offsetLeft - s.parentNode.offsetLeft - 60; }
  });
  M.act('crm_tab', function (el) { LT.tab = el.dataset.arg; M.paint(); });
  M.act('crm_feedall', function () { LT.all = !LT.all; M.paint(); });
  M.act('crm_done', function () { var x = info(LT.name); addFeed(LT.name, 'check', 'green', 'Done: ' + x.next.text); x.next = null; redraw('Marked as done.'); });
  M.act('crm_dismiss', function (el) { info(LT.name).done[el.dataset.arg] = true; redraw(el.dataset.arg === 'hide' ? '' : 'Suggestion dismissed.'); });
  M.act('crm_unhide', function () { info(LT.name).done.hide = false; M.paint(); });
  M.act('crm_sum', function () { info(LT.name).sum = true; redraw('Summary refreshed.'); });
  M.act('crm_accept', function (el) {
    var x = info(LT.name), k = el.dataset.arg, s = x.sug.filter(function (r) { return r[0] === k; })[0];
    if (k === 'budget') lead(LT.name).budget = s[2]; else x[k] = s[2];
    x.done[k] = true; addFeed(LT.name, 'edit', '', 'Accepted suggested ' + s[1].toLowerCase() + ': ' + s[2]); redraw('Saved on the lead.');
  });
  M.act('crm_likes', function () { var x = info(LT.name); x.done.likes = true; x.notes.unshift([ME, 'Just now', 'Likes: ' + x.likes + '.']); redraw('Saved as a note.'); });
  M.act('crm_unspam', function () { info(LT.name).spam = ''; addFeed(LT.name, 'refresh', '', 'Spam mark removed'); redraw(LT.name + ' is back in your leads.'); });
  M.act('crm_offer', function (el) { var a = el.dataset.arg.split('|'), o = info(a[0]).offers[+a[1]]; o.status = a[2]; addFeed(a[0], 'rupee', a[2] === 'Accepted' ? 'green' : '', 'Offer of ' + money(o.amt) + ' ' + a[2].toLowerCase()); redraw('Offer ' + a[2].toLowerCase() + '.'); });

  M.menu('crm_leadmore', function (name) {
    var l = lead(name);
    return { title: name, items: [{ icon: 'chart', label: 'Change stage', sheet: 'crm_stage', arg: name }, { icon: 'phone', label: 'Log a call', sheet: 'crm_logcall', arg: name }, { icon: 'edit', label: 'Add a note', sheet: 'crm_note', arg: name }, { icon: 'checks', label: 'Add a task', sheet: 'crm_task', arg: 'lead:' + name },
      { icon: 'users', label: 'Give to someone else', sheet: 'crm_assign', arg: name }, { icon: 'user', label: 'Open contact', go: 'contact/' + enc(name) },
      l.stage === 'Lost' ? { icon: 'refresh', label: 'Reopen lead', run: function () { var el = { dataset: { arg: name } }; M.acts.crm_reopen(el); } } : { icon: 'x', label: 'Mark lost', sheet: 'crm_lost', arg: name },
      { icon: 'alert', label: 'Mark as spam', sheet: 'crm_spam', arg: name },
      { icon: 'trash', label: 'Delete this lead', danger: true, run: function () { ask('Delete ' + name + '?', name + ' and this lead’s notes, files and history are removed for everyone on your team. You can restore it from the recycle bin.', 'Delete lead', function () { recycle.unshift(['Lead', name, ME, 'Just now', 30, takeLead(name)]); }, name + ' moved to the recycle bin.', 'leads'); } }] };
  });
  M.sheet('crm_assign', function (name) { return form('Give ' + name + ' to', 'Assign', M.field('Team member', { type: 'select', value: lead(name).owner, options: PEOPLE }), function (v) { lead(name).owner = v['Team member']; addFeed(name, 'users', '', 'Given to ' + lead(name).owner); return name + ' is with ' + lead(name).owner + '.'; }); });
  M.sheet('crm_spam', function (name) { return form('Mark ' + name + ' as spam?', 'Mark as spam', M.field('Why', { type: 'select', value: 'Advertising', options: ['Advertising', 'Wrong number', 'Fake details', 'Job seeker or seller', 'Something else'] }) + '<p class="m-muted">The lead leaves the list and the pipeline. You can undo this at any time.</p>', function (v) { info(name).spam = v.Why; addFeed(name, 'alert', 'red', 'Marked as spam: ' + v.Why); return name + ' marked as spam.'; }); });
  M.sheet('crm_edit', function (name) {
    var l = lead(name), x = info(name);
    return form('Edit ' + name, 'Save lead', M.field('Phone', { type: 'tel', req: true, value: l.phone }) + M.field('Email', { type: 'email', value: x.email }) + M.field('Project', { type: 'select', value: l.project, options: PROJECTS }) + M.field('Budget', { value: l.budget }) +
      M.field('Bedrooms wanted', { type: 'select', value: x.bhk, options: ['Not sure', '1 BHK', '2 BHK', '3 BHK', '4 BHK or villa'] }) + M.field('Preferred localities', { type: 'multi', value: x.locs, options: ['Gachibowli', 'Kondapur', 'Narsingi', 'Tellapur', 'Miyapur'] }) + M.field('Facing', { type: 'select', value: x.facing, options: ['Not set', 'East', 'West', 'North', 'South'] }) +
      M.field('Loan needed', { type: 'select', req: true, value: x.loan, options: ['Not sure', 'Yes', 'No'] }) + M.field('Move in by', { value: x.move, help: 'Leave empty if not said.' }) + M.field('Tags, separated by commas', { name: 'tags', value: x.tags.join(', ') }), function (v) {
      l.phone = v.Phone; l.project = v.Project; l.budget = v.Budget || l.budget; x.email = v.Email; x.bhk = v['Bedrooms wanted']; x.locs = v['Preferred localities']; x.facing = v.Facing; x.loan = v['Loan needed']; x.move = v['Move in by']; x.tags = v.tags.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
    }, 'Lead saved.');
  });
  M.sheet('crm_details', function (name) {
    var l = lead(name), x = info(name);
    return { title: 'Details', body: M.facts([['Phone', l.phone], ['Email', x.email || 'Not given'], ['Budget', l.budget], ['Looking for', x.bhk], ['Localities', x.locs || 'Not set'], ['Project', l.project]].concat(BROUGHT[name] ? [['Partner firm', BROUGHT[name]]] : [], [['Owner', l.owner], ['Facing', x.facing], ['Loan needed', x.loan], ['Move in by', x.move || 'Not said'], ['Last contact', l.last]])) +
      M.btns([M.btn('Copy phone', { icon: 'copy', toast: 'Phone number copied.' }), M.btn('Edit', { icon: 'edit', sheet: 'crm_edit', arg: name })].concat(BROUGHT[name] ? [M.btn('Open partners', { icon: 'briefcase', go: 'partners' })] : [])) };
  });
  M.sheet('crm_score', function (name) {
    var l = lead(name), x = info(name);
    return { title: 'Score ' + l.score + ', ' + l.heat.toLowerCase(), body: '<p class="m-muted">Refreshed ' + (x.scored ? 'just now' : 'last night') + ', and on every change. 70 and above is hot, 40 to 69 is warm.</p>' + x.reasons.map(function (r) { return '<div class="crm-line crm-item"><span class="m-grow">' + esc(r[0]) + '</span>' + M.tag((r[1] > 0 ? '+' : '') + r[1], r[1] > 0 ? 'green' : 'red') + '</div>'; }).join('') + M.btn('Refresh score', { block: true, icon: 'refresh', act: 'crm_rescore', arg: name }) };
  });
  M.act('crm_rescore', function (el) { info(el.dataset.arg).scored = true; M.close(true); M.toast('Score refreshed.'); });
  M.sheet('crm_from', function (name) {
    var l = lead(name), x = info(name);
    return { title: 'Where they came from', body: M.facts([['Source', M.src(l.source), true]].concat(BROUGHT[name] ? [['Partner firm', BROUGHT[name]]] : [], [['Campaign', x.campaign], ['Enquiries', x.enquiries]], x.pages ? [['Pages visited', x.pages]] : [])) + M.head('Every enquiry') +
      M.list(x.touches.map(function (t) { return M.row({ icon: 'globe', title: t[1], sub: t[0] + (t[2] ? ', ' + t[2] : '') + (t[3] ? ', ' + t[3] + ', ' + t[4] : '') }); })) +
      (x.utm.length ? M.head('Campaign tags and click ids') + M.facts(x.utm) : '<p class="m-muted">No campaign tags or click ids came with this lead.</p>') };
  });
  M.sheet('crm_calls', function (name) {
    var x = info(name);
    return { title: 'Calls and consent', body: (x.call ? M.facts(x.call) : '<p class="m-muted">No call with ' + esc(name) + ' is on record yet.</p>') + M.btns((x.call ? [M.btn('Open call', { icon: 'phone', go: 'call/' + enc(name) })] : []).concat([M.btn('Call now', { sheet: 'crm_call', arg: name }), M.btn('Log a call', { sheet: 'crm_logcall', arg: name }), M.btn('Add to sequence', { toast: name + ' added to the follow-up sequence.' })])) };
  });
  M.sheet('crm_call', function (name) {
    var l = lead(name);
    return { title: 'Call ' + name, body: M.banner('No phone line is connected yet. Calling is ready to connect. Ring from your own phone, then log the call so it stays on the record.', 'amber', 'phone') + '<p><b>' + esc(l.phone) + '</b></p>' + M.btns([M.btn('Ring from my phone', { kind: 'primary', icon: 'phone', toast: 'Opening your phone app with ' + l.phone + '.' }), M.btn('Log a call', { icon: 'edit', sheet: 'crm_logcall', arg: name }), M.btn('Connect a phone line', { kind: 'ghost', toast: 'Calling is ready to connect. Ask your admin to add a line in Settings.' })]) };
  });
  M.sheet('crm_logcall', function (name) {
    return form('Log a call', 'Save call', M.field('Outcome', { type: 'select', req: true, options: ['Wants a visit', 'Call back later', 'Interested', 'Did not answer', 'Not interested', 'Wrong number'], placeholder: 'What happened?' }) + M.field('How long', { type: 'select', value: '2 to 5 minutes', options: ['Under 1 minute', '2 to 5 minutes', '5 to 10 minutes', 'Over 10 minutes'] }) + M.field('Summary', { type: 'area', placeholder: 'What did ' + first(name) + ' say?' }) + M.field('Follow up on', { type: 'date' }), function (v) {
      var x = info(name); addFeed(name, 'phone', 'lime', 'Call with ' + name + ': ' + v.Outcome.toLowerCase(), 'Just now, ' + v['How long'].toLowerCase(), v.Summary);
      x.call = [['Last call', 'Just now, Ravi Kumar'], ['Outcome', v.Outcome], ['Summary', v.Summary || 'Not written']]; lead(name).last = 'Just now';
      if (v['Follow up on']) x.next = { text: 'Call ' + first(name) + ' again.', due: v['Follow up on'] };
    }, 'Call saved on the lead.');
  });
  M.sheet('crm_note', function (name) {
    return form('Add a note', 'Save note', M.field('Note for the team', { type: 'area', req: true, name: 'n', placeholder: 'Only your team can see notes' }), function (v) { info(name).notes.unshift([ME, 'Just now', v.n]); addFeed(name, 'edit', '', 'Note by Ravi', 'Just now', v.n); }, 'Note saved.');
  });
  M.sheet('crm_next', function (arg) {
    var a = (arg || '').split('|'), name = a[0], x = info(name);
    return form('Next step for ' + name, 'Save step', M.field('What to do', { req: true, value: a[1] || (x.next ? x.next.text : ''), placeholder: 'Call about the price' }) + M.field('Due on', { type: 'select', value: 'Tomorrow', options: ['Today', 'Tomorrow', 'Tue 15 Dec', 'Wed 16 Dec', 'Fri 18 Dec', 'Mon 21 Dec'] }) + M.field('Time', { type: 'select', value: '10:00 am', options: ['10:00 am', '12:00 pm', '3:00 pm', '6:00 pm'] }) + '<p class="m-muted">Saving also creates a task for ' + esc(lead(name).owner) + '.</p>', function (v) {
      var dd = v['Due on'], m = /(\d+) Dec/.exec(dd); if (a[1]) x.done.nba = true;
      x.next = { text: v['What to do'], due: dd + ', ' + v.Time };
      addFeed(name, 'check', '', 'Next step set: ' + v['What to do'], 'Just now, due ' + x.next.due);
      addTask(v['What to do'], name, lead(name).owner, m ? +m[1] : dd === 'Today' ? TODAY : TODAY + 1, v.Time, 'Next step');
    }, 'Next step saved. A task was added.');
  });
  M.menu('crm_addfile', function (name) {
    function add(file, size) { var f = [file, size, 'uploaded by Ravi just now', 'pending']; info(name).files.unshift(f); addFeed(name, 'clip', '', 'File added: ' + file); redraw('File added. It can be opened after the scan.'); setTimeout(function () { f[3] = 'ok'; if (location.hash.indexOf('#lead') === 0 && !document.querySelector('.m-scrim')) M.paint(); }, 2500); }
    return { title: 'Add a file', items: [{ icon: 'camera', label: 'Take a photo', run: function () { add('Site photo.jpg', '1.1 MB'); } }, { icon: 'file', label: 'Choose a file', run: function () { add('Booking form draft.pdf', '380 KB'); } }] };
  });
  M.menu('crm_file', function (arg) {
    var a = arg.split('|'), x = info(a[0]), f = x.files[+a[1]];
    var items = f[3] === 'blocked' ? [{ icon: 'whatsapp', label: 'Ask the buyer to send it again', sub: 'It cannot be opened. Ask for a PDF or photo.', go: 'thread/' + enc(a[0]) }] : f[3] === 'pending' ? [{ icon: 'clock', label: 'Still scanning', toast: 'Wait for the scan to finish.' }] : [{ icon: 'eye', label: 'Open', toast: 'Sample copy. The prototype does not keep file contents.' }, { icon: 'download', label: 'Download', toast: f[0] + ' saved to your phone.' }, { icon: 'share', label: 'Send to ' + first(a[0]), go: 'thread/' + enc(a[0]) }];
    items.push({ icon: 'trash', label: 'Delete file', danger: true, run: function () { ask('Delete ' + f[0] + '?', 'It goes to the recycle bin. You can restore it for 30 days.', 'Delete file', function () { var k = x.files.indexOf(f); x.files.splice(k, 1); recycle.unshift(['File', f[0], ME, 'Just now', 30, function () { x.files.splice(k, 0, f); }]); }, 'File deleted.'); } });
    return { title: f[0], items: items };
  });
  var UNITLIST = ['Skyline A-1204', 'Skyline A-1403', 'Skyline B-1106', 'Skyline A-1505', 'Lake Vista 1-1204', 'Green Meadows F-204', 'Green Meadows V-14', 'Skyline Towers, any unit', 'Lake Vista, any unit'];
  M.sheet('crm_addint', function (name) {
    return form('Add a project or unit', 'Add to lead', M.field('Project or unit', { type: 'select', req: true, options: UNITLIST }) + M.field('Interest', { type: 'select', value: 'Interested', options: ['Interested', 'Shortlisted', 'Visited', 'Rejected', 'Booked'] }) + M.field('Budget in ₹ lakh', { type: 'number', name: 'b' }), function (v) {
      var x = info(name), w = v['Project or unit'];
      if (x.interests.some(function (q) { return q[0] === w; })) return w + ' is already linked. Change its interest in the list.';
      x.interests.push([w, v.Interest, +v.b || '']); return 'Added.';
    });
  });
  M.menu('crm_interest', function (arg) {
    var a = arg.split('|'), x = info(a[0]), n = x.interests[+a[1]];
    return { title: n[0], items: ['Interested', 'Shortlisted', 'Visited', 'Rejected', 'Booked'].map(function (s) { return { icon: s === n[1] ? 'check' : 'chevron-right', label: 'Mark ' + s.toLowerCase(), run: function () { n[1] = s; addFeed(a[0], 'building', '', n[0] + ' marked ' + s.toLowerCase()); redraw('Saved: ' + n[0] + ', ' + s.toLowerCase() + '.'); } }; }).concat([{ icon: 'trash', label: 'Remove', danger: true, run: function () { x.interests.splice(x.interests.indexOf(n), 1); redraw(n[0] + ' removed.'); } }]) };
  });
  M.sheet('crm_addoffer', function (arg) {
    var a = (arg || '').split('|'), name = a[0], x = info(name), prev = a[1] != null ? x.offers[+a[1]] : null;
    return form(prev ? 'Counter the offer of ' + money(prev.amt) : 'Record an offer', prev ? 'Save counter' : 'Save offer', M.field('Amount in ₹ lakh', { type: 'number', req: true, name: 'a', placeholder: '102' }) + M.field('Offered by', { type: 'select', value: prev && prev.by === 'customer' ? 'Business' : 'Customer', options: ['Customer', 'Business'] }), function (v) {
      var amt = parseFloat(v.a); if (!(amt > 0)) return 'Enter the amount in lakh, such as 102.';
      if (prev) prev.status = 'Countered'; x.offers.push({ amt: amt, by: v['Offered by'].toLowerCase(), status: 'Open', when: '13 December' }); addFeed(name, 'rupee', '', 'Offer of ' + money(amt) + ' by the ' + v['Offered by'].toLowerCase(), 'Just now'); return 'Offer saved.';
    });
  });
  M.sheet('crm_units', function () { return { title: 'Units', body: M.list(D.projects.map(function (p) { return M.row({ icon: 'building', title: p.name, sub: p.avail + ' of ' + p.units + ' available, ' + p.price, go: 'inventory' }); })) }; });

  /* ================= site visits (data) ================= */
  var seq = 1;
  function V(name, project, unit, d, time, owner, status, o) {
    var v = Object.assign({ id: seq++, name: name, type: 'Site visit', place: 'On site', project: project, unit: unit, d: d, time: time, mins: 60, owner: owner, status: status, confirm: status === 'Scheduled' ? 'Awaiting' : 'Confirmed', reminded: false, outcome: '', note: '', risk: '', chat: true, used: '' }, o || {});
    if (!v.code) v.code = 'VB-' + (1000 + (v.id * 1931) % 9000);
    if (!v.history) v.history = [['1 Dec, 11:00 am', v.owner, 'Booked for ' + dt(v.d) + ', ' + v.time]];
    return v;
  }
  var visits = [
    V('Priya Sharma', 'Skyline Towers', 'A-1204', 19, '3:30 pm', ME, 'Scheduled', { code: 'VB-4821', history: [['11 Dec, 4:10 pm', ME, 'Booked from the WhatsApp chat for Sat 19 Dec, 3:30 pm']] }),
    V('Rahul Verma', 'Green Meadows', 'Villa 14', 13, '5:15 pm', 'Sneha N.', 'Scheduled'),
    V('Meera Rao', 'Skyline Towers', 'B-1101', 19, '10:00 am', 'Sneha N.', 'Confirmed', { reminded: true }),
    V('Divya Patel', 'Skyline Towers', 'B-1504', 19, '11:30 am', ME, 'Confirmed'), V('Imran Khan', 'Skyline Towers', 'B-0902', 19, '11:30 am', 'Sanjay Rao', 'Scheduled'), V('Farhan Ali', 'Lake Vista', 'No unit yet', 19, '11:30 am', 'Sanjay Rao', 'Scheduled', { chat: false }),
    V('Meera Rao', 'Skyline Towers', 'B-1101', 14, '10:00 am', 'Sneha N.', 'Confirmed', { code: 'VB-2207', reminded: true }),
    V('Suresh K.', 'Lake Vista', 'L-705', 16, '12:00 pm', 'Sneha N.', 'Rescheduled', { confirm: 'Awaiting', risk: 'Has moved the time twice and has not replied to the last message.', history: [['5 Dec, 10:00 am', 'Sanjay Rao', 'Booked for Sat 12 Dec, 12:00 pm'], ['11 Dec, 6:20 pm', 'Sanjay Rao', 'Sat 12 Dec, 12:00 pm to Wed 16 Dec, 12:00 pm. Reason: family function']] }),
    V('Neha Kapoor', 'Green Meadows', 'No unit yet', TODAY, '11:00 am', ME, 'Confirmed', { code: 'VB-4827', reminded: true }),
    V('Vikram Nair', 'Skyline Towers', 'A-1403', TODAY, '4:00 pm', ME, 'Scheduled', { type: 'Meeting', place: 'Office' }),
    V('Sana Joshi', 'Skyline Towers', 'B-1101', 20, '11:00 am', ME, 'Scheduled'),
    V('Meera Rao', 'Skyline Towers', 'A-1403', 12, '9:30 am', ME, 'Completed', { code: 'VB-5510', used: '12 Dec, 9:28 am', outcome: 'Liked it, wants A-1403' }),
    V('Kiran Tiwari', 'Lake Vista', 'No unit yet', 9, '2:00 pm', 'Sneha N.', 'No-show', { outcome: 'Did not come, did not answer', confirm: 'Awaiting', reminded: true }),
    V('Arjun Reddy', 'Skyline Towers', 'B-0902', 7, '11:00 am', 'Sneha N.', 'Completed', { outcome: 'Needs time, checking loan', used: '7 Dec, 10:52 am' }),
    V('Rahul Verma', 'Green Meadows', 'Villa 14', 4, '4:30 pm', 'Sanjay Rao', 'Completed', { outcome: 'Liked it, wants a payment plan', used: '4 Dec, 4:21 pm' }),
    V('Neha Kapoor', 'Green Meadows', 'No unit yet', 3, '10:00 am', 'Sneha N.', 'Cancelled', { outcome: 'Buyer was travelling' })
  ];
  var VTONE = { Scheduled: 'amber', Confirmed: 'blue', Rescheduled: 'violet', Completed: 'green', Cancelled: '', 'No-show': 'red' };
  var TYPES = ['Site visit', 'Meeting', 'Call', 'Demo', 'Counselling', 'Inspection', 'Test drive', 'Other'];
  var cfg = { slot: 30, cap: 3, notice: '4 hours', days: [['Monday', true, '10:00 am', '6:00 pm'], ['Tuesday', true, '10:00 am', '6:00 pm'], ['Wednesday', true, '10:00 am', '6:00 pm'], ['Thursday', true, '10:00 am', '6:00 pm'], ['Friday', true, '10:00 am', '6:00 pm'], ['Saturday', true, '10:00 am', '6:00 pm'], ['Sunday', true, '10:00 am', '2:00 pm']], per: {} };
  function live(v) { return v.status !== 'Cancelled' && v.status !== 'No-show' && v.status !== 'Completed'; }
  function byId(id) { return visits.filter(function (v) { return v.id === +id; })[0] || visits[0]; }
  function order(a, b) { return a.d - b.d || mins(a.time) - mins(b.time); }
  function capFor(p) { return cfg.per[p] || cfg.cap; }
  function taken(d, time, project, not) { return visits.filter(function (v) { return live(v) && v.type === 'Site visit' && v.d === d && v.time === time && v.project === project && v.id !== not; }).length; }
  function tfmt(m) { var h = Math.floor(m / 60); return (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + (h < 12 ? ' am' : ' pm'); }
  function slots(d) { var c = cfg.days[((d % 7) + 7) % 7], out = []; if (!c[1]) return out; for (var t = mins(c[2]); t <= mins(c[3]) - 30; t += cfg.slot) out.push(tfmt(t)); return out; }
  var SLOTS = ['10:00 am', '11:00 am', '11:30 am', '12:00 pm', '2:00 pm', '3:30 pm', '4:00 pm', '4:30 pm', '5:30 pm'];
  function hist(v, what) { v.history.push(['13 Dec, just now', ME, what]); }
  function parseDay(s, fallback) { var m = /(\d+) Dec/.exec(s || ''); return m ? +m[1] : fallback; }

  M.sheet('crm_bookvisit', function (arg) {
    var who = arg || 'Priya Sharma', l = lead(who), who2 = leadNames().indexOf(who) < 0 ? [who].concat(leadNames()) : leadNames();
    var x = info(who), suggested = x.visit ? parseDay(x.visit[0], 19) : 19;
    return form('Book a visit', 'Book visit', M.field('Lead or contact', { type: 'select', req: true, value: arg ? who : '', options: who2 }) +
      M.field('What', { type: 'select', value: 'Site visit', options: TYPES }) + M.field('Date', { type: 'date', req: true, value: suggested + ' Dec 2026' }) +
      M.field('Time', { type: 'select', req: true, value: x.visit ? '11:00 am' : '3:30 pm', options: SLOTS, help: 'Full times are refused when you book.' }) +
      M.field('Who will take the visit', { type: 'select', value: l.owner, options: PEOPLE }) + M.field('Where', { type: 'select', value: 'On site', options: ['On site', 'Office', 'Online', 'Phone'] }) +
      M.field('Project', { type: 'select', value: l.project, options: PROJECTS.concat('No project') }) + M.field('Unit', { type: 'select', value: 'No unit yet', options: ['No unit yet', 'A-1204', 'A-1403', 'B-0902', 'B-1101', 'B-1504', 'Villa 9', 'Villa 14', 'Villa 22', 'L-302', 'L-704'] }) +
      M.field('How long', { type: 'select', value: '60 minutes', options: ['30 minutes', '60 minutes', '90 minutes', '2 hours'] }) + M.field('WhatsApp confirmation', { type: 'select', value: 'Send it to the buyer', options: ['Send it to the buyer', 'Do not send'] }) +
      M.ai('Suggested time', 'Sat 19 Dec at 4:00 pm. ' + l.owner + ' is free and this buyer usually replies in the afternoon.'), function (v) {
      var name = v['Lead or contact'], d = parseDay(v.Date, 19), t = v.Time, p = v.Project;
      if (d < TODAY) return 'That day has passed. Choose a later date.';
      if (v.What === 'Site visit' && taken(d, t, p) >= capFor(p)) return t + ' on ' + dt(d) + ' is full. Choose another time.';
      var clash = visits.filter(function (q) { return live(q) && q.d === d && q.time === t && q.owner === v['Who will take the visit']; })[0];
      var nv = V(name, p, v.Unit, d, t, v['Who will take the visit'], 'Scheduled', { type: v.What, place: v.Where, mins: parseInt(v['How long'], 10) });
      nv.history = [['13 Dec, just now', ME, 'Booked for ' + day(d) + ', ' + t]]; visits.push(nv);
      if (has(name)) { addFeed(name, 'calendar', 'amber', v.What + ' booked', 'Just now, for ' + day(d) + ', ' + t); info(name).done.visit = true; var s = lead(name).stage; if (v.What === 'Site visit' && (s === 'New' || s === 'Contacted')) applyStage(name, 'Visit booked', '', 'Sales pipeline'); }
      cal.at = d;
      return clash ? 'Booked. ' + nv.owner + ' also has ' + clash.name + ' at ' + t + '.' : v.What + ' booked for ' + day(d) + ', ' + t + (v['WhatsApp confirmation'] === 'Do not send' ? '.' : '. A WhatsApp confirmation is queued.');
    });
  });

  function visitRow(v, showDay) {
    return M.row({ av: v.name, title: v.name, sub: (showDay ? day(v.d) + ', ' : '') + v.time + ', ' + v.project + (v.unit !== 'No unit yet' ? ' ' + v.unit : ''), tags: M.tag(v.status, VTONE[v.status]) + (v.type !== 'Site visit' ? M.tag(v.type, 'line') : '') + (v.used && live(v) ? M.tag('Checked in', 'green') : '') + (v.risk && live(v) ? M.tag('May not come', 'amber') : ''), sheet: 'crm_visit', arg: v.id, end: ico('chevron-right') });
  }
  M.sheet('crm_visit', function (arg) {
    var v = byId(arg), id = v.id, btns = [];
    if (v.status === 'Completed') btns = [M.btn('Follow-up draft', { icon: 'send', sheet: 'crm_draft', arg: id + '|follow' })];
    else if (!live(v)) btns = [M.btn('Book again', { kind: 'primary', icon: 'calendar', sheet: 'crm_resched', arg: id })];
    else {
      if (v.d === TODAY && !v.used) btns.push(M.btn('Check in', { kind: 'primary', icon: 'check', act: 'crm_checkin', arg: id }));
      btns.push(M.btn(v.used ? 'Save outcome' : 'Complete', { kind: v.used ? 'primary' : '', sheet: 'crm_outcome', arg: id }));
      if (v.confirm !== 'Confirmed') btns.push(M.btn('Mark confirmed', { act: 'crm_confirm', arg: id }));
      btns.push(M.btn('Reschedule', { icon: 'clock', sheet: 'crm_resched', arg: id }), M.btn('Did not come', { act: 'crm_noshow', arg: id }), M.btn('Cancel visit', { kind: 'danger', sheet: 'crm_cancel', arg: id }));
    }
    return { title: v.type + ', ' + day(v.d) + ' ' + v.time, body:
      '<div class="crm-top">' + M.av(v.name) + '<span class="m-grow"><b>' + esc(v.name) + '</b><br><span class="m-muted">' + esc(v.project + ', ' + v.unit) + '</span></span></div>' +
      '<div class="crm-tags">' + M.tag(v.status, VTONE[v.status]) + M.tag('Buyer: ' + v.confirm.toLowerCase(), v.confirm === 'Confirmed' ? 'green' : 'amber') + M.tag(v.reminded ? 'Reminder sent' : 'Reminder due the day before', v.reminded ? 'green' : 'line') + M.tag(v.chat ? 'Linked to chat' : 'No chat yet', v.chat ? 'teal' : 'line') + '</div>' +
      (v.risk && live(v) ? M.ai('May not come', v.risk, [M.btn('Draft a reminder', { icon: 'send', sheet: 'crm_draft', arg: id + '|remind' })]) : '') +
      M.btns(btns) +
      M.facts([['Where', v.place], ['With', v.owner], ['Length', v.mins + ' minutes'], ['Checked in', v.used || 'Not yet'], ['Outcome', v.outcome || 'Not yet']].concat(v.note ? [['Note', v.note]] : [])) +
      M.list([M.row({ icon: 'qr', title: 'Visit pass', sub: v.code, sheet: 'crm_pass', arg: id, end: ico('chevron-right') }), M.row({ icon: 'clock', title: 'History', sub: v.history.length + (v.history.length === 1 ? ' entry' : ' entries'), sheet: 'crm_history', arg: id, end: ico('chevron-right') }), M.row({ icon: 'star', title: 'AI help and feedback', sub: 'Before you meet, voice note, follow-up', sheet: 'crm_help', arg: id, end: ico('chevron-right') }), M.row({ icon: 'user', title: 'Open lead', sub: v.name, go: 'lead/' + enc(v.name) })]) };
  });
  M.sheet('crm_pass', function (arg) { var v = byId(arg); return { title: 'Visit pass', body: '<div class="m-hero">' + M.tile('qr', 'brand') + '<h2>' + v.code + '</h2><p class="m-muted">' + esc(v.project + ', ' + v.unit) + '<br>' + day(v.d) + ' at ' + v.time + '<br>Meet ' + esc(v.owner) + ' at the site office</p></div>' + M.btns([M.btn('Open map link', { icon: 'pin', toast: 'The map opens at the project pin.' }), M.btn('Send to buyer', { icon: 'whatsapp', toast: 'The visit pass would be sent to ' + v.name + ' on WhatsApp.' })]) + '<p class="m-muted">The code works once, on the day of the visit.</p>' }; });
  M.sheet('crm_history', function (arg) { var v = byId(arg); return { title: 'History', body: M.time(v.history.slice().reverse().map(function (h) { return ['clock', h[2], h[0] + ', by ' + h[1]]; })) }; });
  M.sheet('crm_help', function (arg) {
    var v = byId(arg);
    return { title: 'Before and after', ok: 'Save note', body: M.ai('Before you meet', 'Asked about east facing homes and covered parking. Budget about ₹1.1 Cr. Has a home loan in process. Carry the payment plan for ' + (v.unit === 'No unit yet' ? v.project : v.unit) + '.') +
      M.form(M.field('Feedback after the visit', { type: 'area', name: 'n', value: v.note, placeholder: 'Type it, or record a voice note' })) + M.btns([M.btn('Record a voice note', { icon: 'mic', act: 'crm_voice' }), M.btn('Draft a follow-up', { icon: 'send', sheet: 'crm_draft', arg: v.id + '|follow' })]), onOk: function (val) { v.note = val.n; hist(v, 'Feedback added'); redraw('Note saved.'); } };
  });
  M.act('crm_voice', function (el) { var t = el.closest('.m-sheet-body').querySelector('textarea'); t.value = 'Liked the view from the balcony. Wants a price for two parking slots.'; M.toast('Sample voice note written down. Check it, then save.'); });
  M.sheet('crm_draft', function (arg) {
    var a = arg.split('|'), v = byId(a[0]), f = first(v.name);
    var text = a[1] === 'remind' ? 'Hello ' + f + ', a reminder of your visit to ' + v.project + ' on ' + day(v.d) + ' at ' + v.time + '. Please reply YES if the time still suits you.' : 'Hello ' + f + ', thank you for coming to ' + v.project + '. I will share the details we spoke about today. Is there anything else you would like to know?';
    return { title: 'Message to ' + v.name, ok: 'Send', done: 'Message added to the chat. Nothing is sent in the prototype.', body: M.form(M.field('Draft message', { type: 'area', req: true, name: 'm', value: text, help: 'A draft. Edit it, then send it yourself.' })), onOk: function () { hist(v, 'Message sent to the buyer'); } };
  });
  M.act('crm_confirm', function (el) { var v = byId(el.dataset.arg); v.confirm = 'Confirmed'; if (v.status === 'Scheduled') v.status = 'Confirmed'; hist(v, 'Buyer confirmed'); M.close(true); redraw(v.name + ' confirmed.'); });
  function checkIn(v) { v.used = '13 Dec, 10:00 am'; v.confirm = 'Confirmed'; hist(v, 'Checked in at the site'); if (has(v.name) && (lead(v.name).stage === 'Visit booked')) applyStage(v.name, 'Visit done', '', 'Sales pipeline'); }
  M.act('crm_checkin', function (el) { var v = byId(el.dataset.arg); checkIn(v); M.close(true); redraw(v.name + ' is checked in.'); });
  M.act('crm_noshow', function (el) {
    var v = byId(el.dataset.arg); M.close(true);
    ask('Did ' + v.name + ' not come?', 'The visit is marked as missed and a follow-up task is made for ' + v.owner + '.', 'Mark as missed', function () { v.status = 'No-show'; v.outcome = 'Did not come'; hist(v, 'Marked as did not come'); addTask('Call ' + v.name + ', did not come to the visit', v.name, v.owner, 14, '10:00 am', 'No-show'); }, 'Marked as missed. A follow-up task was added.');
  });
  M.sheet('crm_outcome', function (arg) {
    var v = byId(arg);
    return form('How did the visit go?', 'Save outcome', '<p class="m-muted">' + esc(v.name + ', ' + v.project + ', ' + v.unit + ', ' + v.time) + '</p>' + M.field('Outcome', { type: 'select', value: 'Liked it', options: ['Liked it', 'Wants another unit', 'Needs time', 'Not interested'], help: 'Not interested asks you for a lost reason.' }) + M.field('Note', { type: 'area', value: v.note, placeholder: 'What did the buyer say?' }) + M.field('Next step', { type: 'select', value: 'Send cost sheet', options: ['Send cost sheet', 'Call back', 'Book a second visit', 'Nothing for now'] }) + M.field('By when', { type: 'select', value: 'Tomorrow', options: ['Tomorrow', 'In 2 days', 'Next week'] }), function (val) {
      var how = val.Outcome, next = val['Next step'];
      v.status = 'Completed'; v.outcome = how; v.note = val.Note; v.confirm = 'Confirmed'; if (!v.used) v.used = v.d === TODAY ? '13 Dec, 10:00 am' : 'Not recorded';
      hist(v, 'Completed: ' + how);
      if (next !== 'Nothing for now') addTask(next + ' for ' + v.name, v.name, v.owner, TODAY + { Tomorrow: 1, 'In 2 days': 2, 'Next week': 7 }[val['By when']], '10:00 am', 'Visit');
      if (has(v.name)) { if (how === 'Not interested') setTimeout(function () { M.show(lostSheet(v.name)); }, 0); else if (lead(v.name).stage === 'Visit booked') applyStage(v.name, 'Visit done', '', 'Sales pipeline'); }
      return 'Outcome saved.' + (next !== 'Nothing for now' ? ' A task was added.' : '');
    });
  });
  M.sheet('crm_resched', function (arg) {
    var v = byId(arg);
    return form(live(v) ? 'Reschedule visit' : 'Book again', 'Move visit', '<p class="m-muted">' + esc(v.name) + ', ' + (live(v) ? 'now on ' : 'was on ') + day(v.d) + ', ' + v.time + '</p>' + M.field('New day', { type: 'date', req: true, value: '20 Dec 2026' }) + M.field('Time', { type: 'select', req: true, options: SLOTS }) + M.field('Who will take the visit', { type: 'select', value: v.owner, options: PEOPLE }) + M.field('Reason for the change', { req: true }) + M.field('Tell the buyer on WhatsApp', { type: 'select', value: 'Yes', options: ['Yes', 'No'] }), function (val) {
      var d = parseDay(val['New day'], 20); if (d < TODAY) return 'That day has passed. Choose a later date.';
      if (taken(d, val.Time, v.project, v.id) >= capFor(v.project)) return val.Time + ' on ' + dt(d) + ' is full. Choose another time.';
      var was = day(v.d) + ', ' + v.time; v.d = d; v.time = val.Time; v.owner = val['Who will take the visit']; v.status = 'Rescheduled'; v.confirm = 'Awaiting'; v.reminded = false; v.outcome = ''; v.used = ''; v.risk = '';
      hist(v, was + ' to ' + day(d) + ', ' + v.time + '. Reason: ' + val['Reason for the change']);
      return 'Visit moved.' + (val['Tell the buyer on WhatsApp'] === 'Yes' ? ' The buyer gets a WhatsApp message.' : '');
    });
  });
  M.sheet('crm_cancel', function (arg) {
    var v = byId(arg);
    return { title: 'Cancel this visit?', ok: 'Cancel visit', cancel: 'Keep visit', danger: true, body: M.form('<p class="m-muted">' + esc(v.name) + '’s visit on ' + day(v.d) + ', ' + v.time + ' will be cancelled. The lead stays in your pipeline.</p>' + M.field('Reason', { type: 'select', req: true, options: ['Buyer asked to cancel', 'Buyer is not reachable', 'Sales person is not available', 'Booked by mistake'] }) + M.field('Tell the buyer on WhatsApp', { type: 'select', value: 'Yes', options: ['Yes', 'No'] })),
      onOk: function (val) { v.status = 'Cancelled'; v.outcome = val.Reason; hist(v, 'Cancelled. Reason: ' + val.Reason); redraw('Visit cancelled.'); } };
  });

  /* ================= tasks ================= */
  function T(id, title, lead, owner, d, time, origin, done) { return { id: id, title: title, lead: lead, owner: owner, d: d, time: time, origin: origin, done: !!done }; }
  var tasks = [
    T(1, 'Call Arjun Reddy about loan papers', 'Arjun Reddy', ME, 10, '5:00 pm', 'Next step'), T(2, 'Send Green Meadows brochure to Neha Kapoor', 'Neha Kapoor', ME, 12, '11:00 am', 'Manual'),
    T(3, 'Send revised cost sheet to Meera Rao', 'Meera Rao', ME, TODAY, '12:00 pm', 'Next step'), T(4, 'First call to Amit Mehta', 'Amit Mehta', ME, TODAY, '2:00 pm', 'Rule'), T(5, 'Confirm Priya Sharma’s site visit', 'Priya Sharma', ME, TODAY, '4:00 pm', 'Visit'),
    T(6, 'Call Kiran Tiwari, did not come to the visit', 'Kiran Tiwari', 'Sneha N.', 10, '10:00 am', 'No-show'), T(7, 'Share payment plan with Rahul Verma', 'Rahul Verma', ME, 15, '10:00 am', 'Next step'),
    T(8, 'Collect agreement papers from Meera Rao', 'Meera Rao', ME, 17, '4:00 pm', 'Manual'), T(9, 'Follow up with Suresh K. after his visit', 'Suresh K.', ME, 18, '11:00 am', 'Visit'),
    T(10, 'Call back about parking', 'Kiran Tiwari', 'Sneha N.', TODAY, '1:00 pm', 'Manual'), T(11, 'Send floor plan', 'Sana Joshi', 'Sanjay Rao', TODAY, '5:00 pm', 'Manual'),
    T(12, 'Visit reminder call', 'Suresh K.', 'Priya M.', 15, '10:00 am', 'Visit'), T(13, 'Update Tower B price list', 'No lead', ME, TODAY, '9:40 am', 'Manual', true)
  ];
  var nextTask = 14;
  function addTask(title, lead, owner, d, time, origin) { tasks.push(T(nextTask++, title, lead, owner, d, time, origin)); }
  var ORIGIN = { 'Next step': 'blue', Visit: 'amber', 'No-show': 'red', Rule: 'violet', Manual: 'line', Note: 'teal' };
  var TK = { who: 'mine', plan: false, order: false };
  var PLAN = [[1, 'Overdue for three days and the deal is going cold.'], [3, 'Meera is in negotiation and waits for the price today.'], [4, 'A new lead. A call within the first hour gets more replies.'], [5, 'The visit is on Saturday. Confirm before the evening.'], [2, 'Overdue, but the buyer has not asked again.']];
  function overdue(t) { return !t.done && t.d < TODAY; }
  function taskRow(t) {
    return '<div class="crm-task' + (t.done ? ' is-done' : '') + '"><label class="check"><input type="checkbox"' + (t.done ? ' checked' : '') + ' data-act="crm_tick" data-arg="' + t.id + '" aria-label="Done: ' + esc(t.title) + '"></label>' +
      M.row({ title: t.title, sub: (t.d === TODAY ? 'Today, ' : (overdue(t) ? 'Was due ' : '') + day(t.d) + ', ') + t.time + (TK.who === 'team' ? ', ' + t.owner : ''), tags: M.tag(t.origin, ORIGIN[t.origin]) + (overdue(t) && t.d <= 11 ? M.tag('Escalated to team leader', 'red') : ''), sheet: 'crm_task', arg: t.id }) + '</div>';
  }
  M.screen('tasks', {
    group: 'Sell', title: 'Tasks', tab: 'calendar', ws: ['tasks'],
    sub: function () { var m = tasks.filter(function (t) { return TK.who === 'team' || t.owner === ME; }); return m.filter(overdue).length + ' overdue, ' + m.filter(function (t) { return !t.done && t.d === TODAY; }).length + ' due today'; },
    actions: [{ icon: 'bolt', label: 'Add from a note or chat', sheet: 'crm_fromnote' }],
    body: function () {
      var mine = tasks.filter(function (t) { return TK.who === 'team' || t.owner === ME; }).sort(order);
      var today = mine.filter(function (t) { return !t.done && t.d === TODAY; });
      if (TK.order) today.sort(function (a, b) { var k = function (t) { var i = PLAN.map(function (p) { return p[0]; }).indexOf(t.id); return i < 0 ? 99 : i; }; return k(a) - k(b); });
      var group = function (title, t, list) { return list.length ? '<div class="m-head"><h2>' + title + '</h2>' + M.tag(String(list.length), t) + '</div><div class="m-list">' + list.map(taskRow).join('') + '</div>' : ''; };
      var plan = TK.plan ? M.ai('Suggested order for today', PLAN.filter(function (p) { var t = tasks.filter(function (x) { return x.id === p[0]; })[0]; return t && !t.done; }).map(function (p, i) { return (i + 1) + '. ' + tasks.filter(function (x) { return x.id === p[0]; })[0].title + '. ' + p[1]; }).join(' '), [M.btn(TK.order ? 'Back to time order' : 'Use this order', { icon: 'sort', act: 'crm_useplan' }), M.btn('Hide', { kind: 'ghost', act: 'crm_plan' })])
        : M.ai('Plan my day', 'A suggested order for your tasks, with the reason for each. Nothing changes until you use it.', [M.btn('Plan my day', { icon: 'bolt', act: 'crm_plan' })]);
      return seg('crm_who', [['mine', 'My tasks'], ['team', 'Team']], TK.who, 'Whose tasks') +
        group('Overdue', 'red', mine.filter(overdue)) + group(TK.order ? 'Today, suggested order' : 'Today', 'amber', today) + plan +
        group('This week', '', mine.filter(function (t) { return !t.done && t.d > TODAY && t.d <= 20; })) + group('Later', '', mine.filter(function (t) { return !t.done && t.d > 20; })) + group('Done', 'green', mine.filter(function (t) { return t.done; })) +
        (mine.length ? '' : none('checks', 'No tasks', 'Add one, or set a next step on a lead.')) +
        '<p class="m-muted">A task comes from a next step on a lead, a booked visit, a buyer who did not come, or an automation rule. The tag says which. A task overdue for two days goes to the team leader.</p>';
    },
    fab: { label: 'Add task', sheet: 'crm_task' },
    empty: ['No tasks', 'Add one, or set a next step on a lead.', 'Add task', { sheet: 'crm_task' }]
  });
  M.act('crm_who', function (el) { TK.who = el.dataset.arg; M.paint(); });
  M.act('crm_plan', function () { TK.plan = !TK.plan; if (!TK.plan) TK.order = false; M.paint(); });
  M.act('crm_useplan', function () { TK.order = !TK.order; TK.who = 'mine'; redraw(TK.order ? 'Today’s tasks are in the suggested order.' : 'Back to time order.'); });
  M.act('crm_tick', function (el) { var t = tasks.filter(function (x) { return x.id === +el.dataset.arg; })[0]; t.done = el.checked; redraw((t.done ? 'Done: ' : 'Opened again: ') + t.title + '.'); });
  var TIMES = ['10:00 am', '11:00 am', '12:00 pm', '2:00 pm', '4:00 pm', '5:00 pm', '6:00 pm'];
  M.sheet('crm_task', function (arg) {
    var s = String(arg == null ? '' : arg), t = tasks.filter(function (x) { return String(x.id) === s; })[0], preset = s.indexOf('lead:') === 0 ? s.slice(5) : s.indexOf('note:') === 0 ? s.split(':')[1] : '';
    var v = t || { title: s.indexOf('note:') === 0 ? s.split(':')[2] : '', lead: preset || 'No lead', owner: ME, d: s.indexOf('note:') === 0 ? +s.split(':')[3] : 14, time: '10:00 am' };
    var body = M.field('What needs doing', { req: true, value: v.title }) + M.field('Lead', { type: 'select', value: v.lead, options: ['No lead'].concat(leadNames()) }) + M.field('Owner', { type: 'select', value: v.owner, options: PEOPLE, help: 'Only active members can be picked.' }) +
      M.field('Due day', { type: 'date', value: (v.d < 1 ? 1 : v.d) + ' Dec 2026' }) + M.field('Time', { type: 'select', value: v.time, options: TIMES }) + M.field('Reminder', { type: 'select', value: '15 minutes before', options: ['15 minutes before', '1 hour before', 'No reminder'] }) +
      (t ? M.btns((t.lead !== 'No lead' ? [M.btn('Open lead', { icon: 'user', go: 'lead/' + enc(t.lead) })] : []).concat(M.btn('Delete task', { kind: 'danger', icon: 'trash', act: 'crm_deltask', arg: t.id }))) : '');
    return form(t ? 'Edit task' : 'Add task', t ? 'Save task' : 'Add task', body, function (f) {
      var d = parseDay(f['Due day'], v.d);
      if (t) { Object.assign(t, { title: f['What needs doing'], lead: f.Lead, owner: f.Owner, d: d, time: f.Time }); return 'Task saved.'; }
      addTask(f['What needs doing'], f.Lead, f.Owner, d, f.Time, s.indexOf('note:') === 0 ? 'Note' : 'Manual'); return 'Task added for ' + f.Owner + '.';
    });
  });
  M.act('crm_deltask', function (el) { var t = tasks.filter(function (x) { return x.id === +el.dataset.arg; })[0]; M.close(true); ask('Delete this task?', t.title + '. It can be restored from the recycle bin.', 'Delete task', function () { tasks.splice(tasks.indexOf(t), 1); recycle.unshift(['Task', t.title, ME, 'Just now', 30, function () { tasks.push(t); }]); }, 'Task deleted.'); });
  M.sheet('crm_fromnote', function () {
    return { title: 'Task from a note or chat', ok: 'Suggest a task', body: M.form(M.field('Paste or type the note', { type: 'area', req: true, name: 'n', value: 'Sana says she will decide after her father sees the flat. Call her on Wednesday morning.' }) + '<p class="m-muted">The suggestion opens as a task for you to check. Nothing is added until you press Add task.</p>'),
      onOk: function (v) {
        var who = leadNames().filter(function (n) { return v.n.toLowerCase().indexOf(n.split(' ')[0].toLowerCase()) >= 0; })[0] || 'No lead';
        var title = who === 'No lead' ? v.n.split(/[.!?]/)[0].slice(0, 80) : 'Call ' + who + ' back, from a note';
        M.show(M.sheets.crm_task('note:' + who + ':' + title.replace(/:/g, ' ') + ':' + (/wednesday/i.test(v.n) ? 16 : /tomorrow/i.test(v.n) ? 14 : 15))); M.toast('Suggested task. Check it, then add it.');
      } };
  });

  /* ================= calendar ================= */
  var cal = { view: 'day', at: TODAY, scope: 'mine', person: 'Sneha N.', only: false };
  var TEAM = ['Ravi Kumar', 'Sneha N.', 'Sanjay Rao'];
  function events() {
    var who = function (o) { return cal.scope === 'all' || (cal.scope === 'team' ? TEAM.indexOf(o) >= 0 : o === (cal.scope === 'mine' ? ME : cal.person)); };
    var out = visits.filter(function (v) { return v.status !== 'Cancelled' && who(v.owner) && (!cal.only || v.type === 'Site visit'); }).map(function (v) {
      return { d: v.d, time: v.time, title: v.name, sub: v.type + ', ' + v.project + ', ' + v.owner, k: v.status === 'No-show' ? 'r' : v.status === 'Completed' ? 'g' : '', sheet: 'crm_visit', arg: v.id };
    });
    if (!cal.only) tasks.filter(function (t) { return !t.done && who(t.owner); }).forEach(function (t) { out.push({ d: t.d, time: t.time, title: t.title, sub: 'Task, ' + t.owner, k: t.d < TODAY ? 'r' : 't', sheet: 'crm_task', arg: t.id }); });
    return out.sort(order);
  }
  function evHtml(e) { return '<button type="button" class="crm-ev' + (e.k ? ' crm-ev--' + e.k : '') + '" data-sheet="' + e.sheet + '" data-arg="' + e.arg + '"><i></i><time>' + e.time + '</time><span><b>' + esc(e.title) + '</b><small>' + esc(e.sub) + '</small></span></button>'; }
  function dots(list) { return '<span class="crm-dots">' + list.slice(0, 3).map(function (e) { return '<i class="' + e.k + '"></i>'; }).join('') + '</span>'; }
  function long(n) { return (n === TODAY ? 'Today, ' : '') + wd(n) + ' ' + dt(n); }
  M.screen('calendar', {
    group: 'Sell', title: 'Calendar', sub: 'Visits, follow-ups and tasks', kind: 'tab', tab: 'calendar', ws: ['calendar'],
    actions: [{ icon: 'filter', label: 'Choose whose calendar', sheet: 'crm_calfilter' }, { icon: 'dots', label: 'Visits, tasks and sync', menu: 'crm_calmenu' }],
    body: function () {
      var ev = events(), on = function (n) { return ev.filter(function (e) { return e.d === n; }); };
      var mon = cal.at - (((cal.at % 7) + 7) % 7), month = cal.at < 1 ? 'November 2026' : cal.at > 31 ? 'January 2027' : 'December 2026';
      var scope = { mine: 'My calendar', person: cal.person, team: 'Skyline sales team', all: 'Workspace' }[cal.scope];
      var head = seg('crm_calview', [['day', 'Day'], ['week', 'Week'], ['month', 'Month']], cal.view, 'Calendar view') +
        '<div class="crm-line"><span class="m-grow"><b>' + month + '</b><span class="m-muted">' + esc(scope + (cal.only ? ', site visits only' : '')) + '</span></span>' + mini('chevron-left', 'Previous', { act: 'crm_calstep', arg: -1 }) + M.btn('Today', { act: 'crm_caltoday' }) + mini('chevron-right', 'Next', { act: 'crm_calstep', arg: 1 }) + '</div>';
      var body = '';
      if (cal.view === 'day') {
        var days = ''; for (var i = mon - 7; i < mon + 14; i++) days += '<button type="button" class="' + (i === TODAY ? 'is-today' : '') + '" aria-pressed="' + (i === cal.at) + '" aria-label="' + long(i) + ', ' + on(i).length + ' items" data-act="crm_calday" data-arg="' + i + '">' + wd(i) + '<strong>' + parseInt(dt(i), 10) + '</strong>' + dots(on(i)) + '</button>';
        var l = on(cal.at);
        body = '<div class="m-chips crm-days">' + days + '</div><div class="m-head"><h2>' + long(cal.at) + '</h2><span class="m-muted">' + l.length + (l.length === 1 ? ' item' : ' items') + '</span></div>' + (l.length ? l.map(evHtml).join('') : none('calendar', 'Nothing on this day', 'Book a visit, or add a task.', M.btn('Add task', { icon: 'plus', sheet: 'crm_task' })));
      } else if (cal.view === 'week') {
        for (var k = mon; k < mon + 7; k++) { var w = on(k); body += '<p class="crm-day">' + long(k) + (w.length ? '' : ' <span class="m-muted">Nothing</span>') + '</p>' + w.map(evHtml).join(''); }
      } else {
        var cells = WD.map(function (x) { return '<span>' + x + '</span>'; }).join('');
        for (var n = 0; n < 35; n++) cells += '<button type="button" class="' + (n < 1 || n > 31 ? 'is-out' : n === TODAY ? 'is-today' : '') + '" aria-pressed="' + (n === cal.at) + '" aria-label="Open ' + long(n) + ', ' + on(n).length + ' items" data-act="crm_calopen" data-arg="' + n + '"><strong>' + parseInt(dt(n), 10) + '</strong>' + dots(on(n)) + '</button>';
        body = '<div class="crm-month">' + cells + '</div><p class="m-muted">Tap a day to see its visits and tasks.</p>';
      }
      return head + body + '<div class="crm-tags">' + M.tag('Visit or meeting', 'amber') + M.tag('Task', 'blue') + M.tag('Done', 'green') + M.tag('Missed or overdue', 'red') + '</div>';
    },
    mount: function (box) { var s = box.querySelector('.crm-days [aria-pressed="true"]'); if (s) s.parentNode.scrollLeft = s.offsetLeft - s.parentNode.offsetLeft - (s.parentNode.clientWidth - s.offsetWidth) / 2; },
    fab: { label: 'Book visit', sheet: 'crm_bookvisit' },
    empty: ['Nothing on your calendar', 'Book a visit, or add a task.', 'Book visit', { sheet: 'crm_bookvisit' }]
  });
  M.act('crm_calview', function (el) { cal.view = el.dataset.arg; M.paint(); });
  M.act('crm_calday', function (el) { cal.at = +el.dataset.arg; M.paint(); });
  M.act('crm_calopen', function (el) { cal.at = +el.dataset.arg; cal.view = 'day'; M.paint(); });
  M.act('crm_caltoday', function () { cal.at = TODAY; M.paint(); });
  M.act('crm_calstep', function (el) {
    var n = +el.dataset.arg, to = cal.at + n * (cal.view === 'day' ? 1 : cal.view === 'week' ? 7 : 31);
    if (cal.view === 'month' || to < -6 || to > 37) return M.toast('This sample has December 2026 only.');
    cal.at = to; M.paint();
  });
  M.sheet('crm_calfilter', function () {
    var names = { mine: 'My calendar', person: 'One person', team: 'Skyline sales team', all: 'Workspace' };
    return { title: 'Whose calendar', ok: 'Show', body: M.form(M.field('Calendar', { type: 'select', value: names[cal.scope], options: ['My calendar', 'One person', 'Skyline sales team', 'Workspace'] }) + M.field('Person', { type: 'select', value: cal.person, options: PEOPLE.slice(1), help: 'Used when you choose One person.' }) + M.field('Show', { type: 'select', value: cal.only ? 'Site visits only' : 'Visits, meetings and tasks', options: ['Visits, meetings and tasks', 'Site visits only'] })),
      onOk: function (v) { Object.keys(names).forEach(function (k) { if (names[k] === v.Calendar) cal.scope = k; }); cal.person = v.Person; cal.only = v.Show === 'Site visits only'; M.paint(); } };
  });
  M.menu('crm_calmenu', function () {
    return { title: 'Calendar', items: [{ icon: 'calendar', label: 'Site visits this week', go: 'visits' }, { icon: 'menu', label: 'All site visits', go: 'visitlist' }, { icon: 'qr', label: 'Check in a visit', go: 'checkin' }, { icon: 'checks', label: 'Tasks', go: 'tasks' }, { icon: 'settings', label: 'Visit settings', go: 'visitsettings' }, { icon: 'refresh', label: 'Calendar sync', go: 'calsync' }, { icon: 'grid', label: 'Pipeline', go: 'pipeline' }] };
  });

  /* ---------- visits this week ---------- */
  var WK = { start: 14, who: 'Everyone' };
  M.screen('visits', {
    group: 'Sell', title: 'Site visits', tab: 'calendar', ws: ['visits'],
    sub: function () { return visits.filter(function (v) { return live(v) && v.d >= WK.start && v.d < WK.start + 7; }).length + ' this week, ' + visits.filter(function (v) { return live(v) && v.d === TODAY; }).length + ' today'; },
    actions: [{ icon: 'qr', label: 'Check in', go: 'checkin' }, { icon: 'settings', label: 'Visit settings', go: 'visitsettings' }],
    body: function () {
      var list = visits.filter(function (v) { return live(v) && (WK.who === 'Everyone' || v.owner === WK.who); }).sort(order);
      var week = list.filter(function (v) { return v.d >= WK.start && v.d < WK.start + 7; });
      var body = seg('crm_vview', [['visits', 'Week'], ['visitlist', 'List']], 'visits', 'Visit views') +
        '<div class="crm-line">' + mini('chevron-left', 'Previous week', { act: 'crm_week', arg: -7 }) + '<span class="m-grow" style="text-align:center"><b>' + wd(WK.start) + ' ' + dt(WK.start) + ' to ' + wd(WK.start + 6) + ' ' + dt(WK.start + 6) + '</b></span>' + mini('chevron-right', 'Next week', { act: 'crm_week', arg: 7 }) + '</div>' +
        chips('crm_vwho', ['Everyone'].concat(PEOPLE), WK.who);
      for (var d = WK.start; d < WK.start + 7; d++) { var here = week.filter(function (v) { return v.d === d; }); if (here.length) body += '<p class="crm-day">' + day(d) + ', ' + here.length + (here.length === 1 ? ' visit' : ' visits') + '</p>' + M.list(here.map(function (v) { return visitRow(v); })); }
      if (!week.length) body += none('calendar', 'No visits this week', 'Book a visit, or look at another week.');
      var next = list.filter(function (v) { return v.d >= TODAY; }).slice(0, 5);
      var cap = capFor('Skyline Towers'), left = slots(19).map(function (t) { return [t, cap - taken(19, t, 'Skyline Towers')]; }).filter(function (x) { return x[1] < cap; });
      body += M.head('Next up') + M.list(next.map(function (v) { return visitRow(v, true); })) +
        card('Places left, Sat 19 Dec', (left.length ? M.facts(left.map(function (x) { return [x[0], x[1] < 1 ? 'Full' : x[1] + ' of ' + cap]; })) : '') + '<p class="m-muted">Skyline Towers. Other times are empty.</p>' + M.btns([M.btn('Visit settings', { icon: 'settings', go: 'visitsettings' })]));
      return body;
    },
    fab: { label: 'Book visit', sheet: 'crm_bookvisit' },
    empty: ['No site visits yet', 'Book the first visit from a lead or from here.', 'Book visit', { sheet: 'crm_bookvisit' }]
  });
  M.act('crm_vview', function (el) { M.go(el.dataset.arg); });
  M.act('crm_week', function (el) { var to = WK.start + +el.dataset.arg; if (to < 0 || to > 28) return M.toast('This sample has December 2026 only.'); WK.start = to; M.paint(); });
  M.act('crm_vwho', function (el) { WK.who = el.dataset.arg; M.paint(); });

  var VF = { status: 'All', type: 'All types', project: 'All projects', who: 'Everyone' };
  M.screen('visitlist', {
    group: 'Sell', title: 'All visits', tab: 'calendar', ws: ['visitlist'],
    sub: function () { return visits.filter(live).length + ' coming up, ' + visits.filter(function (v) { return live(v) && v.d === TODAY; }).length + ' today'; },
    actions: [{ icon: 'filter', label: 'Filter visits', sheet: 'crm_vfilter' }, { icon: 'qr', label: 'Check in', go: 'checkin' }],
    body: function () {
      var rows = visits.filter(function (v) { return (VF.status === 'All' || v.status === VF.status) && (VF.type === 'All types' || v.type === VF.type) && (VF.project === 'All projects' || v.project === VF.project) && (VF.who === 'Everyone' || v.owner === VF.who); })
        .sort(function (a, b) { var x = live(a), y = live(b); if (x !== y) return x ? -1 : 1; return x ? order(a, b) : -order(a, b); });
      var risk = visits.filter(function (v) { return live(v) && v.risk; })[0];
      var on = [VF.type, VF.project, VF.who].filter(function (x) { return !/^(All|Everyone)/.test(x); });
      return seg('crm_vview', [['visits', 'Week'], ['visitlist', 'List']], 'visitlist', 'Visit views') + M.search('Search buyer') + chips('crm_vstatus', ['All', 'Scheduled', 'Confirmed', 'Rescheduled', 'Completed', 'Cancelled', 'No-show'], VF.status) +
        (on.length ? M.banner('Filtered by ' + on.join(', ') + '.', '', 'filter') + M.btn('Clear filter', { block: true, act: 'crm_vclear' }) : '') +
        (risk && VF.status === 'All' ? M.ai(risk.name + ' may not come on ' + day(risk.d), risk.risk, [M.btn('Check', { sheet: 'crm_visit', arg: risk.id })]) : '') +
        (rows.length ? M.list(rows.map(function (v) { return visitRow(v, true); })) + '<p class="m-muted">Showing ' + rows.length + ' of ' + visits.length + ' appointments</p>' : none('calendar', 'No visit matches', 'Choose another status or clear the filter.'));
    },
    fab: { label: 'Book visit', sheet: 'crm_bookvisit' },
    empty: ['No site visits yet', 'Book the first visit from a lead or from here.', 'Book visit', { sheet: 'crm_bookvisit' }]
  });
  M.act('crm_vstatus', function (el) { VF.status = el.dataset.arg; M.paint(); });
  M.act('crm_vclear', function () { VF.type = 'All types'; VF.project = 'All projects'; VF.who = 'Everyone'; M.paint(); });
  M.sheet('crm_vfilter', function () {
    return { title: 'Filter visits', ok: 'Show visits', body: M.form(M.field('Type', { type: 'select', value: VF.type, options: ['All types'].concat(TYPES) }) + M.field('Project', { type: 'select', value: VF.project, options: ['All projects'].concat(PROJECTS) }) + M.field('Taken by', { type: 'select', value: VF.who, options: ['Everyone'].concat(PEOPLE) })),
      onOk: function (v) { VF.type = v.Type; VF.project = v.Project; VF.who = v['Taken by']; M.paint(); } };
  });

  /* ---------- check in ---------- */
  var CK = { result: null, camera: false };
  function tryCode(c) {
    var code = c.toUpperCase().replace(/\s/g, ''); if (/^\d{4}$/.test(code)) code = 'VB-' + code;
    var v = visits.filter(function (x) { return x.code === code; })[0];
    if (!code) CK.result = { tone: 'red', text: 'Type the code first. It looks like VB-1234 and is printed under the QR.' };
    else if (v && code === 'VB-4821' && live(v) && !v.used && v.d !== TODAY) { var was = day(v.d) + ', ' + v.time; v.d = TODAY; hist(v, 'Came early. Visit moved from ' + was + ' to today at check-in'); checkIn(v); CK.result = { tone: 'green', text: v.name + ' is checked in. ' + v.project + ', ' + v.unit + '. Meet ' + v.owner + '. Was booked for ' + was + '.', id: v.id }; }
    else if (!v) CK.result = { tone: 'red', text: 'No visit has this code. Check the letters and try again, or find the buyer in the visit list.' };
    else if (v.used) CK.result = { tone: 'amber', text: 'This pass was already used. ' + v.name + ' was checked in on ' + v.used + '.', id: v.id };
    else if (v.status === 'Cancelled') CK.result = { tone: 'amber', text: 'This visit was cancelled. Book a new visit for ' + v.name + '.', id: v.id };
    else if (v.d !== TODAY) CK.result = { tone: 'amber', text: 'This pass is for another day. ' + v.name + ' is booked for ' + day(v.d) + ' at ' + v.time + '. Move the visit to today if they are here now.', id: v.id, move: true };
    else { checkIn(v); CK.result = { tone: 'green', text: v.name + ' is checked in. ' + v.project + ', ' + v.unit + '. Meet ' + v.owner + '.', id: v.id }; }
    redraw();
  }
  M.screen('checkin', {
    group: 'Sell', title: 'Check in a visit', sub: 'Scan the pass or type its code', tab: 'calendar', ws: ['checkin'],
    body: function () {
      var r = CK.result, today = visits.filter(function (v) { return v.d === TODAY && v.type === 'Site visit' && v.status !== 'Cancelled'; });
      return (r ? M.banner(r.text, r.tone, r.tone === 'green' ? 'check' : 'alert') + (r.id ? M.btn(r.move ? 'Move to today' : 'Open visit', { block: true, sheet: r.move ? 'crm_resched' : 'crm_visit', arg: r.id }) : '') : '') +
        '<div class="m-camera" style="height:240px"><span>' + (CK.camera ? 'Camera is off in the prototype. Pick a sample pass below.' : 'Show the QR pass') + '</span></div>' +
        M.btn(CK.camera ? 'Stop camera' : 'Start camera', { block: true, icon: 'camera', act: 'crm_cam' }) +
        (CK.camera ? '<p class="m-muted">Sample passes</p>' + M.btns([['VB-4821', 'Buyer page pass'], ['VB-4827', 'Today'], ['VB-5510', 'Already used'], ['VB-2207', 'Another day'], ['VB-0000', 'Not valid']].map(function (x) { return M.btn(x[1], { act: 'crm_scan', arg: x[0] }); })) : '') +
        card('Or type the code', '<div class="field"><label for="crm-code">Pass code</label><input class="input" id="crm-code" placeholder="VB-1234" autocomplete="off"><span class="help">Try VB-4821, the pass on the buyer page.</span></div>' + M.btn('Check in', { kind: 'primary', block: true, act: 'crm_code' })) +
        M.head('Expected today') + (today.length ? '<div class="m-list">' + today.map(function (v) { return '<div class="m-row"><span class="m-grow"><b>' + esc(v.name) + '</b><span class="m-sub">' + esc(v.time + ', ' + v.project) + '</span></span>' + (v.used ? M.tag('Checked in', 'green') : M.btn('Check in', { act: 'crm_scan', arg: v.code })) + '</div>'; }).join('') + '</div>' : empty('No visits today.'));
    }
  });
  M.act('crm_cam', function () { CK.camera = !CK.camera; M.paint(); });
  M.act('crm_scan', function (el) { tryCode(el.dataset.arg); });
  M.act('crm_code', function () { var i = document.getElementById('crm-code'); tryCode(i ? i.value : ''); var s = document.querySelector('.m-device .m-scroll'); if (s) s.scrollTop = 0; });

  /* ---------- visit settings ---------- */
  var VS = { project: 'All projects' };
  M.screen('visitsettings', {
    group: 'Sell', title: 'Visit settings', sub: 'When buyers can come', tab: 'calendar', ws: ['visitsettings'],
    body: function () {
      var all = VS.project === 'All projects', own = !all && cfg.per[VS.project], cap = own || cfg.cap;
      return chips('crm_vsproj', ['All projects'].concat(PROJECTS), VS.project) +
        (all ? M.head('Visit hours') + M.list(cfg.days.map(function (x, i) { return M.row({ title: x[0], sub: x[1] ? x[2] + ' to ' + x[3] : 'Closed', sheet: 'crm_dayhours', arg: i, end: x[1] ? M.tag('Open', 'green') : M.tag('Closed', '') }); })) +
          M.head('Slots') + M.list([M.row({ icon: 'clock', title: 'Start times every ' + cfg.slot + ' minutes', sub: cfg.notice === 'No notice' ? 'No notice needed' : 'Book at least ' + cfg.notice + ' ahead', sheet: 'crm_slots', end: ico('chevron-right') }), M.row({ icon: 'users', title: cfg.cap + ' buyers in one slot', sub: 'When a slot is full, buyers and staff cannot pick it.', sheet: 'crm_slots', end: ico('chevron-right') })])
          : M.list(swRow(VS.project + ' has its own capacity', 'Hours, notice and slot length come from All projects.', !!own, 'crm_vsown') + (own ? M.row({ icon: 'users', title: own + ' buyers in one slot', sub: 'For ' + VS.project, sheet: 'crm_slots', end: ico('chevron-right') }) : ''))) +
        card('Preview, Sat 19 Dec', '<div class="crm-slots">' + slots(19).map(function (t) { var left = cap - taken(19, t, all ? 'Skyline Towers' : VS.project); return '<span class="' + (left < 1 ? 'full' : '') + '">' + t + '<small>' + (left < 1 ? 'Full' : left + ' left') + '</small></span>'; }).join('') + '</div>');
    },
    footer: function () { return M.btn('Save settings', { kind: 'primary', toast: 'Visit settings saved.' }); }
  });
  M.act('crm_vsproj', function (el) { VS.project = el.dataset.arg; M.paint(); });
  M.act('crm_vsown', function (el) { if (el.checked) cfg.per[VS.project] = cfg.cap; else delete cfg.per[VS.project]; M.paint(); });
  var HOURS = []; for (var h = 7 * 60; h <= 21 * 60; h += 30) HOURS.push(tfmt(h));
  M.sheet('crm_dayhours', function (i) {
    var x = cfg.days[+i];
    return form(x[0], 'Save hours', M.field('Visits', { type: 'select', value: x[1] ? 'Open' : 'Closed', options: ['Open', 'Closed'] }) + M.field('From', { type: 'select', value: x[2], options: HOURS }) + M.field('To', { type: 'select', value: x[3], options: HOURS }), function (v) {
      if (v.Visits === 'Open' && mins(v.To) <= mins(v.From)) return x[0] + ' closes before it opens. Choose a later closing time.';
      x[1] = v.Visits === 'Open'; x[2] = v.From; x[3] = v.To; return x[0] + ' saved.';
    });
  });
  M.sheet('crm_slots', function () {
    var all = VS.project === 'All projects';
    return form('Slots', 'Save', (all ? M.field('Start times every', { type: 'select', value: cfg.slot + ' minutes', options: ['30 minutes', '60 minutes', '90 minutes'] }) + M.field('Book at least this much ahead', { type: 'select', value: cfg.notice, options: ['No notice', '4 hours', '1 day', '2 days'] }) : '') + M.field('Buyers in one slot', { type: 'number', req: true, value: String(all ? cfg.cap : cfg.per[VS.project] || cfg.cap) }), function (v) {
      var n = parseInt(v['Buyers in one slot'], 10); if (!(n >= 1)) return 'Enter at least 1 buyer for a slot.';
      if (all) { cfg.cap = n; cfg.slot = parseInt(v['Start times every'], 10); cfg.notice = v['Book at least this much ahead']; } else cfg.per[VS.project] = n;
      return 'Saved.';
    });
  });

  /* ---------- calendar sync ---------- */
  var SY = { on: '', failed: false };
  M.screen('calsync', {
    group: 'Sell', title: 'Calendar sync', sub: 'One calendar for each person', tab: 'calendar', ws: ['calsync'],
    body: function () {
      return '<p class="m-muted">Keep your visits and your own calendar in step.</p>' + [['Google Calendar', 'google'], ['Microsoft Outlook', 'calendar']].map(function (c) {
        var mine = SY.on === c[0], other = SY.on && !mine;
        return card('', '<div class="crm-line">' + M.tile(c[1], mine ? 'lime' : '') + '<span class="m-grow"><b>' + c[0] + '</b></span>' + M.tag(!mine ? 'Ready to connect' : SY.failed ? 'Needs attention' : 'Waiting for first sync', !mine ? 'line' : SY.failed ? 'red' : 'amber') + '</div>' +
          (!mine ? '<p class="m-muted">Visits you book here appear in your calendar. Changes you make there come back here.</p>' + M.btns([M.btn('Connect ' + c[0], { icon: 'bolt', act: 'crm_connect', arg: c[0] })]) + (other ? '<p class="m-muted">One calendar for each person. Disconnect ' + SY.on + ' to use this one.</p>' : '')
            : (SY.failed ? M.banner(c[0] + ' did not answer. Sign in again to carry on. Your visits are safe here.', 'red', 'alert') : '') + M.facts([['Account', 'ravi.kumar@sunrise.example'], ['Direction', 'Both ways'], ['Last sync', SY.failed ? 'Failed, just now' : 'Not yet']]) + M.btns([M.btn(SY.failed ? 'Sign in again' : 'Sync now', { icon: 'refresh', act: SY.failed ? 'crm_again' : 'crm_syncnow' }), M.btn('Disconnect', { kind: 'danger', act: 'crm_disconnect' })])), { kind: 'x crm-card' });
      }).join('') + card('What is shared', M.facts([['Goes out', 'Visit and meeting time, buyer name, project and unit'], ['Comes back', 'Time changes and cancellations'], ['Stays here', 'Prices, notes and chat messages']])) + M.btn('Open calendar', { block: true, icon: 'calendar', go: 'calendar' });
    }
  });
  M.act('crm_connect', function (el) {
    var name = el.dataset.arg; if (SY.on && SY.on !== name) return M.toast('Disconnect ' + SY.on + ' first.');
    M.show({ title: 'Connect ' + name, ok: 'Continue', body: '<p>You sign in on the provider’s own page and allow calendar access. VelBEE never asks for your password.</p><p class="m-muted">The prototype skips the provider’s page.</p>', onOk: function () { SY.on = name; SY.failed = false; redraw('Signed in. Waiting for the first sync.'); } });
  });
  M.act('crm_syncnow', function () { SY.failed = true; M.paint(); });
  M.act('crm_again', function () { SY.failed = false; redraw('Signed in again. Waiting for the first sync.'); });
  M.act('crm_disconnect', function () { ask('Disconnect ' + SY.on + '?', 'Events already in that calendar stay there. New visits are not sent.', 'Disconnect', function () { SY.on = ''; }, 'Calendar disconnected.'); });

  /* ================= pipeline: one stage at a time ================= */
  var PB = { pipe: 'Sales pipeline', stage: 'Visit booked', owner: 'All owners', proj: 'All projects', show: 'All deals', hidden: {} };
  function boardDeals() {
    return deals.filter(function (x) { return x.pipe === PB.pipe && !info(x.name).spam && (PB.owner === 'All owners' || x.owner === PB.owner) && (PB.proj === 'All projects' || x.project === PB.proj) && (PB.show === 'All deals' || (PB.show === 'Going cold' ? !!COLD[x.name] : !COLD[x.name])); });
  }
  function filtered() { return [PB.owner, PB.proj, PB.show].filter(function (x) { return !/^All/.test(x); }); }
  function dealCard(x) {
    var s = stageOf(x), stages = pipe(x.pipe).stages, i = stages.map(function (q) { return q.n; }).indexOf(s), lost = s === 'Lost', l = x.pipe === 'Sales pipeline' ? lead(x.name) : null, next = stages[i + 1] && stages[i + 1].type !== 'Lost' ? stages[i + 1].n : '';
    return card('', '<button type="button" class="crm-deal" data-go="lead/' + enc(x.name) + '"><span class="crm-line">' + M.av(x.name) + '<span class="m-grow"><b>' + esc(x.name) + '</b><span class="m-muted">' + esc(x.unit) + '</span></span><span class="crm-money">' + money(x.val) + '</span></span></button>' +
      '<div class="crm-tags">' + (lost ? M.tag(info(x.name).lost || 'Lost', 'red') : COLD[x.name] ? M.tag('Going cold', 'red') : '') + (l && l.heat && !lost ? M.tag(l.heat) : '') + M.tag(x.project, 'line') + '<span class="m-muted">' + esc(x.owner) + ', ' + (x.days === 0 ? 'since today' : x.days + (x.days === 1 ? ' day here' : ' days here')) + '</span></div>' +
      (lost ? '' : '<p class="m-muted">Next: ' + esc(x.next) + '</p>') +
      M.btns(lost ? [M.btn('Reopen', { icon: 'refresh', act: 'crm_reopen', arg: x.name })] : [M.btn('Move', { icon: 'chart', sheet: 'crm_stage', arg: x.name })].concat(next ? [M.btn('To ' + next, { icon: 'chevron-right', act: 'crm_moveto', arg: x.name + '|' + next })] : [])), { kind: 'x crm-card' });
  }
  M.screen('pipeline', {
    group: 'Sell', title: 'Pipeline', tab: 'leads', ws: ['pipeline'],
    sub: function () { return PB.pipe === 'Sales pipeline' ? '148 open deals worth ₹38.4 Cr' : deals.filter(function (x) { return x.pipe === PB.pipe; }).length + ' open deals'; },
    actions: [{ icon: 'filter', label: 'Filter the board', sheet: 'crm_bfilter' }, { icon: 'dots', label: 'Pipeline views', menu: 'crm_pipemenu' }],
    body: function () {
      var p = pipe(PB.pipe), all = boardDeals(), sales = p === pipes[0];
      if (!p.stages.some(function (s) { return s.n === PB.stage; })) PB.stage = p.stages[0].n;
      var here = all.filter(function (x) { return stageOf(x) === PB.stage; });
      var count = sales && !filtered().length ? COUNTS[PB.stage] : here.length;
      var i = p.stages.map(function (s) { return s.n; }).indexOf(PB.stage);
      var tip = '';
      if (sales && !PB.hidden.move && lead('Arjun Reddy').stage === 'Visit done') tip = M.ai('Suggested: move Arjun Reddy to Negotiation', 'His message asks for a 3 BHK price up to ₹90 lakh.', [M.btn('Move', { act: 'crm_moveto', arg: 'Arjun Reddy|Negotiation' }), M.btn('Dismiss', { kind: 'ghost', act: 'crm_hidetip' })]);
      var cold = Object.keys(COLD).filter(function (n) { var s = lead(n).stage; return s !== 'Lost' && s !== 'Booked'; });
      return chips('crm_pipe', pipes.map(function (q) { return q.name; }), PB.pipe) +
        '<div class="m-chips crm-stages" role="tablist" aria-label="Stages">' + p.stages.map(function (s) { var n = sales && !filtered().length ? COUNTS[s.n] : all.filter(function (x) { return stageOf(x) === s.n; }).length; return '<button type="button" role="tab" aria-selected="' + (s.n === PB.stage) + '" data-act="crm_bstage" data-arg="' + esc(s.n) + '">' + esc(s.n) + '<strong>' + n + '</strong></button>'; }).join('') + '</div>' +
        (filtered().length ? M.banner('Filtered by ' + filtered().join(', ') + '.', '', 'filter') + M.btn('Clear filter', { block: true, act: 'crm_bclear' }) : '') +
        '<div class="crm-line">' + mini('chevron-left', 'Previous stage', { act: 'crm_bstep', arg: -1 }) + '<span class="m-grow" style="text-align:center"><b>' + esc(PB.stage) + '</b><span class="m-muted">' + count + (count === 1 ? ' deal' : ' deals') + (sales && !filtered().length && VALUES[PB.stage] ? ', ' + VALUES[PB.stage] : '') + (i === p.stages.length - 1 && sales ? ', reason is kept on each' : '') + '</span></span>' + mini('chevron-right', 'Next stage', { act: 'crm_bstep', arg: 1 }) + '</div>' +
        (here.length ? here.map(dealCard).join('') : none('grid', 'No deals here', 'Move a deal to this stage, or choose another stage.')) +
        (here.length && count > here.length ? '<p class="m-muted">Showing ' + here.length + ' sample deals of ' + count + '.</p>' : '') +
        tip + (sales && cold.length ? M.head('Going cold') + M.list(cold.map(function (n) { return M.row({ icon: 'clock', tone: 'amber', title: n, sub: COLD[n], go: 'lead/' + enc(n) }); })) : '');
    },
    mount: function (box) { var s = box.querySelector('.crm-stages [aria-selected="true"]'); if (s) s.parentNode.scrollLeft = s.offsetLeft - s.parentNode.offsetLeft - 120; },
    empty: ['No deals yet', 'New leads show here as deals.', 'Add lead', { sheet: 'newlead' }]
  });
  M.act('crm_pipe', function (el) { PB.pipe = el.dataset.arg; PB.stage = PB.pipe === 'Sales pipeline' ? 'Visit booked' : pipe(PB.pipe).stages[0].n; M.paint(); });
  M.act('crm_bstage', function (el) { PB.stage = el.dataset.arg; M.paint(); });
  M.act('crm_bstep', function (el) { var s = pipe(PB.pipe).stages.map(function (q) { return q.n; }), n = s.indexOf(PB.stage) + +el.dataset.arg; PB.stage = s[(n + s.length) % s.length]; M.paint(); });
  M.act('crm_hidetip', function () { PB.hidden.move = true; redraw('Suggestion dismissed.'); });
  M.act('crm_bclear', function () { PB.owner = 'All owners'; PB.proj = 'All projects'; PB.show = 'All deals'; M.paint(); });
  M.sheet('crm_bfilter', function () {
    return { title: 'Filter the board', ok: 'Show results', body: M.form(M.field('Owner', { type: 'select', value: PB.owner, options: ['All owners'].concat(PEOPLE) }) + M.field('Project', { type: 'select', value: PB.proj, options: ['All projects'].concat(PROJECTS) }) + M.field('Show', { type: 'select', value: PB.show, options: ['All deals', 'Going cold', 'Not going cold'] })),
      onOk: function (v) { PB.owner = v.Owner; PB.proj = v.Project; PB.show = v.Show; redraw(boardDeals().length + ' cards shown.'); } };
  });
  M.menu('crm_pipemenu', function () { return { title: 'Pipeline', items: [{ icon: 'menu', label: 'List of deals', go: 'deals' }, { icon: 'settings', label: 'Stages', go: 'stages' }, { icon: 'checks', label: 'Tasks', go: 'tasks' }, { icon: 'calendar', label: 'Calendar', go: 'calendar' }] }; });

  /* ---------- deals list ---------- */
  var DS = { pipe: 'Sales pipeline', stage: 'All stages', owner: 'All owners', proj: 'All projects' };
  M.screen('deals', {
    group: 'Sell', title: 'Deals', sub: 'Every deal in the chosen pipeline', tab: 'leads', ws: ['deals'],
    actions: [{ icon: 'filter', label: 'Filter deals', sheet: 'crm_dfilter' }, { icon: 'download', label: 'Export deals', sheet: 'crm_export', arg: 'deals' }],
    body: function () {
      var p = pipe(DS.pipe);
      var rows = deals.filter(function (x) { return x.pipe === DS.pipe && (DS.stage === 'All stages' || stageOf(x) === DS.stage) && (DS.owner === 'All owners' || x.owner === DS.owner) && (DS.proj === 'All projects' || x.project === DS.proj); });
      var total = rows.reduce(function (a, x) { return a + x.val; }, 0);
      return chips('crm_dpipe', pipes.map(function (q) { return q.name; }), DS.pipe) + M.search('Search buyer or unit') + chips('crm_dstage', ['All stages'].concat(p.stages.map(function (s) { return s.n; })), DS.stage) +
        (rows.length ? '<p class="m-muted">' + rows.length + (rows.length === 1 ? ' deal' : ' deals') + ', worth ' + money(Math.round(total * 100) / 100) + '</p>' + (PICK.on ? '<p><b>' + picked().length + ' selected</b></p>' + M.btns([M.btn('Move to stage', { sheet: 'crm_bstage' }), M.btn('Give to', { sheet: 'crm_bowner' })]) + M.btns([M.btn('Select all', { kind: 'ghost', act: 'crm_pickall' }), M.btn('Stop selecting', { kind: 'ghost', act: 'crm_pickmode' })]) : M.btns([M.btn('Select deals', { icon: 'checks', act: 'crm_pickmode' })])) + M.list(rows.map(function (x) {
          if (PICK.on) return M.row({ icon: PICK.sel[x.name] ? 'check' : 'plus', tone: PICK.sel[x.name] ? 'brand' : '', title: x.name, sub: x.unit + '. ' + (PICK.sel[x.name] ? 'Selected' : 'Tap to select'), tags: stageTag(stageOf(x)), end: '<b>' + money(x.val) + '</b>' + esc(x.owner), act: 'crm_pick', arg: x.name });
          return M.row({ av: x.name, title: x.name, sub: x.unit + '. ' + x.next, tags: stageTag(stageOf(x)) + M.tag(x.days + (x.days === 1 ? ' day' : ' days'), 'line'), end: '<b>' + money(x.val) + '</b>' + esc(x.owner), go: 'lead/' + enc(x.name) });
        })) : none('grid', 'No deal matches', 'Change the stage or filter.'));
    },
    fab: { label: 'New lead', sheet: 'newlead' },
    empty: ['No deals yet', 'New leads show here as deals.', 'Add lead', { sheet: 'newlead' }]
  });
  var PICK = { on: false, sel: {} };
  function picked() { return deals.filter(function (x) { return x.pipe === DS.pipe && PICK.sel[x.name]; }); }
  M.act('crm_pickmode', function () { PICK.on = !PICK.on; PICK.sel = {}; M.paint(); });
  M.act('crm_pick', function (el) { var n = el.dataset.arg; PICK.sel[n] = !PICK.sel[n]; M.paint(); });
  M.act('crm_pickall', function () { deals.forEach(function (x) { if (x.pipe === DS.pipe && (DS.stage === 'All stages' || stageOf(x) === DS.stage) && (DS.owner === 'All owners' || x.owner === DS.owner) && (DS.proj === 'All projects' || x.project === DS.proj)) PICK.sel[x.name] = true; }); M.paint(); });
  function bulkMove(to) {
    var p = pipe(DS.pipe), b = p.stages.filter(function (s) { return s.n === to; })[0], moved = [], skipped = [];
    picked().forEach(function (x) {
      var from = stageOf(x), a = p.stages.filter(function (s) { return s.n === from; })[0];
      if (from === to) return skipped.push([x.name, 'Already at ' + to]);
      if (b.type === 'Lost') return skipped.push([x.name, 'Needs a lost reason. Move this one on its own.']);
      var need = p === pipes[0] ? b.req.filter(function (f) { return f === 'Unit' ? !/\b[A-Z]-\d+|V-\d+|Villa \d+/.test(x.unit) : !x.val; }) : [];
      if (need.length) return skipped.push([x.name, 'Missing: ' + need.join(', ')]);
      if (a && a.noBack && p.stages.indexOf(b) < p.stages.indexOf(a)) return skipped.push([x.name, 'This stage does not allow moving back']);
      if (b.reason) return skipped.push([x.name, 'Needs a reason. Move this one on its own.']);
      applyStage(x.name, to, '', p.name); moved.push(x.name);
    });
    PICK.sel = {}; PICK.on = false; M.paint();
    if (!skipped.length) return M.toast(moved.length + ' moved to ' + to + '.');
    M.show({ title: moved.length + ' moved, ' + skipped.length + ' skipped', body: M.list(skipped.map(function (k) { return M.row({ icon: 'alert', tone: 'amber', title: k[0], sub: k[1] }); })) });
  }
  M.sheet('crm_bstage', function () {
    var n = picked().length;
    return { title: 'Move selected deals', ok: 'Move', body: (n ? '<p class="m-muted">' + n + ' selected. Stage rules apply to each one.</p>' : '<p class="m-muted">Select at least one deal first.</p>') + M.form(M.field('Stage', { type: 'select', req: true, placeholder: 'Choose a stage', options: pipe(DS.pipe).stages.map(function (s) { return s.n; }) })), onOk: function (v) { bulkMove(v.Stage); } };
  });
  M.sheet('crm_bowner', function () {
    var n = picked().length;
    return { title: 'Give selected deals', ok: 'Give', body: (n ? '<p class="m-muted">' + n + ' selected.</p>' : '<p class="m-muted">Select at least one deal first.</p>') + M.form(M.field('Person', { type: 'select', req: true, placeholder: 'Choose a person', options: PEOPLE })), onOk: function (v) { var list = picked(); list.forEach(function (x) { x.owner = v.Person; }); PICK.sel = {}; PICK.on = false; M.paint(); M.toast(list.length + ' given to ' + v.Person + '.'); } };
  });
  M.act('crm_dpipe', function (el) { PICK.sel = {}; DS.pipe = el.dataset.arg; DS.stage = 'All stages'; M.paint(); });
  M.act('crm_dstage', function (el) { DS.stage = el.dataset.arg; M.paint(); });
  M.sheet('crm_dfilter', function () {
    return { title: 'Filter deals', ok: 'Show deals', body: M.form(M.field('Owner', { type: 'select', value: DS.owner, options: ['All owners'].concat(PEOPLE) }) + M.field('Project', { type: 'select', value: DS.proj, options: ['All projects'].concat(PROJECTS, 'Own listing') })), onOk: function (v) { DS.owner = v.Owner; DS.proj = v.Project; M.paint(); } };
  });
  M.sheet('crm_export', function (what) {
    return { title: 'Export ' + what, ok: 'Download CSV', done: 'velbee-' + what + '.csv saved to your phone.', body: M.form(M.field('Which', { type: 'select', value: 'What I see now', options: ['What I see now', 'All ' + what] }) + M.field('Columns', { type: 'multi', value: 'Name, Phone, Stage', options: ['Name', 'Phone', 'Email', 'Company', 'Stage', 'Value', 'Owner'] }) + '<p class="m-muted">Every export is written to the audit log with your name.</p>') };
  });

  /* ---------- stages ---------- */
  var SG = { pipe: 'Sales pipeline' };
  var auto = [['Move to Visit booked when a visit is booked', true], ['Move to Visit done at check-in', true], ['Ask for a note on every stage change', false]];
  function ruleText(s) { var t = []; if (s.req.length) t.push('needs ' + s.req.join(', ')); if (s.reason) t.push('needs a reason'); if (s.noBack) t.push('no moving back'); return t.length ? 'Rules: ' + t.join(', ') : 'No rules'; }
  M.screen('stages', {
    group: 'Sell', title: 'Stages', sub: 'The steps every deal moves through', tab: 'leads', ws: ['stages'],
    actions: [{ icon: 'dots', label: 'Pipeline actions', menu: 'crm_pipeedit' }],
    body: function () {
      var p = pipe(SG.pipe); SG.pipe = p.name;
      return chips('crm_sgpipe', pipes.map(function (q) { return q.name; }), SG.pipe) +
        M.list(p.stages.map(function (s, i) { return M.row({ lead: '<span class="m-tile">' + (i + 1) + '</span>', title: s.n, sub: (s.desc ? s.desc + '. ' : '') + ruleText(s), tags: M.tag(s.type === 'Open' ? 'Open' : s.type, s.type === 'Won' ? 'green' : s.type === 'Lost' ? 'red' : 'line'), menu: 'crm_stagemenu', arg: i, end: ico('dots') }); })) +
        M.btn('Add stage', { block: true, icon: 'plus', sheet: 'crm_stageedit', arg: -1 }) +
        '<p class="m-muted">Every pipeline keeps at least one open, one won and one lost stage. Rules are off until you turn them on for a stage.</p>' +
        card('Lost reasons', '<div class="crm-tags">' + LOST.map(function (r, i) { return '<button type="button" class="chip chip--x" data-act="crm_delreason" data-arg="' + i + '" aria-label="Remove ' + esc(r) + '">' + esc(r) + ico('x') + '</button>'; }).join('') + '</div><p class="m-muted">Sales people pick one of these when a deal is lost.</p>' + M.btns([M.btn('Add a reason', { icon: 'plus', sheet: 'crm_addreason' })])) +
        M.head('Automatic moves') + M.list(auto.map(function (r, i) { return swRow(r[0], '', r[1], 'crm_auto', i); })) + '<p class="m-muted">An automatic move never breaks a stage rule. It stops and tells the owner.</p>';
    }
  });
  M.act('crm_sgpipe', function (el) { SG.pipe = el.dataset.arg; M.paint(); });
  M.act('crm_auto', function (el) { var r = auto[+el.dataset.arg]; r[1] = el.checked; redraw(r[0] + (el.checked ? ': on.' : ': off.')); });
  M.act('crm_delreason', function (el) { if (LOST.length < 2) return M.toast('Keep at least one lost reason.'); redraw(LOST.splice(+el.dataset.arg, 1)[0] + ' removed.'); });
  M.sheet('crm_addreason', function () { return form('Add a lost reason', 'Add', M.field('Reason', { req: true }), function (v) { if (LOST.indexOf(v.Reason) >= 0) return 'That reason is already there.'; LOST.push(v.Reason); return 'Reason added.'; }); });
  M.menu('crm_stagemenu', function (i) {
    var p = pipe(SG.pipe), s = p.stages[+i];
    var swap = function (by) { var j = +i + by; if (j < 0 || j >= p.stages.length) return M.toast(s.n + ' cannot move further.'); p.stages.splice(+i, 1); p.stages.splice(j, 0, s); redraw('Order changed.'); };
    return { title: s.n, items: [{ icon: 'edit', label: 'Edit stage and its rules', sheet: 'crm_stageedit', arg: i }, { icon: 'chevron-left', label: 'Move up', run: function () { swap(-1); } }, { icon: 'chevron-right', label: 'Move down', run: function () { swap(1); } }, { icon: 'trash', label: 'Delete stage', danger: true, run: function () {
      if (p.stages.filter(function (x) { return x.type === s.type; }).length === 1) return M.toast('This is the only ' + s.type.toLowerCase() + ' stage. Add another before you delete it.');
      ask('Delete ' + s.n + '?', 'Deals at this stage move to ' + p.stages[0].n + '.', 'Delete stage', function () { deals.forEach(function (x) { if (x.pipe === p.name && stageOf(x) === s.n) applyStage(x.name, p.stages[0].n, '', p.name); }); p.stages.splice(p.stages.indexOf(s), 1); }, 'Stage deleted.');
    } }] };
  });
  M.sheet('crm_stageedit', function (i) {
    var p = pipe(SG.pipe), s = +i < 0 ? null : p.stages[+i], v = s || S('', 'blue');
    var tones = [['blue', 'Blue'], ['teal', 'Teal'], ['amber', 'Amber'], ['violet', 'Violet'], ['orange', 'Orange'], ['green', 'Green'], ['', 'Grey']];
    var yn = function (b) { return b ? 'Yes' : 'No'; };
    return form(s ? 'Edit ' + s.n : 'Add stage', s ? 'Save stage' : 'Add stage', M.field('Name', { req: true, value: v.n }) + M.field('Type', { type: 'select', value: v.type, options: ['Open', 'Won', 'Lost'] }) + M.field('Colour', { type: 'select', value: tones.filter(function (t) { return t[0] === v.tone; })[0][1], options: tones.map(function (t) { return t[1]; }) }) + M.field('What it means', { value: v.desc }) +
      M.field('Fields that must be filled', { type: 'multi', value: v.req.join(', '), options: ['Phone', 'Budget', 'Unit', 'Visit date', 'Next step'] }) + M.field('Ask for a reason', { type: 'select', value: yn(v.reason), options: ['Yes', 'No'] }) + M.field('Deals cannot move back from here', { type: 'select', value: yn(v.noBack), options: ['Yes', 'No'] }), function (f) {
      if (p.stages.some(function (x) { return x !== s && x.n.toLowerCase() === f.Name.toLowerCase(); })) return 'This pipeline has a stage with that name.';
      if (s && s.type !== f.Type && p.stages.filter(function (x) { return x.type === s.type; }).length === 1) return 'This is the only ' + s.type.toLowerCase() + ' stage. Make another one first.';
      var req = f['Fields that must be filled']; var o = { type: f.Type, tone: tones.filter(function (t) { return t[1] === f.Colour; })[0][0], desc: f['What it means'], req: req && req !== 'Choose one' ? req.split(', ') : [], reason: f['Ask for a reason'] === 'Yes', noBack: f['Deals cannot move back from here'] === 'Yes' };
      if (s) { var old = s.n; Object.assign(s, o); if (old !== f.Name) { s.n = f.Name; deals.forEach(function (x) { if (x.pipe !== p.name) return; if (p === pipes[0]) { var l = lead(x.name); if (l.stage === old) l.stage = f.Name; } else if (x.st === old) x.st = f.Name; }); if (p === pipes[0]) COUNTS[f.Name] = COUNTS[old]; } return 'Stage saved.'; }
      o.n = f.Name; var at = p.stages.map(function (x) { return x.type; }).indexOf('Won'); p.stages.splice(at < 0 ? p.stages.length : at, 0, o); if (p === pipes[0]) COUNTS[o.n] = 0; return 'Stage added.';
    });
  });
  M.menu('crm_pipeedit', function () {
    return { title: SG.pipe, items: [{ icon: 'plus', label: 'New pipeline', sheet: 'crm_pipeform', arg: 'new' }, { icon: 'edit', label: 'Rename pipeline', sheet: 'crm_pipeform', arg: 'rename' }, { icon: 'grid', label: 'Open the board', go: 'pipeline' }, { icon: 'trash', label: 'Delete pipeline', danger: true, run: function () {
      if (pipe(SG.pipe) === pipes[0]) return M.toast('The sales pipeline stays. Delete another pipeline.');
      var p = pipe(SG.pipe); ask('Delete ' + p.name + '?', 'Its deals move to the first stage of ' + pipes[0].name + '.', 'Delete pipeline', function () { deals.forEach(function (x) { if (x.pipe === p.name) { lead(x.name).stage = 'New'; x.pipe = pipes[0].name; } }); pipes.splice(pipes.indexOf(p), 1); SG.pipe = pipes[0].name; PB.pipe = SG.pipe; DS.pipe = SG.pipe; }, 'Pipeline deleted.');
    } }] };
  });
  M.sheet('crm_pipeform', function (kind) {
    var rename = kind === 'rename';
    return form(rename ? 'Rename pipeline' : 'New pipeline', rename ? 'Save name' : 'Create pipeline', M.field('Name', { req: true, value: rename ? SG.pipe : '', placeholder: 'Commercial leasing' }) + (rename ? '' : '<p class="m-muted">It starts with New, In progress, Won and Lost. Change them after.</p>'), function (v) {
      if (pipes.some(function (x) { return x.name.toLowerCase() === v.Name.toLowerCase() && !(rename && x.name === SG.pipe); })) return 'A pipeline has this name. Choose another.';
      if (rename) { var p = pipe(SG.pipe), old = p.name; if (p === pipes[0]) return 'The sales pipeline keeps its name in this prototype.'; deals.forEach(function (x) { if (x.pipe === old) x.pipe = v.Name; }); p.name = v.Name; } else pipes.push({ name: v.Name, stages: [S('New', 'blue'), S('In progress', 'amber'), S('Won', 'green', 'Won'), S('Lost', '', 'Lost')] });
      SG.pipe = v.Name; return rename ? 'Pipeline renamed.' : 'Pipeline created.';
    });
  });

  /* ================= contacts ================= */
  var CTYPE = { Buyer: 'brand', 'Co-buyer': 'line', Broker: 'teal', 'Bank and loan': 'amber' };
  var CHANNELS = ['WhatsApp', 'Call', 'SMS', 'Email'];
  function C(name, phone, email, type, company, leads, last, channels, how, o) {
    var x = Object.assign({ name: name, phone: phone, email: email, type: type, company: company, leads: leads, last: last, job: '', city: 'Hyderabad', linked: false, ids: [], notes: [], files: [], custom: {}, consent: {} }, o);
    CHANNELS.forEach(function (c) { x.consent[c] = channels.indexOf(c) >= 0 ? { on: true, how: how } : { on: false, how: 'Not asked' }; });
    return x;
  }
  var contacts = [
    C('Priya Sharma', '+91 98480 12345', 'priya.sharma@mail.example', 'Buyer', 'Infotech Systems', 1, 'Today, 10:12 am, call', ['WhatsApp', 'Call', 'Email'], '99acres enquiry, 13 December', { job: 'Software engineer' }),
    C('Arjun Reddy', '+91 99890 44120', 'arjun.r@mail.example', 'Buyer', 'Reddy Exports', 2, 'Yesterday, WhatsApp', ['WhatsApp'], 'Chat, 2 December'),
    C('Kiran Rao', '+91 90000 71188', 'kiran.rao@mail.example', 'Co-buyer', 'Infotech Systems', 1, 'Sat 12 Dec, site visit', ['WhatsApp', 'Call'], 'Site office, 2 December', { linked: true, job: 'Project manager', notes: [['Sneha N.', '8 December', 'Asked about home loan papers. Shared the HDFC desk number.']], files: [['PAN copy.pdf', '180 KB']], custom: { 'Relation to buyer': 'Husband of Meera Rao' } }),
    C('Vikram Nair', '+91 98660 30021', 'vikram@propnest.example', 'Broker', 'PropNest Advisors', 18, 'Thursday, call', ['Call', 'Email'], 'Partner sign-up, March', { linked: true }),
    C('Divya Shah', '+91 91000 55402', '', 'Bank and loan', 'HDFC Bank, Gachibowli', 6, '10 December, call', [], '', { linked: true, job: 'Home loans desk' }),
    C('Neha Kapoor', '+91 97010 66231', 'neha.k@mail.example', 'Buyer', 'Self-employed', 1, '9 December, Instagram', [], '', { ids: [['Instagram', '@neha.k.homes']] }),
    C('@sunny_homes_hyd', '', '', 'Buyer', '', 0, 'Today, Instagram message', [], '', { ids: [['Instagram', '@sunny_homes_hyd']] }),
    C('WhatsApp user 4471', '', '', 'Buyer', '', 1, 'Yesterday, WhatsApp', ['WhatsApp'], 'Sent us a message first', { ids: [['WhatsApp', 'Profile name “Sai”, number hidden']] }),
    C('Amit Mehta', '+91 98490 20934', 'amit.mehta@mail.example', 'Buyer', 'Mehta Textiles', 1, '6 December, call', [], '', { linked: true }),
    C('amit  MEHTA', '+91 98490 20935', '', 'Buyer', 'Mehta Textile', 0, 'Old CRM import', [], ''),
    C('Ganesh Kumar', '098660-71245', 'ganesh.k@mail.example', 'Buyer', 'Deccan Motors', 1, 'Old CRM import', [], ''),
    C('Shalini Iyer', '919000 442 718', 'shalini@mail.example', 'Broker', 'Hyderabad Realty Hub', 4, '2 December, call', [], '', { linked: true }),
    C('Mahesh Babu K.', '+91 98491 30877', '', 'Bank and loan', 'HDFC Bank, Gachibowli', 2, '30 November, call', [], '', { linked: true, job: 'Valuer' }),
    C('Farah Khan', '+91 96520 77120', 'farah.k@mail.example', 'Co-buyer', 'Self-employed', 1, '8 December, site visit', [], ''),
    C('Joseph Mathew', '+91 90100 23845', 'joseph.m@mail.example', 'Buyer', 'Infotech Systems', 1, '27 November, email', [], '')
  ];
  var cfields = [['Relation to buyer', 'Short text']];
  var CS = { type: 'All', consent: 'Any consent', sum: {} };
  function contact(n) { return contacts.filter(function (x) { return x.name === n; })[0] || contacts[2]; }
  function orgFor(company) { var t = String(company || '').toLowerCase().replace(/[^a-z0-9]/g, ''); if (t.length < 3) return null; return orgs.filter(function (o) { var n = o.name.toLowerCase().replace(/[^a-z0-9]/g, ''); return n.indexOf(t) === 0 || t.indexOf(n) === 0; })[0] || null; }
  function consentText(x) { var on = CHANNELS.filter(function (c) { return x.consent[c].on; }); return on.length ? on.join(', ') : 'None'; }
  function fmtPhone(v) { var n = String(v).replace(/\D/g, ''); if (n.length === 12 && n.indexOf('91') === 0) n = n.slice(2); else if (n.length === 11 && n[0] === '0') n = n.slice(1); return n.length === 10 ? '+91 ' + n.slice(0, 5) + ' ' + n.slice(5) : v; }
  function untidy() {
    var out = [];
    contacts.forEach(function (x) {
      if (x.name === 'amit  MEHTA') { out.push([x, 'Name', 'name', x.name, 'Amit Mehta']); if (x.company === 'Mehta Textile') out.push([x, 'Company', 'company', x.company, 'Mehta Textiles']); }
      if (x.phone && fmtPhone(x.phone) !== x.phone) out.push([x, 'Phone', 'phone', x.phone, fmtPhone(x.phone)]);
    });
    return out;
  }
  function contactRow(x) {
    return M.row({ av: x.name.replace('@', ''), title: x.name, sub: [x.company || (x.ids[0] ? x.ids[0][0] + ' only, no phone' : ''), x.last].filter(Boolean).join(', '), tags: M.tag(x.type, CTYPE[x.type]) + (x.phone ? '' : M.tag((x.ids[0] ? x.ids[0][0] : 'No phone') + ' only', 'violet')), go: 'contact/' + enc(x.name) });
  }
  M.screen('contacts', {
    group: 'Sell', title: 'Contacts', sub: 'People on your leads and deals', tab: 'leads', ws: ['contacts'],
    actions: [{ icon: 'filter', label: 'Filter by consent', sheet: 'crm_consentfilter' }, { icon: 'dots', label: 'More contact actions', menu: 'crm_contactsmenu' }],
    body: function () {
      var dirty = untidy().length;
      var rows = contacts.filter(function (x) { var any = consentText(x) !== 'None'; return (CS.type === 'All' || x.type === CS.type) && (CS.consent === 'Any consent' || (CS.consent === 'Has consent' && any) || (CS.consent === 'No consent' && !any) || (x.consent[CS.consent] || {}).on); });
      return M.search('Search name or company') + chips('crm_ctype', [['All', 'All'], ['Buyer', 'Buyers'], ['Co-buyer', 'Co-buyers'], ['Broker', 'Brokers'], ['Bank and loan', 'Bank and loan']], CS.type) +
        (CS.consent !== 'Any consent' ? M.banner('Showing: ' + CS.consent + '.', '', 'filter') + M.btn('Clear filter', { block: true, act: 'crm_consentclear' }) : '') +
        (dirty ? M.ai('AI clean-up', 'AI found ' + dirty + (dirty === 1 ? ' detail that looks' : ' details that look') + ' untidy. Review them before anything changes.', [M.btn('Review clean-up', { sheet: 'crm_cleanup' })]) : '') +
        (rows.length ? M.list(rows.map(contactRow)) + '<p class="m-muted">' + rows.length + ' of ' + contacts.length + ' sample contacts</p>' : none('users', 'No contact matches', 'Clear the search or filters.'));
    },
    fab: { label: 'New contact', sheet: 'crm_contact' },
    empty: ['No contacts yet', 'Contacts are made when leads arrive, or add one yourself.', 'New contact', { sheet: 'crm_contact' }]
  });
  M.act('crm_ctype', function (el) { CS.type = el.dataset.arg; M.paint(); });
  M.act('crm_consentclear', function () { CS.consent = 'Any consent'; M.paint(); });
  M.sheet('crm_consentfilter', function () { return { title: 'Filter by consent', ok: 'Show contacts', body: M.form(M.field('Consent', { type: 'select', value: CS.consent, options: ['Any consent', 'Has consent', 'No consent'].concat(CHANNELS) })), onOk: function (v) { CS.consent = v.Consent; M.paint(); } }; });
  M.menu('crm_contactsmenu', function () { return { title: 'Contacts', items: [{ icon: 'download', label: 'Export contacts', sheet: 'crm_export', arg: 'contacts' }, { icon: 'settings', label: 'Contact fields', sheet: 'crm_cfields' }, { icon: 'copy', label: 'Merge two contacts', sheet: 'crm_mergecontacts' }, { icon: 'building', label: 'Organisations', go: 'orgs' }, { icon: 'users', label: 'Leads', go: 'leads' }] }; });
  M.sheet('crm_cleanup', function () {
    var items = untidy();
    return { title: 'AI clean-up', body: '<p class="m-muted">Each change waits for you. Nothing is changed on its own.</p>' + (items.length ? items.map(function (it, i) { return '<div class="crm-item"><b>' + esc(it[0].name) + ', ' + it[1].toLowerCase() + '</b><p class="m-muted">' + esc(it[3]) + ' becomes ' + esc(it[4]) + '</p>' + M.btns([M.btn('Accept', { icon: 'check', act: 'crm_clean', arg: i + '|yes' }), M.btn('Skip', { kind: 'ghost', act: 'crm_clean', arg: i + '|no' })]) + '</div>'; }).join('') : empty('Everything looks tidy.')) };
  });
  M.act('crm_clean', function (el) {
    var a = el.dataset.arg.split('|'), it = untidy()[+a[0]], box = el.closest('.crm-item');
    if (a[1] === 'yes' && it) { it[0][it[2]] = it[4]; }
    M.paint();
    if (a[1] === 'yes') { M.close(true); if (untidy().length) M.show(M.sheets.crm_cleanup()); M.toast('Tidied.'); } else { box.innerHTML = '<p class="m-muted">Skipped.</p>'; }
  });
  M.sheet('crm_cfields', function () {
    return { title: 'Contact fields', body: cfields.length ? M.list(cfields.map(function (f, i) { return M.row({ title: f[0], sub: f[1], menu: 'crm_cfield', arg: i, end: ico('dots') }); })) + M.btn('Add field', { block: true, icon: 'plus', sheet: 'crm_addfield' }) : empty('No extra fields yet.') + M.btn('Add field', { block: true, icon: 'plus', sheet: 'crm_addfield' }) };
  });
  M.menu('crm_cfield', function (i) { var f = cfields[+i]; return { title: f[0], items: [{ icon: 'edit', label: 'Rename field', sheet: 'crm_renfield', arg: i }, { icon: 'trash', label: 'Delete field', danger: true, run: function () { M.close(true); cfields.splice(+i, 1); redraw('Field deleted.'); } }] }; });
  M.sheet('crm_addfield', function () { return form('New contact field', 'Add field', M.field('New field name', { req: true, placeholder: 'Birthday month' }) + M.field('Type', { type: 'select', value: 'Short text', options: ['Short text', 'Number', 'Yes or no'] }), function (v) { if (cfields.some(function (f) { return f[0].toLowerCase() === v['New field name'].toLowerCase(); })) return 'A field has this name. Choose another.'; cfields.push([v['New field name'], v.Type]); return 'Field added to contacts.'; }); });
  M.sheet('crm_renfield', function (i) { var f = cfields[+i]; return form('Rename field', 'Save name', M.field('New name', { req: true, value: f[0] }), function (v) { var old = f[0]; f[0] = v['New name']; contacts.forEach(function (c) { if (old !== f[0] && old in c.custom) { c.custom[f[0]] = c.custom[old]; delete c.custom[old]; } }); return 'Field renamed. What was filled in is kept.'; }); });
  M.sheet('crm_contact', function (arg) {
    var a = String(arg || '').split('|'), x = a[0] === 'edit' ? contact(a[1]) : null, v = x || C('', '', '', 'Buyer', a[0] === 'org' ? a[1] : '', 0, 'Just now', [], '');
    return form(x ? 'Edit ' + x.name : 'New contact', x ? 'Save contact' : 'Add contact', M.field('Name', { req: true, value: v.name }) + M.field('Phone', { type: 'tel', value: v.phone, placeholder: '+91' }) + M.field('Email', { type: 'email', value: v.email }) + M.field('Type', { type: 'select', value: v.type, options: Object.keys(CTYPE) }) + M.field('Job', { value: v.job }) + M.field('City', { value: v.city }) + M.field('Company', { value: v.company, help: 'A matching organisation is linked automatically.' }) +
      cfields.map(function (f, i) { return M.field(f[0], { value: v.custom[f[0]] || '', name: 'cf' + i }); }).join('') + (x ? '' : M.field('Agreed to calls and WhatsApp from us', { type: 'select', value: 'Not asked', options: ['Not asked', 'Yes'], name: 'ok' })), function (f) {
      var p = f.Phone ? fmtPhone(f.Phone) : '';
      if (!p && !f.Email && !(x && x.ids.length)) return 'Enter a phone number or an email. Nothing was saved.';
      if (p && !/^\+91 \d{5} \d{5}$/.test(p)) return 'Enter all 10 digits of the phone number. Nothing was saved.';
      var dup = contacts.filter(function (c) { return c !== x && ((p && c.phone === p) || (f.Email && c.email.toLowerCase() === f.Email.toLowerCase())); })[0];
      if (dup) return dup.name + ' already uses this phone or email. Open that contact instead.';
      var o = orgFor(f.Company), t = x || v;
      Object.assign(t, { name: f.Name, phone: p, email: f.Email, type: f.Type, job: f.Job, city: f.City, company: o ? o.name : f.Company, linked: !!o });
      cfields.forEach(function (c, i) { t.custom[c[0]] = f['cf' + i]; });
      if (!x) { if (f.ok === 'Yes') { t.consent.WhatsApp = { on: true, how: 'Told Ravi, 13 December' }; t.consent.Call = { on: true, how: 'Told Ravi, 13 December' }; } contacts.unshift(t); }
      if (o && o.people.indexOf(t) < 0) o.people.push(t);
      if (x) location.hash = 'contact/' + enc(t.name);
      return x ? 'Contact saved.' : t.name + ' added.' + (o ? ' Linked automatically to ' + o.name + '.' : '');
    });
  });
  M.sheet('crm_mergecontacts', function () {
    var names = contacts.map(function (c) { return c.name; });
    return { title: 'Merge two contacts', ok: 'Merge contacts', body: M.form('<p class="m-muted">Notes, files, consent records and history from both are kept. The first contact keeps its details.</p>' + M.field('Keep', { type: 'select', req: true, value: 'Amit Mehta', options: names }) + M.field('Merge into it', { type: 'select', req: true, value: 'amit  MEHTA', options: names })),
      onOk: function (v) {
        var a = contacts.filter(function (c) { return c.name === v.Keep; })[0], b = contacts.filter(function (c) { return c.name === v['Merge into it']; })[0];
        if (!a || !b || a === b) return M.toast('Choose two different contacts.');
        ['phone', 'email', 'company'].forEach(function (k) { if (!a[k]) a[k] = b[k]; });
        a.notes = a.notes.concat(b.notes); a.files = a.files.concat(b.files); a.ids = a.ids.concat(b.ids); a.leads += b.leads;
        CHANNELS.forEach(function (c) { if (!a.consent[c].on && b.consent[c].on) a.consent[c] = b.consent[c]; });
        a.notes.unshift([ME, 'Just now', 'Merged with ' + b.name + '. History from both is kept.']); contacts.splice(contacts.indexOf(b), 1); redraw('Contacts merged.');
      } };
  });
  M.screen('contact', {
    group: 'Sell', name: 'One contact', title: function (c) { return contact(c.arg).name; }, tab: 'leads', ws: ['contact'],
    actions: function (c) { var n = contact(c.arg).name; return [{ icon: 'edit', label: 'Edit contact', sheet: 'crm_contact', arg: 'edit|' + n }]; },
    body: function (c) {
      var x = contact(c.arg), l = x.name === 'Kiran Rao' ? lead('Meera Rao') : has(x.name) ? lead(x.name) : null, o = orgFor(x.company);
      var ids = (x.phone ? [['Phone', x.phone, 'phone']] : []).concat(x.email ? [['Email', x.email, 'globe']] : [], x.ids.map(function (i) { return [i[0], i[1], i[0] === 'Instagram' ? 'instagram' : 'whatsapp']; }));
      return card('', '<div class="crm-top">' + M.av(x.name.replace('@', '')) + '<span class="m-grow"><h2>' + esc(x.name) + '</h2><span class="m-muted">' + esc([x.job, x.company].filter(Boolean).join(', ') || 'Contact') + '</span></span></div><div class="crm-tags">' + M.tag(x.type, CTYPE[x.type]) + (x.linked ? M.tag('Linked automatically', 'blue') : '') + '</div>' +
          M.facts([['City', x.city || 'Not set'], ['Company', x.company || 'Not set']].concat(cfields.map(function (f) { return [f[0], x.custom[f[0]] || 'Not set']; }))) + (o ? M.btns([M.btn('Open ' + o.name, { icon: 'building', go: 'org/' + enc(o.name) })]) : ''), { kind: 'x crm-card' }) +
        M.quick([{ icon: 'phone', label: 'Call', act: 'crm_ctcall', arg: x.name }, { icon: 'whatsapp', label: 'WhatsApp', go: 'thread/' + enc(x.name) }, { icon: 'edit', label: 'Edit', sheet: 'crm_contact', arg: 'edit|' + x.name }, { icon: 'plus', label: 'Add note', sheet: 'crm_cnote', arg: x.name }]) +
        M.head('How to reach them') + M.list(ids.map(function (i) { return M.row({ icon: i[2], title: i[1], sub: i[0], toast: i[0] + ' copied.' }); })) +
        M.head('Consent') + '<div class="m-list">' + CHANNELS.map(function (ch) { var k = x.consent[ch]; return '<div class="m-row"><span class="m-grow"><b>' + ch + '</b><span class="m-sub">' + esc(k.how) + '</span><span class="m-tags">' + M.tag(k.on ? 'Given' : k.how === 'Not asked' ? 'Not asked' : 'Withdrawn', k.on ? 'green' : '') + '</span></span>' + M.btn(k.on ? 'Withdraw' : 'Record', { sheet: 'crm_consent', arg: x.name + '|' + ch }) + '</div>'; }).join('') + '</div>' + M.link('Open consent records', { toast: 'Consent records are in Settings, Privacy, in the Workspace.' }) +
        M.head('Linked leads and deals') + (l ? M.list(M.row({ av: l.name, title: l.name, sub: l.project + ', owner ' + l.owner, tags: stageTag(l.stage), go: 'lead/' + enc(l.name) })) : card('', empty('No lead is linked.') + M.btns([M.btn('Create a lead', { icon: 'plus', sheet: 'newlead' })]))) +
        M.head('Notes', ['Add note', { sheet: 'crm_cnote', arg: x.name }]) + card('', x.notes.length ? x.notes.map(function (n) { return '<div class="crm-item"><b>' + esc(n[0]) + '</b> <span class="m-muted">' + esc(n[1]) + '</span><p>' + esc(n[2]) + '</p></div>'; }).join('') : empty('No notes yet. Notes are added, never edited or removed.')) +
        M.head('Files') + (x.files.length ? M.list(x.files.map(function (f, i) { return M.row({ icon: 'file', title: f[0], sub: f[1], tags: M.tag('Checked', 'green'), end: ico('trash'), sheet: 'crm_cfiledel', arg: x.name + '|' + i }); })) : card('', empty('No files yet.'))) +
        M.btn('Add a file', { block: true, icon: 'upload', act: 'crm_cfile', arg: x.name }) + '<p class="m-muted">Up to 9 MB, scanned before opening.</p>' +
        (CS.sum[x.name] ? M.ai('History summary, made by AI', x.name + ' is a ' + x.type.toLowerCase() + (x.company ? ' from ' + x.company : '') + '. Last contact: ' + x.last + '. ' + x.leads + ' linked leads. Consent: ' + consentText(x) + '. Check before you rely on it.') : M.ai('History summary', 'A short summary of everything on this contact.', [M.btn('Summarise', { icon: 'star', act: 'crm_csum', arg: x.name })])) +
        card('Tickets', empty('No tickets from this buyer.')) +
        M.btn('Delete contact', { kind: 'danger', block: true, icon: 'trash', act: 'crm_delcontact', arg: x.name });
    }
  });
  M.act('crm_ctcall', function (el) { var x = contact(el.dataset.arg); if (!x.phone) return M.toast(x.name + ' has no phone number. Message them instead.'); M.show({ title: 'Call ' + x.name, body: M.banner('No phone line is connected yet. Calling is ready to connect. Ring from your own phone.', 'amber', 'phone') + '<p><b>' + esc(x.phone) + '</b></p>' + M.btns([M.btn('Ring from my phone', { kind: 'primary', icon: 'phone', toast: 'Opening your phone app with ' + x.phone + '.' })]) }); });
  M.sheet('crm_cnote', function (n) { return form('Add a note', 'Add note', M.field('Note for the team', { type: 'area', req: true, name: 'n', placeholder: 'Only your team can see notes' }), function (v) { contact(n).notes.unshift([ME, 'Just now', v.n]); return 'Note added.'; }); });
  M.sheet('crm_consent', function (arg) {
    var a = arg.split('|'), x = contact(a[0]), ch = a[1], on = x.consent[ch].on;
    return form((on ? 'Withdraw ' : 'Record ') + ch + ' consent', on ? 'Withdraw consent' : 'Record consent', (on ? '<p>' + esc(x.name) + ' will get no more ' + ch + ' messages or calls of this kind.</p>' : '') + M.field(on ? 'How did they tell you?' : 'How did they agree?', { type: 'select', req: true, name: 'how', value: 'Told us on a call', options: on ? ['Told us on a call', 'Replied STOP', 'Asked by email', 'Told us in person'] : ['Told us on a call', 'Signed at the site office', 'Ticked a box on our form', 'Sent us a message first'] }), function (v) { x.consent[ch] = { on: !on, how: v.how + ', 13 December' }; return on ? 'Consent withdrawn and recorded.' : 'Consent recorded.'; });
  });
  M.act('crm_cfile', function (el) { contact(el.dataset.arg).files.unshift(['Address proof.pdf', '210 KB']); redraw('File added.'); });
  M.sheet('crm_cfiledel', function (arg) { var a = arg.split('|'), x = contact(a[0]), f = x.files[+a[1]]; return { title: 'Delete ' + f[0] + '?', ok: 'Delete file', danger: true, body: '<p>It goes to the recycle bin for 30 days.</p>', onOk: function () { x.files.splice(+a[1], 1); recycle.unshift(['File', f[0], ME, 'Just now', 30, function () { x.files.push(f); }]); redraw('File deleted.'); } }; });
  M.act('crm_csum', function (el) { CS.sum[el.dataset.arg] = true; M.paint(); });
  M.act('crm_delcontact', function (el) { var x = contact(el.dataset.arg); ask('Delete ' + x.name + '?', 'The contact goes to the recycle bin for 30 days. Linked leads stay.', 'Delete contact', function () { var k = contacts.indexOf(x); contacts.splice(k, 1); recycle.unshift(['Contact', x.name, ME, 'Just now', 30, function () { contacts.splice(k, 0, x); }]); }, 'Contact moved to the recycle bin.', 'contacts'); });

  /* ---------- organisations ---------- */
  var ORGT = { Employer: 'blue', 'Broker firm': 'teal', Bank: 'amber' };
  function O(name, type, industry, office, website, city, dealsN, booked, note) { return { name: name, type: type, industry: industry, office: office, website: website, city: city || 'Hyderabad', deals: dealsN || 0, booked: booked || 0, note: note || [], people: [] }; }
  var orgs = [
    O('Infotech Systems', 'Employer', 'IT services', 'HITEC City', 'infotech.example', '', 5, 2, [['Ravi Kumar', '4 December', 'Their HR team shares our brochure on the staff board. A group visit for staff is planned for January.']]),
    O('PropNest Advisors', 'Broker firm', 'Real estate broking', 'Kondapur', 'propnest.example', '', 7, 1), O('HDFC Bank, Gachibowli', 'Bank', 'Banking', 'Gachibowli', 'bank.example', '', 6, 3),
    O('Hyderabad Realty Hub', 'Broker firm', 'Real estate broking', 'Madhapur', 'realtyhub.example', '', 9, 2), O('Mehta Textiles', 'Employer', 'Textiles', 'Secunderabad', '', 'Secunderabad', 1, 0),
    O('Deccan Motors', 'Employer', 'Automobile dealer', 'Kukatpally', 'deccanmotors.example', '', 2, 0), O('SBI, Kondapur', 'Bank', 'Banking', 'Kondapur', 'bank2.example', '', 3, 1),
    O('Reddy Exports', 'Employer', 'Exports', 'Banjara Hills', 'reddyexports.example', '', 1, 0), O('Urban Roots', 'Broker firm', 'Real estate broking', 'Narsingi', 'urbanroots.example', '', 4, 0), O('Kondapur Homes', 'Broker firm', 'Real estate broking', 'Kondapur', 'kondapurhomes.example', '', 3, 0)
  ];
  contacts.forEach(function (c) { var o = orgFor(c.company); if (o) o.people.push(c); });
  var OS = { type: 'All types' };
  function org(n) { return orgs.filter(function (o) { return o.name === n; })[0] || orgs[0]; }
  M.screen('orgs', {
    group: 'Sell', title: 'Organisations', sub: 'Employers, broker firms and banks', tab: 'leads', ws: ['orgs'],
    body: function () {
      var rows = orgs.filter(function (o) { return OS.type === 'All types' || o.type === OS.type; });
      return M.search('Search organisations') + chips('crm_otype', ['All types', 'Employer', 'Broker firm', 'Bank'], OS.type) +
        M.list(rows.map(function (o) { return M.row({ icon: o.type === 'Bank' ? 'rupee' : o.type === 'Employer' ? 'building' : 'briefcase', title: o.name, sub: [o.industry, o.office].filter(Boolean).join(', '), tags: M.tag(o.type, ORGT[o.type]) + M.tag(o.people.length + (o.people.length === 1 ? ' person' : ' people'), 'line'), end: '<b>' + o.deals + ' open</b>' + o.booked + ' booked', go: 'org/' + enc(o.name) }); }));
    },
    fab: { label: 'New organisation', sheet: 'crm_org' },
    empty: ['No organisations yet', 'They are made from the company names on your contacts, or add one.', 'New organisation', { sheet: 'crm_org' }]
  });
  M.act('crm_otype', function (el) { OS.type = el.dataset.arg; M.paint(); });
  M.sheet('crm_org', function (n) {
    var o = n ? org(n) : null, v = o || O('', 'Employer', '', '', '', 'Hyderabad');
    return form(o ? 'Edit ' + o.name : 'New organisation', o ? 'Save organisation' : 'Add organisation', M.field('Name', { req: true, value: v.name }) + M.field('Type', { type: 'select', value: v.type, options: Object.keys(ORGT) }) + M.field('City', { value: v.city }) + M.field('Industry', { value: v.industry }) + M.field('Office', { value: v.office }) + M.field('Website', { value: v.website, placeholder: 'company.example' }), function (f) {
      if (orgs.some(function (q) { return q !== o && q.name.toLowerCase() === f.Name.toLowerCase(); })) return 'An organisation has this name. Open it instead.';
      var t = o || v, old = t.name;
      Object.assign(t, { name: f.Name, type: f.Type, city: f.City, industry: f.Industry, office: f.Office, website: f.Website });
      if (!o) orgs.unshift(t);
      contacts.forEach(function (c) { if (o && c.company === old) c.company = t.name; else if (!o && orgFor(c.company) === t) { c.linked = true; t.people.push(c); } });
      location.hash = 'org/' + enc(t.name); return o ? 'Organisation saved.' : t.name + ' added.';
    });
  });
  M.screen('org', {
    group: 'Sell', name: 'One organisation', title: function (c) { return org(c.arg).name; }, tab: 'leads', ws: ['org'],
    actions: function (c) { var n = org(c.arg).name; return [{ icon: 'edit', label: 'Edit organisation', sheet: 'crm_org', arg: n }]; },
    body: function (c) {
      var o = org(c.arg);
      return card('', '<div class="crm-top">' + M.tile(o.type === 'Bank' ? 'rupee' : 'building', 'brand') + '<span class="m-grow"><h2>' + esc(o.name) + '</h2><span class="m-muted">' + esc([o.industry, o.office].filter(Boolean).join(', ') || o.type) + '</span></span></div><div class="crm-tags">' + M.tag(o.type, ORGT[o.type]) + '</div>' +
          M.facts([['Industry', o.industry || 'Not set'], ['City', o.city || 'Not set'], ['Office', o.office || 'Not set'], ['Website', o.website || 'Not set']]), { kind: 'x crm-card' }) +
        M.kpis([['Open deals', o.deals, ''], ['Booked', o.booked, o.booked === 1 ? 'unit' : 'units']]) +
        M.head('People') + (o.people.length ? M.list(o.people.map(function (p) { var l = has(p.name) ? lead(p.name) : null; return M.row({ av: p.name, title: p.name, sub: (p.job || p.type) + (p.phone ? ', ' + p.phone : ''), tags: l ? stageTag(l.stage) : M.tag('No lead', 'line'), go: 'contact/' + enc(p.name) }); })) : card('', empty('Nobody is linked yet. Add a person, or type this company name on a contact.'))) +
        M.btn('Add a person', { block: true, icon: 'plus', sheet: 'crm_contact', arg: 'org|' + o.name }) +
        M.head('Notes', ['Add note', { sheet: 'crm_onote', arg: o.name }]) + card('', o.note.length ? o.note.map(function (n) { return '<div class="crm-item"><b>' + esc(n[0]) + '</b> <span class="m-muted">' + esc(n[1]) + '</span><p>' + esc(n[2]) + '</p></div>'; }).join('') : empty('No notes yet.')) +
        (o.type === 'Employer' ? card('', '<p class="m-muted">Idea</p><p>Several buyers from one office. A group site visit could move them forward.</p>' + M.btns([M.btn('Plan a visit', { icon: 'calendar', go: 'visits' })]), { kind: 'lime' }) : '');
    }
  });
  M.sheet('crm_onote', function (n) { return form('Add a note', 'Add note', M.field('Note for the team', { type: 'area', req: true, name: 'n' }), function (v) { org(n).note.unshift([ME, 'Just now', v.n]); return 'Note added.'; }); });

  /* ================= import ================= */
  var SRCS = ['Property expo', 'Walk-in', 'Broker', 'Old CRM'];
  var VB = ['Choose a field', 'Buyer name', 'Phone', 'Email', 'Budget', 'Project', 'Home type', 'Location', 'Note', 'Campaign', 'Consent to contact', 'Add as a new field', 'Do not import'];
  var IM = { from: 'sheet', step: 1, file: false, source: 'Property expo', owner: 'Share across the team', project: 'No default project', dup: 'Skip the row', consent: 'No', map: [], fixed: {}, tidy: {}, pstep: 1, portal: '99acres', pmap: {} };
  var COLS = [['Customer Name', 'Anita Desai', 'Buyer name'], ['Mobile', '98765 43210', 'Phone'], ['Email ID', 'anita@mail.example', 'Email'], ['Budget (Lakhs)', '95', 'Budget'], ['Interested In', '3 BHK Skyline', 'Project'], ['Stall Remarks', 'Wants a call after 6 pm', 'Note']];
  var BAD = [[18, 'Rohit Gupta', '98765 4321', 'Phone has 9 digits. It needs 10.'], [53, '', '99000 12876', 'The name is empty.']];
  var TIDY = [['Mobile: write every number the same way', '98765 43210 becomes +91 98765 43210'], ['Customer Name: fix capitals and extra spaces', 'anita  DESAI becomes Anita Desai'], ['Budget (Lakhs): read the numbers as ₹ lakh', '95 becomes ₹95 L'], ['Interested In: split into project and home type', '3 BHK Skyline becomes Skyline Towers and 3 BHK']];
  var past = [['old-crm-export.csv', 'Ravi Kumar', '2 December', 294, 11, 'Finished'], ['walkins-november.xlsx', 'Sneha N.', '30 November', 41, 0, 'Finished'], ['broker-list.csv', 'Sanjay Rao', '24 November', 0, 62, 'Stopped, wrong file']];
  var PORTAL = [['99A-771203', 'Ritu Anand', 'New lead', '', 'Skyline 3BHK Gachibowli'], ['99A-771204', 'Karan Malhotra', 'New lead', '', 'Green Meadow Villas'], ['99A-771209', 'Priya Sharma', 'Repeat touch', 'Open lead with this phone. Counted as another enquiry.', 'Skyline Towers'], ['99A-771210', 'Meera Rao', 'Repeat touch', 'Open lead with this phone. Counted as another enquiry.', 'Skyline Towers'], ['99A-771203', 'Ritu Anand', 'Skipped', 'Same portal enquiry id as row 2.', 'Skyline 3BHK Gachibowli'], ['99A-770118', 'Arjun Reddy', 'Skipped', 'This portal enquiry id was imported on 2 December.', 'Skyline Towers'], ['99A-771215', 'Sameer', 'Skipped', 'Phone has 5 digits. It needs 10.', 'Lake View Narsingi'], ['99A-771216', 'Nisha Pillai', 'New lead', '', 'Lake View Narsingi']];
  var GUESS = { 'Skyline 3BHK Gachibowli': 'Skyline Towers', 'Green Meadow Villas': 'Green Meadows', 'Lake View Narsingi': 'Lake Vista' };
  function badRows() { return BAD.filter(function (b) { return !IM.fixed[b[0]]; }); }
  function ready() { return 118 + Object.keys(IM.fixed).length + (IM.dup === 'Add a separate lead' ? 1 : 0); }
  function steps(names, at) { return '<ol class="crm-journey" aria-label="Steps">' + names.map(function (n, i) { return '<li class="' + (i + 1 < at || at === names.length ? 'done' : i + 1 === at ? 'now' : '') + '">' + (i + 1) + '. ' + n + '</li>'; }).join('') + '</ol>'; }
  M.screen('import', {
    group: 'Sell', title: 'Import leads', sub: 'From a spreadsheet or a portal file', tab: 'leads', ws: ['import'],
    actions: [{ icon: 'download', label: 'Get the sample file', toast: 'Sample file saved to your phone.' }],
    body: function () {
      var out = seg('crm_imfrom', [['sheet', 'Spreadsheet'], ['portal', 'Portal file']], IM.from, 'Import from');
      if (IM.from === 'sheet') {
        out += steps(['Upload', 'Match', 'Review', 'Done'], IM.step);
        if (IM.step === 1) out += card('', '<div class="m-hero" style="padding:var(--space-md)">' + M.tile('upload', 'brand') + '<p><b>Add a CSV or Excel file</b></p><p class="m-muted">Up to 10 MB, 20,000 rows. The first row must hold the column names.</p></div>' + (IM.file ? M.banner('expo-leads-december.csv: 121 rows, 9 KB, 6 columns.', 'green', 'file') + M.btns([M.btn('Remove file', { icon: 'x', act: 'crm_imfile', arg: '' })]) : M.btns([M.btn('Choose a file', { icon: 'clip', act: 'crm_imfile', arg: '1' }), M.btn('Use the sample file', { kind: 'ghost', act: 'crm_imfile', arg: '1' })]))) +
          M.head('Where these leads go') + M.list([M.row({ icon: 'globe', title: IM.source, sub: 'Source for these leads', sheet: 'crm_imopts', end: ico('chevron-right') }), M.row({ icon: 'users', title: IM.owner, sub: 'Give them to', sheet: 'crm_imopts', end: ico('chevron-right') }), M.row({ icon: 'building', title: IM.project, sub: 'Project, when a row has none', sheet: 'crm_imopts', end: ico('chevron-right') })]);
        if (IM.step === 2) out += '<p class="m-muted">Check each column. Phone and Buyer name are required.</p>' + M.list(COLS.map(function (c, i) { var v = IM.map[i]; return M.row({ title: c[0], sub: 'First row: ' + c[1], tags: M.tag(v === 'Choose a field' ? v : v === 'Do not import' ? 'Left out' : v, v === 'Choose a field' ? 'amber' : v === 'Do not import' ? 'line' : 'green'), menu: 'crm_immap', arg: i, end: ico('chevron-down') }); })) +
          M.head('More choices', ['Change', { sheet: 'crm_imdup' }]) + card('', M.facts([['Phone already a lead', IM.dup], ['Agreed to be contacted', IM.consent]]) + (IM.consent === 'No' ? '<p class="m-muted">Without this, the leads are added but get no promotional messages or AI calls.</p>' : '')) +
          TIDY.map(function (t, i) { var st = IM.tidy[i]; return st ? '<div class="crm-line"><span class="m-grow"><b>' + esc(t[0]) + '</b></span>' + M.tag(st, st === 'Accepted' ? 'green' : '') + M.link('Undo', { act: 'crm_tidy', arg: i + '|' }) + '</div>' : M.ai(t[0], t[1], [M.btn('Accept', { icon: 'check', act: 'crm_tidy', arg: i + '|Accepted' }), M.btn('Reject', { kind: 'ghost', act: 'crm_tidy', arg: i + '|Rejected' })]); }).join('');
        if (IM.step === 3) out += M.kpis([['Ready to import', ready(), 'rows'], ['Need a look', badRows().length, 'rows'], ['Already leads', IM.dup === 'Add a separate lead' ? 0 : 1, 'row'], ['In the file', 121, 'rows']]) +
          (badRows().length ? M.head('Fix these, or import without them') + M.list(badRows().map(function (b) { return M.row({ icon: 'alert', tone: 'amber', title: 'Row ' + b[0] + ', ' + (b[1] || 'No name'), sub: b[3], sheet: 'crm_imfix', arg: b[0], end: ico('edit') }); })) : M.banner('Every row is clean now.', 'green', 'check')) +
          (IM.dup === 'Add a separate lead' ? '' : M.list(M.row({ icon: 'copy', title: 'Row 89, Kavita Rao', sub: 'Same phone as Priya Sharma, an open lead.' }))) +
          (TIDY.some(function (t, i) { return IM.tidy[i] === 'Accepted'; }) ? '<p class="m-muted">Tidied as they come in: ' + esc(TIDY.filter(function (t, i) { return IM.tidy[i] === 'Accepted'; }).map(function (t) { return t[0].toLowerCase(); }).join('. ')) + '.</p>' : '');
        if (IM.step === 4) out += '<div class="m-hero">' + M.tile('check', 'green') + '<h2>' + ready() + ' leads were added</h2><p class="m-muted">' + esc((IM.owner === 'Share across the team' ? 'They are shared across the team' : 'They are given to ' + IM.owner) + ', with the source ' + IM.source + '. ' + (121 - ready()) + ' rows were left out. Prototype: no leads are really added.') + '</p>' + M.btns([M.btn('Import another file', { act: 'crm_imagain' })]) + '</div>';
      } else {
        out += steps(['File', 'Check', 'Done'], IM.pstep);
        if (IM.pstep === 1) out += M.head('Portal') + chips('crm_portal', ['99acres', 'MagicBricks', 'Housing'], IM.portal) + card('', '<p><b>Add the ' + IM.portal + ' file</b></p><p class="m-muted">CSV or Excel, up to 10 MB. The portal enquiry id is used to stop the same enquiry coming in twice.</p>' + M.btns([M.btn('Choose a file', { icon: 'clip', act: 'crm_pstep', arg: 2 }), M.btn('Use a sample file', { kind: 'ghost', act: 'crm_pstep', arg: 2 })]));
        if (IM.pstep === 2) out += '<p><b>' + IM.portal.toLowerCase() + '-enquiries-december.csv</b>, 8 rows.</p>' + M.kpis([['New leads', 3, 'rows'], ['Repeat touches', 2, 'open leads'], ['Left out', 3, 'rows']]) + M.head('Match the project names') +
          M.list(Object.keys(GUESS).map(function (raw) { var to = IM.pmap[raw]; return M.row({ icon: 'building', title: raw, sub: to === undefined ? 'Suggested by AI: ' + GUESS[raw] : to || 'Project left empty', tags: M.tag(to === undefined ? 'Check it' : to ? 'Matched' : 'Empty', to === undefined ? 'amber' : to ? 'green' : 'line'), menu: 'crm_pmap', arg: raw, end: ico('chevron-down') }); })) +
          M.head('What happens to each row') + M.list(PORTAL.map(function (r) { var to = GUESS[r[4]] ? IM.pmap[r[4]] === undefined ? GUESS[r[4]] : IM.pmap[r[4]] : r[4]; return M.row({ title: r[1], sub: r[0] + ', ' + (to || 'No project') + (r[3] ? '. ' + r[3] : ''), tags: M.tag(r[2], r[2] === 'New lead' ? 'green' : r[2] === 'Skipped' ? 'red' : 'amber') }); }));
        if (IM.pstep === 3) out += '<div class="m-hero">' + M.tile('check', 'green') + '<h2>3 leads added, 2 repeat touches</h2><p class="m-muted">3 rows were left out. Repeat enquiries show in the history of each lead. Prototype: nothing is really added.</p>' + M.btns([M.btn('See leads', { go: 'leads' }), M.btn('Skipped rows', { sheet: 'crm_skipped', arg: -1 }), M.btn('Import another file', { kind: 'ghost', act: 'crm_pstep', arg: 1 })]) + '</div>';
      }
      return out + M.head('Past imports') + M.list(past.map(function (f, i) { return M.row({ icon: 'file', title: f[0], sub: f[1] + ', ' + f[2] + '. Added ' + f[3] + ', skipped ' + f[4], tags: M.tag(f[5], f[5] === 'Finished' ? 'green' : 'red'), sheet: 'crm_skipped', arg: i, end: ico('chevron-right') }); }));
    },
    footer: function () {
      if (IM.from === 'portal') return IM.pstep === 2 ? M.btn('Back', { act: 'crm_pstep', arg: 1 }) + M.btn('Import 5 rows', { kind: 'primary', act: 'crm_prun' }) : '';
      if (IM.step === 1) return M.btn('Cancel', { go: 'leads' }) + M.btn('Next: match columns', { kind: 'primary', act: 'crm_imnext' });
      if (IM.step === 2) return M.btn('Back', { act: 'crm_imback' }) + M.btn('Next: review', { kind: 'primary', act: 'crm_imnext' });
      if (IM.step === 3) return M.btn('Back', { act: 'crm_imback' }) + M.btn('Import ' + ready() + ', skip ' + (121 - ready()), { kind: 'primary', act: 'crm_imrun' });
      return M.btn('See leads', { kind: 'primary', go: 'leads' });
    }
  });
  M.act('crm_imfrom', function (el) { IM.from = el.dataset.arg; M.paint(); });
  M.act('crm_imfile', function (el) { IM.file = !!el.dataset.arg; IM.map = IM.file ? COLS.map(function (c) { return c[2]; }) : []; redraw(IM.file ? 'Prototype: the sample rows are shown.' : 'File removed.'); });
  function top() { var s = document.querySelector('.m-device .m-scroll'); if (s) s.scrollTop = 0; }
  M.act('crm_imnext', function () {
    if (IM.step === 1 && !IM.file) return M.toast('Choose a file, or use the sample file.');
    if (IM.step === 2) {
      if (IM.map.indexOf('Choose a field') >= 0) return M.toast('Choose a field for every column, or set it to Do not import.');
      if (IM.map.indexOf('Phone') < 0 || IM.map.indexOf('Buyer name') < 0) return M.toast('Match one column to Phone and one to Buyer name.');
    }
    IM.step++; M.paint(); top();
  });
  M.act('crm_imback', function () { IM.step--; M.paint(); top(); });
  M.act('crm_imrun', function () { past.unshift(['expo-leads-december.csv', ME, 'Today', ready(), 121 - ready(), 'Finished']); IM.step = 4; redraw('Import finished.'); top(); });
  M.act('crm_imagain', function () { IM.step = 1; IM.file = false; IM.fixed = {}; IM.tidy = {}; M.paint(); top(); });
  M.act('crm_tidy', function (el) { var a = el.dataset.arg.split('|'); if (a[1]) IM.tidy[a[0]] = a[1]; else delete IM.tidy[a[0]]; M.paint(); });
  M.act('crm_portal', function (el) { IM.portal = el.dataset.arg; M.paint(); });
  M.act('crm_pstep', function (el) { IM.pstep = +el.dataset.arg; if (IM.pstep === 1) IM.pmap = {}; M.paint(); top(); });
  M.act('crm_prun', function () { past.unshift([IM.portal.toLowerCase() + '-enquiries-december.csv', ME, 'Today', 3, 3, 'Finished']); IM.pstep = 3; redraw('Import finished.'); top(); });
  M.menu('crm_pmap', function (raw) { return { title: raw, items: ['Skyline Towers', 'Green Meadows', 'Lake Vista', ''].map(function (p) { return { icon: p ? 'building' : 'x', label: p || 'Leave project empty', run: function () { IM.pmap[raw] = p; redraw(p ? 'Matched.' : 'Left empty.'); } }; }) }; });
  M.menu('crm_immap', function (i) { return { title: COLS[+i][0], items: VB.map(function (f) { return { icon: IM.map[+i] === f ? 'check' : 'chevron-right', label: f, run: function () { if (f !== 'Note' && f !== 'Do not import' && f !== 'Add as a new field' && f !== 'Choose a field' && IM.map.some(function (v, k) { return v === f && k !== +i; })) return M.toast('Two columns fill ' + f + '. Change one of them.'); IM.map[+i] = f; M.paint(); } }; }) }; });
  M.sheet('crm_imopts', function () { return { title: 'Where these leads go', ok: 'Save', body: M.form(M.field('Source for these leads', { type: 'select', value: IM.source, options: SRCS }) + M.field('Give them to', { type: 'select', value: IM.owner, options: ['Share across the team'].concat(PEOPLE) }) + M.field('Project, when a row has none', { type: 'select', value: IM.project, options: ['No default project'].concat(PROJECTS) })), onOk: function (v) { IM.source = v['Source for these leads']; IM.owner = v['Give them to']; IM.project = v['Project, when a row has none']; M.paint(); } }; });
  M.sheet('crm_imdup', function () { return { title: 'More choices', ok: 'Save', body: M.form(M.field('When a phone number is already a lead', { type: 'select', value: IM.dup, options: ['Skip the row', 'Fill the empty fields of that lead', 'Add a separate lead'] }) + M.field('These people agreed to be contacted', { type: 'select', value: IM.consent, options: ['Yes', 'No'] })), onOk: function (v) { IM.dup = v['When a phone number is already a lead']; IM.consent = v['These people agreed to be contacted']; M.paint(); } }; });
  M.sheet('crm_imfix', function (row) { var b = BAD.filter(function (q) { return q[0] === +row; })[0]; return form('Fix row ' + row, 'Save row', '<p class="m-muted">' + b[3] + '</p>' + M.field('Buyer name', { req: true, value: b[1] }) + M.field('Phone', { type: 'tel', req: true, value: b[2] }), function (v) { if (v.Phone.replace(/\D/g, '').length !== 10) return 'The phone needs 10 digits.'; IM.fixed[b[0]] = 1; return 'Row ' + row + ' is ready.'; }); });
  M.sheet('crm_skipped', function (i) {
    var rows, title;
    if (+i < 0) { rows = PORTAL.filter(function (r) { return r[2] === 'Skipped'; }).map(function (r) { return [r[1], r[3]]; }); title = 'Skipped rows'; }
    else { var f = past[+i]; title = f[0]; var why = ['Phone has 9 digits. It needs 10.', 'The name is empty.', 'Same phone as an open lead.', 'The email is not complete.']; rows = []; for (var k = 0; k < Math.min(f[4], 8); k++) rows.push(['Row ' + (k * 7 + 3) + ', ' + ['Anita Desai', 'Rohit Gupta', 'No name', 'Kavya Nair'][k % 4], why[k % 4]]); }
    return { title: title, body: rows.length ? M.list(rows.map(function (r) { return M.row({ icon: 'alert', tone: 'amber', title: r[0], sub: r[1] }); })) + M.btn('Download these rows', { block: true, icon: 'download', toast: 'Skipped rows saved to your phone.' }) : empty('No rows were left out.') };
  });

  /* ================= duplicates ================= */
  function P(name, phone, email, source, when, owner) { return { name: name, phone: phone, email: email, source: source, when: when, owner: owner }; }
  var pairs = [
    { why: 'Same phone, +91 98480 12345', sure: 'Very likely', tone: 'red', a: P('Priya Sharma', '+91 98480 12345', 'priya.sharma@mail.example', '99acres', 'today', ME), b: P('Kavita Rao', '+91 98480 12345', 'kavita.rao@mail.example', 'Walk-in', 'Expo import, row 88', 'Sneha N.') },
    { why: 'Same email, close name', sure: 'Very likely', tone: 'red', a: P('Arjun Reddy', '+91 99890 44120', 'arjun.r@mail.example', 'MagicBricks', '2 December', 'Sneha N.'), b: P('Arjun K. Reddy', '+91 99890 44199', 'arjun.r@mail.example', 'Meta ads', '9 December', 'Sanjay Rao') },
    { why: 'Same phone, different email', sure: 'Likely', tone: 'amber', a: P('Neha Kapoor', '+91 97010 66231', 'neha.k@mail.example', 'Instagram', '28 November', ME), b: P('Neha K.', '+91 97010 66231', 'nehak.homes@mail.example', 'Walk-in', '6 December', 'Sneha N.') },
    { why: 'Same name and project, different phone', sure: 'Possible', tone: 'line', a: P('Amit Mehta', '+91 98490 20934', 'amit.mehta@mail.example', 'Call', '5 December', 'Sanjay Rao'), b: P('Amit Mehta', '+91 98490 77310', '', 'Broker', '11 December, PropNest', 'Sanjay Rao'), broker: 'PropNest Advisors' }
  ];
  M.screen('duplicates', {
    group: 'Sell', title: 'Duplicates', tab: 'leads', ws: ['duplicates'],
    sub: function () { return pairs.length ? pairs.length + (pairs.length === 1 ? ' pair looks' : ' pairs look') + ' like the same buyer' : 'No pairs to check'; },
    actions: [{ icon: 'refresh', label: 'Check again', act: 'crm_dupcheck' }],
    body: function () {
      var side = function (p) { return '<div class="crm-line">' + M.av(p.name) + '<span class="m-grow"><b>' + esc(p.name) + '</b><span class="m-muted">' + esc(p.phone + ', ' + p.source + ', ' + p.when + ', owner ' + first(p.owner)) + '</span></span></div>'; };
      return (pairs.length ? pairs.map(function (q, i) { return card('', '<div class="crm-tags">' + M.tag(q.sure, q.tone) + '<span class="m-muted">' + esc(q.why) + '</span></div>' + side(q.a) + side(q.b) + M.btns([M.btn('Not a duplicate', { act: 'crm_nodup', arg: i }), M.btn('Merge', { icon: 'users', sheet: 'crm_merge', arg: i })]), { kind: 'x crm-card' }); }).join('') : none('check', 'No duplicates to check', 'New leads are checked as they arrive.', M.btn('Open leads', { go: 'leads' }))) +
        '<p class="m-muted">Merging keeps every call, chat and note from both leads. When a broker brought the second lead, the first owner stays and the broker is told.</p>';
    },
    empty: ['No duplicates to check', 'New leads are checked as they arrive.', 'Open leads', { go: 'leads' }]
  });
  M.act('crm_dupcheck', function () { redraw(pairs.length ? 'Checked again. ' + pairs.length + (pairs.length === 1 ? ' pair' : ' pairs') + ' to look at.' : 'Checked again. No new pairs.'); });
  M.act('crm_nodup', function (el) { var q = pairs.splice(+el.dataset.arg, 1)[0]; redraw(q.a.name + ' and ' + q.b.name + ' are kept as two leads.'); });
  M.sheet('crm_merge', function (i) {
    var q = pairs[+i], a = q.a, b = q.b;
    var fields = [['name', 'Name'], ['phone', 'Phone'], ['email', 'Email'], ['source', 'Source'], ['owner', 'Owner']];
    return { title: 'Merge these two', ok: 'Merge leads', body: M.form('<p class="m-muted">Choose the value to keep. Every call, chat and note from both leads stays.' + (q.broker ? ' ' + esc(q.broker) + ' is told that the buyer was already yours.' : '') + '</p>' + fields.map(function (f) {
      var va = a[f[0]], vb = b[f[0]];
      if (va === vb || !vb || (f[0] === 'owner' && q.broker)) return M.facts([[f[1], (va || 'None') + (f[0] === 'owner' && q.broker ? ' (the first owner stays)' : va === vb ? ' (same on both)' : '')]]);
      return M.field(f[1], { type: 'select', value: va || vb, options: [va, vb].filter(Boolean) });
    }).join('')), onOk: function (v) {
      var name = v.Name || a.name;
      if (has(a.name)) { var l = lead(a.name); if (v.Phone) l.phone = v.Phone; addFeed(a.name, 'users', '', 'Merged with ' + b.name, 'Just now, by Ravi Kumar', 'Phone ' + b.phone + (b.email ? ', email ' + b.email : '')); }
      pairs.splice(pairs.indexOf(q), 1); redraw(name + ' and ' + b.name + ' are now one lead.');
    } };
  });

  /* ================= matching ================= */
  function Un(id, project, loc, bhk, price, area, facing, floor, status) { return { id: id, project: project, loc: loc, bhk: bhk, price: price, area: area, facing: facing, floor: floor, status: status }; }
  var UNITS = [
    Un('Skyline A-1204', 'Skyline Towers', 'Gachibowli', '3 BHK', 105, 1650, 'East', 12, 'Available'), Un('Skyline A-1403', 'Skyline Towers', 'Gachibowli', '3 BHK', 109, 1650, 'East', 14, 'Booked'),
    Un('Skyline B-1106', 'Skyline Towers', 'Gachibowli', '3 BHK', 101, 1580, 'East', 11, 'Available'), Un('Skyline A-1208', 'Skyline Towers', 'Gachibowli', '3 BHK', 103, 1650, 'West', 12, 'On hold'),
    Un('Skyline A-1505', 'Skyline Towers', 'Gachibowli', '3 BHK', 116, 1720, 'East', 15, 'Available'), Un('Skyline B-0404', 'Skyline Towers', 'Gachibowli', '2 BHK', 79, 1180, 'North', 4, 'Available'),
    Un('Lake Vista 1-1204', 'Lake Vista', 'Narsingi', '3 BHK', 98, 1710, 'East', 12, 'Available'), Un('Lake Vista 2-0310', 'Lake Vista', 'Narsingi', '2 BHK', 72, 1150, 'West', 3, 'Available'),
    Un('Green Meadows F-204', 'Green Meadows', 'Kondapur', '2 BHK', 78, 1220, 'East', 2, 'Available'), Un('Green Meadows F-305', 'Green Meadows', 'Kondapur', '3 BHK', 96, 1540, 'North', 3, 'Available'),
    Un('Green Meadows V-08', 'Green Meadows', 'Kondapur', '4 BHK or villa', 230, 3100, 'East', 0, 'Available'), Un('Green Meadows V-11', 'Green Meadows', 'Kondapur', '4 BHK or villa', 252, 3300, 'North', 0, 'Available')
  ];
  /* budget top, bedrooms and localities used for the fit score */
  var WANT = { 'Priya Sharma': [110, '3 BHK', ['Gachibowli', 'Kondapur']], 'Arjun Reddy': [82, '2 BHK', ['Gachibowli']], 'Rahul Verma': [240, '4 BHK or villa', ['Kondapur', 'Tellapur']], 'Neha Kapoor': [80, '2 BHK', ['Kondapur']], 'Meera Rao': [120, '3 BHK', ['Gachibowli']] };
  var MT = { buyer: 'Priya Sharma', within: false, sets: {} };
  function want(n) { if (!WANT[n]) { var l = lead(n), m = l.budget.match(/([\d.]+) (L|Cr)$/), x = info(n); WANT[n] = [m ? m[1] * (m[2] === 'Cr' ? 100 : 1) : 100, x.bhk, x.locs ? x.locs.split(', ') : []]; } return WANT[n]; }
  function mset(n) { return MT.sets[n] || (MT.sets[n] = { added: [], removed: [], shared: [] }); }
  function score(u, n) { var w = want(n), price = u.price <= w[0] ? 50 : u.price <= w[0] * 1.1 ? 25 : 0, bed = u.bhk === w[1] ? 30 : 0, loc = w[2].indexOf(u.loc) >= 0 ? 20 : 0; return { total: price + bed + loc, price: price, bed: bed, loc: loc }; }
  function unitsFor(n) { var s = mset(n); return UNITS.filter(function (u) { return u.status === 'Available' && s.removed.indexOf(u.id) < 0 && (score(u, n).total >= 45 || s.added.indexOf(u.id) >= 0); }).sort(function (a, b) { return score(b, n).total - score(a, n).total; }); }
  function uLine(u) { return u.bhk + ', ' + u.area.toLocaleString('en-IN') + ' sq ft, ' + u.facing.toLowerCase() + ', ' + money(u.price); }
  M.screen('matching', {
    group: 'Sell', title: 'Matching units', sub: 'Homes that fit the buyer', tab: 'leads', ws: ['matching'],
    actions: function () { return [{ icon: 'eye', label: 'Open buyer room', go: 'buyerroom/' + enc(MT.buyer) }, { icon: 'plus', label: 'Add a unit', sheet: 'crm_addunit', arg: MT.buyer }]; },
    body: function (c) {
      if (c.arg) MT.buyer = c.arg;
      var n = MT.buyer, l = lead(n), w = want(n), s = mset(n), names = ['Priya Sharma', 'Arjun Reddy', 'Rahul Verma', 'Neha Kapoor'];
      if (names.indexOf(n) < 0) names.unshift(n);
      var rows = unitsFor(n).filter(function (u) { return !MT.within || u.price <= w[0]; });
      return chips('crm_mbuyer', names, n) +
        card('', '<div class="crm-line">' + M.av(n) + '<span class="m-grow"><b>' + esc(n) + '</b><span class="m-muted">' + esc((l.heat ? l.heat + ', ' : '') + l.stage.toLowerCase()) + '</span></span>' + M.btn('Change needs', { sheet: 'crm_needs', arg: n }) + '</div>' + M.facts([['Budget', l.budget], ['Bedrooms', w[1]], ['Localities', w[2].join(', ') || 'Not set']]) + '<p class="m-muted">Fit is out of 100: price within budget 50 (up to 10% above gets 25), bedrooms 30, locality 20. Only available units are matched.</p>', { kind: 'x crm-card' }) +
        '<div class="crm-line"><span class="m-grow"><b>' + rows.length + (rows.length === 1 ? ' unit fits' : ' units fit') + '</b></span><button type="button" class="chip" aria-pressed="' + MT.within + '" data-act="crm_within">Within budget only</button></div>' +
        (rows.length ? rows.map(function (u) {
          var sc = score(u, n), k = n + '|' + u.id;
          return card('', '<div class="crm-fit"><strong>' + sc.total + '</strong><span class="meter"><i style="width:' + sc.total + '%"></i></span></div><div><b>' + u.id + '</b><p class="m-muted">' + uLine(u) + (s.added.indexOf(u.id) >= 0 ? ', added by you' : '') + (s.shared.indexOf(u.id) >= 0 ? ', shared' : '') + '</p></div>' +
            '<div class="crm-tags">' + M.tag(sc.price === 50 ? 'Within budget' : sc.price ? money(u.price - w[0]) + ' over' : 'Over budget', sc.price === 50 ? 'green' : sc.price ? 'amber' : 'line') + M.tag(sc.bed ? u.bhk : u.bhk + ' not asked', sc.bed ? 'green' : 'line') + M.tag(sc.loc ? u.loc : u.loc + ' not asked', sc.loc ? 'green' : 'line') + '</div>' +
            M.btns([M.btn('Share', { icon: 'send', sheet: 'crm_share', arg: k }), M.btn('Hold', { icon: 'clock', act: 'crm_hold', arg: k }), M.btn('More', { kind: 'ghost', menu: 'crm_unit', arg: k })]), { kind: 'x crm-card' });
        }).join('') : none('search', 'No unit fits yet', 'Change the needs, or add a unit yourself.', M.btn('Add a unit', { sheet: 'crm_addunit', arg: n })));
    },
    footer: function () { return M.btn('Share top 3', { kind: 'primary', icon: 'send', sheet: 'crm_share', arg: MT.buyer + '|top' }); }
  });
  M.act('crm_mbuyer', function (el) { MT.buyer = el.dataset.arg; var to = 'matching/' + enc(MT.buyer); M.go(to); });
  M.act('crm_within', function () { MT.within = !MT.within; M.paint(); });
  M.sheet('crm_needs', function (n) { var w = want(n); return form('Change needs', 'Save needs', M.field('Budget up to, in ₹ lakh', { type: 'number', req: true, value: String(w[0]) }) + M.field('Bedrooms', { type: 'select', value: w[1], options: ['1 BHK', '2 BHK', '3 BHK', '4 BHK or villa'] }) + M.field('Localities', { type: 'multi', value: w[2].join(', '), options: ['Gachibowli', 'Kondapur', 'Narsingi', 'Tellapur', 'Miyapur'] }), function (v) { var top = parseFloat(v['Budget up to, in ₹ lakh']); if (!(top > 0)) return 'Enter the budget in lakh, such as 110.'; w[0] = top; w[1] = v.Bedrooms; w[2] = v.Localities && v.Localities !== 'Choose one' ? v.Localities.split(', ') : []; lead(n).budget = 'Up to ' + money(top); info(n).bhk = w[1]; info(n).locs = w[2].join(', '); return 'Needs saved.'; }); });
  M.sheet('crm_share', function (arg) {
    var a = arg.split('|'), n = a[0], l = lead(n), units = a[1] === 'top' || a[1] === 'room' ? unitsFor(n).filter(function (u) { return !MT.within || u.price <= want(n)[0]; }).slice(0, 3) : UNITS.filter(function (u) { return u.id === a[1]; });
    var one = units[0];
    var text = !units.length ? '' : a[1] === 'room' ? 'Hello ' + first(n) + ', here are the homes we picked for you: ' + link(room(n)) : a[2] === 'pitch' ? 'Hello ' + first(n) + ', ' + one.id + ' may suit you: ' + one.bhk + ', ' + one.area + ' sq ft, ' + one.facing.toLowerCase() + ' facing, in ' + one.loc + ', listed at ' + money(one.price) + '. Would you like to see it this weekend?' : 'Hello ' + first(n) + ', here ' + (units.length === 1 ? 'is a home' : 'are ' + units.length + ' homes') + ' that fit what you asked for:\n' + units.map(function (u) { return u.id + ', ' + u.bhk + ', ' + u.area + ' sq ft, ' + money(u.price); }).join('\n') + '\nShall we visit this weekend? Ravi';
    return form(a[2] === 'pitch' ? 'AI pitch for ' + one.id : a[1] === 'room' ? 'Send the room link' : a[1] === 'top' ? 'Share the top ' + units.length : 'Share ' + a[1], 'Send on WhatsApp', M.field('Message preview, you can change it', { type: 'area', req: true, name: 'm', value: text }) + '<p class="m-muted">It goes to ' + esc(l.phone) + ' only when you press send. Prototype: nothing is sent.</p>', function () {
      var s = mset(n); units.forEach(function (u) { if (s.shared.indexOf(u.id) < 0) s.shared.push(u.id); }); addFeed(n, 'whatsapp', 'blue', a[1] === 'room' ? 'Buyer room link sent' : 'Shared ' + units.map(function (u) { return u.id; }).join(', ')); return 'Message added to the chat with ' + n + '.';
    });
  });
  M.act('crm_hold', function (el) { var a = el.dataset.arg.split('|'), u = UNITS.filter(function (q) { return q.id === a[1]; })[0]; ask('Hold ' + u.id + ' for ' + a[0] + '?', 'The unit is kept for this buyer for 48 hours, then frees itself.', 'Hold unit', function () { u.status = 'On hold'; addFeed(a[0], 'clock', 'amber', u.id + ' held for 48 hours'); }, u.id + ' is on hold.'); });
  M.menu('crm_unit', function (arg) { var a = arg.split('|'); return { title: a[1], items: [{ icon: 'star', label: 'Write pitch', sub: 'AI draft, you check and send', sheet: 'crm_share', arg: arg + '|pitch' }, { icon: 'building', label: 'Open unit', go: 'unit/' + enc(a[1]) }, { icon: 'trash', label: 'Remove from this buyer', danger: true, run: function () { var s = mset(a[0]); s.removed.push(a[1]); var k = s.added.indexOf(a[1]); if (k >= 0) s.added.splice(k, 1); redraw(a[1] + ' removed from this buyer’s set.'); } }] }; });
  M.sheet('crm_addunit', function (n) {
    var have = unitsFor(n).map(function (u) { return u.id; }), more = UNITS.filter(function (u) { return u.status === 'Available' && have.indexOf(u.id) < 0; });
    return { title: 'Add a unit for ' + n, body: more.length ? M.list(more.map(function (u) { return M.row({ icon: 'building', title: u.id, sub: uLine(u) + ', fit ' + score(u, n).total, act: 'crm_useunit', arg: n + '|' + u.id, end: ico('plus') }); })) : empty('Every available unit is already on the list.') };
  });
  M.act('crm_useunit', function (el) { var a = el.dataset.arg.split('|'), s = mset(a[0]); s.added.push(a[1]); var k = s.removed.indexOf(a[1]); if (k >= 0) s.removed.splice(k, 1); M.close(true); redraw(a[1] + ' added.'); });

  /* ================= buyer room ================= */
  var ROOMS = { 'Priya Sharma': { token: '7Kq4-12mx9', made: '12 December', until: '11 January 2027', state: 'Active', prices: true, answer: '' }, 'Meera Rao': { token: '3Kd8-9rk2', made: '5 December', until: '4 January 2027', state: 'Active', prices: true, answer: null } };
  function room(n) { return ROOMS[n]; }
  function link(r) { return 'sunrise.velbee.com/room/' + (r ? r.token : ''); }
  var RM = 'Priya Sharma';
  M.screen('buyerroom', {
    group: 'Sell', title: 'Buyer room', sub: function (c) { return 'For ' + lead(c.arg).name; }, tab: 'leads', ws: ['buyerroom'],
    actions: function (c) { var n = lead(c.arg).name; return room(n) ? [{ icon: 'eye', label: 'Preview', sheet: 'crm_preview', arg: n }, { icon: 'copy', label: 'Copy link', act: 'crm_copyroom', arg: n }] : []; },
    body: function (c) {
      var n = lead(c.arg).name, r = room(n); RM = n;
      if (!r) return none('eye', 'No buyer room for ' + n + ' yet', 'A buyer room is a private page of homes picked for one buyer. Making it sends nothing.', M.btn('Make buyer room', { kind: 'primary', icon: 'plus', act: 'crm_makeroom' }));
      var units = unitsFor(n).slice(0, 3), priya = n === 'Priya Sharma';
      return card('Room link', '<p class="m-muted">Made ' + r.made + ', ' + (r.state === 'Active' ? 'works until ' + r.until + ' (30 days)' : r.state === 'Expired' ? 'ran out after 30 days' : 'turned off by you') + '.</p><p><b>' + link(r) + '</b></p><p class="m-muted">No sign-in is needed. Anyone with the link can see these homes, never your phone list or theirs.</p>' +
          M.btns(r.state === 'Active' ? [M.btn('Copy', { icon: 'copy', act: 'crm_copyroom', arg: n }), M.btn('Preview', { icon: 'eye', sheet: 'crm_preview', arg: n }), M.btn('Revoke link', { kind: 'danger', act: 'crm_revoke' }), M.btn('Preview expired', { kind: 'ghost', act: 'crm_expire' })] : [M.btn('Make a new link', { icon: 'refresh', act: 'crm_newlink' })]), { tag: M.tag(r.state, r.state === 'Active' ? 'green' : r.state === 'Expired' ? 'amber' : 'red') }) +
        M.head('Activity') + (priya ? M.kpis([['Views', 3, 'today'], ['Liked', 1, 'A-1204'], ['Not for me', 1, 'Lake Vista'], ['Visits booked', 0, 'from the room']]) +
          M.list([M.row({ icon: 'star', tone: 'green', title: 'Liked A-1204', sub: 'Today, 9:52 am' }), M.row({ icon: 'x', title: 'Not for me: Lake Vista 1-1204', sub: 'Today, 9:53 am' }), M.row({ icon: 'help', tone: 'amber', title: '“Is covered parking included?”', sub: 'Today, 9:55 am' + (r.answer ? ', answered' : ', waiting for an answer') })]) +
          card('Your answer', r.answer ? '<p class="crm-quote">' + esc(r.answer) + '</p>' : '<div class="field"><label class="sr" for="crm-answer">Your answer</label><textarea class="textarea input" id="crm-answer" rows="3" style="height:auto" placeholder="Type the answer"></textarea></div>' + M.btns([M.btn('Send answer', { icon: 'send', act: 'crm_answer' }), M.btn('Draft from company facts', { kind: 'ghost', icon: 'star', act: 'crm_drafta' })]))
          : card('', empty(n === 'Meera Rao' ? 'Opened yesterday at 7:58 pm. Meera booked a visit from the room.' : 'Not opened yet.'))) +
        M.head('Homes in this room', ['Add a unit', { sheet: 'crm_addunit', arg: n }]) + (units.length ? M.list(units.map(function (u) { return M.row({ icon: 'building', title: u.id, sub: u.bhk + ', ' + money(u.price), menu: 'crm_unit', arg: n + '|' + u.id, end: ico('dots') }); })) : card('', empty('No homes yet.'))) +
        M.list(swRow('Show prices to buyers', 'This setting applies to this room only.', r.prices, 'crm_prices'));
    },
    footer: function (c) { var n = lead(c.arg).name, r = room(n); return r && r.state === 'Active' ? M.btn('Send to ' + first(n), { kind: 'primary', icon: 'whatsapp', sheet: 'crm_share', arg: n + '|room' }) : ''; }
  });
  M.act('crm_makeroom', function () { ROOMS[RM] = { token: '5Hn3-' + RM.length + 'qt4', made: '13 December', until: '12 January 2027', state: 'Active', prices: true, answer: null }; addFeed(RM, 'eye', '', 'Buyer room made'); redraw('Buyer room made. Send the link when you are ready.'); });
  M.act('crm_copyroom', function (el) { var r = room(el.dataset.arg); if (r.state !== 'Active') return M.toast('This link is ' + r.state.toLowerCase() + '. Make a new link first.'); try { navigator.clipboard.writeText('https://' + link(r)).catch(function () {}); } catch (e) { } M.toast('Link copied.'); });
  M.act('crm_revoke', function () { var n = RM; ask('Revoke this link?', n + ' can no longer open the room. You can make a new link later.', 'Revoke link', function () { room(n).state = 'Revoked'; }, 'Link revoked.'); });
  M.act('crm_expire', function () { room(RM).state = 'Expired'; redraw('This is what an expired link shows.'); });
  M.act('crm_newlink', function () { var r = room(RM); r.token = '9Vt2-' + (Math.floor(Math.random() * 9000) + 1000); r.state = 'Active'; r.made = '13 December'; r.until = '12 January 2027'; redraw('New link made. The old one no longer works.'); });
  M.act('crm_answer', function () { var t = document.getElementById('crm-answer'), v = t ? t.value.trim() : ''; if (!v) return M.toast('Type the answer first.'); room(RM).answer = v; addFeed(RM, 'help', 'green', 'Question answered in the buyer room', 'Just now, by Ravi Kumar', v); redraw('Answer added to the room.'); });
  M.act('crm_drafta', function () { var t = document.getElementById('crm-answer'); if (t) t.value = 'Yes, one covered parking place is included with every 3 BHK home.'; M.toast('Draft ready. Check it before you send.'); });
  M.act('crm_prices', function (el) { room(RM).prices = el.checked; redraw(el.checked ? 'Buyers can see prices.' : 'Prices are hidden from buyers.'); });
  M.sheet('crm_preview', function (n) {
    var r = room(n);
    if (r.state !== 'Active') return { title: 'What the buyer sees', body: '<div class="m-hero">' + M.tile('lock') + '<h2>This link no longer works</h2><p class="m-muted">Ask the person who sent it for a new one.</p></div>' };
    return { title: 'What the buyer sees', body: M.banner('Preview: this is what the buyer sees.', '', 'eye') + '<h2>Hello ' + esc(first(n)) + ', here are the homes we picked for you</h2><p class="m-muted">From Ravi Kumar at Sunrise Developers.</p>' + unitsFor(n).slice(0, 3).map(function (u) {
      return card('', '<div class="m-photo">' + ico('grid') + '<span class="m-muted">Floor plan</span></div><div class="crm-line"><span class="m-grow"><b>' + esc(u.id.replace('Skyline ', '')) + '</b></span>' + M.tag('Available', 'green') + '</div><p class="m-muted">' + u.project + (u.floor ? ', floor ' + u.floor : '') + ', ' + u.facing.toLowerCase() + ' facing, ' + u.loc + '.</p>' + M.facts([['Size', u.area.toLocaleString('en-IN') + ' sq ft'], ['Price', r.prices ? money(u.price) : 'Ask us']]) + M.btns([M.btn('Ask for a visit', { toast: 'The buyer would pick a day and time. You get a notification.' })]), { kind: 'x crm-card' });
    }).join('') };
  });

  /* ================= lead rules ================= */
  var LR = { tab: 'assign', mode: 'Rules in order', cb: true, cbh: '2 hours', esc: 'Team leader', quiet: true, test: null, intent: false, urgent: true, over: true, done: false, tv: { p: 'Skyline Towers', s: '99acres', b: '105', l: 'Telugu' } };
  var rules = [{ field: 'Project', value: 'Lake Vista', to: 'Sneha N.', on: true, count: 44 }, { field: 'Source', value: 'Broker', to: 'Sanjay Rao', on: true, count: 64 }, { field: 'Budget', min: 200, to: ME, on: false, count: 9 }];
  var pool = PEOPLE.slice();
  var team = [{ name: 'Ravi Kumar', langs: 'English, Hindi, Telugu', days: 'Mon, Tue, Wed, Thu, Fri, Sat', from: '9:30 am', to: '6:30 pm', away: false, open: 38 }, { name: 'Sneha N.', langs: 'English, Kannada', days: 'Mon, Tue, Wed, Thu, Fri, Sat', from: '10:00 am', to: '7:00 pm', away: false, open: 71 }, { name: 'Sanjay Rao', langs: 'Hindi, Telugu, Urdu', days: 'Tue, Wed, Thu, Fri, Sat, Sun', from: '10:00 am', to: '7:00 pm', away: false, open: 29 }, { name: 'Priya M.', langs: 'English, Tamil', days: 'Mon, Tue, Wed, Thu, Fri', from: '9:30 am', to: '6:00 pm', away: true, open: 16 }];
  var SCORING = [['Replied within one hour', 15, 1], ['Budget fits an available unit', 20, 1], ['Booked a site visit', 25, 1], ['Opened the brochure or cost sheet', 10, 1], ['Loan is pre-approved', 15, 1], ['No reply for 7 days', 20, -1], ['Missed a booked visit', 15, -1]];
  var ALERTS = [['New lead not answered', 'After 15 minutes', ['After 15 minutes', 'After 30 minutes', 'After 1 hour'], 'Owner and manager', true], ['Buyer has not replied', 'After 3 days', ['After 3 days', 'After 5 days', 'After 7 days'], 'Owner only', true], ['Follow-up is overdue', '1 hour late', ['1 hour late', 'Same day, 6 pm', 'Next morning'], 'Owner and manager', true], ['New hot lead', 'Score reaches 70', ['Score reaches 70', 'Score reaches 80'], 'Owner and manager', true], ['Hold on a unit ends soon', '2 hours before', ['2 hours before', '4 hours before'], 'Owner only', true]];
  var LANGS = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Gujarati', 'Bengali', 'Punjabi', 'Odia', 'Urdu', 'Assamese'];
  var SOURCES = ['99acres', 'MagicBricks', 'Meta ads', 'WhatsApp', 'Instagram', 'Walk-in', 'Broker', 'Call', 'Website'];
  function ruleName(r) { var w = r.field === 'Budget' ? (r.min && r.max ? 'Budget ' + money(r.min) + ' to ' + money(r.max) : r.min ? 'Budget above ' + money(r.min) : 'Budget up to ' + money(r.max)) : r.field === 'Language' ? r.value + ' speakers' : r.value + (r.field === 'Source' ? ' leads by source' : r.field === 'Locality' ? ' locality' : ' leads'); return w + ' go to ' + r.to; }
  function nextInPool() { return pool.filter(function (n) { return team.some(function (m) { return m.name === n && !m.away; }); })[0] || pool[0] || ME; }
  M.screen('leadrules', {
    group: 'Sell', title: 'Lead rules', sub: 'Who gets a new lead, scoring and alerts', tab: 'leads', ws: ['leadrules'],
    actions: [{ icon: 'globe', label: 'Lead sources', go: 'sources' }],
    body: function () {
      var out = seg('crm_lrtab', [['assign', 'Assignment'], ['score', 'Scoring'], ['alerts', 'Alerts'], ['team', 'Team hours'], ['ai', 'AI help']], LR.tab, 'Rule types');
      if (LR.tab === 'assign') {
        out += M.head('How new leads are given out') + chips('crm_lrmode', ['Manual', 'Round-robin', 'Rules in order'], LR.mode);
        if (LR.mode === 'Manual') out += M.banner('New leads wait as Not assigned. A manager gives each one by hand from the lead list.');
        if (LR.mode === 'Rules in order') out += '<p class="m-muted">Rules run from top to bottom. The first one that fits decides. If none fits, the team takes turns.</p>' + (rules.length ? M.list(rules.map(function (r, i) { return M.row({ lead: '<span class="m-tile">' + (i + 1) + '</span>', title: ruleName(r), sub: 'By ' + r.field.toLowerCase() + '. ' + r.count + ' leads this month.', tags: M.tag(r.on ? 'On' : 'Off', r.on ? 'green' : ''), menu: 'crm_rule', arg: i, end: ico('dots') }); })) : card('', empty('No rules yet.'))) + M.btn('Add rule', { block: true, icon: 'plus', sheet: 'crm_ruleform', arg: -1 });
        if (LR.mode !== 'Manual') out += M.head('Who takes turns') + M.list(PEOPLE.map(function (p) { return swRow(p, team.filter(function (m) { return m.name === p; })[0].away ? 'Away' : '', pool.indexOf(p) >= 0, 'crm_pool', p); })) + '<p class="m-muted">People who are away are skipped. Next in line: ' + nextInPool() + '.</p>';
        out += M.head('Call-back and escalation') + M.list([swRow('Require a call-back on every new lead', '', LR.cb, 'crm_cb'), M.row({ icon: 'clock', title: 'First call-back within ' + LR.cbh, sub: 'Overdue items go to: ' + LR.esc.toLowerCase(), sheet: 'crm_callback', end: ico('chevron-right') })]) +
          card('Test a rule', '<p class="m-muted">Try a pretend lead. Nothing is created.</p>' + (LR.test ? M.banner(LR.test, 'green', 'check') : '') + M.btns([M.btn('Test rule', { icon: 'bolt', sheet: 'crm_testrule' })])) +
          M.btn('Save changes', { kind: 'primary', block: true, toast: 'Rules saved.' });
      }
      if (LR.tab === 'score') out += '<p class="m-muted">A score runs from 0 to 100. 70 and above is hot, 40 to 69 is warm, below 40 is cold. Scoring works with AI off: it only counts the facts below.</p><div class="m-list">' + SCORING.map(function (s, i) { return '<div class="m-row"><span class="m-grow"><b>' + s[0] + '</b><span class="m-tags">' + M.tag((s[2] > 0 ? 'Adds ' : 'Removes ') + s[1], s[2] > 0 ? 'green' : 'red') + '</span></span>' + mini('minus', 'One less for ' + s[0], { act: 'crm_points', arg: i + '|-1' }) + mini('plus', 'One more for ' + s[0], { act: 'crm_points', arg: i + '|1' }) + '</div>'; }).join('') + '</div><p class="m-muted">Example: Priya Sharma scores 86. She replied fast, her budget fits, the brochure was opened and her loan is pre-approved.</p>';
      if (LR.tab === 'alerts') out += '<p class="m-muted">Alerts go to the notification bell. Choose who else is told.</p>' + M.list(ALERTS.map(function (a, i) { return M.row({ icon: 'bell', title: a[0], sub: a[1] + '. ' + a[3], tags: M.tag(a[4] ? 'On' : 'Off', a[4] ? 'green' : ''), sheet: 'crm_alert', arg: i, end: ico('chevron-right') }); })) + M.list(swRow('Quiet hours', 'Do not send alerts between 9 pm and 8 am', LR.quiet, 'crm_quiet'));
      if (LR.tab === 'team') out += '<p class="m-muted">Rules use this to choose who can take a lead. If nobody is available, the lead still gets an owner and is marked “Nobody available”.</p>' + M.list(team.map(function (m, i) { return M.row({ av: m.name, title: m.name, sub: m.days + ', ' + m.from + ' to ' + m.to + '. ' + m.langs, tags: M.tag(m.open + ' open leads', 'line') + (m.away ? M.tag('Away', 'amber') : ''), sheet: 'crm_hours', arg: i, end: ico('chevron-right') }); }));
      if (LR.tab === 'ai') out += '<p class="m-muted">AI suggests. Your rules and your people decide.</p>' + M.list([swRow('Add an intent score from what the buyer writes', '', LR.intent, 'crm_intent'), swRow('Move urgent messages to the front', '', LR.urgent, 'crm_urgent')]) +
        (LR.intent ? M.ai('Priya Sharma: intent high (82 of 100)', 'She asked about the offer end date and parking, and opened the cost sheet twice. The points score stays 86.') : '') +
        (LR.urgent ? M.ai('Neha Kapoor moved to the front', '“I decide this evening between you and one more project.”', [M.btn('Open lead', { go: 'lead/Neha%20Kapoor' })]) : '') +
        M.ai('Suggested agent for Amit Mehta', LR.done ? 'Assigned to Ravi Kumar.' : 'Ravi Kumar. Why: speaks Hindi, has 38 open leads, and closed 3 buyers in Kondapur.', LR.done ? null : [M.btn('Assign to Ravi', { icon: 'users', act: 'crm_useagent' })]) +
        (LR.over ? M.ai('Sneha N. looks overloaded', '71 open leads and 4 overdue tasks.', [M.btn('Skip for new leads today', { act: 'crm_rest' }), M.btn('Dismiss', { kind: 'ghost', act: 'crm_nover' })]) : '');
      return out;
    },
    mount: function (box) { var s = box.querySelector('.m-seg [aria-selected="true"]'); if (s) s.parentNode.scrollLeft = s.offsetLeft - s.parentNode.offsetLeft - 80; }
  });
  M.act('crm_lrtab', function (el) { LR.tab = el.dataset.arg; M.paint(); });
  M.act('crm_lrmode', function (el) { LR.mode = el.dataset.arg; LR.test = null; redraw('Saved.'); });
  M.act('crm_pool', function (el) { var p = el.dataset.arg; if (el.checked) pool.push(p); else if (pool.length > 1) pool.splice(pool.indexOf(p), 1); else M.toast('Keep at least one person in the pool.'); LR.test = null; M.paint(); });
  M.act('crm_cb', function (el) { LR.cb = el.checked; redraw(el.checked ? 'Call-back rule is on.' : 'Call-back rule is off.'); });
  M.act('crm_points', function (el) { var a = el.dataset.arg.split('|'), s = SCORING[+a[0]]; s[1] = Math.max(0, Math.min(100, s[1] + +a[1])); M.paint(); });
  M.act('crm_quiet', function (el) { LR.quiet = el.checked; redraw(el.checked ? 'Quiet hours are on.' : 'Quiet hours are off.'); });
  M.act('crm_intent', function (el) { LR.intent = el.checked; M.paint(); });
  M.act('crm_urgent', function (el) { LR.urgent = el.checked; M.paint(); });
  M.act('crm_useagent', function () { LR.done = true; lead('Amit Mehta').owner = ME; addFeed('Amit Mehta', 'users', '', 'Given to Ravi Kumar', 'Just now, suggestion accepted'); redraw('Amit Mehta is with Ravi Kumar.'); });
  M.act('crm_rest', function () { var k = pool.indexOf('Sneha N.'); if (k >= 0 && pool.length > 1) pool.splice(k, 1); LR.over = false; redraw('Sneha N. gets no new round-robin leads today.'); });
  M.act('crm_nover', function () { LR.over = false; M.paint(); });
  M.menu('crm_rule', function (i) {
    var r = rules[+i];
    var swap = function (by) { var j = +i + by; if (j < 0 || j >= rules.length) return M.toast('This rule cannot move further.'); rules.splice(+i, 1); rules.splice(j, 0, r); redraw('Order changed.'); };
    return { title: 'Rule ' + (+i + 1), items: [{ icon: 'check', label: r.on ? 'Turn off' : 'Turn on', run: function () { r.on = !r.on; redraw(r.on ? 'Rule is on.' : 'Rule is off.'); } }, { icon: 'edit', label: 'Edit rule', sheet: 'crm_ruleform', arg: i }, { icon: 'chevron-left', label: 'Move up', run: function () { swap(-1); } }, { icon: 'chevron-right', label: 'Move down', run: function () { swap(1); } }, { icon: 'trash', label: 'Delete rule', danger: true, run: function () { ask('Delete this rule?', ruleName(r) + '. Leads already given stay where they are.', 'Delete rule', function () { rules.splice(rules.indexOf(r), 1); }, 'Rule deleted.'); } }] };
  });
  M.sheet('crm_ruleform', function (i) {
    var r = +i < 0 ? { field: 'Project', value: 'Green Meadows', to: 'Priya M.', on: true, count: 0 } : rules[+i];
    return form(+i < 0 ? 'Add a rule' : 'Edit rule ' + (+i + 1), +i < 0 ? 'Add rule' : 'Save rule', M.field('When the lead’s', { type: 'select', value: r.field, options: ['Project', 'Source', 'Budget', 'Locality', 'Language'] }) + M.field('Is', { type: 'select', value: r.value || '', options: PROJECTS.concat(SOURCES, ['Gachibowli', 'Kondapur', 'Narsingi', 'Tellapur', 'Miyapur'], LANGS), help: 'Not used for a budget rule.' }) + M.field('Budget from, in ₹ lakh', { type: 'number', value: r.min ? String(r.min) : '' }) + M.field('Budget up to, in ₹ lakh', { type: 'number', value: r.max ? String(r.max) : '' }) + M.field('Give it to', { type: 'select', value: r.to, options: PEOPLE.concat('Take turns in a team') }), function (v) {
      var f = v['When the lead’s'], min = +v['Budget from, in ₹ lakh'] || 0, max = +v['Budget up to, in ₹ lakh'] || 0;
      if (f === 'Budget' && !min && !max) return 'Enter at least one budget figure. Nothing was saved.';
      if (f === 'Budget' && min && max && min > max) return 'The lower figure is above the upper one. Swap them.';
      if (f !== 'Budget' && !v.Is) return 'Choose what it is. Nothing was saved.';
      var next = { field: f, value: f === 'Budget' ? '' : v.Is, min: f === 'Budget' ? min : 0, max: f === 'Budget' ? max : 0, to: v['Give it to'], on: r.on, count: r.count };
      if (+i < 0) rules.unshift(next); else rules[+i] = next;
      return +i < 0 ? 'Rule added at the top of the list.' : 'Rule saved.';
    });
  });
  M.sheet('crm_callback', function () { return form('Call-back and escalation', 'Save', M.field('First call-back within', { type: 'select', value: LR.cbh, options: ['1 hour', '2 hours', '4 hours', '24 hours'] }) + M.field('Send overdue items to', { type: 'select', value: LR.esc, options: ['Team leader', 'Owner and manager', 'Owner only'] }), function (v) { LR.cbh = v['First call-back within']; LR.esc = v['Send overdue items to']; return 'Saved.'; }); });
  M.sheet('crm_testrule', function () {
    var t = LR.tv;
    return form('Test a rule', 'Test rule', M.field('Project', { type: 'select', value: t.p, options: PROJECTS }) + M.field('Source', { type: 'select', value: t.s, options: SOURCES }) + M.field('Budget in ₹ lakh', { type: 'number', value: t.b }) + M.field('Language', { type: 'select', value: t.l, options: LANGS }), function (v) {
      LR.tv = { p: v.Project, s: v.Source, b: v['Budget in ₹ lakh'], l: v.Language };
      var fit = -1; if (LR.mode === 'Rules in order') rules.forEach(function (r, i) { if (fit >= 0 || !r.on) return; var b = +LR.tv.b; if (r.field === 'Project' ? v.Project === r.value : r.field === 'Source' ? v.Source === r.value : r.field === 'Language' ? v.Language === r.value : r.field === 'Budget' ? b && (!r.min || b >= r.min) && (!r.max || b <= r.max) : false) fit = i; });
      if (LR.mode === 'Manual') LR.test = 'Stays unassigned. Manual: a manager gives each lead by hand.';
      else if (fit >= 0) LR.test = 'Goes to ' + (rules[fit].to === 'Take turns in a team' ? nextInPool() : rules[fit].to) + '. Rule ' + (fit + 1) + ': ' + ruleName(rules[fit]) + '.';
      else LR.test = 'Goes to ' + nextInPool() + '. ' + (LR.mode === 'Rules in order' ? 'No rule fits, so the team takes turns.' : 'Round-robin.');
      return 'Tested.';
    });
  });
  M.sheet('crm_alert', function (i) { var a = ALERTS[+i]; return form(a[0], 'Save', M.field('When', { type: 'select', value: a[1], options: a[2] }) + M.field('Who is told', { type: 'select', value: a[3], options: ['Owner only', 'Owner and manager', 'Whole team'] }) + M.field('Alert', { type: 'select', value: a[4] ? 'On' : 'Off', options: ['On', 'Off'] }), function (v) { a[1] = v.When; a[3] = v['Who is told']; a[4] = v.Alert === 'On'; return 'Saved.'; }); });
  M.sheet('crm_hours', function (i) {
    var m = team[+i];
    return form('Availability of ' + m.name, 'Save', M.field('Languages spoken', { type: 'multi', value: m.langs, options: LANGS }) + M.field('Work days', { type: 'multi', value: m.days, options: WD }) + M.field('Starts', { type: 'select', value: m.from, options: HOURS }) + M.field('Ends', { type: 'select', value: m.to, options: HOURS }) + M.field('Away', { type: 'select', value: m.away ? 'Yes' : 'No', options: ['Yes', 'No'] }), function (v) {
      var langs = v['Languages spoken'], days = v['Work days'];
      if (!langs || langs === 'Choose one') return 'Tick at least one language. Nothing was saved.';
      if (!days || days === 'Choose one') return 'Tick at least one work day, or switch Away on.';
      m.langs = langs; m.days = days; m.from = v.Starts; m.to = v.Ends; m.away = v.Away === 'Yes'; return 'Saved.';
    });
  });

  /* ================= sources ================= */
  var CHANS = ['Property portal', 'Paid ads', 'Social', 'Messaging', 'Walk-in', 'Broker', 'Phone', 'Website', 'Other'];
  var sources = [['99acres', 'Property portal', 140], ['MagicBricks', 'Property portal', 74], ['Meta ads', 'Paid ads', 99], ['WhatsApp', 'Messaging', 58], ['Walk-in', 'Walk-in', 41], ['Broker', 'Broker', 18], ['Instagram', 'Social', 12], ['Call', 'Phone', 9], ['Website', 'Website', 6], ['Property expo', 'Other', 0]].map(function (s) { return { name: s[0], chan: s[1], leads: s[2], on: true }; });
  M.screen('sources', {
    group: 'Sell', title: 'Lead sources', sub: 'Where your leads come from', tab: 'leads', ws: ['sources'],
    body: function () {
      return M.search('Search sources') + '<div class="m-list">' + sources.map(function (s, i) { return M.row({ lead: M.tile(s.name === 'WhatsApp' ? 'whatsapp' : s.name === 'Walk-in' ? 'walk' : s.name === 'Call' ? 'phone' : s.name === 'Broker' ? 'briefcase' : 'globe', s.on ? '' : 'amber'), title: s.name, sub: s.chan, tags: M.tag(s.on ? 'Active' : 'Deactivated', s.on ? 'green' : ''), end: '<b>' + s.leads + '</b>this month', menu: 'crm_source', arg: i }); }).join('') + '</div><p class="m-muted">A deactivated source stays on old leads and reports. It cannot be picked for new leads.</p>';
    },
    fab: { label: 'Add source', sheet: 'crm_sourceform', arg: -1 },
    empty: ['No sources yet', 'Add where your enquiries come from.', 'Add source', { sheet: 'crm_sourceform', arg: -1 }]
  });
  M.menu('crm_source', function (i) {
    var s = sources[+i];
    return { title: s.name, items: [{ icon: 'globe', label: 'Change channel', sub: s.chan, sheet: 'crm_channel', arg: i }, { icon: 'edit', label: 'Rename', sheet: 'crm_sourceform', arg: i }, { icon: 'copy', label: 'Merge', sheet: 'crm_srcmerge', arg: i }, { icon: s.on ? 'lock' : 'check', label: s.on ? 'Deactivate' : 'Activate', run: function () { s.on = !s.on; redraw(s.name + (s.on ? ' is active.' : ' is deactivated.')); } }] };
  });
  M.sheet('crm_channel', function (i) { var s = sources[+i]; return form('Channel of ' + s.name, 'Save channel', M.field('Channel', { type: 'select', value: s.chan, options: CHANS }), function (v) { s.chan = v.Channel; return 'Channel saved.'; }); });
  M.sheet('crm_sourceform', function (i) {
    var s = +i >= 0 ? sources[+i] : null;
    return form(s ? 'Rename ' + s.name : 'Add a source', s ? 'Save name' : 'Add source', M.field('Source name', { req: true, value: s ? s.name : '', placeholder: 'Hoarding on ORR' }) + (s ? '' : M.field('Channel', { type: 'select', value: 'Other', options: CHANS })), function (v) {
      var n = v['Source name']; if (sources.some(function (q) { return q !== s && q.name.toLowerCase() === n.toLowerCase(); })) return 'A source has this name. Choose another, or merge them.';
      if (s) { D.leads.forEach(function (l) { if (l.source === s.name) l.source = n; }); s.name = n; return 'Source renamed on its leads too.'; }
      sources.push({ name: n, chan: v.Channel, leads: 0, on: true }); return 'Source added.';
    });
  });
  M.sheet('crm_srcmerge', function (i) {
    var s = sources[+i];
    return form('Merge ' + s.name + ' into another', 'Merge sources', M.field('Keep this source', { type: 'select', req: true, options: sources.filter(function (q) { return q !== s; }).map(function (q) { return q.name; }) }) + '<p class="m-muted">' + s.leads + ' leads move to it. ' + esc(s.name) + ' is removed from the list.</p>', function (v) {
      var t = sources.filter(function (q) { return q.name === v['Keep this source']; })[0]; t.leads += s.leads; D.leads.forEach(function (l) { if (l.source === s.name) l.source = t.name; }); sources.splice(sources.indexOf(s), 1); return 'Merged into ' + t.name + '.';
    });
  });

  /* ================= recycle bin and held leads ================= */
  var recycle = [['Lead', 'Test enquiry', 'Sneha N.', '12 December', 29], ['Contact', 'Old broker entry', 'Ravi Kumar', '1 December', 18], ['Note', 'Duplicate call note on Arjun Reddy', 'Sanjay Rao', '20 November', 7]];
  var RC = { keep: '30 days' };
  M.screen('recycle', {
    group: 'Sell', title: 'Recycle bin', tab: 'leads', ws: ['recycle'],
    sub: function () { return recycle.length + (recycle.length === 1 ? ' deleted record' : ' deleted records'); },
    body: function () {
      return M.list(M.row({ icon: 'clock', title: 'Keep deleted records for ' + RC.keep, sub: 'After that they go for good', sheet: 'crm_keep', end: ico('chevron-down') })) +
        (recycle.length ? recycle.map(function (r, i) { return card('', '<div class="crm-line">' + M.tile(r[0] === 'Lead' ? 'users' : r[0] === 'Contact' ? 'user' : r[0] === 'File' ? 'file' : 'edit') + '<span class="m-grow"><b>' + esc(r[1]) + '</b><span class="m-muted">' + r[0] + ', deleted by ' + esc(r[2]) + ', ' + r[3] + '</span></span></div><div class="crm-tags">' + M.tag('Gone for good in ' + r[4] + ' days', r[4] < 10 ? 'amber' : 'line') + '</div>' + M.btns([M.btn('Restore', { icon: 'refresh', act: 'crm_restore', arg: i }), M.btn('Delete for good', { kind: 'danger', act: 'crm_purge', arg: i })]), { kind: 'x crm-card' }); }).join('') : none('trash', 'The recycle bin is empty', 'Deleted records stay here for ' + RC.keep + '.'));
    },
    empty: ['The recycle bin is empty', 'Deleted records stay here for a while, then go for good.', 'Back to leads', { go: 'leads' }]
  });
  M.sheet('crm_keep', function () { return form('Keep deleted records', 'Save', M.field('Keep for', { type: 'select', value: RC.keep, options: ['30 days', '60 days', '90 days'] }), function (v) { RC.keep = v['Keep for']; return 'Saved.'; }); });
  M.act('crm_restore', function (el) { var r = recycle.splice(+el.dataset.arg, 1)[0]; if (r[5]) r[5](); redraw(r[1] + ' restored.'); });
  M.act('crm_purge', function (el) { var r = recycle[+el.dataset.arg]; ask('Delete ' + r[1] + ' for good?', 'This cannot be undone.', 'Delete for good', function () { recycle.splice(recycle.indexOf(r), 1); }, 'Deleted for good.'); });

  var held = [['Deepak Rao', '+91 98480 12345', 'Same phone as Priya Sharma, an open lead', 'MagicBricks', 'Today, 8:05 am'], ['No name given', '+91 90000 00000', 'The phone number looks made up', 'Website', 'Today, 2:14 am'], ['Sunita Verma', '+91 91230 44556', 'No rule fits and nobody is working', 'Meta ads', 'Yesterday, 11:52 pm']];
  M.screen('held', {
    group: 'Sell', title: 'Held leads', sub: 'New leads that wait for a person', tab: 'leads', ws: ['held'],
    body: function () {
      return '<p class="m-muted">These enquiries are saved but not given to anyone yet. Release one to send it through your lead rules, or give it to a person.</p>' + (held.length ? held.map(function (h, i) {
        return card('', '<div class="crm-line">' + M.av(h[0]) + '<span class="m-grow"><b>' + esc(h[0]) + '</b><span class="m-muted">' + h[1] + '</span></span></div><div class="crm-tags">' + M.src(h[3]) + '<span class="m-muted">' + h[4] + '</span></div>' + M.banner(h[2], 'amber', 'clock') + M.btns([M.btn('Release', { icon: 'check', act: 'crm_release', arg: i }), M.btn('Assign', { sheet: 'crm_heldassign', arg: i }), M.btn('Delete', { kind: 'danger', act: 'crm_drop', arg: i })]), { kind: 'x crm-card' });
      }).join('') : none('check', 'Nothing is held', 'New leads go straight through your rules.'));
    },
    empty: ['Nothing is held', 'New leads go straight through your rules.', 'Lead rules', { go: 'leadrules' }]
  });
  M.act('crm_release', function (el) { var h = held.splice(+el.dataset.arg, 1)[0]; redraw(h[0] + ' released. ' + nextInPool() + ' gets it by your lead rules.'); });
  M.sheet('crm_heldassign', function (i) { var h = held[+i]; return form('Give ' + h[0] + ' to', 'Assign', M.field('Team member', { type: 'select', value: ME, options: PEOPLE }), function (v) { held.splice(held.indexOf(h), 1); return h[0] + ' is with ' + v['Team member'] + '.'; }); });
  M.act('crm_drop', function (el) { var h = held[+el.dataset.arg]; ask('Delete ' + h[0] + '?', 'It goes to the recycle bin for 30 days.', 'Delete lead', function () { var k = held.indexOf(h); held.splice(k, 1); recycle.unshift(['Lead', h[0], ME, 'Just now', 30, function () { held.splice(k, 0, h); }]); }, 'Deleted.'); });
})();
