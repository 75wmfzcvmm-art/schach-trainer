/** „Alle meine Daten löschen“ (DSGVO Art. 17, Apple 5.1.1): erst auf dem Server, dann im Gerät. */
import { deleteAccount, getValidSession } from "./account";
import { getPlayer, removeMe } from "./leaderboard";
import { deleteAllLocalData } from "../data/db";
import { native } from "./native";

export interface WipeDeps {
  signedIn(): Promise<boolean>;
  hasPlayer(): Promise<boolean>;
  deleteAccount(): Promise<void>;
  removePlayer(): Promise<void>;
  deleteLocal(): Promise<void>;
}

const defaultDeps: WipeDeps = {
  signedIn: async () => !!(await getValidSession().catch(() => null)),
  hasPlayer: async () => !!(await getPlayer()),
  deleteAccount,
  removePlayer: removeMe,
  deleteLocal: async () => {
    await native()?.clearReminder().catch(() => undefined);   // sonst meldet sich die iPhone-App weiter
    await deleteAllLocalData();
  },
};

export const SERVER_DELETE_FAILED =
  "Dein Konto bzw. Ranglisten-Eintrag ließ sich gerade nicht löschen (keine Verbindung?). Es wurde nichts gelöscht – versuch es gleich noch einmal.";

/**
 * Der Server zuerst: Schlägt das fehl, bleibt auch lokal alles erhalten. Sonst gäbe es einen
 * Ranglisten-Eintrag, dessen Geheimnis niemand mehr kennt und den keiner mehr löschen kann.
 */
export async function wipeAllData(deps: WipeDeps = defaultDeps): Promise<void> {
  try {
    if (await deps.hasPlayer()) await deps.removePlayer();   // auch einen nicht ans Konto gebundenen Eintrag
    if (await deps.signedIn()) await deps.deleteAccount();
  } catch {
    throw new Error(SERVER_DELETE_FAILED);
  }
  await deps.deleteLocal();
}
