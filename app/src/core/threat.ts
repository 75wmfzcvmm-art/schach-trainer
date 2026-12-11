/** Was droht nach einem Fehlzug? (Design §9.2) */
import { Chess, type Square } from "chess.js";
import { sanOf } from "./notation";
import type { Side } from "./types";
import type { EngineLine } from "./uci";

export const VICTIM: Record<string, string> = { p: "einen Bauern", n: "einen Springer", b: "einen Läufer", r: "einen Turm", q: "die Dame" };

export function describeThreat(fen: string, lines: EngineLine[]): { arrow: [string, string]; text: string } {
  const move = lines[0]?.moves[0];
  if (!move) return { arrow: ["a1", "a1"], text: "Der Gegner hat jetzt eine starke Antwort." };
  const san = sanOf(fen, move);
  const arrow: [string, string] = [move.slice(0, 2), move.slice(2, 4)];
  const { mate, cp } = lines[0];
  if (mate !== undefined && mate > 0) return { arrow, text: `Der Gegner droht ${san} – Matt ${mate === 1 ? "im nächsten Zug" : `in ${mate} Zügen`}.` };
  const victim = new Chess(fen).get(move.slice(2, 4) as Square);
  if (victim) return { arrow, text: `Der Gegner droht ${san} und schlägt ${VICTIM[victim.type]}.` };
  if ((cp ?? 0) >= 150) return { arrow, text: `Der Gegner droht ${san} und steht danach klar besser.` };
  return { arrow, text: `Der Gegner antwortet am besten mit ${san}.` };
}

/** mate > 0: die Seite am Zug setzt matt. 0 = Matt steht bereits auf dem Brett. */
export function mateText(mate: number, sideToMove: Side): string | null {
  if (mate === 0) return null;
  const winner = (mate > 0) === (sideToMove === "white") ? "Weiß" : "Schwarz";
  const n = Math.abs(mate);
  return `${winner} setzt in ${n} ${n === 1 ? "Zug" : "Zügen"} matt`;
}
