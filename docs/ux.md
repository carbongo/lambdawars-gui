# UX

References: Half-Life 2's menu and Combine terminals for the look, Civilization VI for setting up a game. Flat dark panels, straight rectangles, one amber (`#e49812`), Chakra Petch, underlined tabs; units from the game in front of one-colour places.

## Everywhere

| | |
|---|---|
| Background | the game's two menu videos in one loop, dimmed behind everything but the main menu |
| Top bar, left | main menu, Play, Watch, Guide, Workshop, Settings; stays while screens slide; hidden on the main menu. While a game is being set up, Play (here and on the main menu) is "Your game" with its players, "Waiting for you" or the countdown. When everyone is ready and only the player holds the game up, it pulses to a distant strider's call and the game's radio voice calls ("Report, please"), again when the player goes to another screen or window; both go on in the background; on the game's own screen Start or Ready pulses instead, without the call while the player sees it |
| Top bar, right | chat (Enter; everyone, friends and, while a game is being set up, that game; Tab in the message field goes to the next one, keeping what is typed; in game setup it opens in the window on the screen), friends (pressing one opens Join or Invite, and View profile) and profile, quit (asks first) |
| Music | plays on every screen; the current track, which turns it off and on, stands only on the main menu |
| Messages | the smile icon beside Send opens the game's emojis; pointing at one shows the code that types it (`#gg`) |
| Keys | arrows move focus, Space or Enter selects, Esc closes what is open, then goes back |
| Screen shapes | no black bars: taller screens give panels more height and bigger characters; on wider ones the content and the top bar's items stay centred at their 16:9 width and only the backgrounds stretch |
| Motion | `prefers-reduced-motion` respected |

## Screens

| Screen | Route | Content |
|---|---|---|
| Main menu | `home` | Play first and biggest, then one list ending in Quit; bottom right: three latest news with "All news", and "Join us" with the Discord icon (only here), which opens Discord in the browser |
| Play | `play` | tabs Multiplayer, Co-op, Versus AI, Campaign, Training; each mode is a rectangle with a unit, its description shown when pointed at |
| Browse games | `browse` | search, mode filter, hide full; games with friends first. Beside the list: the map with seats, players and Join (Watch when full). Missing maps are fetched on join; games on a newer version say to update |
| Set up a game | `lobby/<kind>` | `host-<mode>`, `ai-<mode>`, `offline-<mode>`, `join-<id>`, `quick`, `friends`; `@<map>` after one with a mode picks the map. The host sets who can join; in a game with others, anyone can watch instead. Rules / Players tabs over chat and friends; beside them the map with start spots over Start or Ready. An added AI has a random faction, drawn for the match. A gap separates teams of two or more in the player list, which scrolls. A mode with many rules (Overrun) has its maps in one row and the rules in columns under them. Starting counts down 5 seconds (cancellable). A player's name opens Make host, View profile and Remove; the first and last ask first, and a new host is noted in the game chat. The game stays while the player looks around, and the match opens from any screen; only Leave ends it, and joining another game or quitting asks first. A host who leaves others behind picks who hosts next. A removed player is pointed to other games |
| Campaign | `mission/<id>` | mission list with added player missions, story, goals with progress, difficulty with a line each, Continue / Start over |
| Saved games | `saves` | shot, mission or map, difficulty, when |
| Guide | `factions` | Rebels and Combine side by side: pitch, three play-style traits; opens the unit guide |
| Unit guide | `units/<id>` | every unit; cost, bars with exact numbers, armour, where it is made, abilities, good against / watch out for, from the game files. Standard / Overrun switch: units missing in Overrun leave, what differs is amber. Pressing the picture plays one of the unit's lines, never the same twice in a row |
| Watch | `watch/<everyone or yours>/<id>` | recorded matches as fixtures (who vs whom); friends first, newest or most liked, search, mode filter, likes. Results stay hidden until Reveal. Beside the list: the map with start spots, players by team with faction. Sharing with everyone and like counts need a service the replay system (`lambdawars/replay-system`) does not have; it saves on the host's computer |
| Watching | `game/watch-<id>` | play and pause (Space), time, speed, free camera or a player's view, fog of war, Leave (Esc): the controls of the replay system |
| News | `events/<id>` | opened from the main menu's latest news; the game's Steam announcements; the list stays beside the article; its picture is shown whole over a blurred copy of itself |
| Workshop | `workshop/<list>` | Everything / Added / Yours, kind, search, sort; beside the list: overview, rating, size and Add / Play. Added maps appear in game setup, missions in the mission list |
| Share your map | `publish/<id>` | four steps (map, name and kind, pictures, who can see it) beside a live preview; updating asks what changed |
| Settings | `settings/<tab>` | Graphics, Sound, Voice chat, Mouse, Keys, Gameplay. The few options most players touch; "N more options" opens the rest, technical ones under their own names. Saved as you go; a tab can be reset, and the changes of this visit undone. The side pane explains the setting pointed at. Gameplay holds recording the games you host (on) and the team colours: you, allies and enemies each on or off (off keeps the colours picked in game setup), shown on three units. Keys is a picture of the keyboard coloured by action group: click a key, press the new one |
| Profile | `profile` or `profile/<name>` | "My profile" or "<name>'s profile"; card on the left: time played, games, wins, favourite faction, for others a Steam link; recent games open their results from that player's side; recorded ones have Watch. A player's name opens it in friends, game setup, Watch and results |
| Loading | `loading/<start>` | full screen: map with spots, players by team, tips, progress |
| In the game | `game/<start>` | a game shot; Esc opens the pause menu: Resume, Save and Load (solo only), Settings, Give up, Leave |
| Results | `results/<id>/<name>` (no name: you) | Line-up: your team (everyone when each played alone) as units, the MVP or winner larger in the middle. Players: zones, defended, defeated, requisition; Overrun has no zones or requisition. Units, Over time. No points: everyone gets one credit, a title when nobody did better, else the deed itself. MVP counts defending, zones, fighting and gathering the same |
