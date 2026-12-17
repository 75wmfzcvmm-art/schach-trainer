// Steckbriefe der Varianten einer Eröffnung (notes/<slug>.variants.json, Inhalt vom Karten-Chat).
import { getPublicJson } from "../data/packs";

export interface Variant {
  id: string; name: string; match: string[][];
  worum: string; ziel: string; gegner: string; falle: string; verwechslung?: string;
}
export interface Branch { zug: string; san: string; variante: string }
export interface Fork { nach: string[]; zweige: Branch[] }
export interface Variants { slug: string; variants: Variant[]; landkarte: Fork[] }

const TEXTS = ["id", "name", "worum", "ziel", "gegner", "falle"] as const;
const isText = (x: unknown): x is string => typeof x === "string" && x.trim() !== "";
const isLine = (x: unknown): x is string[] => Array.isArray(x) && x.length > 0 && x.every(m => typeof m === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m));
type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null;

function variant(x: unknown): Variant | null {
  if (!isObj(x) || !TEXTS.every(k => isText(x[k])) || !Array.isArray(x.match) || !x.match.every(isLine) || x.match.length === 0) return null;
  const v = { id: x.id, name: x.name, match: x.match, worum: x.worum, ziel: x.ziel, gegner: x.gegner, falle: x.falle } as Variant;
  return isText(x.verwechslung) ? { ...v, verwechslung: x.verwechslung } : v;
}

function fork(x: unknown, ids: Set<string>): Fork | null {
  if (!isObj(x) || !isLine(x.nach) || !Array.isArray(x.zweige)) return null;
  const zweige = x.zweige.filter((z): z is Branch => isObj(z) && isLine([z.zug]) && isText(z.san) && isText(z.variante) && ids.has(z.variante as string))
    .map(z => ({ zug: z.zug, san: z.san, variante: z.variante }));
  return zweige.length >= 2 ? { nach: x.nach, zweige } : null;
}

/** Prüft die Datei; kaputte Einträge fallen weg. null, wenn keine Variante übrig bleibt. */
export function parseVariants(x: unknown): Variants | null {
  if (!isObj(x) || !Array.isArray(x.variants)) return null;
  const variants = x.variants.map(variant).filter((v): v is Variant => v !== null);
  if (variants.length === 0) return null;
  const ids = new Set(variants.map(v => v.id));
  const landkarte = (Array.isArray(x.landkarte) ? x.landkarte : []).map(f => fork(f, ids)).filter((f): f is Fork => f !== null);
  return { slug: isText(x.slug) ? x.slug : "", variants, landkarte };
}

/** Fehlt die Datei oder ist sie kaputt, gibt es einfach keine Steckbriefe. */
export async function loadVariants(slug: string): Promise<Variants | null> {
  try { return parseVariants(await getPublicJson(`notes/${slug}.variants.json`)); } catch { return null; }
}

const startsWith = (moves: string[], prefix: string[]) => prefix.length <= moves.length && prefix.every((m, i) => moves[i] === m);
/** Die Variante, deren Zugfolge die Züge der Karte beginnt (die längste gewinnt). */
export function variantOf(v: Variants, moves: string[]): Variant | undefined {
  let best: Variant | undefined, len = -1;
  for (const x of v.variants) for (const m of x.match) if (m.length > len && startsWith(moves, m)) { best = x; len = m.length; }
  return best;
}
