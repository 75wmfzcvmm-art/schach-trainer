import { h } from "./dom";
import { exportBackup, importBackup, importCards, storageAvailable } from "../db";
import type { CardFile } from "../types";

export async function importFile(file: File): Promise<string> {
  const text = await file.text();
  let data: unknown;
  try { data = JSON.parse(text); } catch { return "Die Datei ist kein gültiges JSON."; }
  if ((data as { kind?: string }).kind === "schach-trainer-backup") {
    await importBackup(new Blob([text]));
    return "Sicherung wiederhergestellt.";
  }
  const r = await importCards(data as CardFile);
  return `${r.added} neue Karten, ${r.updated} aktualisiert. Lernstand bleibt erhalten.`;
}

export async function renderData(root: HTMLElement, onChange: () => void): Promise<void> {
  const status = h("p", { class: "msg" });
  const input = h("input", { type: "file", accept: ".json,application/json", onchange: async (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    try { status.textContent = await importFile(f); onChange(); }
    catch (err) { status.textContent = (err as Error).message; }
  } });
  const ok = await storageAvailable();
  root.replaceChildren(
    h("h2", {}, "Daten"),
    ok ? "" : h("p", { class: "msg bad" }, "Speichern ist hier nicht möglich (privater Modus?). Fortschritt geht beim Schließen verloren."),
    h("h3", {}, "Aufgabendatei importieren"),
    h("p", { class: "muted" }, "Datei vom Generator (…cards.json) per AirDrop oder aus der Dateien-App wählen."),
    input, status,
    h("h3", {}, "Sicherung"),
    h("p", { class: "muted" }, "Safari kann Daten von Web-Apps löschen. Sichere deinen Lernstand ab und zu."),
    h("button", { class: "start", onclick: async () => {
      const url = URL.createObjectURL(await exportBackup());
      const a = h("a", { href: url, download: `schach-trainer-${new Date().toISOString().slice(0, 10)}.json` });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } }, "Sicherung exportieren"),
    h("p", { class: "muted" }, "Zum Wiederherstellen die Sicherungsdatei oben importieren."),
  );
}
