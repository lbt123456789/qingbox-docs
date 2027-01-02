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

const model = siteConfig.defaultModel;
const providerId = siteConfig.providerId;
const providerName = siteConfig.providerName;
const envKey = siteConfig.envKeyName;
const wireApi = siteConfig.wireApi;
const consoleUrl = siteConfig.consoleUrl;
const exampleUrl = siteConfig.exampleApiBaseUrl;
const officialUrl = siteConfig.officialDeepSeekApiUrl;
const version = siteConfig.versions.qingboxScript;
const consoleHint = consoleUrl
  ? `还没有密钥？可以先打开控制台：${consoleUrl}`
  : "还没有密钥？请先到你使用的服务控制台创建 API 密钥。";

function unixScript(osLabel) {
  return `#!/usr/bin/env bash
# Lumi 一键配置脚本 ${version}（${osLabel}）
# 只配置 Codex。不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。运行 Codex 后，密钥和对话会发送到配置的接口地址。
set -euo pipefail

BASE_URL=""
MODEL="${model}"
PROVIDER_ID="${providerId}"
PROVIDER_NAME="${providerName}"
ENV_KEY_NAME="${envKey}"
WIRE_API="${wireApi}"
EXAMPLE_URL="${exampleUrl}"

echo "========================================"
echo " Lumi 一键配置工具  v${version}"
echo " 系统：${osLabel}"
echo "========================================"
echo
echo "本脚本只配置 Codex，不会改动其他软件的 OpenAI 设置。"
echo "它会："
echo "  1. 询问你自己的接口地址和 API 密钥"
echo "  2. 备份已有的 ~/.codex/config.toml 和 ~/.lumi/env"
echo "  3. 把你填写的接口地址写入 Codex 配置"
echo "  4. 把密钥保存为仅 Codex 读取的 ${envKey}"
echo
echo "之后运行 Codex 时，API 密钥、对话和 Codex 读取的文件会发送到你填写的接口地址。"
echo "脚本不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
echo "${consoleHint}"
echo "官方 DeepSeek 接口地址示例：${officialUrl}"
echo "示例占位地址 ${exampleUrl} 不能直接使用。"
echo

ARCH="$(uname -m)"
echo "检测到芯片架构：\${ARCH}"
echo

if ! command -v codex >/dev/null 2>&1; then
  echo "提示：当前还没有检测到 codex 命令。可以先完成配置，再按文档安装 Codex。"
  echo
fi

while true; do
  printf "请输入你的接口地址（必须以 http:// 或 https:// 开头）: "
  if ! read -r BASE_URL; then
    echo "没有输入接口地址，已退出。"
    exit 1
  fi
  BASE_URL="$(printf '%s' "\${BASE_URL}" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
  if [ -z "\${BASE_URL}" ]; then
    echo "接口地址不能为空，请填写你自己的接口地址。"
    continue
  fi
  case "\${BASE_URL}" in
    *your-api-endpoint.example.com*)
      echo "示例地址不能使用，请填写真实的接口地址。"
      continue
      ;;
  esac
  case "\${BASE_URL}" in
    http://*|https://*) break ;;
    *)
      echo "接口地址必须以 http:// 或 https:// 开头。"
      ;;
  esac
done

printf "请输入 API 密钥（输入时不显示）: "
read -r -s API_KEY || true
echo
if [ -z "\${API_KEY}" ]; then
  echo "没有输入密钥，已退出。"
  exit 1
fi

KEY_LEN=\${#API_KEY}
KEY_TAIL="\${API_KEY: -4}"
echo "已读取密钥，长度 \${KEY_LEN}，末尾 \${KEY_TAIL}。"
echo "即将写入："
echo "  Codex 配置：\${CODEX_HOME:-$HOME/.codex}/config.toml"
echo "  接口地址：\${BASE_URL}"
echo "  本地密钥变量：\${ENV_KEY_NAME}"
echo "不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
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
LUMI_DIR="\${HOME}/.lumi"
mkdir -p "\${CODEX_DIR}" "\${LUMI_DIR}"
if [ ! -f "\${LUMI_DIR}/env" ] && [ -f "\${HOME}/.qingbox/env" ]; then
  cp "\${HOME}/.qingbox/env" "\${LUMI_DIR}/env"
  chmod 600 "\${LUMI_DIR}/env"
  echo "已从旧配置目录复制本地密钥文件。"
fi

if [ -f "\${CONFIG_FILE}" ]; then
  BACKUP="\${CONFIG_FILE}.bak.$(date +%Y%m%d%H%M%S)"
  cp "\${CONFIG_FILE}" "\${BACKUP}"
  echo "已备份原配置：\${BACKUP}"
fi

cat > "\${CONFIG_FILE}" <<EOF
# 由 Lumi 一键配置工具生成。如需恢复，请使用同目录下的 .bak 备份。
model = "\${MODEL}"
model_provider = "\${PROVIDER_ID}"

[model_providers.\${PROVIDER_ID}]
name = "\${PROVIDER_NAME}"
base_url = "\${BASE_URL}"
env_key = "\${ENV_KEY_NAME}"
wire_api = "\${WIRE_API}"
EOF

# 密钥单独保存在仅本人可读写的文件中，避免写进 config.toml。
# 只设置 LUMI_API_KEY，避免覆盖其他软件正在使用的 OpenAI 环境变量。
if [ -f "\${LUMI_DIR}/env" ]; then
  ENV_BACKUP="\${LUMI_DIR}/env.bak.$(date +%Y%m%d%H%M%S)"
  cp "\${LUMI_DIR}/env" "\${ENV_BACKUP}"
  chmod 600 "\${ENV_BACKUP}"
  echo "已备份原密钥文件：\${ENV_BACKUP}"
fi
ESCAPED_KEY=\${API_KEY//\\'/\\'\\\\\\'\\'}
umask 077
cat > "\${LUMI_DIR}/env" <<EOF
# Lumi 本地环境。不要把这个文件发给别人。
# 只给 Codex 使用，不会改写 OPENAI_API_KEY 或 OPENAI_BASE_URL。
export \${ENV_KEY_NAME}='\${ESCAPED_KEY}'
EOF
chmod 600 "\${LUMI_DIR}/env"

append_source_line() {
  local rc_file="\$1"
  local line='[ -f "$HOME/.lumi/env" ] && . "$HOME/.lumi/env"'
  if [ ! -f "\${rc_file}" ]; then
    printf '%s\\n' "\${line}" > "\${rc_file}"
    echo "已写入 shell 配置：\${rc_file}"
    return
  fi
  if ! grep -F '. "$HOME/.lumi/env"' "\${rc_file}" >/dev/null 2>&1; then
    RC_BACKUP="\${rc_file}.lumi.bak.$(date +%Y%m%d%H%M%S)"
    cp "\${rc_file}" "\${RC_BACKUP}"
    printf '\\n%s\\n' "\${line}" >> "\${rc_file}"
    echo "已备份并更新 shell 配置：\${rc_file}"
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
echo "  本地密钥变量：\${ENV_KEY_NAME}"
echo "未修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
echo "之后运行 Codex 时，API 密钥、对话和 Codex 读取的文件会发送到 \${BASE_URL}。"
echo
echo "请关闭当前终端，再打开一个新终端，然后运行："
echo "  codex"
echo
echo "第一次验证时，请粘贴下面这句话："
echo "  请用中文回复“连接成功”，不要读取、修改文件，也不要执行命令。"
echo
echo "如果使用 Codex 桌面端，请确认接口地址和模型与上面一致，并使用同一把密钥。"
echo
`;
}

