# Architecture

Vite + React 19 + TypeScript, CSS Modules, lucide-react icons, Chakra Petch and, for the Cyrillic it lacks, Tektur (Fontsource).

| Path | Holds |
|---|---|
| `src/features/menu` | the menu: `Shell` (what stays while screens change), `Frame` (fits the window), `screens.ts` (every route), `screens/` and the pieces they share (`kit`, `controls`, `panes`, Tabs, Cards, Talk, …) |
| other `src/features/<area>` | logic without looks: lobby (reducer, `current.ts` the game being set up, `useRunning` its timers, status), settings (options, keys, store), workshop (store), play (modes), factions, events |
| `src/components/ui` | Avatar, FactionEmblem, DiscordIcon, `toast()` |
| `src/assets/figures`, `src/assets/modes` | units cut out and places in one colour ([pictures](pictures.md)) |
| `src/data` | mocks and the seam the game bridge replaces: `game.ts` (modes, rules, factions, maps with start spots, community maps), `lobbies.ts`, `missions.ts`, `units.ts` (generated), `unitStats.ts` (bars, Overrun), `tips.ts`, `matches.ts`, `awards.ts` (credits, MVP), `saves.ts`, `recordings.ts` (matches to watch), `profiles.ts`, `mock.ts` (you, friends, chat), `session.ts` (what is being loaded or played), `workshop.ts`, `emojis.ts` (the game's emojis and their codes), `events.json`, `art.ts`, `music.ts` |
| `src/hooks` | useMusic, useUiSounds, useArrowNavigation, useIdle, usePageActive |
| `public/music`, `public/sfx` | the game's menu playlist, menu sounds and unit lines (`sfx/units`, loaded when played) |

## Routing

`#/<route>/<arg>`; the arg is the rest of the path (`lobby/host-annihilation@hlw_village`). `screens.ts` lists the routes, their parent and top bar section; an unknown one shows the main menu. `open.ts` moves between them; Back follows history past finished games, else the parent. `useGameQuestions` holds back a visit to another game until the player has answered.

## Screen shapes

`Frame` scales a stage of at least 1920×1080 to the window and gives it `--w` (content width, the same on every screen), `--x` (side margin) and `--taller` (extra height, as a share of 1080). Screens are laid out with these and `--main`, `--side`, `--tall`, `--foot` (margin under the panels) (`kit.module.css`).

## Stores

`useSyncExternalStore` modules: settings (`localStorage` `lw-settings`), toasts, the game being set up, workshop (added items, uploads).

## Scripts

| | |
|---|---|
| `node scripts/shots.mjs [--sizes 4x3,16x9,16x10,21x9,32x9] [--frames N] [--eval js] route…` | headless screenshots (Chrome) of the dev server into `.shots/` |
| `node scripts/perf.mjs [--url] route…` | whole-browser CPU per route, idle and with the pointer moving |
| `node scripts/steam-events.mjs` | snapshots the game's Steam announcements into `events.json` (the store endpoint blocks browsers) |
| `python3 scripts/units.py <Lambda Wars folder>` | builds `units.ts`, portraits and unit lines from the game files (needs `Pillow`, `ffmpeg`) |

## Sound

Music and UI sounds start on the first input (autoplay policy); volumes come from settings. Music fades out during loading and play, and whenever the window is hidden or unfocused (`usePageActive`).

## Energy

- Animations end on their own; only the ready `Pulse` loops, also while the window is unfocused. `data-idle` (`useIdle`: unfocused, or a minute without input) pauses nothing on the menu's screens.
- No `backdrop-filter`; no infinite animations of paint properties (shadows, filters).
- The background video (`src/assets/video/menu.webm`, from the game's `media/BGFX_01.bik` and `BGFX_02.bik`) pauses while the window is unfocused and during loading and play, and never plays with reduced motion.
- The pointer changes colours and borders, links related things (a player and their map spot), and slowly moves the picture it is on; no parallax.
- Rectangles whose picture moves are clipped with a `mask`: `overflow` leaves a 1px seam.
