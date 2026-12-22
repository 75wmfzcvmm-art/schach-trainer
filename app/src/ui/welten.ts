// Welten: jede Eröffnung mit Reise ist eine Welt. Kurzinfo für Training und Rundenende (Konzept: docs/produkt/reisen/konzept.md).
import { signal } from "@preact/signals";
import { journeyProgress, loadJourneyMemory, type JourneyProgress } from "../core/journey";
import { loadSettings } from "../core/settings";
import type { Card } from "../core/types";
import { getCards, getStates } from "../data/db";
import { legPart, type JourneyData } from "./journeyMap";
import { hasJourney, loadJourney } from "./journeys";

/** Eine Zeile über die Welt: wohin die Reise gerade geht. */
export interface WorldLine {
  slug: string;
  /** Name der Reise, z. B. „Von Palermo zum Ätna“. */
  title: string;
  theme: string;
  /** Nächster Ort, null am Ziel. */
  next: string | null;
  /** Karten bis zum nächsten Ort (0 am Ziel). */
  toNext: number;
  /** Anteil der laufenden Etappe, 0 bis 1. */
  part: number;
  reached: number;
  places: number;
}

export function worldLine(slug: string, j: JourneyData, p: JourneyProgress): WorldLine {
  const done = p.reached >= j.places.length;
  return { slug, title: j.from, theme: j.theme ?? "", next: done ? null : j.places[p.reached].name, toNext: p.toNext, part: legPart(p), reached: p.reached, places: j.places.length };
}

/** Eröffnungen mit Reise in der Reihenfolge, in der sie in der Runde zuerst vorkommen. */
export const worldsOf = (cards: Card[]): string[] => [...new Set(cards.map(c => c.entry))].filter(hasJourney);

/** Stand mehrerer Welten jetzt (Welten ohne Daten fallen weg). */
export async function worldProgress(slugs: string[]): Promise<{ slug: string; journey: JourneyData; progress: JourneyProgress }[]> {
  if (!slugs.length) return [];
  const [all, states, settings, memory, journeys] = await Promise.all([getCards(), getStates(), loadSettings(), loadJourneyMemory(), Promise.all(slugs.map(s => loadJourney(s).catch(() => null)))]);
  return slugs.flatMap((slug, i) => {
    const journey = journeys[i];
    return journey ? [{ slug, journey, progress: journeyProgress(all, states, settings, slug, journey.places.length, memory[slug]?.reached ?? 0) }] : [];
  });
}

/** Welten der laufenden Runde (Schlüssel: Eröffnung); die Kopfzeile im Training liest daraus. */
export const trainWorlds = signal<Record<string, WorldLine>>({});

export async function refreshWorlds(slugs: string[]): Promise<void> {
  const now = await worldProgress(slugs);
  if (!now.length) return;
  const next = { ...trainWorlds.value };
  for (const w of now) next[w.slug] = worldLine(w.slug, w.journey, w.progress);
  trainWorlds.value = next;
}

/** Ankunft in einer Runde: der zuletzt erreichte Ort, wenn die Runde einen neuen Ort gebracht hat. */
export function arrival(j: JourneyData, from: JourneyProgress, to: JourneyProgress): string | null {
  return to.reached > from.reached ? j.places[to.reached - 1].name : null;
}
