$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$webDir = Join-Path $root "apps\web"
$previewDirName = ".next-preview"
$nextDir = Join-Path $webDir $previewDirName

function Remove-PathIfExists {
  param(
    [string]$TargetPath,
    [switch]$NonBlocking
  )

  if (-not (Test-Path $TargetPath)) {
    return
  }

  try {
    Remove-Item -LiteralPath $TargetPath -Recurse -Force -ErrorAction Stop
  } catch {
    if ($NonBlocking) {
      Write-Warning "Skipped locked path: $TargetPath"
      return
    }

    throw
  }
}

Write-Host "Checking port 3000..."
$listeners = @(Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue)
foreach ($listener in $listeners) {
  if ($listener.OwningProcess) {
    try {
      Stop-Process -Id $listener.OwningProcess -Force -ErrorAction Stop
      Write-Host "Stopped process on port 3000: $($listener.OwningProcess)"
    } catch {
      Write-Warning "Could not stop process $($listener.OwningProcess): $($_.Exception.Message)"
    }
  }
}

if (Test-Path $nextDir) {
  Write-Host "Refreshing stale preview output..."

  $pathsToReset = @(
    (Join-Path $nextDir "server"),
    (Join-Path $nextDir "static"),
    (Join-Path $nextDir "diagnostics"),
    (Join-Path $nextDir "types"),
    (Join-Path $nextDir "cache\webpack"),
    (Join-Path $nextDir "cache\.previewinfo"),
    (Join-Path $nextDir "cache\.rscinfo"),
    (Join-Path $nextDir "BUILD_ID"),
    (Join-Path $nextDir "app-build-manifest.json"),
    (Join-Path $nextDir "app-path-routes-manifest.json"),
    (Join-Path $nextDir "build-manifest.json"),
    (Join-Path $nextDir "export-marker.json"),
    (Join-Path $nextDir "images-manifest.json"),
    (Join-Path $nextDir "next-minimal-server.js.nft.json"),
    (Join-Path $nextDir "next-server.js.nft.json"),
    (Join-Path $nextDir "package.json"),
    (Join-Path $nextDir "prerender-manifest.json"),
    (Join-Path $nextDir "react-loadable-manifest.json"),
    (Join-Path $nextDir "required-server-files.json"),
    (Join-Path $nextDir "routes-manifest.json"),
    (Join-Path $nextDir "trace")
  )

  foreach ($path in $pathsToReset) {
    Remove-PathIfExists -TargetPath $path -NonBlocking
  }
}

Write-Host "Building @emotion-friend/web..."
$env:NEXT_DIST_DIR = $previewDirName
npm.cmd run build -w @emotion-friend/web
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

Write-Host "Starting @emotion-friend/web on port 3000..."
$logDir = Join-Path $root ".codex-temp"
if (-not (Test-Path $logDir)) {
  New-Item -ItemType Directory -Path $logDir | Out-Null
}

$startOutLog = Join-Path $logDir "preview-start.out.log"
$startErrLog = Join-Path $logDir "preview-start.err.log"
Remove-PathIfExists -TargetPath $startOutLog -NonBlocking
Remove-PathIfExists -TargetPath $startErrLog -NonBlocking

$startScript = "`$env:NEXT_DIST_DIR = '$previewDirName'; npm.cmd run start -w @emotion-friend/web -- --hostname 0.0.0.0 --port 3000"
$proc = Start-Process `
  -FilePath "powershell.exe" `
  -ArgumentList "-NoProfile", "-Command", $startScript `
  -WorkingDirectory $root `
  -RedirectStandardOutput $startOutLog `
  -RedirectStandardError $startErrLog `
  -PassThru `
  -WindowStyle Hidden

$deadline = (Get-Date).AddSeconds(20)
do {
  Start-Sleep -Milliseconds 500
  $listener = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
  if ($listener) {
    Write-Host "Preview ready on http://localhost:3000 (PID $($proc.Id))"
    exit 0
  }
} while ((Get-Date) -lt $deadline -and -not $proc.HasExited)

Write-Warning "Preview process did not stay attached to port 3000."
if (Test-Path $startOutLog) {
  Get-Content $startOutLog -Tail 40
}
if (Test-Path $startErrLog) {
  Get-Content $startErrLog -Tail 40
}
exit 1
