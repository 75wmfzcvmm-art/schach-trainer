/** „Alle meine Daten löschen“ (DSGVO Art. 17, Apple 5.1.1): erst auf dem Server, dann im Gerät. */
import { deleteAccount } from "./account";
import { storedSession } from "./auth";
import { getPlayer, oldPlayer, removeMe, removeOldPlayer } from "./leaderboard";
import { deleteAllLocalData } from "../data/db";
import { native } from "./native";

export interface WipeDeps {
  signedIn(): Promise<boolean>;
  hasPlayer(): Promise<boolean>;
  /** apple: Verbindung bei Apple muss die Person noch selbst entfernen. */
  deleteAccount(): Promise<{ apple: boolean }>;
  removePlayer(): Promise<void>;
  deleteLocal(): Promise<void>;
}

const defaultDeps: WipeDeps = {
  // Nur nachsehen, nicht erneuern: Ohne Netz gilt man weiter als angemeldet, sonst bliebe das Konto auf dem Server zurück.
  signedIn: async () => !!(await storedSession()),
  hasPlayer: async () => !!(await getPlayer()) || !!(await oldPlayer()),
  deleteAccount,
  removePlayer: async () => { await removeOldPlayer(); await removeMe(); },
  deleteLocal: async () => {
    await native()?.clearReminder().catch(() => undefined);   // sonst meldet sich die iPhone-App weiter
    await deleteAllLocalData();
  },
};

export const SERVER_DELETE_FAILED =
  "Dein Konto bzw. Ranglisten-Eintrag ließ sich gerade nicht löschen (keine Verbindung?). Es wurde nichts gelöscht – versuch es gleich noch einmal.";
export const NAME_DELETE_FAILED =
  "Dein Konto ist gelöscht, dein Ranglisten-Name noch nicht (keine Verbindung?). Versuch es gleich noch einmal.";
/** Abgemeldet heißt nicht gelöscht: Das Konto kann noch da sein. Beim zweiten Tippen gilt das Gerät als abgemeldet und wird geleert. */
export const WIPE_SIGNED_OUT =
  "Du bist nicht mehr angemeldet. Melde dich neu an, um auch dein Konto zu löschen. Oder tippe noch einmal: Dann wird nur dieses Gerät geleert.";
export const WIPE_CANCELLED = "Abgebrochen. Es wurde nichts gelöscht.";

/**
 * Der Server zuerst: Schlägt das fehl, bleibt auch lokal alles erhalten. Sonst gäbe es einen
 * Ranglisten-Eintrag, dessen Geheimnis niemand mehr kennt und den keiner mehr löschen kann.
 * Das Konto nimmt seinen Ranglisten-Eintrag mit; danach folgen Einträge, die nur zu diesem Gerät gehören.
 */
export async function wipeAllData(deps: WipeDeps = defaultDeps): Promise<{ apple: boolean }> {
  let apple = false, account = false;
  try {
    if (await deps.signedIn()) { ({ apple } = await deps.deleteAccount()); account = true; }
    if (await deps.hasPlayer()) await deps.removePlayer();
  } catch (e) {
    if ((e as Error).message === "login_cancelled") throw new Error(WIPE_CANCELLED);
    if ((e as Error).message === "not_signed_in") throw new Error(WIPE_SIGNED_OUT);
    throw new Error(account ? NAME_DELETE_FAILED : SERVER_DELETE_FAILED);
  }
  await deps.deleteLocal();
  return { apple };
}
