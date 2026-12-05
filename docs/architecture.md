# Architecture

Vite + React 19 + TypeScript, CSS Modules, lucide-react icons, Barlow (Fontsource, DIN-like).

| Path | Holds |
|---|---|
| `src/components/ui` | generic pieces: Logo (flat-shaded SVG from `scripts/logo.mjs`, which builds `logoShapes.ts` from the traced outline), ArtCard (tile / tab / card), Panel, Button, KeyHint, Avatar, PersonRow, Tabs, SectionLabel, LiveDot |
| `src/components/layout` | TopNav, HintBar, KeyArt (crossfading parallax backdrop), Fx (embers, heat flash on art change) |
| `src/features/<area>` | screens and their parts: `home`, `play`, `factions`, `social` |
| `src/data/game.ts`, `lobbies.ts` | modes, rules, factions, colours, maps (overviews and start spots from the game files); mock open games |
| `src/data` | `types.ts`, `mock.ts`, `art.ts`, `music.ts`: the seam where the game bridge replaces mocks |
| `src/hooks` | useHashRoute (View Transitions), useMusic, useUiSounds, useUiScale, usePointerParallax, useHotkeys |
| `src/styles/tokens.css` | all design tokens (Ember look) and shared keyframes |
| `public/music` | the game's menu playlist (`sound/music` in `pak01_dir.vpk`), Opus 112k |
| `public/sfx` | hover and click, trimmed from the game's `sound/ui/menu_focus` and `buttonclick` |

- Layout is designed at 1920×1080; `useUiScale` zooms the root up on larger screens, smaller screens reflow.
- Screen changes use `document.startViewTransition`; nav and hint bar keep their own transition names so only content fades.
- Music and UI sounds start on the first click or key press (autoplay policy); volume lives in Settings.
- UI sounds are delegated: hovering or clicking any button or link plays them.
- The home spotlight advances when its progress-bar animation ends; hover pauses it.
