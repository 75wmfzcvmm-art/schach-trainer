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
