import { useEffect, useState } from "react";
import { siteConfig } from "../config/siteConfig";

const faqs = [
  {
    q: "DeepSeek 需要单独下载安装吗？",
    a: "DeepSeek 模型本身不用单独安装。想用官方助手时，可以在下载区安装 DeepSeek Harness 桌面端，或运行 npx @deepseek-ai/dsh web。安装 Codex 后，填写你自己的接口地址和 API 密钥，也可以在 Codex 里调用 DeepSeek。",
  },
  {
    q: "我应该先装 QingBox 脚本，还是先装 Codex？",
    a: "建议先下载 QingBox 脚本，再获取密钥，然后安装 Codex。脚本可以在 Codex 安装前先写好配置，装好后再打开终端验证。",
  },
  {
    q: "Windows 双击脚本后窗口一闪就消失？",
    a: "请右键脚本，选择“以管理员身份运行”并不是必须的。更常见的原因是系统拦截。可在文件属性里勾选“解除锁定”，或打开终端进入下载目录后再运行该 bat 文件。脚本结束前会停留并等待你按 Enter。",
  },
  {
    q: "macOS 提示无法打开，因为来自身份不明的开发者？",
    a: "这是浏览器下载脚本后的常见提示。请在终端里用 chmod +x 赋予执行权限后再运行。不要关闭系统安全设置来安装来路不明的软件。",
  },
  {
    q: "为什么要区分 Intel、Apple 芯片和 ARM？",
    a: "安装包和芯片架构必须匹配。选错时，软件可能无法安装，或打开后立即退出。不确定时，打开下载卡片里的“不确定电脑芯片类型？点这里看 3 秒查法”。",
  },
  {
    q: "调用时提示 401 或密钥无效？",
    a: "重新复制控制台里的 API 密钥，确认没有多余空格。Codex 读取的是新终端里的环境变量，配置完成后必须关闭旧窗口，再重新运行一键脚本或检查密钥。",
  },
  {
    q: "可以同时接入千问吗？",
    a: `可以。接口地址和 API 密钥按你使用的服务填写，把模型名换成控制台提供的千问名称即可。文档里的示例模型名是 ${siteConfig.qwenModel}，以控制台实际名称为准。`,
  },
  {
    q: "密钥可以发给别人帮我配置吗？",
    a: "不可以。拿到密钥的人可以消耗你的额度。请只在自己的电脑上输入。如果不小心泄露，立即到控制台作废旧密钥并创建新密钥。",
  },
  {
    q: "一键脚本会改掉电脑上其他软件的 OpenAI 设置吗？",
    a: "不会。脚本只写入 Codex 配置，并把密钥保存为 QINGBOX_API_KEY。它不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。之后运行 Codex 时，API 密钥、对话和 Codex 读取的文件会发送到你填写的接口地址。",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  useEffect(() => {
    function onOpen(event: Event) {
      const detail = (event as CustomEvent<number | null>).detail;
      if (typeof detail === "number") setOpen(detail);
    }
    window.addEventListener("qingbox-open-faq", onOpen);
    const hash = window.location.hash.replace("#", "");
    const match = /^faq-(\d+)$/.exec(hash);
    if (match) setOpen(Number(match[1]));
    return () => window.removeEventListener("qingbox-open-faq", onOpen);
  }, []);

  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="section-heading">
        <p className="eyebrow">继续学习</p>
        <h2 id="faq-title">常见问题</h2>
        <p>{siteConfig.support.note}</p>
      </div>
      <div className="faq-list">
        {faqs.map((item, index) => {
          const expanded = open === index;
          return (
            <div key={item.q} id={`faq-${index}`} className={`faq-item ${expanded ? "is-open" : ""}`}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : index)}
              >
                <span>{item.q}</span>
                <i aria-hidden="true">{expanded ? "−" : "+"}</i>
              </button>
              {expanded && <p>{item.a}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <strong className="footer-brand">
          <img src="/brand/qingbox-logo-128.png" alt="" width={28} height={28} />
          {siteConfig.brandName} · {siteConfig.brandChinese}
        </strong>
        <p>{siteConfig.brandSubtitle}</p>
      </div>
      <div>
        {siteConfig.consoleUrl ? (
          <p>
            控制台：
            <a href={siteConfig.consoleUrl} target="_blank" rel="noopener noreferrer">
              {siteConfig.consoleUrl}
            </a>
          </p>
        ) : null}
        {siteConfig.support.email ? (
          <p>
            支持邮箱：
            <a href={`mailto:${siteConfig.support.email}`}>{siteConfig.support.email}</a>
          </p>
        ) : null}
        <p>{siteConfig.support.hours}</p>
        <p>配置时请填写你自己的接口地址和 API 密钥。配置完成后，API 密钥、对话和 Codex 读取的文件会发送到你填写的接口地址。</p>
      </div>
      <p className="footer-note">
        本页提供安装说明和 QingBox 配置脚本。Codex、Claude Code、DeepSeek、千问等名称与软件归各自权利人所有。请只从本页列出的官方渠道下载第三方软件。
      </p>
    </footer>
  );
}
