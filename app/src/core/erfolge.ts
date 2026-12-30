/** Errungenschaften: neun Familien mit Stufen (Bronze, Silber, Gold); die Liga hat vier Abzeichen.
 *  Alles wird aus vorhandenen Daten berechnet; gespeichert wird nur, wann etwas erreicht wurde ("erfolge")
 *  die beste Serie ("besteSerie"), weil die aktuelle Serie bei einem Fehler zurückfällt, und die höchste Liga ("ligaBest"). */
import { getCards, getMeta, getStates, putMeta } from "../data/db";
import { loadBlitze } from "./blitze";
import { LESSONS, loadLessonsDone } from "./lessons";
import { dayKey, isMastered, type Progress } from "./progress";
import { loadSettings } from "./settings";

export type Familie = "tage" | "serie" | "fallen" | "gemeistert" | "blitze" | "treue" | "eroeffnungen" | "grundlagen" | "liga";
export type Stufe = 0 | 1 | 2;

export interface ErfolgStand {
  tageAmStueck: number;   // längste Tage-Serie je
  besteSerie: number;     // meiste Karten in Folge richtig je
  fallen: number;         // gemeisterte Fallen
  gemeistert: number;     // gemeisterte Karten
  blitze: number;         // insgesamt gesammelte Blitze
  tageTrainiert: number;
  eroeffnungen: number;   // gewählte Eröffnungen
  grundlagen: number;     // erledigte Grundlagen-Lektionen
  liga: number;           // höchste erreichte Liga: 0 Holz bis 4 Diamant
}

export interface ErfolgDef { id: string; familie: Familie; stufe: Stufe; name: string; text: string; ziel: number; wert: keyof ErfolgStand }

const fam = (familie: Familie, wert: keyof ErfolgStand, stufen: [string, number, string][]): ErfolgDef[] =>
  stufen.map(([name, ziel, text], i) => ({ id: `${familie}-${ziel}`, familie, stufe: (stufen.length === 1 ? 2 : i) as Stufe, name, ziel, text, wert }));

export const ERFOLGE: ErfolgDef[] = [
  ...fam("tage", "tageAmStueck", [
    ["Drei am Stück", 3, "3 Tage in Folge trainiert"],
    ["Eine Woche am Stück", 7, "7 Tage in Folge trainiert"],
    ["Ein Monat am Stück", 30, "30 Tage in Folge trainiert"],
  ]),
  ...fam("serie", "besteSerie", [
    ["Zehn in Folge", 10, "10 Karten in Folge richtig"],
    ["Fünfundzwanzig in Folge", 25, "25 Karten in Folge richtig"],
    ["Fünfzig in Folge", 50, "50 Karten in Folge richtig"],
  ]),
  ...fam("fallen", "fallen", [
    ["Erste Falle", 1, "Deine erste Falle gemeistert"],
    ["Fallensteller", 10, "10 Fallen gemeistert"],
    ["Fallenmeister", 30, "30 Fallen gemeistert"],
  ]),
  ...fam("gemeistert", "gemeistert", [
    ["Gutes Gedächtnis", 25, "25 Karten gemeistert"],
    ["Sitzt", 100, "100 Karten gemeistert"],
    ["Eröffnungsprofi", 300, "300 Karten gemeistert"],
  ]),
  ...fam("blitze", "blitze", [
    ["Blitzsammler", 500, "500 Blitze gesammelt"],
    ["Gewitter", 2500, "2.500 Blitze gesammelt"],
    ["Blitzkönig", 10000, "10.000 Blitze gesammelt"],
  ]),
  ...fam("treue", "tageTrainiert", [
    ["Stammgast", 10, "An 10 Tagen trainiert"],
    ["Treue Seele", 50, "An 50 Tagen trainiert"],
    ["Schachjahr", 150, "An 150 Tagen trainiert"],
  ]),
  ...fam("eroeffnungen", "eroeffnungen", [
    ["Zweites Standbein", 2, "2 Eröffnungen gewählt"],
    ["Vielseitig", 4, "4 Eröffnungen gewählt"],
    ["Repertoire", 8, "8 Eröffnungen gewählt"],
  ]),
  ...fam("grundlagen", "grundlagen", [
    ["Grundlagen sitzen", LESSONS.length, "Alle Grundlagen-Lektionen geschafft"],
  ]),
];

