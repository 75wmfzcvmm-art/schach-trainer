import { dayKey } from "./progress";
import { isMastered } from "./progress";
import type { CardState } from "./state";
import type { Card } from "./types";
import type { Blitze } from "./blitze";
import type { Progress } from "./progress";

export interface WeekTag {
  key: string;
  label: string;
  trainiert: boolean;
}

export interface WeekReview {
  /** 7 Tage, älteste zuerst (heute eingeschlossen). */
  tage: WeekTag[];
  trainingTage: number;
  geloest: number;
  neuGemeistert: number;
  blitze: number;
  staerksteEroeffnung: string | null;
  trainingTageVorwoche: number;
  blitzeVorwoche: number;
}

/** Die 7 lokalen Kalendertage inklusive heute, älteste zuerst. */
function tageDerWoche(heuteKey: string): string[] {
  const [y, m, d] = heuteKey.split("-").map(Number);
  const base = new Date(y, m - 1, d);
  const out: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(base);
    day.setDate(day.getDate() - i);
    out.push(dayKey(day));
  }
  return out;
}

/** Die 7 Kalendertage der Vorwoche, älteste zuerst. */
function tageDerVorwoche(heuteKey: string): string[] {
  const [y, m, d] = heuteKey.split("-").map(Number);
  const base = new Date(y, m - 1, d);
  base.setDate(base.getDate() - 7);
  const out: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(base);
    day.setDate(day.getDate() - i);
    out.push(dayKey(day));
  }
  return out;
}

const WEEKDAY = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** Wochenrückblick: reine Auswertung der letzten 7 Tage. */
export function weekReview(
  now: Date,
  states: Map<string, CardState>,
  cards: Card[],
  progress: Progress,
  blitze?: Blitze,
): WeekReview {
  const heuteKey = dayKey(now);
  const woche = tageDerWoche(heuteKey);
  const vorwoche = tageDerVorwoche(heuteKey);
  const wocheSet = new Set(woche);
  const trainingTage = new Set(progress.days ?? []);

  /** Tagespunkte Mo–So mit Trainings-Info. */
  const tage: WeekTag[] = woche.map(key => {
    const d = new Date(`${key}T12:00:00`);
    return { key, label: WEEKDAY[d.getDay()], trainiert: trainingTage.has(key) };
  });

  /** Gelöste Karten in der Woche (unique, nach last_review). */
  const geloestIds = new Set<string>();
  /** Neu gemeistert: aktuell gemeistert und in der Woche wiederholt. */
  const neuGemeistertIds = new Set<string>();
  /** Gemeisterte Karten gruppiert nach Eröffnung. */
  const masteredByOpening = new Map<string, number>();

  for (const [id, s] of states) {
    const reviewKey = s.last_review ? dayKey(s.last_review) : null;
    if (reviewKey && wocheSet.has(reviewKey)) {
      geloestIds.add(id);
      if (isMastered(s)) neuGemeistertIds.add(id);
    }
    if (isMastered(s)) {
      const c = cards.find(card => card.id === id);
      if (c?.entry) {
        masteredByOpening.set(c.openingName, (masteredByOpening.get(c.openingName) ?? 0) + 1);
      }
    }
  }

  /** Gesammelte Blitze (Feld g je Tag). */
  let blitzeDieseWoche = 0;
  let blitzeVorwoche = 0;
  if (blitze) {
    for (const key of woche) {
      const t = blitze.tage[key];
      if (t) blitzeDieseWoche += t.g;
    }
    for (const key of vorwoche) {
      const t = blitze.tage[key];
      if (t) blitzeVorwoche += t.g;
    }
  }

  /** Stärkste Eröffnung: die mit den meisten gemeisterten Karten. */
  let staerkste: string | null = null;
  let maxCount = 0;
  for (const [name, count] of masteredByOpening) {
    if (count > maxCount) {
      maxCount = count;
      staerkste = name;
    }
  }

  return {
    tage,
    trainingTage: tage.filter(t => t.trainiert).length,
    geloest: geloestIds.size,
    neuGemeistert: neuGemeistertIds.size,
    blitze: blitzeDieseWoche,
    staerksteEroeffnung: staerkste,
    trainingTageVorwoche: vorwoche.filter(key => trainingTage.has(key)).length,
    blitzeVorwoche,
  };
}
