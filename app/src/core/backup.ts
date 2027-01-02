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

async function collect(): Promise<BackupV2> {
  return {
    kind: "muster-trainer-backup",
    version: 2,
    exported: new Date().toISOString(),
    states: [...(await getStates()).entries()],
    mistakes: (await getCards("")).filter(c => c.type === "my_mistake"),
    settings: await loadSettings(),
    progress: (await getMeta<Progress>("progress")) ?? { days: [] },
    lessonsDone: await loadLessonsDone(),
    journeys: await loadJourneyMemory(),
    blitze: await loadBlitze(),
    skins: await loadSkins(),
    blockiert: await ladeBlockierte(),
  };
}

export async function exportBackup(): Promise<Blob> {
  const player = await getMeta<{ id: string } | null>("player");
  // Mit dem Konto verbunden: Der Eintrag kommt beim Anmelden zurück, seine Geheimkennung gehört nicht in die Datei.
  const linked = !!player && (await getMeta<{ player?: string } | null>("session"))?.player === player.id;
  const data: BackupV2 = { ...(await collect()), player: linked ? null : player ?? null };
  await putMeta("lastBackup", data.exported);
  return new Blob([JSON.stringify(data)], { type: "application/json" });
}

/** Für die Sicherung im Konto: ohne Geheimkennung der Rangliste und ohne blockierte Spieler (davon erfährt der Server nichts). */
export async function cloudBackup(): Promise<Omit<BackupV2, "player" | "blockiert" | "exported">> {
  const { blockiert: _b, exported: _e, ...data } = await collect();
  return data;
}

/** Ist auf diesem Gerät schon gelernt worden? */
export async function hasProgress(): Promise<boolean> {
  return (await getStates()).size > 0 || (await loadBlitze()).gesamt > 0 || (await loadSkins()).owned.length > 0
    || Object.values(await loadJourneyMemory()).some(j => j.reached > 0) || ((await getMeta<Progress>("progress"))?.days.length ?? 0) > 0 || (await loadLessonsDone()).length > 0
    || (await getCards("")).some(c => c.type === "my_mistake");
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
      player: meta.get("player") ?? undefined, lessonsDone: meta.get("lessonsDone"), journeys: meta.get("journeys"),
      blitze: meta.get("blitze"), skins: meta.get("skins"), blockiert: meta.get("lbBlockiert"),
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
  // Beschädigte Einträge überspringen, statt mitten im Einspielen abzubrechen.
  for (const [id, raw] of (b.states ?? []).filter(e => Array.isArray(e) && typeof e[0] === "string" && !!e[1] && typeof e[1] === "object")) {
    const incoming = reviveState(raw);
    if (reviewTime(incoming) >= reviewTime(await getState(id))) {
      await putState(id, incoming);
      states++;
    }
  }
  const mistakes = (b.mistakes ?? []).filter(c => c?.type === "my_mistake" && typeof c.id === "string" && typeof c.fen === "string" && Array.isArray(c.solution));
  await putCards(mistakes);
  let settings = false;
  if (b.settings) {
    const current = await loadSettings();
    await saveSettings({ ...current, ...withCurrentTypes(b.settings), entries: [...new Set([...current.entries, ...(Array.isArray(b.settings.entries) ? b.settings.entries : [])])] });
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
