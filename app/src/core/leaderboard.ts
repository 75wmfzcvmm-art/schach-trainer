/** Öffentliche Rangliste nach Serie (Supabase, siehe supabase/leaderboard.sql). Ohne Zugangsdaten: aus. */
import { getMeta, putMeta } from "../data/db";
import { loadBlitze } from "./blitze";

export interface Player { id: string; secret: string; name: string }
/** combo = Rekord „Karten in Folge richtig“, streak = Tage in Folge, blitze = insgesamt gesammelte Blitze. */
export interface Row { id?: string; rank: number; name: string; combo: number; streak: number; blitze?: number; me: boolean }
/** Wonach die Rangliste sortiert: meiste Karten in Folge oder insgesamt gesammelte Blitze. */
export type Sort = "combo" | "blitze";

export interface Config { url?: string; key?: string }
let config: Config = { url: import.meta.env.VITE_SUPABASE_URL, key: import.meta.env.VITE_SUPABASE_ANON_KEY };
export const setLeaderboardConfig = (c: Config) => { config = c; };

type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
let fetcher: Fetcher = (input, init) => fetch(input, init);
export const setLeaderboardFetcher = (f: Fetcher) => { fetcher = f; };
export const getLeaderboardConfig = () => config;
export const leaderboardFetch = (input: RequestInfo | URL, init?: RequestInit) => fetcher(input, init);

export const leaderboardEnabled = () => !!(config.url && config.key);

export class LeaderboardError extends Error {}

const NAME = /^[A-Za-z0-9ÄÖÜäöüß_-]{3,20}$/;
const BLOCKED = /(arsch|fick|hure|nazi|hitler|fotze|wichser|nigg|neger|schwuchtel|vergas|kanake|missgeburt|siegheil|fuck|cunt|bitch|faggot|porno|penis|admin|moderator|support|zugzy|anthropic|claude)/;
/** Ziffern statt Buchstaben (h1tl3r) und Trenner (n_a_z_i) wie auf dem Server (supabase/melden.sql). */
const ERSATZ: Record<string, string> = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", _: "", "-": "" };
const entziffert = (name: string) => name.replace(/[013457_-]/g, z => ERSATZ[z]);

/** Gleiche Regeln wie auf dem Server; Fehlermeldung oder null. */
export function validName(name: string): string | null {
  if (!NAME.test(name)) return "3 bis 20 Zeichen: Buchstaben, Ziffern, _ und -.";
  const klein = name.toLowerCase();
  if (BLOCKED.test(klein) || BLOCKED.test(entziffert(klein))) return "Bitte wähle einen anderen Namen.";
  return null;
}

const MESSAGES: Record<string, string> = {
  name_taken: "Der Name ist schon vergeben.",
  name_invalid: "Bitte wähle einen anderen Namen.",
  not_allowed: "Dein Eintrag wurde nicht gefunden.",
  offline: "Keine Verbindung – versuch es gleich nochmal.",
  age_required: "Bitte bestätige, dass du mindestens 16 Jahre alt bist.",
  too_many: "Gerade melden sich sehr viele an – versuch es in einer Stunde nochmal.",
  profile_out_of_range: "Das Profil konnte nicht gespeichert werden.",
  profile_missing: "Dieses Profil gibt es nicht mehr.",
  report_invalid: "Dieser Name lässt sich nicht melden.",
  report_limit: "Das waren viele Meldungen für heute.",
  otp_expired: "Der Code stimmt nicht oder ist abgelaufen.",
  over_email_send_rate_limit: "Warte kurz, dann kannst du einen neuen Code anfordern.",
  over_request_rate_limit: "Gerade zu viele Versuche – warte ein paar Minuten.",
  email_address_invalid: "Bitte prüfe die E-Mail-Adresse.",
  validation_failed: "Bitte prüfe die E-Mail-Adresse.",
  user_banned: "Dieses Konto ist gesperrt.",
  login_cancelled: "Abgebrochen.",
  login_expired: "Das hat zu lange gedauert – melde dich nochmal an.",
  not_signed_in: "Bitte melde dich neu an.",
  already_has_player: "Dein Konto hat schon einen Namen.",
};
export const errorText = (e: unknown) => MESSAGES[(e as Error)?.message] ?? "Das hat nicht geklappt – versuch es gleich nochmal.";

