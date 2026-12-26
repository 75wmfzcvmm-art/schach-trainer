/** Sicherung als Datei: Lernstand, eigene Karten (Meine Fehler), Einstellungen, Fortschritt (Design §9.6). */
import { getCards, getMeta, getState, getStates, putCards, putMeta, putState, type CardState } from "../data/db";
import { loadLessonsDone, restoreLessonsDone } from "./lessons";
import { loadJourneyMemory, mergeJourneyMemory, type JourneyMemory } from "./journey";
import { loadSettings, saveSettings, withCurrentTypes, type Settings } from "./settings";
import { applyMigration, migrateOld, parseOldBackup } from "./migrate";
import { mergeProgress, type Progress } from "./progress";
import { loadBlitze, restoreBlitze, type Blitze } from "./blitze";
import { loadSkins, restoreSkins, type SkinState } from "./skins";
import { ladeBlockierte, restoreBlockierte, type Blockiert } from "./melden";
import type { PackIndexEntry } from "./types";
import type { Card } from "./types";

export interface ImportReport { states: number; mistakes: number; settings: boolean }

interface BackupV2 {
  kind: "muster-trainer-backup";
  version: 2;
  exported: string;
  states: [string, CardState][];
  mistakes: Card[];
  settings: Settings;
  progress: Progress;
  /** Eintrag in der Rangliste (geheime Kennung), damit er mit dem Gerät nicht verloren geht. */
  player?: unknown;
  /** Erledigte Grundlagen-Lektionen. */
  lessonsDone?: string[];
  /** Erreichte Orte der Reisen (fehlt in älteren Sicherungen). */
  journeys?: JourneyMemory;
  /** Blitze: Guthaben, insgesamt gesammelt, Grundwerte je Tag. */
  blitze?: Blitze;
  /** Gekaufte und angelegte Figuren-Skins. */
  skins?: SkinState;
  /** In der Rangliste blockierte Spieler. */
  blockiert?: Blockiert[];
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
    player: (await getMeta("player")) ?? null,
    lessonsDone: await loadLessonsDone(),
    journeys: await loadJourneyMemory(),
    blitze: await loadBlitze(),
    skins: await loadSkins(),
    blockiert: await ladeBlockierte(),
  };
  await putMeta("lastBackup", data.exported);
  return new Blob([JSON.stringify(data)], { type: "application/json" });
}

const reviewTime = (s?: CardState) => (s?.last_review ? new Date(s.last_review).getTime() : -1);

type Rows = [string, unknown][];
interface Rescue { kind: "muster-trainer-rescue"; databases: Record<string, Record<string, Rows>> }

/** Rettungsdatei des Startschutzes: neue Daten wie Sicherung v2, alte Datenbanken wie Sicherung v1. */
async function importRescue(r: Rescue, getCatalog?: () => Promise<PackIndexEntry[]>): Promise<ImportReport> {
  const dbs = r.databases ?? {};
  const total: ImportReport = { states: 0, mistakes: 0, settings: false };
  const mine = dbs["muster-trainer"];
  if (mine) {
    const meta = new Map(mine.meta ?? []);
    const rep = await importBackup({
      kind: "muster-trainer-backup", version: 2, exported: "",
      states: mine.states ?? [],
      mistakes: (mine.cards ?? []).map(([, c]) => c as Card).filter(c => c.type === "my_mistake"),
      settings: meta.get("settings"), progress: meta.get("progress") ?? { days: [] },
    });
    total.states += rep.states; total.mistakes += rep.mistakes; total.settings = rep.settings;
  }
  if (dbs["schach-state"] || dbs["schach-cards"]) {
    const rep = await importBackup({
      kind: "schach-trainer-backup", version: 1,
      cards: (dbs["schach-cards"]?.cards ?? []).map(([, c]) => c),
      state: dbs["schach-state"]?.state ?? [], meta: dbs["schach-meta"]?.meta ?? [],
    }, getCatalog);
    total.states += rep.states; total.mistakes += rep.mistakes; total.settings ||= rep.settings;
  }
  return total;
}

export async function importBackup(json: unknown, getCatalog?: () => Promise<PackIndexEntry[]>): Promise<ImportReport> {
  if ((json as { kind?: string })?.kind === "muster-trainer-rescue") return importRescue(json as Rescue, getCatalog);
  if ((json as { kind?: string })?.kind === "schach-trainer-backup") {
    const catalog = await (getCatalog?.() ?? import("../data/packs").then(m => m.fetchIndex()).then(i => i.entries)).catch(() => []);
    const r = await applyMigration(await migrateOld(parseOldBackup(json), catalog));
    return { ...r, settings: true };
  }
  const b = json as Partial<BackupV2>;
  if (b?.kind !== "muster-trainer-backup" || b.version !== 2) {
    throw new Error("Diese Datei ist keine Sicherung von Zugzy.");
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
    await saveSettings({ ...current, ...withCurrentTypes(b.settings), entries: [...new Set([...current.entries, ...b.settings.entries])] });
    settings = true;
  }
  const progress = (await getMeta<Progress>("progress")) ?? { days: [] };
  await putMeta("progress", mergeProgress(progress, b.progress));
  if (b.player && !(await getMeta("player"))) await putMeta("player", b.player);
  await restoreLessonsDone(b.lessonsDone);
  await mergeJourneyMemory(b.journeys);
  if (b.blitze) await restoreBlitze(b.blitze);
  if (b.skins) await restoreSkins(b.skins);
  await restoreBlockierte(b.blockiert);
  return { states, mistakes: mistakes.length, settings };
}
