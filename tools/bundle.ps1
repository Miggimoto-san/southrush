# Puts the game into one single page, dist\southrush.html. Every platform packs this same page.
param([string]$Out = "$(Split-Path $PSScriptRoot)\dist\southrush.html")
$ErrorActionPreference = 'Stop'
$src = "$(Split-Path $PSScriptRoot)\src"
$html = [IO.File]::ReadAllText("$src\index.html")
foreach ($n in 'logo.js', 'folk.js', 'hero.js', 'sound.js', 'world.js', 'life.js', 'boss.js', 'items.js', 'treats.js', 'things.js', 'rush.js') { $html = $html.Replace("<script src=`"$n`"></script>", "<script>`n" + [IO.File]::ReadAllText("$src\$n") + "</script>") }
$html = $html.Replace('href="southrush.ico"', 'href="data:image/x-icon;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes("$src\southrush.ico")) + '"')
if ($html -match '<script src=') { throw 'A script was not put into the page' }
if ($html -match 'https?://') { throw 'The game must not contain web addresses' }
New-Item -ItemType Directory -Force (Split-Path $Out) | Out-Null
[IO.File]::WriteAllText($Out, $html, (New-Object Text.UTF8Encoding $false))
"Bundled $Out"