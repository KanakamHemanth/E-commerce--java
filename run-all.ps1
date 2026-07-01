# run-all.ps1
param(
    [string]$DbPassword,
    [switch]$SkipBuild,
    [switch]$KeepAlive
)

$ErrorActionPreference = "Stop"

if (-not $PSBoundParameters.ContainsKey('DbPassword')) {
    Write-Host ">>> MySQL root password not provided via parameter." -ForegroundColor Yellow
    $DbPassword = Read-Host -Prompt "Please enter MySQL root password (press Enter for empty/none)"
}

$env:DB_PASSWORD = $DbPassword
$env:DB_USER = "root"

$env:JAVA_HOME = "C:\Program Files\Java\jdk-24"
$Workspace = "c:\Users\heman\OneDrive\Desktop\Ecommerce-java"
$MavenTemp = "$Workspace\maven-temp"
$MvnPath = "$MavenTemp\apache-maven-3.9.6\bin\mvn.cmd"

# 1. Download Maven if not present
if (-not (Test-Path $MvnPath)) {
    Write-Host ">>> Portable Maven not found. Downloading Apache Maven..." -ForegroundColor Cyan
    $Url = "https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.6/apache-maven-3.9.6-bin.zip"
    $Zip = "$Workspace\maven.zip"
    
    # Try using curl.exe first, fall back to Invoke-WebRequest
    if (Get-Command curl.exe -ErrorAction SilentlyContinue) {
        Write-Host ">>> Downloading via curl..." -ForegroundColor Cyan
        & curl.exe -L -o $Zip $Url
    } else {
        Write-Host ">>> curl not found. Downloading via Invoke-WebRequest..." -ForegroundColor Cyan
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        Invoke-WebRequest -Uri $Url -OutFile $Zip
    }
    
    Write-Host ">>> Extracting Maven..." -ForegroundColor Cyan
    Expand-Archive -Path $Zip -DestinationPath $MavenTemp -Force
    Remove-Item $Zip -ErrorAction SilentlyContinue
    Write-Host ">>> Portable Maven set up successfully at $MvnPath" -ForegroundColor Green
}

# 2. Build all microservices
$Services = @("user-service", "product-service", "cart-service", "payment-service", "order-service", "api-gateway")

if (-not $SkipBuild) {
    foreach ($Service in $Services) {
        Write-Host "`n>>> Building $Service..." -ForegroundColor Cyan
        $ServiceDir = "$Workspace\$Service"
        
        # Run maven packaging in-process
        $p = Start-Process -FilePath $MvnPath -ArgumentList "clean package -DskipTests" -WorkingDirectory $ServiceDir -NoNewWindow -PassThru -Wait
        if ($p.ExitCode -ne 0) {
            Write-Host ">>> Failed to build $Service" -ForegroundColor Red
            exit $p.ExitCode
        }
    }
}


# 3. Start services in background
Write-Host "`n>>> Launching Microservices in the background..." -ForegroundColor Green

$PortMapping = @{
    "user-service" = 8081
    "product-service" = 8082
    "cart-service" = 8083
    "payment-service" = 8085
    "order-service" = 8084
    "api-gateway" = 8080
}

$Jobs = @()

