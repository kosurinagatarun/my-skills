# AskVi effects (`starter/assets/fx.js`)

26 effects written for AskVi on 2026-12-10. Demo of all of them, with their names on screen:
`/root/askvi-private/marketing/videos/AskVi-effects-demo.mp4` (project: `effects-demo/`, `make.py` writes its page).

They are our own code. The owner asked for the repository `Vibha-Ramprakash/claude-video-effects`; it is licensed non-commercial only, so none of its code, fonts or models are used. Do not copy any in.

## Use

Put an empty full-frame layer in a scene and call the effect on the same timeline:

```html
<script src="assets/fx.js"></script>
<div class="clip scene" data-start="6" data-duration="2.4" data-track-index="3"><div class="fill" id="x"></div></div>
<script>FX.checklist(tl, document.getElementById("x"), 6, { title: "Renewal steps", items: ["Licence copy found", "Expiry date checked"], dur: 2.4 });</script>
```

Give `dur` the scene's length. Content sits between y 190 and 1330, so a caption below y 1000 can collide with taller effects: check the frame.

## The list

| Name | What happens | Options |
|---|---|---|
| `checklist` | steps spin, then tick | `title`, `items` |
| `toggles` | switches flip one by one | `title`, `rows` |
| `notifications` | messages drop and stack | `items` [[from, text]] |
| `graph` | line climbs, number counts | `label`, `from`, `to` |
| `bars` | bars rise | `title`, `values`, `labels` |
| `widgets` | four glass tiles float | `items` [[label, value]] |
| `comment` | comment types and posts | `word` |
| `compare` | before/after slider | `before`, `after`, `beforeTitle`, `afterTitle` |
| `resize` | cursor drags a number bigger | `text` |
| `strike` | big word crossed out | `word` |
| `marker` | word written and underlined | `word` |
| `knockout` | letters cut out of a block | `top`, `cut` |
| `stamp` | stamp slams on a page | `word`, `color` |
| `confetti` | word slams, confetti | `word`, `count` |
| `led` | dot sign lights up | `lines` |
| `countdown` | 3, 2, 1 flip card | `from` |
| `tape` | tape label lands | `text` |
| `fan` | five cards deal out | `items` |
| `carousel` | cards spin in 3D | `items`, `turn` |
| `orbit` | cards circle the Vi star | `items` |
| `pile` | files pile up, then a total | `items`, `total`, `label` |
| `lockon` | brackets lock on a detail | `rect` [x,y,w,h], `target` |
| `spotlight` | room darkens around a detail | `rect`, `target` |
| `punch` | fast punch-in | `rect`, `zoom`, `target` |
| `tunnel` | screen tunnels into itself | `heading`, `sub` |
| `dots` | screen builds from dots | `target` |

`lockon`, `spotlight`, `punch` and `dots` use a sample licence record unless you pass `target` (your own element, already inside the host) and `rect`.

## Rules

- **One or two effects per reel**, each tied to the word being spoken. A reel that shows many reads as a demo.
- The demo's words and numbers are samples. In a real video, a number in `graph`, `bars` or `pile` must be true, and a product screen must match the live app.
- `confetti`, `stamp`, `led` and `tunnel` are loud: use them for a hook, not for the product.
- There is no face tracking: these are for graphics, not for putting things behind a filmed person.
