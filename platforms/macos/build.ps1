# Builds SouthRush-macOS.tar.gz with SouthRush.app inside, for Apple silicon and Intel. Works on Windows, needs no Mac.
param([string]$Out = "$(Split-Path (Split-Path $PSScriptRoot))\SouthRush-macOS.tar.gz")
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot)
. "$root\tools\pack.ps1"
& "$root\tools\bundle.ps1"
if ([IO.File]::ReadAllText("$root\platforms\windows\launcher.cs") -notmatch 'AssemblyVersion\("(\d+\.\d+\.\d+)') { throw 'No version found' }
$plist = $utf8.GetBytes([IO.File]::ReadAllText("$PSScriptRoot\Info.plist").Replace("`r`n", "`n").Replace('@@VERSION@@', $Matches[1]))
# The icon file of macOS is a list of PNG pictures: name, length, picture
$png = [IO.File]::ReadAllBytes("$root\src\southrush.png"); $body = New-Object IO.MemoryStream
$long = { param($n) $x = [BitConverter]::GetBytes([int]$n); [Array]::Reverse($x); , $x }
foreach ($p in @('ic07', 128), @('ic08', 256), @('ic09', 512)) { $d = New-IconPng $png $p[1] .9; $n = [Text.Encoding]::ASCII.GetBytes($p[0]); $body.Write($n, 0, 4); $l = & $long ($d.Length + 8); $body.Write($l, 0, 4); $body.Write($d, 0, $d.Length) }
$icns = New-Object IO.MemoryStream; $icns.Write([Text.Encoding]::ASCII.GetBytes('icns'), 0, 4); $l = & $long ($body.Length + 8); $icns.Write($l, 0, 4); $body.WriteTo($icns)
$app = 'SouthRush/SouthRush.app/Contents'
Write-TarGz $Out @(
  @{ Name = "$app/Info.plist"; Data = $plist }
  @{ Name = "$app/PkgInfo"; Data = $utf8.GetBytes('APPL????') }
  @{ Name = "$app/MacOS/SouthRush"; Data = (Get-TextBytes "$PSScriptRoot\SouthRush"); Run = $true }
  @{ Name = "$app/Resources/southrush.html"; Data = [IO.File]::ReadAllBytes("$root\dist\southrush.html") }
  @{ Name = "$app/Resources/SouthRush.icns"; Data = $icns.ToArray() }
  @{ Name = 'SouthRush/READ-ME.txt'; Data = (Get-TextBytes "$PSScriptRoot\READ-ME.txt") }
  @{ Name = 'SouthRush/LICENSE'; Data = (Get-TextBytes "$root\LICENSE") })
"Built $Out"
