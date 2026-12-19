/**
 * Tagesaufgaben: drei kleine Aufgaben pro Tag, deterministisch aus dem lokalen Datum gewählt.
 * Belohnung sind Blitze (Gutschrift wie bei gelösten Karten, alles bleibt auf dem Gerät).
 */
import { getMeta, putMeta } from "../data/db";
import { loadBlitze } from "./blitze";
import { dayKey } from "./progress";

const KEY = "quests";

export const QUEST_KINDS = ["clean", "cards", "combo", "new"] as const;
export type QuestKind = (typeof QUEST_KINDS)[number];

export interface QuestDef {
  kind: QuestKind;
  n: number;
  reward: number;
}

export interface Quest extends QuestDef {
  progress: number;
  claimed: boolean;
}

export interface QuestDay {
  day: string;
  quests: Quest[];
}

export interface CardEvent {
  /** fehlerfrei gelöst */
  clean: boolean;
  /** aktuelle Serie richtig gelöster Karten */
  combo: number;
  /** die Karte war neu */
  fresh: boolean;
}

/** Je Aufgabenart die möglichen Ziele und die Belohnung in Blitzen. */
export const QUEST_OPTIONS: Record<QuestKind, { ns: readonly number[]; reward: number }> = {
  clean: { ns: [3, 5], reward: 15 },
  cards: { ns: [8, 12], reward: 10 },
  combo: { ns: [4, 6], reward: 20 },
  new: { ns: [2, 3], reward: 10 },
};

export function questText(q: Pick<Quest, "kind" | "n">): string {
  switch (q.kind) {
    case "clean": return `Löse ${q.n} Karten ohne Fehler`;
    case "cards": return `Löse ${q.n} Karten`;
    case "combo": return `Schaffe eine Serie von ×${q.n}`;
    case "new": return `Lerne ${q.n} neue Karten`;
  }
}

/** Einfacher Hash (FNV-1a) für die deterministische Auswahl je Tag. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Drei verschiedene Aufgaben für einen Kalendertag (YYYY-MM-DD), immer gleich gewählt. */
export function dailyQuests(day: string): QuestDef[] {
  let seed = hash(day);
  const kinds: QuestKind[] = [...QUEST_KINDS];
  const out: QuestDef[] = [];
  while (out.length < 3) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    const kind = kinds.splice(seed % kinds.length, 1)[0];
    const def = QUEST_OPTIONS[kind];
    const n = def.ns[(seed >>> 8) % def.ns.length];
    out.push({ kind, n, reward: def.reward });
  }
  return out;
}

function freshDay(day: string): QuestDay {
  return {
    day,
    quests: dailyQuests(day).map(q => ({ ...q, progress: 0, claimed: false })),
  };
}

/** Aufgaben des Tages laden; an einem neuen Tag werden drei neue angelegt. */
export async function loadQuests(now: Date = new Date()): Promise<QuestDay> {
  const day = dayKey(now);
  const saved = await getMeta<QuestDay>(KEY);
  if (saved?.day === day && Array.isArray(saved.quests) && saved.quests.length === 3) {
    return {
      day,
      quests: saved.quests.map(q => ({
        ...q,
        progress: typeof q.progress === "number" && Number.isFinite(q.progress) ? Math.max(0, Math.min(q.n, q.progress)) : 0,
        claimed: !!q.claimed,
      })),
    };
  }
  const next = freshDay(day);
  await putMeta(KEY, next);
  return next;
}

/** Schreibvorgänge nacheinander, damit schnelle Klicks keine Belohnung doppelt gutschreiben. */
let kette: Promise<unknown> = Promise.resolve();
function nacheinander<T>(f: () => Promise<T>): Promise<T> {
  const next = kette.then(f);
  kette = next.catch(() => undefined);
  return next;
}

/** Nach einer gewerteten (gelösten) Karte den Fortschritt der Tagesaufgaben hochzählen. */
export function reportCard(now: Date, ev: CardEvent): Promise<QuestDay> {
  return nacheinander(async () => {
    const data = await loadQuests(now);
    const quests = data.quests.map(q => {
      let progress = q.progress;
      switch (q.kind) {
        case "clean": if (ev.clean) progress++; break;
        case "cards": progress++; break;
        case "combo": progress = Math.max(progress, ev.combo); break;
        case "new": if (ev.fresh) progress++; break;
      }
      return { ...q, progress: Math.min(q.n, progress) };
    });
    const next = { ...data, quests };
    await putMeta(KEY, next);
    return next;
  });
}

/** Fertige Aufgabe abholen: schreibt die Belohnung dem Blitz-Guthaben gut und gibt sie zurück (0, wenn nicht fertig oder schon abgeholt). */
export function claimQuest(now: Date, index: number): Promise<number> {
  return nacheinander(async () => {
    const data = await loadQuests(now);
    const quest = data.quests[index];
    if (!quest || quest.claimed || quest.progress < quest.n) return 0;
    const blitze = await loadBlitze();
    await putMeta("blitze", {
      ...blitze,
      guthaben: blitze.guthaben + quest.reward,
      gesamt: blitze.gesamt + quest.reward,
    });
    await putMeta(KEY, { ...data, quests: data.quests.map((q, i) => i === index ? { ...q, claimed: true } : q) });
    return quest.reward;
  });
}
