import { classify, type Verdict } from "./classify";
import type { MoveReview } from "./review";
import type { Side } from "./types";
import { RETRY_ACCEPT_LOSS } from "./config";

const ERRORS: Verdict[] = ["mistake", "blunder", "miss"];
const LABEL: Record<Verdict, string> = {
  brilliant: "Brillant", great: "Großartig", best: "Bester Zug", excellent: "Exzellent", good: "Gut", book: "Buchzug",
  inaccuracy: "Ungenauigkeit", mistake: "Fehler", miss: "Verpasst", blunder: "Patzer",
};
export const verdictLabel = (v: Verdict) => LABEL[v];

/** Nächster eigener Fehler, Patzer oder verpasste Chance nach Stellung `current` (= Anzahl gespielter Züge); -1 wenn keiner. */
export function nextMistakeIndex(moves: Pick<MoveReview, "ply" | "color" | "verdict">[], current: number, me: Side): number {
  return moves.find(m => m.ply > current && m.color === me && ERRORS.includes(m.verdict))?.ply ?? -1;
}

/** „Nochmal versuchen“: angenommen bis Verlust 0,05 (Gut oder besser), mit Kategorie. */
export function judgeRetry(loss: number, isBest: boolean): { accepted: boolean; label: string } {
  const v = classify({ loss, isBest, book: false, sacrifice: false, winAfter: 0.5, prevOpponentError: false, recapture: false });
  return { accepted: isBest || loss <= RETRY_ACCEPT_LOSS, label: LABEL[v] };
}

/** Anzeige einer Bewertung aus Sicht von Weiß: „+1,2“, „M3“, „-M2“, „#“. */
export function evalText(e: { cp?: number; mate?: number }): string {
  if (e.mate !== undefined) return e.mate === 0 ? "#" : e.mate > 0 ? `M${e.mate}` : `-M${-e.mate}`;
  const v = (e.cp ?? 0) / 100;
  return `${v > 0 ? "+" : ""}${v.toFixed(1).replace(".", ",")}`;
}

/** Ausgeschriebene Bewertung für Bildschirmleser: nennt bei Matt die Seite, nach dem Matt nur „Matt“. */
export function evalLabel(e: { cp?: number; mate?: number }): string {
  if (e.mate === undefined) return `Bewertung ${evalText(e)}`;
  if (e.mate === 0) return "Matt";
  const n = Math.abs(e.mate);
  return `${e.mate > 0 ? "Weiß" : "Schwarz"} setzt ${n === 1 ? "im nächsten Zug" : `in ${n} Zügen`} matt`;
}
