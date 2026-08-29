<#
unregister_autorun.ps1 — remove the scheduled task created by register_autorun.ps1
#>
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned -Force

$taskName = 'ReliefFundDemo'
try {
    Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction Stop
    Write-Host "Task '$taskName' removed."
} catch {
    Write-Warning "Could not remove task '$taskName': $_"
}
