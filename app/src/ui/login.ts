/** Anmelden in der Oberfläche: Rückkehr von Google/Apple, danach Konto einrichten und Lernstand abgleichen. */
import { signal } from "@preact/signals";
import { accountChanged, readySession } from "../core/account";
import { accountsEnabled, completeLogin, takeLoginReturn } from "../core/auth";
import { errorText } from "../core/leaderboard";
import { flushProgress, syncNow } from "../core/sync";
import { toast } from "./components/Feedback";
import { navigate } from "./router";

/** Rückkehr von Google/Apple wird gerade bearbeitet. */
export const loginBusy = signal(false);

export async function afterLogin(): Promise<void> {
  try { await readySession(); toast("Angemeldet."); }
  catch { toast("Angemeldet. Der Rest folgt, sobald du wieder Netz hast."); }
  accountChanged.value++;
  void syncNow({ pull: true });
}

const RESYNC_MS = 5 * 60_000;
let started = false;

/** Beim Start: Anmeldung abschließen, sonst nachsehen, ob ein anderes Gerät weitergelernt hat. Hält den Start nie auf. */
export function startAccount(): void {
  if (!accountsEnabled() || started) return;
  started = true;
  let last = Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { flushProgress(); return; }
    if (Date.now() - last < RESYNC_MS) return;
    last = Date.now();
    void syncNow({ pull: true });
  });
  const back = takeLoginReturn();
  if (!back) { void syncNow({ pull: true }); return; }
  loginBusy.value = true;
  navigate("settings");
  void completeLogin(back).then(afterLogin, e => toast(errorText(e), 5000)).finally(() => { loginBusy.value = false; });
}
