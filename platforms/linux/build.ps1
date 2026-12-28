# Builds SouthRush-Linux.tar.gz: the game page, a start script and the icon. Works on Windows, needs no Linux.
param([string]$Out = "$(Split-Path (Split-Path $PSScriptRoot))\SouthRush-Linux.tar.gz")
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot)
. "$root\tools\pack.ps1"
& "$root\tools\bundle.ps1"
Write-TarGz $Out @(
  @{ Name = 'SouthRush/southrush.sh'; Data = (Get-TextBytes "$PSScriptRoot\southrush.sh"); Run = $true }
  @{ Name = 'SouthRush/add-to-menu.sh'; Data = (Get-TextBytes "$PSScriptRoot\add-to-menu.sh"); Run = $true }
  @{ Name = 'SouthRush/southrush.html'; Data = [IO.File]::ReadAllBytes("$root\dist\southrush.html") }
  @{ Name = 'SouthRush/southrush.png'; Data = (New-IconPng ([IO.File]::ReadAllBytes("$root\src\southrush.png")) 256) }
  @{ Name = 'SouthRush/READ-ME.txt'; Data = (Get-TextBytes "$PSScriptRoot\READ-ME.txt") }
  @{ Name = 'SouthRush/LICENSE'; Data = (Get-TextBytes "$root\LICENSE") })
"Built $Out"
