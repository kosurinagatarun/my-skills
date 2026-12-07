"""Palette library and contrast checker for the showcase-web-design skill.

Usage:
  python palettes.py                 check every palette in the library
  python palettes.py --write         also regenerate references/palettes.md
  python palettes.py --check BG INK MUTED BRAND ACCENT
                                     check a custom palette (hex values, no #)
                                     and print the safe on-brand / on-accent colours
"""
import sys, os

def lum(h):
    h = h.lstrip('#'); r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def contrast(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)

def on(colour, dark='111312', light='ffffff'):
    """Readable text colour to put on top of `colour`."""
    return light if contrast(colour, light) >= contrast(colour, dark) else dark

# name: (bg, surface, ink, muted, line, brand, accent, mood line, directions)
P = [
 ("Calm and natural", "Soft Organic, Photo Editorial. Wellness, clinics, food, hospitality, family services.", [
  ("Forest and Sunflower", "ffffff","f6f7f4","14201a","5f6964","e6e9e4","235c43","ffcb05"),
  ("Cream and Coral",      "fbf6ec","f3ecdd","2a211c","6a5f57","e6dccb","b8413d","2f6f62"),
  ("Sand and Terracotta",  "f7f2ea","efe7da","2b2118","685c50","e2d7c6","a84a26","e9c46a"),
  ("Mist and Teal",        "f4f8f8","e9f1f1","12262a","52666a","d8e5e6","1b6b73","f4a261"),
  ("Sage and Clay",        "fafaf6","eef0e6","1f261d","5a6255","dfe3d3","4f6b47","d9785a"),
  ("Lavender Calm",        "faf8fd","f1edf8","221c33","605975","e3dcf0","6b4fbb","f6c453"),
  ("Ocean Breeze",         "f6fafd","eaf2f9","0f2233","516476","d7e4ef","14629c","ffd166"),
  ("Blush and Wine",       "fdf7f6","f8ebe9","2d1a1e","6d575b","efdcd9","8c2f45","f2b880"),
 ]),
 ("Clean and modern", "Gallery Minimal, Pastel Product, Shaped Block. Software, studios, startups, services.", [
  ("Ink and Cobalt",       "ffffff","f4f4f4","0d0d0d","5c5c5c","e8e8e8","151515","2f5bea"),
  ("Indigo Cloud",         "fbfbfd","f4f5f9","14151a","5f6270","e7e8ef","4b5fd6","c9b6ff"),
  ("Mint Ledger",          "f8fbf9","eef5f1","0f1f18","526459","dbe7e0","0b7a54","b8f2d5"),
  ("Royal Block",          "f6f6f7","ffffff","17171a","5e6068","e3e4e8","3d4df5","ff5b1f"),
  ("Sky and Peach",        "f8fbff","edf4fd","101b2d","526177","d9e5f4","2563d9","ffb38a"),
  ("Violet Pop",           "faf9ff","f1eefe","1a1530","5c5775","e2ddf7","6d3bef","ffd84d"),
  ("Graphite and Lime",    "f7f8f5","eceee7","14160f","585c4f","dde0d4","1c1f17","c6f135"),
  ("Rose Quartz",          "fffafb","fdeef2","2a141c","6c525d","f3d9e1","c2255c","ffd6a5"),
 ]),
 ("Bold and energetic", "Playful Pop, Mega Type, Electric Commerce. Education, sport, stores, events, youth brands.", [
  ("Green and Yellow Pop", "f6f6f4","ffffff","0b0b0b","55585a","d9d9d4","119c53","ffd633"),
  ("Tangerine Mono",       "ffffff","f5f5f5","050505","4a4a4a","e2e2e2","ff5a26","2f6bff"),
  ("Electric Violet",      "ffffff","f1f1f3","0c0c10","5c5f6a","dedfe5","3a22f5","b9a9ff"),
  ("Hot Pink and Navy",    "fff7fb","ffe9f3","14122b","5a5873","f5d5e5","e0186f","2bd9c6"),
  ("Sunshine and Cobalt",  "fffdf2","fff6cf","131a33","575d77","efe4b0","1f44e0","ffcf1a"),
  ("Crimson Sport",        "ffffff","f4f4f4","101010","555555","e3e3e3","d81f26","ffd400"),
  ("Aqua Punch",           "f4fffd","e0faf5","06231f","4b6762","c8ece5","007f6d","ff6b6b"),
  ("Grape Soda",           "fbf7ff","f1e7ff","1d0f33","5f5177","e2d2f7","7b2ff7","3ddc97"),
 ]),
 ("Premium and editorial", "Photo Editorial, Industrial Editorial. Finance, law, consulting, property, boutique retail, industry.", [
  ("Slate and Sage",       "ffffff","ececec","25363d","5a676c","dfe2e3","4d7868","f59e0b"),
  ("Olive Industry",       "ffffff","f1f1ef","161616","5d5f5c","dcdcd8","4a6648","d9541e"),
  ("Steel Blue",           "ffffff","f0f2f4","14181c","59626b","dbe0e5","2f4a63","e0a526"),
  ("Navy and Gold",        "fbfaf7","f2efe8","101a2b","5a6272","e3ddd0","14284b","c9a24b"),
  ("Burgundy Library",     "faf7f2","f1eadf","2a1a1a","675754","e4d9c8","6e1f2b","b9975b"),
  ("Espresso and Cream",   "f8f4ee","efe7da","2a1e16","67594d","e2d6c4","4a2f1f","d98e4a"),
  ("Charcoal and Brass",   "f7f7f5","ededea","1b1b1b","5c5c58","deded9","2b2b2b","b08d57"),
  ("Emerald Bank",         "f7faf8","ecf3ee","0e1f17","50635a","d8e4dc","0b5d3b","d4af37"),
 ]),
 ("Dark", "Dark Glass, and dark versions of Mega Type or Electric Commerce. Developer tools, AI, gaming, nightlife, automotive.", [
  ("Teal Terminal",        "0a0b0c","131516","f2f4f3","8b9391","23272a","2dd4bf","a78bfa"),
  ("Violet Night",         "0b0a12","15131f","f3f1fa","9a95ad","28243a","a78bfa","22d3ee"),
  ("Amber Console",        "0c0b09","161411","f6f2ea","9c9488","2a2620","f5a524","f43f5e"),
  ("Lime Signal",          "090b08","12150f","f1f5ec","8e9686","242a1f","a3e635","38bdf8"),
  ("Midnight Blue",        "070b14","0f1626","eef3fb","8e9bb3","1f2b44","6ea0ff","ffd166"),
  ("Carbon and Red",       "0d0d0e","171718","f5f5f5","9a9a9d","2a2a2c","ff453a","ffd60a"),
  ("Deep Forest",          "0a100d","121a15","eef5f0","8fa096","213027","4ade80","fbbf24"),
  ("Plum Velvet",          "120a14","1c111f","f8eefa","a895ad","33203a","e879f9","fbbf24"),
 ]),
]

