# Undersong

![Riding a murrow through a tide-gate](docs/img/ride.jpg)

Oumen was a water planet until its ocean dried up. The murrows stayed, and learned to swim in the sand. They are blind, up to a kilometre long, and they come to footsteps.

You are a Tidewright. Walk quietly, plant your knell, drum a murrow up from under the desert, hook on as it passes, and ride it.

## Play

**Windows:** download [Undersong.exe](https://github.com/ianmadez/undersong/releases/latest/download/Undersong.exe) and open it. There is nothing to install. It works offline, can host a room, and updates itself. Windows may warn you about it because it isn't signed: choose *More info*, then *Run anyway*.

**Any computer, in a browser:** [download the files](https://github.com/ianmadez/undersong/archive/refs/heads/main.zip), unzip them, and open `undersong.html`. This needs an internet connection and WebGL 2, and it can't host a room.

## What's out there

| | |
|---|---|
| ![Three Tidewrights leaving footprints](docs/img/walk.jpg) | ![A murrow at the surface](docs/img/murrow.jpg) |
| **Play with up to 7 friends.** Walk out together, ride behind each other, or get each other eaten. | **Murrows with tempers.** Each has a name, a territory and a song you learn by riding it. |
| ![The Flicker in flight](docs/img/flicker.jpg) | ![Light falling into a cave](docs/img/cave.jpg) |
| **The Flicker.** The Assay left it at their camp. Fly high, because murrows hear it down low. | **Reef mountains.** Caves full of skylode, and the only shelter from a sandstorm or a killing cold. |

![Night under the Creditor](docs/img/night.jpg)

## Controls

Keyboard, controllers and touch all work, and the game switches to whichever you use.

| | Keyboard and mouse | Controller (Xbox names) |
|---|---|---|
| Walk, or steer a murrow | W A S D, or A / D | Left stick |
| Look | Mouse | Right stick |
| Drift-step (quiet) | Hold Shift | LT |
| Run | Hold Space | RT |
| Call a murrow, get in the ship, jump off | E | X |
| In the ship: rise, or climb out while it sits | Hold E, or tap E | Hold X, or tap X |
| Ride with a friend: press while they call or ride a murrow nearby | E | X |
| Strike on the heartbeat | Space or click | RT |
| Break off a call, at your own risk | E | B |
| Spur / soothe a murrow | W / S | RT / LT |
| Jump your murrow over another one, once you hold 90% of its song | Space | RB |
| Lift coil | Hold Q | A |
| Bang the staff | F or click | RB |
| Flicker: feed it a crystal, or hammer a mountain | F | RB on foot, Y in the ship |
| Film camera, while riding | C | Right stick click |
| Journal: every murrow you have met, and the way back | J | View |
| Emote wheel | Hold T | D-pad up |
| Call for a rope from a hole, or throw one to a friend, in a room | H | D-pad left |
| Mark a place; again to take it back | G | D-pad right |
| Mark a murrow's ground, to find it again | Hold G | Hold D-pad right |
| Microphone, in a room | V | D-pad down |
| Challenge a rider to a race, in a room | R | Y, while riding |
| Pause / mute | P or Esc / M | Start |

On a touch screen, the left thumb walks, the right thumb looks, and buttons do the rest.

## Play together

Up to eight people on the same Wi-Fi, or on the same private network (Hamachi, Tailscale).

1. One person opens the exe and chooses **Host a room**. If Windows asks, allow private networks.
2. Everyone else opens the address it shows in a browser and types the code. An iPad works too. Other exe players can choose **Join a room**.

The address and code are on the pause screen. If you drop out or leave, choose **Go back to room** on the title and you return to the spot where you stood. The room waits five minutes for its host.

Rooms are kept. **Host a room** lists the ones you have opened, and **Join a room** lists the ones you have been in, so you can carry on with the same one another day.

If a friend falls down a hole, they press H to call for a rope and you press H to throw yours.

Ride behind a friend, race through the gates, ram their murrow, or drum it away from them.

## Credits

Journal lettering: [Jim Nightshade](https://fonts.google.com/specimen/Jim+Nightshade) by Astigmatic, SIL Open Font License.

The murrow's voice: cut from a recording of a recreated Parasaurolophus call.

Title music: *Egyptian meditation music* by brandon75689, CC0, from [OpenGameArt](https://opengameart.org/content/egyptian-meditation-music).

## Building it

The game is plain JavaScript and three.js with no build step. The Windows app is Rust: install [Rust](https://rustup.rs) and run `app/build.bat`. How everything works is in [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md), and the story is in [LORE.md](LORE.md).
