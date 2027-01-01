# Wyrdów — Development Guide

## The one rule

**Never edit `index.html` directly.** It is generated. Edit `src/*.js`, then:

```bash
python3 build.py
```

The build concatenates the modules (alphabetical order — the numeric prefixes ARE
the load order), injects them into `build/template.html`, syntax-checks the result
through JavaScriptCore (no node needed), and writes `index.html`. All code is in
that one file; pictures, music and sounds are in `assets/`.

`python3 build.py --check` verifies `index.html` matches `src/` without writing —
run it if you suspect drift.

## Module map

| Module | Contents |
|---|---|
| `00-data.js` | Palette, map/world data, TOWNS registry, quest state, `gameState`, save v1→v2 system, journal + customs entries, item names, dialogue trees, attention |
| `01-audio.js` | `ambientAudio` (procedural), `MusicTrack` + `MusicManager` (duck stack, what is kept in memory), `SfxManager` (18 effects) |
| `02-game-core.js` | `class GameScene` — constructor/init/preload/create/update only |
| `03-game-dialogue.js` | Dialogue UI + flow, choices, typewriter, woodcut portraits, NPC dialogue dispatchers |
| `04-game-journal-ui.js` | Memory journal, pause menu + settings, stance HUD, tutorial card |
| `05-game-interiors.js` | Interior build/update path, door + travel transitions |
| `06-game-quest.js` | Markers, visions, Południca, Brel sequence, title card, notifications |
| `07-game-systems.js` | Rituals, observation, night roads, Regency tells, movement, footsteps, interaction, thread guidance, knot HUD |
| `08-game-npcs.js` | All NPC creation/draw/update, villagers, creatures, player sprite |
| `09-game-world.js` | Ground/houses/props rendering, tiles, camera, clock, weather, view veil, UI camera |
| `10-game-misc.js` | Small helpers awaiting a better home |
| `11-game-townnpcs.js` | Residents of Miedźno, the evening knocking |
| `12-game-routines.js` | Everyone's day: places, work, walking, going in at night |
| `13-painted-world.js` | The painted towns and figures: pictures, light, smoke, shadows |
| `14-miedzno-folk.js`, `15-miedzno-scenes.js` | Miedźno's people and its big moments (the eye, the departure) |
| `16-wyrdow-painted.js` | Wyrdów in the painted world |
| `17-visions.js` | The five visions, and which drawing belongs to which journal entry |
| `20/21/22-scene-*.js` | OpeningScene, TravelScene, MainMenuScene |
| `23-opening-pictures.js` | Pictures and movement of the title and the opening |
| `24-background-loading.js` | What is loaded while the title is already on screen |
| `30-boot.js` | Phaser config + game instantiation |

GameScene's non-core methods live as `Object.assign(GameScene.prototype, {...})`
extensions — add new methods to the domain file they belong to (or a new
`NN-game-<domain>.js`; any number between 02 and 20 loads in the right window).

## Loading

The title loads only its own pictures. Everything else follows in the background:
all other pictures, the village tune, the sound effects, the rest of the music.
If a player is faster than the pictures, the village shows the loading thread and
opens as soon as they are there. Music stays packed in memory until it may be
needed (`MusicManager._needed`): unpacked, a minute takes 21 MB. A new recording
goes into `assets/music` and into the list in `MusicManager._all`.

`vision_theme_opening.mp3` and `poludnica_theme_opening.mp3` are the first 36 and
26 seconds of the full recordings, cut without re-encoding. The full recordings
(8:00 and 3:11) are in the repo's history at commit 85957ce.

The pictures are made by the programs in `tools/art` (README inside).

## Conventions

- Single quotes, 2-space indent, comments explain *why* (a non-technical reader
  follows along — bible requirement).
- Every gameplay change gets browser-verified before commit (see
  `.claude/agents/wyrdow-playtester.md` for the harness playbook).
- Commit `index.html` together with the `src/` change that produced it.
- Design canon: `CLAUDE.md` (bible) → `ROADMAP.md` (phases) → `TOWN2_BRIEF.md`
  (Miedźno decisions).
