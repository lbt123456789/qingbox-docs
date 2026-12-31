import { useMemo, useState } from "react";
import { navLinks, setupSteps } from "../config/siteConfig";
import { filterSearch, jumpToSearchResult } from "../content/searchIndex";

export function Sidebar({
  activeId,
  done,
  completed,
  total,
  onToggle,
  open,
  onClose,
}: {
  activeId: string;
  done: Record<string, boolean>;
  completed: number;
  total: number;
  onToggle: (id: string) => void;
  open: boolean;
  onClose: () => void;
}) {
  const percent = Math.round((completed / total) * 100);
  const [query, setQuery] = useState("");
  const results = useMemo(() => (query.trim() ? filterSearch(query).slice(0, 6) : []), [query]);

  return (
    <>
      <button
        type="button"
        className={`drawer-backdrop ${open ? "is-open" : ""}`}
        aria-label="关闭步骤目录"
        onClick={onClose}
      />
      <aside className={`sidebar ${open ? "is-open" : ""}`} aria-label="安装步骤">
        <div className="sidebar-head">
          <p>接入路线</p>
          <button type="button" className="drawer-close" onClick={onClose}>
            关闭
          </button>
        </div>
        <label className="sidebar-search">
          <span className="sr-only">在目录中搜索</span>
          <input
            value={query}
            placeholder="搜索密钥、Node、报错"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {results.length > 0 && (
          <ul className="sidebar-results">
            {results.map((item) => (
              <li key={`${item.id}-${item.label}`}>
                <button
                  type="button"
                  onClick={() => {
                    jumpToSearchResult(item.id);
                    setQuery("");
                    onClose();
                  }}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="progress-card">
          <div className="progress-meta">
            <span>已完成 {completed} / {total}</span>
            <span>{percent}%</span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${percent}%` }} />
          </div>
          <p>勾选会保存在这台设备上，方便下次继续。</p>
        </div>
        <nav className="sidebar-nav" aria-label="页面导航">
          {navLinks.map((link) => (
            <a key={link.id} href={`#${link.id}`} onClick={onClose}>
              {link.label}
            </a>
          ))}
        </nav>
        <ol className="step-list">
          {setupSteps.map((step) => {
            const isActive = activeId === step.id;
            const isDone = Boolean(done[step.id]);
            return (
              <li key={step.id} className={`${isActive ? "is-active" : ""} ${isDone ? "is-done" : ""}`}>
                <label>
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => onToggle(step.id)}
                  />
                  <span className="sr-only">标记{step.title}为已完成</span>
                </label>
                <a href={`#${step.id}`} onClick={onClose}>
                  <em>{step.index}</em>
                  <span>{step.title}</span>
                </a>
              </li>
            );
          })}
        </ol>
        <a className="sidebar-faq" href="#faq" onClick={onClose}>
          遇到问题？查看常见问题
        </a>
      </aside>
    </>
  );
}
