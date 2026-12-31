import { useEffect, useMemo, useState } from "react";
import { ClientDownloads } from "./components/ClientDownloads";
import { Faq, Footer } from "./components/Faq";
import { FeaturedDownload } from "./components/FeaturedDownload";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { Tutorial } from "./components/Tutorial";
import { breadcrumbSteps, setupSteps } from "./config/siteConfig";
import { useActiveSection } from "./hooks/useActiveSection";
import { useProgress } from "./hooks/useProgress";

const sectionIds = [
  "quick-start",
  "download",
  "clients",
  ...setupSteps.map((step) => step.id),
  "tutorial",
  "faq",
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { done, toggle, completed, total } = useProgress();
  const ids = useMemo(() => sectionIds, []);
  const active = useActiveSection(ids);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    document.getElementById(hash)?.scrollIntoView();
  }, []);

  const sidebarActive = setupSteps.some((step) => step.id === active)
    ? active
    : active === "download" || active === "quick-start"
      ? "step-1"
      : active === "faq"
        ? "step-6"
        : "step-1";

  return (
    <div className="page">
      <a className="skip-link" href="#download">
        跳到下载区
      </a>
      <Header onOpenMenu={() => setMenuOpen(true)} />
      <div className="breadcrumb-bar" aria-label="安装步骤导航">
        <div className="breadcrumb-inner">
          {breadcrumbSteps.map((step, index) => (
            <span key={step.id}>
              <a href={`#${step.id}`}>{step.label}</a>
              {index < breadcrumbSteps.length - 1 ? <i>→</i> : null}
            </span>
          ))}
        </div>
      </div>

      <div className="layout">
        <Sidebar
          activeId={sidebarActive}
          done={done}
          completed={completed}
          total={total}
          onToggle={toggle}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <main className="content">
          <section className="hero" id="quick-start">
            <p className="eyebrow">QingBox AI 工具安装与接入教程</p>
            <h1>把 AI 编程工具装好，并接到 DeepSeek</h1>
            <p>
              按左侧 6 个步骤完成即可。先下载 QingBox 一键配置工具，再到控制台获取 API 密钥，填写你自己的接口地址，最后用一句测试提示词确认已经连通。
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#download">
                开始下载
              </a>
              <a className="btn btn-ghost" href="#step-2">
                我已有密钥
              </a>
            </div>
          </section>

          <FeaturedDownload />
          <ClientDownloads />
          <Tutorial />
          <Faq />
          <Footer />
        </main>
      </div>
    </div>
  );
}
