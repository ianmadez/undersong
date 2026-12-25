# Sends the game to GitHub. Every Undersong.exe picks it up by itself.
#   powershell -ExecutionPolicy Bypass -File app\push.ps1 "what changed"
# Game files (js, css, assets, page) need only the push. If the program itself changed (app\src and so on)
# this also raises its version, builds it and publishes it as a release.
# Patch notes for a new release go in docs\patch-notes\<version>.md, for example docs\patch-notes\0.7.1.md.
param([Parameter(Mandatory = $true)][string]$Message)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
if (-not $env:CARGO_TARGET_DIR) { $env:CARGO_TARGET_DIR = "$env:LOCALAPPDATA\undersong-build" }
function Assert-Ok($what) { if ($LASTEXITCODE -ne 0) { throw "$what failed, stopped there." } }
function Get-Version { [regex]::Match([IO.File]::ReadAllText("$PWD\app\Cargo.toml"), '(?m)^version = "(.+?)"').Groups[1].Value }

# one broken script would stop the game for everyone
foreach ($f in Get-ChildItem js -Recurse -Filter *.js) { node --check $f.FullName; Assert-Ok "Checking $($f.Name)" }
$page = [IO.File]::ReadAllText("$PWD\undersong.html")
$list = [regex]::Match($page, '(?s)const files=\[(.*?)\];').Groups[1].Value
foreach ($m in [regex]::Matches($list, "'([^']+)'")) { if (-not (Test-Path "$($m.Groups[1].Value).js")) { throw "$($m.Groups[1].Value).js is in the list but missing." } }

# and a script nobody loads stops it just as surely
$all = Get-ChildItem js -Recurse -Filter *.js | ForEach-Object { ($_.FullName.Substring($PWD.Path.Length + 1) -replace '\\', '/') -replace '\.js$', '' }
foreach ($f in $all) { if ($f -ne 'js/core/loading' -and $list -notmatch "'$f'") { throw "$f.js exists but undersong.html does not load it." } }

$program = 'app/src', 'app/Cargo.toml', 'app/Cargo.lock', 'app/build.rs', 'app/tauri.conf.json', 'app/icons'
$tag = "v$(Get-Version)"
$release = -not (git tag -l $tag)
if (-not $release) {
  $release = [bool]((git diff --name-only $tag -- $program) + (git ls-files --others --exclude-standard -- $program))
  if ($release) {
    $old = Get-Version; $n = $old.Split('.'); $new = "$($n[0]).$($n[1]).$([int]$n[2] + 1)"
    foreach ($f in 'app\Cargo.toml', 'app\tauri.conf.json') {
      $t = [IO.File]::ReadAllText("$PWD\$f"); $i = $t.IndexOf("`"$old`"")
      [IO.File]::WriteAllText("$PWD\$f", $t.Remove($i, $old.Length + 2).Insert($i, "`"$new`""))
    }
    $tag = "v$new"
  }
}
if ($release) { Push-Location app; cargo test --release; $r = $LASTEXITCODE; Pop-Location; if ($r -ne 0) { throw 'Tests failed, nothing was sent.' } }

git add -A; Assert-Ok 'git add'
if (git status --porcelain) { git commit -q -m $Message; Assert-Ok 'git commit' }
if ($release) {
  Push-Location app; cargo build --release; $r = $LASTEXITCODE; Pop-Location; if ($r -ne 0) { throw 'The build failed, nothing was sent.' }
}
git push -q origin HEAD:main; Assert-Ok 'git push'
if ($release) {
  $exe = "$env:CARGO_TARGET_DIR\release\undersong.exe"; $out = "$env:CARGO_TARGET_DIR\Undersong"
  New-Item -ItemType Directory -Force $out | Out-Null
  Copy-Item $exe "$out\Undersong.exe" -Force
  $file = "docs\patch-notes\$($tag.Substring(1)).md"
  $words = if (Test-Path $file) { '--notes-file', $file } else { '--notes', $Message }
  gh release create $tag "$out\Undersong.exe" --target (git rev-parse HEAD) --title "Undersong $($tag.Substring(1))" @words; Assert-Ok 'The release'
  git fetch -q --tags origin; Assert-Ok 'git fetch'
  # a running game can be moved aside, not overwritten
  if (Test-Path Undersong.exe) {
    New-Item -ItemType Directory -Force old | Out-Null
    Move-Item Undersong.exe "old\Undersong-before-$($tag.Substring(1))-$(Get-Date -Format yyyyMMdd-HHmmss).old"
  }
  Copy-Item $exe Undersong.exe
  "Released $tag."
}
"Pushed $(git rev-parse --short HEAD)."