/** Aufruf einer Supabase-Funktion; auch für league.ts. */
export async function rpc<T>(fn: string, body: Record<string, unknown>): Promise<T> {
  try { return await rpcOnce<T>(fn, body); }
  catch (e) {
    // Anmeldung auf einem anderen Gerät ersetzt die Geheimkennung – mit Konto holen wir uns eine frische und versuchen es einmal neu.
    if ((e as Error).message !== "not_allowed" || !("p_secret" in body)) throw e;
    const fresh = await refreshPlayerFromAccount(body.p_secret);
    if (!fresh) throw e;
    return rpcOnce<T>(fn, { ...body, p_id: fresh.id, p_secret: fresh.secret });
  }
}

/** Mehrere Aufrufe zugleich teilen sich eine Abfrage: Jede gibt eine neue Kennung aus und macht die vorige ungültig. */
let refreshing: Promise<Player | null> | null = null;
async function refreshPlayerFromAccount(usedSecret: unknown): Promise<Player | null> {
  const now = await getPlayer();
  if (now && now.secret !== usedSecret) return now;   // inzwischen schon erneuert
  return (refreshing ??= fetchPlayer().finally(() => { refreshing = null; }));
}
async function fetchPlayer(): Promise<Player | null> {
  try {
    return await (await import("./account")).accountPlayer();
  } catch { return null; }
}

