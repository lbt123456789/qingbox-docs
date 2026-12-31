import type { ReactNode } from "react";
import { siteConfig, verifyPrompt } from "../config/siteConfig";
import { CommandBlock, CopyButton } from "./CopyButton";

function DoneMark({ children }: { children: string }) {
  return (
    <div className="callout callout-ok">
      <strong>完成标志</strong>
      <p>{children}</p>
    </div>
  );
}

function FixMark({ children }: { children: ReactNode }) {
  return (
    <div className="callout callout-warn">
      <strong>没有完成 / 排错</strong>
      <div>{children}</div>
    </div>
  );
}

export function Tutorial() {
  return (
    <section className="tutorial" id="tutorial" aria-labelledby="tutorial-title">
      <div className="section-heading">
        <p className="eyebrow">按顺序做，不要跳步</p>
        <h2 id="tutorial-title">接入教程</h2>
        <p>每一步都有完成标志。做到那一步时，先核对完成标志，再进入下一步。</p>
      </div>

      <article className="step-article" id="step-1">
        <h3>1. 下载工具</h3>
        <p>
          先下载 QingBox 一键配置脚本。它负责把密钥和接口地址写进本机，后面安装 Codex 或 Cherry Studio 时会用到。
          如果你更习惯图形界面，可以同时下载 Cherry Studio。
        </p>
        <ol>
          <li>回到上方“下载 QingBox 一键配置工具”，选择系统和芯片。</li>
          <li>下载对应脚本，并展开“安装说明与校验”核对文件名。</li>
          <li>需要图形客户端时，再到“常用 AI 软件与离线安装包”下载 Cherry Studio 或 Codex。</li>
        </ol>
        <DoneMark>下载文件夹里已经能看到 QingBox 脚本，或已经看到 Cherry Studio / Codex 安装包。</DoneMark>
        <FixMark>
          <p>浏览器拦截下载时，选择“保留”或“仍要下载”。公司电脑如果禁止运行脚本，请改用 Cherry Studio，并在软件里手动填写密钥。</p>
        </FixMark>
      </article>

      <article className="step-article" id="step-2">
        <h3>2. 获取密钥</h3>
        <p>
          打开
          <a href={siteConfig.consoleUrl} target="_blank" rel="noopener noreferrer"> 中转站后台 </a>
          ，登录或注册账号。在后台创建一把 API Key，并立刻复制保存。密钥相当于密码，不要发到群里，也不要写进公开文档。
        </p>
        <ol>
          <li>点击页面右上角“中转站后台”。</li>
          <li>登录后找到 API Key 或令牌页面，新建一把密钥。</li>
          <li>复制完整密钥。页面关闭后如果再也看不到全文，需要重新创建。</li>
        </ol>
        <DoneMark>你已经复制好一把完整的 QingBox API Key，并知道它只保存在自己手里。</DoneMark>
        <FixMark>
          <p>打不开后台时，先确认网络可以访问该地址。登录失败时，检查账号是否输入完整。不要使用别人发来的来路不明密钥。</p>
        </FixMark>
      </article>

      <article className="step-article" id="step-3">
        <h3>3. 检查环境</h3>
        <p>
          Codex CLI 和一键脚本都需要一台能打开终端的电脑。如果准备用命令安装 Codex，还需要 Node.js {siteConfig.versions.nodeMin} 或更高版本。
          只用 Cherry Studio 的话，可以跳过 Node.js，但仍建议看一眼系统和芯片是否选对。
        </p>
        <p>打开终端，运行：</p>
        <CommandBlock command="node -v" />
        <CommandBlock command="npm -v" />
        <p>
          如果提示找不到命令，请到
          <a href={siteConfig.links.nodeDownload} target="_blank" rel="noopener noreferrer"> Node.js 官网 </a>
          下载长期支持版，安装后重新打开终端再检查一次。
        </p>
        <DoneMark>{`运行 node -v 后能看到 v${siteConfig.versions.nodeMin} 或更高的版本号；如果只使用 Cherry Studio，则电脑可以正常打开该软件。`}</DoneMark>
        <FixMark>
          <p>Windows 请使用“终端”或 PowerShell，不要在只能看网页的环境里找 node。安装 Node.js 后必须新开一个窗口，旧窗口还读不到新命令。</p>
        </FixMark>
      </article>

      <article className="step-article" id="step-4">
        <h3>4. 安装 Codex / 客户端</h3>
        <p>两条路选一条即可。想按本文验证调用，优先安装 Codex CLI。不想用终端，就安装 Cherry Studio。</p>
        <p>命令安装 Codex CLI：</p>
        <CommandBlock command="npm install -g @openai/codex" />
        <p>安装完成后检查版本：</p>
        <CommandBlock command="codex --version" />
        <p>
          也可以使用官方安装命令，或到上方下载区获取对应芯片的离线包。Cherry Studio 安装完成后，从开始菜单或启动台打开即可。
        </p>
        <DoneMark>运行 codex --version 能看到版本号，或者 Cherry Studio 已经可以正常打开。</DoneMark>
        <FixMark>
          <p>提示 codex 不是内部或外部命令时，关闭并重新打开终端。npm 安装很慢或失败时，改下对应系统的 Codex CLI 离线包。macOS 如果提示权限不足，不要盲目使用来路不明的安装命令。</p>
        </FixMark>
      </article>

      <article className="step-article" id="step-5">
        <h3>5. 配置接入 DeepSeek</h3>
        <p>
          这一步把 QingBox 密钥和接口地址交给客户端。推荐直接运行刚才下载的一键脚本。脚本会写入 Codex 配置，默认模型是
          <code> {siteConfig.defaultModel} </code>。
        </p>
        <p>如果你使用 Cherry Studio，请手动填写：</p>
        <ul>
          <li>供应商类型：OpenAI 兼容</li>
          <li>
            API 地址：<code>{siteConfig.apiBaseUrl}</code>
            <CopyButton text={siteConfig.apiBaseUrl} label="复制地址" />
          </li>
          <li>API Key：粘贴第 2 步拿到的 QingBox 密钥</li>
          <li>
            模型：<code>{siteConfig.defaultModel}</code>
            <CopyButton text={siteConfig.defaultModel} label="复制模型名" />
          </li>
        </ul>
        <p>保存后，在模型列表里选择 DeepSeek。不要再去寻找一个单独的 DeepSeek 安装程序。</p>
        <DoneMark>Codex 配置文件已经生成，或 Cherry Studio 里已经能看到刚保存的 QingBox / DeepSeek 模型。</DoneMark>
        <FixMark>
          <p>接口地址漏掉 /v1 时，调用常常失败。密钥前后如果复制进了空格，也会提示认证失败。改完配置后要重新打开终端或重启客户端。</p>
        </FixMark>
      </article>

      <article className="step-article" id="step-6">
        <h3>6. 验证首次调用</h3>
        <p>打开一个新的终端，进入任意文件夹，运行：</p>
        <CommandBlock command="codex" />
        <p>看到输入框后，粘贴下面这句测试提示词。它只要求模型回复一句话，并明确不要读文件、改文件或执行命令。</p>
        <div className="command">
          <code>{verifyPrompt}</code>
          <CopyButton text={verifyPrompt} label="复制提示词" />
        </div>
        <p>如果使用 Cherry Studio，新建对话，选择 DeepSeek 模型，发送同一句话。</p>
        <DoneMark>模型用中文回复“连接成功”，并且没有要求你提供额外的官方账号登录。</DoneMark>
        <FixMark>
          <p>出现 401 或 unauthorized，通常是密钥错误或没有重新打开终端。出现 404，检查 API 地址是否完整。一直转圈时，先确认网络能打开中转站后台。模型如果开始读文件，先停止这次对话，重新发送上面的测试提示词。</p>
        </FixMark>
      </article>
    </section>
  );
}
