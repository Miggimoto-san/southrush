# Platforms

| System | State | Folder |
|---|---|---|
| Windows 10 and 11 | ready | [windows](windows) |
| macOS | built, not yet tried on a Mac | [macos](macos) |
| Linux | built, not yet tried on many systems | [linux](linux) |
| Browser, computer and phone | ready | [web](web) |

`build.ps1 -All` in the main folder builds all of them on Windows.

The game itself lives in [`src`](../src) and is the same everywhere: one page, drawn on a canvas, with all sound made on the spot. `tools/bundle.ps1` puts it into a single file, `dist/southrush.html`. A platform folder holds only the small program around it, never a copy of the game.

## What the program around the page has to do

1. **Open the page** in a window of its own. An address ending in `#app` tells the page that the launcher takes care of links.
2. **Allow music from the start**, before the first click.
3. **Keep records and settings** in a fixed place on the computer. The page stores them itself (localStorage), so the window needs a lasting profile and the page always the same address.
4. **Stay offline.** The page loads nothing from outside. Only the browser version counts anonymously how often it is played ([how](web/README.md)). On Windows the window gets no internet access at all.
5. **Open links outside the game.** The page has no web addresses. On a click its window title changes for 0.9 seconds to `SouthRush > GitHub`, `SouthRush > YouTube` or `SouthRush > Reddit`; the Windows program then opens the matching fixed address in the normal browser. Without `#app` (browser, Linux, macOS) the page opens the link in a new tab by itself, and only on a click.

## Rules for the game code

- Nothing in `src` may depend on one system. System-specific code belongs into `platforms`.
- Fonts: Windows has "Segoe UI Black". Other systems use their own system font in its heaviest weight. To check on each system: titles, class cards and the numbers in the game.
- Keys: only keys that exist on every keyboard; no Ctrl, Alt or Cmd.
- Fingers: everything must work with taps alone, and every page must fit 360 x 640 and 640 x 360 without cutting anything off.