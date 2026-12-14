---
name: askvi-video
description: AskVi's video style and production method (reels, ads, launch, promo, explainer and product demo videos), built from the four reference videos the owner chose. Use for ANY request to make, plan, script, storyboard, animate, edit or review an AskVi video or reel. Read it before writing a script or generating anything. If the owner asks for v2, captions or a voiceover explainer, use askvi-video-v2 instead.
---

Ready-made effects for either style: `../askvi-video-v2/references/effects.md` (copy `../askvi-video-v2/starter/assets/fx.js` into the project).

# AskVi video

**The style in one line:** a bright, fast, type-led product film where the real AskVi interface performs, built as motion graphics in HyperFrames. It is not AI-generated film.

The owner called the earlier AskVi videos (from Claude and from ChatGPT) the worst they had seen. This skill exists to stop that happening again. Do not fall back to the old method.

**Approved:** on 2026-12-10 the owner approved this style from the sample reel `/root/askvi-private/marketing/videos/AskVi-style-sample-30-days.mp4`. Use it as the bar. The approval covers the look, not the product claims or the stand-in music.

## What failed before (never repeat)

| Failure seen | Rule now |
|---|---|
| A video model drew the app screen, misspelled "renewal" and invented a logo | A video or image model NEVER draws UI, text or the logo. Build them in HTML. |
| 61% of the picture frozen: a phone mockup sitting still for 6 seconds with a sentence on top | Nothing holds still for more than 0.8 s before the end card. No static phone mockup. |
| Crossfades between a photo shot, a screenshot and a logo | Every transition is caused by something on screen. No crossfades between scenes. |
| Generic AI footage: stressed founder at night, hands in folders, light ribbons | No AI people or AI b-roll as the body of the film. The references use almost none. |
| Whole sentences as captions in a box | 2 to 6 words, large, word by word. The headline IS the caption. |
| A whole production document pasted into a video model as its prompt (320 credits) | Never paste a plan into a generator. |

If the owner explicitly asks for a filmed or AI opening shot: one shot, 2 s at most, no screen or text in it, then straight into the product.

## The style

Details and timelines of the four references: `references/reference-videos.md`.

1. **Light ground.** White to very pale blue with slow-drifting soft light. Never dark. Brand ribbon low in frame.
2. **One idea per beat**, 1.5 to 3 s each, 2 to 6 words, centred, big. One word in royal blue.
3. **Alternate claim and proof.** Statement card, then the product doing exactly that, then the next statement.
4. **The product performs.** Typing, a click, a progress bar filling, a row lifting out, a number changing. A camera move over a still screenshot does not count.
5. **Show one component large**, not a whole screen small. Punch in on the thing that matters, pull back to show where it lives.
6. **Depth.** Cards fly in from the edges, panels tilt in 3D and settle, background items blur.
7. **Transitions carry an object across:** zoom through the number, cards sucked into the star, star becomes the send button, question becomes the chat bubble, panel shrinks into the logo.
8. **Sound is cut to picture.** Music bed, a voice that says what the words show, one effect per visible action.
9. **End card performed**, not faded: V stroke draws, button lands, cursor clicks it. Held at least 2 s.

Brand: royal blue `#2563EB`, amber `#F59E0B` (Ask Vi and the one key action only, about 10%), ink `#0F172A`. Sora for headlines, DM Sans inside the interface. The AI icon is a single four-point star; the V mark is the logo only. Real logo files in `starter/assets/brand/`.

## Workflow

**1. Beat sheet first, and wait for the owner's yes.** One table: time, voice line, words on screen, what the product does, transition, sound. Default shape:

| Beat | Time (22 s reel) | Job |
|---|---|---|
| Hook | 0–3 s | The number or question, complete on frame 0 |
| Problem | 3–5 s | What is missing or scattered |
| Reveal | 5–7 s | Vi / AskVi arrives |
| Proof 1 | 7–12 s | Ask, then the answer appears |
| Proof 2 | 12–15 s | Do the action, see it done |
| Proof 3 | 15–19 s | The wider workspace: it is all in one place |
| End card | 19–22 s | Logo, "Manage my company free", askvi.ae |

Launch or website film: same shape, 30 to 45 s. Explainer: 60 to 75 s, one feature per 4 to 8 s with a small header badge.

Month-1 reel scripts are in `/root/askvi-private/marketing/reel-scripts-month-1.md`. Keep their words; replace their shot plan with this style (their `CINE` shots become motion graphics).

**2. Get the real screens.** Best: captures from the live product signed in to a sample company. Otherwise rebuild the component in HTML from the v2 design (`/root/askvi-private/askvi-v2-mobile/source`, `/root/askvi-private/askvi-console-v2`) with sample data "Nova Labs", and **tell the owner it is rebuilt, not captured**. Never show a customer's data. Never show a state or button the product does not have.

**3. Build from the starter.** Copy `starter/` to `/root/askvi-private/marketing/videos/<name>/`. It is a complete, working 22.5 s vertical reel ("30 days"). Change the words, components, timings and `cues.json`; keep the grammar. Moves and their numbers: `references/motion-recipes.md`. Sound: `references/sound.md`. HyperFrames rules: the `hyperframes:hyperframes` skill.

Do not ship the starter with only the words swapped for every reel. Each reel needs its own hook device and at least one proof component of its own, or the series looks like one video 20 times.

**4. Render** (local, free, about 2 minutes):

```bash
bash ~/.claude/skills/askvi-video/scripts/render.sh <project_dir> <out.mp4>
```

**5. Quality gate.** Not optional.

```bash
/root/.cache/askvi-video-tools/venv/bin/python ~/.claude/skills/askvi-video/scripts/qa.py <out.mp4> --sheet <sheet.jpg>
```

It must print PASS. Then open the sheet and a few full-size frames and check by eye:
- frame 0 reads as a thumbnail on its own;
- no text cut by the frame edge, overlapping, or wrapped by accident;
- every word readable on a phone (nothing meant to be read under 30 px);
- 9:16: words stay between y=168 and y=1330;
- spelling, dates and day counts agree across every scene;
- it still looks like the references. If it looks like slides, it is not done.

**6. Hand over** the MP4 with what is rebuilt versus captured, what the owner must confirm, and credits spent.

## Formats

- **9:16, 1080×1920** (default: reels, ads). The starter.
- **16:9, 1920×1080** (website, YouTube; the references' own shape). Recompose, do not crop: statements stay centred, components sit larger and side by side. There is no 16:9 starter yet.

## Claims

No promised results. No penalty amounts, tax rates or government fees unless a professional has checked them. No invented customers, numbers or testimonials. "Free" only about what is free: Ask Vi, estimates, compliance management. No AI-created person speaking to camera (the one exception is the presenter style the owner asked for, `askvi-video-v3`). Do not use the website or app photos of people.
