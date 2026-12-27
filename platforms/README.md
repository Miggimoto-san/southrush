# Platforms

| System | State | Folder |
|---|---|---|
| Windows 10 and 11 | ready | [windows](windows) |
| macOS | planned | [macos](macos) |
| Linux | planned | [linux](linux) |
| Browser, computer and phone | planned | |

The game itself lives in [`src`](../src) and is the same everywhere: one page, drawn on a canvas, with all sound made on the spot. `tools/bundle.ps1` puts it into a single file, `dist/southrush.html`. A platform folder holds only the small program around it, never a copy of the game.

## What the program around the page has to do

1. **Open the page** in a window of its own, with the address ending in `#app`. This tells the page that a launcher is there.
2. **Allow music from the start**, before the first click.
3. **Keep records and settings** in a fixed place on the computer. The page stores them itself (localStorage), so the window needs a lasting profile and the page always the same address.
4. **Stay offline.** The window gets no internet access.
5. **Open links outside the game.** The page has no web addresses. On a click its window title changes for 0.9 seconds to `SouthRush > GitHub`, `SouthRush > YouTube` or `SouthRush > Reddit`; the program then opens the matching fixed address in the normal browser.

## Rules for the game code

- Nothing in `src` may depend on one system. System-specific code belongs into `platforms`.
- Fonts: Windows has "Segoe UI Black". Other systems need an equally heavy font. To check on each system: titles, class cards and the numbers in the game.
- Keys: only keys that exist on every keyboard; no Ctrl, Alt or Cmd.