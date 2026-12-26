# The real engine

The plan for moving UNDERSONG onto its own engine. Not started. Change anything in [square brackets].

## Decided

- Our own engine, written in **Odin**, with **SDL3** for the window, controllers and graphics card.
- Windows PC. No consoles. No Unity.
- **When:** after the features are locked and the story is in. Until then everything is built in the current game, because changing it there is faster.

## What we gain

### 1. The graphics card does the sand, footprints and dust

| | Now | With our engine |
|---|---|---|
| **Sand near you** | The processor keeps a 46 m square of 6 cm cells and sends the whole square to the card, up to 30 times a second while it changes | It lives on the card. Finer cells, a bigger square, and sand that slides and fills in by itself |
| **Long trails** | Already on the card: 1 km around you in half-metre cells | Finer, and part of the same sand |
| **Loose grains and dust** | 4,200 grains and 1,500 dust puffs at most, moved one by one by the processor | Hundreds of thousands, which can land and pile up |
| **A murrow breaking out** | A shape pushed up, with grains thrown on top | Sand that really pours off its back |

The numbers under "With our engine" are goals. Nothing has been measured yet.

### 2. Other gains

- **More processor time.** The game is one script on one core. Odin code is compiled and can use several, so there is room for more murrows, longer cloth and richer caves.
- **Fewer hitches.** JavaScript stops now and then to clean up memory. In Odin we decide when that happens.
- **No browser inside.** The exe runs in Windows' built-in browser now. Our own would start faster and use less memory.
- **Newer graphics features,** such as letting the card decide what is worth drawing.
- **It is ours.** No fees, and no engine update can break the game.

## What it costs

- The whole game is about 660 KB of code, and all of it has to be moved.
- three.js, the browser and Windows' web view give us things for free that we would have to build or find: shadows, sound with echoes, text and menus, voice chat, and loading images.
- Friends could no longer join from a browser or an iPad unless we keep the current version going too.
- Changes would take longer to try than they do now.

## The honest alternative

The current game can get part of gain 1 without a port. Newer browsers have WebGPU, which also lets the card do this kind of work, and three.js supports it. The handwritten shaders would need rewriting for it. It would not bring the gains in section 2.

So the reason to build our own is all of it together, not the sand alone.

## What makes the port easier, starting now

- Keep rules and numbers apart from drawing.
- Keep the tuning in named tables, like `RIDE`, `BOOST` and `REGROW`. They copy straight over.
- Keep `docs/MECHANICS.md` true. It is what the new game gets checked against.
- Keep making the world from numbers. There are few files to convert.

## The order

1. **Lock it.** Features done, story in, `MECHANICS.md` corrected.
2. **Test piece.** The sand, footprints, walking, one murrow and the ride. Nothing else.
3. **Compare** it side by side with the current game, on Ian's laptop too: feel, look, frame rate.
4. **Decide.** If it does not feel better, stop there and keep the current game.
5. **Move the rest:** caves and the coil, songs and calling, weather and night, the ship, menus and sound, then playing together.
6. **Bring saves over,** so nobody loses their songs or crystals.

## Still open

- [Do friends on an iPad or in a browser matter enough to keep the old version alive?]
- [What should the sand do that it cannot do now?]
