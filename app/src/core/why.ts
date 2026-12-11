/** „Warum jetzt?“ – erklärt den Lösungszug aus Engine-Fakten: was drohte vorher, was droht jetzt, gibt es nur diesen Zug? */
import { Chess, type Square } from "chess.js";
import { formatMoves, sanOf } from "./notation";
import { VICTIM } from "./threat";
import type { EngineLine } from "./uci";

export interface WhyInput {
  /** Stellung vor dem eigenen Zug (wir sind am Zug). */
  fen: string;
  /** Der Lösungszug (UCI). */
  move: string;
  /** Analyse von nullMove(fen): was hätte der Gegner jetzt gespielt? */
  before: EngineLine[];
  /** Analyse von nullMove(Stellung nach dem Zug): was droht unser Zug? */
  after: EngineLine[];
  /** Analyse von fen mit mindestens zwei Varianten. */
  alternatives: EngineLine[];
}

/** Ab diesem Gewinn (Hundertstel Bauern) gilt eine Drohung als echt. */
const THREAT_BEFORE_CP = 100;
const THREAT_AFTER_CP = 150;
/** So viel schlechter muss der zweitbeste Zug sein, damit es „nur dieser Zug“ heißt. */
const ONLY_MOVE_GAP_CP = 150;
const MATE_SCORE = 10000;
/** Wie weit wir der Engine-Linie folgen und ab welchem Gewinn (Bauern) sie genannt wird. */
const LINE_PLIES = 6;
const LINE_MIN_GAIN = 2;
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Material der Seite `color` minus Material des Gegners. */
function material(game: Chess, color: "w" | "b"): number {
  let sum = 0;
  for (const row of game.board()) for (const piece of row) if (piece) sum += (piece.color === color ? 1 : -1) * VALUE[piece.type];
  return sum;
}

/** Dieselbe Stellung, aber die andere Seite ist am Zug; null, wenn die Seite am Zug im Schach steht. */
export function nullMove(fen: string): string | null {
  if (new Chess(fen).inCheck()) return null;
  const [board, turn, castling, , half, full] = fen.split(" ");
  return [board, turn === "w" ? "b" : "w", castling, "-", half, full].join(" ");
}

const score = (l: EngineLine): number =>
  l.mate !== undefined ? (l.mate > 0 ? MATE_SCORE - l.mate : -MATE_SCORE - l.mate) : l.cp ?? 0;

function victimOn(fen: string, uci: string): string | null {
  const game = new Chess(fen);
  const target = game.get(uci.slice(2, 4) as Square);
  if (target) return VICTIM[target.type];
  const moved = game.get(uci.slice(0, 2) as Square);
  const enPassant = moved?.type === "p" && uci[0] !== uci[2];
  return enPassant ? VICTIM.p : null;
}

function threatBefore(fen: string, lines: EngineLine[]): string | null {
  const best = lines[0];
  const reply = best?.moves[0];
  const nullFen = nullMove(fen);
  if (!reply || !nullFen) return null;
  const san = sanOf(nullFen, reply);
  if (best.mate !== undefined && best.mate > 0) return `Vorher drohte der Gegner Matt mit ${san}.`;
  const victim = victimOn(nullFen, reply);
  if (victim && (best.cp ?? 0) >= THREAT_BEFORE_CP) return `Vorher drohte der Gegner ${san} und hätte ${victim} gewonnen.`;
  return null;
}

function threatAfter(fenAfter: string, lines: EngineLine[]): string | null {
  const best = lines[0];
  const next = best?.moves[0];
  const nullFen = nullMove(fenAfter);
  if (!next || !nullFen) return null;
  const san = sanOf(nullFen, next);
  if (best.mate !== undefined && best.mate > 0) return `Jetzt droht Matt mit ${san}.`;
  const victim = victimOn(nullFen, next);
  if (victim && (best.cp ?? 0) >= THREAT_AFTER_CP) return `Jetzt droht ${san} – das gewinnt ${victim}.`;
  return null;
}

function onlyMove(fen: string, move: string, lines: EngineLine[]): string | null {
  const [first, second] = lines;
  if (!first || !second || first.moves[0] !== move || !second.moves[0]) return null;
  const gap = score(first) - score(second);
  if (gap < ONLY_MOVE_GAP_CP) return null;
  const san = sanOf(fen, second.moves[0]);
  if (first.mate !== undefined || second.mate !== undefined) return `Nur dieser Zug hält den Vorteil – nach ${san} wäre er weg.`;
  const pawns = (gap / 100).toFixed(1).replace(".", ",");
  return `Nur dieser Zug hält den Vorteil: das zweitbeste ${san} ist ${pawns} Bauern schlechter.`;
}

/** Gewinnt die beste Engine-Linie (beginnend mit unserem Zug) Material? Dann Linie und Gewinn nennen. */
function winningLine(fen: string, move: string, lines: EngineLine[]): string | null {
  const pv = lines[0]?.moves.slice(0, LINE_PLIES) ?? [];
  if (pv[0] !== move || pv.length < 3) return null;
  const game = new Chess(fen);
  const color = game.turn();
  const start = material(game, color);
  try {
    for (const m of pv) game.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
  } catch {
    return null;
  }
  const gain = material(game, color) - start;
  if (gain < LINE_MIN_GAIN) return null;
  return `Die Engine rechnet: ${formatMoves(pv, fen)} – danach hast du Material im Wert von ${gain} Bauern mehr.`;
}

/** Bis zu drei kurze Sätze; leer, wenn die Engine nichts Besonderes findet. */
export function explainWhy({ fen, move, before, after, alternatives }: WhyInput): string[] {
  const san = sanOf(fen, move);
  const game = new Chess(fen);
  game.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] });
  if (game.isCheckmate()) return [`${san} setzt sofort matt.`];
  const victim = victimOn(fen, move);
  const sentences = [
    victim ? `${san} schlägt ${victim}${game.inCheck() ? " – mit Schach" : ""}.` : game.inCheck() ? `${san} gibt Schach.` : null,
    winningLine(fen, move, alternatives),
    threatBefore(fen, before),
    threatAfter(game.fen(), after),
    onlyMove(fen, move, alternatives),
  ];
  return sentences.filter((s): s is string => s !== null).slice(0, 3);
}
