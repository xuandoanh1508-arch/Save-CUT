param([string]$Version, [switch]$Restart)
$root = Join-Path $PSScriptRoot 'SumaCut'
$files = Get-ChildItem $root -Recurse -File |
  Where-Object { $_.Name -ne 'update.json' } |
  ForEach-Object { $_.FullName.Substring($root.Length + 1).Replace('\', '/') } | Sort-Object
$obj = [ordered]@{ version = $Version; restart = [bool]$Restart; files = @($files) }
$json = $obj | ConvertTo-Json -Depth 3
[System.IO.File]::WriteAllText((Join-Path $root 'update.json'), $json, (New-Object System.Text.UTF8Encoding $false))
Write-Host "Da tao SumaCut\update.json - phien ban $Version, $($files.Count) file."
