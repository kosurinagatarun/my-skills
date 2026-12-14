/* AskVi v3 engine: turns the event list written by reel.py into one paused GSAP timeline.
   Same rules as motion.js: no timers, no onUpdate, no randomness. */
window.ENGINE = function (R) {
  const tl = gsap.timeline({ paused: true });
  const { land, out, type, click, cap, wipe } = AV;
  const q = (s) => document.querySelector(s);

  /* ---------- turning a phone ---------- */
  /* keys: the starting angle, then [time, new angle, duration, ease] in time order */
  const turn = (sel, start, keys, prop = "rotationY") => {
    gsap.set(sel, { [prop]: start });
    let prev = start;
    keys.forEach(([t, to, dur, ease]) => {
      tl.fromTo(sel, { [prop]: prev }, { [prop]: to, duration: Math.max(0.05, dur), ease: ease || "sine.inOut", immediateRender: false }, t);
      prev = to;
    });
  };
  const shine = (sel, t, dur) => tl.fromTo(sel + " .ph-glare i", { x: -520 }, { x: 900, duration: dur, ease: "power1.inOut", immediateRender: false }, t);

  /* ---------- camera: one clip, many shots ---------- */
  const SHOTS = {
    full: { scale: 1.02, y: 0, radius: 0 },
    close: { scale: 1.17, y: 0, radius: 0 },
    behind: { scale: 1.02, y: 0, radius: 0 },
    panel: { scale: 1.0, y: -190, radius: 0 },
    stage: { scale: 0.52, y: 850, radius: 90 },
    trio: { scale: 0.52, y: 900, radius: 90 }, /* below the three phones */
    show: { scale: 0.52, y: 850, radius: 90 }, /* hidden: the product has the page to itself */
    phone: { scale: 1.55, x: -340, y: R.decor ? -115 : 160, radius: 0 }, /* presenter left, iPhone right */
  };
  if (R.decor) SHOTS.panel.y = -360; /* the presenter sits lower in these sets */
  if (R.framing) { /* a real take framed tighter than the cartoon: move the person down so the words stay clear of the head */
    const f = R.framing;
    ["full", "close", "behind"].forEach((k) => { SHOTS[k].scale *= f.scale || 1; SHOTS[k].y = f.y || 0; });
    if (f.close_scale) { SHOTS.close.scale = f.close_scale; SHOTS.close.y = f.close_y ?? SHOTS.close.y; } /* a wide take: the close shot still keeps the whole chair */
    if (f.phone_scale) SHOTS.phone.scale = f.phone_scale;
    if (f.phone_y !== undefined) SHOTS.phone.y = f.phone_y;
    if (f.phone_x !== undefined) SHOTS.phone.x = f.phone_x;
    if (f.phone_radius) SHOTS.phone.radius = f.phone_radius; /* a take cut by the frame: show it as a clean card beside the iPhone, never a cut or faded edge */
  }
  R.shots.forEach((s, i) => {
    const to = SHOTS[s.layout], prev = i ? R.shots[i - 1].layout : null;
    const moving = ["panel", "stage", "phone", "show", "trio"];
    const glide = prev && prev !== s.layout && moving.includes(s.layout); /* going back to the full frame is a cut, so words never land on a moving picture */
    const radius = R.studio && !R.framing ? 0 : to.radius; /* a cartoon cut-out has no card; a real take gets a clean white card when small */
    const lift = R.dark ? "0 0 0 12px rgba(245,158,11,1), 0 0 110px 36px rgba(37,99,235,.85)"
      : R.decor ? "0 0 0 12px rgba(245,158,11,1), 0 50px 110px 10px rgba(37,99,235,.35)" : "0 60px 110px -40px rgba(15,23,42,.55)";
    const shadow = radius ? lift : "0 0 0 0 rgba(15,23,42,0), 0 0 0 0 rgba(37,99,235,0)";
    if (glide) {
      tl.to("#cam", { scale: to.scale, x: to.x || 0, y: to.y, duration: 0.3, ease: "expo.inOut" }, s.t);
      tl.to("#cam-clip", { borderRadius: radius, boxShadow: shadow, duration: 0.3 }, s.t);
    } else {
      tl.set("#cam", { scale: to.scale, x: to.x || 0, y: to.y }, s.t);
      tl.set("#cam-clip", { borderRadius: radius, boxShadow: shadow }, s.t);
    }
    tl.to("#shake", { opacity: s.layout === "show" ? 0 : 1, duration: 0.2 }, s.t);
    if (R.framing) tl.to("#cam-clip", { backgroundColor: radius ? "rgba(255,255,255,1)" : "rgba(255,255,255,0)", duration: glide ? 0.3 : 0.01 }, s.t);
    const from = s.t + (glide ? 0.31 : 0.001);
    tl.to("#cam", { scale: to.scale + 0.03, duration: Math.max(0.1, s.until - from), ease: "none" }, from);
    tl.to("#scrim", { opacity: s.layout === "full" || s.layout === "close" || s.layout === "behind" ? 1 : 0, duration: glide ? 0.25 : 0.01 }, s.t);
  });
  tl.fromTo("#page .grid", { x: 0, y: 0 }, { x: -90, y: -180, duration: R.end, ease: "none" }, 0);
  if (R.decor) { /* the set behind the graphics keeps moving */
    tl.fromTo("#page .spark", { rotation: 0, y: 0 }, { rotation: (i) => (i % 2 ? -180 : 180), y: (i) => (i % 2 ? 70 : -90), duration: R.end, ease: "none" }, 0);
    tl.fromTo("#page .ring", { scale: 0.9 }, { scale: 1.2, duration: R.end, ease: "none" }, 0);
  }

  /* ---------- a real phone recording: handheld drift, and a punch-in where takes join mid-shot ---------- */
  if (R.cuts && R.natural) {
    const vids = "#cam-clip video";
    if (R.handheld) gsap.set(vids, { scale: 1.035, transformOrigin: "50% 40%" }); /* covers the drift so no edge ever shows */
    const step = 1.7;
    for (let t = 0, k = 0; R.handheld && t < R.end; t += step, k++) {
      tl.to(vids, { x: 5 * Math.sin(k * 1.7), y: 4 * Math.sin(k * 2.3 + 1), rotation: 0.22 * Math.sin(k * 1.3 + 2),
        duration: step, ease: "sine.inOut" }, t);
    }
    R.cuts.forEach((c, i) => {
      const hidden = R.shots.some((s) => Math.abs(s.t - c) < 0.35);
      if (!hidden && !R.whole) gsap.set("#take" + (i + 2), { scale: 1.09 }); /* a jump in framing reads as an edit, not a glitch */
    });
  }

  /* ---------- words ---------- */
  R.captions.forEach((c) => {
    cap(tl, c.id, { pop: 1.05 }); /* a bigger pop makes neighbouring words collide */
    if (c.out !== null) tl.to('[data-cap="' + c.id + '"]', { opacity: 0, duration: 0.07 }, c.out);
  });
  if (R.title) {
    tl.fromTo("#title span", { scale: 1 }, { scale: 1.06, duration: R.title.until, ease: "none" }, 0);
    if (R.title.until < R.end) out(tl, "#title", R.title.until);
  }

  /* ---------- floating cards ---------- */
  R.chips.forEach((c) => {
    c.ids.forEach((id, i) => {
      const x = i % 2 ? 700 : -600;
      land(tl, id, c.ats[i], { x, y: 0, rotation: x > 0 ? 8 : -8 });
      tl.to(id, { y: -22, duration: Math.max(0.1, c.out - c.ats[i] - 0.55), ease: "none" }, c.ats[i] + 0.55);
    });
    tl.to(c.ids, { y: -90, opacity: 0, duration: 0.2, ease: "power3.in", immediateRender: false }, c.out);
  });

  /* ---------- the white panel under the presenter ---------- */
  gsap.set("#panel", { y: 1300 }); /* hidden until a panel shot asks for it */
  R.panels.forEach((p) => {
    tl.fromTo("#panel", { y: 1300 }, { y: 0, duration: 0.5, ease: "expo.out", immediateRender: false }, p.t);
    tl.to("#panel", { y: 1300, duration: 0.35, ease: "power3.in", immediateRender: false }, p.out);
    tl.fromTo("#panel-ribbon", { x: -200, y: 80 }, { x: 0, y: 0, duration: p.out - p.t, ease: "none", immediateRender: false }, p.t);
  });

  /* ---------- product screens ---------- */
  R.screens.forEach((s) => {
    const el = "#" + s.id;
    if (s.type === "duo" || s.type === "fan" || s.type === "hero") {
      tl.set(el, { opacity: 0 }, 0);
      tl.set(el, { opacity: 1 }, s.t);
      tl.set(el, { opacity: 0 }, s.out);
    }
    const hold = (from) => Math.max(0.1, s.out - s.t - from);
    if (s.type === "duo") { /* two iPhones spin in on both sides of the presenter */
      [["-l", -3, -420, 1], ["-r", 3, 420, -1]].forEach(([side, tilt, from, dir]) => {
        tl.fromTo(el + side, { x: from, y: 60, rotation: tilt * 4, scale: 0.55 }, { x: 0, y: 0, rotation: tilt, scale: 0.55, duration: 0.8, ease: "power3.out", immediateRender: false }, s.t);
        turn(el + side + " .ph-3d", -200 * dir, [[s.t, 22 * dir, 1.0, "power3.out"], [s.t + 1.05, 8 * dir, hold(1.05)]]);
        shine(el + side, s.t + 0.4, 1.0);
        tl.to(el + side, { y: -24, duration: hold(0.8), ease: "none" }, s.t + 0.81);
      });
      tl.fromTo(el + " .ph-list", { y: 0 }, { y: -118, duration: 0.8, ease: "power2.inOut", immediateRender: false }, s.t + 1.2);
      return;
    }
    if (s.type === "fan") { /* three iPhones rise one after another, turning to face the viewer */
      [[1, 0, 0, -22, 0, 0.0], [0, -364, -7, 24, 30, 0.18], [2, 364, 7, -24, 30, 0.36]].forEach(([k, x, tilt, yaw, y, wait]) => {
        const p = el + "-" + k;
        tl.fromTo(p, { x: x * 0.4, y: 1500, rotation: tilt * 3, scale: 0.52 }, { x, y, rotation: tilt, scale: 0.52, duration: 0.85, ease: "power3.out", immediateRender: false }, s.t + wait);
        turn(p + " .ph-3d", yaw < 0 ? 200 : -200, [[s.t + wait, yaw * 0.9, 1.1, "power3.out"], [s.t + wait + 1.15, -yaw * 0.35, hold(wait + 1.15)]]);
        shine(p, s.t + wait + 0.5, 1.0);
        tl.to(p, { y: y - 30, duration: hold(wait + 0.85), ease: "none" }, s.t + wait + 0.86);
      });
      return;
    }
    if (s.type === "hero") { /* close on the cameras, pull back, turn to the screen */
      const p = el + "-p";
      gsap.set(p, { transformOrigin: "115px 190px" });
      tl.fromTo(p, { scale: 2.1, x: 170, y: 220, rotation: -12 }, { scale: 0.86, x: 24, y: 0, rotation: 0, duration: 1.15, ease: "power2.inOut", immediateRender: false }, s.t);
      turn(p + " .ph-3d", 168, [[s.t, 196, 0.3, "sine.in"], [s.t + 0.3, 346, 0.95, "power2.inOut"], [s.t + 1.25, 374, hold(1.25)]]);
      turn(p + " .ph-3d", 10, [[s.t, 0, 1.2]], "rotationX");
      shine(p, s.t + 0.05, 0.8);
      shine(p, s.t + 0.9, 0.8);
      [0, 1, 2, 3].forEach((k) => { if (q(p + " .in" + k)) land(tl, p + " .in" + k, s.t + 1.05 + k * 0.12, { x: 120, y: 0 }); });
      return;
    }
    tl.set(el, { opacity: 0 }, 0);
    tl.fromTo(el, { opacity: 0, x: 900 }, { opacity: 1, x: 0, duration: 0.4, ease: "expo.out", immediateRender: false }, s.t);
    tl.to(el, { opacity: 0, x: -1000, duration: 0.3, ease: "power3.in", immediateRender: false }, s.out);
    tl.fromTo(el + " .grow", { scale: 1 }, { scale: 1.035, duration: s.out - s.t, ease: "none" }, s.t);
    if (s.type === "chat") {
      type(tl, el + " .q", s.question, s.typeAt, s.typeFor);
      tl.set(el + " .q .caret", { display: "none" }, s.answerAt);
      land(tl, el + " .ans", s.answerAt, { x: -160, y: 20 });
      land(tl, el + " .date", s.answerAt + 0.4, { y: 30, scale: 1.2 });
      land(tl, el + " .src", s.answerAt + 0.65, { y: 20 });
      tl.fromTo(el + " .date i", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power3.inOut" }, s.answerAt + 0.85);
    } else if (s.type === "switch") {
      click(tl, el + " .cursor", el + " .go", s.tapAt, [900, 800], s.cursorAt);
      tl.to([el + " .go", el + " .off"], { opacity: 0, duration: 0.12 }, s.tapAt + 0.1);
      tl.to([el + " .stop", el + " .on"], { opacity: 1, duration: 0.12 }, s.tapAt + 0.1);
      tl.to(el + " .cursor", { x: "+=300", y: "+=60", duration: 0.8, ease: "power1.inOut" }, s.tapAt + 0.15);
    } else if (s.type === "app") {
      s.rowAts.forEach((at, i) => land(tl, el + " .row" + i, at, { x: -200, y: 0 }));
      if (s.tapAt !== undefined) click(tl, el + " .cursor", el + " .go", s.tapAt, [900, 700], [330, q(el + " .go").offsetTop + 50]);
    } else if (s.type === "list") {
      s.rowAts.forEach((at, i) => {
        const row = el + " .row" + i;
        land(tl, row, at, { x: -300, y: 0 });
        tl.fromTo(row + " .tick", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(2.5)" }, at + 0.2);
      });
    }
  });

  /* ---------- the iPhone ---------- */
  const tap = (phoneId, target, at) => {
    const dot = q(phoneId + " .ph-tap"), screen = q(phoneId + " .ph-screen"), el = q(target);
    let x = el.offsetWidth * 0.6, y = el.offsetHeight / 2;
    for (let n = el; n && n !== screen; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    tl.fromTo(dot, { x, y: y + 90, scale: 1.5, opacity: 0 }, { y, scale: 1, opacity: 1, duration: 0.25, ease: "power3.out", immediateRender: false }, at - 0.27);
    tl.to(dot, { scale: 0.7, duration: 0.08, yoyo: true, repeat: 1 }, at);
    tl.to(dot, { opacity: 0, duration: 0.18 }, at + 0.18);
    tl.to(el, { scale: 0.95, duration: 0.08, yoyo: true, repeat: 1 }, at);
  };
  (R.phones || []).forEach((p) => {
    const id = "#" + p.id;
    tl.set(id, { opacity: 0 }, 0);
    tl.fromTo(id, { opacity: 0, x: 700, rotation: 10 }, { opacity: 1, x: 0, rotation: 0, duration: 0.55, ease: "power3.out", immediateRender: false }, p.t);
    tl.fromTo(id, { y: 26 }, { y: -26, duration: p.out - p.t, ease: "none", immediateRender: false }, p.t);
    tl.to(id, { opacity: 0, x: 700, rotation: 8, duration: 0.3, ease: "power3.in", immediateRender: false }, p.out - 0.15);
    /* it arrives back first, spins to the screen, then keeps turning: a full spin or a swing at each new screen */
    const keys = [[p.t, -14, 0.7, "power2.out"]], spin = {};
    let angle = -14, free = p.t + 0.72, side = 1;
    shine(id, p.t + 0.2, 0.7);
    p.views.forEach((v, i) => {
      const full = i % 2 === 1;
      if (i) {
        const start = full ? v.t - 0.28 : v.t - 0.05, len = full ? 0.56 : 0.45;
        if (start > free) { angle += 6 * side; keys.push([free, angle, start - free, "none"]); }
        side = -side;
        angle = full ? angle + 360 : angle + 28 * side;
        keys.push([start, angle, len, "power2.inOut"]);
        shine(id, start, len + 0.2);
        free = start + len + 0.01;
        spin[i] = full;
      }
      (v.marks || []).forEach((at) => {
        const start = at - 0.25;
        if (start <= free) return;
        keys.push([free, angle, start - free, "none"]);
        side = -side;
        angle += 24 * side;
        keys.push([start, angle, 0.45, "power2.inOut"]);
        shine(id, start, 0.6);
        free = start + 0.46;
      });
    });
    if (p.out - 0.2 > free) keys.push([free, angle + 6 * side, p.out - 0.2 - free, "none"]);
    keys.push([p.out - 0.18, angle + 170, 0.35, "power2.in"]);
    turn(id + " .ph-3d", -205, keys);
    p.views.forEach((v) => (v.zoom || []).forEach(([at, sc, ox, oy, hold]) => { /* punch in on the part of the real screen that matters */
      const back = Math.min(at + hold, v.out - 0.5);
      tl.set(id, { transformOrigin: ox + "% " + oy + "%" }, at - 0.01);
      tl.to(id, { scale: sc, duration: 0.45, ease: "power2.inOut" }, at);
      tl.to(id, { scale: 1, duration: 0.4, ease: "power2.inOut" }, back);
    }));
    p.views.forEach((v, i) => {
      const el = "#" + v.id, a = v.t, d = v.out - v.t;
      if (i && spin[i]) { /* the screen changes while the back faces the viewer */
        tl.set(el, { opacity: 0 }, 0);
        tl.set(el, { opacity: 1 }, a);
      } else if (i) {
        tl.set(el, { x: 600 }, 0);
        tl.to(el, { x: 0, duration: 0.35, ease: "expo.out" }, a);
      }
      if (v.shot) {
        if (v.tap && v.tapAt) {
          const dot = q(id + " .ph-tap");
          const x = v.tap[0] * 548, y = 68 + v.tap[1] * 1096;
          tl.fromTo(dot, { x, y: y + 90, scale: 1.5, opacity: 0 }, { y, scale: 1, opacity: 1, duration: 0.25, ease: "power3.out", immediateRender: false }, v.tapAt - 0.27);
          tl.to(dot, { scale: 0.7, duration: 0.08, yoyo: true, repeat: 1 }, v.tapAt);
          tl.to(dot, { opacity: 0, duration: 0.18 }, v.tapAt + 0.18);
        }
        (v.taps || []).forEach(([at, fx, fy]) => { /* the real taps of a screen recording */
          const dot = q(id + " .ph-tap"), x = fx * 548, y = 68 + fy * 1100;
          tl.fromTo(dot, { x, y: y + 60, scale: 1.4, opacity: 0 }, { y, scale: 1, opacity: 1, duration: 0.18, ease: "power3.out", immediateRender: false }, at - 0.2);
          tl.to(dot, { scale: 0.7, duration: 0.07, yoyo: true, repeat: 1 }, at);
          tl.to(dot, { opacity: 0, duration: 0.15 }, at + 0.16);
        });
        (v.marks || []).forEach((at, k) => { /* the next real screen, while the phone swings */
          if (k && v.swaps[k - 1]) tl.to(el + " .ph-shot-b" + k, { opacity: 1, duration: 0.2 }, at - 0.1);
        });
        return;
      }
      if (v.view === "add") {
        gsap.set(el + " .ph-p2", { x: 600 });
        gsap.set(el + " .ph-kb", { y: 480 });
        tap(id, el + " .go", v.tapAt);
        tl.to(el + " .ph-p1", { x: -600, duration: 0.3, ease: "power3.inOut" }, v.tapAt + 0.15);
        tl.to(el + " .ph-p2", { x: 0, duration: 0.3, ease: "power3.inOut" }, v.tapAt + 0.15);
        tl.to(el + " .ph-kb", { y: 0, duration: 0.3, ease: "power3.out" }, v.tapAt + 0.3);
        tl.to(id + " .ph-tabs", { opacity: 0, duration: 0.15 }, v.tapAt + 0.3);
        tl.to(id + " .ph-tabs", { opacity: 1, duration: 0.15 }, v.out);
        type(tl, el + " .t-name", v.name, v.tapAt + 0.45, v.typeFor);
        type(tl, el + " .t-num", v.num, v.tapAt + 0.5 + v.typeFor, 0.35);
        tl.set(el + " .t-name .caret", { display: "none" }, v.tapAt + 0.5 + v.typeFor);
        gsap.set([el + " .t-jur", el + " .t-exp"], { opacity: 0 });
        tl.to([el + " .t-jur", el + " .t-exp"], { opacity: 1, duration: 0.2, stagger: 0.15 }, v.tapAt + 0.9 + v.typeFor);
      } else if (v.view === "docs") {
        gsap.set(el + " .ph-new", { height: 0, opacity: 0 });
        tap(id, el + " .go", v.tapAt);
        tl.to(el + " .ph-new", { height: 104, opacity: 1, duration: 0.25 }, v.tapAt + 0.15);
        tl.fromTo(el + " .ph-bar i", { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: "power1.inOut" }, v.tapAt + 0.3);
        tl.fromTo(el + " .ph-new .done", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, v.tapAt + 0.85);
        tl.to(el + " .ph-list", { y: -236, duration: Math.max(0.3, d - 1.2), ease: "power2.inOut" }, a + 1.1);
      } else if (v.view === "dates") {
        tl.to(el + " .ph-list", { y: -354, duration: Math.max(0.4, d - 0.8), ease: "power1.inOut" }, a + 0.45);
        [0, 1, 2].forEach((k) => tl.fromTo(el + " .d" + k, { backgroundColor: "#ffffff" }, { backgroundColor: "#FEF3C7", duration: 0.18, immediateRender: false }, a + 0.25 + k * 0.22));
      } else if (v.view === "remind") {
        gsap.set(el + " .ph-note", { y: -300, opacity: 0 });
        gsap.set(el + " .ph-check i", { scale: 0 });
        tap(id, el + " .go", v.tapAt);
        tl.to([el + " .go", el + " .off"], { opacity: 0, duration: 0.12 }, v.tapAt + 0.12);
        tl.to([el + " .stop", el + " .on"], { opacity: 1, duration: 0.12 }, v.tapAt + 0.12);
        tl.to(el + " .ph-check i", { scale: 1, duration: 0.25, stagger: 0.09, ease: "back.out(2.4)" }, v.tapAt + 0.2);
        tl.to(el + " .ph-page", { y: 150, duration: 0.3, ease: "power3.out" }, v.noteAt - 0.05);
        tl.to(el + " .ph-note", { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, v.noteAt + 0.05);
      } else if (v.view === "books") {
        const list = q(el + " .ph-list");
        v.marks.forEach((at, k) => {
          const y = -q(el + " .s" + k).offsetTop;
          tl.to(list, { y, duration: 0.45, ease: "power3.inOut" }, at - 0.25);
        });
      } else if (v.view === "home") {
        [0, 1, 2, 3].forEach((k) => land(tl, el + " .in" + k, a + 0.2 + k * 0.14, { x: 120, y: 0 }));
      }
    });
  });

  /* ---------- big words, step numbers, badges ---------- */
  R.pops.forEach((p) => {
    tl.fromTo("#" + p.id, { opacity: 0, scale: 1.8, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(1.6)" }, p.t);
    tl.to("#" + p.id, { scale: 1.07, duration: Math.max(0.1, p.out - p.t - 0.35), ease: "none" }, p.t + 0.36);
    if (p.out < R.end) tl.to("#" + p.id, { opacity: 0, y: -60, duration: 0.2, ease: "power3.in", immediateRender: false }, p.out);
  });

  /* ---------- the 26 effects ---------- */
  R.fx.forEach((f) => {
    const host = q("#" + f.id + " .fxin");
    FX[f.name](tl, host, f.t, Object.assign({ dur: f.out - f.t }, f.opts));
    tl.set("#" + f.id, { opacity: 0 }, 0);
    tl.set("#" + f.id, { opacity: 1 }, f.t);
    tl.set("#" + f.id, { opacity: 0 }, f.out);
  });

  /* ---------- hits ---------- */
  R.vfx.forEach((v) => {
    if (v.kind === "shake") {
      tl.fromTo("#shake", { x: 0, y: 0 }, { x: 26, y: -14, duration: 0.045, yoyo: true, repeat: 7, immediateRender: false }, v.t);
      tl.set("#shake", { x: 0, y: 0 }, v.t + 0.37);
    } else if (v.kind === "flash") {
      tl.fromTo("#flash", { opacity: 0 }, { opacity: 0.85, duration: 0.05, immediateRender: false }, v.t);
      tl.to("#flash", { opacity: 0, duration: 0.18 }, v.t + 0.05);
    }
  });

  /* ---------- the cartoon stand-in ---------- */
  if (R.cartoon) {
    const c = R.cartoon;
    let last = 0;
    c.mouth.forEach((level, i) => {
      if (level === last) return;
      tl.set("#c-m" + last, { attr: { opacity: 0 } }, i / c.rate);
      tl.set("#c-m" + level, { attr: { opacity: 1 } }, i / c.rate);
      last = level;
    });
    for (let t = 1.4; t < R.end; t += 2.9) tl.to(".c-eye", { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.07, yoyo: true, repeat: 1 }, t);
    for (let t = 0; t < R.end; t += 1.8) { /* breathing, so a pause never looks frozen */
      tl.fromTo("#c-body", { y: 0 }, { y: -9, duration: 0.9, ease: "sine.inOut", immediateRender: false }, t);
      tl.to("#c-body", { y: 0, duration: 0.9, ease: "sine.inOut" }, t + 0.9);
    }
    c.nods.forEach((n, i) => tl.to("#c-head, #c-back", { svgOrigin: "540 720", rotation: i % 2 ? 3 : -3, y: i % 3 ? 4 : -6, duration: 0.5, ease: "sine.inOut" }, n));
    c.gestures.forEach(([from, to]) => {
      tl.to("#c-rest", { attr: { opacity: 0 }, duration: 0.1 }, from);
      tl.fromTo("#c-wave", { attr: { opacity: 0 }, y: 60 }, { attr: { opacity: 1 }, y: 0, duration: 0.22, ease: "back.out(2)", immediateRender: false }, from);
      tl.to("#c-wave", { y: -26, duration: 0.22, yoyo: true, repeat: 1 }, from + 0.28);
      tl.to("#c-wave", { attr: { opacity: 0 }, duration: 0.14 }, to);
      tl.to("#c-rest", { attr: { opacity: 1 }, duration: 0.14 }, to);
    });
    c.brows.forEach((t) => tl.to("#c-brows", { y: -14, duration: 0.18, yoyo: true, repeat: 1, repeatDelay: 0.4 }, t));
  }

  /* ---------- the brand ribbons ---------- */
  if (R.glow) {
    tl.fromTo("#rib-low", { x: -90, y: 40 }, { x: 0, y: 0, duration: R.end, ease: "none" }, 0);
    gsap.set(["#sweep-a", "#sweep-b"], { x: 1200 });
    const sweep = (el, at) => tl.fromTo(el, { x: 100 }, { x: -2760, duration: 0.6, ease: "power1.inOut", immediateRender: false }, at - 0.3);
    R.sweeps.forEach((at, i) => sweep(i % 2 ? "#sweep-b" : "#sweep-a", at));
  }

  /* ---------- end card ---------- */
  const E = R.end, D = R.dur;
  if (R.glow) tl.fromTo("#sweep-a", { x: 100 }, { x: -2760, duration: 0.6, ease: "power1.inOut", immediateRender: false }, E - 0.3);
  else wipe(tl, "#wipe", E - 0.25);
  tl.fromTo("#end-grid", { x: 0, y: 0 }, { x: -40, y: -90, duration: D - E, ease: "none" }, E);
  tl.fromTo("#gl1", { x: 0, y: 0 }, { x: 200, y: 160, duration: D - E, ease: "none" }, E);
  tl.fromTo("#gl2", { x: 0, y: 0 }, { x: -180, y: -200, duration: D - E, ease: "none" }, E);
  tl.fromTo("#end-ribbon", { x: -120, y: 60 }, { x: 0, y: 0, duration: D - E, ease: "none" }, E);
  tl.fromTo("#lg-v", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: "power3.inOut" }, E + 0.05);
  tl.fromTo("#lg-dot", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.3, ease: "back.out(2.4)" }, E + 0.4);
  tl.fromTo("#lg-ask", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.35, ease: "expo.out" }, E + 0.28);
  land(tl, "#free", E + 0.35, { y: 70 });
  land(tl, "#cta", E + 0.65, { y: 140, scale: 0.8 }, { ease: "back.out(1.6)" });
  land(tl, "#url", E + 0.9, { y: 50 });
  click(tl, "#cur-end", "#cta", E + 1.9, [1100, 1600], [868, 1170]); /* beside the words, not on them */
  tl.to("#cur-end", { x: 930, y: 1240, duration: D - E - 2.1, ease: "power1.inOut" }, E + 2.1);
  tl.fromTo("#end-cam", { scale: 1, transformOrigin: "540px 820px" }, { scale: 1.06, duration: D - E, ease: "none" }, E);

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
};