/** Ein Abzeichen je Aufstieg; bleibt auch nach einem Abstieg. */
const LIGA: [string, Stufe][] = [["Bronze", 0], ["Silber", 1], ["Gold", 2], ["Diamant", 2]];
ERFOLGE.push(...LIGA.map(([liga, stufe], i): ErfolgDef => ({
  id: `liga-${i + 1}`, familie: "liga", stufe, name: `${liga}-Liga`, text: "In der Liga aufgestiegen", ziel: i + 1, wert: "liga",
})));

export const erreicht = (d: ErfolgDef, s: ErfolgStand) => s[d.wert] >= d.ziel;

/** Längste Folge aufeinanderfolgender Tage ("JJJJ-MM-TT"), ausgelassene Tage mit Serienschutz zählen mit. */
export function laengsteSerie(days: string[], frozen: string[] = []): number {
  const alle = [...new Set([...days, ...frozen])].sort();
  let best = 0, lauf = 0, vorher: number | null = null;
  for (const d of alle) {
    const t = Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5;
    lauf = vorher !== null && t - vorher === 1 ? lauf + 1 : 1;
    vorher = t;
    best = Math.max(best, lauf);
  }
  return best;
}

export async function merkeSerie(combo: number): Promise<void> {
  if (combo > ((await getMeta<number>("besteSerie")) ?? 0)) await putMeta("besteSerie", combo);
}

/** Höchste Liga je merken (Stand vom Server, siehe league.ts); true, wenn sie gestiegen ist. */
export async function merkeLiga(tier: number): Promise<boolean> {
  if (tier <= ((await getMeta<number>("ligaBest")) ?? 0)) return false;
  await putMeta("ligaBest", tier);
  return true;
}

export async function ladeStand(): Promise<ErfolgStand> {
  const [cards, states, progress, best, blitze, settings, lessons, liga] = await Promise.all([
    getCards(), getStates(), getMeta<Progress>("progress"), getMeta<number>("besteSerie"),
    loadBlitze().catch(() => null), loadSettings(), loadLessonsDone(),
    getMeta<number>("ligaBest"),
  ]);
  let fallen = 0, gemeistert = 0;
  for (const c of cards) {
    if (!isMastered(states.get(c.id))) continue;
    gemeistert++;
    if (c.type === "trap_punish" || c.type === "trap_avoid") fallen++;
  }
  const done = new Set(lessons);
  return {
    tageAmStueck: laengsteSerie(progress?.days ?? [], progress?.frozen ?? []),
    besteSerie: best ?? 0,
    fallen, gemeistert,
    blitze: blitze?.gesamt ?? 0,
    tageTrainiert: progress?.days.length ?? 0,
    eroeffnungen: settings.entries.length,
    grundlagen: LESSONS.filter(l => done.has(l.id)).length,
    liga: liga ?? 0,
  };
}

type Gespeichert = Record<string, string>;   // id → Tag, an dem erreicht

/** Prüft und speichert; gibt die neu erreichten zurück (für die Feier).
 *  Beim allerersten Lauf werden schon erreichte still eingetragen, damit niemand zehn Feiern auf einmal bekommt. */
export function pruefeErfolge(now = new Date()): Promise<ErfolgDef[]> {
  // Nacheinander: „Heute“ und die Liga prüfen manchmal gleichzeitig, sonst käme dieselbe Feier zweimal
  const lauf = reihe.then(() => pruefe(now));
  reihe = lauf.catch(() => undefined);
  return lauf;
}

let reihe: Promise<unknown> = Promise.resolve();

async function pruefe(now: Date): Promise<ErfolgDef[]> {
  const [stand, alt] = await Promise.all([ladeStand(), getMeta<Gespeichert>("erfolge")]);
  const heute = dayKey(now);
  const neu = ERFOLGE.filter(d => erreicht(d, stand) && !alt?.[d.id]);
  if (!neu.length && alt) return [];
  const gespeichert: Gespeichert = { ...(alt ?? {}) };
  for (const d of neu) gespeichert[d.id] = heute;
  await putMeta("erfolge", gespeichert);
  return alt ? neu : [];
}

export interface ErfolgEintrag { def: ErfolgDef; am?: string; wert: number }

export async function erfolgeListe(): Promise<ErfolgEintrag[]> {
  const [stand, alt] = await Promise.all([ladeStand(), getMeta<Gespeichert>("erfolge")]);
  return ERFOLGE.map(def => ({ def, am: alt?.[def.id] ?? (erreicht(def, stand) ? "" : undefined), wert: stand[def.wert] }));
}
