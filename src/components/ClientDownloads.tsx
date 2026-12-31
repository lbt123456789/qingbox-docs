import { useState } from "react";
import {
  osLabels,
  siteConfig,
  type ClientId,
  type OsId,
} from "../config/siteConfig";
import { ChipGuide } from "./ChipGuide";
import { CommandBlock } from "./CopyButton";
import { OsIcon } from "./icons";

const clientOrder: ClientId[] = ["codex", "harness", "claude"];
const osOrder: OsId[] = ["windows", "macos", "linux"];

function ClientCard({ id }: { id: ClientId }) {
  const client = siteConfig.clients[id];
  const [os, setOs] = useState<OsId>("windows");
  const group = client.groups.find((item) => item.os === os) ?? client.groups[0];
  const [chip, setChip] = useState(group.chips[0]?.id ?? "x64");
  const selectedChip = group.chips.find((item) => item.id === chip) ?? group.chips[0];

  function changeOs(next: OsId) {
    setOs(next);
    const nextGroup = client.groups.find((item) => item.os === next);
    setChip(nextGroup?.chips[0]?.id ?? "x64");
  }

  return (
    <article className="client-card" id={`client-${id}`} aria-labelledby={`client-${id}-title`}>
      <div className="client-body">
        <div className="client-intro">
          <h3 id={`client-${id}-title`}>
            {client.name}
            {"badge" in client && typeof client.badge === "string" ? (
              <span className="badge badge-mint">{client.badge}</span>
            ) : null}
          </h3>
          <p>{client.blurb}</p>
        </div>

        <div className="os-switch compact" role="tablist" aria-label={`选择${client.shortName}的系统`}>
          {osOrder.map((item) => (
            <button
              key={item}
              type="button"
              className={os === item ? "is-selected" : ""}
              onClick={() => changeOs(item)}
            >
              <OsIcon os={item} />
              <span>{osLabels[item]}</span>
            </button>
          ))}
        </div>

        <div className="chip-row">
          {group.chips.map((item) => (
            <button
              key={item.id}
              type="button"
              className={selectedChip.id === item.id ? "chip is-selected" : "chip"}
              onClick={() => setChip(item.id)}
            >
              <strong>{item.label}</strong>
              <span>{item.hint}</span>
            </button>
          ))}
        </div>

        <ChipGuide os={os} />

        {selectedChip.downloads.length > 0 ? (
          <div className="download-list">
            {selectedChip.downloads.map((item) => (
              <a key={item.url + item.label} className="download-item" href={item.url} target="_blank" rel="noopener noreferrer">
                <span>
                  <strong>{item.label}</strong>
                  {"note" in item && typeof item.note === "string" ? <small>{item.note}</small> : null}
                </span>
                <em>下载</em>
              </a>
            ))}
          </div>
        ) : (
          <p className="guide-line">这个系统和芯片暂时没有官方桌面安装包，请使用下面的命令启动。</p>
        )}

        {"guide" in group && group.guide && group.guideUrl ? (
          <p className="guide-line">
            {group.guide}{" "}
            <a href={group.guideUrl} target="_blank" rel="noopener noreferrer">
              打开说明页
            </a>
          </p>
        ) : null}

        {id === "codex" && (
          <div className="command-stack">
            <p>也可以用命令安装 Codex CLI，版本参考 {siteConfig.versions.codexCli}：</p>
            <CommandBlock command={siteConfig.clients.codex.cliInstall[os]} />
            <CommandBlock command={siteConfig.clients.codex.cliInstall.npm} />
          </div>
        )}

        {id === "harness" && (
          <div className="command-stack">
            <p>也可以安装 Node.js 后，用这条命令打开本地网页版：</p>
            <CommandBlock command={siteConfig.clients.harness.webCommand} />
            <p className="guide-line">
              启动后会打开本机页面。若要接入 QingBox，在设置里添加自定义模型接口，地址填{" "}
              <code>{siteConfig.apiBaseUrl}</code>
              ，协议选 OpenAI Chat Completions，再填入 QingBox 密钥。{siteConfig.operatorNotice}这个地址是 QingBox 中转，不是 DeepSeek 官方接口。接入后，Harness 会把密钥、对话和它读取的文件发送到该地址。
            </p>
          </div>
        )}

        {id === "claude" && (
          <div className="command-stack">
            <p>Claude Code 命令行安装：</p>
            <CommandBlock command={siteConfig.clients.claude.cliInstall[os]} />
          </div>
        )}
      </div>
    </article>
  );
}

export function ClientDownloads() {
  return (
    <section className="clients" id="clients" aria-labelledby="clients-title">
      <div className="section-heading">
        <p className="eyebrow">桌面端与命令行</p>
        <h2 id="clients-title">常用 AI 软件</h2>
        <p>每个软件单独一块。先选系统和芯片，再下载对应安装包。链接都来自官方发布渠道。</p>
      </div>

      <div className="callout callout-tip">
        <strong>把 Codex 安装好，并接入 DeepSeek</strong>
        <p>可以先安装 Codex，再用 QingBox 接入 DeepSeek；也可以直接在下面安装 DeepSeek Harness 或 Claude Code。</p>
      </div>

      <div className="client-stack">
        {clientOrder.map((id) => (
          <ClientCard key={id} id={id} />
        ))}
      </div>
    </section>
  );
}
