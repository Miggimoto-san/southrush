# Builds SouthRush.exe for Windows with the compiler that comes with Windows: the bundled page goes inside the program.
param([string]$Out = "$(Split-Path (Split-Path $PSScriptRoot))\SouthRush.exe")
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot)
& "$root\tools\bundle.ps1"
# The program runs as long as the game is open. Then the old file steps aside, and the new one takes its place.
$old = $Out -replace '\.exe$', '.old.exe'
if (Test-Path $old) { try { [IO.File]::Delete($old) } catch { } }
if (Test-Path $Out) { try { [IO.File]::Open($Out, 'Open', 'ReadWrite', 'None').Close() } catch { if (Test-Path $old) { $old = $Out -replace '\.exe$', "-$(Get-Date -Format HHmmss).old.exe" }; [IO.File]::Move($Out, $old) } }
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /optimize+ /codepage:65001 "/out:$Out" "/win32icon:$root\src\southrush.ico" "/resource:$root\dist\southrush.html,southrush.html" /r:System.Windows.Forms.dll "$PSScriptRoot\launcher.cs"
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
[IO.File]::WriteAllText("$(Split-Path $Out)\SHA256.txt", (Get-FileHash $Out -Algorithm SHA256).Hash.ToLower() + "  SouthRush.exe`r`n", (New-Object Text.UTF8Encoding $false))
"Built $Out"