/** Konto: nach dem Anmelden einrichten, Ranglisten-Eintrag verbinden, abmelden, löschen. Server: supabase/account.sql. */
import { signal } from "@preact/signals";
import { ApiError, api, dropSession, getValidSession, patchSession, storedSession, type Session } from "./auth";
import { getPlayer, usePlayer, type Player } from "./leaderboard";
import { getMeta, putMeta } from "../data/db";
import { native } from "./native";

/** Zählt hoch, wenn sich am Konto etwas geändert hat (Einstellungen zeichnen neu). */
export const accountChanged = signal(0);
const changed = () => { accountChanged.value++; };

/**
 * Funktion mit Anmeldung aufrufen. Lehnt der Server die Sitzung ab, einmal erneuern und nochmal versuchen.
 * `user`: nur für diese Person. Hat sich inzwischen jemand anderes angemeldet, geht nichts unter dem falschen Konto raus.
 */
export async function accountRpc<T>(fn: string, body: Record<string, unknown> = {}, user?: string): Promise<T> {
  const s = await getValidSession();
  if (!s) { await cleanUpEnded(); throw new ApiError("not_signed_in", 401); }
  if (user && s.userId !== user) throw new ApiError("not_signed_in", 401);
  const call = (auth: string) => api<T>(`/rest/v1/rpc/${fn}`, { body, auth });
  const refused = (e: unknown) => e instanceof ApiError && (e.status === 401 || e.message === "not_signed_in");
  try { return await call(s.access); } catch (e) {
    if (!refused(e)) throw e;
    const next = await getValidSession(s.access);
    if (next && next.userId !== s.userId) throw new ApiError("not_signed_in", 401);
    try { if (next) return await call(next.access); } catch (again) { if (!refused(again)) throw again; }
    await forget(next ?? s);
    throw new ApiError("not_signed_in", 401);
  }
}

/** Den mit dem Konto verbundenen Eintrag vom Gerät nehmen; ein früherer eigener Name kommt zurück. */
async function unlinkPlayer(linked: string | undefined): Promise<void> {
  const old = await getMeta<Player | null>("lbOld");
  const now = await getPlayer();
  if (now && now.id !== linked) return;   // nicht verbunden: gehört dem Gerät, nicht dem Konto
  await usePlayer(old ?? null);
  await putMeta("lbOld", null);
}
async function forget(s: Session): Promise<void> {
  await dropSession(s.userId);
  await unlinkPlayer(s.player);
  changed();
}
/** Der Server hat die Sitzung beendet (überall abgemeldet, Konto gelöscht). true = gerade eben festgestellt. */
export async function cleanUpEnded(): Promise<boolean> {
  const ended = await getMeta<string | true | null>("sessionEnded");
  if (!ended) return false;
  await putMeta("sessionEnded", null);
  await unlinkPlayer(ended === true ? undefined : ended);
  changed();
  return true;
}

let setup: { user: string; job: Promise<Session | null> } | null = null;
/** Sitzung, deren Konto fertig eingerichtet ist. Holt das Einrichten nach, wenn beim Anmelden das Netz weg war. */
export async function readySession(): Promise<Session | null> {
  const s = await getValidSession();
  if (!s) { await cleanUpEnded(); return null; }
  if (s.ready) return s;
  if (setup?.user !== s.userId) {
    const job: Promise<Session | null> = setUpAccount(s.userId).finally(() => { if (setup?.job === job) setup = null; });
    setup = { user: s.userId, job };
  }
  return setup.job;
}
async function setUpAccount(user: string): Promise<Session | null> {
  await cleanUpEnded();   // Reste des vorigen Kontos, falls die App dazwischen geschlossen wurde
  await accountRpc("acct_start", { p_age16: true }, user);   // das Häkchen „mindestens 16“ ist Voraussetzung für jeden Anmeldeknopf
  const mine = await accountRpc<Player | null>("acct_me", {}, user);
  const local = await getPlayer();
  let linked = mine?.id;
  if (mine) {
    // Der Name dieses Geräts bliebe sonst für immer in der Rangliste: merken, damit er gelöscht werden kann.
    if (local && local.id !== mine.id) await putMeta("lbOld", local);
    await usePlayer(mine, true);
  } else if (local) {
    try {
      await accountRpc("acct_claim", { p_id: local.id, p_secret: local.secret }, user);
      await putMeta("lbAge16", true);
      linked = local.id;
    } catch (e) {
      // Nur diese Antworten sind endgültig: Der Eintrag gehört zu einem anderen Konto oder ist weg. Bei Störungen später noch einmal.
      if (!["player_taken", "already_has_player", "not_allowed"].includes((e as Error).message)) throw e;
    }
  }
  await patchSession(user, { player: linked, ready: true });
  changed();
  return storedSession();
}

