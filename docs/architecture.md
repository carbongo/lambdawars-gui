# Architecture

Vite + React 19 + TypeScript, CSS Modules, lucide-react icons, Barlow (Fontsource, DIN-like).

| Path | Holds |
|---|---|
| `src/components/ui` | generic pieces: Logo (trace of the game's logo, layered SVG), ArtCard (tile / tab / card), Panel, Button, KeyHint, Avatar, PersonRow, Tabs, SectionLabel, LiveDot |
| `src/components/layout` | TopNav, HintBar, KeyArt (crossfading parallax backdrop), Fx (embers, heat flash on art change) |
| `src/features/<area>` | screens and their parts: `home`, `play`, `factions`, `social` |
| `src/data` | `types.ts`, `mock.ts`, `art.ts`, `music.ts`: the seam where the game bridge replaces mocks |
| `src/hooks` | useHashRoute (View Transitions), useMusic, useUiScale, useRotation, usePointerParallax, useHotkeys |
| `src/styles/tokens.css` | all design tokens (Ember look) and shared keyframes |
| `public/music` | the game's menu playlist (`sound/music` in `pak01_dir.vpk`), Opus 112k |

- Layout is designed at 1920×1080; `useUiScale` zooms the root up on larger screens, smaller screens reflow.
- Screen changes use `document.startViewTransition`; nav and hint bar keep their own transition names so only content fades.
- Music starts on the first click or key press (autoplay policy); volume lives in Settings.
