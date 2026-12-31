import { useState } from "react";
import {
  osLabels,
  siteConfig,
  type ClientId,
  type OsId,
} from "../config/siteConfig";
import { CommandBlock } from "./CopyButton";
import { OsIcon } from "./icons";

const tabs: Array<{ id: ClientId; label: string }> = [
  { id: "codex", label: "Codex CLI 与桌面端" },
  { id: "cherry", label: "Cherry Studio" },
  { id: "claude", label: "Claude Code" },
];

const osOrder: OsId[] = ["windows", "macos", "linux"];

export function ClientDownloads() {
  const [tab, setTab] = useState<ClientId>("codex");
  const [os, setOs] = useState<OsId>("windows");
  const [chip, setChip] = useState("x64");

  const client = siteConfig.clients[tab];
  const group = client.groups.find((item) => item.os === os) ?? client.groups[0];
  const selectedChip = group.chips.find((item) => item.id === chip) ?? group.chips[0];

  function changeOs(next: OsId) {
    setOs(next);
    const nextGroup = client.groups.find((item) => item.os === next);
    setChip(nextGroup?.chips[0]?.id ?? "x64");
  }

  function changeTab(next: ClientId) {
    setTab(next);
    const nextClient = siteConfig.clients[next];
    const nextGroup = nextClient.groups.find((item) => item.os === os) ?? nextClient.groups[0];
    setChip(nextGroup.chips[0]?.id ?? "x64");
  }

  return (
    <section className="clients" id="clients" aria-labelledby="clients-title">
      <div className="section-heading">
        <p className="eyebrow">桌面端离线安装包</p>
        <h2 id="clients-title">常用 AI 软件与离线安装包</h2>
        <p>先选软件，再选系统和芯片。下载链接都来自对应软件的官方发布渠道，版本号集中写在配置文件中。</p>
      </div>

      <div className="callout callout-tip">
        <strong>新手先看这一句</strong>
        <p>
          DeepSeek 是模型接口，不是需要单独安装的聊天软件。你不用再下载一个叫 DeepSeek 的客户端。
          安装 Codex 或 Cherry Studio 后，填入 QingBox API Key 和接口地址
          <code> {siteConfig.apiBaseUrl} </code>
          ，就可以在这些软件里使用 DeepSeek。千问也是同样的接法，把模型名换成后台提供的千问名称即可，例如
          <code> {siteConfig.qwenModel} </code>。
        </p>
      </div>

      <div className="client-card">
        <div className="client-tabs" role="tablist" aria-label="选择软件">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={tab === item.id ? "is-selected" : ""}
              onClick={() => changeTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="client-body">
          <div className="client-intro">
            <h3>
              {client.name}
              {"badge" in client && client.badge ? <span className="badge badge-mint">{client.badge}</span> : null}
            </h3>
            <p>{client.blurb}</p>
          </div>

          <div className="os-switch compact" role="tablist" aria-label="选择客户端系统">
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

          {"guide" in group && group.guide && group.guideUrl ? (
            <p className="guide-line">
              {group.guide}{" "}
              <a href={group.guideUrl} target="_blank" rel="noopener noreferrer">
                打开说明页
              </a>
            </p>
          ) : null}

          {tab === "codex" && (
            <div className="command-stack">
              <p>也可以用命令安装 Codex CLI，版本参考 {siteConfig.versions.codexCli}：</p>
              <CommandBlock command={siteConfig.clients.codex.cliInstall[os]} />
              <CommandBlock command={siteConfig.clients.codex.cliInstall.npm} />
            </div>
          )}

          {tab === "claude" && (
            <div className="command-stack">
              <p>Claude Code 命令行安装：</p>
              <CommandBlock command={siteConfig.clients.claude.cliInstall[os]} />
            </div>
          )}

          {tab === "cherry" && (
            <p className="guide-line">
              当前固定版本 {siteConfig.versions.cherryStudio}。官方下载页：
              <a href={siteConfig.links.cherryStudioPage} target="_blank" rel="noopener noreferrer">
                cherryai.com/download
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
