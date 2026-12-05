/** Zugbewertung angelehnt an chess.com (Expected-Points-Modell). */

export type Verdict =
  | "brilliant" | "great" | "best" | "excellent" | "good" | "book"
  | "inaccuracy" | "mistake" | "miss" | "blunder";

export interface Evaluation { cp: number | null; mate: number | null }

/** Gewinnchance 0..1 aus Sicht des Ziehenden (Lichess-Formel). */
export function winChance(e: Evaluation): number {
  if (e.mate !== null) return e.mate > 0 ? 1 : 0;
  if (e.cp === null) return 0.5;
  return 1 / (1 + Math.exp(-0.00368208 * e.cp));
}

/** Grenzen von chess.com: Verlust an erwarteten Punkten. */
export function baseVerdict(loss: number, isBest: boolean): Verdict {
  if (isBest) return "best";
  if (loss <= 0.02) return "excellent";
  if (loss <= 0.05) return "good";
  if (loss <= 0.1) return "inaccuracy";
  if (loss <= 0.2) return "mistake";
  return "blunder";
}

/** Genauigkeit eines Zuges in Prozent (Lichess-Formel), Gewinnchancen in Prozent. */
export function moveAccuracy(winBeforePct: number, winAfterPct: number): number {
  const drop = Math.max(0, winBeforePct - winAfterPct);
  return Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669));
}

/** Mittel aus arithmetischem und harmonischem Mittel (vereinfachte Lichess-Methode). */
export function gameAccuracy(moveAccs: number[]): number {
  if (!moveAccs.length) return 100;
  const mean = moveAccs.reduce((a, b) => a + b, 0) / moveAccs.length;
  const harmonic = moveAccs.length / moveAccs.reduce((a, b) => a + 1 / Math.max(b, 1), 0);
  return (mean + harmonic) / 2;
}

export const VERDICT_LABEL: Record<Verdict, { sym: string; de: string }> = {
  brilliant: { sym: "!!", de: "Brillant" },
  great: { sym: "!", de: "Großartig" },
  best: { sym: "★", de: "Bester" },
  excellent: { sym: "👍", de: "Exzellent" },
  good: { sym: "✓", de: "Gut" },
  book: { sym: "📖", de: "Buch" },
  inaccuracy: { sym: "?!", de: "Ungenauigkeit" },
  mistake: { sym: "?", de: "Fehler" },
  miss: { sym: "✗", de: "Verpasst" },
  blunder: { sym: "??", de: "Patzer" },
};
