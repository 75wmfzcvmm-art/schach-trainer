import { act, fireEvent, render, screen } from "@testing-library/preact";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setVoicePlayer } from "../src/core/voice";
import { SessionDone } from "../src/ui/screens/SessionDone";

const summary = { total: 4, correct: 3, ms: 60000, newlyMastered: 1, streakBefore: 1, streakAfter: 2 };
const ms = (el: Element) => parseFloat((el as HTMLElement).style.getPropertyValue("--d"));

beforeEach(() => {
  vi.useFakeTimers();
  setVoicePlayer({ play: vi.fn((_s: string) => Promise.resolve()), stop: vi.fn() });
});
afterEach(() => vi.useRealTimers());

test("the three values enter staggered, not evenly, 40–80 ms apart", () => {
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} />);
  const delays = [...container.querySelectorAll(".done__stat")].map(ms);
  expect(delays).toHaveLength(3);
  const gaps = [delays[1] - delays[0], delays[2] - delays[1]];
  for (const g of gaps) { expect(g).toBeGreaterThanOrEqual(40); expect(g).toBeLessThanOrEqual(80); }
  expect(gaps[0]).not.toBe(gaps[1]);
});

test("the order is trophy → title → Gambi → values", () => {
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} />);
  const at = (sel: string) => ms(container.querySelector(sel)!);
  expect(at(".done__coach")).toBe(0);
  expect(at(".done__title")).toBeGreaterThan(at(".done__coach"));
  expect(ms(container.querySelector(".done__stat")!)).toBeGreaterThan(at(".done__coach"));
});

test("the streak jumps up only after the values have appeared, and everything stands within ~900 ms", () => {
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} />);
  const lastValue = Math.max(...[...container.querySelectorAll(".done__stat")].map(ms));
  act(() => { vi.advanceTimersByTime(lastValue); });
  expect(container.querySelector(".done__streak--up")).toBeNull();
  act(() => { vi.advanceTimersByTime(900 - lastValue - 320); });
  expect(container.querySelector(".done__streak--up")).not.toBeNull();
  expect(container.querySelector(".streak")!.textContent).toContain("2");
});

test("the Fertig button works immediately and is never blocked", () => {
  const onClose = vi.fn();
  render(<SessionDone summary={summary} onClose={onClose} />);
  const btn = screen.getByRole("button", { name: "Fertig" });
  expect(btn.closest("[style*='pointer-events']")).toBeNull();
  fireEvent.click(btn);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("done.css: only transform/opacity, nothing from scale(0), and reduced motion shows everything at once", () => {
  const css = readFileSync(`${process.cwd()}/src/ui/theme/done.css`, "utf8");
  const keyframes = css.match(/@keyframes[^{]+\{[^]*?\n\}/g)?.join("\n") ?? "";
  expect(keyframes).not.toBe("");
  for (const [, prop] of keyframes.matchAll(/([a-z-]+)\s*:/g)) expect(["transform", "opacity"]).toContain(prop);
  expect(keyframes).not.toMatch(/scale\(0(\.[0-4]\d*)?\)/);
  expect(css).not.toMatch(/pointer-events\s*:\s*none/);
  const reduced = css.slice(css.indexOf("prefers-reduced-motion"));
  expect(reduced).toMatch(/animation-delay:\s*0s/);
  const main = readFileSync(`${process.cwd()}/src/main.tsx`, "utf8");
  expect(main).toContain('import "./ui/theme/done.css"');
});

test("on the first day “Noch eine Runde” is the main button and starts only once", () => {
  const onMore = vi.fn(() => new Promise<void>(() => {}));
  const { rerender } = render(<SessionDone summary={{ ...summary, more: true }} onClose={() => {}} onMore={onMore} />);
  const noch = screen.getByRole("button", { name: "Noch eine Runde" });
  expect(noch.className).toContain("btn--primary");
  fireEvent.click(noch); fireEvent.click(noch);
  expect(onMore).toHaveBeenCalledTimes(1);
  rerender(<SessionDone summary={summary} onClose={() => {}} onMore={onMore} />);
  expect(screen.queryByRole("button", { name: "Noch eine Runde" })).toBeNull();
});

test("a zero is not shown as a result", () => {
  const { container } = render(<SessionDone summary={{ ...summary, newlyMastered: 0 }} onClose={() => {}} />);
  expect(container.querySelectorAll(".done__stat")).toHaveLength(2);
  expect(screen.queryByText("neu gemeistert")).toBeNull();
});

test("everything right is not called almost right", () => {
  const { rerender } = render(<SessionDone summary={{ ...summary, total: 5, correct: 5 }} onClose={() => {}} />);
  expect(screen.getByText("Alles richtig.")).toBeTruthy();
  rerender(<SessionDone summary={{ ...summary, total: 5, correct: 4 }} onClose={() => {}} />);
  expect(screen.getByText("Fast alles richtig.")).toBeTruthy();
});
