/**
 * QingBox 站点唯一配置入口。
 *
 * 站长以后只改这个文件，就可以更新：
 * - 中转站后台地址、API Base URL、默认模型
 * - 各软件版本号与下载链接
 * - 客服联系方式
 * - QingBox 图形安装包地址（目前还没有 .exe / .dmg 时保持 null，页面会改为下载一键配置脚本）
 *
 * 修改 apiBaseUrl、defaultModel、consoleUrl 之后，请运行：
 *   npm run sync-scripts
 * 这样 public/downloads 里的一键配置脚本会同步写入新的默认地址。
 * `npm run dev` 和 `npm run build` 会自动执行这一步。
 */

export type OsId = "windows" | "macos" | "linux";

export interface ChipOption {
  id: string;
  label: string;
  /** 给新手看的一句话说明 */
  hint: string;
}

export interface DownloadItem {
  label: string;
  url: string;
  note?: string;
}

export interface OsDownloadGroup {
  os: OsId;
  chips: Array<
    ChipOption & {
      downloads: DownloadItem[];
    }
  >;
  /** 这个系统上的补充说明，例如官方下载页 */
  guide?: string;
  guideUrl?: string;
}

const codexTag = "rust-v0.180.0";

function codexAsset(fileName: string): string {
  return `https://github.com/openai/codex/releases/download/${codexTag}/${fileName}`;
}

