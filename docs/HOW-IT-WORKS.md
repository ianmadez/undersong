# How it works

## Sand you can walk in (`js/world/sand.js`, `terrain.js`)
- The ground is a set of nested grids centred on the player, 5 cm cells up close and doubling outward. Height comes from `dune()` on the GPU.
- `Sand` is a 768x768 height map covering 46 m around the player, 6 cm per cell. `Sand.stamp()` pushes a foot shape down and piles a rim around it. The mesh is displaced by the map, so prints are real dents that catch light, not decals.
- Prints fade very slowly (`.9985` per pass over the map; lower is faster).
- A normal step stamps width .085, length .18, depth .10 (run .14). Each step also throws a few grains and a puff.

## Marks that stay (`js/world/scars.js`)
- `Scar` is a 1 km map, 0.5 m per texel: red = trench depth, green = berm height, blue = footprint tread. It draws the worm's furrows, craters and your trail from far away.
- Every mark is also kept in a list, so ground you left is redrawn when you return. Close footprints are re-stamped into `Sand` from the same list.
- `groundH()` includes the furrows, so you walk down into them.

## Long shadows (`js/world/farshadow.js`)
A second shadow map, 1.3 km wide, for the sand only. The normal one stays small and sharp around the player.

## Drift-step (`js/player/gait.js`)
Five moves in a shuffled bag: drag, drag, strafe, hop, skip. Lengths and rests are uneven. Feet are planted in the world and cut the sand as they slide. Tune in `MOVES`: `T` time range, `f` forward metres, `s` sideways, `lift`, `air`, `dip`.

## The worm
- `worm/body.js`: shape, skin, teeth, spines. The body follows the exact path the head took, sways, and has a muscle wave. `K` is the scale. `plough()` leaves the furrow.
- `worm/brain.js`: on-foot behaviour. far > charge > ring > strike, or lose. In `ring` you have about 6 seconds; noise under 20 shakes it off. Reef stone is safe ground.
- `worm/wake.js`: wake, riding plumes, eruption, sand pouring off it.
- Liquid sand: `U.uL` = (x, z, radius, strength). `Sink` in `game/walk.js` handles sinking and rocking free.
- The breach is in `game/approach.js`, the strike in `game/doom.js`.

## The ride (`js/game/ride.js`)
- `RIDE` holds the tuning: speeds in m/s (58 / 98 / 155), `turn` rate, `lag` (lower = heavier), `hold` seconds to full lean.
- A or D moves the rider's lean first, opposite to the turn and deeper with time held. The worm's turn rate chases the lean. The body banks and the camera rolls with it.
- Speed comes from: plumes launched ahead of the head, streaks, wider view, radial blur and lens stretch (`core/post.js`, `uV`), wind. W raises all of them.

## Murrows, territories and verses (`js/worm/song.js`)
- The desert is split into regions about 4 km across. `Song.who` works out each murrow (name, temper, speed, heartbeat, hide shade) from its cell, so it is always the same one. `Song.here` owns the ground you are on, `Song.m` is the one that is about.
- `temper` in `murrows.js` sets how long a song is (`full`: 6 verses at 400 m, 15 at 800 m, 21 at 1,080 m), how many a ride can carry (`carry`) and what the whole of it is worth (`most`, 20% to 45%). Saves from before 0.8 are scaled to the new lengths.
- `anger` comes from youth, habit and nearness to Mons Crescida (`HORNS`). It picks the figure you drum (`PAT` in `tap.js`, even to erratic) and how fast patience drains, so the call tells you what the ride will be like. The game never says so.
- A gate gives a verse, up to the murrow's `carry` a ride. They are kept if you let go in time (`Song.bank`), stored as `undersong.songs`.
- `Song.ease` is the benefit: patience drains slower, footsteps carry less, strikes come later. It never passes the murrow's `most`. Being thrown costs one.
- The knell forgets. It holds a song whole for `keep` days (4 for a short angry murrow, 14 for the longest), then loses `fade` verses a day (1 to 0.5); both come from `temper`. Learning a song again after forgetting a verse or more holds it `SONG.again` (30%) longer, up to `SONG.most` (10) times. It is never kept for good. The journal shows the time left (`Book.knell`).
- `Whole` is the moment a song is completed (all `full` verses): the jump off runs slow while the murrow heaves up behind you. `WHOLE` holds the timing. It comes again only if you let half the song fade.
- Each gate in a ride wins back less patience (`SONG.tire`), so every ride ends. On another murrow's ground patience drains `SONG.foreign` times as fast.
- `Duet` is the owner of the ground swimming beside you: a ridge, dust and spouts, no body until step 7.
- On foot, a murrow gives up at its border, but the neighbour can hear you.
- `Reef.clear` gets a murrow out when it is wedged between two mountains.

`SONG.cell` is the size of a territory and `SONG.over` how far past a border counts as crossing it. `Homes` keeps the grounds you have marked.

