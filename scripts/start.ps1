# 로컬 시작: DB(Docker) → 서버(8000) → 웹(3000). 이미 켜진 것은 건너뜁니다.
# 사용: 저장소 폴더에서  .\start.cmd   (또는  powershell -File scripts\start.ps1)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$run = Join-Path $root '.run'          # 로그 폴더 (git 에 올리지 않음)
New-Item -ItemType Directory -Force $run | Out-Null

function Test-Port($port) { [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) }
function Wait-Url($url, $sec) {
  for ($i = 0; $i -lt $sec; $i++) {
    try { Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { Start-Sleep 1 }
  }
  return $false
}

# 0. 필요한 파일 확인 (값은 직접 채우는 파일이라 없으면 알려만 줍니다)
foreach ($f in 'api\.env', 'web\.env.local') {
  if (-not (Test-Path (Join-Path $root $f))) { Write-Host "없음: $f  → README 의 '1. 비밀 값 파일 만들기' 를 먼저 하세요." -ForegroundColor Red; exit 1 }
}

# 1. DB (Docker). Docker Desktop 이 꺼져 있으면 켭니다.
$docker = Get-Command docker -ErrorAction SilentlyContinue
if (-not $docker) {
  $bin = Join-Path $env:LOCALAPPDATA 'Programs\DockerDesktop\resources\bin'
  if (Test-Path $bin) { $env:PATH = "$bin;$env:PATH" }
}
if (Get-Command docker -ErrorAction SilentlyContinue) {
  docker info *> $null
  if ($LASTEXITCODE -ne 0) {
    Write-Host 'Docker Desktop 을 켜는 중… (1~2분)'
    $exe = Join-Path $env:LOCALAPPDATA 'Programs\DockerDesktop\Docker Desktop.exe'
    if (Test-Path $exe) { Start-Process $exe } else { Write-Host 'Docker Desktop 을 직접 켜 주세요.' -ForegroundColor Red; exit 1 }
    for ($i = 0; $i -lt 120; $i++) { docker info *> $null; if ($LASTEXITCODE -eq 0) { break }; Start-Sleep 2 }
  }
  docker compose -f (Join-Path $root 'dev\docker-compose.yml') up -d
} else {
  Write-Host 'Docker 가 없어 DB 는 건너뜁니다 (api/.env 가 클라우드 Supabase 를 가리킬 때만 괜찮습니다).' -ForegroundColor Yellow
}

# 2. 서버 (api) :8000
if (Test-Port 8000) { Write-Host '서버: 이미 켜져 있음 (8000)' } else {
  $uv = Join-Path $root 'api\.venv\Scripts\uvicorn.exe'
  if (-not (Test-Path $uv)) { Write-Host '서버 설치가 안 됨 → README 3번(venv · pip install)을 먼저 하세요.' -ForegroundColor Red; exit 1 }
  Start-Process $uv -ArgumentList 'main:app', '--port', '8000' -WorkingDirectory (Join-Path $root 'api') -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $run 'api.log') -RedirectStandardError (Join-Path $run 'api.err.log')
}

# 3. 웹 (web) :3000
if (Test-Port 3000) { Write-Host '웹: 이미 켜져 있음 (3000)' } else {
  if (-not (Test-Path (Join-Path $root 'web\node_modules'))) { Write-Host '웹 설치가 안 됨 → web 폴더에서 npm install 을 먼저 하세요.' -ForegroundColor Red; exit 1 }
  Start-Process 'cmd.exe' -ArgumentList '/c', 'npm run dev' -WorkingDirectory (Join-Path $root 'web') -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $run 'web.log') -RedirectStandardError (Join-Path $run 'web.err.log')
}

$apiOk = Wait-Url 'http://localhost:8000/health' 90
$webOk = Wait-Url 'http://localhost:3000' 60
Write-Host ''
Write-Host ("서버  http://localhost:8000/docs   " + $(if ($apiOk) { '✅' } else { '⏳ 로그: .run\api.err.log' }))
Write-Host ("웹    http://localhost:3000/visitors " + $(if ($webOk) { '✅' } else { '⏳ 로그: .run\web.err.log' }))
Write-Host '끄기: .\stop.cmd'
