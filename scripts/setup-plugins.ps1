<#
.SYNOPSIS
    One-command setup for GSD + Ralph Loop in any Windows project.

.DESCRIPTION
    Installs both development plugins:
    • GSD for Antigravity  — 26 workflows, 11 skills, project scaffolding
    • Ralph Loop           — PRD.md + progress.txt for autonomous loop execution

.USAGE
    cd your-project
    .\setup-plugins.ps1

    Or from anywhere, providing a target directory:
    .\setup-plugins.ps1 -ProjectPath "C:\path\to\project"

.NOTES
    Requires: git, VS Code (code CLI)
    Ralph Loop VS Code extension is installed globally once; GSD files are per-project.
#>

param(
    [string]$ProjectPath = (Get-Location).Path
)

Set-Location $ProjectPath
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host " SETUP-PLUGINS ► $ProjectPath" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# ─────────────────────────────────────────────────────────────────────────────
# 1. DETECT CURRENT STATE
# ─────────────────────────────────────────────────────────────────────────────
$hasGSD      = (Test-Path ".agent") -and (Test-Path ".gsd")
$hasPRD      = Test-Path "PRD.md"
$hasProgress = Test-Path "progress.txt"
$hasRalph    = (code --list-extensions 2>$null) -match "ralph-loop"

Write-Host "Current state:" -ForegroundColor Yellow
Write-Host "  GSD installed       : $(if ($hasGSD) { '✓' } else { '✗' })"
Write-Host "  PRD.md              : $(if ($hasPRD) { '✓' } else { '✗' })"
Write-Host "  progress.txt        : $(if ($hasProgress) { '✓' } else { '✗' })"
Write-Host "  Ralph Loop (VS Code): $(if ($hasRalph) { '✓' } else { '✗ needs install' })"
Write-Host ""

# ─────────────────────────────────────────────────────────────────────────────
# 2. INSTALL GSD
# ─────────────────────────────────────────────────────────────────────────────
if (-not $hasGSD) {
    Write-Host "Installing GSD for Antigravity..." -ForegroundColor Green
    git clone --depth 1 https://github.com/toonight/get-shit-done-for-antigravity.git .gsd-temp 2>&1 | Out-Null

    if (-not (Test-Path ".gsd-temp")) {
        Write-Error "Failed to clone GSD repository. Check your internet connection and git installation."
        exit 1
    }

    $dirs  = @(".agent", ".gemini", ".gsd", "adapters", "docs", "scripts")
    $files = @("PROJECT_RULES.md", "GSD-STYLE.md", "model_capabilities.yaml")

    foreach ($d in $dirs) {
        if (Test-Path ".gsd-temp\$d") {
            Copy-Item -Recurse -Force ".gsd-temp\$d" ".\"
        }
    }
    foreach ($f in $files) {
        if (Test-Path ".gsd-temp\$f") {
            Copy-Item -Force ".gsd-temp\$f" ".\"
        }
    }

    Remove-Item -Recurse -Force ".gsd-temp"
    Write-Host "  ✓ GSD installed (26 workflows, 11 skills)" -ForegroundColor Green
} else {
    Write-Host "  ✓ GSD already installed — skipping" -ForegroundColor DarkGray
}

