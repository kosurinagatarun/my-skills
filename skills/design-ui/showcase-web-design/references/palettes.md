# Colour palettes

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


## Calm and natural

Fits: Soft Organic, Photo Editorial. Wellness, clinics, food, hospitality, family services.

**1. Forest and Sunflower**

```css
--bg: #ffffff; --surface: #f6f7f4; --ink: #14201a; --muted: #5f6964; --line: #e6e9e4;
--brand: #235c43; --on-brand: #ffffff; --accent: #ffcb05; --on-accent: #14201a;
```

**2. Cream and Coral**

```css
--bg: #fbf6ec; --surface: #f3ecdd; --ink: #2a211c; --muted: #6a5f57; --line: #e6dccb;
--brand: #b8413d; --on-brand: #ffffff; --accent: #2f6f62; --on-accent: #ffffff;
```

**3. Sand and Terracotta**

```css
--bg: #f7f2ea; --surface: #efe7da; --ink: #2b2118; --muted: #685c50; --line: #e2d7c6;
--brand: #a84a26; --on-brand: #ffffff; --accent: #e9c46a; --on-accent: #2b2118;
```

**4. Mist and Teal**

```css
--bg: #f4f8f8; --surface: #e9f1f1; --ink: #12262a; --muted: #52666a; --line: #d8e5e6;
--brand: #1b6b73; --on-brand: #ffffff; --accent: #f4a261; --on-accent: #12262a;
```

**5. Sage and Clay**

```css
--bg: #fafaf6; --surface: #eef0e6; --ink: #1f261d; --muted: #5a6255; --line: #dfe3d3;
--brand: #4f6b47; --on-brand: #ffffff; --accent: #d9785a; --on-accent: #1f261d;
```

**6. Lavender Calm**

```css
--bg: #faf8fd; --surface: #f1edf8; --ink: #221c33; --muted: #605975; --line: #e3dcf0;
--brand: #6b4fbb; --on-brand: #ffffff; --accent: #f6c453; --on-accent: #221c33;
```

**7. Ocean Breeze**

```css
--bg: #f6fafd; --surface: #eaf2f9; --ink: #0f2233; --muted: #516476; --line: #d7e4ef;
--brand: #14629c; --on-brand: #ffffff; --accent: #ffd166; --on-accent: #0f2233;
```

**8. Blush and Wine**

```css
--bg: #fdf7f6; --surface: #f8ebe9; --ink: #2d1a1e; --muted: #6d575b; --line: #efdcd9;
--brand: #8c2f45; --on-brand: #ffffff; --accent: #f2b880; --on-accent: #2d1a1e;
```


## Clean and modern

Fits: Gallery Minimal, Pastel Product, Shaped Block. Software, studios, startups, services.

**9. Ink and Cobalt**

```css
--bg: #ffffff; --surface: #f4f4f4; --ink: #0d0d0d; --muted: #5c5c5c; --line: #e8e8e8;
--brand: #151515; --on-brand: #ffffff; --accent: #2f5bea; --on-accent: #ffffff;
```

**10. Indigo Cloud**

```css
--bg: #fbfbfd; --surface: #f4f5f9; --ink: #14151a; --muted: #5f6270; --line: #e7e8ef;
--brand: #4b5fd6; --on-brand: #ffffff; --accent: #c9b6ff; --on-accent: #14151a;
```

**11. Mint Ledger**

```css
--bg: #f8fbf9; --surface: #eef5f1; --ink: #0f1f18; --muted: #526459; --line: #dbe7e0;
--brand: #0b7a54; --on-brand: #ffffff; --accent: #b8f2d5; --on-accent: #0f1f18;
```

**12. Royal Block**

```css
--bg: #f6f6f7; --surface: #ffffff; --ink: #17171a; --muted: #5e6068; --line: #e3e4e8;
--brand: #3d4df5; --on-brand: #ffffff; --accent: #ff5b1f; --on-accent: #17171a;
```

**13. Sky and Peach**

```css
--bg: #f8fbff; --surface: #edf4fd; --ink: #101b2d; --muted: #526177; --line: #d9e5f4;
--brand: #2563d9; --on-brand: #ffffff; --accent: #ffb38a; --on-accent: #101b2d;
```

