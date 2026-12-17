# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running

No build step, package manager, linter or test suite. It's vanilla ES modules plus Three.js (0.164, from unpkg via the import map in `index.html`). Serve the folder statically:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

Opening `index.html` from `file://` won't work because browsers block modules there. The site deploys to GitHub Pages straight from `main`.

The only way to test is to load the page. These query params get you to a specific state quickly:

| Param | Effect |
|---|---|
| `season=spring\|summer\|fall\|winter`, `weather=auto\|clear\|rain` | override the saved season/weather |
| `hour=18.5`, `day=0..6` (0 = Monday), `speed=5` | start time, weekday, sim speed. With no `speed` the page starts in real time at the local clock; `speed=1` etc. start at 6:30 am |
| `do=<SPOTS key>` | send the first person straight to that activity |
| `movie`, `together`, `clean` | force movie night, cooking together, cleaning day |
| `zoom=`, `x=`, `z=` | starting camera view |
| `ktile=checker\|encaustic\|terracotta\|herringbone\|hex`, `carpet=denim\|sage\|ochre\|greige`, `az=0..3` | sample kitchen floor / bedroom carpet palette, rotate the starting camera a quarter turn per step |
| `debug` | exposes `window.cozy = { renderer, scene }` and logs the static-merge count |

Startup errors show up on screen through `showError` in `index.html`, which helps on phones.

## Architecture

`src/main.js` runs the frame loop. Each module builds its own part of the scene when it's imported (as a side effect) and exports an update/animate function that `main.js` calls every frame. Shared state lives in exported `let` bindings, such as `hour`/`simT` in `clock.js` and `season`/`raining` in `season.js`. Other modules read these through live imports and change them only through the owning module's setters.

