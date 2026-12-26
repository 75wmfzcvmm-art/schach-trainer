/**
 * Lernstand im Konto sichern und auf andere Geräte bringen (supabase/account.sql: acct_load, acct_save).
 * Jede Sicherung baut auf einer Versionsnummer auf. Hat ein anderes Gerät inzwischen gesichert, wird erst zusammengeführt.
 * Netzfehler bleiben still, der nächste Anlass versucht es erneut.
 */
import { signal } from "@preact/signals";
import { accountRpc, readySession } from "./account";
import { accountsEnabled } from "./auth";
import { cloudBackup, hasProgress, importBackup } from "./backup";
import { loadSettings } from "./settings";
import { getMeta, putMeta } from "../data/db";

/** Auf diesem Gerät liegt schon ein anderer Lernstand: Erst fragen, denn Zusammenführen lässt sich nicht zurücknehmen. */
export const syncChoice = signal(false);
/** Zählt hoch, wenn Lernstand von einem anderen Gerät dazugekommen ist. */
export const syncedIn = signal(0);

let timer: ReturnType<typeof setTimeout> | undefined;
export function pushProgress(): void {
  if (!accountsEnabled()) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { void syncNow(); }, 5000);
}
/** App geht in den Hintergrund: eine wartende Sicherung sofort losschicken. */
export function flushProgress(): void {
  if (timer) void syncNow();
}

let running: Promise<void> | null = null;
let again: { pull: boolean; merge: boolean } | null = null;
/** `pull`: auch nachsehen, ob es Neues gibt. `merge`: Die Person hat dem Zusammenführen zugestimmt. */
export function syncNow(opts: { pull?: boolean; merge?: boolean } = {}): Promise<void> {
  const want = { pull: !!opts.pull, merge: !!opts.merge };
  if (running) {
    again = { pull: want.pull || !!again?.pull, merge: want.merge || !!again?.merge };
    return running;
  }
  if (timer) { clearTimeout(timer); timer = undefined; }
  const loop = async (o: typeof want): Promise<void> => {
    await sync(o).catch(() => undefined);
    const next = again; again = null;
    if (next) await loop(next);
  };
  return (running = loop(want).finally(() => { running = null; }));
}

interface Remote { rev: number; data?: Record<string, unknown> }

async function sync({ pull, merge }: { pull: boolean; merge: boolean }): Promise<void> {
  if (!accountsEnabled()) return;
  const s = await readySession();
  if (!s) { syncChoice.value = false; return; }
  const lastUser = await getMeta<string | null>("syncUser");
  if (lastUser !== s.userId) {
    const remote = await accountRpc<Remote | null>("acct_load", { p_rev: 0 }, s.userId);
    if (!merge && (remote || lastUser) && await hasProgress()) { syncChoice.value = true; return; }
    await putMeta("syncRev", 0); await putMeta("syncHash", null); await putMeta("syncSettings", null);
    await putMeta("syncUser", s.userId);
    pull = true;
  }
  syncChoice.value = false;
  for (let attempt = 0; attempt < 4; attempt++) {
    let rev = (await getMeta<number>("syncRev")) ?? 0;
    if (pull) {
      const remote = await accountRpc<Remote | null>("acct_load", { p_rev: rev }, s.userId);
      if (remote?.data) { await mergeIn(remote.data); syncedIn.value++; }
      if ((remote?.rev ?? 0) !== rev) { rev = remote?.rev ?? 0; await putMeta("syncRev", rev); await putMeta("syncHash", null); }
    }
    const data = await cloudBackup();
    const hash = fingerprint(JSON.stringify(data));
    if (hash === await getMeta<string>("syncHash")) return;   // nichts Neues
    try {
      await putMeta("syncRev", await accountRpc<number>("acct_save", { p_data: data, p_rev: rev }, s.userId));
      await putMeta("syncHash", hash);
      await putMeta("syncSettings", JSON.stringify(data.settings));
      await putMeta("lastBackup", new Date().toISOString());
      return;
    } catch (e) {
      const code = (e as Error).message;
      if (code === "too_fast") { pushProgress(); return; }
      if (code !== "conflict") throw e;
      pull = true;
    }
  }
}

/** Stand aus dem Konto dazunehmen. Einstellungen nur, wenn sie hier seit dem letzten Abgleich nicht geändert wurden. */
async function mergeIn(remote: Record<string, unknown>): Promise<void> {
  const { player: _p, blockiert: _b, ...data } = remote;
  const last = await getMeta<string | null>("syncSettings");
  if (last && last !== JSON.stringify(await loadSettings())) delete data.settings;
  await importBackup(data);
}

/** Kurzer Fingerabdruck, nur um unveränderte Stände nicht noch einmal zu senden (kein Schutz). */
function fingerprint(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0;
  return `${s.length}:${h}`;
}
