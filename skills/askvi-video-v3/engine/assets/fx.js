/* AskVi effects: our own graphic effects for HyperFrames scenes.
   Call FX.<name>(tl, host, at, options). `host` is an empty 1080x1920 layer inside a scene.
   Same rules as motion.js: everything sits on the paused timeline, no timers, no onUpdate,
   no Math.random, so any frame renders on its own. Content stays between y 190 and 1330.
   Fonts expected on the page: "Montserrat" and "DM Sans". */
window.FX = (function () {
  const BLUE = "#2563EB", DEEP = "#1E3A8A", SKY = "#60A5FA", AMBER = "#F59E0B", GOLD = "#FCD34D", INK = "#0F172A";
  const STAR = "M50 2C54 32 68 46 98 50C68 54 54 68 50 98C46 68 32 54 2 50C32 46 46 32 50 2Z";

  const style = document.createElement("style");
  style.textContent = `
  .fx-a{position:absolute}
  .fx-card{position:absolute;background:#fff;color:${INK};border-radius:38px;font-family:"DM Sans",sans-serif;box-shadow:0 46px 90px -32px rgba(2,8,35,.5),0 8px 24px -12px rgba(15,23,42,.25)}
  .fx-h{font-family:"Montserrat",sans-serif;font-weight:700;letter-spacing:-.03em}
  .fx-hero{font-family:"Montserrat",sans-serif;font-weight:900;text-transform:uppercase;letter-spacing:-.03em;white-space:nowrap;line-height:1.1}
  .fx-mid{position:absolute;left:0;width:1080px;text-align:center}
  .fx-row{display:flex;align-items:center;gap:28px;padding:34px 0;border-top:2px solid #E5E7EB;font-size:44px;font-weight:600}
  .fx-dot{position:relative;width:62px;height:62px;flex:none}
  .fx-dot i,.fx-dot b{position:absolute;inset:0;border-radius:50%}
  .fx-dot i{border:7px solid #DBE4F7;border-top-color:${BLUE}}
  .fx-dot b{background:#16A34A;display:flex;align-items:center;justify-content:center}
  .fx-sw{position:relative;width:128px;height:74px;border-radius:99px;background:#CBD5E1;margin-left:auto;flex:none;overflow:hidden}
  .fx-sw i{position:absolute;inset:0;background:${BLUE}}
  .fx-sw b{position:absolute;left:8px;top:8px;width:58px;height:58px;border-radius:50%;background:#fff;box-shadow:0 4px 12px rgba(2,8,35,.3)}
  .fx-orb{width:84px;height:84px;border-radius:50%;background:${AMBER};display:flex;align-items:center;justify-content:center;flex:none}
  .fx-glass{position:absolute;border-radius:36px;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.3);color:#fff;font-family:"DM Sans",sans-serif;box-shadow:0 30px 60px -30px rgba(2,8,35,.7);padding:34px 38px}
  .fx-cur{position:absolute;left:0;top:0;width:96px;height:96px;z-index:30;filter:drop-shadow(0 10px 14px rgba(2,8,35,.4))}`;
  document.head.appendChild(style);

  let uid = 0;
  function el(parent, cls, css, html) {
    const n = document.createElement("div");
    if (cls) n.className = cls;
    if (css) n.style.cssText += css;
    if (html != null) n.innerHTML = html;
    parent.appendChild(n);
    return n;
  }
  /* repeatable "random" numbers, so every render is identical */
  function seeded(seed) {
    let s = seed;
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  }
  const star = (size, fill) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100"><path d="${STAR}" fill="${fill}"/></svg>`;
  const tick = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function cursor(parent) {
    const c = el(parent, "fx-cur", "opacity:0", `<svg width="96" height="96" viewBox="0 0 24 24"><path d="M5 3l14 9-6.2 1.2L9.5 19z" fill="${INK}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`);
    return c;
  }
  function press(tl, cur, at, from, to) {
    tl.fromTo(cur, { x: from[0], y: from[1], opacity: 0 }, { x: to[0], y: to[1], opacity: 1, duration: 0.45, ease: "power3.inOut" }, at - 0.48);
    tl.to(cur, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1 }, at);
  }
  function pop(tl, node, at, from, dur) {
    tl.fromTo(node, Object.assign({ opacity: 0, y: 70, scale: 0.92 }, from || {}), { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: dur || 0.5, ease: "back.out(1.3)" }, at);
  }
  /* a number that counts: one span per step, swapped by time */
  function count(tl, parent, from, to, at, seconds, fmt) {
    const steps = 24, spans = [];
    for (let i = 0; i <= steps; i++) {
      const s = document.createElement("span");
      const p = 1 - Math.pow(1 - i / steps, 2);
      s.textContent = (fmt || String)(Math.round(from + (to - from) * p));
      s.style.display = i === 0 ? "inline" : "none";
      parent.appendChild(s);
      spans.push(s);
      if (i) {
        const t = at + (seconds * i) / steps;
        tl.set(spans[i - 1], { display: "none" }, t);
        tl.set(s, { display: "inline" }, t);
      }
    }
  }
  function typed(tl, parent, text, at, seconds) {
    Array.from(text).forEach((ch, i) => {
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.display = "none";
      parent.appendChild(s);
      tl.set(s, { display: "inline" }, at + (seconds * i) / text.length);
    });
  }
  /* largest serif size that keeps a word inside the frame, even after the creep */
  const fit = (word, max) => Math.min(max, Math.floor(880 / (word.length * 0.56)));
  /* slow forward creep so nothing ever freezes */
  const creep = (tl, node, at, dur, to) => tl.fromTo(node, { scale: 1 }, { scale: to || 1.05, duration: dur, ease: "none", transformOrigin: "540px 760px", immediateRender: false }, at);

  const fx = {};

  /* ---------- cards and interface ---------- */

  fx.checklist = (tl, host, at, o = {}) => {
    const items = o.items || ["First step", "Second step", "Third step"];
    const card = el(host, "fx-card", "left:90px;top:330px;width:900px;padding:44px 50px 20px", `<div class="fx-h" style="font-size:52px;padding-bottom:30px">${o.title || "Checklist"}</div>`);
    pop(tl, card, at);
    items.forEach((text, i) => {
      const row = el(card, "fx-row", "", `<div class="fx-dot"><i></i><b>${tick(40)}</b></div><span>${text}</span>`);
      const t = at + 0.35 + i * 0.48;
      const [spin, done] = row.querySelectorAll(".fx-dot i, .fx-dot b");
      tl.fromTo(spin, { rotation: 0, opacity: 1 }, { rotation: 460, duration: t - at, ease: "none" }, at);
      tl.set(spin, { opacity: 0 }, t);
      tl.fromTo(done, { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(2.5)" }, t);
    });
    creep(tl, host, at, o.dur || 2.4);
  };

  fx.toggles = (tl, host, at, o = {}) => {
    const rows = o.rows || ["Option one", "Option two", "Option three"];
    const card = el(host, "fx-card", "left:90px;top:300px;width:900px;padding:44px 50px 20px", `<div class="fx-h" style="font-size:52px;padding-bottom:30px">${o.title || "Settings"}</div>`);
    pop(tl, card, at);
    rows.forEach((text, i) => {
      const row = el(card, "fx-row", "", `<span>${text}</span><div class="fx-sw"><i></i><b></b></div>`);
      const t = at + 0.45 + i * 0.4;
      tl.fromTo(row.querySelector(".fx-sw i"), { opacity: 0 }, { opacity: 1, duration: 0.16 }, t);
      tl.fromTo(row.querySelector(".fx-sw b"), { x: 0 }, { x: 54, duration: 0.25, ease: "back.out(2)" }, t);
    });
    creep(tl, host, at, o.dur || 2.4);
  };

  fx.notifications = (tl, host, at, o = {}) => {
    const items = o.items || [["AskVi", "A message"], ["AskVi", "Another message"], ["AskVi", "A third message"]];
    items.forEach(([from, text], i) => {
      const n = el(host, "fx-card", `left:70px;top:${360 + i * 230}px;width:940px;height:200px;padding:0 40px;display:flex;align-items:center;gap:32px`,
        `<div class="fx-orb">${star(40, INK)}</div><div><div style="font-size:32px;color:#7C7F99;font-weight:600">${from} · now</div><div style="font-size:40px;font-weight:700;line-height:1.25;margin-top:6px">${text}</div></div>`);
      pop(tl, n, at + 0.1 + i * 0.55, { y: -140, scale: 0.85 });
    });
    creep(tl, host, at, o.dur || 2.4);
  };

  fx.graph = (tl, host, at, o = {}) => {
    const card = el(host, "fx-glass", "left:90px;top:360px;width:900px;height:720px",
      `<div style="font-size:40px;font-weight:600;opacity:.85">${o.label || "Sample data"}</div><div class="fx-h n" style="font-size:190px;line-height:1.15"></div>
       <svg width="824" height="340" viewBox="0 0 824 340" style="display:block;margin-top:24px;overflow:visible">
         <path class="l" d="M10 310 C120 300 150 240 250 250 S390 190 480 180 S600 140 650 100 S750 60 810 24" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" fill="none" stroke="${GOLD}" stroke-width="14" stroke-linecap="round"/>
         <circle class="d" cx="810" cy="24" r="20" fill="${GOLD}"/></svg>`);
    pop(tl, card, at);
    count(tl, card.querySelector(".n"), o.from || 0, o.to || 100, at + 0.25, 1.3);
    tl.fromTo(card.querySelector(".l"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: "power2.out" }, at + 0.25);
    tl.fromTo(card.querySelector(".d"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, at + 1.5);
    creep(tl, host, at, o.dur || 2.4);
  };

  fx.bars = (tl, host, at, o = {}) => {
    const values = o.values || [35, 52, 44, 68, 80, 96];
    const labels = o.labels || ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const card = el(host, "fx-card", "left:90px;top:360px;width:900px;height:760px", `<div class="fx-h" style="font-size:52px;padding:44px 50px">${o.title || "Sample data"}</div>`);
    pop(tl, card, at);
    values.forEach((v, i) => {
      const w = 800 / values.length;
      const bar = el(card, "fx-a", `left:${50 + i * w + 14}px;bottom:110px;width:${w - 28}px;height:${v * 5}px;border-radius:20px;background:${i === values.length - 1 ? AMBER : BLUE};transform-origin:50% 100%`);
      el(card, "fx-a", `left:${50 + i * w}px;bottom:44px;width:${w}px;text-align:center;font-size:34px;color:#7C7F99;font-weight:600`, labels[i]);
      tl.fromTo(bar, { scaleY: 0 }, { scaleY: 1, duration: 0.55, ease: "back.out(1.6)" }, at + 0.25 + i * 0.12);
    });
    creep(tl, host, at, o.dur || 2.4);
  };

  fx.widgets = (tl, host, at, o = {}) => {
    const items = o.items || [["Next date", "12 Mar"], ["Documents", "Saved"], ["Advisor", "Ask"], ["Vi", "Online"]];
    const spots = [[80, 300, -5], [570, 380, 4], [130, 760, 3], [590, 850, -4]];
    items.slice(0, 4).forEach(([label, value], i) => {
      const [x, y, r] = spots[i];
      const w = el(host, "fx-glass", `left:${x}px;top:${y}px;width:420px;height:300px`,
        `<div style="font-size:36px;font-weight:600;opacity:.8">${label}</div><div class="fx-h" style="font-size:84px;margin-top:40px">${value}</div>`);
      tl.fromTo(w, { opacity: 0, scale: 0.6, rotation: r * 4 }, { opacity: 1, scale: 1, rotation: r, duration: 0.55, ease: "back.out(1.5)" }, at + i * 0.18);
      tl.to(w, { y: i % 2 ? 40 : -40, duration: (o.dur || 2.4) - 0.6, ease: "sine.inOut" }, at + 0.6);
    });
  };

  fx.comment = (tl, host, at, o = {}) => {
    const word = o.word || "RECORDS";
    const bar = el(host, "fx-card", "left:70px;top:930px;width:940px;height:150px;border-radius:99px;display:flex;align-items:center;padding:0 40px;gap:28px",
      `<div class="fx-orb">${star(40, INK)}</div><div class="t" style="font-size:48px;font-weight:600"></div><div class="p" style="margin-left:auto;font-size:44px;font-weight:700;color:${BLUE}">Post</div>`);
    pop(tl, bar, at, { y: 400 });
    typed(tl, bar.querySelector(".t"), word, at + 0.35, 0.7);
    const cur = cursor(host);
    press(tl, cur, at + 1.35, [1100, 1600], [900, 1010]);
    tl.to(bar.querySelector(".p"), { scale: 1.3, duration: 0.1, yoyo: true, repeat: 1 }, at + 1.35);
    const bubble = el(host, "fx-card", "left:120px;top:640px;width:640px;padding:34px 44px", `<div style="font-size:32px;color:#7C7F99;font-weight:600">you</div><div class="fx-h" style="font-size:66px">${word}</div>`);
    pop(tl, bubble, at + 1.45, { y: 240, scale: 0.7 });
    creep(tl, host, at, o.dur || 2.4);
  };

  fx.compare = (tl, host, at, o = {}) => {
    const side = (title, lines, dark) => `<div class="fx-h" style="font-size:60px;margin-bottom:34px">${title}</div>` +
      lines.map((t) => `<div style="font-size:44px;font-weight:600;padding:30px 36px;border-radius:24px;margin-bottom:22px;background:${dark ? "#E2E5EC" : "#EFF4FF"};color:${dark ? "#6B7280" : INK}">${t}</div>`).join("");
    const box = el(host, "fx-card", "left:90px;top:320px;width:900px;height:800px;overflow:hidden");
    el(box, "fx-a", "inset:0;padding:54px 56px;background:#F1F2F5;color:#6B7280", side(o.beforeTitle || "Before", o.before || ["Scattered", "Unclear", "Late"], true));
    const after = el(box, "fx-a", "inset:0;padding:54px 56px;background:#fff", side(o.afterTitle || "After", o.after || ["One place", "Clear", "On time"], false));
    const line = el(box, "fx-a", `left:-5px;top:0;width:10px;height:800px;background:${AMBER}`,
      `<div style="position:absolute;left:-40px;top:355px;width:90px;height:90px;border-radius:50%;background:${AMBER};color:${INK};font:700 40px 'DM Sans';display:flex;align-items:center;justify-content:center">&#8596;</div>`);
    pop(tl, box, at);
    tl.fromTo(after, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power2.inOut" }, at + 0.5);
    tl.fromTo(line, { x: 0 }, { x: 900, duration: 1.4, ease: "power2.inOut" }, at + 0.5);
    tl.to(line, { opacity: 0, duration: 0.15 }, at + 1.8);
    creep(tl, host, at, o.dur || 2.4);
  };

  fx.resize = (tl, host, at, o = {}) => {
    const box = el(host, "fx-a", `left:240px;top:560px;width:600px;height:300px;border:6px solid ${BLUE};display:flex;align-items:center;justify-content:center;transform-origin:50% 50%`,
      `<div class="fx-hero" style="font-size:170px;color:${o.color || INK}">${o.text || "2x"}</div>`);
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([x, y]) => el(box, "fx-a", `left:${x ? 582 : -18}px;top:${y ? 282 : -18}px;width:30px;height:30px;background:#fff;border:6px solid ${BLUE}`));
    pop(tl, box, at);
    const cur = cursor(host);
    press(tl, cur, at + 0.65, [1100, 1600], [820, 840]);
    tl.fromTo(box, { scale: 1 }, { scale: 1.5, duration: 0.9, ease: "back.out(1.4)", immediateRender: false }, at + 0.75);
    tl.to(cur, { x: 970, y: 915, duration: 0.9, ease: "back.out(1.4)" }, at + 0.75);
  };

  /* ---------- words ---------- */

  fx.strike = (tl, host, at, o = {}) => {
    const w = el(host, "fx-mid fx-hero", `top:600px;font-size:${o.size || fit(o.word || "Guessing", 240)}px;color:${o.color || "#fff"}`, o.word || "Guessing");
    const line = el(host, "fx-a", `left:90px;top:755px;width:900px;height:34px;border-radius:20px;background:${AMBER};transform-origin:0 50%`);
    tl.fromTo(w, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(-20% -5% -20% -5%)", duration: 0.55, ease: "power3.inOut" }, at);
    tl.fromTo(line, { scaleX: 0, rotation: -5 }, { scaleX: 1, rotation: -5, duration: 0.32, ease: "power4.inOut" }, at + 0.9);
    tl.to(w, { opacity: 0.45, duration: 0.3 }, at + 1.1);
    creep(tl, host, at, o.dur || 2.4, 1.1);
  };

  fx.marker = (tl, host, at, o = {}) => {
    const w = el(host, "fx-mid fx-hero", `top:560px;font-size:${o.size || fit(o.word || "Renew.", 260)}px;color:${o.color || BLUE}`, o.word || "Renew.");
    const s = el(host, "fx-a", "left:180px;top:880px", `<svg width="720" height="130" viewBox="0 0 720 130"><path d="M20 70 C170 30 360 34 520 50 S680 66 700 40 M110 106 C260 82 440 84 590 96" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" fill="none" stroke="${AMBER}" stroke-width="22" stroke-linecap="round"/></svg>`);
    tl.fromTo(w, { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% -5% -20% 0%)", duration: 0.9, ease: "power1.inOut" }, at);
    tl.fromTo(s.querySelector("path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, at + 0.95);
    creep(tl, host, at, o.dur || 2.4, 1.08);
  };

  fx.knockout = (tl, host, at, o = {}) => {
    const id = "fxko" + ++uid;
    /* moving stripes sit behind the letters only; the block hides the rest of their window */
    const win = el(host, "fx-a", "left:140px;top:560px;width:800px;height:500px;overflow:hidden");
    const back = el(win, "fx-a", `left:-200px;top:0;width:1200px;height:500px;background:repeating-linear-gradient(115deg,${AMBER} 0 90px,${GOLD} 90px 180px,${SKY} 180px 270px,#fff 270px 360px)`);
    const front = el(host, "fx-a", "left:60px;top:300px",
      `<svg width="960" height="900" viewBox="0 0 960 900"><mask id="${id}"><rect width="960" height="900" rx="50" fill="#fff"/><text x="480" y="660" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="${o.size || 500}" letter-spacing="-20" fill="#000">${o.cut || "Vi"}</text></mask>
       <rect width="960" height="900" rx="50" fill="${o.color || DEEP}" mask="url(#${id})"/><text x="480" y="200" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="130" fill="#fff">${o.top || "Ask"}</text></svg>`);
    tl.fromTo(back, { x: -160 }, { x: 160, duration: o.dur || 2.4, ease: "none" }, at);
    tl.fromTo([win, front], { opacity: 0 }, { opacity: 1, duration: 0.25 }, at);
    creep(tl, host, at, o.dur || 2.4, 1.1);
  };

  fx.stamp = (tl, host, at, o = {}) => {
    const paper = el(host, "fx-card", "left:170px;top:380px;width:740px;height:760px;padding:60px",
      [92, 74, 86, 60, 80, 70, 88].map((w) => `<div style="width:${w}%;height:30px;border-radius:16px;background:#E8EDF7;margin-bottom:56px"></div>`).join(""));
    pop(tl, paper, at);
    const s = el(host, "fx-a fx-h", `left:140px;top:650px;width:800px;text-align:center;white-space:nowrap;font-size:${o.size || 100}px;font-weight:800;color:${o.color || "#DC2626"};border:16px solid ${o.color || "#DC2626"};border-radius:36px;padding:34px 0;letter-spacing:.02em`, o.word || "CHECK DATE");
    tl.fromTo(s, { opacity: 0, scale: 2.8, rotation: -26 }, { opacity: 0.96, scale: 1, rotation: -11, duration: 0.22, ease: "power4.in" }, at + 0.7);
    tl.fromTo(paper, { x: 0 }, { x: 22, duration: 0.05, yoyo: true, repeat: 5, immediateRender: false }, at + 0.92);
    creep(tl, host, at, o.dur || 2.4);
  };

  fx.confetti = (tl, host, at, o = {}) => {
    const rnd = seeded(o.seed || 11);
    const w = el(host, "fx-mid fx-hero", `top:600px;z-index:5;text-shadow:0 10px 40px rgba(2,8,35,.8);font-size:${o.size || fit(o.word || "Sorted.", 270)}px;color:${o.color || "#fff"}`, o.word === undefined ? "Sorted." : o.word);
    tl.fromTo(w, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.28, ease: "power4.in" }, at);
    const colors = [AMBER, GOLD, BLUE, SKY, "#fff"];
    for (let i = 0; i < (o.count || 110); i++) {
      const p = el(host, "fx-a", `left:540px;top:760px;width:${16 + rnd() * 20}px;height:${26 + rnd() * 26}px;background:${colors[i % 5]};border-radius:5px;opacity:0`);
      const x = (rnd() - 0.5) * 1100, up = -(200 + rnd() * 620), spin = (rnd() - 0.5) * 900;
      tl.set(p, { opacity: 1 }, at + 0.26);
      tl.fromTo(p, { x: 0, y: 0, rotation: 0 }, { x: x * 0.75, y: up, rotation: spin, duration: 0.55, ease: "power3.out", immediateRender: false }, at + 0.26);
      tl.to(p, { x, y: up + 600 + rnd() * 500, rotation: spin * 2, duration: 1.4, ease: "power1.in" }, at + 0.81);
      tl.to(p, { opacity: 0, duration: 0.5 }, at + 1.5);
    }
    creep(tl, host, at, o.dur || 2.4, 1.08);
  };

  fx.led = (tl, host, at, o = {}) => {
    const lines = o.lines || ["ASK", "VI"];
    const panel = el(host, "fx-a", `left:70px;top:360px;width:940px;height:780px;border-radius:44px;background:radial-gradient(circle,rgba(255,255,255,.09) 38%,transparent 42%) 0 0/18px 18px,#04081C;box-shadow:0 0 0 10px #101A3D,0 60px 100px -40px #000`);
    pop(tl, panel, at);
    let t = at + 0.3;
    lines.forEach((line, i) => {
      const row = el(panel, "fx-a fx-h", `left:0;top:${150 + i * 240}px;width:940px;text-align:center;font-size:${o.size || 220}px;font-weight:800;letter-spacing:.04em;filter:drop-shadow(0 0 18px rgba(245,158,11,.95))`);
      Array.from(line).forEach((ch) => {
        const s = document.createElement("span");
        s.textContent = ch === " " ? " " : ch;
        s.style.cssText = `background:radial-gradient(circle,${GOLD} 48%,transparent 54%) 0 0/15px 15px;-webkit-background-clip:text;background-clip:text;color:transparent;opacity:0`;
        row.appendChild(s);
        tl.set(s, { opacity: 1 }, t);
        t += 0.12;
      });
    });
    creep(tl, host, at, o.dur || 2.4, 1.07);
  };

  fx.countdown = (tl, host, at, o = {}) => {
    const from = o.from || 3, each = (o.dur || 2.4) / from;
    const card = el(host, "fx-card", "left:290px;top:480px;width:500px;height:600px;overflow:hidden");
    el(card, "fx-a", "left:0;top:297px;width:500px;height:6px;background:#E5E7EB;z-index:2");
    pop(tl, card, at);
    for (let i = 0; i < from; i++) {
      const n = el(card, "fx-a fx-h", `inset:0;display:flex;align-items:center;justify-content:center;font-size:400px;background:#fff;color:${i === from - 1 ? AMBER : INK};opacity:0`, String(from - i));
      const t = at + i * each;
      tl.fromTo(n, { opacity: 0, rotationX: -90, transformPerspective: 1100 }, { opacity: 1, rotationX: 0, transformPerspective: 1100, duration: 0.28, ease: "back.out(1.8)", immediateRender: false }, t);
    }
    creep(tl, host, at, o.dur || 2.4, 1.08);
  };

  fx.tape = (tl, host, at, o = {}) => {
    const rnd = seeded(5);
    const edge = (x) => Array.from({ length: 9 }, (_, i) => `${x + (x ? -1 : 1) * rnd() * 2.4}% ${i * 12.5}%`);
    const poly = edge(0).concat(edge(100).reverse()).join(",");
    const t = el(host, "fx-a fx-h", `left:60px;top:650px;width:960px;padding:62px 70px;text-align:center;text-wrap:balance;font-size:${o.size || 76}px;line-height:1.25;color:${INK};background:linear-gradient(180deg,${GOLD},#FBBF24);clip-path:polygon(${poly})`, o.text || "Your line goes here");
    tl.fromTo(t, { opacity: 0, x: -900, rotation: -12 }, { opacity: 1, x: 0, rotation: -3, duration: 0.42, ease: "back.out(1.2)" }, at);
    tl.fromTo(t, { scale: 1 }, { scale: 1.08, duration: (o.dur || 2.4) - 0.45, ease: "none", immediateRender: false }, at + 0.45);
  };

  /* ---------- cards in space ---------- */

  const paperCard = (parent, label, w, h, css) => el(parent, "fx-card", `width:${w}px;height:${h}px;padding:28px;${css || ""}`,
    `<div style="height:${h * 0.46}px;border-radius:20px;background:linear-gradient(160deg,#EFF4FF,#BFDBFE)"></div>
     <div style="width:80%;height:16px;border-radius:9px;background:#E2E8F5;margin-top:26px"></div><div style="width:55%;height:16px;border-radius:9px;background:#E2E8F5;margin-top:18px"></div>
     <div class="fx-h" style="font-size:${w * 0.095}px;margin-top:24px;line-height:1.2">${label}</div>`);
  const DOCS = ["Trade licence", "Visa", "Emirates ID", "VAT return", "Lease", "Passport", "Tax record"];

  fx.fan = (tl, host, at, o = {}) => {
    const items = o.items || DOCS.slice(0, 5);
    items.forEach((label, i) => {
      const k = i - (items.length - 1) / 2;
      const c = el(host, "fx-card", "left:375px;top:540px;width:330px;height:500px;transform-origin:50% 170%",
        `<div class="fx-h" style="position:absolute;left:26px;top:34px;writing-mode:vertical-rl;font-size:44px;white-space:nowrap">${label}</div>
         <div style="position:absolute;left:112px;right:26px;top:34px;height:240px;border-radius:20px;background:linear-gradient(160deg,#EFF4FF,#BFDBFE)"></div>
         <div style="position:absolute;left:112px;right:40px;top:310px;height:16px;border-radius:9px;background:#E2E8F5"></div>`);
      tl.fromTo(c, { opacity: 0, rotation: 0, y: 500 }, { opacity: 1, rotation: k * 13, y: Math.abs(k) * 8, duration: 0.5, ease: "back.out(1.3)" }, at + i * 0.14);
    });
    creep(tl, host, at, o.dur || 2.4, 1.07);
  };

  fx.carousel = (tl, host, at, o = {}) => {
    const items = o.items || DOCS;
    const view = el(host, "fx-a", "left:0;top:420px;width:1080px;height:600px;perspective:2200px");
    const ring = el(view, "fx-a", "left:390px;top:80px;width:300px;height:430px;transform-style:preserve-3d");
    items.forEach((label, i) => {
      paperCard(ring, label, 300, 430, `left:0;top:0;transform:rotateY(${(i * 360) / items.length}deg) translateZ(430px);backface-visibility:hidden`);
    });
    tl.fromTo(ring, { rotationY: 0, z: -430 }, { rotationY: o.turn || 400, z: -430, duration: (o.dur || 2.4) - 0.1, ease: "power3.out" }, at);
    tl.fromTo(view, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.4, ease: "expo.out" }, at);
  };

  fx.orbit = (tl, host, at, o = {}) => {
    const items = o.items || DOCS.slice(0, 5);
    const dur = o.dur || 2.4, steps = 30;
    const core = el(host, "fx-a", "left:390px;top:610px;width:300px;height:300px;z-index:10", star(300, AMBER));
    pop(tl, core, at, { scale: 0.2, y: 0 });
    tl.fromTo(core, { rotation: 0 }, { rotation: 90, duration: dur, ease: "none", immediateRender: false }, at + 0.5);
    items.forEach((label, i) => {
      const c = paperCard(host, label, 250, 350, "left:415px;top:585px");
      const pos = (s) => {
        const a = (i / items.length) * Math.PI * 2 + (s / steps) * Math.PI * 1.3;
        const depth = Math.sin(a);
        return { x: Math.cos(a) * 390, y: depth * 270, scale: 0.8 + depth * 0.22, z: depth > 0 ? 20 : 5 };
      };
      const first = pos(0);
      tl.fromTo(c, { opacity: 0, x: first.x, y: first.y, scale: 0.3, zIndex: first.z }, { opacity: 1, scale: first.scale, duration: 0.001 }, at);
      for (let s = 1; s <= steps; s++) {
        const p = pos(s), t = at + ((s - 1) * dur) / steps;
        tl.to(c, { x: p.x, y: p.y, scale: p.scale, duration: dur / steps, ease: "none" }, t);
        tl.set(c, { zIndex: p.z }, t);
      }
    });
  };

  fx.pile = (tl, host, at, o = {}) => {
    const items = o.items || ["licence_final.pdf", "licence_final(2).pdf", "scan_0041.jpg", "Re: Re: copy", "new_scan.pdf", "IMG_4471.jpg"];
    const rnd = seeded(o.seed || 3);
    items.forEach((text, i) => {
      const c = el(host, "fx-card", `left:${90 + rnd() * 260}px;top:${250 + i * 120 + rnd() * 50}px;width:640px;padding:44px 44px;font-size:44px;font-weight:700`, text);
      tl.fromTo(c, { opacity: 0, scale: 1.5, rotation: (rnd() - 0.5) * 40 }, { opacity: 1, scale: 1, rotation: (rnd() - 0.5) * 16, duration: 0.2, ease: "power3.in" }, at + i * 0.17);
    });
    const total = el(host, "fx-a", `left:140px;top:600px;width:800px;padding:44px 0;border-radius:48px;background:${AMBER};color:${INK};text-align:center;box-shadow:0 40px 80px -20px rgba(2,8,35,.7)`,
      `<div class="fx-h" style="font-size:230px;line-height:1.05">${o.total || items.length}</div><div class="fx-h" style="font-size:58px">${o.label || "copies. Which one?"}</div>`);
    pop(tl, total, at + items.length * 0.17 + 0.15, { scale: 0.3, y: 0 });
    creep(tl, host, at, o.dur || 2.4);
  };

  /* ---------- camera and frame ---------- */

  /* a plain sample record, used when no `target` element is passed */
  function record(host, o) {
    const c = el(host, "fx-card", "left:110px;top:380px;width:860px;height:700px;padding:56px",
      `<div class="fx-h" style="font-size:58px">${o.heading || "Trade licence"}</div>
       <div style="font-size:36px;color:#7C7F99;margin-top:12px">${o.sub || "Nova Labs FZ-LLC · sample"}</div>
       ${[["Licence number", "NL-1042"], ["Status", "Active"]].map(([a, b]) => `<div class="fx-row" style="margin-top:20px;justify-content:space-between"><span style="color:#7C7F99">${a}</span><span>${b}</span></div>`).join("")}
       <div style="position:absolute;left:56px;top:480px;width:748px;height:160px;border-radius:28px;background:#EFF4FF;display:flex;align-items:center;justify-content:space-between;padding:0 40px"><span style="font-size:40px;color:#545772;font-weight:600">Expiry</span><span class="fx-h" style="font-size:66px">12 Mar 2027</span></div>`);
    return c;
  }
  const HOT = [166, 860, 748, 160]; /* where the expiry box sits on the sample record: x, y, w, h */

  fx.lockon = (tl, host, at, o = {}) => {
    const t = o.target || record(host, o);
    if (!o.target) pop(tl, t, at);
    const [x, y, w, h] = o.rect || HOT;
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([cx, cy]) => {
      const b = el(host, "fx-a", `left:${x - 26 + cx * (w - 28)}px;top:${y - 26 + cy * (h - 28)}px;width:80px;height:80px;border:0 solid ${AMBER};border-${cy ? "bottom" : "top"}-width:16px;border-${cx ? "right" : "left"}-width:16px;border-radius:10px`);
      tl.fromTo(b, { opacity: 0, x: cx ? 260 : -260, y: cy ? 260 : -260 }, { opacity: 1, x: 0, y: 0, duration: 0.4, ease: "back.out(1.8)" }, at + 0.55);
      tl.to(b, { scale: 1.15, duration: 0.16, yoyo: true, repeat: 3 }, at + 1.1);
    });
    tl.fromTo(host, { scale: 1 }, { scale: 1.16, duration: (o.dur || 2.4) - 0.6, ease: "power2.inOut", transformOrigin: `${x + w / 2}px ${y + h / 2}px`, immediateRender: false }, at + 0.6);
  };

  fx.spotlight = (tl, host, at, o = {}) => {
    if (!o.target) pop(tl, record(host, o), at);
    const [x, y, w, h] = o.rect || HOT;
    const light = el(host, "fx-a", `left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:30px;box-shadow:0 0 0 3200px rgba(3,8,30,.84),0 0 70px 10px rgba(252,211,77,.8)`);
    tl.fromTo(light, { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.55, ease: "power3.inOut" }, at + 0.6);
    tl.fromTo(light, { scale: 1 }, { scale: 1.05, duration: (o.dur || 2.4) - 1.2, ease: "none", immediateRender: false }, at + 1.15);
    creep(tl, host, at, o.dur || 2.4);
  };

  fx.punch = (tl, host, at, o = {}) => {
    if (!o.target) pop(tl, record(host, o), at);
    const [x, y, w, h] = o.rect || HOT;
    const origin = `${x + w / 2}px ${y + h / 2}px`;
    tl.fromTo(host, { scale: 1 }, { scale: 1.06, duration: 0.7, ease: "none", transformOrigin: origin }, at);
    tl.to(host, { scale: o.zoom || 1.19, duration: 0.16, ease: "power4.out" }, at + 0.75);
    tl.to(host, { scale: (o.zoom || 1.19) + 0.03, duration: (o.dur || 2.4) - 0.95, ease: "none" }, at + 0.91);
  };

  fx.tunnel = (tl, host, at, o = {}) => {
    const view = el(host, "fx-a", "left:60px;top:300px;width:960px;height:860px;overflow:hidden;border-radius:48px;background:#050B25;box-shadow:0 50px 100px -40px #000");
    const group = el(view, "fx-a", "left:-60px;top:-300px;width:1080px;height:1920px");
    const k = 0.7;
    for (let i = 0; i < 9; i++) {
      const layer = el(group, "fx-a", `inset:0;transform-origin:540px 730px;transform:scale(${Math.pow(k, i)}) rotate(${i * 6}deg)`);
      record(layer, o);
    }
    tl.fromTo(group, { scale: 1, rotation: 0 }, { scale: 1 / (k * k), rotation: -12, duration: o.dur || 2.4, ease: "power1.inOut", transformOrigin: "540px 730px" }, at);
    pop(tl, view, at, { y: 0, scale: 0.85 });
  };

  fx.dots = (tl, host, at, o = {}) => {
    const t = o.target || record(host, o);
    t.style.cssText += ";-webkit-mask-image:radial-gradient(circle,#000 var(--r),transparent calc(var(--r) + 1px));-webkit-mask-size:46px 46px;--r:0px";
    tl.fromTo(t, { "--r": "0px" }, { "--r": "34px", duration: 1.3, ease: "power2.in" }, at + 0.1);
    tl.set(t, { webkitMaskImage: "none" }, at + 1.42);
    creep(tl, host, at, o.dur || 2.4, 1.08);
  };

  fx.names = Object.keys(fx).filter((n) => n !== "names");
  return fx;
})();
