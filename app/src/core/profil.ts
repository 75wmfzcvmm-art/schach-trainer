/** Spielerprofile der Rangliste (Supabase, siehe supabase/profil.sql).
 *  An den Server gehen nur wenige Summen aus erfolge.ts und die Kennungen der erreichten Errungenschaften. */
import { getMeta, putMeta } from "../data/db";
import { ERFOLGE, erfolgeListe, ladeStand } from "./erfolge";
import { getPlayer, leaderboardEnabled, rpc, type Player } from "./leaderboard";

/** Was die App meldet (Blitze, beste Serie und Liga-Stufe kennt der Server schon). */
export interface ProfilMeldung { days: number; longest: number; mastered: number; traps: number; achievements: string[] }

/** Ein Profil, wie der Server es zeigt. Die Profilwerte sind null, solange der Spieler keine neue App-Version hatte. */
export interface Profil {
  name: string;
  blitze: number;
  combo: number;
  tier: number;
  /** aktuelle Tage-Serie laut Server */
  streak: number;
  days: number | null;
  longest: number | null;
  mastered: number | null;
  traps: number | null;
  achievements: string[] | null;
  me: boolean;
}

export const PROFIL_SENT = "lbProfilSent";
/** Kennung des Spielers, der den Hinweis kennt, dass sein Profil für alle sichtbar ist. Vorher wird nichts gemeldet.
 *  An die Kennung gebunden: Kommt auf dem Gerät ein anderer Spieler dazu (Anmeldung, Konto), gilt es für ihn nicht.
 *  Neue Anmeldungen setzen es gleich (der Hinweis steht bei der Namenswahl); wer schon vorher drin war,
 *  bestätigt einmal in der Rangliste. */
export const PROFIL_HINWEIS = "lbProfilHinweis";

/** Hat dieser Spieler (Standard: der eigene) den Hinweis bestätigt? */
export async function profilHinweisGesehen(me?: Player | null): Promise<boolean> {
  const p = me === undefined ? await getPlayer() : me;
  return !!p && (await getMeta<string>(PROFIL_HINWEIS)) === p.id;
}

/** Hinweis gilt als gesehen für diesen Spieler (Namenswahl mit Hinweis, Konto). */
export const merkeProfilHinweis = (id: string) => putMeta(PROFIL_HINWEIS, id);

/** Hinweis bestätigt: merken und gleich melden. */
export async function bestaetigeProfilHinweis(): Promise<void> {
  const me = await getPlayer();
  if (!me) return;
  await merkeProfilHinweis(me.id);
  if (leaderboardEnabled()) await flushProfil(me);
}

/** Ohne Liga-Abzeichen: profil.sql nimmt diese Kennungen nicht an, sie folgen aus der Liga (ladeProfil). */
export async function eigeneMeldung(): Promise<ProfilMeldung> {
  const [stand, liste] = await Promise.all([ladeStand(), erfolgeListe()]);
  return {
    days: stand.tageTrainiert,
    longest: stand.tageAmStueck,
    mastered: stand.gemeistert,
    traps: Math.min(stand.fallen, stand.gemeistert),
    achievements: liste.filter(e => e.am !== undefined && e.def.familie !== "liga").map(e => e.def.id).sort(),
  };
}

/** Meldet das Profil, wenn sich seit dem letzten Mal etwas geändert hat; Fehler still (später nochmal). */
export async function flushProfil(me: Player): Promise<void> {
  try {
    if (!(await profilHinweisGesehen(me))) return;
    const m = await eigeneMeldung();
    const key = JSON.stringify({ id: me.id, ...m });   // anderer Spieler auf dem Gerät → neu melden
    if ((await getMeta<string>(PROFIL_SENT)) === key) return;
    await rpc("lb_report_profile", {
      p_id: me.id, p_secret: me.secret, p_days: m.days, p_longest: m.longest,
      p_mastered: m.mastered, p_traps: m.traps, p_achievements: m.achievements,
    });
    await putMeta(PROFIL_SENT, key);
  } catch { /* offline oder Server ohne profil.sql: beim nächsten Mal */ }
}

/** Profil eines Spielers aus der Rangliste; geht auch ohne eigenen Namen. null = nicht (mehr) sichtbar. */
export async function ladeProfil(id: string): Promise<Profil | null> {
  if (!leaderboardEnabled()) return null;
  const me = await getPlayer();
  const p = await rpc<Profil | null>("lb_profile", { p_player: id, p_id: me?.id ?? null, p_secret: me?.secret ?? null });
  if (!p?.achievements) return p;
  // Liga-Abzeichen: bei anderen nach der heutigen Liga, im eigenen Profil nach der höchsten je
  const liga = p.me ? Math.max(p.tier, (await getMeta<number>("ligaBest")) ?? 0) : p.tier;
  return { ...p, achievements: [...p.achievements, ...ERFOLGE.filter(d => d.familie === "liga" && d.ziel <= liga).map(d => d.id)] };
}
