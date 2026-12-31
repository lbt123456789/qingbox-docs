import { useEffect, useMemo, useState } from "react";
import {
  osLabels,
  siteConfig,
  type OsId,
} from "../config/siteConfig";
import { ChipGuide } from "./ChipGuide";
import { LogoMark, OsIcon } from "./icons";

interface Checksums {
  files: Record<string, string>;
}

const osOrder: OsId[] = ["windows", "macos", "linux"];

function detectOs(): OsId | null {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("windows")) return "windows";
  if (ua.includes("mac os") || ua.includes("macintosh")) return "macos";
  if (ua.includes("linux")) return "linux";
  return null;
}

export function FeaturedDownload() {
  const [os, setOs] = useState<OsId | null>(() =>
    typeof navigator === "undefined" ? null : detectOs(),
  );
  const [chip, setChip] = useState<string | null>(null);
  const [checksums, setChecksums] = useState<Checksums | null>(null);

  useEffect(() => {
    fetch("/downloads/checksums.json")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Checksums | null) => setChecksums(data))
      .catch(() => setChecksums(null));
  }, []);

  const chips = os ? siteConfig.chips[os] : [];
  const script = os ? siteConfig.qingboxTool.scripts[os] : null;
  const installerUrl = useMemo(() => {
    if (!os || !chip) return null;
    const group = siteConfig.qingboxTool.installers[os] as Record<string, string | null>;
    return group[chip] ?? null;
  }, [os, chip]);

  const hash = script && checksums ? checksums.files[script.fileName] : "";

  return (
    <section className="featured" id="download" aria-labelledby="download-title">
      <div className="featured-top">
        <div className="featured-copy">
          <div className="featured-title-row">
            <span className="spark">
              <LogoMark size={34} />
            </span>
            <h2 id="download-title">{siteConfig.qingboxTool.title}</h2>
            <span className="badge">{siteConfig.qingboxTool.badge}</span>
          </div>
          <p>{siteConfig.qingboxTool.summary}</p>
          <p className="relay-disclosure">{siteConfig.relayDisclosure}</p>
        </div>
        <div className="os-switch" role="tablist" aria-label="选择操作系统">
          {osOrder.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={os === item}
              className={os === item ? "is-selected" : ""}
              onClick={() => {
                setOs(item);
                setChip(null);
              }}
            >
              <OsIcon os={item} />
              <span>{osLabels[item]}</span>
              <i aria-hidden="true">▾</i>
            </button>
          ))}
        </div>
      </div>

      {os && (
        <div className="chip-panel">
          <div className="chip-panel-head">
            <h3>选择 {osLabels[os]} 芯片架构</h3>
            <p>选对芯片后，再下载对应脚本。脚本本身三个系统各一份，芯片选择用于确认你该装哪类软件。</p>
          </div>
          <div className="chip-row">
            {chips.map((item) => (
              <button
                key={item.id}
                type="button"
                className={chip === item.id ? "chip is-selected" : "chip"}
                onClick={() => setChip(item.id)}
              >
                <strong>{item.label}</strong>
                <span>{item.hint}</span>
              </button>
            ))}
          </div>

          <ChipGuide os={os} />

          {chip && script && (
            <div className="download-actions">
              <div>
                <p className="picked">
                  已选择：{osLabels[os]} · {chips.find((item) => item.id === chip)?.label}
                </p>
                <p className="muted">
                  脚本版本 {siteConfig.versions.qingboxScript}。下载后按下方说明运行，并输入 QingBox API Key。
                </p>
              </div>
              <div className="action-buttons">
                {installerUrl && (
                  <a className="btn btn-primary" href={installerUrl}>
                    下载图形安装包
                  </a>
                )}
                <a className="btn btn-primary" href={script.href} download={script.fileName}>
                  下载 {script.fileName}
                </a>
              </div>
            </div>
          )}

          <details className="help-details">
            <summary>安装说明与校验</summary>
            <div className="install-notes">
              <p>
                当前提供的是可直接下载的一键配置脚本，版本 {siteConfig.versions.qingboxScript}。
                以后如果发布 Windows 的 .exe 或 macOS 的 .dmg，只需在配置文件里填入安装包地址，页面会自动出现安装包按钮。
              </p>
              {os === "windows" && (
                <ol>
                  <li>下载 <code>qingbox-setup-win.bat</code>。如果浏览器提示“此文件可能有害”，选择保留。</li>
                  <li>双击运行。窗口会显示检测到的系统架构，并请你输入 API Key。</li>
                  <li>输入时密钥不会显示在屏幕上。确认前，窗口会列出即将写入的 Codex 配置和 QINGBOX_API_KEY。脚本会先备份旧配置，且不会修改 OPENAI_API_KEY 或 OPENAI_BASE_URL。</li>
                  <li>完成后关闭窗口，重新打开终端，再运行 <code>codex</code>。</li>
                </ol>
              )}
              {os === "macos" && (
                <ol>
                  <li>下载 <code>qingbox-setup-mac.command</code>。</li>
                  <li>
                    打开“终端”，进入下载目录后运行：
                    <code>chmod +x qingbox-setup-mac.command && ./qingbox-setup-mac.command</code>
                  </li>
                  <li>如果系统提示无法打开，请在“系统设置 → 隐私与安全性”中允许该脚本。</li>
                  <li>按提示输入 API Key。脚本会先备份旧文件，再写入 <code>~/.codex/config.toml</code>，并把密钥保存为仅 Codex 读取的 <code>QINGBOX_API_KEY</code>。它不会修改 <code>OPENAI_API_KEY</code> 或 <code>OPENAI_BASE_URL</code>。完成后重新打开终端，再运行 <code>codex</code>。</li>
                </ol>
              )}
              {os === "linux" && (
                <ol>
                  <li>下载 <code>qingbox-setup-linux.sh</code>。</li>
                  <li>
                    在下载目录运行：
                    <code>chmod +x qingbox-setup-linux.sh && ./qingbox-setup-linux.sh</code>
                  </li>
                  <li>按提示输入 API Key。脚本会先备份旧文件，再写入 <code>~/.codex/config.toml</code>，并把密钥保存为仅 Codex 读取的 <code>QINGBOX_API_KEY</code>。它不会修改 <code>OPENAI_API_KEY</code> 或 <code>OPENAI_BASE_URL</code>。</li>
                  <li>完成后重新打开终端，再运行 <code>codex</code>。</li>
                </ol>
              )}
              <p>
                脚本会把 Codex 的接口地址设为 <code>{siteConfig.apiBaseUrl}</code>，默认模型设为 <code>{siteConfig.defaultModel}</code>。
                之后运行 Codex 时，密钥、对话和 Codex 读取的文件会发送给{siteConfig.operatorName}，由 api.qydw.men 接收。该地址不是 DeepSeek 或 OpenAI 的官方接口。
              </p>
              {hash ? (
                <p className="hash">
                  SHA-256：<code>{hash}</code>
                </p>
              ) : (
                <p className="muted">校验值会在脚本生成后显示。下载后也可以自行计算 SHA-256，确认文件没有被改动。</p>
              )}
              <ul className="hash-help">
                <li>Windows：<code>certutil -hashfile qingbox-setup-win.bat SHA256</code></li>
                <li>macOS：<code>shasum -a 256 qingbox-setup-mac.command</code></li>
                <li>Linux：<code>sha256sum qingbox-setup-linux.sh</code></li>
              </ul>
            </div>
          </details>
        </div>
      )}
    </section>
  );
}
