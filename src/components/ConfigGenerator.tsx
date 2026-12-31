import { useMemo, useState } from "react";
import { osLabels, siteConfig, type OsId } from "../config/siteConfig";
import { CopyButton } from "./CopyButton";

const osOrder: OsId[] = ["windows", "macos", "linux"];

function tomlEscape(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function shellSingleQuote(value: string) {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

function windowsQuote(value: string) {
  return `"${value.replace(/"/g, '\\"')}"`;
}

export function ConfigGenerator() {
  const [apiKey, setApiKey] = useState("");
  const [visible, setVisible] = useState(false);
  const [model, setModel] = useState<string>(siteConfig.defaultModel);
  const [os, setOs] = useState<OsId>("windows");

  const trimmedKey = apiKey.trim();

  const configToml = useMemo(
    () =>
      [
        "# 由 QingBox 配置生成器在浏览器本地生成",
        `model = "${tomlEscape(model)}"`,
        `model_provider = "${siteConfig.providerId}"`,
        "",
        `[model_providers.${siteConfig.providerId}]`,
        `name = "${siteConfig.providerName}"`,
        `base_url = "${siteConfig.apiBaseUrl}"`,
        `env_key = "${siteConfig.envKeyName}"`,
        `wire_api = "${siteConfig.wireApi}"`,
        "",
      ].join("\n"),
    [model],
  );

  const envSnippet = useMemo(() => {
    const key = trimmedKey || "在上方粘贴你的 QingBox API Key";
    if (os === "windows") {
      return `setx ${siteConfig.envKeyName} ${windowsQuote(key)}`;
    }
    return `export ${siteConfig.envKeyName}=${shellSingleQuote(key)}`;
  }, [os, trimmedKey]);

  return (
    <section className="generator" id="config-generator" aria-labelledby="generator-title">
      <div className="generator-head">
        <img src="/brand/qingbox-logo-128.png" alt="" width={36} height={36} />
        <div>
          <h4 id="generator-title">Codex 配置一键生成器</h4>
          <p>粘贴密钥并选择模型后，下面会立刻生成可复制的配置。仅在当前浏览器本地生成，这个文档站不会收集密钥。环境变量只设置 QINGBOX_API_KEY，供 Codex 读取，不会改写其他软件使用的 OPENAI_API_KEY。之后运行 Codex 时，Codex 会把密钥、对话和它读取的文件发送到配置里写明的 QingBox 中转地址。{siteConfig.operatorNotice}该地址不是 DeepSeek 或 OpenAI 的官方接口。</p>
        </div>
      </div>

      <label className="generator-field">
        <span>QingBox API Key</span>
        <div className="generator-key">
          <input
            type={visible ? "text" : "password"}
            value={apiKey}
            autoComplete="off"
            spellCheck={false}
            placeholder="粘贴后台复制的完整密钥"
            onChange={(event) => setApiKey(event.target.value)}
          />
          <button type="button" className="copy-btn" onClick={() => setVisible((value) => !value)}>
            {visible ? "隐藏" : "显示"}
          </button>
        </div>
      </label>

      <fieldset className="generator-models">
        <legend>默认模型</legend>
        <div className="model-row">
          {siteConfig.modelChoices.map((item) => (
            <button
              key={item.id}
              type="button"
              className={model === item.id ? "chip is-selected" : "chip"}
              onClick={() => setModel(item.id)}
            >
              <strong>{item.label}</strong>
              <span>{item.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="snippet">
        <div className="snippet-head">
          <strong>config.toml</strong>
          <span>保存到 ~/.codex/config.toml，Windows 为 %USERPROFILE%\.codex\config.toml</span>
          <CopyButton text={configToml} label="复制配置" />
        </div>
        <pre>{configToml}</pre>
      </div>

      <div className="snippet">
        <div className="snippet-head">
          <strong>环境变量</strong>
          <div className="os-switch compact" role="tablist" aria-label="选择环境变量系统">
            {osOrder.map((item) => (
              <button
                key={item}
                type="button"
                className={os === item ? "is-selected" : ""}
                onClick={() => setOs(item)}
              >
                {osLabels[item]}
              </button>
            ))}
          </div>
          <CopyButton text={envSnippet} label="复制环境变量" />
        </div>
        <pre>{envSnippet}</pre>
        {!trimmedKey && <p className="muted">先粘贴密钥，环境变量片段才会写入真实 Key。配置文件本身不保存密钥，也不会改写 OPENAI_API_KEY。</p>}
      </div>
    </section>
  );
}
