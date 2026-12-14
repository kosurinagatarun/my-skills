# reel.json

One file describes the whole film. All timing comes from the spoken words, so nothing is set in seconds and the same file works for the demo and the real clip.

```json
{
  "title": "Licence expiry date?",
  "presenter": "woman",
  "look": "room",
  "screens": { "vi": { "type": "chat", "...": "..." } },
  "beats": [ { "layout": "full", "captions": ["Quick *question.*"] } ],
  "end": { "line": "Ask Vi.", "hero": "It's free.", "button": "Ask Vi now", "url": "askvi.ae" }
}
```

- `title`: hook pill on frame 0. It leaves when the first card or screen arrives (`title_stays: true` keeps it).
- `presenter`: `creator` (young male creator with headphones), `woman` or `man`. `look`: `askvi` (default: the owner's glow backdrop, ribbons resting and sweeping, cut-out presenter), `dubai-day` (bright window over Dubai, boom mic, light set behind the graphics), `dubai` (the same at sunset, deep royal behind the graphics), `room`, or `studio` (cut out on white).

## Beats

A beat is one stretch of speech in one layout. The `captions` of all beats, in order, ARE the script.

| `layout` | Picture | Use for |
|---|---|---|
| `full` | presenter full frame | hook, plain talk |
| `behind` | full frame, with large words above the head or iPhones behind the presenter | the hook, one big word, a two-column `app` screen |
| `close` | punch-in | the one line that matters |
| `panel` | presenter above, white panel below | a product screen |
| `stage` | presenter small at the bottom, big graphics above | steps, numbers, effects |

`captions`: `*stars*` make the big word. On `panel` and `stage` use `"plain words *big words*"` or one of the two alone. Write `Ask Vi` (the voice script turns it into "Vee").

`screen`: id from `screens` (needs `panel` or `stage`). The same id on neighbouring beats stays on screen.

`vfx`: `["shake"]`, `["flash"]`, or `["shake@stop"]` to hit on a word.

`gfx`: a list. Add `"on": "word"` to land one on a spoken word of that beat.

| `type` | Fields | Notes |
|---|---|---|
| `chips` | `items`: up to 3 of `[icon, text]` or `[icon, text, word]` (lands on that word) | icons: `doc`, `img`, `pass`, `id`, `tax` |
| `big` | `text` | one huge word |
| `step` | `n`, `text` | huge number; `stage` |
| `badge` | `text`, `word` | pill such as "Comment" + "DATE" |
| `fx` | `name`, `opts`, `scale` | `stage` only. Names and options: `../../askvi-video-v2/references/effects.md` |

Always pass `opts` for an effect: the defaults are placeholder words and sample numbers. Numbers shown must be true.

## Screens

Wording comes from the live app.

```json
{"type": "chat", "title": "Ask Vi", "company": "Nova Labs FZ-LLC", "question": "...",
 "answer": "...", "big": "12 Mar 2027.", "note": "small print", "answer_on": "date"}
{"type": "switch", "title": "Reminder emails", "text": "...", "button": "Email me reminders",
 "after": "Stop reminder emails", "tap_on": "email"}
{"type": "list", "title": "Before you renew", "rows": ["Expiry date", "Trade name"]}
{"type": "app", "title": "Timeline", "company": "Nova Labs FZ-LLC", "text": "optional line",
 "rows": [["VAT return", "28 Jan 2027"]], "button": "optional", "tap_on": "word"}
```

On `panel` an `app` screen fits three rows, or a line and a button.

A screen that is none of these four: add a type to `screen_html` in `engine/reel.py` and its motion in `engine/engine.js`, copying the app's layout and words.

## Folder

```
marketing/videos/<name>/
  reel.json
  media/   demo-voice.mp3 demo-voice.words.json   take1.mp4 take1.words.json ...
  build/   written by reel.py; never edit
  demo.mp4 final.mp4
```

On `behind`: write one caption as `"plain words *big words*"`. With a `screen`, the screen goes behind and the words stay in front; use an `app` screen with short labels, because the head covers the middle. Real clips cannot use `behind` yet (see SKILL.md, gate 3).

## iPhone screens

Layout `phone` + a screen `{"type": "phone", "view": V}`; V is `home`, `add`, `docs`, `dates`, `remind` or `books`. Consecutive phone beats share one iPhone. `remind` takes `tap_on`; `books` takes `on` (three spoken words it scrolls on). Top-level `company` is the sample company shown. Screen `{"type": "duo"}` on layout `behind` shows two iPhones behind the presenter. Views are in `engine/phone.py`. They are drawn from the app's design with sample data: there is no published iPhone app, so never add App Store wording.

## Look `askvi` and the 3D iPhone (current default)

- `"look": "askvi"`: glow backdrop, ribbons, cut-out presenter.
- Layout `show` + screen `{"type": "hero", "view": "home"}`: one big iPhone, presenter hidden.
- Layout `stage` + screen `{"type": "fan", "views": ["docs", "home", "dates"]}`: three iPhones, words on top.
- Storyboard sheets: `scripts/storyboard.py` (edit its frame times and labels for the reel).


## Real-video keys (owner's ad, 2026-12-10)

Copy `marketing/videos/reel-deadlines/reel.json`: it has all of these set as approved.

- `"company"`: the sample company name shown in drawn screens.
- Real app screens: a screen with `"view": "shot:v-home"` shows `media/app-shots/v-home.png` in the iPhone. `"shot:a|b|c"` with `"like": "books"` starts on `a`; the FIRST word in `"on"` only marks the start, the 2nd and 3rd words fade to `b` and `c` (so one swap needs two words, e.g. `["due,", "renewal"]`). Whisper writes numbers as digits ("5,000"), so never cue on a number word. `"like"` (`add`, `docs`, `dates`, `remind`, `books`) borrows that screen's timing; `"tap": [x, y]` (fractions of the app area) puts the finger on a real button, at the word in `"tap_on"`. Hero and fan screens take `shot:` views too.
- `"framing"`: where the real take sits. `scale`, `y` for full/close/behind; `close_scale`, `close_y`; `phone_scale`, `phone_x`, `phone_y` for the iPhone scenes (face to the left of the phone, clear of it); `"whole": true` never crops the person or chair (no punch-in at take joins). Check stills (`peek`) after any change: words must sit above the head, chair and shoes inside the frame.
- `"natural": true`: soft room tone under the voice; with `NATURAL=1` on `clean_take.py`, a warm grade and fine grain on the person. `"handheld": true` adds a camera drift (owner said no).
- `"music": {"file": "<in media/sfx>", "start": <seconds into the track>}` and `"music_level"` (owner wants it low: 0.2, ducked further under the voice; rises in pauses).
- `media/sfx/sfx.json`: licensed sound effects (file, from, to, peak, level per sound name); `"off": ["shimmer"]` turns a sound off (owner disliked the shimmer).
- Takes: `media/take1.webm` … (transparent, from `clean_take.py`) with `take1.words.json` … from faster-whisper.

## Real app recordings in the iPhone (owner 2026-12-11: "don't just keep screenshots")

- A phone screen `{"type": "phone", "view": "rec:invoice"}` plays `media/app-recs/invoice.mp4` (584×1172, 24 fps, recorded from the real Flutter app in a temporary widget test: real taps, typing 2 frames a letter, smooth drags; see reel-conversation/media/app-recs-src). Pad each with `tpad=stop_mode=clone:stop_duration=8` so it never runs out before its view ends.
- `media/app-recs/<name>.taps.json` = `[[seconds, x 0-1, y 0-1], ...]` puts a finger dot and a tap sound on each real tap.
- Vi chat answers in the recording come from the demo workspace overridden in the test with the live server's exact sentences (company-vi.ts, company-aftersales.ts); never invent Vi wording.
- Flows recorded for reel-conversation: vichat, invoice, expense (receipt scan fills the fields), licence (question, renew, yes, request created), payroll (approve), books, addco (add a company), reqs (new request types).
