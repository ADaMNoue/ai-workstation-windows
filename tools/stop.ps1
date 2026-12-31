$ProgressPreference = "SilentlyContinue"
$stopped = $false
foreach ($port in 8741..8760) {
    $client = $null
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $task = $client.ConnectAsync("127.0.0.1", $port)
        if (-not ($task.Wait(150) -and $client.Connected)) { continue }
        $client.Close()
        $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 ("http://127.0.0.1:" + $port + "/api/health")
        $j = $r.Content | ConvertFrom-Json
        if ($j.app -eq "ai-workstation-windows") {
            try {
                Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 -Method Post -Uri ("http://127.0.0.1:" + $port + "/api/shutdown") -ContentType "application/json" -Body "{}" | Out-Null
            } catch { }
            Write-Output $port
            $stopped = $true
            break
        }
    } catch {
    } finally {
        if ($client) { try { $client.Close() } catch { } }
    }
}
if (-not $stopped) { exit 1 }
exit 0
