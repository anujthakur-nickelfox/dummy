# API Latency Test Script with Network Throttling Simulation
$baseUrl = "http://localhost:3301"

# Network profiles (latency in ms, bandwidth simulation)
$networkProfiles = @{
    "4G" = @{Latency=50; Description="4G (50ms latency)"}
    "3G" = @{Latency=200; Description="3G (200ms latency)"}
    "2G" = @{Latency=500; Description="2G (500ms latency)"}
    "Slow-3G" = @{Latency=400; Description="Slow 3G (400ms latency)"}
}

$endpoints = @(
    @{Name="Ping"; Url="/ping"; Method="GET"},
    @{Name="Categories"; Url="/categories"; Method="GET"},
    @{Name="Cities"; Url="/cities"; Method="GET"},
    @{Name="Cuisines"; Url="/cuisines"; Method="GET"},
    @{Name="Banners"; Url="/banners"; Method="GET"},
    @{Name="FAQ Categories"; Url="/faqcategories"; Method="GET"}
)

function Test-APIWithThrottling {
    param(
        [string]$Url,
        [int]$NetworkLatency
    )
    
    # Simulate network latency before request
    Start-Sleep -Milliseconds $NetworkLatency
    
    $time = Measure-Command { 
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -ErrorAction Stop
    }
    
    # Simulate network latency after request (round trip)
    Start-Sleep -Milliseconds $NetworkLatency
    
    return $time.TotalMilliseconds + ($NetworkLatency * 2)
}

# Ask user to select network profile
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Network Throttling Simulation" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Available network profiles:" -ForegroundColor Yellow
$i = 1
$profileKeys = @()
foreach ($key in $networkProfiles.Keys | Sort-Object) {
    Write-Host "  [$i] $($networkProfiles[$key].Description)" -ForegroundColor White
    $profileKeys += $key
    $i++
}

Write-Host "`nSelect network profile (1-$($profileKeys.Count)): " -ForegroundColor Yellow -NoNewline
$selection = Read-Host

if ($selection -match '^\d+$' -and [int]$selection -ge 1 -and [int]$selection -le $profileKeys.Count) {
    $selectedProfile = $profileKeys[[int]$selection - 1]
    $networkLatency = $networkProfiles[$selectedProfile].Latency
    $networkDesc = $networkProfiles[$selectedProfile].Description
} else {
    Write-Host "Invalid selection. Using 3G by default." -ForegroundColor Red
    $selectedProfile = "3G"
    $networkLatency = $networkProfiles["3G"].Latency
    $networkDesc = $networkProfiles["3G"].Description
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Testing with: $networkDesc" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

$results = @()

foreach ($endpoint in $endpoints) {
    $url = $baseUrl + $endpoint.Url
    
    try {
        Write-Host "Testing $($endpoint.Name)..." -ForegroundColor Yellow -NoNewline
        
        # Warm-up request (no throttling)
        Invoke-WebRequest -Uri $url -UseBasicParsing -ErrorAction SilentlyContinue | Out-Null
        
        # Measure 3 requests with throttling
        $times = @()
        for ($i = 1; $i -le 3; $i++) {
            $time = Test-APIWithThrottling -Url $url -NetworkLatency $networkLatency
            $times += $time
        }
        
        $avgTime = ($times | Measure-Object -Average).Average
        $minTime = ($times | Measure-Object -Minimum).Minimum
        $maxTime = ($times | Measure-Object -Maximum).Maximum
        
        $result = [PSCustomObject]@{
            Endpoint = $endpoint.Name
            URL = $endpoint.Url
            AvgLatency = [math]::Round($avgTime, 2)
            MinLatency = [math]::Round($minTime, 2)
            MaxLatency = [math]::Round($maxTime, 2)
            NetworkOverhead = ($networkLatency * 2)
            Status = "Success"
        }
        
        $results += $result
        
        Write-Host " Done" -ForegroundColor Green
        Write-Host "  Average: $([math]::Round($avgTime, 2)) ms" -ForegroundColor Cyan
        Write-Host "  Min: $([math]::Round($minTime, 2)) ms | Max: $([math]::Round($maxTime, 2)) ms" -ForegroundColor Gray
        Write-Host "  Network overhead: $($networkLatency * 2) ms (simulated)" -ForegroundColor DarkGray
        Write-Host ""
        
    } catch {
        $result = [PSCustomObject]@{
            Endpoint = $endpoint.Name
            URL = $endpoint.Url
            AvgLatency = "N/A"
            MinLatency = "N/A"
            MaxLatency = "N/A"
            NetworkOverhead = ($networkLatency * 2)
            Status = "Failed: $($_.Exception.Message)"
        }
        $results += $result
        
        Write-Host " Failed" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host ""
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Summary Table - $networkDesc" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$results | Format-Table -AutoSize

# Calculate statistics
$successfulTests = $results | Where-Object { $_.Status -eq "Success" }
if ($successfulTests.Count -gt 0) {
    $avgAll = ($successfulTests.AvgLatency | Measure-Object -Average).Average
    $slowest = ($successfulTests | Sort-Object AvgLatency -Descending | Select-Object -First 1)
    $fastest = ($successfulTests | Sort-Object AvgLatency | Select-Object -First 1)
    
    Write-Host "`nStatistics:" -ForegroundColor Yellow
    Write-Host "  Overall Average: $([math]::Round($avgAll, 2)) ms" -ForegroundColor White
    Write-Host "  Fastest: $($fastest.Endpoint) ($($fastest.AvgLatency) ms)" -ForegroundColor Green
    Write-Host "  Slowest: $($slowest.Endpoint) ($($slowest.AvgLatency) ms)" -ForegroundColor Red
    Write-Host "  Network Profile: $networkDesc" -ForegroundColor Cyan
    Write-Host "  Simulated RTT: $($networkLatency * 2) ms" -ForegroundColor Gray
}

Write-Host "`nTest completed!" -ForegroundColor Green
Write-Host "Note: This is a simulation. Actual network throttling would also affect bandwidth." -ForegroundColor DarkGray
