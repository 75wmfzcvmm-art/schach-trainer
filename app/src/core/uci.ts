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
