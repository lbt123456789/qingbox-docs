import { siteConfig, type OsId } from "../config/siteConfig";

const titles: Record<OsId, string> = {
  windows: "Windows 怎么看是 x64 还是 ARM",
  macos: "Mac 怎么看是 Apple 芯片还是 Intel",
  linux: "Linux 怎么看是 x86_64 还是 ARM64",
};

export function ChipGuide({ os }: { os: OsId }) {
  return (
    <details className="chip-guide">
      <summary>不确定电脑芯片类型？点这里看 3 秒查法</summary>
      <strong>{titles[os]}</strong>
      <ol>
        {siteConfig.chipCheck[os].map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
    </details>
  );
}
