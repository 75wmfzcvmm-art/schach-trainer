import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { describe, expect, test, vi } from "vitest";
import { judgeRetry, nextMistakeIndex } from "../src/core/analysisNav";
import { EvalGraph } from "../src/ui/components/EvalGraph";
import { GameView } from "../src/ui/screens/Analyse";
import type { MoveReview } from "../src/core/review";
import type { GameSummary } from "../src/core/chesscom";

const mv = (ply: number, verdict: MoveReview["verdict"], color: "white" | "black" = ply % 2 ? "white" : "black") =>
  ({ ply, color, verdict, whiteWin: 0.5 } as MoveReview);

describe("navigation", () => {
  test("next mistake jumps to mistake blunder or miss of my color", () => {
    const moves = [mv(1, "best"), mv(2, "blunder"), mv(3, "inaccuracy"), mv(4, "book"), mv(5, "miss"), mv(6, "mistake")];
    expect(nextMistakeIndex(moves, 0, "white")).toBe(5);
    expect(nextMistakeIndex(moves, 5, "white")).toBe(-1);
    expect(nextMistakeIndex(moves, 0, "black")).toBe(2);
    expect(nextMistakeIndex(moves, 2, "black")).toBe(6);
  });
  test("retry accepts good move and names category", () => {
    expect(judgeRetry(0.01, false)).toEqual({ accepted: true, label: "Exzellent" });
    expect(judgeRetry(0.05, false)).toEqual({ accepted: true, label: "Gut" });
    expect(judgeRetry(0, true)).toEqual({ accepted: true, label: "Bester Zug" });
    expect(judgeRetry(0.08, false)).toEqual({ accepted: false, label: "Ungenauigkeit" });
    expect(judgeRetry(0.4, false)).toEqual({ accepted: false, label: "Patzer" });
  });
  test("eval bar keeps the short text and gets a spoken label naming the mating side", async () => {
    const { evalLabel, evalText } = await import("../src/core/analysisNav");
    expect(evalText({ mate: 3 })).toBe("M3");
    expect(evalLabel({ mate: 3 })).toBe("Weiß setzt in 3 Zügen matt");
    expect(evalLabel({ mate: -1 })).toBe("Schwarz setzt im nächsten Zug matt");
    expect(evalLabel({ mate: 0 })).toBe("Matt");
    expect(evalLabel({ cp: 120 })).toBe("Bewertung +1,2");
  });
  test("retry accepts every non-error verdict, including great", () => {
    expect(judgeRetry(0.08, false).accepted).toBe(false);
    expect(judgeRetry(0.03, false).accepted).toBe(true);
  });
});

test("graph click jumps to move", () => {
  const onSelect = vi.fn();
  const moves = Array.from({ length: 10 }, (_, i) => ({ ...mv(i + 1, i === 4 ? "blunder" : "good"), whiteWin: i / 10 }));
  render(<EvalGraph moves={moves} startWhiteWin={0.5} current={0} onSelect={onSelect} />);
  const svg = screen.getByRole("img", { name: /Bewertungsverlauf/ });
  svg.getBoundingClientRect = () => ({ left: 0, width: 100, top: 0, height: 60, right: 100, bottom: 60, x: 0, y: 0, toJSON() {} });
  fireEvent.click(svg, { clientX: 52, clientY: 10 });
  expect(onSelect).toHaveBeenCalledWith(5);
});

test("timers and engine jobs cleared on leave", async () => {
  const cancel = vi.fn();
  const analyse = vi.fn(() => new Promise<never>(() => {}));
  const game = { url: "https://www.chess.com/game/live/9", pgn: "1. e4 e5 *", myColor: "white", opponent: "x", result: "win", timeClass: "blitz", endTime: 1, date: "2026-12-01T10:00:00Z" } as GameSummary;
  const { unmount } = render(<GameView game={game} deps={{ analyse, cancel, loadReview: async () => undefined, saveReview: async () => {}, book: async () => ({ book: new Set(), names: new Map() }), saveCard: async () => {} }} onBack={() => {}} />);
  expect(await screen.findByText(/Analysiere/)).toBeTruthy();
  await waitFor(() => expect(analyse).toHaveBeenCalled());
  unmount();
  await waitFor(() => expect(cancel).toHaveBeenCalled());
});
