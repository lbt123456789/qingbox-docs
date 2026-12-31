# QingBox 晴盒 AI 文档站

这是 QingBox（晴盒 AI）的简体中文安装与接入文档站。页面包含下载入口、6 步教程、常见问题，以及可直接下载的一键配置脚本。

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开终端里给出的本地地址。

生产构建：

```bash
npm run build
npm run preview
```

## 以后只改一个配置文件

所有下载链接、版本号、中转站后台地址、API Base URL、默认模型和客服信息，都在：

`src/config/siteConfig.ts`

常见修改：

1. 更换中转站后台：修改 `consoleUrl`。
2. 更换接口地址或默认模型：修改 `apiBaseUrl`、`defaultModel`。
3. 软件发了新版本：修改 `versions` 里的版本号，并同步更新对应下载 URL。
4. 以后有 QingBox 图形安装包：把 `qingboxTool.installers` 里对应系统和芯片的 `null` 改成 `.exe` / `.dmg` 下载地址。页面会自动出现“下载图形安装包”按钮。
5. 更换客服邮箱：修改 `support.email`。

修改接口地址或模型后运行：

```bash
npm run sync-scripts
```

`npm run dev` 和 `npm run build` 会自动重新生成：

- `public/downloads/qingbox-setup-win.bat`
- `public/downloads/qingbox-setup-mac.command`
- `public/downloads/qingbox-setup-linux.sh`
- `public/downloads/checksums.json`

这些脚本只在用户自己的电脑上询问 API Key，并写入 Codex 配置和 `QINGBOX_API_KEY`。它们不会修改 `OPENAI_API_KEY` 或 `OPENAI_BASE_URL`。文档站不会收集密钥。之后运行 Codex 时，Codex 会把密钥、对话和它读取的文件发送到配置中的 QingBox 中转地址。`api.qydw.men` 由晴幼个人（QingBox）运营。该地址不是 DeepSeek 或 OpenAI 的官方接口。

## 页面结构

- 顶部导航：快速开始、软件下载、接入教程、常见问题、中转站后台
- 左侧 6 步路线，完成勾选保存在浏览器本地
- 下载区：Windows / macOS / Linux，以及芯片架构选择
- 常用软件：Codex CLI、Codex 桌面端、DeepSeek Harness、Claude Code
- 分步教程和常见问题