/** Neuer Name für die Rangliste, gleich mit dem Konto verbunden. */
export async function registerAccountName(name: string): Promise<Player> {
  const user = (await readySession())?.userId;
  if (!user) throw new ApiError("not_signed_in", 401);
  const r = await accountRpc<{ id: string; secret: string }>("acct_register", { p_name: name, p_age16: true }, user);
  const player = { id: r.id, secret: r.secret, name };
  await usePlayer(player, true);
  await putMeta("lbProfilHinweis", player.id);
  await patchSession(user, { player: player.id });
  changed();
  return player;
}

/** Frische Geheimkennung für den verbundenen Eintrag (sie wechselt mit jeder Anmeldung auf einem anderen Gerät). */
export async function accountPlayer(): Promise<Player | null> {
  const s = await readySession();
  if (!s) return null;
  const me = await accountRpc<Player | null>("acct_me", {}, s.userId);
  if (me) await usePlayer(me, true);
  return me;
}

/** Abmelden. Überall: alle Geräte sofort, auch die Geheimkennung der Rangliste wird ungültig (Handy verloren). */
export async function signOut(everywhere = false): Promise<void> {
  const s = await storedSession();
  if (!s) return;
  const here = async () => {
    const now = await getValidSession();
    if (now?.userId === s.userId) await api("/auth/v1/logout?scope=local", { auth: now.access });
  };
  // Überall: Sitzungen und Ranglisten-Kennung enden auf dem Server in einem Schritt, sonst holt sich ein anderes Gerät dazwischen eine neue.
  if (everywhere) await accountRpc("acct_logout_all", {}, s.userId); else await here().catch(() => undefined);
  await forget(s);
}

/** Apple verlangt, beim Löschen auch die Verbindung „Mit Apple anmelden“ zu beenden. false: Die Person muss es selbst tun. */
async function revokeApple(): Promise<boolean> {
  const app = native();
  if (!app) return false;
  let code: string;
  try { code = (await app.appleLogin(crypto.randomUUID())).code; } catch (e) {
    if ((e as Error).message === "login_cancelled") throw e;   // bewusst abgebrochen: nichts löschen
    return false;
  }
  try {
    await api("/functions/v1/apple-widerruf", { body: { code }, auth: (await getValidSession())?.access });
    return true;
  } catch { return false; }
}

/** Konto endgültig löschen. `apple`: Verbindung bei Apple bitte noch selbst entfernen. */
export async function deleteAccount(): Promise<{ apple: boolean }> {
  const s = await getValidSession();
  if (!s) { await cleanUpEnded(); throw new ApiError("not_signed_in", 401); }
  const apple = s.providers.includes("apple") && !(await revokeApple());
  await accountRpc("acct_delete", {}, s.userId);
  for (const k of ["syncUser", "syncRev", "syncHash", "syncSettings"]) await putMeta(k, null);
  await forget(s);
  return { apple };
}
export const APPLE_HINT = "Fast fertig: Entferne Zugzy noch auf account.apple.com unter „Mit Apple anmelden“.";