async function rpcOnce<T>(fn: string, body: Record<string, unknown>): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  let res: Response;
  try {
    res = await fetcher(`${config.url}/rest/v1/rpc/${fn}`, {
      method: "POST", signal: ctrl.signal,
      headers: { apikey: config.key!, Authorization: `Bearer ${config.key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new LeaderboardError("offline");
  } finally {
    clearTimeout(timer);
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new LeaderboardError(String(data?.message ?? "error").match(/name_taken|name_invalid|not_allowed|day_out_of_range|age_required|too_many|blitze_out_of_range|week_over|points_out_of_range|profile_out_of_range|report_invalid|report_limit/)?.[0] ?? "error");
  return data as T;
}

export const getPlayer = () => getMeta<Player | null>("player");

/** Eintrag dieses Geräts wechseln (Anmelden, Abmelden). Bei einem anderen Eintrag beginnt das Melden der Stände von vorn. */
export async function usePlayer(p: Player | null, age16 = false): Promise<void> {
  const before = await getPlayer();
  await putMeta("player", p);
  if (age16) await putMeta("lbAge16", true);
  if ((before?.id ?? null) === (p?.id ?? null)) return;
  if (!age16) await putMeta("lbAge16", false);
  await putMeta("lbBlitzeSent", 0);
  await putMeta("lbProfilSent", null);
  await putMeta("lbLastDay", null);
  await putMeta("lbComboPending", !!p && ((await getMeta<number>("lbBestCombo")) ?? 0) > 0);
}

/** Mindestalter für die Rangliste (DSGVO Art. 8, Rechts-Todo 6). */
export const MIN_AGE = 16;

/** Hat dieser Spieler bestätigt, dass er mindestens 16 ist? (Ältere Einträge haben das noch nicht.) */
export const ageConfirmed = async () => (await getMeta<boolean>("lbAge16")) === true;

/** Alter nachträglich bestätigen (Einträge von vor der Altersgrenze). */
export async function confirmAge(): Promise<void> {
  const me = await getPlayer();
  if (!me) return;
  await rpc("lb_confirm_age", { p_id: me.id, p_secret: me.secret });
  await putMeta("lbAge16", true);
}

export async function registerName(name: string): Promise<Player> {
  const r = await rpc<{ id: string; secret: string }>("lb_register", { p_name: name, p_age16: true });
  const me: Player = { id: r.id, secret: r.secret, name };
  await putMeta("player", me);
  await putMeta("lbAge16", true);
  await putMeta("lbBlitzeSent", 0);
  await putMeta("lbProfilSent", null);
  await putMeta("lbProfilHinweis", me.id);   // der Hinweis zum Profil steht bei der Namenswahl
  await flushCheckIns();
  return me;
}

export async function renameMe(name: string): Promise<void> {
  const me = await getPlayer();
  if (!me) return;
  await rpc("lb_rename", { p_id: me.id, p_secret: me.secret, p_name: name });
  await putMeta("player", { ...me, name });
}

/** Eintrag löschen. „not_allowed“: Den Eintrag gibt es mit dieser Kennung nicht mehr, dann reicht das Vergessen im Gerät. */
const removeEntry = (p: Player, call: typeof rpc) => call("lb_remove", { p_id: p.id, p_secret: p.secret }).catch(e => { if ((e as Error).message !== "not_allowed") throw e; });

/** Früherer Name dieses Geräts, der beim Anmelden durch den Namen des Kontos ersetzt wurde. */
export const oldPlayer = () => getMeta<Player | null>("lbOld");
export async function removeOldPlayer(): Promise<void> {
  const old = await oldPlayer();
  if (old) await removeEntry(old, rpcOnce);   // nicht über rpc: Dessen zweiter Versuch gilt dem heutigen Eintrag und würde diesen löschen
  await putMeta("lbOld", null);
}

export async function removeMe(): Promise<void> {
  const me = await getPlayer();
  if (!me) return;
  await removeEntry(me, rpc);
  await putMeta("player", null);
  await putMeta("lbAge16", false);
  await putMeta("lbBlitzeSent", 0);
  await putMeta("lbProfilSent", null);
  await putMeta("lbProfilHinweis", null);
}

/** „Heute trainiert“ merken und senden; ohne Netz oder ohne Namen wird später nachgemeldet. */
export async function checkIn(day: string): Promise<void> {
  if (!leaderboardEnabled() || (await getMeta<string>("lbLastDay")) === day) return;   // einmal pro Tag genügt
  const pending = (await getMeta<string[]>("lbPending")) ?? [];
  if (!pending.includes(day)) await putMeta("lbPending", [...pending, day].sort());
  await flushCheckIns();
}

/** Neuer Rekord „Karten in Folge“: nur wenn höher als der bisher gemeldete; ohne Netz später. */
export async function reportCombo(combo: number): Promise<void> {
  if (!leaderboardEnabled() || combo <= ((await getMeta<number>("lbBestCombo")) ?? 0)) return;
  await putMeta("lbBestCombo", combo);
  await putMeta("lbComboPending", true);
  await flushCheckIns();
}

export async function flushCheckIns(): Promise<void> {
  if (!leaderboardEnabled()) return;
  const me = await getPlayer();
  if (!me) return;
  if (await getMeta<boolean>("lbComboPending")) {
    try {
      await rpc("lb_report_combo", { p_id: me.id, p_secret: me.secret, p_combo: (await getMeta<number>("lbBestCombo")) ?? 0 });
      await putMeta("lbComboPending", false);
    } catch { /* später nochmal */ }
  }
  await flushBlitze(me);
  await (await import("./league")).flushLeague(me);
  await (await import("./profil")).flushProfil(me);
  let pending = (await getMeta<string[]>("lbPending")) ?? [];
  for (const day of [...pending]) {
    try {
      await rpc("lb_check_in", { p_id: me.id, p_secret: me.secret, p_day: day });
      await putMeta("lbLastDay", day);
    } catch (e) {
      if ((e as Error).message !== "day_out_of_range") break;   // zu alt: verwerfen; sonst später nochmal
    }
    pending = pending.filter(d => d !== day);
    await putMeta("lbPending", pending);
  }
}

/** Insgesamt gesammelte Blitze melden, sobald sie über dem zuletzt gemeldeten Stand liegen; ohne Netz später. */
async function flushBlitze(me: Player): Promise<void> {
  try {
    const total = (await loadBlitze()).gesamt;
    if (total <= ((await getMeta<number>("lbBlitzeSent")) ?? 0)) return;
    await rpc("lb_report_blitze", { p_id: me.id, p_secret: me.secret, p_total: total });
    await putMeta("lbBlitzeSent", total);
  } catch { /* später nochmal */ }
}

export async function topList(limit: number, sort: Sort = "combo"): Promise<Row[]> {
  const me = await getPlayer();
  return rpc<Row[]>("lb_top", { p_limit: limit, p_id: me?.id ?? null, p_secret: me?.secret ?? null, p_sort: sort });
}
