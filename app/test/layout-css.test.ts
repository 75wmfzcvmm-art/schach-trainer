import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync(`${process.cwd()}/src/ui/theme/screens.css`, "utf8");
const zOf = (sel: string) => Number(new RegExp(`\\${sel}\\s*\\{[^}]*z-index:\\s*(\\d+)`).exec(css)?.[1] ?? 0);
const themeFiles = ["tokens.css", "base.css", "screens.css", "board.css"];
const themeCss = themeFiles.map((name) => readFileSync(`${process.cwd()}/src/ui/theme/${name}`, "utf8")).join("\n");

function withoutHoverMedia(source: string): string {
  const marker = /@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)\s*\{/g;
  let result = "";
  let cursor = 0;
  for (const match of source.matchAll(marker)) {
    const start = match.index!;
    result += source.slice(cursor, start);
    let depth = 1;
    let end = start + match[0].length;
    while (end < source.length && depth > 0) {
      if (source[end] === "{") depth++;
      if (source[end] === "}") depth--;
      end++;
    }
    cursor = end;
  }
  return result + source.slice(cursor);
}

test("the sticky button in onboarding lies above the pieces of the preview boards", () => {
  // Mini-Bretter: Figuren z-index 2, Häkchen z-index 3
  expect(zOf(".sticky-cta")).toBeGreaterThan(3);
});

test("the document provides theme colors for light and dark mode", () => {
  const html = readFileSync(`${process.cwd()}/index.html`, "utf8");
  const metas = [...html.matchAll(/<meta\s+name="theme-color"[^>]*>/g)].map(([tag]) => tag);
  expect(metas).toHaveLength(2);
  expect(metas.some((tag) => tag.includes('media="(prefers-color-scheme: dark)"') && tag.includes('content="#0a1322"'))).toBe(true);
  expect(metas.some((tag) => tag.includes('media="(prefers-color-scheme: light)"') && tag.includes('content="#e6ecf5"'))).toBe(true);
  expect(html).toMatch(/name="viewport"[^>]*interactive-widget=resizes-content/);
});

test("no decorative tells: no tracked capitals, no emoji icons, no accent stripe on the left", () => {
  expect(themeCss).not.toMatch(/text-transform:\s*uppercase/);
  expect(themeCss).not.toMatch(/border-left:\s*[2-9]px solid/);
  const files = readdirSync(`${process.cwd()}/src/ui`, { recursive: true, encoding: "utf8" }).filter(f => f.endsWith(".tsx"));
  for (const f of files) {
    const code = readFileSync(`${process.cwd()}/src/ui/${f}`, "utf8").replace(/\/\*[^]*?\*\/|\/\/[^\n]*/g, "");
    expect(code, f).not.toMatch(/\p{Emoji_Presentation}/u);
  }
});

test("hover styles are limited to fine pointer devices", () => {
  expect(withoutHoverMedia(themeCss)).not.toContain(":hover");
});

test("screen-in only fades and uses the fast duration", () => {
  expect(themeCss).toMatch(/\.screen\s*\{[^}]*animation:\s*screen-in var\(--t-fast\)/s);
  expect(themeCss.match(/@keyframes\s+screen-in\s*\{[^}]*\}/)?.[0]).not.toMatch(/transform/i);
});

// Ausgenommen sind zwei Abgänge: Funken verglühen, das Serien-Siegel fliegt in den kleinen Zähler.
test("keyframes avoid tiny scale pops", () => {
  const css = themeCss.replace(/@keyframes (feier-funke-klein|serie-flug) \{(?:[^{}]*\{[^{}]*\})*\s*\}/g, "");
  expect(css.length).toBeLessThan(themeCss.length);
  expect(css).toContain("@keyframes feier-schlag");
  const keyframes = css.match(/@keyframes[^{]+\{[^]*?\n\}/g)?.join("\n") ?? "";
  expect(keyframes).not.toMatch(/scale\(0\)/);
  expect(keyframes).not.toMatch(/scale\(0\.[0-4]\d*\)/);
});

test("theme styles do not use transition all", () => {
  expect(themeCss).not.toMatch(/transition\s*:\s*all\b/i);
});

test("theme styles do not transition width or height", () => {
  // Ausnahme: Seitenpunkte im Onboarding – scaleX würde die Pillenform verzerren, nur beim ersten Start zu sehen
  const css = themeCss.split("\n").filter(line => !line.startsWith(".dots span")).join("\n");
  expect(css).not.toMatch(/transition\s*:[^;]*(?:^|[,\s])(?:width|height)\b/i);
});

test("five tabs fit on a 375 px wide phone and stay at least 44 pt tall", () => {
  // „Einstellungen“ ist in Nunito 800 bei 10 px ca. 65 px breit; eine Spalte hat (375 − 8) / 5 ≈ 73 px, davon 69 px Text
  expect(css).toMatch(/\.tabbar--5\s*\{[^}]*grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/);
  expect(css).toMatch(/\.tabbar--5\s*\{[^}]*padding-inline:\s*4px/);
  const size = Number(/\.tabbar--5 \.tab\s*\{[^}]*font-size:\s*([\d.]+)px/.exec(css)?.[1]);
  expect(size).toBeGreaterThanOrEqual(10);
  expect(size).toBeLessThanOrEqual(10.5);
});

test("the small backup button is a full-size tap target and reacts when pressed", () => {
  expect(css).toMatch(/\.backup-note__btn\s*\{[^}]*min-height:\s*44px/);
  expect(css).toMatch(/\.backup-note__btn\s*\{[^}]*transition:\s*transform var\(--t-fast\) var\(--ease-out\)/);
  expect(css).toMatch(/\.backup-note__btn:active\s*\{[^}]*transform:\s*scale\(0\.97\)/);
});
