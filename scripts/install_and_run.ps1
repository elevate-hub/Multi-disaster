<#
install_and_run.ps1 — attempt to install Python (winget/choco) then run the demo

Run as a normal user; the script will try winget first (preferred). If installation
requires elevation you'll be prompted by the package manager.
#>

Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned -Force

function Has-Command([string]$name) {
    return (Get-Command $name -ErrorAction SilentlyContinue) -ne $null
}

if ((Has-Command py) -and (Has-Command python)) {
    Write-Host "Python appears present. Running demo script..."
    & .\run_demo.ps1
    exit $LASTEXITCODE
}

if ((-not (Has-Command winget)) -and (-not (Has-Command choco))) {
    Write-Warning "Neither winget nor choco found. Please install Python manually from https://python.org and re-run."
    exit 2
}

if (Has-Command winget) {
    Write-Host "Attempting to install Python via winget..."
    try {
        winget install --id=Python.Python.3 -e --accept-package-agreements --accept-source-agreements
    } catch {
        Write-Warning "winget install failed or requires elevation. Please run the same command in an elevated PowerShell, or install Python manually."
        exit 3
    }
}
elseif (Has-Command choco) {
    Write-Host "Attempting to install Python via Chocolatey..."
    try {
        choco install python --confirm
    } catch {
        Write-Warning "choco install failed or requires elevation. Please run the same command in an elevated PowerShell, or install Python manually."
        exit 3
    }
}

Write-Host "Python install attempted — please close and re-open PowerShell, then re-run this script if needed."
Write-Host "Now launching the demo runner..."
& .\run_demo.ps1
