#!/usr/bin/env bash
# Lumi 一键配置脚本 1.1.0（macOS）
# 只配置 Codex。不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。运行 Codex 后，密钥和对话会发送到配置的接口地址。
set -euo pipefail

BASE_URL=""
MODEL="deepseek-chat"
PROVIDER_ID="lumi"
PROVIDER_NAME="Lumi"
ENV_KEY_NAME="LUMI_API_KEY"
WIRE_API="chat"
EXAMPLE_URL="https://your-api-endpoint.example.com/v1"

echo "========================================"
echo " Lumi 一键配置工具  v1.1.0"
echo " 系统：macOS"
echo "========================================"
echo
echo "本脚本只配置 Codex，不会改动其他软件的 OpenAI 设置。"
echo "它会："
echo "  1. 询问你自己的接口地址和 API 密钥"
echo "  2. 备份已有的 ~/.codex/config.toml 和 ~/.lumi/env"
echo "  3. 把你填写的接口地址写入 Codex 配置"
echo "  4. 把密钥保存为仅 Codex 读取的 LUMI_API_KEY"
echo
echo "之后运行 Codex 时，API 密钥、对话和 Codex 读取的文件会发送到你填写的接口地址。"
echo "脚本不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
echo "还没有密钥？可以先打开控制台：https://platform.deepseek.com"
echo "官方 DeepSeek 接口地址示例：https://api.deepseek.com"
echo "示例占位地址 https://your-api-endpoint.example.com/v1 不能直接使用。"
echo

ARCH="$(uname -m)"
echo "检测到芯片架构：${ARCH}"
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
  BASE_URL="$(printf '%s' "${BASE_URL}" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
  if [ -z "${BASE_URL}" ]; then
    echo "接口地址不能为空，请填写你自己的接口地址。"
    continue
  fi
  case "${BASE_URL}" in
    *your-api-endpoint.example.com*)
      echo "示例地址不能使用，请填写真实的接口地址。"
      continue
      ;;
  esac
  case "${BASE_URL}" in
    http://*|https://*) break ;;
    *)
      echo "接口地址必须以 http:// 或 https:// 开头。"
      ;;
  esac
done

printf "请输入 API 密钥（输入时不显示）: "
read -r -s API_KEY || true
echo
if [ -z "${API_KEY}" ]; then
  echo "没有输入密钥，已退出。"
  exit 1
fi

KEY_LEN=${#API_KEY}
KEY_TAIL="${API_KEY: -4}"
echo "已读取密钥，长度 ${KEY_LEN}，末尾 ${KEY_TAIL}。"
echo "即将写入："
echo "  Codex 配置：${CODEX_HOME:-$HOME/.codex}/config.toml"
echo "  接口地址：${BASE_URL}"
echo "  本地密钥变量：${ENV_KEY_NAME}"
echo "不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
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
LUMI_DIR="${HOME}/.lumi"
mkdir -p "${CODEX_DIR}" "${LUMI_DIR}"
if [ ! -f "${LUMI_DIR}/env" ] && [ -f "${HOME}/.qingbox/env" ]; then
  cp "${HOME}/.qingbox/env" "${LUMI_DIR}/env"
  chmod 600 "${LUMI_DIR}/env"
  echo "已从旧配置目录复制本地密钥文件。"
fi

if [ -f "${CONFIG_FILE}" ]; then
  BACKUP="${CONFIG_FILE}.bak.$(date +%Y%m%d%H%M%S)"
  cp "${CONFIG_FILE}" "${BACKUP}"
  echo "已备份原配置：${BACKUP}"
fi

cat > "${CONFIG_FILE}" <<EOF
# 由 Lumi 一键配置工具生成。如需恢复，请使用同目录下的 .bak 备份。
model = "${MODEL}"
model_provider = "${PROVIDER_ID}"

[model_providers.${PROVIDER_ID}]
name = "${PROVIDER_NAME}"
base_url = "${BASE_URL}"
env_key = "${ENV_KEY_NAME}"
wire_api = "${WIRE_API}"
EOF

# 密钥单独保存在仅本人可读写的文件中，避免写进 config.toml。
# 只设置 LUMI_API_KEY，避免覆盖其他软件正在使用的 OpenAI 环境变量。
if [ -f "${LUMI_DIR}/env" ]; then
  ENV_BACKUP="${LUMI_DIR}/env.bak.$(date +%Y%m%d%H%M%S)"
  cp "${LUMI_DIR}/env" "${ENV_BACKUP}"
  chmod 600 "${ENV_BACKUP}"
  echo "已备份原密钥文件：${ENV_BACKUP}"
fi
ESCAPED_KEY=${API_KEY//\'/\'\\\'\'}
umask 077
cat > "${LUMI_DIR}/env" <<EOF
# Lumi 本地环境。不要把这个文件发给别人。
# 只给 Codex 使用，不会改写 OPENAI_API_KEY 或 OPENAI_BASE_URL。
export ${ENV_KEY_NAME}='${ESCAPED_KEY}'
EOF
chmod 600 "${LUMI_DIR}/env"

append_source_line() {
  local rc_file="$1"
  local line='[ -f "$HOME/.lumi/env" ] && . "$HOME/.lumi/env"'
  if [ ! -f "${rc_file}" ]; then
    printf '%s\n' "${line}" > "${rc_file}"
    echo "已写入 shell 配置：${rc_file}"
    return
  fi
  if ! grep -F '. "$HOME/.lumi/env"' "${rc_file}" >/dev/null 2>&1; then
    RC_BACKUP="${rc_file}.lumi.bak.$(date +%Y%m%d%H%M%S)"
    cp "${rc_file}" "${RC_BACKUP}"
    printf '\n%s\n' "${line}" >> "${rc_file}"
    echo "已备份并更新 shell 配置：${rc_file}"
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
echo "  本地密钥变量：${ENV_KEY_NAME}"
echo "未修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。"
echo "之后运行 Codex 时，API 密钥、对话和 Codex 读取的文件会发送到 ${BASE_URL}。"
echo
echo "请关闭当前终端，再打开一个新终端，然后运行："
echo "  codex"
echo
echo "第一次验证时，请粘贴下面这句话："
echo "  请用中文回复“连接成功”，不要读取、修改文件，也不要执行命令。"
echo
echo "如果使用 Codex 桌面端，请确认接口地址和模型与上面一致，并使用同一把密钥。"
echo
