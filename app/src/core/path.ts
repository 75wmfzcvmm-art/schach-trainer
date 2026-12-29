/** Der Weg je Eröffnung: Varianten als Stationen, häufigste zuerst (Design 2026-12-11-pfad). */
import { shorterNames } from "./ideas";
import { LEVEL_NAMES, LEVEL_RIGHT_SHARE, levelCompare, withCovered, type Level } from "./levels";
import type { Settings } from "./settings";
import { stageOf } from "./stage";
import type { CardState } from "./state";
import type { Card } from "./types";
import { motifInRange } from "./strength";

export const RARE = "Seltene Abzweigungen";
/** Ab so vielen Grundkarten wird eine Variante eine eigene Station. */
export const MIN_STATION_CARDS = 3;

export interface Station {
  /** Lichess-Name der Variante oder RARE. */
  name: string;
  /** Grundkarten: entscheiden über „offen“ und „gelernt“ (wie der Scheduler neue Karten vergibt). */
  baseIds: string[];
  /** Alle Karten inklusive ähnlicher Stellungen: entscheiden über „sitzt“ und „gemeistert“. */
  cardIds: string[];
  /** Bei Eröffnungen mit Stufen ist jede Stufe eine Station. */
  level?: Level;
}
export type StationStage = "open" | "learned" | "solid" | "mastered";
export type PathBadge = "bronze" | "silver" | "gold" | null;
/** needSolid: so viele Karten der Station davor müssen noch sitzen (bei Stufen: noch gesehen oder richtig gelöst werden). */
export interface StationView { name: string; stage: StationStage; solid: number; mastered: number; total: number; locked: boolean; needSolid?: number }
export interface PathView { stations: StationView[]; current: number | null; badge: PathBadge }

const ORDER: StationStage[] = ["open", "learned", "solid", "mastered"];

/** Die gemeinsame Auswahlregel für Scheduler und Weg. */
export function matchesSelection(c: Card, s: Settings): boolean {
  if (!s.types.includes(c.type)) return false;
  if (c.type === "my_mistake") return true;
  if (!s.entries.includes(c.entry)) return false;
  const chosen = s.variations[c.entry] ?? [];
  return !chosen.length || chosen.some(v => c.variation === v || c.variation.startsWith(`${v},`) || c.variation.startsWith(`${v}:`));
}

/** Auswählbare Karten und davon die neuen (Grundkarte vor ihren ähnlichen Stellungen) – für Scheduler und Weg. */
export function selectable(cards: Card[], real: Map<string, CardState>, s: Settings) {
  const states = withCovered(cards, real);
  const unique = new Map<string, Card>();
  for (const c of cards) if (matchesSelection(c, s) && !unique.has(c.id)) unique.set(c.id, c);
  const pool = [...unique.values()];
  const fresh = pool.filter(c => !states.has(c.id) && (!c.baseId || !unique.has(c.baseId) || states.has(c.baseId)));
  return { pool, fresh };
}

/** Ab so vielen sitzenden Karten (Anteil der Station) öffnet die nächste Station der Eröffnung. */
export const UNLOCK_SHARE = 0.25;
const sits = (id: string, states: Map<string, CardState>) => ["solid", "mastered"].includes(stageOf(states.get(id)));

/** Wie viele sitzende Karten einer Station noch fehlen, bis die nächste aufgeht. */
export function stillNeeded(station: Station, states: Map<string, CardState>): number {
  if (station.level) {
    const seen = station.baseIds.filter(id => states.has(id));
    const right = seen.filter(id => states.get(id)!.lastResult !== "wrong").length;
    return Math.max(station.baseIds.length - seen.length, Math.ceil(station.baseIds.length * LEVEL_RIGHT_SHARE) - right, 0);
  }
  const need = Math.max(1, Math.ceil(station.cardIds.length * UNLOCK_SHARE));
  return Math.max(0, need - station.cardIds.filter(id => sits(id, states)).length);
}

/** Je Eröffnung die Zahl offener Stationen: die erste, jede, wenn ein Viertel der davor sitzt, und jede mit schon geübten Karten. */
function openCounts(cards: Card[], states: Map<string, CardState>, s: Settings): Map<string, number> {
  const counts = new Map<string, number>();
  for (const entry of new Set(cards.map(c => c.entry))) {
    if (!entry) continue;
    const stations = buildStations(cards, entry, s);
    let open = stations.length ? 1 : 0;
    while (open < stations.length && stillNeeded(stations[open - 1], states) === 0) open++;
    stations.forEach((st, i) => { if (st.cardIds.some(id => states.has(id))) open = Math.max(open, i + 1); });
    counts.set(entry, open);
  }
  return counts;
}

/**
 * Welche Stationen für neue Karten offen sind – gemeinsame Regel für Scheduler und Weg; fresh ist dessen frischer Kartenpool.
 * Gibt es in den offenen Stationen nichts Neues mehr, geht die nächste auf (bonus), damit niemand wartet.
 * Nicht bei Stufen: Dort kommen erst die falschen Karten noch einmal (spätestens am nächsten Tag).
 */
export function stationUnlock(cards: Card[], states: Map<string, CardState>, fresh: Card[], s: Settings, ranks: Map<string, number>) {
  const counts = openCounts(cards, withCovered(cards, states), s);
  const rankOf = (c: Card) => ranks.get(c.id) ?? Number.MAX_SAFE_INTEGER;
  const chosen = (c: Card) => (s.variations[c.entry] ?? []).length > 0;
  let bonus = 0;
  const isOpen = (c: Card) => rankOf(c) < (counts.get(c.entry) ?? 0) + (c.level ? 0 : bonus);
  const canIntroduce = (c: Card) => c.type === "motif" ? motifInRange(c, s.strength) : chosen(c) || isOpen(c);
  const deepest = Math.max(0, ...[...ranks.values()]);
  while (bonus <= deepest && !fresh.some(canIntroduce) && fresh.some(c => c.type !== "motif" && !c.level && !chosen(c) && !isOpen(c))) bonus++;
  return { counts, bonus, isOpen, canIntroduce };
}

