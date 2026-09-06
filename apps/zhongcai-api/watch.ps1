# watch.ps1 — axum 后端热更新开发脚本（沙箱 PowerShell 版）
# 用法: powershell -File watch.ps1
# 效果: 加载 .env.local 环境变量 → cargo watch 监听 src/，文件变更自动重新编译并重启服务
$ErrorActionPreference = "Stop"

# 1. 工具链与 libpq 路径（必须含 msys2 ucrt64\bin，否则 gcc 的 cc1/as/ld 找不到 DLL）
$env:CARGO_HOME = "E:\caches\rust\cargo"
$env:RUSTUP_HOME = "E:\caches\rust\rustup"
$env:PATH = "E:\msys64\ucrt64\bin;E:\caches\rust\cargo\bin;C:\Postgres\Server\pgsql\bin;" + $env:PATH

# 2. 加载 .env.local
if (Test-Path (Join-Path $PSScriptRoot ".env.local")) {
  Get-Content (Join-Path $PSScriptRoot ".env.local") | ForEach-Object {
    if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
      [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
    }
  }
}

Set-Location $PSScriptRoot
Write-Host "[watch] cargo watch 已启动: 修改 src/ 下文件将自动重新编译并重启 (Ctrl+C 停止)" -ForegroundColor Cyan
cargo watch -q -c -w src -x run
