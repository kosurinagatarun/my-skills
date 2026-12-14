(function () {
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  d.documentElement.classList.add('js');

  /* menus */
  var menus = $$('.menu > button');
  function close(except) {
    menus.forEach(function (b) { if (b !== except) { b.setAttribute('aria-expanded', 'false'); d.getElementById(b.getAttribute('aria-controls')).hidden = true; } });
  }
  menus.forEach(function (b) {
    b.addEventListener('click', function () {
      var p = d.getElementById(b.getAttribute('aria-controls')), open = p.hidden;
      close(b); p.hidden = !open; b.setAttribute('aria-expanded', String(open));
    });
  });
  d.addEventListener('click', function (e) { if (!e.target.closest('.menu')) close(); });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openBtn = menus.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; })[0];
    close(); if (openBtn) openBtn.focus();
  });
  var burger = $('.burger');
  burger.addEventListener('click', function () {
    var on = !d.body.classList.contains('nav-open');
    d.body.classList.toggle('nav-open', on);
    burger.setAttribute('aria-expanded', String(on));
    burger.setAttribute('aria-label', on ? 'Close the menu' : 'Open the menu');
  });

  /* monthly or yearly */
  $$('[data-bill]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-bill');
      $$('[data-bill]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('.price [data-' + k + ']').forEach(function (x) { x.textContent = x.getAttribute('data-' + k); });
    });
  });

  /* pick a key or a role */
  $$('.picker').forEach(function (p) {
    p.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pick]'); if (!b) return;
      $$('[data-pick]', p).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('[data-shown]', p).forEach(function (x) { x.hidden = x.getAttribute('data-shown') !== b.getAttribute('data-pick'); });
    });
  });

  /* forms: this is a design preview, so nothing leaves the page */
  $$('form[data-preview]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('.form-msg', f), bad = $$('[required]', f).filter(function (i) { return !i.value.trim() || !i.checkValidity(); });
      $$('[aria-invalid]', f).forEach(function (i) { i.removeAttribute('aria-invalid'); });
      if (bad.length) {
        bad.forEach(function (i) { i.setAttribute('aria-invalid', 'true'); });
        msg.textContent = 'Add your name and a working email address.'; msg.className = 'form-msg bad'; bad[0].focus(); return;
      }
      msg.textContent = 'This is a design preview, so nothing was sent.'; msg.className = 'form-msg ok';
    });
  });

  /* guide search */
  var search = $('[data-search]');
  if (search) search.addEventListener('input', function () {
    var q = search.value.trim().toLowerCase(), found = 0;
    $$('[data-find]').forEach(function (li) { var hit = li.textContent.toLowerCase().indexOf(q) > -1; li.hidden = !hit; if (hit) found++; });
    $$('.guide-group').forEach(function (g) { g.hidden = !$$('[data-find]', g).some(function (li) { return !li.hidden; }); });
    $('[data-none]').hidden = found > 0;
  });

  /* copy code */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = $('code', b.closest('.code')).textContent;
      var done = function (ok) { b.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(function () { b.textContent = 'Copy'; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false);
    });
  });

  /* calm reveal for what is below the first screen; everything is visible without it */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !d.hidden) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('below'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('main > .sec > .wrap').forEach(function (s) { if (s.getBoundingClientRect().top > window.innerHeight) { s.classList.add('below'); io.observe(s); } });
  }
})();

(function(){var d=document,dlg=d.querySelector('.big-shot');
function tab(n){d.querySelectorAll('[data-tab]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.tab===n))});d.querySelectorAll('[data-panel]').forEach(function(p){p.hidden=p.dataset.panel!==n})}
d.querySelectorAll('[data-tab]').forEach(function(b){b.addEventListener('click',function(){tab(b.dataset.tab);history.replaceState(null,'','#'+b.dataset.tab)})});
if(location.hash==='#mobile')tab('mobile');
if(!dlg)return;
d.querySelectorAll('[data-zoom]').forEach(function(b){b.addEventListener('click',function(){var box=dlg.querySelector('div');box.textContent='';box.appendChild(b.parentNode.querySelector('.frame').cloneNode(true));dlg.showModal()})});
dlg.querySelector('[data-x]').addEventListener('click',function(){dlg.close()});dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()})})();

