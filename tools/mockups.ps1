# Renders the rain (dark and light "Ink", warm and cold cache), lays mockup.html over it,
# then tiles the shots into docs/mockup-palettes.png and docs/mockup-glass.png.
# .\mockups.ps1   (software WebGL in headless Edge; about a minute)
$root = Split-Path $PSScriptRoot
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$shots = Join-Path $PSScriptRoot 'shots'
$prof = Join-Path $PSScriptRoot '.edge-profile'
New-Item -ItemType Directory -Force $shots | Out-Null
$W = 1280; $H = 720
function Save-Shot([string] $page, [string] $query, [string] $name) {
  $url = "file:///$(((Join-Path $PSScriptRoot $page) -replace '\\', '/'))?$query"
  & $edge --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --virtual-time-budget=8000 `
    --allow-file-access-from-files --user-data-dir="$prof" --hide-scrollbars --window-size="$W,$H" `
    --screenshot="$shots\$name.png" $url 2>&1 | Out-Null
}
# The rain behind the mock, default settings (very-dense), gauge at 35% of the threshold
Save-Shot 'rain-preview.html' "w=$W&h=$H&fill=0.35&state=4" 'bg-dark'
Save-Shot 'rain-preview.html' "w=$W&h=$H&fill=0.35&state=2" 'bg-light'
Save-Shot 'rain-preview.html' "w=$W&h=$H&fill=0.35&state=5" 'bg-dark-cold'
Save-Shot 'rain-preview.html' "w=$W&h=$H&fill=0.35&state=3" 'bg-light-cold'
# Palettes: the three dark ones over the green rain, the three light ones over the ink rain
$pals = @()
foreach ($p in 'phosphor', 'operator', 'amber') { Save-Shot 'mockup.html' "bg=shots/bg-dark.png&mode=dark&pal=$p&look=forced&veil=0.7" "mk-$p"; $pals += "mk-$p" }
foreach ($p in 'ink', 'ledger', 'manila') { Save-Shot 'mockup.html' "bg=shots/bg-light.png&mode=light&pal=$p&look=forced&veil=0.55" "mk-$p"; $pals += "mk-$p" }
# Cold cache, default palettes
Save-Shot 'mockup.html' 'bg=shots/bg-dark-cold.png&mode=dark&tag=Dark: cold cache (cyan)' 'mk-dark-cold'
Save-Shot 'mockup.html' 'bg=shots/bg-light-cold.png&mode=light&tag=Light: cold cache (violet)' 'mk-light-cold'# Glass: the veil setting on auto (the mean of the dark and light opacities)
$veils = @(@('transparent', 0.35), @('clear', 0.485), @('normal', 0.625), @('frosted', 0.77))
foreach ($v in $veils) {
  Save-Shot 'mockup.html' "bg=shots/bg-dark.png&mode=dark&veil=$($v[1])&tag=veil $($v[0]) ($($v[1]))" "gl-d-$($v[0])"
  Save-Shot 'mockup.html' "bg=shots/bg-light.png&mode=light&veil=$($v[1])&tag=veil $($v[0]) ($($v[1]))" "gl-l-$($v[0])"
}
$glass = 'gl-d-transparent', 'gl-d-clear', 'gl-d-normal', 'gl-d-frosted', 'gl-l-transparent', 'gl-l-clear', 'gl-l-normal', 'gl-l-frosted'
python -I (Join-Path $PSScriptRoot 'tile.py') $shots (Join-Path $root 'docs\mockup-palettes.png') 3 @pals
python -I (Join-Path $PSScriptRoot 'tile.py') $shots (Join-Path $root 'docs\mockup-cold.png') 2 mk-dark-cold mk-light-cold
python -I (Join-Path $PSScriptRoot 'tile.py') $shots (Join-Path $root 'docs\mockup-glass.png') 4 @glass
Get-Item (Join-Path $root 'docs\mockup-*.png') | Select-Object Name, Length
