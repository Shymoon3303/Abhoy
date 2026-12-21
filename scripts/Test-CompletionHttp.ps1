# Read-only, except creating and revoking an administrator session. No provider writes.
$ErrorActionPreference='Stop'
$base='http://127.0.0.1:5000/api'
function Assert($value,$message){if(-not $value){throw $message}}
function Denied($Uri,$Expected,$Headers=@{}){
    try{Invoke-WebRequest -UseBasicParsing -Uri $Uri -Headers $Headers | Out-Null;throw 'Unexpected successful request'}
    catch{if(-not $_.Exception.Response -or [int]$_.Exception.Response.StatusCode -ne $Expected){throw}}
}
$h=Invoke-RestMethod "$base/hospitals?limit=100"
$a=Invoke-RestMethod "$base/ambulances?limit=100"
$l=Invoke-RestMethod "$base/hotlines"
foreach($result in @($h,$a,$l)){Assert ($result.success -and $result.meta.data_mode -eq 'demo') 'Demo API unavailable'}
foreach($row in @($h.data)+@($a.data)){Assert ($row.is_demo -eq $true -and $row.calling_enabled -eq $false -and $null -eq $row.public_phone) 'Unsafe provider'}
Assert (@($l.data).Count -eq 0) 'Non-empty demo hotline list'
Denied "$base/admin/workspace" 401
$email=Read-Host 'Demo admin email'
$secure=Read-Host 'Demo admin password (hidden)' -AsSecureString
$ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
$token=$null
try{
    $password=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    $body=@{email=$email;password=$password}|ConvertTo-Json -Compress
    $login=Invoke-RestMethod "$base/admin/login" -Method Post -ContentType 'application/json' -Body $body
    Assert ($login.success -and $login.data.token -match '^[a-f0-9]{64}$') 'Login failed'
    $token=$login.data.token
    $headers=@{Authorization="Bearer $token"}
    $workspace=Invoke-WebRequest "$base/admin/workspace" -Headers $headers -UseBasicParsing
    Assert ($workspace.Headers['Cache-Control'] -match 'no-store') 'Missing no-store'
    $data=($workspace.Content|ConvertFrom-Json).data
    Assert ($data.PSObject.Properties.Name -contains 'verification') 'Database dev/003 not active'
    $session=Invoke-RestMethod "$base/admin/session" -Headers $headers
    Assert (-not ($session.data.PSObject.Properties.Name -contains 'credentialVersion')) 'Credential version exposed'
    Invoke-RestMethod "$base/admin/logout" -Method Post -ContentType 'application/json' -Body '{}' -Headers $headers | Out-Null
    Denied "$base/admin/workspace" 401 $headers
    Write-Host 'Live HTTP regression checks passed.' -ForegroundColor Green
}finally{
    if($token){try{Invoke-RestMethod "$base/admin/logout" -Method Post -ContentType 'application/json' -Body '{}' -Headers @{Authorization="Bearer $token"}|Out-Null}catch{}}
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    Remove-Variable password,body,token,headers,login,secure -ErrorAction SilentlyContinue
}
