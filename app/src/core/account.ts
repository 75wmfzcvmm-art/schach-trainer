/** E-Mail-Konto über die vorhandene Supabase-Konfiguration und den testbaren Ranglisten-Fetcher. */
import { getLeaderboardConfig, leaderboardEnabled, leaderboardFetch, type Player } from "./leaderboard";
import { getMeta, putMeta } from "../data/db";

/** Konten erst zeigen, wenn Supabase eingerichtet ist (account.sql, E-Mail-Versand): Build mit VITE_ACCOUNTS=1. */
let accountsOn = import.meta.env.VITE_ACCOUNTS === "1";
export const setAccountsEnabled = (on: boolean) => { accountsOn = on; };
export const accountsEnabled = () => accountsOn && leaderboardEnabled();

export interface Session { access: string; refresh: string; expiresAt: number; email: string; userId: string }
const endpoint = () => {
  const c = getLeaderboardConfig();
  if (!c.url || !c.key) throw new Error("offline");
  return { url: c.url.replace(/\/$/, ""), key: c.key };
};
async function request<T>(path: string, body?: unknown, auth?: string, method = "POST"): Promise<T> {
  const c = endpoint();
  let res: Response;
  try {
    res = await leaderboardFetch(`${c.url}${path}`, { method, headers: { apikey: c.key, Authorization: `Bearer ${auth ?? c.key}`, "Content-Type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  } catch { throw new Error("offline"); }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(String(data?.message ?? "error"));
  return data as T;
}
const saveSession = async (s: Session) => putMeta("session", s);

export async function requestCode(email: string): Promise<void> {
  await request("/auth/v1/otp", { email: email.trim(), create_user: true });
}
export async function verifyCode(email: string, code: string): Promise<void> {
  const result = await request<{ access_token: string; refresh_token: string; expires_in: number; user: { id: string; email: string } }>("/auth/v1/verify", { type: "email", email: email.trim(), token: code });
  await saveSession({ access: result.access_token, refresh: result.refresh_token, expiresAt: Date.now() + result.expires_in * 1000, email: result.user.email, userId: result.user.id });
  const me = await accountRpc<{ id: string; secret: string; name: string } | null>("acct_me", {}, result.access_token);
  if (me) { await putMeta("player", me); return; }
  const local = await getMeta<Player | null>("player");
  if (local) {
    try { const claimed = await accountRpc<{ id: string; name: string }>("acct_claim", { p_id: local.id, p_secret: local.secret }, result.access_token); await putMeta("player", { ...local, ...claimed }); }
    catch { /* Spieler bleibt lokal; danach kann ein neuer Name gewählt werden. */ }
  }
}
async function accountRpc<T>(name: string, body: Record<string, unknown>, access: string): Promise<T> {
  const data = await request<T>(`/rest/v1/rpc/${name}`, body, access);
  return data;
}
export async function getValidSession(): Promise<Session | null> {
  const s = await getMeta<Session | null>("session");
  if (!s) return null;
  if (s.expiresAt > Date.now() + 60_000) return s;
  try {
    const r = await request<{ access_token: string; refresh_token: string; expires_in: number }>("/auth/v1/token?grant_type=refresh_token", { refresh_token: s.refresh });
    const next = { ...s, access: r.access_token, refresh: r.refresh_token, expiresAt: Date.now() + r.expires_in * 1000 };
    await saveSession(next); return next;
  } catch { await putMeta("session", null); return null; }
}
export async function signOut(): Promise<void> {
  const s = await getValidSession();
  if (s) await request("/auth/v1/logout", undefined, s.access).catch(() => undefined);
  await putMeta("session", null);
  await putMeta("player", null);
}
export async function deleteAccount(): Promise<void> {
  const s = await getValidSession();
  if (!s) throw new Error("not_signed_in");
  await accountRpc("acct_delete", {}, s.access);
  await putMeta("session", null); await putMeta("player", null);
}
export async function reportPlayer(id: string, reason: string): Promise<void> {
  const s = await getValidSession();
  if (!s) throw new Error("not_signed_in");
  await accountRpc("acct_report", { p_player: id, p_reason: reason }, s.access);
}
export const accountMe = (access: string) => accountRpc<{ id: string; secret: string; name: string } | null>("acct_me", {}, access);
export async function registerAccountName(name: string): Promise<Player> {
  const s = await getValidSession(); if (!s) throw new Error("not_signed_in");
  const r = await accountRpc<{ id: string; secret: string }>("acct_register", { p_name: name, p_age16: true }, s.access);
  const player = { ...r, name }; await putMeta("player", player); await putMeta("lbAge16", true); await putMeta("lbProfilHinweis", player.id); return player;
}
