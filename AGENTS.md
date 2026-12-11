# Lambda Wars GUI

React rework of the Lambda Wars main menu: a modern, friendlier look and feel, less technical than the game's AngularJS menu (`lambdawars/ui/menu_next`). Prototype: data is mocked.

## Commands

| | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | typecheck + production build |
| `npm run lint` | oxlint |
| `node scripts/logo.mjs` | regenerate the logo shapes |

## Constraints

- Players never see technical terms (online/offline, lobby, server); PLAY leads to modes.
- Art comes from the game's own files (`src/assets`).
- Components small and reusable; no comments unless the code can't say it.

## Docs

- [docs/architecture.md](docs/architecture.md): folders, theming, data
- [docs/ux.md](docs/ux.md): screen intent and decisions
