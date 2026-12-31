import { useState } from "react";
import { copyText } from "../lib/clipboard";

export function CopyButton({ text, label = "复制" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    const ok = await copyText(text);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button type="button" className={copied ? "copy-btn is-copied" : "copy-btn"} onClick={onCopy}>
      {copied ? "已复制" : label}
    </button>
  );
}

export function CommandBlock({ command }: { command: string }) {
  return (
    <div className="command">
      <code>{command}</code>
      <CopyButton text={command} />
    </div>
  );
}
