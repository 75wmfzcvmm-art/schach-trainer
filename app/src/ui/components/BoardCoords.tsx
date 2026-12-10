import type { Side } from "../../core/types";

const FILES = "abcdefgh";

/**
 * Koordinaten 1–8 und a–h über den Figuren (auf jedem Brett, auch den kleinen).
 * Zahlen oben links in der linken Spalte, Buchstaben unten rechts in der unteren Reihe,
 * jeweils in der Gegenfarbe des Feldes.
 */
export function BoardCoords({ orientation }: { orientation: Side }) {
  const white = orientation === "white";
  const ranks = white ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = white ? [...FILES] : [...FILES].reverse();
  const leftFile = files[0];
  const bottomRank = ranks[7];
  // a1 ist dunkel: Feld dunkel, wenn Linie + Reihe (beide ab 0) gerade ist
  const dark = (file: string, rank: number) => (FILES.indexOf(file) + rank - 1) % 2 === 0;
  return (
    <div class="board-coords" aria-hidden="true">
      {ranks.map((r, i) => (
        <span key={`r${r}`} class={`coord coord--rank${dark(leftFile, r) ? " coord--on-dark" : ""}`} style={{ top: `${i * 12.5}%` }}>{r}</span>
      ))}
      {files.map((f, i) => (
        <span key={`f${f}`} class={`coord coord--file${dark(f, bottomRank) ? " coord--on-dark" : ""}`} style={{ left: `${i * 12.5}%` }}>{f}</span>
      ))}
    </div>
  );
}
