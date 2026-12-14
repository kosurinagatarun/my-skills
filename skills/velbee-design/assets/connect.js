/* VelBEE prototype: connector setup pages. Each connector has Set up, Field mapping, Rules, Test and History.
   Sample data only. Nothing is sent or saved. */
(function () {
  'use strict';
  var d = document;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ico(n) { return '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  var root = d.getElementById('conn-root'), view = d.getElementById('v-connector');
  if (!root || !view) return;

  var live = $('.toast-live'), timer;
  function say(msg) {
    var t = d.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    live.replaceChildren(t); clearTimeout(timer); timer = setTimeout(function () { t.remove(); }, 3200);
  }

  /* ---------- what each connector needs ---------- */
  var VB = ['Buyer name', 'Phone', 'Email', 'Project', 'Home type', 'Budget', 'Location', 'Note', 'Source detail', 'Campaign', 'Consent to contact', 'Add as a new field', 'Do not import'];
  window.velbeeFields = VB; /* fields added under Fields and labels show up here too */
  var REPEATABLE = ['Note', 'Add as a new field', 'Do not import'];
  var PROJECTS = ['Skyline Towers', 'Green Meadows', 'Lake Vista', 'Do not match'];
  var PEOPLE = ['Follow lead rules', 'Ravi Kumar', 'Sneha N.', 'Sanjay Rao'];

  function row(theirs, sample, ours, fallback) { return { theirs: theirs, sample: sample, ours: ours, fallback: fallback || '' }; }
  function need(key, label, value, help, opt) { return { key: key, label: label, value: value || '', help: help, optional: !!(opt && opt.optional), secret: !!(opt && opt.secret), options: opt && opt.options }; }

  function portal(id, name, src, prefix) {
    return {
      id: id, name: name, src: src, kind: 'lead', group: 'portal',
      intro: 'New ' + name + ' enquiries arrive as leads. VelBEE never asks for your portal password and never reads your portal pages.',
      warn: 'Ask your ' + name + ' account manager to send your leads to the address below. VelBEE cannot switch this on for you.',
      needs: [
        need('login', name + ' login ID', '', 'The ID only. Never enter the password here.'),
        need('manager', 'Account manager email', '', 'Used to prepare your request.', { optional: true })
      ],
      address: 'https://in.velbee.example/leads/' + id + '/sunrise-7c21',
      request: 'Please send all new enquiries for our ' + name + ' account to the address below.\nAccount: Sunrise Developers\nAddress: https://in.velbee.example/leads/' + id + '/sunrise-7c21',
      map: [
        row(prefix + 'name', 'Anita Desai', 'Buyer name'), row(prefix + 'mobile', '98765 43210', 'Phone'),
        row(prefix + 'email', 'anita@mail.example', 'Email'), row('listing_title', '3 BHK in Gachibowli', 'Project'),
        row('property_type', '3 BHK apartment', 'Home type'), row('budget', '₹1.1 Cr', 'Budget'),
        row('locality', 'Gachibowli', 'Location'), row('message', 'Call after 6 pm', 'Note'),
        row('listing_id', 'L-448120', 'Source detail')
      ],
      match: [['3 BHK in Gachibowli', 'Skyline Towers'], ['Villas near Kollur', 'Green Meadows'], ['2 BHK lake facing', 'Lake Vista']],
      matchTitle: 'Listing name'
    };
  }

  var TEL = {
    'Exotel': [['sid', 'Account SID'], ['key', 'API key'], ['token', 'API token', 1]],
    'Acefone': [['token', 'API token', 1]],
    'Tata Tele Smartflo': [['token', 'API token', 1]],
    'Servetel': [['token', 'API token', 1]],
    'MyOperator': [['sid', 'Company ID'], ['key', 'API key'], ['token', 'Secret token', 1]],
    'Ozonetel': [['sid', 'Account user name'], ['token', 'API key', 1]],
    'TeleCMI': [['sid', 'App ID'], ['token', 'App secret', 1]],
    'Knowlarity': [['key', 'API key'], ['token', 'Authorisation key', 1]],
    'Plivo, for AI call lines': [['sid', 'Auth ID'], ['token', 'Auth token', 1]],
    'Other, call log only': []
  };
  function telephonyNeeds(s) {
    var p = s.values.provider || 'Exotel';
    return [need('provider', 'Telephony provider', 'Exotel', 'The company that gave you the numbers.', { options: Object.keys(TEL) })]
      .concat((TEL[p] || []).map(function (f) { return need(f[0], f[1], '', 'From your provider’s panel.', { secret: !!f[2] }); }))
      .concat([need('number', 'Business number', '', 'The number buyers call.')]);
  }
  function needsFor(c, s) { return typeof c.needs === 'function' ? c.needs(s) : c.needs; }

  var C = {
    '99acres': portal('99acres', '99acres', '99acres', 'sender_'),
    magicbricks: portal('magicbricks', 'MagicBricks', 'MagicBricks', 'contact_'),
    housing: portal('housing', 'Housing', 'Housing', 'lead_'),
    nobroker: portal('nobroker', 'NoBroker', 'NoBroker', 'user_'),
    squareyards: portal('squareyards', 'Square Yards', null, 'client_'),
    otherportal: portal('otherportal', 'Other portal', null, ''),
    proptiger: portal('proptiger', 'PropTiger', null, 'lead_'),
    makaan: portal('makaan', 'Makaan', null, 'enquiry_'),
    meta: {
      id: 'meta', name: 'Meta lead ads', src: 'Meta ads', kind: 'lead', group: 'ads',
      intro: 'Leads from Facebook and Instagram ad forms arrive as they are filled in.',
      warn: 'You need admin access to the Facebook page that runs your ads.',
      auth: { asks: ['See the list of your Facebook pages', 'Read the leads from your lead ad forms', 'Get a notice when a new lead arrives'], lost: 'New ad leads are not arriving.' },
      needs: [need('page', 'Facebook page', 'Sunrise Developers', 'The page your ads run from.', { options: ['Sunrise Developers', 'Sunrise Villas'] }),
        need('form', 'Lead form', 'All lead forms', 'Pick one form, or take leads from all.', { options: ['All lead forms', 'Skyline 3 BHK offer', 'Green Meadows visit'] })],
      map: [row('full_name', 'Anita Desai', 'Buyer name'), row('phone_number', '+91 98765 43210', 'Phone'), row('email', 'anita@mail.example', 'Email'),
        row('which_home_are_you_looking_for?', '3 BHK', 'Home type'), row('your_budget', '1 to 1.25 Cr', 'Budget'), row('campaign_name', 'Skyline December', 'Campaign'), row('consent_checkbox', 'Yes', 'Consent to contact')],
      match: [['Skyline December', 'Skyline Towers'], ['Green Meadows visit', 'Green Meadows']], matchTitle: 'Campaign name'
    },
    google: {
      id: 'google', name: 'Google ads', src: 'Google ads', kind: 'lead', group: 'ads',
      intro: 'Lead form leads arrive in VelBEE, with the campaign so you can see cost per lead.',
      warn: 'Paste the address and key into the lead form of your Google ads campaign.',
      needs: [need('customer', 'Google ads customer ID', '', 'Ten digits, shown at the top of Google ads.'), need('key', 'Webhook key', 'vb-goog-7c21-sample', 'Paste the same key into Google ads.')],
      address: 'https://in.velbee.example/leads/google/sunrise-7c21',
      map: [row('FULL_NAME', 'Anita Desai', 'Buyer name'), row('PHONE_NUMBER', '+91 98765 43210', 'Phone'), row('EMAIL', 'anita@mail.example', 'Email'),
        row('POSTAL_CODE', '500032', 'Location'), row('campaign_id', '8841200', 'Campaign'), row('gclid', 'Cj0KCQ-sample', 'Source detail')],
      match: [['8841200', 'Skyline Towers'], ['8841377', 'Lake Vista']], matchTitle: 'Campaign ID'
    },
    whatsapp: {
      id: 'whatsapp', name: 'WhatsApp Business', src: 'WhatsApp', kind: 'message', group: 'message',
      intro: 'Buyer chats come into the inbox. Visit reminders go out as approved templates.',
      needs: [],
      address: 'https://api.velbee.example/v1/webhooks/meta',
      templates: [{ name: 'visit_reminder', status: 'Approved', text: 'Hi {{1}}, your visit to {{2}} is on {{3}}.', vars: ['Buyer name', 'Project', 'Visit date and time'] },
        { name: 'new_enquiry_reply', status: 'Approved', text: 'Hi {{1}}, thank you for asking about {{2}}. {{3}} will call you.', vars: ['Buyer name', 'Project', 'Owner name'] },
        { name: 'payment_due', status: 'Waiting for approval', text: 'Hi {{1}}, your payment for unit {{2}} is due on {{3}}.', vars: ['Buyer name', 'Unit', 'Due date'] }]
    },
    sms: {
      id: 'sms', name: 'SMS', src: 'SMS', kind: 'message', group: 'message',
      intro: 'Send visit reminders to buyers who do not use WhatsApp.',
      warn: 'India needs a DLT registered sender ID and template ID before any SMS can be sent.',
      needs: [need('auth', 'MSG91 auth key', '', 'From your MSG91 account.', { secret: true }), need('sender', 'Sender ID', '', 'Six letters, registered on DLT.'), need('entity', 'DLT entity ID', '', 'From your DLT registration.')],
      templates: [{ name: 'visit_reminder', status: 'Add DLT ID', text: 'Hi {#var#}, your visit to {#var#} is on {#var#}.', vars: ['Buyer name', 'Project', 'Visit date and time'], dlt: true },
        { name: 'missed_call', status: 'Add DLT ID', text: 'Hi {#var#}, we missed your call about {#var#}.', vars: ['Buyer name', 'Project'], dlt: true }]
    },
    instagram: {
      id: 'instagram', name: 'Instagram', src: 'Instagram', kind: 'lead', group: 'message', optionalPhone: true,
      intro: 'Direct messages and comments come into the inbox. A new person becomes a lead.',
      warn: 'You need an Instagram business account linked to your Facebook page.',
      auth: { asks: ['See your Instagram business account and the page it is linked to', 'Read and reply to direct messages', 'Read and reply to comments on your posts'], lost: 'New messages are not arriving.' },
      needs: [need('page', 'Connected Meta page', 'Sunrise Developers', 'The Facebook page linked to the account.', { options: ['Sunrise Developers', 'Sunrise Villas'] }),
        need('account', 'Instagram business account', 'sunrise.developers', 'The account buyers message.', { options: ['sunrise.developers', 'sunrise.villas'] })],
      map: [row('name', 'Neha Kapoor', 'Buyer name'), row('username', 'neha.k', 'Source detail'), row('first_message', 'Is parking included?', 'Note'), row('phone_in_chat', 'Asked in chat', 'Phone')]
    },
    messenger: {
      id: 'messenger', name: 'Facebook Messenger', src: null, kind: 'chat', group: 'message',
      intro: 'Messages sent to your Facebook page come into the inbox. A new person becomes a lead.',
      warn: 'You need admin access to the Facebook page.',
      auth: { asks: ['See the list of your Facebook pages', 'Read and reply to messages sent to your page', 'Get a notice when a new message arrives'], lost: 'New messages are not arriving.' },
      needs: [need('page', 'Facebook page', 'Sunrise Developers', 'The page buyers message.', { options: ['Sunrise Developers', 'Sunrise Villas'] })]
    },
    telegram: {
      id: 'telegram', name: 'Telegram', src: null, kind: 'chat', group: 'message',
      intro: 'Buyers who write to your Telegram bot reach the inbox.',
      warn: 'Make a bot with @BotFather in Telegram, then paste its token here. One token for each connection.',
      needs: [need('token', 'Bot token', '', 'Stored on the server and never shown again.', { secret: true })]
    },
    telephony: {
      id: 'telephony', name: 'Cloud telephony', src: 'Call', kind: 'lead', group: 'calls',
      intro: 'Make, receive and record calls on your business numbers.',
      warn: 'Buyers are told when a call is recorded. Turn recording off if you do not want this. VelBEE never asks for your provider login password.',
      needs: telephonyNeeds,
      map: [row('CallFrom', '+91 98765 43210', 'Phone'), row('CallerName', 'Rahul Verma', 'Buyer name'), row('DialWhomNumber', 'Ravi, Sales', 'Note'), row('CallTo', '+91 40 4000 1200', 'Source detail')],
      outcomes: [['completed', 'Answered'], ['no-answer', 'Missed'], ['busy', 'Missed'], ['failed', 'Failed']]
    },
    capture: {
      id: 'capture', name: 'Capture API', src: null, kind: 'lead', group: 'web',
      intro: 'Send leads in from your own website or system. Each call carries a capture key.',
      needs: [],
      map: [row('name', 'Anita Desai', 'Buyer name'), row('phone', '98765 43210', 'Phone'), row('email', 'anita@mail.example', 'Email'), row('project', 'Skyline Towers', 'Project'), row('note', 'Wants a visit', 'Note'), row('utm_campaign', 'december', 'Campaign')],
      match: [['Skyline Towers', 'Skyline Towers'], ['Skyline Phase 2', 'Skyline Towers'], ['GM Villas', 'Green Meadows']], matchTitle: 'Project name your system sends'
    },
    gcal: { id: 'gcal', name: 'Google Calendar', src: null, kind: 'calendar', group: 'cal', maker: 'Google', needs: [], intro: 'Site visits you book in VelBEE appear in your calendar, and busy times in your calendar block visit slots. One calendar for each person.' },
    outlook: { id: 'outlook', name: 'Outlook Calendar', src: null, kind: 'calendar', group: 'cal', maker: 'Microsoft', needs: [], intro: 'Site visits you book in VelBEE appear in your calendar, and busy times in your calendar block visit slots. One calendar for each person.' },
    wordpress: {
      id: 'wordpress', name: 'WordPress plugin', src: null, kind: 'lead', group: 'web',
      intro: 'The VelBEE Connect plugin sends your website form entries into leads.',
      warn: 'Install the plugin, then paste the capture key into its settings.',
      needs: [need('site', 'Website address', '', 'For example https://sunrise.example'), need('key', 'Capture key', 'vbk_sample_7c21', 'Paste this into the plugin.')],
      map: [row('your-name', 'Anita Desai', 'Buyer name'), row('your-phone', '98765 43210', 'Phone'), row('your-email', 'anita@mail.example', 'Email'), row('project', 'Skyline Towers', 'Project'), row('your-message', 'Wants a visit', 'Note'), row('utm_campaign', 'december', 'Campaign')],
      match: [['Skyline Towers', 'Skyline Towers'], ['Meadows', 'Green Meadows']], matchTitle: 'Value on your site'
    },
    webhooks: {
      id: 'webhooks', name: 'Webhooks', src: null, kind: 'lead', group: 'web',
      intro: 'Your own systems send signed leads here. To tell your systems about changes, use Outgoing webhooks.',
      warn: 'Every call must be signed with the secret. An unsigned or wrongly signed call is refused and logged.',
      needs: [],
      address: 'https://in.velbee.example/inbound/sunrise-7c21',
      map: [row('customer.name', 'Anita Desai', 'Buyer name'), row('customer.phone', '+91 98765 43210', 'Phone'), row('customer.email', 'anita@mail.example', 'Email'), row('interest.project', 'Skyline Towers', 'Project'), row('external_id', 'ERP-10482', 'Source detail')],
      match: [['Skyline Towers', 'Skyline Towers'], ['SKY-TOWERS', 'Skyline Towers'], ['GMEADOWS', 'Green Meadows']], matchTitle: 'Project name your system sends'
    }
  };

  /* ---------- state for each connector, kept until reload ---------- */
  var S = {};
  function state(id) {
    if (S[id]) return S[id];
    var c = C[id], s = { tab: 'setup', status: c.connected ? 'Connected' : 'Ready to connect', values: {}, errors: {}, log: [], tested: false };
    needsFor(c, s).forEach(function (n) { s.values[n.key] = n.value; });
    s.numbers = [['+91 40 4567 1200', 'Skyline sales', 'Not checked'], ['+91 98480 00412', 'Green Meadows sales', 'Not checked']];
    s.agents = { 'Ravi Kumar': '', 'Sneha N.': '', 'Sanjay Rao': '' };
    s.keys = [['Website', '4f2a', '2 Dec 2026 by Ravi Kumar', 'Today, 8:47 am']];
    s.hook = '7c21'; s.checked = 'Never'; s.synced = 'Never';
    s.map = (c.map || []).map(function (r) { return { theirs: r.theirs, sample: r.sample, ours: r.ours, fallback: r.fallback }; });
    s.match = (c.match || []).map(function (m) { return m.slice(); });
    s.templates = (c.templates || []).map(function (t) { return { name: t.name, status: t.status, text: t.text, vars: t.vars.slice(), dltId: '' }; });
    s.rules = { dup: 'add', owner: 'Follow lead rules', reply: 'Welcome with price list', quiet: '1 day', consent: true, record: true, after: true, dm: true, comments: false, commentReply: 'Thank you. We have sent you a message.' };
    if (c.group === 'portal') s.map.forEach(function (r) { if (r.ours === 'Project' || r.ours === 'Home type' || r.ours === 'Budget') r.ai = true; });
    if (id === 'housing') { s.status = 'Needs attention'; s.tested = true; s.values.login = 'SUNRISE-HSG'; s.log = [['Today, 9:00 am', 'No leads for 6 days', 'fail'], ['7 Dec, 4:12 pm', 'Lead received: Suresh K.', 'ok']]; }
    if (c.connected) s.log = [['Today, 9:42 am', 'Price list sent to Priya Sharma', 'ok'], ['Today, 9:41 am', 'Message received from Priya Sharma', 'ok'], ['Yesterday, 6:05 pm', 'payment_due not sent: the template is waiting for approval', 'fail']];
    if (id === 'nobroker') { s.status = 'Waiting for first lead'; s.tested = true; s.values.login = 'SUNRISE-NB'; s.log = [['12 Dec, 5:10 pm', 'Turned on. Request sent to your account manager.', 'ok']]; }
    s.auth = 'none'; s.secret = 'whsec_sample_7c21'; s.replaced = '';
    return (S[id] = s);
  }
  var current = '99acres';

  /* ---------- small builders ---------- */
  function select(name, options, value, label, id) {
    return '<select class="select" name="' + name + '"' + (id ? ' id="' + id + '"' : '') + (label ? ' aria-label="' + esc(label) + '"' : '') + '>' +
      options.map(function (o) { return '<option' + (o === value ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
  }
  function statusTag(st) {
    var cls = st === 'Connected' ? 'green' : /^Waiting/.test(st) ? 'amber' : st === 'Needs attention' ? 'red' : 'line';
    return '<span class="tag tag--' + cls + '">' + esc(st) + '</span>';
  }
  function alertBox(text, amber) { return '<div class="alert' + (amber ? ' alert--amber' : '') + '">' + ico(amber ? 'alert' : 'info') + '<div>' + esc(text) + '</div></div>'; }
  function foot(back, next, label) {
    return '<div class="row row--between conn-foot">' + (back ? '<button type="button" class="btn" data-tab="' + back + '">Back</button>' : '<span></span>') +
      '<button type="button" class="btn btn--primary" data-act="' + next + '">' + label + '</button></div>';
  }

  /* ---------- tabs ---------- */
  function tabsFor(c) {
    if (c.kind === 'calendar') return [['setup', 'Connection'], ['history', 'History']];
    var t = [['setup', 'Set up']];
    if (c.kind !== 'chat') t.push(['map', c.kind === 'message' ? 'Templates and fields' : 'Field mapping']);
    t.push(['rules', 'Rules'], ['test', 'Test'], ['history', 'History']);
    return t;
  }
  function button(act, text, icon, cls, i) { return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + (i === undefined ? '' : ' data-i="' + i + '"') + '>' + (icon ? ico(icon) : '') + esc(text) + '</button>'; }
  function copyRow(label, value, help) { return '<div class="field"><span class="label">' + esc(label) + '</span><div class="input-group"><input class="input" readonly aria-label="' + esc(label) + '" value="' + esc(value) + '">' + button('copyval', 'Copy', 'copy') + '</div>' + (help ? '<span class="help">' + esc(help) + '</span>' : '') + '</div>'; }
  function simpleTable(heads, rows) { return '<div class="table-scroll"><table class="table--plain"><thead><tr>' + heads.map(function (h) { return '<th>' + (h || '<span class="visually-hidden">Actions</span>') + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>'; }

  function extras(c, s) {
    var h = '';
    if (c.id === 'whatsapp') {
      h += '<h4 class="sub">Numbers</h4><p class="muted">' + s.numbers.length + ' of 3 numbers on your plan.</p>' + simpleTable(['Number', 'Team that replies', 'Quality', ''], s.numbers.map(function (n, i) {
        return '<tr><td>' + esc(n[0]) + '</td><td>' + select('team' + i, ['Skyline sales', 'Green Meadows sales', 'All teams'], n[1], 'Team for ' + n[0]) + '</td><td><span class="tag tag--' + (n[2] === 'Good' ? 'green">Good' : 'line">Not checked') + '</span></td><td>' + button('delnum', 'Remove', '', 'btn--ghost', i).replace('<button', '<button data-perm="delete"') + '</td></tr>';
      }).join('')) + '<div class="row">' + button('signup', 'Add a number with Meta', 'plus', 'btn--primary') + '</div>';
      h += '<h4 class="sub">Number health</h4><dl class="facts"><dt>Quality rating</dt><dd>Not checked</dd><dt>Messages a day allowed</dt><dd>Not checked</dd><dt>Display name</dt><dd>Not checked</dd><dt>Last checked</dt><dd>' + esc(s.checked) + '. Checked every hour once connected.</dd></dl><div class="row">' + button('health', 'Check now', 'refresh') + button('media', 'Send a test picture', 'photo') + '</div>';
    }
    if (c.id === 'telegram') h += '<dl class="facts"><dt>Webhook</dt><dd>' + (s.status === 'Ready to connect' ? 'Not set. VelBEE sets it when you turn this on.' : 'Set, waiting for the first message') + '</dd></dl>';
    if (c.id === 'telephony') {
      var p = s.values.provider, none = p === 'Other, call log only';
      h += '<div class="alert' + (none ? ' alert--amber' : '') + '">' + ico(none ? 'alert' : 'info') + '<div>' + esc(none ? 'Calls are logged from a webhook. Click to dial is not available, so the Call button is off.' : 'Click to dial is supported for ' + p + '. It is proven with your first real call.') + '</div></div>';
      h += '<p class="muted">Calls share the numbers on your plan: 2 of 3 are in use.</p>';
      h += copyRow('Address for call results', 'https://in.velbee.example/calls/sunrise-7c21?key=num_sample_' + s.hook, 'Each number has its own secret key at the end.') + '<div class="row">' + button('newkey', 'Make a new key', 'refresh') + button('payload', 'Test with a sample call', 'send') + '</div>' +
        copyRow('Address for repeat-caller lookup', 'https://in.velbee.example/calls/route/sunrise-7c21', 'The provider asks this address which agent should ring.') +
        '<h4 class="sub">Who is who at your provider</h4><p class="muted">So each call is logged against the right person.</p>' + simpleTable(['Team member', 'Agent ID at the provider'], Object.keys(s.agents).map(function (n) { return '<tr><td>' + esc(n) + '</td><td><input class="input" name="ag:' + esc(n) + '" aria-label="Agent ID for ' + esc(n) + '" placeholder="Not set" value="' + esc(s.agents[n]) + '"></td></tr>'; }).join(''));
    }
    if (c.id === 'capture') {
      h += copyRow('Send leads to', 'https://in.velbee.example/v1/capture', 'Put the key in the X-Capture-Key header.') +
        '<h4 class="sub">Keys</h4>' + (s.keys.length ? simpleTable(['Name', 'Key', 'Made', 'Last used', ''], s.keys.map(function (k, i) { return '<tr><td>' + esc(k[0]) + '</td><td>vbk…' + esc(k[1]) + '</td><td>' + esc(k[2]) + '</td><td>' + esc(k[3]) + '</td><td>' + button('revoke', 'Revoke', '', 'btn--danger', i).replace('<button', '<button data-perm="delete"') + '</td></tr>'; }).join('')) : '<div class="alert alert--amber">' + ico('alert') + '<div>No key. Calls are refused until you make one.</div></div>') +
        '<div class="row">' + button('makekey', 'Make a key', 'plus', 'btn--primary') + '</div>' +
        '<h4 class="sub">Where the buyer came from</h4><p class="muted">Send any of these with the lead and they are saved on it.</p><div class="row">' + ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].map(function (x) { return '<span class="tag tag--line">' + x + '</span>'; }).join('') + '</div>';
    }
    if (c.id === 'wordpress') h += '<div class="row">' + button('plugin', 'Download VelBEE Connect', 'download') + '</div>';
    if (c.id === 'webhooks') h += signing(s);
    return h;
  }

  /* how your system proves a call is really from it */
  function signing(s) {
    return '<h4 class="sub">Signing your calls</h4>' +
      '<div class="field"><label for="cn-secret">Signing secret</label><div class="input-group"><input class="input" id="cn-secret" type="password" readonly value="' + esc(s.secret) + '"><button type="button" class="btn" data-act="reveal">Show</button>' + button('copyval', 'Copy', 'copy') + '</div>' +
      '<span class="help">Your system signs each call with this secret. VelBEE checks the signature before it makes a lead. Keep the secret on your server only.' + (s.replaced ? ' Replaced ' + esc(s.replaced) + '.' : '') + '</span></div>' +
      '<dl class="facts"><dt>Header name</dt><dd><code>X-Velbee-Signature</code></dd><dt>Method</dt><dd>HMAC SHA-256 of the request body, written as hex</dd></dl>' +
      '<ol class="stack"><li>Take the request body exactly as you will send it.</li><li>Make an HMAC SHA-256 of it with the signing secret.</li><li>Put the result, in hex, in the X-Velbee-Signature header.</li></ol>' +
      '<pre class="payload">' + esc("body = the JSON you send\nsignature = hex( hmac_sha256(signing_secret, body) )\n\nPOST https://in.velbee.example/inbound/sunrise-7c21\nContent-Type: application/json\nX-Velbee-Signature: <signature>") + '</pre>' +
      '<p class="muted">A call with no signature, or a wrong one, gets the answer 401. It is listed in the event log and makes no lead.</p>' +
      '<div class="row">' + button('newsecret', 'Replace secret', 'refresh') + '</div>';
  }

  /* sign in on Meta's own page and give permission */
  function permission(c, s) {
    var h = '<h4 class="sub">Sign in and give permission</h4>';
    if (s.auth === 'ok') {
      return h + '<div class="alert alert--green">' + ico('check') + '<div>Permission given by Ravi Kumar on 13 December 2026. Meta asks you to sign in again by 11 February 2027.</div></div>' +
        '<ul class="rows">' + c.auth.asks.map(function (a) { return '<li><span class="tile tile--green">' + ico('check') + '</span><div class="grow"><b>' + esc(a) + '</b></div><span class="tag tag--green">Allowed</span></li>'; }).join('') + '</ul>' +
        '<div class="row">' + button('authexpire', 'Preview an expired sign-in', '', 'btn--ghost') + button('authout', 'Sign out of Meta', '', 'btn--ghost') + '</div>';
    }
    if (s.auth === 'expired') return h + '<div class="alert alert--red" role="alert">' + ico('alert') + '<div>Your Meta sign-in has expired. ' + esc(c.auth.lost) + ' Sign in again to carry on. Your settings are kept.</div></div><div class="row">' + button('authsign', 'Sign in again', '', 'btn--primary') + '</div>';
    if (s.auth === 'refused') return h + '<div class="alert alert--amber" role="alert">' + ico('alert') + '<div>Permission was not given, so nothing was changed. Sign in again and press Allow. VelBEE needs every item listed.</div></div><div class="row">' + button('authsign', 'Sign in again', '', 'btn--primary') + '</div>';
    return h + '<div class="state">' + ico('lock') + '<b>Not signed in</b><p>Ready to connect. You sign in on Meta’s own page and allow VelBEE. VelBEE never sees your password.</p>' + button('authsign', 'Sign in with Facebook', 'facebook', 'btn--primary') + '</div>';
  }
  function signinMeta(c, s) {
    var box = window.vbUI.form({ title: 'Sign in with Facebook', ok: 'Allow',
      body: '<p class="muted">In the real product this is Meta’s own window. Nothing is sent from the prototype.</p><p>Signed in as <b>Ravi Kumar</b>. VelBEE asks to:</p><ul class="rows">' + c.auth.asks.map(function (a) { return '<li><span class="tile tile--brand">' + ico('shield') + '</span><div class="grow"><b>' + esc(a) + '</b></div></li>'; }).join('') + '</ul><div class="row"><button type="button" class="btn" data-act="refuse">Do not allow</button></div>',
      click: function (a) {
        if (a !== 'refuse') return;
        box.close(); s.auth = 'refused'; s.log.unshift(['Just now', 'Permission was not given', 'ok']); render();
      },
      run: function () {
        var again = s.auth === 'expired';
        s.auth = 'ok'; s.errors = {};
        if (again && s.before) { s.status = s.before; s.before = ''; }
        s.log = s.log.filter(function (l) { return l[3] !== 'auth'; });
        s.log.unshift(['Just now', 'Signed in and gave permission', 'ok']); render(); refreshList();
        say(again ? 'Signed in again.' : c.name + ' is signed in. It is ready to connect.');
      } });
  }
  function needsPermission(c, s) {
    if (!c.auth || s.auth === 'ok') return false;
    s.tab = 'setup'; render(); say('Sign in and give permission first.'); return true;
  }

  function calendar(c, s) {
    var h = alertBox(c.intro);
    if (s.status === 'Ready to connect') return h + '<div class="state">' + ico('calendar') + '<b>Not connected</b><p>You sign in on ' + c.maker + '’s own page. VelBEE never sees your password.</p>' + button('calsign', 'Sign in with ' + c.maker, 'calendar', 'btn--primary') + '</div>';
    if (s.status === 'Needs attention') return h + '<div class="alert alert--red">' + ico('alert') + '<div>Access was removed in ' + c.maker + '. Sign in again to carry on syncing.</div></div><div class="row">' + button('calsign', 'Sign in again', '', 'btn--primary') + button('disconnect', 'Disconnect', '', 'btn--danger').replace('<button', '<button data-perm="settings"') + '</div>';
    return h + '<dl class="facts"><dt>Account</dt><dd>ravi@sunrise.example</dd><dt>Status</dt><dd>' + esc(s.status) + '</dd></dl><div class="form-grid">' + field('Calendar to use', select('cal', ['My calendar', 'Site visits'], s.values.cal || 'My calendar', 'Calendar to use')) + field('Direction', select('dir', ['Two-way', 'Only VelBEE to calendar'], s.values.dir || 'Two-way', 'Direction')) + '</div>' +
      '<div class="row">' + button('calsync', 'Sync now', 'refresh') + button('calerror', 'Preview an access error', '', 'btn--ghost') + button('disconnect', 'Disconnect', '', 'btn--danger').replace('<button', '<button data-perm="settings"') + '</div>';
  }

  function setup(c, s) {
    if (c.kind === 'calendar') return calendar(c, s);
    var h = alertBox(c.intro);
    if (c.warn) h += alertBox(c.warn, true);
    if (c.auth) {
      h += permission(c, s);
      if (s.auth !== 'ok') return h;
    }
    if (s.status === 'Needs attention' && !c.auth) h +='<div class="alert alert--red">' + ico('alert') + '<div>No leads for 6 days. Ask your ' + esc(c.name) + ' account manager whether the feed is still on, then run a test.<div class="row">' + button('gotest', 'Run a test') + '</div></div></div>';
    h += '<div class="form-grid">' + needsFor(c, s).map(function (n) {
      var id = 'cn-' + n.key, err = s.errors[n.key];
      var control = n.options ? select(n.key, n.options, s.values[n.key], null, id)
        : n.secret ? '<div class="input-group"><input class="input" id="' + id + '" name="' + n.key + '" type="password" autocomplete="off" value="' + esc(s.values[n.key]) + '"' + (err ? ' aria-invalid="true"' : '') + '><button type="button" class="btn" data-act="reveal">Show</button></div>'
          : '<input class="input" id="' + id + '" name="' + n.key + '" autocomplete="off" value="' + esc(s.values[n.key]) + '"' + (err ? ' aria-invalid="true"' : '') + '>';
      return '<div class="field"><label for="' + id + '">' + esc(n.label) + (n.optional ? ' <span class="muted">optional</span>' : '') + '</label>' + control +
        '<span class="help' + (err ? ' help--error' : '') + '">' + esc(err || n.help) + '</span></div>';
    }).join('') + '</div>';
    if (c.address) h += '<div class="field"><label for="cn-address">' + (c.id === 'webhooks' ? 'Address your system sends leads to' : 'Address to give ' + esc(c.group === 'portal' ? c.name : c.id === 'whatsapp' ? 'Meta' : c.id === 'google' ? 'Google ads' : 'your provider')) +
      '</label><div class="input-group"><input class="input" id="cn-address" readonly value="' + esc(c.address) + '"><button type="button" class="btn" data-act="copy">' + ico('copy') + 'Copy</button></div></div>';
    if (c.request) h += '<div class="field"><label for="cn-request">Request for your account manager</label><textarea class="textarea" id="cn-request" rows="4" readonly>' + esc(c.request) + '</textarea>' +
      '<div class="row"><button type="button" class="btn" data-act="copyrequest">' + ico('copy') + 'Copy request</button><button type="button" class="btn" data-act="importfile">' + ico('upload') + 'Import a portal file instead</button><a class="btn" href="mailto:" data-mail>' + ico('send') + 'Email it</a></div><span class="help">Email it opens your own email app with the request filled in.</span></div>';
    h += extras(c, s);
    if (c.id === 'telephony') h += '<div class="row"><button type="button" class="btn" data-act="numbers">' + ico('phone') + 'Manage phone numbers</button></div>';
    return h + foot('', 'savesetup', c.kind === 'chat' ? 'Save and set rules' : c.kind === 'message' ? 'Save and choose templates' : 'Save and map fields');
  }

  function mapTable(c, s) {
    return '<p class="muted">Match each field from ' + esc(c.name) + ' to a VelBEE field. Phone' + (c.optionalPhone ? ' is asked in the chat, so only Buyer name is required.' : ' and Buyer name are required.') + '</p>' +
      (s.errors.map ? '<div class="alert alert--red" role="alert">' + ico('alert') + '<div>' + esc(s.errors.map) + '</div></div>' : '') +
      (s.map.some(function (r) { return r.ai; }) ? '<p class="note" data-ai="fields">Rows marked AI suggestion were matched by AI. Check them before you save.</p>' : '') +
      '<div class="row">' + button('learn', 'Learn from the first leads', 'eye') + '</div>' +
      '<div class="table-scroll"><table class="table--plain map-table"><thead><tr><th>Field from ' + esc(c.name) + '</th><th>Sample value</th><th>VelBEE field</th><th>If empty, use</th><th><span class="sr-only">Remove</span></th></tr></thead><tbody>' +
      s.map.map(function (r, i) {
        var required = r.ours === 'Buyer name' || (r.ours === 'Phone' && !c.optionalPhone);
        return '<tr data-i="' + i + '"><td data-label="Their field">' + (r.custom ? '<input class="input" name="theirs" aria-label="Their field name" placeholder="Field name" value="' + esc(r.theirs) + '">' : '<code>' + esc(r.theirs) + '</code>') +
          (required ? ' <span class="tag tag--amber">Required</span>' : '') + (r.ai ? ' <span class="tag tag--violet" data-ai="fields">AI suggestion</span>' : '') + '</td><td data-label="Sample" class="muted">' + esc(r.sample || 'No sample yet') + '</td><td data-label="VelBEE field">' + select('ours', VB, r.ours, 'VelBEE field for ' + (r.theirs || 'new field')) +
          '</td><td data-label="If empty, use"><input class="input" name="fallback" aria-label="Value to use when ' + esc(r.theirs || 'this field') + ' is empty" placeholder="Leave empty" value="' + esc(r.fallback) + '"></td>' +
          '<td><button type="button" class="icon-btn icon-btn--plain" data-act="removerow" aria-label="Remove ' + esc(r.theirs || 'this row') + '">' + ico('trash') + '</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="row"><button type="button" class="btn" data-act="addrow">' + ico('plus') + 'Add a field</button><button type="button" class="btn" data-act="resetmap">' + ico('refresh') + 'Reset to suggested</button></div>';
  }

  function mapping(c, s) {
    var h = '';
    if (c.kind === 'message') {
      h += '<p class="muted">Choose what fills each blank in your message templates.</p>' + (s.errors.map ? '<div class="alert alert--red" role="alert">' + ico('alert') + '<div>' + esc(s.errors.map) + '</div></div>' : '');
      var FILL = ['Choose a field', 'Buyer name', 'Project', 'Unit', 'Visit date and time', 'Due date', 'Owner name', 'Company name'];
      h += s.templates.map(function (t, i) {
        return '<div class="conn-tpl stack" data-t="' + i + '"><div class="row row--between"><b>' + esc(t.name) + '</b><span class="tag tag--' + (t.status === 'Approved' ? 'green' : 'amber') + '">' + esc(t.status) + '</span></div><p class="muted">' + esc(t.text) + '</p><div class="form-grid">' +
          t.vars.map(function (v, k) { return '<div class="field"><span class="label">Blank ' + (k + 1) + '</span>' + select('var' + k, FILL, v, t.name + ' blank ' + (k + 1)) + '</div>'; }).join('') +
          (c.id === 'sms' ? '<div class="field"><label for="cn-dlt' + i + '">DLT template ID</label><input class="input" id="cn-dlt' + i + '" name="dlt" inputmode="numeric" placeholder="19 digits from DLT" value="' + esc(t.dltId) + '"></div>' : '') + '</div></div>';
      }).join('');
      if (c.id === 'whatsapp') h += '<p class="muted">Last synced from Meta: ' + esc(s.synced) + '</p><div class="row">' + button('sync', 'Sync templates from Meta', 'refresh') + '<button type="button" class="btn" data-act="templates">' + ico('edit') + 'Manage templates</button></div>';
    } else {
      h += mapTable(c, s);
      if (s.match.length) h += '<h4 class="sub">Project matching</h4><p class="muted">So a lead lands on the right project.</p><div class="table-scroll"><table class="table--plain map-table"><thead><tr><th>' + esc(c.matchTitle) + '</th><th>VelBEE project</th></tr></thead><tbody>' +
        s.match.map(function (m, i) { return '<tr data-m="' + i + '"><td data-label="' + esc(c.matchTitle) + '"><input class="input" name="their-match" aria-label="' + esc(c.matchTitle) + '" value="' + esc(m[0]) + '"></td><td data-label="VelBEE project">' + select('project', PROJECTS, m[1], 'Project for ' + m[0]) + '</td></tr>'; }).join('') +
        '</tbody></table></div><div class="row"><button type="button" class="btn" data-act="addmatch">' + ico('plus') + 'Add a name</button></div><p class="note">A name that is not listed here makes no guess: the lead shows as Unrouted in the event log until you pick its project.</p>';
      if (c.outcomes) h += '<h4 class="sub">Call results</h4><p class="muted">What each result from your provider means in VelBEE.</p><div class="form-grid">' +
        c.outcomes.map(function (o) { return '<div class="field"><span class="label"><code>' + esc(o[0]) + '</code></span>' + select('outcome', ['Answered', 'Missed', 'Failed'], o[1], 'Result for ' + o[0]) + '</div>'; }).join('') + '</div>';
    }
    return h + foot('setup', 'savemap', 'Save and set rules');
  }

  function radio(name, value, on, text) { return '<label class="check"><input type="radio" name="' + name + '" value="' + value + '"' + (on ? ' checked' : '') + '>' + text + '</label>'; }
  function check(name, on, text) { return '<label class="check"><input type="checkbox" name="' + name + '"' + (on ? ' checked' : '') + '>' + text + '</label>'; }
  function field(label, inner, help) { return '<div class="field"><span class="label">' + label + '</span>' + inner + (help ? '<span class="help">' + help + '</span>' : '') + '</div>'; }

  function rules(c, s) {
    var r = s.rules, h = '';
    if (c.kind === 'message' || c.kind === 'chat') {
      h += '<div class="form-grid">' + field('Who answers new chats', select('owner', PEOPLE, r.owner, 'Who answers new chats')) +
        field('Reply to a new enquiry', select('reply', ['Welcome with price list', 'Welcome only', 'No automatic reply'], r.reply, 'Reply to a new enquiry')) + '</div>' +
        check('after', r.after, 'Send an away message outside business hours and on holidays') +check('consent', r.consent, 'Send promotions only to buyers who agreed to be contacted') +
        alertBox('A buyer who replies STOP is not messaged again.') + enquiryHtml();
    } else {
      h += '<div class="stack"><span class="label">When the phone number is already a lead</span>' + radio('dup', 'add', r.dup === 'add', 'Add it to that lead as a new enquiry') + radio('dup', 'new', r.dup === 'new', 'Make a separate lead') + '</div>' +
        '<div class="form-grid">' + field('Give new leads to', select('owner', PEOPLE, r.owner, 'Give new leads to')) +
        field('First reply to the buyer', select('reply', ['Welcome with price list', 'Welcome only', 'No automatic reply'], r.reply, 'First reply to the buyer'), 'Sent only on a channel you have connected.') +
        field('Tell me if nothing arrives for', select('quiet', ['1 day', '3 days', '7 days', 'Never tell me'], r.quiet, 'Quiet alert'), 'Sends the “A lead source goes quiet” notification.') + '</div>' +
        check('consent', r.consent, 'The form or listing asks the buyer to agree to be contacted') + enquiryHtml();
      if (c.id === 'telephony') h += check('record', r.record, 'Record calls and tell the buyer');
      if (c.id === 'instagram') h += '<h4 class="sub">Messages and comments</h4>' + check('dm', r.dm, 'Bring direct messages into the inbox and reply there') + check('comments', r.comments, 'Reply to comments on posts with a short message') + (r.comments ? '<div class="field"><span class="label">Comment reply</span><input class="input" name="commentReply" aria-label="Comment reply" value="' + esc(r.commentReply) + '"></div>' : '');
    }
    return h + foot(c.kind === 'chat' ? 'setup' : 'map', 'saverules', 'Save and test');
  }

  /* ---------- reading the enquiry and the language of the first reply: one setting for the workspace ---------- */
  var ENQ = { read: true, lang: 'English' };
  var HELLO = { English: 'Hello Priya, thank you for your enquiry. The price list is attached.', Hindi: 'नमस्ते प्रिया, पूछताछ के लिए धन्यवाद। प्राइस लिस्ट साथ में है।', Telugu: 'నమస్కారం ప్రియా, మీ విచారణకు ధన్యవాదాలు. ధరల పట్టిక జతచేశాం.' };
  function aiOn() { return !window.vbState || window.vbState.ai(); }
  function enquiryHtml() {
    var on = aiOn();
    return '<div class="stack"><label class="check"><input type="checkbox" name="enqread"' + (on && ENQ.read ? ' checked' : '') + (on ? '' : ' disabled') + '>Read project and budget from the enquiry text</label>' +
      (!on ? '<p class="note">AI is off, so the text is not read. Leads arrive as the form sent them, and the first reply still goes out.</p>'
        : ENQ.read ? '<p class="note">Suggests, never fills. For “Need a 2 BHK at Lake Vista, around 75 lakh” the lead shows: project Lake Vista, budget ₹75 L, for you to accept or reject.</p>'
          : '<p class="note">Off. Project and budget stay as the form sent them.</p>') +
      '<div class="form-grid">' + field('Language of the first reply', select('enqlang', Object.keys(HELLO), ENQ.lang, 'Language of the first reply'), 'For the instant reply to the buyer. Works with AI off.') + '</div>' +
      '<p class="quote" lang="' + { English: 'en', Hindi: 'hi', Telugu: 'te' }[ENQ.lang] + '">' + HELLO[ENQ.lang] + '</p></div>';
  }
  function drawEnquiry() {
    var box = d.getElementById('enquiry-rules'); if (!box) return;
    box.innerHTML = '<div class="card stack"><h3 class="t-h2">New enquiries</h3>' + enquiryHtml() + '</div>';
    if (window.velbeeSelect) $$('select.select', box).forEach(window.velbeeSelect);
  }
  function enquiryChange(el) {
    if (el.name === 'enqread') ENQ.read = el.checked; else if (el.name === 'enqlang') ENQ.lang = el.value; else return false;
    say(el.name === 'enqlang' ? 'First reply will be in ' + ENQ.lang + '.' : ENQ.read ? 'Suggestions from enquiry text are on.' : 'Enquiry text is no longer read.');
    return true;
  }

  /* what the mapping turns the sample into */
  function preview(c, s) {
    var out = [];
    if (c.kind === 'chat') return [['Message', 'Neha Kapoor: Is parking included?'], ['Lead', 'Neha Kapoor, source ' + c.name], ['Given to', s.rules.owner === 'Follow lead rules' ? 'Ravi Kumar, by lead rules' : s.rules.owner]];
    if (c.kind === 'message') {
      var SAMPLE = { 'Buyer name': 'Priya Sharma', 'Project': 'Skyline Towers', 'Unit': 'A-1204', 'Visit date and time': 'Sat 19 Dec, 3:30 pm', 'Due date': '5 January', 'Owner name': 'Ravi Kumar', 'Company name': 'Sunrise Developers' };
      return s.templates.map(function (t) {
        var k = 0;
        return [t.name, t.text.replace(/\{\{\d\}\}|\{#var#\}/g, function () { return SAMPLE[t.vars[k++]] || '(empty)'; })];
      });
    }
    s.map.forEach(function (r) {
      if (r.ours === 'Do not import') return;
      var label = r.ours === 'Add as a new field' ? 'New field: ' + (r.theirs || 'unnamed') : r.ours;
      var value = r.sample || r.fallback || '(empty)';
      if (r.ours === 'Project') s.match.forEach(function (m) { if (m[0] === value && m[1] !== 'Do not match') value = m[1] + ' (from "' + m[0] + '")'; });
      out.push([label, value]);
    });
    out.push(['Source', c.name]); out.push(['Given to', s.rules.owner === 'Follow lead rules' ? 'Ravi Kumar, by lead rules' : s.rules.owner]);
    return out;
  }

  function test(c, s) {
    var what = c.kind === 'message' || c.kind === 'chat' ? 'message' : 'lead';
    var h = alertBox('A test ' + what + ' shows exactly what will arrive. It is marked as a test and is not counted in reports.');
    h += '<div class="row"><button type="button" class="btn" data-act="runtest">' + ico('send') + 'Run a test ' + what + '</button></div>';
    if (s.tested) h += '<h4 class="sub">' + (c.kind === 'message' ? 'Messages as buyers see them' : c.kind === 'chat' ? 'What arrives' : 'Lead as it will look') + '</h4><dl class="facts">' + preview(c, s).map(function (p) { return '<dt>' + esc(p[0]) + '</dt><dd>' + esc(p[1]) + '</dd>'; }).join('') + '</dl>';
    var on = s.status !== 'Ready to connect';
    return h + '<div class="row row--between conn-foot"><button type="button" class="btn" data-tab="rules">Back</button>' +
      (on ? '<button type="button" class="btn" data-tab="history">See history</button>' : '<button type="button" class="btn btn--primary" data-act="turnon">Turn on</button>') + '</div>';
  }

  function history(c, s) {
    var h = '<dl class="facts"><dt>Status</dt><dd>' + esc(s.status) + '</dd><dt>Last received</dt><dd>' + (c.connected && s.status === 'Connected' ? 'Today, 9:41 am' : s.status === 'Needs attention' && c.id === 'housing' ? '7 Dec, 4:12 pm' : 'Nothing yet') + '</dd><dt>Errors to fix</dt><dd>' + s.log.filter(function (l) { return l[2] === 'fail'; }).length + '</dd></dl>';
    if (!s.log.length) h += '<div class="state">' + ico('clock') + '<b>Nothing received yet</b><p>Run a test to check the setup. Entries and errors are listed here.</p><button type="button" class="btn" data-tab="test">Go to test</button></div>';
    else h += '<div class="table-scroll"><table class="table--plain"><thead><tr><th>When</th><th>What happened</th><th>Result</th></tr></thead><tbody>' + s.log.map(function (l, i) {
      return '<tr><td>' + esc(l[0]) + '</td><td class="is-long">' + esc(l[1]) + '</td><td>' + (l[3] === 'auth' ? '<button type="button" class="btn" data-tab="setup">Sign in again</button>' : l[2] === 'fail' ? '<button type="button" class="btn" data-act="retry" data-i="' + i + '">' + ico('refresh') + 'Try again</button>' : '<span class="tag tag--' + (l[2] === 'test' ? 'blue">Test' : 'green">Done') + '</span>') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    if (c.id === 'sms') h += '<h4 class="sub">Delivery reports</h4><p class="muted">Each message shows one of these once SMS is connected.</p><div class="row"><span class="tag">Queued</span><span class="tag tag--blue">Sent</span><span class="tag tag--green">Delivered</span><span class="tag tag--red">Failed, with the reason</span></div>';
    if (c.kind !== 'calendar') h += '<div class="row"><a class="btn" href="#events">' + ico('clock') + 'See the event log</a></div>';
    if (s.status !== 'Ready to connect') h += '<div class="row"><button type="button" class="btn btn--danger" data-perm="settings" data-act="disconnect">Disconnect</button></div>';
    return h;
  }

  var enq = d.getElementById('enquiry-rules');
  if (enq) enq.addEventListener('change', function (e) { e.stopPropagation(); if (enquiryChange(e.target)) setTimeout(drawEnquiry, 0); });
  window.addEventListener('hashchange', function () { if (location.hash === '#events') drawEnquiry(); });
  d.addEventListener('vb:ai', function () { drawEnquiry(); if (location.hash === '#connector') render(); });
  window.addEventListener('load', drawEnquiry);

  var PANELS = { setup: setup, map: mapping, rules: rules, test: test, history: history };
  function mark(c) {
    var m = $('#v-connectors .conn[data-conn="' + c.id + '"] .conn-top > :first-child');
    return m ? m.outerHTML : '<span class="tile tile--brand">' + ico('globe') + '</span>';
  }

  function render() {
    var c = C[current], s = state(current);
    view.setAttribute('aria-label', c.name + ' connector');
    $('#conn-crumb').textContent = c.name;
    $('#conn-title').textContent = c.name;
    $('#conn-status').innerHTML = statusTag(s.status);
    root.innerHTML = '<div class="card stack gap-md"><div class="row row--lg">' + mark(c) + '<div class="stack"><b>' + esc(c.name) + '</b><span class="muted">' + (c.kind === 'calendar' ? 'Calendar' : c.kind === 'message' || c.kind === 'chat' ? 'Messaging' : 'Leads come in') + '. You can stop and come back at any time.</span></div></div>' +
      '<div class="tabs" role="tablist" aria-label="Connector steps">' + tabsFor(c).map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (s.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="stack gap-md" role="tabpanel">' + PANELS[s.tab](c, s) + '</div></div>';
    if (window.velbeeSelect) $$('select.select', root).forEach(window.velbeeSelect);
    var sel = $('.tabs [aria-selected="true"]', root); if (sel) sel.parentNode.scrollLeft = sel.getBoundingClientRect().left - sel.parentNode.getBoundingClientRect().left - 40;
  }

  /* ---------- the list page shows each connector's status ---------- */
  function refreshList() {
    var ready = 0, on = 0, bad = 0;
    $$('#v-connectors .conn[data-conn]').forEach(function (card) {
      var s = state(card.dataset.conn), btn = $('button', card);
      $('.conn-top .tag', card).outerHTML = statusTag(s.status);
      var live = s.status !== 'Ready to connect';
      btn.textContent = live ? 'Manage' : 'Connect'; btn.classList.toggle('btn--primary', !live);
      if (s.status === 'Connected') on++; else if (s.status === 'Needs attention') bad++; else if (!live) ready++;
    });
    var waiting = $$('#v-connectors .conn[data-conn]').length - on - ready - bad;
    $('#conn-count').textContent = (on ? on + ' connected, ' : '') + (bad ? bad + ' needs attention, ' : '') + (waiting ? waiting + ' waiting, ' : '') + ready + ' ready to connect';
    if (shown !== 'All') filterList();
  }
  var shown = 'All';
  function filterList() {
    $$('#v-connectors .conn').forEach(function (card) { var t = $('.conn-top .tag', card).textContent; card.hidden = shown !== 'All' && (shown === 'Waiting' ? t.indexOf('Waiting') !== 0 : t !== shown); });
    $$('#v-connectors h4.sub').forEach(function (h) { var g = h.nextElementSibling; h.hidden = g.hidden = !$$('.conn', g).some(function (c) { return !c.hidden; }); });
    var none = d.getElementById('conn-none'), empty = !$$('#v-connectors .conn').some(function (c) { return !c.hidden; });
    if (none) none.remove();
    if (empty) bar.insertAdjacentHTML('afterend', '<div class="card t-gap" id="conn-none"><div class="state">' + ico('bolt') + '<b>' + (shown === 'Connected' ? 'No connector has carried real traffic yet' : 'No connector is ' + shown.toLowerCase()) + '</b><p>' + (shown === 'Connected' ? 'Open a connector, finish the setup and turn it on. It shows Connected after its first real lead or message.' : 'Choose All to see every connector.') + '</p></div></div>');
  }
  var bar = d.getElementById('conn-filter');
  if (bar) bar.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    e.stopPropagation(); shown = b.textContent;
    $$('.chip', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    filterList();
  });

  function open(id) { current = id; var s = state(id); var k = C[id].kind; s.tab = s.status === 'Ready to connect' || k === 'calendar' || k === 'chat' || id === 'whatsapp' || id === 'capture' || id === 'webhooks' || (C[id].auth && s.auth !== 'ok') ? 'setup' : s.status === 'Needs attention' ? 'history' : 'map'; s.errors = {}; render(); location.hash = 'connector'; }

  $$('#v-connectors .conn[data-conn]').forEach(function (card) {
    $('button', card).addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(card.dataset.conn); });
  });

  /* ---------- keep what is typed ---------- */
  function read(el) {
    var s = state(current), name = el.name, tr = el.closest('tr[data-i]'), mt = el.closest('tr[data-m]'), tp = el.closest('[data-t]');
    if (!name) return;
    if (name.indexOf('ag:') === 0) s.agents[name.slice(3)] = el.value;
    else if (/^team\d$/.test(name)) s.numbers[+name.slice(4)][1] = el.value;
    else if (tr) {
      s.map[tr.dataset.i][name] = el.value; if (name === 'ours') s.map[tr.dataset.i].ai = false;
    } else if (mt) s.match[mt.dataset.m][name === 'project' ? 1 : 0] = el.value;
    else if (tp) { var t = s.templates[tp.dataset.t]; if (name === 'dlt') { t.dltId = el.value; t.status = /^\d{19}$/.test(el.value.trim()) ? 'DLT ID added' : 'Add DLT ID'; } else t.vars[+name.slice(3)] = el.value; }
    else if (s.tab === 'rules') s.rules[name] = el.type === 'checkbox' ? el.checked : el.value;
    else if (s.tab === 'setup') s.values[name] = el.value;
  }
  root.addEventListener('input', function (e) { e.stopPropagation(); read(e.target); });
  root.addEventListener('change', function (e) {
    e.stopPropagation();
    if (enquiryChange(e.target)) { setTimeout(render, 0); return; }
    read(e.target);
    if (/^(ours|provider|comments)$/.test(e.target.name)) { state(current).errors = {}; setTimeout(render, 0); }
  });

  /* ---------- checks: each says what to do next ---------- */
  function checkSetup(c, s) {
    s.errors = {};
    needsFor(c, s).forEach(function (n) {
      var v = (s.values[n.key] || '').trim();
      if (!v && !n.optional) s.errors[n.key] = 'Enter the ' + n.label.replace(/^[A-Z](?=[a-z])/, function (x) { return x.toLowerCase(); }) + ' to continue.';
      else if (v && /^(url|site)$/.test(n.key) && !/^https:\/\/[^\s.]+\.[^\s]+$/.test(v)) s.errors[n.key] = 'Start the address with https://';
      else if (v && n.key === 'manager' && !/^\S+@\S+\.\S+$/.test(v)) s.errors[n.key] = 'Enter an email such as name@company.com';
      else if (v && n.key === 'sender' && !/^[A-Za-z]{6}$/.test(v)) s.errors[n.key] = 'Enter exactly six letters.';
    });
    return !Object.keys(s.errors).length;
  }
  function checkMap(c, s) {
    s.errors = {};
    if (c.kind === 'message') {
      s.templates.forEach(function (t) { if (t.vars.indexOf('Choose a field') > -1) s.errors.map = 'Choose a field for every blank in ' + t.name + '.'; });
      return !s.errors.map;
    }
    var used = {};
    s.map.forEach(function (r) {
      if (!String(r.theirs).trim()) s.errors.map = 'Enter a name for the new field, or remove that row.';
      if (REPEATABLE.indexOf(r.ours) === -1) { if (used[r.ours]) s.errors.map = r.ours + ' is matched twice. Choose a different field for one of them.'; used[r.ours] = 1; }
    });
    var needed = c.optionalPhone ? ['Buyer name'] : ['Buyer name', 'Phone'];
    needed.forEach(function (n) { if (!used[n]) s.errors.map = 'Match one field to ' + n + '. VelBEE needs it to make a lead.'; });
    return !s.errors.map;
  }
  function allGood(c, s) {
    if (needsPermission(c, s)) return false;
    if (!checkSetup(c, s)) { s.tab = 'setup'; render(); say('Finish the set up first.'); return false; }
    if (c.kind !== 'chat' && !checkMap(c, s)) { s.tab = 'map'; render(); say('Fix the field mapping first.'); return false; }
    return true;
  }
  function go(tab) { var s = state(current); s.tab = tab; render(); var p = $('.tabs [aria-selected="true"]', root); if (p) p.focus(); }

  var confirmBox = d.createElement('dialog'); confirmBox.className = 'modal modal--sm'; confirmBox.setAttribute('aria-labelledby', 'conn-off-h');
  confirmBox.innerHTML = '<div class="modal-head"><h3 id="conn-off-h">Disconnect?</h3></div><div class="modal-body"><p>Nothing new will arrive from this connector. Leads already in VelBEE stay, and your field mapping is kept.</p></div><div class="modal-foot"><button type="button" class="btn" data-no>Cancel</button><button type="button" class="btn btn--danger" data-yes>Disconnect</button></div>';
  d.body.appendChild(confirmBox);
  confirmBox.addEventListener('click', function (e) {
    e.stopPropagation();
    if (e.target === confirmBox || e.target.closest('[data-no]')) confirmBox.close();
    else if (e.target.closest('[data-yes]')) { var s = state(current); s.status = 'Ready to connect'; s.tab = 'setup'; s.auth = 'none'; s.tested = false;confirmBox.close(); render(); refreshList(); say(C[current].name + ' is disconnected.'); }
  });

  root.addEventListener('click', function (e) {
    if (e.target.closest('.dd')) return; /* the dropdown handles itself */
    e.stopPropagation();
    var mail = e.target.closest('a[data-mail]');
    if (mail) { var cc = C[current]; mail.href = 'mailto:' + encodeURIComponent(state(current).values.manager || '') + '?subject=' + encodeURIComponent('Send our enquiries to VelBEE') + '&body=' + encodeURIComponent(cc.request); say('Opening your email app.'); return; }
    var t = e.target.closest('button'); if (!t) return;
    var c = C[current], s = state(current), U = window.vbUI;
    if (t.dataset.tab) { s.errors = {}; return go(t.dataset.tab); }
    var act = t.dataset.act;
    if (act === 'reveal') { var p = $('input', t.closest('.input-group')), hidden = p.type === 'password'; p.type = hidden ? 'text' : 'password'; t.textContent = hidden ? 'Hide' : 'Show'; }
    else if (act === 'copy' || act === 'copyrequest') {
      var text = act === 'copy' ? c.address : c.request;
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { say('Copied.'); }, function () { say('Select the text and copy it.'); });
      else say('Select the text and copy it.');
    }
    else if (act === 'importfile') location.hash = 'import';
    else if (act === 'numbers') location.hash = 'numbers';
    else if (act === 'templates') location.hash = 'templates';
    else if (act === 'authsign') signinMeta(c, s);
    else if (act === 'authexpire') { s.auth = 'expired'; s.before = s.status; s.status = 'Needs attention'; s.log.unshift(['Just now', 'Meta sign-in expired', 'fail', 'auth']); render(); refreshList(); }
    else if (act === 'authout') U.ask('Sign out of Meta?', 'Nothing new will arrive until you sign in again. Your settings are kept.', 'Sign out', function () { s.auth = 'none'; s.status = 'Ready to connect'; s.tested = false; render(); refreshList(); say('Signed out of Meta.'); });
    else if (act === 'newsecret') U.ask('Replace the signing secret?', 'The old secret stops working at once. Calls signed with it are refused until your system uses the new one.', 'Replace secret', function () {
      s.secret = 'whsec_sample_' + Math.floor(1000 + Math.random() * 9000); s.replaced = '13 December 2026 by Ravi Kumar'; s.log.unshift(['Just now', 'Signing secret replaced', 'ok']); render();
      U.form({ title: 'Your new signing secret', sm: true, body: '<p>Copy it into your system now.</p><pre class="payload">' + esc(s.secret) + '</pre>' });
    });
    else if (act === 'savesetup') { if (needsPermission(c, s)) return; if (checkSetup(c, s)) { say('Set up saved.'); go(tabsFor(c)[1][0]); } else { render(); var bad = $('[aria-invalid="true"]', root); if (bad) bad.focus(); } }
    else if (act === 'addrow') { s.map.push({ theirs: '', sample: '', ours: 'Do not import', fallback: '', custom: true }); render(); var inputs = $$('input[name="theirs"]', root); inputs[inputs.length - 1].focus(); }
    else if (act === 'removerow') { s.map.splice(+t.closest('tr').dataset.i, 1); s.errors = {}; render(); }
    else if (act === 'resetmap') { s.map = c.map.map(function (r) { return { theirs: r.theirs, sample: r.sample, ours: r.ours, fallback: r.fallback }; }); s.errors = {}; render(); say('Suggested mapping is back.'); }
    else if (act === 'addmatch') { s.match.push(['', 'Do not match']); render(); var names = $$('input[name="their-match"]', root); names[names.length - 1].focus(); }
    else if (act === 'savemap') { if (checkMap(c, s)) { say('Mapping saved.'); go('rules'); } else { render(); $('[role="alert"]', root).scrollIntoView({ block: 'nearest' }); } }
    else if (act === 'saverules') { say('Rules saved.'); go('test'); }
    else if (act === 'runtest') { if (!allGood(c, s)) return; s.tested = true; s.log.unshift(['Just now', 'Test ' + (c.kind === 'message' || c.kind === 'chat' ? 'message' : 'lead') + ' checked', 'test']); render(); say('Test finished. Nothing is sent in the prototype.'); }
    else if (act === 'turnon') {
      if (!allGood(c, s)) return;
      if (!s.tested) { say('Run a test first.'); return; }
      s.status = 'Waiting for first lead'; render(); refreshList(); say(c.name + ' is on. It shows Connected after the first real one arrives.');
    }
    else if (act === 'retry') { s.log[+t.dataset.i] = ['Just now', s.log[+t.dataset.i][1].split(' not sent')[0] + ': still waiting for approval', 'fail']; render(); say('Still waiting for approval. Try again after Meta approves it.'); }
    else if (act === 'disconnect') confirmBox.showModal();
    else if (act === 'gotest') go('test');
    else if (act === 'copyval') U.copy($('input', t.closest('.input-group')).value);
    else if (act === 'health') say('Not checked yet. The number is ready to connect, so there is nothing to check.');
    else if (act === 'media') U.form({ title: 'Send a test picture', ok: 'Send test', values: {}, body: '<div class="field"><span class="label">Your own WhatsApp number</span><input class="input" name="to" type="tel" aria-label="Your own WhatsApp number" value="98480 55210"></div>', run: function (v) { if (String(v.to).replace(/\D/g, '').length !== 10) return 'Enter a 10 digit number.'; say('Test queued. The prototype sends nothing.'); } });
    else if (act === 'sync') { s.synced = 'Just now'; if (!s.templates.some(function (x) { return x.name === 'visit_feedback'; })) s.templates.push({ name: 'visit_feedback', status: 'Approved', text: 'Hi {{1}}, how was your visit to {{2}}?', vars: ['Buyer name', 'Project'], dltId: '' }); render(); say('Templates synced from the sample data.'); }
    else if (act === 'delnum') U.ask('Remove ' + s.numbers[+t.dataset.i][0] + '?', 'Chats stay in the inbox. Nothing new arrives on this number.', 'Remove number', function () { s.numbers.splice(+t.dataset.i, 1); render(); say('Number removed.'); });
    else if (act === 'signup') signup(s);
    else if (act === 'newkey') U.ask('Make a new key?', 'The old key stops working. Update the address at your provider straight after.', 'Make a new key', function () { s.hook = 'n' + Math.floor(1000 + Math.random() * 9000); render(); say('New key made.'); });
    else if (act === 'payload') U.form({ title: 'Sample call received', body: '<pre class="payload">' + esc(JSON.stringify({ CallFrom: '+919876543210', CallTo: '+914040001200', Status: 'no-answer', Duration: 0 }, null, 2)) + '</pre><dl class="facts"><dt>Buyer phone</dt><dd>+91 98765 43210</dd><dt>Result</dt><dd>Missed</dd><dt>Would be given to</dt><dd>Ravi Kumar, by lead rules</dd></dl><p class="note">Nothing was saved. This is how your mapping reads the call.</p>' });
    else if (act === 'makekey') U.form({ title: 'Make a capture key', ok: 'Make key', values: { n: '' }, body: function (v) { return '<div class="field"><span class="label">Name for this key</span><input class="input" name="n" aria-label="Name for this key" placeholder="For example: Landing page" value="' + esc(v.n) + '"></div>'; }, run: function (v) { if (!v.n.trim()) return 'Name the key, so you know which system uses it.'; var end = Math.floor(1000 + Math.random() * 9000); s.keys.push([v.n.trim(), String(end), '13 Dec 2026 by Ravi Kumar', 'Not used yet']); render(); U.form({ title: 'Your new key', sm: true, body: '<p>Copy it now. It is shown only once.</p><pre class="payload">vbk_sample_' + end + '</pre>' }); return true; } });
    else if (act === 'revoke') U.ask('Revoke the ' + s.keys[+t.dataset.i][0] + ' key?', 'Calls that use it are refused from now.', 'Revoke key', function () { s.keys.splice(+t.dataset.i, 1); render(); say('Key revoked.'); });
    else if (act === 'plugin') window.vbFile.zip('velbee-connect-sample.zip', [{ name: 'install-steps.txt', data: 'VelBEE Connect\n1. In WordPress, open Plugins, Add new, Upload.\n2. Choose the VelBEE Connect zip.\n3. Activate it and paste your capture key.\nThe plugin file itself comes with the real product.' }]);
    else if (act === 'learn') U.form({ title: 'First leads received', ok: 'Use these field names', body: '<p class="muted">What ' + esc(c.name) + ' sends, before mapping. Sample data.</p><pre class="payload">' + esc(JSON.stringify(c.map.reduce(function (o, r) { o[r.theirs] = r.sample; return o; }, {}), null, 2)) + '</pre>', run: function () { c.map.forEach(function (r) { if (!s.map.some(function (x) { return x.theirs === r.theirs; })) s.map.push({ theirs: r.theirs, sample: r.sample, ours: r.ours, fallback: r.fallback }); }); render(); say('Field names taken from the received leads.'); } });
    else if (act === 'calsign') signin(c, s);
    else if (act === 'calsync') { s.log.unshift(['Just now', 'Sync checked', 'test']); render(); say('Synced the sample calendar.'); }
    else if (act === 'calerror') { s.status = 'Needs attention'; s.log.unshift(['Just now', 'Calendar access was removed', 'fail']); render(); refreshList(); }
  });

  /* the provider's own window, stood in for by a pop-up */
  function signup(s) {
    var step = 0, STEPS = ['Sign in with Facebook', 'Choose your business account', 'Add and verify the phone number'];
    window.vbUI.form({ title: 'Connect WhatsApp with Meta', ok: function () { return step < 3 ? 'Continue' : step === 3 ? 'Finish' : 'Try again'; }, values: { num: '' },
      body: function (v) {
        if (step === 4) return '<div class="alert alert--red">' + ico('alert') + '<div>Meta did not finish the connection. Nothing was changed. Check you are an admin of the business account, then try again.</div></div>';
        var list = '<ol class="stack">' + STEPS.map(function (x, i) { return '<li>' + (i < step ? '<span class="tag tag--green">Done</span> ' : i === step ? '<span class="tag tag--amber">Now</span> ' : '') + x + '</li>'; }).join('') + '</ol>';
        return '<p class="muted">In the real product this is Meta’s own window. Nothing is sent here.</p>' + list + (step === 2 ? '<div class="field"><span class="label">Phone number</span><input class="input" name="num" type="tel" aria-label="Phone number" value="' + esc(v.num) + '"></div>' : '') + (step < 3 ? '<div class="row"><button type="button" class="btn btn--ghost" data-act="fail">Preview a failure</button></div>' : '<div class="alert alert--green">' + ico('check') + '<div>Meta returned the account and number. It shows as checked after its first real message.</div></div>');
      },
      click: function (a, i, t, draw) { if (a === 'fail') { step = 4; draw(''); } },
      run: function (v) {
        if (step === 4) { step = 0; return ''; }
        if (step === 2 && String(v.num).replace(/\D/g, '').length !== 10) return 'Enter the 10 digit number.';
        if (step === 2 && s.numbers.length >= 3) return 'Your plan allows 3 numbers. Remove one, or change plan.';
        if (step === 2) s.numbers.push(['+91 ' + v.num, 'All teams', 'New']);
        if (step < 3) { step++; return ''; }
        render(); say('Number added.');
      } });
  }
  function signin(c, s) {
    var failed = false;
    window.vbUI.form({ title: 'Sign in with ' + c.maker, ok: function () { return failed ? 'Try again' : 'Allow'; },
      body: function () { return failed ? '<div class="alert alert--red">' + ico('alert') + '<div>' + c.maker + ' did not give access. Try again and press Allow.</div></div>' : '<p class="muted">In the real product this is ' + c.maker + '’s own window.</p><p>VelBEE asks to see your busy times and to add and change site visits.</p><div class="row"><button type="button" class="btn btn--ghost" data-act="fail">Preview a failure</button></div>'; },
      click: function (a, i, t, draw) { if (a === 'fail') { failed = true; draw(''); } },
      run: function () { if (failed) { failed = false; return ''; } s.status = 'Waiting for first sync'; s.log.unshift(['Just now', 'Signed in', 'ok']); render(); refreshList(); say(c.name + ' is signed in. It shows Connected after the first sync.'); } });
  }

  render(); refreshList();
})();
