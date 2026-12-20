/**
 * Blitze: Gutschrift für gelöste Karten (Entwurf `entwurf/figuren/blitze.js`, Tobias 13.12.2026).
 * Der Nutzer sieht nur die Gutschrift; Folge und Vorsprung stehen nirgends in der App.
 * Alles bleibt auf dem Gerät (Sicherung ja); nur die Summe „gesamt“ geht an die Rangliste, wenn man mitmacht.
 */
import { getMeta, putMeta } from "../data/db";
import { dayKey } from "./progress";
import { loadSettings } from "./settings";

export const BLITZE = {
  folge: [1, 2, 3, 5, 8, 13, 21, 34, 55, 89], // Fibonacci
  stufen: 6,                     // ab der 6. richtigen Karte in Folge steigt die Gutschrift nicht weiter
  wochenziel: 1900,              // Grundwerte pro Woche eines Vielspielers: ab hier kein Vorsprung
  ausgleich: 0.6,                // 0 = kein Ausgleich, 1 = alle gleich schnell
  vorsprung: { start: 2, max: 4, schritt: 0.2 }, // Stufen, die man auf der Folge weiter vorn beginnt
  abTrainingstagen: 3,           // vorher gilt der Startwert
  geschenk: 100,
  fenster: 14,                   // Tage für Vorsprung und Schätzung
  aufbewahren: 60,               // ältere Tage werden nicht mehr gebraucht
} as const;

export interface Stand { ziel: number; rest: number; heute: number; tag?: string }
export const START_STAND: Stand = { ziel: BLITZE.vorsprung.start, rest: 0, heute: BLITZE.vorsprung.start };

/** Je Kalendertag: g = Grundwerte (ohne Vorsprung), b = gutgeschriebene Blitze, k = Karten. */
export interface Tag { g: number; b: number; k: number }
export interface Blitze {
  guthaben: number;
  /** insgesamt gesammelt, sinkt nie */
  gesamt: number;
  tage: Record<string, Tag>;
  stand: Stand;
  /** Startgeschenk schon geöffnet */
  geschenk?: boolean;
}

const KEY = "blitze";
const begrenze = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
export const leer = (): Blitze => ({ guthaben: 0, gesamt: 0, tage: {}, stand: { ...START_STAND } });

/** Gutschrift für eine Karte. serie = richtige Karten in Folge einschließlich dieser (0 = erst nach einem Fehler gelöst). */
export function blitzeFuer(serie: number, vorsprung = 0): number {
  return BLITZE.folge[Math.max(0, Math.min(serie, BLITZE.stufen) + vorsprung - 1)];
}

/** Vorsprung für den heutigen Trainingstag, einmal am Tag neu. tage = Grundwerte je Kalendertag, höchstens die letzten 14. */
export function naechsterStand(stand: Stand, tage: number[]): Stand {
  const { max, schritt } = BLITZE.vorsprung;
  let ziel = stand.ziel;
  if (tage.filter(t => t > 0).length >= BLITZE.abTrainingstagen) {
    const proWoche = tage.reduce((a, b) => a + b, 0) / Math.max(7, tage.length) * 7;
    ziel = begrenze(begrenze(BLITZE.ausgleich * Math.log(BLITZE.wochenziel / proWoche) / Math.log(1.618), 0, max), ziel - schritt, ziel + schritt);
  }
  const summe = ziel + stand.rest, heute = Math.floor(summe + 1e-9);
  return { ziel, rest: summe - heute, heute };
}

const plusTage = (key: string, n: number) => {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + n));
};

/** Kalendertage vor `heute`, ab dem ersten Trainingstag, höchstens die letzten 14 (wie in der Simulation). */
export function letzteTage(b: Blitze, heute: string, feld: keyof Tag = "g"): number[] {
  const erster = Object.keys(b.tage).sort()[0];
  if (!erster || erster >= heute) return [];
  const out: number[] = [];
  for (let d = plusTage(heute, -1); d >= erster && out.length < BLITZE.fenster; d = plusTage(d, -1)) out.unshift(b.tage[d]?.[feld] ?? 0);
  return out;
}

/** Reine Rechnung für eine gelöste Karte. */
/** angepasst = false (Schalter „Training an mich anpassen“ aus): ohne Vorsprung, nur Grundwerte – Ausschalten bringt nie mehr Blitze. Der angepasste Stand bleibt liegen. */
export function gutschreiben(b: Blitze, serie: number, now: Date, angepasst = true): { b: Blitze; n: number } {
  const heute = dayKey(now);
  const stand = !angepasst || b.stand.tag === heute ? b.stand : { ...naechsterStand(b.stand, letzteTage(b, heute)), tag: heute };
  const n = blitzeFuer(serie, angepasst ? stand.heute : 0);
  const alt = b.tage[heute] ?? { g: 0, b: 0, k: 0 };
  const grenze = plusTage(heute, -BLITZE.aufbewahren);
  const tage = Object.fromEntries(Object.entries(b.tage).filter(([d]) => d > grenze));
  tage[heute] = { g: alt.g + blitzeFuer(serie), b: alt.b + n, k: alt.k + 1 };
  return { b: { ...b, guthaben: b.guthaben + n, gesamt: b.gesamt + n, tage, stand }, n };
}

