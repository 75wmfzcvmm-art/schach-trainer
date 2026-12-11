/** Kurze Ansage zum Puzzle-Thema, ohne einen Lösungszug vorwegzunehmen. */
export function motifIntro(themes?: string[]): string | null {
  if (!themes) return null;
  const set = new Set(themes);
  for (let n = 1; n <= 5; n++) {
    if (set.has(`mateIn${n}`)) return n === 1
      ? "Matt in einem Zug – finde es."
      : `Matt in ${n} Zügen – finde es.`;
  }
  const intros: [string, string][] = [
    ["fork", "Finde die Gabel."], ["pin", "Nutze die Fesselung."],
    ["skewer", "Finde den Spieß."], ["discoveredAttack", "Finde den Abzugsangriff."],
    ["doubleCheck", "Finde das Doppelschach."], ["hangingPiece", "Da hängt eine Figur – schlag zu."],
    ["trappedPiece", "Eine Figur ist gefangen – hol sie dir."], ["deflection", "Lenke einen Verteidiger ab."],
    ["attraction", "Locke den Gegner auf ein schlechtes Feld."], ["sacrifice", "Ein Opfer bringt den Vorteil."],
    ["promotion", "Mach eine neue Dame."], ["backRankMate", "Die Grundreihe ist schwach."],
    ["kingsideAttack", "Greif den König an."],
  ];
  for (const [theme, text] of intros) if (set.has(theme)) return text;
  return set.has("advantage") || set.has("crushing") ? "Finde den Gewinnzug." : null;
}