export const siteConfig = {
  brandName: "QingBox",
  brandChinese: "晴盒 AI",
  brandSubtitle: "晴盒 AI · 一站式 AI 软件安装与接入文档",
  siteDescription:
    "QingBox（晴盒 AI）帮助新手下载 AI 工具、获取密钥，并把 Codex 接入 DeepSeek。",

  /** 右上角「中转站后台」按钮跳转地址 */
  consoleUrl: "https://api.qydw.men",

  /**
   * 写入 Codex / OpenAI 兼容客户端的接口地址。
   * 多数中转站需要带 /v1。如果后台给出的地址已经包含 /v1，不要重复添加。
   */
  apiBaseUrl: "https://api.qydw.men/v1",

  /** 页面和配置脚本里写明的接口运营方。 */
  operatorName: "晴幼个人（QingBox）",
  operatorNotice: "api.qydw.men 由晴幼个人（QingBox）运营。",
  relayDisclosure:
    "配置完成后，API 密钥、对话和 Codex 读取的文件会发送到 api.qydw.men，并由该地址中转。api.qydw.men 由晴幼个人（QingBox）运营。",

  /** 一键脚本默认写入的模型名。以后后台模型名变了，只改这里。 */
  defaultModel: "deepseek-chat",

  /** 配置生成器里给新手选择的模型。名称必须与中转站后台一致。 */
  modelChoices: [
    { id: "deepseek-chat", label: "deepseek-chat", hint: "日常对话和编程，默认推荐" },
    { id: "deepseek-reasoner", label: "deepseek-reasoner", hint: "需要更强推理时再选" },
    { id: "gpt-5-codex", label: "gpt-5-codex", hint: "仅当后台已经开通这个模型时选择" },
  ],

  /** 文档里给千问准备的示例模型名，可按后台实际名称修改。 */
  qwenModel: "qwen-plus",

  /**
   * Codex 自定义供应商使用的协议。
   * DeepSeek 及多数国内中转站走 Chat Completions，因此默认 chat。
   * 如果后台明确要求 Responses API，再改成 responses。
   */
  wireApi: "chat" as "chat" | "responses",

  providerId: "qingbox",
  providerName: "QingBox",
  envKeyName: "QINGBOX_API_KEY",

  support: {
    /** 换成真实客服邮箱。留空则页脚只显示后台入口。 */
    email: "support@qydw.men",
    hours: "工作日 10:00–19:00（北京时间）",
    note: "安装或接入遇到问题，请先看常见问题，仍无法解决时再联系支持。",
  },

  versions: {
    qingboxScript: "1.0.0",
    codexCli: "0.180.0",
    nodeMin: "20",
  },

  links: {
    nodeDownload: "https://nodejs.org/zh-cn/download",
    codexCliDocs: "https://learn.chatgpt.com/docs/codex/cli",
    codexDesktopPage: "https://chatgpt.com/download/",
    claudeCodeDocs: "https://code.claude.com/docs/en/setup",
    claudeDesktopPage: "https://claude.com/download",
    codexInstallSh: "https://chatgpt.com/codex/install.sh",
    codexInstallPs1: "https://chatgpt.com/codex/install.ps1",
    claudeInstallSh: "https://claude.ai/install.sh",
    claudeInstallPs1: "https://claude.ai/install.ps1",
  },

  qingboxTool: {
    title: "下载 QingBox 一键配置工具",
    badge: "推荐先安装",
    summary:
      "先下载对应系统的一键配置脚本。脚本只在本机配置 Codex：写入接口地址，并把密钥保存为仅 Codex 读取的 QINGBOX_API_KEY。之后运行 Codex 时，密钥、对话和 Codex 读取的文件会发送给晴幼个人（QingBox），由对方的 api.qydw.men 接收。该地址不是 DeepSeek 或 OpenAI 的官方接口。脚本不会修改其他软件使用的 OPENAI_API_KEY 或 OPENAI_BASE_URL。",
    /**
     * 以后如果有图形安装包，把对应芯片的 url 从 null 改成真实下载地址。
     * 页面会优先展示安装包按钮，脚本仍保留为备用方式。
     */
    installers: {
      windows: {
        x64: null as string | null,
        arm64: null as string | null,
      },
      macos: {
        arm64: null as string | null,
        x64: null as string | null,
      },
      linux: {
        x64: null as string | null,
        arm64: null as string | null,
      },
    },
    scripts: {
      windows: {
        fileName: "qingbox-setup-win.bat",
        href: "/downloads/qingbox-setup-win.bat",
      },
      macos: {
        fileName: "qingbox-setup-mac.command",
        href: "/downloads/qingbox-setup-mac.command",
      },
      linux: {
        fileName: "qingbox-setup-linux.sh",
        href: "/downloads/qingbox-setup-linux.sh",
      },
    },
  },

  chips: {
    windows: [
      {
        id: "x64",
        label: "Intel / AMD x64",
        hint: "绝大多数 Windows 电脑都是这一项。",
      },
      {
        id: "arm64",
        label: "ARM64",
        hint: "常见于骁龙本、部分 Surface 与 Windows 平板。",
      },
    ],
    macos: [
      {
        id: "arm64",
        label: "Apple 芯片 M1–M4",
        hint: "2020 年底以后的 MacBook、Mac mini、iMac 大多是 Apple 芯片。",
      },
      {
        id: "x64",
        label: "Intel 芯片",
        hint: "较旧的 Mac 使用 Intel 处理器。",
      },
    ],
    linux: [
      {
        id: "x64",
        label: "x86_64",
        hint: "普通 Intel / AMD 电脑与云服务器通常是这一项。",
      },
      {
        id: "arm64",
        label: "ARM64",
        hint: "树莓派、部分 ARM 云主机和 ARM 笔记本选这一项。",
      },
    ],
  } satisfies Record<OsId, ChipOption[]>,

  chipCheck: {
    windows: [
      "打开「设置 → 系统 → 系统信息」，查看「系统类型」。",
      "显示「基于 x64 的处理器」就选 Intel / AMD x64；显示「基于 ARM 的处理器」就选 ARM64。",
      "也可以在命令提示符运行：echo %PROCESSOR_ARCHITECTURE%",
    ],
    macos: [
      "点击屏幕左上角苹果菜单，选择「关于本机」。",
      "芯片一栏写 Apple M1、M2、M3、M4，就选 Apple 芯片；写 Intel，就选 Intel 芯片。",
      "也可以打开「终端」运行：uname -m。arm64 是 Apple 芯片，x86_64 是 Intel。",
    ],
    linux: [
      "打开终端，运行：uname -m",
      "输出 x86_64 就选 x86_64；输出 aarch64 或 arm64 就选 ARM64。",
    ],
  } satisfies Record<OsId, string[]>,

  clients: {
    codex: {
      id: "codex",
      name: "Codex（CLI 与桌面端）",
      shortName: "Codex",
      blurb: "命令行适合按文档一步步验证；桌面端适合不想先学终端的用户。两者都可以在配置后使用 DeepSeek。",
      cliInstall: {
        windows:
          'powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"',
        macos: "curl -fsSL https://chatgpt.com/codex/install.sh | sh",
        linux: "curl -fsSL https://chatgpt.com/codex/install.sh | sh",
        npm: "npm install -g @openai/codex",
      },
      groups: [
        {
          os: "windows",
          chips: [
            {
              id: "x64",
              label: "Intel / AMD x64",
              hint: "下载 CLI 离线包，或安装包含 Codex 的 ChatGPT 桌面端。",
              downloads: [
                {
                  label: "Codex CLI 离线包",
                  url: codexAsset("codex-x86_64-pc-windows-msvc.exe.zip"),
                  note: "官方 GitHub 发布包，解压后把 codex.exe 放到 PATH。",
                },
                {
                  label: "桌面端 MSIX（x64）",
                  url: "https://persistent.oaistatic.com/codex-app-prod/ChatGPT-x64.msix",
                  note: "OpenAI 官方桌面安装包，安装后在应用内打开 Codex。",
                },
              ],
            },
            {
              id: "arm64",
              label: "ARM64",
              hint: "请确认系统类型是 ARM，再下载对应安装包。",
              downloads: [
                {
                  label: "Codex CLI 离线包",
                  url: codexAsset("codex-aarch64-pc-windows-msvc.exe.zip"),
                },
                {
                  label: "桌面端 MSIX（ARM64）",
                  url: "https://persistent.oaistatic.com/codex-app-prod/ChatGPT-arm64.msix",
                },
              ],
            },
          ],
          guide: "也可以打开 ChatGPT 官方下载页，按页面提示安装桌面端。",
          guideUrl: "https://chatgpt.com/download/",
        },
        {
          os: "macos",
          chips: [
            {
              id: "arm64",
              label: "Apple 芯片 M1–M4",
              hint: "CLI 离线包可直接下载。桌面端请到官方页面获取当前安装包。",
              downloads: [
                {
                  label: "Codex CLI 离线包",
                  url: codexAsset("codex-aarch64-apple-darwin.tar.gz"),
                  note: "解压后得到 codex 可执行文件。",
                },
                {
                  label: "打开桌面端官方下载页",
                  url: "https://chatgpt.com/download/",
                },
              ],
            },
            {
              id: "x64",
              label: "Intel 芯片",
              hint: "Intel Mac 请下载 Intel 版 CLI。桌面端官方支持将在 2027-01-15 结束，建议优先使用 CLI。",
              downloads: [
                {
                  label: "Codex CLI 离线包",
                  url: codexAsset("codex-x86_64-apple-darwin.tar.gz"),
                },
                {
                  label: "打开桌面端官方下载页",
                  url: "https://chatgpt.com/download/",
                },
              ],
            },
          ],
        },
        {
          os: "linux",
          chips: [
            {
              id: "x64",
              label: "x86_64",
              hint: "Linux 上优先使用 Codex CLI。",
              downloads: [
                {
                  label: "Codex CLI 离线包",
                  url: codexAsset("codex-x86_64-unknown-linux-musl.tar.gz"),
                  note: "解压后执行 chmod +x codex，再放到 PATH。",
                },
              ],
            },
            {
              id: "arm64",
              label: "ARM64",
              hint: "ARM 服务器或 ARM 笔记本选择这一项。",
              downloads: [
                {
                  label: "Codex CLI 离线包",
                  url: codexAsset("codex-aarch64-unknown-linux-musl.tar.gz"),
                },
              ],
            },
          ],
          guide: "Linux 桌面端如官方页面提供安装方式，以该页面为准。",
          guideUrl: "https://chatgpt.com/download/",
        },
      ] satisfies OsDownloadGroup[],
    },

    harness: {
      id: "harness",
      name: "DeepSeek Harness（桌面端与 Web）",
      shortName: "DeepSeek Harness",
      badge: "官方开源",
      blurb:
        "DeepSeek Harness（dsh）是 DeepSeek 官方开源的 AI 助手。桌面端可直接安装；也可以用命令在本机打开网页版。它支持 OpenAI 兼容接口，可以接到 QingBox。",
      webCommand: "npx @deepseek-ai/dsh web",
      groups: [
        {
          os: "windows",
          chips: [
            {
              id: "x64",
              label: "Intel / AMD x64",
              hint: "官方桌面端目前提供 Windows x64 安装包。",
              downloads: [
                {
                  label: "DeepSeek Harness 桌面端",
                  url: "https://download.deepseek.com/desktop/dsh-latest-windows-x64.exe",
                  note: "官方 download.deepseek.com 安装包，适用于 Windows 10 或更高版本。",
                },
                {
                  label: "打开官方下载页",
                  url: "https://www.deepseek.com/download/",
                },
              ],
            },
            {
              id: "arm64",
              label: "ARM64",
              hint: "官方桌面端暂未提供 Windows ARM 安装包，请改用下面的网页命令。",
              downloads: [
                {
                  label: "打开官方下载页",
                  url: "https://www.deepseek.com/download/",
                },
              ],
            },
          ],
        },
        {
          os: "macos",
          chips: [
            {
              id: "arm64",
              label: "Apple 芯片 M1–M4",
              hint: "官方桌面端面向 Apple 芯片，需要 macOS 13 或更高版本。",
              downloads: [
                {
                  label: "DeepSeek Harness 桌面端",
                  url: "https://download.deepseek.com/desktop/dsh-latest-macos-arm64.dmg",
                  note: "官方 download.deepseek.com 安装包。打开后把应用拖到“应用程序”。",
                },
                {
                  label: "打开官方下载页",
                  url: "https://www.deepseek.com/download/",
                },
              ],
            },
            {
              id: "x64",
              label: "Intel 芯片",
              hint: "官方说明 Intel Mac 暂不支持桌面端，请改用下面的网页命令。",
              downloads: [
                {
                  label: "打开官方下载页",
                  url: "https://www.deepseek.com/download/",
                },
              ],
            },
          ],
        },
        {
          os: "linux",
          chips: [
            {
              id: "x64",
              label: "x86_64",
              hint: "官方提供 Linux x64 AppImage。下载后赋予执行权限再打开。",
              downloads: [
                {
                  label: "DeepSeek Harness AppImage",
                  url: "https://download.deepseek.com/desktop/dsh-latest-linux-x64.AppImage",
                  note: "下载后运行 chmod +x，再启动该文件。",
                },
                {
                  label: "打开官方下载页",
                  url: "https://www.deepseek.com/download/",
                },
              ],
            },
            {
              id: "arm64",
              label: "ARM64",
              hint: "官方桌面端暂未提供 Linux ARM 安装包，请改用下面的网页命令。",
              downloads: [
                {
                  label: "打开官方下载页",
                  url: "https://www.deepseek.com/download/",
                },
              ],
            },
          ],
          guide: "网页版和桌面端的模型设置说明见官方文档。",
          guideUrl: "https://deepseek-harness.github.io/deepseek-harness/",
        },
      ] satisfies OsDownloadGroup[],
    },

    claude: {
      id: "claude",
      name: "Claude Code",
      shortName: "Claude Code",
      blurb:
        "Claude Code 是命令行编程助手。官方桌面端里也有 Code 入口。它默认连接 Anthropic；如需走 QingBox 中转，请以后台说明的地址和密钥为准。",
      cliInstall: {
        windows: "irm https://claude.ai/install.ps1 | iex",
        macos: "curl -fsSL https://claude.ai/install.sh | bash",
        linux: "curl -fsSL https://claude.ai/install.sh | bash",
      },
      groups: [
        {
          os: "windows",
          chips: [
            {
              id: "x64",
              label: "Intel / AMD x64",
              hint: "命令行安装不区分芯片。桌面端请从官方下载页获取。",
              downloads: [
                {
                  label: "打开 Claude 官方下载页",
                  url: "https://claude.com/download",
                },
                {
                  label: "Windows x64 离线安装包",
                  url: "https://claude.ai/api/desktop/win32/x64/offline/latest/redirect",
                  note: "官方离线包地址。若浏览器拦截，请改走官方下载页。",
                },
              ],
            },
            {
              id: "arm64",
              label: "ARM64",
              hint: "Windows ARM 请使用 ARM64 桌面安装包。",
              downloads: [
                {
                  label: "打开 Claude 官方下载页",
                  url: "https://claude.com/download",
                },
                {
                  label: "Windows ARM64 离线安装包",
                  url: "https://claude.ai/api/desktop/win32/arm64/offline/latest/redirect",
                },
              ],
            },
          ],
        },
        {
          os: "macos",
          chips: [
            {
              id: "arm64",
              label: "Apple 芯片 M1–M4",
              hint: "桌面端通用包同时支持 Apple 芯片与 Intel。",
              downloads: [
                {
                  label: "打开 Claude 官方下载页",
                  url: "https://claude.com/download",
                },
                {
                  label: "macOS 通用 DMG",
                  url: "https://claude.ai/api/desktop/darwin/universal/dmg/latest/redirect",
                },
              ],
            },
            {
              id: "x64",
              label: "Intel 芯片",
              hint: "Intel Mac 也可以使用通用 DMG。",
              downloads: [
                {
                  label: "打开 Claude 官方下载页",
                  url: "https://claude.com/download",
                },
                {
                  label: "macOS Intel 离线 DMG",
                  url: "https://claude.ai/api/desktop/darwin/x64/offline/latest/redirect",
                },
              ],
            },
          ],
        },
        {
          os: "linux",
          chips: [
            {
              id: "x64",
              label: "x86_64",
              hint: "Linux 上优先用官方安装命令安装 Claude Code CLI。",
              downloads: [
                {
                  label: "Claude Code 安装说明",
                  url: "https://code.claude.com/docs/en/setup",
                },
                {
                  label: "Linux x64 桌面离线包（beta）",
                  url: "https://claude.ai/api/desktop/linux/x64/offline/latest/redirect",
                },
              ],
            },
            {
              id: "arm64",
              label: "ARM64",
              hint: "ARM Linux 同样先安装 CLI，桌面端为 beta。",
              downloads: [
                {
                  label: "Claude Code 安装说明",
                  url: "https://code.claude.com/docs/en/setup",
                },
                {
                  label: "Linux ARM64 桌面离线包（beta）",
                  url: "https://claude.ai/api/desktop/linux/arm64/offline/latest/redirect",
                },
              ],
            },
          ],
        },
      ] satisfies OsDownloadGroup[],
    },
  },
} as const;

