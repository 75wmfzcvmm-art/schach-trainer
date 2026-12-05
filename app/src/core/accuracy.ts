/** Genauigkeit (Lichess-Methode, vereinfacht). */
export function moveAccuracy(lossPct: number, isBest: boolean): number {
  if (isBest) return 100;
  return Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.04354 * Math.max(0, lossPct)) - 3.1669));
}

/** Mittel aus arithmetischem und harmonischem Mittel. */
export function gameAccuracy(list: number[]): number {
  if (!list.length) return 100;
  const mean = list.reduce((a, b) => a + b, 0) / list.length;
  const harmonic = list.length / list.reduce((a, b) => a + 1 / Math.max(b, 1), 0);
  return (mean + harmonic) / 2;
}
