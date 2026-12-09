import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync(`${process.cwd()}/src/ui/theme/base.css`, "utf8");
const rule = (selector: RegExp) => css.match(new RegExp(`${selector.source}\\s*\\{[^}]*\\}`))?.[0] ?? "";

test("Gambi no longer bobs all the time: a rare attention loop of several seconds", () => {
  const gambi = rule(/\n\.gambi/);
  expect(gambi).not.toMatch(/gambi-bob 3\.2s/);
  const seconds = Number(/animation:\s*gambi-bob\s+([\d.]+)s/.exec(gambi)?.[1]);
  expect(seconds).toBeGreaterThanOrEqual(6);
  // die eigentliche Bewegung nimmt nur einen kleinen Teil des Zyklus ein
  const keyframes = css.match(/@keyframes gambi-bob\s*\{[^\n]*\}/)?.[0] ?? "";
  const rest = /0%,\s*(\d+)%/.exec(keyframes);
  expect(Number(rest?.[1])).toBeGreaterThanOrEqual(80);
});

test("sparkles twinkle only when Gambi cheers or is happy", () => {
  expect(rule(/\n\.gambi__sparkles path/)).not.toMatch(/animation/);
  expect(css).toMatch(/\.gambi--cheer \.gambi__sparkles path/);
  expect(css).toMatch(/\.gambi--happy \.gambi__sparkles path/);
});

test("Gambi pauses while a piece is held on the board", () => {
  expect(css).toMatch(/:has\(cg-board piece\.dragging\)[^{]*\.gambi[^{]*\{[^}]*animation-play-state:\s*paused/);
});

test("reduced motion keeps Gambi still", () => {
  expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.gambi, \.gambi \* \{ animation: none !important; \}/);
});

test("the sheet slides with interruptible transitions, not keyframes, and exits faster than it enters", () => {
  expect(css).not.toMatch(/@keyframes sheet-in/);
  expect(rule(/\n\.sheet/)).toMatch(/transition:\s*transform 300ms var\(--ease-drawer\)/);
  expect(rule(/\.sheet\[data-state="closing"\]/)).toMatch(/transition:\s*transform 200ms var\(--ease-out\)/);
  expect(rule(/\.sheet__head/)).toMatch(/touch-action:\s*none/);
  expect(rule(/\n\.sheet/)).toMatch(/touch-action:\s*pan-y/);
});