## Coming off (`js/game/ride.js`)
- `knock()` handles every failed ride: square hits on rock, patience running out, a missed prompt, a lost beat. You are thrown clear, lose the verses you were carrying, and nothing hunts you for about 8 seconds (`G.grace`). Glancing scrapes only cost patience.
- `coilOff()`: hold Q while riding or falling. It always has 1.2 seconds in reserve.
- The only death is staying in the liquid sand on foot.

## Camera (`js/core/camera.js`)
Mouse yaw rotates the whole rig directly; only the rest is smoothed. Smoothing the offset itself pulled the camera through the player on a half turn and left it stuck.

Tipping the view past level (`G.cpit` under -.12) leaves the camera where it is and turns only the view, up to about 70 degrees. The focus moves out to the planets.

## Menus, settings and saving
- `js/core/menu.js`: a stack of screens. `Menu.on` is the one showing, and the game takes no keys while it is set. The screens themselves are in `undersong.html`.
- Browsers use Esc to free the mouse, so losing the mouse is what opens the pause menu.
- `js/core/binds.js`: which key and button does what. The game only knows its original keys; `Bind.at` and `Bind.role` translate at the door. Name a key in text as `{Q}` or `data-k`, never by hand, so it follows the setting.
- Sticks (`Pad.read`): each learns where it rests, so a worn one does not walk by itself. `PADF` holds the limits. `js/core/sticks.js` is the calibration in Settings, Controls (`Cal`, kept per controller), and `Opt.dead` the dead zone. The learning goes on top.
- Quit to desktop (`Menu.quit`) asks the program at `/api/leave`. A browser does not show it.
- `Idle` (main.js) leaves out every other frame after 20 seconds without input when nothing is going on.
- `js/core/options.js`: every setting (`undersong.opt`). `GFX` in `post.js` holds the graphics levels.
- `js/player/dress.js`: cloaks, scarves, masks, staff heads and name (`undersong.dress`). The first of each is the original look. Shapes are built in `model.js`.
- `js/game/save.js`: place, time of day and your parked Flicker (`undersong.place`), saved every 5 seconds while you stand on open sand.

## Sound (`js/core/audio.js`, `assets/sounds.js`)
Earshot renders stored as base64 OGG.
- Wind is several loops (`wind`, `howl`, `body`, `ears`), each rising and falling on its own clock in `Snd.tick`. `air` (sim.js) is how hard the air goes past you, `turn` is your lean.
- `Snd.gusts` adds the swells and the beating of your clothes. `Snd.lean` is the sound of throwing your weight over: at most one every 1.3 s, never the same take twice running.

- Others hear it too (`js/net/heard.js`): sounds in the `HEARD` table are sent as a name and a place, and each player's game plays them from where that player stands. `Heard.hold` keeps an answer from being sent back out.

 The title music is `assets/music.js`; its credit is in the README. Gate = slowed ship horn + drum + impact.
- **The murrow's voice** (`js/worm/dread.js`, `DREAD`): the `v...` sounds were cut from one recording of a Parasaurolophus call, slowed and lowered with Earshot. `Dread` picks when and which: never the same take twice running, never evenly, at most seven at once. `Snd.voice` places one and lets it move with the worm. All voices share the `vox` bus (compressor), and `Snd.back` turns the wind down under them.

Setting `G.cy` from code while riding turns the whole camera at once, as if you had moved the mouse. Set `lastCy` with it, as `startRide` does. While you climb on, `trail` keeps the camera on a spring measured against the worm, so the hop does not shake it.

## Reef mountains, canyons and caves (`js/world/caves.js`)
- Each is a density field: rock where the number is above 0. Built once at load (3 mountains, 1 canyon), then reused with different rotation and size (`k`).
- Mountains: `tunnels()` places eight mouths round the compass, joined by five winding chords (`CH`) and a loop that cuts through all of them. The floor is raised rock at `fl()`, so mouths are doorways above the sand. `shafts()` cuts the openings to the sky.
- Canyons (`VALLEY`): open to the sky, sand underfoot, rock arches, echoes, plus a raised ring tunnel in the walls.
- `Rock.floor` is what you stand on, `Rock.push` keeps you out of walls, `Rock.sight` pulls the camera in. No noise counts inside and the worm cannot enter.
- `Rock.push` works in metres (`CLEAR`), not in density. `split` puts the corners of the detailed mesh on the surface you collide with, so what you see and what you touch agree to about 10 cm.
- Detailed meshes are draped over several frames (`drape`), so loading one never stalls a ride.
- `reach` measures how far out each shape's stone really goes (`far`), so the roots are solid. Seats for crystals on the ledges are added after the ones in the caves: a crystal is saved by its number, so only ever add at the end.

## Arches and domes (`js/world/caves.js`)
- `ARCH` and `DOMES` are the two open rocks you can walk over. The nearest arch is at x 505, z -92. The domes have crevices and small valleys between them.
- `Rock.push` lets you up any face on these that is not steep. The coil covers the rest.
- Rock meshes follow the dunes low down and level out higher up. Convert heights with `Rock.wy` and `Rock.hy`, never `dune() + h`, or things float.