export function buildStations(cards: Card[], entry: string, s: Settings): Station[] {
  const selected = new Map<string, Card>();
  // Motive (Taktik-Puzzles) sind Übung neben dem Weg, keine Stationen
  for (const c of cards) if (c.entry === entry && c.type !== "motif" && matchesSelection(c, s) && !selected.has(c.id)) selected.set(c.id, c);
  // Wie der Scheduler: jede Karte mit baseId ist eine ähnliche Stellung, auch wenn ihre Grundkarte abgewählt ist
  const bases = [...selected.values()].filter(c => !c.baseId);
  if (bases.some(c => c.level)) return levelStations(bases, [...selected.values()]);
  const count = new Map<string, number>();
  for (const c of bases) count.set(c.variation, (count.get(c.variation) ?? 0) + 1);
  const nameOf = (variation: string) => shorterNames(variation).find(n => (count.get(n) ?? 0) >= MIN_STATION_CARDS) ?? RARE;

  const byName = new Map<string, Station>();
  const stationOfBase = new Map<string, Station>();
  const stationNamed = (name: string) => {
    const station = byName.get(name) ?? { name, baseIds: [], cardIds: [] };
    byName.set(name, station);
    return station;
  };
  for (const c of bases) {
    const station = stationNamed(nameOf(c.variation));
    station.baseIds.push(c.id);
    station.cardIds.push(c.id);
    stationOfBase.set(c.id, station);
  }
  for (const c of selected.values()) {
    if (!c.baseId) continue;
    // Ohne gewählte Grundkarte zählt die ähnliche Stellung zur Station ihrer eigenen Variante
    (stationOfBase.get(c.baseId) ?? stationNamed(nameOf(c.variation))).cardIds.push(c.id);
  }
  return [...byName.values()].sort((a, b) =>
    Number(a.name === RARE) - Number(b.name === RARE) || b.baseIds.length - a.baseIds.length || a.name.localeCompare(b.name));
}

/** Je Stufe eine Station, die Karten darin in der Reihenfolge, in der sie drankommen. */
function levelStations(bases: Card[], all: Card[]): Station[] {
  const compare = levelCompare(all);
  const levelOf = (c: Card): Level => c.level ?? 3;
  return ([1, 2, 3] as const).flatMap(level => {
    const mine = bases.filter(c => levelOf(c) === level).sort(compare);
    const similar = all.filter(c => c.baseId && levelOf(c) === level);
    return mine.length ? [{ name: LEVEL_NAMES[level], level, baseIds: mine.map(c => c.id), cardIds: [...mine, ...similar].map(c => c.id) }] : [];
  });
}

export function stationStage(station: Station, states: Map<string, CardState>): StationStage {
  if (station.baseIds.some(id => !states.has(id))) return "open";
  const stages = station.cardIds.map(id => stageOf(states.get(id)));
  if (stages.every(st => st === "mastered")) return "mastered";
  if (stages.every(st => st === "solid" || st === "mastered")) return "solid";
  return "learned";
}

/** Das Abzeichen richtet sich nach der schwächsten Station. */
export function badgeOf(stages: StationStage[]): PathBadge {
  if (!stages.length) return null;
  const weakest = Math.min(...stages.map(st => ORDER.indexOf(st)));
  return ([null, "bronze", "silver", "gold"] as const)[weakest];
}

export function pathView(cards: Card[], real: Map<string, CardState>, s: Settings, entry: string): PathView {
  const states = withCovered(cards, real);
  const { fresh } = selectable(cards, states, s);
  const ranks = stationRanks(cards, s);
  const { counts, bonus } = stationUnlock(cards, states, fresh, s, ranks);
  const chosen = (s.variations[entry] ?? []).length > 0;
  const built = buildStations(cards, entry, s);
  const stations = built.map((st, i) => {
    const stages = st.cardIds.map(id => stageOf(states.get(id)));
    const begun = st.cardIds.some(id => states.has(id));
    const locked = !begun && !chosen && i >= (counts.get(entry) ?? 0) + (st.level ? 0 : bonus);
    return {
      name: st.name,
      stage: stationStage(st, states),
      solid: stages.filter(x => x === "solid" || x === "mastered").length,
      mastered: stages.filter(x => x === "mastered").length,
      total: st.cardIds.length,
      locked,
      ...(locked && i > 0 ? { needSolid: stillNeeded(built[i - 1], states) } : {}),
    };
  });
  const current = stations.findIndex(st => st.stage === "open" && !st.locked);
  return { stations, current: current < 0 ? null : current, badge: badgeOf(stations.map(st => st.stage)) };
}

/** Kartenid → Index ihrer Station innerhalb ihrer Eröffnung (für die Reihenfolge neuer Karten). */
export function stationRanks(cards: Card[], s: Settings): Map<string, number> {
  const ranks = new Map<string, number>();
  for (const entry of new Set(cards.map(c => c.entry))) {
    if (!entry) continue;
    buildStations(cards, entry, s).forEach((st, i) => { for (const id of st.cardIds) ranks.set(id, i); });
  }
  return ranks;
}

export function stationNames(cards: Card[], s: Settings): Map<string, string> {
  const names = new Map<string, string>();
  for (const entry of new Set(cards.map(c => c.entry))) {
    if (!entry) continue;
    buildStations(cards, entry, s).forEach(st => { for (const id of st.cardIds) names.set(id, st.name); });
  }
  return names;
}
