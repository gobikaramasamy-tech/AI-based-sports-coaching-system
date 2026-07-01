$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root 'backend'
$frontend = $root

Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$backend'; npm start" -WindowStyle Normal
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$frontend'; npm run dev -- --host 0.0.0.0 --port 3000" -WindowStyle Normal

Write-Host 'Backend: http://localhost:5000'
Write-Host 'Frontend: http://localhost:3000'
