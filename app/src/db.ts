import { clear, createStore, delMany, entries, get, getMany, set, setMany, values } from "idb-keyval";
import type { Card as FsrsCard } from "ts-fsrs";
import type { Card, CardFile, CardType } from "./types";

export type Result = "correct" | "wrong" | "playable";
export type CardState = FsrsCard & { lastResult: Result };

const cardsDb = createStore("schach-cards", "cards");
const stateDb = createStore("schach-state", "state");
const metaDb = createStore("schach-meta", "meta");

export async function importCards(file: CardFile): Promise<{ added: number; updated: number }> {
  if (!file || file.version !== 1 || !Array.isArray(file.cards)) {
    throw new Error("Unbekannte Dateiversion – bitte mit dem aktuellen Generator neu erzeugen.");
  }
  const existing = await getMany<Card | undefined>(file.cards.map(c => c.id), cardsDb);
  const updated = existing.filter(Boolean).length;
  await setMany(file.cards.map(c => [c.id, c]), cardsDb);
  return { added: file.cards.length - updated, updated };
}

/** Karten speichern/ersetzen (Lernstand liegt getrennt und bleibt). */
export async function putCards(cards: Card[]): Promise<void> {
  const old = await getMany<Card | undefined>(cards.map(c => c.id), cardsDb);
  await setMany(cards.map((c, i) => [c.id, mergeMistake(old[i], c)]), cardsDb);
}

/** Fehler-Infos zusammenführen: Partien vereinigen, je Zug die höchste Anzahl behalten. */
function mergeMistake(old: Card | undefined, c: Card): Card {
  if (!old?.mistake || !c.mistake) return c;
  const played = new Map(old.mistake.played.map(p => [p.uci, p]));
  for (const p of c.mistake.played) {
    const o = played.get(p.uci);
    if (!o || p.count > o.count) played.set(p.uci, p);
  }
  const games = [...new Set([...old.mistake.games, ...c.mistake.games])];
  return { ...c, gameUrl: games[0] ?? c.gameUrl, mistake: { played: [...played.values()], games } };
}

/** Karten samt Lernstand löschen. */
export async function deleteCards(ids: string[]): Promise<void> {
  await delMany(ids, cardsDb);
  await delMany(ids, stateDb);
}

export async function getCards(filter: { openingName?: string; types?: CardType[] } = {}): Promise<Card[]> {
  const all = await values<Card>(cardsDb);
  return all
    .filter(c => !filter.openingName || c.openingName === filter.openingName)
    .filter(c => !filter.types || filter.types.includes(c.type))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export const getState = (id: string) => get<CardState>(id, stateDb);
export const putState = (id: string, s: CardState) => set(id, s, stateDb);
export async function getStates(): Promise<Map<string, CardState>> {
  return new Map(await entries<string, CardState>(stateDb));
}

export const getMeta = <T>(key: string) => get<T>(key, metaDb);
export const putMeta = (key: string, v: unknown) => set(key, v, metaDb);

export async function clearAll(): Promise<void> {
  await Promise.all([clear(cardsDb), clear(stateDb), clear(metaDb)]);
}

const DATE_KEYS = new Set(["due", "last_review"]);

export async function exportBackup(): Promise<Blob> {
  const data = {
    kind: "schach-trainer-backup", version: 1, exported: new Date().toISOString(),
    cards: await values(cardsDb), state: await entries(stateDb), meta: await entries(metaDb),
  };
  return new Blob([JSON.stringify(data)], { type: "application/json" });
}

export async function importBackup(blob: Blob): Promise<void> {
  const data = JSON.parse(await blob.text(), (k, v) => (DATE_KEYS.has(k) && typeof v === "string" ? new Date(v) : v));
  if (data.kind !== "schach-trainer-backup") throw new Error("Das ist keine Sicherungsdatei des Schach-Trainers.");
  await setMany(data.cards.map((c: Card) => [c.id, c]), cardsDb);
  await setMany(data.state, stateDb);
  await setMany(data.meta, metaDb);
}

export async function storageAvailable(): Promise<boolean> {
  try {
    await set("__probe", 1, metaDb);
    return true;
  } catch {
    return false;
  }
}
