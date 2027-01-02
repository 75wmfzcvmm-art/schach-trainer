/** UCI-Ausgabe von Stockfish lesen. Bewertungen aus Sicht der Seite am Zug. */
export interface Info { depth: number; multipv: number; cp?: number; mate?: number; pv: string[] }
export interface EngineLine { moves: string[]; cp?: number; mate?: number }

export function parseInfo(line: string): Info | null {
  if (!line.startsWith("info ") || !line.includes(" pv ") || / (lower|upper)bound/.test(line)) return null;
  const tok = line.split(/\s+/);
  const num = (k: string) => { const i = tok.indexOf(k); return i >= 0 ? Number(tok[i + 1]) : undefined; };
  const depth = num("depth");
  const s = tok.indexOf("score");
  if (depth === undefined || s < 0) return null;
  const info: Info = { depth, multipv: num("multipv") ?? 1, pv: tok.slice(tok.indexOf("pv") + 1) };
  if (tok[s + 1] === "cp") info.cp = Number(tok[s + 2]);
  else if (tok[s + 1] === "mate") info.mate = Number(tok[s + 2]);
  return info;
}

export function parseMulti(lines: string[]): EngineLine[] {
  const best = new Map<number, Info>();
  for (const l of lines) {
    const info = parseInfo(l);
    if (info && (!best.has(info.multipv) || info.depth >= best.get(info.multipv)!.depth)) best.set(info.multipv, info);
  }
  return [...best.entries()].sort((a, b) => a[0] - b[0]).map(([, i]) => {
    const out: EngineLine = { moves: i.pv };
    if (i.cp !== undefined) out.cp = i.cp;
    if (i.mate !== undefined) out.mate = i.mate;
    return out;
  });
}

/** Mehrere Linien beim Rechnen mitlesen: nur Tiefen, in denen alle Linien da sind, sonst stünde ein Zug doppelt. */
export class LineWatcher {
  private byDepth = new Map<number, Map<number, string>>();
  private count = 1;

  /** Nimmt eine Zeile auf; liefert die zuletzt fertige Tiefe, sobald die nächste beginnt. */
  add(raw: string): { depth: number; lines: EngineLine[] } | null {
    const info = parseInfo(raw);
    if (!info) return null;
    const fresh = !this.byDepth.has(info.depth);
    const at = this.byDepth.get(info.depth) ?? new Map<number, string>();
    at.set(info.multipv, raw);
    this.byDepth.set(info.depth, at);
    this.count = Math.max(this.count, info.multipv);
    return fresh ? this.latest(info.depth) : null;
  }

  /** Tiefste fertige Stufe unter `below` (die laufende ist noch unvollständig). */
  latest(below = Infinity): { depth: number; lines: EngineLine[] } | null {
    const full = [...this.byDepth].filter(([d, at]) => d < below && at.size === this.count).map(([d]) => d);
    if (!full.length) return null;
    const depth = Math.max(...full);
    return { depth, lines: parseMulti([...this.byDepth.get(depth)!.values()]) };
  }
}
