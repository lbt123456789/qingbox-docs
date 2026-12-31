#!/usr/bin/env bash
# QingBox 一键配置脚本 1.0.0（macOS）
# 只在本机写入 Codex 配置和用户环境变量，不会把密钥发送到网站。
set -euo pipefail

BASE_URL="https://api.qydw.men/v1"
MODEL="deepseek-chat"
PROVIDER_ID="qingbox"
PROVIDER_NAME="QingBox"
ENV_KEY_NAME="QINGBOX_API_KEY"
WIRE_API="chat"
CONSOLE_URL="https://api.qydw.men"

echo "========================================"
echo " QingBox 一键配置工具  v1.0.0"
echo " 系统：macOS"
echo "========================================"
echo
echo "本脚本会："
echo "  1. 询问你的 QingBox API Key"
echo "  2. 备份已有的 ~/.codex/config.toml"
echo "  3. 写入 Codex 供应商和 OpenAI 兼容接口地址"
echo
echo "密钥只保存在你自己的电脑上。"
echo "还没有密钥？请先打开中转站后台：https://api.qydw.men"
echo

ARCH="$(uname -m)"
echo "检测到芯片架构：${ARCH}"
echo

if ! command -v codex >/dev/null 2>&1; then
  echo "提示：当前还没有检测到 codex 命令。可以先完成配置，再按文档安装 Codex。"
  echo
fi

printf "API 地址 [%s]: " "${BASE_URL}"
read -r INPUT_URL || true
if [ -n "${INPUT_URL}" ]; then
  BASE_URL="${INPUT_URL}"
fi

case "${BASE_URL}" in
  http://*|https://*) ;;
  *)
    echo "API 地址必须以 http:// 或 https:// 开头。"
    exit 1
    ;;
esac

printf "请输入 QingBox API Key（输入时不显示）: "
read -r -s API_KEY || true
echo
if [ -z "${API_KEY}" ]; then
  echo "没有输入密钥，已退出。"
  exit 1
fi

KEY_LEN=${#API_KEY}
KEY_TAIL="${API_KEY: -4}"
echo "已读取密钥，长度 ${KEY_LEN}，末尾 ${KEY_TAIL}。"
printf "确认写入本机配置？[Y/n] "
read -r CONFIRM || true
case "${CONFIRM}" in
  n|N|no|NO)
    echo "已取消，没有修改任何文件。"
    exit 0
    ;;
esac

CODEX_DIR="${CODEX_HOME:-$HOME/.codex}"
CONFIG_FILE="${CODEX_DIR}/config.toml"
QINGBOX_DIR="${HOME}/.qingbox"
mkdir -p "${CODEX_DIR}" "${QINGBOX_DIR}"

if [ -f "${CONFIG_FILE}" ]; then
  BACKUP="${CONFIG_FILE}.bak.$(date +%Y%m%d%H%M%S)"
  cp "${CONFIG_FILE}" "${BACKUP}"
  echo "已备份原配置：${BACKUP}"
fi

cat > "${CONFIG_FILE}" <<EOF
# 由 QingBox 一键配置工具生成。如需恢复，请使用同目录下的 .bak 备份。
model = "${MODEL}"
model_provider = "${PROVIDER_ID}"

[model_providers.${PROVIDER_ID}]
name = "${PROVIDER_NAME}"
base_url = "${BASE_URL}"
env_key = "${ENV_KEY_NAME}"
wire_api = "${WIRE_API}"
EOF

# 密钥单独保存在仅本人可读写的文件中，避免写进 config.toml。
# 单引号需要转义，避免密钥里的特殊字符破坏本地环境文件。
ESCAPED_KEY=${API_KEY//\'/\'\\\'\'}
umask 077
cat > "${QINGBOX_DIR}/env" <<EOF
# QingBox 本地环境。不要把这个文件发给别人。
export ${ENV_KEY_NAME}='${ESCAPED_KEY}'
export OPENAI_API_KEY='${ESCAPED_KEY}'
export OPENAI_BASE_URL='${BASE_URL}'
EOF
chmod 600 "${QINGBOX_DIR}/env"

append_source_line() {
  local rc_file="$1"
  local line='[ -f "$HOME/.qingbox/env" ] && . "$HOME/.qingbox/env"'
  if [ ! -f "${rc_file}" ]; then
    printf '%s\n' "${line}" > "${rc_file}"
    return
  fi
  if ! grep -F '. "$HOME/.qingbox/env"' "${rc_file}" >/dev/null 2>&1; then
    printf '\n%s\n' "${line}" >> "${rc_file}"
  fi
}

append_source_line "${HOME}/.zshrc"
append_source_line "${HOME}/.bashrc"
if [ -f "${HOME}/.bash_profile" ]; then
  append_source_line "${HOME}/.bash_profile"
fi

echo
echo "配置完成。"
echo "  Codex 配置：${CONFIG_FILE}"
echo "  API 地址：${BASE_URL}"
echo "  默认模型：${MODEL}"
echo
echo "请关闭当前终端，再打开一个新终端，然后运行："
echo "  codex"
echo
echo "第一次验证时，请粘贴下面这句话："
echo "  请用中文回复“连接成功”，不要读取、修改文件，也不要执行命令。"
echo
echo "如果使用 Cherry Studio，请在软件里新建供应商，并填写："
echo "  API 地址：${BASE_URL}"
echo "  模型：${MODEL}"
echo "  API Key：使用你刚才输入的同一把密钥"
echo
