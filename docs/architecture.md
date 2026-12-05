# Architecture

Vite + React 19 + TypeScript, CSS Modules, lucide-react icons, Fontsource fonts.

| Path | Holds |
|---|---|
| `src/components/ui` | generic pieces: Panel, Button, Avatar, PersonRow, Tabs, SectionLabel, LiveDot |
| `src/components/layout` | KeyArt (rotating parallax backdrop), TopBar |
| `src/features/<area>` | screen-specific components (`home`, `social`) |
| `src/data` | `types.ts` and `mock.ts`, the seam where the game bridge replaces mocks |
| `src/hooks` | useRotation, usePointerParallax, useHotkeys |
| `src/theme`, `src/styles/themes.css` | themes as CSS variables on `html[data-theme]` |
| `src/dev` | prototype-only tools (ThemeSwitcher) |

## Themes

Components read only CSS variables; a theme is one block in `themes.css`: `industrial` (HL2), `ornamental` (Civ), `cinematic` (Overwatch). Switch with keys 1–3, the bottom switcher or `?theme=`.
