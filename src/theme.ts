import { getItem, setItem } from "./data/localStorage";

const KEY = "theme";

const systemPrefersDark = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

export function initTheme(): void {
  const root = document.documentElement;
  const saved = getItem<string>(KEY);
  root.dataset.theme = saved ?? (systemPrefersDark() ? "dark" : "light");

  const button = document.getElementById("theme-toggle");
  button?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    setItem(KEY, next);
  });
}
