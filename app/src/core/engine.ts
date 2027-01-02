/** Stockfish (lite, ein Thread) als Web Worker; Aufträge strikt nacheinander, Neustart nach Zeitüberschreitung. */
import { ENGINE } from "./config";
import { LineWatcher, parseMulti, type EngineLine } from "./uci";

export const ENGINE_VERSION = "stockfish-19-lite-single";
const defaultWorker = () => new Worker(`${import.meta.env.BASE_URL}engine/${ENGINE_VERSION}.js`);

export interface AnalyseOptions {
  depth?: number; multipv?: number; movetimeMs?: number;
  /** Zwischenstand nach jeder fertigen Tiefe. */
  onUpdate?: (lines: EngineLine[], depth: number) => void;
  /** Abbruch: Ein wartender Auftrag entfällt, ein laufender hört sofort auf zu rechnen. */
  signal?: AbortSignal;
}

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

  private send(cmd: string, until: string, onLine?: (line: string) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      const w = this.worker!;
      const timer = setTimeout(() => {
        this.reset();
        reject(new Error("Stockfish antwortet nicht."));
      }, this.timeoutMs);
      w.onmessage = (e: MessageEvent) => {
        const line = String(e.data);
        onLine?.(line);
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
      if (gen !== this.generation || opts.signal?.aborted) throw new Error("abgebrochen");
      await this.boot();
      const { depth = ENGINE.depth, multipv = ENGINE.multipv, movetimeMs = ENGINE.movetimeMs } = opts;
      this.worker!.postMessage(`setoption name MultiPV value ${multipv}`);
      this.worker!.postMessage(`position fen ${fen}`);
      const lines: string[] = [];
      const watcher = opts.onUpdate && new LineWatcher();
      const worker = this.worker!;
      const stop = () => { if (this.worker === worker) worker.postMessage("stop"); };
      opts.signal?.addEventListener("abort", stop);
      try {
        await this.send(`go depth ${depth} movetime ${movetimeMs}`, "bestmove", line => {
          lines.push(line);
          const update = watcher?.add(line);
          if (update && !opts.signal?.aborted) opts.onUpdate!(update.lines, update.depth);
        });
      } finally {
        opts.signal?.removeEventListener("abort", stop);
      }
      const last = watcher?.latest();
      if (last && !opts.signal?.aborted) opts.onUpdate!(last.lines, last.depth);
      return last ? last.lines : parseMulti(lines);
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