function windowsBat() {
  const ps = `
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$BaseUrl = ""
$Model = "${model}"
$ProviderId = "${providerId}"
$ProviderName = "${providerName}"
$EnvKeyName = "${envKey}"
$WireApi = "${wireApi}"
$ExampleUrl = "${exampleUrl}"

Write-Host "========================================"
Write-Host " Lumi 一键配置工具  v${version}"
Write-Host " 系统：Windows"
Write-Host "========================================"
Write-Host ""
Write-Host "本脚本只配置 Codex，不会改动其他软件的 OpenAI 设置。"
Write-Host "它会备份已有 Codex 配置，写入你填写的接口地址，并把密钥保存为仅 Codex 读取的 $EnvKeyName。"
Write-Host "之后运行 Codex 时，API 密钥、对话和 Codex 读取的文件会发送到你填写的接口地址。"
Write-Host "脚本不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
Write-Host "${consoleHint}"
Write-Host "官方 DeepSeek 接口地址示例：${officialUrl}"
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
[System.IO.File]::WriteAllText($configFile, $config.Replace("\`r\`n", "\`n") + "\`n", $utf8)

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
  [System.IO.File]::WriteAllText($keyBackup, "$EnvKeyName=$existingKey\`n", $utf8Backup)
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
`.replace(/^\n/, "");

  const header = [
    "@echo off",
    "chcp 65001 >nul",
    "title Lumi 一键配置工具",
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

console.log("已生成 Lumi 一键配置脚本：");
for (const [name, hash] of Object.entries(checksums)) {
  console.log(`  ${name}  ${hash}`);
}
