/** Stockfish (lite, ein Thread) als Web Worker; Aufträge strikt nacheinander, Neustart nach Zeitüberschreitung. */
import { ENGINE } from "./config";
import { parseMulti, type EngineLine } from "./uci";

export const ENGINE_VERSION = "stockfish-19-lite-single";
const defaultWorker = () => new Worker(`${import.meta.env.BASE_URL}engine/${ENGINE_VERSION}.js`);

export interface AnalyseOptions { depth?: number; multipv?: number; movetimeMs?: number }

export class EngineQueue {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private generation = 0;

  constructor(private makeWorker: () => Worker = defaultWorker, private timeoutMs: number = ENGINE.timeoutMs) {}

  private reset(): void {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
  }

  private send(cmd: string, until: string, collect?: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      const w = this.worker!;
      const timer = setTimeout(() => {
        this.reset();
        reject(new Error("Stockfish antwortet nicht."));
      }, this.timeoutMs);
      w.onmessage = (e: MessageEvent) => {
        const line = String(e.data);
        collect?.push(line);
        if (line.startsWith(until)) { clearTimeout(timer); resolve(); }
      };
      w.postMessage(cmd);
    });
  }

  private boot(): Promise<void> {
    if (!this.ready) {
      this.worker = this.makeWorker();
      this.ready = this.send("uci", "uciok").then(() => this.send("isready", "readyok"));
    }
    return this.ready;
  }

  analyse(fen: string, opts: AnalyseOptions = {}): Promise<EngineLine[]> {
    const gen = this.generation;
    const job = async () => {
      if (gen !== this.generation) throw new Error("abgebrochen");
      await this.boot();
      const { depth = ENGINE.depth, multipv = ENGINE.multipv, movetimeMs = ENGINE.movetimeMs } = opts;
      this.worker!.postMessage(`setoption name MultiPV value ${multipv}`);
      this.worker!.postMessage(`position fen ${fen}`);
      const lines: string[] = [];
      await this.send(`go depth ${depth} movetime ${movetimeMs}`, "bestmove", lines);
      return parseMulti(lines);
    };
    const run = this.queue.then(job, job);
    this.queue = run.catch(() => undefined);
    return run;
  }

  /** Alle wartenden Aufträge verwerfen (z. B. beim Verlassen der Analyse). */
  cancelAll(): void {
    this.generation++;
    this.reset();
  }
}

export const engine = new EngineQueue();