## Spires (`js/world/spire.js`)
`R` is the shape of the old coral clumps. The mesh is built from it and `Rock.d` asks it, so they can be climbed and nothing passes through them. A lighter mesh takes over past 430 m.

## Mons Crescida (`js/world/crescida.js`)
Centre at x 33460, z -6045: about 34 km out, 30 km wide, 19 km high. `E*2/C` must be a whole number or the mountain disappears. The bay between the horns holds the Great Lode and the last Assay camp.

## Day and night (`js/world/day.js`)
`Day.len` is 1200 seconds, `Day.part` is the share that is daylight. `SUNT` is the real sun; `SUN` is whichever light is in use (sun by day, the Creditor by night). At night the sand glows where a murrow swims.

## Skylode and the lift coil (`js/world/lode.js`, `js/player/boost.js`)
Hold Q. The coil holds `BOOST.max` whole crystals (`Boost.n`, shown under the listening ring by `hud.js`). Each refills it and adds `BOOST.per` seconds of lift, up to `BOOST.most`. The first `BOOST.base` seconds of a lift are free; after that it burns a crystal every `BOOST.burn` seconds (`Boost.burn`, `u` is the part already burned). Nothing leaks with time. A full coil leaves crystals in the rock (`Lode.room`). Saved in the browser as `undersong.lode`. `sq` is the knee and camera spring that gives it weight. `alt` is height above sand, `fl` the rock floor below.

`js/player/aloft.js` is how you hang from it. `Aloft.sum` is all the skylode you ever found, `ALOFT.per` a crystal (burning it takes nothing away). At `ALOFT.step`, `long` and `mix` seconds it opens the raised knee, the long float, and mixing legs of one with arms of another.

The coil's sound is cut from one recording Ian picked (`old/dark-energy-original.mp3`, a free-to-use effect), pitched up in three layers: `coilup1..3` wind it up, `coilrun` loops while it lifts (`Snd.lift`), `coildn` is letting go. The bent air under the pack is `Mirage` in `boost.js`, drawn by `mirage` in `post.js`; it only bends what is behind the figure.

## The Assay and the Flicker (`js/world/outpost.js`, `js/world/flicker.js`, `js/game/fly.js`)
- `CAMPS` lists the fixed camps, a trail from x 1680 toward Mons Crescida. They are empty because the Assay work them remotely. `CREW` brings people back.
- The Flicker prospects a cliff, then flies straight home, so following it leads to a camp. Taking a crate crystal calls `Flicker.alarm()`.
- The hull is lofted from cross sections (`loft`), wings and tails from aerofoils (`foil`). `skin` in outpost.js is the grey metal for ship and camps, with its own reflection because there is no environment map.
- Four blades beat 23 times a second; `fanMat` is the blur they leave. The `rotor` loop is one recording with no pause in it.
- Lift charge comes only from skylode: `Flicker.feed()` takes a crystal out of the coil (F beside it, or sitting in it), `Fly.peck()` hammers a mountain (F close to one, also when the ring is dry). Only the chisel (`ram`) moves; the blades keep beating, because they and the ring are what hold it up. It has no engines. Standing about fills nothing.
- Camps are solid (`o.solids`; `cap` in solids.js is a sloping roof). The freight beside each pod is a stair for an empty coil.
- `js/world/solids.js` is what you bump into, stand on and walk under at a camp and round the ship. The camera reads it too.
- Flying is tuned in `FLY`. `Fly.sp` (speed) and `Fly.d` (direction of travel) are only ever pushed, never set, so nothing snaps: `punch` and `kick` are the burst, `drag` how fast speed fades, `dive` and `climb` what height is worth, `grip` how quickly the travel comes round after the nose.
- The cockpit rim is one oval (`RIM`, `rimY`, `oval` in flicker.js). Hull opening, tub, coaming and glass are all built from it, so they always meet. `Fly.ph` goes in (climbing aboard), sit, air, sit, out. It stays on the ground until E is held, so a friend can get in.
- `Flicker.hp` is the hull. At 0 it blows up and throws whoever is in it. A murrow that hears it surfaces 1,100 to 1,700 m away (`Brain.spawn`).

## Story (`js/game/story.js`)
`DRIP` lines play in order when things are quiet and are remembered between sessions (`undersong.story`). `EVENTS` play the first time something happens.

Lines on screen go through `lore` in `state.js`. `tale` is for story: it stays up long enough to read, and whatever comes next waits its turn (`loreQ`) while the old line fades. When a murrow is after you the wait is under half a second.

