# THE MERIDIAN ROOM

An original single-room browser escape game. Search the room, read the hidden clue, solve the keypad safe, use its brass key on the false book, align the meridian dial, and build the final door token from what you found.

Open `game/index.html` directly in a desktop browser. It is static HTML, CSS, and JavaScript with no network requests and no build step. The room scales for narrow screens and keeps the inventory bar visible.

Click every object for feedback. Click an inventory item to inspect it. The Hint button cycles through three tiers. Restart begins a fresh run.

The six-step chain is visible in the room. The first clue is the tiny note over the desk. The safe accepts `314`. The meridian dial accepts `241`. The final door requires the blue chip and copper wire to form a door token.

The project includes the unchanged make.fun dossier helper at `vendor/makefun-game.ts` and a `main.ts` exporter for the kit CLI. Screenshots are browser renders stored in `screenshots/`.

License: MIT.
