# Renders a rain-preview.html frame (or any page of tools/) to PNG with headless Edge.
# .\rain-shoot.ps1 -Name dark -Query 'fill=0.35'                 -> shots\dark.png
# .\rain-shoot.ps1 -Name ink -Query 'scene=light&fill=0.35'      -> shots\ink.png (light "Ink")
# .\rain-shoot.ps1 -Name web -Page ..\web-version\index.html -Dark   (system in dark mode; light by default)
param(
  [Parameter(Mandatory)] [string] $Name,
  [string] $Query = '',
  [string] $Page = 'rain-preview.html',
  [int] $Width = 1280,
  [int] $Height = 720,
  [switch] $Dark
)
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$file = ((Resolve-Path (Join-Path $PSScriptRoot $Page)).Path -replace '\\', '/')
$out = Join-Path $PSScriptRoot 'shots'
New-Item -ItemType Directory -Force $out | Out-Null
$url = "file:///$file`?w=$Width&h=$Height&$Query"
# A profile of its own for the forced dark mode (a shared one makes Edge skip the shot)
$prof = Join-Path $PSScriptRoot $(if ($Dark) { '.edge-profile-dark' } else { '.edge-profile' })
$scheme = if ($Dark) { @('--force-dark-mode') } else { @() }  # headless Edge shows light by default
& $edge --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --virtual-time-budget=8000 @scheme `
  --allow-file-access-from-files --user-data-dir="$prof" --hide-scrollbars `
  --window-size="$Width,$Height" --screenshot="$out\$Name.png" $url 2>&1 | Out-Null
Get-Item "$out\$Name.png" | Select-Object Name, Length
