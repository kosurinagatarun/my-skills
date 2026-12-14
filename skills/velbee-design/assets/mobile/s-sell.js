/* Today and Leads: the first screens, and the pattern for the other screen files. */
(function () {
  var D = M.data;
  var enc = encodeURIComponent;
  M.screen('today', {
    group: 'Start', title: 'Today', sub: D.today, kind: 'tab', tab: 'today', ws: ['dashboard'],
    actions: [{ icon: 'search', label: 'Search', go: 'search' }, { icon: 'bell', label: 'Notifications', go: 'notifications', badge: 3 }],
    body: function () {
      return '<h2>Good morning, Ravi</h2>' +
        M.kpis([['Bookings this month', '₹5.1 Cr', '4 units', { go: 'bookings' }], ['My leads', '118', '31 new in the workspace', { go: 'leads' }], ['Visits today', '3', 'Next: Neha, 11:00 am', { go: 'calendar' }], ['Overdue tasks', '8', '3 sent to team leader', { go: 'tasks' }]]) +
        M.quick([{ icon: 'plus', label: 'Add lead', sheet: 'newlead' }, { icon: 'qr', label: 'Check in', go: 'qrcheckin' }, { icon: 'mic', label: 'Speak update', go: 'speak' }, { icon: 'camera', label: 'Scan card', go: 'scan' }]) +
        M.head('Due now', ['All tasks', { go: 'tasks' }]) +
        M.list(D.tasks.slice(0, 3).map(function (t) { return M.row({ icon: t.tag === 'Overdue' ? 'alert' : 'clock', tone: t.tag === 'Overdue' ? 'red' : 'lime', title: t.title, sub: t.sub + ', ' + t.when, go: 'lead/' + enc(t.lead) }); })) +
        M.card('Plan for today', '<p class="m-muted">3 visits and 3 follow-ups. Start with Priya, who asked for a call.</p>' + M.btns([M.btn('Get directions plan', { icon: 'navigate', go: 'todayplan' }), M.btn('Open dashboard', { icon: 'chart', go: 'dashboard' })]));
    }
  });
  M.screen('leads', {
    group: 'Sell', title: 'Leads', sub: '412 leads', kind: 'tab', tab: 'leads', ws: ['leads'],
    actions: [{ icon: 'filter', label: 'Filter leads', sheet: 'leadfilter' }, { icon: 'dots', label: 'More lead actions', menu: 'leadsmenu' }],
    body: function () {
      return M.search('Search name or phone') + M.chips(['All', 'Hot', 'Warm', 'Cold', 'Mine']) +
        M.list(D.leads.map(function (l) {
          return M.row({ av: l.name, title: l.name, sub: l.about + ', ' + l.last, tags: M.tag(l.stage) + M.tag(l.heat), filter: l.heat + (l.owner === D.me.name ? '|Mine' : ''), go: 'lead/' + enc(l.name) });
        }));
    },
    fab: { label: 'Add lead', sheet: 'newlead' },
    empty: ['No leads yet', 'Add your first lead, or connect a source so enquiries come in by themselves.', 'Add lead', { sheet: 'newlead' }]
  });
  M.sheet('newlead', function () {
    return {
      title: 'New lead', ok: 'Add lead', done: 'Lead added',
      body: M.form(M.field('Name', { req: true }) + M.field('Phone', { type: 'tel', req: true, placeholder: '+91' }) +
        M.field('Project', { type: 'select', options: D.projects.map(function (p) { return p.name; }) }) +
        M.field('Source', { type: 'select', options: ['Walk-in', 'Call', 'Website', 'WhatsApp', 'Broker', '99acres'] }) +
        M.field('Owner', { type: 'select', value: D.me.name, options: D.team }) + M.field('Note', { type: 'area' }))
    };
  });
  M.sheet('leadfilter', function () {
    return {
      title: 'Filter leads', ok: 'Show leads', cancel: 'Clear', done: 'Filter applied',
      body: M.form(M.field('Stage', { type: 'multi', options: D.stages }) + M.field('Project', { type: 'multi', options: D.projects.map(function (p) { return p.name; }) }) +
        M.field('Source', { type: 'multi', options: ['99acres', 'Meta ads', 'MagicBricks', 'WhatsApp', 'Walk-in'] }) + M.field('Owner', { type: 'select', options: D.team }) + M.field('Added after', { type: 'date' }))
    };
  });
  M.menu('leadsmenu', function () {
    return { title: 'Leads', items: [{ icon: 'users', label: 'Contacts', go: 'contacts' }, { icon: 'building', label: 'Organisations', go: 'orgs' }, { icon: 'upload', label: 'Import leads', go: 'import' }, { icon: 'copy', label: 'Duplicates', go: 'duplicates' }, { icon: 'clock', label: 'Held leads', go: 'held' }, { icon: 'trash', label: 'Recycle bin', go: 'recycle' }, { icon: 'globe', label: 'Lead sources', go: 'sources' }, { icon: 'bolt', label: 'Lead rules', go: 'leadrules' }] };
  });
})();
