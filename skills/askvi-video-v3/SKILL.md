---
name: askvi-video-v3
description: AskVi's THIRD video style and its full production method - the owner gives the content of a reel, Claude writes the plan and a picture storyboard, builds a free cartoon demo, takes changes on it, and only then makes the real video with the owner himself as presenter (his face, his copied voice) on Higgsfield and finishes the film (real app screens in a 3D iPhone, captions, effects, sound, music) itself. Use when the owner says v3, askvi-video-v3, gives content or a topic for a reel, or asks for an influencer, presenter, talking head, person-in-a-chair or Instagram ad video. For no-person motion graphics use askvi-video (bright type) or askvi-video-v2 (voice and captions).
---

# AskVi video v3: plan, demo, then the real presenter

The owner gives the content. You do the rest in gates. **Never skip a gate or merge two.**

| Gate | What happens | Higgsfield credits | Goes on when |
|---|---|---|---|
| 1. Plan | The whole reel in chat, then a picture storyboard | none | the owner approves it |
| 2. Demo | Video with the cartoon stand-in, made here | **none** | the owner says the demo is final |
| 3. Real | The owner as presenter on Higgsfield, then your edit | about 85–100 for 60 s if clips come out clean | the owner says yes to the cost |

**Owner's rule: the storyboard and the demo are made by Claude alone. No Higgsfield call that spends credits before gate 3.**

Read `../askvi-video/SKILL.md` first: brand, claims, safe zone and quality gate apply.

## What the owner wants (learned on the first ad, 2026-12-10)

The approved ad is `marketing/videos/reel-deadlines/AskVi-Reel-Missed-a-Deadline-FINAL.mp4`. Every new reel meets this list unless he says otherwise.

**The presenter**
- **The owner himself**, from his character sheet (`media/owner/character-sheet.png` in reel-deadlines, made from his colour photos). Face must match his reference photos; show still options next to his photo and let him pick before any video.
- **Seated at an angle** in a single royal blue armchair, leaning slightly forward, natural hand gestures. Not straight-on.
- **The whole chair, its legs and his shoes always in frame.** No fading, no erased or cut edges, no camera zoom that crops the chair.
- Charcoal blazer, black crew-neck tee, dark jeans, white sneakers; groomed hair and beard.
- **His own voice**: the Higgsfield voice element "AskVi founder voice" (`ffe9a290-1fa8-453b-8eb7-694c82ebeb2f`), copied from his recording. **AskVi is said "Ask Vee".** VAT is said "vat" (one word), once.
- **No shaking** on him: no handheld drift, no shake effect.
- **Sharp face**: never a 720p face zoomed in.
- **Clean studio voice**: no room tone (`"natural": false`), noise reduction and echo tails gated between words, one mic chain for every clip (see fix_takes_example.py CHAIN).
- **Never a fade, soft or erased edge on his sides** (2026-12-11, said twice). `clean_take.py` cut-outs have no side feather; a take that the frame cuts (waist-up, podcast mic) sits in the iPhone scenes as a clean card (`framing.phone_radius`), never shifted so a cut edge shows.
- He picked a **slightly slimmer** look than his reference photos; never prompt "fuller build". Current refs: `marketing/videos/reel-conversation/media/owner/` (face-front, head-sheet, body-sheet).

