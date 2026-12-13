import { readFileSync } from "node:fs";
import { act, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import { claimDailyCelebration, CELEBRATION_MS } from "../src/core/celebration";
import { DAILY_GOAL } from "../src/core/config";
import { ERROR_PATTERN, MOVE_PATTERN, SUCCESS_PATTERN } from "../src/core/haptics";
import { recordSolved } from "../src/core/progress";
import type { Card } from "../src/core/types";
import { getMeta, resetDb } from "../src/data/db";
import type { BoardProps } from "../src/ui/components/Board";
import { DailyCelebration } from "../src/ui/components/DailyCelebration";
import { Train, type TrainDeps } from "../src/ui/screens/Train";

const solveTimes = async (n: number, d: Date) => { for (let i = 0; i < n; i++) await recordSolved(d); };

function setReducedMotion(on: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true, writable: true,
    value: (q: string) => ({ matches: on && q.includes("prefers-reduced-motion"), media: q, addEventListener() {}, removeEventListener() {} }),
  });
}

beforeEach(async () => { await resetDb(); });

describe("claimDailyCelebration", () => {
  test("not before the daily goal is reached", async () => {
    const day = new Date("2026-12-09T10:00:00");
    await solveTimes(DAILY_GOAL - 1, day);
    expect(await claimDailyCelebration(day)).toBe(false);
  });

  test("exactly once per day, and again on the next day", async () => {
    const day = new Date("2026-12-09T10:00:00");
    await solveTimes(DAILY_GOAL, day);
    expect(await claimDailyCelebration(day)).toBe(true);
    expect(await getMeta("dailyCelebrated")).toBe("2026-12-09");
    await recordSolved(day);
    expect(await claimDailyCelebration(day)).toBe(false);
    expect(await claimDailyCelebration(new Date("2026-12-09T22:00:00"))).toBe(false);

    const next = new Date("2026-12-10T08:00:00");
    await solveTimes(DAILY_GOAL - 1, next);
    expect(await claimDailyCelebration(next)).toBe(false);
    await recordSolved(next);
    expect(await claimDailyCelebration(next)).toBe(true);
  });
});

describe("DailyCelebration", () => {
  afterEach(() => { delete (window as { matchMedia?: unknown }).matchMedia; vi.useRealTimers(); });

  test("shows the banner with a confetti burst and is gone after at most 1.6 s", () => {
    vi.useFakeTimers();
    setReducedMotion(false);
    const onDone = vi.fn();
    const { container } = render(<DailyCelebration onDone={onDone} />);
    expect(screen.getByText("Tagesziel geschafft!")).toBeTruthy();
    expect(container.querySelector("canvas.confetti")).not.toBeNull();
    expect(CELEBRATION_MS).toBeLessThanOrEqual(1600);
    act(() => { vi.advanceTimersByTime(CELEBRATION_MS); });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  test("with reduced motion only the text fades in, no confetti", () => {
    setReducedMotion(true);
    const { container } = render(<DailyCelebration onDone={() => undefined} />);
    expect(screen.getByText("Tagesziel geschafft!")).toBeTruthy();
    expect(container.querySelector("canvas.confetti")).toBeNull();
    expect(container.querySelector(".celebrate--calm")).not.toBeNull();
  });
});

const trap = example.cards[0] as Card;
let board: BoardProps;
function FakeBoard(p: BoardProps) {
  board = p;
  return <div data-testid="board" data-movable={p.movable ? "1" : "0"} />;
}
const move = (uci: string) => act(() => board.onMove!(uci.slice(0, 2), uci.slice(2, 4)));
const movable = () => screen.getByTestId("board").dataset.movable === "1";
function deps(over: Partial<TrainDeps> = {}): TrainDeps {
  return {
    grade: vi.fn(async () => ({ mastered: false })),
    threat: vi.fn(async () => ({ arrow: ["d8", "h4"] as [string, string], text: "Der Gegner droht Dh4." })),
    exists: () => true,
    onFinish: vi.fn(),
    replayMs: 5, replyMs: 1, nextMs: 1, explainMs: 5,
    Board: FakeBoard,
    ...over,
  };
}

describe("Training: vibration and daily goal", () => {
  let vibrate: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true, writable: true });
    setReducedMotion(false);
  });
  afterEach(() => {
    delete (navigator as { vibrate?: unknown }).vibrate;
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  test("own move vibrates short, the solving move only once with success", async () => {
    render(<Train cards={[trap]} deps={deps({ claimCelebration: async () => false })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await screen.findByRole("button", { name: "Weiter" });
    expect(vibrate.mock.calls).toEqual([[MOVE_PATTERN], [SUCCESS_PATTERN]]);
    expect(screen.queryByText("Tagesziel geschafft!")).toBeNull();
  });

  test("a wrong try vibrates as error", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    await screen.findByText(/Der Gegner droht Dh4\./);
    expect(vibrate.mock.calls).toEqual([[ERROR_PATTERN]]);
  });

  test("the card that reaches the daily goal celebrates once, Gambi cheers, one success vibration", async () => {
    const claim = vi.fn(async () => true);
    const { container } = render(<Train cards={[trap]} deps={deps({ claimCelebration: claim })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    expect(await screen.findByText("Tagesziel geschafft!")).toBeTruthy();
    expect(claim).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".coach--cheer")).not.toBeNull();
    expect(vibrate.mock.calls.filter(c => c[0] === SUCCESS_PATTERN)).toHaveLength(1);
  });

  test("a card solved with help does not ask for the celebration", async () => {
    const claim = vi.fn(async () => true);
    const d = deps({ claimCelebration: claim });
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    await screen.findByRole("button", { name: "Lösung zeigen" });
    act(() => { screen.getByRole("button", { name: "Lösung zeigen" }).click(); });
    const practise = await screen.findByRole("button", { name: "Selbst nachspielen" }, { timeout: 2000 });
    act(() => { practise.click(); });
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(d.grade).toHaveBeenCalledWith(trap, "wrong", expect.any(Number), expect.objectContaining({ mistakes: 0, hinted: false, revealed: true })));
    expect(claim).not.toHaveBeenCalled();
    expect(screen.queryByText("Tagesziel geschafft!")).toBeNull();
  });
});

describe("celebrate.css", () => {
  const css = readFileSync(`${process.cwd()}/src/ui/theme/celebrate.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const main = readFileSync(`${process.cwd()}/src/main.tsx`, "utf8");

  test("is loaded with the other theme files", () => {
    expect(main).toContain('import "./ui/theme/celebrate.css";');
  });

  test("never blocks the board, never grows from nothing, moves only transform and opacity", () => {
    expect(css).toMatch(/\.celebrate\s*\{[^}]*pointer-events:\s*none/);
    expect(css).not.toMatch(/scale\(0(\.0*)?\)/);
    const frames = [...css.matchAll(/@keyframes[^{]+\{((?:[^{}]*\{[^}]*\})*)[^}]*\}/g)].map(m => m[1]);
    expect(frames.length).toBeGreaterThanOrEqual(3);
    for (const body of frames) {
      const props = [...body.matchAll(/([a-z-]+)\s*:/g)].map(m => m[1]);
      expect(props.every(p => ["opacity", "transform", "animation-timing-function"].includes(p))).toBe(true);
    }
  });

  test("lasts at most 1.6 s and only fades with reduced motion", () => {
    for (const [, ms] of css.matchAll(/animation:[^;]*?(\d+)ms/g)) expect(Number(ms)).toBeLessThanOrEqual(1600);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{[^@]*celebrate-fade/);
  });
});
