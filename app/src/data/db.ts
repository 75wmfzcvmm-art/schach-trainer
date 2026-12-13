/** IndexedDB-Speicher (Karten je Eintrag+ID, Lernstand je ID, Meta). Fällt bei Fehlern auf Arbeitsspeicher zurück. */
import { signal } from "@preact/signals";
import { deleteDB, openDB, type IDBPDatabase } from "idb";
import type { CardState } from "../core/state";
import type { Card } from "../core/types";

export type { CardState, Result } from "../core/state";

const NAME = "muster-trainer";
const key = (entry: string, id: string) => `${entry}:${id}`;

/** false = Speicher nicht verfügbar; die App läuft dann ohne zu speichern. */
export const dbAvailable = signal(true);

interface Backend {
  get<T>(store: string, k: string): Promise<T | undefined>;
  put(store: string, k: string, v: unknown): Promise<void>;
  del(store: string, k: string): Promise<void>;
  all<T>(store: string): Promise<[string, T][]>;
}

/** IndexedDB; schlägt ein Schreiben fehl (Speicher voll), landet es im Arbeitsspeicher und Lesen sieht es trotzdem. */
function idbBackend(db: IDBPDatabase): Backend {
  const overlay = new Map<string, Map<string, unknown>>();
  const deleted = new Map<string, Set<string>>();
  const ov = (s: string) => overlay.get(s) ?? overlay.set(s, new Map()).get(s)!;
  const del = (s: string) => deleted.get(s) ?? deleted.set(s, new Set()).get(s)!;
  const fallback = () => { dbAvailable.value = false; };
  return {
    get: async <T,>(s: string, k: string) => {
      if (del(s).has(k)) return undefined;
      if (ov(s).has(k)) return structuredClone(ov(s).get(k)) as T;
      return db.get(s, k) as Promise<T | undefined>;
    },
    put: async (s, k, v) => {
      try { await db.put(s, v, k); ov(s).delete(k); } catch { fallback(); ov(s).set(k, structuredClone(v)); }
      del(s).delete(k);
    },
    del: async (s, k) => {
      ov(s).delete(k);
      try { await db.delete(s, k); } catch { fallback(); del(s).add(k); }
    },
    all: async <T,>(s: string) => {
      const tx = db.transaction(s);
      const [keys, values] = await Promise.all([tx.store.getAllKeys(), tx.store.getAll()]);
      const merged = new Map(keys.map((k, i) => [String(k), values[i] as T]));
      for (const [k, v] of ov(s)) merged.set(k, structuredClone(v) as T);
      for (const k of del(s)) merged.delete(k);
      return [...merged.entries()];
    },
  };
}

function memoryBackend(): Backend {
  const stores = new Map<string, Map<string, unknown>>();
  const s = (n: string) => stores.get(n) ?? stores.set(n, new Map()).get(n)!;
  return {
    get: async <T,>(n: string, k: string) => structuredClone(s(n).get(k)) as T | undefined,
    put: async (n, k, v) => { s(n).set(k, structuredClone(v)); },
    del: async (n, k) => { s(n).delete(k); },
    all: async <T,>(n: string) => [...s(n).entries()].map(([k, v]) => [k, structuredClone(v) as T]),
  };
}

type Opener = () => Promise<IDBPDatabase>;
const defaultOpener: Opener = () => openDB(NAME, 1, {
  upgrade(db) {
    db.createObjectStore("cards");
    db.createObjectStore("states");
    db.createObjectStore("meta");
  },
  // Ein anderer Tab (oder ein Test) will die Datenbank ändern/löschen: Verbindung freigeben.
  blocking(_current, _blocked, event) {
    (event.target as IDBDatabase).close();
    openedDb = null;
    backend = null;
  },
});
let opener: Opener = defaultOpener;
let backend: Promise<Backend> | null = null;
let openedDb: IDBPDatabase | null = null;

export function setDbOpener(o: Opener | null): void { opener = o ?? defaultOpener; }

function db(): Promise<Backend> {
  // Safari (privater Tab, Cookies blockiert) wirft schon beim Aufruf von open(): auch das führt in den Arbeitsspeicher.
  backend ??= Promise.resolve().then(() => opener()).then(d => { openedDb = d; dbAvailable.value = true; return idbBackend(d); }, () => {
    dbAvailable.value = false;
    return memoryBackend();
  });
  return backend;
}

/** Datenbanken der Vorgänger-App (siehe migrate.ts); „Alle Daten löschen“ entfernt sie mit. */
const OLD_DB_NAMES = ["schach-cards", "schach-state", "schach-meta"] as const;

/** „Alle meine Daten löschen“: Lernstand, Karten, Einstellungen und Altdaten. Danach neu laden. */
export async function deleteAllLocalData(): Promise<void> {
  await resetDb();
  await Promise.all(OLD_DB_NAMES.map(n => deleteDB(n)));
}

/** Nur für Tests: alles löschen und neu öffnen. */
export async function resetDb(): Promise<void> {
  openedDb?.close();
  openedDb = null;
  backend = null;
  dbAvailable.value = true;
  await deleteDB(NAME);
}

export async function getCards(entry?: string): Promise<Card[]> {
  const all = await (await db()).all<Card>("cards");
  return all.filter(([k]) => entry === undefined || k.startsWith(`${entry}:`)).map(([, c]) => c);
}

export async function putCards(cards: Card[]): Promise<void> {
  const b = await db();
  for (const c of cards) await b.put("cards", key(c.entry, c.id), c);
}

export async function deleteCards(entry: string, ids: string[]): Promise<void> {
  const b = await db();
  for (const id of ids) await b.del("cards", key(entry, id));
}

export const getState = async (id: string) => (await db()).get<CardState>("states", id);
export const putState = async (id: string, s: CardState) => (await db()).put("states", id, s);
export async function getStates(): Promise<Map<string, CardState>> {
  return new Map(await (await db()).all<CardState>("states"));
}

export const getMeta = async <T,>(k: string) => (await db()).get<T>("meta", k);
export const putMeta = async (k: string, v: unknown) => (await db()).put("meta", k, v);
export const deleteMeta = async (k: string) => (await db()).del("meta", k);

export async function storageStatus(): Promise<{ persisted: boolean; usage?: number; quota?: number }> {
  const sm = typeof navigator !== "undefined" ? navigator.storage : undefined;
  const persisted = (await sm?.persisted?.()) ?? false;
  const est = await sm?.estimate?.();
  return { persisted, usage: est?.usage, quota: est?.quota };
}

export async function requestPersist(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
