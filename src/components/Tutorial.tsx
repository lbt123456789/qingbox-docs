import type { ReactNode } from "react";
import { siteConfig, verifyPrompt } from "../config/siteConfig";
import { ConfigGenerator } from "./ConfigGenerator";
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
          先下载 QingBox 一键配置脚本。它只在本机为 Codex 写入接口地址，并把密钥保存为 QINGBOX_API_KEY，后面安装 Codex 时会用到。
          如果你更习惯图形界面，可以同时下载 Codex 桌面端。
        </p>
        <ol>
          <li>回到上方“下载 QingBox 一键配置工具”，选择系统和芯片。</li>
          <li>下载对应脚本，并展开“安装说明与校验”核对文件名。</li>
          <li>再到“常用 AI 软件与离线安装包”下载 Codex CLI，或按需下载 Codex 桌面端。</li>
        </ol>
        <DoneMark>下载文件夹里已经能看到 QingBox 脚本，或已经看到 Codex 安装包。</DoneMark>
        <FixMark>
          <p>浏览器拦截下载时，选择“保留”或“仍要下载”。公司电脑如果禁止运行脚本，请联系管理员协助，不要改用来路不明的安装包。</p>
        </FixMark>
      </article>

      <article className="step-article" id="step-2">
        <h3>2. 获取 API 密钥</h3>
        <p>
          打开你要使用的服务控制台，登录或注册账号。如果使用官方 DeepSeek，可以打开
          {siteConfig.consoleUrl ? (
            <a href={siteConfig.consoleUrl} target="_blank" rel="noopener noreferrer"> DeepSeek 控制台 </a>
          ) : (
            " DeepSeek 控制台 "
          )}
          。在控制台创建一把 API 密钥，并立刻复制保存。同时记下该服务给出的接口地址。密钥相当于密码，不要发到群里，也不要写进公开文档。
        </p>
        <ol>
          <li>点击页面右上角“控制台”，或打开你自己的接口服务页面。</li>
          <li>登录后找到 API 密钥页面，新建一把密钥。</li>
          <li>复制完整密钥，并复制控制台给出的接口地址。页面关闭后如果再也看不到全文，需要重新创建。</li>
        </ol>
        <DoneMark>你已经复制好一把完整的 API 密钥和对应的接口地址，并知道它们只保存在自己手里。</DoneMark>
        <FixMark>
          <p>打不开控制台时，先确认网络可以访问该地址。登录失败时，检查账号是否输入完整。不要使用别人发来的来路不明密钥。</p>
        </FixMark>
      </article>

      <article className="step-article" id="step-3">
        <h3>3. 检查环境</h3>
        <p>
          Codex CLI 和一键脚本都需要一台能打开终端的电脑。如果准备用命令安装 Codex，还需要 Node.js {siteConfig.versions.nodeMin} 或更高版本。
          如果改用官方安装命令或离线包，可以不装 Node.js，但仍建议看一眼系统和芯片是否选对。
        </p>
        <p>打开终端，运行：</p>
        <CommandBlock command="node -v" />
        <CommandBlock command="npm -v" />
        <p>
          如果提示找不到命令，请到
          <a href={siteConfig.links.nodeDownload} target="_blank" rel="noopener noreferrer"> Node.js 官网 </a>
          下载长期支持版，安装后重新打开终端再检查一次。
        </p>
        <DoneMark>{`运行 node -v 后能看到 v${siteConfig.versions.nodeMin} 或更高的版本号；如果改用官方安装命令或离线包，则已确认系统和芯片类型。`}</DoneMark>
        <FixMark>
          <p>Windows 请使用“终端”或 PowerShell，不要在只能看网页的环境里找 node。安装 Node.js 后必须新开一个窗口，旧窗口还读不到新命令。</p>
        </FixMark>
      </article>

      <article className="step-article" id="step-4">
        <h3>4. 安装 Codex / 客户端</h3>
        <p>两条路选一条即可。想按本文验证调用，优先安装 Codex CLI。不想先用命令行，可以安装 Codex 桌面端。如果改用 DeepSeek Harness 或 Claude Code，到上方对应的下载卡片安装即可。</p>
        <p>命令安装 Codex CLI：</p>
        <CommandBlock command="npm install -g @openai/codex" />
        <p>安装完成后检查版本：</p>
        <CommandBlock command="codex --version" />
        <p>
          也可以使用官方安装命令，或到上方下载区获取对应芯片的离线包。Codex 桌面端安装完成后，从开始菜单或启动台打开，并在应用内进入 Codex。
        </p>
        <DoneMark>运行 codex --version 能看到版本号，或者 Codex 桌面端已经可以正常打开。</DoneMark>
        <FixMark>
          <p>提示 codex 不是内部或外部命令时，关闭并重新打开终端。npm 安装很慢或失败时，改下对应系统的 Codex CLI 离线包。macOS 如果提示权限不足，不要盲目使用来路不明的安装命令。</p>
        </FixMark>
      </article>

      <article className="step-article" id="step-5">
        <h3>5. 配置接入 DeepSeek</h3>
        <p>
          这一步把你自己的 API 密钥和接口地址交给 Codex。推荐直接运行刚才下载的一键脚本。脚本会请你填写接口地址，默认模型是
          <code> {siteConfig.defaultModel} </code>
          。脚本只设置 QINGBOX_API_KEY，不会修改其他软件使用的 OPENAI_API_KEY 或 OPENAI_BASE_URL。之后运行 Codex 时，API 密钥、对话和 Codex 读取的文件会发送到你填写的接口地址。
        </p>
        <p>如果需要手动核对，可以参考下面这些值。接口地址请填写你自己的，不要使用示例地址：</p>
        <ul>
          <li>
            接口地址示例：<code>{siteConfig.exampleApiBaseUrl}</code>
            <span className="muted"> 官方 DeepSeek 可填写 </span>
            <code>{siteConfig.officialDeepSeekApiUrl}</code>
            <CopyButton text={siteConfig.officialDeepSeekApiUrl} label="复制官方地址" />
          </li>
          <li>API 密钥：使用第 2 步拿到的密钥</li>
          <li>
            模型：<code>{siteConfig.defaultModel}</code>
            <CopyButton text={siteConfig.defaultModel} label="复制模型名" />
          </li>
        </ul>
        <ConfigGenerator />
        <p>配置完成后，Codex 会按你填写的接口地址调用模型。如果使用官方 DeepSeek，就填写 DeepSeek 控制台给出的地址和密钥。</p>
        <DoneMark>Codex 配置文件已经生成，并且接口地址、模型和密钥都已写好。</DoneMark>
        <FixMark>
          <p>有的接口地址需要带 /v1，有的不需要，请按控制台说明填写。密钥前后如果复制进了空格，也会提示认证失败。改完配置后要重新打开终端或重启客户端。</p>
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
        <p>如果使用 Codex 桌面端，打开 Codex 后发送同一句话。</p>
        <DoneMark>模型用中文回复“连接成功”，并且没有要求你提供额外的官方账号登录。</DoneMark>
        <FixMark>
          <p>出现 401 或 unauthorized，通常是密钥错误或没有重新打开终端。出现 404，检查接口地址是否完整。一直转圈时，先确认网络能打开你填写的接口地址。模型如果开始读文件，先停止这次对话，重新发送上面的测试提示词。</p>
        </FixMark>
      </article>
    </section>
  );
}
