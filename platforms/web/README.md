# SouthRush in the browser

`build.ps1` writes the browser version into [`docs`](../../docs): one page, a few icons, a manifest for the home screen and a small helper (`sw.js`) that keeps the game on the device, so it also starts without internet. With internet the page always comes fresh, so everyone plays the newest version at once. GitHub Pages shows this folder.

- `count.js` counts plays anonymously: when a run begins, the page fetches `browser.txt` or `homescreen.txt` from the release "counter", and GitHub counts how often each file was fetched. Without internet the play is handed in later. "Do Not Track" and "Global Privacy Control" switch it off.
- The page may ask only its own address and GitHub; a rule in its head forbids everything else.
- Records and settings stay in the browser of the player.
- **Play offline** in the main menu: `offline.js` says whether the game is saved, offers the install window of the browser where there is one, and shows the steps for all others. The other versions do not have this button.
- Touch: left half jump, right half strike, buttons for treasure and pause. Phones, tablets and computers use the same page.
