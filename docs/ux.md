# UX

Structure follows Overwatch (shell, home, PLAY, factions); Civilization VI is the reference for game setup and lobby screens. Type follows the Half-Life 2 menu (DIN-style, uppercase, modest).

## Shell

| Element | Role |
|---|---|
| Top nav, left | Home, Factions, Events, Workshop |
| PLAY tab (centre of nav) | the one entry to every mode (`#/play`); dark with orange lettering elsewhere, lit orange while in PLAY |
| Top nav, right | players now, friends (opens social drawer), notifications, profile, settings, exit game |
| Hint bar | Enter: chat; current track; Discord count (opens Discord tab); Esc: back |
| Social drawer | Friends / Chat / Discord tabs; Esc or scrim closes |

## Home (`#/home`)

Full-bleed spotlight: overline, title, one-line pitch, one CTA. Four tiles along the bottom pick the spotlight; it auto-advances with a progress bar, pausing on hover. Spotlights: welcome (Rebels vs Combine), continue last game, event, co-op.

## PLAY (`#/play`)

Category tabs: Multiplayer, Co-op, Versus AI, Campaign, Training. Each shows a grid of mode cards, no heading: featured first (tall), every card has art, an eyebrow (players, counts, progress), title and one-line explanation.

## Factions (`#/factions`)

Rebels and Combine split diagonally over the key art with a glowing seam; hovering a side widens it. Each side: tagline, name, pitch, three play-style traits, "Play as …".

Mouse first; keyboard: Tab, Enter, Esc. `prefers-reduced-motion` respected.

## Game (`#/lobby/<kind>`)

One screen for hosting, joining and practice (`host-<mode>`, `ai-<mode>`, `offline-<mode>`, `join-<id>`, `quick`, `friends`). Players by team on the left (colour, faction, ready; host adds AI or removes players), chat below; the map overview with start spots in the middle; mode, map, teams, essential rules, who can join and "More rules" on the right; Start game (host) or Ready; starting counts down 5 seconds over the map (cancellable), then shows loading.

## Browse games (`#/browse`)

Search, mode filter, hide full; games with friends first. Rows show map, mode, team setup, friends in it and seat colours; the side pane shows the map with seats, players and Join.
