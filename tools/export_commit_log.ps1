param(
    [string]$OutFile = "appendix/commit_log.txt"
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repoRoot
try {
    $allCommits = @(git log --date=iso-strict --pretty=format:"%h | %ad | %an | %s")
    $specCommits = @(git log --date=iso-strict --pretty=format:"%h | %ad | %s" -- "tests/*.spec.ts" "tests/*.spec.js")

    $header = @(
        "==========================================================================",
        "GIT COMMIT LOG - HW04 AUTOMATION TESTING (23120199 - Huynh Duc Thinh)",
        "Repository : https://github.com/HuynhDucThinh/Software-Testing-HW04",
        "Generated  : $(Get-Date -Format 'yyyy-MM-ddTHH:mm:ssK')",
        "Total Commits               : $($allCommits.Count)",
        "Commits Touching *.spec.ts  : $($specCommits.Count) (Requirement >= 8)",
        "==========================================================================",
        "",
        "--- [1] COMMITS MODIFYING TEST SCRIPTS (tests/*.spec.ts) ---"
    )

    $body = @()
    if ($specCommits.Count -eq 0) {
        $body += "(No commits touching tests/*.spec.ts yet)"
    } else {
        $idx = 1
        foreach ($line in $specCommits) {
            $body += ("{0,2}. {1}" -f $idx, $line)
            $idx++
        }
    }

    $body += ""
    $body += "--- [2] FULL REPOSITORY COMMIT HISTORY (WITH STAT) ---"
    $body += @(git log --stat --date=iso-strict)

    $fullText = ($header + $body) -join "`r`n"
    $targetPath = Join-Path $repoRoot $OutFile
    $parentDir = Split-Path -Parent $targetPath
    if (-not (Test-Path $parentDir)) {
        New-Item -ItemType Directory -Force -Path $parentDir | Out-Null
    }
    [System.IO.File]::WriteAllText($targetPath, $fullText + "`r`n", [System.Text.UTF8Encoding]::new($false))
    Write-Output "Exported Git commit log -> $OutFile (Total=$($allCommits.Count), SpecCommits=$($specCommits.Count))"
} finally {
    Pop-Location
}
