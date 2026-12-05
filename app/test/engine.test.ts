import { expect, test } from "vitest";
import { EngineQueue } from "../src/core/engine";

class FakeWorker {
  onmessage: ((e: MessageEvent) => void) | null = null;
  terminated = false;
  static active = 0;
  static maxActive = 0;
  constructor(private silent = false) {}
  postMessage(cmd: string) {
    const say = (data: string) => setTimeout(() => this.onmessage?.({ data } as MessageEvent), 1);
    if (cmd === "uci") say("uciok");
    else if (cmd === "isready") say("readyok");
    else if (cmd.startsWith("go") && !this.silent) {
      FakeWorker.active++;
      FakeWorker.maxActive = Math.max(FakeWorker.maxActive, FakeWorker.active);
      setTimeout(() => {
        FakeWorker.active--;
        this.onmessage?.({ data: "info depth 12 seldepth 14 multipv 1 score cp 31 nodes 1 pv e2e4 e7e5" } as MessageEvent);
        this.onmessage?.({ data: "info depth 12 seldepth 14 multipv 2 score mate -2 nodes 1 pv d2d4" } as MessageEvent);
        this.onmessage?.({ data: "bestmove e2e4" } as MessageEvent);
      }, 5);
    }
  }
  terminate() { this.terminated = true; }
}

test("jobs run strictly one after another", async () => {
  const q = new EngineQueue(() => new FakeWorker() as unknown as Worker);
  const results = await Promise.all([q.analyse("fen1"), q.analyse("fen2"), q.analyse("fen3")]);
  expect(FakeWorker.maxActive).toBe(1);
  expect(results[2][0]).toEqual({ moves: ["e2e4", "e7e5"], cp: 31 });
  expect(results[2][1]).toEqual({ moves: ["d2d4"], mate: -2 });
});

test("timeout restarts worker and rejects job", async () => {
  const workers: FakeWorker[] = [];
  let first = true;
  const q = new EngineQueue(() => { const w = new FakeWorker(first); first = false; workers.push(w); return w as unknown as Worker; }, 50);
  await expect(q.analyse("fen")).rejects.toThrow(/Stockfish/);
  expect(workers[0].terminated).toBe(true);
  const r = await q.analyse("fen");
  expect(r[0].cp).toBe(31);
  expect(workers).toHaveLength(2);
});

test("limits each search to 2 seconds", async () => {
  const sent: string[] = [];
  class Spy extends FakeWorker { postMessage(cmd: string) { sent.push(cmd); super.postMessage(cmd); } }
  const q = new EngineQueue(() => new Spy() as unknown as Worker);
  await q.analyse("fen");
  expect(sent.find(c => c.startsWith("go"))).toBe("go depth 12 movetime 2000");
});
