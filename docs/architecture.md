# Architecture

Vite + React 19 + TypeScript, CSS Modules, lucide-react icons, Barlow (Fontsource, DIN-like).

| Path | Holds |
|---|---|
| `src/components/ui` | generic pieces: Logo (shapes from `scripts/logo.mjs`), ArtCard, Panel, Button, Dialog, Picker (popover), Segmented, Toggle, Slider, Toasts (`toast()` in `toast.ts`), Avatar, PersonRow, Tabs, KeyHint |
| `src/components/layout` | TopNav, HintBar, KeyArt (crossfading backdrop), Fx (embers, heat flash) |
| `src/features/<area>` | one folder per screen: home, play, factions, social, lobby, browse, campaign (missions), units, saves, match (loading, game with pause menu), results, profile, events, workshop (browse, publish), settings, looks (main menu drafts to choose from) |
| `src/data` | mocks and the seam the game bridge replaces: `game.ts` (modes, rules, factions, maps with start spots, community maps), `lobbies.ts`, `missions.ts`, `units.ts`, `tips.ts`, `matches.ts`, `saves.ts`, `session.ts` (what is being loaded or played), `workshop.ts`, `events.json`, `art.ts`, `music.ts` |
| `src/hooks` | useHashRoute, useMusic, useUiSounds, useUiScale, useHotkeys, useArrowNavigation, useIdle, usePageActive |
| `src/styles/tokens.css` | design tokens (Ember look) and shared keyframes |
| `public/music`, `public/sfx` | the game's menu playlist and menu sounds |

## Routing

`#/<route>/<arg>`; the arg is the rest of the path (`lobby/host-annihilation@hlw_village`). Back follows app history, else the route's parent (lobby, browse, mission, units, saves → play; publish → workshop; results → profile). Loading, game and looks hide the nav and hint bar.

## Stores

`useSyncExternalStore` modules: settings (`localStorage` `lw-settings`), toasts, workshop (added items, uploads).

## Scripts

| | |
|---|---|
| `node scripts/shots.mjs [--sizes 4x3,16x9,16x10,21x9,32x9] [--frames N] [--eval js] route…` | headless screenshots (Chrome) of the dev server into `.shots/` |
| `node scripts/perf.mjs [--url] route…` | whole-browser CPU per route, idle and with the pointer moving |
| `node scripts/steam-events.mjs` | snapshots the game's Steam announcements into `events.json` (the store endpoint blocks browsers) |
| `blender -b --factory-startup -P scripts/looks/render.py -- <assets> <out> <draft\|final> scene…` | renders the looks' scenes into `src/assets/looks`; `<assets>` holds Poly Haven (CC0) models, materials and HDRIs, one folder each |
| `python3 scripts/units.py <folder with pak01_dir.vpk>` | builds `units.ts` and portraits from the game files (needs `vpk`, `srctools`, `Pillow`) |

- Layout is designed at 1920×1080; `useUiScale` zooms up on larger screens, smaller screens reflow.
- Screen changes use View Transitions; nav and hint bar keep their own transition names.
- Music and UI sounds start on the first input (autoplay policy); volumes come from settings. Music fades out during loading and play, and whenever the window is hidden or unfocused (`usePageActive`).

## Energy

- Unfocused window, or a minute without input: `data-idle` on the root pauses every animation (`useIdle`).
- Screens other than Home load on demand (`lib/screen.tsx`) and are preloaded when the browser is idle.
- Key art is graded (and blurred, at low resolution) once into a bitmap by `lib/gradeArt.ts`; no live CSS filters on full-screen layers.
- No `backdrop-filter` on screen panels; no infinite animations of paint properties (shadows, filters); idle screens run no animations except Home's embers.
- The pointer moves nothing: no parallax, no hover lift, zoom, glare or sound; hover only changes colours and borders, or links related things (a lobby player and their map spot).
- Screen view transitions run only between routes, not on arg changes.
