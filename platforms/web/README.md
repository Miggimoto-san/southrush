# SouthRush in the browser

`build.ps1` writes the browser version into [`docs`](../../docs): one page, a few icons, a manifest for the home screen and a small helper (`sw.js`) that keeps the game on the device, so it also starts without internet. With internet the page always comes fresh, so everyone plays the newest version at once. GitHub Pages shows this folder.

- The page asks no other server for anything; a rule in its head forbids it.
- Records and settings stay in the browser of the player.
- **Play offline** in the main menu: `offline.js` says whether the game is saved, offers the install window of the browser where there is one, and shows the steps for all others. The other versions do not have this button.
- Touch: left half jump, right half strike, buttons for treasure and pause. Phones, tablets and computers use the same page.
