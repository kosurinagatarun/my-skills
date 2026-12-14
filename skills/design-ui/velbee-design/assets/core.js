/* VelBEE prototype: what every page shares. The AI switch, the role preview, and the empty, loading and
   "could not load" states. Sample data only. Loads before the other page scripts. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function emit(name) { d.dispatchEvent(new CustomEvent(name)); }

  /* ---------- AI ----------
     ai.js calls set() whenever AI settings change. Pages either mark AI parts with data-ai="feature"
     (hidden for you when off), or ask ai('feature') while drawing and redraw on the "vb:ai" event. */
  var master = d.createElement('input');
  master.type = 'checkbox'; master.id = 'd-ai-master'; master.checked = true; master.hidden = true;
  d.body.appendChild(master);
  var why = '', modes = {}, sheet = d.createElement('style');
  d.head.appendChild(sheet);
  function ai(feature) { return !why && (!feature || (modes[feature] !== 'off' && !roleDenies(feature))); }
  function setAI(o) {
    if ('why' in o) why = o.why || '';
    if (o.modes) Object.keys(o.modes).forEach(function (k) { modes[k] = o.modes[k]; });
    master.checked = !why;
    html.classList.toggle('ai-off', !!why);
    sheet.textContent = Object.keys(modes).filter(function (k) { return modes[k] === 'off'; })
      .map(function (k) { return '[data-ai~="' + k + '"]{display:none!important}'; }).join('');
    notes();
    emit('vb:ai');
  }
  /* a short line on each page that would normally show AI */
  function notes() {
    $$('.vb-ainote').forEach(function (n) { n.remove(); });
    if (!why) return;
    $$('.view').forEach(function (v) {
      if (v.hidden || v.id === 'v-aisettings' || !$('[data-ai]', v)) return;
      var at = $('.subtabs', v) || $('.app-bar', v);
      if (!at) return;
      at.insertAdjacentHTML('afterend', '<div class="alert alert--amber vb-ainote" role="status"><div><b>AI is off.</b> ' + why.replace(/</g, '&lt;') +
        ' Everything else keeps working. <a class="link" href="#aisettings">Open AI settings</a></div></div>');
    });
  }

  /* ---------- roles ----------
     data-perm="delete" hides a control from roles that lack it. Pages in BLOCKED open "No access". */
  /* the same names as the Roles page */
  var ROLES = { admin: 'Workspace admin', leader: 'Team leader', agent: 'Agent' };
  var LACKS = {
    admin: [],
    leader: ['delete', 'import', 'settings', 'billing', 'stock'],
    agent: ['delete', 'import', 'export', 'assign', 'approve', 'settings', 'billing', 'stock', 'value', 'team']
  };
  var SETTINGS = 'setup people team teams roles modules connectors connector forms domain plan billing audit fields privacy events webhooks'.split(' ');
  var BLOCKED = {
    admin: [],
    leader: SETTINGS.filter(function (p) { return p !== 'team' && p !== 'teams' && p !== 'people'; }).concat(['aisettings']),
    agent: SETTINGS.concat(['partners', 'partner', 'claims', 'partnerset', 'reports', 'repsource', 'repteam', 'repproject', 'campaigns', 'saved', 'repask',
      'automations', 'rule', 'runs', 'aisettings', 'ailog', 'agents', 'agent', 'knowledge', 'salescontrol', 'leadrules', 'stages', 'recycle', 'builder'])
  };
  var role = 'admin', roleSheet = d.createElement('style'), asked = '';
  d.head.appendChild(roleSheet);
  function can(perm) { return LACKS[role].indexOf(perm) < 0; }
  function allowed(page) { return BLOCKED[role].indexOf(page) < 0; }
  function setRole(r) {
    role = ROLES[r] ? r : 'admin';
    html.className = html.className.replace(/\brole-\w+/g, '').trim() + ' role-' + role;
    roleSheet.textContent = role === 'admin' ? '' : BLOCKED[role].map(function (p) { return 'a[href="#' + p + '"],[data-go="' + p + '"],#v-more li:has(a[href="#' + p + '"])'; })
      .concat(LACKS[role].map(function (p) { return '[data-perm~="' + p + '"]'; }))
      .join(',') + '{display:none!important}';
    roleAiSheet();
    emit('vb:role');
    emit('vb:ai');
    guard();
    headings();
  }

  /* ---------- what AI each role may use ----------
     settings.js sends the ticks from the Roles page once they are saved. A tick covers these features. */
  var AI_COVERS = { reply: ['suggest'], summary: ['summary', 'callsum', 'mood'], draft: ['polish', 'missed', 'template', 'broadcast'], ask: ['ask', 'audience'], calls: ['aicall'] };
  var roleTicks = { admin: { reply: 1, summary: 1, draft: 1, ask: 1, calls: 1 }, leader: { reply: 1, summary: 1, draft: 1, ask: 1 }, agent: { reply: 1, summary: 1, draft: 1 } };
  /* controls that carry no data-ai mark of their own */
  var AI_PARTS = {
    reply: ['#v-inbox .draft'],
    ask: ['.card:has([data-act="ask"])', '[data-act="askai"]', 'a[href="#repask"]'],
    calls: ['#camp-new', '#agent-new', '#camp-root [data-act="pause"]', '#v-voice .switch', '#v-voiceagent [data-act="toggle"]', '[data-act="testcall"]', '#v-voiceagent [data-act="start"]']
  };
  var aiSheet = d.createElement('style');
  d.head.appendChild(aiSheet);
  function roleDenies(feature) {
    return Object.keys(AI_COVERS).some(function (k) { return !roleTicks[role][k] && AI_COVERS[k].indexOf(feature) > -1; });
  }
  function roleAiSheet() {
    var sel = [];
    Object.keys(AI_COVERS).forEach(function (k) {
      if (roleTicks[role][k]) return;
      sel = sel.concat(AI_COVERS[k].map(function (f) { return '[data-ai~="' + f + '"]'; }), AI_PARTS[k] || []);
    });
    aiSheet.textContent = sel.length ? sel.join(',') + '{display:none!important}' : '';
    html.classList.toggle('vb-noaicalls', !roleTicks[role].calls);
  }
  function setRoleAI(key, ticks) {
    if (!roleTicks[key]) return;
    roleTicks[key] = Object.assign({}, ticks);
    if (key === role) { roleAiSheet(); emit('vb:role'); emit('vb:ai'); }
  }

  /* ---------- modules the company has turned off ----------
     Their pages show the "turned off" screen, and every link, tab and All areas entry to them goes. */
  var MODULE_PAGES = {
    inbox: ['inbox', 'templates', 'template', 'replies', 'sequences', 'sequence', 'chatbots', 'chatbot', 'inboxsettings', 'repmessages', 'channels', 'webchat'],
    marketing: ['campaigns', 'broadcasts', 'broadcast', 'broadcastresult'],
    visits: ['visits', 'visitlist', 'checkin', 'visitsettings', 'calsync'],
    estate: ['inventory', 'unitlist', 'unit', 'parking', 'projects', 'project', 'bookings', 'booking', 'listingsync', 'newbooking', 'costsheet', 'quotation', 'receipt', 'pricelist', 'documents', 'builder'],
    analytics: ['reports', 'repsource', 'repteam', 'repproject', 'saved', 'repask'],
    automation: ['automations', 'rule', 'runs'],
    chat: ['chat', 'chatset'],
    expenses: ['expenses'],
    hr: ['hr', 'employee', 'orgchart', 'leave'],
    support: ['support', 'ticket'],
    aichat: ['agents', 'agent', 'knowledge'],
    aicalls: ['voice', 'voiceagent', 'callcampaigns', 'repvoice', 'callrules'],
    calls: ['calls', 'call', 'numbers', 'phoneline', 'repcalls', 'voice', 'voiceagent', 'callcampaigns', 'repvoice', 'callrules'],
    store: ['store', 'order'],
    domain: ['domain'],
    webhooks: ['webhooks']
  };
  var MODULE_PARTS = { store: ['[data-act="payorder"]'], estate: ['#v-builder'] };
  var modOff = {}, modSheet = d.createElement('style');
  d.head.appendChild(modSheet);
  function offModule(page) {
    return Object.keys(modOff).filter(function (id) { return (MODULE_PAGES[id] || []).indexOf(page) > -1; })[0];
  }
  function setModule(id, name, on) {
    if (on) delete modOff[id]; else modOff[id] = name;
    var sel = [];
    Object.keys(modOff).forEach(function (m) {
      (MODULE_PAGES[m] || []).forEach(function (p) {
        sel.push('a[href="#' + p + '"]:not(#v-modules a)', '[data-go="' + p + '"]', '#v-more li:has(a[href="#' + p + '"])');
      });
      sel = sel.concat(MODULE_PARTS[m] || []);
    });
    modSheet.textContent = sel.length ? sel.join(',') + '{display:none!important}' : '';
    headings();
    guard();
  }

  /* a side menu heading with nothing under it is hidden */
  function headings() {
    $$('#shell .rail--side .rail-grp').forEach(function (g) {
      if (g.parentNode.classList.contains('crm-broker')) return;
      var n = g.nextElementSibling, any = false;
      while (n && !n.classList.contains('rail-grp') && !n.classList.contains('end')) {
        if (n.tagName === 'A' && getComputedStyle(n).display !== 'none') any = true;
        n = n.nextElementSibling;
      }
      g.classList.toggle('vb-emptygrp', !any);
    });
  }

  /* ---------- the subscription, as the workspace shows it ----------
     settings.js sends the status picked on Plan and usage. Active shows nothing. */
  var SUB = {
    Trial: ['', 'Free trial, 9 days left.', 'Choose a plan to keep working after it ends.', 'Choose a plan', 'plan'],
    'Past due': ['amber', 'Payment due.', 'The last payment did not go through. You have 7 days before the workspace becomes read-only.', 'Pay now', 'billing'],
    'Read-only': ['red', 'This workspace is read-only.', 'You can see and export. Adding, editing, deleting and sending are stopped until the bill is paid.', 'Pay now', 'billing'],
    Expired: ['red', 'The subscription has ended.', 'Your data is kept. You can see and export. Changes and messages are stopped until a plan is chosen.', 'Choose a plan', 'plan']
  };
  var subState = 'Active';
  function locked() { return subState === 'Read-only' || subState === 'Expired'; }
  function subBanner() {
    var main = $('#shell .app-main'), old = $('#vb-subbar');
    if (old) old.remove();
    var c = SUB[subState], page = location.hash.slice(1);
    if (!main || !c || page === 'plan') return;
    var bar = d.createElement('div');
    bar.id = 'vb-subbar';
    bar.className = 'alert vb-subbar' + (c[0] ? ' alert--' + c[0] : '');
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-' + (c[0] ? 'alert' : 'info') + '"/></svg><div><b>' + c[1] + '</b> ' + c[2] + (can('billing') ? '' : ' Ask Ravi Kumar, your admin.') + '</div>' +
      (can('billing') ? '<a class="btn" href="#' + c[4] + '">' + c[3] + '</a>' : '');
    var at = $('#callbar', main) || $('.shellbar', main);
    at.parentNode.insertBefore(bar, at.nextSibling);
  }
  function setSub(state) {
    if (state === subState) return;
    subState = state;
    html.classList.toggle('vb-locked', locked());
    subBanner();
  }
  /* read-only and expired: nothing is added, changed, deleted or sent. Looking and exporting still work.
     Plan, billing and help stay open, so the bill can always be paid. */
  var ADDS = /^(add|new|import|invite|create|upload|book|hold|record)\b/i;
  var WRITES = /^(add|new|import|invite|create|upload|book|hold|record|edit|save|delete|remove|send|resend|reply|merge|rename|deactivate|activate|disconnect|connect|revoke|expire|approve|reject|assign|reassign|give|move|change|update|apply|confirm|mark|restore|recover|pause|resume|end|start|stop|make|publish|schedule|reschedule|check in|check out|release|extend|register|raise|ask|decline|accept|withdraw|block|unblock|set|turn|clear|reset|enable|disable|log|keep|submit|post|launch|claim|archive|convert|snooze|reopen|resolve|solve|refund|cancel\s+\S+|share|email|react|reactivate|fix|sync|counter|decide|flag|labels|answer|retry|replay|undo|unpublish|top up|queue|switch on|duplicate|use this|not spam|finish|skip|dismiss|not a duplicate|allow|enrol|apply|buy|order|request|follow up|complete|done)\b/i;
  var LOOKS = /^((clear|reset) (all )?(filters?|search|selection)|apply filters?|set up\b|mark .*read|start the tour|show\b|keep editing)/i;
  var DOES = /^(react|stage|setstage|move|assign|toggle|owner|del|delete|remove|save|send|edit|hold|approve|reject|merge|release|extend|pause|resume)([-_]|$)/i;
  var VIEWS = '.toolbar, .app-bar, .card-head, .table-foot, .e-gridbar, .filters, .shellbar, .vb-states, .pub-demo, th, td.sel';
  var OPEN_PAGES = ['plan', 'billing', 'help', 'velbeehelp', 'modules'];
  var dragFrom = null;
  function message() {
    var msg = (subState === 'Expired' ? 'The subscription has ended. Choose a plan' : 'This workspace is read-only. Pay the bill') + ' to make changes or send messages. Nothing was changed.';
    if (window.vbUI) window.vbUI.say(msg);
  }
  function stop(e) { e.preventDefault(); e.stopImmediatePropagation(); message(); }
  /* is this a place where the lock applies */
  function held(el) {
    if (!locked() || !el || !el.closest) return false;
    var shell = $('#shell');
    if (!shell || !shell.getClientRects().length || OPEN_PAGES.indexOf(location.hash.slice(1)) >= 0) return false;
    return !!el.closest('#shell, dialog');
  }
  function guardAdd(e) {
    var el = e.target;
    if (!held(el)) return;
    if (e.type !== 'click') { if (el.closest('#v-import') || el.type === 'file') stop(e); return; }
    /* a tick box or switch in a page saves at once. Ones that only choose or filter are left alone. */
    if (el.matches('input[type="checkbox"], input[type="radio"]')) {
      if (!el.closest('dialog') && (el.closest('.switch') || !el.closest(VIEWS)) && !/^(pick|sel|row|r\d)/.test(el.name || '')) stop(e);
      return;
    }
    var dd = el.closest('.dd-btn');
    if (dd) { if (!dd.closest('dialog') && !dd.closest(VIEWS) && !dd.closest('[data-look]')) stop(e); return; }
    var t = el.closest('button, a, [role="button"]');
    if (!t || t.hasAttribute('data-close') || t.getAttribute('role') === 'tab' || t.closest('.subtabs, .rail, .vb-states, .seg')) return;
    var label = (t.getAttribute('aria-label') || t.textContent).trim();
    /* a filter chip only looks; a chip that takes something away does not */
    if (t.classList.contains('chip') && !/^(remove|delete)\b/i.test(label)) return;
    /* a link to another page only takes you there. A link with no page behind it acts like a button. */
    var link = t.tagName === 'A' && /^#./.test(t.getAttribute('href') || '');
    if (LOOKS.test(label)) return;
    if (/^try again/i.test(label) && !t.closest('.state')) return stop(e);
    if ((link ? ADDS : WRITES).test(label) || (!link && DOES.test(t.dataset.act || '')) || /^#(import|newbooking)$/.test(t.getAttribute('href') || '') || el.closest('#v-import .app-main, #v-import [data-act], #v-newbooking [data-act]')) stop(e);
  }
  window.addEventListener('click', guardAdd, true);
  window.addEventListener('change', guardAdd, true);
  window.addEventListener('drop', guardAdd, true);
  window.addEventListener('submit', function (e) {
    var by = e.submitter ? e.submitter.textContent.trim() : '';
    if (held(e.target) && !/^(search|filter|export|download|print|copy|show)/i.test(by)) stop(e);
  }, true);
  /* Enter sends a message or saves a line, so it is stopped too */
  window.addEventListener('keydown', function (e) {
    var el = e.target;
    if (e.key === 'Enter' && !e.shiftKey && held(el) && el.matches('textarea, input') && el.type !== 'search') stop(e);
  }, true);
  /* cards on a board or calendar cannot be dragged. A plain click still opens them. */
  window.addEventListener('pointerdown', function (e) {
    dragFrom = null;
    if (held(e.target) && e.target.closest('.board .deal, [draggable="true"]')) { dragFrom = [e.clientX, e.clientY]; e.stopImmediatePropagation(); }
  }, true);
  window.addEventListener('pointerup', function (e) {
    if (dragFrom && Math.abs(e.clientX - dragFrom[0]) + Math.abs(e.clientY - dragFrom[1]) > 8) message();
    dragFrom = null;
  }, true);
  window.addEventListener('dragstart', function (e) { if (held(e.target.nodeType === 1 ? e.target : e.target.parentNode)) stop(e); }, true);

  function guard() {
    var page = location.hash.slice(1), box = $('#v-noaccess');
    if (!page || !box) return;
    if (allowed(page)) { if (page !== 'noaccess') asked = ''; moduleGuard(); return; }
    asked = page;
    var p = $('.empty p, .state p, p:not(.muted)', box);
    if (p) p.textContent = 'Your role, ' + ROLES[role] + ', does not include this page. Ask Ravi Kumar, your admin, if you need it.';
    location.replace('#noaccess');
  }
  function moduleGuard() {
    var id = offModule(location.hash.slice(1)), name = $('#off-name');
    if (!id) return;
    if (name) name.textContent = modOff[id];
    location.replace('#moduleoff');
  }
  d.addEventListener('change', function (e) { if (e.target.id === 'vb-role') setRole(e.target.value); });

  /* ---------- empty, loading, could not load ---------- */
  var STATES = {
    leads: ['No leads yet', 'Add your first lead, or bring in a spreadsheet.', 'Add lead', '#leads'],
    contacts: ['No contacts yet', 'A contact is made when you add a lead. You can also import them.', 'Import leads', '#import'],
    orgs: ['No organisations yet', 'Add a company that buys, sells or works with you.', 'Add organisation', '#orgs'],
    pipeline: ['No deals yet', 'A lead becomes a deal when you move it into a stage.', 'Open leads', '#leads'],
    deals: ['No deals yet', 'A lead becomes a deal when you move it into a stage.', 'Open leads', '#leads'],
    tasks: ['No tasks', 'Tasks you add, or that rules create, show here.', 'Open leads', '#leads'],
    calendar: ['Nothing planned', 'Visits, follow-ups and tasks show here.', 'Book a visit', '#visits'],
    visitlist: ['No visits yet', 'Book a site visit from a lead.', 'Book a visit', '#visits'],
    inventory: ['No units yet', 'Add a project, then add or import its units.', 'Add a project', '#projects'],
    unitlist: ['No units yet', 'Add a project, then add or import its units.', 'Add a project', '#projects'],
    projects: ['No projects yet', 'Add your first project.', 'Add a project', '#projects'],
    bookings: ['No bookings yet', 'A booking is made from a unit that a buyer takes.', 'See units', '#inventory'],
    documents: ['No documents yet', 'Upload a brochure, floor plan or price sheet.', 'Upload', '#documents'],
    partners: ['No channel partners yet', 'Invite the brokers who bring you buyers.', 'Invite a partner', '#partners'],
    network: ['No connections yet', 'Connect with a builder or a broker to share stock.', 'Find a company', '#network'],
    brokerbuilders: ['No builders yet', 'Ask a builder for access to their projects.', 'Find a builder', '#brokerconnect'],
    brokerlistings: ['No listings yet', 'Add a resale or rental home.', 'Add listing', '#brokerlistings'],
    brokerconnect: ['No builders to show', 'Builders who share projects show here.', 'My builders', '#brokerbuilders'],
    calls: ['No calls yet', 'Connect a phone line to start logging calls.', 'Connect a line', '#phoneline'],
    voice: ['No AI voice agents yet', 'Create an agent to answer or make calls.', 'New agent', '#voice'],
    broadcasts: ['No broadcasts yet', 'Send an approved template to buyers who agreed to hear from you.', 'New broadcast', '#broadcasts'],
    sequences: ['No sequences yet', 'A sequence sends follow-ups on set days.', 'New sequence', '#sequences'],
    chatbots: ['No chatbots yet', 'A chatbot asks the first questions and hands over to a person.', 'New chatbot', '#chatbots'],
    templates: ['No templates yet', 'Write a template and send it for approval.', 'New template', '#templates'],
    automations: ['No rules yet', 'A rule does routine work for you.', 'New rule', '#automations'],
    agents: ['No AI chat agents yet', 'Create an agent that answers from your own facts.', 'New agent', '#agents'],
    reports: ['No numbers yet', 'Reports fill in as leads, visits and bookings are added.', 'Open leads', '#leads'],
    campaigns: ['No campaigns yet', 'Add a campaign and what you spend on it.', 'Add campaign', '#campaigns'],
    hr: ['No employees yet', 'Add the people who work with you.', 'Add employee', '#hr'],
    leave: ['No leave requests', 'Requests from your team show here.', 'Request leave', '#leave'],
    expenses: ['No claims yet', 'Travel, site and marketing claims show here.', 'Add expense', '#expenses'],
    support: ['No tickets', 'Requests from your buyers show here.', 'New ticket', '#support'],
    notifications: ['You are all caught up', 'New alerts show here.', 'Open dashboard', '#dashboard'],
    store: ['No products yet', 'Add something small to sell from the chat.', 'Add product', '#store'],
    'adm-tenants': ['No companies yet', 'Companies show here when they sign up.', 'Open approvals', '#adm-queues'],
    'adm-overview': ['Nothing to show yet', 'Figures show once companies start using VelBEE.', 'Open companies', '#adm-tenants'],
    'adm-users': ['No users', 'They show here as soon as there are any.', 'Go to overview', '#adm-overview'],
    'adm-billing': ['No billing records', 'They show here as soon as there are any.', 'Go to overview', '#adm-overview'],
    'adm-queues': ['No requests waiting', 'They show here as soon as there are any.', 'Go to overview', '#adm-overview'],
    'adm-plans': ['No plans', 'They show here as soon as there are any.', 'Go to overview', '#adm-overview'],
    'adm-website': ['No website pages', 'They show here as soon as there are any.', 'Go to overview', '#adm-overview'],
    'adm-media': ['No pictures', 'They show here as soon as there are any.', 'Go to overview', '#adm-overview'],
    'adm-approvals': ['No approvals waiting', 'They show here as soon as there are any.', 'Go to overview', '#adm-overview'],
    'adm-requests': ['No requests', 'They show here as soon as there are any.', 'Go to overview', '#adm-overview'],
    'adm-usage': ['No usage yet', 'They show here as soon as there are any.', 'Go to overview', '#adm-overview'],
    'con-people': ['No people', 'They show here as soon as there are any.', 'Go to overview', '#con-overview'],
    'con-domains': ['No domains', 'They show here as soon as there are any.', 'Go to overview', '#con-overview'],
    'con-support': ['No support requests', 'They show here as soon as there are any.', 'Go to overview', '#con-overview'],
    'con-access-log': ['No entries yet', 'They show here as soon as there are any.', 'Go to overview', '#con-overview'],
    'con-billing': ['No invoices yet', 'They show here as soon as there are any.', 'Go to overview', '#con-overview'],
    'con-workspaces': ['No workspaces yet', 'Create the first workspace for your company.', 'New workspace', '#con-workspaces']
  };
  /* every other list and record page: name|title|what to do next|button|where */
  ('dashboard|Nothing to show yet|Numbers fill in as leads, visits and bookings are added.|Open leads|leads\nbuilder|No projects yet|Add a project to see its units and sales here.|Add a project|projects\nbroker|Nothing shared with you yet|Connect with a builder to see their stock here.|Find a builder|brokerconnect\nstart|No steps to show|Setup steps show here for a new workspace.|Open dashboard|dashboard\nnotices|No notices|Notices from your admin show here.|Open dashboard|dashboard\nlead|This lead is not here|It may have been merged or deleted. Check the lead list or the recycle bin.|Open leads|leads\ncontact|This contact is not here|It may have been merged or deleted. Check the contact list.|Open contacts|contacts\norg|This organisation is not here|It may have been deleted. Check the list.|Open organisations|orgs\nimport|No imports yet|Choose a spreadsheet to bring your leads in.|Start an import|import\nduplicates|No duplicates|New matches show here. Nothing to do now.|Open leads|leads\nmatching|No matches yet|Add a budget and home type to a lead to see matching units.|Open leads|leads\nleadrules|No rules yet|Add a rule to share new leads across your team.|Add a rule|leadrules\nbuyerroom|Nothing in this room yet|Add units from the lead page, then share the link.|Open leads|leads\nrecycle|The recycle bin is empty|Deleted records wait here before they are removed.|Open leads|leads\nheld|No held leads|Leads that need a check before they are saved show here.|Open leads|leads\nsources|No sources yet|Add a lead source to see where buyers come from.|Add a source|sources\nbriefing|Nothing to brief today|Tasks, visits and waiting replies show here each morning.|Open tasks|tasks\nsalescontrol|Nothing needs a look|Late follow-ups and stuck deals show here.|Open leads|leads\nbrokermatch|No matches yet|Add a buyer need to find homes that fit.|Add listing|brokerlistings\nbrokerbuyers|No buyers registered yet|Register a buyer with a builder to follow them here.|My builders|brokerbuilders\nbrokerreport|No results yet|Figures show after your first visit or booking.|My builders|brokerbuilders\ncheckin|No visits to check in|Visits booked for today show here.|Open visits|visits\ncalsync|No calendar connected|Connect a calendar to keep visits in step.|Connect a calendar|calsync\nvisitsettings|No visit settings yet|Set visit hours and reminders to start.|Open visits|visits\nstages|No stages yet|Add the stages your buyers move through.|Add a stage|stages\nunit|This unit is not here|It may have been removed. Check the unit list.|See units|inventory\nproject|This project is not here|It may have been removed. Check the project list.|See projects|projects\nbooking|This booking is not here|It may have been cancelled. Check the booking list.|See bookings|bookings\nparking|No parking slots yet|Add slots to a project to assign them to units.|See projects|projects\nlistingsync|No units on portals yet|Queue ready units to send them to a portal.|See units|inventory\ncostsheet|No cost sheet yet|Choose a unit and make its cost sheet.|See units|inventory\nquotation|No quotation yet|Choose a unit and make a quotation.|See units|inventory\nreceipt|No receipt yet|Record a payment on a booking to make a receipt.|See bookings|bookings\npricelist|No prices yet|Add a project, then set its price list.|See projects|projects\ninbox|No conversations yet|Connect WhatsApp to get buyer messages here.|Open connectors|connectors\nreplies|No quick replies yet|Save the answers you type often.|Add a quick reply|replies\ntemplate|This template is not here|It may have been deleted. Check the template list.|See templates|templates\nbroadcastresult|No results yet|Results show after a broadcast is sent.|See broadcasts|broadcasts\nsequence|This sequence is not here|It may have been deleted. Check the sequence list.|See sequences|sequences\nchatbot|This chatbot is not here|It may have been deleted. Check the chatbot list.|See chatbots|chatbots\nrepmessages|No messages to report yet|Numbers show after messages are sent or received.|Open inbox|inbox\nchannels|No channels yet|Connect a channel to get buyer messages in the inbox.|Open connectors|connectors\nwebchat|No chat widget yet|Set up website chat to capture leads from your site.|Open connectors|connectors\ninboxsettings|No inbox settings yet|Set business hours and auto-replies to start.|Open inbox|inbox\nrepcalls|No calls to report yet|Numbers show after calls are logged.|Call log|calls\nrepvoice|No AI calls yet|Results show after an AI voice agent makes calls.|AI voice agents|voice\ncallrules|No call rules yet|Set calling hours and consent before AI calls start.|AI voice agents|voice\ncall|This call is not here|It may have been deleted. Check the call log.|Call log|calls\nnumbers|No phone numbers yet|Connect a phone line, then add a number.|Connect a line|phoneline\nphoneline|No phone lines yet|Add your provider or SIP trunk to start.|Add a line|phoneline\ncallcampaigns|No call campaigns yet|Create an agent, then start a campaign.|AI voice agents|voice\nvoiceagent|This agent is not here|It may have been deleted. Check the agent list.|AI voice agents|voice\npartner|This partner is not here|It may have been removed. Check the partner list.|See partners|partners\nlistings|No shared listings yet|Connect with a company to share listings.|Open network|network\nrepsource|No source numbers yet|Numbers fill in as leads are added.|Open leads|leads\nrepteam|No team numbers yet|Numbers fill in as your team works leads.|Open leads|leads\nrepproject|No project numbers yet|Numbers fill in as visits and bookings are added.|Open leads|leads\nsaved|No saved reports yet|Open a report and choose Keep this report.|Open reports|reports\nrepask|Not enough data to answer yet|Add leads and bookings first.|Open leads|leads\nchat|No team chats yet|Start a chat with someone on your team.|New chat|chat\nemployee|This person is not here|They may have been removed. Check the people list.|Open people|hr\norgchart|No chart yet|Add people and their managers to see the chart.|Open people|hr\nticket|This ticket is not here|It may have been closed or removed. Check the ticket list.|See tickets|support\nvelbeehelp|No requests yet|Ask VelBEE and your requests show here.|Open help|help\norder|This order is not here|It may have been removed. Check the store.|Open store|store\nbroadcast|No template to send yet|Get a WhatsApp template approved first.|See templates|templates\nconnectors|No connectors to show|Your plan has none turned on. Ask your admin.|Open modules|modules\nforms|No forms yet|Make a form and add it to your website.|New form|forms\nsetup|No company details yet|Add your company name and address.|Add details|setup\nteam|No team members yet|Invite the people who work with you.|Invite people|team\nteams|No teams yet|Make a team for each project or area.|Add a team|teams\npeople|No people yet|Invite the people who work with you.|Invite people|team\nroles|No roles yet|Add a role, then tick what it can do.|Add a role|roles\nmodules|No modules to show|Ask VelBEE to check your plan.|Contact VelBEE|velbeehelp\ndomain|No domain yet|Add your own web address for forms and buyer pages.|Add a domain|domain\nplan|No plan yet|Choose a plan to see your limits and usage.|Choose a plan|plan\nbilling|No invoices yet|Invoices show after your first payment.|Open plan|plan\nnotify|No notification settings yet|Choose what new people are told about.|Open team|team\nprivacy|No consent records yet|Records show when buyers agree to be contacted.|Open leads|leads\naudit|No entries yet|Actions by your team show here.|Open dashboard|dashboard\nfields|No extra fields yet|Add a field to match how your team works.|Add a field|fields\nwebhooks|No endpoints yet|Add an address to tell your own systems about changes.|Add endpoint|webhooks\nevents|No events yet|Connect a form, portal or ad to see what comes in.|Open connectors|connectors\nrule|This rule is not here|It may have been deleted. Check the rule list.|See rules|automations\nruns|No runs yet|Runs show after a rule does its work.|See rules|automations\nknowledge|No facts yet|Upload a brochure or add a question and answer.|Add knowledge|knowledge\nailog|No AI activity yet|Suggestions and calls show here once AI is used.|AI settings|aisettings\nagent|This agent is not here|It may have been deleted. Check the agent list.|See agents|agents\npartnerset|No partner settings yet|Set how brokers register buyers.|See partners|partners\nclaims|No claims|Claims from partners show here.|See partners|partners\nregs|No registrations yet|Buyers registered by brokers show here.|Open network|network\nnetstock|No shared stock yet|Connect with a company to share units.|Open network|network\nchatset|No chat settings yet|Set who can message the whole team.|Open team chat|chat\ncon-modules|No modules to show|Ask VelBEE to check your plan.|Go to overview|con-overview\ncon-usage|No usage yet|Usage shows once workspaces are in use.|Go to overview|con-overview\ncon-overview|Nothing to show yet|Figures show once a workspace is in use.|New workspace|con-workspaces\ncon-security|No sign-in activity yet|It shows here once your people sign in.|Go to overview|con-overview\ncon-data|No exports yet|Request an export to get a copy of your data.|Request an export|con-data\ncon-privacy|No privacy requests|Requests from buyers show here.|Go to overview|con-overview\ncon-support-access|VelBEE has no access|Give read-only access when you ask for help.|Ask for support|con-support\ncon-integrations|No integrations yet|Connectors are set up inside each workspace.|See workspaces|con-workspaces\ncon-branding|No branding yet|Add your logo and colour.|Add branding|con-branding\ncon-notifications|No alerts yet|Alerts about billing and safety show here.|Go to overview|con-overview\nvisits|No visits yet|Book a site visit from a lead.|Book a visit|visits\naisettings|No AI settings yet|Choose what AI may do in this workspace.|Open dashboard|dashboard\nadm-tenant|This company is not here|Check the company list.|Open companies|adm-tenants\nadm-support|No support access open|Ask a company owner for read-only access.|Open companies|adm-tenants\nadm-health|No health data yet|Figures show once companies start using VelBEE.|Open companies|adm-tenants\nadm-modules|No modules yet|Add a module to offer it in plans.|Open plans|adm-plans\nadm-plan|This plan is not here|Check the plan list.|Open plans|adm-plans\nadm-tax|No tax details yet|Add the supplier details before any invoice.|Open billing|adm-billing\nadm-reports|No report data yet|Numbers show once companies sign up.|Open companies|adm-tenants\nadm-page|This website page is not here|Check the page list.|Open website pages|adm-website\nadm-shared|No shared text yet|Add header links and footer text.|Open website pages|adm-website\nadm-legal|No legal documents yet|Add a document and publish it.|Go to overview|adm-overview\nadm-sales|No sales leads yet|Demo requests from the website show here.|Open demo bookings|adm-demos\nadm-saleslead|This lead is not here|Check the sales pipeline.|Open sales pipeline|adm-sales\nadm-demos|No demo bookings yet|Bookings from the website show here.|Open sales pipeline|adm-sales\nadm-announce|No announcements yet|Write one to tell companies what is new.|Go to overview|adm-overview\nadm-email|No email templates yet|Add the emails VelBEE sends.|Go to overview|adm-overview\nadm-push|No push messages yet|Write one for mobile app users.|Go to overview|adm-overview\nadm-brand|No branding yet|Add the VelBEE logo and colours.|Go to overview|adm-overview\nadm-settings|No settings saved yet|Set up apps and providers to start.|Go to overview|adm-overview\nadm-security|No security records yet|Sign-ins and data requests show here.|Go to overview|adm-overview\nadm-ops|No jobs yet|Background jobs show here.|Go to overview|adm-overview\nadm-incidents|No incidents|Problems and fixes are listed here.|Go to overview|adm-overview\nadm-backups|No backups yet|Backups show here after the first run.|Go to overview|adm-overview\nadm-control|No switches yet|Switches to pause parts of VelBEE show here.|Go to overview|adm-overview\nadm-staff|No staff yet|Invite VelBEE staff.|Go to overview|adm-overview\nadm-audit|No entries yet|Staff actions show here.|Go to overview|adm-overview').split('\n').forEach(function (l) { var p = l.split('|'); if (!STATES[p[0]]) STATES[p[0]] = [p[1], p[2], p[3], '#' + p[4]]; });
  var NAMES = [['normal', 'Normal'], ['empty', 'Empty'], ['loading', 'Loading'], ['failed', 'Could not load']];
  function view(name) { return d.getElementById('v-' + name); }
  function show(name, state) {
    var v = view(name), c = STATES[name];
    if (!v || !c) return;
    /* settings pages keep their section menu: the state sits in the content column */
    var split = v.querySelector(':scope > .split > .subnav'), column = split ? split.parentNode.children[1] : null;
    var old = $('.vb-stateview', v); if (old) old.remove();
    v.classList.toggle('vb-held', state !== 'normal');
    $$('.vb-states button[data-state]', v).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.state === state); });
    if (state === 'normal') return;
    var box = state === 'loading'
      ? '<div class="card vb-stateview" aria-busy="true"><span class="visually-hidden">Loading</span>' + new Array(6).join('<div class="vb-skel"></div>') + '</div>'
      : state === 'empty'
        ? '<div class="card vb-stateview vb-stateview--mid"><h3>' + c[0] + '</h3><p class="muted">' + c[1] + '</p><a class="btn btn--primary" href="' + c[3] + '" data-state-go>' + c[2] + '</a></div>'
        : '<div class="card vb-stateview vb-stateview--mid" role="alert"><h3>This page did not load</h3><p class="muted">Check your connection and try again. Nothing was lost.</p><button type="button" class="btn btn--primary" data-state="retry">Try again</button></div>';
    var bar = $(':scope > .vb-states, .cx-main > .vb-states', v);
    if (column) column.insertAdjacentHTML('afterbegin', box);
    else if (bar) bar.insertAdjacentHTML('beforebegin', box);
    else v.insertAdjacentHTML('beforeend', box);
  }
  function addBar(name) {
    var v = view(name);
    if (!v || $(':scope > .vb-states, .cx-main > .vb-states', v)) return;
    v.insertAdjacentHTML('beforeend', '<div class="vb-states"><span>Prototype: show a state</span>' + NAMES.map(function (s) {
      return '<button type="button" class="chip" data-state="' + s[0] + '" aria-pressed="' + (s[0] === 'normal') + '">' + s[1] + '</button>';
    }).join('') + '</div>');
  }
  d.addEventListener('click', function (e) {
    var go = e.target.closest('[data-state-go]'), b = e.target.closest('button[data-state]');
    var v = e.target.closest('.view');
    if (!v) return;
    var name = v.id.slice(2);
    if (go) { show(name, 'normal'); return; }
    if (b && b.dataset.state === 'retry') { e.preventDefault(); e.stopPropagation(); show(name, 'loading'); setTimeout(function () { if (v.classList.contains('vb-held')) show(name, 'normal'); }, 700); return; }
    if (b) { e.preventDefault(); e.stopPropagation(); show(name, b.dataset.state); }
  }, true);

  function arrive() {
    guard();
    subBanner();
    setTimeout(function () {
      Object.keys(STATES).forEach(function (n) { var v = view(n); if (v && v.hidden && v.classList.contains('vb-held')) show(n, 'normal'); });
      var page = location.hash.slice(1) || 'dashboard';
      if (STATES[page]) addBar(page);
      notes();
      headings();
    }, 60);
  }
  window.addEventListener('hashchange', arrive);
  window.addEventListener('load', arrive);

  window.vbState = { ai: ai, why: function () { return why; }, set: setAI, mode: function (f) { return modes[f]; },
    role: function () { return role; }, roleName: function () { return ROLES[role]; }, can: can, allowed: allowed, setRole: setRole,
    setRoleAI: setRoleAI, setModule: setModule, setSub: setSub };
})();