**14. Violet Pop**

```css
--bg: #faf9ff; --surface: #f1eefe; --ink: #1a1530; --muted: #5c5775; --line: #e2ddf7;
--brand: #6d3bef; --on-brand: #ffffff; --accent: #ffd84d; --on-accent: #1a1530;
```

**15. Graphite and Lime**

```css
--bg: #f7f8f5; --surface: #eceee7; --ink: #14160f; --muted: #585c4f; --line: #dde0d4;
--brand: #1c1f17; --on-brand: #ffffff; --accent: #c6f135; --on-accent: #14160f;
```

**16. Rose Quartz**

```css
--bg: #fffafb; --surface: #fdeef2; --ink: #2a141c; --muted: #6c525d; --line: #f3d9e1;
--brand: #c2255c; --on-brand: #ffffff; --accent: #ffd6a5; --on-accent: #2a141c;
```


## Bold and energetic

Fits: Playful Pop, Mega Type, Electric Commerce. Education, sport, stores, events, youth brands.

**17. Green and Yellow Pop**

```css
--bg: #f6f6f4; --surface: #ffffff; --ink: #0b0b0b; --muted: #55585a; --line: #d9d9d4;
--brand: #119c53; --on-brand: #0b0b0b; --accent: #ffd633; --on-accent: #0b0b0b;
```

**18. Tangerine Mono**

```css
--bg: #ffffff; --surface: #f5f5f5; --ink: #050505; --muted: #4a4a4a; --line: #e2e2e2;
--brand: #ff5a26; --on-brand: #050505; --accent: #2f6bff; --on-accent: #050505;
```

**19. Electric Violet**

```css
--bg: #ffffff; --surface: #f1f1f3; --ink: #0c0c10; --muted: #5c5f6a; --line: #dedfe5;
--brand: #3a22f5; --on-brand: #ffffff; --accent: #b9a9ff; --on-accent: #0c0c10;
```

**20. Hot Pink and Navy**

```css
--bg: #fff7fb; --surface: #ffe9f3; --ink: #14122b; --muted: #5a5873; --line: #f5d5e5;
--brand: #e0186f; --on-brand: #ffffff; --accent: #2bd9c6; --on-accent: #14122b;
```

**21. Sunshine and Cobalt**

```css
--bg: #fffdf2; --surface: #fff6cf; --ink: #131a33; --muted: #575d77; --line: #efe4b0;
--brand: #1f44e0; --on-brand: #ffffff; --accent: #ffcf1a; --on-accent: #131a33;
```

**22. Crimson Sport**

```css
--bg: #ffffff; --surface: #f4f4f4; --ink: #101010; --muted: #555555; --line: #e3e3e3;
--brand: #d81f26; --on-brand: #ffffff; --accent: #ffd400; --on-accent: #101010;
```

**23. Aqua Punch**

```css
--bg: #f4fffd; --surface: #e0faf5; --ink: #06231f; --muted: #4b6762; --line: #c8ece5;
--brand: #007f6d; --on-brand: #ffffff; --accent: #ff6b6b; --on-accent: #06231f;
```

**24. Grape Soda**

```css
--bg: #fbf7ff; --surface: #f1e7ff; --ink: #1d0f33; --muted: #5f5177; --line: #e2d2f7;
--brand: #7b2ff7; --on-brand: #ffffff; --accent: #3ddc97; --on-accent: #1d0f33;
```


## Premium and editorial

Fits: Photo Editorial, Industrial Editorial. Finance, law, consulting, property, boutique retail, industry.

**25. Slate and Sage**

```css
--bg: #ffffff; --surface: #ececec; --ink: #25363d; --muted: #5a676c; --line: #dfe2e3;
--brand: #4d7868; --on-brand: #ffffff; --accent: #f59e0b; --on-accent: #25363d;
```

**26. Olive Industry**

```css
--bg: #ffffff; --surface: #f1f1ef; --ink: #161616; --muted: #5d5f5c; --line: #dcdcd8;
--brand: #4a6648; --on-brand: #ffffff; --accent: #d9541e; --on-accent: #161616;
```

**27. Steel Blue**

