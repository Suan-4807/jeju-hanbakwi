# 로컬 종료: 웹(3000) · 서버(8000)를 끄고 DB(Docker)를 멈춥니다. 데이터는 그대로 남습니다.
# 사용: 저장소 폴더에서  .\stop.cmd   (DB 는 두고 싶으면  .\stop.cmd -KeepDb)
param([switch]$KeepDb)
$root = Split-Path -Parent $PSScriptRoot

# 포트를 잡고 있는 프로세스만(그 하위 포함) 끕니다. 다른 프로그램은 건드리지 않습니다.
foreach ($port in 3000, 8000) {
  $pids = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
  foreach ($p in $pids) { taskkill /PID $p /T /F *> $null; Write-Host "끔: 포트 $port (PID $p)" }
  if (-not $pids) { Write-Host "이미 꺼져 있음: 포트 $port" }
}

if (-not $KeepDb) {
  if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    $bin = Join-Path $env:LOCALAPPDATA 'Programs\DockerDesktop\resources\bin'
    if (Test-Path $bin) { $env:PATH = "$bin;$env:PATH" }
  }
  if (Get-Command docker -ErrorAction SilentlyContinue) {
    docker info *> $null
    if ($LASTEXITCODE -eq 0) { docker compose -f (Join-Path $root 'dev\docker-compose.yml') stop }
  }
}
Write-Host '종료 완료 (Docker Desktop 앱 자체는 켜져 있을 수 있습니다).'