(function(){
var d=document,$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* try it: the lead moves one step per press */
var box=d.querySelector('.try');
if(box){
  var btns=$$('[data-step]',box),evs=$$('[data-ev]',box),bar=box.querySelector('.try-bar i'),empty=box.querySelector('.try-empty'),done=0,paint;
  var order=evs.slice();
  paint=function(){
    btns.forEach(function(b,n){b.classList.toggle('done',n<done);b.classList.toggle('next',n===done)});
    var list=order[0].parentNode;
    for(var n=0;n<order.length;n++){var on=n<done;if(on&&!order[n].classList.contains('on'))list.insertBefore(order[n],list.firstChild);order[n].classList.toggle('on',on)}
    bar.style.transform='scaleX('+done/btns.length+')';empty.classList.toggle('off',done>0);
  };
  btns.forEach(function(b,n){b.addEventListener('click',function(){if(n>=done){done=n+1;paint()}})});
  box.querySelector('.try-reset').addEventListener('click',function(){done=0;paint()});
}

/* a thin line that shows how far down the page you are */
var line=d.createElement('div');line.className='scroll-line';line.setAttribute('aria-hidden','true');d.body.appendChild(line);
var tick=function(){var h=d.documentElement.scrollHeight-innerHeight;line.style.transform='scaleX('+(h>0?scrollY/h:0)+')'};
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);tick();

/* light follows the pointer over cards */
if(window.matchMedia('(hover: hover)').matches){
  $$('.fc,.try-card,.plan:not(.featured),.tiles-l a,.guide-group').forEach(function(c){
    c.classList.add('spot');
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
  });
}
if(calm||!('IntersectionObserver' in window))return;

/* screens lean a little toward the pointer */
if(window.matchMedia('(hover: hover) and (min-width: 64rem)').matches){
  $$('.hero .stage,.devices').forEach(function(el){
    el.classList.add('tilt');
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*5).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*4).toFixed(2)+'deg')});
    el.addEventListener('pointerleave',function(){el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')});
  });
}
if(d.hidden)return;

/* numbers count up once and always end on the true value */
var count=function(el){
  var end=el.textContent,m=end.match(/^(\D*)(\d+)(\D*)$/);if(!m)return;
  var to=+m[2],t0=null;
  var step=function(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/900);el.textContent=k<1?m[1]+Math.round(to*(1-Math.pow(1-k,3)))+m[3]:end;if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
  setTimeout(function(){el.textContent=end},1400);
};
var io=new IntersectionObserver(function(es){es.forEach(function(e){
  if(!e.isIntersecting)return;var t=e.target;io.unobserve(t);
  if(t.classList.contains('stagger')){t.classList.remove('wait');setTimeout(function(){t.classList.remove('stagger')},1400);return}
  t.classList.remove('vz-wait');t.classList.add('vz-go');$$('.stat b',t).forEach(count);
})},{threshold:.2});
$$('.app').forEach(function(a){
  $$('.gauge line',a).forEach(function(l,n){l.style.setProperty('--n',n)});
  a.classList.add('vz-wait');io.observe(a);
});
$$('.grid,.plans,.status-list,.tiles-l,.lanes,.guides').forEach(function(g){
  if(g.getBoundingClientRect().top<innerHeight)return;
  Array.prototype.forEach.call(g.children,function(c,n){c.style.setProperty('--i',n%6)});
  g.classList.add('stagger','wait');io.observe(g);
});
})();

