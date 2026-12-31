import { useState } from "react";
import { setupSteps } from "../config/siteConfig";

const STORAGE_KEY = "qingbox-setup-progress-v1";

type ProgressMap = Record<string, boolean>;

function readProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ProgressMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function useProgress() {
  const [done, setDone] = useState<ProgressMap>(() =>
    typeof window === "undefined" ? {} : readProgress(),
  );

  function toggle(id: string) {
    setDone((current) => {
      const next = { ...current, [id]: !current[id] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  const completed = setupSteps.filter((step) => done[step.id]).length;

  return { done, toggle, completed, total: setupSteps.length };
}
