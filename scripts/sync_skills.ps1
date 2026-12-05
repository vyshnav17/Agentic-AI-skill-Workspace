<#
.SYNOPSIS
    Syncs all 47 skills from .agents/skills/ into .claude/skills/ and .cursor/skills/
    so Claude Code, Cursor, Antigravity, Codex, and other agentic apps all discover every skill.
#>
$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$Source = Join-Path $RepoRoot ".agents\skills"

if (-not (Test-Path $Source)) {
    Write-Error "Source skills directory not found: $Source"
}

$Targets = @(
    (Join-Path $RepoRoot ".claude\skills"),
    (Join-Path $RepoRoot ".cursor\skills")
)

$skills = Get-ChildItem $Source -Directory
Write-Host "Found $($skills.Count) skills in .agents/skills/" -ForegroundColor Cyan

foreach ($target in $Targets) {
    New-Item -ItemType Directory -Path $target -Force | Out-Null
    foreach ($skill in $skills) {
        $dest = Join-Path $target $skill.Name
        if (-not (Test-Path $dest)) {
            Copy-Item -Path $skill.FullName -Destination $dest -Recurse -Force
            Write-Host "  [+] Synced $($skill.Name) -> $target" -ForegroundColor Green
        }
    }
}

Write-Host "Done! All $($skills.Count) skills are synced across .agents, .claude, and .cursor." -ForegroundColor Yellow
