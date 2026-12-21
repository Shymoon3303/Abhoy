param([switch]$ApplicationPassed,[switch]$DatabasePassed,[switch]$HttpPassed,[switch]$BrowserPassed,[switch]$DevicePassed)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
if(-not ($ApplicationPassed -and $DatabasePassed -and $HttpPassed -and $BrowserPassed)){throw 'Complete automated, database, HTTP, and browser checks first. Do not mark unchecked work as accepted.'}
$ctxPath=Join-Path $root 'docs\PROJECT_CONTEXT.md'
$logPath=Join-Path $root 'docs\development-log.md'
$ctx=Get-Content -LiteralPath $ctxPath -Raw -Encoding UTF8
$log=Get-Content -LiteralPath $logPath -Raw -Encoding UTF8
$marker='## Local completion acceptance - December 21, 2026'
if($ctx.Contains($marker) -or $log.Contains($marker)){throw 'Acceptance already recorded. Review manually.'}
if(([regex]::Matches($ctx,'Revision 2\.7 \|')).Count -ne 1){throw 'Expected one Revision 2.7 header; review without overwriting newer context.'}
$device=if($DevicePassed){'Actual-device checklist developer-confirmed.'}else{'Actual-device checklist outstanding.'}
$entry=@(
    '',
    $marker,
    '',
    '- Local completion package: enhanced synthetic admin data and review history, credential-change invalidation, location sharing and opt-in offline summary.',
    '- Application automated tests, SQL regression, live HTTP and browser checklist developer-confirmed.',
    "- $device",
    '- Original prototype safety boundaries remain active; public real data and calling disabled.',
    '- See docs/testing/05-local-completion-acceptance.md.',
    '- Next: resolve any device issues, complete team review and approve only the academic prototype. Production emergency use and deployment are separate.'
) -join "`r`n"
$enc=[System.Text.UTF8Encoding]::new($false)
$ctx=$ctx.Replace('Revision 2.7 |','Revision 2.8 |')
[System.IO.File]::WriteAllText($ctxPath,$ctx.TrimEnd()+"`r`n"+$entry+"`r`n",$enc)
[System.IO.File]::WriteAllText($logPath,$log.TrimEnd()+"`r`n"+$entry+"`r`n",$enc)
Write-Host 'Acceptance recorded. Review Git diff before commit.' -ForegroundColor Green
