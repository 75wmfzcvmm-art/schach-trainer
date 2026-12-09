import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { greeting } from "../src/ui/screens/Home";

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

test("the greeting fits the time of day – no 'Guten Morgen' after midnight", () => {
  expect(greeting(0)).toBe("Guten Abend");
  expect(greeting(3)).toBe("Guten Abend");
  expect(greeting(7)).toBe("Guten Morgen");
  expect(greeting(14)).toBe("Hallo");
  expect(greeting(20)).toBe("Guten Abend");
});

test("the document provides theme colors for light and dark mode", () => {
  const html = readFileSync(`${process.cwd()}/index.html`, "utf8");
  const metas = [...html.matchAll(/<meta\s+name="theme-color"[^>]*>/g)].map(([tag]) => tag);
  expect(metas).toHaveLength(2);
  expect(metas.some((tag) => tag.includes('media="(prefers-color-scheme: dark)"') && tag.includes('content="#0a1322"'))).toBe(true);
  expect(metas.some((tag) => tag.includes('media="(prefers-color-scheme: light)"') && tag.includes('content="#f3efe6"'))).toBe(true);
  expect(html).toMatch(/name="viewport"[^>]*interactive-widget=resizes-content/);
});

test("hover styles are limited to fine pointer devices", () => {
  expect(withoutHoverMedia(themeCss)).not.toContain(":hover");
});

test("screen-in only fades and uses the fast duration", () => {
  expect(themeCss).toMatch(/\.screen\s*\{[^}]*animation:\s*screen-in var\(--t-fast\)/s);
  expect(themeCss.match(/@keyframes\s+screen-in\s*\{[^}]*\}/)?.[0]).not.toMatch(/transform/i);
});

test("keyframes avoid tiny scale pops", () => {
  const keyframes = themeCss.match(/@keyframes[^{]+\{[^]*?\n\}/g)?.join("\n") ?? "";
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
