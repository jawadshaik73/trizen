<#
.SYNOPSIS
  Step-by-step launcher for CraftBridge Service Provider Onboarding Portal.
.DESCRIPTION
  Verifies Node.js, ensures .env files and node_modules exist, builds backend,
  starts both Backend (port 5000) and Frontend (port 5173), polls /api/health,
  and cleans up background jobs on exit.
#>

param(
  [switch]$RunTests,
  [switch]$SkipBuild
)

$ErrorActionPreference = 'Stop'
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RootDir

Write-Host '================================================================' -ForegroundColor Green
Write-Host '  CraftBridge - Service Provider Onboarding Portal Launcher' -ForegroundColor Green
Write-Host '================================================================' -ForegroundColor Green

Write-Host "`n[Step 1/6] Checking Node.js and npm..."
$nodeVer = & node -v
$npmVer = & npm -v
Write-Host "  Node: $nodeVer | npm: $npmVer"

Write-Host "`n[Step 2/6] Verifying environment files..."
if (-not (Test-Path 'backend\.env')) {
  Copy-Item 'backend\.env.example' 'backend\.env'
  Write-Host '  Created backend\.env from example'
} else {
  Write-Host '  Found backend\.env'
}
if (-not (Test-Path 'frontend\.env')) {
  Copy-Item 'frontend\.env.example' 'frontend\.env'
  Write-Host '  Created frontend\.env from example'
} else {
  Write-Host '  Found frontend\.env'
}

Write-Host "`n[Step 3/6] Checking node_modules..."
if (-not (Test-Path 'backend\node_modules')) {
  Write-Host '  Installing backend dependencies...'
  & npm --prefix backend install
}
if (-not (Test-Path 'frontend\node_modules')) {
  Write-Host '  Installing frontend dependencies...'
  & npm --prefix frontend install
}
Write-Host '  Dependencies verified.'

if ($RunTests) {
  Write-Host "`n[Step 4/6] Running backend integration tests..."
  & npm --prefix backend test
  if ($LASTEXITCODE -ne 0) { throw 'Backend tests failed.' }
} else {
  Write-Host "`n[Step 4/6] Skipping test suite (pass -RunTests to include)."
}

if (-not $SkipBuild) {
  Write-Host "`n[Step 5/6] Building backend & frontend..."
  & npm --prefix backend run build
  if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }
  & npm --prefix frontend run build
  if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
} else {
  Write-Host "`n[Step 5/6] Skipping builds (pass without -SkipBuild to rebuild)."
}

Write-Host "`n[Step 6/6] Starting Backend API (5000) & Frontend Dev Server (5173)..."
$backendProc = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npm --prefix backend run dev' -WorkingDirectory $RootDir -PassThru -NoNewWindow
$frontendProc = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npm --prefix frontend run dev' -WorkingDirectory $RootDir -PassThru -NoNewWindow

try {
  $healthy = $false
  for ($i = 0; $i -lt 30; $i++) {
    try {
      $resp = Invoke-RestMethod -Uri 'http://127.0.0.1:5000/api/health' -TimeoutSec 2
      if ($resp.success) {
        $healthy = $true
        break
      }
    } catch {}
    Start-Sleep -Milliseconds 500
  }

  if ($healthy) {
    Write-Host "`n[READY] Backend healthy! Database mode: $($resp.data.database.mode)" -ForegroundColor Green
  } else {
    Write-Warning 'Backend health endpoint did not respond within 15 seconds. Check terminal output above.'
  }

  Write-Host "`nOpen these URLs in your browser:" -ForegroundColor Yellow
  Write-Host '  Frontend UI   : http://localhost:5173'
  Write-Host '  Swagger Docs  : http://localhost:5000/api-docs'
  Write-Host '  Health Check  : http://localhost:5000/api/health'
  Write-Host "`nPress Ctrl+C to stop both servers."

  while (-not $backendProc.HasExited -and -not $frontendProc.HasExited) {
    Start-Sleep -Seconds 1
  }
} finally {
  if ($backendProc -and -not $backendProc.HasExited) { Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue }
  if ($frontendProc -and -not $frontendProc.HasExited) { Stop-Process -Id $frontendProc.Id -Force -ErrorAction SilentlyContinue }
  Write-Host "`nStopped CraftBridge servers."
}
