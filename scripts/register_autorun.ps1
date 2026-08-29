<#
register_autorun.ps1 — register a Scheduled Task to run the demo at user logon

Run this from an elevated or normal PowerShell session. It will create a task named
`ReliefFundDemo` that runs `install_and_run.ps1` at each user logon.
#>

Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned -Force

$taskName = 'ReliefFundDemo'
$scriptPath = (Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Definition) 'install_and_run.ps1')
$full = (Resolve-Path $scriptPath).Path

Write-Host "Registering scheduled task '$taskName' to run: $full"
try {
    $isAdmin = (New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())).IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)
    if ($isAdmin) {
        $action = New-ScheduledTaskAction -Execute 'PowerShell.exe' -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$full`""
        $trigger = New-ScheduledTaskTrigger -AtLogOn
        Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Description 'Run ReliefFund demo at user logon' -User $env:USERDOMAIN\$env:USERNAME -Force
        Write-Host "Task registered (admin). It will run at next logon. To run now, execute the install script or log off/log on."
    } else {
        Write-Host "Not running as administrator — attempting per-user registration via schtasks.exe"
        $tr = "PowerShell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$full`""
        $args = "/Create /SC ONLOGON /TN `"$taskName`" /TR `"$tr`" /F"
        $proc = Start-Process -FilePath schtasks.exe -ArgumentList $args -Wait -PassThru -NoNewWindow -ErrorAction SilentlyContinue
        if ($proc.ExitCode -eq 0) {
            Write-Host "Task registered (per-user) via schtasks. It will run at next logon."
        } else {
            Write-Warning "schtasks returned exit code $($proc.ExitCode). You may need to run this script as Administrator."
        }
    }
} catch {
    Write-Error "Failed to register task: $_"
}
