# Brand Kit: Starwoven

Part of the Glass Finch family. The house brand lives in the [King Maki Lisk hub](https://github.com/makijurowski/KingMakiLisk/blob/main/BRAND-KIT.md). This file is the skin for Starwoven, which has its own world: cosmic minimalism, deep void, calm.

## Mood

Underglow meets Co-Star, with a hint of Borges. A premium, quiet, slightly uncanny thing that takes itself seriously while knowing it is strange. Deep void backgrounds, atmospheric silver and lavender, gold held back for the one action that matters.

## Colour

From `src/app/globals.css`, the canonical source.

| Token            | Hex       | Role                                                                              |
| ---------------- | --------- | --------------------------------------------------------------------------------- |
| `--void`         | `#030308` | deepest background                                                                |
| `--cosmic-black` | `#070711` | primary background                                                                |
| `--cosmic-deep`  | `#0c0c1a` | card backgrounds                                                                  |
| `--cream`        | `#e8e4dc` | primary text                                                                      |
| `--cream-soft`   | `#d4d0c8` | secondary text                                                                    |
| `--cream-muted`  | `#9a9488` | tertiary text                                                                     |
| `--gold`         | `#c8a84e` | primary action buttons and the typing cursor, nothing else                        |
| `--silver`       | `#b8b4c8` | links, focus rings, progress bars, badges, selected states                        |
| `--lavender`     | `#8b7fa8` | oracle and atmosphere: the channeling loader, constellation lines, category icons |

The colour discipline is the whole aesthetic. **Gold is reserved.** It is primary actions and the message-typing cursor, and nothing else. Silver is the everyday interactive accent. Lavender is for the oracle and the atmosphere. Break this and the page stops feeling expensive.

## Type

- **Cormorant Garamond** (400/500/600): headlines. A high-contrast literary serif. This is the character of the page.
- **DM Sans**: body. Clean geometric sans.

Loaded from a stylesheet link in `layout.tsx`, exposed as `--font-heading` and `--font-body`. Do not reach for `next/font`; its build-time fetch is exactly what used to break the production build.

## Motion

Slow and ambient. `float` (8s drift), `breathe` (6s pulse), `twinkle` (3s star variance), `pulse-glow` (4s gold shadow). The starfield thins on mobile. Nothing is fast, nothing is loud. Respect `prefers-reduced-motion`.

## The hard rules

- **No emojis. Ever.** Not in UI, not in copy, not in code comments.
- **No exclamation points.** Calm, centred energy.
- **No New Age cliche.** If it sounds like a yoga studio, rewrite it. Banned words are in [STYLE-GUIDE.md](STYLE-GUIDE.md).
- Gold stays reserved. Silver and lavender do the everyday work.
