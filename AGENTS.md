# Lambda Wars GUI

React rework of the Lambda Wars main menu: a modern, friendlier look and feel, less technical than the game's AngularJS menu (`lambdawars/ui/menu_next`). Prototype: data is mocked.

## Commands

| | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | typecheck + production build (relative base; pushes to `main` deploy to GitHub Pages) |
| `npm run lint` | oxlint |
| `node scripts/logo.mjs` | regenerate the logo, `mark.png` |
| `node scripts/shots.mjs route…` | headless screenshots at 4:3, 16:9, 16:10, 21:9, 32:9 (dev server running) |
| `node scripts/perf.mjs route…` | CPU use per screen |
| `python3 scripts/render/render.py <game folder> [name…]` | re-render unit and background pictures |

## Constraints

- Players never see technical terms (online/offline, lobby, server); PLAY leads to modes.
- Art comes from the game's own files (`src/assets`).
- Components small and reusable; no comments unless the code can't say it.
- Runs inside the game: keep it cheap (see Energy in architecture).

## Docs

- [README.md](README.md): for players: the live menu, how to leave feedback
- [docs/architecture.md](docs/architecture.md): folders, data, routing, stores, scripts
- [docs/ux.md](docs/ux.md): every screen's intent and content
- [docs/pictures.md](docs/pictures.md): how the unit and background pictures are rendered
