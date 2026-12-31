import { useEffect, useMemo, useRef, useState } from "react";
import { navLinks, siteConfig } from "../config/siteConfig";
import { filterSearch, jumpToSearchResult } from "../content/searchIndex";
import { LogoMark } from "./icons";

export function Header({
  onOpenMenu,
}: {
  onOpenMenu: () => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const results = useMemo(() => filterSearch(query), [query]);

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
    jumpToSearchResult(id);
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
            placeholder="搜索密钥、报错"
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && results[0]) {
                event.preventDefault();
                jump(results[0].id);
              }
            }}
          />
          <kbd>Ctrl K</kbd>
          {open && (
            <ul className="search-panel" role="listbox">
              {results.length === 0 && <li className="search-empty">没有找到相关内容</li>}
              {results.map((item) => (
                <li key={`${item.id}-${item.label}`}>
                  <button type="button" onClick={() => jump(item.id)}>
                    <strong>{item.label}</strong>
                    <span>{item.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {siteConfig.consoleUrl ? (
          <a className="console-btn" href={siteConfig.consoleUrl} target="_blank" rel="noopener noreferrer">
            控制台
          </a>
        ) : null}
      </div>
    </header>
  );
}
