/** Der Weg je Eröffnung: Varianten als Stationen, häufigste zuerst (Design 2026-12-11-pfad). */
import { shorterNames } from "./ideas";
import { matchesSelection } from "./scheduler";
import type { Settings } from "./settings";
import { stageOf } from "./stage";
import type { CardState } from "./state";
import type { Card } from "./types";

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
export interface StationView { name: string; stage: StationStage; solid: number; mastered: number; total: number }
export interface PathView { stations: StationView[]; current: number | null; badge: PathBadge }

const ORDER: StationStage[] = ["open", "learned", "solid", "mastered"];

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
  const stations = buildStations(cards, entry, s).map(st => {
    const stages = st.cardIds.map(id => stageOf(states.get(id)));
    return {
      name: st.name,
      stage: stationStage(st, states),
      solid: stages.filter(x => x === "solid" || x === "mastered").length,
      mastered: stages.filter(x => x === "mastered").length,
      total: st.cardIds.length,
    };
  });
  const current = stations.findIndex(st => st.stage === "open");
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
