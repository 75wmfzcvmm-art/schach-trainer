/** Karten aus eigenen Fehlern (Design §9.3). */
import { Chess } from "chess.js";
import { applyUci, epdOf, mistakeId } from "./ids";
import type { Card, MistakeOccurrence, Side } from "./types";
import type { EngineLine } from "./uci";

export interface Played { uci: string; san: string; gameUrl: string }
export type MultiAnalyse = (fen: string) => Promise<EngineLine[]>;

const UNIQUE_CP = 100;
const MAX_OWN = 3;

export function toCp(l: EngineLine): number {
  if (l.mate !== undefined) return l.mate > 0 ? 10000 - l.mate : -10000 - l.mate;
  return l.cp ?? 0;
}

/** Letzter benannter Eröffnungsname entlang der Züge. */
export function variationOf(history: string[], names: Map<string, string>): string {
  const g = new Chess();
  let last = "";
  for (const m of history) {
    applyUci(g, m);
    last = names.get(epdOf(g.fen())) ?? last;
  }
  return last;
}

/** Bestzug, verlängert entlang der Hauptvariante, solange der eigene Bestzug eindeutig ist (≥ 100 cp), höchstens 3 eigene Züge. */
export async function mistakeCard(input: { history: string[]; fen: string; side: Side; played: Played[] }, analyse: MultiAnalyse, names: Map<string, string>): Promise<Card> {
  const game = new Chess(input.fen);
  const solution: string[] = [];
  let own = 0;
  while (own < MAX_OWN) {
    const lines = await analyse(game.fen());
    if (!lines.length) break;
    const [best, second] = lines;
    if (own > 0 && second && toCp(best) - toCp(second) < UNIQUE_CP) break;
    applyUci(game, best.moves[0]);
    solution.push(best.moves[0]);
    own++;
    if (own >= MAX_OWN || game.isGameOver()) break;
    const reply = best.moves[1] ?? (await analyse(game.fen()))[0]?.moves[0];
    if (!reply) break;
    applyUci(game, reply);
    solution.push(reply);
  }
  if (solution.length % 2 === 0) solution.pop();
  const variation = variationOf(input.history, names);
  const occurrences: MistakeOccurrence[] = input.played.map(p => ({ gameUrl: p.gameUrl, played: p.uci, san: p.san }));
  return {
    id: await mistakeId(epdOf(input.fen)), type: "my_mistake", entry: "",
    openingName: variation.split(":")[0] || "Eigene Partie", variation: variation || "Eigene Partie",
    fen: input.fen, side: input.side, history: input.history, setupMove: null, solution, playable: [],
    baseId: null, works: true, source: "chesscom", gameUrl: input.played[0]?.gameUrl ?? null, mistake: { occurrences },
  };
}

/** Gleiche Stellung erneut gefunden: Vorkommen je Partie einmal, Lernstand bleibt (gleiche ID). */
export function mergeMistake(existing: Card, incoming: Card): Card {
  const seen = new Set<string>();
  const occurrences = [...(existing.mistake?.occurrences ?? []), ...(incoming.mistake?.occurrences ?? [])]
    .filter(o => (seen.has(o.gameUrl) ? false : (seen.add(o.gameUrl), true)));
  return { ...existing, ...incoming, mistake: { occurrences } };
}
