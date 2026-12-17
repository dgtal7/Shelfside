$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (!(Test-Path keys/login.xml)) {
 $bytes=New-Object byte[] 24
 [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
 $password=[Convert]::ToBase64String($bytes)
 ConvertTo-SecureString $password -AsPlainText -Force | Export-Clixml keys/login.xml
}
if(!(Test-Path keys/ai.key)){
 $aiKey=New-Object byte[] 32
 [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($aiKey)
 [IO.File]::WriteAllBytes((Join-Path $PSScriptRoot 'keys/ai.key'),$aiKey)
}
$secure=Import-Clixml keys/login.xml
[Net.NetworkCredential]::new('owner',$secure).Password | docker run --rm -i -v "${PWD}/keys:/keys" node:24-bookworm-slim node -e "const c=require('crypto'),salt=c.randomBytes(24).toString('hex');require('fs').writeFileSync('/keys/hash',salt+':'+c.scryptSync(require('fs').readFileSync(0,'utf8').trim(),salt,64).toString('hex'))"
if($LASTEXITCODE){throw 'Password setup failed'}
if(!(Test-Path keys/site.key)){
 docker run --rm -v "${PWD}/keys:/keys" -v "${PWD}/src:/scripts:ro" shelfside-app sh /scripts/cert.sh
 if($LASTEXITCODE){throw 'Certificate setup failed'}
}
Copy-Item keys/Discfolio.crt Discfolio.crt -Force