# Check if Redis is running on port 6379, otherwise start a portable instance
$RedisPing = Get-NetTCPConnection -LocalPort 6379 -ErrorAction SilentlyContinue
if ($null -eq $RedisPing) {
    Write-Host "`n>>> Redis not found running on port 6379." -ForegroundColor Yellow
    $RedisTemp = "$Workspace\redis-temp"
    $RedisPath = "$RedisTemp\redis-server.exe"
    
    if (-not (Test-Path $RedisPath)) {
        Write-Host ">>> Downloading portable Redis..." -ForegroundColor Cyan
        $RedisUrl = "https://github.com/tporadowski/redis/releases/download/v5.0.14.1/Redis-x64-5.0.14.1.zip"
        $RedisZip = "$Workspace\redis.zip"
        
        if (Get-Command curl.exe -ErrorAction SilentlyContinue) {
            & curl.exe -L -o $RedisZip $RedisUrl
        } else {
            [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
            Invoke-WebRequest -Uri $RedisUrl -OutFile $RedisZip
        }
        
        Write-Host ">>> Extracting Redis..." -ForegroundColor Cyan
        Expand-Archive -Path $RedisZip -DestinationPath $RedisTemp -Force
        Remove-Item $RedisZip -ErrorAction SilentlyContinue
        Write-Host ">>> Portable Redis set up successfully at $RedisPath" -ForegroundColor Green
    }
    
    Write-Host ">>> Starting portable Redis on port 6379..." -ForegroundColor Cyan
    $RedisOut = "$RedisTemp\stdout.log"
    $RedisErr = "$RedisTemp\stderr.log"
    $RedisProcess = Start-Process -FilePath $RedisPath -WorkingDirectory $RedisTemp -RedirectStandardOutput $RedisOut -RedirectStandardError $RedisErr -WindowStyle Hidden -PassThru
    $Jobs += [PSCustomObject]@{
        "Service Name" = "redis"
        "Process ID"   = $RedisProcess.Id
        "Local Port"   = 6379
    }
    # Allow Redis a moment to bind and start
    Start-Sleep -Seconds 1
} else {
    Write-Host "`n>>> Redis is already running on port 6379." -ForegroundColor Green
}

foreach ($Service in $Services) {
    $ServiceDir = "$Workspace\$Service"
    $JarFile = Get-ChildItem -Path "$ServiceDir\target" -Filter *.jar | Select-Object -First 1
    if ($null -eq $JarFile) {
        Write-Host ">>> Error: Compiled jar not found in $ServiceDir\target" -ForegroundColor Red
        continue
    }
    $JarPath = $JarFile.FullName
    
    Write-Host ">>> Starting $Service on port $($PortMapping[$Service])..." -ForegroundColor Cyan
    
    $OutFile = "$ServiceDir\stdout.log"
    $ErrFile = "$ServiceDir\stderr.log"
    # Launch Java process and redirect output
    $Process = Start-Process -FilePath "java" -ArgumentList "-jar `"$JarPath`"" -WorkingDirectory $ServiceDir -RedirectStandardOutput $OutFile -RedirectStandardError $ErrFile -WindowStyle Hidden -PassThru
    $Jobs += [PSCustomObject]@{
        "Service Name" = $Service
        "Process ID"   = $Process.Id
        "Local Port"   = $PortMapping[$Service]
    }
    
    # Pause slightly to throttle startup resources
    Start-Sleep -Seconds 2
}

Write-Host "`n>>> Starting Vite React Frontend..." -ForegroundColor Cyan
$FrontendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory "$Workspace\frontend" -RedirectStandardOutput "$Workspace\frontend\stdout.log" -RedirectStandardError "$Workspace\frontend\stderr.log" -WindowStyle Hidden -PassThru
$Jobs += [PSCustomObject]@{
    "Service Name" = "frontend"
    "Process ID"   = $FrontendProcess.Id
    "Local Port"   = 3000
}

Write-Host "`n>>> All services started successfully!" -ForegroundColor Green
Write-Host "--------------------------------------------------------"
$Jobs | Format-Table -AutoSize
Write-Host "--------------------------------------------------------"
Write-Host "To stop a service, run: Stop-Process -Id <Process ID>" -ForegroundColor Yellow
Write-Host "To stop all running services at once, run:" -ForegroundColor Yellow
Write-Host "Get-Process -Id $($Jobs.('Process ID') -join ', ') | Stop-Process" -ForegroundColor Yellow
Write-Host "--------------------------------------------------------"

if ($KeepAlive) {
    Write-Host "`n>>> -KeepAlive flag is set. Keeping script session open..." -ForegroundColor Green
    while ($true) {
        Start-Sleep -Seconds 5
    }
}

