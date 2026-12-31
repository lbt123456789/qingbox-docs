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

function isUsableApiUrl(value: string) {
  return /^https?:\/\/.+/i.test(value) && !value.includes("your-api-endpoint.example.com");
}

export function ConfigGenerator() {
  const [apiKey, setApiKey] = useState("");
  const [apiBaseUrl, setApiBaseUrl] = useState("");
  const [visible, setVisible] = useState(false);
  const [model, setModel] = useState<string>(siteConfig.defaultModel);
  const [os, setOs] = useState<OsId>("windows");

  const trimmedKey = apiKey.trim();
  const trimmedUrl = apiBaseUrl.trim();
  const urlReady = isUsableApiUrl(trimmedUrl);
  const previewUrl = urlReady ? trimmedUrl : siteConfig.exampleApiBaseUrl;

  const configToml = useMemo(
    () =>
      [
        "# 由 QingBox 配置生成器在浏览器本地生成",
        `model = "${tomlEscape(model)}"`,
        `model_provider = "${siteConfig.providerId}"`,
        "",
        `[model_providers.${siteConfig.providerId}]`,
        `name = "${siteConfig.providerName}"`,
        `base_url = "${tomlEscape(previewUrl)}"`,
        `env_key = "${siteConfig.envKeyName}"`,
        `wire_api = "${siteConfig.wireApi}"`,
        "",
      ].join("\n"),
    [model, previewUrl],
  );

  const envSnippet = useMemo(() => {
    const key = trimmedKey || "在上方粘贴你的 API 密钥";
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
          <p>
            填写你自己的接口地址和 API 密钥，并选择模型后，下面会立刻生成可复制的配置。配置内容只在当前浏览器里生成。
            环境变量只设置 QINGBOX_API_KEY，供 Codex 读取，不会改写其他软件使用的 OPENAI_API_KEY。
            配置完成后，API 密钥、对话和 Codex 读取的文件会发送到你填写的接口地址。
          </p>
        </div>
      </div>

      <label className="generator-field">
        <span>接口地址</span>
        <input
          className="generator-url"
          type="text"
          value={apiBaseUrl}
          autoComplete="off"
          spellCheck={false}
          placeholder={siteConfig.exampleApiBaseUrl}
          onChange={(event) => setApiBaseUrl(event.target.value)}
        />
        <p className="muted">
          请粘贴你自己的接口地址，例如官方 DeepSeek 的 <code>{siteConfig.officialDeepSeekApiUrl}</code>
          ，或你自己的接口。上面的示例地址不能直接使用。
        </p>
      </label>

      <label className="generator-field">
        <span>API 密钥</span>
        <div className="generator-key">
          <input
            type={visible ? "text" : "password"}
            value={apiKey}
            autoComplete="off"
            spellCheck={false}
            placeholder="粘贴控制台复制的完整密钥"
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
        {!urlReady && (
          <p className="muted">先填写接口地址。当前预览里的示例地址不能直接保存使用。</p>
        )}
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
        {!trimmedKey && <p className="muted">先粘贴 API 密钥，环境变量片段才会写入真实密钥。配置文件本身不保存密钥，也不会改写 OPENAI_API_KEY。</p>}
      </div>
    </section>
  );
}
