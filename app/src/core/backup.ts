/** Sicherung als Datei: Lernstand, eigene Karten (Meine Fehler), Einstellungen, Fortschritt (Design §9.6). */
import { getCards, getMeta, getState, getStates, putCards, putMeta, putState, type CardState } from "../data/db";
import { loadSettings, saveSettings, type Settings } from "./settings";
import { applyMigration, migrateOld, parseOldBackup } from "./migrate";
import type { PackIndexEntry } from "./types";
import type { Card } from "./types";

export interface Progress { days: string[] }
export interface ImportReport { states: number; mistakes: number; settings: boolean }

interface BackupV2 {
  kind: "muster-trainer-backup";
  version: 2;
  exported: string;
  states: [string, CardState][];
  mistakes: Card[];
  settings: Settings;
  progress: Progress;
}

const DATE_KEYS = ["due", "last_review", "introduced"] as const;

function reviveState(s: CardState): CardState {
  const out = { ...s } as Record<string, unknown>;
  for (const k of DATE_KEYS) if (typeof out[k] === "string") out[k] = new Date(out[k] as string);
  return out as unknown as CardState;
}

export async function exportBackup(): Promise<Blob> {
  const data: BackupV2 = {
    kind: "muster-trainer-backup",
    version: 2,
    exported: new Date().toISOString(),
    states: [...(await getStates()).entries()],
    mistakes: (await getCards("")).filter(c => c.type === "my_mistake"),
    settings: await loadSettings(),
    progress: (await getMeta<Progress>("progress")) ?? { days: [] },
  };
  await putMeta("lastBackup", data.exported);
  return new Blob([JSON.stringify(data)], { type: "application/json" });
}

const reviewTime = (s?: CardState) => (s?.last_review ? new Date(s.last_review).getTime() : -1);

export async function importBackup(json: unknown, getCatalog?: () => Promise<PackIndexEntry[]>): Promise<ImportReport> {
  if ((json as { kind?: string })?.kind === "schach-trainer-backup") {
    const catalog = await (getCatalog?.() ?? import("../data/packs").then(m => m.fetchIndex()).then(i => i.entries)).catch(() => []);
    const r = await applyMigration(await migrateOld(parseOldBackup(json), catalog));
    return { ...r, settings: true };
  }
  const b = json as Partial<BackupV2>;
  if (b?.kind !== "muster-trainer-backup" || b.version !== 2) {
    throw new Error("Diese Datei ist keine Sicherung des Muster-Trainers.");
  }
  let states = 0;
  for (const [id, raw] of b.states ?? []) {
    const incoming = reviveState(raw);
    if (reviewTime(incoming) >= reviewTime(await getState(id))) {
      await putState(id, incoming);
      states++;
    }
  }
  const mistakes = (b.mistakes ?? []).filter(c => c.type === "my_mistake");
  await putCards(mistakes);
  let settings = false;
  if (b.settings) {
    const current = await loadSettings();
    await saveSettings({ ...current, ...b.settings, entries: [...new Set([...current.entries, ...b.settings.entries])] });
    settings = true;
  }
  const progress = (await getMeta<Progress>("progress")) ?? { days: [] };
  await putMeta("progress", { days: [...new Set([...progress.days, ...(b.progress?.days ?? [])])].sort() });
  return { states, mistakes: mistakes.length, settings };
}
