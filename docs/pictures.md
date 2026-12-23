# Pictures

Units are the game's own models, posed with the game's animations and lit in Blender; behind them are the game's pictures in one colour.

```
python3 scripts/render/render.py "<Lambda Wars folder>" [name…] [--only units|modes|places] [--out folder]
```

Needs `numpy`, `Pillow`, Blender 5 (`BLENDER=path` if not found) and `ffmpeg` (the sandbox place only). No name: everything, under two minutes. Without `--out` it replaces the files in `src/assets`. Full-size renders stay in `.render/` (gitignored).

| `--only` | Writes | Shows |
|---|---|---|
| `units` | `figures/<unit>.webp` | whole unit: factions, unit guide, profile, results |
| `modes` | `modes/<mode>-unit.webp` | unit on a Play rectangle, missions, loading, settings |
| `places` | `modes/<place>-scene.webp` | the background in one colour |

| File in `scripts/render` | |
|---|---|
| `pictures.py` | the table to edit: model, animation, weapon, angle, crop, colour |
| `render.py` | runs everything, trims, dyes the places |
| `blender.py` | lights (warm key, orange rim, cold side), camera, materials |
| `model.py`, `game.py` | read models, animations and textures from the game's `.vpk` files |

- New picture: add a line to `pictures.py`, run with its name.
- Animation names start with `@` and may live in an included model; a wrong name stops the run.
- Eyes: the game draws irises in a shader, so `model.py` projects them; without that people look blind.
