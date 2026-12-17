@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$s=Import-Clixml keys/login.xml; Set-Clipboard -Value ([Net.NetworkCredential]::new('owner',$s).Password)"