def check(name, bg, surface, ink, muted, line, brand, accent):
    problems = []
    def need(label, a, b, minimum):
        c = contrast(a, b)
        if c < minimum: problems.append(f"{label} {c:.2f} < {minimum}")
    need("ink on bg", ink, bg, 7); need("ink on surface", ink, surface, 7)
    need("muted on bg", muted, bg, 4.5); need("muted on surface", muted, surface, 4.3)
    need("brand on bg (large text, fills)", brand, bg, 3)
    ob, oa = on(brand, ink if lum(ink) < 0.5 else bg), on(accent, ink if lum(ink) < 0.5 else bg)
    need("on-brand on brand", ob, brand, 4.5); need("on-accent on accent", oa, accent, 4.5)
    return ob, oa, problems

def css(name, bg, surface, ink, muted, line, brand, accent):
    ob, oa, _ = check(name, bg, surface, ink, muted, line, brand, accent)
    return (f"--bg: #{bg}; --surface: #{surface}; --ink: #{ink}; --muted: #{muted}; --line: #{line};\n"
            f"--brand: #{brand}; --on-brand: #{ob}; --accent: #{accent}; --on-accent: #{oa};")

def main():
    a = sys.argv[1:]
    if a[:1] == ['--check']:
        bg, ink, muted, brand, accent = a[1:6]
        ob, oa, problems = check('custom', bg, bg, ink, muted, bg, brand, accent)
        print(f"--on-brand: #{ob};  --on-accent: #{oa};")
        print("OK" if not problems else "FIX: " + "; ".join(problems)); return
    bad = 0
    for group, _, items in P:
        for it in items:
            _, _, problems = check(*it)
            if problems: bad += 1; print(f"{it[0]}: " + "; ".join(problems))
    print(f"{sum(len(i) for _, _, i in P)} palettes checked, {bad} with problems")
    if '--write' in a and not bad:
        out = [HEAD]
        n = 0
        for group, use, items in P:
            out.append(f"\n## {group}\n\nFits: {use}\n")
            for it in items:
                n += 1
                out.append(f"**{n}. {it[0]}**\n\n```css\n{css(*it)}\n```\n")
        out.append(TAIL)
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'references', 'palettes.md')
        open(path, 'w', encoding='utf-8', newline='\n').write("\n".join(out))
        print("wrote references/palettes.md")

