---
name: askvi-video-v2
description: AskVi's SECOND video style - a voice-led explainer with big two-tier captions, floating product UI, deep royal navy flipping to white, built from the six references the owner chose for v2 (SaaS UI kit with voiceover, two caption Shorts, SaaS explainers, a product launch film). Use when the owner says v2, askvi-video-v2, wants captions, a voiceover explainer or the dark style. For the original bright type-led style use askvi-video.
---

# AskVi video, v2

**The style in one line:** a narrator leads, every spoken word lands on screen as a big two-tier caption, and the AskVi interface performs above it, on deep royal navy that wipes to white when the answer arrives.

Built as motion graphics in HyperFrames. No AI-generated film. Everything in the `askvi-video` skill about **what failed before**, **claims** and **real screens** applies here too: read its SKILL.md first.

**Approved:** on 2026-12-10 the owner approved this style ("Yes, this is it") from the sample `/root/askvi-private/marketing/videos/AskVi-v2-sample-renewal.mp4`. Use it as the bar. The approval answered the question of style; it is not a sign-off of the product screens, which are rebuilt, or a go-ahead to post.

References and what each one gave: `references/reference-videos.md`.

## How it differs from v1

| | v1 (`askvi-video`) | v2 (this) |
|---|---|---|
| Leader | the headline | the narrator |
| Ground | light only | navy for the problem, white for the answer |
| Words | one headline per beat | every spoken word, as captions |
| Accent | blue word | italic serif hero word: amber on navy, blue on white |
| Scene change | an object carries across | a gradient slab wipe, plus carried objects |
| Length | about 22 s | 25–30 s |

## The rules

1. **Captions are the text.** Small line in Sora bold, ONE hero word in Noto Serif Display Bold Italic, 130–250 px. Words land as they are spoken. Never add a headline that repeats the caption.
2. **Two zones.** Interface on top (y 190–960), caption below (y 960–1330). They never overlap.
3. **One hero word per phrase**, the word a person would stress. If it does not fit one line at 128 px or more, split the phrase.
4. **Ground tells the story.** Navy with a drifting grid = the problem and "what else". White with ribbon = Vi and the answer. Change ground only behind the slab wipe.
5. **The interface performs:** cards land, typing, a cursor click, a toggle flipping, an email flying in. Tilt cards in 3D on entry.
6. **Each noun gets its picture.** "An email? A folder? A drawer?" is three cards, one per word.
7. **Nothing still for more than 0.8 s** before the end card; every caption and scene keeps a slow push.
8. **End card:** logo draws, "free" as the hero word, button, cursor click, askvi.ae. Hold 2 s.

Brand colours, the star (AI) versus the V mark (logo): as in `askvi-video`.

## Effects

`starter/assets/fx.js` has 26 ready effects (checklist, notifications, graph, strike, spotlight, carousel and more). Names, options and usage: `references/effects.md`. Use one or two per reel.

## Voice and music

- **Voice:** Higgsfield `text2speech_v2`, variant `elevenlabs`, male preset "Arthur" (`30fc8796-ceb6-4a66-b3a7-4a145ef7f346`). One file per sentence, `vo1.mp3`, `vo2.mp3`… Write "Vi" as "Vee" and "askvi.ae" as "ask vee dot A E" in the prompt only.
- **Script:** fragments of 3–7 words, about 55 words for 26 s. Question → three quick examples → "Just ask Vi" → two proofs → what else → free.
- **Music:** Higgsfield `elevenlabs_music_v2_5`, instrumental, 117–120 BPM, "sparse build, then the full groove drops". Put the drop on the reveal with `music.plan` in `timing.json`. The generated track may build far longer than asked: measure it, do not assume.
- **Mix:** `build.py` ducks the music under the voice; `render.sh` normalises to about -14 LUFS. You cannot hear it yourself: upload the render and ask `video_analysis_create` to check pronunciation, balance and caption timing.

## Workflow

1. **Script and beat sheet first**, and wait for the owner's yes (skip only when they asked straight for a sample).
2. Check every product screen and statement against the **live app's code** (`/home/askvi/app/src`), not the website mock-ups: on 2026-12-10 the website's reminder email and chat answer did not match what the app does. The corrected licence sample is `AskVi-v2-sample-renewal-checked.mp4`; `starter/` is that corrected version.
3. Copy `starter/` to `/root/askvi-private/marketing/videos/<name>/`. It is a working 26 s reel ("trade licence").
4. Generate the voice lines and music; put them in `assets/audio/` and `assets/audio/src/music.mp3`.
5. Edit `timing.json`: line start times, caption chunks (id + spoken words), music plan, effect cues. Run `build.py` once; it prints when each line speaks and stops if two lines collide. It writes `assets/captions.js`, which the page reads, so captions follow the real voice.
6. Edit `index.html`: scenes and caption markup (`<div class="cap" data-cap="ID">` with `.sm` and `.hero` spans). Scene start times and wipe times are typed in the page; set them from what `build.py` printed.
7. Render and check:

```bash
bash ~/.claude/skills/askvi-video-v2/scripts/render.sh <project_dir> <out.mp4>
```

```bash
/root/.cache/askvi-video-tools/venv/bin/python ~/.claude/skills/askvi-video/scripts/qa.py <out.mp4> --sheet <sheet.jpg>
```

8. **Look at the sheet.** The usual faults: a hero word wider than the frame (the serif is wide, about 0.55 em a letter), a big word colliding with the button, card rows spilling below the card.
9. Hand over the MP4 with what is rebuilt versus captured, what the owner must confirm, and credits spent.

Do not ship the starter with only the words swapped: each reel needs its own hook and its own proof components.

## Formats

9:16 at 1080×1920 is the default. There is no 16:9 starter yet; for 16:9 put the interface right and the caption left, as the UI kit does.