## Knowing where the worm is (`js/core/sense.js`)
- `Vib` is the dial: rings going out are your vibrations (a friend's strikes show too), the smooth arc is the worm on its true bearing. The left arc is the coil, the right one your health, or the ship's hull while flying.
- `spout()` is the distant column of sand. The sound arrives late, by distance.

## What the worm knows and where it can go
- `Brain.heard` is the last place you made noise. It hunts that spot, not you. When it loses you it stays where it sank (`Worm.den`) and comes from there next time.
- `js/worm/reef.js`: every obstacle as circles. All worm movement goes through `Reef.swim`, `steer` or `slide`. The breach run is laid out in advance by `layPath`, straight near you and curved round rock further out.
- `Worm.mark` (0 to 1) is how hard the ground reacts. `Worm.sink` is how far it has settled away after losing interest.

## Calling, getting on, riding
- E plants the knell anywhere at least `Site.room` metres from rock.
- `js/game/mount.js`: ski, swing, hop, plant. The pull is timed so your speed never jumps. The hop is one push (`runUp`) round the one hook, from the flank to the back, then `steady` seconds of finding his feet before the hooks go in; all of it is in `MOUNT`. `Blend` eases the pose from one phase to the next.
- `js/net/watch.js`: look at a friend who is calling one and your time slows with theirs, and the view settles on them. Turn away and it stops. `WATCH` holds the cone.
- `js/fx/rope.js`: real ropes that collide with the hide. `Rein` are the two riding lines, drawn dead straight because they carry his weight.
- The rider's joints are springs, `JOINT` and `Rid.spring` in ride.js: back, side, twist, neck, each later than the one below. `load` is how hard he hauls, `heave` the repeated pull.
- `tailAt` in body.js lays the thin end of a murrow on the sand and thrashes it (`whip`) once nobody is holding on. `Leave` in walk.js takes it under, and removes it only when every part is deep.
- Failed calls: lose the count and `lunge` (tap.js) brings it round and past you by the width of its own head. Flinch and it leans into you (`Ap.fail`, `Ap.veer`), then `Ap.miss` lets it finish its run. Both only throw you when the hide really touches you. `struck` (ride.js) slows time and puts the camera square on to it; `G.down` is the tumble on landing. You cannot plant the knell again until it is under.
- `Rid` (in `ride.js`) is the rider's weight on springs. In `pose.js` the boots stay on the hide and the hips move over them.
- `SEAT` must sit on the top of a skin fold, not in a crease, or the lines cut through the ridge ahead.
- `js/game/vault.js`: with nine tenths of a murrow's song, Space jumps it over another one. `find` works out where the two paths cross before it leaves the ground. `VAULT` holds the reach, the slow motion and the camera.
- `inHide` in `camera.js` keeps the camera outside the worm.
- `js/world/bones.js`: dead young murrows, laid along the dunes (`BONES`). `kind` is how much is left (nearly whole, broken, one stretch), and length, curve, depth and skull also come from the cell. `Bones.here` keeps them apart: of all the cells within `apart`, one keeps its bones. Every rib foot is under the sand. They break when ridden through and the pieces stay where they land.
- `js/game/swap.js`: changing murrows mid-ride. `SWAP` holds the reach, the time for each prompt, the harm and the patience of the new one. In the gap the two change places in the code (`Herd.wear`): the new one becomes `Worm`.
- `plunge` in `doom.js` is the blow when it dives back in with you. `DIVE` is how long you see it before the dark.

## Shadows on the figure
Shadow bias is kept tiny on foot (`core/post.js`): the sun is so low that bias slides a shadow sideways. `sunAt()` takes the sun off the player when a dune is in the way, matching the sand.

## Start-up
`prewarm()` in `main.js` compiles every material before play, so nothing freezes the first time it appears.

## Frame rate
`Auto` in `core/post.js` goes down a ladder on slow frames (`rungs`): some lines, then the other parts to Medium, and under 660 lines only when it is really struggling, never under `RES.least`. When fewer lines are drawn than the window has, `lift` brings the picture up to full size with its edges sharpened before the memory look goes on. A full-size picture never goes through it.

## Who the murrows are (`js/worm/murrows.js`)
- `MURROWS` lists Latin name, length (400 to 1,080 m), habit and line. `profile()` turns length and habit into hearing, waking point, chase speed, grip, turn rate and patience. Shorter means younger: quicker, angrier, more territorial.
- Habits: sleeper, stalker, circler, striker, feinter, warden. `brain.js` reads them as `Song.m`.
- The mesh is always `LEN` long. `bodyS()` draws up everything behind the shoulders to `Body.len`, so the head and the rider's seat never change.
- Drift-step noise settles near 9 (12 at night): under every "lose you" point, but not zero.

## Hitting rock on a ride (`js/game/ride.js`, `Song.crash`)
A head-on hit takes three quarters of that murrow's verses and all the unkept ones. `RIDE.bail` seconds to jump, or it throws you far. Nothing counts in the first `RIDE.settle` seconds.

## Sandstorms (`js/world/storm.js`)
- `STORM` holds the timing: every 3 to 9 game days, saved in `undersong.storm`. The warning is 90 to 200 seconds, longer when the nearest cave is far.
- It comes in over time: `Storm.up` raises the bank over the horizon (`STORM.rise` seconds), `Storm.k` thickens the sand all the way in, `Storm.lull` is the wind dropping before it. Nothing may change at the moment the front crosses you.
- Open `undersong.html#storm` to get one about 15 seconds after you start walking.
- The storm is a real volume (`js/world/stormfx.js`): rays walk through noise and ask at each step how much dust is between them and the sun. `dens()` is the wall outside, `near()` the sheets streaming past inside. It is drawn at 1/2.6 size and `storm()` in `post.js` spreads it out again without smearing over edges. It only runs while there is a storm.
- `js/player/health.js`: `Health` drains in the open (it comes back slowly, see Getting hurt), `Rag` is the ragdoll, looser the lower your health, and `Gone` is being carried off.

## Night
Stars, band and the planet's cover are in `sky.js`. The light on the crests is in `terrain.js`. Colour drains only in dark areas, in the `fin` shader in `post.js`.

## Loading screen (`js/core/loading.js`)
Runs before three.js. `Load.step` names each file, `Load.done` opens the ring onto the title. A new file can be given a label in `NAMES`.

`REEFS` in `features.js` sets how many cells hold a reef mountain (caves and skylode).

## Names across the desert
The 44 with their own stories live in the regions nearest the start. Beyond that `stranger()` makes one up per region, always the same one in the same place, with the same habits. `Region` in `song.js` shows the name as you cross onto its ground.

## Controls: keyboard and controller (`js/core/input.js`, `pad.js`)
- Desktop only. There are no touch controls.
- Every action goes through `press(code)`, held keys through `keys`, movement through `steer()` and `ahead()`. Add new actions there and both devices get them.
- In menus: `Menu.row` goes up and down, `Menu.side` stays on its row, `Menu.scroll` is the right stick, `Menu.from` remembers which button opened a screen, and `Menu.hint` writes the buttons along the bottom.
- `MAP` says which key a controller button stands for in each state. `PADF` holds look speed and curve.
- On-screen text writes keys as `{E}` or `{steer}`; `spell()` puts in the right name for the device in use. Add words to `WORDS`.
- A button held while a menu closes does nothing until it is let go.

## The app (`app/`, Rust and Tauri 2)
- `main.rs` serves the packed files to its own window on `127.0.0.1:47800`. Pressing Host opens `0.0.0.0:47801` to the local network, and only the app's own window may open or close it.
- `room.rs` is the room: eight seats, a five-character code, messages passed on. Its header describes the format.
- Crystals taken in a room are kept in `%LOCALAPPDATA%\Undersong\world.json`.

## Playing together (`js/net/`)
- `net.js` connection, `peer.js` other players, `world.js` clock, storms, ship, crystals and luring, `pass.js` riding behind someone, `social.js` marks and races, `voice.js` voices, `lobby.js` the Host and Join screens.
- Each player owns their own body and murrow and sends the finished pose 20 times a second, so new animations need no network code. Change what is sent in `writeState` and `Peer.read` together.
- The host keeps time and storms. `World.ship` is whoever flew the Flicker last. When the host leaves, the next seat takes over.
- `herd.js` draws every murrow but yours from one mesh bent on the graphics card. Eight cost about the same as one.

## Collisions (`js/worm/clash.js`, `Duet` in `song.js`)
- `CLASH` holds the damage ranges. Ramming a flank hurts them more than you; head to head hurts both. Weight and speed count, with one blow per murrow every `again` seconds.
- `DUET` is the rival that comes up beside a stranger on its ground. It roars before it rams. Lean away to dodge, or into it to win; two wins and it leaves.
- Yours (`Mine`) and everyone else's are solid to your body and to the camera. `SNOUT` is the outline of the head, measured from the model: the jaws reach 84 m ahead of `pos`. Change the head and that table has to follow.
- Run down on foot by someone else's murrow you are thrown and left with `CLASH.left` of your health, never killed.

## Film camera (`js/core/cine.js`)
`SHOTS` lists the six shots. A shot is skipped when rock, sand or the body is in the way. It hands control back when patience is low.

## Wind and sound inside stone (`Air` in `day.js`, `audio.js`)
- `Air.tick` finds the passage you are in (`Rock.way`) and turns the wind along it, in at the mouth that faces the desert wind. It fades towards the walls and close behind stone (`DRAFT`), so cloth hangs still there. Each friend has their own.
- `P.den` is 1 under a roof or between valley walls. Over half, no murrow can be heard (`heart`, `spout`, `far`, `roar`) and your steps do not reach one. `canyon`, `cavern` and the four `whisp` takes play instead, from the side the air comes from.
- Echoes: a cave answers quickly, five times, through its own reverb; a valley answers slowly.

## Emotes (`js/player/emotes.js`)
`EMOTES` is the wheel. Poses are eased layers in `Emote.o`. An emote with 0 seconds lasts until you move; arm-only ones play to the end while you walk. The ones in `PLANTS` drive the staff into the sand first (`PLANT` seconds) and it stands there by itself.
- The coil flip is `js/player/flip.js`. `FLIPS` lists the flips and how each may land, `FLIP` the timing and gravity. Air time comes from the height, the spin is added up from how tucked he is (`build`), `place` keeps his middle on the arc, and the landing folds at the speed he fell. `beat` has the sounds: the coil starts `FLIP.sound` seconds before he leaves the ground.
- `breast` finds the chest for a bow or a salute.
- `SETS` are the emotes that put the knell away or plant it by themselves.
- `settle` works out where the hips and boots go before you sit, on sand or stone, and turns you if a wall or a rise is in the way. `dent` is the shape you leave. `RISE` is getting up: by the staff, or off your hands into a run.

## Hills (`js/player/climb.js`)
`Hill` changes the walk on a slope and nothing else: speed is the same. `HILL.low`, `hard` and `down` say from which slope (metres up per metre forward) each part starts and where it is full. `leg` puts each boot on its own ground and gives it the tilt of the sand (`l.tp`, `l.tr`, used by `Limb.end`), `arms` puts a palm on the working knee, `cad`, `len` and `surge` make steep steps fewer, longer and heavier. Friends' boots get their tilt in `peer.js`; the rest comes with their pose.

`js/player/glide.js` is sprinting down a steep dune: slide, a few strides, slide again. `GLIDE.from` is how steep the dune has to be along the way you face, measured over `far` metres so ripples do not count, and `to` is where it ends. A slide starts on a footfall (`foot`, called by `walk.js`), holds the stride still (`go`) and ends in a push-off. `T` is how long, `strides` how many steps between, `top` how fast. `body`, `leg` and `arms` are the pose. Friends get a flag with the pose so they draw furrows and not footsteps.

## The knell on your back (`js/player/stow.js`)
`BACK` (`model.js`) is where the staff lies on the pack. The two clips are built from it, and the cloth keeps clear of it (`Flesh.staffOut`, `neck` and `lead` in `skirt.js`), so move it there only.
`Stow.on` is what the player chose; `Stow.e` is where the staff is, 0 in the hand and 1 on the back. `ask` says what should be true now, `out(f)` does something once the staff is in the hand, `carry` is the movement and `air` how he holds it in a jump or a slide. Only rides, the ship, ropes and the like (`hard` in `pose.js`) put it on the back at once.
`Hold` in `limbs.js` passes it from hand to hand and closes the fists on it.

## Clothes (`js/player/skirt.js`, `Strip` in `model.js`)
The skirt is a 16 by 7 cloth, pushed out of the legs and body by the capsules in `Flesh`. Scarf and sash use the same body. Friends beyond 38 m wear a stiff one. `Wind.uw` in `day.js` is the wind; it turns slowly, and cloth, dust and storms all read it.

`Strip` flies like a flag: a wave is added when it is drawn, stronger with the wind. `FLAG` in `model.js` is how much (0 is none). `ROPE` there keeps cloth out of the coiled rope and hooks.

## Touching stone (`js/player/feel.js`)
`Feel` puts a hand on a wall or a boot on a ledge when you stand still beside one. `trap` is on when there is no way out, and the head goes back. Faces steeper than `Rock.steep` allows slide you off (`Boost.slip`).

`js/player/reach.js` does the rest, from what is really there each frame: hands and boots up a wall while the coil lifts you, a hand along a wall as you walk, each boot on its own ground, an arm up in a sandstorm, arms wrapped in the cold, a hand over the eyes against the sun, a hand down on a hard landing, reaching for a crystal, ducking. `pose.js` calls `body`, `leg` and `arms`. Friends see it because the finished pose is what gets sent.

`js/player/lean.js` leans you back on a wall behind you after `LEAN.wait` seconds: arms crossed, ankles crossed or a boot on the wall. The camera would be in the wall, so `Lean.view` walks it round to the front and back. Only the camera turns; forward stays where it was.

## Arms and legs (`js/player/limbs.js`)
Each is one skin over two bones, bent round the joint by `Limb.bend`. `LSHAPE` holds the thickness along it. The length of a leg's pole says whether the boot stands flat or hangs (`POLE`), so friends see it too.

## The rope (`js/net/haul.js`)
A friend in a hole sends `sos`, a helper within reach answers with `throw`. `Haul.path` finds a way up that never crosses rock, and `HAUL` holds the reach and the speed.

## Getting hurt (`js/player/health.js`)
`HURT` lists what everything costs and `Hurt` applies it on foot: a strike beside you, a tail, the Flicker's blades, the drill at a camp, a ship going up. Riding, rock, bones and other murrows cost a little; so do knocks to the ship you fly. Being frozen through and stuck deep in liquid sand drain you to the floor. `kill` marks the ones that can finish you. Health comes back at `HEALTH.back`, or `rest` when you stand still or are under stone. Under `limp` you walk badly.

## Falling (`js/player/health.js`)
`FALL`: landings under `safe` m/s are free, over `kill` they kill. Holding the coil slows you, and an empty one keeps a last push for a fast fall. Stepping or being thrown off a ride can hurt but never kills. The body lies where it fell (state `fell`).

## Cold nights (`js/world/cold.js`)
About one night in `COLD.odds`. `Cold.v` is how far the cold has got into you: it slows your legs and stops the coil, and stone thaws it. Open `undersong.html#cold` to have one every night. `breathe` makes the plumes. `numb` in `tap.js` is how much harder a call gets.

## Prints and spines
Footprints fade over `LIFE` seconds in `scars.js`, much sooner in a storm. `comb()` in `wake.js` is the sand the spines throw aside.

## Updates (`app/src/update.rs`, `app/push.ps1`)
- The exe looks at the newest commit on `main` when it opens and every five minutes, and at the newest release for a newer program. A game is downloaded whole and checked that every script is there; a program is checked against GitHub's digest and put in this one's place.
- `/api/update` starts a look and answers at once; `looking` and `getting` in `/api/info` say how it goes, and the title shows the percentage.
- When everything is here, `Update` (menu.js) asks once on the title and keeps an "Update and restart" button on the title and pause screens. `/api/restart` starts the new program and closes this one; the new one waits for the port and the browser folder (`copies.rs`).
- Only one server runs, and a second copy shows the first one's game. So a copy that finds an older version running asks it to leave (`/api/leave`), or asks the player if friends are in its room. Raise the version when `app/src` changes, or this cannot tell them apart.
- A change to the program itself (`app/src` and so on) goes out as a GitHub release. The exe replaces itself and the new one runs the next time it is opened.
- If game code needs something new in the program, raise the version in `app/needs.txt` to match. Older programs keep the game they have until they have updated.
- Bad push: `git revert HEAD`, then push again. The newest commit always wins.
- What happened last is in `%LOCALAPPDATA%\Undersong\update.log`. `UNDERSONG_OFFLINE=1` turns updates off.

## Leaving and coming back (`app/src/room.rs`, `js/net/lobby.js`)
- A room stays open for `HOLD` (five minutes) with nobody at the host's computer, then closes for everyone. Its code is kept in `room.json`, so opening it again after a crash gives the same room. Every room is kept as `rooms/<code>.json` in the data folder, with its hour, its crystals and who was there; the Host screen lists the latest twelve. Only "Close the room" on the Host screen ends it at once.
- Closing the window with guests in the room keeps the program running out of sight until they leave or the time is up.
- Players who lose the line keep calling for `NET.hold` seconds. `Lobby.tick` notes where you stand every second and `Lobby.back` puts you there, height included.

## Climbing on with a friend (`js/net/pass.js`)
E readies a line while a friend within `PASS.near` metres rides, or within `PASS.call` calls one. It goes out by itself once their murrow is within `PASS.reach`. Nobody can start a call within `PASS.apart` metres of a friend who already has.

## Solid murrows
`Clash.inside` tells how deep a point is in another murrow. `solid` moves boots out, `eye` moves the camera out.

## Footsteps
`under()` in `walk.js` says sand, hollow (cave, canyon, crevice) or mound (top of rock). The two stone sounds are made in `audio.js` when the sound starts up.

## Looking
`Gaze` in `pose.js` turns the head after the camera. `w` is how quickly it follows, `z` how little it swings past.

## One murrow for two (`Gulp` in `health.js`)
When someone provokes a murrow all the way in a room, `startDoom` tells everyone (`gulp`). Whoever is still within `GULP.reach` metres three seconds later is thrown up and swallowed by it; out to `GULP.throw` they are knocked flying and hurt.

## The hide (`js/worm/body.js`)
`bodyR` is the shape, folds included, and `herd.js` has the same formula in GLSL: change both. `hideAll` in the shader draws the plates, cracks, creases and scars.

## Calling with a whole song, and breaking off (`js/game/tap.js`)
- `Song.whole`: with every verse held and none faded, one press of E anywhere open on its ground is enough. `once.js` runs it: four ways of striking (`side` is the one-handed one), never the same twice running, with the timing in `ONCE`. It ends with you and the camera already facing its run.
- `breakOff`: stopping halfway angers it (`BREAK`). It charges at `noise` with its grip already at `grip`, and `eat` is the chance it takes you on the spot, calm to angry. Before the first beat it costs nothing.

## Learning the drift-step (`Step` in `js/player/gait.js`)
Feet tangle by chance (`LEARN.slip`, per move). You stop until you let go of the stick. `LEARN.at` is how many moves each level takes; at the last one it never happens. Saved as `undersong.step`.

## The journal (`js/core/book.js`)
A page for every murrow whose ground you have stood on, saved as `undersong.book`, under one tab for each size (`SIZES`; Q and E or the bumpers turn them). Names are written out forty at a time, so thousands are fine. `Book.step` moves through them whatever has the focus, and `Book.go` is Enter or A. `Book.fit` writes a long page up to a fifth smaller (`--fit`); what still does not fit scrolls (`Book.scroll`). The cover is one picture, `assets/cover.webp`, and the tabs are `assets/tabs.webp` (five pieces, one under the other), both made from `old/leather-full-size.jpg`: nothing in them repeats. The paper is `assets/parchment.jpg`, the hand is Jim Nightshade (OFL), and the `#ink` filter in `undersong.html` makes it bleed and dry into the page. The drawings are made from its length. "Lead me there" is the same mark as holding G (`Homes`), and `Homes.tick` draws the thread of light.

## How skylode grows (`js/world/lode.js`)
`GROW` lists the five forms, one line a shard: half width, length, lean, turn, distance out. `shard` builds one. The crystal's key picks the form, so everyone in a room sees the same one. `stubGeo` is the rock it leaves behind.

It grows back in `REGROW.days`. Nothing runs for that: `Lode.taken` maps a crystal's key to the day it was picked, and `Lode.grown` works its age out from today's date when it is near (`fit`, every 2 seconds). Grown ones are dropped from the save. `REGROW.from` is when each stage begins, `REGROW.shape` how it looks. In a room the day is the fact `c:<key>` = `[day]`; a plain `1` is from before and gets a date. When the calendar jumps (`World.shift`), set the new date first, then save.

## The Listening Needles (`js/world/needle.js`)
- `NEEDLE` holds the sizes, how close you must stand (`reach`), when the staff knocks (`knock`), the wait for the first voice and between voices (`first`, `each`), how far it hears (`far`) and how long names stay on the compass (`keep`).
- `Needle.wall` measures from the real six-sided shape at your height, so `push` slides you along it. The rings go through `solids.js`; `tl` is their lean.
- `Listen` is the player's side: `guide` walks the last steps, `body` and `arms` are the pose, `say` turns a ring and names a murrow. `mood` turns `anger` into words. A murrow only heard is `h` in the journal until you stand on its ground.
- Ring events travel as `ring` (`js/net/world.js`).

## The title screen's view (`Stage` in `js/game/sim.js`)
The title is shot from the nearest open sand to your saved place. Pressing play puts you back on your own spot. The murrow out there is placed fresh each time, and `Swell` keeps its back under the lowest sand it is passing beneath, so only spines ever show.

## Speed and memory
- The exe asks Windows for a graphics card as its window starts (`app/src/gpu.rs`), the fast one unless Settings says otherwise. `Card` in `lobby.js` is that setting, shown only where there are two. The card in use is written beside the frame rate.
- Settings, Graphics: each part has its own setting (`GFX` in `post.js`), and "Everything" sets them all. `Auto.step` lowers whatever is on Auto when frames run slow, sharpness first, and raises it again when they have been steady for a while (`patience` in `main.js`).
- Settings, Video: `Frame` (menu.js) and `app/src/frame.rs` move the window; `Box` (post.js) keeps an aspect ratio by making the page itself smaller. A resolution is a number of lines (`Opt.res`), and Auto never goes under `RES.least`.
- The look (`LOOK`, `Look` in `post.js`): the finished picture over a soft copy of itself 460 lines tall. Colour comes from the soft copy and edges from the sharp one, with a little glow, colour fringing, coarse grain and a sway of under a pixel. It is the default and part of the art; Settings, Video, Look has the plain picture.
- The packed sounds are dropped once decoded, and rock density is kept in 16 bits.

## Tideways (`js/world/tideway.js`)
`Tide.d(x,z)` is metres from the middle of the nearest one. The same sum is in GLSL (`field`) in that file: change both together. It is drawn once into a small distance map (`uTw`, centre `uTwC`) that the sand and the scan read through `wayE()` (`WAY` in `sand.js`). Every ground is one of two kinds (`bank`), and only a border between unlike ones carries a tideway, which is why they never fork. A mountain in the way is given to the bank it stands on, so the way goes round one side. Every number is in `TIDE`, except that the drawn width (41) is typed into `terrain.js` and `post.js` too. The trace on the sand is in `terrain.js` (`tw`, `tk`). The scan is in the last pass in `post.js` (`uSn`): it tints only what lies at the height of the dunes, so riders and murrows stay dark.

## Slipping sand (`js/player/slip.js`)
`Slip.shed` drops clumps below a step where the slope is over .17. They run down the fall line, digging a little at the top and piling up below through `Sand.pile`. `Sand.pile` never fills a print shallower than 5.5 cm. Numbers in `SLIP`.

## Everybody's staff light (`js/net/lamps.js`)
Your own staff is a real three.js light. Friends' are worked out in the shaders of the sand, rock and people (`LAMPL` in `sand.js`), only for those lit, so nobody pays for them alone. The far star is one point each (`LAMPS`), hidden by dunes through the depth buffer.
