/** Konto-Sicherung; Netzfehler bleiben still und der nächste Anlass versucht es erneut. */
import { getLeaderboardConfig, leaderboardFetch } from "./leaderboard";
import { getValidSession } from "./account";
import { exportBackup, importBackup } from "./backup";

let timer: ReturnType<typeof setTimeout> | undefined;
export function pushProgress(): void {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { void pushNow(); }, 5000);
}
export async function pushNow(): Promise<void> {
  try {
    const s = await getValidSession(); if (!s) return;
    const c = getLeaderboardConfig(); if (!c.url || !c.key) return;
    const data = JSON.parse(await (await exportBackup()).text());
    await leaderboardFetch(`${c.url.replace(/\/$/, "")}/rest/v1/user_progress`, { method: "POST", headers: { apikey: c.key, Authorization: `Bearer ${s.access}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ data }) });
  } catch { /* beim nächsten Speichern erneut */ }
}
export async function pullProgress(): Promise<{ data: unknown; updatedAt: string } | null> {
  const s = await getValidSession(); if (!s) return null;
  const c = getLeaderboardConfig(); if (!c.url || !c.key) return null;
  const r = await leaderboardFetch(`${c.url.replace(/\/$/, "")}/rest/v1/user_progress?select=data,updated_at`, { headers: { apikey: c.key, Authorization: `Bearer ${s.access}` } });
  if (!r.ok) throw new Error("offline");
  const rows = await r.json() as { data: unknown; updated_at: string }[];
  return rows[0] ? { data: rows[0].data, updatedAt: rows[0].updated_at } : null;
}
export async function restoreProgress(data: unknown): Promise<void> { await importBackup(data); }
