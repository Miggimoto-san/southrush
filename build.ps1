# Builds SouthRush for this computer (Windows for now). Uses only tools that come with Windows.
# Start it with:  powershell -NoProfile -ExecutionPolicy Bypass -File build.ps1
param([string]$Out = "$PSScriptRoot\SouthRush.exe")
& "$PSScriptRoot\platforms\windows\build.ps1" -Out $Out