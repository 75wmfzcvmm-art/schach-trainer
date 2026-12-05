import { exportBackup, importBackup, type ImportReport } from "../core/backup";
import { dayKey } from "../core/progress";

/** Sicherung als Datei speichern (iPhone: Teilen-Blatt, sonst Download). */
export async function downloadBackup(): Promise<void> {
  const blob = await exportBackup();
  const name = `muster-trainer-sicherung-${dayKey(new Date())}.json`;
  const file = new File([blob], name, { type: "application/json" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] }) && /iphone|ipad|android/i.test(navigator.userAgent)) {
    try { await nav.share({ files: [file], title: "Muster-Trainer Sicherung" }); return; } catch { /* abgebrochen → Download */ }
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
