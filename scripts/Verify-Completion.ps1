param([switch]$InstallDependencies,[switch]$Database)
$ErrorActionPreference='Stop'
$Root=Split-Path -Parent $PSScriptRoot
function Check($Step){if($LASTEXITCODE -ne 0){throw "$Step failed (exit $LASTEXITCODE)."}}
$oldSource=$env:VITE_DIRECTORY_SOURCE
$oldAdmin=$env:VITE_ADMIN_DEMO_ENABLED
Push-Location $Root
try {
    Set-Location "$Root\backend"
    if($InstallDependencies){npm.cmd ci;Check 'Backend dependencies'}
    npm.cmd test
    Check 'Backend tests'
    node --test tests/admin-demo.node.mjs tests/admin-completion.node.mjs
    Check 'Admin security tests'
    Set-Location "$Root\frontend"
    if($InstallDependencies){npm.cmd ci;Check 'Frontend dependencies'}
    node --test tests/*.test.mjs
    Check 'Frontend tests'
    $env:VITE_DIRECTORY_SOURCE='api'
    $env:VITE_ADMIN_DEMO_ENABLED='true'
    npm.cmd run build -- --mode pwa-local
    Check 'Opt-in build'
    if($Database){
        Set-Location $Root
        $files=Get-ChildItem '.\tests\database\*.sql' | Where-Object {$_.Name -match '^00[1-9]_'} | Sort-Object Name
        foreach($file in $files){
            Write-Host "Running $($file.Name) (local database, rollback-only test)"
            if($file.Name -eq '007_general_constraints_test.sql'){
                psql.exe -h localhost -p 5432 -U postgres -d abhoy_dev -X -v ON_ERROR_STOP=1 -v mutable_demo=true -f $file.FullName
            }else{
                psql.exe -h localhost -p 5432 -U postgres -d abhoy_dev -X -v ON_ERROR_STOP=1 -f $file.FullName
            }
            Check $file.Name
        }
    }
    Write-Host 'Requested automated checks passed. Browser/device acceptance still required.' -ForegroundColor Green
}finally{
    $env:VITE_DIRECTORY_SOURCE=$oldSource
    $env:VITE_ADMIN_DEMO_ENABLED=$oldAdmin
    Pop-Location
}