# ─────────────────────────────────────────────────────────────────────────────
# 3. CREATE PRD.md
# ─────────────────────────────────────────────────────────────────────────────
if (-not $hasPRD) {
    Write-Host "Creating PRD.md..." -ForegroundColor Green
    $projectName = Split-Path -Leaf $ProjectPath

    @"
# PRD: $projectName

## Overview
{Describe the project goal here.
 In Antigravity: use Planning mode to generate this from your SPEC.md.}

---

## Task 1: {Phase 1 — Foundation}
{What should the agent build or configure in this first iteration?}
- {Subtask}
- {Subtask}

## Task 2: {Phase 2 — Core Feature}
{Core feature or module the agent must implement.}
- {Subtask}
- {Subtask}

## Task 3: {Phase 3 — Integration / Polish}
{Connect components, polish UX, fix bugs.}
- {Subtask}

## Task 4: Run Full Test Suite
Run all automated tests and confirm the suite passes.
- {Replace with your test command: npm test / pytest / cargo test / npx vitest run}
- Append pass/fail count to progress.txt

## Task 5: Final Commit & Tag
Clean up and release.
- Remove debug code and console.log statements
- git add -A && git commit -m "feat: $projectName v1.0 complete"
- git tag v1.0.0
"@ | Set-Content "PRD.md" -Encoding UTF8
    Write-Host "  ✓ PRD.md created — fill in task descriptions" -ForegroundColor Green
} else {
    Write-Host "  ✓ PRD.md already exists — skipping" -ForegroundColor DarkGray
}

# ─────────────────────────────────────────────────────────────────────────────
# 4. CREATE progress.txt
# ─────────────────────────────────────────────────────────────────────────────
if (-not $hasProgress) {
    Write-Host "Creating progress.txt..." -ForegroundColor Green
    @"
# Ralph Loop Progress Log
# Agent appends entries here — never delete lines, only append.
# Format: [YYYY-MM-DD HH:MM] Status: Task N - Description
# ─────────────────────────────────────────────────────────────────
"@ | Set-Content "progress.txt" -Encoding UTF8
    Write-Host "  ✓ progress.txt created" -ForegroundColor Green
} else {
    Write-Host "  ✓ progress.txt already exists — skipping" -ForegroundColor DarkGray
}

# ─────────────────────────────────────────────────────────────────────────────
# 5. RALPH LOOP VS CODE EXTENSION
# ─────────────────────────────────────────────────────────────────────────────
if (-not $hasRalph) {
    Write-Host "Installing Ralph Loop VS Code extension..." -ForegroundColor Green
    $vsixUrl  = "https://open-vsx.org/api/abhishekbhakat/ralph-loop-for-antigravity/0.5.1/file/abhishekbhakat.ralph-loop-for-antigravity-0.5.1.vsix"
    $vsixPath = "$env:TEMP\ralph-loop.vsix"
    try {
        Invoke-WebRequest -Uri $vsixUrl -OutFile $vsixPath -UseBasicParsing
        code --install-extension $vsixPath 2>&1 | Out-Null
        Write-Host "  ✓ Ralph Loop extension installed" -ForegroundColor Green
    } catch {
        Write-Warning "  Could not auto-install Ralph Loop. Install manually:"
        Write-Warning "  https://open-vsx.org/extension/abhishekbhakat/ralph-loop-for-antigravity"
    }
} else {
    Write-Host "  ✓ Ralph Loop extension already installed" -ForegroundColor DarkGray
}

# ─────────────────────────────────────────────────────────────────────────────
# 6. DONE
# ─────────────────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host " ✅ ALL PLUGINS READY" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "GSD for Antigravity:" -ForegroundColor Yellow
Write-Host "  .agent/   → 26 slash-command workflows (use in Antigravity chat)"
Write-Host "  .gsd/     → SPEC, ROADMAP, STATE files"
Write-Host ""
Write-Host "Ralph Loop:" -ForegroundColor Yellow
Write-Host "  PRD.md        → Edit task descriptions (use Planning mode to generate)"
Write-Host "  progress.txt  → Agent appends progress here automatically"
Write-Host "  VS Code       → Ralph Loop sidebar → ▶ Start Loop (Fast mode)"
Write-Host ""
Write-Host "Recommended workflow:" -ForegroundColor Yellow
Write-Host "  1. /new-project   → fill SPEC.md and ROADMAP.md"
Write-Host "  2. /plan 1        → create phase execution plan"
Write-Host "  3. Edit PRD.md    → turn ROADMAP phases into loop tasks"
Write-Host "  4. ▶ Start Loop   → switch to Fast mode, let Ralph Loop execute"
Write-Host ""
