# Builds the browser version into the folder docs: the game page, its icons and the small helper that keeps it playable offline.
# GitHub Pages can show exactly this folder. Any other web space works as well.
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot)
. "$root\tools\pack.ps1"
& "$root\tools\bundle.ps1"
$out = "$root\docs"; New-Item -ItemType Directory -Force $out | Out-Null
$html = [IO.File]::ReadAllText("$root\dist\southrush.html")
$at = $html.IndexOf('</title>'); if ($at -lt 0) { throw 'The page has no title' }
$html = $html.Insert($at + 8, "`n" + [IO.File]::ReadAllText("$PSScriptRoot\southrush.html").Replace("`r`n", "`n").TrimEnd() + "`n<script>`n" + [IO.File]::ReadAllText("$PSScriptRoot\offline.js").Replace("`r`n", "`n").TrimEnd() + "`n" + [IO.File]::ReadAllText("$PSScriptRoot\count.js").Replace("`r`n", "`n").TrimEnd() + "`n</script>")
[IO.File]::WriteAllText("$out\index.html", $html, $utf8)
[IO.File]::WriteAllText("$out\manifest.webmanifest", [IO.File]::ReadAllText("$PSScriptRoot\manifest.webmanifest").Replace("`r`n", "`n"), $utf8)
$png = [IO.File]::ReadAllBytes("$root\src\southrush.png")
[IO.File]::WriteAllBytes("$out\icon-192.png", (New-IconPng $png 192))
[IO.File]::WriteAllBytes("$out\icon-512.png", (New-IconPng $png 512))
[IO.File]::WriteAllBytes("$out\icon-full.png", (New-IconPng $png 512 .72 '#1b2350'))
[IO.File]::WriteAllBytes("$out\icon-apple.png", (New-IconPng $png 180 .9 '#1b2350'))
# a new page gets a new name for its store, so every update reaches the player
$mark = (Get-FileHash "$out\index.html" -Algorithm SHA256).Hash.Substring(0, 12).ToLower()
[IO.File]::WriteAllText("$out\sw.js", [IO.File]::ReadAllText("$PSScriptRoot\sw.js").Replace("`r`n", "`n").Replace('@@MARK@@', $mark), $utf8)
"Built $out ($mark)"
