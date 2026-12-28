export type Theme = "light" | "dark";

const KEY = "allzyy-theme";
const listeners = new Set<() => void>();

/** 첫 화면의 테마는 index.html의 스크립트가 정합니다. */
export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // 저장할 수 없으면 지금 화면에서만 바꿉니다.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