/* Three separate links: Workspace, Console and Admin. A link to a screen that lives
   in another one opens that link in a new tab. */
(function () {
  var split = window.vbSplit; if (!split) return;
  var NAMES = { workspace: 'Workspace', console: 'Console', admin: 'Admin' };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1); if (!id || document.getElementById(id)) return;
    if (document.getElementById('v-' + id)) return;
    var part = /^con-/.test(id) ? 'console' : /^adm-/.test(id) ? 'admin' : 'workspace';
    if (part === split.part) return;
    var url = split.links[part];
    e.stopPropagation();
    if (url) { a.href = url + '#' + id; a.target = '_blank'; a.rel = 'noopener'; return; }
    e.preventDefault();
    if (window.vbUI) window.vbUI.say('This opens in the VelBEE ' + NAMES[part] + ' link.');
  }, true);
})();

/* Small real files made in the browser, no library: a text PDF and a stored (not compressed) zip. */
(function () {
  'use strict';
  var d = document;
  function save(name, data, type) {
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: type || 'application/octet-stream' })); a.download = name;
    a.addEventListener('click', function (e) { e.stopPropagation(); });
    d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  /* the built-in PDF font has no rupee sign or curly quotes */
  function plain(s) {
    return String(s == null ? '' : s).replace(/₹\s?/g, 'Rs ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—−·]/g, '-').replace(/…/g, '...').replace(/×/g, 'x')
      .replace(/\s+/g, ' ').replace(/[^\x20-\x7e]/g, '?').trim();
  }
  function wrap(s, max) {
    var out = [], line = '';
    plain(s).split(' ').forEach(function (w) {
      while (w.length > max) { if (line) { out.push(line); line = ''; } out.push(w.slice(0, max)); w = w.slice(max); }
      if (line && line.length + w.length + 1 > max) { out.push(line); line = w; } else line = line ? line + ' ' + w : w;
    });
    if (line) out.push(line);
    return out;
  }
  function pdfText(title, lines) {
    var body = [];
    (lines || []).forEach(function (l) { body.push.apply(body, wrap(l, 88)); });
    var pages = [], PER = 44;
    for (var i = 0; i < Math.max(1, body.length); i += PER) pages.push(body.slice(i, i + PER));
    function str(s) { return '(' + s.replace(/[\\()]/g, '\\$&') + ')'; }
    var objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'], kids = [];
    pages.forEach(function (rows, p) {
      var y = 790, s = '';
      if (!p) wrap(title, 52).forEach(function (t) { s += 'BT /F2 16 Tf 56 ' + y + ' Td ' + str(t) + ' Tj ET\n'; y -= 22; });
      y -= 8;
      rows.forEach(function (t) { s += 'BT /F1 11 Tf 56 ' + y + ' Td ' + str(t) + ' Tj ET\n'; y -= 16; });
      s += 'BT /F1 8 Tf 56 36 Td ' + str('Sample file from the VelBEE prototype. Page ' + (p + 1) + ' of ' + pages.length + '.') + ' Tj ET';
      var n = objs.length + 1;
      kids.push(n + ' 0 R');
      objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (n + 1) + ' 0 R >>');
      objs.push('<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream');
    });
    objs[1] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n', at = [];
    objs.forEach(function (o, k) { at.push(out.length); out += (k + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = out.length;
    return out + 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + at.map(function (n) { return ('000000000' + n).slice(-10) + ' 00000 n \n'; }).join('') +
      'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF\n';
  }
  var TABLE;
  function crc(b) {
    if (!TABLE) { TABLE = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; TABLE[n] = c >>> 0; } }
    var r = 0xffffffff;
    for (var i = 0; i < b.length; i++) r = TABLE[(r ^ b[i]) & 255] ^ (r >>> 8);
    return (r ^ 0xffffffff) >>> 0;
  }
  /* files: [{ name, data }] where data is text */
  function zipBytes(files) {
    var enc = new TextEncoder(), parts = [], dir = [], at = 0, dirSize = 0, date = ((2026 - 1980) << 9) | (12 << 5) | 13;
    function head(len, fill) { var v = new DataView(new ArrayBuffer(len)); fill(function (o, n) { v.setUint16(o, n, true); }, function (o, n) { v.setUint32(o, n, true); }); return new Uint8Array(v.buffer); }
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.data), sum = crc(data), where = at;
      var local = head(30, function (s, l) { l(0, 0x04034b50); s(4, 20); s(6, 0x800); s(12, date); l(14, sum); l(18, data.length); l(22, data.length); s(26, name.length); });
      var central = head(46, function (s, l) { l(0, 0x02014b50); s(4, 20); s(6, 20); s(8, 0x800); s(14, date); l(16, sum); l(20, data.length); l(24, data.length); s(28, name.length); l(42, where); });
      parts.push(local, name, data); dir.push(central, name);
      at += 30 + name.length + data.length; dirSize += 46 + name.length;
    });
    dir.push(head(22, function (s, l) { l(0, 0x06054b50); s(8, files.length); s(10, files.length); l(12, dirSize); l(16, at); }));
    return new Blob(parts.concat(dir), { type: 'application/zip' });
  }
  /* the rows and values shown inside an element, or a piece of HTML, one line each */
  function lines(src) {
    var el = src, out = [];
    if (typeof src === 'string') { el = d.createElement('div'); el.innerHTML = src; }
    function text(n) { return n.textContent.replace(/\s+/g, ' ').trim(); }
    function walk(n) {
      if (n.nodeType !== 1 || /^(svg|button|img|script|style)$/i.test(n.tagName) || n.hidden) return;
      if (n.tagName === 'TABLE') { $$('tr', n).forEach(function (tr) { var row = [].map.call(tr.children, text).filter(Boolean).join('  |  '); if (row) out.push(row); }); out.push(''); return; }
      if (n.tagName === 'DL') { $$('dt', n).forEach(function (dt) { out.push(text(dt) + ': ' + (dt.nextElementSibling ? text(dt.nextElementSibling) : '')); }); out.push(''); return; }
      var loose = [].some.call(n.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); });
      if (!loose && n.children.length) { [].forEach.call(n.children, walk); return; }
      var t = text(n); if (t) out.push(t);
    }
    function $$(s, r) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
    walk(el);
    return out.map(function (l) { return l || ' '; });
  }
  function say(t) { if (window.vbUI) window.vbUI.say(t); }
  window.vbFile = {
    save: save, lines: lines, pdfText: pdfText,
    pdf: function (name, title, rows) { name = name.replace(/\.pdf$/i, '') + '.pdf'; save(name, pdfText(title, rows), 'application/pdf'); say(name + ' is saved to your downloads. It holds sample data.'); },
    zip: function (name, files) { save(name, zipBytes(files), 'application/zip'); say(name + ' is saved to your downloads. It holds sample data.'); }
  };
  /* printed sheets: cost sheet, quotation and receipt */
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pdf]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var view = b.closest('.view'), sheet = view && view.querySelector('.sheet'); if (!sheet) return;
    var no = (sheet.querySelector('.sheet-head p') || {}).textContent || view.getAttribute('aria-label');
    window.vbFile.pdf(no.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'), no.trim(), lines(sheet));
  }, true);
})();
