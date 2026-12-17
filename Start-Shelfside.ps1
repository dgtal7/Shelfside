$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
foreach($folder in 'keys','data','backups'){ New-Item -ItemType Directory -Force -Path $folder | Out-Null }
if((Test-Path data/library.db) -and (!(Test-Path keys/login.xml) -or !(Test-Path keys/ai.key))){throw 'Restore your original keys folder before restarting.'}
docker compose build app
if($LASTEXITCODE){throw 'Build failed'}
& ./setup.ps1
docker compose up -d app
if($LASTEXITCODE){throw 'Startup failed'}
Write-Host 'Run Copy password.cmd and sign in at http://127.0.0.1:7576'
