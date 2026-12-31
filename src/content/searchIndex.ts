import { setupSteps } from "../config/siteConfig";

export interface SearchItem {
  id: string;
  label: string;
  hint: string;
  keywords: string;
}

export const faqSearchItems: SearchItem[] = [
  {
    id: "faq-0",
    label: "DeepSeek 需要单独下载安装吗？",
    hint: "常见问题",
    keywords: "deepseek 模型 接口 安装 codex",
  },
  {
    id: "faq-1",
    label: "我应该先装 QingBox 脚本，还是先装 Codex？",
    hint: "常见问题",
    keywords: "脚本 安装 顺序 codex",
  },
  {
    id: "faq-2",
    label: "Windows 双击脚本后窗口一闪就消失？",
    hint: "常见问题 · 报错",
    keywords: "windows 脚本 报错 闪退 bat",
  },
  {
    id: "faq-3",
    label: "macOS 提示无法打开脚本？",
    hint: "常见问题 · 报错",
    keywords: "macos 无法打开 报错 chmod",
  },
  {
    id: "faq-4",
    label: "为什么要区分 Intel、Apple 芯片和 ARM？",
    hint: "常见问题 · 芯片",
    keywords: "芯片 intel apple arm x64 架构",
  },
  {
    id: "faq-5",
    label: "调用时提示 401 或密钥无效？",
    hint: "常见问题 · 报错",
    keywords: "401 密钥 报错 unauthorized 无效",
  },
  {
    id: "faq-6",
    label: "可以同时接入千问吗？",
    hint: "常见问题",
    keywords: "千问 qwen 模型",
  },
  {
    id: "faq-7",
    label: "密钥可以发给别人帮我配置吗？",
    hint: "常见问题 · 密钥",
    keywords: "密钥 泄露 安全",
  },
  {
    id: "faq-8",
    label: "一键脚本会改掉电脑上其他软件的 OpenAI 设置吗？",
    hint: "常见问题 · 配置",
    keywords: "脚本 openai 环境变量 qingbox_api_key 配置",
  },
];

export const searchIndex: SearchItem[] = [
  { id: "quick-start", label: "快速开始", hint: "从下载工具开始", keywords: "开始 新手" },
  { id: "download", label: "软件下载", hint: "QingBox 脚本与常用客户端", keywords: "下载 windows macos linux 芯片" },
  { id: "clients", label: "常用 AI 软件", hint: "Codex、DeepSeek Harness、Claude Code", keywords: "codex harness dsh claude 下载" },
  { id: "client-harness", label: "DeepSeek Harness", hint: "桌面端与本地网页版", keywords: "deepseek harness dsh npx 下载" },
  {
    id: "config-generator",
    label: "Codex 配置一键生成器",
    hint: "本地生成 config.toml",
    keywords: "配置 密钥 接口地址 config.toml 模型 deepseek 生成器",
  },
  ...setupSteps.map((step) => ({
    id: step.id,
    label: `${step.index}. ${step.title}`,
    hint: "接入教程",
    keywords: `${step.title} ${step.short}`,
  })),
  { id: "step-2", label: "2. 获取 API 密钥", hint: "接入教程", keywords: "密钥 api key 控制台 登录 接口地址" },
  { id: "step-3", label: "3. 检查环境", hint: "接入教程", keywords: "node npm 环境 终端" },
  { id: "step-4", label: "4. 安装 Codex / 客户端", hint: "接入教程", keywords: "codex 安装 npm" },
  { id: "step-6", label: "6. 验证首次调用", hint: "接入教程", keywords: "验证 连接成功 报错 401" },
  { id: "faq", label: "常见问题", hint: "安装失败与调用报错", keywords: "报错 失败 问题" },
  ...faqSearchItems,
];

export function filterSearch(query: string): SearchItem[] {
  const keyword = query.trim().toLowerCase();
  const seen = new Set<string>();
  const matched = searchIndex.filter((item) => {
    const haystack = `${item.label} ${item.hint} ${item.keywords}`.toLowerCase();
    if (keyword && !haystack.includes(keyword)) return false;
    const key = `${item.id}:${item.label}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return keyword ? matched : matched.slice(0, 8);
}

export function jumpToSearchResult(id: string) {
  const faqMatch = /^faq-(\d+)$/.exec(id);
  window.dispatchEvent(
    new CustomEvent("qingbox-open-faq", { detail: faqMatch ? Number(faqMatch[1]) : null }),
  );
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  }, faqMatch ? 40 : 0);
}
