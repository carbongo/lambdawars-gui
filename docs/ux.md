# UX

Structure follows Overwatch (shell, home, PLAY, factions); Civilization VI is the reference for game setup and lobby screens. Type follows the Half-Life 2 menu (DIN-style, uppercase, modest).

## Shell

| Element | Role |
|---|---|
| Top nav, left | Home, Factions, Events, Workshop |
| PLAY tab (centre of nav) | the one entry to every mode (`#/play`); dark with orange lettering elsewhere, lit orange while in PLAY |
| Top nav, right | players now, friends (opens social drawer), profile, settings, exit game (asks first) |
| Hint bar | Enter: chat; current track (click turns music off and on); Discord count (opens Discord tab); Esc: back |
| Chat | lower-left box over any screen: channel-coloured lines, Tab switches Everyone / Friends, Enter sends, empty Enter or Esc closes |
| Social drawer | Friends / Discord tabs; Esc or scrim closes |

## Home (`#/home`)

Full-bleed spotlight: overline, title, one-line pitch, one CTA. Four tiles along the bottom pick the spotlight; it auto-advances with a progress bar, pausing on hover. Spotlights: choose your side, jump back in (continue the mission or host the last game again), latest Steam news, co-op.

## PLAY (`#/play`)

Category tabs: Multiplayer, Co-op, Versus AI, Campaign, Training. Each shows a grid of mode cards, no heading: featured first (tall), every card has art, an eyebrow (players, counts, progress), title and one-line explanation.

| Tab | Cards |
|---|---|
| Versus AI | sandbox, overrun, Swarm Keeper |
| Campaign | the three missions, saved games |
| Training | tutorial, unit guide, practice match |

## Factions (`#/factions`)

Rebels and Combine split diagonally over the key art with a glowing seam. Each side: tagline, name, pitch, three play-style traits, "Learn more" (unit guide on that faction).

Mouse first; keyboard: arrows move focus to the nearest control in that direction (inside an open dialog or picker if there is one), Space or Enter selects, Esc goes back. `prefers-reduced-motion` respected.

## Game (`#/lobby/<kind>`)

One screen for hosting, joining and practice (`host-<mode>`, `ai-<mode>`, `offline-<mode>`, `join-<id>`, `quick`, `friends`). Players by team on the left (colour, faction, ready; host adds AI, sets its difficulty and faction, or removes players), chat below; the map overview with start spots in the middle; mode, map, teams, essential rules, who can join and "More rules" on the right; Start game (host) or Ready; starting counts down 5 seconds over the map (cancellable), then shows loading. Removing a player asks first; a removed player gets a dialog pointing to other games.

## Browse games (`#/browse`)

Search, mode filter, hide full; games with friends first. Rows show map, mode, team setup, friends in it and seat colours; the side pane shows the map with seats, players and Join (Watch when full). Community maps you lack are fetched on join; games on a newer version say to update and can't be joined.

## Mission (`#/mission/<id>`)

Mission list (campaign, then added player missions), story, goals with progress, difficulty with a line each, Continue / Start over.

## Unit guide (`#/units`)

Faction toggle, portrait grid; detail with cost, stat meters, abilities, good against / watch out for. Data from the game files.

## Saved games (`#/saves`)

Save cards: shot, mission or map, difficulty, when.

## Loading, game, results

| Screen | Shows |
|---|---|
| Loading | map with spots, players by team, rotating tips, progress |
| Game (`#/game`) | a game shot; Esc opens the pause menu: Resume, Save, Load (solo only), Settings, Give up (online), Leave |
| Results (`#/results/<id>`) | summary first (winner, awards, players); Units and Over time tabs hold the charts |

## Profile (`#/profile`)

Light stats (time played, games, win rate ring, favourite faction), then match cards opening results.

## Events (`#/events/<id>`)

The game's Steam announcements: a hero and grid; opening one shows the reader with the list beside it.

## Workshop (`#/workshop/<list>`, `#/publish/<id>`)

Browse: Everything / Added / Yours, maps or missions, search, sort; the side pane shows the overview, rating, size and Add / Play it. Added maps appear in game setup under "Added from the Workshop", missions in the mission list. Publish is four steps (pick the map, name and kind, pictures and overview, who can see it) beside a live card preview; updating asks what changed.

## Settings (`#/settings/<tab>`)

Graphics, Sound, Voice, Mouse, Keyboard, Gameplay. Each tab shows the few options most players touch; "N more options" opens the rest (every option of the game) under its technical name (Anti-aliasing, V-Sync, Shader detail, …) with a plain hint, its choices naming the technology (MSAA, anisotropic, deferred). Screen sizes cover 4:3 to 32:9; picking one sets the screen shape. Blood: lots, a little or none. Keyboard is a picture of the keys coloured by action group, for commanding and playing a unit; click a key, press the new one.

## Looks (`#/looks/<route>/<arg>`)

The new look of every screen, on the routes above with the same content. `#/looks` shows them all; in one, arrow keys flip through them. Flat dark panels, straight rectangles, one amber (`#e49812`), Chakra Petch, underlined tabs. No black bars: taller screens give panels more height and bigger characters; on wider ones the content and the top bar's items stay centred at their 16:9 width and only the backgrounds stretch.

| Screen | How it differs |
|---|---|
| All | the game's two menu videos in one loop, dimmed behind everything but the main menu. Top bar (stays while screens slide): sections, global chat (Enter; everyone or friends), friends, quit. Bottom right: current track, click turns music off and on. Esc closes what is open, then goes back |
| Main menu | Play first and biggest, Continue, then one list ending in Quit; bottom right: three latest news and "Join us" with the Discord icon (only here), which opens Discord in the browser |
| Play | category tabs; each mode is a unit in front of a place from the game in one colour, its description shown when pointed at |
| Browse, saves, workshop, profile, results | list on the left, what is picked on the right with the one amber action under it |
| Lobby | Rules / Players tabs over game chat and friends; beside them the map with start spots over Start |
| Campaign, factions, units | the unit large, in front of its place |
| News | the list stays beside the article; its picture is shown whole over a blurred copy of itself |
| Settings | the side pane explains the setting pointed at |
| Loading, in the game | full screen, no top bar; the pause menu mirrors the main menu, its settings, save and load open in place |
