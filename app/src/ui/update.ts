import { signal } from "@preact/signals";

export const needRefresh = signal(false);
let updater: ((reload?: boolean) => Promise<void>) | null = null;
export const setUpdater = (u: (reload?: boolean) => Promise<void>) => { updater = u; };
export const applyUpdate = () => (updater ? updater(true) : Promise.resolve(location.reload()));

/** So oft fragt die App höchstens nach, damit schnelles Hin- und Herwechseln nichts lädt. */
export const UPDATE_CHECK_MS = 10 * 60_000;

/**
 * Der Browser sucht nur beim echten Start nach einer neuen Fassung. Auf dem Handy bleibt die App oft tagelang im Hintergrund:
 * Darum auch beim Zurückkehren nachsehen. Gibt es eine, erscheint wie sonst „Neue Version verfügbar“.
 */
export function checkOnReturn(registration: Pick<ServiceWorkerRegistration, "update">, now: () => number = Date.now): () => void {
  let last = now();   // beim Start hat der Browser gerade nachgesehen
  const check = () => {
    if (document.visibilityState !== "visible" || now() - last < UPDATE_CHECK_MS) return;
    last = now();
    void registration.update().catch(() => { /* offline: beim nächsten Mal */ });
  };
  document.addEventListener("visibilitychange", check);
  return () => document.removeEventListener("visibilitychange", check);
}
