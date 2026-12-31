import { useEffect, useMemo, useRef, useState } from "react";
import { navLinks, setupSteps, siteConfig } from "../config/siteConfig";
import { LogoMark } from "./icons";

const jumpItems = [
  { id: "quick-start", label: "快速开始", hint: "从下载工具开始" },
  { id: "download", label: "软件下载", hint: "QingBox 脚本与常用客户端" },
  { id: "clients", label: "常用 AI 软件", hint: "Codex CLI、Codex 桌面端、Claude Code" },
  ...setupSteps.map((step) => ({
    id: step.id,
    label: `${step.index}. ${step.title}`,
    hint: "接入教程",
  })),
  { id: "faq", label: "常见问题", hint: "安装失败与调用报错" },
];

export function Header({
  onOpenMenu,
}: {
  onOpenMenu: () => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return jumpItems;
    return jumpItems.filter(
      (item) =>
        item.label.toLowerCase().includes(keyword) ||
        item.hint.toLowerCase().includes(keyword),
    );
  }, [query]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        window.setTimeout(() => {
          document.getElementById("site-search")?.focus();
        }, 0);
      }
      if (event.key === "Escape") setOpen(false);
    }
    function onPointer(event: MouseEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointer);
    };
  }, []);

  function jump(id: string) {
    setOpen(false);
    setQuery("");
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <button type="button" className="menu-btn" onClick={onOpenMenu} aria-label="打开步骤目录">
          <span />
          <span />
          <span />
        </button>

        <a className="brand" href="#quick-start">
          <LogoMark />
          <span>
            <strong>{siteConfig.brandName}</strong>
            <small>{siteConfig.brandSubtitle}</small>
          </span>
        </a>

        <nav className="header-nav" aria-label="页面导航">
          {navLinks.map((link) => (
            <a key={link.id} href={`#${link.id}`}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="search" ref={boxRef}>
          <label className="sr-only" htmlFor="site-search">
            搜索文档
          </label>
          <input
            id="site-search"
            value={query}
            placeholder="搜索步骤或问题"
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
          />
          <kbd>Ctrl K</kbd>
          {open && (
            <ul className="search-panel" role="listbox">
              {results.length === 0 && <li className="search-empty">没有找到相关内容</li>}
              {results.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => jump(item.id)}>
                    <strong>{item.label}</strong>
                    <span>{item.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <a className="console-btn" href={siteConfig.consoleUrl} target="_blank" rel="noopener noreferrer">
          中转站后台
        </a>
      </div>
    </header>
  );
}
