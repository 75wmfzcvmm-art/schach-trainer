import { CARD_TYPES, PACK_VERSIONS, type Card, type Pack } from "./types";

const UCI = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const ID = /^[0-9a-f]{12}$/;

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isUciList = (x: unknown) => Array.isArray(x) && x.every(m => typeof m === "string" && UCI.test(m));

function cardProblem(c: unknown): string | null {
  if (!isObj(c)) return "kein Objekt";
  if (typeof c.id !== "string" || !ID.test(c.id)) return "ID";
  if (!CARD_TYPES.includes(c.type as Card["type"])) return "Kartentyp";
  for (const k of ["entry", "openingName", "variation", "fen", "source"]) if (typeof c[k] !== "string") return k;
  if (c.side !== "white" && c.side !== "black") return "Farbe";
  if (!isUciList(c.history)) return "Zugfolge";
  if (c.setupMove !== null && !(typeof c.setupMove === "string" && UCI.test(c.setupMove))) return "Vorzug";
  if (!isUciList(c.solution) || (c.solution as string[]).length === 0) return "Lösung";
  if (!Array.isArray(c.playable) || !c.playable.every(isUciList)) return "Alternativen";
  if (c.baseId !== null && !(typeof c.baseId === "string" && ID.test(c.baseId))) return "Grundkarte";
  if (typeof c.works !== "boolean") return "geht/geht nicht";
  if (c.explain !== undefined && typeof c.explain !== "string") return "Erklärung";
  if (c.explainParts != null && !validParts(c.explainParts)) return "Erklärteile";
  if (c.mixup != null && typeof c.mixup !== "string") return "Verwechslung";
  if (c.tip != null && typeof c.tip !== "string") return "Merksatz";
  if (c.level !== undefined && c.level !== 1 && c.level !== 2 && c.level !== 3) return "Stufe";
  if (c.themes !== undefined && (!Array.isArray(c.themes) || !c.themes.every(t => typeof t === "string"))) return "Themen";
  if (c.rating !== undefined && (c.type !== "motif" || typeof c.rating !== "number" || !Number.isFinite(c.rating))) return "Wertung";
  return null;
}

/** Prüft eine Paketdatei (Format v2) und wirft bei Fehlern eine deutsche Meldung. */
export function validatePack(x: unknown): Pack {
  if (!isObj(x)) throw new Error("Das Kartenpaket ist beschädigt.");
  if (!PACK_VERSIONS.includes(x.version as number)) throw new Error(`Unbekannte Version des Kartenpakets (${String(x.version)}).`);
  const e = x.entry;
  if (!isObj(e) || typeof e.slug !== "string" || typeof e.name !== "string" || (e.color !== "white" && e.color !== "black"))
    throw new Error("Das Kartenpaket nennt keine gültige Eröffnung.");
  if (!Array.isArray(x.cards)) throw new Error("Das Kartenpaket enthält keine Karten.");
  x.cards.forEach((c, i) => {
    const problem = cardProblem(c);
    if (problem) throw new Error(`Karte ${i + 1} im Paket ist fehlerhaft (${problem}).`);
  });
  return x as unknown as Pack;
}

const stable = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(stable).join(",")}]`
    : isObj(v) ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}`
      : JSON.stringify(v);

/** Was beim Einspielen eines Pakets zu speichern bzw. zu entfernen ist (Lernstand bleibt immer). */
export function mergePack(existing: Card[], pack: Pack): { upsert: Card[]; remove: string[] } {
  const mine = new Map(existing.filter(c => c.entry === pack.entry.slug).map(c => [c.id, c]));
  const incoming = new Set(pack.cards.map(c => c.id));
  const upsert = pack.cards.filter(c => !mine.has(c.id) || stable(mine.get(c.id)) !== stable(c));
  const remove = [...mine.keys()].filter(id => !incoming.has(id));
  return { upsert, remove };
}

/** Erklärung mit Überschriften: why Pflicht, threat/caution/gain optional (null = fehlt). */
function validParts(x: unknown): boolean {
  if (typeof x !== "object" || x === null) return false;
  const p = x as Record<string, unknown>;
  const opt = (v: unknown) => v == null || typeof v === "string";
  return typeof p.why === "string" && opt(p.threat) && opt(p.caution) && opt(p.gain);
}
