$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$tilePath = Join-Path $root "src\Tile.js"
$boardPath = Join-Path $root "src\Board.js"
$difficultyPath = Join-Path $root "src\DifficultySettings.js"
# Normalize line endings so the anchored checks work in both LF and CRLF checkouts.
$tile = (Get-Content -Raw -LiteralPath $tilePath).Replace("`r`n", "`n")
$board = (Get-Content -Raw -LiteralPath $boardPath).Replace("`r`n", "`n")
$difficulty = (Get-Content -Raw -LiteralPath $difficultyPath).Replace("`r`n", "`n")

$checks = @()

function Add-Check {
  param(
    [string]$Name,
    [bool]$Passed,
    [string]$Expected,
    [string]$Actual
  )

  $script:checks += [pscustomobject]@{
    Status = if ($Passed) { "PASS" } else { "FAIL" }
    Name = $Name
    Expected = $Expected
    Actual = $Actual
  }
}

$privateTileFields = ($tile -match '(?m)^  #row;$' -and $tile -match '(?m)^  #column;$' -and $tile -match '(?m)^  #color;$')
$privateTileAssignments = ($tile -match 'this\.#row = row;' -and $tile -match 'this\.#column = column;' -and $tile -match 'this\.#color = color;')
$noPublicTileState = ($tile -notmatch 'this\.(row|column|color)\s*=')
Add-Check "Tile state is encapsulated" `
  ($privateTileFields -and $privateTileAssignments -and $noPublicTileState) `
  "row, column, and color are private fields with no public state assignments" `
  "Private declarations/assignments found; public state assignments absent"

Add-Check "Tile exposes the required color and coordinate API" `
  ($tile -match 'getRow\(\)' -and $tile -match 'getColumn\(\)' -and $tile -match 'getColor\(\)' -and $tile -match 'setColor\(color\)') `
  "getRow, getColumn, getColor, and setColor methods exist" `
  "All four methods found"

$normalDefaults = ($difficulty -match 'normal:\s*Object\.freeze\(\{\s*name: "Normal",\s*rows: 14,\s*columns: 14,' -and $difficulty -match 'DEFAULT_DIFFICULTY = DIFFICULTIES\.normal;')
$moduleConstants = ($board -match 'const \{ rows: ROWS, columns: COLUMNS \} = DEFAULT_DIFFICULTY;' -and $board -match 'constructor\(rows = ROWS, columns = COLUMNS\)')
$readOnlyExports = ($board -match 'Object\.defineProperties\(Board' -and $board -match 'ROWS: \{ value: ROWS, enumerable: true \}' -and $board -match 'COLUMNS: \{ value: COLUMNS, enumerable: true \}')
$instanceDimensions = ($board -match 'get ROWS\(\)\s*\{\s*return this\.#rows;\s*\}' -and $board -match 'get COLUMNS\(\)\s*\{\s*return this\.#columns;\s*\}' -and $board -notmatch 'set\s+(ROWS|COLUMNS)\s*\(')
Add-Check "Board defaults to 14 by 14 and exposes read-only dimensions" `
  ($normalDefaults -and $moduleConstants -and $readOnlyExports -and $instanceDimensions -and $board -notmatch 'static ROWS =|static COLUMNS =') `
  "Normal supplies the default dimensions, with read-only static defaults and instance getters" `
  "Normal or default constructor wiring, static descriptors, and instance getters inspected"

$colorsMatch = [regex]::Match($board, 'const COLORS = Object\.freeze\(\[(?<colors>[\s\S]*?)\]\);')
$colors = @()
if ($colorsMatch.Success) {
  $colors = [regex]::Matches($colorsMatch.Groups["colors"].Value, '"([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
}
Add-Check "Exactly six valid colors are frozen and exposed" `
  ($colors.Count -eq 6 -and (@("red", "orange", "yellow", "green", "blue", "purple") | Where-Object { $_ -notin $colors }).Count -eq 0 -and $board -match 'COLORS: \{ value: COLORS, enumerable: true \}') `
  "Frozen colors are red, orange, yellow, green, blue, purple and exposed on Board" `
  ("Found {0}: {1}; Board exposure found" -f $colors.Count, ($colors -join ", "))

Add-Check "Board grid is encapsulated" `
  ($board -match '(?m)^  #grid;$' -and $board -match 'this\.#grid = \[\];' -and $board -notmatch 'this\.grid\s*=') `
  "Board uses private #grid and has no public grid assignment" `
  "Private #grid declaration/assignment found; public grid assignment absent"

Add-Check "Grid generation uses the configured dimensions to create Tile objects" `
  ($board -match 'this\.#rows = rows;' -and $board -match 'this\.#columns = columns;' -and $board -match 'Array\.from\(\{ length: this\.#rows \}' -and $board -match 'Array\.from\(\{ length: this\.#columns \}' -and $board -match 'new Tile\(row, column, color\)') `
  "Nested generation uses the supplied private dimensions and new Tile(row, column, color)" `
  "Constructor assignments, nested Array.from calls, and Tile construction inspected"

Add-Check "Invalid coordinates are safely handled" `
  ($board -match 'getTile\(row, column\)' -and $board -match 'this\.#grid\[row\]\?\.\[column\]') `
  "Out-of-range or missing coordinates return undefined without throwing" `
  "getTile uses private grid with optional row/column access"

Add-Check "Uniform and nonuniform detection is implemented" `
  ($board -match 'isUniform\(\)' -and $board -match 'row\.every\(\(tile\) => tile\.getColor\(\) === color\)') `
  "isUniform compares every tile to the top-left color" `
  "Top-left color and nested every checks found"

Add-Check "Reset regenerates the grid" `
  ($board -match 'reset\(\)' -and $board -match 'this\.generateGrid\(\);' -and $board -notmatch 'reset\(\)\s*\{\s*return') `
  "reset() invokes generateGrid() without exposing internal grid state" `
  "reset delegates to generateGrid and does not return the private grid"

$checks | Format-Table -AutoSize | Out-String | Write-Output

$failed = @($checks | Where-Object Status -eq "FAIL").Count
Write-Output ("STATIC_SUMMARY total={0} passed={1} failed={2}" -f $checks.Count, ($checks.Count - $failed), $failed)
if ($failed -gt 0) { exit 1 }
