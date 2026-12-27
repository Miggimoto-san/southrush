# Builds SouthRush. Uses only tools that come with Windows.
# Windows version:  powershell -NoProfile -ExecutionPolicy Bypass -File build.ps1
# All versions (Windows, Linux, macOS and the browser version in docs):  the same line with -All at the end
param([string]$Out = "$PSScriptRoot\SouthRush.exe", [switch]$All)
$ErrorActionPreference = 'Stop'
& "$PSScriptRoot\platforms\windows\build.ps1" -Out $Out
if ($All) {
  & "$PSScriptRoot\platforms\linux\build.ps1"
  & "$PSScriptRoot\platforms\macos\build.ps1"
  & "$PSScriptRoot\platforms\web\build.ps1"
  $sums = foreach ($f in $Out, "$PSScriptRoot\SouthRush-Linux.tar.gz", "$PSScriptRoot\SouthRush-macOS.tar.gz") { (Get-FileHash $f -Algorithm SHA256).Hash.ToLower() + '  ' + (Split-Path $f -Leaf) + "`r`n" }
  [IO.File]::WriteAllText("$PSScriptRoot\SHA256.txt", -join $sums, (New-Object Text.UTF8Encoding $false)) }