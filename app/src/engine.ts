import { parseInfo, parseMulti, type Analyzer, type EngineLine, type EngineResult } from "./analysis";

const defaultWorker = () => new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`);

/**
 * Stockfish (Lite, ein Thread) als Web Worker.
 * Aufträge laufen strikt nacheinander; nach einer Zeitüberschreitung wird der Worker neu gestartet,
 * damit eine verspätete Antwort nie dem nächsten Auftrag zugeordnet wird.
 */
export class BrowserEngine implements Analyzer {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private makeWorker: () => Worker = defaultWorker, private timeoutMs = 20000) {}

  private start(): Promise<void> {
    if (this.ready) return this.ready;
    this.worker = this.makeWorker();
    this.ready = this.waitFor("uciok", "uci").then(() => this.waitFor("readyok", "isready"));
    return this.ready;
  }

  private reset(): void {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
  }

  private waitFor(token: string, send: string, collect?: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      const w = this.worker!;
      const timer = setTimeout(() => {
        this.reset();
        reject(new Error("Stockfish antwortet nicht"));
      }, this.timeoutMs);
      w.onmessage = (e: MessageEvent) => {
        const line = String(e.data);
        collect?.push(line);
        if (line.startsWith(token)) { clearTimeout(timer); resolve(); }
      };
      w.postMessage(send);
    });
  }

  /** Reiht einen Auftrag hinter alle laufenden ein. */
  private serial<T>(job: () => Promise<T>): Promise<T> {
    const run = this.queue.then(job, job);
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async search(fen: string, depth: number, multipv: number): Promise<string[]> {
    await this.start();
    const w = this.worker!;
    w.postMessage(`setoption name MultiPV value ${multipv}`);
    w.postMessage(`position fen ${fen}`);
    const lines: string[] = [];
    await this.waitFor("bestmove", `go depth ${depth} movetime 2000`, lines);
    return lines;
  }

  analyse(fen: string, depth = 12): Promise<EngineResult> {
    return this.serial(async () => parseInfo(await this.search(fen, depth, 1)));
  }

  analyseMulti(fen: string, depth: number, n: number): Promise<EngineLine[]> {
    return this.serial(async () => parseMulti(await this.search(fen, depth, n)));
  }
}

export const engine = new BrowserEngine();
