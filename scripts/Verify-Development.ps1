$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
function Check-Exit {
    param([string]$Step)
    if ($LASTEXITCODE -ne 0) { throw "$Step failed (exit $LASTEXITCODE)." }
}
Push-Location $Root
try {
    Set-Location (Join-Path $Root 'backend')
    npm.cmd ci
    Check-Exit 'Backend dependency installation'
    npm.cmd test
    Check-Exit 'Backend regression suite'
    node --test tests/admin-demo.node.mjs
    Check-Exit 'Admin security unit suite'
    Set-Location (Join-Path $Root 'frontend')
    npm.cmd ci
    Check-Exit 'Frontend dependency installation'
    node --test tests/*.test.mjs
    Check-Exit 'Frontend regression suite'
    $env:VITE_DIRECTORY_SOURCE = 'api'
    $env:VITE_ADMIN_DEMO_ENABLED = 'true'
    npm.cmd run build -- --mode pwa-local
    Check-Exit 'Opt-in admin production-build preview'
    Write-Host 'Application tests and build passed. SQL and browser acceptance checks are separate.' -ForegroundColor Green
} finally {
    Pop-Location
}
