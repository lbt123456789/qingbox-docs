import { siteConfig, type OsId } from "../config/siteConfig";

const titles: Record<OsId, string> = {
  windows: "Windows 怎么看是 x64 还是 ARM",
  macos: "Mac 怎么看是 Apple 芯片还是 Intel",
  linux: "Linux 怎么看是 x86_64 还是 ARM64",
};

export function ChipGuide({ os }: { os: OsId }) {
  return (
    <aside className="chip-guide" aria-label={titles[os]}>
      <strong>{titles[os]}</strong>
      <ol>
        {siteConfig.chipCheck[os].map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
    </aside>
  );
}