```css
--bg: #ffffff; --surface: #f0f2f4; --ink: #14181c; --muted: #59626b; --line: #dbe0e5;
--brand: #2f4a63; --on-brand: #ffffff; --accent: #e0a526; --on-accent: #14181c;
```

**28. Navy and Gold**

```css
--bg: #fbfaf7; --surface: #f2efe8; --ink: #101a2b; --muted: #5a6272; --line: #e3ddd0;
--brand: #14284b; --on-brand: #ffffff; --accent: #c9a24b; --on-accent: #101a2b;
```

**29. Burgundy Library**

```css
--bg: #faf7f2; --surface: #f1eadf; --ink: #2a1a1a; --muted: #675754; --line: #e4d9c8;
--brand: #6e1f2b; --on-brand: #ffffff; --accent: #b9975b; --on-accent: #2a1a1a;
```

**30. Espresso and Cream**

```css
--bg: #f8f4ee; --surface: #efe7da; --ink: #2a1e16; --muted: #67594d; --line: #e2d6c4;
--brand: #4a2f1f; --on-brand: #ffffff; --accent: #d98e4a; --on-accent: #2a1e16;
```

**31. Charcoal and Brass**

```css
--bg: #f7f7f5; --surface: #ededea; --ink: #1b1b1b; --muted: #5c5c58; --line: #deded9;
--brand: #2b2b2b; --on-brand: #ffffff; --accent: #b08d57; --on-accent: #1b1b1b;
```

**32. Emerald Bank**

```css
--bg: #f7faf8; --surface: #ecf3ee; --ink: #0e1f17; --muted: #50635a; --line: #d8e4dc;
--brand: #0b5d3b; --on-brand: #ffffff; --accent: #d4af37; --on-accent: #0e1f17;
```


## Dark

Fits: Dark Glass, and dark versions of Mega Type or Electric Commerce. Developer tools, AI, gaming, nightlife, automotive.

**33. Teal Terminal**

```css
--bg: #0a0b0c; --surface: #131516; --ink: #f2f4f3; --muted: #8b9391; --line: #23272a;
--brand: #2dd4bf; --on-brand: #0a0b0c; --accent: #a78bfa; --on-accent: #0a0b0c;
```

**34. Violet Night**

```css
--bg: #0b0a12; --surface: #15131f; --ink: #f3f1fa; --muted: #9a95ad; --line: #28243a;
--brand: #a78bfa; --on-brand: #0b0a12; --accent: #22d3ee; --on-accent: #0b0a12;
```

**35. Amber Console**

```css
--bg: #0c0b09; --surface: #161411; --ink: #f6f2ea; --muted: #9c9488; --line: #2a2620;
--brand: #f5a524; --on-brand: #0c0b09; --accent: #f43f5e; --on-accent: #0c0b09;
```

**36. Lime Signal**

```css
--bg: #090b08; --surface: #12150f; --ink: #f1f5ec; --muted: #8e9686; --line: #242a1f;
--brand: #a3e635; --on-brand: #090b08; --accent: #38bdf8; --on-accent: #090b08;
```

**37. Midnight Blue**

```css
--bg: #070b14; --surface: #0f1626; --ink: #eef3fb; --muted: #8e9bb3; --line: #1f2b44;
--brand: #6ea0ff; --on-brand: #070b14; --accent: #ffd166; --on-accent: #070b14;
```

**38. Carbon and Red**

```css
--bg: #0d0d0e; --surface: #171718; --ink: #f5f5f5; --muted: #9a9a9d; --line: #2a2a2c;
--brand: #ff453a; --on-brand: #0d0d0e; --accent: #ffd60a; --on-accent: #0d0d0e;
```

**39. Deep Forest**

```css
--bg: #0a100d; --surface: #121a15; --ink: #eef5f0; --muted: #8fa096; --line: #213027;
--brand: #4ade80; --on-brand: #0a100d; --accent: #fbbf24; --on-accent: #0a100d;
```

**40. Plum Velvet**

```css
--bg: #120a14; --surface: #1c111f; --ink: #f8eefa; --muted: #a895ad; --line: #33203a;
--brand: #e879f9; --on-brand: #120a14; --accent: #fbbf24; --on-accent: #120a14;
```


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
