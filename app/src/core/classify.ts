/** Eigene Zugbewertung in sechs Stufen (Design §9.4): Grenzen nach verlorener Gewinnchance. */
export type Verdict = "book" | "strong" | "solid" | "inaccuracy" | "mistake" | "blunder";

/** Gewinnchance 0..1 aus Sicht der Seite am Zug (Lichess-Formel); Matt = 1 bzw. 0. */
export function winChance(cp?: number, mate?: number): number {
  if (mate !== undefined) return mate > 0 ? 1 : 0;
  if (cp === undefined) return 0.5;
  return 1 / (1 + Math.exp(-0.00368208 * cp));
}

export interface ClassifyInput {
  loss: number;   // Gewinnchance Bestzug − gespielter Zug
  isBest: boolean;
  book: boolean;
}

export function classify(i: ClassifyInput): Verdict {
  if (i.book) return "book";
  if (i.isBest || i.loss <= 0.02) return "strong";
  if (i.loss <= 0.05) return "solid";
  if (i.loss <= 0.1) return "inaccuracy";
  return i.loss <= 0.2 ? "mistake" : "blunder";
}
