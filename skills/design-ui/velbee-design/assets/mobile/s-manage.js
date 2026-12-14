/* Manage: automation, store, team tools (leave, expenses, support, people) and company settings. */
(function () {
  var D = M.data, esc = M.esc, ico = M.ico;
  var enc = encodeURIComponent;
  var ME = D.me.name;
  var PROJECTS = D.projects.map(function (p) { return p.name; });
  var TEAM = D.team;

  /* ---------- shared bits ---------- */
  var S = {}, ON = {}, HOOK = {};
  function paint() { M.paint(); }
  function act(id, fn) { M.act('mng_' + id, function (el) { fn(el.dataset.arg, el); }); }
  function sheet(id, fn) { M.sheet('mng_' + id, fn); }
  function menu(id, fn) { M.menu('mng_' + id, fn); }
  function open(id, arg) { M.show(M.sheets['mng_' + id](arg)); }
  function ask(title, text, ok, done, fn) {
    M.show({ title: title, body: '<p>' + esc(text) + '</p>', ok: ok, center: true, danger: /delete|remove|cancel|deactivate|disable|decline|reject|off|unlink|sign out/i.test(ok), done: done, onOk: function () { if (fn) fn(); paint(); } });
  }
  function reauth(what, fn) {
    M.show({ title: 'Confirm it is you', body: '<p class="m-muted">Enter your password to ' + esc(what) + '.</p>' + M.form(M.field('Password', { type: 'password', req: true, name: 'pw' })), ok: 'Confirm', onOk: function () { fn(); paint(); } });
  }
  act('seg', function (arg) { var i = arg.indexOf(':'); S[arg.slice(0, i)] = arg.slice(i + 1); paint(); });
  function seg(key, list) {
    return '<div class="m-seg" role="tablist">' + list.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (S[key] === t[0]) + '" data-act="mng_seg" data-arg="' + esc(key + ':' + t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>';
  }
  function chips(key, list) {
    return '<div class="m-chips">' + list.map(function (c) { return '<button type="button" class="chip" aria-pressed="' + (S[key] === c) + '" data-act="mng_seg" data-arg="' + esc(key + ':' + c) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
  }
  /* keep the chosen chip and segment in view after a repaint */
  function keepChips(box) {
    [].forEach.call(box.querySelectorAll('.m-chips [aria-pressed="true"], .m-seg [aria-selected="true"]'), function (b) {
      var p = b.parentNode, x = b.offsetLeft - p.offsetLeft;
      if (x + b.offsetWidth > p.clientWidth) p.scrollLeft = x - 24;
    });
  }
  function tog(key, title, sub) {
    return '<label class="m-row"><span class="m-grow"><b>' + esc(title) + '</b>' + (sub ? '<span class="m-sub">' + esc(sub) + '</span>' : '') + '</span><span class="switch"><input type="checkbox" role="switch" data-act="mng_tog" data-arg="' + esc(key) + '"' + (ON[key] ? ' checked' : '') + ' aria-label="' + esc(title) + '"></span></label>';
  }
  act('tog', function (key, el) {
    ON[key] = el.checked;
    var h = HOOK[key.split(':')[0]];
    if (h) h(key, el.checked, el); else M.toast(el.getAttribute('aria-label') + (el.checked ? ': on' : ': off'));
    paint();
  });
  function money(n) { return (n < 0 ? '-₹' : '₹') + Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function cash(n) { return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); }
  function note(t) { return '<p class="m-muted">' + esc(t) + '</p>'; }
  function dot(t) { return /\.$/.test(t) ? t : t + '.'; }
  /* lets a long web address break at its slashes */
  function brk(u) { return u.replace(/([\/.?=-])/g, '$1\u200b'); }
  function none(icon, title, text, button) { return '<div class="m-state">' + M.tile(icon) + '<h2>' + esc(title) + '</h2><p class="m-muted">' + esc(text) + '</p>' + (button || '') + '</div>'; }
  function group(title, rows, link) { return M.head(title, link) + M.list(rows); }
  function end(a, b) { return '<b>' + esc(a) + '</b>' + (b || ''); }
  function copy(what) { M.toast(what + ' copied'); }
  act('copy', copy);
  act('say', function (t) { M.toast(t); });
  function card(body, kind) { return '<section class="m-card' + (kind ? ' m-card--' + kind : '') + '">' + body + '</section>'; }
  var stack = 'style="display:grid;gap:var(--space-xs)"';
  var between = 'style="display:flex;justify-content:space-between;align-items:center;gap:var(--space-sm)"';
  function meter(label, a, b, unit) {
    var pc = Math.round(a / b * 100);
    return '<div ' + stack + '><div ' + between + '><span>' + esc(label) + '</span><span class="m-muted">' + a.toLocaleString('en-IN') + ' of ' + b.toLocaleString('en-IN') + (unit || '') + '</span></div>' + M.progress(Math.min(100, pc), label + ' used ' + pc + '%') + '</div>';
  }
  function input(label, id, value, placeholder) { return '<input class="input" id="' + id + '" aria-label="' + esc(label) + '" value="' + esc(value || '') + '" placeholder="' + esc(placeholder || '') + '" autocomplete="off">'; }
  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  /* typed text survives a repaint */
  document.addEventListener('input', function (e) { if (e.target.id && e.target.id.indexOf('mng-') === 0) S[e.target.id] = e.target.value; });

  /* ================================================================ automation */
  var TRIGGERS = ['A lead is created', 'The stage changes', 'A lead is assigned', 'A tag is added', 'A site visit is booked', 'A site visit is completed', 'The buyer does not show for a visit', 'A task is overdue', 'No reply for some days', 'No activity for some days', 'A call is missed'];
  var MSG = ['Welcome with price list', 'Visit reminder', 'Follow up after visit', 'Missed call reply', 'Booking thank you'];
  var TAGS = ['NRI', 'Investor', 'Ready to move', 'Site visit asked', 'Do not disturb'];
  var PEOPLE = ['Next person in turn', 'Lead owner', 'Sales manager', 'Ravi Kumar', 'Sneha N.', 'Sanjay Rao'];
  var STEPS = { send: ['Send a message', 'send'], sequence: ['Add to sequence', 'checks'], assign: ['Assign the lead', 'user'], stage: ['Move to a stage', 'chart'], task: ['Add a task', 'check'], tag: ['Add a tag', 'tag'], untag: ['Remove a tag', 'tag'], notify: ['Notify someone', 'bell'], webhook: ['Call a web address', 'globe'], wait: ['Wait', 'clock'], branch: ['Branch: yes or no', 'sort'], ai: ['AI step', 'star'], stop: ['Stop the rule', 'x'] };
  function step(t, o) { return Object.assign({ t: t, ch: 'WhatsApp', template: MSG[0], to: 'Next person in turn', stage: 'Contacted', title: 'Call the buyer', due: 'Within 15 minutes', tag: TAGS[0], who: 'Sales manager', text: '', url: 'https://', n: '2', unit: 'hours', field: 'Score', op: 'is', value: 'Hot', yes: [], no: [], kind: 'Classify', out: 'Intent', seq: 'Lake Vista launch drip' }, o || {}); }
  function stepText(s) {
    return { send: function () { return 'Send “' + s.template + '” on ' + s.ch; }, sequence: function () { return 'Add to the sequence “' + s.seq + '”'; }, assign: function () { return 'Assign to ' + s.to.toLowerCase(); }, stage: function () { return 'Move to stage ' + s.stage; },
      task: function () { return s.title + ', ' + s.due.toLowerCase(); }, tag: function () { return 'Add the tag ' + s.tag; }, untag: function () { return 'Remove the tag ' + s.tag; }, notify: function () { return 'Tell ' + s.who.toLowerCase() + (s.text ? ': ' + s.text : ''); },
      webhook: function () { return 'Call ' + s.url; }, wait: function () { return 'Wait ' + s.n + ' ' + (s.n === '1' ? s.unit.replace(/s$/, '') : s.unit); }, branch: function () { return 'If ' + phrase(s); }, ai: function () { return s.kind + ', saved in “' + s.out + '”. A person confirms'; }, stop: function () { return 'Stop here'; } }[s.t]();
  }
  function phrase(c) { return c.field === 'Budget, in lakh' ? 'budget ' + c.op + ' ₹' + c.value + ' L' : c.field.toLowerCase() + ' ' + c.op + ' ' + c.value; }
  function rule(id, name, trigger, o) { return Object.assign({ id: id, name: name, trigger: trigger, on: false, paused: '', project: 'All projects', quiet: '9 pm to 9 am, send next morning', conds: [], steps: [], version: 1, versions: [[1, '20 November, Sneha N.']], runs: 0, last: 'Not run yet', dirty: false }, o || {}); }
  var rules = [
    rule('r1', 'Welcome a new portal lead', TRIGGERS[0], { on: true, runs: 96, last: 'Today, 9:41 am', version: 3, versions: [[3, '4 December, Ravi Kumar'], [2, '20 November, Sneha N.'], [1, '20 November, Sneha N.']], conds: [{ field: 'Source', op: 'is', value: '99acres' }, { field: 'Budget, in lakh', op: 'is above', value: '60' }],
      steps: [step('send'), step('assign'), step('task'), step('wait'), step('branch', { yes: [step('notify', { text: 'Hot lead waiting' })], no: [step('tag', { tag: 'Site visit asked' })] })] }),
    rule('r2', 'Site visit reminders', TRIGGERS[4], { on: true, runs: 41, last: 'Today, 8:00 am', version: 2, versions: [[2, '4 December, Ravi Kumar'], [1, '20 November, Sneha N.']], steps: [step('send', { template: MSG[1] })] }),
    rule('r3', 'No reply in 3 days', TRIGGERS[8], { on: true, runs: 38, last: 'Yesterday, 6:00 pm', steps: [step('task', { title: 'Call the buyer again', due: 'Today' }), step('wait', { n: '1', unit: 'days' }), step('notify', { text: 'Follow-up is still open' })] }),
    rule('r4', 'Missed call follow-up', TRIGGERS[10], { runs: 37, last: 'Today, 10:12 am', paused: 'It failed 10 times in a row: SMS is ready to connect, not set up yet.', steps: [step('send', { ch: 'SMS', template: MSG[3] }), step('task', { title: 'Call back' })] }),
    rule('r5', 'Thank the buyer after booking', TRIGGERS[1], { steps: [step('send', { template: MSG[4] }), step('task', { title: 'Share the payment plan', due: 'Today' })] })
  ];
  var nextRule = 6, pausedAll = false;
  function ruleOf(id) { return rules.filter(function (r) { return r.id === id; })[0] || rules[0]; }
  function trigText(r) { return r.trigger === TRIGGERS[8] ? 'No reply for ' + (r.days || 3) + ' days' : r.trigger === TRIGGERS[1] ? 'The stage changes to ' + (r.stage || 'Booked') : r.trigger; }
  function ruleState(r) { return r.paused ? ['Auto-paused', 'red'] : pausedAll ? ['Paused', 'amber'] : r.on ? ['On', 'green'] : r.version ? ['Off', ''] : ['Draft', '']; }
  function addRule(name, trigger, steps, why) {
    var r = rule('r' + nextRule++, name, trigger, { steps: steps, version: 0, versions: [], dirty: true, why: why });
    rules.push(r); M.go('rule/' + r.id); return r;
  }
  var RECIPES = [
    ['First message to a new lead', 'Welcome template on WhatsApp, then a call task.', 'bolt', 0, function () { return [step('send'), step('assign'), step('task')]; }],
    ['Missed call', 'Message the caller and make a task for the owner.', 'phone', 10, function () { return [step('send', { ch: 'SMS', template: MSG[3] }), step('task', { title: 'Call back' })]; }],
    ['No reply follow-up', 'Call task after 3 quiet days. Cancels if the buyer replies.', 'chat', 8, function () { return [step('task', { title: 'Call the buyer again', due: 'Today' }), step('wait', { n: '1', unit: 'days' }), step('notify', { text: 'Follow-up is still open' })]; }],
    ['Visit reminder', 'Reminds the buyer before a site visit.', 'calendar', 4, function () { return [step('send', { template: MSG[1] })]; }],
    ['After a site visit', 'Thanks the buyer and asks for feedback.', 'star', 5, function () { return [step('wait', { n: '3' }), step('send', { template: MSG[2] }), step('task', { title: 'Ask how the visit went', due: 'Tomorrow' })]; }]
  ];
  var ideas = [
    { title: 'Make a call task when a lead asks for a visit', why: 'Your team made this task by hand 14 times last week.', trigger: 3, steps: function () { return [step('task', { title: 'Call to fix the visit time', due: 'Within 1 hour' })]; } },
    { title: 'Tag overseas buyers as NRI', why: 'Sneha N. added this tag by hand 9 times this month.', trigger: 0, steps: function () { return [step('ai', { out: 'Buyer lives abroad' }), step('tag', { tag: 'NRI' })]; } }
  ];
  act('newrule', function () { addRule('New rule', TRIGGERS[0], []); });
  act('recipe', function (i) { var x = RECIPES[i]; addRule(x[0], TRIGGERS[x[3]], x[4](), 'This draft comes from a recipe. Check each step, then save.'); });
  act('accept', function (i) { var x = ideas.splice(+i, 1)[0]; addRule(x.title, TRIGGERS[x.trigger], x.steps(), 'This draft comes from a suggestion. Check each step, then save.'); });
  act('dismiss', function (i) { ideas.splice(+i, 1); paint(); M.toast('Suggestion dismissed'); });
  act('draft', function () {
    var text = val('mng-sentence'), t = text.toLowerCase();
    if (!text) return M.toast('Type the rule in your own words first');
    var type = /no (reply|response)|not repl/.test(t) ? 8 : /no activity|quiet|idle/.test(t) ? 9 : /missed call/.test(t) ? 10 : /visit/.test(t) ? 4 : /new (lead|enquiry)|lead (comes|arrives)/.test(t) ? 0 : /booked|booking|stage/.test(t) ? 1 : -1;
    var steps = [];
    if (/whatsapp|message|sms|send|remind/.test(t)) steps.push(step('send', { ch: /sms/.test(t) ? 'SMS' : 'WhatsApp' }));
    if (/assign/.test(t)) steps.push(step('assign'));
    if (/task|call|follow up/.test(t)) steps.push(step('task', { due: 'Today' }));
    if (/tell|notify|alert/.test(t)) steps.push(step('notify', { text: 'Please check this lead' }));
    if (type < 0) return M.toast('Say when it should happen, such as “when a new lead comes”');
    if (!steps.length) return M.toast('Say what should happen, such as “create a call task”');
    S['mng-sentence'] = '';
    addRule(text.length > 40 ? text.slice(0, 37) + '...' : text, TRIGGERS[type], steps, 'This draft was made from your sentence. Check each step before you save.');
  });
  act('resume', function (id) { var r = ruleOf(id); r.paused = ''; r.on = true; paint(); M.toast(r.name + ' is on again'); });
  act('pauseall', function () {
    if (pausedAll) { pausedAll = false; paint(); return M.toast('Rules are running again'); }
    ask('Pause all rules?', 'No rule runs and no automatic message goes out until you resume.', 'Pause all', 'All rules are paused', function () { pausedAll = true; });
  });
  HOOK.rule = function (key, on) {
    var r = ruleOf(key.split(':')[1]);
    if (on && !r.version) { M.toast('Save the rule before turning it on'); return; }
    r.on = on; if (on) r.paused = ''; M.toast(r.name + (on ? ' is on' : ' is off'));
  };
  menu('automore', function () {
    return { title: 'Automation', items: [{ icon: pausedAll ? 'play' : 'minus', label: pausedAll ? 'Resume all rules' : 'Pause all rules', run: function () { M.acts.mng_pauseall({ dataset: {} }); } }, { icon: 'clock', label: 'Run history', go: 'runs' }] };
  });
  function pausedBanner() { return pausedAll ? M.banner('All rules are paused. Nothing runs until you resume.', 'amber', 'alert') : ''; }

  M.screen('automations', {
    group: 'Grow', title: 'Automation', tab: 'more', ws: ['automations'],
    sub: function () { return rules.length + ' rules, ' + rules.filter(function (r) { return r.on && !r.paused; }).length + ' on, ' + rules.reduce(function (n, r) { return n + r.runs; }, 0) + ' runs this week'; },
    actions: [{ icon: 'clock', label: 'Run history', go: 'runs' }, { icon: 'dots', label: 'More automation actions', menu: 'mng_automore' }],
    body: function () {
      var h = pausedBanner();
      rules.filter(function (r) { return r.paused; }).forEach(function (r) {
        h += card('<div ' + stack + '><div ' + between + '><b>' + esc(r.name) + '</b>' + M.tag('Auto-paused', 'red') + '</div>' + note(r.paused) + M.btns([M.btn('Set up SMS', { go: 'connector/sms' }), M.btn('Resume', { act: 'mng_resume', arg: r.id })]) + '</div>');
      });
      h += M.head('Your rules') + M.list(rules.map(function (r) {
        var s = ruleState(r), on = r.on && !r.paused;
        return '<div class="m-row"><button type="button" class="m-grow" data-go="rule/' + r.id + '" style="border:0;background:none;padding:0;color:inherit;text-align:left;cursor:pointer;min-height:44px"><b>' + esc(r.name) + '</b><span class="m-sub">' + esc(trigText(r)) + '</span><span class="m-tags">' + M.tag(s[0], s[1]) + '<span class="m-muted">' + plural(r.runs, 'run') + ' this week</span></span></button>' +
          '<label class="switch"><input type="checkbox" role="switch" data-act="mng_tog" data-arg="rule:' + r.id + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(r.name) + ' is on"></label></div>';
      }));
      h += card('<div ' + stack + '><div ' + between + '><b>Describe a rule in a sentence</b>' + M.tag('AI drafts, you check', 'violet') + '</div><textarea class="textarea input" id="mng-sentence" rows="2" style="height:auto" aria-label="Describe the rule" placeholder="If there is no reply for two days, create a call task">' + esc(S['mng-sentence'] || '') + '</textarea>' + M.btn('Make a draft', { icon: 'bolt', act: 'mng_draft', block: true }) + '</div>');
      h += group('Ready-made recipes', RECIPES.map(function (x, i) { return M.row({ icon: x[2], tone: 'brand', title: x[0], sub: x[1], act: 'mng_recipe', arg: i, end: ico('plus') }); }));
      if (ideas.length) h += M.head('Suggested from your team’s work') + ideas.map(function (x, i) { return M.ai('Suggested rule, not turned on', x.title + '. ' + x.why, [M.btn('Accept', { icon: 'check', act: 'mng_accept', arg: i }), M.btn('Dismiss', { kind: 'ghost', act: 'mng_dismiss', arg: i })]); }).join('');
      return h + note('Limits for every rule: 5 runs per lead per hour, stops at depth 3, auto-pause after 10 failures in a row.');
    },
    fab: { label: 'New rule', act: 'mng_newrule' },
    empty: ['No rules yet', 'Press New rule, or start from a recipe.', 'New rule', { act: 'mng_newrule' }]
  });

  /* ---------- one rule ---------- */
  var cur = 'r1';
  function R() { return ruleOf(cur); }
  function listAt(r, path) { if (!path) return r.steps; var p = path.split('.'); return r.steps[+p[0]][p[1]]; }
  function at(r, path) { var p = String(path).split('.'); return p.length > 1 ? { list: r.steps[+p[0]][p[1]], i: +p[2] } : { list: r.steps, i: +p[0] }; }
  function changed() { R().dirty = true; paint(); }
  function node(icon, label, text, o, tone) { return M.row(Object.assign({ icon: icon, tone: tone, title: label, sub: text, end: ico('dots') }, o)); }
  function stepRows(list, pre) {
    return list.map(function (s, i) { return node(STEPS[s.t][1], (i ? 'Then: ' : 'First: ') + STEPS[s.t][0], stepText(s), { menu: 'mng_stepmenu', arg: pre + i }); });
  }
  function flow(r) {
    var h = M.list([node('bolt', 'When', trigText(r), { sheet: 'mng_trigger', end: ico('edit') }, 'brand'), node('filter', 'Only if', r.conds.length ? r.conds.map(phrase).join(', and ') : 'Every lead, no conditions', { sheet: 'mng_conds', end: ico('edit') })]);
    if (r.steps.length) h += M.list(stepRows(r.steps, ''));
    r.steps.forEach(function (s, i) {
      if (s.t !== 'branch') return;
      h += '<div style="margin-left:var(--space-lg);display:grid;gap:var(--space-xs)">' + ['yes', 'no'].map(function (k) {
        return '<div ' + stack + '><div>' + M.tag('If ' + k, k === 'yes' ? 'green' : 'amber') + '</div>' + (s[k].length ? M.list(stepRows(s[k], i + '.' + k + '.')) : note('No steps on this path.')) + '<div>' + M.btn('Add step if ' + k, { icon: 'plus', menu: 'mng_addstep', arg: i + '.' + k }) + '</div></div>';
      }).join('') + '</div>';
    });
    return h + M.btn('Add a step', { icon: 'plus', menu: 'mng_addstep', arg: '', block: true });
  }
  menu('addstep', function (path) {
    return { title: 'Add a step', items: Object.keys(STEPS).filter(function (k) { return !path || k !== 'branch'; }).map(function (k) { return { icon: STEPS[k][1], label: STEPS[k][0], sheet: 'mng_step', arg: path + '|' + k }; }) };
  });
  menu('stepmenu', function (p) {
    var x = at(R(), p), s = x.list[x.i], items = [];
    if (s.t !== 'stop') items.push({ icon: 'edit', label: 'Edit step', sheet: 'mng_step', arg: p + '|' });
    function move(d) { return function () { var y = x.list[x.i + d]; x.list[x.i + d] = s; x.list[x.i] = y; changed(); }; }
    if (x.i > 0) items.push({ icon: 'chevron-left', label: 'Move up', run: move(-1) });
    if (x.i < x.list.length - 1) items.push({ icon: 'chevron-right', label: 'Move down', run: move(1) });
    items.push({ icon: 'trash', label: 'Remove step', danger: true, run: function () { x.list.splice(x.i, 1); changed(); M.toast('Step removed'); } });
    return { title: STEPS[s.t][0], items: items };
  });
  sheet('step', function (arg) {
    var p = arg.split('|'), fresh = !!p[1], r = R(), x = fresh ? null : at(r, p[0]), s = fresh ? step(p[1]) : x.list[x.i];
    function sel(label, key, options) { return M.field(label, { type: 'select', options: options, value: s[key], name: key }); }
    var body = {
      send: function () { return sel('Send on', 'ch', ['WhatsApp', 'SMS']) + sel('Approved template', 'template', MSG) + note('Only approved templates are sent. STOP, consent and quiet hours apply.'); },
      sequence: function () { return sel('Sequence', 'seq', ['Lake Vista launch drip', 'After visit follow-up']) + note('It stops when the buyer replies or opts out.'); },
      assign: function () { return sel('Assign to', 'to', PEOPLE); },
      stage: function () { return sel('Move to', 'stage', D.stages) + note('A move that stage rules block is skipped and logged.'); },
      task: function () { return M.field('What is the task', { value: s.title, req: true, name: 'title' }) + sel('Due', 'due', ['Within 15 minutes', 'Within 1 hour', 'Today', 'Tomorrow']); },
      tag: function () { return sel('Tag', 'tag', TAGS); },
      untag: function () { return sel('Tag', 'tag', TAGS); },
      notify: function () { return sel('Who', 'who', PEOPLE.slice(1)) + M.field('Message to them', { value: s.text, req: true, name: 'text' }); },
      webhook: function () { return M.field('Web address', { value: s.url, req: true, name: 'url', help: 'Ready to connect until it has answered once.' }); },
      wait: function () { return M.field('Wait for', { type: 'number', value: s.n, req: true, name: 'n' }) + sel('Unit', 'unit', ['minutes', 'hours', 'days']); },
      branch: function () { return sel('Check', 'field', ['Score', 'Source', 'Project', 'Lead stage', 'Tag']) + sel('Test', 'op', ['is', 'is not']) + M.field('Value', { value: s.value, req: true, name: 'value' }) + note('Add steps to the yes and no paths after you save this.'); },
      ai: function () { return sel('AI should', 'kind', ['Read', 'Classify', 'Draft']) + M.field('Keep the answer in', { value: s.out, req: true, name: 'out' }) + M.field('What to do', { type: 'area', value: s.prompt || 'Is the buyer living outside India?', req: true, name: 'prompt', help: 'A person confirms before the answer changes a record.' }); },
      stop: function () { return note('The rule ends here. Nothing after it runs.'); }
    }[s.t]();
    return { title: STEPS[s.t][0], ok: fresh ? 'Add step' : 'Save step', body: M.form(body), onOk: function (v) { Object.assign(s, v); if (fresh) listAt(r, p[0]).push(s); changed(); } };
  });
  sheet('trigger', function () {
    var r = R();
    return { title: 'What starts the rule', ok: 'Use this trigger', body: M.form(M.field('When', { type: 'select', options: TRIGGERS, value: r.trigger, name: 'trigger' }) + M.field('Number of days', { type: 'number', value: r.days || '3', name: 'days', help: 'Used only by the “for some days” triggers.' }) + M.field('Stage it changes to', { type: 'select', options: D.stages, value: r.stage || 'Booked', name: 'stage', help: 'Used only by “The stage changes”.' })),
      onOk: function (v) { Object.assign(r, v); changed(); } };
  });
  act('dropc', function (i) { R().conds.splice(+i, 1); M.close(); changed(); open('conds'); });
  sheet('conds', function () {
    var r = R();
    return { title: 'Only if all of these are true', ok: 'Add condition', cancel: 'Close',
      body: (r.conds.length ? M.list(r.conds.map(function (c, i) { return M.row({ title: phrase(c), sub: 'Tap to remove', act: 'mng_dropc', arg: i, end: ico('trash') }); })) : note('No conditions. The rule runs for every lead that matches the trigger.')) +
        M.form(M.field('Field', { type: 'select', options: ['Project', 'Source', 'Lead stage', 'Budget, in lakh', 'Score', 'Tag'], value: 'Source', name: 'field' }) + M.field('Check', { type: 'select', options: ['is', 'is not', 'is above', 'is below', 'includes', 'does not include'], value: 'is', name: 'op' }) + M.field('Value', { req: true, placeholder: '99acres, or 80 for lakh', name: 'value' })),
      onOk: function (v) { r.conds.push(v); changed(); open('conds'); } };
  });
  sheet('rulename', function () {
    var r = R();
    return { title: 'Rule settings', ok: 'Done', body: M.form(M.field('Rule name', { value: r.name, req: true, name: 'name' }) + M.field('Runs for', { type: 'select', options: ['All projects'].concat(PROJECTS), value: r.project, name: 'project' }) + M.field('Quiet hours', { type: 'select', options: ['9 pm to 9 am, send next morning', '10 pm to 8 am, send next morning'], value: r.quiet, name: 'quiet' })), onOk: function (v) { Object.assign(r, v); changed(); } };
  });
  function problems(r) { return !r.steps.length ? 'Add at least one step' : r.steps.some(function (s) { return s.t === 'notify' && !s.text; }) ? 'Write what the person is told' : ''; }
  act('saverule', function () {
    var r = R(), bad = problems(r);
    if (bad) return M.toast(bad + ', then save');
    r.version++; r.versions.unshift([r.version, 'Today, ' + ME]); r.dirty = false; r.why = ''; paint(); M.toast('Saved as version ' + r.version + (r.on ? '' : '. Turn it on when you are ready'));
  });
  act('restore', function (n) { ask('Restore version ' + n + '?', 'The rule uses those steps again. Unsaved changes are lost.', 'Restore', 'Version ' + n + ' is in use', function () { R().version = +n; R().dirty = false; }); });
  sheet('test', function () {
    var r = R();
    return { title: 'Test on a real lead', ok: 'Run test', body: note('A dry run. Nothing is sent and the lead does not change.') + M.form(M.field('Lead', { type: 'select', options: D.leads.map(function (l) { return l.name; }), value: 'Priya Sharma', name: 'lead' })),
      onOk: function (v) {
        var items = [['bolt', 'Starts when', trigText(r), 'green']];
        r.conds.forEach(function (c) { items.push(['check', 'Check', phrase(c) + ', true', 'green']); });
        r.steps.forEach(function (s) { var sms = s.t === 'send' && s.ch === 'SMS'; items.push([sms ? 'x' : s.t === 'wait' ? 'clock' : 'check', sms ? 'Would fail: SMS is not set up' : s.t === 'wait' ? 'Would wait' : 'Would do', stepText(s), sms ? 'red' : s.t === 'wait' ? 'amber' : 'green']); });
        M.show({ title: 'Test result for ' + v.lead, body: M.time(items) + note('Nothing was sent.') });
      } };
  });
  menu('rulemore', function () {
    var r = R();
    return { title: r.name, items: [{ icon: 'play', label: 'Test on a lead', sheet: 'mng_test' }, { icon: 'copy', label: 'Duplicate', run: function () { addRule(r.name + ' copy', r.trigger, JSON.parse(JSON.stringify(r.steps))); M.toast('Copy made as a draft'); } },
      { icon: 'trash', label: r.version ? 'Delete rule' : 'Discard draft', danger: true, run: function () { ask('Delete ' + r.name + '?', 'It stops running. Past run history is kept.', 'Delete rule', 'Rule deleted', function () { rules.splice(rules.indexOf(r), 1); M.go('automations'); }); } }] };
  });
  M.screen('rule', {
    group: 'Grow', name: 'Rule builder', tab: 'more', ws: ['rule'],
    title: 'Rule', sub: function (c) { return ruleOf(c.arg).name; },
    actions: [{ icon: 'dots', label: 'More rule actions', menu: 'mng_rulemore' }],
    body: function (c) {
      var r = ruleOf(c.arg || cur); cur = r.id;
      var s = ruleState(r);
      ON['rule:' + r.id] = r.on && !r.paused;
      ON['once:' + r.id] = r.once !== false; ON['stop:' + r.id] = r.stopReply !== false;
      return (r.paused ? M.banner('Paused automatically. ' + r.paused, 'red', 'alert') + M.btn('Resume', { act: 'mng_resume', arg: r.id, block: true }) : '') +
        (r.why ? M.banner(r.why) : '') +
        '<div ' + between + '><h2 style="font-size:var(--text-md)">Steps</h2><span>' + M.tag(s[0], s[1]) + (r.dirty && r.version ? ' ' + M.tag('Not saved yet', 'amber') : '') + '</span></div>' + flow(r) +
        group('Settings', [M.row({ title: r.name, sub: r.project + ', quiet ' + r.quiet.split(',')[0], sheet: 'mng_rulename', end: ico('edit') }), tog('once:' + r.id, 'Run once for each lead'), tog('stop:' + r.id, 'Stop when the buyer replies'), tog('rule:' + r.id, 'Turn on')]) +
        M.head('This week', ['See runs', { go: 'runs' }]) + card(M.facts([['Runs', r.runs], ['Last run', r.last], ['Loop depth', 'Stops at 3'], ['Per lead', '5 runs an hour'], ['Failures', 'Auto-pause after 10 in a row']])) +
        M.head('Versions') + (r.versions.length ? M.list(r.versions.map(function (v) { return v[0] === r.version ? M.row({ title: 'Version ' + v[0], sub: v[1], end: M.tag('In use', 'green') }) : M.row({ title: 'Version ' + v[0], sub: v[1], act: 'mng_restore', arg: v[0], end: 'Restore' }); })) : note('Not saved yet.'));
    },
    footer: function () { return M.btn('Test on a lead', { sheet: 'mng_test' }) + M.btn('Save rule', { kind: 'primary', act: 'mng_saverule' }); },
    empty: ['No steps yet', 'Choose what starts the rule, then add a step.', 'Add a step', { menu: 'mng_addstep' }]
  });
  HOOK.once = function (key, on) { ruleOf(key.split(':')[1]).once = on; M.toast(on ? 'Runs once for each lead' : 'Can run again for the same lead'); };
  HOOK.stop = function (key, on) { ruleOf(key.split(':')[1]).stopReply = on; M.toast(on ? 'Stops when the buyer replies' : 'Keeps going after a reply'); };

  /* ---------- run history ---------- */
  var RUNS = [
    ['Today', '10:12 am', 'Missed call follow-up', 'Rahul Verma', 'Done', 'SMS sent, task made for Ravi', [['ok', 'A call was missed'], ['ok', 'Sent “Missed call reply” on SMS'], ['ok', 'Task made: call back']], 'It ran because a call from this lead was missed and the rule was on.'],
    ['Today', '9:41 am', 'Welcome a new portal lead', 'Priya Sharma', 'Waiting', 'Template sent, waiting until 11:41 am', [['ok', 'A lead was created'], ['ok', 'Source is 99acres, true'], ['ok', 'Budget above ₹60 L, true'], ['ok', 'Sent “Welcome with price list”'], ['ok', 'Assigned to Ravi Kumar'], ['ok', 'Task made: call the buyer'], ['wait', 'Waiting 2 hours, then checks the score']], 'It ran because a new lead came from 99acres with a budget above ₹60 L.'],
    ['Today', '9:05 am', 'Welcome a new portal lead', 'Kiran Tiwari', 'Failed', 'WhatsApp number is not valid. Check the phone number.', [['ok', 'A lead was created'], ['ok', 'Conditions true'], ['no', 'Send failed: the WhatsApp number is not valid']], 'It ran, then stopped at the send step. Correct the phone number on the lead, then try again.'],
    ['Today', '8:00 am', 'Site visit reminders', 'Meera Rao', 'Done', 'Reminder sent', [['ok', 'A site visit was booked'], ['ok', 'Sent “Visit reminder” on WhatsApp']], 'It ran because a visit is booked for this lead.'],
    ['Yesterday', '8:10 pm', 'Move hot leads to Contacted', 'Arjun Reddy', 'Stopped', 'Stopped at depth 3', [['ok', 'Stage changed to New'], ['ok', 'Moved to Contacted'], ['ok', 'Another rule moved it back to New'], ['no', 'Stopped at depth 3 so the lead does not move back and forth']], 'Two rules were moving this lead in a circle. Change one of them.'],
    ['Yesterday', '6:00 pm', 'No reply in 3 days', 'Sana Joshi', 'Skipped', 'Buyer replied before the rule ran', [['no', 'The buyer replied at 5:42 pm, so the wait was cancelled']], 'It did not run because the buyer replied.'],
    ['Yesterday', '4:30 pm', 'No reply in 3 days', 'Suresh K.', 'Skipped', 'Already ran 5 times this hour', [['no', 'Limit of 5 runs per lead per hour reached']], 'It did not run because of the limit of 5 runs per lead per hour.'],
    ['Yesterday', '4:15 pm', 'Missed call follow-up', 'Neha Kapoor', 'Failed', 'SMS is ready to connect, not set up yet.', [['ok', 'A call was missed'], ['no', 'Send failed: SMS is not set up'], ['ok', 'Task made: call back']], 'The SMS step failed. After 10 such failures in a row the rule paused itself.'],
    ['Earlier', '6 Dec, 11:00 am', 'Welcome a new portal lead', 'Amit Mehta', 'Skipped', 'Budget below ₹60 L', [['ok', 'A lead was created'], ['no', 'Budget above ₹60 L, not true']], 'It did not run because the budget condition was not true.']
  ];
  var RTONE = { Done: ['green', 'check'], Waiting: ['amber', 'clock'], Failed: ['red', 'alert'], Skipped: ['', 'minus'], Stopped: ['orange', 'x'] };
  S.period = 'Last 7 days';
  sheet('run', function (i) {
    var r = RUNS[i], failed = r[4] === 'Failed';
    return { title: r[3], ok: failed ? 'Try again' : null, cancel: 'Close',
      body: '<div>' + M.tag(r[4], RTONE[r[4]][0]) + '</div>' + note(r[2] + ', ' + (r[0] === 'Earlier' ? r[1] : r[0] + ' ' + r[1])) + M.time(r[6].map(function (x) { return [x[0] === 'ok' ? 'check' : x[0] === 'wait' ? 'clock' : 'x', x[1], x[0] === 'ok' ? 'Done' : x[0] === 'wait' ? 'Waiting' : 'Did not happen', x[0] === 'ok' ? 'green' : x[0] === 'wait' ? 'amber' : 'red']; })) +
        '<b>' + (r[4] === 'Skipped' ? 'Why it did not run' : r[4] === 'Stopped' ? 'Why it stopped' : 'Why it ran') + '</b><p>' + esc(r[7]) + '</p>',
      onOk: function () { M.toast(pausedAll ? 'Rules are paused. Resume them first' : r[2] === 'Missed call follow-up' ? 'Set up SMS first. It would fail again' : 'Correct the phone number on the lead first'); } };
  });
  sheet('period', function () { return { title: 'Period', ok: 'Show runs', body: M.form(M.field('Show runs from', { type: 'select', options: ['Today', 'Last 7 days', 'Last 30 days'], value: S.period, name: 'p' })), onOk: function (v) { S.period = v.p; paint(); } }; });
  M.screen('runs', {
    group: 'Grow', title: 'Run history', tab: 'more', ws: ['runs'], sub: function () { return S.period; },
    actions: [{ icon: 'calendar', label: 'Choose the period', sheet: 'mng_period' }, { icon: 'bolt', label: 'All rules', go: 'automations' }],
    body: function () {
      var h = pausedBanner() + M.search('Search by lead or rule') + M.chips(['All', 'Done', 'Waiting', 'Skipped', 'Failed', 'Stopped']);
      var rows = RUNS.map(function (r, i) { return [r, i]; }).filter(function (x) { return S.period !== 'Today' || x[0][0] === 'Today'; });
      return h + M.list(rows.map(function (x) { var r = x[0]; return M.row({ icon: RTONE[r[4]][1], tone: RTONE[r[4]][0] === 'orange' ? 'amber' : RTONE[r[4]][0], title: r[3], sub: r[5], tags: M.tag(r[4], RTONE[r[4]][0]) + '<span class="m-muted">' + esc(r[2]) + '</span>', end: esc(r[0] === 'Today' ? r[1] : r[0] === 'Yesterday' ? 'Yesterday' : '6 Dec'), sheet: 'mng_run', arg: x[1], filter: r[4] }); }));
    },
    empty: ['No runs yet', 'Every time a rule runs, it shows here with the reason.', 'See rules', { go: 'automations' }]
  });

  /* ================================================================ store */
  var ST = { on: false, keyId: '', secret: false, hook: false, nextOrder: 109 };
  S.store = 'orders'; S.ost = 'All'; ON.storeai = true;
  var products = [['Booking token', 100000, true], ['Site visit cab', 500, true], ['Covered car park', 350000, true], ['Club membership, one year', 25000, false]];
  var orders = [
    { no: 'ORD-108', buyer: 'Priya Sharma', items: [['Site visit cab', 500, 1]], status: 'Link sent', on: '10 Dec', ev: [['10 Dec, 11:00 am', 'Order created'], ['10 Dec, 11:01 am', 'Payment link sent in the conversation']] },
    { no: 'ORD-107', buyer: 'Meera Rao', items: [['Booking token', 100000, 1]], status: 'Draft', on: '13 Dec', ev: [['13 Dec, 9:20 am', 'Order created']] },
    { no: 'ORD-104', buyer: 'Arjun Reddy', items: [['Booking token', 100000, 1], ['Covered car park', 350000, 1]], status: 'Paid', on: '28 Nov', ev: [['28 Nov', 'Order created'], ['28 Nov', 'Payment link sent'], ['29 Nov, 10:12 am', 'Paid, confirmed by the Razorpay webhook (sample)']] },
    { no: 'ORD-101', buyer: 'Rahul Verma', items: [['Site visit cab', 500, 2]], status: 'Expired', on: '12 Nov', ev: [['12 Nov', 'Order created'], ['12 Nov', 'Payment link sent'], ['19 Nov', 'Link expired']] },
    { no: 'ORD-099', buyer: 'Sana Joshi', items: [['Booking token', 100000, 1]], status: 'Cancelled', on: '4 Nov', ev: [['4 Nov', 'Order created'], ['5 Nov', 'Cancelled by Ravi Kumar, link cancelled']] }
  ];
  var OT = { Draft: '', 'Link sent': 'amber', Paid: 'green', Cancelled: 'red', Expired: '' };
  function total(o) { return o.items.reduce(function (a, i) { return a + i[1] * i[2]; }, 0); }
  function itemsText(o) { return o.items.map(function (i) { return i[0] + ' x ' + i[2]; }).join(', '); }
  var curOrder = 'ORD-108';
  function orderOf(no) { return orders.filter(function (o) { return o.no === no; })[0] || orders[0]; }
  act('storeon', function () { ST.on = true; paint(); M.toast('Store is on'); });
  menu('storemore', function () {
    return { title: 'Store', items: [{ icon: 'plus', label: 'New order', sheet: 'mng_neworder' }, { icon: 'key', label: 'Payment gateway', run: function () { S.store = 'gateway'; paint(); } }, { icon: 'x', label: 'Turn store off', danger: true, run: function () { ask('Turn the store off?', 'No new orders or links. Past orders are kept.', 'Turn off', 'Store is off', function () { ST.on = false; }); } }] };
  });
  sheet('product', function (i) {
    var p = i == null || i === '' ? null : products[i];
    return { title: p ? 'Edit product' : 'Add a product', ok: 'Save', body: M.form(M.field('Name', { req: true, value: p ? p[0] : '', name: 'name' }) + M.field('Price (₹)', { type: 'number', req: true, value: p ? String(p[1]) : '', name: 'price' })),
      onOk: function (v) { var a = +v.price.replace(/[,₹ ]/g, ''); if (!(a > 0)) return M.toast('Enter a price above 0'); if (p) { p[0] = v.name; p[1] = a; } else products.push([v.name, a, true]); paint(); M.toast('Product saved'); } };
  });
  sheet('neworder', function () {
    var live = products.filter(function (p) { return p[2]; });
    return { title: 'New order', ok: 'Create order', body: M.form(M.field('Lead or conversation', { type: 'select', options: D.leads.map(function (l) { return l.name; }), value: 'Meera Rao', name: 'buyer' }) + M.field('Product', { type: 'select', options: live.map(function (p) { return p[0]; }), value: 'Booking token', name: 'product' }) + M.field('Quantity', { type: 'number', value: '1', req: true, name: 'qty' })) + (ON.storeai ? M.ai('Suggested, you choose', 'Booking token, from the last messages in this conversation.') : ''),
      onOk: function (v) {
        var q = +v.qty, p = live.filter(function (x) { return x[0] === v.product; })[0];
        if (!(q >= 1) || q % 1 || !p) return M.toast('Enter a whole quantity of 1 or more');
        var o = { no: 'ORD-' + ST.nextOrder++, buyer: v.buyer, items: [[p[0], p[1], q]], status: 'Draft', on: '13 Dec', ev: [['13 Dec, now', 'Order created by ' + ME]] };
        orders.unshift(o); M.go('order/' + o.no); M.toast('Order created. Send the link when ready');
      } };
  });
  sheet('paylink', function (arg) {
    var p = arg.split('|'), o = orderOf(p[0]), rem = p[1] === 'r';
    var text = 'Hello ' + o.buyer.split(' ')[0] + ', ' + (rem ? 'a reminder: ' : '') + 'here is the payment link for ' + o.items.map(function (i) { return i[0]; }).join(' and ') + ', ' + money(total(o)) + '. [payment link]';
    return { title: rem ? 'Remind ' + o.buyer : 'Send the payment link', ok: rem ? 'Send reminder' : 'Send link', body: note('Sent in the conversation from your number. Nothing goes without you.') + M.form(M.field('Message', { type: 'area', value: text, req: true, name: 't' })),
      onOk: function () {
        if (!(ST.keyId && ST.secret && ST.hook)) return M.toast('Add your Razorpay keys first, in Store, Gateway');
        o.status = 'Link sent'; o.ev.push(['13 Dec, now', (rem ? 'Reminder sent by ' : 'Payment link sent by ') + ME]); paint(); M.toast('Added to the conversation. Nothing is sent here');
      } };
  });
  act('savekeys', function () {
    var id = val('mng-keyid'), ks = val('mng-ks'), ws = val('mng-ws');
    if (!id) return M.toast('Enter your Razorpay key id');
    if (!ks && !ST.secret) return M.toast('Paste the key secret');
    if (!ws && !ST.hook) return M.toast('Enter the webhook secret');
    ST.keyId = id; ST.secret = ST.hook = true; S['mng-ks'] = S['mng-ws'] = ''; paint(); M.toast('Keys saved. Ready to connect');
  });
  HOOK.prod = function (key, on) { var p = products[key.split(':')[1]]; p[2] = on; M.toast(p[0] + (on ? ' is on sale' : ' is off sale')); };
  function storeOff() { return M.hero('rupee', 'The store is off', 'Sell small things from the chat, such as a booking token or a visit cab. Money goes to your own Razorpay account. VelBEE never holds it.', 'brand', M.btn('Turn on the store', { kind: 'primary', act: 'mng_storeon', block: true })); }
  M.screen('store', {
    group: 'Team tools', title: 'Store and payments', name: 'Store', tab: 'more', ws: ['store'],
    actions: function () { return ST.on ? [{ icon: 'dots', label: 'More store actions', menu: 'mng_storemore' }] : []; },
    body: function () {
      if (!ST.on) return storeOff();
      var h = seg('store', [['orders', 'Orders'], ['products', 'Products'], ['gateway', 'Gateway'], ['access', 'Access']]);
      if (S.store === 'products') {
        products.forEach(function (p, i) { ON['prod:' + i] = p[2]; });
        h += M.list(products.map(function (p, i) { return '<div class="m-row"><button type="button" class="m-grow" data-sheet="mng_product" data-arg="' + i + '" style="border:0;background:none;padding:0;color:inherit;text-align:left;cursor:pointer;min-height:44px"><b>' + esc(p[0]) + '</b><span class="m-sub">' + money(p[1]) + (p[2] ? ', on sale' : ', off sale') + '. Tap to edit</span></button><label class="switch"><input type="checkbox" role="switch" data-act="mng_tog" data-arg="prod:' + i + '"' + (p[2] ? ' checked' : '') + ' aria-label="Sell ' + esc(p[0]) + '"></label></div>'; }));
      } else if (S.store === 'orders') {
        var unpaid = orders.filter(function (o) { return o.status === 'Link sent'; })[0];
        h += chips('ost', ['All', 'Draft', 'Link sent', 'Paid', 'Cancelled', 'Expired']);
        if (ON.storeai && unpaid) h += M.ai('Unpaid link', unpaid.buyer + ' has not paid ' + money(total(unpaid)) + ' since ' + unpaid.on + '.', [M.btn('Draft a reminder', { icon: 'edit', sheet: 'mng_paylink', arg: unpaid.no + '|r' })]);
        var l = orders.filter(function (o) { return S.ost === 'All' || o.status === S.ost; });
        h += l.length ? M.list(l.map(function (o) { return M.row({ av: o.buyer, title: o.buyer, sub: o.no + ', ' + itemsText(o), tags: M.tag(o.status, OT[o.status]), end: end(money(total(o)), esc(o.on)), go: 'order/' + o.no }); })) : note('No orders with this status.');
      } else if (S.store === 'gateway') {
        var ready = ST.keyId && ST.secret && ST.hook;
        h += card('<div ' + stack + '><div ' + between + '><b>Razorpay</b>' + M.tag(ready ? 'Ready to connect' : 'Keys needed', 'amber') + '</div>' +
          '<div class="field"><label for="mng-keyid">Key id</label>' + input('Key id', 'mng-keyid', S['mng-keyid'] !== undefined ? S['mng-keyid'] : ST.keyId, 'Your own key id') + '</div>' +
          '<div class="field"><label for="mng-ks">Key secret</label><input class="input" type="password" id="mng-ks" autocomplete="off" placeholder="' + (ST.secret ? 'Saved. Type to replace it' : 'Paste once') + '"><span class="help">Hidden and never shown again.</span></div>' +
          '<div class="field"><label for="mng-ws">Webhook secret</label><input class="input" type="password" id="mng-ws" autocomplete="off" placeholder="' + (ST.hook ? 'Saved. Type to replace it' : 'The one you set in Razorpay') + '"></div></div>') +
          M.list([M.row({ title: 'Webhook address', sub: brk('https://in.velbee.example/pay/razorpay/sunrise-9b41'), act: 'mng_copy', arg: 'Webhook address', end: ico('copy') })]) +
          M.banner('Only your Razorpay webhook marks an order Paid. VelBEE never asks for your Razorpay login password.');
      } else {
        h += M.list([M.row({ title: 'See products and orders', sub: 'Workspace admin, Agent', icon: 'eye' }), M.row({ title: 'Create orders and send links', sub: 'Workspace admin, Agent', icon: 'send' }), M.row({ title: 'Products, keys and the store switch', sub: 'Admin', icon: 'key' }), M.row({ title: 'Change in Roles', icon: 'shield', go: 'roles' })]) +
          M.list([tog('storeai', 'AI suggestions', 'Suggest a product in replies and draft reminders for unpaid links.')]);
      }
      return h;
    },
    footer: function () { return ST.on && S.store === 'gateway' ? M.btn('Save keys', { kind: 'primary', act: 'mng_savekeys' }) : ''; },
    fab: function () { return !ST.on ? null : S.store === 'orders' ? { label: 'New order', sheet: 'mng_neworder' } : S.store === 'products' ? { label: 'Add product', sheet: 'mng_product' } : null; },
    mount: keepChips,
    empty: ['No orders yet', 'Create an order from a conversation and send the payment link.', 'New order', { sheet: 'mng_neworder' }]
  });
  menu('ordermore', function () {
    var o = orderOf(curOrder), items = [{ icon: 'chat', label: 'Open conversation', go: 'inbox' }, { icon: 'rupee', label: 'All orders', go: 'store' }];
    if (ST.on && (o.status === 'Draft' || o.status === 'Link sent')) items.push({ icon: 'x', label: 'Cancel order', danger: true, run: function () { ask('Cancel ' + o.no + '?', 'Its payment link stops working.', 'Cancel order', 'Order cancelled', function () { o.status = 'Cancelled'; o.ev.push(['13 Dec, now', 'Cancelled by ' + ME + ', link cancelled']); }); } });
    return { title: o.no, items: items };
  });
  M.screen('order', {
    group: 'Team tools', name: 'Order', tab: 'more', ws: ['order'],
    title: function (c) { return ST.on ? orderOf(c.arg).no : 'Order'; },
    actions: function () { return ST.on ? [{ icon: 'dots', label: 'More order actions', menu: 'mng_ordermore' }] : []; },
    body: function (c) {
      if (!ST.on) return M.hero('lock', 'The store is off', 'Turn it on to see orders.', 'brand', M.btn('Open the store', { kind: 'primary', go: 'store', block: true }));
      var o = orderOf(c.arg); curOrder = o.no;
      var lk = { Draft: 'Not sent', 'Link sent': 'Active', Paid: 'Used', Cancelled: 'Cancelled', Expired: 'Expired' }[o.status];
      return card('<div ' + stack + '><div ' + between + '><b>' + esc(o.buyer) + '</b>' + M.tag(o.status, OT[o.status]) + '</div><strong style="font-size:var(--text-display)">' + money(total(o)) + '</strong>' + M.facts([['Payment link', lk], ['Created', o.on]]) + '</div>') +
        M.list(o.items.map(function (i) { return M.row({ title: i[0], sub: i[2] + ' x ' + money(i[1]), end: end(money(i[1] * i[2])) }); })) +
        (o.status === 'Link sent' ? M.banner('The order turns Paid only when Razorpay tells VelBEE.') : '') +
        M.head('In the conversation', ['Open chat', { go: 'inbox' }]) + M.bubbles([['Payment request, ' + money(total(o)) + '. ' + itemsText(o), o.status, true]]) +
        M.head('Payment events') + card(M.time(o.ev.map(function (e) { return ['clock', e[1], e[0]]; })));
    },
    footer: function (c) {
      if (!ST.on) return '';
      var o = orderOf(c.arg);
      return o.status === 'Draft' || o.status === 'Expired' ? M.btn('Send payment link', { kind: 'primary', icon: 'send', sheet: 'mng_paylink', arg: o.no }) : o.status === 'Link sent' ? M.btn('Remind the buyer', { kind: 'primary', icon: 'edit', sheet: 'mng_paylink', arg: o.no + '|r' }) : '';
    },
    empty: ['No order here', 'Pick an order from the store.', 'Open the store', { go: 'store' }]
  });

  /* ================================================================ leave */
  S.leave = 'mine';
  var myLeave = [['24 to 26 Dec', 'Casual', 3, 'Family function', 'Waiting'], ['9 Nov', 'Sick', 1, 'Fever', 'Approved'], ['12 to 16 Oct', 'Earned', 5, 'Dussehra, home town', 'Approved'], ['28 Aug', 'Casual', 1, 'Personal work', 'Approved'], ['3 to 4 Jul', 'Casual', 2, 'Travel', 'Declined']];
  var approvals = [['Sneha N.', '22 Dec, casual, 1 day', ''], ['Sanjay Rao', '29 to 31 Dec, earned, 3 days', 'Sanjay has 2 site visits booked on 30 Dec.']];
  var LT = { Waiting: 'amber', Approved: 'green', Declined: 'red' };
  sheet('leave', function () {
    return { title: 'Request leave', ok: 'Send request', body: M.form(M.field('Type', { type: 'select', options: ['Casual, 6 days left', 'Sick, 5 days left', 'Earned, 9 days left'], value: 'Casual, 6 days left', name: 'type' }) + M.field('Length', { type: 'select', options: ['Full days', 'First half', 'Second half'], value: 'Full days', name: 'half' }) + M.field('From', { type: 'date', req: true, name: 'from' }) + M.field('To', { type: 'date', req: true, name: 'to' }) + M.field('Reason', { type: 'area', placeholder: 'Your manager sees this', name: 'why' })),
      onOk: function (v) { var a = parseInt(v.from, 10), b = parseInt(v.to, 10); if (b < a) return M.toast('The last day is before the first. Choose again'); myLeave.unshift([(a === b ? a : a + ' to ' + b) + ' Dec', v.type.split(',')[0], v.half === 'Full days' ? b - a + 1 : 0.5, v.why || 'No reason given', 'Waiting']); S.leave = 'mine'; paint(); M.toast('Leave request sent to your manager'); } };
  });
  act('leaveyes', function (n) { var x = approvals.filter(function (a) { return a[0] === n; })[0]; approvals.splice(approvals.indexOf(x), 1); paint(); M.toast('Approved. ' + n.split(' ')[0] + ' was told'); });
  act('leaveno', function (n) { ask('Decline ' + n.split(' ')[0] + '’s leave?', 'They are told it was declined.', 'Decline', 'Declined. ' + n.split(' ')[0] + ' was told', function () { approvals = approvals.filter(function (a) { return a[0] !== n; }); }); });
  M.screen('leave', {
    group: 'Team tools', title: 'Leave', tab: 'more', ws: ['leave'], sub: 'Balance, requests and approvals',
    actions: [{ icon: 'users', label: 'People', go: 'hr' }],
    body: function () {
      var h = M.kpis([['Casual leave', '6', 'days left of 12'], ['Sick leave', '5', 'days left of 6'], ['Earned leave', '9', 'days left of 15'], ['Taken this year', '13', 'days']]) +
        seg('leave', [['mine', 'My requests'], ['approve', 'To approve (' + approvals.length + ')']]);
      if (S.leave === 'mine') h += M.list(myLeave.map(function (l) { return M.row({ icon: 'calendar', title: l[0], sub: l[1] + ', ' + l[2] + (l[2] === 1 ? ' day. ' : ' days. ') + l[3], end: M.tag(l[4], LT[l[4]]) }); })) + note('Showing ' + myLeave.length + ' of ' + (myLeave.length + 4) + ' requests. Site visits on leave days are given to a teammate.');
      else h += approvals.length ? approvals.map(function (a) { return card('<div ' + stack + '><div style="display:flex;gap:var(--space-sm);align-items:center">' + M.av(a[0]) + '<span><b>' + esc(a[0]) + '</b><br><span class="m-muted">' + esc(a[1]) + '</span></span></div>' + (a[2] ? M.banner(a[2], 'amber', 'alert') : '') + M.btns([M.btn('Decline', { kind: 'danger', act: 'mng_leaveno', arg: a[0] }), M.btn('Approve', { icon: 'check', act: 'mng_leaveyes', arg: a[0] })]) + '</div>'); }).join('') : none('checks', 'Nothing to approve', 'Requests from your team show here.');
      return h;
    },
    fab: { label: 'Request leave', sheet: 'mng_leave' },
    empty: ['No leave requests', 'Your requests and your team’s show here.', 'Request leave', { sheet: 'mng_leave' }]
  });

  /* ================================================================ expenses */
  var cats = [['Travel', true], ['Fuel', true], ['Marketing print', true], ['Site hospitality', true], ['Phone and internet', true]];
  var tiers = [[0, 2000, 'Team leader'], [2001, 10000, 'Sales head'], [10001, 100000, 'Owner']];
  function claim(id, date, what, who, project, cat, amount, file, status, vendor, o) { return Object.assign({ id: id, date: date, what: what, who: who, project: project, cat: cat, amount: amount, file: file, status: status, vendor: vendor, ref: '', flag: '', reversed: false, history: [date + ', submitted by ' + who] }, o); }
  var claims = [
    claim('EX-214', '12 Dec', 'Cab for buyer site visit', 'Ravi Kumar', 'Skyline Towers', 'Travel', 640, 'cab-1212.pdf', 'Submitted', 'City Cabs (sample)'),
    claim('EX-213', '11 Dec', 'Dinner with buyers after visit', 'Sanjay Rao', 'Skyline Towers', 'Site hospitality', 7800, 'dinner.jpg', 'Submitted', 'Spice Court (sample)', { flag: 'This is 3 times the usual hospitality claim, and it has no list of guests.' }),
    claim('EX-212', '10 Dec', 'Printed brochures, 200 copies', 'Sneha N.', 'Lake Vista', 'Marketing print', 8400, 'print-inv.pdf', 'Approved', 'Deccan Prints (sample)', { history: ['10 Dec, submitted by Sneha N.', '11 Dec, approved by Ravi Kumar (Sales head)'] }),
    claim('EX-209', '8 Dec', 'Fuel, site visits for the week', 'Sanjay Rao', 'Green Meadows', 'Fuel', 2150, 'fuel-0812.jpg', 'Approved', 'Sample Fuel Station'),
    claim('EX-207', '6 Dec', 'Snacks for weekend open house', 'Priya M.', 'Skyline Towers', 'Site hospitality', 3200, 'snacks.jpg', 'Reimbursed', 'Fresh Bakes (sample)', { ref: 'UTR 4471, 9 Dec' }),
    claim('EX-204', '3 Dec', 'Standee for site office', 'Ravi Kumar', 'Lake Vista', 'Marketing print', 4750, 'standee.pdf', 'Reimbursed', 'Deccan Prints (sample)', { ref: 'UTR 4402, 7 Dec' }),
    claim('EX-202', '1 Dec', 'Mobile recharge', 'Sneha N.', 'All projects', 'Phone and internet', 599, '', 'Sent back', '', { history: ['1 Dec, submitted by Sneha N.', '2 Dec, sent back by Ravi Kumar: add the receipt'] }),
    claim('EX-188', '24 Nov', 'Auto fare to bank with buyer', 'Priya M.', 'Green Meadows', 'Travel', 280, 'auto.jpg', 'Reimbursed', '', { ref: 'UTR 4120, 28 Nov' })
  ];
  var XT = { Submitted: 'blue', Approved: 'green', Declined: 'red', 'Sent back': 'red', Reimbursed: '', Reversal: 'amber' };
  var nextClaim = 215;
  S.xp = 'claims'; S.xst = 'All'; S.month = 'December 2026'; S.by = 'Category';
  function tierFor(a) { return (tiers.filter(function (t) { return Math.abs(a) >= t[0] && Math.abs(a) <= t[1]; })[0] || tiers[tiers.length - 1])[2]; }
  function claimOf(id) { return claims.filter(function (c) { return c.id === id; })[0] || claims[0]; }
  function inMonth(c) { return S.month === 'All months' || c.date.split(' ')[1] === S.month.slice(0, 3); }
  function counted(c) { return c.status !== 'Declined' && c.status !== 'Sent back'; }
  function sum(l) { return l.filter(counted).reduce(function (a, c) { return a + c.amount; }, 0); }
  function xlist() { return claims.filter(function (c) { return inMonth(c) && (S.xst === 'All' || c.status === S.xst); }); }
  /* a drawn receipt, standing in for the photo */
  function slip(c, w) {
    var line = '<i style="display:block;height:6px;border-radius:var(--radius-pill);background:var(--color-paper-2)"></i>';
    return '<span style="display:grid;gap:var(--space-2xs);width:' + w + ';padding:var(--space-sm) var(--space-md);background:var(--color-surface);color:var(--color-ink);border:var(--rule-hair) solid var(--color-edge);border-radius:var(--radius-sm);font-size:var(--text-xs);text-align:left;transform:rotate(-2deg)"><b style="text-align:center">' + esc(c.vendor || 'Receipt') + '</b><span class="m-muted" style="text-align:center">' + esc(c.date) + ' 2026</span>' + line + line + '<span ' + between + '><span>Total</span><b>' + money(c.amount) + '</b></span></span>';
  }
  function photo(c) {
    return c.file ? '<button type="button" data-sheet="mng_receipt" data-arg="' + c.id + '" aria-label="Open the receipt photo" class="m-photo" style="width:100%;border:0;cursor:pointer;height:176px">' + slip(c, '188px') + '</button>' : M.banner('No receipt attached. Claims without a receipt may be sent back.', 'amber', 'camera');
  }
  function thumb(c) {
    if (!c.file) return M.tile('camera', 'amber');
    var line = function (w) { return '<i style="display:block;height:3px;width:' + w + ';background:var(--color-edge);border-radius:var(--radius-pill)"></i>'; };
    return '<span aria-hidden="true" style="display:grid;place-items:center;width:40px;height:52px;flex-shrink:0;border-radius:var(--radius-sm);background:var(--color-paper-2)"><span style="display:grid;gap:3px;justify-items:start;width:26px;padding:5px 4px;background:var(--color-surface);border:var(--rule-hair) solid var(--color-rule);transform:rotate(-4deg)">' + line('100%') + line('70%') + line('85%') + line('50%') + '</span></span>';
  }
  sheet('receipt', function (id) {
    var c = claimOf(id);
    return { title: c.file, body: '<div class="m-photo" style="height:320px">' + slip(c, '232px') + '</div>' + note('Sample receipt drawn for the prototype.') + M.btns([M.btn('Download', { icon: 'download', act: 'mng_say', arg: 'Receipt downloaded' }), M.btn('Back to claim', { sheet: 'mng_claim', arg: c.id })]) };
  });
  sheet('claim', function (id) {
    var c = claimOf(id), waiting = c.status === 'Submitted';
    var acts = [];
    if (waiting) acts.push(M.btn('Send back', { act: 'mng_decide', arg: c.id + '|Sent back|Send back' }), M.btn('Decline', { kind: 'danger', act: 'mng_decide', arg: c.id + '|Declined|Decline' }));
    if ((c.status === 'Approved' || c.status === 'Reimbursed') && !c.reversed) acts.push(M.btn('Reverse', { kind: 'danger', act: 'mng_next', arg: 'reverse|' + c.id }));
    acts.push(M.btn('Add comment', { kind: 'ghost', act: 'mng_next', arg: 'comment|' + c.id }));
    var ok = waiting ? 'Approve' : c.status === 'Approved' ? 'Mark reimbursed' : c.status === 'Sent back' ? 'Fix and resubmit' : null;
    return { title: c.id + ', ' + money(c.amount), ok: ok, cancel: 'Close',
      body: photo(c) + '<div><b>' + esc(c.what) + '</b><div style="margin-top:var(--space-2xs)">' + M.tag(c.status, XT[c.status]) + (c.reversed ? ' ' + M.tag('Reversed', 'amber') : '') + '</div></div>' +
        (c.flag && waiting ? M.banner('Unusual claim (AI). ' + c.flag + ' You still decide.', 'amber', 'alert') : '') +
        M.facts([['Claimed by', c.who], ['Expense date', c.date], ['Category', c.cat], ['Project', c.project], ['Vendor', c.vendor || 'Not given'], ['Receipt', c.file || 'No receipt'], ['Reimbursement', c.ref || 'Not recorded']]) +
        '<b style="margin-top:var(--space-sm)">Approval chain</b>' + M.list(tiers.map(function (t) { var need = t[2] === tierFor(c.amount); return M.row({ icon: need ? 'check' : 'minus', title: t[2], sub: money(t[0]) + ' to ' + money(t[1]), end: M.tag(need ? (waiting ? 'Waiting' : 'Decided') : 'Not needed', need ? (waiting ? 'amber' : 'green') : '') }); })) +
        '<b style="margin-top:var(--space-sm)">History and comments</b>' + M.time(c.history.map(function (h) { return ['clock', h.slice(h.indexOf(',') + 2), h.slice(0, h.indexOf(','))]; })) +
        (!waiting && c.status !== 'Sent back' ? note('A decided approval cannot be edited. To correct it, add a reversal.') : '') + M.btns(acts),
      onOk: function () {
        if (waiting) { c.status = 'Approved'; c.history.push('13 Dec, approved by ' + ME + ' (' + tierFor(c.amount) + ')'); paint(); M.toast(c.id + ' approved'); }
        else if (c.status === 'Approved') open('reimburse', c.id);
        else open('expense', c.id);
      } };
  });
  act('next', function (arg) { var p = arg.split('|'); M.close(true); open(p[0], p[1]); });
  act('decide', function (arg) {
    var p = arg.split('|'), c = claimOf(p[0]); M.close(true);
    M.show({ title: p[2] + ' ' + c.id, ok: p[2], danger: p[2] === 'Decline', body: note(c.who + ' reads this reason.') + M.form(M.field('Reason', { type: 'area', req: true, name: 'why' })), onOk: function (v) { c.status = p[1]; c.history.push('13 Dec, ' + p[1].toLowerCase() + ' by ' + ME + ': ' + v.why); paint(); M.toast(c.id + ' ' + p[1].toLowerCase()); } });
  });
  sheet('comment', function (id) { var c = claimOf(id); return { title: 'Comment on ' + c.id, ok: 'Add comment', body: M.form(M.field('Comment', { type: 'area', req: true, name: 't' })), onOk: function (v) { c.history.push('13 Dec, ' + ME + ' wrote: ' + v.t); paint(); open('claim', c.id); } }; });
  sheet('reverse', function (id) { var c = claimOf(id); return { title: 'Reverse ' + c.id, ok: 'Add reversal', body: note('A separate record of ' + money(-c.amount) + ' is added. The first claim is not changed.') + M.form(M.field('Reason', { type: 'area', req: true, name: 'why' })), onOk: function (v) { c.reversed = true; claims.unshift(claim(c.id + '-R', '13 Dec', 'Reversal of ' + c.id + ': ' + v.why, c.who, c.project, c.cat, -c.amount, '', 'Reversal', '')); paint(); M.toast('Reversal added'); } }; });
  sheet('reimburse', function (id) { var c = claimOf(id); return { title: 'Mark ' + c.id + ' reimbursed', ok: 'Record', body: note('VelBEE records this. It does not pay anyone.') + M.form(M.field('Paid on', { type: 'date', value: '13 Dec 2026', name: 'on' }) + M.field('Reference', { req: true, placeholder: 'Bank or cash voucher number', name: 'ref' })), onOk: function (v) { c.status = 'Reimbursed'; c.ref = v.ref + ', ' + v.on; c.history.push('13 Dec, marked reimbursed by ' + ME); paint(); M.toast('Recorded as reimbursed'); } }; });
  sheet('expense', function (id) {
    var c = id ? claimOf(id) : null;
    var live = cats.filter(function (x) { return x[1]; }).map(function (x) { return x[0]; });
    return { title: c ? 'Fix and resubmit ' + c.id : 'Add an expense', ok: 'Submit expense',
      body: '<button type="button" class="m-photo" data-act="mng_snap" aria-label="Take a photo of the receipt" style="width:100%;border:var(--rule-hair) dashed var(--color-edge);cursor:pointer;height:148px" id="mng-snap"><span style="display:grid;justify-items:center;gap:var(--space-2xs)">' + ico('camera') + '<b>Take a photo of the receipt</b><span class="m-muted">Or a PDF. Claims without one may be sent back.</span></span></button>' +
        M.btns([M.btn('Read receipt', { icon: 'bolt', act: 'mng_read' })]) + '<p class="m-muted" id="mng-readmsg">Fills the fields for you to check.</p>' +
        M.form(M.field('What was it for', { req: true, value: c ? c.what : '', name: 'what' }) + M.field('Amount (₹)', { type: 'number', req: true, value: c ? String(c.amount) : '', name: 'amount' }) + M.field('Expense date', { type: 'date', value: c ? c.date + ' 2026' : '13 Dec 2026', name: 'date' }) + M.field('Category', { type: 'select', options: live, req: true, value: c ? c.cat : '', name: 'cat' }) + M.field('Project', { type: 'select', options: PROJECTS.concat(['All projects']), value: c ? c.project : 'Skyline Towers', name: 'project' }) + M.field('Vendor', { value: c ? c.vendor : '', name: 'vendor' })),
      onOk: function (v) {
        var a = +v.amount.replace(/[,₹ ]/g, '');
        if (!(a > 0)) return M.toast('Enter the amount as a number above 0');
        var file = S.snapped ? 'receipt-13dec.jpg' : c ? c.file : ''; S.snapped = false;
        var date = v.date.replace(' 2026', '');
        if (c) { Object.assign(c, { what: v.what, amount: a, date: date, cat: v.cat, project: v.project, vendor: v.vendor, file: file, status: 'Submitted' }); c.history.push('13 Dec, resubmitted by ' + c.who); }
        else claims.unshift(claim('EX-' + nextClaim++, date, v.what, ME, v.project, v.cat, a, file, 'Submitted', v.vendor));
        S.xp = 'claims'; S.xst = 'All'; paint(); M.toast('Expense submitted to the ' + tierFor(a));
      } };
  });
  act('snap', function (a, el) {
    S.snapped = true; el.style.borderStyle = 'solid';
    el.innerHTML = slip({ vendor: 'Sample Fuel Station', date: '12 Dec', amount: 1250 }, '172px');
    el.setAttribute('aria-label', 'Receipt photo added. Tap to take it again'); M.toast('Receipt photo added');
  });
  act('read', function () {
    var msg = document.getElementById('mng-readmsg');
    if (!S.snapped) { msg.textContent = 'Take a photo of the receipt first.'; return; }
    var body = msg.parentNode;
    function set(n, v) { var f = body.querySelector('[data-name="' + n + '"]'); if (f.dataset.pick) { f.dataset.value = v; f.querySelector('span').textContent = v; } else f.value = v; }
    set('what', 'Fuel for site visits'); set('amount', '1250'); set('date', '12 Dec 2026'); set('cat', 'Fuel'); set('vendor', 'Sample Fuel Station');
    msg.textContent = 'Filled with sample values. Check each field before you submit.';
  });
  menu('month', function () { return { title: 'Month', items: ['December 2026', 'November 2026', 'All months'].map(function (m) { return { icon: m === S.month ? 'check' : 'calendar', label: m, run: function () { S.month = m; paint(); } }; }) }; });
  menu('cat', function (i) {
    var c = cats[i];
    return { title: c[0], items: [{ icon: 'edit', label: 'Edit name', sheet: 'mng_cat', arg: i }, { icon: c[1] ? 'x' : 'check', label: c[1] ? 'Deactivate' : 'Activate', run: function () { c[1] = !c[1]; paint(); M.toast(c[0] + (c[1] ? ' is on' : ' is off')); } }] };
  });
  sheet('cat', function (i) { var c = i == null || i === '' ? null : cats[i]; return { title: c ? 'Edit category' : 'Add a category', ok: 'Save', body: M.form(M.field('Name', { req: true, value: c ? c[0] : '', name: 'name' })), onOk: function (v) { if (c) c[0] = v.name; else cats.push([v.name, true]); paint(); M.toast('Category saved'); } }; });
  sheet('tier', function (i) {
    var t = i == null || i === '' ? null : tiers[i];
    return { title: t ? 'Edit approval tier' : 'Add an approval tier', ok: 'Save', body: M.form(M.field('From amount (₹)', { type: 'number', req: true, value: t ? String(t[0]) : '', name: 'a' }) + M.field('To amount (₹)', { type: 'number', req: true, value: t ? String(t[1]) : '', name: 'b' }) + M.field('Approver', { type: 'select', options: ['Team leader', 'Sales head', 'Accounts', 'Owner'], value: t ? t[2] : 'Sales head', name: 'who' })),
      onOk: function (v) {
        var a = +v.a, b = +v.b;
        if (!(b > a)) return M.toast('The second amount must be higher than the first');
        if (tiers.some(function (x) { return x !== t && a <= x[1] && b >= x[0]; })) return M.toast('This range overlaps another tier. Change the amounts');
        if (t) { t[0] = a; t[1] = b; t[2] = v.who; } else tiers.push([a, b, v.who]);
        tiers.sort(function (p, q) { return p[0] - q[0]; }); paint(); M.toast('Tier saved');
      } };
  });
  M.screen('expenses', {
    group: 'Team tools', title: 'Expenses', tab: 'more', ws: ['expenses'], sub: 'Travel, site and marketing claims',
    actions: [{ icon: 'download', label: 'Export claims', toast: 'Claims exported as a CSV file' }, { icon: 'rupee', label: 'Store', go: 'store' }],
    body: function () {
      var h = seg('xp', [['claims', 'Claims'], ['reports', 'Reports'], ['settings', 'Settings']]);
      var all = claims.filter(inMonth), waiting = all.filter(function (c) { return c.status === 'Submitted'; });
      if (S.xp === 'claims') {
        var l = xlist();
        h += card('<div ' + between + '><button type="button" class="btn" data-menu="mng_month" style="color:inherit">' + esc(S.month) + ico('chevron-down') + '</button><span class="m-muted">' + plural(all.length, 'claim') + '</span></div><strong style="display:block;font-size:var(--text-display);margin-top:var(--space-xs)">' + money(sum(all)) + '</strong><span class="m-muted">' + (waiting.length ? plural(waiting.length, 'claim') + ' waiting, ' + money(sum(waiting)) : 'Nothing waiting for approval') + '</span>', 'brand') +
          chips('xst', ['All', 'Submitted', 'Approved', 'Reimbursed', 'Sent back', 'Declined', 'Reversal']) +
          (l.length ? M.list(l.map(function (c) { return M.row({ lead: thumb(c), title: c.what, sub: c.who + ', ' + c.date + ', ' + c.project, tags: M.tag(c.status, XT[c.status]) + (c.flag && c.status === 'Submitted' ? M.tag('Unusual', 'amber') : ''), end: end(money(c.amount)), sheet: 'mng_claim', arg: c.id }); })) : none('file', 'No claims with this status', 'Choose another status or month.')) +
          note(plural(l.length, 'claim') + ', total ' + money(sum(l)) + '. Expense tracking only: VelBEE records claims and approvals. It does not pay anyone.');
      } else if (S.xp === 'reports') {
        var g = {};
        all.filter(counted).forEach(function (c) { var k = S.by === 'Category' ? c.cat : S.by === 'Person' ? c.who : S.by === 'Project' ? c.project : c.date.split(' ')[1] + ' 2026'; g[k] = g[k] || [0, 0]; g[k][0]++; g[k][1] += c.amount; });
        var rows = Object.keys(g).map(function (k) { return [k, g[k][0], g[k][1]]; }).sort(function (a, b) { return b[2] - a[2]; }), max = rows.length ? rows[0][2] : 1;
        h += chips('by', ['Category', 'Person', 'Project', 'Month']) + M.btn(S.month, { icon: 'calendar', menu: 'mng_month' }) +
          (rows.length ? card('<div style="display:grid;gap:var(--space-md)">' + rows.map(function (r) { return '<div ' + stack + '><div ' + between + '><span><b>' + esc(r[0]) + '</b><br><span class="m-muted">' + plural(r[1], 'claim') + '</span></span><b>' + money(r[2]) + '</b></div>' + M.progress(Math.max(3, Math.round(r[2] / max * 100)), r[0] + ' share') + '</div>'; }).join('') + '</div>') : none('report', 'No claims in this month', 'Choose another month.')) +
          M.btn('Export report', { icon: 'download', block: true, act: 'mng_say', arg: 'Report exported as a CSV file' }) + note('Declined and sent back claims are left out.');
      } else {
        h += group('Categories', cats.map(function (c, i) { return M.row({ icon: 'tag', title: c[0], sub: c[1] ? 'Offered in new claims' : 'Not offered', menu: 'mng_cat', arg: i, end: ico('dots') }); }), ['Add category', { sheet: 'mng_cat' }]) +
          group('Approval tiers', tiers.map(function (t, i) { return M.row({ icon: 'rupee', title: t[2], sub: money(t[0]) + ' to ' + money(t[1]), sheet: 'mng_tier', arg: i, end: ico('edit') }); }), ['Add tier', { sheet: 'mng_tier' }]);
      }
      return h;
    },
    fab: function () { return S.xp === 'claims' ? { label: 'Add expense', sheet: 'mng_expense' } : null; },
    mount: keepChips,
    empty: ['No claims yet', 'Add a claim and attach a photo of the receipt.', 'Add expense', { sheet: 'mng_expense' }]
  });

  /* ================================================================ support */
  var CATS = ['Possession and handover', 'Payments and receipts', 'Documents', 'Construction query', 'Site visit', 'Other'];
  var HOURS = { Urgent: 4, High: 24, Normal: 48, Low: 96 };
  var TS = { prefix: 'TKT-', next: 1057, escalate: ME, remind: '2 hours before' };
  function tk(no, subject, who, cat, pri, assignee, status, due, o) { return Object.assign({ no: no, subject: subject, who: who, kind: 'Lead', cat: cat, pri: pri, assignee: assignee, status: status, due: due, files: [], escalated: false, draft: '', history: [['12 Dec', 'Ticket created by ' + ME]] }, o); }
  var tickets = [
    tk('TKT-1056', 'Receipt for booking amount not received', 'Arjun Reddy', 'Payments and receipts', 'High', 'Sneha N.', 'Open', 12, { history: [['11 Dec, 10:05 am', 'Ticket created by Ravi Kumar'], ['11 Dec, 10:06 am', 'Assigned to Sneha N.']] }),
    tk('TKT-1055', 'When will Tower A be handed over', 'Meera Rao', 'Possession and handover', 'Normal', 'Ravi Kumar', 'Open', 15),
    tk('TKT-1053', 'Copy of the sale agreement draft', 'Sana Joshi', 'Documents', 'Normal', 'Sanjay Rao', 'Waiting on buyer', 14),
    tk('TKT-1050', 'Crack in the sample flat balcony wall', 'Kiran Tiwari', 'Construction query', 'Urgent', 'Ravi Kumar', 'Open', 11, { kind: 'Contact', escalated: true, files: ['balcony-photo.jpg'], history: [['10 Dec', 'Ticket created by Sneha N.'], ['11 Dec', 'Escalated to Ravi Kumar, past due']] }),
    tk('TKT-1047', 'Change the visit to Saturday', 'Neha Kapoor', 'Site visit', 'Low', 'Priya M.', 'Solved', 9)
  ];
  var TT = { Open: 'blue', 'Waiting on buyer': 'amber', Solved: 'green' }, PT = { Urgent: 'red', High: 'orange', Normal: '', Low: '' };
  S.sup = 'tickets'; S.tst = 'All'; S.tf = { cat: 'All categories', who: 'All people', pri: 'All priorities' };
  function overdue(t) { return t.status !== 'Solved' && t.due < 13; }
  var curT = 'TKT-1056';
  function ticketOf(no) { return tickets.filter(function (t) { return t.no === no; })[0] || tickets[0]; }
  function log(k, text) { k.history.push(['13 Dec, now', text]); }
  sheet('tfilter', function () {
    return { title: 'Filter tickets', ok: 'Show tickets', body: M.form(M.field('Category', { type: 'select', options: ['All categories'].concat(CATS), value: S.tf.cat, name: 'cat' }) + M.field('Assignee', { type: 'select', options: ['All people'].concat(TEAM), value: S.tf.who, name: 'who' }) + M.field('Priority', { type: 'select', options: ['All priorities', 'Urgent', 'High', 'Normal', 'Low'], value: S.tf.pri, name: 'pri' })), onOk: function (v) { S.tf = v; S.sup = 'tickets'; paint(); } };
  });
  menu('supmore', function () { return { title: 'Support', items: [{ icon: 'download', label: 'Export tickets', toast: 'Tickets exported as a CSV file' }, { icon: 'help', label: 'Ask VelBEE for help', go: 'help' }] }; });
  act('late', function () { S.tst = 'Overdue'; S.sup = 'tickets'; paint(); });
  sheet('newticket', function (who) {
    return { title: 'New ticket', ok: 'Create ticket', body: note('Do not paste passwords or keys here.') + M.form(M.field('Lead or contact', { type: 'select', options: D.leads.map(function (l) { return l.name; }).concat(['Kiran Tiwari']), value: who || '', req: true, name: 'who' }) + M.field('Subject', { req: true, name: 'subject' }) + M.field('What happened', { type: 'area', name: 'desc' })) + M.btns([M.btn('Suggest category and priority', { icon: 'bolt', act: 'mng_sort' })]) + '<p class="m-muted" id="mng-sortmsg"></p>' +
        M.form(M.field('Category', { type: 'select', options: CATS, value: 'Other', name: 'cat' }) + M.field('Priority', { type: 'select', options: ['Urgent', 'High', 'Normal', 'Low'], value: 'Normal', name: 'pri' }) + M.field('Assignee', { type: 'select', options: TEAM, value: ME, name: 'assignee' }) + M.field('Due', { type: 'date', placeholder: 'From settings', name: 'due' })) + M.btns([M.btn('Attach a file', { icon: 'clip', act: 'mng_attachnote' })]) + note('PDF, photo or document, up to 9 MB. Every file is scanned before anyone can open it.'),
      onOk: function (v) {
        var due = v.due ? parseInt(v.due, 10) : 13 + Math.ceil(HOURS[v.pri] / 24), no = TS.prefix + TS.next++;
        tickets.unshift(tk(no, v.subject, v.who, v.cat, v.pri, v.assignee, 'Open', due, { history: [['13 Dec', 'Ticket created by ' + ME]] }));
        M.go('ticket/' + no); M.toast(no + ' created');
      } };
  });
  act('attachnote', function (a, el) { el.innerHTML = ico('check') + 'photo.jpg attached'; });
  act('sort', function () {
    var msg = document.getElementById('mng-sortmsg'), body = msg.parentNode, f = function (n) { return body.querySelector('[data-name="' + n + '"]'); };
    var s = (f('subject').value + ' ' + f('desc').value).toLowerCase();
    if (s.trim().length < 5) { msg.textContent = 'Type the subject first.'; return; }
    var cat = /pay|receipt|money|amount/.test(s) ? CATS[1] : /possess|handover|key/.test(s) ? CATS[0] : /document|agreement|copy|noc/.test(s) ? CATS[2] : /crack|leak|construction|wall/.test(s) ? CATS[3] : /visit/.test(s) ? CATS[4] : CATS[5];
    var pri = /urgent|crack|leak|not received|refund/.test(s) ? 'High' : 'Normal';
    [['cat', cat], ['pri', pri]].forEach(function (x) { var b = f(x[0]); b.dataset.value = x[1]; b.querySelector('span').textContent = x[1]; });
    msg.textContent = 'Suggested: ' + cat + ', ' + pri + '. Change it if it is wrong.';
  });
  menu('tcat', function (i) {
    return { title: CATS[i], items: [{ icon: 'edit', label: 'Edit name', sheet: 'mng_tcat', arg: i }, { icon: 'trash', label: 'Remove', danger: true, run: function () { if (CATS.length < 2) return M.toast('Keep at least one category'); ask('Remove ' + CATS[i] + '?', 'Old tickets keep this category name.', 'Remove category', 'Category removed', function () { CATS.splice(i, 1); }); } }] };
  });
  sheet('tcat', function (i) { var old = i == null || i === '' ? null : CATS[i]; return { title: old ? 'Edit category' : 'Add a category', ok: 'Save', body: M.form(M.field('Name', { req: true, value: old || '', name: 'name' })), onOk: function (v) { if (old) { CATS[i] = v.name; tickets.forEach(function (k) { if (k.cat === old) k.cat = v.name; }); } else CATS.push(v.name); paint(); M.toast('Category saved'); } }; });
  sheet('tset', function () {
    return { title: 'Due times and numbering', ok: 'Save', body: M.form(Object.keys(HOURS).map(function (p) { return M.field(p + ', due in hours', { type: 'number', value: String(HOURS[p]), req: true, name: p }); }).join('') + M.field('Number starts with', { value: TS.prefix, req: true, name: 'prefix', help: 'Next: ' + TS.prefix + TS.next }) + M.field('Escalate overdue tickets to', { type: 'select', options: TEAM, value: TS.escalate, name: 'escalate' }) + M.field('Remind the assignee', { type: 'select', options: ['1 hour before', '2 hours before', '1 day before', 'Never'], value: TS.remind, name: 'remind' })),
      onOk: function (v) { var bad = Object.keys(HOURS).filter(function (p) { return !(+v[p] > 0); }); if (bad.length) return M.toast('Enter hours above 0 for ' + bad[0]); Object.keys(HOURS).forEach(function (p) { HOURS[p] = +v[p]; }); TS.prefix = v.prefix; TS.escalate = v.escalate; TS.remind = v.remind; paint(); M.toast('Ticket settings saved'); } };
  });
  M.screen('support', {
    group: 'Team tools', title: 'Support tickets', name: 'Support', tab: 'more', ws: ['support'], sub: 'Requests from your buyers',
    actions: [{ icon: 'filter', label: 'Filter tickets', sheet: 'mng_tfilter' }, { icon: 'dots', label: 'More support actions', menu: 'mng_supmore' }],
    body: function () {
      var late = tickets.filter(overdue).length;
      var h = (late ? '<button type="button" class="m-banner m-banner--amber" data-act="mng_late" style="width:100%;border:0;text-align:left;cursor:pointer;min-height:44px;align-items:center">' + ico('alert') + '<span style="flex:1"><b>' + plural(late, 'ticket is', 'tickets are') + ' overdue.</b> Show them</span>' + ico('chevron-right') + '</button>' : '') +
        seg('sup', [['tickets', 'Tickets'], ['settings', 'Settings']]);
      if (S.sup === 'settings') return h + group('Categories', CATS.map(function (c, i) { return M.row({ icon: 'tag', title: c, menu: 'mng_tcat', arg: i, end: ico('dots') }); }), ['Add category', { sheet: 'mng_tcat' }]) +
        group('Due times and numbering', [M.row({ icon: 'clock', title: 'Due times', sub: Object.keys(HOURS).map(function (p) { return p + ' ' + HOURS[p] + 'h'; }).join(', '), sheet: 'mng_tset', end: ico('edit') }), M.row({ icon: 'file', title: 'Ticket numbers', sub: 'Next: ' + TS.prefix + TS.next, sheet: 'mng_tset', end: ico('edit') }), M.row({ icon: 'alert', title: 'Escalate overdue to ' + TS.escalate, sub: 'Remind the assignee ' + TS.remind.toLowerCase(), sheet: 'mng_tset', end: ico('edit') })]);
      var f = S.tf;
      var l = tickets.filter(function (t) { return (S.tst === 'All' || (S.tst === 'Overdue' ? overdue(t) : t.status === S.tst)) && (f.cat === 'All categories' || t.cat === f.cat) && (f.who === 'All people' || t.assignee === f.who) && (f.pri === 'All priorities' || t.pri === f.pri); });
      return h + M.search('Search tickets') + chips('tst', ['All', 'Open', 'Waiting on buyer', 'Solved', 'Overdue']) +
        (l.length ? M.list(l.map(function (k) { return M.row({ av: k.who, title: k.subject, sub: k.no + ', ' + k.who + ', ' + k.assignee, tags: M.tag(k.status, TT[k.status]) + M.tag(k.pri, PT[k.pri]) + (overdue(k) ? M.tag('Overdue', 'red') : '') + (k.escalated ? M.tag('Escalated', 'violet') : ''), end: esc(k.due + ' Dec'), go: 'ticket/' + k.no }); })) + note('Showing ' + l.length + ' of ' + tickets.length + ' tickets') : none('search', 'No ticket matches', 'Change the filters.'));
    },
    fab: function () { return S.sup === 'tickets' ? { label: 'New ticket', sheet: 'mng_newticket' } : null; },
    mount: keepChips,
    empty: ['No tickets yet', 'Raise a ticket when a buyer asks for help.', 'New ticket', { sheet: 'mng_newticket' }]
  });

  /* ---------- one ticket ---------- */
  sheet('note', function () { var k = ticketOf(curT); return { title: 'Internal note', ok: 'Add note', body: note('The buyer never sees this.') + M.form(M.field('Note', { type: 'area', req: true, name: 't' })), onOk: function (v) { log(k, 'Internal note by ' + ME + ': ' + v.t); paint(); M.toast('Note added'); } }; });
  sheet('due', function () { var k = ticketOf(curT); return { title: 'Change due date', ok: 'Save', body: M.form(M.field('Due', { type: 'date', value: k.due + ' Dec 2026', req: true, name: 'due' }) + M.field('Reason', { req: true, name: 'why' })), onOk: function (v) { k.due = parseInt(v.due, 10); log(k, 'Due date changed to ' + k.due + ' Dec: ' + v.why); paint(); } }; });
  sheet('tfield', function (key) {
    var k = ticketOf(curT), o = { assignee: ['Assignee', TEAM, 'Assigned to '], status: ['Status', ['Open', 'Waiting on buyer', 'Solved'], 'Status changed to '], pri: ['Priority', ['Urgent', 'High', 'Normal', 'Low'], 'Priority changed to '] }[key];
    return { title: o[0], ok: 'Save', body: M.form(M.field(o[0], { type: 'select', options: o[1], value: k[key], name: 'v' })), onOk: function (v) { k[key] = v.v; log(k, o[2] + v.v + ' by ' + ME); paint(); } };
  });
  act('attach', function () {
    var k = ticketOf(curT), n = 'photo-' + (k.files.length + 1) + '.jpg';
    M.show({ title: 'Add a file to ' + k.no, ok: 'Add file', body: '<div class="m-photo">' + ico('camera') + '</div>' + note('Take a photo or choose a PDF. Up to 9 MB. Every file is scanned before anyone can open it.'), onOk: function () { k.files.push(n); log(k, 'File added by ' + ME + ': ' + n); paint(); M.toast('File added. It opens after the scan'); } });
  });
  sheet('file', function (f) { return { title: f, body: '<div class="m-photo" style="height:260px">' + ico('photo') + '</div>' + M.tag('Checked', 'green') + note('Sample file.') }; });
  act('escalate', function () { var k = ticketOf(curT); ask('Escalate ' + k.no + '?', TS.escalate + ' is told and the ticket is marked escalated.', 'Escalate', k.no + ' escalated', function () { k.escalated = true; log(k, 'Escalated to ' + TS.escalate + ' by ' + ME); }); });
  act('solve', function () { var k = ticketOf(curT); k.status = k.status === 'Solved' ? 'Open' : 'Solved'; log(k, (k.status === 'Solved' ? 'Marked solved by ' : 'Reopened by ') + ME); paint(); M.toast(k.no + (k.status === 'Solved' ? ' solved' : ' reopened')); });
  act('aidraft', function () { var k = ticketOf(curT); k.draft = 'Hello ' + k.who.split(' ')[0] + ', we have your request about "' + k.subject.toLowerCase() + '" (' + k.no + '). ' + k.assignee + ' is checking it and will update you.'; paint(); M.toast('Draft ready. Read it before you send'); });
  act('reply', function () {
    var k = ticketOf(curT), t = val('mng-reply-' + k.no);
    if (!t) return M.toast('Write the reply first');
    log(k, 'Reply to buyer by ' + ME + ': ' + t); k.draft = ''; k.status = 'Waiting on buyer'; paint(); M.toast('Added to the history. Nothing is sent here');
  });
  document.addEventListener('input', function (e) { if (e.target.id && e.target.id.indexOf('mng-reply-') === 0) ticketOf(e.target.id.slice(10)).draft = e.target.value; });
  M.screen('ticket', {
    group: 'Team tools', name: 'Ticket', tab: 'more', ws: ['ticket'],
    title: function (c) { return ticketOf(c.arg).no; },
    actions: function () { return [{ icon: 'edit', label: 'Add an internal note', sheet: 'mng_note' }, { icon: 'calendar', label: 'Change due date', sheet: 'mng_due' }]; },
    body: function (c) {
      var k = ticketOf(c.arg); curT = k.no;
      var done = k.status === 'Solved';
      var others = tickets.filter(function (x) { return x.who === k.who && x !== k; });
      var quick = [{ icon: done ? 'refresh' : 'check', label: done ? 'Reopen' : 'Solve', act: 'mng_solve' }, { icon: 'clip', label: 'Add file', act: 'mng_attach' }, { icon: 'chat', label: 'Inbox', go: 'inbox' }, k.escalated || done ? { icon: 'edit', label: 'Note', sheet: 'mng_note' } : { icon: 'alert', label: 'Escalate', act: 'mng_escalate' }];
      return card('<div ' + stack + '><div class="m-tags" style="display:flex;flex-wrap:wrap;gap:var(--space-2xs)">' + M.tag(k.status, TT[k.status]) + M.tag(k.pri, PT[k.pri]) + (overdue(k) ? M.tag('Overdue', 'red') : '') + (k.escalated ? M.tag('Escalated', 'violet') : '') + '</div><h2 style="font-size:var(--text-lg)">' + esc(k.subject) + '</h2>' + note('Raised by the buyer.') + '</div>') +
        (overdue(k) ? M.banner('Past the due date of ' + k.due + ' Dec. ' + k.assignee + ' gets a reminder. ' + (k.escalated ? 'Escalated to ' + TS.escalate + '.' : 'Escalate if you need help.'), 'amber', 'clock') : '') +
        M.quick(quick) +
        group('Details', [M.row({ av: k.who, title: k.who, sub: 'Buyer, linked as ' + k.kind.toLowerCase() + '. ' + k.cat }), M.row({ title: 'Assignee', end: esc(k.assignee) + '', sheet: 'mng_tfield', arg: 'assignee' }), M.row({ title: 'Status', end: esc(k.status), sheet: 'mng_tfield', arg: 'status' }), M.row({ title: 'Priority', end: esc(k.pri), sheet: 'mng_tfield', arg: 'pri' }), M.row({ title: 'Due', end: esc(k.due + ' Dec'), sheet: 'mng_due' })]) +
        M.head('Files') + (k.files.length ? M.list(k.files.map(function (f) { return M.row({ icon: 'photo', title: f, tags: M.tag('Checked', 'green'), sheet: 'mng_file', arg: f, end: ico('eye') }); })) : note('No files yet.')) +
        M.head('Reply to ' + k.who) + card('<div ' + stack + '><textarea class="textarea input" rows="4" style="height:auto" id="mng-reply-' + k.no + '" aria-label="Reply to the buyer" placeholder="Write your reply">' + esc(k.draft) + '</textarea>' + note('The reply goes through the Inbox on WhatsApp. You press send.') + M.btn('Draft reply', { icon: 'bolt', act: 'mng_aidraft', block: true }) + '</div>') +
        M.head('History') + card(M.time(k.history.map(function (x) { return [/note/i.test(x[1]) ? 'edit' : /reply/i.test(x[1]) ? 'send' : /escal/i.test(x[1]) ? 'alert' : 'clock', x[1], x[0]]; })) + note('History is only added to. Nothing is changed or removed.')) +
        M.head('Tickets of this buyer', ['New ticket', { sheet: 'mng_newticket', arg: k.who }]) + (others.length ? M.list(others.map(function (x) { return M.row({ icon: 'file', title: x.no, sub: x.subject, go: 'ticket/' + x.no }); })) : note('No other tickets.'));
    },
    footer: function () { return M.btn('Send reply', { kind: 'primary', icon: 'send', act: 'mng_reply' }); },
    empty: ['No ticket here', 'Pick a ticket from the list.', 'Open tickets', { go: 'support' }]
  });

  /* ================================================================ people records */
  var departments = [{ name: 'Sales', head: 'Ravi Kumar' }, { name: 'Pre-sales', head: 'Sneha N.' }, { name: 'Marketing', head: 'Nisha Varma' }, { name: 'Accounts', head: 'Suresh Babu' }];
  function mail(n) { return n.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '') + '@sunrise.example'; }
  function emp(name, dept, title, mgr, from, member, o) {
    return Object.assign({ name: name, dept: dept, title: title, manager: mgr, member: member, invited: false, state: 'Working', email: mail(name), role: member ? 'Agent' : '', emergency: '', phone: '98480 ' + (10000 + name.length * 731), history: [[from, dept, title, mgr]], docs: [['Offer letter.pdf', from, '120 KB'], ['ID proof.jpg', from, '340 KB']],
      join: [['Sign the offer letter', 'HR', true], ['Collect ID and bank proof', 'HR', true], ['Create workspace sign-in', 'Admin', member], ['Product and project training', 'Manager', true]], leave: [['Hand over open leads and tasks', 'Manager', false], ['Return laptop and phone', 'HR', false], ['Settle pending expense claims', 'Accounts', false], ['Disable workspace sign-in', 'Admin', false]], open: [0, 0] }, o);
  }
  var emps = [emp('Ravi Kumar', 'Sales', 'Sales head', '', '1 Apr 2024', true, { role: 'Workspace admin', open: [42, 7] }), emp('Sneha N.', 'Pre-sales', 'Team leader', 'Ravi Kumar', '10 Jun 2025', true, { role: 'Team leader', open: [31, 5] }), emp('Sanjay Rao', 'Sales', 'Sales executive', 'Ravi Kumar', '2 Feb 2026', true, { open: [24, 4] }), emp('Priya M.', 'Pre-sales', 'Tele-caller', 'Sneha N.', '1 Dec 2026', true, { open: [12, 3] }), emp('Nisha Varma', 'Marketing', 'Marketing lead', 'Ravi Kumar', '15 Jan 2025', false), emp('Suresh Babu', 'Accounts', 'Accountant', 'Ravi Kumar', '3 Aug 2024', false)];
  emps[2].history = [['1 Oct 2026', 'Sales', 'Sales executive', 'Ravi Kumar'], ['2 Feb 2026', 'Pre-sales', 'Tele-caller', 'Sneha N.']];
  emps[3].join[3][2] = false;
  S.hr = 'directory'; S.dept = 'All'; S.etab = 'record'; S.as = 'HR role';
  var curE = 2;
  function E() { return emps[curE]; }
  function names() { return emps.map(function (e) { return e.name; }); }
  function deptNames() { return departments.map(function (x) { return x.name; }); }
  function signTag(e) { return M.tag(e.member ? 'Member' : e.invited ? 'Invited' : 'No sign-in', e.member ? 'blue' : e.invited ? 'amber' : ''); }
  sheet('addemp', function () {
    return { title: 'Add an employee', ok: 'Add employee', body: M.form(M.field('Full name', { req: true, name: 'name' }) + M.field('Phone', { type: 'tel', name: 'phone' }) + M.field('Department', { type: 'select', options: deptNames(), value: 'Sales', name: 'dept' }) + M.field('Job title', { req: true, name: 'title' }) + M.field('Manager', { type: 'select', options: names(), value: ME, name: 'manager' }) + M.field('Joining date', { type: 'date', value: '14 Dec 2026', name: 'from' }) + M.field('Work email', { type: 'email', placeholder: 'name@company.com', name: 'email', help: 'Fill this to send a sign-in invite. Leave empty for no sign-in.' }) + M.field('Role', { type: 'select', options: ['Agent', 'Team leader', 'Workspace admin'], value: 'Agent', name: 'role' })),
      onOk: function (v) {
        if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) return M.toast('Enter a full email address, then add again');
        var e = emp(v.name, v.dept, v.title, v.manager, v.from, false, { docs: [], email: v.email, invited: !!v.email, role: v.email ? v.role : '', phone: v.phone || 'Not given', join: [['Sign the offer letter', 'HR', false], ['Collect ID and bank proof', 'HR', false], ['Create workspace sign-in', 'Admin', false], ['Product and project training', 'Manager', false]] });
        emps.push(e); S.etab = 'record'; M.go('employee/' + (emps.length - 1)); M.toast(v.email ? v.name + ' added. Invite sent' : v.name + ' added');
      } };
  });
  sheet('editemp', function () {
    var e = E();
    return { title: 'Edit ' + e.name, ok: 'Save details', body: note('Department, job title and manager are changed with Change assignment, so the history is kept.') + M.form(M.field('Full name', { req: true, value: e.name, name: 'name' }) + M.field('Phone', { type: 'tel', req: true, value: e.phone, name: 'phone' }) + M.field('Work email', { type: 'email', value: e.email, name: 'email' }) + M.field('Emergency contact', { value: e.emergency, placeholder: 'Name and phone', name: 'emergency' })),
      onOk: function (v) { emps.forEach(function (x) { if (x.manager === e.name) x.manager = v.name; }); departments.forEach(function (x) { if (x.head === e.name) x.head = v.name; }); Object.assign(e, v); paint(); M.toast('Details saved'); } };
  });
  sheet('assign', function () {
    var e = E();
    return { title: 'Change assignment', ok: 'Save', body: note('The old assignment stays in the history.') + M.form(M.field('Department', { type: 'select', options: deptNames(), value: e.dept, name: 'dept' }) + M.field('Job title', { req: true, value: e.title, name: 'title' }) + M.field('Manager', { type: 'select', options: ['None'].concat(names().filter(function (x) { return x !== e.name; })), value: e.manager || 'None', name: 'manager' }) + M.field('Effective from', { type: 'date', value: '14 Dec 2026', name: 'from' })),
      onOk: function (v) { var m = v.manager === 'None' ? '' : v.manager; e.history.unshift([v.from, v.dept, v.title, m]); e.dept = v.dept; e.title = v.title; e.manager = m; paint(); M.toast('Assignment saved'); } };
  });
  sheet('leaving', function () {
    var e = E(), others = emps.filter(function (x) { return x !== e && x.member && x.state === 'Working'; }).map(function (x) { return x.name; });
    return { title: e.name + ' is leaving', ok: 'Continue', body: M.facts([['Open leads', e.open[0]], ['Open tasks', e.open[1]]]) + M.form(M.field('Who takes the open leads', { type: 'select', options: others, req: true, name: 'leads' }) + M.field('Who takes the open tasks', { type: 'select', options: others, req: true, name: 'tasks' }) + M.field('Last working day', { type: 'date', value: '31 Dec 2026', name: 'last' })),
      onOk: function (v) {
        ask('Hand over and disable ' + e.name + '?', e.open[0] + ' leads go to ' + v.leads + ' and ' + e.open[1] + ' tasks go to ' + dot(v.tasks) + ' Their sign-in is disabled. Past records keep their name.', 'Disable and hand over', 'Work handed over. Sign-in disabled', function () {
          var a = emps.filter(function (x) { return x.name === v.leads; })[0], b = emps.filter(function (x) { return x.name === v.tasks; })[0];
          a.open[0] += e.open[0]; b.open[1] += e.open[1]; e.open = [0, 0]; e.state = 'Leaving'; e.member = false; e.invited = false; e.leave[0][2] = true; e.leave[3][2] = true; e.lastDay = v.last; S.etab = 'checklist';
        });
      } };
  });
  act('unlink', function () {
    var e = E();
    ask((e.invited ? 'Cancel the invite for ' : 'Unlink the sign-in of ') + e.name + '?', e.invited ? 'The invite link stops working.' : 'They can no longer open the workspace from this record. The employee record stays.', e.invited ? 'Cancel invite' : 'Unlink', 'Sign-in removed', function () { e.member = e.invited = false; e.role = ''; e.join[2][2] = false; });
  });
  sheet('link', function () {
    var e = E();
    return { title: 'Link a sign-in', ok: 'Link sign-in', body: M.form(M.field('How', { type: 'select', options: ['Send a sign-in invite', 'Farah Ali, already signs in', 'Vikram Das, already signs in'], value: 'Send a sign-in invite', name: 'how' }) + M.field('Work email', { type: 'email', value: e.email, name: 'email', help: 'The invite goes here. They choose their own password.' }) + M.field('Role', { type: 'select', options: ['Agent', 'Team leader', 'Workspace admin'], value: 'Agent', name: 'role' })),
      onOk: function (v) {
        if (v.how === 'Send a sign-in invite') { if (!/^\S+@\S+\.\S+$/.test(v.email)) return M.toast('Enter a full email address'); e.email = v.email; e.role = v.role; e.invited = true; M.toast('Invite sent to ' + v.email); }
        else { e.email = mail(v.how.split(',')[0]); e.role = v.role; e.member = true; e.join[2][2] = true; M.toast('Sign-in linked'); }
        paint();
      } };
  });
  sheet('doc', function (j) { var f = E().docs[j]; return { title: f[0], body: '<div class="m-photo" style="height:260px">' + ico('file') + '</div>' + M.facts([['Added', f[1]], ['Size', f[2]]]) + M.btn('Download', { icon: 'download', block: true, act: 'mng_say', arg: f[0] + ' downloaded' }) }; });
  sheet('adddoc', function () { var e = E(); return { title: 'Upload a document', ok: 'Upload', body: '<div class="m-photo">' + ico('camera') + '</div>' + M.form(M.field('Name of the document', { req: true, placeholder: 'For example: Address proof', name: 'n' })) + note('PDF or photo.'), onOk: function (v) { e.docs.push([v.n, '13 Dec', 'just added']); paint(); M.toast('Document added'); } }; });
  sheet('additem', function (key) { var e = E(); return { title: 'Add a checklist item', ok: 'Add', body: M.form(M.field('Item', { req: true, name: 'item' }) + M.field('Owner', { type: 'select', options: ['HR', 'Admin', 'Manager', 'Accounts'], value: 'HR', name: 'who' })), onOk: function (v) { e[key].push([v.item, v.who, false]); paint(); } }; });
  sheet('dept', function (i) {
    var x = i == null || i === '' ? null : departments[i];
    return { title: x ? 'Edit department' : 'Add a department', ok: 'Save', body: M.form(M.field('Name', { req: true, value: x ? x.name : '', name: 'name' }) + M.field('Head', { type: 'select', options: names(), value: x ? x.head : ME, name: 'head' })),
      onOk: function (v) { if (x) { emps.forEach(function (e) { if (e.dept === x.name) e.dept = v.name; }); Object.assign(x, v); } else departments.push(v); paint(); M.toast('Department saved'); } };
  });
  menu('hrmore', function () { return { title: 'People', items: [{ icon: 'calendar', label: 'Leave', go: 'leave' }, { icon: 'download', label: 'Export people', toast: 'People exported as a CSV file' }, { icon: 'users', label: 'Workspace members', go: 'people' }] }; });
  M.screen('hr', {
    group: 'Team tools', title: 'Employees', name: 'People records (HR)', tab: 'more', ws: ['hr'],
    sub: function () { var w = emps.filter(function (e) { return e.state !== 'Left'; }); return plural(w.length, 'person', 'people') + ', ' + w.filter(function (e) { return e.member; }).length + ' with sign-in'; },
    actions: [{ icon: 'grid', label: 'Org chart', go: 'orgchart' }, { icon: 'dots', label: 'More people actions', menu: 'mng_hrmore' }],
    body: function () {
      var h = seg('hr', [['directory', 'Directory'], ['departments', 'Departments'], ['checklists', 'Checklists']]);
      if (S.hr === 'directory') {
        var l = emps.filter(function (e) { return S.dept === 'All' || e.dept === S.dept; });
        h += M.search('Search people') + chips('dept', ['All'].concat(deptNames())) + note('1 person joined this month.') +
          (l.length ? M.list(l.map(function (e) { return M.row({ av: e.name, title: e.name, sub: e.title + ', ' + e.dept, tags: signTag(e) + (e.state === 'Working' ? '' : M.tag(e.state, 'amber')), go: 'employee/' + emps.indexOf(e) }); })) : none('users', 'No one matches', 'Choose another department.')) +
          note('HR screens need HR permissions. The built-in Admin role does not have them. The owner creates an HR role.');
      } else if (S.hr === 'departments') {
        h += M.list(departments.map(function (x, i) { var c = emps.filter(function (e) { return e.dept === x.name && e.state !== 'Left'; }).length; return M.row({ icon: 'users', title: x.name, sub: 'Head: ' + x.head + ', ' + plural(c, 'person', 'people'), sheet: 'mng_dept', arg: i, end: ico('edit') }); })) + M.btn('Add department', { icon: 'plus', block: true, sheet: 'mng_dept' });
      } else {
        h += M.list(emps.map(function (e, i) { var lv = e.state !== 'Working', l = lv ? e.leave : e.join, done = l.filter(function (c) { return c[2]; }).length; return M.row({ av: e.name, title: e.name, sub: (lv ? 'Leaving' : 'Joining') + ' checklist, ' + done + ' of ' + l.length + ' done', end: M.tag(done === l.length ? 'Done' : 'Open', done === l.length ? 'green' : 'amber'), act: 'mng_checks', arg: i }); }));
      }
      return h;
    },
    fab: function () { return S.hr === 'directory' ? { label: 'Add employee', sheet: 'mng_addemp' } : null; },
    mount: keepChips,
    empty: ['No employees yet', 'Add the people who work in your company.', 'Add employee', { sheet: 'mng_addemp' }]
  });
  act('checks', function (i) { S.etab = 'checklist'; M.go('employee/' + i); });
  HOOK.chk = function (key, on) { var p = key.split(':'); E()[p[1]][p[2]][2] = on; M.toast(on ? 'Ticked' : 'Unticked'); };
  menu('empmore', function () {
    var e = E(), items = [{ icon: 'edit', label: 'Edit details', sheet: 'mng_editemp' }, { icon: 'briefcase', label: 'Change assignment', sheet: 'mng_assign' }];
    if (e.state === 'Working') {
      if (e.member && e.name !== ME) items.push({ icon: 'key', label: 'Unlink sign-in', run: function () { M.acts.mng_unlink({ dataset: {} }); } });
      else if (e.invited) items.push({ icon: 'send', label: 'Send invite again', toast: 'Invite sent again to ' + e.email }, { icon: 'x', label: 'Cancel invite', run: function () { M.acts.mng_unlink({ dataset: {} }); } });
      else if (!e.member) items.push({ icon: 'key', label: 'Link a sign-in', sheet: 'mng_link' });
      if (e.member && e.name !== ME) items.push({ icon: 'logout', label: 'Start leaving', danger: true, sheet: 'mng_leaving' });
    }
    return { title: e.name, items: items };
  });
  M.screen('employee', {
    group: 'Team tools', name: 'Employee record', tab: 'more', ws: ['employee'], title: 'Employee record',
    actions: [{ icon: 'edit', label: 'Edit details', sheet: 'mng_editemp' }, { icon: 'dots', label: 'More employee actions', menu: 'mng_empmore' }],
    body: function (c) {
      curE = c.arg !== '' && emps[+c.arg] ? +c.arg : 2;
      var e = E();
      var h = '<div style="display:grid;justify-items:center;text-align:center;gap:var(--space-2xs)">' + M.av(e.name).replace('class="avatar', 'class="avatar avatar--lg') + '<h2>' + esc(e.name) + '</h2>' + note(e.title + ', ' + e.dept) + '<div>' + M.tag(e.state, e.state === 'Working' ? 'green' : 'amber') + ' ' + signTag(e) + '</div></div>' +
        M.quick([{ icon: 'phone', label: 'Call', toast: 'Opening the phone to call ' + e.name }, { icon: 'whatsapp', label: 'WhatsApp', toast: 'Opening WhatsApp for ' + e.name }, { icon: 'briefcase', label: 'Assign', sheet: 'mng_assign' }, { icon: 'dots', label: 'More', menu: 'mng_empmore' }]) +
        card(M.facts([['Phone', e.phone], ['Work email', e.email || 'Not given'], ['Emergency', e.emergency || 'Not given'], ['Manager', e.manager || 'None'], ['Sign-in', e.member ? e.role : e.invited ? 'Invite sent, ' + e.role : 'No workspace sign-in'], ['Open work', e.open[0] + ' leads, ' + e.open[1] + ' tasks']].concat(e.lastDay ? [['Last day', e.lastDay]] : []))) +
        seg('etab', [['record', 'Record'], ['docs', 'Documents'], ['checklist', 'Checklists']]);
      if (S.etab === 'record') h += M.head('Assignment history', ['Change assignment', { sheet: 'mng_assign' }]) + card(M.time(e.history.map(function (x) { return ['briefcase', x[2] + ', ' + x[1], 'From ' + x[0] + ', reports to ' + (x[3] || 'no one')]; })));
      else if (S.etab === 'docs') {
        var may = S.as === 'HR role' || e.name === 'Sanjay Rao';
        h += note('Preview as') + seg('as', [['HR role', 'HR role'], ['Agent', 'Agent']]) + (may ? (e.docs.length ? M.list(e.docs.map(function (f, j) { return M.row({ icon: 'file', title: f[0], sub: 'Added ' + f[1] + ', ' + f[2], sheet: 'mng_doc', arg: j, end: ico('eye') }); })) : note('No documents yet.')) + M.btn('Upload document', { icon: 'upload', block: true, sheet: 'mng_adddoc' }) : none('lock', 'You cannot see these documents', 'Only people with HR document access can. Ask the workspace owner.'));
      } else {
        [['join', 'Joining checklist'], ['leave', 'Leaving checklist']].forEach(function (g) {
          h += M.head(g[1], ['Add item', { sheet: 'mng_additem', arg: g[0] }]) + M.list(e[g[0]].map(function (x, j) { var k = 'chk:' + g[0] + ':' + j; return '<label class="m-row"><span class="check"><input type="checkbox" data-act="mng_tog" data-arg="' + k + '"' + (x[2] ? ' checked' : '') + ' aria-label="' + esc(x[0]) + '"></span><span class="m-grow"><b>' + esc(x[0]) + '</b><span class="m-sub">' + esc(x[1]) + '</span></span></label>'; }));
        });
      }
      return h;
    },
    empty: ['No record here', 'Pick a person from the list.', 'Open people', { go: 'hr' }]
  });
  M.screen('orgchart', {
    group: 'Team tools', title: 'Org chart', tab: 'more', ws: ['orgchart'], sub: 'Who reports to whom',
    actions: [{ icon: 'users', label: 'Employee records', go: 'hr' }],
    body: function () {
      function node(e, depth) {
        var kids = depth > 6 ? [] : emps.filter(function (x) { return x.manager === e.name && x.state !== 'Left'; });
        return M.list([M.row({ av: e.name, title: e.name, sub: e.title + ', ' + e.dept, go: 'employee/' + emps.indexOf(e), end: kids.length ? '<span>' + plural(kids.length, 'report') + '</span>' : ico('chevron-right') })]) +
          (kids.length ? '<div style="margin-left:var(--space-md);padding-left:var(--space-md);border-left:2px solid var(--color-edge);display:grid;gap:var(--space-xs);margin-top:var(--space-xs)">' + kids.map(function (k) { return '<div ' + stack + '>' + node(k, depth + 1) + '</div>'; }).join('') + '</div>' : '');
      }
      return '<div>' + emps.filter(function (e) { return !e.manager; }).map(function (e) { return node(e, 0); }).join('') + '</div>' + note('From the employee records. Tap a person to change their manager.');
    },
    empty: ['No chart yet', 'Add employees and their managers.', 'Open people', { go: 'hr' }]
  });

  /* ================================================================ company settings */
  var CO = { display: 'Sunrise Developers', name: 'Sunrise Developers Pvt Ltd', addr: 'Plot 42, Financial District, Gachibowli, Hyderabad 500032', phone: '40 4000 1200', email: 'sales@sunrise.example', gst: '36ABCDE1234F1Z5', site: 'www.sunrise.example' };
  var rera = [['Skyline Towers', 'P02400001234 (sample)', '31 Mar 2029'], ['Green Meadows', 'P02400005678 (sample)', '30 Jun 2028'], ['Lake Vista', 'P02400009012 (sample)', '28 Feb 2027']];
  var TIMES = [];
  for (var h = 14; h < 44; h++) TIMES.push((Math.floor(h / 2) % 12 || 12) + ':' + (h % 2 ? '30' : '00') + (h < 24 ? ' am' : ' pm'));
  var week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(function (n) { return [n, n !== 'Sunday', '9:30 am', n === 'Saturday' ? '5:30 pm' : '7:00 pm']; });
  var holidays = [['25 Dec 2026', 'Christmas'], ['15 Jan 2027', 'Sankranti'], ['26 Jan 2027', 'Republic Day']];
  var REGION = { tz: 'India Standard Time (GMT+5:30)', cur: 'Indian rupee (₹), lakh and crore', lang: 'English', reply: 'Thank you for writing. Our team is away now and will reply when we are next open.' };
  var LANGS = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi', 'Urdu'];
  ON.auto = true; ON['rq:name'] = ON['rq:phone'] = ON['rq:languages'] = true; ON.callback = true; ON['mgr:0'] = ON['mgr:1'] = ON['mgr:2'] = true;
  var CHAT = { cb: '24 hours', channels: 'Team leaders and admins', size: '25 MB', exp: 'No one' };
  var mgr = ['A discount or price change is asked for', 'The buyer complains', 'Legal or agreement questions', 'A refund is asked for', 'A booking cancellation is asked for'];
  var accent = '#61121F';
  var status = [['New lead', 'Blue'], ['Contacted', 'Teal'], ['Visit booked', 'Amber'], ['Visit done', 'Violet'], ['Negotiation', 'Orange'], ['Booked', 'Green'], ['Lost', 'Grey'], ['Hot', 'Red']];
  var COLOURS = ['Blue', 'Teal', 'Amber', 'Violet', 'Orange', 'Green', 'Red', 'Grey'];
  var tags = [['Hot buyers', 'Red', 42, 'Inbox folder, 1 automation rule'], ['NRI', 'Violet', 17, 'Inbox folder'], ['Loan needed', 'Amber', 63, 'Inbox folder, 1 broadcast list'], ['Investor', 'Teal', 28, '1 automation rule'], ['Second home', 'Blue', 11, 'Not used yet'], ['Referred by owner', 'Orange', 9, 'Not used yet'], ['Vastu', 'Blue', 14, 'Lead filters'], ['Ready to move', 'Green', 36, '1 automation rule']];
  function ctag(t, c) { return M.tag(t, c === 'Grey' ? '' : c.toLowerCase()); }
  var helpSent = null, helpPast = [['2 Dec 2026', 'Import leads from our old sheet', 'Done']];

  sheet('company', function () {
    return { title: 'Company profile', ok: 'Save changes', body: '<div class="m-photo" style="height:112px">' + (S.logo ? M.av(CO.display).replace('class="avatar', 'class="avatar avatar--lg') : ico('photo')) + '</div>' + M.btns([M.btn('Upload logo', { icon: 'upload', act: 'mng_logo' }), M.btn('Try a blocked file', { kind: 'ghost', act: 'mng_say', arg: 'This file looks unsafe and was blocked. Choose a PNG or JPG' })]) + note('PNG or JPG, up to 1 MB. Shown on price lists and buyer pages.') +
        M.form(M.field('Workspace name shown to your team', { req: true, value: CO.display, name: 'display' }) + M.field('Registered company name', { req: true, value: CO.name, name: 'name' }) + M.field('Office address', { type: 'area', value: CO.addr, name: 'addr' }) + M.field('Office phone', { type: 'tel', value: CO.phone, name: 'phone', help: '+91' }) + M.field('Contact email', { type: 'email', value: CO.email, name: 'email' }) + M.field('GSTIN, optional', { value: CO.gst, name: 'gst', help: 'Your company’s own number. Printed on cost sheets and receipts.' }) + M.field('Website', { value: CO.site, name: 'site' })) +
        M.facts([['Address', 'sunrise.velbee.com'], ['Old address', 'sunrise-homes.velbee.com still brings people here'], ['Company type', 'Builder']]) + note('The organisation owner changes the address. VelBEE sets the company type: contact support to change it.'),
      onOk: function (v) { if (v.gst && v.gst.trim().length !== 15) return M.toast('A GSTIN has 15 characters. Check it and save again'); Object.assign(CO, v); paint(); M.toast('Company details saved'); } };
  });
  act('logo', function (a, el) { S.logo = true; var p = el.closest('.m-sheet-body').querySelector('.m-photo'); p.innerHTML = M.av(CO.display).replace('class="avatar', 'class="avatar avatar--lg'); M.toast('Logo uploaded (sample)'); });
  sheet('rera', function () {
    return { title: 'RERA details', body: (rera.length ? M.list(rera.map(function (r, i) { return M.row({ title: r[0], sub: r[1] + ', valid until ' + r[2], tags: /2027/.test(r[2]) ? M.tag('Renew soon', 'amber') : M.tag('Valid', 'green'), sheet: 'mng_reraedit', arg: i, end: ico('edit') }); })) : note('No projects yet.')) + M.btn('Add project', { icon: 'plus', block: true, sheet: 'mng_reraedit' }) };
  });
  sheet('reraedit', function (i) {
    var r = i == null || i === '' ? null : rera[i];
    return { title: r ? 'Edit ' + r[0] : 'Add RERA details', ok: 'Save', body: M.form(M.field('Project', { req: true, value: r ? r[0] : '', name: 'p' }) + M.field('RERA number', { req: true, value: r ? r[1] : '', name: 'n' }) + M.field('Valid until', { req: true, value: r ? r[2] : '', placeholder: '31 Mar 2029', name: 'u' })) + (r ? M.btn('Remove project', { kind: 'danger', block: true, act: 'mng_reradel', arg: i }) : ''),
      onOk: function (v) { var row = [v.p, v.n, v.u]; if (r) rera[i] = row; else rera.push(row); open('rera'); M.toast('RERA details saved'); } };
  });
  act('reradel', function (i) { M.close(true); ask('Remove ' + rera[i][0] + '?', 'Its RERA number is taken off price lists and buyer pages.', 'Remove', 'Removed', function () { rera.splice(+i, 1); }); });
  sheet('hours', function () {
    var list = holidays.map(function (x, i) { return [x, i]; });
    return { title: 'Hours and region', ok: 'Done', cancel: false, body: '<b>Business hours</b>' + M.list(week.map(function (w, i) { return M.row({ title: w[0], sub: w[1] ? w[2] + ' to ' + w[3] : 'Weekly off', sheet: 'mng_day', arg: i, end: w[1] ? ico('edit') : M.tag('Weekly off') }); })) + M.btn('Copy Monday to working days', { icon: 'copy', block: true, act: 'mng_copymon' }) +
        '<b style="margin-top:var(--space-sm)">Holidays</b>' + (list.length ? M.list(list.map(function (x) { return M.row({ icon: 'calendar', title: x[0][1], sub: x[0][0] + '. Tap to remove', act: 'mng_holdel', arg: x[1], end: ico('trash') }); })) : note('No holidays added. Every working day counts.')) + M.btn('Add holiday', { icon: 'plus', block: true, sheet: 'mng_holiday' }) + note('Closed all day. New leads and chats wait, and the auto-reply is sent.') +
        '<b style="margin-top:var(--space-sm)">Region and auto-reply</b>' + M.list([M.row({ title: 'Time zone', sub: REGION.tz, sheet: 'mng_region', end: ico('edit') }), M.row({ title: 'Currency', sub: REGION.cur, sheet: 'mng_region', end: ico('edit') }), M.row({ title: 'Default language', sub: REGION.lang, sheet: 'mng_region', end: ico('edit') }), tog('auto', 'Auto-reply out of hours', 'Sent once to each buyer, on connected channels only.'), M.row({ title: 'Auto-reply text', sub: REGION.reply, sheet: 'mng_region', end: ico('edit') })]) };
  });
  sheet('day', function (i) {
    var w = week[i];
    return { title: w[0], ok: 'Save', body: M.form(M.field('Working day', { type: 'select', options: ['Open', 'Weekly off'], value: w[1] ? 'Open' : 'Weekly off', name: 'on' }) + M.field('Opens at', { type: 'select', options: TIMES, value: w[2], name: 'o' }) + M.field('Closes at', { type: 'select', options: TIMES, value: w[3], name: 'c' })),
      onOk: function (v) { if (TIMES.indexOf(v.c) <= TIMES.indexOf(v.o)) { open('hours'); return M.toast(w[0] + ' closes before it opens. Choose a later closing time'); } w[1] = v.on === 'Open'; w[2] = v.o; w[3] = v.c; open('hours'); M.toast('Hours saved'); } };
  });
  act('copymon', function () { if (!week[0][1]) return M.toast('Turn Monday on first'); week.forEach(function (w) { if (w[1]) { w[2] = week[0][2]; w[3] = week[0][3]; } }); M.close(true); open('hours'); M.toast('Monday’s hours copied'); });
  act('holdel', function (i) { var x = holidays[i]; M.close(true); ask('Remove ' + x[1] + '?', x[0] + ' counts as a working day again.', 'Remove', 'Holiday removed', function () { holidays.splice(holidays.indexOf(x), 1); }); });
  sheet('holiday', function () { return { title: 'Add holiday', ok: 'Add holiday', body: M.form(M.field('Date', { type: 'date', req: true, name: 'd' }) + M.field('Holiday', { req: true, placeholder: 'For example: Ugadi', name: 'n' })), onOk: function (v) { if (holidays.some(function (x) { return x[0] === v.d; })) return M.toast('That date is already a holiday'); holidays.push([v.d, v.n]); open('hours'); M.toast('Holiday added'); } }; });
  sheet('region', function () {
    return { title: 'Region and auto-reply', ok: 'Save changes', body: M.form(M.field('Time zone', { type: 'select', options: ['India Standard Time (GMT+5:30)', 'Gulf Standard Time (GMT+4)', 'Singapore Time (GMT+8)'], value: REGION.tz, name: 'tz' }) + M.field('Currency', { type: 'select', options: ['Indian rupee (₹), lakh and crore', 'UAE dirham (AED)'], value: REGION.cur, name: 'cur' }) + M.field('Default language for new people', { type: 'select', options: LANGS, value: REGION.lang, name: 'lang' }) + M.field('Auto-reply text', { type: 'area', req: true, value: REGION.reply, name: 'reply' })), onOk: function (v) { Object.assign(REGION, v); open('hours'); M.toast('Saved'); } };
  });
  sheet('rules', function () {
    return { title: 'Work rules', ok: 'Save changes', done: 'Work rules saved',
      body: '<b>Profile needed before work starts</b>' + note('A new person must fill these before they can use the workspace.') + M.list([['name', 'Name'], ['phone', 'Phone'], ['photo', 'Photo'], ['languages', 'Languages'], ['title', 'Job title']].map(function (x) { return tog('rq:' + x[0], x[1]); })) + M.btn('Preview what they see', { icon: 'eye', block: true, sheet: 'mng_gate' }) +
        '<b style="margin-top:var(--space-sm)">Call-back rule</b>' + M.list([tog('callback', 'Every open lead needs a next call-back', 'A lead cannot be saved without one.'), M.row({ title: 'First call-back within', end: esc(CHAT.cb), sheet: 'mng_limits' })]) + M.btn('Preview the prompt', { icon: 'eye', block: true, sheet: 'mng_cbprompt' }) +
        '<b style="margin-top:var(--space-sm)">Team chat limits</b>' + M.list([M.row({ title: 'Who can create channels', sub: CHAT.channels, sheet: 'mng_limits', end: ico('edit') }), M.row({ title: 'Largest file', sub: CHAT.size, sheet: 'mng_limits', end: ico('edit') }), M.row({ title: 'Who can export chat', sub: CHAT.exp, sheet: 'mng_limits', end: ico('edit') })]) +
        '<b style="margin-top:var(--space-sm)">Conversations that need a manager</b>' + M.list(mgr.map(function (m, i) { return tog('mgr:' + i, m); })) + M.btn('Add a case', { icon: 'plus', block: true, sheet: 'mng_case' }) + note('A matching chat is tagged Needs manager and the team leader is told. VelBEE never sends a reply on its own.') +
        '<b style="margin-top:var(--space-sm)">New people are told about</b>' + M.list([M.row({ title: 'Set the notification defaults', icon: 'bell', go: 'notify' })]) };
  });
  sheet('limits', function () { return { title: 'Limits', ok: 'Save', body: M.form(M.field('First call-back within', { type: 'select', options: ['1 hour', '4 hours', '24 hours', '48 hours'], value: CHAT.cb, name: 'cb' }) + M.field('Who can create channels', { type: 'select', options: ['Everyone', 'Team leaders and admins', 'Admins only'], value: CHAT.channels, name: 'channels' }) + M.field('Largest file', { type: 'select', options: ['10 MB', '25 MB', '100 MB'], value: CHAT.size, name: 'size' }) + M.field('Who can export chat', { type: 'select', options: ['No one', 'Admins with the export permission'], value: CHAT.exp, name: 'exp' })), onOk: function (v) { Object.assign(CHAT, v); open('rules'); M.toast('Saved'); } }; });
  sheet('case', function () { return { title: 'Add a case', ok: 'Add', body: M.form(M.field('When should a manager step in', { req: true, placeholder: 'The buyer asks for a site engineer', name: 'w' })), onOk: function (v) { ON['mgr:' + mgr.length] = true; mgr.push(v.w); open('rules'); M.toast('Case added'); } }; });
  sheet('gate', function () {
    var f = [['name', 'Name', 'Asha Verma'], ['phone', 'Phone', ''], ['photo', 'Photo', ''], ['languages', 'Languages', ''], ['title', 'Job title', '']].filter(function (x) { return ON['rq:' + x[0]]; });
    return { title: 'Complete your profile to continue', ok: 'Save and continue', cancel: 'Close preview', body: note('Your company asks for these before you start work.') + M.form(f.map(function (x) { return M.field(x[1], x[0] === 'languages' ? { type: 'multi', options: LANGS, req: true, name: x[0] } : x[0] === 'photo' ? { type: 'select', options: ['Photo added'], req: true, name: x[0], placeholder: 'Add a photo' } : { value: x[2], req: true, name: x[0] }); }).join('')), done: 'Profile complete. The workspace opens' };
  });
  sheet('cbprompt', function () { return { title: 'Set the next call-back', ok: 'Save lead', body: note('Every open lead needs a next call-back before it can be saved.') + M.form(M.field('Call back', { type: 'select', options: ['In 1 hour', 'Today, 6:00 pm', 'Tomorrow, 10:00 am', 'In 3 days'], req: true, name: 'when' })), done: 'Lead saved with a call-back' }; });
  sheet('colours', function () {
    return { title: 'Colours', ok: 'Done', cancel: false, body: '<b>Workspace accent colour</b>' + M.list([M.row({ lead: '<span class="m-tile" style="background:var(--color-brand-700)"></span>', title: accent, sub: 'Login page, Buyer Room, forms and emails. White text is easy to read.', sheet: 'mng_accent', end: ico('edit') })]) +
        '<b style="margin-top:var(--space-sm)">Status colours</b>' + M.list(status.map(function (s, i) { return M.row({ title: s[0], end: ctag(s[0], s[1]), sheet: 'mng_colour', arg: 's' + i }); })) + M.btn('Reset status colours', { icon: 'refresh', block: true, act: 'mng_resetcol' }) +
        '<b style="margin-top:var(--space-sm)">Lead tag colours</b>' + M.list(tags.map(function (t, i) { return M.row({ title: t[0], end: ctag(t[0], t[1]), sheet: 'mng_colour', arg: 't' + i }); })) + M.btn('Add or remove tags', { icon: 'tag', block: true, act: 'mng_tolabels' }) };
  });
  sheet('accent', function () { return { title: 'Accent colour', ok: 'Save colour', body: M.form(M.field('Colour code', { req: true, value: accent, name: 'c' })) + M.btn('Use the VelBEE colour', { kind: 'ghost', block: true, act: 'mng_resetaccent' }), onOk: function (v) { if (!/^#?[0-9a-f]{6}$/i.test(v.c)) return M.toast('Enter six digits, such as 61121F'); accent = v.c.charAt(0) === '#' ? v.c.toUpperCase() : '#' + v.c.toUpperCase(); open('colours'); M.toast('Accent colour saved'); } }; });
  act('resetaccent', function () { accent = '#61121F'; M.close(true); open('colours'); M.toast('VelBEE colour is back'); });
  act('resetcol', function () { COLOURS.slice(0, 6).concat(['Grey', 'Red']).forEach(function (c, i) { status[i][1] = c; }); M.close(true); open('colours'); M.toast('Colours reset'); });
  act('tolabels', function () { S.fld = 'tags'; M.go('fields'); });
  sheet('colour', function (a) { var s = a.charAt(0) === 's' ? status[a.slice(1)] : tags[a.slice(1)]; return { title: 'Colour for ' + s[0], ok: 'Save', body: M.form(M.field('Colour', { type: 'select', options: COLOURS, value: s[1], name: 'c' })), onOk: function (v) { s[1] = v.c; open('colours'); M.toast('Colour saved'); } }; });
  sheet('helpme', function () {
    return { title: 'Setup help', ok: helpSent ? null : 'Send request', body: (helpSent ? '<div>' + M.tag('Waiting for VelBEE', 'amber') + '</div>' + M.facts([['Sent', '13 Dec 2026'], ['What you need', helpSent.what], ['We call', '+91 ' + helpSent.phone]]) + note('VelBEE staff see this in their setup queue and call you on a working day.') + M.btn('Cancel request', { kind: 'danger', block: true, act: 'mng_helpcancel' })
        : '<b>Ask VelBEE to set this up</b>' + M.form(M.field('What do you need', { type: 'multi', options: ['Import old leads', 'Connect portals', 'Set up WhatsApp', 'Add projects and units', 'Train the team'], req: true, name: 'what' }) + M.field('Anything else', { type: 'area', name: 'more' }) + M.field('Phone number to call', { type: 'tel', value: '98480 55210', req: true, name: 'phone' }))) +
        '<b style="margin-top:var(--space-sm)">Past requests</b>' + M.list(helpPast.map(function (p) { return M.row({ title: p[1], sub: p[0], end: M.tag(p[2], p[2] === 'Done' ? 'green' : '') }); })),
      onOk: function (v) { if (v.phone.replace(/\D/g, '').length !== 10) return M.toast('Enter a 10 digit phone number'); helpSent = { what: v.what + (v.more ? ', ' + v.more : ''), phone: v.phone }; open('helpme'); M.toast('Request sent'); } };
  });
  act('helpcancel', function () { helpPast.unshift(['13 Dec 2026', helpSent.what, 'Cancelled']); helpSent = null; M.close(true); open('helpme'); M.toast('Request cancelled'); });
  function nav(icon, title, sub, go) { return M.row({ icon: icon, title: title, sub: sub, go: go }); }
  function sh(icon, title, sub, id) { return M.row({ icon: icon, title: title, sub: sub, sheet: 'mng_' + id, end: ico('chevron-right') }); }
  M.screen('setup', {
    group: 'Settings', title: 'Settings', name: 'Company settings', tab: 'more', ws: ['setup'], sub: 'Builder workspace',
    actions: [{ icon: 'help', label: 'Help', go: 'help' }],
    body: function () {
      var soon = rera.filter(function (r) { return /2027/.test(r[2]); }).length;
      return card('<button type="button" data-sheet="mng_company" style="display:flex;gap:var(--space-sm);align-items:center;width:100%;border:0;background:none;padding:0;color:inherit;text-align:left;cursor:pointer;min-height:56px">' + M.av(CO.display).replace('class="avatar', 'class="avatar avatar--lg avatar--lime') + '<span style="flex:1;min-width:0"><b style="font-size:var(--text-lg)">' + esc(CO.display) + '</b><br><span class="m-muted">Edit company profile and logo</span></span>' + ico('chevron-right') + '</button>', 'brand') +
        M.search('Search settings') +
        group('Company', [sh('file', 'RERA details', soon ? soon + ' registration to renew soon' : 'All valid', 'rera'), sh('clock', 'Hours and region', 'Business hours, holidays, auto-reply', 'hours'), sh('checks', 'Work rules', 'Call-back, chat limits, manager cases', 'rules'), sh('tag', 'Colours', 'Accent, status and tag colours', 'colours'), sh('help', 'Setup help', helpSent ? 'Waiting for VelBEE' : 'Ask VelBEE to set things up', 'helpme')]) +
        group('People and access', [nav('users', 'People', 'Directory of the workspace', 'people'), nav('user', 'Team', 'Invite and manage members', 'team'), nav('users', 'Teams', 'Who sees which leads', 'teams'), nav('shield', 'Roles', 'What each role can do', 'roles'), nav('grid', 'Modules', 'Turn parts on or off', 'modules')]) +
        group('Connections', [nav('bolt', 'Connectors', '1 needs attention', 'connectors'), nav('file', 'Enquiry forms', 'Website forms that make leads', 'forms'), nav('globe', 'Custom domain', 'Your own web address', 'domain')]) +
        group('Account', [nav('report', 'Plan and usage', 'Growth plan', 'plan'), nav('rupee', 'Billing', 'Invoices and payments', 'billing'), nav('bell', 'Notifications', 'What new people are told', 'notify'), nav('lock', 'Privacy and consent', 'Consent and data requests', 'privacy'), nav('clock', 'Audit log', 'Who did what', 'audit'), nav('edit', 'Fields and labels', 'Lead fields, tags, lost reasons', 'fields')]) +
        group('You', [nav('user', 'My profile', D.me.email, 'profile'), nav('settings', 'App settings', 'This phone', 'appsettings'), M.row({ icon: 'logout', tone: 'red', title: 'Sign out', confirm: 'Sign out?|You will need your email and password to come back.|Sign out|Signed out|today' })]);
    },
    empty: ['Nothing to set up', 'Settings you can change show here. Ask your admin for access.', 'Open my profile', { go: 'profile' }]
  });

  /* ================================================================ team, teams, people */
  function P(name, role, team, stat, leads, last, extra) { return Object.assign({ name: name, role: role, team: team, status: stat, leads: leads, last: last, email: name.split(' ')[0].toLowerCase() + '@sunrise.example', phone: '', title: 'Sales executive', langs: 'English', avail: 'Available', sends: 0, expires: '' }, extra || {}); }
  var people = [
    P('Ravi Kumar', 'Workspace admin', 'Skyline sales', 'Active', 31, 'Now', { phone: '+91 98480 55210', title: 'Sales head', langs: 'English, Hindi, Telugu' }),
    P('Imran S.', 'Team leader', 'Green Meadows sales', 'Active', 9, '12 min ago', { phone: '+91 98480 55244', title: 'Team leader', langs: 'English, Hindi, Urdu' }),
    P('Sneha N.', 'Agent', 'Skyline sales', 'Active', 14, '1 hour ago', { phone: '+91 98480 55302', langs: 'English, Telugu', avail: 'Away' }),
    P('Priya M.', 'Agent', 'Green Meadows sales', 'Active', 18, 'Yesterday', { email: 'priyam@sunrise.example', phone: '+91 98480 55318', langs: 'English, Hindi', avail: 'On leave' }),
    P('Sanjay Rao', 'Agent', 'Skyline sales', 'Invited', 0, 'Not signed in yet', { expires: '18 Dec' }),
    P('Nikhil Varma', 'Agent', 'Green Meadows sales', 'Expired', 0, 'Not signed in yet', { expires: '8 Dec' }),
    P('Divya K.', 'Agent', 'Skyline sales', 'Disabled', 0, '2 November', { phone: '+91 98480 55377' }),
    P('Harish Babu', 'Agent', 'Skyline sales', 'Active', 12, '2 hours ago', { phone: '+91 98480 55391', langs: 'English, Telugu' }),
    P('Lakshmi P.', 'Agent', 'Green Meadows sales', 'Active', 11, '40 min ago', { phone: '+91 98480 55402', langs: 'English, Tamil' }),
    P('Mohit Jain', 'Agent', 'Skyline sales', 'Active', 8, 'Yesterday', { phone: '+91 98480 55416', langs: 'English, Hindi' }),
    P('Kavya Reddy', 'Agent', 'Green Meadows sales', 'Active', 13, '3 hours ago', { phone: '+91 98480 55428', langs: 'English, Telugu' }),
    P('Faisal Khan', 'Agent', 'Skyline sales', 'Active', 10, '5 hours ago', { phone: '+91 98480 55433', langs: 'English, Urdu' }),
    P('Anjali Menon', 'Front desk', 'No team', 'Active', 0, '10 min ago', { phone: '+91 98480 55447', title: 'Front desk', langs: 'English, Hindi' })
  ];
  var teams = [{ name: 'Skyline sales', leader: 'Ravi Kumar', project: 'Skyline Towers', give: 'Each person in turn', sees: 'This team only' }, { name: 'Green Meadows sales', leader: 'Imran S.', project: 'Green Meadows', give: 'Each person in turn', sees: 'This team only' }];
  var full = false, LIMIT = 20;
  var TONE = { Active: 'green', Invited: 'amber', Expired: 'red', Disabled: '', Available: 'green', Away: 'amber', 'On leave': '' };
  function here() { return people.filter(function (p) { return p.status === 'Active' || p.status === 'Invited'; }).length; }
  function used() { return full ? LIMIT : 5 + here(); }
  function personOf(n) { return people.filter(function (p) { return p.name === n; })[0]; }
  function teamNames() { return teams.map(function (t) { return t.name; }).concat(['No team']); }
  function roleNames() { return roles.map(function (r) { return r.name; }); }

  sheet('person', function (n) {
    var p = personOf(n), me = p.name === ME;
    if (p.status === 'Disabled') return { title: p.name, ok: 'Reactivate', body: M.facts([['Email', p.email], ['Status', 'Disabled'], ['Role', p.role], ['Last active', p.last]]) + note('Their history is kept. Reactivate to let them sign in again.'), onOk: function () { if (used() >= LIMIT) return M.toast('The plan is full. Deactivate someone or change plan first'); p.status = 'Active'; paint(); M.toast(p.name + ' can sign in again'); } };
    if (p.status === 'Invited' || p.status === 'Expired') return { title: p.name, ok: p.sends >= 3 ? null : 'Send again', body: M.facts([['Email', p.email], ['Role', p.role], ['Team', p.team], ['Invite', (p.status === 'Invited' ? 'Expires ' : 'Expired ') + p.expires]]) + (p.sends >= 3 ? note('You can send again tomorrow.') : '') + M.btn('Cancel invite', { kind: 'danger', block: true, act: 'mng_uninvite', arg: p.name }), onOk: function () { p.sends++; p.status = 'Invited'; p.expires = '20 Dec'; paint(); M.toast('Invite sent again to ' + p.email); } };
    return { title: p.name, ok: 'Save', body: M.facts([['Email', p.email], ['Phone', p.phone || 'Not added'], ['Status', p.status], ['Open leads', p.leads], ['Last active', p.last]]) +
        M.form((me ? '' : M.field('Role', { type: 'select', options: roleNames(), value: p.role, name: 'role' })) + M.field('Team', { type: 'select', options: teamNames(), value: p.team, name: 'team' }) + M.field('Availability', { type: 'select', options: ['Available', 'Away', 'On leave'], value: p.avail, name: 'avail', help: 'New leads skip people who are away or on leave.' }) + M.field('Languages', { type: 'multi', options: LANGS, value: p.langs, name: 'langs', help: 'Buyers go to someone who speaks their language.' })) +
        (me ? note('You cannot change your own role or deactivate your own account.') : M.btn('Deactivate', { kind: 'danger', block: true, act: 'mng_deact', arg: p.name })),
      onOk: function (v) {
        var apply = function () { if (v.role) p.role = v.role; p.team = v.team; p.avail = v.avail; p.langs = v.langs; paint(); M.toast('Saved'); };
        if (v.role && v.role !== p.role) reauth('change ' + p.name + '’s role to ' + v.role, apply); else apply();
      } };
  });
  act('deact', function (n) { var p = personOf(n); M.close(true); ask('Deactivate ' + n + '?', 'They can no longer sign in. Their ' + p.leads + ' open leads stay with them until you move them.', 'Deactivate', n + ' is deactivated', function () { p.status = 'Disabled'; }); });
  act('uninvite', function (n) { var p = personOf(n); M.close(true); ask('Cancel this invite?', 'The link sent to ' + p.email + ' stops working.', 'Cancel invite', 'Invite cancelled', function () { people.splice(people.indexOf(p), 1); }); });
  sheet('invite', function () {
    return { title: 'Invite people', ok: 'Send invites', body: M.form(M.field('Work emails, one per line', { type: 'area', req: true, placeholder: 'name@sunrise.example', name: 'm' }) + M.field('Role', { type: 'select', options: roleNames(), value: 'Agent', name: 'role' }) + M.field('Team', { type: 'select', options: teamNames(), value: 'Skyline sales', name: 'team' })) + M.btn('Fill from a CSV file', { icon: 'upload', block: true, act: 'mng_csv' }) + note((LIMIT - used()) + ' places left on the Growth plan. An invite lasts 7 days.'),
      onOk: function (v) {
        var out = v.m.split(/[\n,]/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean).map(function (m) {
          if (!/^\S+@\S+\.\S+$/.test(m)) return [m, 'Not an email address'];
          if (people.some(function (p) { return p.email === m; })) return [m, 'Already a member'];
          if (used() >= LIMIT) return [m, 'Over the people limit'];
          people.push(P(m.split('@')[0].replace(/^./, function (c) { return c.toUpperCase(); }), v.role, v.team, 'Invited', 0, 'Not signed in yet', { email: m, expires: '20 Dec' }));
          return [m, 'Invite sent'];
        });
        paint();
        M.show({ title: 'Invite results', body: M.list(out.map(function (r) { return M.row({ title: r[0], end: M.tag(r[1], r[1] === 'Invite sent' ? 'green' : 'red') }); })) });
      } };
  });
  act('csv', function (a, el) { el.parentNode.querySelector('textarea').value = 'asha@sunrise.example\nsneha@sunrise.example\nmanoj@sunrise\nfarah@sunrise.example'; M.toast('4 emails read from the file (sample)'); });
  menu('teammore', function () { return { title: 'Team', items: [{ icon: 'shield', label: 'See what each role can do', go: 'roles' }, { icon: 'eye', label: full ? 'Leave the full-team preview' : 'Preview a full team', run: function () { full = !full; paint(); } }] }; });
  act('full', function () { M.toast('The plan is full. See plans to add more people'); });
  M.screen('team', {
    group: 'Settings', title: 'Team', tab: 'more', ws: ['team'],
    sub: function () { return used() + ' of ' + LIMIT + ' people on Growth, ' + here() + ' here'; },
    actions: [{ icon: 'dots', label: 'More team actions', menu: 'mng_teammore' }],
    body: function () {
      return (used() >= LIMIT ? M.banner('All ' + LIMIT + ' places on your plan are used. Move to a bigger plan or deactivate someone.', 'amber', 'alert') + M.btn('See plans', { go: 'plan', block: true }) : '') +
        M.search('Search people') + M.chips(['All', 'Active', 'Invited', 'Expired', 'Disabled']) +
        M.list(people.map(function (p) { return M.row({ av: p.name, title: p.name, sub: p.role + ', ' + p.team, tags: M.tag(p.status, TONE[p.status]) + '<span class="m-muted">' + esc(p.status === 'Active' ? p.last : p.status === 'Invited' ? 'Expires ' + p.expires : p.status === 'Expired' ? 'Expired ' + p.expires : p.last) + '</span>', end: p.status === 'Active' ? end(p.leads, 'leads') : ico('chevron-right'), sheet: 'mng_person', arg: p.name, filter: p.status }); })) +
        note('Deactivating keeps the history. The person can no longer sign in. Their leads, notes and calls stay in the workspace.');
    },
    fab: function () { return used() >= LIMIT ? { label: 'Invite', act: 'mng_full' } : { label: 'Invite', sheet: 'mng_invite' }; },
    empty: ['No one here yet', 'Invite your team by work email.', 'Invite', { sheet: 'mng_invite' }]
  });

  function members(t) { return people.filter(function (p) { return p.team === t.name && p.status !== 'Disabled' && p.status !== 'Expired'; }); }
  sheet('team', function (i) {
    var t = i == null || i === '' ? null : teams[i];
    var cand = people.filter(function (p) { return p.status === 'Active' || p.status === 'Invited'; });
    return { title: t ? 'Edit team' : 'New team', ok: 'Save team', body: M.form(M.field('Team name', { req: true, value: t ? t.name : '', placeholder: 'Lake Vista sales', name: 'name' }) + M.field('Team leader', { type: 'select', options: cand.filter(function (p) { return p.status === 'Active'; }).map(function (p) { return p.name; }), value: t ? t.leader : ME, name: 'leader' }) + M.field('Project', { type: 'select', options: PROJECTS, value: t ? t.project : 'Lake Vista', name: 'project' }) + M.field('Members', { type: 'multi', options: cand.map(function (p) { return p.name; }), value: t ? members(t).map(function (p) { return p.name; }).join(', ') : '', name: 'm', help: 'A person is in one team. Choosing moves them here.' }) + M.field('New leads go to', { type: 'select', options: ['Each person in turn', 'The team leader hands them out', 'Whoever has the fewest open leads'], value: t ? t.give : 'Each person in turn', name: 'give' }) + M.field('Sees leads of', { type: 'select', options: ['This team only', 'All teams'], value: t ? t.sees : 'This team only', name: 'sees' })),
      onOk: function (v) {
        if (teams.some(function (x) { return x !== t && x.name.toLowerCase() === v.name.toLowerCase(); })) return M.toast('A team has this name. Choose another');
        var old = t ? t.name : null, x = t || {}, picked = v.m ? v.m.split(', ') : [];
        Object.assign(x, { name: v.name, leader: v.leader, project: v.project, give: v.give, sees: v.sees }); if (!t) teams.push(x);
        cand.forEach(function (p) { if (picked.indexOf(p.name) >= 0) p.team = v.name; else if (p.team === old || p.team === v.name) p.team = 'No team'; });
        paint(); M.toast('Team saved');
      } };
  });
  act('delteam', function (i) { var x = teams[i]; ask('Delete ' + x.name + '?', 'The people stay in the workspace with no team. Their leads stay with them.', 'Delete team', 'Team deleted', function () { members(x).forEach(function (p) { p.team = 'No team'; }); teams.splice(teams.indexOf(x), 1); }); });
  M.screen('teams', {
    group: 'Settings', title: 'Teams', tab: 'more', ws: ['teams'], sub: 'Who sees which leads and projects',
    actions: [{ icon: 'users', label: 'See people', go: 'people' }],
    body: function () {
      var h = teams.length ? teams.map(function (t, i) {
        var m = members(t);
        return card('<div ' + stack + '><div ' + between + '><b style="font-size:var(--text-md)">' + esc(t.name) + '</b>' + M.tag(plural(m.length, 'person', 'people')) + '</div>' +
          '<div ' + between + '><span class="avatar-stack">' + m.map(function (p) { return M.av(p.name); }).join('') + '</span><span class="m-muted">' + m.reduce(function (a, p) { return a + p.leads; }, 0) + ' open leads</span></div>' +
          M.facts([['Team leader', t.leader], ['Project', t.project], ['New leads go to', t.give], ['Sees leads of', t.sees]]) +
          M.btns([M.btn('Edit team', { icon: 'edit', sheet: 'mng_team', arg: i }), M.btn('Delete', { kind: 'danger', act: 'mng_delteam', arg: i })]) + '</div>');
      }).join('') : none('users', 'No teams yet', 'Teams decide who sees which leads and projects.', M.btn('New team', { sheet: 'mng_team' }));
      return h + group('Who reports to whom', people.filter(function (p) { return p.status === 'Active'; }).map(function (p) {
        var t = teams.filter(function (x) { return x.name === p.team; })[0];
        var to = !t ? 'No one' : t.leader === p.name ? (p.role === 'Workspace admin' ? 'No one, workspace admin' : ME) : t.leader;
        return M.row({ av: p.name, title: p.name, sub: 'Reports to ' + dot(to) + ' ' + p.team, end: end(p.leads, 'leads') });
      }));
    },
    fab: { label: 'New team', sheet: 'mng_team' },
    empty: ['No teams yet', 'Teams decide who sees which leads and projects.', 'New team', { sheet: 'mng_team' }]
  });

  S.pteam = 'All';
  sheet('contact', function (n) {
    var p = personOf(n);
    return { title: p.name, body: '<div>' + M.tag(p.avail, TONE[p.avail]) + '</div>' + M.facts([['Job', p.title], ['Role', p.role], ['Team', p.team], ['Phone', p.phone || 'Not added'], ['Languages', p.langs]]) + (p.phone ? M.btns([M.btn('Call', { icon: 'phone', act: 'mng_say', arg: 'Opening the phone to call ' + p.name }), M.btn('WhatsApp', { icon: 'whatsapp', act: 'mng_say', arg: 'Opening WhatsApp for ' + p.name })]) : note('No phone number added.')) };
  });
  M.screen('people', {
    group: 'Settings', title: 'People', tab: 'more', ws: ['people'], sub: 'Everyone in the workspace',
    actions: [{ icon: 'user', label: 'Manage team members', go: 'team' }],
    body: function () {
      var l = people.filter(function (p) { return p.status === 'Active' && (S.pteam === 'All' || p.team === S.pteam); });
      return M.search('Name, role or language') + chips('pteam', ['All'].concat(teams.map(function (t) { return t.name; }))) +
        (l.length ? M.list(l.map(function (p) { return M.row({ av: p.name, title: p.name, sub: p.title + ', ' + p.langs, end: M.tag(p.avail, TONE[p.avail]), sheet: 'mng_contact', arg: p.name }); })) : none('search', 'No one matches', 'Try another name, team or language.'));
    },
    mount: keepChips,
    empty: ['No one here yet', 'People show here once they sign in.', 'Open team', { go: 'team' }]
  });

  /* ================================================================ roles */
  var GROUPS = [
    ['Leads', 'leads.view:See leads|leads.create:Add leads|leads.edit:Edit leads|leads.delete:Delete leads|leads.export:Export leads|leads.assign:Assign and reassign|leads.import:Import leads|leads.sensitive:See sensitive fields'],
    ['Files, sheets and contacts', 'files.view:See files|files.upload:Upload files|files.delete:Delete files|sheets.view:See sheets|sheets.edit:Edit sheets|contacts.view:See contacts|contacts.edit:Edit contacts'],
    ['Tasks, pipelines and visits', 'tasks.view:See tasks|tasks.edit:Add and edit tasks|pipelines.view:See pipelines|pipelines.manage:Change stages|appointments.view:See site visits|appointments.edit:Book and change visits'],
    ['Inventory and bookings', 'inventory.view:See units|inventory.manage:Change units and prices|bookings.view:See bookings|bookings.create:Make a booking|bookings.view_value:See prices and amounts'],
    ['Inbox, calls and chat', 'inbox.view:See the shared inbox|inbox.reply:Reply in the inbox|calls.view:See calls|calls.listen:Listen to recordings|chat.use:Use team chat|chat.export:Export team chat|store.view:See orders|store.sell:Send payment links|store.manage:Set up the store'],
    ['Reports, marketing and automation', 'reports.view:See reports|analytics.view:See analytics|marketing.view:See campaigns|marketing.send:Send campaigns|automation.view:See automations|automation.manage:Change automations'],
    ['Expenses, HR and support', 'expenses.view:See expenses|expenses.approve:Approve expenses|hr.view:See HR records|hr.sensitive:See sensitive HR records|support.view:See support requests|support.reply:Answer support requests'],
    ['Workspace', 'members.view:See people|members.manage:Invite and deactivate|roles.manage:Change roles|teams.manage:Change teams|settings.manage:Change settings|audit.view:See the audit log']
  ].map(function (g) { return [g[0], g[1].split('|').map(function (x) { return x.split(':'); })]; });
  var LABEL = {}, ALL = [];
  GROUPS.forEach(function (g) { g[1].forEach(function (p) { LABEL[p[0]] = p[1]; ALL.push(p[0]); }); });
  var BASE = { inbox: 'inbox.view', calls: 'calls.view', chat: 'chat.use', store: 'store.view' };
  function needs(k) { var m = k.split('.')[0], b = BASE[m] || (LABEL[m + '.view'] ? m + '.view' : ''); return b && b !== k ? b : ''; }
  var AI = [['reply', 'Suggested replies'], ['summary', 'Lead summaries'], ['draft', 'Drafts of messages and listings'], ['ask', 'Ask questions about the data'], ['calls', 'Start AI calls']];
  function set(list) { var o = {}; list.forEach(function (k) { o[k] = true; }); return o; }
  var agentP = 'leads.view leads.create leads.edit files.view files.upload contacts.view contacts.edit tasks.view tasks.edit pipelines.view appointments.view appointments.edit inventory.view bookings.view inbox.view inbox.reply calls.view chat.use expenses.view support.view members.view'.split(' ');
  var roles = [
    { name: 'Workspace admin', system: true, locked: true, scope: 'All in workspace', perms: set(ALL.filter(function (k) { return k !== 'hr.sensitive' && k !== 'chat.export'; })), ai: set(['reply', 'summary', 'draft', 'ask', 'calls']) },
    { name: 'Team leader', system: true, scope: 'Team records', perms: set(agentP.concat('bookings.view_value reports.view leads.assign leads.export calls.listen bookings.create marketing.view marketing.send expenses.approve analytics.view audit.view'.split(' '))), ai: set(['reply', 'summary', 'draft', 'ask']) },
    { name: 'Agent', system: true, scope: 'Own records', perms: set(agentP), ai: set(['reply', 'summary', 'draft']) },
    { name: 'Front desk', scope: 'All in workspace', perms: set(['leads.view', 'leads.create', 'contacts.view', 'appointments.view', 'appointments.edit', 'calls.view', 'members.view']), ai: set(['summary']) }
  ];
  S.role = 'Team leader';
  var dirty = false;
  function role() { return roles.filter(function (r) { return r.name === S.role; })[0] || roles[0]; }
  HOOK.perm = function (key, on, el) {
    var k = key.split(':')[1], r = role(), need = needs(k);
    var deps = ALL.filter(function (o) { return needs(o) === k && r.perms[o]; });
    var warn = on && need && !r.perms[need] ? 'Turn on “' + LABEL[need] + '” first' : !on && deps.length ? 'Turn off “' + LABEL[deps[0]] + '” and others that depend on it first' : '';
    if (warn) { el.checked = !on; ON[key] = !on; return M.toast(warn); }
    r.perms[k] = on; dirty = true;
  };
  HOOK.ai = function (key, on) { role().ai[key.split(':')[1]] = on; dirty = true; };
  sheet('perm', function (i) {
    var g = GROUPS[i], r = role();
    g[1].forEach(function (p) { ON['perm:' + p[0]] = !!r.perms[p[0]]; });
    return { title: g[0], ok: 'Done', cancel: false, body: note(r.name + (r.locked ? '. These ticks are locked.' : '')) +
        M.list(g[1].map(function (p) { return r.locked ? M.row({ title: p[1], end: M.tag(r.perms[p[0]] ? 'Allowed' : 'Not allowed', r.perms[p[0]] ? 'green' : '') }) : tog('perm:' + p[0], p[1]); })), onOk: paint };
  });
  sheet('scope', function () { var r = role(); return { title: 'Whose records this role sees', ok: 'Save', body: M.form(M.field('Records', { type: 'select', options: ['Own records', 'Team records', 'All in workspace'], value: r.scope, name: 's', help: 'Own: only what is theirs. Team: also their team’s. All: everything.' })), onOk: function (v) { r.scope = v.s; dirty = true; paint(); } }; });
  sheet('rolemenu', function () {
    var r = role();
    var menus = [['Dashboard', true], ['Leads', r.perms['leads.view']], ['Pipeline', r.perms['pipelines.view']], ['Site visits', r.perms['appointments.view']], ['Inbox', r.perms['inbox.view']], ['Calls', r.perms['calls.view']], ['Inventory', r.perms['inventory.view']], ['Automation', r.perms['automation.view']], ['Reports', r.perms['reports.view']], ['Settings', r.perms['settings.manage']]];
    return { title: 'Menu for ' + r.name, body: M.list(menus.map(function (m) { return M.row({ title: m[0], end: M.tag(m[1] ? 'Shown' : 'Hidden', m[1] ? 'green' : '') }); })) + note('A page without access is not listed. A direct link shows the No access page.') };
  });
  sheet('rolename', function (how) {
    var r = role();
    return { title: how === 'rename' ? 'Rename role' : how === 'dup' ? 'Duplicate ' + r.name : 'Add a role', ok: how === 'rename' ? 'Rename' : 'Add role',
      body: M.form(M.field('Role name', { req: true, value: how === 'rename' ? r.name : how === 'dup' ? r.name + ' copy' : '', placeholder: 'For example: Cashier', name: 'n' }) + (how === 'new' ? M.field('Start from', { type: 'select', options: ['Agent', 'Team leader', 'Nothing ticked'], value: 'Agent', name: 'from', help: 'The new role copies these ticks.' }) : '')),
      onOk: function (v) {
        if (roles.some(function (x) { return x.name.toLowerCase() === v.n.toLowerCase() && !(how === 'rename' && x === r); })) return M.toast('A role has this name. Choose another');
        if (how === 'rename') { people.forEach(function (p) { if (p.role === r.name) p.role = v.n; }); r.name = v.n; }
        else { var src = how === 'dup' ? r : roles.filter(function (x) { return x.name === v.from; })[0]; roles.push({ name: v.n, scope: src ? src.scope : 'Own records', perms: Object.assign({}, src && src.perms), ai: Object.assign({}, src && src.ai) }); }
        S.role = v.n; paint(); M.toast('Role saved');
      } };
  });
  sheet('roledel', function () {
    var r = role();
    return { title: 'Delete ' + r.name + '?', ok: 'Delete role', danger: true, body: M.form(M.field('Give its people this role', { type: 'select', options: roleNames().filter(function (n) { return n !== r.name; }), value: 'Agent', name: 'to' })), onOk: function (v) { people.forEach(function (p) { if (p.role === r.name) p.role = v.to; }); roles.splice(roles.indexOf(r), 1); S.role = v.to; paint(); M.toast('Role deleted'); } };
  });
  act('saveroles', function () { reauth('change what roles can do', function () { dirty = false; M.toast('Roles saved'); }); });
  M.screen('roles', {
    group: 'Settings', title: 'Roles', tab: 'more', ws: ['roles'], sub: 'Choose a role, then what it can do',
    actions: [{ icon: 'plus', label: 'Add role', sheet: 'mng_rolename', arg: 'new' }],
    body: function () {
      var r = role();
      AI.forEach(function (a) { ON['ai:' + a[0]] = !!r.ai[a[0]]; });
      return chips('role', roleNames()) +
        card('<div ' + stack + '><div ' + between + '><b style="font-size:var(--text-lg)">' + esc(r.name) + '</b><span>' + M.tag(r.system ? 'Built in' : 'Custom') + (dirty ? ' ' + M.tag('Not saved yet', 'amber') : '') + '</span></div>' +
          (r.locked ? note('Built in and locked. Exporting team chat and sensitive HR records are never part of it; give those with a custom role.') : '') +
          M.btns([M.btn('Duplicate', { icon: 'copy', sheet: 'mng_rolename', arg: 'dup' }), M.btn('See its menu', { icon: 'eye', sheet: 'mng_rolemenu' })].concat(r.system ? [] : [M.btn('Rename', { icon: 'edit', sheet: 'mng_rolename', arg: 'rename' }), M.btn('Delete role', { kind: 'danger', sheet: 'mng_roledel' })])) + '</div>') +
        M.list([r.locked ? M.row({ icon: 'eye', title: 'Whose records it sees', sub: r.scope }) : M.row({ icon: 'eye', title: 'Whose records it sees', sub: r.scope, sheet: 'mng_scope', end: ico('edit') })]) +
        group('Permissions', GROUPS.map(function (g, i) { var n = g[1].filter(function (p) { return r.perms[p[0]]; }).length; return M.row({ title: g[0], sub: n + ' of ' + g[1].length + ' on', sheet: 'mng_perm', arg: i, end: ico('chevron-right') }); })) +
        group('AI for this role', AI.map(function (a) { return tog('ai:' + a[0], a[1]); })) +
        note('AI only ever sees what the signed-in person may see. A person decides anything that reaches a buyer or changes a record.');
    },
    footer: function () { return M.btn('Save changes', { kind: 'primary', act: 'mng_saveroles' }); },
    mount: keepChips,
    empty: ['No roles yet', 'Add a role to decide what people can do.', 'Add role', { sheet: 'mng_rolename', arg: 'new' }]
  });

  /* ================================================================ connectors */
  var RTC = 'Ready to connect';
  function conn(id, name, about, groupName, mark, kind, stat) { return { id: id, name: name, about: about, group: groupName, mark: mark, kind: kind || 'lead', status: stat || RTC, tab: 'setup', tested: false, login: '', manager: '', dup: 'Add it to that lead as a new enquiry', owner: 'Follow lead rules', reply: 'Welcome with price list', quiet: '3 days', log: [] }; }
  var PORTAL = 'Bring new portal enquiries in as leads.';
  var conns = [
    conn('whatsapp', 'WhatsApp Business', 'Send and receive buyer chats in the inbox.', 'Messaging', 'WhatsApp', 'message'),
    conn('instagram', 'Instagram', 'Answer direct messages from the inbox.', 'Messaging', 'Instagram', 'message'),
    conn('sms', 'SMS', 'Send visit reminders to buyers without WhatsApp.', 'Messaging', 'SMS', 'message'),
    conn('messenger', 'Facebook Messenger', 'Answer messages sent to your Facebook page.', 'Messaging', 'Facebook', 'message'),
    conn('telegram', 'Telegram', 'Answer buyers who write to your Telegram bot.', 'Messaging', 'Telegram', 'message'),
    conn('99acres', '99acres', PORTAL, 'Property portals', '99acres'),
    conn('magicbricks', 'MagicBricks', PORTAL, 'Property portals', 'MagicBricks'),
    conn('housing', 'Housing', PORTAL, 'Property portals', 'Housing', 'lead', 'Needs attention'),
    conn('nobroker', 'NoBroker', PORTAL, 'Property portals', 'NoBroker', 'lead', 'Waiting for first lead'),
    conn('proptiger', 'PropTiger', PORTAL, 'Property portals', 'PropTiger'),
    conn('makaan', 'Makaan', PORTAL, 'Property portals', 'Makaan'),
    conn('squareyards', 'Square Yards', PORTAL, 'Property portals', 'Square Yards'),
    conn('otherportal', 'Other portal', 'Any portal that can send leads to an address.', 'Property portals', 'Other portal'),
    conn('meta', 'Meta lead ads', 'Facebook and Instagram ad form leads, as they arrive.', 'Ads', 'Meta ads'),
    conn('google', 'Google ads', 'Lead form leads, with cost per lead.', 'Ads', 'Google ads'),
    conn('telephony', 'Cloud telephony', 'Make, receive and record calls on your business numbers.', 'Calls', 'Call', 'calls'),
    conn('capture', 'Capture API', 'Send leads in from your own systems with a key.', 'Website', 'Website'),
    conn('wordpress', 'WordPress plugin', 'Send your website form entries into leads.', 'Website', 'Website'),
    conn('webhooksin', 'Incoming webhooks', 'Signed leads from your ERP or other systems.', 'Website', 'Website'),
    conn('gcal', 'Google Calendar', 'Keep site visits and your calendar in step.', 'Calendars', 'Google Calendar', 'calendar'),
    conn('outlook', 'Outlook Calendar', 'Keep site visits and your calendar in step.', 'Calendars', 'Outlook Calendar', 'calendar'),
    conn('webchat', 'Website chat', 'A chat box on your website. Chats come to the inbox.', 'Website', 'Website', 'chat', 'Off')
  ];
  var CT = { Connected: 'green', 'Ready to connect': 'amber', 'Needs attention': 'red', 'Waiting for first lead': 'blue', Off: '', On: 'green' };
  function connOf(id) { return conns.filter(function (c) { return c.id === id; })[0] || conns[5]; }
  var curC = '99acres';
  var MAP = [['sender_name', 'Anita Desai', 'Buyer name', ''], ['sender_mobile', '+91 98765 43210', 'Phone', ''], ['sender_email', 'anita@mail.example', 'Email', ''], ['listing_title', '3 BHK in Gachibowli', 'Note', ''], ['project_name', 'Skyline Towers', 'Project', ''], ['budget', '1 to 1.25 Cr', 'Budget', '']];
  var MATCH = [['Skyline Towers Gachibowli', 'Skyline Towers'], ['Green Meadows Villas', 'Green Meadows']];
  var FIELDSVB = ['Buyer name', 'Phone', 'Email', 'Project', 'Home type', 'Budget', 'Location', 'Note', 'Source detail', 'Campaign', 'Add as a new field', 'Do not import'];
  var ENQ = { lang: 'English' };
  var HELLO = { English: 'Hello Priya, thank you for your enquiry. The price list is attached.', Hindi: 'नमस्ते प्रिया, पूछताछ के लिए धन्यवाद। प्राइस लिस्ट साथ में है।', Telugu: 'నమస్కారం ప్రియా, మీ విచారణకు ధన్యవాదాలు. ధరల పట్టిక జతచేశాం.' };
  ON.enqread = true; ON.consent = true; ON.after = true; ON.promo = true;
  HOOK.enqread = function (k, on) { M.toast(on ? 'Suggestions from enquiry text are on' : 'Enquiry text is no longer read'); };
  function enquiry() {
    return group('Reading the enquiry', [tog('enqread', 'Read project and budget from the enquiry text', 'Suggests, never fills. You accept or reject.'), M.row({ title: 'Language of the first reply', end: esc(ENQ.lang), sheet: 'mng_lang' })]) +
      card('<p class="m-muted">First reply. It works with AI off.</p><p>' + esc(HELLO[ENQ.lang]) + '</p>');
  }
  sheet('lang', function () { return { title: 'Language of the first reply', ok: 'Save', body: M.form(M.field('Language', { type: 'select', options: ['English', 'Hindi', 'Telugu'], value: ENQ.lang, name: 'l' })), onOk: function (v) { ENQ.lang = v.l; paint(); M.toast('First reply will be in ' + v.l); } }; });
  function connRow(c) { return M.row({ lead: c.group === 'Calendars' ? M.tile('calendar') : c.kind === 'chat' ? M.tile('chat') : M.tile({ Messaging: 'chat', 'Property portals': 'building', Ads: 'report', Calls: 'phone', Website: 'globe' }[c.group]), title: c.name, sub: c.about, tags: M.tag(c.status, CT[c.status]), go: 'connector/' + c.id, filter: c.status === 'Waiting for first lead' ? 'Waiting' : c.status }); }
  menu('connmore', function () { return { title: 'Connectors', items: [{ icon: 'chat', label: 'Messaging channels', go: 'connector/whatsapp' }, { icon: 'globe', label: 'Website chat', go: 'connector/webchat' }, { icon: 'send', label: 'Outgoing webhooks', go: 'webhooks' }] }; });
  M.screen('connectors', {
    group: 'Settings', title: 'Connectors', tab: 'more', ws: ['connectors'],
    sub: function () { var n = function (s) { return conns.filter(function (c) { return c.status === s; }).length; }; return n('Needs attention') + ' needs attention, ' + n('Waiting for first lead') + ' waiting, ' + n(RTC) + ' ready'; },
    actions: [{ icon: 'clock', label: 'Event log', go: 'events' }, { icon: 'dots', label: 'More connector actions', menu: 'mng_connmore' }],
    body: function () {
      var h = M.banner('Ready to connect means the link is built. It shows Connected only after it has carried your real leads or messages.') + M.chips(['All', 'Connected', 'Waiting', 'Needs attention', 'Ready to connect']);
      ['Messaging', 'Property portals', 'Ads', 'Calls', 'Website', 'Calendars'].forEach(function (g) {
        var rows = conns.filter(function (c) { return c.group === g && c.id !== 'webchat'; }).map(connRow);
        if (g === 'Website') rows = [M.row({ icon: 'file', title: 'Enquiry forms', sub: 'Forms for your website. Each entry becomes a lead.', tags: M.tag('On', 'green'), go: 'forms', filter: 'On' })].concat(rows, [M.row({ icon: 'send', title: 'Outgoing webhooks', sub: 'Tell your own systems when something changes here.', tags: M.tag('2 endpoints'), go: 'webhooks', filter: 'On' })]);
        h += group(g, rows);
      });
      return h;
    },
    empty: ['No connectors match', 'Choose another status.', 'See enquiry forms', { go: 'forms' }]
  });
  act('ctab', function (t) { connOf(curC).tab = t; paint(); });
  function ctabs(c, list) {
    return '<div class="m-seg" role="tablist">' + list.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (c.tab === t[0]) + '" data-act="mng_ctab" data-arg="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>';
  }
  sheet('map', function (i) {
    var fresh = i == null || i === '', r = fresh ? ['', '', 'Note', ''] : MAP[i];
    return { title: fresh ? 'Add a field' : r[0], ok: 'Save', body: M.form((fresh ? M.field('Their field name', { req: true, name: 'n' }) : '') + M.field('VelBEE field', { type: 'select', options: FIELDSVB, value: r[2], name: 'f' }) + M.field('If empty, use', { value: r[3], placeholder: 'Leave empty', name: 'd' })) + (fresh ? '' : M.facts([['Sample value', r[1] || 'No sample yet']]) + M.btn('Remove this row', { kind: 'danger', block: true, act: 'mng_mapdel', arg: i })),
      onOk: function (v) { if (fresh) MAP.push([v.n, '', v.f, v.d]); else { r[2] = v.f; r[3] = v.d; } paint(); M.toast('Field saved'); } };
  });
  act('mapdel', function (i) { if (/^(Buyer name|Phone)$/.test(MAP[i][2])) return M.toast('Phone and Buyer name are required'); MAP.splice(+i, 1); M.close(true); paint(); M.toast('Row removed'); });
  sheet('match', function (i) {
    var m = i == null || i === '' ? null : MATCH[i];
    return { title: m ? 'Project matching' : 'Add a name', ok: 'Save', body: M.form(M.field('Name in the listing', { req: true, value: m ? m[0] : '', name: 'n' }) + M.field('VelBEE project', { type: 'select', options: PROJECTS.concat(['Do not match']), value: m ? m[1] : 'Lake Vista', name: 'p' })), onOk: function (v) { if (m) { m[0] = v.n; m[1] = v.p; } else MATCH.push([v.n, v.p]); paint(); M.toast('Saved'); } };
  });
  sheet('crules', function () {
    var c = connOf(curC);
    return { title: 'Lead handling', ok: 'Save', body: M.form((c.kind === 'lead' || c.kind === 'calls' ? M.field('When the phone is already a lead', { type: 'select', options: ['Add it to that lead as a new enquiry', 'Make a separate lead'], value: c.dup, name: 'dup' }) : '') + M.field(c.kind === 'lead' || c.kind === 'calls' ? 'Give new leads to' : 'Who answers new chats', { type: 'select', options: ['Follow lead rules'].concat(TEAM), value: c.owner, name: 'owner' }) + M.field('First reply to the buyer', { type: 'select', options: ['Welcome with price list', 'Welcome only', 'No automatic reply'], value: c.reply, name: 'reply', help: 'Sent only on a channel you have connected.' }) + (c.kind === 'lead' ? M.field('Tell me if nothing arrives for', { type: 'select', options: ['1 day', '3 days', '7 days', 'Never tell me'], value: c.quiet, name: 'quiet' }) : '')), onOk: function (v) { Object.assign(c, v); paint(); M.toast('Rules saved'); } };
  });
  act('csave', function () {
    var c = connOf(curC);
    if (c.tab === 'setup') { if (c.group === 'Property portals') { c.login = val('mng-login'); c.manager = val('mng-mgr'); if (!c.login) return M.toast('Enter your ' + c.name + ' login ID first'); } c.tab = c.kind === 'chat' ? 'rules' : 'map'; M.toast('Saved'); }
    else if (c.tab === 'map') { c.tab = 'rules'; M.toast('Mapping saved'); }
    else if (c.tab === 'rules') { c.tab = 'test'; M.toast('Rules saved'); }
    else if (c.tab === 'test') { c.status = 'Waiting for first lead'; c.tab = 'history'; M.toast(c.name + ' is turned on. Waiting for the first real entry'); }
    paint();
  });
  act('runtest', function () { var c = connOf(curC); c.tested = true; c.log.unshift(['Today, now', 'Test ' + (c.kind === 'message' || c.kind === 'chat' ? 'message' : 'lead') + ' received', 'Test']); paint(); M.toast('Test done. It is not counted in reports'); });
  act('disconnect', function () { var c = connOf(curC); ask('Disconnect ' + c.name + '?', 'Nothing more arrives from it. Leads already here stay.', 'Disconnect', c.name + ' disconnected', function () { c.status = RTC; c.tested = false; c.tab = 'setup'; }); });
  act('signin', function () { var c = connOf(curC); ask('Sign in with ' + (c.group === 'Calendars' ? c.name.split(' ')[0] : 'Facebook') + '?', 'You sign in on their own page. VelBEE never sees your password.', 'Continue', 'Ready. Finish the steps below', function () { c.signed = true; }); });
  M.screen('connector', {
    group: 'Settings', name: 'One connector', tab: 'more', ws: ['connector'],
    title: function (c) { return connOf(c.arg || curC).name; }, sub: function (c) { return connOf(c.arg || curC).status; },
    actions: [{ icon: 'clock', label: 'Event log', go: 'events' }],
    body: function (ctx) {
      var c = connOf(ctx.arg || '99acres'); curC = c.id;
      if (c.kind === 'calendar') {
        return M.banner('Keep your site visits and your calendar in step.') + (c.signed ? group('Connection', [M.row({ title: 'Account', sub: D.me.email }), M.row({ title: 'Calendar to use', sub: c.cal || 'My calendar', sheet: 'mng_cal', end: ico('edit') }), M.row({ title: 'Direction', sub: c.dir || 'Two-way', sheet: 'mng_cal', end: ico('edit') })]) + M.btns([M.btn('Sync now', { icon: 'refresh', act: 'mng_say', arg: 'Sync queued. Nothing is sent here' }), M.btn('Preview an access error', { kind: 'ghost', sheet: 'mng_calerr' })]) + M.btn('Disconnect', { kind: 'danger', block: true, act: 'mng_calout' }) : M.hero('calendar', 'Not connected', 'You sign in on their own page. VelBEE never sees your password.', 'brand', M.btn('Sign in', { kind: 'primary', block: true, act: 'mng_signin' })));
      }
      var tabsList = [['setup', 'Set up']].concat(c.kind === 'chat' ? [] : [['map', c.kind === 'message' ? 'Templates' : 'Mapping']], [['rules', 'Rules'], ['test', 'Test'], ['history', 'History']]);
      var h = ctabs(c, tabsList);
      if (c.tab === 'setup') {
        if (c.status === 'Needs attention') h += M.banner('No leads for 6 days. Ask your ' + c.name + ' account manager whether the feed is still on, then run a test.', 'red', 'alert') + M.btn('Run a test', { icon: 'send', block: true, act: 'mng_ctab', arg: 'test' });
        if (c.group === 'Property portals') {
          var request = 'Please send all our ' + c.name + ' enquiries to https://in.velbee.example/leads/' + c.id + '/sunrise-7c21. Sunrise Developers.';
          h += M.banner('New ' + c.name + ' enquiries arrive as leads. VelBEE never asks for your portal password and never reads your portal pages.') +
            note('Ask your ' + c.name + ' account manager to send your leads to the address below. VelBEE cannot switch this on for you.') +
            card('<div ' + stack + '><div class="field"><label for="mng-login">' + esc(c.name) + ' login ID</label>' + input(c.name + ' login ID', 'mng-login', c.login, '') + '<span class="help">The ID only. Never enter the password here.</span></div><div class="field"><label for="mng-mgr">Account manager email, optional</label>' + input('Account manager email', 'mng-mgr', c.manager, '') + '</div></div>') +
            M.list([M.row({ title: 'Address to give ' + c.name, sub: brk('https://in.velbee.example/leads/' + c.id + '/sunrise-7c21'), act: 'mng_copy', arg: 'Address', end: ico('copy') })]) +
            card('<div ' + stack + '><b>Request for your account manager</b>' + note(brk(request)) + M.btns([M.btn('Copy request', { icon: 'copy', act: 'mng_copy', arg: 'Request' }), M.btn('Email it', { icon: 'send', act: 'mng_say', arg: 'Opening your email app with the request filled in' })]) + M.btn('Import a portal file instead', { icon: 'upload', block: true, act: 'mng_say', arg: 'Choose a CSV or Excel file from your phone' }) + '</div>');
        } else if (c.id === 'whatsapp') {
          h += M.banner('Buyer chats come into the inbox. Visit reminders go out as approved templates.') +
            group('Numbers', [M.row({ icon: 'phone', title: '+91 40 4000 1200', sub: 'Skyline sales. Quality not checked', sheet: 'mng_number', end: ico('edit') })]) + note('1 of 3 numbers on your plan.') + M.btn('Add a number with Meta', { icon: 'plus', block: true, act: 'mng_say', arg: 'Meta opens to add your number. Ready to connect' }) +
            M.head('Number health') + card(M.facts([['Quality rating', 'Not checked'], ['Messages a day', 'Not checked'], ['Display name', 'Not checked'], ['Last checked', 'Never. Checked every hour once connected.']]) + M.btns([M.btn('Check now', { icon: 'refresh', act: 'mng_say', arg: 'Not connected yet, so there is nothing to check' }), M.btn('Send a test picture', { icon: 'photo', act: 'mng_say', arg: 'Test picture queued. Nothing is sent here' })]));
        } else if (c.id === 'telephony') {
          h += M.banner('Calls are logged against leads. Click to dial is proven with your first real call.') +
            M.list([M.row({ title: 'Provider', sub: c.provider || 'Exotel', sheet: 'mng_provider', end: ico('edit') }), M.row({ title: 'Address for call results', sub: brk('https://in.velbee.example/calls/sunrise-7c21'), act: 'mng_copy', arg: 'Address', end: ico('copy') })]) +
            note('Each number has its own secret key. Calls share the numbers on your plan: 2 of 3 are in use.') +
            M.btns([M.btn('Make a new key', { icon: 'refresh', act: 'mng_say', arg: 'New key made. Update your provider' }), M.btn('Test with a sample call', { icon: 'send', act: 'mng_runtest' })]) + M.btn('Manage phone numbers', { icon: 'phone', block: true, go: 'calls' });
        } else if (c.id === 'meta' || c.id === 'instagram' || c.id === 'messenger') {
          h += M.banner(c.about) + M.banner('You need admin access to the Facebook page you use.', 'amber', 'alert') +
            M.head('VelBEE will be able to') + M.list([M.row({ icon: 'check', title: 'See the list of your Facebook pages' }), M.row({ icon: 'check', title: c.id === 'meta' ? 'Read leads from your lead ad forms' : 'Read and answer your messages' }), M.row({ icon: 'check', title: 'Get a notice when something arrives' })]) +
            (c.signed ? M.list([M.row({ title: 'Signed in', sub: 'Page: Sunrise Developers', end: M.tag('Done', 'green') })]) : M.btn('Sign in with Facebook', { icon: 'facebook', block: true, act: 'mng_signin' }));
        } else {
          h += M.banner(c.about) + M.list([M.row({ title: c.id === 'webhooksin' ? 'Address your system sends leads to' : c.kind === 'chat' ? 'Code for your website' : 'Address and key', sub: c.kind === 'chat' ? 'Paste before the end of your page' : brk('https://in.velbee.example/leads/' + c.id + '/sunrise-7c21'), act: 'mng_copy', arg: 'Address', end: ico('copy') })]) + note(c.id === 'webhooksin' ? 'Each call must be signed with your secret. To tell your systems about changes, use Outgoing webhooks.' : c.id === 'sms' ? 'Indian SMS needs your DLT sender ID and approved template IDs.' : 'Give this to whoever looks after your website or system.');
        }
      } else if (c.tab === 'map') {
        if (c.kind === 'message') {
          h += note('Choose what fills each blank in your message templates.') + [['visit_reminder', 'Approved', 'Hi {{1}}, your visit to {{2}} is on {{3}}.', 'Buyer name, Project, Visit date and time'], ['new_enquiry_reply', 'Approved', 'Hi {{1}}, thank you for asking about {{2}}. {{3}} will call you.', 'Buyer name, Project, Owner name'], ['payment_due', 'Waiting for approval', 'Hi {{1}}, your payment for unit {{2}} is due on {{3}}.', 'Buyer name, Unit, Due date']].map(function (t) { return card('<div ' + stack + '><div ' + between + '><b>' + t[0] + '</b>' + M.tag(t[1], t[1] === 'Approved' ? 'green' : 'amber') + '</div>' + note(t[2]) + '<p>Blanks: ' + esc(t[3]) + '</p>' + M.btn('Change blanks', { icon: 'edit', sheet: 'mng_blanks', arg: t[0] }) + '</div>'); }).join('') + (c.id === 'whatsapp' ? M.btns([M.btn('Sync from Meta', { icon: 'refresh', act: 'mng_say', arg: 'Ready to connect: nothing to sync yet' }), M.btn('Manage templates', { icon: 'edit', act: 'mng_say', arg: 'Templates are written and sent for approval in the Inbox' })]) : '');
        } else {
          h += note('Match each field from ' + c.name + ' to a VelBEE field. Phone and Buyer name are required.') + M.btn('Learn from the first leads', { icon: 'eye', block: true, act: 'mng_say', arg: 'Suggestions appear after the first real leads arrive' }) +
            M.list(MAP.map(function (r, i) { return M.row({ title: r[2], sub: 'From ' + r[0] + (r[1] ? ', like ' + r[1] : ''), tags: /^(Buyer name|Phone)$/.test(r[2]) ? M.tag('Required', 'amber') : '', sheet: 'mng_map', arg: i, end: ico('edit') }); })) +
            M.btns([M.btn('Add a field', { icon: 'plus', sheet: 'mng_map' }), M.btn('Reset to suggested', { icon: 'refresh', act: 'mng_say', arg: 'Mapping reset to the suggested fields' })]) +
            M.head('Project matching', ['Add a name', { sheet: 'mng_match' }]) + M.list(MATCH.map(function (m, i) { return M.row({ title: m[0], sub: 'Goes to ' + m[1], sheet: 'mng_match', arg: i, end: ico('edit') }); })) + note('A name that is not listed makes no guess: the lead shows as Unrouted in the event log until you pick its project.');
        }
      } else if (c.tab === 'rules') {
        h += group('Leads and replies', (c.kind === 'lead' || c.kind === 'calls' ? [M.row({ title: 'Phone already a lead', sub: c.dup, sheet: 'mng_crules', end: ico('edit') })] : []).concat([M.row({ title: c.kind === 'lead' || c.kind === 'calls' ? 'New leads go to' : 'Who answers new chats', sub: c.owner, sheet: 'mng_crules', end: ico('edit') }), M.row({ title: 'First reply', sub: c.reply, sheet: 'mng_crules', end: ico('edit') })], c.kind === 'lead' ? [M.row({ title: 'Quiet alert', sub: 'If nothing arrives for ' + c.quiet, sheet: 'mng_crules', end: ico('edit') })] : [])) +
          M.list(c.kind === 'message' || c.kind === 'chat' ? [tog('after', 'Away message out of hours and on holidays'), tog('promo', 'Promotions only to buyers who agreed')] : [tog('consent', 'The form or listing asks the buyer to agree to be contacted')].concat(c.id === 'telephony' ? [tog('record', 'Record calls and tell the buyer')] : [])) +
          (c.kind === 'message' || c.kind === 'chat' ? M.banner('A buyer who replies STOP is not messaged again.') : '') + enquiry();
      } else if (c.tab === 'test') {
        var what = c.kind === 'message' || c.kind === 'chat' ? 'message' : 'lead';
        h += M.banner('A test ' + what + ' shows exactly what will arrive. It is marked as a test and is not counted in reports.') + M.btn('Run a test ' + what, { icon: 'send', block: true, act: 'mng_runtest' });
        if (c.tested) h += M.head(what === 'message' ? 'What buyers see' : 'Lead as it will look') + card(M.facts(c.kind === 'chat' || c.kind === 'message' ? [['Message', 'Neha Kapoor: Is parking included?'], ['Lead', 'Neha Kapoor, source ' + c.name], ['Given to', 'Ravi Kumar, by lead rules']] : MAP.filter(function (r) { return r[2] !== 'Do not import'; }).map(function (r) { return [r[2], r[1] || r[3] || '(empty)']; }).concat([['Source', c.name], ['Given to', c.owner === 'Follow lead rules' ? 'Ravi Kumar, by lead rules' : c.owner]])));
      } else {
        h += card(M.facts([['Status', c.status], ['Last received', c.id === 'housing' && c.status === 'Needs attention' ? '7 Dec, 4:12 pm' : 'Nothing yet'], ['Errors to fix', 0]]));
        h += c.log.length ? M.list(c.log.map(function (l) { return M.row({ icon: 'send', title: l[1], sub: l[0], end: M.tag(l[2], 'blue') }); })) : none('clock', 'Nothing received yet', 'Run a test to check the setup.', M.btn('Go to test', { act: 'mng_ctab', arg: 'test' }));
        if (c.id === 'sms') h += note('Each message will show Queued, Sent, Delivered, or Failed with the reason.');
        h += M.btn('See the event log', { icon: 'clock', block: true, go: 'events' }) + (c.status !== RTC && c.status !== 'Off' ? M.btn('Disconnect', { kind: 'danger', block: true, act: 'mng_disconnect' }) : '');
      }
      return h;
    },
    footer: function () {
      var c = connOf(curC);
      if (c.kind === 'calendar' || c.tab === 'history') return '';
      var label = c.tab === 'setup' ? (c.kind === 'chat' ? 'Save and set rules' : c.kind === 'message' ? 'Save and choose templates' : 'Save and map fields') : c.tab === 'map' ? 'Save and set rules' : c.tab === 'rules' ? 'Save and test' : c.status === RTC || c.status === 'Off' || c.status === 'Needs attention' ? 'Turn on' : '';
      return label ? M.btn(label, { kind: 'primary', act: 'mng_csave' }) : '';
    },
    mount: keepChips,
    empty: ['Nothing to set up here', 'Pick a connector from the list.', 'Open connectors', { go: 'connectors' }]
  });
  HOOK.record = function (k, on) { M.toast(on ? 'Calls are recorded and the buyer is told' : 'Calls are not recorded'); };
  sheet('cal', function () { var c = connOf(curC); return { title: 'Calendar', ok: 'Save', body: M.form(M.field('Calendar to use', { type: 'select', options: ['My calendar', 'Site visits'], value: c.cal || 'My calendar', name: 'cal' }) + M.field('Direction', { type: 'select', options: ['Two-way', 'Only VelBEE to calendar'], value: c.dir || 'Two-way', name: 'dir' })), onOk: function (v) { Object.assign(c, v); paint(); M.toast('Saved'); } }; });
  sheet('calerr', function () { return { title: 'Access error', body: M.banner('Access was removed. Sign in again to carry on syncing.', 'red', 'alert') + M.btn('Sign in again', { block: true, act: 'mng_say', arg: 'Their sign-in page opens' }) }; });
  act('calout', function () { var c = connOf(curC); ask('Disconnect ' + c.name + '?', 'Visits stop syncing.', 'Disconnect', 'Disconnected', function () { c.signed = false; }); });
  sheet('number', function () { return { title: '+91 40 4000 1200', ok: 'Save', body: M.form(M.field('Team that replies', { type: 'select', options: ['Skyline sales', 'Green Meadows sales', 'All teams'], value: 'Skyline sales', name: 't' })) + M.btn('Remove number', { kind: 'danger', block: true, act: 'mng_say', arg: 'Add another number before removing the only one' }), done: 'Saved' }; });
  sheet('provider', function () { var c = connOf('telephony'); return { title: 'Provider', ok: 'Save', body: M.form(M.field('Provider', { type: 'select', options: ['Exotel', 'Knowlarity', 'MyOperator', 'Other, call log only'], value: c.provider || 'Exotel', name: 'p', help: '“Other” logs calls only: click to dial is off.' })), onOk: function (v) { c.provider = v.p; paint(); M.toast('Saved'); } }; });
  sheet('blanks', function (n) { var F = ['Buyer name', 'Project', 'Unit', 'Visit date and time', 'Due date', 'Owner name', 'Company name']; return { title: n, ok: 'Save', body: M.form([1, 2, 3].map(function (k) { return M.field('Blank ' + k, { type: 'select', options: F, value: F[k - 1], name: 'b' + k }); }).join('') + (connOf(curC).id === 'sms' ? M.field('DLT template ID', { type: 'number', placeholder: '19 digits from DLT', name: 'dlt' }) : '')), done: 'Blanks saved' }; });

  /* ================================================================ enquiry forms */
  var TYPES = ['Short text', 'Long text', 'Phone', 'Email', 'Number', 'Date', 'Choice', 'Yes or no'];
  function q(label, type, to, required, choices, locked) { return { label: label, type: type, to: to, required: required, choices: choices || '', locked: locked }; }
  function mkForm(name, project, live, entries, last) {
    return { name: name, project: project, live: live, entries: entries, last: last, heading: name, button: 'Send enquiry', consent: 'Sunrise Developers may call or WhatsApp me about this enquiry', after: 'Show a thank-you message', thanks: 'Thank you. We will call you today.', url: '', owner: 'Follow lead rules', place: 'Website',
      fields: [q('Name', 'Short text', 'Buyer name', true, '', true), q('Phone', 'Phone', 'Phone', true, '', true), q('Home type', 'Choice', 'Home type', true, '2 bedrooms, 3 bedrooms, 4 bedrooms'), q('Budget', 'Choice', 'Budget', true, '₹80 L to 1 Cr, ₹1 Cr to 1.25 Cr, Above ₹1.25 Cr'), q('Message', 'Long text', 'Note', false)] };
  }
  var forms = [mkForm('Skyline enquiry', 'Skyline Towers', true, 38, 'Today, 9:12 am'), mkForm('Green Meadows site visit', 'Green Meadows', true, 14, 'Yesterday'), mkForm('Lake Vista launch list', 'Lake Vista', false, 0, 'No entries yet')];
  var curF = 0;
  S.ftab = 'fields';
  function F() { return forms[curF]; }
  forms.forEach(function (f, i) { ON['fdup:' + i] = ON['fspam:' + i] = true; });
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  sheet('newform', function () { return { title: 'New form', ok: 'Create form', body: M.form(M.field('Form name', { req: true, placeholder: 'For example: Weekend open house', name: 'n' }) + M.field('Project', { type: 'select', options: PROJECTS, value: PROJECTS[0], name: 'p' })), onOk: function (v) { if (forms.some(function (x) { return x.name.toLowerCase() === v.n.toLowerCase(); })) return M.toast('A form has this name. Choose another'); forms.push(mkForm(v.n, v.p, false, 0, 'No entries yet')); ON['fdup:' + (forms.length - 1)] = ON['fspam:' + (forms.length - 1)] = true; S.ftab = 'fields'; M.go('forms/' + (forms.length - 1)); M.toast('Draft form created'); } }; });
  sheet('question', function (i) {
    var f = F(), fresh = i == null || i === '', x = fresh ? q('', 'Short text', 'Add as a new field', false) : f.fields[i];
    return { title: fresh ? 'Add a question' : x.label, ok: 'Save', body: M.form(M.field('Question', { req: true, value: x.label, name: 'label' }) + (x.locked ? '' : M.field('Answer type', { type: 'select', options: TYPES, value: x.type, name: 'type' }) + M.field('Fills this lead field', { type: 'select', options: FIELDSVB.slice(0, -1), value: x.to, name: 'to' }) + M.field('Choices, separated by commas', { value: x.choices, name: 'choices', help: 'Used only when the answer type is Choice.' }) + M.field('Required', { type: 'select', options: ['Yes', 'No'], value: x.required ? 'Yes' : 'No', name: 'req' }))) + (x.locked ? note('Name and Phone are always asked. Their type cannot change.') : ''),
      onOk: function (v) { if (v.type === 'Choice' && v.choices.split(',').filter(function (s) { return s.trim(); }).length < 2) return M.toast('Give at least two choices, separated by commas'); if (v.req) v.required = v.req === 'Yes'; delete v.req; Object.assign(x, v); if (fresh) f.fields.push(x); paint(); M.toast('Question saved'); } };
  });
  menu('qmenu', function (i) {
    var f = F(), n = +i, x = f.fields[n], items = [{ icon: 'edit', label: 'Edit question', sheet: 'mng_question', arg: n }];
    function move(d) { return function () { var y = f.fields[n + d]; f.fields[n + d] = x; f.fields[n] = y; paint(); }; }
    if (n > 0) items.push({ icon: 'chevron-left', label: 'Move up', run: move(-1) });
    if (n < f.fields.length - 1) items.push({ icon: 'chevron-right', label: 'Move down', run: move(1) });
    if (!x.locked) items.push({ icon: 'trash', label: 'Remove question', danger: true, run: function () { f.fields.splice(n, 1); paint(); M.toast('Question removed'); } });
    return { title: x.label, items: items };
  });
  sheet('words', function () { var f = F(); return { title: 'Words and consent', ok: 'Save', body: M.form(M.field('Heading', { req: true, value: f.heading, name: 'heading' }) + M.field('Button text', { req: true, value: f.button, name: 'button' }) + M.field('Consent line', { type: 'area', req: true, value: f.consent, name: 'consent', help: 'The tick is always asked. It records that the buyer agreed.' })), onOk: function (v) { Object.assign(f, v); paint(); M.toast('Saved') ; } }; });
  sheet('after', function () {
    var f = F();
    return { title: 'After sending', ok: 'Save', body: M.form(M.field('What the buyer sees', { type: 'select', options: ['Show a thank-you message', 'Open the brochure', 'Go to my web page'], value: f.after, name: 'after' }) + M.field('Thank-you message', { value: f.thanks, name: 'thanks' }) + M.field('Web address', { value: f.url, placeholder: 'https://', name: 'url', help: 'Used only with “Go to my web page”.' }) + M.field('Project for these leads', { type: 'select', options: PROJECTS, value: f.project, name: 'project' }) + M.field('Give new leads to', { type: 'select', options: ['Follow lead rules'].concat(TEAM), value: f.owner, name: 'owner' })), onOk: function (v) { if (v.after === 'Go to my web page' && !/^https:\/\//.test(v.url)) return M.toast('Start the web address with https://'); Object.assign(f, v); paint(); M.toast('Saved'); } };
  });
  sheet('place', function () { var f = F(); return { title: 'Where will it be printed', ok: 'Save', body: M.form(M.field('Place', { type: 'select', options: ['Website', 'Hoarding', 'Brochure', 'Site office', 'Newspaper'], value: f.place, name: 'p', help: 'Leads from this code carry that place.' })), onOk: function (v) { f.place = v.p; paint(); } }; });
  act('publish', function () {
    var f = F();
    if (!f.live) { f.live = true; paint(); return M.toast('Form is live'); }
    ask('Unpublish this form?', 'The link and the embedded form stop taking entries until you publish again.', 'Unpublish', 'Form is a draft again', function () { f.live = false; });
  });
  sheet('preview', function () {
    var f = F();
    return { title: f.heading, ok: f.button, cancel: 'Close', body: '<div>' + M.tag('As buyers see it') + '</div>' + M.form(f.fields.map(function (x, i) { var opt = x.type === 'Choice' ? x.choices.split(',').map(function (s) { return s.trim(); }).filter(Boolean) : ['Yes', 'No']; return M.field(x.label + (x.required ? '' : ', optional'), { type: x.type === 'Choice' || x.type === 'Yes or no' ? 'select' : x.type === 'Long text' ? 'area' : x.type === 'Phone' ? 'tel' : x.type === 'Date' ? 'date' : 'text', options: opt, req: x.required, placeholder: x.type === 'Phone' ? '+91' : x.type === 'Choice' || x.type === 'Yes or no' ? 'Choose one' : '', name: 'q' + i }); }).join('') + M.field(f.consent, { type: 'select', options: ['I agree'], req: true, name: 'ok', placeholder: 'Tap to agree' })),
      onOk: function (v) { M.show({ title: 'Sent (preview)', body: M.hero('check', f.after === 'Show a thank-you message' ? f.thanks : f.after, 'The lead gets: ' + v.q0 + ', ' + v.q1 + '. Project ' + f.project + '.', 'lime') }); } };
  });
  M.screen('forms', {
    group: 'Settings', name: 'Enquiry forms', tab: 'more', ws: ['forms'],
    title: function (c) { return c.arg !== '' && forms[+c.arg] ? forms[+c.arg].name : 'Enquiry forms'; },
    sub: function (c) { return c.arg !== '' && forms[+c.arg] ? (forms[+c.arg].live ? 'Live' : 'Draft') + ', ' + forms[+c.arg].project : 'Each entry becomes a lead'; },
    actions: function (c) { return c.arg !== '' && forms[+c.arg] ? [{ icon: 'eye', label: 'Preview the form', sheet: 'mng_preview' }] : []; },
    body: function (c) {
      if (c.arg === '' || !forms[+c.arg]) return M.list(forms.map(function (f, i) { return M.row({ icon: 'file', tone: f.live ? 'brand' : '', title: f.name, sub: f.project + '. Last entry: ' + f.last, tags: M.tag(f.live ? 'Live' : 'Draft', f.live ? 'green' : ''), end: end(f.entries, 'this month'), go: 'forms/' + i }); }));
      curF = +c.arg;
      var f = F(), h = seg('ftab', [['fields', 'Fields'], ['words', 'Words'], ['after', 'After'], ['share', 'Share']]);
      if (S.ftab === 'fields') h += note('Each field fills one lead field. Name and Phone are always asked.') + M.list(f.fields.map(function (x, i) { return M.row({ title: x.label, sub: x.type + ', fills ' + x.to, tags: x.required ? M.tag('Required', 'amber') : M.tag('Optional'), menu: 'mng_qmenu', arg: i, end: ico('dots') }); })) + M.btn('Add a question', { icon: 'plus', block: true, sheet: 'mng_question' });
      else if (S.ftab === 'words') h += M.list([M.row({ title: 'Heading', sub: f.heading, sheet: 'mng_words', end: ico('edit') }), M.row({ title: 'Button text', sub: f.button, sheet: 'mng_words', end: ico('edit') }), M.row({ title: 'Consent line, with a tick box', sub: f.consent, sheet: 'mng_words', end: ico('edit') })]) + note('The tick is always asked. It records that the buyer agreed to be contacted.');
      else if (S.ftab === 'after') h += M.list([M.row({ title: 'What the buyer sees', sub: f.after === 'Show a thank-you message' ? f.thanks : f.after, sheet: 'mng_after', end: ico('edit') }), M.row({ title: 'Leads go to', sub: f.project + ', ' + f.owner, sheet: 'mng_after', end: ico('edit') })]) + M.list([tog('fdup:' + curF, 'Phone already a lead: add as a new enquiry on it'), tog('fspam:' + curF, 'Block spam and repeated entries'), tog('fcap:' + curF, 'Ask a human check (captcha) before sending')]) + (ON['fcap:' + curF] ? note('The human check is set up by VelBEE. It appears above the send button.') : '');
      else {
        var link = 'https://forms.velbee.example/sunrise/' + slug(f.name);
        h += (f.live ? '' : M.banner('This form is a draft. The link and code work after you publish it.', 'amber', 'alert')) +
          M.list([M.row({ title: 'Share link', sub: brk(link), act: 'mng_copy', arg: 'Link', end: ico('copy') }), M.row({ title: 'Embed code', sub: 'For whoever looks after your website', act: 'mng_copy', arg: 'Embed code', end: ico('copy') }), M.row({ title: 'Share from this phone', sub: 'WhatsApp, message and more', toast: 'Opening the share sheet', end: ico('share') })]) +
          card('<div style="display:grid;justify-items:center;gap:var(--space-xs);text-align:center"><span style="display:grid;place-items:center;width:128px;height:128px;border-radius:var(--radius-input);background:var(--color-paper-2)">' + ico('qr').replace('class="ico"', 'class="ico" style="width:96px;height:96px;stroke-width:1"') + '</span><b>QR code for ' + esc(f.place) + '</b>' + note(brk(link + (f.place === 'Website' ? '' : '?src=' + slug(f.place)))) + M.btns([M.btn('Change place', { sheet: 'mng_place' }), M.btn('Download', { icon: 'download', act: 'mng_say', arg: 'QR code saved to your phone' })]) + '</div>');
      }
      return h;
    },
    footer: function (c) { return c.arg !== '' && forms[+c.arg] ? M.btn(forms[+c.arg].live ? 'Unpublish' : 'Publish', { kind: forms[+c.arg].live ? 'danger' : '', act: 'mng_publish' }) + M.btn('Save form', { kind: 'primary', act: 'mng_say', arg: 'Form saved' }) : ''; },
    fab: function (c) { return c.arg !== '' && forms[+c.arg] ? null : { label: 'New form', sheet: 'mng_newform' }; },
    empty: ['No forms yet', 'Make a form and put it on your website.', 'New form', { sheet: 'mng_newform' }]
  });
  HOOK.fdup = HOOK.fspam = HOOK.fcap = function (k, on, el) { M.toast(el.getAttribute('aria-label') + (on ? ': on' : ': off')); };

  /* ================================================================ custom domain */
  var dm = { host: 'homes.sunrise.example', status: 'Pending verification', cert: 'Pending', checks: 0, txt: true, cname: false, addon: true, display: 'Sunrise Homes' };
  var DT = { 'Pending verification': 'amber', Active: 'green', Failed: 'red', Disabled: '' };
  act('dcheck', function () {
    dm.checks++;
    if (dm.checks > 1) { dm.txt = dm.cname = true; dm.status = 'Active'; dm.cert = 'Issued'; } else dm.txt = true;
    paint(); M.toast(dm.status === 'Active' ? 'Both records found. The domain is active' : 'Not all records are visible yet. Check again later');
  });
  act('denable', function () { dm.status = dm.cname ? 'Active' : 'Pending verification'; paint(); M.toast('Domain turned on'); });
  act('dlock', function () { dm.addon = !dm.addon; paint(); });
  menu('domainmore', function () {
    var items = [{ icon: 'eye', label: dm.addon ? 'Preview without the add-on' : 'Back to the unlocked view', run: function () { dm.addon = !dm.addon; paint(); } }];
    if (dm.addon && dm.host) {
      items.push(dm.status === 'Disabled' ? { icon: 'check', label: 'Turn on again', run: function () { M.acts.mng_denable({ dataset: {} }); } } : { icon: 'x', label: 'Disable', run: function () { ask('Disable this domain?', 'Pages stop opening on this address until you turn it on again.', 'Disable', 'Domain disabled', function () { dm.status = 'Disabled'; }); } });
      items.push({ icon: 'trash', label: 'Remove domain', danger: true, run: function () { ask('Remove ' + dm.host + '?', 'Links on this address stop working. The hostname is held for 90 days.', 'Remove domain', 'Domain removed', function () { dm.held = dm.host; dm.host = ''; }); } });
    }
    return { title: 'Custom domain', items: items };
  });
  sheet('brand', function () { return { title: 'Branding on this address', ok: 'Save branding', body: M.form(M.field('Name shown to buyers', { req: true, value: dm.display, name: 'n' }) + M.field('Accent colour', { req: true, value: accent, name: 'c', help: 'White text on this colour is easy to read.' })), onOk: function (v) { dm.display = v.n; paint(); M.toast('Branding saved'); } }; });
  act('dadd', function () {
    var h = val('mng-host').toLowerCase().replace(/^https?:\/\//, '');
    if (!/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.){2,}[a-z]{2,}$/.test(h)) return M.toast('Enter a sub-domain such as homes.yourcompany.com');
    Object.assign(dm, { host: h, status: 'Pending verification', cert: 'Pending', checks: 0, txt: false, cname: false }); paint(); M.toast('Domain added. Now add the two records');
  });
  M.screen('domain', {
    group: 'Settings', title: 'Custom domain', tab: 'more', ws: ['domain'], sub: 'Forms and buyer pages on your address',
    actions: [{ icon: 'dots', label: 'More domain actions', menu: 'mng_domainmore' }],
    body: function () {
      if (!dm.addon) return M.hero('lock', 'Custom domain is a paid add-on', 'Your forms and buyer pages use your VelBEE address. Add the add-on to use your own.', 'brand', M.btn('See add-ons', { kind: 'primary', block: true, go: 'plan' }) + M.btn('Back to the unlocked view', { kind: 'ghost', block: true, act: 'mng_dlock' }));
      if (!dm.host) return card('<div ' + stack + '><div class="field"><label for="mng-host">Web address</label>' + input('Web address', 'mng-host', S['mng-host'], 'homes.yourcompany.com') + '<span class="help">Use a sub-domain such as homes or sales. Your main website stays as it is.</span></div></div>') + M.btn('Add domain', { kind: 'primary', block: true, act: 'mng_dadd' }) + (dm.held ? note(dm.held + ' is held for 90 days after removal and can only be added again by this workspace.') : '');
      var rec = [['CNAME', 'homes', 'pages.velbee.example', dm.cname], ['TXT', '_velbee.homes', 'velbee-check=sample-7c21', dm.txt]];
      return card('<div ' + stack + '><div>' + M.tag(dm.status, DT[dm.status]) + '</div><b style="overflow-wrap:anywhere">https://' + esc(dm.host) + '</b>' + M.facts([['Certificate', dm.cert + (dm.cert === 'Issued' ? ', expires 13 March 2027' : '')], ['Domains used', '1 of 1']]) + '</div>') +
        M.head('What happens next') + card(M.time([[dm.txt ? 'check' : 'clock', 'Ownership check', dm.txt ? 'The TXT record was found.' : 'Waiting for the TXT record.', dm.txt ? 'green' : 'amber'], [dm.cname ? 'check' : 'clock', 'Point the address to VelBEE', dm.cname ? 'The CNAME record was found.' : 'Waiting for the CNAME record. Providers can take up to 24 hours.', dm.cname ? 'green' : 'amber'], [dm.cert === 'Issued' ? 'check' : 'clock', 'Secure certificate', dm.cert === 'Issued' ? 'Issued and renewed automatically.' : 'Issued once the address points to VelBEE.', dm.cert === 'Issued' ? 'green' : 'amber']])) +
        M.head('Add these at your domain provider') + M.list(rec.map(function (r) { return M.row({ title: r[0] + ' record, name ' + r[1], sub: r[2], tags: M.tag(r[3] ? 'Found' : 'Not found yet', r[3] ? 'green' : 'amber'), act: 'mng_copy', arg: r[0] + ' value', end: ico('copy') }); })) + note('Sample values. Tap a record to copy it.') +
        M.head('Branding') + M.list([M.row({ icon: 'tag', title: dm.display, sub: 'Name buyers see. Accent ' + accent, sheet: 'mng_brand', end: ico('edit') })]) +
        note('Removing a domain holds the name for 90 days so no one else can take it.');
    },
    footer: function () { return !dm.addon || !dm.host ? '' : dm.status === 'Disabled' ? M.btn('Turn on again', { kind: 'primary', act: 'mng_denable' }) : M.btn('Check again', { kind: 'primary', icon: 'refresh', act: 'mng_dcheck' }); },
    empty: ['No domain yet', 'Add a sub-domain to show forms and buyer pages on your own address.', 'Add domain', {}]
  });

  /* ================================================================ plan */
  var PLANS = [['Starter', 1999, 19990, 5, 1, 1], ['Growth', 5999, 59990, 20, 3, 3], ['Scale', 14999, 149990, 75, 10, 10]];
  var FEATURES = [['CRM, lead capture and site visits', 0], ['Shared inbox and team chat', 1], ['Marketing and analytics', 1], ['Expenses, HR and support', 1]];
  var PL = { now: 1, pending: null, credits: 6200, asked: false, domain: true, numbers: 0, state: 'Active' };
  var BANNER = { Trial: ['', 'Free trial. 9 days left. Choose a plan to keep working after it ends.'], Active: null, 'Past due': ['amber', 'The last payment did not go through. You have 7 days of grace before the workspace becomes read-only.'], 'Read-only': ['red', 'This workspace is read-only until the bill is paid. You can see and export, not change.'], Paused: ['amber', 'The subscription is paused. Start it again to carry on.'], Cancelled: ['amber', 'The subscription is cancelled. It works until 31 December 2026.'], Expired: ['red', 'The subscription has ended. Choose a plan to start again. Your data is kept.'] };
  S.bill = 'Monthly';
  sheet('planchange', function (i) {
    i = +i;
    var to = PLANS[i], from = PLANS[PL.now], up = i > PL.now || PL.state === 'Trial' || PL.state === 'Expired', yearly = S.bill !== 'Monthly';
    var base = yearly ? to[2] : to[1], diff = PL.state === 'Trial' || PL.state === 'Expired' ? base : Math.round((base - (yearly ? from[2] : from[1])) * 19 / 31 * 100) / 100;
    var over = used() > to[3];
    return { title: (up ? 'Move to ' : 'Move down to ') + to[0], ok: over ? null : 'Confirm change', body: over ? M.banner(to[0] + ' has room for ' + to[3] + ' people and you have ' + used() + '. Deactivate some first.', 'amber', 'alert') + M.btn('Open team', { block: true, go: 'team' }) : M.facts([['New price', cash(base) + (yearly ? ' yearly' : ' monthly')], ['Unused days', up && PL.state === 'Active' ? 'Already taken off below' : 'None'], ['Due for this', up ? cash(diff) : 'Nothing now'], ['GST 18%', up ? cash(diff * 0.18) : 'Nothing now'], ['Total today', up ? cash(diff * 1.18) : cash(0)], ['Starts', up ? 'Today, 13 December 2026' : '1 January 2027'], ['From 1 January', cash(base * 1.18) + ' with GST']]),
      onOk: function () { if (up) { PL.now = i; PL.pending = null; PL.state = 'Active'; M.toast('You are on ' + to[0] + '. The amount is on a new invoice'); } else { PL.pending = to[0]; M.toast('Change booked for 1 January 2027'); } paint(); } };
  });
  act('unpend', function () { PL.pending = null; paint(); M.toast('Change cancelled'); });
  act('reactivate', function () { PL.state = 'Active'; paint(); M.toast('Subscription is active again'); });
  act('credits', function () { M.show({ title: 'Ask for more credits', ok: 'Send request', body: M.form(M.field('How many', { type: 'select', options: ['2,000 credits', '5,000 credits', '10,000 credits'], value: '5,000 credits', name: 'n' })) + note('VelBEE replies with the price. Nothing is charged until you accept.'), onOk: function () { PL.asked = true; paint(); M.toast('Request sent'); } }); });
  act('cap', function () { PL.credits = PL.credits >= 10000 ? 6200 : 10000; paint(); M.toast(PL.credits >= 10000 ? 'Previewing all credits used' : 'Back to today'); });
  sheet('enterprise', function () { return { title: 'Ask about Enterprise', ok: 'Send request', body: M.form(M.field('What do you need', { type: 'area', req: true, name: 'n' }) + M.field('Phone to call', { type: 'tel', value: '98480 55210', req: true, name: 'p' })), done: 'Request sent. VelBEE will call you' }; });
  sheet('addon', function (k) {
    var monthly = k === 'domain' ? 499 : 799, adding = k === 'domain' ? !PL.domain : k === 'more', part = monthly * 19 / 31;
    return { title: adding ? 'Add this add-on' : 'Remove this add-on', ok: adding ? 'Confirm and add' : 'Remove', danger: !adding, body: adding ? M.facts([['Price', cash(monthly) + ' a month'], ['Rest of December', cash(part)], ['GST 18%', cash(part * 0.18)], ['On next invoice', cash(part * 1.18)], ['Starts', 'Today, 13 December 2026']]) : '<p>It stays until 31 December 2026 and is not billed again.</p>',
      onOk: function () { if (k === 'domain') { PL.domain = adding; dm.addon = adding; } else PL.numbers += adding ? 1 : -1; paint(); M.toast(adding ? 'Add-on added' : 'Add-on removed from 1 January'); } };
  });
  sheet('substate', function () { return { title: 'Preview a status', ok: 'Show', body: M.form(M.field('Status', { type: 'select', options: Object.keys(BANNER), value: PL.state, name: 's', help: 'Prototype only: see how each status looks.' })), onOk: function (v) { PL.state = v.s; paint(); } }; });
  act('cancelsub', function () {
    M.show({ title: 'Cancel subscription?', ok: 'Cancel subscription', cancel: 'Keep it', danger: true, body: '<p>Everything works until 31 December 2026. After that the workspace becomes read-only. Your data is kept.</p>' + M.form(M.field('Why are you leaving', { type: 'select', options: ['Too expensive', 'We do not use it enough', 'Missing something we need', 'Other'], value: 'Other', name: 'why' })), onOk: function () { reauth('cancel the subscription', function () { PL.state = 'Cancelled'; M.toast('Subscription cancelled'); }); } });
  });
  act('toplans', function () { var e = document.getElementById('mng-plans'); if (e) e.scrollIntoView({ behavior: 'smooth' }); M.toast('Plans are below'); });
  M.screen('plan', {
    group: 'Settings', title: 'Plan and usage', tab: 'more', ws: ['plan'],
    sub: function () { return PLANS[PL.now][0] + ' plan, ' + (PL.state === 'Active' ? 'renews 1 January 2027' : PL.state.toLowerCase()); },
    actions: [{ icon: 'rupee', label: 'Invoices and billing', go: 'billing' }],
    body: function () {
      var p = PLANS[PL.now], b = BANNER[PL.state], yearly = S.bill !== 'Monthly';
      var h = (b ? M.banner(b[1], b[0], 'alert') + M.btn(PL.state === 'Cancelled' ? 'Reactivate' : PL.state === 'Paused' ? 'Start again' : PL.state === 'Trial' || PL.state === 'Expired' ? 'Choose a plan' : 'Pay now', PL.state === 'Cancelled' || PL.state === 'Paused' ? { block: true, act: 'mng_reactivate' } : PL.state === 'Trial' || PL.state === 'Expired' ? { block: true, sheet: 'mng_planchange', arg: 1 } : { block: true, go: 'billing' }) : '') +
        (PL.pending ? M.banner('A change to ' + PL.pending + ' starts on 1 January 2027.') + M.btn('Cancel change', { block: true, act: 'mng_unpend' }) : '') +
        card('<div ' + between + '><span class="m-muted">Your plan</span>' + M.tag(PL.state, PL.state === 'Active' ? 'green' : 'amber') + '</div><strong style="display:block;font-size:var(--text-display);margin-top:var(--space-2xs)">' + esc(p[0]) + '</strong><span class="m-muted">' + money(p[1]) + ' a month, before GST</span><div style="margin-top:var(--space-sm)">' + '<button type="button" class="btn btn--block" data-act="mng_toplans" style="color:inherit;width:100%">Change plan</button>' + '</div>', 'brand') +
        M.head('Usage, 1 to 13 December') + card('<div style="display:grid;gap:var(--space-md)">' + meter('People', used(), p[3]) + meter('Workspaces', 2, p[4]) + meter('Phone and WhatsApp numbers', 2, p[5] + PL.numbers) + meter('Custom domains', PL.domain ? 1 : 0, 1) + meter('File storage', 18, 50, ' GB') + meter('Channel partners', 6, 100) + '</div>') + note('You are told at 80% and at 100%. Nothing is switched off without a warning. Storage and partner limits are sample figures.') +
        M.head('AI credits') + card('<div ' + stack + '>' + meter('This month', PL.credits, 10000) + (PL.credits >= 10000 ? M.banner('All AI credits for this month are used. AI features are paused. Everything else keeps working.', 'amber', 'alert') : '') + note('Growth gives 10,000 credits a month. They reset on the 1st. Sample figure.') + (PL.asked ? '<div>' + M.tag('More credits requested', 'amber') + '</div>' : M.btn('Ask for more credits', { icon: 'plus', block: true, act: 'mng_credits' })) + M.btn(PL.credits >= 10000 ? 'Leave the used-up preview' : 'Preview when used up', { kind: 'ghost', block: true, act: 'mng_cap' }) + '</div>') +
        '<div id="mng-plans">' + M.head('Plans') + '</div>' + seg('bill', [['Monthly', 'Monthly'], ['Yearly', 'Yearly, 2 months free']]);
      h += PLANS.map(function (x, i) {
        var mine = i === PL.now;
        return card('<div ' + stack + '><div ' + between + '><b style="font-size:var(--text-lg)">' + x[0] + '</b>' + (mine ? M.tag('Your plan', 'green') : '') + '</div><div><strong style="font-size:var(--text-xl)">' + money(yearly ? x[2] : x[1]) + '</strong> <span class="m-muted">' + (yearly ? 'a year' : 'a month') + '</span></div>' + note(x[3] + ' people, ' + plural(x[4], 'workspace') + ', ' + plural(x[5], 'channel number')) +
          FEATURES.map(function (f) { var has = i >= f[1]; return '<div style="display:flex;gap:var(--space-xs);align-items:center"' + (has ? '' : ' class="m-muted"') + '>' + ico(has ? 'check' : 'minus') + '<span>' + f[0] + (has ? '' : ', not included') + '</span></div>'; }).join('') +
          (mine ? '' : PL.pending === x[0] ? '<div>' + M.tag('Change booked', 'amber') + '</div>' : M.btn((i > PL.now ? 'Move up to ' : 'Move down to ') + x[0], { kind: i === PL.now + 1 ? 'primary' : '', block: true, sheet: 'mng_planchange', arg: i })) + '</div>');
      }).join('');
      h += note('GST at 18% is added. Enterprise is set up by VelBEE for larger companies.') + M.btn('Ask about Enterprise', { block: true, sheet: 'mng_enterprise' }) +
        group('Add-ons', [M.row({ icon: 'globe', tone: 'brand', title: 'Custom domain', sub: '₹499 a month, sample price', tags: M.tag(PL.domain ? 'Added' : 'Not added', PL.domain ? 'green' : ''), sheet: 'mng_addon', arg: 'domain', end: PL.domain ? 'Remove' : 'Add' }), M.row({ icon: 'phone', tone: 'brand', title: 'Extra numbers', sub: '₹799 a month each, sample price. ' + PL.numbers + ' added', sheet: 'mng_addon', arg: 'more', end: 'Add one' })].concat(PL.numbers ? [M.row({ icon: 'minus', title: 'Remove one extra number', sheet: 'mng_addon', arg: 'less' })] : [])) +
        group('Your subscription', [M.row({ icon: 'eye', title: 'Preview a status', sub: PL.state, sheet: 'mng_substate', end: ico('chevron-right') }), M.row({ icon: 'file', title: 'See invoices', go: 'billing' })]) +
        (PL.state === 'Cancelled' ? M.btn('Reactivate', { block: true, act: 'mng_reactivate' }) : M.btn('Cancel subscription', { kind: 'danger', block: true, act: 'mng_cancelsub' }));
      return h;
    },
    empty: ['No plan yet', 'Choose a plan to see your limits and usage.', 'Open billing', { go: 'billing' }]
  });

  /* ================================================================ billing */
  var BILL = { name: 'Sunrise Group', addr: 'Plot 12, Road 4, Gachibowli, Hyderabad 500032', state: 'Telangana', gst: '36ABCDE1234F1Z5', mail: 'accounts@sunrise.example' };
  var CODES = { Telangana: '36', Karnataka: '29', Maharashtra: '27', 'Tamil Nadu': '33', Delhi: '07' };
  var INV = [['VB-2026-000412', '2 Dec 2026', 'Growth, December', 5999], ['VB-2026-000371', '2 Nov 2026', 'Growth, November', 5999], ['VB-2026-000329', '2 Oct 2026', 'Growth, October', 5999]];
  var checking = false;
  function late() { return PL.state === 'Past due' || PL.state === 'Read-only'; }
  function invoice(kind, n, date, what, amount) {
    var tax = amount * 0.18;
    return M.facts([['Number', n], ['Date', date], ['Supplier', 'VelBEE, supplier name set by VelBEE (sample)'], ['Supplier address', 'Sample address, Hyderabad 500081'], ['Supplier GSTIN', '36AAAAA0000A1Z5 (sample)'], ['SAC', '998314 (sample)'], ['Billed to', BILL.name], ['Address', BILL.addr], ['GSTIN', BILL.gst || 'Not given'], ['Place of supply', BILL.state + ' (' + CODES[BILL.state] + ')'], ['For', what], [kind === 'Credit note' ? 'Value returned' : 'Value', cash(amount)]]
      .concat(BILL.state === 'Telangana' ? [['CGST 9%', cash(tax / 2)], ['SGST 9%', cash(tax / 2)]] : [['IGST 18%', cash(tax)]]).concat([['Total', cash(amount + tax)]])) +
      M.btns([M.btn('Download', { icon: 'download', act: 'mng_say', arg: n + '.pdf downloaded' }), M.btn('Print', { icon: 'file', act: 'mng_say', arg: 'Choose a printer on your phone' })]);
  }
  sheet('invoice', function (i) { var x = INV[i]; return { title: 'Tax invoice', body: invoice('Tax invoice', x[0], x[1], x[2], x[3]) }; });
  sheet('creditnote', function () { return { title: 'Credit note', body: invoice('Credit note', 'VB-CN-2026-000018', '5 Nov 2026', 'Custom domain, 12 days not used', 200) }; });
  sheet('billing', function () {
    return { title: 'Billing details', ok: 'Save details', body: M.form(M.field('Name on invoices', { req: true, value: BILL.name, name: 'name' }) + M.field('Billing address', { type: 'area', req: true, value: BILL.addr, name: 'addr' }) + M.field('State', { type: 'select', options: Object.keys(CODES), value: BILL.state, name: 'state', help: 'Telangana invoices show CGST and SGST, others IGST.' }) + M.field('GSTIN, optional', { value: BILL.gst, name: 'gst', help: 'Only to claim input tax credit. You can pay without it.' }) + M.field('Send invoices to', { type: 'email', req: true, value: BILL.mail, name: 'mail' })),
      onOk: function (v) {
        v.gst = v.gst.trim().toUpperCase();
        if (v.gst && !/^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(v.gst)) return M.toast('A GSTIN has 15 characters, such as 36AAAAA0000A1Z5');
        if (v.gst && v.gst.slice(0, 2) !== CODES[v.state]) return M.toast(v.state + ' GSTINs start with ' + CODES[v.state] + '. Check it and save again');
        if (!/^\S+@\S+\.\S+$/.test(v.mail)) return M.toast('Enter an email such as accounts@company.com');
        Object.assign(BILL, v); paint(); M.toast('Billing details saved');
      } };
  });
  sheet('pay', function () {
    return { title: 'Pay with PayU', ok: 'Open PayU', body: M.facts([['Invoice', INV[0][0]], ['Total', cash(INV[0][3] * 1.18)]]) + (BILL.gst ? '' : M.banner('No GSTIN is saved, so this invoice cannot be used for input tax credit. You can still pay.', 'amber')) + note('PayU opens over this page. Card, UPI and net banking details are typed there, never into VelBEE.'), onOk: function () { open('payu'); } };
  });
  sheet('payu', function () {
    return { title: 'PayU', ok: 'Finish on PayU', body: M.banner('This stands in for PayU’s own secure window. No payment is made in the prototype.') + M.form(M.field('Choose what happens', { type: 'select', options: ['Success', 'Failed', 'Still checking'], value: 'Success', name: 'r' })),
      onOk: function (v) {
        if (v.r === 'Success') { PL.state = 'Active'; checking = false; paint(); M.show({ title: 'Paid', body: M.banner('Payment confirmed by PayU. The invoice is marked paid.', 'green', 'check') }); }
        else if (v.r === 'Failed') M.show({ title: 'Payment did not go through', ok: 'Try again', body: M.banner('Nothing was taken. Try again or use another method.', 'red', 'alert'), onOk: function () { open('payu'); } });
        else { checking = true; paint(); M.show({ title: 'Checking your payment', body: note('You can close this. The invoice changes once PayU confirms it.') }); }
      } };
  });
  act('unpaid', function () { PL.state = 'Past due'; paint(); M.toast('Showing an unpaid invoice'); });
  act('recheck', function () { checking = false; PL.state = 'Active'; paint(); M.toast('PayU confirmed the payment'); });
  M.screen('billing', {
    group: 'Settings', title: 'Billing', tab: 'more', ws: ['billing'], sub: 'Payments and invoices, sample data',
    actions: [{ icon: 'report', label: 'Plan and usage', go: 'plan' }],
    body: function () {
      var over = late(), x = INV[0];
      var h = over ? M.banner('A payment is overdue. A reminder was emailed to ' + BILL.mail + ' today.', 'red', 'alert') +
        card('<div ' + stack + '><div ' + between + '><b>' + x[0] + '</b>' + M.tag('Overdue', 'red') + '</div><strong style="font-size:var(--text-display)">' + cash(x[3] * 1.18) + '</strong>' + M.facts([['Due by', PL.state === 'Read-only' ? '5 December 2026, overdue' : '9 December 2026, overdue'], ['Read-only', PL.state === 'Read-only' ? 'Since 12 December 2026' : 'After 16 December 2026 (7 days of grace)']]) + (checking ? M.banner('Checking your payment. The invoice changes only after PayU confirms it.') + M.btn('Check again', { icon: 'refresh', block: true, act: 'mng_recheck' }) : '') + note('You pay on PayU’s secure page. VelBEE does not store card details.') + '</div>')
        : card('<div ' + between + '><span class="m-muted">Nothing to pay</span>' + M.tag('Paid up', 'green') + '</div><strong style="display:block;font-size:var(--text-display);margin-top:var(--space-2xs)">₹0</strong><span class="m-muted">All invoices are paid. The next one is on 1 January 2027.</span>', 'brand') + M.btn('Preview an unpaid invoice', { kind: 'ghost', block: true, act: 'mng_unpaid' });
      h += M.list([M.row({ icon: 'edit', title: 'Billing details', sub: BILL.name + ', ' + BILL.state + (BILL.gst ? ', GSTIN added' : ''), sheet: 'mng_billing', end: ico('chevron-right') })]) +
        group('Invoices', INV.map(function (v, i) { var owed = over && !i; return M.row({ icon: 'file', title: v[2], sub: v[0] + ', ' + v[1], end: end(cash(v[3] * 1.18), M.tag(owed ? 'Due' : 'Paid', owed ? 'amber' : 'green')), sheet: 'mng_invoice', arg: i }); })) +
        group('Credit notes', [M.row({ icon: 'file', title: 'VB-CN-2026-000018', sub: '5 Nov 2026, against VB-2026-000371', end: end(cash(236)), sheet: 'mng_creditnote' })]) +
        group('Payments and refunds', [['Payment with no matching invoice', '4 Dec 2026', 500, 'Not applied yet', 'amber'], ['Payment for VB-2026-000412', '2 Dec 2026', 7078.82, over ? 'Failed' : 'Received', over ? 'red' : 'green'], ['Refund for VB-CN-2026-000018', '6 Nov 2026', 236, 'Refunded', 'blue'], ['Payment for VB-2026-000371', '2 Nov 2026', 7078.82, 'Received', 'green']].map(function (y) { return M.row({ title: y[0], sub: y[1], tags: M.tag(y[3], y[4]), end: end(cash(y[2])) }); })) +
        note('Money not applied is set against your next invoice by VelBEE.');
      return h;
    },
    footer: function () { return late() ? M.btn('Pay now', { kind: 'primary', icon: 'rupee', sheet: 'mng_pay' }) : ''; },
    empty: ['No invoices yet', 'Your invoices show here after the first payment.', 'See the plan', { go: 'plan' }]
  });

  /* ================================================================ notification defaults */
  var NCATS = [['lead', 'A lead is assigned to me'], ['follow', 'A follow-up is due or overdue'], ['visit', 'A site visit is coming up'], ['reply', 'A buyer replies'], ['missed', 'A call is missed'], ['book', 'A booking or unit hold changes'], ['mention', 'Someone mentions me'], ['quiet', 'A lead source goes quiet'], ['system', 'Billing, security and account']];
  NCATS.forEach(function (c) { ON['n:' + c[0] + ':email'] = /lead|follow|book|quiet|system/.test(c[0]); ON['n:' + c[0] + ':web'] = /lead|reply|missed|mention|quiet/.test(c[0]); });
  ON.quiet = true; ON.digest = true;
  var NT = { from: '9:00 pm', to: '8:00 am', at: '9:00 am' };
  sheet('ncat', function (k) {
    var c = NCATS.filter(function (x) { return x[0] === k; })[0];
    return { title: c[1], ok: 'Done', cancel: false, onOk: paint, body: M.list([M.row({ title: 'In app', end: M.tag('Always on', 'green') }), tog('n:' + k + ':email', 'Email'), tog('n:' + k + ':web', 'Web push'), M.row({ title: 'Mobile push', sub: 'It arrives with the mobile app.', end: M.tag('Not on yet') })]) + (k === 'quiet' ? note('Set the number of days on each connector.') + M.btn('Open connectors', { block: true, go: 'connectors' }) : '') };
  });
  sheet('ntimes', function () { return { title: 'Times', ok: 'Save', body: M.form(M.field('Quiet from', { type: 'select', options: ['8:00 pm', '9:00 pm', '10:00 pm'], value: NT.from, name: 'from' }) + M.field('Quiet until', { type: 'select', options: ['7:00 am', '8:00 am', '9:00 am'], value: NT.to, name: 'to' }) + M.field('Send the daily summary at', { type: 'select', options: ['8:00 am', '9:00 am', '6:00 pm'], value: NT.at, name: 'at' })), onOk: function (v) { Object.assign(NT, v); paint(); M.toast('Saved') ; } }; });
  M.screen('notify', {
    group: 'Settings', title: 'Notifications', name: 'Notification defaults', tab: 'more', ws: ['notify'], sub: 'What new people are told about',
    actions: [{ icon: 'user', label: 'My notification choices', go: 'profile' }],
    body: function () {
      return M.banner('These are the starting choices for new people. Each person changes their own under My profile. In-app alerts are always on.') +
        group('Tell me when', NCATS.map(function (c) { var on = ['In app'].concat(ON['n:' + c[0] + ':email'] ? ['Email'] : [], ON['n:' + c[0] + ':web'] ? ['Web push'] : []); return M.row({ title: c[1], sub: on.join(', '), sheet: 'mng_ncat', arg: c[0], end: ico('chevron-right') }); })) + note('Mobile push is not switched on yet. It arrives with the mobile app.') +
        group('Quiet hours', [tog('quiet', 'Hold email and push alerts at night', 'They arrive together when quiet hours end.')].concat(ON.quiet ? [M.row({ icon: 'clock', title: NT.from + ' to ' + NT.to, sheet: 'mng_ntimes', end: ico('edit') })] : [])) +
        group('Daily summary', [tog('digest', 'New people get a daily summary by email', 'New leads, visits, bookings and overdue follow-ups.')].concat(ON.digest ? [M.row({ icon: 'clock', title: 'Sent at ' + NT.at, sheet: 'mng_ntimes', end: ico('edit') })] : []));
    },
    footer: function () { return M.btn('Save changes', { kind: 'primary', act: 'mng_say', arg: 'Notification defaults saved' }); },
    empty: ['No choices yet', 'Notification choices for new people show here.', 'Open my profile', { go: 'profile' }]
  });

  /* ================================================================ privacy */
  S.priv = 'rules';
  ON.dnd = true; ON.pconsent = true;
  var PV = { keep: '2 years', rec: '1 year', link: 'https://sunrise.velbee.example/privacy' };
  var consent = [['Priya Sharma', 'WhatsApp', '13 Dec 2026, 9:41 am', '99acres enquiry form', 'Agreed'], ['Priya Sharma', 'Call', '13 Dec 2026, 9:41 am', '99acres enquiry form', 'Agreed'], ['Meera Rao', 'WhatsApp', '2 Dec 2026, 4:15 pm', 'Skyline enquiry form', 'Agreed'], ['Rahul Verma', 'Call', '28 Nov 2026, 11:02 am', 'Said yes on a call, noted by Sneha N.', 'Agreed'], ['Kiran Tiwari', 'SMS', '19 Nov 2026, 6:30 pm', 'Replied STOP', 'Opted out']];
  var reqs = [
    { who: 'Amit Mehta', type: 'copy', got: '11 Dec 2026', due: '10 Jan 2027', status: 'Verify identity' },
    { who: 'Suresh K.', type: 'delete', got: '9 Dec 2026', due: '8 Jan 2027', status: 'In progress' },
    { who: 'Meera Rao', type: 'delete', got: '5 Dec 2026', due: '4 Jan 2027', status: 'In progress', hold: true },
    { who: 'Kiran Tiwari', type: 'delete', got: '19 Nov 2026', status: 'Done', by: '21 Nov 2026 by Ravi Kumar' }
  ];
  var bin = [['Lead: Sana Joshi', 'Deleted by Imran S. on 8 December', 25], ['Contact: Vikram Nair', 'Deleted by Sneha N. on 30 November', 17], ['File: old-price-list.pdf', 'Deleted by Ravi Kumar on 18 November', 5]];
  var terms = [['Terms version 3, privacy notice version 3', '2 June 2026, 10:14 am'], ['Terms version 2, privacy notice version 2', '14 January 2026, 9:02 am']];
  sheet('keep', function () { return { title: 'Keeping data', ok: 'Save', body: M.form(M.field('Keep lost leads for', { type: 'select', options: ['1 year', '2 years', '5 years', 'Until deleted by hand'], value: PV.keep, name: 'keep', help: 'After this, personal details are removed. Counts stay in reports.' }) + M.field('Keep call recordings for', { type: 'select', options: ['90 days', '1 year', '2 years'], value: PV.rec, name: 'rec' }) + M.field('Privacy notice shown on forms', { req: true, value: PV.link, name: 'link' })), onOk: function (v) { if (!/^https:\/\/\S+\.\S+$/.test(v.link)) return M.toast('Start the privacy notice address with https://'); Object.assign(PV, v); paint(); M.toast('Saved'); } }; });
  sheet('consent', function (i) { var c = consent[i]; return { title: c[0], body: '<div>' + M.tag(c[4], c[4] === 'Agreed' ? 'green' : 'red') + '</div>' + M.facts([['Channel', c[1]], ['Consent on', c[2]], ['Where from', c[3]]]) }; });
  act('exportc', function () { reauth('export consent records', function () { M.toast('The export is ready'); }); });
  sheet('verify', function (i) { var r = reqs[i]; return { title: 'Verify ' + r.who, ok: 'Mark as verified', body: '<p>Check that the person asking is the person on record.</p>' + M.form(M.field('How did you check', { type: 'select', options: ['Code sent to their email on record', 'Called the number on record', 'Seen in person'], req: true, name: 'how' })), onOk: function () { r.status = 'In progress'; paint(); M.toast('Identity verified'); } }; });
  act('prepare', function (i) { reqs[i].status = 'Export ready'; paint(); M.toast('The export is ready'); });
  act('rsent', function (i) { reqs[i].status = 'Done'; reqs[i].by = '13 Dec 2026 by Ravi Kumar'; paint(); M.toast('Request closed'); });
  act('erase', function (i) { var r = reqs[i]; ask('Delete ' + r.who + '’s data?', 'Their lead, messages, calls and files are removed. This cannot be undone. Counts stay in reports.', 'Delete data', '', function () { reauth('delete a buyer’s data', function () { r.status = 'Done'; r.by = '13 Dec 2026 by Ravi Kumar'; M.toast('Data deleted'); }); }); });
  sheet('reject', function (i) { var r = reqs[i]; return { title: 'Reject this request', ok: 'Reject request', danger: true, body: M.form(M.field('Why', { type: 'area', req: true, name: 'why', help: 'The person is told this reason.' })), onOk: function (v) { r.status = 'Rejected'; r.by = '13 Dec 2026: ' + v.why; paint(); M.toast('Request rejected'); } }; });
  sheet('newreq', function () { return { title: 'New data request', ok: 'Open request', body: M.form(M.field('Buyer name', { req: true, name: 'who' }) + M.field('Phone or email', { req: true, name: 'contact' }) + M.field('What they ask for', { type: 'select', options: ['A copy of their data', 'Delete their data'], value: 'A copy of their data', name: 'type' }) + M.field('Details', { type: 'area', name: 'd' })), onOk: function (v) { reqs.unshift({ who: v.who, type: /copy/.test(v.type) ? 'copy' : 'delete', got: '13 Dec 2026', due: '12 Jan 2027', status: 'Verify identity' }); S.priv = 'requests'; paint(); M.toast('Request opened. Verify who they are first'); } }; });
  act('binrestore', function (i) { var x = bin.splice(+i, 1)[0]; paint(); M.toast(x[0] + ' restored'); });
  sheet('terms', function () { return { title: 'Our terms have changed', ok: 'Continue', cancel: 'Close preview', body: '<p>Version 4 applies from 13 December 2026. Read it and accept it to carry on.</p>' + M.btns([M.btn('Read the terms', { icon: 'file', act: 'mng_say', arg: 'The full text is written by VelBEE and opens on the public website' }), M.btn('Read the privacy notice', { icon: 'file', act: 'mng_say', arg: 'The full text is written by VelBEE and opens on the public website' })]) + M.form(M.field('Your answer', { type: 'select', options: ['I accept the new terms and privacy notice'], req: true, name: 'ok', placeholder: 'Tap to accept' })), onOk: function () { terms.unshift(['Terms version 4, privacy notice version 4', '13 December 2026, just now']); paint(); M.toast('Accepted. Thank you'); } }; });
  M.screen('privacy', {
    group: 'Settings', title: 'Privacy and consent', name: 'Privacy', tab: 'more', ws: ['privacy'],
    actions: [{ icon: 'phone', label: 'AI call consent and rules', go: 'calls' }],
    body: function () {
      var h = seg('priv', [['rules', 'Rules'], ['consent', 'Consent'], ['requests', 'Requests'], ['bin', 'Deleted']]);
      if (S.priv === 'rules') {
        h += group('Before contacting a buyer', [tog('dnd', 'Check the DND registry before calls and SMS'), tog('pconsent', 'Block marketing messages without consent'), M.row({ title: 'Stop at once when a buyer says stop', sub: 'Cannot be switched off.', end: M.tag('Always on', 'green') })]) + note('Replies to a buyer’s own enquiry are always allowed.') +
          group('Keeping data', [M.row({ title: 'Lost leads', end: esc(PV.keep), sheet: 'mng_keep' }), M.row({ title: 'Call recordings', end: esc(PV.rec), sheet: 'mng_keep' }), M.row({ title: 'Privacy notice on forms', sub: brk(PV.link), act: 'mng_copy', arg: 'Address', end: ico('copy') })]) +
          group('Terms your company accepted', terms.map(function (t) { return M.row({ icon: 'file', title: t[0], sub: t[1] }); })) + M.btn('Preview the new-terms pop-up', { icon: 'eye', block: true, sheet: 'mng_terms' });
      } else if (S.priv === 'consent') {
        h += M.search('Search a buyer or channel') + M.list(consent.map(function (c, i) { return M.row({ av: c[0], title: c[0], sub: c[1] + ', ' + c[2].split(',')[0] + '. ' + c[3], end: M.tag(c[4], c[4] === 'Agreed' ? 'green' : 'red'), sheet: 'mng_consent', arg: i }); })) + M.btn('Export records', { icon: 'download', block: true, act: 'mng_exportc' });
      } else if (S.priv === 'requests') {
        h += reqs.map(function (r, i) {
          var closed = r.status === 'Done' || r.status === 'Rejected';
          var b = [];
          if (r.status === 'Verify identity') b.push(M.btn('Verify identity', { icon: 'shield', sheet: 'mng_verify', arg: i }));
          else if (r.status === 'In progress' && r.type === 'copy') b.push(M.btn('Prepare export', { icon: 'file', act: 'mng_prepare', arg: i }));
          else if (r.status === 'In progress' && !r.hold) b.push(M.btn('Delete data', { kind: 'danger', icon: 'trash', act: 'mng_erase', arg: i }));
          else if (r.status === 'Export ready') b.push(M.btn('Download', { icon: 'download', act: 'mng_say', arg: 'Data copy downloaded' }), M.btn('Mark as sent', { icon: 'check', act: 'mng_rsent', arg: i }));
          if (!closed) b.push(M.btn('Reject', { kind: 'ghost', sheet: 'mng_reject', arg: i }));
          return card('<div ' + stack + '><b>' + esc(r.who + (r.type === 'copy' ? ' asked for a copy of their data' : ' asked to be deleted')) + '</b>' + note('Received ' + r.got + (closed ? ', ' + r.status.toLowerCase() + ' ' + (r.by || '') : ', due by ' + r.due)) + '<div>' + M.tag(r.status, r.status === 'Done' ? 'green' : r.status === 'Rejected' ? 'red' : 'amber') + (r.hold && !closed ? ' ' + M.tag('Legal hold, cannot delete', 'red') : '') + '</div>' + (b.length ? M.btns(b) : '') + '</div>');
        }).join('') + note('Requests also arrive from the public privacy request page.');
      } else {
        h += bin.length ? M.list(bin.map(function (b, i) { return M.row({ icon: 'trash', title: b[0], sub: b[1] + '. ' + b[2] + ' days left', act: 'mng_binrestore', arg: i, end: 'Restore' }); })) + note('After 30 days they are removed for good.') : none('trash', 'Nothing here', 'Deleted items stay here for 30 days.');
      }
      return h;
    },
    fab: function () { return S.priv === 'requests' ? { label: 'New request', sheet: 'mng_newreq' } : null; },
    mount: keepChips,
    empty: ['No records yet', 'Consent and data requests show here.', 'New request', { sheet: 'mng_newreq' }]
  });

  /* ================================================================ audit log */
  var AUD = [
    ['10:42 am', 'Today', 0, 'Ravi Kumar', 'Unit held', 'amber', 'Unit changes', 'A-1401, Skyline Towers'], ['10:22 am', 'Today', 0, 'Ravi Kumar', 'Note added', '', 'Other', 'Lead Priya Sharma'],
    ['9:42 am', 'Today', 0, 'VelBEE automation', 'Message sent', 'blue', 'Other', 'Price list to Priya Sharma'], ['9:05 am', 'Today', 0, 'Ravi Kumar', 'Signed in', 'green', 'Sign-ins', 'Workspace'],
    ['6:18 pm', 'Yesterday', 1, 'Imran S.', 'Export', 'violet', 'Exports', 'Leads, 214 rows, Green Meadows'], ['4:40 pm', 'Yesterday', 1, 'Imran S.', 'Price changed', 'orange', 'Unit changes', 'Green Meadows, 3 BHK base price'],
    ['2:11 pm', 'Yesterday', 1, 'Sneha N.', 'Lead reassigned', '', 'Other', 'Rahul Verma, from Sanjay Rao to Sneha N.'], ['11:30 am', '11 December', 2, 'Ravi Kumar', 'Role changed', 'teal', 'Settings changes', 'Imran S., Agent to Team leader'],
    ['9:58 am', '11 December', 2, 'Priya M.', 'Sign-in failed', 'red', 'Sign-ins', 'Wrong password, 2 tries'], ['5:02 pm', '21 November', 22, 'Ravi Kumar', 'Lead deleted', 'red', 'Deletes', 'Kiran Tiwari, on the buyer’s request'],
    ['3:15 pm', '18 November', 25, 'Ravi Kumar', 'File deleted', 'red', 'Deletes', 'old-price-list.pdf'], ['12:05 pm', '14 October', 60, 'Imran S.', 'Export', 'violet', 'Exports', 'Visits, 86 rows'],
    ['9:30 am', '3 September', 101, 'Ravi Kumar', 'Setting changed', 'teal', 'Settings changes', 'Working hours'], ['10:14 am', '2 June', 195, 'Ravi Kumar', 'Terms accepted', '', 'Settings changes', 'Terms version 3']
  ];
  var AF = { who: 'Everyone', what: 'All actions', when: 'Last 7 days' }, older = false;
  function device(r) { return r[3] === 'VelBEE automation' ? 'Rule: reply to portal leads' : r[3] === 'Imran S.' ? 'Safari on iPhone, Hyderabad' : 'Chrome on Windows, Hyderabad'; }
  sheet('afilter', function () { return { title: 'Filter the log', ok: 'Show entries', body: M.form(M.field('Person', { type: 'select', options: ['Everyone', 'Ravi Kumar', 'Imran S.', 'Sneha N.', 'Priya M.', 'VelBEE automation'], value: AF.who, name: 'who' }) + M.field('Action', { type: 'select', options: ['All actions', 'Sign-ins', 'Exports', 'Deletes', 'Settings changes', 'Unit changes'], value: AF.what, name: 'what' }) + M.field('Period', { type: 'select', options: ['Last 7 days', 'Last 30 days', 'This year'], value: AF.when, name: 'when' })), onOk: function (v) { AF = v; older = false; paint(); } }; });
  sheet('entry', function (i) { var r = AUD[i]; return { title: r[4], body: '<div>' + M.tag(r[4], r[5]) + '</div>' + M.facts([['Person', r[3]], ['When', r[1] + ', ' + r[0]], ['On what', r[7]], ['From where', device(r)]]) + note('Entries cannot be edited or deleted by anyone in the workspace.') }; });
  act('aexport', function () { reauth('export the audit log', function () { M.toast('The export is ready'); }); });
  act('aclear', function () { AF = { who: 'Everyone', what: 'All actions', when: 'This year' }; paint(); });
  act('older', function () { older = true; paint(); });
  M.screen('audit', {
    group: 'Settings', title: 'Audit log', tab: 'more', ws: ['audit'], sub: function () { return AF.who + ', ' + AF.when.toLowerCase(); },
    actions: [{ icon: 'filter', label: 'Filter the log', sheet: 'mng_afilter' }, { icon: 'download', label: 'Export the log', act: 'mng_aexport' }],
    body: function () {
      var max = AF.when === 'Last 7 days' ? 7 : AF.when === 'Last 30 days' ? 30 : 366;
      var list = AUD.map(function (r, i) { return [r, i]; }).filter(function (x) { var r = x[0]; return r[2] <= max && (AF.who === 'Everyone' || r[3] === AF.who) && (AF.what === 'All actions' || r[6] === AF.what); });
      var shown = older ? list : list.slice(0, 8);
      var h = M.search('Search entries') + (AF.what !== 'All actions' ? '<div>' + M.tag(AF.what, 'blue') + '</div>' : ''), day = '', rows = [];
      function flush() { if (rows.length) h += group(day, rows); rows = []; }
      shown.forEach(function (x) { var r = x[0]; if (r[1] !== day) { flush(); day = r[1]; } rows.push(M.row({ av: r[3], title: r[4], sub: dot(r[3]) + ' ' + r[7], end: esc(r[0]), sheet: 'mng_entry', arg: x[1] })); });
      flush();
      if (!list.length) h += none('search', 'Nothing matches', 'Try other filters.', M.btn('Clear filters', { act: 'mng_aclear' }));
      return h + (shown.length < list.length ? M.btn('Show older entries', { block: true, act: 'mng_older' }) : '') + note('Showing ' + shown.length + ' of ' + list.length + ' entries. Entries cannot be edited or deleted by anyone in the workspace. Kept for 1 year.');
    },
    empty: ['No entries yet', 'Sign-ins, exports and changes show here.', 'Open settings', { go: 'setup' }]
  });

  /* ================================================================ fields and labels */
  var FT = ['Short text', 'Long text', 'Number', 'Money', 'Date', 'Yes or no', 'Choice from a list', 'More than one choice', 'Phone number', 'Email', 'Web link'];
  function fd(name, type, o) { return Object.assign({ name: name, type: type, built: false, required: false, list: false, filter: false, choices: '', who: 'Everyone', hint: '' }, o || {}); }
  var fields = [fd('Buyer name', 'Short text', { built: true, required: true, list: true }), fd('Phone', 'Phone number', { built: true, required: true, list: true }), fd('Budget', 'Money range', { built: true, list: true, filter: true }), fd('Project', 'Choice from projects', { built: true, required: true, list: true, filter: true }), fd('Source', 'Choice from providers', { built: true, required: true, list: true, filter: true }), fd('Facing', 'Choice from a list', { choices: 'East, West, North, South', filter: true }), fd('Loan needed', 'Yes or no', { list: true, filter: true }), fd('Move-in by', 'Date')];
  var lost = [['Budget', 31], ['Location does not suit', 18], ['Bought elsewhere', 24], ['Loan not approved', 7], ['Plan postponed', 9], ['Not reachable', 15]];
  S.fld = 'fields';
  var yn = function (n, l, v) { return M.field(l, { type: 'select', options: ['Yes', 'No'], value: v ? 'Yes' : 'No', name: n }); };
  sheet('field', function (i) {
    var fresh = i == null || i === '', x = fresh ? fd('', 'Short text') : fields[i];
    return { title: fresh ? 'Add a lead field' : x.name, ok: x.built ? null : 'Save field', body: x.built ? M.facts([['Type', x.type], ['Required', x.required ? 'Yes' : 'No'], ['In list', x.list ? 'Yes' : 'No'], ['In filters', x.filter ? 'Yes' : 'No']]) + note('Built in. It cannot be changed or removed.') :
        M.form(M.field('Field name', { req: true, value: x.name, placeholder: 'For example: Parking needed', name: 'name' }) + (fresh ? M.field('Type', { type: 'select', options: FT, value: x.type, name: 'type' }) : '') + M.field('Choices, separated by commas', { value: x.choices, name: 'choices', help: 'Used only by choice types.' }) + M.field('Who can change it', { type: 'select', options: ['Everyone', 'Managers and admin', 'Admin only'], value: x.who, name: 'who' }) + M.field('Hint under the field', { value: x.hint, name: 'hint' }) + yn('required', 'Required when a lead is added', x.required) + yn('list', 'Show in the leads list', x.list) + yn('filter', 'Use in filters and reports', x.filter)) +
        (fresh ? '' : note('The type cannot change once leads have values.') + M.btns([M.btn('Move up', { icon: 'chevron-left', act: 'mng_fmove', arg: i }), M.btn('Delete field', { kind: 'danger', act: 'mng_fdel', arg: i })])),
      onOk: function (v) {
        if (fields.some(function (y) { return y !== x && y.name.toLowerCase() === v.name.toLowerCase(); })) return M.toast('A field has this name. Choose another');
        var type = v.type || x.type;
        if (/choice/i.test(type) && v.choices.split(',').filter(function (s) { return s.trim(); }).length < 2) return M.toast('Give at least two choices, separated by commas');
        ['required', 'list', 'filter'].forEach(function (k) { v[k] = v[k] === 'Yes'; });
        Object.assign(x, v); if (fresh) fields.push(x); paint(); M.toast('Field saved');
      } };
  });
  act('fmove', function (i) { i = +i; if (fields[i - 1].built) return M.toast('It is already first of your fields'); var x = fields[i]; fields[i] = fields[i - 1]; fields[i - 1] = x; M.close(true); paint(); M.toast('Moved up'); });
  act('fdel', function (i) { var x = fields[i]; M.close(true); ask('Delete ' + x.name + '?', 'The field and what was typed in it are removed from every lead. This cannot be undone.', 'Delete field', x.name + ' deleted', function () { fields.splice(fields.indexOf(x), 1); }); });
  sheet('tag', function (i) {
    var fresh = i == null || i === '', t = fresh ? ['', 'Blue', 0, 'Not used yet'] : tags[i];
    return { title: fresh ? 'Add a tag' : t[0], ok: 'Save', body: M.form((fresh ? M.field('Tag name', { req: true, placeholder: 'For example: Corner unit', name: 'n' }) : '') + M.field('Colour', { type: 'select', options: COLOURS, value: t[1], name: 'c' })) + (fresh ? '' : M.facts([['Leads', t[2]], ['Used in', t[3]]]) + M.btn('Remove tag', { kind: 'danger', block: true, act: 'mng_tagdel', arg: i })),
      onOk: function (v) { if (fresh) { if (tags.some(function (x) { return x[0].toLowerCase() === v.n.toLowerCase(); })) return M.toast('That tag exists already'); tags.push([v.n, v.c, 0, 'Not used yet']); } else t[1] = v.c; paint(); M.toast(fresh ? 'Tag added' : 'Colour saved'); } };
  });
  act('tagdel', function (i) { var t = tags[i]; M.close(true); ask('Remove ' + t[0] + '?', 'It is taken off ' + t[2] + ' leads.', 'Remove tag', 'Tag removed', function () { tags.splice(tags.indexOf(t), 1); }); });
  menu('lost', function (i) {
    var n = +i, x = lost[n], items = [];
    if (n > 0) items.push({ icon: 'chevron-left', label: 'Move up', run: function () { lost[n] = lost[n - 1]; lost[n - 1] = x; paint(); } });
    items.push({ icon: 'trash', label: 'Remove reason', danger: true, run: function () { if (lost.length === 1) return M.toast('Keep at least one reason'); lost.splice(n, 1); paint(); M.toast(x[0] + ' removed. Past leads keep it'); } });
    return { title: x[0], items: items };
  });
  sheet('lostadd', function () { return { title: 'Add a reason', ok: 'Add reason', body: M.form(M.field('Reason', { req: true, name: 'r' })), onOk: function (v) { lost.push([v.r, 0]); paint(); M.toast('Reason added'); } }; });
  M.screen('fields', {
    group: 'Settings', title: 'Fields and labels', tab: 'more', ws: ['fields'],
    sub: function () { return fields.length + ' fields, ' + fields.filter(function (x) { return !x.built; }).length + ' added by you'; },
    body: function () {
      var h = seg('fld', [['fields', 'Lead fields'], ['tags', 'Tags'], ['lost', 'Lost reasons']]);
      if (S.fld === 'fields') h += M.list(fields.map(function (x, i) { return M.row({ title: x.name, sub: x.type + [x.required ? ', required' : '', x.list ? ', in list' : '', x.filter ? ', in filters' : ''].join(''), end: x.built ? M.tag('Built in') : ico('chevron-right'), sheet: 'mng_field', arg: i }); }));
      else if (S.fld === 'tags') h += note('Removing a tag takes it off every lead that has it.') + M.list(tags.map(function (t, i) { return M.row({ title: t[0], sub: t[2] + ' leads. ' + t[3], end: ctag(t[1], t[1]), sheet: 'mng_tag', arg: i }); }));
      else h += note('A reason must be picked when a lead is marked Lost. Reports group lost leads by reason.') + M.list(lost.map(function (l, i) { return M.row({ lead: '<span class="m-tile">' + (i + 1) + '</span>', title: l[0], sub: l[1] + ' leads this quarter', menu: 'mng_lost', arg: i, end: ico('dots') }); }));
      return h;
    },
    fab: function () { return S.fld === 'fields' ? { label: 'Add field', sheet: 'mng_field' } : S.fld === 'tags' ? { label: 'Add tag', sheet: 'mng_tag' } : { label: 'Add reason', sheet: 'mng_lostadd' }; },
    empty: ['No fields added yet', 'Add a field to record what your team needs about a lead.', 'Add field', { sheet: 'mng_field' }]
  });

  /* ================================================================ modules */
  var MODS = [['crm', 'CRM core', 'Leads, pipeline, tasks and contacts. Always on', 'locked'], ['capture', 'Lead capture', 'Forms, portals and ads'], ['visits', 'Site visits', 'Booking and reminders'], ['estate', 'Real estate pack', 'Projects, units and bookings'], ['inbox', 'Shared inbox', 'WhatsApp and other chats'], ['marketing', 'Marketing', 'Campaigns and broadcasts'], ['analytics', 'Analytics and reports', 'Sources, team and projects'], ['automation', 'Automations', 'Rules that do routine work'], ['chat', 'Team chat', 'Channels for your team'], ['expenses', 'Expenses', 'Claims and approvals'], ['hr', 'HR', 'Leave and staff records'], ['support', 'Support', 'Buyer support requests'], ['aichat', 'AI chat', 'Answers buyers on connected channels', 'preview'], ['aicalls', 'AI calls', 'Voice agents for follow-up', 'preview'], ['calls', 'Calls', 'Phone lines and call logs'], ['linkedwa', 'Linked WhatsApp', 'Your own phone’s WhatsApp', 'soon'], ['store', 'Store and payments', 'Send payment links in chat'], ['domain', 'Custom domain', 'Your own web address', 'added'], ['webhooks', 'Outgoing webhooks', 'Tell your own systems', 'added'], ['packs', 'Other industry packs', 'Education, automobile and others', 'none']];
  MODS.forEach(function (m) { ON['mod:' + m[0]] = m[0] !== 'hr'; });
  HOOK.mod = function (key, on) { var m = MODS.filter(function (x) { return x[0] === key.split(':')[1]; })[0]; M.toast(m[1] + (on ? ' is on' : ' is off and hidden for everyone')); };
  M.screen('modules', {
    group: 'Settings', title: 'Modules', tab: 'more', ws: ['modules'], sub: 'Turn parts of VelBEE on or off',
    body: function () {
      return M.banner('Turning a module off hides its pages and menu entries for everyone. Nothing is deleted.') + M.search('Search modules') + M.list(MODS.map(function (m) {
        var kind = m[3] || '', on = ON['mod:' + m[0]];
        var t = kind === 'soon' ? M.tag('Coming soon') : kind === 'none' ? M.tag('Unavailable') : kind === 'preview' ? M.tag('Preview', 'blue') : kind === 'added' ? M.tag('Added for you', 'violet') : kind === 'locked' ? M.tag('Always on', 'green') : on ? M.tag('Available', 'green') : M.tag('Off');
        if (kind === 'soon' || kind === 'none' || kind === 'locked') return M.row({ title: m[1], sub: m[2], tags: t });
        return '<div class="m-row"><span class="m-grow"><b>' + esc(m[1]) + '</b><span class="m-sub">' + esc(m[2]) + '</span><span class="m-tags">' + t + (on ? '' : M.link('See what people see', { go: 'moduleoff/' + m[0] })) + '</span></span><label class="switch"><input type="checkbox" role="switch" data-act="mng_tog" data-arg="mod:' + m[0] + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(m[1]) + '"></label></div>';
      }));
    },
    empty: ['No modules', 'Parts of VelBEE your plan has show here.', 'See the plan', { go: 'plan' }]
  });
  M.screen('moduleoff', {
    group: 'Settings', name: 'Module turned off', tab: 'more', ws: ['moduleoff'],
    title: function (c) { var m = MODS.filter(function (x) { return x[0] === c.arg; })[0]; return m ? m[1] : 'Team chat'; }, sub: 'Not in use in your company',
    body: function () {
      return M.hero('lock', 'This is turned off for your company', 'Ask your admin to turn it on. Nothing you saved before is deleted.', 'brand', M.btn('Back to dashboard', { kind: 'primary', block: true, go: 'today' }) + M.btn('Modules', { block: true, go: 'modules' }));
    },
    states: false
  });

  /* ================================================================ outgoing webhooks */
  var EVENTS = ['lead.created', 'lead.updated', 'lead.assigned', 'lead.stage_changed', 'lead.converted', 'lead.lost', 'task.created', 'task.completed', 'appointment.created', 'appointment.updated', 'appointment.completed', 'appointment.cancelled', 'booking.created', 'call.missed', 'call.completed'];
  var ends = [
    { name: 'Accounts system', url: 'https://erp.sunrise.example/velbee', on: true, events: ['lead.created', 'booking.created'], log: [['booking.created', 'Today, 10:05 am', 1, '200', 'OK', '', 'Delivered'], ['lead.created', 'Yesterday, 5:40 pm', 3, '500', 'Internal Server Error', 'Today, 1:00 pm', 'Will retry'], ['lead.created', '11 Dec, 9:12 am', 8, '404', 'Not Found', '', 'Failed']] },
    { name: 'Site office screen', url: 'https://screen.sunrise.example/hooks', on: false, events: ['appointment.created'], log: [] }
  ];
  var curH = 0;
  ON.hookai = true;
  function H() { return ends[curH] || ends[0]; }
  menu('endpoint', function (i) {
    var x = ends[i];
    return { title: x.name, items: [{ icon: 'eye', label: 'Show its delivery log', run: function () { curH = +i; paint(); } }, { icon: 'edit', label: 'Edit endpoint', sheet: 'mng_endpoint', arg: i },
      { icon: x.on ? 'minus' : 'play', label: x.on ? 'Pause' : 'Resume', run: function () { x.on = !x.on; paint(); M.toast(x.name + (x.on ? ' is sending again' : ' is paused')); } },
      { icon: 'trash', label: 'Delete endpoint', danger: true, run: function () { ask('Delete ' + x.name + '?', 'Nothing more is sent to it. Its delivery log is removed.', 'Delete endpoint', 'Endpoint deleted', function () { ends.splice(ends.indexOf(x), 1); curH = 0; }); } }] };
  });
  sheet('endpoint', function (i) {
    var fresh = i == null || i === '', e = fresh ? { name: '', url: '', events: ['lead.created'] } : ends[i];
    return { title: fresh ? 'Add an endpoint' : 'Edit endpoint', ok: 'Save', body: M.form(M.field('Name', { req: true, value: e.name, placeholder: 'Accounts system', name: 'name' }) + M.field('Address', { req: true, value: e.url, placeholder: 'https://your-system.example/velbee', name: 'url' }) + M.field('Tell this address when', { type: 'multi', options: EVENTS, value: e.events.join(', '), req: true, name: 'ev' })),
      onOk: function (v) {
        var m = /^https:\/\/([^\/:?#]+)/.exec(v.url);
        if (!m) return M.toast('Use an address that starts with https://');
        if (/^(localhost|127\.|10\.|192\.168\.)/.test(m[1]) || m[1].indexOf('.') < 0) return M.toast('This points inside a private network. Use a public address');
        Object.assign(e, { name: v.name, url: v.url, events: v.ev.split(', ') });
        if (fresh) { e.on = true; e.log = []; ends.push(e); curH = ends.length - 1; paint(); M.show({ title: 'Signing secret', body: '<p>Copy it now. It is shown only once.</p>' + M.list([M.row({ title: 'whsec_sample_' + (1000 + ends.length) + '_7c21', act: 'mng_copy', arg: 'Signing secret', end: ico('copy') })]) }); }
        else { paint(); M.toast('Endpoint saved'); }
      } };
  });
  act('hooktest', function () { var e = H(); if (!e.on) return M.toast('Resume the endpoint first'); e.log.unshift(['test.ping', 'Just now', 1, 'Not sent', '(prototype)', '', 'Will retry']); paint(); M.toast('Test queued. The prototype sends nothing'); });
  sheet('delivery', function (i) {
    var l = H().log[i], ok = l[6] === 'Delivered', c = l[3];
    var why = c === '500' ? 'Your server received the message and then crashed while handling it. Ask whoever runs it to check its error log at the time shown.' : c === '404' ? 'Your server has nothing at this address. Check the path in the endpoint address.' : 'The message has not reached your server yet. Check that the address is public and switched on.';
    return { title: l[0], ok: ok ? null : 'Retry', body: '<div>' + M.tag(l[6], ok ? 'green' : l[6] === 'Failed' ? 'red' : 'amber') + '</div>' + M.facts([['Sent', l[1]], ['Answer', l[3] + ' ' + l[4]], ['Attempt', l[2]]].concat(l[5] ? [['Next retry', l[5]]] : [])) +
        (ok ? '<b>Message sent</b>' + M.facts([['event', l[0]], ['lead', 'Priya Sharma'], ['project', 'Skyline Towers']]) + note('Each message carries an X-Velbee-Signature header made with your signing secret.') : ON.hookai ? M.ai('Explained by AI from the answer code. Check before acting', why) : M.banner('AI is off. Your server answered ' + c + ' ' + l[4] + '. Check the address and your server’s log.')),
      onOk: function () { l[2]++; l[1] = 'Just now'; l[6] = 'Will retry'; l[5] = 'In 5 minutes'; paint(); M.toast('Queued to send again'); } };
  });
  sheet('hookhelp', function () { return { title: 'Fix a failed connection', body: M.time([['globe', 'Open the address in a browser', 'It should answer, not time out.'], ['lock', 'Check it starts with https', 'The certificate must be valid.'], ['check', 'Answer with a 2xx code', 'Within 10 seconds.'], ['key', 'Check the signature', 'Use the signing secret.'], ['send', 'Send test, then retry', 'Retry the failed deliveries.']]) }; });
  M.screen('webhooks', {
    group: 'Settings', title: 'Outgoing webhooks', name: 'Webhooks', tab: 'more', ws: ['webhooks'], sub: 'Tell your systems when something changes',
    actions: [{ icon: 'help', label: 'Help me fix a failed connection', sheet: 'mng_hookhelp' }],
    body: function () {
      var e = ends.length ? H() : null;
      return (ends.length ? M.list(ends.map(function (x, i) { return M.row({ icon: 'globe', tone: i === curH ? 'brand' : '', title: x.name, sub: brk(x.url), tags: (x.on ? M.tag(RTC) : M.tag('Paused', 'amber')) + '<span class="m-muted">' + plural(x.events.length, 'event') + '</span>', menu: 'mng_endpoint', arg: i, end: ico('dots') }); })) : none('globe', 'No endpoints yet', 'Add the address of your own system.')) +
        (e ? M.head('Delivery log: ' + e.name) + (e.log.length ? M.list(e.log.map(function (l, i) { return M.row({ icon: l[6] === 'Delivered' ? 'check' : l[6] === 'Failed' ? 'alert' : 'clock', tone: l[6] === 'Delivered' ? 'green' : l[6] === 'Failed' ? 'red' : 'amber', title: l[0], sub: l[1] + ', ' + l[3] + ' ' + l[4], tags: M.tag(l[6], l[6] === 'Delivered' ? 'green' : l[6] === 'Failed' ? 'red' : 'amber'), sheet: 'mng_delivery', arg: i, end: ico('chevron-right') }); })) : none('clock', 'Nothing sent yet', 'Send a test to check the address.')) + M.btn('Send test', { icon: 'send', block: true, act: 'mng_hooktest' }) + note('A failed delivery is tried again up to 8 times, waiting longer each time, then marked Failed.') : '') +
        M.list([tog('hookai', 'AI explains errors in plain words', 'With AI off you still see the answer from your server.')]);
    },
    fab: { label: 'Add endpoint', sheet: 'mng_endpoint' },
    empty: ['No endpoints yet', 'Add the address of your own system to hear about changes.', 'Add endpoint', { sheet: 'mng_endpoint' }]
  });

  /* ================================================================ event log */
  var evs = [
    ['99acres', 'Today, 10:14 am', 'Lead created', '', { sender_name: 'Anita Desai', sender_mobile: '9876543210', listing_title: '3 BHK in Gachibowli' }],
    ['Website form', 'Today, 9:12 am', 'Added to a lead', '', { name: 'Priya Sharma', phone: '9848012345' }],
    ['Capture API', 'Today, 8:47 am', 'Rejected', 'Wrong key. It was logged and no lead was made.', { name: 'Unknown', phone: '9000000000' }],
    ['MagicBricks', 'Yesterday, 7:02 pm', 'Unrouted', 'The listing name matches no project.', { contact_name: 'Rohit Gupta', listing_title: '2 BHK near Metro' }],
    ['Webhooks', 'Yesterday, 4:30 pm', 'Rejected', 'Wrong signature. It was logged and no lead was made.', { customer: 'Unknown' }],
    ['Meta lead ads', '11 Dec, 6:15 pm', 'Failed', 'The phone number field was empty.', { full_name: 'Neha Kapoor', phone_number: 'Empty' }],
    ['Website form', '11 Dec, 2:00 pm', 'Blocked as spam', 'Same words sent 12 times in a minute.', { name: 'Win a prize', message: 'Click here' }]
  ];
  var ET = { 'Lead created': ['green', 'check'], 'Added to a lead': ['green', 'check'], Rejected: ['red', 'x'], Unrouted: ['amber', 'alert'], Failed: ['red', 'alert'], 'Blocked as spam': ['', 'shield'] };
  S.src = 'All sources';
  menu('evsrc', function () { return { title: 'Source', items: ['All sources', '99acres', 'Website form', 'Capture API', 'MagicBricks', 'Webhooks', 'Meta lead ads'].map(function (s) { return { icon: s === S.src ? 'check' : 'globe', label: s, run: function () { S.src = s; paint(); } }; }) }; });
  sheet('event', function (i) {
    var e = evs[i], can = /Unrouted|Failed|Blocked/.test(e[2]);
    return { title: e[0] + ', ' + e[1], ok: can ? (e[2] === 'Blocked as spam' ? 'Not spam' : 'Replay') : null, cancel: 'Close', body: '<div>' + M.tag(e[2] + (e[2] === 'Rejected' ? ', 401' : ''), ET[e[2]][0]) + '</div>' + (e[3] ? M.banner(e[3], ET[e[2]][0] === 'red' ? 'red' : 'amber', 'alert') : '') + '<b>Data received</b>' + M.facts(Object.keys(e[4]).map(function (k) { return [k, e[4][k]]; })),
      onOk: function () {
        if (e[2] === 'Unrouted') return M.show({ title: 'Pick the project', ok: 'Replay', body: M.form(M.field('Project', { type: 'select', options: PROJECTS, req: true, name: 'p' })), onOk: function (v) { e[2] = 'Lead created'; e[3] = ''; paint(); M.toast('Lead created for ' + v.p); } });
        if (e[2] === 'Failed') return M.show({ title: 'Add the phone number', ok: 'Replay', body: M.form(M.field('Phone', { type: 'tel', req: true, name: 'p' })), onOk: function (v) { if (v.p.replace(/\D/g, '').length < 10) return M.toast('Enter a 10 digit phone number'); e[2] = 'Lead created'; e[3] = ''; paint(); M.toast('Lead created'); } });
        e[2] = 'Lead created'; e[3] = ''; paint(); M.toast('Marked not spam. Lead created');
      } };
  });
  M.screen('events', {
    group: 'Settings', title: 'Event log', tab: 'more', ws: ['events'], sub: function () { return S.src === 'All sources' ? 'Everything that came in' : S.src; },
    actions: [{ icon: 'filter', label: 'Choose a source', menu: 'mng_evsrc' }],
    body: function () {
      var l = evs.map(function (e, i) { return [e, i]; }).filter(function (x) { return S.src === 'All sources' || x[0][0] === S.src; });
      return M.chips(['All', 'Lead created', 'Added to a lead', 'Rejected', 'Unrouted', 'Failed', 'Blocked as spam']) +
        M.list(l.map(function (x) { var e = x[0]; return M.row({ icon: ET[e[2]][1], tone: ET[e[2]][0], title: e[0], sub: e[1] + (e[3] ? '. ' + e[3] : ''), tags: M.tag(e[2] + (e[2] === 'Rejected' ? ', 401' : ''), ET[e[2]][0]), sheet: 'mng_event', arg: x[1], filter: e[2], end: ico('chevron-right') }); })) +
        note('Rejected calls cannot be replayed. Fix the key or signature at the source.') + enquiry();
    },
    empty: ['Nothing received yet', 'Entries from forms, portals, ads and your systems show here.', 'Open connectors', { go: 'connectors' }]
  });
})();
