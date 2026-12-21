#Requires -Version 7.0
param(
    [ValidateRange(1, 60)]
    [int]$TimeoutMinutes = 15
)

$ErrorActionPreference = 'Stop'

function Invoke-Checked {
    param([string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$Command exited with code $LASTEXITCODE."
    }
}

Push-Location (Join-Path $PSScriptRoot '../..')
try {
    $commit = Invoke-Checked git @('rev-parse', 'HEAD')
    if (Invoke-Checked git @('status', '--porcelain')) {
        throw 'Start the listener from a clean checkout.'
    }

    $requiredNode = [version](Get-Content integrations/wix/app/.nvmrc).Trim().TrimStart('v')
    $currentNode = [version](Invoke-Checked node @('--version')).TrimStart('v')
    if ($currentNode -lt $requiredNode) {
        throw "Use Node $requiredNode or newer."
    }

    $start = [datetime]::UtcNow
    $deadline = $start.AddMinutes($TimeoutMinutes)
    $created = [uri]::EscapeDataString('>=' + $start.ToString('yyyy-MM-ddTHH:mm:ssZ'))
    $runsUrl = 'https://api.github.com/repos/Kumo-HQ/recipe-visualizer/actions/workflows/wix.yml/runs'
    $query = "branch=main&event=workflow_dispatch&head_sha=$commit&status=success&created=$created"
    Write-Host "Waiting for a Wix preview request on main at $commit."
    do {
        $runs = Invoke-RestMethod "${runsUrl}?$query" -TimeoutSec 20
        $request = $runs.workflow_runs | Where-Object {
            $_.display_title -ceq 'Wix preview on my machine'
        } | Select-Object -First 1
        if ($request) { break }
        Start-Sleep -Seconds 20
    } while ([datetime]::UtcNow -lt $deadline)
    if (!$request) { throw 'Timed out waiting for a successful local preview request.' }

    if ((Invoke-Checked git @('rev-parse', 'HEAD')) -ne $commit -or
        (Invoke-Checked git @('status', '--porcelain'))) {
        throw 'The local checkout changed while waiting. Start the listener again.'
    }

    Write-Host "GitHub Actions run $($request.id) passed. Creating a Wix preview locally."
    Push-Location integrations/wix/app
    try {
        Invoke-Checked node @('../install-widget.mjs')
        Invoke-Checked npm @('ci')
        Invoke-Checked npm @('run', 'build')
        Invoke-Checked npm @('run', 'preview')
    } finally {
        Pop-Location
    }
} finally {
    Pop-Location
}
