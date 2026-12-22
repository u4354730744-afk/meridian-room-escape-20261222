# The Tidekeeper's Observatory — a harbor escape room

[![make.fun · best escape room](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/u4354730744-afk/meridian-room-escape-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/u4354730744-afk/meridian-room-escape-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A quiet room at the edge of the harbor holds one last tide before the door opens. Explore the richly illustrated observatory, follow the old chart, wake the stopped instrument, and release the oak door.

Open [game/index.html](game/index.html) in desktop Chrome or serve it from any static HTTP server. The complete game is local HTML, CSS, JavaScript, and original SVG art. There is no build step, remote library, or network request.

## Play

Count the gulls, beacon, and stars in the order named on the tide chart. Enter the three counts on the desk keypad; its winding key is one piece of the clock mechanism. Search the rug for a square crank and use it to lift the floor vent. Fit the copper bridge found there, oil from the ship bottle, and the desk key to wake the chronometer.

The telescope holds a lens for the chart. Bring it to the chart to reveal a three-bearing route, then set that sequence on the moving tide compass. The lamp's brass pin reaches the final spring latch. Pull the harbor door's ring to escape.

Fourteen separate hotspots cover the room. Hover or focus to find an object; every search, lock, and item attempt responds in the journal. The inventory stays beside the room on desktop and directly below it on a phone. Select any of the six finds to inspect it, then select a room object to try it there. Used or unsuitable items are never consumed.

Wrong keypad codes and compass bearings explain how to retry. The keypad accepts its on-screen buttons or keyboard digits, Enter, and Backspace. The direction controls work by touch, click, or arrow keys. Three hint tiers step from a nudge to the full route. A running clock and move counter track the attempt; the escape screen gives elapsed time, steps, hint count, and up to three stars. Restart clears the room and starts another run.

The one-frame room contains exactly three locks: a numeric desk cipher, a directional tide compass, and the final door latch. Observation, code deduction, item use, a hidden chart route, and sequence setting each contribute to the escape.

## Entry files

- `game/` contains the static room, responsive interface, puzzle state, and original observatory artwork.
- `main.ts` checks the hand-in images, copies the game and captures, and rebuilds the official dossier.
- `vendor/makefun-game.ts` is the byte-identical helper supplied by the current kit.
- `screenshots/` holds four unedited browser captures, with the complete room first.
- `LICENSE` applies the MIT license.

License: MIT.
