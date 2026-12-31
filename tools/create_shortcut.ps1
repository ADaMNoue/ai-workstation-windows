param(
    [switch]$DesktopOnly,
    [switch]$StartMenuOnly
)
$ErrorActionPreference = "Stop"
$d = Split-Path -Parent $PSScriptRoot
$exe = Join-Path $d "AI Work Station.exe"
if (-not (Test-Path -LiteralPath $exe)) {
    throw "Не найден AI Work Station.exe в папке программы: $d"
}
$icon = Join-Path $d "icon-bold.ico"
$shell = New-Object -ComObject WScript.Shell
$targets = New-Object System.Collections.Generic.List[string]
if (-not $StartMenuOnly) {
    $targets.Add((Join-Path ([Environment]::GetFolderPath("Desktop")) "AI WorkStation.lnk"))
}
if (-not $DesktopOnly) {
    $startDir = Join-Path ([Environment]::GetFolderPath("Programs")) "AI WorkStation"
    New-Item -ItemType Directory -Force -Path $startDir | Out-Null
    $targets.Add((Join-Path $startDir "AI WorkStation.lnk"))
}
foreach ($lnkPath in $targets) {
    $lnk = $shell.CreateShortcut($lnkPath)
    $lnk.TargetPath = $exe
    $lnk.Arguments = ""
    $lnk.WorkingDirectory = $d
    if (Test-Path -LiteralPath $icon) { $lnk.IconLocation = $icon + ",0" }
    $lnk.Description = "AI WorkStation — настольный ИИ-чат"
    $lnk.Save()
    Write-Output $lnkPath
}
