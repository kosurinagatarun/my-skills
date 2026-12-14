# Using the kit in the VelBEE stack

VelBEE web is Next.js with Tailwind CSS on shared design tokens. Mobile is Flutter. The kit files are plain HTML and CSS so they can be read anywhere; this page says how to carry them into each stack without changing the look.

## Next.js with Tailwind

1. Put `tokens.css` in the shared design-system package and import it once in the root layout. Keep the token names.
2. Load Velbee Neo with `next/font/local` from `assets/fonts/VelbeeNeo-Variable.woff2` (weight `100 900`). Point `--font-display` and `--font-body` at it.
3. Map tokens into the Tailwind theme so classes read from the same variables. Never write hex values in the config.

```css
/* app/globals.css, Tailwind v4 */
@import "tailwindcss";
@import "./tokens.css";

@theme inline {
  --color-paper: var(--color-paper);
  --color-surface: var(--color-surface);
  --color-ink: var(--color-ink);
  --color-muted: var(--color-muted);
  --color-edge: var(--color-edge);
  --color-night: var(--color-night);
  --color-brand: var(--color-brand-700);
  --color-brand-deep: var(--color-brand-800);
  --color-brand-soft: var(--color-brand-100);
  --color-lime: var(--color-lime-500);
  --color-lime-soft: var(--color-lime-200);
  --color-lime-ink: var(--color-lime-ink);
  --font-display: var(--font-display);
  --font-sans: var(--font-body);
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-xl: 20px;
}
```

4. Build each kit part once as a React component in the design-system package (Button, IconButton, Field, Input, Select, Tag, Avatar, Card, KpiCard, DataTable, Modal, Drawer, Menu, Toast, Alert, EmptyState, AppShell, Rail). Give variants the kit's names: `variant="primary" | "outline" | "ghost" | "lime" | "danger"`, `tone="blue" | "teal" | "amber" | "violet" | "orange" | "green" | "red" | "grey"`.
5. Screens import those components. A screen file should contain no colour, radius or font values.
6. Use `@tabler/icons-react` with `stroke={1.75}` and `size={18}` (22 in the rail).
7. For modals, menus, dropdowns and date pickers use a headless library (Radix, React Aria) styled to match the kit. Never ship the browser's own select menu or date picker. Keep Escape, click outside and focus return.
8. Map one stage to one tone in a single file, and use it everywhere:

```ts
export const stageTone = {
  new: "blue", contacted: "teal", visit_booked: "amber", visit_done: "violet",
  negotiation: "orange", booked: "green", lost: "grey",
} as const;
```

## Flutter (later: the mobile app is not being built yet)

1. Create one `VelbeeColors` class from `references/tokens.md` (hex values). Do not type colours anywhere else.
2. Fonts: bundle the Velbee Neo TTF files from `D:/cimu-2026/velbee/font/velbee-neo/fonts/ttf/`. Titles and numbers use w600 or w700; body uses w400 and w500.
3. Theme: `scaffoldBackgroundColor` paper, cards surface with radius 12 on phones (20 for sheets), `FilledButton` burgundy at 44 high with radius 12, `OutlinedButton` with the edge colour.
4. Navigation is a bottom bar with five items and a round burgundy add button in the middle, as on the kit's phone screen.
5. Modals are bottom sheets with a drag handle, the primary button full width, Cancel below it.
6. Status chips use the same soft fill and text colour pairs as the web tags, with the same words.
7. Tap targets are at least 44 by 44.

## Emails and PDFs

Use the hex values from `references/tokens.md`. Burgundy for the header band and the one button, lime only for a single highlight, Velbee Neo or a system sans for text, and the wordmark from the Brand page.