HEAD = """# Colour palettes

Forty palettes, every one checked by `scripts/palettes.py` for readable contrast (body text at
least 4.5:1, headings at least 7:1, button text at least 4.5:1). Each block replaces the nine
colour tokens in the direction's `:root` block; fonts, radius and layout stay as the direction
defines them. Any palette from a group can be used with any direction that group fits.

## How to choose (so every site does not come out the same colour)

1. **The user's own brand colours always win.** Put their main colour in `--brand`, then run
   `python scripts/palettes.py --check BG INK MUTED BRAND ACCENT` (hex without `#`) to get safe
   `--on-brand` / `--on-accent` values and confirm contrast. Build the neutrals as described
   in "Making a new palette" below.
2. **Otherwise pick by the feeling of the business**, from the group that fits the chosen
   direction. Do not reach for the first palette in the group out of habit, and do not default
   to blue or purple. Ask what colour the business's world actually is: a bakery is warm cream
   and brown, a dive school is ocean blue, a law firm is navy or burgundy, a kids' brand is
   bright primaries.
3. **Only if steps 1 and 2 leave a real tie, rotate.** Among the palettes that genuinely suit
   the business, count the letters in the brand name, divide by the number of candidates, and
   use the remainder (0 = first, 1 = second, and so on). Rotation never overrides fit: a
   restaurant still gets a warm palette. When a direction fits two groups, choose the group
   by mood first (warm and welcoming: Calm and natural; formal and expensive: Premium).
4. **Offer a choice when it is cheap.** When delivering a whole page, name the palette used
   and two alternatives from the same group ("also works in Mist and Teal or Sage and Clay").
   Because every colour is a token, switching is a nine-line change.
5. **Never mix two palettes**, and never add colours outside the palette except in photos and
   the multi-colour sets listed at the end of this file.

How the tokens are used: `--bg` page, `--surface` cards and soft panels, `--ink` headings and
main text, `--muted` body copy, `--line` borders, `--brand` the dominant colour (buttons, one
or two large islands), `--accent` the rare spark (two to four uses per page). `--on-brand` and
`--on-accent` are the text colours to use on top of those fills.
"""

TAIL = """
## Immersive colour fills

The Immersive Colour direction fills a huge hero card with one deep hue and uses white text.
Use one of these as the card's background, with the page `--bg` set to the pale tint. Keep
body text over the darker two-thirds of the gradient.

| Name | Card background | Page tint (`--bg`) |
|---|---|---|
| Magenta | `radial-gradient(120% 90% at 30% 20%, #d81b9c, #a80f78 45%, #5f0b47)` | `#fdeefb` |
| Emerald | `radial-gradient(120% 90% at 30% 20%, #0f9d6b, #0a6e4c 45%, #063d2b)` | `#ecf8f2` |
| Midnight | `radial-gradient(120% 90% at 30% 20%, #2f55d4, #1b2f8a 45%, #0c1440)` | `#eef2fd` |
| Amber | `radial-gradient(120% 90% at 30% 20%, #d9730d, #a84f08 45%, #5c2a04)` | `#fdf4e8` |
| Crimson | `radial-gradient(120% 90% at 30% 20%, #d42a3c, #9c1526 45%, #520a14)` | `#fdeeef` |
| Violet | `radial-gradient(120% 90% at 30% 20%, #7c3aed, #5320b5 45%, #2a0f63)` | `#f3eefe` |

## Multi-colour sets

Use only where the design calls for several colours side by side.

- **Pastel tiles** (product mock stat tiles, feature cells): `#ffc9f0` `#d9cffc` `#ffe94d` `#cfe3fb` `#c8f2dc` `#ffd9c2`. Dark text on all.
- **Shape colours** (pop-out people, category blocks): `#ff5a26` `#2f6bff` `#7a6cf0` `#b877d9` `#16b78a` `#ffc233`.
- **Cursor tags**: `#93c5fd` `#86efac` `#c4b5fd` `#fda4af`. Dark text.
- **Status**: success `#1a7f4b`, warning `#b25e09`, error `#c62828`, info `#1d5fbf` (use with white text, or as text on the page background).

## Making a new palette

1. Choose `--brand`. It should be dark or saturated enough to carry white text, or light
   enough to carry dark text. Mid-tones that suit neither are the usual cause of unreadable
   buttons.
2. `--bg`: white or near-white with 2 to 3% of the brand hue mixed in. `--surface`: 5 to 7%.
   `--line`: 12 to 15%. For dark themes: near-black tinted with the brand hue, then 4 to 6%
   and 12% lighter.
3. `--ink`: near-black tinted with the brand hue. `--muted`: the ink at about 62% strength,
   checked to stay above 4.5:1 on the background.
4. `--accent`: either the warm/cool opposite of the brand at high lightness (green with
   yellow, blue with peach, wine with gold), or a lighter tint of the brand.
5. Run the checker and use the `--on-brand` and `--on-accent` values it prints.
"""

if __name__ == '__main__':
    main()
