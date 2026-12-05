# Architecture

Vite + React 19 + TypeScript, CSS Modules, lucide-react icons, Fontsource fonts (Sora, Inter, Rajdhani).

| Path | Holds |
|---|---|
| `src/components/ui` | generic pieces: ArtCard (tile / tab / card), Panel, Button, KeyHint, Avatar, PersonRow, Tabs, SectionLabel, LiveDot |
| `src/components/layout` | TopNav, HintBar, KeyArt (crossfading parallax backdrop) |
| `src/features/<area>` | screens and their parts (`home`, `play`, `social`) |
| `src/data` | `types.ts`, `mock.ts`, `art.ts`: the seam where the game bridge replaces mocks |
| `src/hooks` | useHashRoute, useRotation, usePointerParallax, useHotkeys |
| `src/theme`, `src/styles/themes.css` | themes as CSS variables on `html[data-theme]` |
| `src/dev` | prototype-only tools (ThemeSwitcher) |

## Themes

Components read only CSS variables. `:root` in `themes.css` is the base Cinematic look; each variant is a `[data-theme]` block overriding it. Switch with keys 1–6, the bottom switcher or `?theme=`.

| Theme | Look | Motion |
|---|---|---|
| `cinematic` | glass, amber, Sora | none extra |
| `neon` | cyan / violet glow | god rays, neon pulse, light-sweep cuts |
| `blockbuster` | teal-orange grade, uppercase | anamorphic flares, letterbox, title shine, flash cuts |
| `ember` | warm, italic | rising embers, flicker, heat cuts |
| `noir` | monochrome, thin wide caps, red accent | film grain, light leaks |
| `holo` | Combine cyan HUD, Rajdhani | grid, scanline, glitch cuts |

Effects live in `components/layout/Fx` (layers toggled by `--fx-*` vars, cut on spotlight change via `--cut-anim`); keyframes in `styles/cuts.css`.
