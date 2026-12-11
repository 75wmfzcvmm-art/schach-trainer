/** Der Weg je Eröffnung: Varianten als Stationen, häufigste zuerst (Design 2026-12-11-pfad). */
import { shorterNames } from "./ideas";
import type { Settings } from "./settings";
import { stageOf } from "./stage";
import type { CardState } from "./state";
import type { Card } from "./types";
import { motifInRange, rareUnlocked, unlockedStationCount } from "./strength";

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
}
export type StationStage = "open" | "learned" | "solid" | "mastered";
export type PathBadge = "bronze" | "silver" | "gold" | null;
export interface StationView { name: string; stage: StationStage; solid: number; mastered: number; total: number; locked: boolean; unlockAt: number | null }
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
export function selectable(cards: Card[], states: Map<string, CardState>, s: Settings) {
  const unique = new Map<string, Card>();
  for (const c of cards) if (matchesSelection(c, s) && !unique.has(c.id)) unique.set(c.id, c);
  const pool = [...unique.values()];
  const fresh = pool.filter(c => !states.has(c.id) && (!c.baseId || !unique.has(c.baseId) || states.has(c.baseId)));
  return { pool, fresh };
}

/** Gleicht die Stations- und Selten-Freigabe exakt an buildSession an; fresh ist dessen frischer Kartenpool. */
export function stationUnlock(fresh: Card[], s: Settings, ranks: Map<string, number>, names: Map<string, string>) {
  let allowedStations = unlockedStationCount(s.strength);
  let rareOpen = rareUnlocked(s.strength);
  const canIntroduce = (c: Card) => {
    if (c.type === "motif") return motifInRange(c, s.strength);
    if ((s.variations[c.entry] ?? []).length) return true;
    const rank = ranks.get(c.id) ?? Number.MAX_SAFE_INTEGER;
    return rank < allowedStations && (names.get(c.id) !== RARE || rareOpen);
  };
  while (!fresh.some(canIntroduce) && allowedStations < Infinity) {
    if (fresh.some(c => c.type !== "motif" && !(s.variations[c.entry] ?? []).length && (ranks.get(c.id) ?? Number.MAX_SAFE_INTEGER) >= allowedStations)) allowedStations++;
    else { rareOpen = true; break; }
  }
  return { allowedStations, rareOpen };
}

function unlockAt(rank: number, name: string): number | null {
  if (name === RARE) return 1600;
  if (rank < 2) return null;
  if (rank < 4) return 1000;
  if (rank < 6) return 1200;
  if (rank < 10) return 1400;
  return 1600;
}

export function buildStations(cards: Card[], entry: string, s: Settings): Station[] {
  const selected = new Map<string, Card>();
  // Motive (Taktik-Puzzles) sind Übung neben dem Weg, keine Stationen
  for (const c of cards) if (c.entry === entry && c.type !== "motif" && matchesSelection(c, s) && !selected.has(c.id)) selected.set(c.id, c);
  // Wie der Scheduler: jede Karte mit baseId ist eine ähnliche Stellung, auch wenn ihre Grundkarte abgewählt ist
  const bases = [...selected.values()].filter(c => !c.baseId);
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

export function pathView(cards: Card[], states: Map<string, CardState>, s: Settings, entry: string): PathView {
  const { fresh } = selectable(cards, states, s);
  const ranks = stationRanks(cards, s), names = stationNames(cards, s);
  const { allowedStations, rareOpen } = stationUnlock(fresh, s, ranks, names);
  const chosen = (s.variations[entry] ?? []).length > 0;
  const stations = buildStations(cards, entry, s).map(st => {
    const stages = st.cardIds.map(id => stageOf(states.get(id)));
    const rank = ranks.get(st.cardIds[0]) ?? Number.MAX_SAFE_INTEGER;
    const at = unlockAt(rank, st.name);
    const begun = st.cardIds.some(id => states.has(id));
    const openByRule = chosen || rank < allowedStations && (st.name !== RARE || rareOpen);
    const locked = !begun && !openByRule;
    return {
      name: st.name,
      stage: stationStage(st, states),
      solid: stages.filter(x => x === "solid" || x === "mastered").length,
      mastered: stages.filter(x => x === "mastered").length,
      total: st.cardIds.length,
      locked,
      unlockAt: locked ? at : null,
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
