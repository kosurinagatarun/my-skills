/* VelBEE prototype: public and signed-out pages, buyer pages, partner portal and demo booking.
   Sample data only: nothing is saved or sent. Each page keeps its own events (vbUI.own). */
(function () {
  'use strict';
  var d = document, U = window.vbUI;
  if (!U) return;
  var esc = U.esc, ico = U.ico, say = U.say;
  var PAGES = {};

  /* ---------- small builders ---------- */
  function page(name, state, view, acts) {
    var root = d.getElementById('pub-' + name); if (!root) return null;
    var p = { s: state, root: root };
    p.draw = function (top) { root.innerHTML = view(state); U.enhance(root); if (top) window.scrollTo(0, 0); };
    function keep(t) {
      if (!t.name) return;
      if (t.type === 'checkbox') state[t.name] = t.checked;
      else if (t.type !== 'radio' || t.checked) state[t.name] = t.value;
    }
    root.addEventListener('submit', function (e) { e.preventDefault(); var a = e.target.getAttribute('data-act'); if (a && acts[a]) acts[a](p, e.target); });
    U.own(root, function (t) { keep(t); if (acts.input) acts.input(p, t); }, function (t) { keep(t); if (acts.change) acts.change(p, t); }, function (t) {
      var a = t.getAttribute('data-act'); if (!a || t.type === 'submit') return;
      if (a === 'state') { state.view = t.getAttribute('data-v'); state.err = ''; if (acts.reset) acts.reset(p); p.draw(true); }
      else if (a === 'reveal') { var i = t.parentNode.querySelector('input'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; t.textContent = on ? 'Hide' : 'Show'; }
      else if (acts[a]) acts[a](p, t);
    });
    PAGES[name] = p; p.draw();
    return p;
  }
  function btn(act, label, kind, extra) { return '<button type="button" class="btn' + (kind ? ' ' + kind : '') + '" data-act="' + act + '"' + (extra || '') + '>' + label + '</button>'; }
  function submit(label, extra) { return '<button type="submit" class="btn btn--primary btn--lg btn--block"' + (extra || '') + '>' + label + '</button>'; }
  function inp(s, name, label, extra, help) {
    var id = 'pf-' + name + '-' + (++uid);
    return '<div class="field"><label for="' + id + '">' + label + '</label><input class="input" id="' + id + '" name="' + name + '" autocomplete="off" value="' + esc(s[name] || '') + '"' + (extra || '') + '>' + (help ? '<span class="help">' + help + '</span>' : '') + '</div>';
  }
  var uid = 0;
  function pass(s, name, label, help) {
    var id = 'pf-' + name + '-' + (++uid);
    return '<div class="field"><label for="' + id + '">' + label + '</label><div class="input-group"><input class="input" id="' + id + '" name="' + name + '" type="password" autocomplete="off" value="' + esc(s[name] || '') + '">' + btn('reveal', 'Show') + '</div>' + (help ? '<span class="help">' + help + '</span>' : '') + '</div>';
  }
  function phone(s, name, label) {
    var id = 'pf-' + name + '-' + (++uid);
    return '<div class="field"><label for="' + id + '">' + label + '</label><div class="input-group"><span class="addon">+91</span><input class="input" id="' + id + '" name="' + name + '" type="tel" inputmode="tel" autocomplete="off" value="' + esc(s[name] || '') + '"></div></div>';
  }
  function sel(s, name, label, opts) { return '<div class="field"><span class="label">' + label + '</span>' + U.select(name, opts, s[name], label) + '</div>'; }
  function area(s, name, label, ph) {
    var id = 'pf-' + name + '-' + (++uid);
    return '<div class="field"><label for="' + id + '">' + label + '</label><textarea class="textarea" id="' + id + '" name="' + name + '" rows="3" placeholder="' + esc(ph || '') + '">' + esc(s[name] || '') + '</textarea></div>';
  }
  function chk(s, name, html) { return '<label class="check pub-check"><input type="checkbox" name="' + name + '"' + (s[name] ? ' checked' : '') + '><span>' + html + '</span></label>'; }
  function alertBox(tone, html, role) { return '<div class="alert' + (tone ? ' alert--' + tone : '') + '"' + (role ? ' role="alert"' : '') + '>' + ico(tone === 'red' || tone === 'amber' ? 'alert' : tone === 'green' ? 'check' : 'info') + '<div>' + html + '</div></div>'; }
  function err(s) { return s.err ? alertBox('red', esc(s.err), true) : ''; }
  function state(icon, title, text, after, red) { return '<div class="state' + (red ? ' state--error' : '') + '">' + ico(icon) + '<b>' + title + '</b><p>' + text + '</p>' + (after || '') + '</div>'; }
  function chips(act, list, cur, label) {
    return '<div class="row" role="group" aria-label="' + esc(label) + '">' + list.map(function (x) { var v = x[0], off = x[2]; return '<button type="button" class="chip" data-act="' + act + '" data-v="' + esc(v) + '" aria-pressed="' + (v === cur) + '"' + (off ? ' disabled' : '') + '>' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  }
  function demo(list, cur) {
    return '<div class="pub-demo"><span>Prototype: show a state</span>' + chips('state', list, cur, 'Show a state') + '<a href="#public-pages">All public pages</a></div>';
  }
  function auth(side, text, inner) {
    return '<div class="auth"><div class="auth-side"><a class="wordmark" href="#signin" aria-label="VelBEE sign in"><img class="brand-logo" src="logo/velbee-logo-on-dark.svg" alt="VelBEE"></a><h3>' + side + '</h3><p>' + text + '</p></div>' + inner + '</div>';
  }
  function authForm(act, inner) { return '<form class="auth-form" action="#" novalidate data-act="' + act + '">' + inner + '</form>'; }
  function authBox(inner) { return '<div class="auth-form">' + inner + '</div>'; }
  function brandBar(name, sub, right) {
    return '<header class="pub-head"><div class="pub-wrap row row--between"><div class="person"><span class="avatar avatar--lime">' + esc(name.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</span><div><b>' + esc(name) + '</b><span>' + esc(sub) + '</span></div></div><div class="row">' + (right || '') + '</div></div></header>';
  }
  function velHead(right) { return '<header class="pub-head"><div class="pub-wrap row row--between"><img class="brand-logo" src="logo/velbee-logo-colour.svg" alt="VelBEE"><div class="row">' + (right || '') + '</div></div></header>'; }
  function foot(extra) { return '<footer class="pub-foot"><div class="pub-wrap">' + (extra ? '<p>' + extra + '</p>' : '') + '<p>Powered by VelBEE.' + (location.hash === '#legal' ? '' : ' <a class="link" href="#legal">Privacy and terms</a>') + '</p></div></footer>'; }
  function narrow(inner) { return '<main class="pub-main pub-wrap pub-narrow">' + inner + '</main>'; }

  function okEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || ''); }
  function okPhone(v) { return String(v || '').replace(/\D/g, '').length === 10; }
  function okPass(v) { return String(v || '').length >= 10 && /[a-z]/i.test(v) && /\d/.test(v); }
  var PASS_HELP = 'At least 10 characters, with a letter and a number.';

  /* loading and "could not load" for pages that open from a link */
  function held(v, live) {
    if (v === 'loading') return '<div class="card stack" aria-busy="true"><span class="visually-hidden">Loading</span>' + new Array(6).join('<div class="vb-skel"></div>') + '</div>';
    if (v === 'failed') return '<div class="card">' + state('alert', 'This page did not load', 'Check your connection and try again. Nothing was lost.', btn('state', 'Try again', 'btn--primary', ' data-v="' + live + '"'), true) + '</div>';
    return '';
  }
  var HELD = [['loading', 'Loading'], ['failed', 'Could not load']];
  /* the submit button waits while the form is "sent" */
  function busy(form, label, done) {
    var b = form.querySelector('[type="submit"]');
    b.disabled = true; b.setAttribute('aria-busy', 'true'); b.textContent = label;
    setTimeout(done, 500);
  }
  function download(name, type, text) {
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
    d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function aiAnswers() { return !window.vbState || window.vbState.ai('first'); }

  /* drawn pictures: no real photos in the prototype */
  function tower(label) {
    return '<div class="pub-art pub-art--site"><svg viewBox="0 0 320 180" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M16 160h288"/><rect x="86" y="24" width="68" height="136"/><rect x="168" y="50" width="68" height="110"/><rect x="250" y="112" width="36" height="48"/><path stroke-width="1" d="M86 44h68M86 62h68M86 80h68M86 98h68M86 116h68M86 134h68M109 24v136M131 24v136M168 70h68M168 90h68M168 110h68M168 130h68M191 50v110M213 50v110"/><circle cx="48" cy="136" r="16"/><path d="M48 152v8"/><circle cx="276" cy="36" r="12"/></svg><span>' + esc(label) + '</span></div>';
  }
  function plan(label) {
    return '<div class="pub-art pub-art--plan"><svg viewBox="0 0 320 180" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="40" y="16" width="240" height="146"/><path d="M150 16v86M40 102h160M200 102v60M150 60h130M118 102v-14M200 132h-14"/><g stroke="none" fill="currentColor" font-size="11" font-family="inherit"><text x="78" y="62">Living</text><text x="196" y="42">Kitchen</text><text x="190" y="84">Bedroom 1</text><text x="88" y="136">Bedroom 2</text><text x="212" y="136">Bedroom 3</text></g></svg><span>' + esc(label) + '</span></div>';
  }
  function mapArt(label) {
    return '<div class="pub-art pub-art--plan"><svg viewBox="0 0 320 180" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M0 120L320 64M90 0l40 180M230 0l-18 180M0 40h320"/><path stroke-width="8" d="M20 180L200 60"/><circle cx="178" cy="75" r="12"/><circle cx="178" cy="75" r="3"/></svg><span>' + esc(label) + '</span></div>';
  }

  var sheet = U.dialog('pub-dlg');
  U.own(sheet, function () {}, function () {}, function (t) { var a = t.getAttribute('data-act'); if (a && sheetAct) sheetAct(a, t); });
  var sheetAct;
  function open(title, body, footer, act) {
    sheetAct = act || null;
    sheet.innerHTML = '<div class="modal-head"><h3 id="pub-dlg-h">' + esc(title) + '</h3><button type="button" class="icon-btn icon-btn--plain" aria-label="Close" data-close>' + ico('x') + '</button></div><div class="modal-body stack gap-md">' + body + '</div><div class="modal-foot">' + (footer || '<button type="button" class="btn" data-close>Close</button>') + '</div>';
    U.enhance(sheet); if (!sheet.open) sheet.showModal();
  }
  function showMap(place) { open('Map', mapArt(place) + '<p class="muted">' + esc(place) + '. In the live page this opens the map app on your phone.</p>'); }

  /* ================= sign up ================= */
  var TAKEN = ['sunrise', 'lakevista', 'greenmeadows'];
  var RESERVED = 'www api admin console webhooks ws auth help status app ads office workspace custom mail cdn static docs support billing staging test dev'.split(' ');
  function addrCheck(v) {
    v = String(v || '');
    if (!v) return ['', 'Letters, numbers and hyphens. This becomes your web address.'];
    if (!/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/.test(v)) return ['bad', 'Use 3 to 32 small letters, numbers or hyphens.'];
    if (RESERVED.indexOf(v) >= 0) return ['bad', v + '.velbee.com is reserved. Pick another.'];
    if (TAKEN.indexOf(v) >= 0) return ['bad', v + '.velbee.com is taken. Try ' + v + '-homes.'];
    return ['ok', v + '.velbee.com is available.'];
  }
  function addrField(s) {
    var c = s.checking ? ['', 'Checking ' + (s.slug || '') + '.velbee.com…'] : addrCheck(s.slug);
    return '<div class="field"><label for="pf-slug-' + (++uid) + '">Workspace address</label><div class="input-group"><input class="input" id="pf-slug-' + uid + '" name="slug" autocomplete="off" value="' + esc(s.slug) + '"><span class="addon pub-suffix">.velbee.com</span></div><span class="help' + (c[0] === 'bad' ? ' help--error' : c[0] === 'ok' ? ' pub-ok' : '') + '" data-slug aria-live="polite">' + esc(c[1]) + '</span></div>';
  }
  var slugTimer;
  function addrInput(p, t) {
    if (t.name !== 'slug') return;
    var help = p.root.querySelector('[data-slug]');
    p.s.checking = true; help.className = 'help'; help.textContent = 'Checking ' + t.value + '.velbee.com…';
    clearTimeout(slugTimer);
    slugTimer = setTimeout(function () {
      p.s.checking = false; var c = addrCheck(p.s.slug), h = p.root.querySelector('[data-slug]');
      if (h) { h.className = 'help' + (c[0] === 'bad' ? ' help--error' : c[0] === 'ok' ? ' pub-ok' : ''); h.textContent = c[1]; }
    }, 500);
  }
  function kindPick(s) {
    return '<div class="field"><span class="label">Builder or broker?</span><div class="stack" role="radiogroup" aria-label="Builder or broker">' +[['Builder', 'You sell your own projects and towers.'], ['Broker', 'You sell units from many builders.']].map(function (k) {
      return '<label class="check pick"><input type="radio" name="kind" value="' + k[0] + '"' + (s.kind === k[0] ? ' checked' : '') + '><span><b>' + k[0] + '</b><span>' + k[1] + '</span></span></label>';
    }).join('') + '</div></div>';
  }
  page('signup', { view: 'form', company: '', you: '', email: '', password: '', ws: '', slug: '', kind: 'Builder', terms: false }, function (s) {
    var inner;
    if (s.view === 'done' || s.view === 'confirm') inner = authBox('<span class="tile tile--green">' + ico('check') + '</span><h3>Your workspace is ready</h3><p class="muted">' + esc((s.slug || 'sunrise-homes') + '.velbee.com') + ' is open. Confirm your email when you have a minute.</p>' +
      '<div class="alert alert--amber">' + ico('alert') + '<div><b>Confirm your email</b><br>We sent a link to ' + esc(s.email || 'you@company.example') + '.</div></div>' + btn('again', s.sent ? 'Sent again' : 'Send again', '', s.sent ? ' disabled' : '') +
      '<a class="btn btn--primary btn--lg btn--block" href="#start">Open your workspace</a><a class="link" href="#confirm-email">Open the link from the email</a>');
    else inner = authForm('create', '<h3>Create your company account</h3>' + err(s) +
      inp(s, 'company', 'Company name', ' placeholder="Company name"') + inp(s, 'you', 'Your name') + inp(s, 'email', 'Work email', ' type="email"') + pass(s, 'password', 'Password', PASS_HELP) +
      inp(s, 'ws', 'Workspace name', ' placeholder="For example: Sunrise Homes"') + addrField(s) + kindPick(s) +
      chk(s, 'terms', 'I accept the <a class="link" href="#legal">terms and the privacy notice</a>') + submit('Create account') + '<p>Already have an account? <a class="link" href="#signin">Sign in</a></p>');
    return auth('Your sales workspace in under a minute.', 'Leads, site visits and bookings for builders and brokers.', inner) + demo([['form', 'Form'], ['done', 'Created']], s.view === 'confirm' ? 'done' : s.view);
  }, {
    input: addrInput,
    create: function (p) {
      var s = p.s, c = addrCheck(s.slug);
      s.err = !s.company.trim() ? 'Enter your company name.' : !s.you.trim() ? 'Enter your name.' : !okEmail(s.email) ? 'Enter a work email, such as name@company.example.' :
        /^ravi@sunrise\.example$/i.test(s.email.trim()) ? 'This email already has an account. Sign in, or reset your password.' : !okPass(s.password) ? 'Make the password stronger: ' + PASS_HELP :
        !s.ws.trim() ? 'Enter a workspace name.' : !s.slug ? 'Choose a workspace address.' : c[0] !== 'ok' ? c[1] : !s.terms ? 'Tick the box to accept the terms.' : '';
      if (s.err) { p.draw(); p.root.querySelector('[role="alert"]').scrollIntoView({ block: 'center' }); return; }
      busy(p.root.querySelector('form'), 'Creating your workspace…', function () {
        addWorkspace(s.ws.trim(), s.slug, s.kind, 'Hyderabad');
        s.view = 'done'; s.sent = false; p.draw(true); say('Workspace created.');
      });
    },
    again: function (p) { p.s.sent = true; p.draw(); say('We sent the link again. It can take a minute.'); }
  });

  /* ================= sign-in messages ================= */
  var SIGN = [['normal', 'Sign in'], ['wrong', 'Wrong password'], ['locked', 'Locked'], ['disabled', 'Account turned off'], ['suspended', 'Company paused'], ['terms', 'New terms'], ['console', 'Owner console'], ['admin', 'Staff'], ['network', 'Network not allowed'], ['linkold', 'Old link'], ['moved', 'Address changed']];
  page('signin-states', { view: 'normal', email: 'ravi@sunrise.example', password: 'samplepass1', tries: 0 }, function (s) {
    var v = s.view, inner;
    var msg = { wrong: ['red', 'The email or password is not right. Check both and try again. ' + (5 - (s.tries || 1)) + ' tries left.'], locked: ['red', 'Too many tries. Try again in 15 minutes, or <a class="link" href="#forgot">reset your password</a>.'] }[v];
    var title = v === 'console' ? 'Sign in to the owner console' : v === 'admin' || v === 'network' ? 'VelBEE staff sign in' : 'Sign in';
    if (v === 'disabled') inner = authBox(state('lock', 'Your account is turned off', 'Ask an admin at your company to turn it on again. Your work is kept.', btn('state', 'Use another account', 'btn--primary', ' data-v="normal"'), true));
    else if (v === 'suspended') inner = authBox(state('lock', 'This company is paused', 'Nobody can open the workspace for now. Ask your company owner to contact VelBEE support.', '<a class="btn btn--primary" href="#suspended">See what happens next</a>', true));
    else if (v === 'terms') inner = authBox(state('file', 'Accept the new terms first', 'You are signed in. The terms changed, so read and accept them to open your workspace.', '<a class="btn btn--primary" href="#consent-gate">Read the new terms</a>'));
    else if (v === 'network') inner = authBox(state('shield', 'Not allowed from this network', 'Staff sign-in works only from approved networks. Connect to the office network or VPN and try again.', btn('state', 'Try again', 'btn--primary', ' data-v="admin"'), true));
    else if (v === 'linkold') inner = authBox(state('clock', 'This link has expired', 'Open the workspace again from your list. The new link works right away.', '<a class="btn btn--primary" href="#workspaces">Open my workspaces</a>'));
    else if (v === 'moved') inner = authBox(state('globe', 'This workspace has a new address', 'sunrise.velbee.com is now sunrise-developers.velbee.com. Old links keep working and bring you here. Save the new one.', '<a class="btn btn--primary" href="#dashboard">Go to the new address</a>'));
    else inner = authForm('signin', '<h3>' + title + '</h3>' + (msg ? alertBox(msg[0], msg[1], true) : '') + err(s) + inp(s, 'email', 'Work email', ' type="email"') + pass(s, 'password', 'Password') +
      submit('Sign in', v === 'locked' ? ' disabled' : '') + '<a class="link" href="#forgot">Forgot password?</a>' +
      (v === 'normal' || v === 'wrong' ? '<p>New to VelBEE? <a class="link" href="#signup">Create your company account</a></p><p class="note">Type wrong as the password to see the error.</p>' : ''));
    return auth(v === 'console' ? 'Run every workspace from one place.' : v === 'admin' || v === 'network' ? 'For VelBEE staff only.' : 'Every lead, visit and booking in one place.', 'Sign in with your email and password.', inner) + demo(SIGN, v);
  }, {
    signin: function (p) {
      var s = p.s;
      if (!okEmail(s.email) || !s.password) { s.err = 'Enter your email and password.'; return p.draw(); }
      s.err = '';
      if (s.password === 'wrong') { s.tries = (s.tries || 0) + 1; s.view = s.tries >= 5 ? 'locked' : 'wrong'; return p.draw(); }
      s.tries = 0;
      var to = s.view === 'console' ? ['con-overview', 'Signed in to the owner console.'] : s.view === 'admin' ? ['adm-overview', 'Signed in as VelBEE staff.'] : ['dashboard', 'Signed in as Ravi Kumar.'];
      busy(p.root.querySelector('form'), 'Signing in…', function () { s.view = 'normal'; p.draw(); location.hash = to[0]; say(to[1]); });
    },
    reset: function (p) { if (p.s.view === 'normal') p.s.tries = 0; if (p.s.view === 'wrong' && !p.s.tries) p.s.tries = 1; }
  });

  /* ================= confirm email ================= */
  page('confirm-email', { view: 'ok' }, function (s) {
    var inner = s.view === 'ok' ? state('check', 'Your email is confirmed', 'Thank you. You can carry on in your workspace.', '<a class="btn btn--primary btn--lg" href="#dashboard">Open your workspace</a>')
      : s.view === 'changed' ? state('check', 'Your sign-in email is changed', 'Sign in with ravi.kumar@sunrise.example from now on. We told the old address too.', '<a class="btn btn--primary btn--lg" href="#signin">Sign in</a>')
      : s.view === 'used' ? state('clock', 'This link has expired or was already used', 'Send a new link. It goes to the email you sign in with.', btn('send', s.sent ? 'New link sent' : 'Send a new link', 'btn--primary btn--lg', s.sent ? ' disabled' : ''), true)
        : '<div class="alert alert--amber">' + ico('alert') + '<div><b>Confirm your email</b><br>We sent a link to ravi@sunrise.example. This banner shows in your workspace until you open it.</div></div>' + btn('send', s.sent ? 'Sent again' : 'Send again', '', s.sent ? ' disabled' : '') + btn('state', 'Open the link from the email', 'btn--primary btn--lg', ' data-v="ok"');
    return auth('One quick check.', 'Confirming your email keeps password reset and alerts working.', authBox(inner)) + demo([['ok', 'Confirmed'], ['used', 'Expired or used'], ['waiting', 'Waiting banner'], ['changed', 'Email changed']], s.view);
  }, { send: function (p) { p.s.sent = true; p.draw(); say('We sent a new link.'); }, reset: function (p) { p.s.sent = false; } });

  /* ================= forgot and reset ================= */
  page('forgot', { view: 'ask', email: 'ravi@sunrise.example', n: 0 }, function (s) {
    var inner;
    if (s.view === 'ask') inner = authForm('send', '<h3>Forgot password</h3><p class="muted">Enter the email you sign in with. We will send a link to set a new password.</p>' + err(s) + inp(s, 'email', 'Work email', ' type="email"') + submit('Send reset link') + '<a class="link" href="#signin">Back to sign in</a>');
    else inner = authBox('<span class="tile tile--green">' + ico('check') + '</span><h3>Check your email</h3><p class="muted">If ' + esc(s.email) + ' has a VelBEE account, a reset link is on its way. It works once, for 60 minutes.</p>' +
      (s.view === 'limit' ? alertBox('amber', 'You asked several times. Wait 15 minutes before asking again, and check your spam folder.', true) : '') +
      '<a class="btn btn--primary btn--lg btn--block" href="#reset">Open the reset page</a>' + btn('again', 'Send it again', 'btn--block', s.view === 'limit' ? ' disabled' : '') + '<a class="link" href="#signin">Back to sign in</a><p class="note">In the real product you reach the reset page from the link in the email.</p>');
    return auth('Back in your workspace in a minute.', 'We send a link to your work email. The link works once, for 60 minutes.', inner) + demo([['ask', 'Ask'], ['sent', 'Sent'], ['limit', 'Too many asks']], s.view);
  }, {
    send: function (p) { var s = p.s; s.err = okEmail(s.email) ? '' : 'Enter your email, such as name@company.example.'; if (!s.err) { s.view = 'sent'; s.n = 0; } p.draw(); },
    again: function (p) { p.s.n++; if (p.s.n >= 3) p.s.view = 'limit'; else say('We sent the link again.'); p.draw(); }
  });

  page('reset', { view: 'form', password: '', again: '' }, function (s) {
    var inner = s.view === 'used' ? authBox(state('clock', 'This link has expired or was already used', 'Reset links work once, for 60 minutes. Send a new one.', '<a class="btn btn--primary btn--lg" href="#forgot">Send a new link</a>', true))
      : authForm('save', '<h3>Set a new password</h3>' + err(s) + pass(s, 'password', 'New password', PASS_HELP) + pass(s, 'again', 'Type it again') + submit('Save password') + '<a class="link" href="#signin">Back to sign in</a>');
    return auth('Choose a password you do not use anywhere else.', 'Setting a new password signs you out of other devices.', inner) + demo([['form', 'New password'], ['used', 'Expired or used link']], s.view);
  }, {
    save: function (p) {
      var s = p.s; s.err = !okPass(s.password) ? 'Make the password stronger: ' + PASS_HELP : s.password !== s.again ? 'The two passwords do not match. Type them again.' : '';
      if (s.err) return p.draw();
      s.password = ''; s.again = ''; p.draw(); unlock(); location.hash = 'signin'; say('Password changed. Other devices are signed out. Sign in with the new one.');
    }
  });

  /* ================= invites ================= */
  var INV = [['new', 'New person'], ['existing', 'Has an account'], ['owner', 'Organisation admin'], ['expired', 'Expired'], ['cancelled', 'Cancelled'], ['used', 'Already used']];
  page('invite', { view: 'new', you: 'Sanjay Rao', mobile: '98490 44321', password: '' }, function (s) {
    var v = s.view, inner, head = 'Ravi Kumar invited you to Sunrise Developers.', text = 'Your role is Agent. You will see the leads given to you and the units of every project.';
    var mail = '<div class="field"><span class="label">Work email</span><input class="input" type="email" value="sanjay@sunrise.example" aria-label="Work email" disabled><span class="help">The invite was sent to this email.</span></div>';
    if (v === 'new') inner = authForm('join', '<h3>Join your team</h3>' + err(s) + mail + inp(s, 'you', 'Your name') + phone(s, 'mobile', 'Phone') + pass(s, 'password', 'Set a password', PASS_HELP) + submit('Join Sunrise Developers') + '<p class="note">This invite ends on 20 December. Ask Ravi for a new one after that.</p>');
    else if (v === 'existing') inner = authForm('accept', '<h3>Sign in to accept</h3><p class="muted">sanjay@sunrise.example already has a VelBEE account. One account works for every company, so there is no new password.</p>' + err(s) + mail + pass(s, 'password', 'Your password') + submit('Sign in and accept') + btn('decline', 'Decline invite', 'btn--block') + '<a class="link" href="#forgot">Forgot password?</a>');
    else if (v === 'owner') { head = 'Lake Vista Group invited you to help run the company.'; text = 'As an organisation admin you can create workspaces, see usage and manage people across them.';
      inner = authForm('accept', '<h3>Become an organisation admin</h3>' + err(s) + mail + pass(s, 'password', 'Password', 'Your VelBEE password, or a new one if you have no account.') + submit('Accept invite') + btn('decline', 'Decline invite', 'btn--block')); }
    else {
      var m = { expired: ['clock', 'This invite has expired', 'Invites last 7 days. Ask the person who invited you to send a new one.'], cancelled: ['x', 'This invite was cancelled', 'The company cancelled it. If that looks wrong, ask the person who invited you.'], used: ['check', 'This invite was already used', 'The account is set up. Sign in with your email and password.'], declined: ['x', 'Invite declined', 'We let the company know. You can close this page.'] }[v];
      head = 'Invites are personal.'; text = 'Each link works once, for one email.';
      inner = authBox(state(m[0], m[1], m[2], '<a class="btn btn--primary btn--lg" href="#signin">Go to sign in</a>', v !== 'used'));
    }
    return auth(head, text, inner) + demo(INV, v);
  }, {
    join: function (p) {
      var s = p.s; s.err = !s.you.trim() ? 'Enter your name.' : !okPhone(s.mobile) ? 'Enter all 10 digits of the phone number.' : !okPass(s.password) ? 'Make the password stronger: ' + PASS_HELP : '';
      if (s.err) return p.draw();
      location.hash = 'start'; say('Welcome to Sunrise Developers.');
    },
    accept: function (p) {
      var s = p.s; s.err = !s.password ? 'Enter your password.' : ''; if (s.err) return p.draw();
      location.hash = 'workspaces'; say(s.view === 'owner' ? 'You are now an organisation admin.' : 'Sunrise Developers was added to your workspaces.');
    },
    decline: function (p) { U.ask('Decline this invite?', 'The link stops working. The company can invite you again.', 'Decline invite', function () { p.s.view = 'declined'; p.draw(true); }); },
    reset: function (p) { p.s.password = ''; }
  });

  /* ================= choose a workspace ================= */
  var WS = [
    ['SD', 'lime', 'Sunrise Developers', 'Builder, Hyderabad. Your role: Workspace admin.', 'dashboard'],
    ['LV', 'blue', 'Lake Vista Realty', 'Broker, Hyderabad. Your role: Team leader.', 'broker'],
    ['GM', 'orange', 'Green Meadows sales office', 'Builder, Kondapur. Your role: Agent.', 'dashboard']
  ];
  function addWorkspace(name, slug, kind, city) {
    var letters = name.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
    WS.push([letters, 'teal', name, kind + ', ' + city + '. Your role: Workspace admin.', kind === 'Broker' ? 'broker' : 'dashboard']);
    TAKEN.push(slug);
    d.dispatchEvent(new CustomEvent('vb:workspace', { detail: { kind: kind, name: name, slug: slug, city: city } }));
  }
  page('workspaces', { view: 'list' }, function (s) {
    var make = '<a class="btn btn--block" href="#newworkspace">' + ico('plus') + 'Create workspace</a>';
    var body = held(s.view, 'list') || (s.view === 'none'
      ? state('building', 'No workspaces yet', 'Create one for your company, or open the invite link from your email.', '<a class="btn btn--primary" href="#newworkspace">Create workspace</a>')
      : '<ul class="rows">' + WS.map(function (w, i) { return '<li><span class="avatar avatar--' + w[1] + '">' + esc(w[0]) + '</span><div class="grow"><b>' + esc(w[2]) + '</b><span>' + esc(w[3]) + '</span></div><a class="btn' + (i ? '' : ' btn--primary') + '" href="#' + w[4] + '">Open</a></li>'; }).join('') + '</ul>' + make);
    return auth('One sign-in, every company you work with.', 'Leads, units and chats never mix between workspaces.',
      authBox('<h3>Choose a workspace</h3><p class="muted">Signed in as ravi@sunrise.example</p>' + body + '<a class="link" href="#signedout">Sign out</a><a class="link" href="#public-pages">Public and signed-out pages</a>')) +
      demo([['list', 'My workspaces'], ['none', 'None yet']].concat(HELD), s.view);
  }, {});

  /* ================= new workspace (signed in) ================= */
  page('newworkspace', { view: 'form', name: 'Sunrise Homes', slug: 'sunrise-homes', kind: 'Builder', city: 'Hyderabad', project: 'Skyline Towers', areas: '' }, function (s) {
    var broker = s.kind === 'Broker';
    var inner = s.view === 'limit' ? authBox(state('lock', 'You have used all your workspaces', 'Your plan has 3 workspaces and all 3 are in use. Move to a bigger plan, or archive one you no longer need.', '<a class="btn btn--primary btn--lg" href="#plan">See plans</a><a class="link" href="#workspaces">Back to your workspaces</a>', true))
      : authForm('create', '<h3>Create a workspace</h3>' + err(s) + inp(s, 'name', 'Company name') + addrField(s) + kindPick(s) + sel(s, 'city', 'City', ['Hyderabad', 'Bengaluru', 'Pune', 'Chennai', 'Mumbai']) + (broker ? inp(s, 'areas', 'Areas you work in (optional)', ' placeholder="For example: Gachibowli, Kondapur"', 'Connect with builders after this step.') : inp(s, 'project', 'First project', '', 'Add towers and units after this step.')) + submit(broker ? 'Create broker workspace' : 'Create builder workspace') +'<a class="link" href="#workspaces">Back to your workspaces</a>');
    return auth('Set up your company in a few answers.', 'You can change all of this later in Settings.', inner) + demo([['form', 'Form'], ['limit', 'Limit reached']], s.view);
  }, {
    input: addrInput,
    change: function (p, t) { if (t.name === 'kind') { p.s.err = ''; p.draw(); var on = p.root.querySelector('input[name="kind"]:checked'); if (on) on.focus(); } },
    create: function (p) {
      var s = p.s, c = addrCheck(s.slug);
      s.err = !s.name.trim() ? 'Enter the company name.' : !s.slug ? 'Choose a workspace address.' : c[0] !== 'ok' ? c[1] : '';
      if (s.err) return p.draw();
      var name = s.name.trim(), slug = s.slug, kind = s.kind;
      /* fresh form for the next one */
      s.name = ''; s.slug = ''; s.project = ''; s.areas = '';
      addWorkspace(name, slug, kind, s.city);
      location.hash = 'start'; say(kind + ' workspace created at ' + slug + '.velbee.com.');
    }
  });

  /* ================= index ================= */
  var INDEX = [
    ['Accounts', [['signin', 'Sign in', 'Email and password'], ['signup', 'Create a company account', 'With live address check'], ['signin-states', 'Sign-in messages', 'Wrong password, locked, turned off, staff'], ['confirm-email', 'Confirm your email', 'Confirmed, expired, waiting'], ['forgot', 'Forgot password', 'Link lasts 60 minutes'], ['reset', 'Set a new password', 'Expired link too'], ['invite', 'Accept an invite', 'New, existing, expired, cancelled'], ['newworkspace', 'Add a workspace', 'Signed in, with limit state'], ['workspaces', 'Choose a workspace', 'One sign-in, many companies'], ['signedout', 'Signed out', 'After sign out']]],
    ['Buyers', [['room', 'Buyer room', 'Private page of picked homes'], ['roombook', 'Book a visit', 'Free slots, no double booking'], ['visitpass', 'Visit pass', 'QR code for the gate'], ['linkexpired', 'Expired link', 'Expired, revoked or wrong'], ['buyerchat', 'Website chat', 'As a buyer sees it']]],
    ['Partners', [['portal', 'Channel partner portal', 'Refer buyers and track stage']]],
    ['Privacy and terms', [['consent-gate', 'New terms', 'Blocks until accepted'], ['privacy-request', 'Privacy request', 'Copy or delete my data'], ['unsubscribe', 'Unsubscribe', 'No sign-in needed'], ['legal', 'Legal pages', 'Privacy, terms, DPA, sub-processors']]],
    ['Service', [['maintenance', 'Maintenance', 'VelBEE is being updated'], ['suspended', 'Company paused', 'Suspended workspace']]],
    ['VelBEE website', [['bookdemo', 'Book a demo', 'Date, time and assistant'], ['adsite', 'Ads landing page', 'One page, demo form']]]
  ];
  page('public-pages', {}, function () {
    return velHead('<a class="btn" href="#dashboard">Open the workspace</a>') + '<main class="pub-main pub-wrap"><div><h2>Public and signed-out pages</h2><p class="muted">Pages that open without the workspace menu. Sample data only.</p></div><div class="pub-cards">' +
      INDEX.map(function (g) {
        return '<section class="card"><div class="card-head"><h3>' + g[0] + '</h3><span class="tag tag--line">' + g[1].length + '</span></div><ul class="rows pub-rows">' + g[1].map(function (x) {
          return '<li><a class="pub-link" href="#' + x[0] + '"><span class="grow"><b>' + x[1] + '</b><span>' + x[2] + '</span></span>' + ico('chevron-right') + '</a></li>';
        }).join('') + '</ul></section>';
      }).join('') + '</div></main>' + foot();
  }, {});

  /* ================= consent gate ================= */
  page('consent-gate', { view: 'workspace', agree: false }, function (s) {
    return velHead(btn('out', ico('logout') + 'Sign out', 'btn--ghost')) + narrow('<form class="card stack gap-md" action="#" novalidate data-act="go"><span class="tile tile--brand">' + ico('file') + '</span><h2>Our terms have changed</h2>' +
      '<p class="muted">Version 4, from 13 December 2026. Accept it to carry on in ' + (s.view === 'console' ? 'the owner console' : 'your workspace') + '.</p>' +
      '<ul class="rows"><li><span class="grow"><b>Terms of service</b><span>What changed: billing, AI use, support access</span></span>' + btn('read', 'Read', '', ' data-v="Terms of service"') + '</li><li><span class="grow"><b>Privacy notice</b><span>What changed: how long we keep data</span></span>' + btn('read', 'Read', '', ' data-v="Privacy notice"') + '</li></ul>' +
      err(s) + chk(s, 'agree', 'I accept the terms of service and the privacy notice') + submit('Continue') + btn('out', 'Sign out', 'btn--block') + '</form>' +
      '<section class="card"><div class="card-head"><h3>What you accepted before</h3></div><ul class="rows"><li><span class="grow"><b>Version 3</b><span>Accepted 2 June 2026</span></span><span class="tag tag--line">Older</span></li><li><span class="grow"><b>Version 2</b><span>Accepted 14 January 2026</span></span><span class="tag tag--line">Older</span></li></ul></section>') +
      demo([['workspace', 'Workspace'], ['console', 'Owner console']], s.view);
  }, {
    read: function (p, t) { var v = t.getAttribute('data-v'); open(v, '<p>' + (v === 'Privacy notice' ? 'We keep lead data while your company uses VelBEE. Deleted records stay in the recycle bin for 30 days, then are removed.' : 'You pay per plan. AI features are used only after your company accepts them. VelBEE staff see your data only when you allow support access.') + '</p><p class="muted">Sample wording. The full text is on the legal page.</p>', '<a class="btn" href="#legal" data-close>Open the full page</a><button type="button" class="btn btn--primary" data-close>Close</button>'); },
    out: function () { location.hash = 'signedout'; },
    go: function (p) { var s = p.s; s.err = s.agree ? '' : 'Tick the box to accept, or sign out.'; if (s.err) return p.draw(); s.agree = false; p.draw(); location.hash = s.view === 'console' ? 'con-overview' : 'dashboard'; say('Thank you. Your acceptance is recorded.'); }
  });

  /* ================= privacy request ================= */
  page('privacy-request', { view: 'form', name: '', email: '', kind: 'A copy of my data', details: '', sum: '', tries: 0 }, function (s) {
    var inner;
    if (s.view === 'verify') inner = '<div class="card stack gap-md"><span class="tile tile--amber">' + ico('send') + '</span><h2>Confirm your email</h2><p class="muted">We sent a link to ' + esc(s.email || 'you@example.in') + '. Your request starts only after you open it. The link lasts 24 hours.</p>' + btn('state', 'Open the link from the email', 'btn--primary btn--lg', ' data-v="received"') + btn('resend', s.sent ? 'Sent again' : 'Send again', '', s.sent ? ' disabled' : '') + '</div>';
    else if (s.view === 'received') inner = '<div class="card stack gap-md">' + state('check', 'We got your request', 'Reference PR-2026-0148. ' + esc(s.kind) + '. We reply to ' + esc(s.email || 'you@example.in') + ' by 12 January.') + (s.kind === 'Delete my data' ? '<p class="note">Records the law asks a company to keep are not deleted. Our reply says which, and why.</p>' : '') + '<ol class="steps pub-steps"><li class="done"><b>Sent</b>13 Dec</li><li class="now"><b>Being checked</b>We look up your records</li><li><b>Reply</b>By 12 Jan</li></ol>' + btn('state', 'Make another request', '', ' data-v="form"') + '</div>';
    else if (s.view === 'old') inner = '<div class="card">' + state('clock', 'This confirm link has expired', 'Fill in the form again and we will send a new link.', btn('state', 'Start again', 'btn--primary', ' data-v="form"'), true) + '</div>';
    else inner = '<form class="card stack gap-md" action="#" novalidate data-act="send"><h2>Ask about your data</h2><p class="muted">You can ask for a copy of what is held about you, or ask for it to be deleted. No account needed.</p>' +
      (s.view === 'limit' ? alertBox('amber', 'Too many requests from this connection. Try again in an hour.', true) : err(s)) + inp(s, 'name', 'Your name') + inp(s, 'email', 'Your email', ' type="email"') +
      sel(s, 'kind', 'What do you want?', ['A copy of my data', 'Delete my data']) + area(s, 'details', 'Anything that helps us find you (optional)', 'For example: the project you asked about') +
      inp(s, 'sum', 'To check you are a person: what is 4 + 3?', ' inputmode="numeric"') + submit('Send request', s.view === 'limit' ? ' disabled' : '') + '</form>';
    return velHead() + narrow(inner) + demo([['form', 'Form'], ['verify', 'Confirm email'], ['received', 'Received'], ['old', 'Old link'], ['limit', 'Too many']], s.view) + foot();
  }, {
    send: function (p) {
      var s = p.s; s.err = !s.name.trim() ? 'Enter your name.' : !okEmail(s.email) ? 'Enter an email we can reply to.' : s.sum.trim() !== '7' ? 'Check the sum and type the answer as a number.' : '';
      if (s.err) return p.draw(true);
      s.view = 'verify'; s.sent = false; p.draw(true);
    },
    resend: function (p) { p.s.sent = true; p.draw(); say('We sent the link again.'); }
  });

  /* ================= unsubscribe ================= */
  page('unsubscribe', { view: 'ask', reason: 'Too many emails' }, function (s) {
    var inner = s.view === 'ask' ? '<div class="card stack gap-md"><h2>Stop these emails?</h2><p>You will stop getting <b>Project offers and updates</b> from Sunrise Developers at p****@example.in.</p>' + sel(s, 'reason', 'Why? (optional)', ['Too many emails', 'Not looking any more', 'I did not sign up', 'Other']) + btn('stop', 'Unsubscribe', 'btn--primary btn--lg btn--block') + '<p class="note">Messages about a visit or booking you made will still reach you.</p></div>'
      : s.view === 'done' ? '<div class="card">' + state('check', 'You are unsubscribed', 'No more Project offers and updates from Sunrise Developers. It can take a few minutes.', btn('back', 'Subscribe again')) + '</div>'
        : '<div class="card">' + state('alert', 'This link does not work', 'Open the newest email and use the unsubscribe link at the bottom.', '', true) + '</div>';
    return velHead() + narrow(inner) + demo([['ask', 'Ask'], ['done', 'Done'], ['invalid', 'Bad link']], s.view) + foot();
  }, {
    stop: function (p) { p.s.view = 'done'; p.draw(true); },
    back: function (p) { p.s.view = 'ask'; p.draw(true); say('You are subscribed again.'); }
  });

  /* ================= legal ================= */
  var LEGAL = {
    privacy: ['Privacy notice', [['What we keep', 'Account details, the leads your company adds, and records of calls and messages sent through VelBEE.'], ['Why', 'To run your workspace. We do not sell personal data.'], ['How long', 'While your company uses VelBEE. Deleted records are removed after 30 days unless a legal hold applies.'], ['Your choices', 'Ask for a copy or ask for deletion from the privacy request page.']]],
    terms: ['Terms of service', [['Your account', 'Sign in with your own email and password. Do not share it.'], ['Plans and payment', 'Plans are billed monthly or yearly, with GST added.'], ['Fair use', 'Send messages only to people who agreed to hear from you.'], ['Ending', 'You can cancel at any time. Export your data before the account closes.']]],
    dpa: ['Data processing agreement', [['Roles', 'Your company decides why buyer data is used. VelBEE processes it on your instructions.'], ['Security', 'Data is kept apart for each company and encrypted in transit.'], ['Incidents', 'We tell you without delay if your data is affected.'], ['Return and deletion', 'On closing, you can export, then we delete.']]],
    sub: ['Sub-processors', []]
  };
  var SUBS = [['Cloud hosting provider', 'Runs the servers and backups', 'India'], ['Email delivery provider', 'Sends account and alert email', 'India'], ['Payment gateway', 'Takes subscription payments', 'India'], ['AI model provider', 'Writes drafts, only when AI is on', 'Outside India']];
  /* what read differently in earlier versions */
  var OLDER = {
    'Version 3': { until: 'from 2 June to 12 December 2026', 'How long': 'While your company uses VelBEE. Deleted records are removed after 30 days.', 'Fair use': 'Send messages only to your own contacts.' },
    'Version 2': { until: 'from 14 January to 1 June 2026', 'How long': 'While your company uses VelBEE.', 'Plans and payment': 'Plans are billed monthly, with GST added.', 'Fair use': 'Send messages only to your own contacts.', 'Incidents': 'We tell you if your data is affected.', subs: 3 }
  };
  function legalRows(s) {
    var old = OLDER[s.ver] || {};
    return s.view === 'sub' ? SUBS.slice(0, old.subs || SUBS.length) : LEGAL[s.view][1].map(function (x) { return [x[0], old[x[0]] || x[1]]; });
  }
  page('legal', { view: 'privacy', ver: 'Version 4, current' }, function (s) {
    var doc = LEGAL[s.view], rows = legalRows(s);
    var body = (OLDER[s.ver] ? alertBox('amber', 'This is ' + s.ver.toLowerCase() + ', in force ' + OLDER[s.ver].until + '. Kept for reference.') : '') +
      (s.view === 'sub' ? '<div class="table-scroll"><table><thead><tr><th>Who</th><th>What they do</th><th>Where</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="is-long">' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table></div>'
        : rows.map(function (x) { return '<section><h3>' + x[0] + '</h3><p>' + x[1] + '</p></section>'; }).join(''));
    return velHead('<a class="btn" href="#privacy-request">Privacy request</a>') + '<main class="pub-main pub-wrap pub-doc"><div class="tabs" role="tablist" aria-label="Legal documents">' +
      [['privacy', 'Privacy'], ['terms', 'Terms'], ['dpa', 'DPA'], ['sub', 'Vendors']].map(function (t) { return '<button type="button" role="tab" data-act="state" data-v="' + t[0] + '" aria-selected="' + (s.view === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<article class="card stack gap-md"><div class="row row--between"><h2>' + doc[0] + '</h2><div class="pub-ver">' + U.select('ver', ['Version 4, current', 'Version 3', 'Version 2'], s.ver, 'Which version') + '</div></div>' + body + btn('print', ico('download') + 'Download a copy') + '</article>' +
      '<section class="card"><div class="card-head"><h3>Who to contact</h3><span class="tag tag--line">Sample details</span></div><dl class="facts"><dt>Company</dt><dd>VelBEE (registered company name goes here)</dd><dt>Address</dt><dd>Registered office address, Hyderabad</dd><dt>Grievance officer</dt><dd>Named officer, grievance@velbee.example</dd><dt>Courts</dt><dd>Courts at Hyderabad, Telangana</dd></dl></section></main>' + foot();
  }, {
    change: function (p, t) { if (t.name === 'ver') p.draw(); },
    print: function (p) {
      var s = p.s, title = LEGAL[s.view][0];
      window.vbFile.pdf('velbee-' + title.toLowerCase().replace(/ /g, '-') + '-' + s.ver.split(',')[0].toLowerCase().replace(/ /g, '-'), title, [s.ver.split(',')[0], ' '].concat(legalRows(s).reduce(function (all, r) { return all.concat(r.length > 2 ? [r.join(', ')] : r, [' ']); }, [])));
      say(title + ' downloaded.');
    }
  });

  /* ================= buyer room ================= */
  var UNITS = [
    { no: 'A-1204', where: 'Skyline Towers, Tower A, 12th floor, east facing', size: '1,650 sq ft', price: '₹1.05 Cr', why: 'Within your budget, 3 BHK, Gachibowli.', pitch: 'Morning sun in the living room, and high enough to be quiet.' },
    { no: 'A-1403', where: 'Skyline Towers, Tower A, 14th floor, east facing', size: '1,650 sq ft', price: '₹1.09 Cr', why: 'Within your budget, 3 BHK, Gachibowli.', pitch: 'The same layout two floors up, with an open view.' },
    { no: 'B-1106', where: 'Skyline Towers, Tower B, 11th floor, east facing', size: '1,580 sq ft', price: '₹1.01 Cr', why: 'Within your budget, 3 BHK, Gachibowli.', pitch: 'The lowest price of the three, still above the 10th floor.' }
  ];
  var VISIT = { unit: 'A-1204', day: 'Sat 19 Dec', time: '11:30 am', who: '2 people', status: '' };
  var CODE = 'VB-4821';
  /* the room being shown and its homes. The staff screens say which buyer it is. */
  function roomData() { return window.vbRoomData ? window.vbRoomData() : null; }
  function roomHomes() {
    var r = roomData();
    return r ? r.units.map(function (u) { return UNITS.filter(function (x) { return x.no === u.no; })[0] || u; }) : UNITS;
  }
  var talks = {};
  function facts(q) {
    q = q.toLowerCase();
    if (/discount|offer|reduce|negotia|loan|possession|guarantee/.test(q)) return { hand: true, a: 'I cannot promise that. I have asked Ravi to answer you here.' };
    if (/park/.test(q)) return { a: 'Each 3 BHK here comes with one covered parking space.' };
    var list = roomHomes(), first = list[0];
    if (first && /price|cost|rate/.test(q)) return { a: PAGES.room && PAGES.room.s.view === 'noprice' ? 'Ravi will share the price with you.' : first.no + ' is ' + first.price + ' before taxes and registration.' };
    if (first && /size|area|sq/.test(q)) return { a: list.map(function (u) { return u.no + ' is ' + u.size + '.'; }).join(' ') };
    return { hand: true, a: 'I do not know that one. Ravi will answer you here.' };
  }
  page('room', { view: 'live', who: 'Priya Sharma', like: {}, q: '', thread: [['you', 'Is there a children’s play area?'], ['team', 'Yes, between Tower A and Tower B. You can see it on your visit.']] }, function (s) {
    var R = roomData(), who = R ? R.name : 'Priya Sharma', first = who.split(' ')[0], homes = roomHomes();
    /* each buyer keeps their own likes and questions */
    if (s.who !== who) { talks[s.who] = { like: s.like, thread: s.thread }; var k = talks[who] || { like: {}, thread: [] }; s.who = who; s.like = k.like; s.thread = k.thread; s.q = ''; s.err = ''; }
    var price = s.view !== 'noprice', ai = s.view !== 'aioff' && aiAnswers();
    var chips = [['live', 'Prices shown'], ['noprice', 'Prices hidden'], ['aioff', 'AI off'], ['nohomes', 'No homes yet'], ['gone', 'Link revoked']].concat(HELD);
    /* a dead link shows nothing about any company or buyer */
    if (s.view === 'gone') return narrow('<div class="card">' + state('lock', 'This link is no longer available', 'Ask the person who sent it for a new one.', '', true) + '</div>') + demo(chips, s.view);
    var top = brandBar('Sunrise Developers', 'Picked for you by Ravi Kumar', btn('call', ico('phone') + '<span>Call Ravi</span>') + btn('wa', ico('whatsapp') + '<span>WhatsApp</span>'));
    var other = held(s.view, 'live') || (s.view === 'nohomes' || !homes.length ? '<div class="card">' + state('building', 'No homes picked yet', 'Ravi Kumar is choosing homes for you. Call or message him if you are waiting.', btn('call', 'Call Ravi', 'btn--primary')) + '</div>' : '');
    if (other) return top + narrow(other) + demo(chips, s.view) + foot();
    var booked = VISIT.status === 'booked' && (VISIT.buyer || 'Priya Sharma') === who;
    var none = homes.every(function (u) { return s.like[u.no] === 'no'; });
    return top + '<main class="pub-main pub-wrap">' + (booked ? '<div class="alert alert--green" role="status">' + ico('check') + '<div><b>Your visit: ' + esc(VISIT.day + ', ' + VISIT.time) + '</b> for ' + esc(VISIT.unit) + '. <a class="link" href="#visitpass">View your pass</a></div></div>' : '') +
      '<section class="pub-hero"><div class="stack"><h2>Hello ' + esc(first) + ', here ' + (homes.length === 1 ? 'is a home' : 'are ' + (['two', 'three', 'four', 'five'][homes.length - 2] || homes.length) + ' homes') + ' for you</h2><p>' + (who === 'Priya Sharma' ? '3 BHK, east facing, above the 10th floor, in Gachibowli. ' : R && R.wants ? esc(R.wants) + '. ' : '') + 'This page is private to you and works until ' + (R ? R.until : '11 January 2027') + '.</p><div class="row"><a class="btn btn--lime btn--lg" href="#roombook">' + ico('calendar') + (booked ? 'Change visit time' : 'Book a visit') + '</a></div></div>' + tower(homes[0].project || 'Skyline Towers') + '</section>' +
      (none ? alertBox('', 'None of these suit you? Tell Ravi what to look for in the box below.') : '') +
      '<div class="pub-cards">' + homes.map(function (u) {
        var v = s.like[u.no];
        return '<article class="card stack">' + btn('photos', tower('Photos of ' + u.no), 'pub-photo', ' data-u="' + u.no + '" aria-label="See photos of ' + u.no + '"') +
          '<div class="row row--between"><h3>' + u.no + '</h3><span class="tag tag--green">Available</span></div><p class="muted">' + u.where + '.</p><dl class="facts"><dt>Size</dt><dd>' + u.size + '</dd><dt>Price</dt><dd>' + (price ? u.price : 'Ask Ravi') + '</dd><dt>Why</dt><dd>' + u.why + '</dd></dl>' + (ai ? '<p class="note">' + u.pitch + '</p>' : '') +
          '<div class="row">' + btn('plan', ico('file') + 'Floor plan', '', ' data-u="' + u.no + '"') + btn('map', ico('pin') + 'Map') + '</div>' +
          '<div class="row" role="group" aria-label="Your view on ' + u.no + '"><button type="button" class="chip" data-act="like" data-u="' + u.no + '" data-v="yes" aria-pressed="' + (v === 'yes') + '">I like it</button><button type="button" class="chip" data-act="like" data-u="' + u.no + '" data-v="no" aria-pressed="' + (v === 'no') + '">Not for me</button>' + (v ? btn('undo', 'Undo', 'btn--ghost', ' data-u="' + u.no + '"') : '') + '</div>' +
          btn('book', 'Book a visit for ' + u.no, 'btn--primary btn--block', ' data-u="' + u.no + '"') + '</article>';
      }).join('') + '</div>' +
      '<div class="pub-two"><section class="card stack gap-md"><div class="card-head"><h3>Ask a question</h3>' + (ai ? '<span class="tag tag--violet">AI answers first</span>' : '') + '</div>' +
      (ai ? '<p class="note">An AI assistant may answer from Sunrise’s project details. Ravi sees every question and can reply himself.</p>' : '') +
      '<div class="stack pub-talk" aria-live="polite">' + s.thread.map(function (m) { return '<div class="bubble' + (m[0] === 'you' ? ' bubble--out' : '') + '">' + esc(m[1]) + '<span class="by">' + (m[0] === 'you' ? 'You' : m[0] === 'ai' ? 'AI assistant' : m[0] === 'wait' ? 'Sent to Ravi' : 'Ravi Kumar') + '</span></div>'; }).join('') + '</div>' +
      '<form class="stack" action="#" novalidate data-act="ask">' + err(s) + area(s, 'q', 'Your question', 'For example: is covered parking included?') + '<button type="submit" class="btn btn--primary">' + ico('send') + 'Send question</button></form></section>' +
      '<section class="card stack gap-md"><div class="card-head"><h3>Documents</h3></div><ul class="rows">' + [[(homes[0].project || 'Skyline Towers').replace(' Towers', '') + ' brochure.pdf', '4.2 MB'], ['Payment plan ' + homes[0].no + '.pdf', '180 KB'], ['RERA certificate.pdf', 'Sample document']].map(function (f) {
        return '<li><span class="tile tile--brand">' + ico('file') + '</span><span class="grow"><b>' + f[0] + '</b><span>' + f[1] + '</span></span>' + btn('doc', 'Open', '', ' data-u="' + f[0] + '"') + '</li>';
      }).join('') + '</ul></section></div></main>' +
      demo(chips, s.view) + foot('Prices are before taxes and registration. Availability can change until a unit is held.');
  }, {
    like: function (p, t) { var u = t.getAttribute('data-u'), v = t.getAttribute('data-v'); p.s.like[u] = v; p.draw(); say(v === 'yes' ? 'Noted. Ravi will see that you like ' + u + '.' : 'Noted. ' + u + ' is marked as not for you.'); },
    undo: function (p, t) { delete p.s.like[t.getAttribute('data-u')]; p.draw(); say('Removed your answer.'); },
    plan: function (p, t) { var u = t.getAttribute('data-u'); var h = roomHomes().filter(function (x) { return x.no === u; })[0]; open(u + ' floor plan', plan(u + ', ' + ((h && h.bhk) || '3 BHK')) + '<p class="muted">Room sizes are approximate. Sample drawing.</p>'); },
    photos: function (p, t) {
      var u = t.getAttribute('data-u'), shots = ['Tower from the road', 'Sample living room', 'View from the balcony'], i = 0;
      function show() { open(u + ' photos', tower(shots[i]) + '<p class="muted">Photo ' + (i + 1) + ' of 3. Real photos show here.</p>', '<button type="button" class="btn" data-act="prev">Back</button><button type="button" class="btn btn--primary" data-act="next">Next photo</button>', function (a) { i = (i + (a === 'next' ? 1 : 2)) % 3; show(); }); }
      show();
    },
    map: function () { var h = roomHomes()[0], at = (h && h.project) || 'Skyline Towers'; showMap(at + ', ' + ({ 'Green Meadows': 'Kondapur', 'Lake Vista': 'Narsingi' }[at] || 'Gachibowli') + ', Hyderabad'); },
    book: function (p, t) { var no = t.getAttribute('data-u'), u = roomHomes().filter(function (x) { return x.no === no; })[0]; VISIT.unit = no; VISIT.project = (u && u.project) || 'Skyline Towers'; if ((VISIT.buyer || 'Priya Sharma') !== p.s.who) VISIT.status = ''; VISIT.buyer = p.s.who; location.hash = 'roombook'; },
    doc: function (p, t) { var n = t.getAttribute('data-u'); open(n, '<div class="card stack"><h4>' + esc(n.replace('.pdf', '')) + '</h4><p class="muted">Page 1 preview. Sample content only.</p></div>', '<button type="button" class="btn" data-close>Close</button><button type="button" class="btn btn--primary" data-act="dl">Download</button>', function () { sheet.close(); window.vbFile.pdf(n, n.replace('.pdf', ''), ['Sample content only.']); }); },
    call: function () { open('Call Ravi', '<p>Your phone calls Sunrise Developers. Ravi Kumar picks up from 9 am to 7 pm.</p>'); },
    wa: function () { open('WhatsApp', '<p>WhatsApp opens a chat with Sunrise Developers, with this message filled in.</p><div class="wa"><p>Hello, I am looking at the homes you sent me.</p></div>'); },
    ask: function (p) {
      var s = p.s, q = s.q.trim(); s.err = q ? '' : 'Type your question first.'; if (s.err) return p.draw();
      s.thread.push(['you', q]); s.q = '';
      if (s.view === 'aioff' || !aiAnswers()) s.thread.push(['wait', 'Ravi will answer you here, usually within the day.']);
      else { var r = facts(q); s.thread.push(['ai', r.a]); }
      p.draw(); say('Question sent.');
    }
  });

  /* ================= book a visit ================= */
  var DAYS = [['Mon 14 Dec', 'Mon 14'], ['Tue 15 Dec', 'Tue 15'], ['Wed 16 Dec', 'Wed 16'], ['Sat 19 Dec', 'Sat 19'], ['Sun 20 Dec', 'Sun 20']];
  var FULL = { 'Mon 14 Dec': ['10:00 am', '5:00 pm'], 'Tue 15 Dec': ['11:30 am'], 'Wed 16 Dec': [], 'Sat 19 Dec': ['10:00 am', '12:30 pm'], 'Sun 20 Dec': ['10:00 am', '11:30 am', '12:30 pm', '3:30 pm', '4:30 pm', '5:00 pm'] };
  var TIMES = ['10:00 am', '11:30 am', '12:30 pm', '3:30 pm', '4:30 pm', '5:00 pm'];
  page('roombook', { view: 'pick', day: 'Sat 19 Dec', time: '', who: '2 people' }, function (s) {
    var full = FULL[s.day], allFull = full.length === TIMES.length;
    var head = brandBar('Sunrise Developers', 'Book a site visit', '<a class="btn" href="#room">' + ico('chevron-left') + 'Back</a>');
    var states = [['pick', 'Normal'], ['race', 'Slot taken while choosing']].concat(HELD);
    if (held(s.view)) return head + narrow(held(s.view, 'pick')) + demo(states, s.view) + foot();
    return head + narrow('<form class="card stack gap-md" action="#" novalidate data-act="confirm"><h2>' + (VISIT.status === 'booked' ? 'Change your visit' : 'Book a visit') + '</h2><p class="muted">' + esc(VISIT.project || 'Skyline Towers') + ', ' + esc(VISIT.unit) + '. Visits take about 45 minutes. Book at least 3 hours ahead.</p>' +
      err(s) + '<div class="field"><span class="label">Day</span>' + chips('day', DAYS, s.day, 'Day') + '</div><div class="field"><span class="label">Time</span>' +
      (allFull ? alertBox('amber', 'This day is full. Pick another day.') : '<div class="slots">' + TIMES.map(function (t) { var off = full.indexOf(t) >= 0; return '<button type="button" class="chip" data-act="time" data-v="' + t + '" aria-pressed="' + (s.time === t) + '"' + (off ? ' disabled aria-label="' + t + ', full"' : '') + '>' + t + '</button>'; }).join('') + '</div><span class="help">Crossed out times are full.</span>') + '</div>' +
      sel(s, 'who', 'How many are coming?', ['1 person', '2 people', '3 people', '4 or more']) + submit('Confirm visit', allFull ? ' disabled' : '') + '<p class="note">You get the same confirmation and reminders on WhatsApp as a visit booked by our team.</p></form>') +
      demo(states, s.view) + foot();
  }, {
    day: function (p, t) { p.s.day = t.getAttribute('data-v'); p.s.time = ''; p.s.err = ''; p.draw(); },
    time: function (p, t) { p.s.time = t.getAttribute('data-v'); p.s.err = ''; p.draw(); },
    confirm: function (p) {
      var s = p.s; if (!s.time) { s.err = 'Pick a time to continue.'; return p.draw(true); }
      if (s.view === 'race' && FULL[s.day].indexOf(s.time) < 0) { FULL[s.day].push(s.time); s.err = s.time + ' was just taken. Pick another time.'; s.time = ''; return p.draw(true); }
      s.err = '';
      busy(p.root.querySelector('form'), 'Booking your visit…', function () {
        VISIT.day = s.day; VISIT.time = s.time; VISIT.who = s.who; VISIT.status = 'booked'; s.time = ''; p.draw();
        PAGES.visitpass.s.view = 'pass';
        location.hash = 'visitpass'; say('Visit booked for ' + VISIT.day + ', ' + VISIT.time + '.');
      });
    },
    reset: function (p) { p.s.time = ''; }
  });

  /* ================= visit pass ================= */
  /* a real QR code (version 1, level L, up to 17 characters), so the gate can scan it */
  function qr(text) {
    var bits = [], n = 21, put = function (val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    put(4, 4); put(text.length, 8); text.split('').forEach(function (c) { put(c.charCodeAt(0), 8); });
    put(0, 4); while (bits.length % 8) bits.push(0);
    var data = []; for (var i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (var k = 0; data.length < 19; k++) data.push(k % 2 ? 17 : 236);
    var mul = function (a, b) { var r = 0; for (var j = 7; j >= 0; j--) { r = (r << 1) ^ ((r >> 7) * 285); if ((b >> j) & 1) r ^= a; } return r; };
    var gen = [1], root = 1;
    for (var g = 0; g < 7; g++) { var nx = gen.concat(0); for (var j = 0; j < gen.length; j++) nx[j + 1] ^= mul(gen[j], root); gen = nx; root = mul(root, 2); }
    var rem = data.concat([0, 0, 0, 0, 0, 0, 0]);
    for (var a = 0; a < data.length; a++) { var f = rem[a]; if (f) for (var c = 0; c < gen.length; c++) rem[a + c] ^= mul(gen[c], f); }
    var all = data.concat(rem.slice(data.length)), m = {}, set = function (x, y, on) { if (x >= 0 && y >= 0 && x < n && y < n) m[x + ',' + y] = on ? 1 : 0; };
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (o) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var r = Math.max(Math.abs(dx), Math.abs(dy)); set(o[0] + dx, o[1] + dy, r !== 2 && r !== 4); } });
    for (var t = 8; t < n - 8; t++) { set(t, 6, t % 2 === 0); set(6, t, t % 2 === 0); }
    var bit = function (q) { return (0x77c4 >> q) & 1; };
    for (var q = 0; q < 6; q++) set(8, q, bit(q));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (var q2 = 9; q2 < 15; q2++) set(14 - q2, 8, bit(q2));
    for (var h = 0; h < 8; h++) set(n - 1 - h, 8, bit(h));
    for (var h2 = 8; h2 < 15; h2++) set(8, n - 15 + h2, bit(h2));
    set(8, n - 8, 1);
    var at = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < n; vert++) for (var side = 0; side < 2; side++) {
        var x = right - side, y = ((right + 1) & 2) === 0 ? n - 1 - vert : vert;
        if ((x + ',' + y) in m) continue;
        var on = at < all.length * 8 ? (all[at >> 3] >> (7 - (at & 7))) & 1 : 0; at++;
        m[x + ',' + y] = on ^ ((x + y) % 2 === 0 ? 1 : 0);
      }
    }
    var path = Object.keys(m).filter(function (key) { return m[key]; }).map(function (key) { var p = key.split(','); return 'M' + p[0] + ' ' + p[1] + 'h1v1h-1z'; }).join('');
    return '<svg class="pub-qr" viewBox="-4 -4 ' + (n + 8) + ' ' + (n + 8) + '" shape-rendering="crispEdges" role="img" aria-label="QR code for visit pass ' + esc(text) + '"><path fill="currentColor" d="' + path + '"/></svg>';
  }
  page('visitpass', { view: 'pass' }, function (s) {
    var inner = held(s.view, 'pass') || (s.view === 'pass' ? '<div class="card stack gap-md pub-pass"><div class="row row--between"><h2>Visit pass</h2><span class="tag tag--green">Confirmed</span></div>' + qr(CODE) + '<p class="pub-code">' + CODE + '</p><p class="note">Show this code at the gate. If it will not scan, read it out.</p>' +
      '<dl class="facts"><dt>Project</dt><dd>' + esc(VISIT.project && VISIT.project !== 'Skyline Towers' ? VISIT.project : 'Skyline Towers, Gachibowli') + '</dd><dt>Unit</dt><dd>' + esc(VISIT.unit) + '</dd><dt>When</dt><dd>' + esc(VISIT.day + ', ' + VISIT.time) + '</dd><dt>Coming</dt><dd>' + esc(VISIT.who) + '</dd><dt>You will meet</dt><dd>Ravi Kumar</dd></dl>' +
      btn('map', ico('pin') + 'Open map', 'btn--primary btn--lg btn--block') + '<div class="row">' + btn('cal', ico('calendar') + 'Add to calendar') + '<a class="btn" href="#roombook">Change time</a>' + btn('cancel', 'Cancel visit', 'btn--danger') + '</div></div>'
      : s.view === 'used' ? '<div class="card">' + state('check', 'You are checked in', 'Ravi Kumar has been told you are here. Please wait at the sales office.') + '</div>'
        : '<div class="card">' + state('x', 'This visit is cancelled', 'The pass no longer works. Book a new time whenever you like.', '<a class="btn btn--primary" href="#roombook">Book a new time</a>') + '</div>');
    return brandBar('Sunrise Developers', 'Your site visit', '<a class="btn" href="#room">Your homes</a>') + narrow(inner) + demo([['pass', 'Pass'], ['used', 'Checked in'], ['cancelled', 'Cancelled']].concat(HELD), s.view) + foot();
  }, {
    map: function () { showMap('Skyline Towers site office, Gachibowli, Hyderabad'); },
    cal: function () {
      var t = VISIT.time.match(/(\d+):(\d+) (am|pm)/), hh = (+t[1] % 12) + (t[3] === 'pm' ? 12 : 0), at = '202612' + ('0' + VISIT.day.split(' ')[1]).slice(-2) + 'T';
      var two = function (x) { return ('0' + x).slice(-2); }, end = hh * 60 + (+t[2]) + 45;
      download('site-visit-' + CODE + '.ics', 'text/calendar', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VelBEE//Visit pass//EN', 'BEGIN:VEVENT', 'UID:' + CODE + '@sunrise.velbee.com', 'DTSTAMP:20261213T090000', 'DTSTART:' + at + two(hh) + t[2] + '00', 'DTEND:' + at + two(Math.floor(end / 60)) + two(end % 60) + '00', 'SUMMARY:Site visit, Skyline Towers ' + VISIT.unit, 'LOCATION:Skyline Towers site office\\, Gachibowli', 'DESCRIPTION:Pass code ' + CODE, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'));
      say('Calendar file for ' + VISIT.day + ', ' + VISIT.time + ' downloaded.');
    },
    cancel: function (p) { U.ask('Cancel this visit?', 'Your ' + VISIT.day + ', ' + VISIT.time + ' slot is freed and the pass stops working.', 'Cancel visit', function () { VISIT.status = ''; p.s.view = 'cancelled'; p.draw(true); say('Visit cancelled.'); }); }
  });

  /* ================= expired link: shows nothing about any company or buyer ================= */
  page('linkexpired', { view: 'expired' }, function (s) {
    var m = { expired: ['clock', 'This link has expired', 'Ask the person who sent it for a new one.'], revoked: ['lock', 'This link is no longer available', 'Ask the person who sent it for a new one.'], invalid: ['alert', 'This link does not work', 'Check that you copied the whole link, or ask for it again.'] }[s.view];
    return narrow('<div class="card">' + state(m[0], m[1], m[2], btn('retry', 'Try again'), true) + '</div>') + demo([['expired', 'Expired'], ['revoked', 'Revoked'], ['invalid', 'Invalid']], s.view);
  }, { retry: function () { say('The link still does not work. Ask for a new one.'); } });

  /* ================= channel partner portal (no money fields) ================= */
  var STAGE = { New: 'blue', Contacted: 'teal', 'Visit booked': 'amber', 'Visit done': 'violet', Negotiation: 'orange', Booked: 'green', Lost: '' };
  var P = {
    view: 'home', tab: 'leads', q: '', password: '',email: 'anil@partner.example', you: 'Anil Kumar', mobile: '98480 22110', agree: false,
    name: '', bphone: '', project: 'Skyline Towers', home: '3 BHK', note: '', consent: false,
    leads: [['Deepa Nair', 'Skyline Towers', 'Visit booked', '2 Dec'], ['Farhan Ali', 'Green Meadows', 'Negotiation', '21 Nov'], ['Lakshmi Iyer', 'Skyline Towers', 'Contacted', '9 Dec'], ['Vikram Shah', 'Lake Vista', 'Booked', '14 Oct'], ['Nisha Verma', 'Skyline Towers', 'New', '12 Dec']],
    claims: [['Deepa Nair', '2 Dec', 'Accepted', 'green', 'Yours until 31 January'], ['Rohit Menon', '10 Dec', 'Being checked', 'amber', 'Another claim on this buyer is open. The builder decides.'], ['Suman Das', '18 Nov', 'Not accepted', 'red', 'This buyer was already registered with the builder.']],
    notices: [['Deepa Nair moved to Visit booked', 'Today, 9:05 am', true], ['Farhan Ali moved to Negotiation', 'Yesterday', true], ['Claim for Suman Das was not accepted', '19 Nov', false]]
  };
  function portalHome(s) {
    var unread = s.notices.filter(function (n) { return n[2]; }).length, body;
    var tabs = '<div class="tabs" role="tablist" aria-label="Partner portal">' + [['leads', 'My buyers'], ['refer', 'Refer'], ['claims', 'Claims'], ['notices', 'Notices' + (unread ? ' (' + unread + ')' : '')]].map(function (t) { return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (s.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (s.tab === 'leads') {
      var rows = s.leads.filter(function (l) { return (l[0] + ' ' + l[1] + ' ' + l[2]).toLowerCase().indexOf(s.q.toLowerCase()) >= 0; });
      body = !s.leads.length ? '<div class="card">' + state('users', 'No buyers yet', 'Refer a buyer and you can follow the stage here.', btn('tab', 'Refer a buyer', 'btn--primary', ' data-v="refer"')) + '</div>'
        : '<div class="card stack gap-md">' + inp(s, 'q', 'Search your buyers', ' type="search" placeholder="Name, project or stage"') + '<div data-leads>' + leadRows(rows) + '</div><p class="note">You see the stage only. The sales team handles calls, visits and prices.</p></div>';
    } else if (s.tab === 'refer') body = '<form class="card stack gap-md" action="#" novalidate data-act="refer"><h3>Refer a buyer</h3>' + err(s) + '<div class="form-grid">' + inp(s, 'name', 'Buyer name') + phone(s, 'bphone', 'Buyer phone') + sel(s, 'project', 'Project', ['Skyline Towers', 'Green Meadows', 'Lake Vista']) + sel(s, 'home', 'Home type', ['2 BHK', '3 BHK', '4 BHK']) + '</div>' + area(s, 'note', 'Note for the sales team (optional)') + chk(s, 'consent', 'The buyer agreed that Sunrise Developers may contact them') + submit('Send referral') + '</form>';
    else if (s.tab === 'claims' && !s.claims.length) body = '<div class="card">' + state('file', 'No claims yet', 'A claim is made each time you refer a buyer.') + '</div>';
    else if (s.tab === 'notices' && !s.notices.length) body = '<div class="card">' + state('bell', 'No notices yet', 'You are told here when a buyer moves a stage.') + '</div>';
    else if (s.tab === 'claims') body ='<div class="card"><div class="card-head"><h3>My claims</h3><span class="tag tag--line">' + s.claims.length + '</span></div><ul class="rows pub-claims">' + s.claims.map(function (c, i) { return '<li><span class="grow"><b>' + esc(c[0]) + '</b><span>Sent ' + c[1] + '. ' + c[4] + '</span></span><span class="tag tag--' + c[3] + '">' + c[2] + '</span>' + btn('claim', 'Open', '', ' data-i="' + i + '"') + '</li>'; }).join('') + '</ul></div>';
    else body = '<div class="card"><div class="card-head"><h3>Notices</h3>' + (unread ? btn('read', 'Mark all read') : '<span class="tag tag--line">All read</span>') + '</div><ul class="rows">' + s.notices.map(function (n) { return '<li' + (n[2] ? ' class="is-new"' : '') + '><span class="tile tile--brand">' + ico('bell') + '</span><span class="grow"><b>' + esc(n[0]) + '</b><span>' + n[1] + '</span></span></li>'; }).join('') + '</ul></div>';
    return tabs + body;
  }
  function leadRows(rows) {
    return rows.length ? '<ul class="rows">' + rows.map(function (l) { return '<li><span class="avatar avatar--blue">' + esc(l[0].split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()) + '</span><span class="grow"><b>' + esc(l[0]) + '</b><span>' + esc(l[1]) + ', sent ' + l[3] + '</span></span><span class="tag' + (STAGE[l[2]] ? ' tag--' + STAGE[l[2]] : '') + '">' + l[2] + '</span></li>'; }).join('') + '</ul>' : state('search', 'No buyer matches', 'Try a shorter name.');
  }
  page('portal', P, function (s) {
    var v = s.view, main, inside = v === 'home' || v === 'fresh', head = brandBar('Sunrise Developers', 'Partner portal', inside ? '<span class="pub-hide">Anil Kumar, Anil Realty</span>' + btn('out', ico('logout') + 'Sign out') : '');
    if (inside) main = '<main class="pub-main pub-wrap pub-mid">' + portalHome(v === 'fresh' ? Object.assign({}, s, { leads: [], claims: [], notices: [] }) : s) + '</main>';
    else if (held(v)) main = narrow(held(v, 'home'));
    else if (v === 'invite')main = narrow('<form class="card stack gap-md" action="#" novalidate data-act="accept"><h2>Join as a channel partner</h2><p class="muted">Sunrise Developers invited anil@partner.example. You will see only the buyers you refer.</p>' + err(s) + inp(s, 'you', 'Your name') + phone(s, 'mobile', 'Phone') + pass(s, 'password', 'Set a password', PASS_HELP) + chk(s, 'agree', 'I accept the <a class="link" href="#legal">terms</a>') + submit('Accept invite') + '</form>');
    else if (v === 'signin') main = narrow('<form class="card stack gap-md" action="#" novalidate data-act="signin"><h2>Partner sign in</h2>' + err(s) + inp(s, 'email', 'Email', ' type="email"') + pass(s, 'password', 'Password') + submit('Sign in') + '<a class="link" href="#forgot">Forgot password?</a></form>');
    else main = narrow('<div class="card">' + (v === 'expired' ? state('clock', 'This invite has expired', 'Ask your contact at Sunrise Developers to invite you again.', '', true) : state('lock', 'Your partner access is paused', 'Your referrals are kept. Ask your contact at Sunrise Developers about it.', btn('state', 'Back to sign in', '', ' data-v="signin"'), true)) + '</div>');
    return head + main + demo([['invite', 'Invite'], ['signin', 'Sign in'], ['home', 'Signed in'], ['fresh', 'No buyers yet'], ['expired', 'Invite expired'], ['paused', 'Paused']].concat(HELD), v) + foot();
  }, {
    tab: function (p, t) { p.s.tab = t.getAttribute('data-v'); p.s.err = ''; p.draw(); },
    input: function (p, t) { if (t.name !== 'q') return; var s = p.s; p.root.querySelector('[data-leads]').innerHTML = leadRows(s.leads.filter(function (l) { return (l[0] + ' ' + l[1] + ' ' + l[2]).toLowerCase().indexOf(s.q.toLowerCase()) >= 0; })); },
    accept: function (p) { var s = p.s; s.err = !s.you.trim() ? 'Enter your name.' : !okPhone(s.mobile) ? 'Enter all 10 digits of the phone number.' : !okPass(s.password) ? 'Make the password stronger: ' + PASS_HELP : !s.agree ? 'Tick the box to accept the terms.' : ''; if (s.err) return p.draw(true); s.view = 'home'; s.tab = 'leads'; p.draw(true); say('Welcome. You can refer your first buyer now.'); },
    signin: function (p) { var s = p.s; s.err = !okEmail(s.email) || !s.password ? 'Enter your email and password.' : s.password === 'wrong' ? 'The email or password is not right. Check both and try again.' : ''; if (s.err) return p.draw(true); s.view = 'home'; p.draw(true); say('Signed in.'); },
    out: function (p) { p.s.view = 'signin'; p.s.err = ''; p.draw(true); say('You are signed out.'); },
    refer: function (p) {
      var s = p.s; s.err = !s.name.trim() ? 'Enter the buyer name.' : !okPhone(s.bphone) ? 'Enter all 10 digits of the buyer phone.' : !s.consent ? 'Ask the buyer first, then tick the box.' : '';
      if (s.err) return p.draw(true);
      var name = s.name.trim(), dup = s.bphone.replace(/\D/g, '') === '9849012345';
      if (dup) s.claims.unshift([name, '13 Dec', 'Being checked', 'amber', 'This phone is already registered. The builder decides.']);
      else { s.leads.unshift([name, s.project, 'New', '13 Dec']); s.claims.unshift([name, '13 Dec', 'Accepted', 'green', 'Yours until 13 March']); }
      s.notices.unshift([dup ? 'Claim for ' + name + ' is being checked' : name + ' was registered to you', 'Just now', true]);
      s.view = 'home'; s.name = ''; s.bphone = ''; s.note = ''; s.consent = false; s.tab = dup ? 'claims' : 'leads'; s.q = ''; p.draw(true);
      say(dup ? 'Sent. This buyer needs a check first.' : 'Referral sent for ' + name + '.');
    },
    claim: function (p, t) { var c = p.s.claims[+t.getAttribute('data-i')]; open('Claim for ' + c[0], '<dl class="facts"><dt>Sent</dt><dd>' + c[1] + '</dd><dt>Status</dt><dd>' + c[2] + '</dd><dt>Note</dt><dd>' + esc(c[4]) + '</dd></dl>'); },
    read: function (p) { p.s.notices.forEach(function (n) { n[2] = false; }); p.draw(); say('All notices marked as read.'); }
  });

  /* ================= maintenance and suspended ================= */
  page('maintenance', { view: 'on' }, function (s) {
    var inner = s.view === 'on' ? state('refresh', 'VelBEE is being updated', 'We expect to be back by 11:30 pm today. Your data is safe. Buyer links and forms also wait until then.', btn('check', 'Check again', 'btn--primary btn--lg'))
      : state('check', 'VelBEE is back', 'Thank you for waiting.', '<a class="btn btn--primary btn--lg" href="#signin">Sign in</a>');
    return velHead() + narrow('<div class="card" aria-live="polite">' + inner + (s.checked && s.view === 'on' ? '<p class="note pub-center">Checked just now. Still updating.</p>' : '') + '</div>') + demo([['on', 'Updating'], ['back', 'Back']], s.view) + foot();
  }, { check: function (p) { p.s.checked = true; p.draw(); say('Still updating. Try again in a few minutes.'); }, reset: function (p) { p.s.checked = false; } });

  page('suspended', { view: 'member', msg: '' }, function (s) {
    var inner = s.view === 'sent' ? state('check', 'Message sent', 'VelBEE support will reply to your email.', btn('state', 'Back', '', ' data-v="owner"'))
      : s.view === 'member' ? state('lock', 'Sunrise Developers is paused', 'The workspace cannot be opened for now. Nothing has been deleted. Ask your company owner to contact VelBEE.', '<a class="btn btn--primary btn--lg" href="#signedout">Sign out</a>', true)
        : '<form class="stack gap-md" action="#" novalidate data-act="send">' + state('lock', 'Your company is paused', 'Your team cannot open the workspace. Data is kept. Check billing first, or write to support.', '', true) + '<a class="btn btn--block" href="#billing">Open billing</a>' + err(s) + area(s, 'msg', 'Message to VelBEE support', 'Tell us what you need') + submit('Send message') + '<a class="link" href="#signedout">Sign out</a></form>';
    return velHead() + narrow('<div class="card">' + inner + '</div>') + demo([['member', 'Team member'], ['owner', 'Company owner']], s.view === 'sent' ? 'owner' : s.view) + foot();
  }, { send: function (p) { var s = p.s; s.err = s.msg.trim() ? '' : 'Write a short message first.'; if (s.err) return p.draw(); s.msg = ''; s.view = 'sent'; p.draw(true); } });

  /* ================= website chat, as a visitor sees it ================= */
  function chatHtml(c, cfg) {
    if (!c.open) return '<button type="button" class="btn btn--primary btn--lg pub-launch" data-act="copen">' + ico('chat') + cfg.launch + '</button>';
    var body;
    if (c.mode === 'aioff') body = '<div class="pub-chat-body">' + (c.left ? state('check', 'Thank you', 'Our team will call you back today.') : '<div class="bubble">Leave your number and we will call you.</div>') + '</div>' +
      (c.left ? '' : '<form class="composer" action="#" novalidate data-act="cleave">' + (c.err ? alertBox('red', esc(c.err), true) : '') + '<input class="input" name="cname" placeholder="Your name" aria-label="Your name" autocomplete="off" value="' + esc(c.cname) + '"><input class="input" name="cphone" type="tel" placeholder="10 digit phone" aria-label="Your phone" autocomplete="off" value="' + esc(c.cphone) + '"><button type="submit" class="btn btn--primary">Ask for a call</button></form>');
    else {
      var step = cfg.steps[c.step];
      body = '<div class="pub-chat-body" aria-live="polite">' + (c.mode === 'after' ? alertBox('amber', 'Our office is closed. The assistant can still help, and a person replies from 9 am.') : '') +
        c.log.map(function (m) { return '<div class="bubble' + (m[0] === 'you' ? ' bubble--out' : '') + '">' + esc(m[1]) + (m[0] === 'you' ? '' : '<span class="by">' + (m[0] === 'ai' ? 'AI assistant' : 'Team') + '</span>') + '</div>'; }).join('') +
        (step && step.opts ? '<div class="row">' + step.opts.map(function (o) { return '<button type="button" class="chip" data-act="copt" data-v="' + esc(o) + '" aria-pressed="false">' + esc(o) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
        '<form class="composer" action="#" novalidate data-act="' + (step && step.contact ? 'ccontact' : 'csend') + '">' + (c.err ? alertBox('red', esc(c.err), true) : '') +
        (step && step.contact ? '<input class="input" name="cname" placeholder="Your name" aria-label="Your name" autocomplete="off" value="' + esc(c.cname) + '"><input class="input" name="cphone" type="tel" placeholder="10 digit phone" aria-label="Your phone" autocomplete="off" value="' + esc(c.cphone) + '"><label class="check pub-check"><input type="checkbox" name="cok"' + (c.cok ? ' checked' : '') + '><span>' + cfg.consent + '</span></label><button type="submit" class="btn btn--primary">Share my details</button>'
          : '<div class="row pub-send"><input class="input" name="ctext" placeholder="Type a message" aria-label="Type a message" autocomplete="off" value="' + esc(c.ctext) + '"><button type="submit" class="icon-btn" aria-label="Send">' + ico('send') + '</button></div>') +
        (c.hand ? '' : '<button type="button" class="btn btn--ghost" data-act="chand">Talk to a person</button>') + '</form>';
    }
    return '<section class="pub-chat" aria-label="Chat"><header><div class="grow"><b>' + cfg.title + '</b><span>' + (c.mode === 'aioff' ? 'We call you back' : c.hand ? 'A person will reply here' : 'You are chatting with an AI assistant') + '</span></div><button type="button" class="icon-btn icon-btn--plain" data-act="cclose" aria-label="Close chat">' + ico('x') + '</button></header>' + body + '</section>';
  }
  function chatNew(cfg, mode) { return { open: true, mode: mode || 'on', step: 0, log: [['ai', cfg.steps[0].ask]], ctext: '', cname: '', cphone: '', cok: false, err: '', hand: false, left: false, ans: {} }; }
  function chatActs(cfg, extra) {
    function next(c, said) {
      var step = cfg.steps[c.step];
      if (said) c.log.push(['you', said]);
      c.ans[step.key] = said; c.step++; if (cfg.steps[c.step]) c.log.push(['ai', cfg.steps[c.step].ask]);
    }
    function redraw(p) { p.draw(); var b = p.root.querySelector('.pub-chat-body'); if (b) b.scrollTop = b.scrollHeight; }
    var a = {
      input: function (p, t) { var c = p.s.chat; if (/^c(text|name|phone)$/.test(t.name)) c[t.name] = t.value; if (t.name === 'cok') c.cok = t.checked; },
      change: function (p, t) { if (t.name === 'cok') p.s.chat.cok = t.checked; },
      copen: function (p) { p.s.chat.open = true; redraw(p); },
      cclose: function (p) { p.s.chat.open = false; p.draw(); },
      copt: function (p, t) { var c = p.s.chat; c.err = ''; next(c, t.getAttribute('data-v')); if (cfg.done) cfg.done(p, c); redraw(p); },
      csend: function (p) {
        var c = p.s.chat, q = c.ctext.trim(); if (!q) { c.err = 'Type a message first.'; return redraw(p); }
        c.err = ''; c.ctext = ''; c.log.push(['you', q]);
        var r = cfg.answer(q); c.log.push(['ai', r.a]); if (r.hand) c.hand = true; redraw(p);
      },
      chand: function (p) { var c = p.s.chat; c.hand = true; c.log.push(['you', 'I want to talk to a person.']); c.log.push(['ai', c.mode === 'after' ? 'I have passed this on. A person replies from 9 am.' : 'I have asked a person to join. They reply here, usually within 5 minutes.']); redraw(p); },
      ccontact: function (p) {
        var c = p.s.chat; c.err = !c.cname.trim() ? 'Enter your name.' : !okPhone(c.cphone) ? 'Enter all 10 digits of your phone.' : !c.cok ? 'Tick the box so we can contact you.' : '';
        if (c.err) return redraw(p);
        next(c, c.cname + ', +91 ' + c.cphone); if (cfg.done) cfg.done(p, c); redraw(p);
      },
      cleave: function (p) { var c = p.s.chat; c.err = !c.cname.trim() ? 'Enter your name.' : !okPhone(c.cphone) ? 'Enter all 10 digits of your phone.' : ''; if (!c.err) c.left = true; redraw(p); },
      reset: function (p) { p.s.chat = chatNew(cfg, p.s.view === 'on' ? 'on' : p.s.view); }
    };
    Object.keys(extra || {}).forEach(function (k) { a[k] = extra[k]; });
    return a;
  }
  var BUYCHAT = {
    launch: 'Chat with us', title: 'Sunrise Developers', consent: 'Sunrise Developers may call or WhatsApp me about this enquiry',
    steps: [
      { key: 'home', ask: 'Hello. I am an AI assistant for Sunrise Developers. How many bedrooms do you need?', opts: ['2 BHK', '3 BHK', '4 BHK'] },
      { key: 'budget', ask: 'What budget do you have in mind?', opts: ['₹80 L to ₹1 Cr', '₹1 Cr to ₹1.25 Cr', 'Above ₹1.25 Cr'] },
      { key: 'place', ask: 'Which area do you prefer?', opts: ['Gachibowli', 'Kondapur', 'Kokapet', 'Any'] },
      { key: 'contact', ask: 'Share your name and phone so our team can send you matching homes.', contact: true },
      { key: 'visit', ask: 'Thank you. Would you like to see the site?', opts: ['Book a visit', 'Call me first'] },
      { key: 'end', ask: 'Done. You can ask me anything else about the project.' }
    ],
    answer: function (q) {
      if (/discount|offer|reduce|possession|loan|guarantee/i.test(q)) return { hand: true, a: 'I cannot promise that. I have asked a person to answer you here.' };
      if (/price|cost|rate/i.test(q)) return { a: '3 BHK homes at Skyline Towers start at ₹1.01 Cr, before taxes and registration.' };
      if (/where|location|address|map/i.test(q)) return { a: 'Skyline Towers is in Gachibowli, Hyderabad.' };
      if (/park/i.test(q)) return { a: 'Each 3 BHK comes with one covered parking space.' };
      return { hand: true, a: 'I do not know that one. I have asked a person to answer you here.' };
    },
    done: function (p, c) { if (c.ans.visit === 'Book a visit' && c.step === 5) { c.ans.visit = ''; location.hash = 'roombook'; say('Pick a day and time.'); } }
  };
  page('buyerchat', { view: 'on', chat: (function () { var c = chatNew(BUYCHAT); c.open = false; return c; })() }, function (s) {
    var chat = aiAnswers() ? s.chat : Object.assign({}, s.chat, { mode: 'aioff' });
    return brandBar('Sunrise Developers', 'sunrise.example', btn('info', 'Projects', 'btn--ghost pub-hide') + btn('info', 'Contact us')) +
      '<main class="pub-main pub-wrap"><section class="pub-hero"><div class="stack"><h2>3 BHK homes in Gachibowli</h2><p>Skyline Towers. East facing homes from ₹1.01 Cr. Possession as per the RERA date.</p><div class="row">' + btn('copen', 'Ask about this project', 'btn--lime btn--lg') + '</div></div>' + tower('Skyline Towers') + '</section>' +
      '<div class="pub-cards">' + [['2 BHK', '1,180 sq ft', '₹78 L onwards'], ['3 BHK', '1,580 sq ft', '₹1.01 Cr onwards'], ['4 BHK', '2,400 sq ft', '₹1.6 Cr onwards']].map(function (x) { return '<article class="card stack">' + plan(x[0]) + '<h3>' + x[0] + '</h3><p class="muted">' + x[1] + ', ' + x[2] + '</p></article>'; }).join('') + '</div></main>' +
      demo([['on', 'Office open'], ['after', 'After hours'], ['aioff', 'AI off']], s.view) + foot() + chatHtml(chat, BUYCHAT);
  }, chatActs(BUYCHAT, { info: function () { open('Sunrise Developers', '<p>This stands for the builder’s own website. The chat button in the corner is the VelBEE widget.</p>'); } }));

  /* ================= demo booking (contact page and ads page) ================= */
  var DEMODAYS = [['Mon 14 Dec', 'Mon 14'], ['Tue 15 Dec', 'Tue 15'], ['Wed 16 Dec', 'Wed 16'], ['Thu 17 Dec', 'Thu 17']];
  var DEMOTIMES = ['10:00 am', '11:00 am', '12:00 pm', '2:30 pm', '4:00 pm', '5:30 pm'];
  var DEMOFULL = { 'Mon 14 Dec': ['10:00 am', '11:00 am'], 'Tue 15 Dec': ['4:00 pm'], 'Wed 16 Dec': [], 'Thu 17 Dec': ['12:00 pm'] };
  function demoState() { return { done: false, day: 'Tue 15 Dec', time: '', you: '', company: '', mobile: '', email: '', team: '1 to 5 people', ok: false, err: '' }; }
  function demoForm(s) {
    var f = s.f;
    if (f.done) return '<div class="card stack gap-md" aria-live="polite">' + state('check', 'Your demo is booked', esc(f.day + ', ' + f.time) + '. We call +91 ' + esc(f.mobile) + ' to confirm, then send the meeting link.') + '<div class="row pub-center-row">' + btn('dchange', 'Change time') + btn('dcancel', 'Cancel demo', 'btn--danger') + '</div></div>';
    return '<form class="card stack gap-md" action="#" novalidate data-act="dbook"><h3>Book a 30 minute demo</h3>' + err(f) + '<div class="field"><span class="label">Day</span>' + chips('dday', DEMODAYS, f.day, 'Day') + '</div><div class="field"><span class="label">Time (India)</span><div class="slots">' +
      DEMOTIMES.map(function (t) { var off = DEMOFULL[f.day].indexOf(t) >= 0; return '<button type="button" class="chip" data-act="dtime" data-v="' + t + '" aria-pressed="' + (f.time === t) + '"' + (off ? ' disabled aria-label="' + t + ', taken"' : '') + '>' + t + '</button>'; }).join('') + '</div></div>' +
      '<div class="form-grid">' + inp(f, 'you', 'Your name') + inp(f, 'company', 'Company') + phone(f, 'mobile', 'Phone') + inp(f, 'email', 'Work email', ' type="email"') + '</div>' + sel(f, 'team', 'Sales team size', ['1 to 5 people', '6 to 20 people', '21 to 75 people', 'More than 75']) +
      chk(f, 'ok', 'VelBEE may call, WhatsApp or email me about this demo') + submit('Book demo') + '</form>';
  }
  function demoKeep(p, t) { if (t.name && t.name in p.s.f) p.s.f[t.name] = t.type === 'checkbox' ? t.checked : t.value; }
  var demoActs = {
    dday: function (p, t) { p.s.f.day = t.getAttribute('data-v'); p.s.f.time = ''; p.s.f.err = ''; p.draw(); },
    dtime: function (p, t) { p.s.f.time = t.getAttribute('data-v'); p.s.f.err = ''; p.draw(); },
    dbook: function (p) {
      var f = p.s.f; f.err = !f.time ? 'Pick a time for the demo.' : !f.you.trim() ? 'Enter your name.' : !f.company.trim() ? 'Enter your company.' : !okPhone(f.mobile) ? 'Enter all 10 digits of your phone.' : !okEmail(f.email) ? 'Enter your work email.' : !f.ok ? 'Tick the box so we can contact you.' : '';
      if (!f.err) f.done = true;
      p.draw(); var at = p.root.querySelector('[data-demo]'); if (at) at.scrollIntoView({ block: 'start' });
      if (f.done) say('Demo booked for ' + f.day + ', ' + f.time + '.');
    },
    dchange: function (p) { p.s.f.done = false; p.s.f.time = ''; p.draw(); },
    dcancel: function (p) { U.ask('Cancel this demo?', 'The time is freed. You can book again here.', 'Cancel demo', function () { p.s.f = demoState(); p.draw(); say('Demo cancelled.'); }); }
  };
  var SITECHAT = {
    launch: 'Ask a question', title: 'VelBEE assistant', consent: 'VelBEE may contact me about a demo',
    steps: [
      { key: 'who', ask: 'Hello. I am an AI assistant for VelBEE. Are you a builder or a broker?', opts: ['Builder', 'Broker'] },
      { key: 'want', ask: 'What would you like help with?', opts: ['Following up leads', 'Site visits', 'Unit inventory'] },
      { key: 'contact', ask: 'Share your name and phone and I will book you a demo.', contact: true },
      { key: 'slot', ask: 'Which time suits you?', opts: ['Tue 15 Dec, 11:00 am', 'Wed 16 Dec, 2:30 pm', 'Thu 17 Dec, 5:30 pm'] },
      { key: 'end', ask: 'Your demo is booked. We will call to confirm.' }
    ],
    answer: function (q) {
      if (/price|cost|plan/i.test(q)) return { a: 'Plans start at ₹1,999 a month, plus GST.' };
      if (/discount|free|custom/i.test(q)) return { hand: true, a: 'I cannot promise that. A person will answer you here.' };
      if (/commission/i.test(q)) return { a: 'VelBEE does not calculate or pay commission.' };
      return { hand: true, a: 'I do not know that one. A person will answer you here.' };
    },
    done: function (p, c) { if (c.ans.slot && c.step === 4 && !p.s.f.done) { var x = c.ans.slot.split(', '), f = p.s.f; f.day = x[0]; f.time = x[1]; f.you = c.cname; f.mobile = c.cphone; f.done = true; } }
  };
  function siteChat() { var c = chatNew(SITECHAT); c.open = false; return c; }
  var bookActs = chatActs(SITECHAT, demoActs);
  var bookIn = bookActs.input, bookCh = bookActs.change;
  bookActs.input = function (p, t) { bookIn(p, t); demoKeep(p, t); };
  bookActs.change = function (p, t) { bookCh(p, t); demoKeep(p, t); };
  bookActs.reset = function (p) { p.s.f = demoState(); p.s.chat = siteChat(); if (p.s.view === 'booked') { var f = p.s.f; f.done = true; f.time = '11:00 am'; f.mobile = '98480 11223'; } };
  page('bookdemo', { view: 'form', f: demoState(), chat: siteChat() }, function (s) {
    return velHead('<a class="btn" href="#signin">Sign in</a>') + '<main class="pub-main pub-wrap"><div class="pub-two pub-two--lead"><section class="pub-hero pub-hero--stack"><h2>See VelBEE with your own kind of leads</h2><p>Thirty minutes with a person. Bring your questions about enquiries, site visits and units.</p>' +
      '<ul class="pub-points">' + ['A walk through one lead, from enquiry to booking', 'Your questions, answered plainly', 'No card and no payment to book'].map(function (x) { return '<li>' + ico('check') + '<span>' + x + '</span></li>'; }).join('') + '</ul>' + tower('Built for Indian real estate') + '</section><div data-demo>' + demoForm(s) + '</div></div></main>' +
      demo([['form', 'Booking form'], ['booked', 'Booked']], s.view) + foot() + chatHtml(s.chat, SITECHAT);
  }, bookActs);

  page('adsite', { view: 'ask', f: demoState(), faq: 0 }, function (s) {
    var FAQ = [['Do I need to change my phone number?', 'No. You keep your numbers. We show you the options in the demo.'], ['Is AI required?', 'No. Every screen works with AI off.'], ['Who can see my leads?', 'Only the people you give access to.']];
    return velHead(btn('jump', 'Book a demo', 'btn--primary')) + '<main class="pub-main pub-wrap">' +
      '<div class="pub-two pub-two--lead"><section class="pub-hero pub-hero--stack"><h2>Stop losing site visit enquiries</h2><p>VelBEE puts every enquiry from ads, portals and WhatsApp in one list, with a next call for each.</p>' +
      '<div class="card pub-sample"><div class="card-head"><h4>Today’s follow-ups</h4><span class="tag tag--lime">3 due</span></div><ul class="rows">' + [['Priya Sharma', '3 BHK, ₹1.1 Cr', 'Call now', 'red'], ['Arjun Reddy', 'Visit on Saturday', 'Confirm', 'amber'], ['Meera Rao', '2 BHK, ₹80 L', 'Send plan', 'blue']].map(function (l) { return '<li><span class="grow"><b>' + l[0] + '</b><span>' + l[1] + '</span></span><span class="tag tag--' + l[3] + '">' + l[2] + '</span></li>'; }).join('') + '</ul></div></section><div data-demo>' + demoForm(s) + '</div></div>' +
      '<div class="pub-cards">' + [['inbox', 'One inbox', 'Enquiries from your forms, ads and WhatsApp land as leads.'], ['calendar', 'Visits that happen', 'Slots, reminders and a pass for the gate.'], ['building', 'Units that are true', 'See what is free, on hold or booked before you promise.']].map(function (x, i) { return '<article class="card stack' + (i === 1 ? ' card--brand' : '') + '"><span class="tile tile--brand">' + ico(x[0]) + '</span><h3>' + x[1] + '</h3><p>' + x[2] + '</p></article>'; }).join('') + '</div>' +
      '<section class="card"><div class="card-head"><h3>Three steps to start</h3></div><ol class="steps pub-steps"><li class="done"><b>Book a demo</b>Pick a time above.</li><li class="done"><b>Bring your leads</b>Import a file or connect a form.</li><li class="now"><b>Work the list</b>Call the next person due.</li></ol></section>' +
      '<section class="card"><div class="card-head"><h3>Common questions</h3></div>' + FAQ.map(function (q, i) { return '<div class="pub-faq"><button type="button" class="btn btn--ghost btn--block" data-act="faq" data-i="' + i + '" aria-expanded="' + (s.faq === i) + '">' + q[0] + ico(s.faq === i ? 'minus' : 'plus') + '</button>' + (s.faq === i ? '<p>' + q[1] + '</p>' : '') + '</div>'; }).join('') + '</section></main>' +
      demo([['ask', 'Ask about ad tracking'], ['yes', 'Allowed'], ['no', 'Declined']], s.view) +
      '<footer class="pub-foot"><div class="pub-wrap row row--between"><p>VelBEE, for builders and brokers</p>' + btn('privacy', 'Privacy note', 'btn--ghost') + '</div></footer>' +
      (s.view === 'ask' ? '<aside class="pub-consent" aria-label="Ad tracking choice"><p><b>May we remember which ad brought you?</b> We keep the ad click id with your demo request, only if you allow it.</p><div class="row">' + btn('cno', 'No thanks', 'btn--lg') + btn('cyes', 'Allow', 'btn--lg') + '</div></aside>' : '');
  }, (function () {
    var a = {
      input: demoKeep, change: demoKeep,
      cyes: function (p) { p.s.view = 'yes'; p.draw(); say('Thank you. The ad click id is kept with your request.'); },
      cno: function (p) { p.s.view = 'no'; p.draw(); say('Nothing about the ad is kept.'); },
      jump: function (p) { p.root.querySelector('[data-demo]').scrollIntoView({ block: 'start' }); say('Pick a day and time for your demo.'); },
      faq: function (p, t) { var i = +t.getAttribute('data-i'); p.s.faq = p.s.faq === i ? -1 : i; p.draw(); },
      privacy: function () { open('Privacy note', '<p>We use your details only to arrange the demo and tell you about VelBEE. You can ask us to delete them at any time.</p>'); }
    };
    Object.keys(demoActs).forEach(function (k) { a[k] = demoActs[k]; });
    return a;
  })());

  /* redraw a page when it is opened, so it shows the latest sample data */
  window.addEventListener('hashchange', function () { var p = PAGES[location.hash.slice(1)]; if (p) p.draw(true); });
  d.addEventListener('vb:ai', function () { ['room', 'buyerchat'].forEach(function (n) { if (PAGES[n]) PAGES[n].draw(); }); });

  /* ================= extras on the sign-in screen ================= */
  var si = d.getElementById('signin-form'), wrap = d.getElementById('v-signin'), tries = 0, box = d.createElement('div');
  function unlock() { tries = 0; box.innerHTML = ''; if (si) si.querySelector('[type="submit"]').disabled = false; }
  if (si && wrap) {
    var links = d.createElement('div');
    links.className = 'stack';
    links.innerHTML = '<p>New to VelBEE? <a class="link" href="#signup">Create your company account</a></p><a class="link" href="#signin-states">Sign-in messages and other accounts</a><a class="link" href="#public-pages">Public and buyer pages</a>';
    si.insertBefore(box, si.children[1]); si.appendChild(links);
    wrap.addEventListener('submit', function (e) {
      var email = si.querySelector('#si-email').value.trim(), pw = si.querySelector('#si-pass').value, msg = '';
      if (!email || !pw) msg = 'Enter your email and password.';
      else if (!okEmail(email)) msg = 'Enter your email, such as name@company.example.';
      else if (pw === 'wrong') { tries++; msg = tries >= 5 ? 'Too many tries. Try again in 15 minutes, or reset your password.' : 'The email or password is not right. Check both and try again. ' + (5 - tries) + ' tries left.'; }
      else tries = 0;
      si.querySelector('[type="submit"]').disabled = tries >= 5;
      box.innerHTML = msg ? alertBox('red', esc(msg), true) : '';
      if (msg) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }
})();
