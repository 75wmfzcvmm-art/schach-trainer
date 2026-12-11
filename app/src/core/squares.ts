/** Felder, die eine Erklärung beim Namen nennt („zielt auf f7“) – Zugnamen wie „Lc4“ zählen nicht. */
const SQUARE = /(?<![\p{L}\p{N}])[a-h][1-8](?![\p{L}\p{N}])/gu;

export function squaresIn(text: string): string[] {
  return [...new Set(text.match(SQUARE) ?? [])];
}

export type TextPart = string | { square: string };

/** Zerlegt einen Text in Klartext und Feldnamen, damit die Feldnamen im Text markiert werden können. */
export function splitSquares(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let at = 0;
  for (const m of text.matchAll(SQUARE)) {
    if (m.index! > at) parts.push(text.slice(at, m.index));
    parts.push({ square: m[0] });
    at = m.index! + m[0].length;
  }
  if (at < text.length) parts.push(text.slice(at));
  return parts;
}

export type Corner = "tl" | "tr" | "bl" | "br";

/**
 * Nebeneinanderliegende Felder bilden eine Fläche: gerundet werden nur die Außenecken, so wie man sie auf dem
 * Brett sieht (aus Sicht von Schwarz sind oben/unten und links/rechts vertauscht).
 */
export function focusCorners(squares: string[], orientation: "white" | "black"): Map<string, Corner[]> {
  const set = new Set(squares);
  const flip = orientation === "black" ? -1 : 1;
  const at = (sq: string, dx: number, dy: number) =>
    set.has(`${String.fromCharCode(sq.charCodeAt(0) + dx * flip)}${Number(sq[1]) + dy * flip}`);
  const out = new Map<string, Corner[]>();
  for (const sq of set) {
    const up = at(sq, 0, 1), down = at(sq, 0, -1), left = at(sq, -1, 0), right = at(sq, 1, 0);
    const corners: Corner[] = [];
    if (!up && !left) corners.push("tl");
    if (!up && !right) corners.push("tr");
    if (!down && !left) corners.push("bl");
    if (!down && !right) corners.push("br");
    out.set(sq, corners);
  }
  return out;
}
