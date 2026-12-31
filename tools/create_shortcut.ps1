param(
    [switch]$DesktopOnly,
    [switch]$StartMenuOnly
)
# Keep this file ASCII-only: Windows PowerShell 5.1 reads UTF-8 without BOM as ANSI,
# and non-ASCII characters used to cause a parser error in the installer.
$ErrorActionPreference = "Stop"
$d = Split-Path -Parent $PSScriptRoot
$exe = Join-Path $d "AI Work Station.exe"
if (-not (Test-Path -LiteralPath $exe)) {
    throw "AI Work Station.exe was not found in the application folder: $d"
}
$icon = Join-Path $d "icon-bold.ico"
$desktop = [Environment]::GetFolderPath("Desktop")
$programs = [Environment]::GetFolderPath("Programs")
if (-not $StartMenuOnly -and [string]::IsNullOrWhiteSpace($desktop)) {
    throw "Cannot determine the Desktop folder path."
}
if (-not $DesktopOnly -and [string]::IsNullOrWhiteSpace($programs)) {
    throw "Cannot determine the Start Menu Programs folder path."
}
$shell = New-Object -ComObject WScript.Shell
$targets = @()
if (-not $StartMenuOnly) {
    $targets += (Join-Path $desktop "AI WorkStation.lnk")
}
if (-not $DesktopOnly) {
    $startDir = Join-Path $programs "AI WorkStation"
    New-Item -ItemType Directory -Force -Path $startDir | Out-Null
    $targets += (Join-Path $startDir "AI WorkStation.lnk")
}
foreach ($lnkPath in $targets) {
    $lnk = $shell.CreateShortcut($lnkPath)
    $lnk.TargetPath = $exe
    $lnk.Arguments = ""
    $lnk.WorkingDirectory = $d
    if (Test-Path -LiteralPath $icon) { $lnk.IconLocation = $icon + ",0" }
    $lnk.Description = "AI WorkStation"
    $lnk.Save()
    Write-Output $lnkPath
}
