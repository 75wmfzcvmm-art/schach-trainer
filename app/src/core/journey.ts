// Reisen: macht aus den Stationen einer Eröffnung eine Reise mit festen Orten (Entwurf: docs/produkt/reisen/konzept.md).
import { buildStations, pathView, RARE } from "./path";
import { germanVariant } from "./names";
import { stageOf } from "./stage";
import type { Settings } from "./settings";
import type { CardState } from "./state";
import type { Card } from "./types";
import { getMeta, putMeta } from "../data/db";

/** Orte liegen bei festen Anteilen der Grundkarten (Prozent); erste Etappen kurz, der letzte Ort bei 95 %. */
export const PLACE_SHARES: Record<number, number[]> = {
  3: [20, 55, 95],
  4: [12, 35, 63, 95],
  5: [10, 28, 48, 70, 95],
  6: [8, 20, 36, 54, 74, 95],
};

export type PlaceStatus = "learned" | "solid" | "mastered" | "next" | "later" | "locked";
/** unlockAt: veraltet, immer null. needSolid: so viele Karten der Station davor müssen noch sitzen, bevor der Ort aufgeht. */
export interface JourneyPlace { at: number; status: PlaceStatus; learn: string[]; unlockAt: number | null; needSolid?: number }
export interface JourneyProgress {
  total: number;
  seen: number;
  /** Anzahl erreichter Orte; sinkt nie unter den gemerkten Stand. */
  reached: number;
  /** Karten bis zum nächsten Ort (0 am Ziel). */
  toNext: number;
  places: JourneyPlace[];
  /** Grundkarten in Reisereihenfolge (ohne seltene Abzweigungen). */
  order: string[];
}

/** Karten, nach denen jeder Ort erreicht ist (aufgerundet, mindestens eine Karte mehr als der Ort davor, höchstens alle, nie 0). */
export function placeTargets(total: number, count: number): number[] {
  const shares = PLACE_SHARES[count];
  if (!shares) throw new Error(`Keine Anteile für ${count} Orte`);
  const out: number[] = [];
  for (const share of shares) out.push(Math.max(1, Math.min(total, Math.max(Math.ceil(total * share / 100), (out.at(-1) ?? 0) + 1))));
  return out;
}

export function journeyProgress(cards: Card[], states: Map<string, CardState>, s: Settings, entry: string, placeCount: number, remembered = 0): JourneyProgress {
  const stations = buildStations(cards, entry, s);
  const views = pathView(cards, states, s, entry).stations;
  const route = stations.map((st, i) => ({ st, view: views[i] })).filter(x => x.st.name !== RARE);
  const order = route.flatMap(x => x.st.baseIds);
  const stationOf = new Map(route.flatMap(x => x.st.baseIds.map(id => [id, x] as const)));
  const total = order.length;
  const seen = order.filter(id => states.has(id)).length;
  const targets = placeTargets(total, placeCount);
  const reached = Math.max(Math.min(remembered, placeCount), targets.filter(t => seen >= t).length);

  const places = targets.map((at, i): JourneyPlace => {
    const ids = order.slice(i ? targets[i - 1] : 0, at);
    const legs = [...new Set(ids.map(id => stationOf.get(id)!))];
    const learn = [...new Set(legs.map(x => germanVariant(x.st.name)))];
    const lockedLegs = legs.filter(x => x.view.locked);
    const needSolid = lockedLegs.length ? Math.max(...lockedLegs.map(x => x.view.needSolid ?? 0)) : undefined;
    return { at, learn, unlockAt: null, ...(needSolid === undefined ? {} : { needSolid }), status: statusOf(i, ids, states, reached, lockedLegs.length > 0) };
  });
  return { total, seen, reached, toNext: reached < placeCount ? Math.max(0, targets[reached] - seen) : 0, places, order };
}

function statusOf(i: number, ids: string[], states: Map<string, CardState>, reached: number, locked: boolean): PlaceStatus {
  if (i < reached) {
    const stages = ids.map(id => stageOf(states.get(id)));
    if (stages.length && stages.every(x => x === "mastered")) return "mastered";
    if (stages.length && stages.every(x => x === "solid" || x === "mastered")) return "solid";
    return "learned";
  }
  if (locked) return "locked";
  return i === reached ? "next" : "later";
}

/** Gemerkter Stand je Eröffnung: erreichte Orte („erreicht bleibt erreicht“) und bis wohin die Ankunft schon gezeigt wurde. */
export interface JourneyMemo { reached: number; shown: number }
export type JourneyMemory = Record<string, JourneyMemo>;
const KEY = "journeys";

const count = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x >= 0 ? x : null);
function clean(raw: unknown): JourneyMemory {
  if (!raw || typeof raw !== "object") return {};
  const out: JourneyMemory = {};
  for (const [slug, v] of Object.entries(raw as Record<string, unknown>)) {
    const o = v as Partial<Record<keyof JourneyMemo, unknown>> | null;
    const reached = count(o?.reached), shown = count(o?.shown);
    if (reached !== null && shown !== null) out[slug] = { reached, shown };
  }
  return out;
}

export async function loadJourneyMemory(): Promise<JourneyMemory> {
  return clean(await getMeta<unknown>(KEY));
}

/** Übernimmt einen Stand; beide Zahlen wachsen nur (Maximum), damit Wiederherstellen nie Orte wegnimmt. */
export async function mergeJourneyMemory(incoming: unknown): Promise<void> {
  const now = await loadJourneyMemory();
  const merged: JourneyMemory = { ...now };
  for (const [slug, v] of Object.entries(clean(incoming)))
    merged[slug] = { reached: Math.max(v.reached, now[slug]?.reached ?? 0), shown: Math.max(v.shown, now[slug]?.shown ?? 0) };
  if (JSON.stringify(merged) !== JSON.stringify(now)) await putMeta(KEY, merged);
}

export function rememberJourney(slug: string, memo: JourneyMemo): Promise<void> {
  return mergeJourneyMemory({ [slug]: memo });
}
