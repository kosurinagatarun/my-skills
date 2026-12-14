/* Start, account and app screens: welcome and sign-in, More, search, notices, help, AI helpers and device screens. */
(function () {
  var D = M.data, d = document, enc = encodeURIComponent, esc = M.esc, ico = M.ico;

  /* layout only, built from tokens */
  var css = d.createElement('style');
  css.textContent = [
    '.m-device:has(.start-top) .m-status,.m-device:has(.start-dark) .m-status{background:var(--color-night);color:var(--color-on-dark)}',
    '.m-scroll>.start-top{margin:calc(var(--space-2xs) * -1) calc(var(--space-md) * -1) 0;padding:var(--space-md) var(--space-lg) var(--space-lg);background:var(--color-night);color:var(--color-on-dark);border-radius:0 0 var(--radius-card) var(--radius-card)}',
    '.start-top img{width:112px;display:block}.start-top h2{font-size:var(--text-xl);line-height:1.2;margin-top:var(--space-md)}.start-top p{color:var(--color-on-dark-muted);font-size:var(--text-sm);margin-top:var(--space-2xs)}',
    '.start-top .start-back{display:flex;justify-content:space-between;align-items:center;margin:0 calc(var(--space-sm) * -1) var(--space-xs)}.start-top .start-back .m-ib:hover{background:var(--color-night-2)}',
    '.m-scroll>.start-dark{margin:calc(var(--space-2xs) * -1) calc(var(--space-md) * -1) calc(var(--space-lg) * -1);min-height:calc(100% + var(--space-2xs) + var(--space-lg));display:flex;flex-direction:column;gap:var(--space-sm);padding:var(--space-lg);background:var(--color-night);color:var(--color-on-dark)}',
    '.start-dark p.start-soft{color:var(--color-on-dark-muted);font-size:var(--text-sm)}.start-dark .start-push{margin-top:auto}',
    '.start-dark .btn:not(.btn--primary){background:var(--color-night-2);border-color:var(--color-night-2);color:var(--color-on-dark)}.start-dark .m-link{color:var(--color-on-dark);justify-content:center}',
    '.start-peek{display:grid;gap:var(--space-xs);padding:var(--space-md) 0}',
    '.start-peek>div{display:flex;align-items:center;gap:var(--space-sm);padding:var(--space-sm) var(--space-md);border-radius:var(--radius-card);background:var(--color-surface);color:var(--color-ink);box-shadow:var(--shadow-pop)}',
    '.start-peek>div:nth-child(1){margin-right:var(--space-xl);transform:rotate(-2deg)}.start-peek>div:nth-child(2){margin-left:var(--space-xl)}.start-peek>div:nth-child(3){margin-right:var(--space-lg);transform:rotate(1.5deg)}',
    '.start-peek span.m-grow{flex:1;display:grid;font-size:var(--text-sm);min-width:0}.start-peek small{color:var(--color-muted)}',
    '.start-center{display:grid;justify-items:center;text-align:center;gap:var(--space-sm)}',
    '.start-who{display:flex;align-items:center;gap:var(--space-md)}.start-who .m-grow{flex:1;min-width:0;display:grid}.start-who .avatar{width:56px;height:56px;font-size:var(--text-lg)}',
    '.start-face{width:96px;height:96px;font-size:var(--text-2xl)}',
    '.start-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-2xs);background:var(--color-surface);border-radius:var(--radius-card);padding:var(--space-xs)}',
    '.start-grid button{position:relative;display:grid;justify-items:center;align-content:start;gap:var(--space-2xs);min-height:80px;padding:var(--space-xs) 0;border:0;border-radius:var(--radius-input);background:none;color:inherit;font-size:var(--text-xs);line-height:1.25;text-align:center;cursor:pointer}',
    '.start-grid button:hover{background:var(--color-paper-2)}.start-grid button b{position:absolute;top:2px;right:10px;min-width:18px;border-radius:var(--radius-pill);background:var(--color-lime-500);color:var(--color-lime-ink);font-size:var(--text-2xs);line-height:18px}',
    '.start-find{display:flex;align-items:center;gap:var(--space-xs);width:100%;min-height:48px;padding:0 var(--space-md);border:var(--rule-hair) solid var(--color-edge);border-radius:var(--radius-input);background:var(--color-surface);color:var(--color-muted);text-align:left;cursor:pointer}',
    '.start-dot{display:inline-block;width:8px;height:8px;border-radius:var(--radius-pill);background:var(--color-brand-700);margin-right:var(--space-2xs)}',
    '.m-device[data-theme="dark"] .start-dot{background:var(--color-lime-500)}',
    '.start-route{list-style:none;margin:0;padding:0}.start-route li{display:grid;grid-template-columns:32px minmax(0,1fr);gap:var(--space-sm);position:relative;padding-bottom:var(--space-sm)}',
    '.start-route li:not(:last-child)::before{content:"";position:absolute;left:15px;top:32px;bottom:0;border-left:2px dashed var(--color-edge)}',
    '.start-num{display:grid;place-items:center;width:32px;height:32px;border-radius:var(--radius-pill);background:var(--color-paper-2);font-size:var(--text-sm);font-weight:600}.start-num--on{background:var(--color-brand-700);color:var(--color-accent-ink)}',
    '.start-stop{background:var(--color-surface);border-radius:var(--radius-card);padding:var(--space-sm) var(--space-md)}.start-stop b{font-weight:600}',
    '.start-map{display:block;width:100%;height:160px;border-radius:var(--radius-card);background:var(--color-paper-2)}.start-map text{font:500 12px var(--font-body);fill:var(--color-ink)}',
    '.m-device .start-mic{display:grid;place-items:center;width:112px;height:112px;border-radius:var(--radius-pill);border:0;background:var(--color-brand-700);color:var(--color-accent-ink);box-shadow:0 0 0 12px var(--color-brand-100);margin:var(--space-md);cursor:pointer}.start-mic .ico{width:44px;height:44px}',
    '.start-wave{display:flex;align-items:center;justify-content:center;gap:var(--space-2xs);height:56px}.start-wave i{width:4px;border-radius:var(--radius-pill);background:var(--color-brand-700)}',
    '.m-device[data-theme="dark"] .start-wave i{background:var(--color-lime-500)}',
    '@media (prefers-reduced-motion:no-preference){.start-wave i{animation:start-wave 900ms ease-in-out infinite alternate}.start-wave i:nth-child(3n){animation-delay:-300ms}.start-wave i:nth-child(3n+1){animation-delay:-600ms}@keyframes start-wave{to{transform:scaleY(.35)}}}',
    '.start-view{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;height:300px;border-radius:var(--radius-card);background:var(--color-night);color:var(--color-on-dark);overflow:hidden;text-align:center}',
    '.start-frame{position:relative;display:grid;place-items:center;width:264px;height:160px}.start-frame--qr{width:200px;height:200px}',
    '.start-frame i{position:absolute;width:28px;height:28px;border:3px solid var(--color-lime-500)}.start-frame i:nth-of-type(1){top:0;left:0;border-width:3px 0 0 3px;border-radius:12px 0 0 0}.start-frame i:nth-of-type(2){top:0;right:0;border-width:3px 3px 0 0;border-radius:0 12px 0 0}.start-frame i:nth-of-type(3){bottom:0;left:0;border-width:0 0 3px 3px;border-radius:0 0 0 12px}.start-frame i:nth-of-type(4){bottom:0;right:0;border-width:0 3px 3px 0;border-radius:0 0 12px 0}',
    '.start-card{width:232px;padding:var(--space-sm) var(--space-md);border-radius:var(--radius-sm);background:var(--color-surface);color:var(--color-ink);text-align:left;transform:rotate(-2deg);font-size:var(--text-xs);line-height:1.6}.start-card b{font-size:var(--text-md)}',
    '.start-view p{position:absolute;bottom:var(--space-sm);left:var(--space-md);right:var(--space-md);font-size:var(--text-sm)}',
    '.m-device .start-shutter{display:block;width:72px;height:72px;border-radius:var(--radius-pill);border:4px solid var(--color-edge);background:var(--color-brand-700);box-shadow:inset 0 0 0 4px var(--color-paper);cursor:pointer}',
    '.start-shoot{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:var(--space-sm)}',
    '.start-finger{width:88px;height:88px;border-radius:var(--radius-pill);border:2px solid var(--color-lime-500);background:var(--color-night-2);color:var(--color-lime-500);display:grid;place-items:center;cursor:pointer}.start-finger .ico{width:44px;height:44px}',
    '.start-themes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-xs)}.start-themes button{display:grid;justify-items:center;gap:var(--space-2xs);padding:var(--space-xs);border:2px solid var(--color-rule);border-radius:var(--radius-input);background:var(--color-surface);color:inherit;font-size:var(--text-sm);cursor:pointer}.start-themes button[aria-pressed="true"]{border-color:var(--color-brand-700);font-weight:600}',
    '.m-device[data-theme="dark"] .start-themes button[aria-pressed="true"]{border-color:var(--color-lime-500)}',
    '.start-mini{display:flex;width:100%;height:44px;border-radius:var(--radius-sm);overflow:hidden;border:var(--rule-hair) solid var(--color-edge)}.start-mini i{flex:1}.start-mini .l{background:oklch(from var(--color-night) 96% 0.006 75)}.start-mini .k{background:oklch(from var(--color-night) 20% 0.012 50)}',
    '.start-thread .m-bubble:not(.m-bubble--out){background:var(--color-paper-2)}.m-ai>.m-form{margin-top:var(--space-xs)}',
    '.start-check{display:flex;gap:var(--space-sm);align-items:flex-start;font-size:var(--text-sm)}.start-check>.ico{margin-top:2px}'
  ].join('\n');
  d.head.appendChild(css);

  /* ---------- helpers ---------- */
  var view = function () { return d.querySelector('.m-device .m-view'); };
  var field = function (n) { var e = view().querySelector('[data-name="' + n + '"]'); return e ? (e.dataset.pick ? e.dataset.value : e.value) : ''; };
  function valid() {
    var bad = null;
    Array.prototype.forEach.call(view().querySelectorAll('[data-name][data-req]'), function (f) {
      var miss = !String(f.dataset.pick ? f.dataset.value : f.value).trim();
      f.setAttribute('aria-invalid', miss);
      var h = f.parentNode.querySelector('.help');
      if (h) { h.className = 'help' + (miss ? ' help--error' : ''); h.textContent = miss ? 'Add ' + f.parentNode.querySelector('label').textContent.toLowerCase() + ' to continue.' : ''; }
      if (miss && !bad) bad = f;
    });
    if (bad) bad.focus();
    return !bad;
  }
  function top(title, text, back) {
    return '<div class="start-top">' + (back ? '<div class="start-back"><button type="button" class="m-ib" aria-label="Back"' + M.at({ go: back }) + '>' + ico('chevron-left') + '</button><img src="logo/velbee-logo-on-dark.svg" alt="VelBEE"><span style="width:44px"></span></div>' : '<img src="logo/velbee-logo-on-dark.svg" alt="VelBEE">') +
      '<h2>' + esc(title) + '</h2>' + (text ? '<p>' + esc(text) + '</p>' : '') + '</div>';
  }
  var card = function (html) { return M.card('', M.form(html)); };
  var primary = function (label, act, arg) { return M.btn(label, { kind: 'primary', block: true, act: act, arg: arg }); };
  var after = function (list) { return '<div style="margin-top:var(--space-sm)">' + M.btns(list) + '</div>'; };
  var center = function (html) { return '<div class="start-center">' + html + '</div>'; };
  var showPass = function () { return M.link('Show or hide password', { act: 'start_show' }); };
  M.act('start_show', function () {
    Array.prototype.forEach.call(view().querySelectorAll('[data-pw], input[type=password]'), function (i) { i.setAttribute('data-pw', ''); i.type = i.type === 'password' ? 'text' : 'password'; });
  });
  var strong = function (p) { return p.length >= 10 && /[a-z]/i.test(p) && /\d/.test(p); };
  var PASS_HELP = 'At least 10 characters, with a letter and a number.';

  M.sheet('start_terms', function () {
    return { title: 'Terms and privacy', ok: 'Close', cancel: false, body: '<p><b>Terms of use</b>, version 3, from 1 October 2026.</p><p class="m-muted">You keep ownership of your leads and bookings. VelBEE stores them for your company only and never shares them with another company.</p><p><b>Privacy notice</b></p><p class="m-muted">We collect your name, email, phone and the records your team adds. You can ask for a copy or for deletion at any time.</p>' };
  });

  /* =====================================================  welcome and sign-in */
  M.screen('welcome', {
    group: 'Account', name: 'Welcome', title: 'Welcome', kind: 'auth', ws: [],
    body: function () {
      var peek = function (av, title, sub, tag) { return '<div>' + M.av(av) + '<span class="m-grow"><b>' + title + '</b><small>' + sub + '</small></span>' + tag + '</div>'; };
      return '<div class="start-dark"><img src="logo/velbee-logo-on-dark.svg" alt="VelBEE" class="m-logo">' +
        '<h2 style="font-size:var(--text-2xl);line-height:1.15">Every lead, visit and booking in your pocket.</h2><p class="start-soft">The sales workspace for builder and broker teams.</p>' +
        '<div class="start-peek" aria-hidden="true">' + peek('Priya Sharma', 'Priya Sharma', 'Visit Sat, 3:30 pm', M.tag('Hot')) + peek('Meera Rao', 'Meera Rao', 'A-1403, ₹1.09 Cr', M.tag('Booked')) + peek('Rahul Verma', 'Rahul Verma', 'Today, 5:15 pm', M.tag('Visit done')) + '</div>' +
        '<div class="start-push">' + primary('Sign in', 'start_gosignin') + '</div>' + M.btn('Create company account', { block: true, go: 'signup' }) + M.link('I have an invite', { go: 'invite' }) +
        '<p class="start-soft" style="text-align:center">Version 3.0.0</p></div>';
    }
  });
  M.act('start_gosignin', function () { M.go('signin'); });

  var sign = { email: 'ravi@sunrise.example', tries: 0 };
  M.screen('signin', {
    group: 'Account', title: 'Sign in', kind: 'auth', ws: ['signin', 'signin-states'],
    body: function () {
      var msg = sign.tries >= 5 ? M.banner('Too many tries. Try again in 15 minutes, or reset your password.', 'red', 'lock') : sign.tries ? M.banner('The email or password is not right. Check both and try again. ' + (5 - sign.tries) + ' tries left.', 'red', 'alert') : '';
      return top('Sign in', 'Use your work email and password.', 'welcome') + msg +
        card(M.field('Work email', { type: 'email', value: sign.email, req: true, name: 'email' }) + M.field('Password', { type: 'password', value: 'samplepass1', req: true, name: 'pass', help: 'Type wrong to see the error.' }) +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:var(--space-sm);flex-wrap:wrap">' + M.check('Keep me signed in', true) + M.link('Forgot password?', { go: 'forgot' }) + '</div>' +
          primary('Sign in', 'start_signin') + showPass()) +
        center('<p class="m-muted">New to VelBEE?</p>' + M.link('Create your company account', { go: 'signup' }) + M.link('Cannot sign in?', { menu: 'start_signhelp' }));
    }
  });
  M.act('start_signin', function () {
    if (!valid()) return;
    sign.email = field('email').trim();
    if (field('pass') === 'wrong') { sign.tries++; return M.paint(); }
    if (sign.tries >= 5) return M.toast('Wait 15 minutes, or reset your password.');
    sign.tries = 0; M.go('workspaces'); M.toast('Signed in as Ravi Kumar');
  });
  M.menu('start_signhelp', function () {
    return { title: 'Sign-in messages', items: [
      { icon: 'key', label: 'I forgot my password', go: 'forgot' }, { icon: 'lock', label: 'My account is turned off', sheet: 'start_off' },
      { icon: 'alert', label: 'My company is paused', go: 'suspended' }, { icon: 'file', label: 'New terms to accept', sheet: 'start_newterms' },
      { icon: 'phone', label: 'Too many devices', sheet: 'start_devices' }, { icon: 'clock', label: 'My link has expired', sheet: 'start_oldlink' },
      { icon: 'globe', label: 'The workspace address changed', sheet: 'start_moved' }] };
  });
  M.sheet('start_off', function () { return { title: 'Your account is turned off', ok: 'Use another account', cancel: 'Close', body: '<p>Ask an admin at your company to turn it on again. Your work is kept.</p>', then: 'signin' }; });
  M.sheet('start_newterms', function (arg) { return { title: 'Accept the new terms', ok: 'Accept and continue', cancel: 'Not now', done: 'Terms accepted', then: arg === 'preview' ? '' : 'workspaces', body: '<p>You are signed in. The terms changed, so read and accept them to open your workspace.</p><p class="m-muted">Version 4: clearer rules on buyer consent and how long call recordings are kept.</p>' }; });
  M.sheet('start_devices', function () {
    return { title: 'Too many devices', ok: 'Sign out oldest', cancel: 'Close', done: 'Safari on iPad was signed out. Sign in again.', body: '<p>You can stay signed in on 10 devices. You are on 10. Sign out the one you no longer use.</p>' + M.list([M.row({ icon: 'phone', title: 'Safari on iPad', sub: 'Site office, last used 9 December' }), M.row({ icon: 'phone', title: 'Chrome on Android', sub: 'Hyderabad, yesterday 7:40 pm' })]) };
  });
  M.sheet('start_oldlink', function () { return { title: 'This link has expired', ok: 'Open my workspaces', cancel: 'Close', then: 'workspaces', body: '<p>Open the workspace again from your list. The new link works right away.</p>' }; });
  M.sheet('start_moved', function () { return { title: 'New address', ok: 'Use the new address', cancel: 'Close', done: 'Now using sunrise-developers.velbee.com', body: '<p>sunrise.velbee.com is now sunrise-developers.velbee.com. Old links keep working and bring you here.</p>' }; });

  var su = { kind: 'Builder' };
  M.screen('signup', {
    group: 'Account', title: 'Create account', kind: 'auth', ws: ['signup'],
    body: function () {
      return top('Create your company account', 'Your sales workspace in under a minute.', 'welcome') +
        card(M.head('About you') + M.field('Your name', { req: true, name: 'you' }) + M.field('Work email', { type: 'email', req: true, name: 'email', placeholder: 'name@company.example' }) + M.field('Password', { type: 'password', req: true, name: 'pass', help: PASS_HELP }) + showPass()) +
        card(M.head('Your company') + M.field('Company name', { req: true, name: 'company' }) + M.field('Workspace name', { req: true, name: 'ws', placeholder: 'For example: Sunrise Homes' }) + M.field('Workspace address', { req: true, name: 'slug', placeholder: 'sunrise-homes', help: 'Your address will end in .velbee.com' }) +
          '<div role="radiogroup" aria-label="Builder or broker">' + M.check('Builder. You sell your own projects.', su.kind === 'Builder', 'radio', 'start-kind') + M.check('Broker. You sell units from many builders.', su.kind === 'Broker', 'radio', 'start-kind') + '</div>' +
          M.check('I accept the terms and the privacy notice', false) + M.link('Read the terms and privacy notice', { sheet: 'start_terms' })) +
        primary('Create account', 'start_signup') + center(M.link('I already have an account', { go: 'signin' }));
    }
  });
  M.act('start_signup', function () {
    if (!valid()) return;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(field('email'))) return M.toast('Enter a work email, such as name@company.example');
    if (!strong(field('pass'))) return M.toast('Make the password stronger: ' + PASS_HELP);
    var boxes = view().querySelectorAll('input[type=checkbox]');
    if (!boxes[boxes.length - 1].checked) return M.toast('Tick the box to accept the terms');
    ce.view = 'waiting'; M.go('confirm-email'); M.toast('Workspace created');
  });

  var ce = { view: 'waiting' };
  M.screen('confirm-email', {
    group: 'Account', title: 'Confirm your email', kind: 'auth', ws: ['confirm-email'],
    body: function () {
      var v = ce.view, hero;
      if (v === 'ok') hero = M.hero('check', 'Your email is confirmed', 'Thank you. You can carry on in your workspace.', 'green', primary('Continue', 'start_perm'));
      else if (v === 'used') hero = M.hero('clock', 'This link has expired or was already used', 'Send a new link. It goes to the email you sign in with.', 'amber', primary('Send a new link', 'start_cewait'));
      else hero = M.hero('send', 'Check your email', 'We sent a link to ravi@sunrise.example. Open it on this phone.', 'brand', primary('Open the link from the email', 'start_ceok') + M.btn('Send again', { block: true, toast: 'We sent the link again. It can take a minute.' }));
      return top('One quick check', 'Confirming your email keeps password reset and alerts working.', 'signin') + M.card('', hero) +
        (v === 'waiting' ? center(M.link('Confirm later', { act: 'start_perm' }) + M.link('The link does not work', { act: 'start_ceused' })) : '');
    }
  });
  M.act('start_ceok', function () { ce.view = 'ok'; M.paint(); });
  M.act('start_ceused', function () { ce.view = 'used'; M.paint(); });
  M.act('start_cewait', function () { ce.view = 'waiting'; M.paint(); M.toast('We sent a new link'); });
  M.act('start_perm', function () { M.go('permissions'); });

  var fg = { sent: false, n: 0 };
  M.screen('forgot', {
    group: 'Account', title: 'Forgot password', kind: 'auth', ws: ['forgot'],
    body: function () {
      var head = top('Forgot password', 'We send a link to your work email. It works once, for 60 minutes.', 'signin');
      if (!fg.sent) return head + card(M.field('Work email', { type: 'email', value: sign.email, req: true, name: 'email' }) + primary('Send reset link', 'start_forgot'));
      return head + M.card('', M.hero('send', 'Check your email', 'If this email has a VelBEE account, a reset link is on its way.', 'green', primary('Open the reset page', 'start_goreset') +
        (fg.n >= 3 ? M.banner('You asked several times. Wait 15 minutes and check your spam folder.', 'amber', 'clock') : M.btn('Send it again', { block: true, act: 'start_again' })))) +
        center(M.link('Use a different email', { act: 'start_otheremail' }) + M.link('Back to sign in', { go: 'signin' }));
    }
  });
  M.act('start_forgot', function () { if (!valid()) return; fg.sent = true; fg.n = 0; M.paint(); });
  M.act('start_again', function () { fg.n++; M.paint(); if (fg.n < 3) M.toast('We sent the link again'); });
  M.act('start_otheremail', function () { fg.sent = false; M.paint(); });
  M.act('start_goreset', function () { M.go('reset'); });

  M.screen('reset', {
    group: 'Account', title: 'Set a new password', kind: 'auth', ws: ['reset'],
    body: function () {
      return top('Set a new password', 'Choose one you do not use anywhere else.', 'signin') +
        card(M.field('New password', { type: 'password', req: true, name: 'p1', help: PASS_HELP }) + M.field('Type it again', { type: 'password', req: true, name: 'p2' }) + showPass() + primary('Save password', 'start_reset')) +
        M.banner('Saving signs you out of your other devices.', '', 'shield') + center(M.link('My link has expired', { go: 'forgot' }));
    }
  });
  M.act('start_reset', function () {
    if (!valid()) return;
    if (!strong(field('p1'))) return M.toast('Make the password stronger: ' + PASS_HELP);
    if (field('p1') !== field('p2')) return M.toast('The two passwords do not match. Type them again.');
    fg.sent = false; sign.tries = 0; M.go('signin'); M.toast('Password changed. Sign in with the new one.');
  });

  var inv = { view: 'new' };
  M.screen('invite', {
    group: 'Account', title: 'Accept an invite', kind: 'auth', ws: ['invite'],
    body: function () {
      var v = inv.view, gone = { expired: ['clock', 'This invite has expired', 'Invites last 7 days. Ask the person who invited you to send a new one.'], cancelled: ['x', 'This invite was cancelled', 'The company cancelled it. If that looks wrong, ask the person who invited you.'], used: ['check', 'This invite was already used', 'The account is set up. Sign in with your email and password.'], declined: ['x', 'Invite declined', 'We let the company know. You can close the app.'] }[v];
      var head = top(gone ? 'Invites are personal' : 'Join Sunrise Developers', gone ? 'Each link works once, for one email.' : 'Ravi Kumar invited you.', 'welcome');
      var other = center(M.link('Other invite situations', { menu: 'start_invite' }));
      if (gone) return head + M.card('', M.hero(gone[0], gone[1], gone[2], 'amber', primary('Go to sign in', 'start_gosignin'))) + other;
      var who = M.card('', '<div class="start-who">' + M.tile('building', 'brand') + '<span class="m-grow"><b>Your role: Agent</b><span class="m-muted">You see the leads given to you and the units of every project.</span></span></div>');
      var mail = M.facts([['Work email', 'sanjay@sunrise.example'], ['Invite ends', '20 December']]);
      if (v === 'existing') return head + who + card(mail + '<p class="m-muted">You already have a VelBEE account. One account works for every company.</p>' + M.field('Your password', { type: 'password', req: true, name: 'pass' }) + primary('Sign in and accept', 'start_accept') + M.btn('Decline invite', { block: true, kind: 'ghost', confirm: 'Decline this invite?|The link stops working. The company can invite you again.|Decline invite|Invite declined|signin' })) + other;
      return head + who + card(mail + M.field('Your name', { req: true, name: 'you', value: 'Sanjay Rao' }) + M.field('Phone', { type: 'tel', req: true, name: 'phone', value: '98490 44321' }) + M.field('Set a password', { type: 'password', req: true, name: 'pass', help: PASS_HELP }) + showPass() + primary('Join Sunrise Developers', 'start_join')) + other;
    }
  });
  M.act('start_join', function () { if (!valid()) return; if (!strong(field('pass'))) return M.toast('Make the password stronger: ' + PASS_HELP); M.go('permissions'); M.toast('Welcome to Sunrise Developers'); });
  M.act('start_accept', function () { if (!valid()) return; M.go('workspaces'); M.toast('Sunrise Developers was added'); });
  M.menu('start_invite', function () {
    var set = function (v) { return function () { inv.view = v; M.paint(); }; };
    return { title: 'Invite situations', items: [{ icon: 'user', label: 'New to VelBEE', run: set('new') }, { icon: 'key', label: 'I already have an account', run: set('existing') }, { icon: 'clock', label: 'Invite expired', run: set('expired') }, { icon: 'x', label: 'Invite cancelled', run: set('cancelled') }, { icon: 'check', label: 'Invite already used', run: set('used') }] };
  });

  /* =====================================================  workspaces */
  var WS = [
    ['SD', 'lime', 'Sunrise Developers', 'Builder, Hyderabad', 'Workspace admin', '31 new leads'],
    ['LV', 'blue', 'Lake Vista Realty', 'Broker, Hyderabad', 'Team leader', '4 new leads'],
    ['GM', 'orange', 'Green Meadows sales office', 'Builder, Kondapur', 'Agent', 'Nothing new']
  ];
  var cur = 0;
  M.screen('newworkspace', {
    group: 'Account', title: 'Create a workspace', kind: 'full', ws: ['newworkspace'],
    body: function () {
      return '<p class="m-muted">You can change all of this later in Settings.</p>' +
        card(M.field('Company name', { req: true, name: 'name', placeholder: 'Sunrise Homes' }) + M.field('Workspace address', { req: true, name: 'slug', placeholder: 'sunrise-homes', help: 'Your address will end in .velbee.com' }) +
          M.field('Type', { type: 'select', value: 'Builder', options: ['Builder', 'Broker'], name: 'kind' }) + M.field('City', { type: 'select', value: 'Hyderabad', options: ['Hyderabad', 'Bengaluru', 'Pune', 'Chennai', 'Mumbai'], name: 'city' }) +
          M.field('First project or area (optional)', { name: 'first', placeholder: 'Skyline Towers' })) +
        M.banner('Leads, units and chats never mix between workspaces.', '', 'shield') + center(M.link('What if I reach my plan limit?', { sheet: 'start_limit' }));
    },
    footer: function () { return M.btn('Create workspace', { kind: 'primary', act: 'start_newws' }); }
  });
  M.act('start_newws', function () {
    if (!valid()) return;
    var name = field('name').trim(), kind = field('kind');
    WS.push([name.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(), 'blue', name, kind + ', ' + field('city'), 'Workspace admin', 'Just created']);
    cur = WS.length - 1; M.go('start'); M.toast(kind + ' workspace created');
  });
  M.sheet('start_limit', function () { return { title: 'Plan limit', ok: 'See plans', cancel: 'Close', then: 'plan', body: '<p>Your plan has 3 workspaces and all 3 are in use. Move to a bigger plan, or archive one you no longer need.</p>' }; });

  M.screen('workspaces', {
    group: 'Account', title: 'Your workspaces', sub: D.me.email, kind: 'full', ws: ['workspaces'],
    actions: [{ icon: 'logout', label: 'Sign out', confirm: 'Sign out?|Changes that are waiting stay on this phone and send after you sign in again.|Sign out|Signed out|signedout' }],
    body: function () {
      return '<p class="m-muted">One sign-in, every company you work with.</p>' + WS.map(function (w, i) {
        return '<section class="m-card"><div class="start-who"><span class="avatar avatar--' + w[1] + '">' + esc(w[0]) + '</span><span class="m-grow"><b>' + esc(w[2]) + '</b><span class="m-muted">' + esc(w[3]) + '</span></span>' + (i === cur ? M.tag('Current', 'green') : '') + '</div>' +
          '<p class="m-muted" style="margin:var(--space-xs) 0 var(--space-sm)">Your role: ' + esc(w[4]) + '. ' + esc(w[5]) + '.</p>' + M.btns([M.btn(i === cur ? 'Continue' : 'Switch to this', { kind: i === cur ? 'primary' : '', act: 'start_open', arg: i })]) + '</section>';
      }).join('') + M.btn('Create workspace', { block: true, icon: 'plus', go: 'newworkspace' });
    },
    empty: ['No workspaces yet', 'Create one for your company, or open the invite link from your email.', 'Create workspace', { go: 'newworkspace' }]
  });
  M.act('start_open', function (el) { cur = +el.dataset.arg; M.go('today'); M.toast('Opened ' + WS[cur][2]); });

  /* =====================================================  signed out, paused, maintenance */
  M.screen('signedout', {
    group: 'Account', title: 'Signed out', kind: 'auth', ws: ['signedout'],
    body: function () {
      return top('See you at the next site visit', 'Your work is saved.') +
        M.card('', M.hero('logout', 'You are signed out', 'Sign in again to open Sunrise Developers.', 'brand', primary('Sign in', 'start_gosignin'))) +
        M.banner('On a shared phone, also close the app.', '', 'shield') + center(M.link('Back to the welcome screen', { go: 'welcome' }));
    }
  });

  var sus = { view: 'member' };
  M.screen('suspended', {
    group: 'Account', title: 'Workspace paused', kind: 'auth', ws: ['suspended'],
    body: function () {
      var head = top('Sunrise Developers is paused', 'Nothing has been deleted.');
      var seg = '<div class="m-chips">' + [['member', 'Team member'], ['owner', 'Company owner']].map(function (x) { return '<button type="button" class="chip" aria-pressed="' + (sus.view === x[0] || sus.view === 'sent' && x[0] === 'owner') + '" data-act="start_sus" data-arg="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      if (sus.view === 'sent') return head + seg + M.card('', M.hero('check', 'Message sent', 'VelBEE support will reply to your email.', 'green', M.btn('Write again', { block: true, act: 'start_sus', arg: 'owner' })));
      if (sus.view === 'member') return head + seg + M.card('', M.hero('lock', 'The workspace cannot be opened', 'Ask your company owner to contact VelBEE.', 'amber', primary('Sign out', 'start_out') + M.btn('Choose another workspace', { block: true, go: 'workspaces' })));
      return head + seg + M.banner('Your team cannot open the workspace. Data is kept. Check billing first, or write to support.', 'amber', 'lock') + M.btn('Open billing', { block: true, icon: 'rupee', go: 'billing' }) +
        card(M.field('Message to VelBEE support', { type: 'area', req: true, name: 'msg', placeholder: 'Tell us what you need' }) + primary('Send message', 'start_susmsg')) + center(M.link('Sign out', { act: 'start_out' }));
    }
  });
  M.act('start_sus', function (el) { sus.view = el.dataset.arg; M.paint(); });
  M.act('start_susmsg', function () { if (!valid()) return; sus.view = 'sent'; M.paint(); });
  M.act('start_out', function () { M.go('signedout'); });

  var mt = { checked: false };
  M.screen('maintenance', {
    group: 'Account', title: 'Back soon', kind: 'auth', ws: ['maintenance'],
    body: function () {
      return top('VelBEE is being updated', 'We expect to be back by 11:30 pm today.') +
        M.card('', M.hero('refresh', 'Your data is safe', 'Buyer links and forms also wait until then.', 'amber', primary('Check again', 'start_mcheck') + (mt.checked ? '<p class="m-muted">Checked just now. Still updating.</p>' : ''))) +
        M.card('While you wait', '<p class="m-muted">You can still see saved lists. Changes you make are kept on this phone and sent later.</p>' + after([M.btn('See waiting changes', { icon: 'clock', go: 'offlinequeue' })]));
    }
  });
  M.act('start_mcheck', function () { mt.checked = true; M.paint(); M.toast('Still updating. Try again in a few minutes.'); });

  /* =====================================================  More: all areas */
  var AREAS = [
    ['Your day', [['star', 'Briefing', 'briefing'], ['navigate', 'Today plan', 'todayplan'], ['mic', 'Speak update', 'speak'], ['camera', 'Scan card', 'scan'], ['qr', 'QR check-in', 'qrcheckin'], ['bell', 'Alerts', 'notifications', function () { return unreadCount(); }], ['info', 'Notices', 'notices'], ['clock', 'Waiting to send', 'offlinequeue', function () { return Q.length; }]]],
    ['Sell', [['users', 'Leads', 'leads'], ['user', 'Contacts', 'contacts'], ['grid', 'Pipeline', 'pipeline'], ['checks', 'Tasks', 'tasks'], ['calendar', 'Calendar', 'calendar'], ['pin', 'Site visits', 'visits'], ['check', 'Visit check-in', 'checkin'], ['chart', 'Dashboard', 'dashboard']]],
    ['Stock and partners', [['building', 'Projects', 'projects'], ['grid', 'Inventory', 'inventory'], ['rupee', 'Bookings', 'bookings'], ['briefcase', 'Partners', 'partners'], ['home', 'Builder view', 'builder'], ['globe', 'Broker view', 'broker'], ['report', 'Reports', 'reports']]],
    ['Talk and automate', [['inbox', 'Inbox', 'inbox'], ['phone', 'Calls', 'calls'], ['chat', 'Team chat', 'chat'], ['bolt', 'Automation', 'automations'], ['chat', 'AI chat agents', 'agents'], ['mic', 'AI voice agents', 'voice'], ['rupee', 'Store', 'store']]],
    ['Team and company', [['users', 'People', 'hr'], ['calendar', 'Leave', 'leave'], ['file', 'Expenses', 'expenses'], ['help', 'Support', 'support'], ['user', 'Team', 'team'], ['users', 'Teams', 'teams'], ['key', 'Roles', 'roles']]],
    ['Settings and help', [['settings', 'Settings', 'setup'], ['globe', 'Connectors', 'connectors'], ['star', 'Plan', 'plan'], ['rupee', 'Billing', 'billing'], ['bell', 'Alert rules', 'notify'], ['shield', 'Privacy', 'privacy'], ['phone', 'App settings', 'appsettings'], ['walk', 'Get started', 'start'], ['help', 'Help', 'help'], ['send', 'Ask VelBEE', 'velbeehelp']]]
  ];
  M.screen('more', {
    group: 'Start', name: 'More (all areas)', title: 'All areas', kind: 'tab', tab: 'more', ws: [],
    states: false,
    actions: function () { return [{ icon: 'bell', label: 'Notifications', go: 'notifications', badge: unreadCount() }, { icon: 'settings', label: 'App settings', go: 'appsettings' }]; },
    body: function () {
      return '<button type="button" class="start-find" data-go="search">' + ico('search') + 'Search leads, units and people</button>' +
        '<section class="m-card"><div class="start-who">' + M.av(D.me.name) + '<span class="m-grow"><b>' + esc(D.me.name) + '</b><span class="m-muted">' + esc(WS[cur][2]) + ', ' + esc(WS[cur][4]) + '</span></span></div>' +
        '<div style="margin-top:var(--space-sm)">' + M.btns([M.btn('My profile', { icon: 'user', go: 'profile' }), M.btn('Switch', { icon: 'refresh', go: 'workspaces' })]) + '</div></section>' +
        AREAS.map(function (g) {
          return M.head(g[0]) + '<div class="start-grid">' + g[1].map(function (a) { return '<button type="button" data-go="' + a[2] + '">' + M.tile(a[0], g[0] === 'Your day' ? 'brand' : '') + '<span>' + a[1] + '</span>' + (a[3] && a[3]() ? '<b>' + a[3]() + '</b>' : '') + '</button>'; }).join('') + '</div>';
        }).join('') + '<p class="m-muted" style="text-align:center">VelBEE 3.0.0, last synced 9:40 am</p>';
    }
  });

  /* =====================================================  search */
  var sq = { q: '', scope: 'All' };
  function results() {
    var rows = function (kind, title, list) { return '<div data-group="' + kind + '">' + M.head(title) + M.list(list) + '</div>'; };
    return rows('Leads', 'Leads', D.leads.map(function (l) { return M.row({ av: l.name, title: l.name, sub: l.about + ', ' + l.phone, tags: M.tag(l.stage), go: 'lead/' + enc(l.name) }); })) +
      rows('Units', 'Units and projects', [['A-1403', 'Skyline Towers, booked by Meera Rao', 'Booked'], ['B-1101', 'Skyline Towers, 3 BHK', 'Available'], ['A-1204', 'Skyline Towers, liked by Priya Sharma', 'Available'], ['B-1204', 'Green Meadows, Vikram Singh', 'Booked'], ['L-705', 'Lake Vista, Suresh K.', 'Reserved'], ['Villa 14', 'Green Meadows, Anita Desai', 'Reserved']].map(function (u) { return M.row({ icon: 'building', title: u[0], sub: u[1], tags: M.tag(u[2]), go: 'unit/' + enc(u[0]) }); })
        .concat(D.projects.map(function (p) { return M.row({ icon: 'grid', title: p.name, sub: p.loc + ', ' + p.avail + ' of ' + p.units + ' units available', go: 'projects' }); }))) +
      rows('People', 'People and partners', D.team.map(function (n) { return M.row({ av: n, title: n, sub: 'Your team', go: 'team' }); }).concat(D.partners.map(function (n) { return M.row({ icon: 'briefcase', title: n, sub: 'Channel partner', go: 'partners' }); })));
  }
  function applySearch(box) {
    var q = sq.q.trim().toLowerCase(), any = false;
    box.querySelectorAll('[data-group]').forEach(function (g) {
      var scoped = sq.scope === 'All' || sq.scope === g.dataset.group, n = 0;
      g.querySelectorAll('.m-row').forEach(function (r) {
        var hit = !q || r.textContent.toLowerCase().indexOf(q) >= 0;
        r.hidden = !hit || (!q && sq.scope === 'All' && n >= 3);
        if (hit && !r.hidden) n++;
      });
      g.hidden = !scoped || !n; if (!g.hidden) any = true;
    });
    box.querySelector('[data-none]').hidden = any;
    box.querySelector('[data-recent]').hidden = !!q;
  }
  M.screen('search', {
    group: 'Start', title: 'Search', kind: 'full', ws: [],
    body: function () {
      return '<div class="input-wrap">' + ico('search') + '<input class="input" type="search" data-start-q aria-label="Search leads, units and people" placeholder="Name, phone or unit" value="' + esc(sq.q) + '"></div>' +
        '<div class="m-chips">' + ['All', 'Leads', 'Units', 'People'].map(function (s) { return '<button type="button" class="chip" aria-pressed="' + (sq.scope === s) + '" data-act="start_scope" data-arg="' + s + '">' + s + '</button>'; }).join('') + '</div>' +
        '<div data-recent><p class="m-muted">Recent</p><div class="m-chips">' + ['Priya', 'A-1403', '98480', 'Lake Vista'].map(function (r) { return '<button type="button" class="chip" data-act="start_recent" data-arg="' + r + '">' + r + '</button>'; }).join('') + '</div></div>' +
        results() + '<div data-none hidden>' + M.hero('search', 'Nothing matches', 'Try part of a name, the last digits of a phone, or a unit number.', 'amber', M.btn('Clear search', { act: 'start_clear' })) + '</div>';
    },
    mount: function (box) {
      var i = box.querySelector('[data-start-q]');
      i.addEventListener('input', function () { sq.q = i.value; applySearch(box); });
      applySearch(box);
    }
  });
  M.act('start_scope', function (el) { sq.scope = el.dataset.arg; M.paint(); });
  M.act('start_recent', function (el) { sq.q = el.dataset.arg; sq.scope = 'All'; M.paint(); });
  M.act('start_clear', function () { sq.q = ''; sq.scope = 'All'; M.paint(); });

  /* =====================================================  notifications */
  var N = [
    ['Buyer room', 'heart', 'Priya Sharma liked A-1204', 'In her buyer room. 9:52 am', 'Open room', 'lead/' + enc('Priya Sharma')],
    ['Buyer room', 'chat', 'Priya Sharma asked a question', '“Is covered parking included?” 9:55 am', 'Answer', null],
    ['Today', 'users', 'New hot lead: Priya Sharma', 'From 99acres, Skyline Towers 3 BHK. 9:41 am', 'Open lead', 'lead/' + enc('Priya Sharma'), 1],
    ['Today', 'alert', 'Follow-up is overdue: Arjun Reddy', 'Promised the price yesterday. 9:05 am', 'Open lead', 'lead/' + enc('Arjun Reddy'), 1, 'red'],
    ['Today', 'pin', 'Site visit today at 11:00 am', 'Neha Kapoor, Green Meadows. 9:10 am', 'Open visits', 'visits'],
    ['Today', 'chat', 'Sneha mentioned you in a note', 'On Rahul Verma: “Ravi, can you approve the floor change?” 8:52 am', 'Open lead', 'lead/' + enc('Rahul Verma'), 1, '', 'Mentions'],
    ['Yesterday', 'rupee', 'Booking amount received', 'Meera Rao, A-1403, ₹2,00,000. 6:20 pm', 'Open booking', 'bookings', 0, 'green'],
    ['Yesterday', 'building', 'Hold ended on A-1208', 'The unit is available again. 4:00 pm', 'Open units', 'inventory'],
    ['Yesterday', 'upload', 'Import finished', '118 leads added, 3 rows need a look. 11:32 am', 'Open leads', 'leads'],
    ['Yesterday', 'whatsapp', 'WhatsApp messages at 64% of your plan', '3,200 of 5,000 used this month. 9:00 am', 'Open plan', 'plan', 0, 'amber']
  ];
  var nf = 'All', unreadCount = function () { return N.filter(function (n) { return n[6]; }).length; };
  M.screen('notifications', {
    group: 'Start', title: 'Notifications', sub: function () { return unreadCount() ? unreadCount() + ' unread' : 'All read'; }, kind: 'page', ws: ['notifications'],
    actions: [{ icon: 'checks', label: 'Mark all read', act: 'start_readall' }, { icon: 'settings', label: 'Notification settings', go: 'notify' }],
    body: function () {
      var list = N.map(function (n, i) { return [n, i]; }).filter(function (x) { var n = x[0]; return nf === 'All' || nf === 'Unread' && n[6] || nf === 'Mentions' && n[8] || nf === n[0]; });
      var groups = [], by = {};
      list.forEach(function (x) { var g = x[0][0]; if (!by[g]) { by[g] = []; groups.push(g); } by[g].push(x); });
      return '<div class="m-chips">' + [['All', 'All'], ['Unread', 'Unread ' + unreadCount()], ['Mentions', 'Mentions'], ['Buyer room', 'Buyer room']].map(function (c) { return '<button type="button" class="chip" aria-pressed="' + (nf === c[0]) + '" data-act="start_nf" data-arg="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
        (groups.length ? groups.map(function (g) {
          return M.head(g) + M.list(by[g].map(function (x) {
            var n = x[0];
            return '<button type="button" class="m-row" style="align-items:flex-start" data-act="start_note" data-arg="' + x[1] + '">' + M.tile(n[1] === 'heart' ? 'star' : n[1], n[7] || (g === 'Buyer room' ? 'brand' : '')) +
              '<span class="m-grow"><b>' + (n[6] ? '<span class="start-dot" role="img" aria-label="Unread"></span>' : '') + esc(n[2]) + '</b><span class="m-sub">' + esc(n[3]) + '</span><span class="m-link" style="min-height:24px;font-size:var(--text-sm)">' + esc(n[4]) + '</span></span></button>';
          }));
        }).join('') : M.hero('checks', 'You are all caught up', 'New alerts show here.', 'green'));
    },
    empty: ['No notifications', 'New leads, visits and mentions show here.', 'Choose what to be told', { go: 'notify' }]
  });
  M.act('start_nf', function (el) { nf = el.dataset.arg; M.paint(); });
  M.act('start_readall', function () { N.forEach(function (n) { n[6] = 0; }); M.paint(); M.toast('All marked as read'); });
  M.act('start_note', function (el) {
    var n = N[+el.dataset.arg]; n[6] = 0;
    if (n[5]) return M.go(n[5]);
    M.show(M.sheets.start_answer());
  });
  M.sheet('start_answer', function () {
    return { title: 'Answer Priya', ok: 'Send answer', done: 'Answer sent to her buyer room', body: '<p class="m-muted">“Is covered parking included?”</p>' + M.form(M.field('Your answer', { type: 'area', req: true, placeholder: 'Type your answer' })) };
  });

  /* =====================================================  profile */
  var pf = { tab: 'me', photo: false, blocked: false, langs: 'English, Hindi, Telugu', sessions: [['This phone', 'Hyderabad, now'], ['Chrome on Windows', 'Hyderabad, today 9:12 am'], ['Safari on iPad', 'Site office, 9 December']] };
  M.screen('profile', {
    group: 'Account', title: 'My profile', kind: 'page', ws: ['profile'],
    actions: [{ icon: 'dots', label: 'Account actions', menu: 'start_account' }],
    body: function () {
      var face = pf.photo ? '<span class="avatar start-face avatar--blue" role="img" aria-label="Your new photo">' + ico('user') + '</span>' : '<span class="avatar start-face avatar--lime" aria-hidden="true">RK</span>';
      var head = center('<div>' + face + '</div><div><h2>' + esc(D.me.name) + '</h2><p class="m-muted">' + esc(D.me.role) + ', ' + esc(D.workspace.name) + '</p></div>' + M.btn('Change photo', { icon: 'camera', menu: 'start_photo' }));
      var seg = '<div class="m-seg" role="tablist">' + [['me', 'About me'], ['sec', 'Security'], ['al', 'Alerts'], ['terms', 'Terms']].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (pf.tab === t[0]) + '" data-act="start_pftab" data-arg="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
      var body;
      if (pf.tab === 'me') body = card(M.field('Name', { value: D.me.name, req: true, name: 'name' }) + M.field('Job title', { value: 'Sales head' }) + M.field('Phone', { type: 'tel', value: D.me.phone }) +
        M.field('Time zone', { type: 'select', value: 'India, IST', options: ['India, IST', 'Dubai, GST', 'Singapore, SGT'] }) +
        M.field('Availability', { type: 'select', value: 'Available', options: ['Available', 'Away', 'On leave'], help: 'Away or on leave: new leads go to someone else.' }) +
        M.field('Languages', { type: 'multi', value: pf.langs, options: ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Marathi', 'Urdu'], help: 'Used to give buyers to someone who speaks their language.' }) + primary('Save profile', 'start_pfsave'));
      else if (pf.tab === 'sec') body = M.list([M.row({ icon: 'send', title: 'Sign-in email', sub: D.me.email, sheet: 'start_email', end: ico('chevron-right') }), M.row({ icon: 'key', title: 'Change password', sub: 'At least 10 characters', sheet: 'start_password', end: ico('chevron-right') })]) +
        M.head('Where you are signed in') + M.list(pf.sessions.map(function (s, i) { return M.row({ icon: i === 1 ? 'globe' : 'phone', tone: i ? '' : 'green', title: s[0], sub: s[1], end: i ? M.link('Sign out', { act: 'start_session', arg: i }) : M.tag('Current', 'green') }); })) +
        M.head('Sign-in log') + M.list([M.row({ title: 'Today 9:12 am', sub: 'Chrome on Windows, Hyderabad', end: M.tag('Signed in', 'green') }), M.row({ title: 'Yesterday 11:48 pm', sub: 'Unknown device, Pune', end: M.tag('Failed') })]) +
        '<p class="m-muted">Something you do not know? Change your password and tell your admin.</p>';
      else if (pf.tab === 'al') body = M.list([M.toggle('New leads given to me', '', true), M.toggle('Follow-ups that are due', '', true), M.toggle('Site visits', '30 minutes before', true), M.toggle('A daily summary at 9 am', '', false), M.toggle('When someone mentions me', '', true)]) + M.btn('All notification settings', { block: true, go: 'notify' });
      else body = M.list([M.row({ icon: 'file', title: 'Terms of use, version 3', sub: 'Accepted 2 October 2026', sheet: 'start_terms', end: ico('chevron-right') }), M.row({ icon: 'shield', title: 'Privacy notice', sub: 'Accepted 2 October 2026', sheet: 'start_terms', end: ico('chevron-right') })]) + M.btn('Preview the new terms pop-up', { block: true, icon: 'eye', sheet: 'start_newterms', arg: 'preview' });
      return head + (pf.blocked ? M.banner('That file is not allowed. Choose a PNG or JPG up to 1 MB.', 'red', 'alert') : '') + seg + body;
    }
  });
  M.act('start_pftab', function (el) { pf.tab = el.dataset.arg; M.paint(); });
  M.act('start_pfsave', function () { if (!valid()) return; pf.langs = field('Languages'); if (!pf.langs) return M.toast('Tick at least one language'); M.toast('Profile saved'); });
  M.act('start_session', function (el) { var s = pf.sessions.splice(+el.dataset.arg, 1)[0]; M.paint(); M.toast('Signed out of ' + s[0]); });
  M.menu('start_photo', function () {
    var set = function (photo, blocked, msg) { return function () { pf.photo = photo; pf.blocked = blocked; M.paint(); if (msg) M.toast(msg); }; };
    return { title: 'Profile photo', items: [{ icon: 'camera', label: 'Take a photo', run: set(true, false, 'Photo saved') }, { icon: 'photo', label: 'Choose from gallery', sub: 'PNG or JPG, up to 1 MB', run: set(true, false, 'Photo saved') }, { icon: 'alert', label: 'Try a blocked file', run: set(pf.photo, true) }, { icon: 'trash', label: 'Remove photo', danger: true, run: set(false, false, 'Photo removed') }] };
  });
  M.menu('start_account', function () {
    return { title: 'Account', items: [{ icon: 'refresh', label: 'Switch workspace', go: 'workspaces' }, { icon: 'settings', label: 'App settings', go: 'appsettings' }, { icon: 'trash', label: 'Delete my account', danger: true, go: 'deleteaccount' }, { icon: 'logout', label: 'Sign out', confirm: 'Sign out?|Changes that are waiting stay on this phone and send after you sign in again.|Sign out|Signed out|signedout' }] };
  });
  M.sheet('start_email', function () { return { title: 'Change sign-in email', ok: 'Send confirmation', done: 'Open the link we sent to the new address', body: '<p class="m-muted">Until you open the link, you sign in with ' + esc(D.me.email) + '.</p>' + M.form(M.field('New email', { type: 'email', req: true }) + M.field('Current password', { type: 'password', req: true })) }; });
  M.sheet('start_password', function () { return { title: 'Change password', ok: 'Change password', done: 'Password changed. Other devices are signed out.', body: M.form(M.field('Current password', { type: 'password', req: true }) + M.field('New password', { type: 'password', req: true, help: PASS_HELP }) + M.field('Type it again', { type: 'password', req: true })) + '<p class="m-muted">This signs you out of your other devices.</p>' }; });

  /* =====================================================  notices, no access, not found */
  var NT = { announce: true, support: true };
  M.screen('notices', {
    group: 'Start', title: 'Notices', sub: 'Banners that apply to your workspace', kind: 'page', ws: ['notices'],
    body: function () {
      var notice = function (tone, icon, label, title, text, button) { return '<section class="m-card"><div class="start-who">' + M.tile(icon, tone) + '<span class="m-grow"><span class="m-muted">' + label + '</span><b>' + title + '</b></span></div><p class="m-muted" style="margin:var(--space-xs) 0 var(--space-sm)">' + text + '</p>' + M.btns([button]) + '</section>'; };
      return (NT.announce ? notice('brand', 'bell', 'Announcement from VelBEE', 'Planned work on 20 December', '1 am to 2 am. Messages wait and go out after.', M.btn('Close notice', { act: 'start_closenote' })) : '') +
        notice('amber', 'rupee', 'Payment', 'Your payment is overdue', 'Pay by 20 December to keep adding records.', M.btn('Pay now', { kind: 'primary', go: 'billing' })) +
        notice('amber', 'lock', 'Read only', 'This workspace is read only', 'You can see and export everything. Ask your owner to renew the plan.', M.btn('See plans', { go: 'plan' })) +
        (NT.support ? notice('red', 'shield', 'Support access', 'VelBEE support is viewing', 'Read only, ends at 4:30 pm. Every page opened is logged.', M.btn('End now', { kind: 'danger', act: 'start_endsupport' })) : '') +
        M.head('Full pages') + M.list([M.row({ icon: 'lock', title: 'Workspace suspended', go: 'suspended' }), M.row({ icon: 'refresh', title: 'Maintenance', go: 'maintenance' }), M.row({ icon: 'shield', title: 'No access', go: 'noaccess' })]);
    },
    empty: ['No notices', 'Notices from your admin show here.', 'Open today', { go: 'today' }]
  });
  M.act('start_endsupport', function () { M.show({ title: 'End support access?', center: true, danger: true, ok: 'End access', body: '<p>VelBEE support can no longer see this workspace.</p>', done: 'Support access ended', onOk: function () { NT.support = false; M.paint(); } }); });
  M.act('start_closenote', function () { NT.announce = false; M.paint(); M.toast('Notice closed'); });

  var asked = false;
  M.screen('noaccess', {
    group: 'Start', title: 'No access', kind: 'page', states: false, ws: ['noaccess'],
    body: function () {
      return M.hero('lock', 'You cannot open this page', 'Your role, Agent, does not include billing. Ask Ravi Kumar, your admin, if you need it.', 'amber') +
        (asked ? M.banner('Ravi Kumar was asked to give you access.', 'green', 'check') : M.btn('Ask for access', { kind: 'primary', block: true, act: 'start_ask' })) + M.btn('Back to today', { block: true, go: 'today' });
    }
  });
  M.act('start_ask', function () { asked = true; M.paint(); });

  M.screen('notfound', {
    group: 'Start', title: 'Page not found', kind: 'page', states: false, ws: ['notfound'],
    body: function () {
      return M.hero('search', 'We could not find that page', 'The lead or page may have been deleted, or the link is wrong. Search for it, or go back to today.', 'brand') +
        M.btn('Back to today', { kind: 'primary', block: true, go: 'today' }) + M.btn('Search', { block: true, icon: 'search', go: 'search' }) +
        M.head('You may be looking for') + M.list([M.row({ icon: 'users', title: 'Leads', go: 'leads' }), M.row({ icon: 'trash', title: 'Ask your admin about the recycle bin', sub: 'Deleted records wait 30 days', go: 'help' })]);
    }
  });

  /* =====================================================  get started */
  var STEPS = [['Add your company details', 'Name, logo and address', 'Open', 'setup', 1], ['Add your first project', 'Skyline Towers, 2 towers, 192 units', 'Open', 'projects', 1], ['Invite your team', '3 people joined, 1 invite waiting', 'Open', 'team', 1], ['Import your leads', '412 leads brought in from a spreadsheet', 'Open', 'leads', 1], ['Connect WhatsApp and your portals', 'WhatsApp, 99acres and MagicBricks are ready to connect.', 'Connect', 'connectors', 0], ['Set who gets new leads', 'Share new leads fairly across your team', 'Set rules', 'automations', 0]];
  var sample = false;
  M.screen('start', {
    group: 'Start', name: 'Get started', title: 'Get started', sub: '4 of 6 steps done', kind: 'page', ws: ['start'],
    actions: [{ icon: 'help', label: 'Help', go: 'help' }],
    body: function () {
      return '<section class="m-card m-card--brand"><h2>Almost set up</h2><p class="m-muted" style="margin-bottom:var(--space-sm)">About 10 minutes left.</p><div style="display:flex;gap:var(--space-2xs)" role="img" aria-label="4 of 6 steps done">' + STEPS.map(function (s) { return '<i style="flex:1;height:8px;border-radius:var(--radius-pill);background:' + (s[4] ? 'var(--color-lime-500)' : 'var(--color-brand-200)') + '"></i>'; }).join('') + '</div></section>' +
        M.card('Next best step', '<p>Connect 99acres so new portal enquiries arrive as leads on their own.</p><p class="m-muted">99acres is ready to connect.</p>' + after([M.btn('Open connectors', { kind: 'primary', go: 'connectors' })])) +
        M.head('Setup steps') + M.list(STEPS.map(function (s) { return M.row({ icon: s[4] ? 'check' : 'clock', tone: s[4] ? 'green' : 'amber', title: s[0], sub: s[1], go: s[3], end: '<span class="m-link" style="min-height:0">' + s[2] + '</span>' }); })) +
        M.head('Good to know') + M.list([M.row({ icon: 'upload', title: 'Bring more leads later', sub: 'Import works any time', go: 'leads' }), M.row({ icon: 'key', title: 'Decide who sees what', sub: 'Roles for admin, manager and sales', go: 'roles' }), M.row({ icon: 'whatsapp', title: 'Save your WhatsApp templates', sub: 'Price list, visit reminder, thank you', go: 'inbox' })]) +
        M.card('Try it with sample data', '<p class="m-muted">Adds sample leads, a project and a few visits, so your team can practise. Each one is tagged Sample and can be removed in one tap.</p>' + after([sample ? M.btn('Remove sample data', { act: 'start_sample' }) : M.btn('Add sample data', { act: 'start_sample' })])) +
        M.card('Need a hand setting up?', '<p class="m-muted">The VelBEE team can call you.</p>' + after([M.btn('Request setup help', { icon: 'phone', sheet: 'start_setup' })]));
    },
    empty: ['No steps to show', 'Setup steps show here for a new workspace.', 'Open today', { go: 'today' }]
  });
  M.act('start_sample', function () { sample = !sample; M.paint(); M.toast(sample ? 'Sample data added' : 'Sample data removed'); });
  M.sheet('start_setup', function () { return { title: 'Request setup help', ok: 'Request setup help', done: 'Request sent. We will call you.', body: M.form(M.field('What do you need help with?', { type: 'select', value: 'Importing our leads', options: ['Importing our leads', 'Connecting WhatsApp', 'Connecting portals', 'Projects and units', 'Something else'] }) + M.field('Best time to call', { type: 'select', value: 'Morning', options: ['Morning', 'Afternoon', 'Evening'] }) + M.field('Anything else', { type: 'area' })) }; });

  /* =====================================================  help and Ask VelBEE */
  var TOPICS = [['walk', 'Getting started', 'Set up your company, projects and team in six steps.'], ['users', 'Leads', 'Add, import, assign and follow up on buyers.'], ['inbox', 'Inbox and WhatsApp', 'Reply to buyers and use approved templates.'], ['pin', 'Site visits', 'Book, remind, check in and record the outcome.'], ['building', 'Inventory', 'Towers, units, holds, bookings and price lists.'], ['rupee', 'Billing', 'Plans, usage, invoices and payment details.']];
  var FAQ = [
    ['How do leads from portals reach VelBEE?', 'Through each portal’s official lead feed. Open Settings, Connectors, choose the portal and follow the three steps. A connector shows Connected after its first real lead.'],
    ['Who gets a new lead?', 'The lead rules decide. People who are away or on leave are skipped.'],
    ['What happens when a unit hold runs out?', 'The unit becomes available again and the person who held it is told.'],
    ['Can I work with AI switched off?', 'Yes. Every screen works without it. You only lose the suggestions.'],
    ['How do I sign in on a new phone?', 'With your work email and password. If you forget the password, use Forgot password to get a reset link by email.'],
    ['Does VelBEE work out broker commission?', 'No. VelBEE never calculates or pays commissions.']
  ];
  M.screen('help', {
    group: 'Start', title: 'Help', sub: 'Answers, guides and what is new', kind: 'page', ws: ['help'],
    actions: [{ icon: 'send', label: 'Contact VelBEE', go: 'velbeehelp' }],
    body: function () {
      return M.search('What do you need help with?') +
        '<div class="m-chips">' + ['Import leads', 'Hold a unit', 'Invite a teammate', 'Connect 99acres'].map(function (c) { return '<button type="button" class="chip" data-sheet="start_how" data-arg="' + c + '">' + c + '</button>'; }).join('') + '</div>' +
        M.head('Guides') + M.list(TOPICS.map(function (t, i) { return M.row({ icon: t[0], tone: 'brand', title: t[1], sub: t[2], sheet: 'start_topic', arg: i, end: ico('chevron-right') }); })) +
        M.head('Common questions') + M.list(FAQ.map(function (q, i) { return M.row({ title: q[0], sheet: 'start_faq', arg: i, end: ico('chevron-down') }); })) +
        M.card('What is new, December 2026', M.time([['building', 'Hold a unit from the lead page', 'Pick a unit the buyer likes and hold it for 24 hours.'], ['whatsapp', 'Visit reminders on WhatsApp', 'Buyers get a reminder one day and one hour before.'], ['report', 'Source report', 'See leads, visits and bookings for each provider.']])) +
        M.card('Still stuck?', '<p class="m-muted">Ask the VelBEE team. We reply on working days, 10 am to 7 pm.</p>' + after([M.btn('Contact VelBEE', { kind: 'primary', go: 'velbeehelp' }), M.btn('Send diagnostics', { go: 'diagnostics' })])) +
        '<p class="m-muted">All names, numbers and prices in this prototype are sample data. Nothing is saved or sent.</p>';
    }
  });
  M.sheet('start_topic', function (i) { var t = TOPICS[+i]; return { title: t[1], ok: 'Close', cancel: false, body: '<p>' + esc(t[2]) + '</p>' + M.time([['check', 'Open the area from All areas', 'Everything for this topic is in one place.', 'green'], ['check', 'Tap the main button', 'Each screen has one main action.', 'green'], ['check', 'Ask us if it is not clear', 'Contact VelBEE from Help.', 'green']]) }; });
  M.sheet('start_faq', function (i) { var q = FAQ[+i]; return { title: 'Answer', ok: 'Close', cancel: false, body: '<p><b>' + esc(q[0]) + '</b></p><p>' + esc(q[1]) + '</p>' }; });
  M.sheet('start_how', function (a) {
    var how = { 'Import leads': ['Open Leads, then More, then Import leads. Choose your spreadsheet and match the columns.', 'leads'], 'Hold a unit': ['Open the lead, choose a unit the buyer likes and tap Hold. It lasts 24 hours.', 'inventory'], 'Invite a teammate': ['Open Team, tap Invite, enter the work email and choose a role.', 'team'], 'Connect 99acres': ['Open Connectors, choose 99acres and follow the three steps. It is ready to connect.', 'connectors'] }[a] || ['', 'help'];
    return { title: a, ok: 'Take me there', cancel: 'Close', then: how[1], body: '<p>' + esc(how[0]) + '</p>' };
  });

  var ASK = [['1042', 'MagicBricks leads are not coming in', 'Ravi Kumar', 'Waiting for you', 'VelBEE, today 9:10 am', 'amber', 1], ['1038', 'How do I change the visit reminder text?', 'Sneha N.', 'We are on it', 'You, yesterday', 'blue', 1], ['1019', 'Move one project to another workspace', 'Ravi Kumar', 'Closed', 'VelBEE, 2 December', '', 0]];
  var askTab = 1;
  M.screen('velbeehelp', {
    group: 'Start', name: 'Ask VelBEE', title: 'Ask VelBEE', sub: 'Your questions to the VelBEE team', kind: 'page', ws: ['velbeehelp'],
    body: function () {
      var rows = ASK.filter(function (q) { return q[6] === askTab; });
      return '<div class="m-seg" role="tablist">' + [[1, 'Open'], [0, 'Closed']].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (askTab === t[0]) + '" data-act="start_asktab" data-arg="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        (rows.length ? rows.map(function (q) {
          return '<section class="m-card"><div class="m-head"><span class="m-muted">Question ' + q[0] + '</span>' + M.tag(q[3], q[5]) + '</div><p><b>' + esc(q[1]) + '</b></p><p class="m-muted">Asked by ' + q[2] + (q[2].slice(-1) === '.' ? '' : '.') + ' Last reply: ' + q[4] + '.</p>' + after([M.btn('Open question', { sheet: 'start_thread', arg: q[0] })]) + '</section>';
        }).join('') : M.hero('send', 'No requests here', 'Ask VelBEE and your requests show here.', 'brand')) + '<p class="m-muted" style="text-align:center">We reply on working days, 10 am to 7 pm.</p>';
    },
    footer: function () { return M.btn('New question', { kind: 'primary', icon: 'plus', sheet: 'start_question' }); },
    empty: ['No requests yet', 'Ask VelBEE and your requests show here.', 'Open help', { go: 'help' }]
  });
  M.act('start_asktab', function (el) { askTab = +el.dataset.arg; M.paint(); });
  M.sheet('start_question', function () {
    return { title: 'New question', ok: 'Send question', done: 'Question sent', body: M.form(M.field('Subject', { req: true }) + M.field('Details', { type: 'area', req: true, placeholder: 'What happened, and what did you expect?' })),
      onOk: function (v) { ASK.unshift([String(1043 + ASK.length - 3), v.Subject, D.me.name, 'Sent', 'You, just now', 'blue', 1]); askTab = 1; M.paint(); } };
  });
  M.sheet('start_thread', function (no) {
    var q = ASK.filter(function (x) { return x[0] === no; })[0] || ASK[0];
    var talk = no === '1042' ? [['MagicBricks leads have stopped since Friday.', 'Ravi, 12 Dec 6:40 pm', 1], ['The portal key has expired. Can you copy a new one from your MagicBricks account?', 'VelBEE, today 9:10 am']] : [[q[1], q[2] + ', earlier', 1], ['Thank you. We are looking at it.', 'VelBEE']];
    return { title: 'Question ' + q[0], ok: q[6] ? 'Send reply' : 'Close', cancel: q[6] ? 'Cancel' : false, done: q[6] ? 'Reply sent' : '', body: '<p><b>' + esc(q[1]) + '</b></p><div class="start-thread">' + M.bubbles(talk) + '</div>' + (q[6] ? M.form(M.field('Your reply', { type: 'area', req: true })) : '') };
  });

  /* =====================================================  briefing */
  var br = { drop: true, answer: '', asked: '' };
  var ANSWERS = { 'Which hot leads have no visit booked?': 'Vikram Singh and Sana Joshi are booked already. Every other hot lead has a visit booked.', 'Show bookings by project': 'Skyline Towers 2, Green Meadows 1, Lake Vista 1 this month, worth ₹5.1 Cr.', 'Who came from 99acres?': '140 leads this quarter. The newest are Priya Sharma and Amit Mehta.', 'Leads by source': '99acres 140, Meta ads 99, MagicBricks 74, WhatsApp 58, Walk-in 41.' };
  M.screen('briefing', {
    group: 'Start', title: 'Briefing', sub: D.today, kind: 'page', ws: ['briefing'],
    body: function () {
      return (br.drop ? '<section class="m-card"><div class="start-who">' + M.tile('alert', 'amber') + '<span class="m-grow"><b>MagicBricks sent no leads for 2 days</b><span class="m-muted">It usually sends about 3 a day. Check the portal listing and the connector.</span></span></div><div style="margin-top:var(--space-sm)">' + M.btns([M.btn('Check connector', { go: 'connectors' }), M.btn('Dismiss', { kind: 'ghost', act: 'start_drop' })]) + '</div></section>' : '') +
        M.form(M.field('Briefing for', { type: 'select', value: D.me.name, options: D.team })) +
        M.card('Your morning', M.list([M.row({ icon: 'phone', tone: 'lime', title: 'Call Priya Sharma', sub: 'Today, 12:00 pm', go: 'lead/' + enc('Priya Sharma') }), M.row({ icon: 'pin', tone: 'lime', title: 'Confirm Rahul’s visit', sub: 'Today, 5:15 pm', go: 'lead/' + enc('Rahul Verma') }), M.row({ icon: 'alert', tone: 'red', title: 'Send Arjun the price', sub: 'Promised yesterday', go: 'lead/' + enc('Arjun Reddy') })])) +
        M.ai('Written by AI at 8:00 am from your own records', '3 things are due. Meera Rao visits on Saturday at 10:00 am. 1 new hot lead since last night: Priya Sharma.', [M.btn('Plan my day', { icon: 'navigate', go: 'todayplan' })]) +
        M.card('Yesterday, for the manager', M.kpis([['New leads', '31', '26 contacted'], ['Visits done', '6', 'Saturday']]) + '<p class="m-muted" style="margin-top:var(--space-xs)">1 booking (₹62 L). Fastest first reply: Ravi Kumar, 4 minutes. 5 leads had no reply by the end of the day. Sneha N. has the most overdue tasks: 4.</p>' + after([M.btn('See yesterday’s leads', { go: 'leads' }), M.btn('Email settings', { go: 'notify' })])) +
        M.card('Ask VelBEE', M.form(M.field('Your question', { value: br.asked, name: 'q', placeholder: 'Ask about your own data' })) + '<div style="margin-top:var(--space-xs)">' + M.btns([M.btn('Ask', { kind: 'primary', act: 'start_askai' })]) + '</div>' +
          '<div class="m-chips" style="margin-top:var(--space-xs)">' + Object.keys(ANSWERS).map(function (q) { return '<button type="button" class="chip" data-act="start_askq" data-arg="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' +
          (br.answer ? '<div style="margin-top:var(--space-xs)">' + M.ai(br.asked, br.answer, [M.btn('Open leads', { go: 'leads' }), M.btn('Clear', { kind: 'ghost', act: 'start_askclear' })]) + '</div>' : '')) +
        M.card('Describe your business', '<p class="m-muted">Get a suggested pipeline and lead fields. Nothing changes until you apply.</p>' + after([M.btn('Suggest a setup', { icon: 'star', sheet: 'start_suggest' })]));
    },
    empty: ['Nothing to brief today', 'Tasks, visits and waiting replies show here each morning.', 'Open tasks', { go: 'tasks' }]
  });
  M.act('start_drop', function () { br.drop = false; M.paint(); M.toast('Dismissed'); });
  M.act('start_askq', function (el) { br.asked = el.dataset.arg; br.answer = ANSWERS[br.asked]; M.paint(); });
  M.act('start_askai', function () { var q = field('q').trim(); if (!q) return M.toast('Type a question first'); br.asked = q; br.answer = ANSWERS[q] || 'I can answer from leads, visits, bookings and sources. Try one of the questions below.'; M.paint(); });
  M.act('start_askclear', function () { br.asked = br.answer = ''; M.paint(); });
  M.sheet('start_suggest', function () {
    return { title: 'Suggest a setup', ok: 'Get suggestion', body: M.form(M.field('Describe your business', { type: 'area', req: true, placeholder: 'For example: we sell 2 and 3 BHK flats in Hyderabad' })),
      onOk: function () { M.show({ title: 'Suggested setup', ok: 'Apply', done: 'Setup applied', body: M.ai('Suggested by AI. Check before you apply.', 'Stages: New, Contacted, Visit booked, Visit done, Negotiation, Booked, Lost. Lead fields: Budget, Home type, Preferred floor, Loan needed.') }); } };
  });

  /* =====================================================  today plan */
  var plan = { done: {}, order: 'time' };
  var STOPS = [
    ['priya', '12:00 pm', 'Call Priya Sharma', 'Asked for a call. From the office.', 'phone', 'lead/' + enc('Priya Sharma')],
    ['arjun', '12:30 pm', 'Send Arjun the price', 'Overdue from yesterday.', 'send', 'lead/' + enc('Arjun Reddy')],
    ['anita', '2:00 pm', 'Reply to Anita’s counter offer', 'Villa 14. Waiting since 10 December.', 'chat', 'lead/' + enc('Anita Desai')],
    ['rahul', '5:15 pm', 'Site visit with Rahul Verma', 'Green Meadows, Kondapur. About 25 minutes from the office.', 'pin', 'lead/' + enc('Rahul Verma')]
  ];
  function map() {
    return '<svg class="start-map" viewBox="0 0 358 160" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Route from the Gachibowli office to Green Meadows, Kondapur, 7 km">' +
      '<g fill="none" stroke="var(--color-surface)" stroke-width="10" stroke-linecap="round"><path d="M-10 40 L120 52 L230 20 L370 34"/><path d="M-10 128 L90 112 L200 130 L370 100"/><path d="M70 -10 L86 80 L60 170"/><path d="M250 -10 L232 90 L262 170"/></g>' +
      '<path d="M52 116 L90 112 L86 80 L150 74 L232 90 L242 44 L292 40" fill="none" stroke="var(--color-brand-500)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="52" cy="116" r="9" fill="var(--color-ink)" stroke="var(--color-surface)" stroke-width="3"/><circle cx="292" cy="40" r="10" fill="var(--color-lime-500)" stroke="var(--color-night)" stroke-width="3"/>' +
      '<text x="26" y="146">Office</text><text x="254" y="66">Green Meadows</text></svg>';
  }
  M.screen('todayplan', {
    group: 'Start', name: 'Today plan', title: 'Today plan', sub: D.today, kind: 'full', ws: [],
    actions: [{ icon: 'share', label: 'Share plan', toast: 'Plan shared with your team leader' }],
    body: function () {
      var list = plan.order === 'time' ? STOPS : [STOPS[1], STOPS[0], STOPS[2], STOPS[3]];
      var next = list.filter(function (s) { return !plan.done[s[0]]; })[0];
      return map() + '<p class="m-muted">1 site visit, 3 follow-ups. 7 km to Kondapur. Leave by 4:40 pm.</p>' +
        (plan.order === 'time' ? M.ai('AI suggestion', 'Send Arjun the price before calling Priya. He has waited since yesterday.', [M.btn('Use this order', { act: 'start_order' })]) : M.banner('Order changed. Overdue work is first.', 'green', 'check')) +
        '<ol class="start-route">' + list.map(function (s, i) {
          var done = plan.done[s[0]];
          return '<li><span class="start-num' + (next === s ? ' start-num--on' : '') + '">' + (done ? ico('check') : i + 1) + '</span><div class="start-stop"><p class="m-muted">' + s[1] + '</p><p><b>' + s[2] + '</b></p><p class="m-muted" style="margin-bottom:var(--space-xs)">' + s[3] + '</p>' +
            M.btns([M.btn(s[0] === 'rahul' ? 'Directions' : 'Open', s[0] === 'rahul' ? { icon: 'navigate', sheet: 'start_directions' } : { icon: s[4], go: s[5] }), M.btn(done ? 'Undo' : 'Done', { kind: 'ghost', act: 'start_stop', arg: s[0] })]) + '</div></li>';
        }).join('') + '</ol>';
    },
    footer: function () { return M.btn('Start directions', { kind: 'primary', icon: 'navigate', sheet: 'start_directions' }); },
    empty: ['No plan today', 'Visits and follow-ups for today show here in order.', 'Open calendar', { go: 'calendar' }]
  });
  M.act('start_order', function () { plan.order = 'ai'; M.paint(); });
  M.act('start_stop', function (el) { var k = el.dataset.arg; plan.done[k] = !plan.done[k]; M.paint(); });
  M.sheet('start_directions', function () {
    return { title: 'Directions to Green Meadows', ok: 'Open maps', done: 'Opening your maps app', body: M.facts([['From', 'Sunrise office, Gachibowli'], ['To', 'Green Meadows, Kondapur'], ['Distance', '7 km'], ['Drive', 'About 25 minutes']]) + M.form(M.field('Open with', { type: 'select', value: 'Google Maps', options: ['Google Maps', 'Apple Maps', 'Ola Maps'] })) };
  });

  /* =====================================================  speak an update */
  var sp = { step: 'idle', lead: 'Rahul Verma' }, spTimer;
  var bars = function () { var s = ''; [18, 34, 48, 26, 40, 56, 30, 22, 46, 52, 28, 38, 16, 44, 32, 50, 24].forEach(function (h) { s += '<i style="height:' + h + 'px"></i>'; }); return '<div class="start-wave" aria-hidden="true">' + s + '</div>'; };
  M.screen('speak', {
    group: 'Start', name: 'Speak an update', title: 'Speak an update', kind: 'full', ws: [],
    body: function () {
      var who = M.form(M.field('Lead', { type: 'select', value: sp.lead, options: D.leads.map(function (l) { return l.name; }) }));
      if (sp.step === 'idle') return who + center('<button type="button" class="start-mic" aria-label="Start recording" data-act="start_rec">' + ico('mic') + '</button><h2>Tap and talk</h2><p class="m-muted">Say what happened and what to do next. Telugu, Hindi and English work.</p>') +
        M.card('Try saying', '<p class="m-muted">“Visit done. He liked the 4 BHK villa, wants a better price. Call him Tuesday.”</p>') + M.btn('Type it instead', { block: true, icon: 'edit', act: 'start_type' });
      if (sp.step === 'rec') return who + center('<h2 data-clock>0:00</h2>' + bars() + '<button type="button" class="start-mic" aria-label="Stop recording" data-act="start_stoprec">' + ico('check') + '</button><p class="m-muted">Listening. Tap to finish.</p>') + M.btn('Cancel recording', { block: true, kind: 'ghost', act: 'start_redo' });
      if (sp.step === 'typed') return who + card(M.field('What happened', { type: 'area', req: true, name: 'note' }) + M.field('Stage', { type: 'select', options: D.stages, value: D.lead(sp.lead).stage }) + M.field('Next follow-up', { type: 'date' })) + M.btn('Record instead', { block: true, icon: 'mic', act: 'start_redo' });
      return who + M.card('What you said', '<p class="m-muted">“Visit done. He liked the 4 BHK villa but wants a better price. Call him on Tuesday.”</p>' + after([M.btn('Play', { icon: 'play', toast: 'Playing your 0:14 recording' }), M.btn('Record again', { icon: 'mic', act: 'start_redo' })])) +
        '<div class="m-ai"><p class="m-muted">Written by AI. Check and change before saving.</p>' + M.form(M.field('What happened', { type: 'area', req: true, name: 'note', value: 'Visit done. Liked the 4 BHK villa. Wants a better price.' }) + M.field('Stage', { type: 'select', value: 'Negotiation', options: D.stages }) + M.field('Next follow-up', { type: 'date', value: '15 Dec 2026' })) + '</div>';
    },
    footer: function () { return sp.step === 'review' || sp.step === 'typed' ? M.btn('Save update', { kind: 'primary', act: 'start_savevoice' }) : ''; },
    mount: function (box) {
      clearInterval(spTimer);
      var c = box.querySelector('[data-clock]');
      if (c) { var n = 0; spTimer = setInterval(function () { if (!c.isConnected) return clearInterval(spTimer); n++; c.textContent = '0:' + (n < 10 ? '0' : '') + n; }, 1000); }
    }
  });
  var keepLead = function () { sp.lead = field('Lead') || sp.lead; };
  M.act('start_rec', function () { keepLead(); sp.step = 'rec'; M.paint(); });
  M.act('start_stoprec', function () { keepLead(); sp.step = 'review'; M.paint(); });
  M.act('start_redo', function () { keepLead(); sp.step = 'idle'; M.paint(); });
  M.act('start_type', function () { keepLead(); sp.step = 'typed'; M.paint(); });
  M.act('start_savevoice', function () { if (!valid()) return; keepLead(); sp.step = 'idle'; M.go('lead/' + enc(sp.lead)); M.toast('Update saved on ' + sp.lead); });

  /* =====================================================  scan */
  var sc = { step: 'camera', what: 'card', torch: false };
  M.screen('scan', {
    group: 'Start', name: 'Scan card or document', title: function () { return sc.step === 'review' ? 'Check the details' : sc.what === 'card' ? 'Scan a visiting card' : 'Scan a document'; }, kind: 'full', ws: [],
    body: function () {
      var seg = '<div class="m-seg" role="tablist">' + [['card', 'Visiting card'], ['doc', 'Document']].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (sc.what === t[0]) + '" data-act="start_scanwhat" data-arg="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
      if (sc.step === 'camera') return seg + '<div class="start-view" style="height:380px">' + (sc.torch ? '<span class="tag tag--lime" style="position:absolute;top:var(--space-sm)">Light on</span>' : '') +
        '<div class="start-frame"' + (sc.what === 'doc' ? ' style="height:264px;width:208px"' : '') + '><i></i><i></i><i></i><i></i>' + (sc.what === 'card' ? '<div class="start-card"><b>Karthik Iyer</b><br>Director, Iyer Associates<br>+91 98660 45120</div>' : '<div class="start-card" style="width:168px;height:224px"><b>Booking form</b><br>Meera Rao<br>A-1403, Skyline Towers<br>₹1.09 Cr</div>') + '</div>' +
        '<p>Hold steady inside the corners</p></div>' +
        '<div class="start-shoot">' + M.btn('Gallery', { icon: 'photo', act: 'start_shoot' }) + '<button type="button" class="start-shutter" aria-label="Take picture" data-act="start_shoot"></button>' + M.btn('Light', { icon: 'bolt', act: 'start_torch' }) + '</div>' + center(M.link('Type the details instead', { act: 'start_manual' }));
      var manual = sc.step === 'manual';
      if (sc.what === 'doc') return (manual ? '' : M.banner('Read from your picture. Check each field.', 'amber', 'eye')) +
        card(M.field('Document type', { type: 'select', value: manual ? '' : 'Booking form', options: ['Booking form', 'ID proof', 'Payment receipt', 'Agreement'], req: true, name: 'type' }) + M.field('Lead', { type: 'select', value: manual ? '' : 'Meera Rao', options: D.leads.map(function (l) { return l.name; }), req: true, name: 'lead' }) + M.field('Unit', { value: manual ? '' : 'A-1403', name: 'unit' }) + M.field('Note', { type: 'area', name: 'note' })) + M.btn('Scan again', { block: true, icon: 'camera', act: 'start_retake' });
      return (manual ? '' : M.banner('Read from your picture. Check each field.', 'amber', 'eye')) +
        card(M.field('Name', { req: true, name: 'name', value: manual ? '' : 'Karthik Iyer' }) + M.field('Phone', { type: 'tel', req: true, name: 'phone', value: manual ? '' : '+91 98660 45120' }) + M.field('Email', { type: 'email', name: 'email', value: manual ? '' : 'karthik@iyer.example', help: manual ? '' : 'Hard to read. Please check.' }) + M.field('Company', { name: 'company', value: manual ? '' : 'Iyer Associates' }) + M.field('Job title', { name: 'job', value: manual ? '' : 'Director' })) +
        (manual ? '' : M.banner('No lead or contact has this phone number.', 'green', 'check')) + M.btns([M.btn('Scan again', { icon: 'camera', act: 'start_retake' }), M.btn('Add as lead', { icon: 'plus', act: 'start_scanlead' })]);
    },
    footer: function () { return sc.step === 'camera' ? '' : M.btn(sc.what === 'doc' ? 'Save to lead' : 'Save contact', { kind: 'primary', act: 'start_scansave' }); }
  });
  M.act('start_scanwhat', function (el) { sc.what = el.dataset.arg; sc.step = 'camera'; M.paint(); });
  M.act('start_shoot', function () { sc.step = 'review'; M.paint(); });
  M.act('start_manual', function () { sc.step = 'manual'; M.paint(); });
  M.act('start_retake', function () { sc.step = 'camera'; M.paint(); });
  M.act('start_torch', function () { sc.torch = !sc.torch; M.paint(); });
  M.act('start_scansave', function () { if (!valid()) return; var doc = sc.what === 'doc', lead = doc ? field('lead') : ''; sc.step = 'camera'; M.go(doc ? 'lead/' + enc(lead) : 'contacts'); M.toast(doc ? 'Document saved to ' + lead : 'Contact saved'); });
  M.act('start_scanlead', function () { if (!valid()) return; sc.step = 'camera'; M.go('leads'); M.toast('Lead added'); });

  /* =====================================================  QR check-in */
  var qr = { step: 'scan' };
  M.screen('qrcheckin', {
    group: 'Start', name: 'QR check-in', title: 'QR check-in', sub: 'Site visits', kind: 'full', ws: [],
    body: function () {
      if (qr.step === 'scan') {
        var cells = '', on = '1111101001000110111010101110001011011110100111010010111101011011';
        for (var i = 0; i < 64; i++) if (on.charAt(i) === '1') cells += 'M' + (i % 8) + ' ' + Math.floor(i / 8) + 'h1v1h-1z';
        return '<div class="start-view" style="height:340px"><div class="start-frame start-frame--qr"><i></i><i></i><i></i><i></i><svg width="128" height="128" viewBox="0 0 8 8" aria-hidden="true" style="background:var(--color-on-dark);padding:8px;border-radius:var(--radius-sm)"><path fill="var(--color-night)" d="' + cells + '"/></svg></div><p>Point at the buyer’s visit pass</p></div>' +
          primary('Scan sample pass', 'start_qrfound') + M.btn('Check in without a code', { block: true, go: 'checkin' }) + M.link('The code does not work', { sheet: 'start_qrbad' });
      }
      var facts = M.facts([['Project', 'Green Meadows, Kondapur'], ['Visit', 'Today, 5:15 pm'], ['Agent', 'Sneha N.'], ['Looking for', 'Villa, 4 BHK']]);
      if (qr.step === 'found') return M.card('', '<div class="start-who">' + M.av('Rahul Verma') + '<span class="m-grow"><b>Rahul Verma</b><span class="m-muted">+91 98850 90412</span></span>' + M.tag('Pending') + '</div><div style="margin-top:var(--space-md)">' + facts + '</div>') +
        M.form(M.field('People visiting', { type: 'select', value: '2', options: ['1', '2', '3', '4', '5 or more'] })) + primary('Check in', 'start_qrin') + M.btn('Scan another pass', { block: true, act: 'start_qrnew' });
      return M.hero('check', 'Rahul Verma is checked in', 'Today, 5:12 pm at Green Meadows. Sneha N. has been told.', 'green') +
        primary('Speak an update after the visit', 'start_tospeak') + M.btn('Open lead', { block: true, go: 'lead/' + enc('Rahul Verma') }) + M.btn('Check in another', { block: true, kind: 'ghost', act: 'start_qrnew' });
    },
    empty: ['No visits to check in', 'Visits booked for today show here.', 'Open visits', { go: 'visits' }]
  });
  M.act('start_qrfound', function () { qr.step = 'found'; M.paint(); });
  M.act('start_qrin', function () { qr.step = 'done'; M.paint(); });
  M.act('start_qrnew', function () { qr.step = 'scan'; M.paint(); });
  M.act('start_tospeak', function () { qr.step = 'scan'; sp.lead = 'Rahul Verma'; sp.step = 'idle'; M.go('speak'); });
  M.sheet('start_qrbad', function () { return { title: 'Code does not work', ok: 'Check in by name', cancel: 'Try again', then: 'checkin', body: '<p>Ask the buyer to turn up the screen brightness. If the pass has expired, check them in by name.</p>' }; });

  /* =====================================================  lock */
  M.screen('lock', {
    group: 'App', name: 'Fingerprint unlock', title: 'Locked', kind: 'auth', ws: [],
    body: function () {
      return '<div class="start-dark" style="align-items:center;text-align:center"><img src="logo/velbee-logo-on-dark.svg" alt="VelBEE" style="width:120px">' +
        '<span class="avatar start-face avatar--lime" style="margin-top:var(--space-xl)" aria-hidden="true">RK</span><h2>Welcome back, Ravi</h2><p class="start-soft">' + esc(D.workspace.name) + '. You are still signed in.</p>' +
        '<div class="start-push start-center"><button type="button" class="start-finger" aria-label="Unlock with fingerprint" data-act="start_unlock">' + ico('finger') + '</button><p>Touch the sensor to unlock</p></div>' +
        M.link('Sign in with password instead', { go: 'signin' }) + M.link('Sign out', { confirm: 'Sign out?|You will need your email and password next time.|Sign out|Signed out|signedout' }) + '</div>';
    }
  });
  M.act('start_unlock', function () { M.go('today'); M.toast('Unlocked'); });

  /* =====================================================  permissions */
  var PERM = [['camera', 'camera', 'Camera', 'Scan visiting cards, documents and visit passes.'], ['mic', 'mic', 'Microphone', 'Speak an update after a visit.'], ['location', 'pin', 'Location', 'Show directions and confirm a visit at the site. Only while you use the app.'], ['notify', 'bell', 'Notifications', 'New leads, follow-ups and visit reminders.']];
  var perms = {};
  M.screen('permissions', {
    group: 'App', title: 'Permissions', kind: 'full', ws: [],
    body: function () {
      var n = PERM.filter(function (p) { return perms[p[0]] === 'on'; }).length;
      return '<h2>Let VelBEE help on the move</h2><p class="m-muted">' + n + ' of 4 allowed. Each one is used only for what it says. You can change this later.</p>' + PERM.map(function (p) {
        var s = perms[p[0]];
        return '<section class="m-card"><div class="start-who">' + M.tile(p[1], s === 'on' ? 'green' : 'brand') + '<span class="m-grow"><b>' + p[2] + '</b><span class="m-muted">' + p[3] + '</span></span></div><div style="margin-top:var(--space-sm)">' +
          (s === 'on' ? M.tag('Allowed', 'green') : M.btns([M.btn('Allow ' + p[2].toLowerCase(), { act: 'start_allow', arg: p[0] }), s === 'off' ? M.btn('Open phone settings', { kind: 'ghost', toast: 'Opening phone settings' }) : M.btn('Not now', { kind: 'ghost', act: 'start_deny', arg: p[0] })])) + '</div></section>';
      }).join('');
    },
    footer: function () { return M.btn('Continue', { kind: 'primary', act: 'start_done' }); }
  });
  M.act('start_allow', function (el) { perms[el.dataset.arg] = 'on'; M.paint(); });
  M.act('start_deny', function (el) { perms[el.dataset.arg] = 'off'; M.paint(); M.toast('Off. You can turn it on later.'); });
  M.act('start_done', function () { M.go('today'); });

  /* =====================================================  offline queue */
  var Q = [
    ['phone', 'Call note on Priya Sharma', 'Saved 9:52 am', 'Waiting'],
    ['pin', 'Check-in for Meera Rao', 'Saved 9:31 am', 'Waiting'],
    ['photo', 'Expense receipt, ₹640 fuel', 'Saved yesterday 6:10 pm', 'Failed']
  ];
  var waiting = function () { return Q.length + (Q.length === 1 ? ' change' : ' changes'); };
  M.screen('offlinequeue', {
    group: 'App', name: 'Waiting to send', title: 'Waiting to send', kind: 'page', ws: [],
    body: function () {
      if (!Q.length) return M.hero('checks', 'Everything is sent', 'Changes you make without a network wait here.', 'green', M.btn('Back to today', { go: 'today' }));
      var failed = Q.filter(function (q) { return q[3] === 'Failed'; }).length;
      return '<section class="m-card m-card--brand"><h2>' + Q.length + (Q.length === 1 ? ' change' : ' changes') + ' on this phone</h2><p class="m-muted">They send by themselves when the network is back. Sending again never makes a copy.</p></section>' +
        (failed ? M.banner('1 change could not send. The photo is too large. Retake it or try on Wi-Fi.', 'red', 'alert') : '') +
        M.list(Q.map(function (q, i) { return M.row({ icon: q[0], tone: q[3] === 'Failed' ? 'red' : 'amber', title: q[1], sub: q[2], tags: M.tag(q[3], q[3] === 'Failed' ? 'red' : 'amber'), menu: 'start_queued', arg: i, end: ico('dots') }); })) +
        '<p class="m-muted">Last sync: today, 9:40 am.</p>';
    },
    footer: function () { return Q.length ? M.btn('Send all now', { kind: 'primary', icon: 'refresh', act: 'start_sendall' }) : ''; },
    empty: ['Everything is sent', 'Changes you make without a network wait here.', 'Back to today', { go: 'today' }]
  });
  M.act('start_sendall', function () {
    if (M.screens.offlinequeue && d.querySelector('.m-device').dataset.state === 'offline') return M.toast('Still offline. They send when you are back.');
    var n = Q.length; Q.length = 0; M.paint(); M.toast(n + (n === 1 ? ' change sent' : ' changes sent'));
  });
  M.menu('start_queued', function (i) {
    var q = Q[+i];
    return { title: q[1], items: [
      { icon: 'refresh', label: 'Try now', run: function () { Q.splice(+i, 1); M.paint(); M.toast('Sent'); } },
      { icon: 'eye', label: 'See what will be sent', sheet: 'start_payload', arg: i },
      { icon: 'trash', label: 'Remove from this phone', danger: true, run: function () { M.show({ title: 'Remove this change?', center: true, danger: true, ok: 'Remove', body: '<p>It has not been sent. You cannot get it back.</p>', done: 'Removed', onOk: function () { Q.splice(+i, 1); M.paint(); } }); } }] };
  });
  M.sheet('start_payload', function (i) { var q = Q[+i]; return { title: q[1], ok: 'Close', cancel: false, body: M.facts([['Status', q[3]], ['Saved', q[2].replace('Saved ', '')], ['By', D.me.name], ['Workspace', D.workspace.name]]) }; });

  /* =====================================================  forced update */
  M.screen('update', {
    group: 'App', name: 'Update needed', title: 'Update needed', kind: 'auth', ws: [],
    body: function () {
      return top('Update VelBEE to carry on', 'This version is too old to sync safely.') +
        M.card('', center(M.tile('download', 'brand') + '<div style="display:flex;gap:var(--space-sm);align-items:center">' + M.tag('2.4.0') + ico('chevron-right') + M.tag('3.0.0', 'green') + '</div><p class="m-muted">About 28 MB. You stay signed in.</p>')) +
        M.card('What is new', M.time([['mic', 'Speak an update', 'Talk after a visit, check the text, save.', 'brand'], ['qr', 'QR check-in', 'Scan the buyer’s visit pass at the site.', 'brand'], ['refresh', 'Better offline', 'Changes wait and send by themselves.', 'brand']])) +
        (Q.length ? M.banner(waiting() + ' waiting on this phone. They are kept and send after the update.', 'green', 'shield') : '') +
        M.btn('Update on Google Play', { kind: 'primary', block: true, icon: 'play', toast: 'Opening Google Play' }) + M.btn('Update on App Store', { block: true, icon: 'download', toast: 'Opening the App Store' }) +
        center(M.link('I have updated', { act: 'start_updated' }));
    }
  });
  M.act('start_updated', function () { M.toast('Still version 2.4.0. Install the update, then open the app again.'); });

  /* =====================================================  delete account */
  var del = { sent: false };
  M.screen('deleteaccount', {
    group: 'App', name: 'Delete my account', title: 'Delete my account', kind: 'full', ws: [],
    body: function () {
      if (del.sent) return M.hero('clock', 'Deletion requested', 'Your account is removed on 27 December 2026. You can cancel until then.', 'amber') + M.card('', M.facts([['Request', 'DEL-0214'], ['Sent', '13 Dec 2026'], ['Sign-in', D.me.email]])) + M.btn('Cancel the request', { kind: 'primary', block: true, act: 'start_undel' }) + M.btn('Back to app settings', { block: true, go: 'appsettings' });
      var line = function (icon, text) { return '<p class="start-check">' + ico(icon) + '<span>' + text + '</span></p>'; };
      return M.card('What is deleted', line('x', 'Your sign-in, name, photo and phone number') + line('x', 'Your device list and app settings') + line('x', 'Access to every workspace')) +
        M.card('What your company keeps', line('check', 'Leads, visits and bookings you worked on') + line('check', 'Notes you wrote, shown as a former member')) +
        M.banner('You are the only admin of Sunrise Developers. Make someone else an admin first, or support will contact you.', 'amber', 'alert') +
        card(M.field('Why are you leaving?', { type: 'select', options: ['I left the company', 'I use another account', 'Privacy', 'Something else'], name: 'why' }) + M.field('Your password', { type: 'password', req: true, name: 'pass' }) + M.check('I understand this cannot be undone after 27 December', false)) +
        M.btn('Request deletion', { kind: 'danger', block: true, act: 'start_del' });
    }
  });
  M.act('start_del', function () {
    if (!valid()) return;
    if (!view().querySelector('input[type=checkbox]').checked) return M.toast('Tick the box to continue');
    M.show({ title: 'Delete your account?', center: true, danger: true, ok: 'Delete account', body: '<p>Your account is removed after 14 days. You can cancel before that.</p>', onOk: function () { del.sent = true; M.paint(); } });
  });
  M.act('start_undel', function () { del.sent = false; M.paint(); M.toast('Request cancelled. Your account stays.'); });

  /* =====================================================  diagnostics */
  var dg = { sent: false };
  M.screen('diagnostics', {
    group: 'App', name: 'Send diagnostics', title: 'Send diagnostics', sub: 'Helps VelBEE fix a problem', kind: 'full', ws: [],
    body: function () {
      if (dg.sent) return M.hero('check', 'Diagnostics sent', 'Give this number to VelBEE support.', 'green', '<h2>DG-4821</h2>') + M.btn('Ask VelBEE', { kind: 'primary', block: true, go: 'velbeehelp' }) + M.btn('Send again', { block: true, act: 'start_dgagain' });
      return M.card('What is sent', M.facts([['App version', '3.0.0 (300)'], ['Phone', 'Android 15, Pixel 8'], ['Network', 'Wi-Fi'], ['Last sync', 'Today, 9:40 am'], ['Waiting', waiting()], ['Storage', '48 MB used']])) +
        M.list([M.toggle('Include error logs', 'The last 7 days', true), M.toggle('Include sync history', 'Times and results only', true)]) +
        card(M.field('What went wrong?', { type: 'area', req: true, name: 'what', placeholder: 'For example: the lead list did not load' })) +
        M.banner('No passwords, messages or buyer details are sent.', 'green', 'shield');
    },
    footer: function () { return dg.sent ? '' : M.btn('Send diagnostics', { kind: 'primary', icon: 'send', act: 'start_dg' }); }
  });
  M.act('start_dg', function () { if (!valid()) return; dg.sent = true; M.paint(); });
  M.act('start_dgagain', function () { dg.sent = false; M.paint(); });

  /* =====================================================  app settings */
  var app = { theme: '', lock: true, saver: false, lang: 'English', after: 'After 1 minute' };
  M.screen('appsettings', {
    group: 'App', title: 'App settings', sub: 'This phone only', kind: 'page', states: false, ws: [],
    body: function () {
      var picked = app.theme === 'system' ? 'system' : M.theme();
      var mini = { light: '<i class="l"></i>', dark: '<i class="k"></i>', system: '<i class="l"></i><i class="k"></i>' };
      var sw = function (key, label, sub) { return '<label class="m-row"><span class="m-grow"><b>' + label + '</b><span class="m-sub">' + sub + '</span></span><span class="switch"><input type="checkbox" role="switch" data-start-sw="' + key + '"' + (app[key] ? ' checked' : '') + ' aria-label="' + label + '"></span></label>'; };
      return M.head('Theme') + '<div class="start-themes">' + [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']].map(function (t) { return '<button type="button" aria-pressed="' + (picked === t[0]) + '" data-act="start_theme" data-arg="' + t[0] + '"><span class="start-mini" aria-hidden="true">' + mini[t[0]] + '</span>' + t[1] + '</button>'; }).join('') + '</div>' +
        M.head('Security') + M.list([sw('lock', 'Fingerprint unlock', 'Unlocks the app when you are already signed in')].concat(app.lock ? [M.row({ icon: 'finger', title: 'Lock now', sub: 'Lock ' + app.after.toLowerCase() + ' away', go: 'lock' })] : [])) +
        (app.lock ? M.form(M.field('Lock the app', { type: 'select', value: app.after, options: ['Right away', 'After 1 minute', 'After 5 minutes', 'After 15 minutes'], name: 'after' })) : '') +
        M.head('Notifications') + M.list([M.toggle('New leads', 'As soon as they arrive', true), M.toggle('Follow-ups and visits', 'Reminders before they are due', true), M.toggle('Team chat', 'Mentions only', true), M.row({ icon: 'bell', title: 'Choose all alerts', go: 'notify' }), M.row({ icon: 'shield', title: 'Permissions', sub: 'Camera, microphone, location', go: 'permissions' })]) +
        M.head('Language and data') + M.form(M.field('Language', { type: 'select', value: app.lang, options: ['English', 'हिन्दी', 'తెలుగు'] })) + M.list([sw('saver', 'Data saver', 'Photos and files load only when you tap'), M.row({ icon: 'clock', title: 'Waiting to send', sub: waiting(), go: 'offlinequeue' }), M.row({ icon: 'trash', title: 'Clear saved lists', sub: '48 MB on this phone', confirm: 'Clear saved lists?|Lists load again from the server. Changes waiting to send are kept.|Clear|Saved lists cleared|appsettings' })]) +
        M.head('Account and help') + M.list([M.row({ icon: 'user', title: 'My profile', go: 'profile' }), M.row({ icon: 'refresh', title: 'Switch workspace', go: 'workspaces' }), M.row({ icon: 'help', title: 'Help', go: 'help' }), M.row({ icon: 'send', title: 'Send diagnostics', go: 'diagnostics' }), M.row({ icon: 'download', title: 'App version 3.0.0', sub: 'See the update screen', go: 'update' }), M.row({ icon: 'trash', tone: 'red', title: 'Delete my account', go: 'deleteaccount' })]) +
        M.btn('Sign out', { block: true, icon: 'logout', confirm: 'Sign out?|Changes that are waiting stay on this phone and send after you sign in again.|Sign out|Signed out|signedout' });
    },
    mount: function (box) {
      box.querySelectorAll('[data-start-sw]').forEach(function (i) { i.addEventListener('change', function () { app[i.dataset.startSw] = i.checked; if (i.dataset.startSw === 'lock') M.paint(); M.toast(i.getAttribute('aria-label') + (i.checked ? ' on' : ' off')); }); });
    }
  });
  M.act('start_theme', function (el) {
    var t = el.dataset.arg; app.theme = t === 'system' ? 'system' : '';
    M.setTheme(t === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t);
    M.paint();
  });
})();
