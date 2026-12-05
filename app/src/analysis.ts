import { Chess, type Square } from "chess.js";

export interface EngineResult { best: string; cp: number | null; mate: number | null; pv: string[] }

/** Liest Stockfish-Ausgabe (UCI): tiefste info-Zeile + bestmove. */
export function parseInfo(lines: string[]): EngineResult {
  let cp: number | null = null, mate: number | null = null, pv: string[] = [], best = "";
  let depth = -1;
  for (const l of lines) {
    if (l.startsWith("bestmove")) best = l.split(" ")[1];
    if (!l.startsWith("info") || !l.includes(" pv ")) continue;
    const d = Number(/ depth (\d+)/.exec(l)?.[1] ?? -1);
    if (d < depth) continue;
    depth = d;
    const c = / score cp (-?\d+)/.exec(l), m = / score mate (-?\d+)/.exec(l);
    cp = c ? Number(c[1]) : null;
    mate = m ? Number(m[1]) : null;
    pv = l.split(" pv ")[1].trim().split(/\s+/);
  }
  return { best: best || pv[0] || "", cp, mate, pv };
}

export interface EngineLine { move: string; cp: number | null; mate: number | null; pv: string[] }

/** Mehrere Varianten (MultiPV): je Index die tiefste Zeile, nach Index sortiert. */
export function parseMulti(lines: string[]): EngineLine[] {
  const best = new Map<number, { depth: number; line: EngineLine }>();
  for (const l of lines) {
    if (!l.startsWith("info") || !l.includes(" pv ")) continue;
    const k = Number(/ multipv (\d+)/.exec(l)?.[1] ?? 1);
    const d = Number(/ depth (\d+)/.exec(l)?.[1] ?? -1);
    if ((best.get(k)?.depth ?? -2) > d) continue;
    const c = / score cp (-?\d+)/.exec(l), m = / score mate (-?\d+)/.exec(l);
    const pv = l.split(" pv ")[1].trim().split(/\s+/);
    best.set(k, { depth: d, line: { move: pv[0], cp: c ? Number(c[1]) : null, mate: m ? Number(m[1]) : null, pv } });
  }
  return [...best.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v.line);
}

export interface Analyzer {
  analyse(fen: string, depth?: number): Promise<EngineResult>;
  analyseMulti(fen: string, depth: number, n: number): Promise<EngineLine[]>;
}

const GERMAN: Record<string, string> = { N: "S", B: "L", R: "T", Q: "D", K: "K" };
const NAME: Record<string, string> = { p: "den Bauern", n: "den Springer", b: "den Läufer", r: "den Turm", q: "die Dame" };
export const de = (san: string) => san.replace(/^[NBRQK]/, c => GERMAN[c]).replace(/=([NBRQ])/, (_, c) => "=" + GERMAN[c]);

function san(board: Chess, uci: string): string {
  return board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
}

/** `fen`: Stellung nach deinem Fehlzug (Gegner am Zug); r: Stockfish-Ergebnis aus Sicht des Gegners. */
export function describeThreat(fen: string, r: EngineResult): { arrow: [string, string]; text: string } {
  const b = new Chess(fen);
  const target = b.get(r.best.slice(2, 4) as Square);
  const move = de(san(b, r.best));
  const arrow: [string, string] = [r.best.slice(0, 2), r.best.slice(2, 4)];
  if (!target && r.mate === null && r.cp !== null && r.cp <= -50) {
    const you = (-r.cp / 100).toFixed(1).replace(".", ",");
    return { arrow, text: `Keine direkte Gefahr (Gegner spielt etwa ${move}, Stellung für dich: +${you}) – aber du lässt den stärkeren Zug liegen.` };
  }
  let text = `Der Gegner antwortet ${move}`;
  if (target) text += ` und schlägt ${NAME[target.type] ?? "eine Figur"} auf ${r.best.slice(2, 4)}`;
  if (r.mate !== null && r.mate > 0) text += ` – Matt in ${r.mate}.`;
  else if (r.cp !== null) {
    const you = -r.cp / 100;
    text += `. Stellung danach für dich: ${you < 0 ? "−" : "+"}${Math.abs(you).toFixed(1).replace(".", ",")}.`;
  } else text += ".";
  return { arrow: [r.best.slice(0, 2), r.best.slice(2, 4)], text };
}

export function formatHistory(moves: string[], startFen?: string): string {
  if (!moves.length) return "Grundstellung";
  const b = new Chess(startFen);
  const out: string[] = [];
  moves.forEach((m, i) => {
    const n = b.moveNumber();
    const white = b.turn() === "w";
    const s = de(san(b, m));
    out.push(white ? `${n}.${s}` : i === 0 ? `${n}…${s}` : s);
  });
  return out.join(" ");
}

export function progressLabel(done: number, total: number): { text: string; percent: number } {
  return { text: `${done} / ${total}`, percent: total ? Math.round((done / total) * 100) : 0 };
}

/** Karten aus dem Generator vor v0.2 haben kein `history`-Feld (keine Zugfolge, kein Variantenname). */
export function isLegacyCard(card: { history?: unknown }): boolean {
  return !("history" in card);
}

/** Hinweis für Fehler-Karten: was in deinen Partien hier gespielt wurde. */
export function mistakeNote(card: { mistake?: { played: { uci?: string; san: string; count: number }[]; games: string[] } }): string {
  if (!card.mistake) return "";
  const parts = [...card.mistake.played].sort((a, b) => b.count - a.count).map(p => `${p.count}× ${p.san}`);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} und ${parts.at(-1)}` : parts[0];
  const n = card.mistake.games.length;
  return `Du hast hier ${list} gespielt (${n} ${n === 1 ? "Partie" : "Partien"}).`;
}

/** Pause zwischen den Zügen beim Vorspielen ab Grundstellung: kurz = gut lesbar, lang = schneller (≈ 6 s gesamt). */
export function introDelay(moves: number): number {
  return Math.max(120, Math.min(350, Math.round(6000 / Math.max(1, moves))));
}
