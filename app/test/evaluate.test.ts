import { expect, test, vi } from "vitest";
import { evaluationFrom, makeEvaluator } from "../src/core/evaluate";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const AFTER_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";

test("white to move: evaluation stays from white's view", () => {
  const e = evaluationFrom([{ moves: ["e2e4"], cp: 50 }], START);
  expect(e.text).toBe("+0,5");
  expect(e.whiteWin).toBeGreaterThan(0.5);
});

test("black to move: the engine's view is turned to white's view", () => {
  const e = evaluationFrom([{ moves: ["e7e5"], cp: 50 }], AFTER_E4);
  expect(e.text).toBe("-0,5");
  expect(e.whiteWin).toBeLessThan(0.5);
  expect(evaluationFrom([{ moves: ["d8h4"], mate: 2 }], AFTER_E4)).toEqual({ whiteWin: 0, text: "-M2", label: "Schwarz setzt in 2 Zügen matt" });
});

test("checkmate and stalemate need no engine lines", () => {
  expect(evaluationFrom([], "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3")).toEqual({ whiteWin: 0, text: "#", label: "Matt" });
  expect(evaluationFrom([], "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1")).toMatchObject({ whiteWin: 0.5, text: "0,0" });
});

test("the same position is analysed only once; failures are not remembered", async () => {
  const analyse = vi.fn(async () => [{ moves: ["e2e4"], cp: 20 }]);
  const evaluate = makeEvaluator(analyse);
  await evaluate(START);
  await evaluate(START);
  expect(analyse).toHaveBeenCalledTimes(1);
  const flaky = vi.fn().mockRejectedValueOnce(new Error("weg")).mockResolvedValue([{ moves: ["e2e4"], cp: 20 }]);
  const ev2 = makeEvaluator(flaky);
  await expect(ev2(START)).rejects.toThrow();
  expect((await ev2(START)).text).toBe("+0,2");
});

test("quick moves: only the newest position is rated, older waiting ones are skipped", async () => {
  const resolvers: (() => void)[] = [];
  const analyse = vi.fn((_fen: string) => new Promise<{ moves: string[]; cp: number }[]>(r => resolvers.push(() => r([{ moves: ["e2e4"], cp: 10 }]))));
  const evaluate = makeEvaluator(analyse as never);
  const p1 = evaluate(START);
  const p2 = evaluate(AFTER_E4);
  const p3 = evaluate("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2");
  await Promise.resolve();
  expect(analyse).toHaveBeenCalledTimes(1);            // nur die erste läuft schon
  resolvers[0]();
  await p1;
  await expect(p2).rejects.toThrow();                   // übersprungen
  await vi.waitFor(() => expect(analyse).toHaveBeenCalledTimes(2));
  resolvers[1]();
  await expect(p3).resolves.toBeTruthy();
});
