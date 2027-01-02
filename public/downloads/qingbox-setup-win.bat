@echo off
chcp 65001 >nul
title Lumi 一键配置工具
powershell -NoProfile -ExecutionPolicy Bypass -Command "iex ((Get-Content -LiteralPath '%~f0' -Encoding UTF8 | Select-Object -Skip 5) -join [char]10)"
exit /b
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$BaseUrl = ""
$Model = "deepseek-chat"
$ProviderId = "lumi"
$ProviderName = "Lumi"
$EnvKeyName = "LUMI_API_KEY"
$WireApi = "chat"
$ExampleUrl = "https://your-api-endpoint.example.com/v1"

Write-Host "========================================"
Write-Host " Lumi 一键配置工具  v1.1.0"
Write-Host " 系统：Windows"
Write-Host "========================================"
Write-Host ""
Write-Host "本脚本只配置 Codex，不会改动其他软件的 OpenAI 设置。"
Write-Host "它会备份已有 Codex 配置，写入你填写的接口地址，并把密钥保存为仅 Codex 读取的 $EnvKeyName。"
Write-Host "之后运行 Codex 时，API 密钥、对话和 Codex 读取的文件会发送到你填写的接口地址。"
Write-Host "脚本不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
Write-Host "还没有密钥？可以先打开控制台：https://platform.deepseek.com"
Write-Host "官方 DeepSeek 接口地址示例：https://api.deepseek.com"
Write-Host "示例占位地址 $ExampleUrl 不能直接使用。"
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

while ($true) {
  $BaseUrl = (Read-Host "请输入你的接口地址（必须以 http:// 或 https:// 开头）").Trim()
  if ([string]::IsNullOrWhiteSpace($BaseUrl)) {
    Write-Host "接口地址不能为空，请填写你自己的接口地址。"
    continue
  }
  if ($BaseUrl -like "*your-api-endpoint.example.com*") {
    Write-Host "示例地址不能使用，请填写真实的接口地址。"
    continue
  }
  if ($BaseUrl -notmatch "^https?://") {
    Write-Host "接口地址必须以 http:// 或 https:// 开头。"
    continue
  }
  break
}

$secure = Read-Host "请输入 API 密钥（输入时不显示）" -AsSecureString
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
Write-Host "即将写入 Codex 配置，并把密钥保存为用户环境变量 $EnvKeyName。"
Write-Host "接口地址：$BaseUrl"
Write-Host "不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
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
# 由 Lumi 一键配置工具生成。如需恢复，请使用同目录下的 .bak 备份。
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

$lumiDir = Join-Path $env:USERPROFILE ".lumi"
New-Item -ItemType Directory -Force -Path $lumiDir | Out-Null
$existingKey = [Environment]::GetEnvironmentVariable($EnvKeyName, "User")
if ([string]::IsNullOrEmpty($existingKey)) {
  $legacyKey = [Environment]::GetEnvironmentVariable("QINGBOX_API_KEY", "User")
  if (-not [string]::IsNullOrEmpty($legacyKey)) {
    $existingKey = $legacyKey
  }
}
if (-not [string]::IsNullOrEmpty($existingKey)) {
  $stamp = Get-Date -Format "yyyyMMddHHmmss"
  $keyBackup = Join-Path $lumiDir "env-backup-$stamp.txt"
  $utf8Backup = New-Object System.Text.UTF8Encoding $false
  [System.IO.File]::WriteAllText($keyBackup, "$EnvKeyName=$existingKey`n", $utf8Backup)
  Write-Host "已备份原有密钥到：$keyBackup"
}

[Environment]::SetEnvironmentVariable($EnvKeyName, $apiKey, "User")

Write-Host ""
Write-Host "配置完成。"
Write-Host "  Codex 配置：$configFile"
Write-Host "  API 地址：$BaseUrl"
Write-Host "  默认模型：$Model"
Write-Host "  本地密钥变量：$EnvKeyName"
Write-Host "未修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
Write-Host "之后运行 Codex 时，API 密钥、对话和 Codex 读取的文件会发送到 $BaseUrl。"
Write-Host ""
Write-Host "请关闭当前窗口，再打开一个新的终端，然后运行："
Write-Host "  codex"
Write-Host ""
Write-Host "第一次验证时，请粘贴下面这句话："
Write-Host "  请用中文回复“连接成功”，不要读取、修改文件，也不要执行命令。"
Write-Host ""
Write-Host "如果使用 Codex 桌面端，请确认接口地址和模型与上面一致，并使用同一把密钥。"
Write-Host ""
Write-Host "按 Enter 键关闭窗口。"
[void](Read-Host)
