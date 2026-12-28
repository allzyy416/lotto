import { useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribeTheme } from "../lib/theme";
import { Icon } from "./Icon";

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribeTheme, getTheme) === "dark";
  const label = dark ? "밝은 화면" : "어두운 화면";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`${label}으로 바꾸기`}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      <Icon name={dark ? "sun" : "moon"} />
      <span>{label}</span>
    </button>
  );
}
