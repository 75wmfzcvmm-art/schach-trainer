import { expect, test, vi } from "vitest";
import type { AnalyseOptions } from "../src/core/engine";
import { EngineQueue } from "../src/core/engine";
import { makeWatchLines, topLinesFrom, type TopLines } from "../src/core/topLines";
import { LineWatcher, type EngineLine } from "../src/core/uci";
import { backFree, playFree } from "../src/ui/screens/train/helpers";
import { changeOf } from "../src/ui/screens/train/useTopLines";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
const MATE = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";

test("lines show white's view and German short notation", () => {
  const t = topLinesFrom([{ moves: ["g8f6", "b1c3"], cp: 30 }, { moves: ["e7e5"], cp: -20 }], E4, 12);
  expect(t.lines.map(l => [l.text, l.first, l.rest])).toEqual([["-0,3", "1… Sf6", "2. Sc3"], ["+0,2", "1… e5", ""]]);
  expect(t.lines[0].whiteWin).toBeLessThan(0.5);
});

test("only complete depths count, so no move appears twice", () => {
  const w = new LineWatcher();
  const info = (d: number, n: number, mv: string) => `info depth ${d} multipv ${n} score cp 10 pv ${mv}`;
  expect(w.add(info(9, 1, "e2e4"))).toBeNull();
  expect(w.add(info(9, 2, "d2d4"))).toBeNull();
  const update = w.add(info(10, 1, "d2d4"));
  expect(update).toMatchObject({ depth: 9, lines: [{ moves: ["e2e4"] }, { moves: ["d2d4"] }] });
  expect(w.latest()!.depth).toBe(9);
});

test("reports better and better lines, remembers the result and stays silent after stop", async () => {
  let opts!: AnalyseOptions, finish!: (l: EngineLine[]) => void;
  const analyse = vi.fn((_: string, o: AnalyseOptions) => { opts = o; return new Promise<EngineLine[]>(r => { finish = r; }); });
  const watch = makeWatchLines(analyse), seen: TopLines[] = [];
  watch(START, t => seen.push(t));
  opts.onUpdate!([{ moves: ["a2a3"], cp: 0 }], 3);
  expect(seen).toHaveLength(0);   // flache Tiefe flackert nur
  opts.onUpdate!([{ moves: ["e2e4"], cp: 30 }], 12);
  finish([]); await Promise.resolve(); await Promise.resolve();
  expect(seen.at(-1)).toMatchObject({ depth: 12, lines: [{ first: "1. e4" }] });
  const again = vi.fn();
  watch(START, again);
  expect(again).toHaveBeenCalledOnce();
  expect(analyse).toHaveBeenCalledOnce();
  const late = vi.fn(), stop = watch(E4, late);
  stop();
  expect(opts.signal!.aborted).toBe(true);
  opts.onUpdate!([{ moves: ["e7e5"], cp: 0 }], 12);
  expect(late).not.toHaveBeenCalled();
});

test("a finished game has no lines and needs no engine", () => {
  const analyse = vi.fn(), seen = vi.fn();
  makeWatchLines(analyse)(MATE, seen);
  expect(seen).toHaveBeenCalledWith(expect.objectContaining({ end: "Matt", lines: [] }));
  expect(analyse).not.toHaveBeenCalled();
});

test("moving on stops the running search at once", async () => {
  const sent: string[] = [];
  const worker: { onmessage: ((e: MessageEvent) => void) | null; postMessage(c: string): void; terminate(): void } = {
    onmessage: null, terminate() {},
    postMessage(c) {
      sent.push(c);
      const say = (data: string) => setTimeout(() => worker.onmessage?.({ data } as MessageEvent), 0);
      if (c === "uci") say("uciok"); else if (c === "isready") say("readyok"); else if (c === "stop") say("bestmove e2e4");
    },
  };
  const q = new EngineQueue(() => worker as unknown as Worker), abort = new AbortController();
  const running = q.analyse(START, { signal: abort.signal });
  await vi.waitFor(() => expect(sent.some(c => c.startsWith("go"))).toBe(true));
  abort.abort();
  await expect(running).resolves.toEqual([]);
  expect(sent.at(-1)).toBe("stop");
  await expect(q.analyse(START, { signal: abort.signal })).rejects.toThrow("abgebrochen");
});

test("free moves can be taken back one by one and show how the evaluation changed", () => {
  const one = playFree(START, "e2", "e4", null)!.free, two = playFree(one.fen, "e7", "e5", one)!.free;
  expect(two.steps).toHaveLength(2);
  expect(backFree(two)).toEqual(one);
  expect(backFree(one)).toBeNull();
  expect(playFree(START, "e2", "e5", null)).toBeNull();
  const before = topLinesFrom([{ moves: ["e2e4"], cp: 30 }], START, 12), now = topLinesFrom([{ moves: ["e7e5"], cp: -10 }], one.fen, 12);
  expect(changeOf(one, now, f => (f === START ? before : undefined))).toEqual({ move: "1. e4", before: "+0,3", after: "+0,1" });
  expect(changeOf(one, before, () => undefined, "+0,2")).toEqual({ move: "1. e4", before: "+0,2", after: undefined });
  expect(changeOf(null, now, () => undefined)).toBeNull();
});
