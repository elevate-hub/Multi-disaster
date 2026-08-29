<#
run_demo.ps1 — setup, launch server, and run a short assess/deposit/verify demo.

Usage: run this from the repository folder (double-click or run in PowerShell):
  .\scripts\run_demo.ps1

The script will:
- create a virtualenv `.venv`
- install `requirements.txt`
- start the `app.py` server
- wait for the API to respond
- POST an assessment (auto-disburse), POST a deposit, and GET /api/verify
- open the dashboard in your default browser
#>

Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned -Force

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $ScriptDir

function Find-Python {
    $py = Get-Command py -ErrorAction SilentlyContinue
    if ($py) { return @{ Exe = 'py'; Args = '-3' } }
    $python = Get-Command python -ErrorAction SilentlyContinue
    if ($python) { return @{ Exe = 'python'; Args = '' } }
    return $null
}

$pycmd = Find-Python
if (-not $pycmd) {
    Write-Error "Python not found. Install Python 3.10+ and ensure 'py' or 'python' is on PATH."
    exit 2
}

$exe = $pycmd.Exe
$baseArgs = $pycmd.Args
Write-Host "Using: $exe $baseArgs"

if (-not (Test-Path '.venv')) {
    & $exe $baseArgs -m venv .venv
}

# Activate the venv for this session
$activate = Join-Path $PWD '.venv\Scripts\Activate.ps1'
if (-not (Test-Path $activate)) {
    Write-Error "Activation script missing at $activate"
    exit 3
}
. $activate

Write-Host "Upgrading pip and installing dependencies..."
& $exe $baseArgs -m pip install --upgrade pip
& $exe $baseArgs -m pip install -r requirements.txt

Write-Host "Starting server in background..."
if ($baseArgs -ne '') {
    $startArgs = @($baseArgs, 'app.py')
} else {
    $startArgs = @('app.py')
}
$proc = Start-Process -FilePath $exe -ArgumentList $startArgs -PassThru
Write-Host "Started server (PID $($proc.Id)). Waiting for it to respond..."

$up = $false
for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Seconds 1
    try {
        $r = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/state' -Method Get -ErrorAction Stop
        $up = $true; break
    } catch {
        # retry
    }
}
if (-not $up) {
    Write-Warning "Server not responding after 40s; check process output or logs. Exiting."
    exit 4
}

Write-Host "Server is up. Running demo assess/deposit/verify."

$assessBody = @{ 
    region = 'Sim City'; hazard = 'flood'; lat = 12.9141; lon = 74.8560; month = 8; 
    rainfall = @{ JUN = 420; JUL = 520; AUG = 480 }; auto_disburse = $true
}
$assess = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/assess' -Method Post -ContentType 'application/json' -Body (ConvertTo-Json $assessBody -Depth 6)
Write-Host "\n=== ASSESS RESULT ==="
$assess | ConvertTo-Json -Depth 6

$deposit = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/deposit' -Method Post -ContentType 'application/json' -Body '{"amount":1000000}'
Write-Host "\n=== DEPOSIT RESULT ==="
$deposit | ConvertTo-Json -Depth 6

$verify = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/verify' -Method Get
Write-Host "\n=== CHAIN VERIFY ==="
$verify | ConvertTo-Json -Depth 6

Start-Process 'http://127.0.0.1:8000'
Write-Host "Dashboard opened in browser. Script complete."
