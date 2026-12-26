# UNDERSONG

Three.js game: walk quietly, drum up a giant worm (the murrow), climb it, ride it. The point of the whole thing is that riding feels incredible; how the sand behaves comes second.

## Run
- Double-click `undersong.html`: no build step, needs internet for three.js 0.170. Cannot host a room.
- Or run `Undersong.exe`: works offline and can host. A game is packed inside it, but it updates itself from GitHub (`ianmadez/undersong`, public).
- To send changes out ("push"): `powershell -ExecutionPolicy Bypass -File app/push.ps1 "what changed"`. Every exe then picks them up. Only push when Ian asks. To try unpushed changes in the exe, run `app/build.bat`.

## Hard rules
- `undersong.html` only launches. Game code goes in `js/`, sounds in `assets/`, styles in `css/`.
- Files are plain scripts sharing one scope, loaded in the order listed in `undersong.html`. No `import`/`export`: `file://` blocks local modules. A new file must be added to that list, after whatever it uses at load time.
- `bodyR` exists twice: `js/worm/body.js` (JS) and `hRad` in `js/net/herd.js` (GLSL). Change both together.
- `dune()` exists twice in `js/world/dune.js` (JS and GLSL). Change both together or feet float.
- The tideway sum exists twice in `js/world/tideway.js` (`Tide.d` and GLSL `field`). Change both together.
- GLSL snippets that get prepended to three.js shaders must end with a newline. Without it the sand and worm go invisible.
- Original world only: own names, creature, character, lore.
- Every sound comes from Earshot (`C:/Users/ianth/earshot/.venv/Scripts/earshot.exe`, guide in its `skills/earshot/SKILL.md`): real, recorded-sounding, several takes of anything that repeats. Never synthesize sounds in JS. Two exceptions to the source, both recordings Ian supplied: the murrow's voice (Parasaurolophus, `js/worm/dread.js`) and the lift coil (`coilup`, `coilrun`, `coildn`).

## Ian likes these. Do not lose or restyle them without asking
- **Walking in the sand** (his favourite): footprints that really dent the mesh, and trails that last.
- The overall look since the graphics overhaul: light, rust sand, sky, ringed planet, haze, depth of field.
- **The memory look** (`Look` in `js/core/post.js`): soft, a little fuzzy, light colour fringing, over a full-resolution picture. On by default. No scanlines or tape glitches.
- The spines on the worm's back.
- Walking, running and the drift-step as they are.

## Ian has ruled these out
- Eyes or lights on the worm. Alien-looking ornament. Simple, familiar, huge, huge teeth.
- Showing the worm all the time. It stays under the sand until its entrance.
- Dramatic changes to the sand when the worm has not been fully provoked.
- Bright "ping" sounds for gates.
- The worm passing through rock, or appearing from nowhere: it comes from where it was, to where it last heard noise.
- Rubbery spines, and the worm vanishing instead of sinking away.
- Caves at sand level (mouths are raised), and fixed spots for calling the worm (E works anywhere open).
- Mask colours other than white, black, grey and red: they may become factions.
- Any wildlife besides the worm. The Flicker is a machine: grey jet metal, never scrappy, never a bird.
- Dying from a crash or a failed ride. It throws you off. Only liquid sand on foot, standing out in a sandstorm, a long fall on foot without the coil, a ship blowing up beside you, its blades, a camp drill, and a fully provoked murrow (yours or a friend's beside you) kill. A cold night slows you, never kills.
- Assay people in the camps, for now: they work everything remotely.

`LORE.md` is Ian's to edit. Never regenerate or overwrite it: read it and bring the game's text into line with it.

How each part works and where to tune it: `docs/HOW-IT-WORKS.md`. Every rule as the player meets it, with Ian's corrections in [brackets]: `docs/MECHANICS.md`; keep it true when a rule changes. Ideas not built yet: `docs/IDEAS.md`. The port to our own Odin engine, only once features and story are done: `docs/real-engine.md`.
