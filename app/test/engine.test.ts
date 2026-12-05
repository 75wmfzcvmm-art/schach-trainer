import { describe, expect, it } from "vitest";
import { BrowserEngine } from "../src/engine";

/** Worker-Attrappe: antwortet je Stellung mit Bestzug = Stellungs-Marke; "slow" antwortet nie. */
class FakeWorker {
  onmessage: ((e: MessageEvent) => void) | null = null;
  terminated = false;
  private fen = "";
  constructor(private log: string[]) {}
  postMessage(cmd: string) {
    this.log.push(cmd);
    const say = (s: string) => setTimeout(() => !this.terminated && this.onmessage?.({ data: s } as MessageEvent), 2);
    if (cmd === "uci") say("uciok");
    else if (cmd === "isready") say("readyok");
    else if (cmd.startsWith("position fen ")) this.fen = cmd.slice(13);
    else if (cmd.startsWith("go")) {
      const tag = this.fen.split(" ")[0];
      if (tag === "slow") return;
      setTimeout(() => {
        if (this.terminated) return;
        this.onmessage?.({ data: `info depth 12 score cp 10 pv ${tag}` } as MessageEvent);
        this.onmessage?.({ data: `bestmove ${tag}` } as MessageEvent);
      }, 5);
    }
  }
  terminate() { this.terminated = true; }
}

function make(timeoutMs = 1000) {
  const log: string[] = [];
  const workers: FakeWorker[] = [];
  const eng = new BrowserEngine(() => { const w = new FakeWorker(log); workers.push(w); return w as unknown as Worker; }, timeoutMs);
  return { eng, log, workers };
}

describe("BrowserEngine", () => {
  it("runs overlapping requests one after another, each with its own result", async () => {
    const { eng } = make();
    const [a, b, c] = await Promise.all([
      eng.analyse("a1a2 w - - 0 1"), eng.analyseMulti("b1b2 w - - 0 1", 12, 2), eng.analyse("c1c2 w - - 0 1"),
    ]);
    expect(a.best).toBe("a1a2");
    expect(b[0].move).toBe("b1b2");
    expect(c.best).toBe("c1c2");
  });

  it("recovers after a timeout with a fresh worker", async () => {
    const { eng, workers } = make(40);
    await expect(eng.analyse("slow w - - 0 1")).rejects.toThrow("Stockfish antwortet nicht");
    expect(workers[0].terminated).toBe(true);
    const r = await eng.analyse("d1d2 w - - 0 1");
    expect(r.best).toBe("d1d2");
    expect(workers).toHaveLength(2);
  });

  it("limits each search to 2 seconds", async () => {
    const { eng, log } = make();
    await eng.analyse("e1e2 w - - 0 1");
    expect(log).toContain("go depth 12 movetime 2000");
  });
});
