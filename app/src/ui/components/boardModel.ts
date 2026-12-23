/** Reine Brett-Logik ohne DOM: Stellung lesen, Figuren über Züge hinweg wiedererkennen, Felder umrechnen. */
import type { Side } from "../../core/types";

export type Role = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";
export interface Man { id: number; color: Side; role: Role; square: string }

const ROLES: Record<string, Role> = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const FILES = "abcdefgh";
let nextId = 1;

/** Figurenteil einer FEN in Figuren mit frischen Kennungen. */
export function parseFen(fen: string): Man[] {
  const men: Man[] = [];
  fen.split(" ")[0].split("/").forEach((row, r) => {
    let file = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) { file += Number(ch); continue; }
      const color: Side = ch === ch.toUpperCase() ? "white" : "black";
      men.push({ id: nextId++, color, role: ROLES[ch.toLowerCase()], square: `${FILES[file]}${8 - r}` });
      file++;
    }
  });
  return men;
}

const distance = (a: string, b: string) =>
  Math.hypot(a.charCodeAt(0) - b.charCodeAt(0), Number(a[1]) - Number(b[1]));

/**
 * Übernimmt die Kennungen der alten Figuren für die neue Stellung: stehen geblieben → gleiche Kennung,
 * gezogen → nächstgelegene verschwundene Figur gleicher Art. So gleiten gezogene Figuren statt neu zu erscheinen.
 * Die Rückgabe ist nach Kennung sortiert, damit Preact die Elemente nicht im DOM umhängt und CSS-Übergänge weiterlaufen.
 */
export function reconcile(old: Man[], next: Man[]): Man[] {
  const free = [...old];
  const take = (i: number) => free.splice(i, 1)[0];
  const kept = next.map(n => {
    const i = free.findIndex(o => o.square === n.square && o.color === n.color && o.role === n.role);
    return i >= 0 ? { ...n, id: take(i).id } : null;
  });
  return next.map((n, k) => {
    if (kept[k]) return kept[k]!;
    const same = free.filter(o => o.color === n.color && o.role === n.role);
    if (!same.length) return n;
    const best = same.reduce((a, b) => (distance(a.square, n.square) <= distance(b.square, n.square) ? a : b));
    return { ...n, id: take(free.indexOf(best)).id };
  }).sort((a, b) => a.id - b.id);
}

/** Spalte/Zeile (0–7) eines Feldes aus Sicht der Brettausrichtung. */
export function cell(square: string, orientation: Side) {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  return orientation === "white" ? { col: file, row: 7 - rank } : { col: 7 - file, row: rank };
}

/** Feld unter einem Bildschirmpunkt oder null außerhalb des Bretts. */
export function squareAt(x: number, y: number, rect: DOMRect, orientation: Side): string | null {
  const col = Math.floor(((x - rect.left) / rect.width) * 8);
  const row = Math.floor(((y - rect.top) / rect.height) * 8);
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  const file = orientation === "white" ? col : 7 - col;
  const rank = orientation === "white" ? 7 - row : row;
  return `${FILES[file]}${rank + 1}`;
}

/**
 * Figuren nach einem Zug, samt Turm bei der Rochade und geschlagenem Bauern bei en passant:
 * so bewegt sich alles im selben Bild. Die echte Stellung (z. B. Umwandlung) kommt gleich von der App.
 */
export function applyMove(men: Man[], from: string, to: string): Man[] {
  const man = men.find(m => m.square === from);
  if (!man) return men;
  const files = to.charCodeAt(0) - from.charCodeAt(0);
  const castling = man.role === "king" && Math.abs(files) === 2 && from[1] === to[1];
  const rookFrom = castling ? `${files > 0 ? "h" : "a"}${from[1]}` : null;
  const enPassant = man.role === "pawn" && files !== 0 && !men.some(m => m.square === to) ? `${to[0]}${from[1]}` : null;
  return men.filter(m => m.square !== to && m.square !== enPassant).map(m => {
    if (m.id === man.id) return { ...m, square: to };
    if (m.square === rookFrom && m.role === "rook" && m.color === man.color) return { ...m, square: `${files > 0 ? "f" : "d"}${from[1]}` };
    return m;
  });
}
