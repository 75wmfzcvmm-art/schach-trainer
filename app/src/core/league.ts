/** Wochenliga (Supabase, siehe supabase/liga.sql): automatisch dabei mit Ranglisten-Namen und Blitzen in der Woche. */
import { getMeta, putMeta } from "../data/db";
import { loadBlitze, type Blitze } from "./blitze";
import { merkeLiga } from "./erfolge";
import { getPlayer, leaderboardEnabled, rpc, type Player } from "./leaderboard";

/** Stufe 0 bis 4, wie auf dem Server. */
export const LEAGUE_TIERS = ["Holz", "Bronze", "Silber", "Gold", "Diamant"] as const;
export type LeagueZone = "up" | "down" | null;

/** id = Spieler-Kennung für das Profil (fehlt bei einem Server ohne die Fassung vom 21.12.2026). */
export interface LeagueRow { id?: string; rank: number; name: string; points: number; me: boolean; zone: LeagueZone }
export interface LeagueStatus {
  tier: number;
  /** Montag der laufenden Woche, YYYY-MM-DD */
  week: string;
  /** Ende der Woche (Montag 0 Uhr Berlin) als ISO-Zeit */
  week_end: string;
  /** schon in einer Gruppe dieser Woche */
  joined: boolean;
  /** Stufe und Ergebnis der letzten Woche: 1 auf, 0 bleibt, -1 ab; null, wenn nicht dabei */
  last_tier: number | null;
  last_result: -1 | 0 | 1 | null;
}

const SENT = "leagueSent";
const BERLIN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });

/** Montag der Woche nach deutscher Zeit, wie league_week() auf dem Server. */
export function leagueWeek(now: Date): string {
  const [y, m, d] = BERLIN.format(now).split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d));
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

/** In der Woche ab `week` gutgeschriebene Blitze (Montag bis Sonntag). */
export function weekPoints(b: Blitze, week: string): number {
  const end = new Date(Date.parse(week + "T00:00:00Z") + 7 * 864e5).toISOString().slice(0, 10);
  return Object.entries(b.tage).reduce((sum, [d, t]) => (d >= week && d < end ? sum + t.b : sum), 0);
}

/** Wochenpunkte melden, wenn sie seit dem letzten Melden gestiegen sind; Fehler still (später nochmal). */
export async function flushLeague(me: Player, now = new Date()): Promise<void> {
  try {
    const week = leagueWeek(now);
    const points = weekPoints(await loadBlitze(), week);
    const sent = await getMeta<{ week: string; points: number }>(SENT);
    if (points === 0 || (sent?.week === week && points <= sent.points)) return;
    await rpc("league_report_points", { p_id: me.id, p_secret: me.secret, p_week: week, p_points: points });
    await putMeta(SENT, { week, points });
  } catch { /* week_over (Uhr des Geräts weicht ab) oder offline: beim nächsten Mal */ }
}

/** Eigener Stand; null ohne Ranglisten-Namen oder ohne Server. */
export async function leagueStatus(): Promise<LeagueStatus | null> {
  const me = await getPlayer();
  if (!leaderboardEnabled() || !me) return null;
  const s = await rpc<LeagueStatus>("league_status", { p_id: me.id, p_secret: me.secret });
  // Man startet in Holz: Wer höher steht oder letzte Woche höher stand, ist einmal aufgestiegen
  await merkeLiga(Math.max(s.tier, s.last_tier ?? 0));
  return s;
}

/** Einmal je Woche und Spieler nachsehen, ob man aufgestiegen ist (für das Abzeichen); Fehler still. */
export async function pruefeLiga(now = new Date()): Promise<void> {
  try {
    const me = await getPlayer();
    if (!leaderboardEnabled() || !me) return;
    const key = `${me.id} ${leagueWeek(now)}`;
    if ((await getMeta<string>("ligaGeprueft")) === key) return;
    await leagueStatus();
    await putMeta("ligaGeprueft", key);
  } catch { /* offline: beim nächsten Mal */ }
}

/** Die eigene Gruppe dieser Woche, nach Platz; leer, wenn man noch nicht dabei ist. */
export async function leagueStandings(): Promise<LeagueRow[]> {
  const me = await getPlayer();
  if (!leaderboardEnabled() || !me) return [];
  return rpc<LeagueRow[]>("league_standings", { p_id: me.id, p_secret: me.secret });
}