- **Time** (`clock.js`): 1 in-game minute is 1 real second at 1×. `advanceClock` returns sim seconds (`sdt`), and simulation code uses that rather than the real `dt`. Activity durations and `timer`s are in in-game minutes, which means sim seconds. `onNewDay` fires at midnight.
- **Season/weather** (`season.js`): subscribe with `onSeason(fn)` / `onWeather(fn)`. The callback runs once right away and again on every change, and this is how decor, outfits, labels and music swap. Use the `SPRING`/`SUMMER`/... and `AUTO`/`CLEAR`/`RAIN` constants rather than bare strings. Choices persist in localStorage (`cozy-season`, `cozy-weather`, plus `cozy-names` for character names).
- **Activities** (`activities.js`): `SPOTS` is the catalogue of person activities. Each entry has a position, heading `h`, `pose` (stand/sit/lie/floor), `anim` (handled in `sim.js`/`characters.js`), icon and label. It can also have `via` waypoints, `share` (spots that physically overlap, so they can't both be taken) and `loop` (walking circuits). `CAT_SPOTS`, `TOGETHER` (pairs of spots for joint activities) and `LAP` heights are defined there too. Labels and icons are changed at runtime by meals, movie night, season and the hour.
- **Simulation** (`sim.js`): `people` and `cats` are plain objects with a `rig` (the Three.js model from `characters.js`) and a `mode` of idle, walk or act. The `taken` map reserves spots. Household routines (meals, movie night, bedtime, rain) interrupt activities with `cut()`, but only after `MIN_ACT` minutes. Player commands from `ui.js` go through `command()`, and `p.cmd` locks a person into a chosen activity. `DISLIKES`/`FAVS` and the daily `mood` drive autonomous choices.
- **Dogs** (`dogs.js`): Moose (pitbull) and Waffles (shih tzu), built by `makeDog` in `characters.js`. They have their own small state machine (nap on beds and by the fire, eat at the kitchen bowls, follow Izzy or Nik around, sniff and play in the garden) and their own `DOG_SPOTS`, kept apart from the cats' code in `sim.js`. `DOG_ICON`/`DOG_LABEL` live in `activities.js`; names are renameable in the Household panel and saved with the others.
- **Navigation** (`nav.js` + `layout.js`): the house is one 15×15 m square (`HOUSE`, x -8..7, z -10.7..4.3) with the glass house (`CONS`) as an extension on the east. Rooms by row: north row `C` cat+dog room, `B` bedroom 2, closet/ensuite (`W`/`X`, off the primary), `G` primary bedroom (north-east); middle row `L` living room (the bathroom `T` is its south-west corner, `U` pantry/laundry is beside it); south row `E` bedroom 3, `S` study + `M` gym (stacked), `K` kitchen (south-east). `P` is the glass house (door to the kitchen and its own garden door), `Y` the yard, `N` the tennis court. Every bedroom and the cat room open only into the living room. `buildPath` routes room to room through the `DOORS` table (`ADJ` says which rooms touch) and detours round the house corners between outdoor points (`around()`). Moving a wall means updating `layout.js`, `nav.js` and the wall lists in `house.js`. Spots in `activities.js`/`dogs.js` are world coordinates and must move with their furniture.
- **World** (`house.js`, `wing.js`, `conservatory.js`, `yard.js`, `plants.js`, `characters.js`): `wing.js` furnishes the cat room, closet/ensuite, bathroom, pantry and gym, `guest.js` the primary bedroom (and copies bedroom 2 into bedroom 3), `living.js` the dining area and extra living-room furniture (the original living cluster is carried west with `relocate()` in `house.js`), `conservatory.js` builds the plant room, and their walls and windows are in `house.js`. geometry is built with the terse helpers in `helpers.js` (`B` box, `C` cylinder, `Sph`, `soft` rounded box, `group`, `M`/`fabric`/`smooth` materials, `canvasTex`). `animateHouse` gets a context object from `main.js` describing which spots are in use (TV, stove, oven glow and so on).
- **Daycycle/lighting** (`daycycle.js`): sun, sky and lamp levels from the hour and season. Wall cutaway follows camera azimuth (`scene.js` `camAz`).
- **Decor palettes** (`theme.js`): recolours materials and painted textures before `freeze.js` merges them. Boho is the default; `?palette=original|japandi|moody` switches it. Hand-painted overrides (studio rug, kitchen tiles) live in the palette's `draw`.
- **Audio** (`audio.js`): all music and ambient sound is generated with the Web Audio API. There are no audio files.

### Static-mesh freezing (important when adding objects)

`freeze.js` runs once at startup and merges every mesh that never moves into one mesh per material, which keeps phones fast. Anything you add to the scene gets merged and can no longer be moved, hidden or recoloured, unless you register it with the `FREEZE` helpers in `helpers.js`:

- `animated(mesh)`: meshes that move, blink or toggle visibility
- `keepGroup(group)`: a group whose transform or visibility changes. Its contents are merged inside it, not across it (seasonal `decor` groups are an example).
- `excludeTree(obj)`: leave the whole subtree alone (characters, fire)
- `mutableMat(mat)`: materials whose colour or emissive changes at runtime

Meshes that are invisible at freeze time are skipped. Lights, sprites and InstancedMeshes are never merged.

### Phones

`scene.js` exports `phone` (coarse pointer and small screen). Phone mode turns off antialiasing, uses a low-power renderer and hides extra point lights (`lights.slice(3)`). Keep per-pixel cost (lights, transparency) in mind.

## Conventions

- Code is deliberately dense: one-liners, short helper names, and comments that explain *why* at the end of the line. Match the existing style.
- `style-previews/` is gitignored scratch work and not part of the app.

## Recent additions

- **Clock vs motion** (`clock.js`): `advanceClock` returns `sdt`, in-game minutes (timers, durations, activity lengths). `mdt`/`mT` are the pace things *move* at, never slower than 1x, so in real-time mode (`?speed=real`, the default and first step of the speed button; 1 game minute per real minute) people still walk at a natural pace. Sim code takes the game delta for timers (`gdt`) and uses `mdt` for movement and animation.
- **Daily routines** (`sim.js`, `planDaily`): each person gets once-a-day tasks with time windows (morning workout; Oj also jogs before or after the gym; Suj plays tennis every dry day and Oj joins on some days; pet time; a craft). `dailyDue` picks the first due task before the random mood choices. `robot.js` is the robot vacuum/mop: docks by the living room's south wall and tours the open floor once a day from 11:00.

- `carpets.js`: shared bedroom/primary carpet and rug palettes (`SETS`). The gym (`M`, x -4..2, z 2.9..4.3) is south of the study and built at the end of `wing.js`. The tennis court (`N`, `court.js`, `COURT` in `layout.js`) sits in the garden's north-east corner and is reached through the `Y-N` door in `nav.js`; use `outdoors(room)` for 'is outside' checks (`Y` or `N`). The patio and outside seating are in the north-west corner; the front door is in the west wall and the yard fence has a gate opposite it.

## History

This repo is a squashed, detached copy of the earlier private `cozy-house-ol` (originally a fork of `isha-talegaonkar/cozy-house`). History starts at the initial commit; earlier work lives in that repo.

- **Obstacle avoidance** (`navgrid.js`): after `freeze.js`, `main.js` rasterises the scene's geometry between knee and head height into a 10 cm grid (`buildGrid`, rebuilt when the season swaps decor; door passages from `DOORS` are kept open). `buildPath` in `nav.js` still picks the doors, then `routeLeg` bends each leg round furniture and walls with A*. Start/goal cells inside furniture (seats, counters) are relaxed to the nearest open cell. `standNear` finds a standing spot beside something solid.
- **Clothes** (`wardrobe.js`, `sim.js` `wearFor`/`goTo`): `p.wear` is `pj`, `day` or `workout`. `goTo` detours through the `closet`/`closet2` spots whenever the outfit has to change, then carries on to the real target (`p.after`). `WORKOUT` (activities.js) lists the exercise spots. The morning gym/run block starts straight after coffee, so there is one change into workout clothes and one back to day clothes afterwards.
- **Daily extras** (`planDaily`): afternoon nap around 2 pm (Oj ~30% of days, Suj 5%), and every third day (`dayIdx % 3 === 0`, or `?water`) the watering round: `watering.js` finds every tagged plant (`plant()` sets `userData.plantKind`) before freezing; Oj waters the house, Suj the plant room, one stop per cluster (`water_izzy`/`water_nik` spots are re-aimed per stop in `prepRound`).
- **Season/weather**: the season starts from the calendar month (Dec-Feb winter, Mar-May spring, Jun-Sep summer, else fall; `?season=` overrides, nothing is saved). The clock always starts at 6:30 am; real time is only used after choosing the real-time speed, where `walkPace()` speeds up walking. A wet spell is rain, or snow in winter.
- **Walking vs the clock** (`clock.js`): walking is real walking, 2.5 mph (`WALK_MS`), sped up by the clock's own factor, so a 45 m walk costs ~40 game seconds at any speed (67 m per real second at 1x, 134 at 2x, ... and plain 1.12 m/s in real time). Movement runs at `mdt`; `walkPace()` is the ratio to the .75 m/s the walkers' own speeds are written for. Strolls and jogs are activities with set lengths and keep their own pace (`strollPace()`). Walking used to be .75 m per game minute, which made a walk across the house cost an hour and the routine drift (lunch at 4 pm). Meal calls (`redirect`) also stop walkers heading elsewhere.

- **Real-time timetable** (`sim.js`, `SLOTS`/`dropIn`): on a real-time load or when switching into real time, each person drops into the slot for the current hour (first task only; slots with under 30 min left are skipped). Lunch is at the table or on the sofa (`eattv1/2`), picked at random. Clothes changes take at most 2 real minutes in real time.
