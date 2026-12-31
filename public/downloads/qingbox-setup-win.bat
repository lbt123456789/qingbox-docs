@echo off
chcp 65001 >nul
title QingBox 一键配置工具
powershell -NoProfile -ExecutionPolicy Bypass -Command "iex ((Get-Content -LiteralPath '%~f0' -Encoding UTF8 | Select-Object -Skip 5) -join [char]10)"
exit /b
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$BaseUrl = "https://api.qydw.men/v1"
$Model = "deepseek-chat"
$ProviderId = "qingbox"
$ProviderName = "QingBox"
$EnvKeyName = "QINGBOX_API_KEY"
$WireApi = "chat"
$ConsoleUrl = "https://api.qydw.men"

Write-Host "========================================"
Write-Host " QingBox 一键配置工具  v1.0.0"
Write-Host " 系统：Windows"
Write-Host "========================================"
Write-Host ""
Write-Host "本脚本会询问 QingBox API Key，并在本机写入 Codex 配置。"
Write-Host "密钥不会上传到网站。还没有密钥？请先打开：$ConsoleUrl"
Write-Host ""

$arch = $env:PROCESSOR_ARCHITECTURE
Write-Host "检测到系统架构：$arch"
if ($arch -eq "ARM64") {
  Write-Host "这是 ARM64 Windows，请确认你下载的软件也是 ARM64 版本。"
} else {
  Write-Host "这是 x64 Windows，大多数软件请选择 Intel / AMD x64。"
}
Write-Host ""

if (-not (Get-Command codex -ErrorAction SilentlyContinue)) {
  Write-Host "提示：当前还没有检测到 codex 命令。可以先完成配置，再按文档安装 Codex。"
  Write-Host ""
}

$inputUrl = Read-Host "API 地址 [$BaseUrl]"
if ($inputUrl -and $inputUrl.Trim().Length -gt 0) {
  $BaseUrl = $inputUrl.Trim()
}
if ($BaseUrl -notmatch "^https?://") {
  Write-Host "API 地址必须以 http:// 或 https:// 开头。"
  exit 1
}

$secure = Read-Host "请输入 QingBox API Key（输入时不显示）" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $apiKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if ([string]::IsNullOrWhiteSpace($apiKey)) {
  Write-Host "没有输入密钥，已退出。"
  exit 1
}

$tail = if ($apiKey.Length -ge 4) { $apiKey.Substring($apiKey.Length - 4) } else { "****" }
Write-Host ("已读取密钥，长度 {0}，末尾 {1}。" -f $apiKey.Length, $tail)
$confirm = Read-Host "确认写入本机配置？[Y/n]"
if ($confirm -match "^[nN]") {
  Write-Host "已取消，没有修改任何文件。"
  exit 0
}

$codexDir = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $env:USERPROFILE ".codex" }
$configFile = Join-Path $codexDir "config.toml"
New-Item -ItemType Directory -Force -Path $codexDir | Out-Null

if (Test-Path $configFile) {
  $stamp = Get-Date -Format "yyyyMMddHHmmss"
  $backup = "$configFile.bak.$stamp"
  Copy-Item $configFile $backup
  Write-Host "已备份原配置：$backup"
}

$config = @"
# 由 QingBox 一键配置工具生成。如需恢复，请使用同目录下的 .bak 备份。
model = "$Model"
model_provider = "$ProviderId"

[model_providers.$ProviderId]
name = "$ProviderName"
base_url = "$BaseUrl"
env_key = "$EnvKeyName"
wire_api = "$WireApi"
"@

$utf8 = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText($configFile, $config.Replace("`r`n", "`n") + "`n", $utf8)

[Environment]::SetEnvironmentVariable($EnvKeyName, $apiKey, "User")
[Environment]::SetEnvironmentVariable("OPENAI_API_KEY", $apiKey, "User")
[Environment]::SetEnvironmentVariable("OPENAI_BASE_URL", $BaseUrl, "User")

Write-Host ""
Write-Host "配置完成。"
Write-Host "  Codex 配置：$configFile"
Write-Host "  API 地址：$BaseUrl"
Write-Host "  默认模型：$Model"
Write-Host ""
Write-Host "请关闭当前窗口，再打开一个新的终端，然后运行："
Write-Host "  codex"
Write-Host ""
Write-Host "第一次验证时，请粘贴下面这句话："
Write-Host "  请用中文回复“连接成功”，不要读取、修改文件，也不要执行命令。"
Write-Host ""
Write-Host "如果使用 Cherry Studio，请在软件里新建供应商，并填写："
Write-Host "  API 地址：$BaseUrl"
Write-Host "  模型：$Model"
Write-Host "  API Key：使用你刚才输入的同一把密钥"
Write-Host ""
Write-Host "按 Enter 键关闭窗口。"
[void](Read-Host)
