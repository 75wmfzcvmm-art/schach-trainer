import { exportBackup, importBackup, type ImportReport } from "../core/backup";
import { native } from "../core/native";
import { dayKey } from "../core/progress";

/** Beschriftung des Knopfs: In der iPhone-App öffnet er das Teilen-Blatt, dort gibt es keinen Download. */
export const SICHERN_LABEL = () => (native() ? "Sicherung speichern" : "Sicherung herunterladen");

/** Sicherung als Datei speichern (iPhone: Teilen-Blatt, sonst Download). */
export async function downloadBackup(): Promise<void> {
  const blob = await exportBackup();
  const name = `zugzy-sicherung-${dayKey(new Date())}.json`;
  const file = new File([blob], name, { type: "application/json" });
  if (native()) {
    try { await navigator.share({ files: [file], title: "Zugzy-Sicherung" }); }
    catch (e) { if ((e as Error).name !== "AbortError") throw new Error("Speichern hat nicht geklappt. Versuch es nochmal."); }
    return;
  }
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] }) && /iphone|ipad|android/i.test(navigator.userAgent)) {
    try { await nav.share({ files: [file], title: "Zugzy-Sicherung" }); return; } catch { /* abgebrochen → Download */ }
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function restoreFromFile(file: File): Promise<ImportReport> {
  let json: unknown;
  try { json = JSON.parse(await file.text()); } catch { throw new Error("Die Datei lässt sich nicht lesen."); }
  return importBackup(json);
}