**The picture**
- **Background: his glow backdrop** (`branding-assets/transparent/compositions/app-backdrop-glows-phone-1080x2340.png`), look `askvi`. Never a room, city or "influencer" set.
- **His ribbons** (`branding-assets/transparent/ribbons-png`) rest in the bottom corner and sweep across at the big scene changes.
- **Real app screens only**, in a solid 3D iPhone that spins and swings (owner's reference `youtube.com/shorts/5HgVttipCgE`). Screenshots come from his current app build (see Gate 3), never drawn mock screens: ad viewers must see the UI they will install.
- **No text ever covered or touching** anything (head, card, phone, other text). Big words sit above his head.
- Montserrat for big words, DM Sans for small text.

**The sound**
- Motivational, driving background music, kept **low under his voice** (music level about 0.2) and rising in pauses. He found the free Epidemic music "very bad"; offer a custom ElevenLabs Music track (about 11 credits for 75 s) synced to the reveal.
- Professional sound effects (Epidemic Sound): swooshes with the ribbons, swishes on iPhone turns, taps, typing, alert, a hit at the reveal. **No giggly sparkle/magic shimmer.**

**Process and money**
- **Confirm the credit budget before every spend.** Quote each step; if a price can't be previewed, test on one clip and report the real price first. Say so plainly when a step cost more than quoted.
- He wants the lowest credits that still look real. Cheapest models first; no redo without asking.
- For an ad he asked for no "AI" wording on screen (`--ads`). We never strip watermarks, metadata or labels or try to fool AI detectors; remind him Meta may add its "AI info" label.
- Real footage of himself (dressed and groomed, plain light wall, phone on a tripod, 4K, quiet room) is the best and cheapest route: 0 credits, everything else built here. Offer it.
- He can't always be sure what he heard; you can't hear at all. Ask him to listen to names, VAT, "Ask Vee" and the ending.

## Rules that do not bend

- The presenter is the owner (his own decision, his own ads) or the approved AI cast. Never a website or app photo person, never anyone else's likeness without their own consent.
- The presenter EXPLAINS. Never a customer, never a testimonial or result.
- Every claim, screen and button word comes from the live app. Can't find it: leave it out and say so. ("Free forever" and the iPhone app's availability are the owner's claims to confirm.)
- Nothing is posted or scheduled by you.

## Gate 1: the plan and storyboard

Write `marketing/videos/<name>/reel.json` (format: `references/reel-spec.md`; copy `marketing/videos/reel-deadlines/reel.json` as the starting point), run `engine/reel.py <dir> --plan`, then send in plain English: idea, exact script (split into ≤15 s parts at sentence ends), shot-by-shot table, end card, what you checked in the app, cost for gate 3. Then a **picture storyboard** (`scripts/storyboard.py <dir>`, edit its frame list) and wait for his yes.

## Gate 2: the cartoon demo (free)

1. Voice on this server: `OMP_NUM_THREADS=3 nice -n 10 /root/.cache/askvi-video-tools/voice-venv/bin/python scripts/voice.py <dir> --voice am_michael`.
2. `scripts/render.sh <dir> --client` (no demo wording, for sending to his clients) or `--demo`.
3. Look at the sheet: no overlaps, nothing cut off, every effect readable. Send it.

## Gate 3: the real video

Quote first, every time (`estimate_video_cost`, `estimate_image_cost`, `estimate_audio_cost`; `transactions` for real costs, since the account is shared).

1. **App screens** (free): in `/root/askvi-private/askvi-app` write a temporary test like the one in `references/app-shots.md` at 390×781 (iPhone screen minus the status bar), run it with `SHOTS=1 SHOT_DIR=<reel>/media/app-shots flutter test …`, delete the test file. Screens are `v-<route>.png`; point screens at them with `"view": "shot:v-home"` (see reel-spec).
2. **Still** (1.5 each): `seedream_5_5`, 9:16, image references = his face photo + character sheet; prompt for the angled pose with the whole chair and white space on every side. Make 2 options, show them beside his photo, let him pick.
3. **Clips** (`seedance_2_0_mini`, 720p, about 1 credit a second): one per script part, ≤15 s, `start_image` = the picked still, `audio_references` = one short line of his voice used **for identity only** ("same voice, but he says new words"). Every prompt says: locked-off camera, no zoom/pan/cut, whole chair, legs and sneakers in frame from start to end; ends with "clean live-action footage only: no captions, no subtitles, no words or letters anywhere in the frame". Write AskVi as "Ask Vee"; never put syllable or spelling hints in a prompt (they get burned in as subtitles).
4. **Check every clip before paying for more**: make clip 1 alone first, then the rest. Plain whisper HIDES stutters and spelled-out letters ("A, D, E, A, D… 5,000", "no, no, my, my", "UAE" as "UIG"): always also run `scripts/stutter_check.py <16k wav> 0-15` (verbatim prompt) on every clip and on the final mix. Fix by cutting the stutter out of picture and sound and laying in the phrase said once (`scripts/fix_takes_example.py`). In prompts write U.A.E. and A.E.D.; never AED or UAE bare. Frame strip (camera locked? any text?) and transcript with `scripts/words_local.py <media> [out.words.json]` (voice-venv python; PyAV is broken there, this decodes with ffmpeg). Ask before any redo.
5. **His voice**: `voice_change` on each clip job with his voice element (1–2 credits a clip; timing stays exact, lips stay in sync).
6. **Fix wrong words cheaply**: generate the whole sentence in his voice (`elevenlabs_v4` with the voice element, 0.46 credit), cut the word from it by its word times, time-fit it over the unclear span (tempo 0.8–1.25), crossfade 25 ms (`scripts/patch_words_example.py`). Never paste words from another recording. Run voice_change and Topaz on the ORIGINAL clip job in parallel, then join Topaz video + voice-changed audio.
7. **Sharpen**: Topaz `1080p` on each clip (about 6 credits a clip; owner said no 4K, the gain was small for 2.5× the price); `scripts/clean_take.py` (with `NATURAL=1`) brings it to 1080p, cuts out the white wall (transparent WebM) and adds a light grade.
8. **Music and effects** (free): Epidemic Sound via `search_sound_effects` / `download_sound_effect` (its catalogue includes full music tracks such as "Musical, Loop, Epic …"). Licence is per video: download fresh into `<reel>/media/sfx/`, never reuse another reel's files.
9. `scripts/render.sh <dir> --ads` → `ad.mp4`; then the release export (contrast 1.04, saturation 1.10, light unsharp, H.264 CRF 17, AAC 256k, faststart) as `AskVi-Reel-<Name>-FINAL.mp4`. Look at the sheet, check sync (0 ms), send.

A sound-only change: rebuild the mix and put it on the existing video with ffmpeg (1 minute) instead of re-rendering (10 minutes).

## What makes it good

- **Hook in the first second**: title pill on frame 0, a question in the first sentence.
- **Something changes every 2–3 s**: full → close → behind (words above head) → stage (small card) → phone (iPhone beside him) → show (big iPhone reveal) → trio (three iPhones).
- **Two-tier captions**, 2–5 words, the key words big; **show it when you say it** (cards, screens and taps land on the word).
- **One idea per reel**; 45–60 s is fine for an ad.

## Files

- `engine/reel.py` builds from `reel.json`; `engine/engine.js` animates; `engine/phone.py` is the 3D iPhone (real screenshots via `shot:`); `engine/cartoon.py` the demo stand-in.
- `scripts/render.sh <dir> [--demo|--client|--ads]`, `scripts/clean_take.py`, `scripts/voice.py`, `scripts/storyboard.py`.
- `references/`: `reel-spec.md` (every reel.json key), `app-shots.md`, `higgsfield-presenter.md`, `reference-videos.md`.

This server also runs the live product: render only through `render.sh` (low priority, two workers), one render at a time.

## History

2026-12-10: style approved on `marketing/videos/AskVi-v3-sample-presenter.mp4`; plan → demo → Higgsfield method approved. Same day the first real ad (reel-deadlines) went through ten versions to the owner's "Yes, final", for about 493 credits; about 85 of those were redos that the checks in step 4 now catch earlier. Every lesson from it is in "What the owner wants" and Gate 3 above.
