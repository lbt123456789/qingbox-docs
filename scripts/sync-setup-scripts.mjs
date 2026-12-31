/**
 * 根据 src/config/siteConfig.ts 生成三份一键配置脚本，并写出 SHA-256 校验值。
 * 站长改完配置后运行 npm run sync-scripts 即可。
 */
import { createHash } from "node:crypto";
import { chmod, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "downloads");
const bundled = path.join(root, "node_modules", ".qingbox-site-config.mjs");

await build({
  entryPoints: [path.join(root, "src/config/siteConfig.ts")],
  bundle: true,
  format: "esm",
  platform: "node",
  outfile: bundled,
  logLevel: "silent",
});

const { siteConfig } = await import(`${pathToFileURL(bundled).href}?t=${Date.now()}`);

const baseUrl = siteConfig.apiBaseUrl;
const model = siteConfig.defaultModel;
const providerId = siteConfig.providerId;
const providerName = siteConfig.providerName;
const envKey = siteConfig.envKeyName;
const wireApi = siteConfig.wireApi;
const consoleUrl = siteConfig.consoleUrl;
const version = siteConfig.versions.qingboxScript;

function unixScript(osLabel) {
  return `#!/usr/bin/env bash
# QingBox 一键配置脚本 ${version}（${osLabel}）
# 只在本机写入 Codex 配置和用户环境变量，不会把密钥发送到网站。
set -euo pipefail

BASE_URL="${baseUrl}"
MODEL="${model}"
PROVIDER_ID="${providerId}"
PROVIDER_NAME="${providerName}"
ENV_KEY_NAME="${envKey}"
WIRE_API="${wireApi}"
CONSOLE_URL="${consoleUrl}"

echo "========================================"
echo " QingBox 一键配置工具  v${version}"
echo " 系统：${osLabel}"
echo "========================================"
echo
echo "本脚本会："
echo "  1. 询问你的 QingBox API Key"
echo "  2. 备份已有的 ~/.codex/config.toml"
echo "  3. 写入 Codex 供应商和 OpenAI 兼容接口地址"
echo
echo "密钥只保存在你自己的电脑上。"
echo "还没有密钥？请先打开中转站后台：${consoleUrl}"
echo

ARCH="$(uname -m)"
echo "检测到芯片架构：\${ARCH}"
echo

if ! command -v codex >/dev/null 2>&1; then
  echo "提示：当前还没有检测到 codex 命令。可以先完成配置，再按文档安装 Codex。"
  echo
fi

printf "API 地址 [%s]: " "\${BASE_URL}"
read -r INPUT_URL || true
if [ -n "\${INPUT_URL}" ]; then
  BASE_URL="\${INPUT_URL}"
fi

case "\${BASE_URL}" in
  http://*|https://*) ;;
  *)
    echo "API 地址必须以 http:// 或 https:// 开头。"
    exit 1
    ;;
esac

printf "请输入 QingBox API Key（输入时不显示）: "
read -r -s API_KEY || true
echo
if [ -z "\${API_KEY}" ]; then
  echo "没有输入密钥，已退出。"
  exit 1
fi

KEY_LEN=\${#API_KEY}
KEY_TAIL="\${API_KEY: -4}"
echo "已读取密钥，长度 \${KEY_LEN}，末尾 \${KEY_TAIL}。"
printf "确认写入本机配置？[Y/n] "
read -r CONFIRM || true
case "\${CONFIRM}" in
  n|N|no|NO)
    echo "已取消，没有修改任何文件。"
    exit 0
    ;;
esac

CODEX_DIR="\${CODEX_HOME:-$HOME/.codex}"
CONFIG_FILE="\${CODEX_DIR}/config.toml"
QINGBOX_DIR="\${HOME}/.qingbox"
mkdir -p "\${CODEX_DIR}" "\${QINGBOX_DIR}"

if [ -f "\${CONFIG_FILE}" ]; then
  BACKUP="\${CONFIG_FILE}.bak.$(date +%Y%m%d%H%M%S)"
  cp "\${CONFIG_FILE}" "\${BACKUP}"
  echo "已备份原配置：\${BACKUP}"
fi

cat > "\${CONFIG_FILE}" <<EOF
# 由 QingBox 一键配置工具生成。如需恢复，请使用同目录下的 .bak 备份。
model = "\${MODEL}"
model_provider = "\${PROVIDER_ID}"

[model_providers.\${PROVIDER_ID}]
name = "\${PROVIDER_NAME}"
base_url = "\${BASE_URL}"
env_key = "\${ENV_KEY_NAME}"
wire_api = "\${WIRE_API}"
EOF

# 密钥单独保存在仅本人可读写的文件中，避免写进 config.toml。
# 单引号需要转义，避免密钥里的特殊字符破坏本地环境文件。
ESCAPED_KEY=\${API_KEY//\\'/\\'\\\\\\'\\'}
umask 077
cat > "\${QINGBOX_DIR}/env" <<EOF
# QingBox 本地环境。不要把这个文件发给别人。
export \${ENV_KEY_NAME}='\${ESCAPED_KEY}'
export OPENAI_API_KEY='\${ESCAPED_KEY}'
export OPENAI_BASE_URL='\${BASE_URL}'
EOF
chmod 600 "\${QINGBOX_DIR}/env"

append_source_line() {
  local rc_file="\$1"
  local line='[ -f "$HOME/.qingbox/env" ] && . "$HOME/.qingbox/env"'
  if [ ! -f "\${rc_file}" ]; then
    printf '%s\\n' "\${line}" > "\${rc_file}"
    return
  fi
  if ! grep -F '. "$HOME/.qingbox/env"' "\${rc_file}" >/dev/null 2>&1; then
    printf '\\n%s\\n' "\${line}" >> "\${rc_file}"
  fi
}

append_source_line "\${HOME}/.zshrc"
append_source_line "\${HOME}/.bashrc"
if [ -f "\${HOME}/.bash_profile" ]; then
  append_source_line "\${HOME}/.bash_profile"
fi

echo
echo "配置完成。"
echo "  Codex 配置：\${CONFIG_FILE}"
echo "  API 地址：\${BASE_URL}"
echo "  默认模型：\${MODEL}"
echo
echo "请关闭当前终端，再打开一个新终端，然后运行："
echo "  codex"
echo
echo "第一次验证时，请粘贴下面这句话："
echo "  请用中文回复“连接成功”，不要读取、修改文件，也不要执行命令。"
echo
echo "如果使用 Cherry Studio，请在软件里新建供应商，并填写："
echo "  API 地址：\${BASE_URL}"
echo "  模型：\${MODEL}"
echo "  API Key：使用你刚才输入的同一把密钥"
echo
`;
}

