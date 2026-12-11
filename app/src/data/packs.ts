/** Kartenpakete von GitHub Pages laden und mit dem Speicher zusammenführen (Design §9.6). */
import { mergePack, validatePack } from "../core/pack";
import { loadSettings, saveSettings } from "../core/settings";
import type { PackIndex } from "../core/types";
import { deleteCards, getCards, getMeta, putCards, putMeta } from "./db";
import { loadNotes } from "./notes";

type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
let fetcher: Fetcher = (input, init) => fetch(input, init);
export const setFetcher = (f: Fetcher) => { fetcher = f; };

const base = () => import.meta.env.BASE_URL;
let timeoutMs = 15000;
export const setFetchTimeout = (ms: number) => { timeoutMs = ms; };

/** JSON aus dem öffentlichen Ordner der App laden, z. B. „packs/index.json“ oder „notes/<slug>.json“. */
export async function getPublicJson(name: string): Promise<unknown> {
  let res: Response;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    res = await fetcher(base() + name, { cache: "no-cache", signal: ctrl.signal });
  } catch {
    throw new Error(ctrl.signal.aborted
      ? "Keine Antwort vom Server – bitte später erneut versuchen."
      : "Keine Internetverbindung – die Karten können gerade nicht geladen werden.");
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new Error(`Die Karten sind noch nicht verfügbar (${res.status}).`);
  try {
    return await res.json();
  } catch {
    throw new Error("Das Kartenpaket ist beschädigt.");
  }
}

export async function fetchIndex(): Promise<PackIndex> {
  const idx = (await getPublicJson("packs/index.json")) as PackIndex;
  if (!idx || idx.version !== 2 || !Array.isArray(idx.entries)) throw new Error("Die Eröffnungsliste ist beschädigt.");
  return idx;
}

async function install(slug: string, hash?: string): Promise<number> {
  const pack = validatePack(await getPublicJson(`packs/${slug}.json`));
  const { upsert, remove } = mergePack(await getCards(slug), pack);
  await putCards(upsert);
  const motifs = (await getCards(slug)).filter(c => c.type === "motif").map(c => c.id);
  await deleteCards(slug, remove.filter(id => !motifs.includes(id)));
  if (hash !== undefined) await putMeta(`pack:${slug}`, hash);
  return upsert.length;
}

type MotifIndex = Record<string, { hash: string; count: number }>;

async function installMotifs(slug: string, index?: MotifIndex): Promise<void> {
  let remote: { hash: string; count: number } | undefined;
  try {
    const data = index ?? await getPublicJson("motifs/index.json") as MotifIndex;
    remote = data?.[slug];
  } catch { return; }
  if (!remote?.hash || remote.hash === await getMeta<string>(`motif:${slug}`)) return;
  try {
    const pack = validatePack(await getPublicJson(`motifs/${slug}.json`));
    const motifPack = { ...pack, cards: pack.cards.filter(c => c.type === "motif") };
    const existing = await getCards(slug);
    const mine = existing.filter(c => c.type === "motif");
    const { upsert, remove } = mergePack(mine, motifPack);
    await putCards(upsert);
    await deleteCards(slug, remove);
    await putMeta(`motif:${slug}`, remote.hash);
  } catch { /* Fehlende oder beschädigte Motive beeinträchtigen das Training nicht. */ }
}

export async function activateEntry(slug: string, knownHash?: string): Promise<{ added: number }> {
  const remote = (await fetchIndex().catch(() => null))?.entries.find(e => e.slug === slug);
  const hash = knownHash ?? remote?.hash;
  const added = await install(slug, hash);
  await installMotifs(slug);
  // Zug-Erklärungen gleich mit ins Gerät (für das Training offline); fehlen sie, geht es ohne weiter.
  if (remote?.notes) await loadNotes(slug, remote.notes);
  const s = await loadSettings();
  if (!s.entries.includes(slug)) await saveSettings({ ...s, entries: [...s.entries, slug] });
  return { added };
}

export async function deactivateEntry(slug: string): Promise<void> {
  const s = await loadSettings();
  await saveSettings({ ...s, entries: s.entries.filter(e => e !== slug) });
}

/** Lädt geänderte Pakete der aktiven Eröffnungen nach; liefert die aktualisierten Slugs. */
export async function refreshPacks(): Promise<string[]> {
  const { entries } = await loadSettings();
  if (!entries.length) return [];
  const idx = await fetchIndex();
  let motifIndex: MotifIndex | undefined;
  try { motifIndex = await getPublicJson("motifs/index.json") as MotifIndex; } catch { /* offline: gespeicherte Motive behalten */ }
  const updated: string[] = [];
  for (const slug of entries) {
    await installMotifs(slug, motifIndex);
    const remote = idx.entries.find(e => e.slug === slug);
    if (remote?.notes) await loadNotes(slug, remote.notes);
    if (!remote?.hash || remote.hash === (await getMeta<string>(`pack:${slug}`))) continue;
    await install(slug, remote.hash);
    updated.push(slug);
  }
  return updated;
}
