# SouthRush in the browser

`build.ps1` writes the browser version into [`docs`](../../docs): one page, a few icons, a manifest for the home screen and a small helper (`sw.js`) that keeps the game on the device, so it also starts without internet. GitHub Pages shows this folder.

- The page asks no other server for anything; a rule in its head forbids it.
- Records and settings stay in the browser of the player.
- Touch: left half jump, right half strike, buttons for treasure and pause. Phones, tablets and computers use the same page.
