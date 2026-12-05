import { parseInfo, parseMulti, type Analyzer, type EngineLine, type EngineResult } from "./analysis";

/** Stockfish (Lite, ein Thread) als Web Worker; eine Analyse zur Zeit. */
export class BrowserEngine implements Analyzer {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;

  private start(): Promise<void> {
    if (this.ready) return this.ready;
    this.worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`);
    this.ready = this.waitFor("uciok", "uci").then(() => this.waitFor("readyok", "isready"));
    return this.ready;
  }

  private waitFor(token: string, send: string, collect?: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      const w = this.worker!;
      const timer = setTimeout(() => reject(new Error("Stockfish antwortet nicht")), 20000);
      w.onmessage = (e: MessageEvent) => {
        const line = String(e.data);
        collect?.push(line);
        if (line.startsWith(token)) { clearTimeout(timer); resolve(); }
      };
      w.postMessage(send);
    });
  }

  async analyse(fen: string, depth = 12): Promise<EngineResult> {
    await this.start();
    this.worker!.postMessage(`position fen ${fen}`);
    const lines: string[] = [];
    await this.waitFor("bestmove", `go depth ${depth}`, lines);
    return parseInfo(lines);
  }

  async analyseMulti(fen: string, depth: number, n: number): Promise<EngineLine[]> {
    await this.start();
    this.worker!.postMessage(`setoption name MultiPV value ${n}`);
    this.worker!.postMessage(`position fen ${fen}`);
    const lines: string[] = [];
    try {
      await this.waitFor("bestmove", `go depth ${depth}`, lines);
    } finally {
      this.worker!.postMessage("setoption name MultiPV value 1");
    }
    return parseMulti(lines);
  }
}

export const engine = new BrowserEngine();
