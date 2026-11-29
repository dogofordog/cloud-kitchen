import { describe, it, expect, beforeEach } from "vitest";
import { initTheme } from "../src/theme";

const reset = (): void => {
  document.body.innerHTML = `<button id="theme-toggle" type="button"></button>`;
  document.documentElement.removeAttribute("data-theme");
  localStorage.clear();
};

describe("initTheme", () => {
  beforeEach(reset);

  it("без сохранённого выбора ставит светлую тему", () => {
    initTheme();
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("читает сохранённую тёмную тему", () => {
    localStorage.setItem("dark-kitchen:theme", JSON.stringify("dark"));
    initTheme();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("клик переключает тему и сохраняет выбор", () => {
    initTheme();
    document.getElementById("theme-toggle")?.click();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("dark-kitchen:theme")).toBe(
      JSON.stringify("dark"),
    );
  });
});