(function(){
var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
var make=function(tag,cls,text){var e=d.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};

/* demo day and time, in India time */
var TIMES=['10:00 am','11:30 am','2:00 pm','3:30 pm','5:00 pm'];
var fmt=function(o){o.timeZone='UTC';return new Intl.DateTimeFormat('en-IN',o)};
var today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-');
var DAYS=[1,2,3,4,5,6,7].map(function(k){
  var x=new Date(Date.UTC(+today[0],+today[1]-1,+today[2]+k));
  var w=fmt({weekday:'short'}).format(x),n=fmt({day:'numeric'}).format(x),m=fmt({month:'short'}).format(x);
  return {week:w,num:n,month:m,label:w+' '+n+' '+m};
});
var pick={day:null,time:null},box=$('[data-slots]');
var chosen=function(){return pick.day!==null&&pick.time!==null?DAYS[pick.day].label+', '+TIMES[pick.time]+' IST':''};
var paintSlots=function(){
  if(!box)return;
  ['day','time'].forEach(function(k){$$('[data-'+k+']',box).forEach(function(b){b.setAttribute('aria-pressed',String(+b.getAttribute('data-'+k)===pick[k]))})});
  $('[data-say]',box).textContent=chosen()?'You picked '+chosen()+'. We would confirm it with you.':pick.day!==null?'Now pick a time.':pick.time!==null?'Now pick a day.':'Sample times. We would confirm the time with you.';
};
var slotButton=function(kind,i){
  var b=make('button');b.type='button';b.setAttribute('data-'+kind,i);b.setAttribute('aria-pressed','false');
  b.addEventListener('click',function(){pick[kind]=pick[kind]===i?null:i;paintSlots()});
  return b;
};
if(box){
  DAYS.forEach(function(x,i){var b=slotButton('day',i);b.setAttribute('aria-label',x.label);b.appendChild(make('small','',x.week));b.appendChild(make('b','',x.num));b.appendChild(make('small','',x.month));$('[data-days]',box).appendChild(b)});
  TIMES.forEach(function(t,i){var b=slotButton('time',i);b.textContent=t;$('[data-times]',box).appendChild(b)});
  var form=box.closest('form');
  /* runs after the site's own form check, so it only adds to a good submit */
  form.addEventListener('submit',function(){var m=$('.form-msg',form);if(m.classList.contains('ok'))m.textContent='This is a design preview, so nothing was sent and no demo is booked.'+(chosen()?' Time picked: '+chosen()+'.':'')});
}

/* ad click id: asked about only when the address carries one; nothing is stored without Allow */
var q=new URLSearchParams(location.search),ids={};
['gclid','fbclid'].forEach(function(k){var v=q.get(k);if(v)ids[k]=v.slice(0,500)});
var KEY='velbee_ad_click',kept=null;
try{kept=JSON.parse(localStorage.getItem(KEY))}catch(e){}
var same=kept&&Object.keys(ids).every(function(k){return kept[k]===ids[k]});
if($('[data-slots]')&&Object.keys(ids).length&&!same){
  var bar=make('div','consent');bar.setAttribute('role','region');bar.setAttribute('aria-label','Ad click consent');
  bar.innerHTML='<div><b>May we remember which ad brought you?</b><p>Your address carries an ad click id. If you allow it, we keep that id in this browser so a demo request can be matched to the ad. If you do not, we keep nothing. <a href="./privacy.html">Privacy</a></p></div><div class="acts"><button type="button" class="btn" data-yes>Allow</button><button type="button" class="btn ghost" data-no>No thanks</button></div>';
  d.body.appendChild(bar);
  var lift=function(){d.documentElement.style.setProperty('--consent-h',bar.isConnected?(bar.offsetHeight+12)+'px':'0px')};
  lift();addEventListener('resize',lift);
  var done=function(text){
    var p=make('p','',text);p.setAttribute('role','status');bar.textContent='';bar.appendChild(p);lift();
    setTimeout(function(){bar.remove();lift()},4000);
  };
  $('[data-yes]',bar).addEventListener('click',function(){
    ids.at=new Date().toISOString();
    try{localStorage.setItem(KEY,JSON.stringify(ids));done('Saved. The ad click id is kept in this browser.')}catch(e){done('Your browser did not let us save it, so nothing is kept.')}
  });
  $('[data-no]',bar).addEventListener('click',function(){done('Understood. Nothing is kept.')});
}

/* assistant: sample answers chosen by keywords; the form works without it */
var open=$('.bot-open');if(!open)return;
var bot=$('#bot'),log=$('.bot-log',bot),chips=$('.bot-chips',bot),ask=$('.bot-ask',bot),input=$('input',ask),step=null,lead={},started=false;
var say=function(text,me,link){
  var p=make('p',me?'me':'',text);
  if(link){p.appendChild(d.createTextNode(' '));var a=make('a','',link[1]);a.href=link[0];p.appendChild(a)}
  log.appendChild(p);log.scrollTop=log.scrollHeight;
};
var offer=function(list){
  chips.textContent='';
  list.forEach(function(c){var b=make('button','',c[0]);b.type='button';b.addEventListener('click',function(){say(c[0],true);c[1]();input.focus({preventScroll:true})});chips.appendChild(b)});
  log.scrollTop=log.scrollHeight;
};
var ANSWERS=[
  [/price|pricing|cost|plan|fee|rupee|gst/i,'Plans and current prices are on the pricing page.',['./pricing.html','Open pricing']],
  [/commission|brokerage/i,'No. VelBEE does not calculate or pay commissions.'],
  [/whats ?app/i,'WhatsApp is ready to connect with your own business number. We set it up with your account and test it with you.'],
  [/portal|99acres|magicbricks|housing|google|meta|facebook|instagram|\bads?\b|connect|integrat/i,'Property portals, Meta ads and Google ads are ready to connect. We set up each one with your account and test it with you.',['./integrations.html','See integrations']],
  [/\bai\b|bot|automatic|human/i,'I am an AI assistant, not a person. In VelBEE, AI help is planned: it suggests and a person approves. Every screen works without AI.',['./product-ai.html','About AI help']],
  [/mobile|phone app|\bapp\b|android|ios|iphone/i,'The mobile app is in early access. VelBEE also works in the phone browser.',['./app.html','See the screens']],
  [/person|call me|contact|e-?mail|number|talk/i,'You can reach the team at info@velbee.com or +91 7306489737.'],
  [/what|velbee|crm|who|feature|do you|does it/i,'VelBEE is a CRM for real estate teams. It saves each enquiry, gives it an owner and a next step, and tracks site visits and unit holds.',['./product.html','See the product']]
];
var home=function(){
  step=null;
  offer([['What is VelBEE?',function(){answer('what is velbee')}],['Is WhatsApp connected?',function(){answer('whatsapp')}],['What does it cost?',function(){answer('price')}],['Book a demo',book]]);
};
var answer=function(text){
  var hit=ANSWERS.filter(function(a){return a[0].test(text)})[0];
  if(hit)say(hit[1],false,hit[2]);else say('I only have sample answers in this preview. Please write to info@velbee.com, or use the form on this page.');
  home();
};
var cancel=['Cancel booking',function(){say('No problem. The form on this page works whenever you are ready.');home()}];
var book=function(){
  step='day';say('Which day suits you? These are sample times in India time (IST).');
  offer(DAYS.map(function(x,i){return [x.label,function(){lead.day=i;pickTime()}]}).concat([cancel]));
};
var pickTime=function(){
  step='time';say('And what time (IST)?');
  offer(TIMES.map(function(t,i){return [t,function(){lead.time=i;step='name';say('What is your name?');offer([cancel])}]}).concat([cancel]));
};
var finish=function(){
  pick.day=lead.day;pick.time=lead.time;paintSlots();
  var f=box&&box.closest('form');
  if(f){f.elements.name.value=lead.name;f.elements.email.value=lead.email}
  say('Thank you, '+lead.name+'. You asked for '+chosen()+'. This is a design preview, so nothing was sent and no demo is booked. I have put these details in the form on this page.');
  home();
};
var type=function(text){
  say(text,true);
  if(step==='name'){lead.name=text;step='email';say('And your email address?');offer([cancel]);return}
  if(step==='email'){
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)){say('That does not look like an email address. Please try again.');return}
    lead.email=text;finish();return;
  }
  if(step==='day'||step==='time'){
    if(/cancel|stop|no\b/i.test(text))cancel[1]();else say('Please choose one of the buttons below, or cancel.');
    return;
  }
  if(/demo|book|appointment|visit us/i.test(text))book();else answer(text);
};
var shut=function(){bot.hidden=true;open.hidden=false;open.setAttribute('aria-expanded','false');open.focus({preventScroll:true})};
open.hidden=false;
open.addEventListener('click',function(){
  bot.hidden=false;open.hidden=true;open.setAttribute('aria-expanded','true');
  if(!started){started=true;say('Hello. I am an AI assistant, and this preview gives sample answers. Ask a question or book a demo. You can also just use the form on this page.');home()}
  input.focus({preventScroll:true});
});
$('.bot-x',bot).addEventListener('click',shut);
bot.addEventListener('keydown',function(e){if(e.key==='Escape')shut()});
ask.addEventListener('submit',function(e){e.preventDefault();var v=input.value.trim();if(!v)return;input.value='';type(v)});
})();
