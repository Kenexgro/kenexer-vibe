$ErrorActionPreference = "Stop"

$baseUrl = "https://raw.githubusercontent.com/Kenexgro/kenexer-vibe/main/"
$files = @("index.html", "styles.css", "script.js", "README.md", "LICENSE")
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$webClient = New-Object System.Net.WebClient
$sha256 = [System.Security.Cryptography.SHA256]::Create()
$failed = $false

Write-Host "Kenexer Vibe - pobieranie wersji offline"
Write-Host "Folder docelowy: $scriptDir"
Write-Host ""

foreach ($file in $files) {
    $localPath = Join-Path $scriptDir $file
    try {
        $remoteBytes = $webClient.DownloadData($baseUrl + $file)
        $remoteHash = [System.BitConverter]::ToString($sha256.ComputeHash($remoteBytes))

        $isCurrent = $false
        if (Test-Path $localPath) {
            $localHash = (Get-FileHash -Path $localPath -Algorithm SHA256).Hash
            $isCurrent = ($localHash -eq $remoteHash)
        }

        if ($isCurrent) {
            Write-Host "[ok] $file - bez zmian"
        } else {
            [System.IO.File]::WriteAllBytes($localPath, $remoteBytes)
            Write-Host "[updated] $file - pobrano lub zaktualizowano"
        }
    } catch {
        Write-Host "[ERROR] $file - nie udało się pobrać: $($_.Exception.Message)" -ForegroundColor Red
        $failed = $true
    }
}

Write-Host ""
if ($failed) {
    Write-Host "Wystąpiły błędy. Sprawdź połączenie z internetem i spróbuj ponownie." -ForegroundColor Red
    exit 1
}
Write-Host "Gotowe! Otwórz plik index.html w przeglądarce, aby uruchomić Kenexer Vibe offline."