export const osLabels: Record<OsId, string> = {
  windows: "Windows",
  macos: "macOS",
  linux: "Linux",
};

export const setupSteps = [
  { id: "step-1", index: 1, title: "下载工具", short: "下载工具" },
  { id: "step-2", index: 2, title: "获取密钥", short: "获取密钥" },
  { id: "step-3", index: 3, title: "检查环境", short: "检查环境" },
  { id: "step-4", index: 4, title: "安装 Codex / 客户端", short: "安装客户端" },
  { id: "step-5", index: 5, title: "配置接入 DeepSeek", short: "配置接入" },
  { id: "step-6", index: 6, title: "验证首次调用", short: "验证调用" },
] as const;

export const breadcrumbSteps = [
  { id: "download", label: "下载与安装" },
  { id: "step-2", label: "登录账号" },
  { id: "step-3", label: "检查环境" },
  { id: "step-4", label: "安装工具" },
  { id: "step-5", label: "保存配置" },
  { id: "step-6", label: "验证调用" },
  { id: "faq", label: "继续学习" },
] as const;

export const navLinks = [
  { id: "quick-start", label: "快速开始" },
  { id: "download", label: "软件下载" },
  { id: "tutorial", label: "接入教程" },
  { id: "faq", label: "常见问题" },
] as const;

export const verifyPrompt =
  "请用中文回复“连接成功”，不要读取、修改文件，也不要执行命令。";

export type ClientId = keyof typeof siteConfig.clients;
