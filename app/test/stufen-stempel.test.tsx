import { act, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { describe, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import { grade } from "../src/core/scheduler";
import { DEFAULT_SETTINGS as S } from "../src/core/settings";
import { milestone } from "../src/core/stage";
import type { CardState, Result } from "../src/core/state";
import type { Card } from "../src/core/types";
import type { BoardProps } from "../src/ui/components/Board";
import { STUFE_MS, StufenStempel } from "../src/ui/components/StufenStempel";
import { Train, type TrainDeps } from "../src/ui/screens/Train";

const DAY = 86_400_000;
/** Spielt eine Folge von Antworten durch; `gap` Tage Mindestabstand. */
function verlauf(results: Result[], gap: number, start?: CardState) {
  let state = start, now = new Date("2026-12-30T10:00:00");
  return results.map(r => {
    const next = grade(state, r, 1000, S, now);
    const m = milestone(state, next, r);
    state = next;
    now = new Date(Math.max(next.due.getTime(), now.getTime() + gap * DAY));
    return m;
  });
}

describe("Was gefeiert wird", () => {
  test("am selben Tag: beim zweiten Mal gelernt, danach jeder Aufstieg", () =>
    expect(verlauf(["correct", "correct", "correct", "correct", "correct"], 0)).toEqual([null, "learned", "solid", "mastered", null]));
  test("mit Tagen dazwischen: beim zweiten Mal sitzt sie, dann gemeistert", () =>
    expect(verlauf(["correct", "correct", "correct", "correct"], 1)).toEqual([null, "solid", "mastered", null]));
  test("Fehler oder Hilfe dazwischen: wieder von vorn", () => {
    expect(verlauf(["correct", "wrong", "correct"], 0)).toEqual([null, null, null]);
    expect(verlauf(["correct", "playable", "correct", "correct"], 0)).toEqual([null, null, null, "solid"]);
  });
  test("nach einem Rückfall feiert sie erst beim zweiten Mal wieder", () => {
    const m = verlauf(["correct", "correct", "correct", "wrong", "correct", "correct"], 1);
    expect(m.slice(3, 5)).toEqual([null, null]);
    expect(m[5]).not.toBeNull();
  });
  test("alte Lernstände ohne Zähler: nichts wird nachgefeiert, was schon sitzt", () => {
    const alt = (stability: number): CardState => {
      const { inRow: _, ...rest } = grade(undefined, "correct", 1000, S, new Date("2026-12-01T10:00:00"));
      return { ...rest, stability, state: 2, due: new Date("2026-12-30T10:00:00") };
    };
    expect(verlauf(["correct"], 1, alt(60))).toEqual([null]);
    expect(verlauf(["correct"], 1, alt(3))[0]).not.toBeNull();
  });
});

const trap = example.cards[0] as Card;
let board: BoardProps;
function FakeBoard(p: BoardProps) { board = p; return <div data-testid="board" data-movable={p.movable ? "1" : "0"} />; }
const move = (uci: string) => act(() => board.onMove!(uci.slice(0, 2), uci.slice(2, 4)));
const movable = () => waitFor(() => expect(screen.getByTestId("board").dataset.movable).toBe("1"));
const stempel = () => document.querySelector(".stufe");
const weiter = async () => fireEvent.click(await screen.findByRole("button", { name: "Weiter" }));
async function loese() { await movable(); move("f3d4"); await movable(); move("e1g1"); await screen.findByRole("button", { name: "Weiter" }); }
const deps = (over: Partial<TrainDeps> = {}): TrainDeps => ({
  grade: vi.fn(async () => ({ mastered: false })),
  threat: vi.fn(async () => ({ arrow: ["d8", "h4"] as [string, string], text: "Der Gegner droht Dh4." })),
  exists: () => true, onFinish: vi.fn(), replayMs: 5, replyMs: 1, nextMs: 1, Board: FakeBoard, ...over,
});

describe("Stempel im Training", () => {
  test("nach einem Fehler: erst bei der zweiten richtigen Lösung in Folge", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    await movable(); move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: /Nochmal/ }));
    await loese(); expect(stempel()).toBeNull(); await weiter();
    await loese(); expect(stempel()).toBeNull(); await weiter();
    await loese();
    expect(stempel()!.classList.contains("stufe--learned")).toBe(true);
    expect(stempel()!.querySelector("[role=status]")!.textContent).toBe("Karte: Gelernt");
  });

  test("Aufstieg aus der Wertung: Stempel und Zeile sagen dasselbe, Weiter räumt ihn weg", async () => {
    const d = deps({ grade: async () => ({ mastered: false, stage: "learning", due: new Date(Date.now() + DAY), milestone: "learned" }) });
    render(<Train cards={[trap, { ...trap, id: "zweite" }]} deps={d} />);
    await loese();
    await waitFor(() => expect(stempel()).not.toBeNull());
    expect(screen.getByTestId("next-review").textContent).toMatch(/^Gelernt, kommt/);
    await weiter();
    await waitFor(() => expect(stempel()).toBeNull());
  });

  test("ohne Aufstieg kein Stempel", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    await loese();
    expect(stempel()).toBeNull();
  });

  test("meldet das Ende nach Wartezeit und Dauer", () => {
    vi.useFakeTimers();
    try {
      const done = vi.fn();
      render(<StufenStempel art="mastered" delay={900} onDone={done} />);
      act(() => { vi.advanceTimersByTime(900 + STUFE_MS - 1); });
      expect(done).not.toHaveBeenCalled();
      act(() => { vi.advanceTimersByTime(1); });
      expect(done).toHaveBeenCalledTimes(1);
    } finally { vi.useRealTimers(); }
  });
});
