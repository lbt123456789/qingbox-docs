import type { OsId } from "../config/siteConfig";

export function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0f7a62" />
      <rect x="14" y="22" width="36" height="26" rx="6" fill="#f7fbf8" />
      <path
        d="M20 22c0-7 5.2-12 12-12s12 5 12 12"
        fill="none"
        stroke="#f3d48a"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="35" r="5" fill="#0f7a62" />
    </svg>
  );
}

export function OsIcon({ os }: { os: OsId }) {
  if (os === "windows") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M3 5.2 10.6 4v7.2H3V5.2Zm8.6-1.4L21 2.4v8.8h-9.4V3.8ZM3 12.8h7.6V20L3 18.8v-6Zm8.6 0H21v8.8l-9.4-1.4v-7.4Z" />
      </svg>
    );
  }
  if (os === "macos") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.9-3.5.9s-1.8-.8-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-.1 2.9-2.3c1-.1 1.8-1.2 2.4-2.3-2.1-1-2.7-2.6-2.7-4.1ZM14.7 6.4c.6-.8 1.1-1.9.9-3-1 .1-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.2-.5 2.9-1.4Z"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 3.2c-2.2 0-3.6 1.8-3.6 4.1 0 1.2.4 2.2 1 3-.2.4-.3.9-.3 1.4 0 .3 0 .6.1.9-1.8.7-3 2.3-3 4.2 0 .8.6 1.4 1.4 1.4h1.1c.4 1.3 1.6 2.2 3.3 2.2s2.9-.9 3.3-2.2h1.1c.8 0 1.4-.6 1.4-1.4 0-1.9-1.2-3.5-3-4.2.1-.3.1-.6.1-.9 0-.5-.1-1-.3-1.4.6-.8 1-1.8 1-3 0-2.3-1.4-4.1-3.6-4.1Zm-1.3 4.3c.4 0 .7.4.7.8s-.3.8-.7.8-.7-.4-.7-.8.3-.8.7-.8Zm2.6 0c.4 0 .7.4.7.8s-.3.8-.7.8-.7-.4-.7-.8.3-.8.7-.8ZM9.2 18.4c.6.8 1.6 1.3 2.8 1.3s2.2-.5 2.8-1.3H9.2Z"
      />
    </svg>
  );
}

export function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.4 13.7 8l5.7 1.6-5.7 1.7L12 17l-1.7-5.7L4.6 9.6 10.3 8 12 2.4Zm7.2 11.2.8 2.5 2.5.8-2.5.8-.8 2.5-.8-2.5-2.5-.8 2.5-.8.8-2.5ZM5.2 14.2l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z"
      />
    </svg>
  );
}