function windowsBat() {
  const ps = `
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$BaseUrl = "${baseUrl}"
$Model = "${model}"
$ProviderId = "${providerId}"
$ProviderName = "${providerName}"
$EnvKeyName = "${envKey}"
$WireApi = "${wireApi}"
$ConsoleUrl = "${consoleUrl}"

Write-Host "========================================"
Write-Host " QingBox 一键配置工具  v${version}"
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
[System.IO.File]::WriteAllText($configFile, $config.Replace("\`r\`n", "\`n") + "\`n", $utf8)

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
`.replace(/^\n/, "");

  const header = [
    "@echo off",
    "chcp 65001 >nul",
    "title QingBox 一键配置工具",
    "powershell -NoProfile -ExecutionPolicy Bypass -Command \"iex ((Get-Content -LiteralPath '%~f0' -Encoding UTF8 | Select-Object -Skip 5) -join [char]10)\"",
    "exit /b",
    "",
  ].join("\r\n");

  return "\uFEFF" + header + ps.replace(/\n/g, "\r\n");
}

await mkdir(outDir, { recursive: true });

const files = {
  "qingbox-setup-win.bat": windowsBat(),
  "qingbox-setup-mac.command": unixScript("macOS"),
  "qingbox-setup-linux.sh": unixScript("Linux"),
};

const checksums = {};
for (const [name, content] of Object.entries(files)) {
  const target = path.join(outDir, name);
  await writeFile(target, content, "utf8");
  if (!name.endsWith(".bat")) {
    await chmod(target, 0o755);
  }
  checksums[name] = createHash("sha256").update(content, "utf8").digest("hex");
}

await writeFile(
  path.join(outDir, "checksums.json"),
  JSON.stringify(
    {
      version,
      generatedFrom: "src/config/siteConfig.ts",
      files: checksums,
    },
    null,
    2,
  ) + "\n",
  "utf8",
);

console.log("已生成 QingBox 一键配置脚本：");
for (const [name, hash] of Object.entries(checksums)) {
  console.log(`  ${name}  ${hash}`);
}
