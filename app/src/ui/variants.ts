// Steckbriefe der Varianten einer Eröffnung (notes/<slug>.variants.json, Inhalt vom Karten-Chat).
import { getPublicJson } from "../data/packs";

export interface Variant {
  id: string; name: string; match: string[][];
  worum: string; ziel: string; gegner: string; falle: string; verwechslung?: string;
}
export interface Branch { zug: string; san: string; variante: string }
export interface Fork { nach: string[]; zweige: Branch[] }
/** Ein Plan fürs Mittelspiel: Beispielstellung (Züge ab Grundstellung), Pfeile und Ringe darauf. */
export interface Plan {
  id: string; titel: string; merksatz: string; text: string;
  zuege: string[]; pfeile: string[]; ringe: string[];
  /** IDs der Varianten, zu denen der Plan passt; leer = alle. */
  varianten: string[];
}
export interface Variants { slug: string; variants: Variant[]; landkarte: Fork[]; mittelspiel: Plan[] }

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

const isSquares = (x: unknown): x is string[] => Array.isArray(x) && x.every(q => typeof q === "string" && /^[a-h][1-8]$/.test(q));
const isMoves = (x: unknown): x is string[] => Array.isArray(x) && (x.length === 0 || isLine(x));

function plan(x: unknown): Plan | null {
  if (!isObj(x) || !["id", "titel", "merksatz", "text"].every(k => isText(x[k])) || !isMoves(x.zuege)) return null;
  const pfeile = x.pfeile ?? [], ringe = x.ringe ?? [], varianten = x.varianten ?? [];
  if (!isMoves(pfeile) || !isSquares(ringe) || !Array.isArray(varianten) || !varianten.every(isText)) return null;
  return { id: x.id as string, titel: x.titel as string, merksatz: x.merksatz as string, text: x.text as string, zuege: x.zuege, pfeile, ringe, varianten };
}

/** Prüft die Datei; kaputte Einträge fallen weg. null, wenn keine Variante übrig bleibt. */
export function parseVariants(x: unknown): Variants | null {
  if (!isObj(x) || !Array.isArray(x.variants)) return null;
  const variants = x.variants.map(variant).filter((v): v is Variant => v !== null);
  if (variants.length === 0) return null;
  const ids = new Set(variants.map(v => v.id));
  const landkarte = (Array.isArray(x.landkarte) ? x.landkarte : []).map(f => fork(f, ids)).filter((f): f is Fork => f !== null);
  const mittelspiel = (Array.isArray(x.mittelspiel) ? x.mittelspiel : []).map(plan).filter((p): p is Plan => p !== null);
  return { slug: isText(x.slug) ? x.slug : "", variants, landkarte, mittelspiel };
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

export const MAX_PLANS = 4;
/** Wie viele Züge der Karte man zurücknehmen muss, um zum Plan zu kommen. */
const undoCount = (moves: string[], line: string[]) => {
  let k = 0;
  while (k < moves.length && moves[k] === line[k]) k++;
  return moves.length - k;
};
/** Mittelspiel-Pläne zu den Zügen einer Karte: die ihrer Variante (und die für alle), sonst alle; höchstens vier.
 *  Zuerst die, die am nächsten an der Endstellung der Karte liegen. */
export function plansFor(v: Variants, moves: string[]): Plan[] {
  const id = variantOf(v, moves)?.id;
  const fit = id ? v.mittelspiel.filter(p => p.varianten.length === 0 || p.varianten.includes(id)) : [];
  return [...(fit.length ? fit : v.mittelspiel)]
    .sort((a, b) => undoCount(moves, a.zuege) - undoCount(moves, b.zuege)).slice(0, MAX_PLANS);
}

/** Eine Linie, die man an einem Ort der Reise lernt, mit ihrer Variante und dem Satz der Karte. */
export interface PlaceVariant { id: string; variant: Variant; line: string[]; text: string }
interface CardMoves { id: string; type?: string; history: string[]; setupMove: string | null; solution: string[]; explain?: string | null }
/** So viele Knöpfe je Ort höchstens, wenn eine Variante in mehrere Linien geteilt wird. */
export const MAX_LINES = 6;

/** Teilt Gruppen dort, wo ihre Linien zum ersten Mal auseinandergehen, die größte zuerst, solange die Knöpfe reichen. */
function branches(groups: PlaceVariant[][]): PlaceVariant[][] {
  const out = [...groups];
  for (;;) {
    const bySize = [...out].sort((a, b) => b.length - a.length);
    let split = false;
    for (const g of bySize) {
      if (g.length < 2) break;
      let k = 0;
      while (g.every(x => k < x.line.length && x.line[k] === g[0].line[k])) k++;
      const parts = new Map<string, PlaceVariant[]>();
      for (const x of g) parts.set(x.line[k] ?? "", [...(parts.get(x.line[k] ?? "") ?? []), x]);
      if (parts.size < 2 || out.length - 1 + parts.size > MAX_LINES) continue;
      out.splice(out.indexOf(g), 1, ...parts.values());
      split = true;
      break;
    }
    if (!split) return out;
  }
}

/**
 * Was man an jedem Ort lernt: die Linien aus den Karten der Etappe (`order` bis `at`), nach Varianten geordnet,
 * neue Varianten zuerst. Hat eine Variante dort mehrere Linien, steht je Abzweigung eine da.
 */
export function placeVariants(v: Variants, cards: CardMoves[], order: string[], places: { at: number }[]): PlaceVariant[][] {
  const byId = new Map(cards.map(c => [c.id, c]));
  const earlier = new Set<string>();
  return places.map((p, i) => {
    const slice = order.slice(i ? places[i - 1].at : 0, p.at).map(id => byId.get(id)).filter((c): c is CardMoves => !!c);
    const all: PlaceVariant[] = [];
    // Erst die Linienkarten; Fallen und Schlüsselzüge nur, wenn sie etwas Eigenes zeigen.
    for (const c of [...slice.filter(c => !c.type || c.type === "line"), ...slice.filter(c => c.type && c.type !== "line")]) {
      const line = [...c.history, ...(c.setupMove ? [c.setupMove] : []), ...c.solution];
      let variant: Variant | undefined, len = -1;
      for (const x of v.variants) for (const m of x.match) if (m.length > len && startsWith(line, m)) { variant = x; len = m.length; }
      if (variant && !all.some(x => startsWith(x.line, line))) all.push({ id: c.id, variant, line, text: c.explain || variant.ziel });
    }
    const groups = new Map<string, PlaceVariant[]>();
    for (const x of all) groups.set(x.variant.id, [...(groups.get(x.variant.id) ?? []), x]);
    const sorted = [...groups].sort(([a], [b]) => Number(earlier.has(a)) - Number(earlier.has(b)));
    for (const [id] of sorted) earlier.add(id);
    return branches(sorted.map(([, g]) => g)).map(g => g[0]);
  });
}
