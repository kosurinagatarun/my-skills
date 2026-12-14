# Motion recipes

Helpers are in `starter/assets/motion.js` (`AV.words`, `out`, `land`, `underline`, `type`, `click`). Working examples are in `starter/index.html`, scene by scene.

## Timing

| Thing | Value |
|---|---|
| Word entrance | blur 16 px to 0, rise 34 px, 0.34 s, 0.09 s apart, `expo.out` |
| Exit | 0.2 s, `power3.in`, blur out |
| Card or row landing | 0.55 s, `expo.out`, from an edge |
| Punch-in or pull-back | 0.5–1.4 s, `power3.inOut` |
| Zoom through | 0.36 s, `power3.in`, to 7× with blur |
| Typing | about 27 characters a second |
| Cursor | arrives in 0.5 s; the result starts on the click |
| A line to read | at least 0.5 s + 0.3 s a word |

## Scene devices (search the starter for the id)

| Device | Id | Use for |
|---|---|---|
| Giant number, complete on frame 0, hits again on the spoken word | `#s1-num` | deadlines, counts |
| Documents around a question; one is a dashed gap | `#s2`, `#d4` | something missing |
| Cards sucked into the centre, star appears | `#s2` to `#star` | revealing Vi |
| Star flies into the send button | `#star` to `#send` | into the Ask Vi demo |
| Macro on typing, pull back, click | `#s4-cam` | asking |
| Input becomes the chat bubble, answer builds line by line, punch on the key fact | `#s5-cam` | answering |
| File lands, bar fills, tick draws | `#s6` | an action done |
| Tilted panel: macro, pull back, rows lift one by one | `#panel`, `#stage-cam` | the whole list |
| Panel shrinks into the logo; V draws, dot pops, button clicked | `#s8` | every ending |

Other devices from the references, not yet in the starter: phones framing a centred headline, progress counter in macro, one card bursting into several, a ring of screens, a huge pale word behind a phone, a vertical run of result cards.

## Rules that stop it looking cheap

- A landed headline stays still; the movement is in the next element, the camera or the background.
- Do not bring everything in with the same fade-and-rise.
- No bounce on text or opacity. A small overshoot only on a button or the star.
- Change the layout between neighbouring beats.
- Compute cursor targets after any camera scale: `origin + (point - origin) * scale`.
- Check edges after every punch-in. A cut-off word or button reads as a mistake.
- Use `fromTo`, never `from`; never animate the `.clip` element itself; no `onUpdate`, timers or random values.
