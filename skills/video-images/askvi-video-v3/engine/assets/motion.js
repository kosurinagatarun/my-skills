/* AskVi motion kit. Every helper adds to a paused GSAP timeline at an absolute time,
   so any frame renders on its own. No timers, no onUpdate, no randomness. */
window.AV = (function () {
  const $ = (s) => (typeof s === "string" ? document.querySelector(s) : s);

  /* Split an element's text into word spans, keeping child elements (accent words) whole. */
  function split(el) {
    el = $(el);
    if (el.dataset.split) return el.querySelectorAll(".w");
    const nodes = Array.from(el.childNodes);
    el.textContent = "";
    nodes.forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return el.appendChild(document.createTextNode(" "));
          const s = document.createElement("span");
          s.className = "w";
          s.textContent = part;
          el.appendChild(s);
        });
      } else if (n.nodeName === "BR") {
        el.appendChild(n);
      } else {
        n.classList.add("w");
        el.appendChild(n);
      }
    });
    el.dataset.split = "1";
    return el.querySelectorAll(".w");
  }

  /* Headline arrives word by word: blur to sharp, small rise. */
  function words(tl, el, at, o = {}) {
    tl.fromTo(
      split(el),
      { opacity: 0, y: o.y ?? 34, filter: "blur(16px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: o.dur ?? 0.34, stagger: o.stagger ?? 0.09, ease: "expo.out" },
      at
    );
  }

  /* Exit: shorter than the entrance, one clean motion. */
  function out(tl, el, at, o = {}) {
    tl.to(el, { opacity: 0, y: o.y ?? -40, scale: o.scale ?? 1, filter: "blur(14px)", duration: o.dur ?? 0.2, ease: "power3.in" }, at);
  }

  /* An object (card, row, panel) lands on a long tail. */
  function land(tl, el, at, from = {}, o = {}) {
    tl.fromTo(
      el,
      Object.assign({ opacity: 0, y: 80, scale: 0.94, filter: "blur(12px)" }, from),
      { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, rotationX: 0, rotationY: 0, filter: "blur(0px)", duration: o.dur ?? 0.55, stagger: o.stagger ?? 0.07, ease: o.ease ?? "expo.out" },
      at
    );
  }

  /* Accent underline draws under the word that matters. */
  function underline(tl, el, at) {
    tl.fromTo(el, { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 0.35, ease: "power4.out" }, at);
  }

  /* Typing: one span per character, revealed by time. The caret sits after the last one. */
  function type(tl, el, text, at, seconds) {
    el = $(el);
    el.textContent = "";
    const step = seconds / text.length;
    Array.from(text).forEach((ch, i) => {
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.display = "none";
      el.appendChild(s);
      tl.set(s, { display: "inline" }, at + i * step);
    });
    const caret = document.createElement("i");
    caret.className = "caret";
    el.appendChild(caret);
  }

  /* Cursor travels from off its target, arrives, presses; the target presses with it.
     Whatever the click causes must start at the returned time. */
  function click(tl, cursor, target, at, from, to) {
    tl.fromTo(cursor, { x: from[0], y: from[1], opacity: 0 }, { x: to[0], y: to[1], opacity: 1, duration: 0.5, ease: "power3.inOut" }, at - 0.55);
    tl.to(cursor, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.in" }, at);
    if (target) tl.to(target, { scale: 0.95, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.in" }, at);
    return at + 0.14;
  }

  /* Two-tier caption: small words (.sm) and one big hero word (.hero), each landing as it is spoken.
     Times come from assets/captions.js (window.CAP), which build.py measures from the voice. */
  function cap(tl, id, o = {}) {
    const el = document.querySelector('[data-cap="' + id + '"]');
    const cue = window.CAP[id];
    const items = [];
    el.querySelectorAll(".sm, .hero").forEach((part) => {
      const hero = part.classList.contains("hero");
      split(part).forEach((w) => items.push({ w, hero }));
    });
    const total = items.reduce((n, i) => n + i.w.textContent.length + 2, 0);
    let done = 0;
    items.forEach(({ w, hero }, i) => {
      const at = Math.max(0, cue.w ? cue.w[i] - 0.06 : cue.s - 0.08 + cue.d * 0.85 * (done / total)); /* a tween before 0 would shift the whole timeline */
      done += w.textContent.length + 2;
      if (hero) {
        tl.fromTo(w, { opacity: 0, scale: o.pop ?? 1.45, y: 30, filter: "blur(22px)" }, { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", duration: 0.32, ease: "back.out(1.5)" }, at);
      } else {
        tl.fromTo(w, { opacity: 0, y: 34, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.2, ease: "expo.out" }, at);
      }
    });
    /* the block keeps creeping forward, so a caption never sits still */
    tl.fromTo(el, { scale: 1 }, { scale: 1.05, duration: (o.out ?? cue.s + cue.d + 0.5) - cue.s + 0.1, ease: "none" }, Math.max(0, cue.s - 0.08));
    if (o.out) tl.to(el, { opacity: 0, y: -50, filter: "blur(14px)", duration: 0.18, ease: "power3.in" }, o.out);
  }

  /* A full-height slab sweeps across; call swap time = at + 0.25 to change what is behind it. */
  function wipe(tl, el, at) {
    tl.fromTo(el, { x: -2150, skewX: -14 }, { x: 2150, skewX: -14, duration: 0.5, ease: "power2.inOut", immediateRender: false }, at);
  }

  return { $, split, words, out, land, underline, type, click, cap, wipe };
})();
