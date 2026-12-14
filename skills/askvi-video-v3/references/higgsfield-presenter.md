# Higgsfield: the seated presenter

**Current method (owner-approved 2026-12-10) is Gate 3 in SKILL.md**: the owner himself, `seedance_2_0_mini` clips, `voice_change` to his voice, Topaz 2160p. The notes below are the earlier AI-cast method, kept for reference.

No project folder (`auto_create_project` is off). The account is shared with the owner's team, so read `transactions` for what a job really cost, not the balance difference.

## Presenters (approved cast, seated 2026-12-10)

| Person | Seated still (use as `start_image`) | Cast portrait (to make a new scene) |
|---|---|---|
| Arab woman, glasses, navy headscarf (used in the sample) | b615414c-36f5-42de-bc8a-7d577836d494 | 71b5e5a8-63f7-4237-9da7-2029df7a2f09 |
| South Asian man, dark blazer | 26dc76af-a5dd-4ea5-b0fe-e0bbad0d7f10 | 9a050aa9-5177-406f-a159-6d6779b91981 |

Files: `../stills/` and `marketing/cast/seated/`. Other cast ids: `marketing/higgsfield-assets.md`. The owner approved the style on the sample with the woman; they have not compared the two presenters.

A new seated still (1.5 credits): `seedream_5_5`, 9:16, the portrait as `image_references`:

> Keep this exact [woman/man]: same face, [hair, glasses, clothes]. New scene: sits relaxed in a royal blue upholstered armchair, facing the camera and looking straight into the lens, framed from just above the knees, both hands resting loosely in the lap, a warm half-smile with mouth closed. Bright simple room: off-white wall, one green plant to the side, soft daylight from a window. Vertical phone-camera creator video frame at eye level, head in the upper third with a little space above, natural skin texture, everything in reasonable focus, no beauty filter. No screens, no devices, no text, no logos, no watermark.

For `"look": "studio"` the still needs a plain backdrop: replace the room sentence with "Plain seamless off-white studio backdrop, soft even light, the whole armchair visible." Not yet generated or tested: show the owner the still before any clip. The engine colours the page from the clip's corner; if the edge of the picture still shows, say so (a true cut-out needs Higgsfield background removal, price it first).

## The talking clip

`generate_video`:

```json
{"model": "seedance_2_5", "mode": "omni_reference", "duration": 15, "resolution": "720p",
 "aspect_ratio": "9:16", "generate_audio": true,
 "medias": [{"value": "<seated still id>", "role": "start_image"}], "prompt": "..."}
```

Prompt, with only the quoted words changed:

> One continuous shot, no cuts. A static phone camera on a tripod at eye level, vertical. The [woman/man] in the royal blue armchair talks directly into the lens like a friendly creator explaining something to a friend: relaxed, natural, lively pace, small hand gestures that start from the lap and return there, slight head movement, natural blinks and a real smile near the end. Face, clothes, chair, plant and room stay exactly as in the first frame. Clean close phone-mic voice with quiet room tone, clear international English accent, no music, no sound effects. [She/He] says exactly these words, once, and nothing else: "..." After the last word [she/he] keeps smiling at the camera. No on-screen text, no subtitles, no logos, no screens, no phone in the hands.

- Write "Ask Vee" in the prompt, "Ask Vi" on screen.
- 36 words filled 14.5 of 15 s. Longer scripts: one clip per 15 s, the same still every time.
- Sharpen after: `upscale_video`, provider `topaz`, 1080p.
- Word times: in `sandbox_exec`, `curl` the clip, then run the code of `scripts/transcribe.py`; save the JSON as `media/takeN.words.json` unchanged (the engine copes with "Ask Vee" coming back as one word).

## Credits (2026-12-10)

| Step | Credits |
|---|---|
| Demo voice (`seed_audio`, one 18 s script) | 1.4 spent |
| Seated still (only for a new look) | 1.5 |
| 15 s talking clip, `seedance_2_5` 720p | 105 spent |
| Topaz upscale to 1080p | 6 spent |
| Sound and lip check (`video_analysis_create`, deep) | under 1 (about 20 held while it runs) |

Quoted only, 15 s with audio: `seedance_2_5` 480p 45, 1080p 240; `seedance_2_5_flash` 720p 75; `seedance_2_0_mini` 720p **15**. Seedance 2.5 also has a `draft` mode (480p, finalise within 7 days).

The default stays `seedance_2_5` 720p + Topaz: it is what the owner approved. The cheaper ones are untested on our presenter. If the owner wants to save more, offer one 15-credit `seedance_2_0_mini` test side by side and let them judge.