const ganz = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? Math.max(0, Math.round(x)) : 0);
/** Fängt kaputte oder bearbeitete Werte ab: nichts negativ, Guthaben nie über dem Gesammelten, Vorsprung im erlaubten Bereich. */
function sauber(b: Partial<Blitze>): Blitze {
  const gesamt = ganz(b.gesamt);
  const s = b.stand ?? START_STAND;
  const stufe = (x: unknown, fallback: number) => (typeof x === "number" && Number.isFinite(x) ? begrenze(x, 0, BLITZE.vorsprung.max) : fallback);
  const stand: Stand = { ziel: stufe(s.ziel, START_STAND.ziel), rest: begrenze(Number(s.rest) || 0, 0, 1), heute: Math.floor(stufe(s.heute, START_STAND.heute)), ...(typeof s.tag === "string" ? { tag: s.tag } : {}) };
  const tage = Object.fromEntries(Object.entries(b.tage && typeof b.tage === "object" ? b.tage : {})
    .filter(([d]) => /^\d{4}-\d{2}-\d{2}$/.test(d)).map(([d, t]) => [d, { g: ganz(t?.g), b: ganz(t?.b), k: ganz(t?.k) }]));
  return { guthaben: Math.min(ganz(b.guthaben), gesamt), gesamt, tage, stand, ...(b.geschenk ? { geschenk: true } : {}) };
}

export async function loadBlitze(): Promise<Blitze> {
  const b = await getMeta<Blitze>(KEY);
  return b ? sauber(b) : leer();
}

/** Lesen und Schreiben nacheinander, damit schnelle Karten sich nicht überschreiben. */
let kette: Promise<unknown> = Promise.resolve();
function aendern<T>(f: (b: Blitze) => { b: Blitze; out: T }): Promise<T> {
  const next = kette.then(async () => {
    const { b, out } = f(await loadBlitze());
    await putMeta(KEY, b);
    return out;
  });
  kette = next.catch(() => undefined);
  return next;
}

/** Gutschrift für eine Karte verbuchen; gibt die Zahl der Blitze zurück. */
export async function creditCard(serie: number, now = new Date()): Promise<number> {
  const { adaptive } = await loadSettings();
  return aendern(b => { const r = gutschreiben(b, serie, now, adaptive); return { b: r.b, out: r.n }; });
}

/** Das Startgeschenk wartet, sobald das erste Training Blitze gebracht hat. */
export const geschenkFaellig = (b: Blitze) => !b.geschenk && Object.keys(b.tage).length > 0;
/** Vor dem ersten Training: auf „Heute“ ankündigen. */
export const geschenkAngekuendigt = (b: Blitze) => !b.geschenk && Object.keys(b.tage).length === 0;

/** Öffnet das Startgeschenk genau einmal; gibt die gutgeschriebenen Blitze zurück (0, wenn nichts fällig ist). */
export function oeffneGeschenk(): Promise<number> {
  return aendern(b => geschenkFaellig(b)
    ? { b: { ...b, geschenk: true, guthaben: b.guthaben + BLITZE.geschenk, gesamt: b.gesamt + BLITZE.geschenk }, out: BLITZE.geschenk }
    : { b, out: 0 });
}

/** Kaufen senkt nur das Guthaben. false, wenn es nicht reicht. */
export function ausgeben(preis: number): Promise<boolean> {
  return aendern(b => b.guthaben >= preis ? { b: { ...b, guthaben: b.guthaben - preis }, out: true } : { b, out: false });
}

/** Eigene Blitze pro Karte und pro Woche aus den letzten 14 Tagen (einschließlich heute); null ohne Training darin. */
export function schaetzung(b: Blitze, heute: string): { proKarte: number; proWoche: number } | null {
  const tage = Array.from({ length: BLITZE.fenster }, (_, i) => plusTage(heute, i - BLITZE.fenster + 1));
  const erster = tage.findIndex(d => b.tage[d]?.k);
  if (erster < 0) return null;
  const drin = tage.slice(erster).map(d => b.tage[d] ?? { g: 0, b: 0, k: 0 });
  const blitze = drin.reduce((a, t) => a + t.b, 0), karten = drin.reduce((a, t) => a + t.k, 0);
  return { proKarte: blitze / karten, proWoche: blitze / Math.max(7, drin.length) * 7 };
}

/** Wiederherstellen: der weiter fortgeschrittene Stand gewinnt, Tage werden vereinigt, das Geschenk bleibt geöffnet. */
export function mergeBlitze(a: Blitze, b?: Partial<Blitze> | null): Blitze {
  if (!b || typeof b.gesamt !== "number") return a;
  const inc = sauber(b);
  const [sieger, anderer] = inc.gesamt > a.gesamt ? [inc, a] : [a, inc];
  // Hat nur der unterlegene Stand das Geschenk geöffnet, fehlen dem Sieger sonst die 100.
  const nachtrag = anderer.geschenk && !sieger.geschenk ? BLITZE.geschenk : 0;
  const out: Blitze = { ...sieger, guthaben: sieger.guthaben + nachtrag, gesamt: sieger.gesamt + nachtrag, tage: { ...anderer.tage, ...sieger.tage } };
  return a.geschenk || inc.geschenk ? { ...out, geschenk: true } : out;
}

/** Wiederherstellen über dieselbe Kette wie Gutschriften, damit keine wartende Gutschrift verloren geht. */
export function restoreBlitze(b?: Partial<Blitze> | null): Promise<void> {
  return aendern(a => ({ b: mergeBlitze(a, b), out: undefined }));
}
