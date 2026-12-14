/* Parts: every component, pop-up and state in one place, for the developer and for review. */
(function () {
  var D = M.data;
  var T = function (o) { return M.tag(o); };

  M.screen('parts', {
    group: 'Parts', title: 'Components', sub: 'Every part used in the app', ws: [],
    body: function () {
      return M.tabs([
        ['Buttons', M.card('Buttons', M.btns([M.btn('Primary', { kind: 'primary', toast: 'One burgundy button on a screen.' }), M.btn('Outline', { toast: 'Everything else is outline.' })]) + M.btns([M.btn('Urgent', { kind: 'lime', toast: 'Lime is for live, urgent things.' }), M.btn('Delete', { kind: 'danger', confirm: 'Delete this record?|You can restore it for 30 days.|Delete|Record deleted' })])) +
          M.card('Quick actions', M.quick([{ icon: 'phone', label: 'Call', toast: 'Calling is ready to connect' }, { icon: 'whatsapp', label: 'WhatsApp', toast: 'WhatsApp is ready to connect' }, { icon: 'calendar', label: 'Visit', toast: 'Book a visit' }, { icon: 'clip', label: 'Attach', toast: 'Attach a file' }])) +
          M.card('Stages and statuses', '<div class="m-tags">' + D.stages.map(T).join('') + T('Hot') + T('Warm') + T('Cold') + T('Available') + T('On hold') + T('Ready to connect') + '</div>') +
          M.card('Sources', '<div class="m-tags">' + ['WhatsApp', 'Instagram', 'Meta ads', '99acres', 'MagicBricks', 'Housing', 'Walk-in', 'Website'].map(M.src).join('') + '</div>')],
        ['Lists', M.search('Search rows') + M.chips(['All', 'Hot', 'Warm']) + M.list(D.leads.slice(0, 3).map(function (l) { return M.row({ av: l.name, title: l.name, sub: l.about, tags: T(l.stage), filter: l.heat, toast: 'Opens ' + l.name }); })) +
          M.kpis([['Bookings', '₹5.1 Cr', '4 units'], ['Leads', '412', '31 new'], ['Visits done', '96', ''], ['Overdue', '8', 'tasks']]) +
          M.card('Facts', M.facts([['Budget', '₹95 L to ₹1.1 Cr'], ['Project', 'Skyline Towers'], ['Owner', D.me.name]])) +
          M.card('Timeline', M.time([['calendar', 'Visit booked', 'Today, 9:58 am'], ['whatsapp', 'WhatsApp received', 'Today, 9:52 am']])) +
          M.card('Chat', M.bubbles([['Is covered parking included?', '9:55 am'], ['Yes, one covered bay per flat.', '9:57 am', true]]))],
        ['Charts', M.card('Bookings by month', M.bars(D.months[1], D.months[0], 'Bookings by month, July to December, in crore rupees')) +
          M.card('Progress', '<p class="m-muted">58 of 192 units available</p>' + M.progress(70, 'Skyline Towers, 70 percent sold')) +
          M.card('Unit grid', '<div class="m-units">' + [['1401', 'hold'], ['1402', 'booked'], ['1403', 'booked'], ['1406', ''], ['1407', 'sold'], ['1408', '']].map(function (u) { return '<button type="button" class="m-unit' + (u[1] ? ' m-unit--' + u[1] : '') + '" data-toast="Unit ' + u[0] + '">' + u[0] + '</button>'; }).join('') + '</div>')],
        ['Forms', M.card('Fields', M.form(M.field('Name', { req: true, placeholder: 'Buyer name' }) + M.field('Phone', { type: 'tel', placeholder: '+91' }) + M.field('Project', { type: 'select', options: D.projects.map(function (p) { return p.name; }) }) + M.field('Source', { type: 'multi', options: ['99acres', 'Meta ads', 'Walk-in'] }) + M.field('Visit date', { type: 'date' }) + M.field('Visit time', { type: 'time' }) + M.field('Note', { type: 'area' }))) +
          M.list([M.toggle('Remind me', 'One hour before', true), M.toggle('Send to buyer', 'On WhatsApp, once connected', false)]) +
          M.card('Ticks and choices', M.check('Keep me signed in', true) + M.check('Morning', true, 'radio', 'when') + M.check('Evening', false, 'radio', 'when'))],
        ['Messages', M.banner('New leads are assigned to you by round-robin.') + M.banner('A payment is due on 27 December.', 'amber', 'clock') + M.banner('WhatsApp is ready to connect.', 'amber', 'alert') +
          M.ai('Suggested reply, not sent', 'Yes, the flats come with one covered parking bay.', [M.btn('Use reply', { toast: 'Reply added to the message box. It is not sent yet.' })]) +
          M.card('Empty and done', M.hero('users', 'No leads yet', 'Add your first lead, or connect a source.', 'brand'))]
      ]);
    }
  });

  M.sheet('kit_sheet', function () { return { title: 'Bottom sheet', ok: 'Save', done: 'Saved', body: M.form(M.field('Name', { req: true }) + M.field('Project', { type: 'select', options: D.projects.map(function (p) { return p.name; }) })) }; });
  M.menu('kit_menu', function () { return { title: 'Action menu', items: [{ icon: 'edit', label: 'Edit', toast: 'Edit' }, { icon: 'users', label: 'Assign', toast: 'Assign' }, { icon: 'trash', label: 'Delete', danger: true, confirm: 'Delete this lead?|You can restore it for 30 days.|Delete lead|Lead deleted' }] }; });

  /* every registered pop-up that can open on its own, listed by its title */
  var AREA = { start: 'Account and phone', crm: 'Leads and visits', stock: 'Property, partners and reports', talk: 'Inbox, calls and AI', mng: 'Team and settings' };
  var usable = function (map) {
    return Object.keys(map).map(function (id) {
      if (id.indexOf('kit_') === 0) return null;
      try {
        var s = map[id](undefined);
        if (!s || !s.title || /undefined|NaN|\[object/.test(JSON.stringify(s)) || /(^\s|\s$|\b(for|to|from|of|with)$|[:,]$)/i.test(s.title)) return null;
        return [id, String(s.title), AREA[id.split('_')[0]] || 'Sales'];
      } catch (e) { return null; }
    }).filter(Boolean);
  };
  var rows = function (list, kind) {
    return M.list(list.map(function (p) { var o = { title: p[1], sub: p[2], icon: kind === 'sheet' ? 'file' : 'menu' }; o[kind] = p[0]; return M.row(o); }));
  };

  M.screen('popups', {
    group: 'Parts', title: 'Pop-ups and drawer', sub: 'Sheets, menus, boxes and pickers', ws: [],
    body: function () {
      var sheets = usable(M.sheets), menus = usable(M.menus);
      return M.card('The kinds', M.btns([M.btn('Bottom sheet', { sheet: 'kit_sheet' }), M.btn('Action menu', { menu: 'kit_menu' })]) +
          M.btns([M.btn('Yes or no box', { confirm: 'Cancel this visit?|The buyer is told once WhatsApp is connected.|Cancel visit|Visit cancelled' }), M.btn('Short message', { toast: 'Lead saved' })]) +
          '<div class="m-btns"><button type="button" class="btn" data-drawer>Side drawer</button></div>') +
        M.head('Forms and details, ' + sheets.length) + M.search('Search pop-ups') + rows(sheets, 'sheet') +
        M.head('Action menus, ' + menus.length) + rows(menus, 'menu');
    }
  });
})();
