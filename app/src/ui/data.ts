import { h, TYPE_LABEL } from "./dom";
import { deleteCards, exportBackup, getCards, importBackup, importCards, storageAvailable } from "../db";
import { isLegacyCard } from "../analysis";
import { family } from "../scheduler";
import type { Card, CardFile, CardType } from "../types";

const MISTAKES = "Meine Fehler (chess.com)";
const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;

export interface CardGroup { opening: string; type: CardType; ids: string[] }

/** Karten nach Eröffnung (Familie) und Typ gruppieren; alte Karten (ohne Zugfolge) gesondert. */
export function cardGroups(cards: Card[]): { groups: CardGroup[]; legacy: string[] } {
  const map = new Map<string, CardGroup>();
  for (const c of cards) {
    const opening = c.type === "my_mistake" ? MISTAKES : family(c.openingName);
    const key = `${opening}|${c.type}`;
    const g = map.get(key) ?? { opening, type: c.type, ids: [] };
    g.ids.push(c.id);
    map.set(key, g);
  }
  const last = (g: CardGroup) => (g.opening === MISTAKES ? 1 : 0);
  return {
    groups: [...map.values()].sort((a, b) => last(a) - last(b) || a.opening.localeCompare(b.opening) || a.type.localeCompare(b.type)),
    legacy: cards.filter(isLegacyCard).map(c => c.id),
  };
}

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
    try { const m = await importFile(f); await renderData(root, onChange); root.querySelector(".msg")!.textContent = m; onChange(); }
    catch (err) { status.textContent = (err as Error).message; }
  } });
  const ok = await storageAvailable();
  const { groups, legacy } = cardGroups(await getCards());
  const remove = async (ids: string[], what: string) => {
    if (!confirm(`${what} wirklich löschen? Das lässt sich nicht rückgängig machen.`)) return;
    await deleteCards(ids);
    await renderData(root, onChange);
    onChange();
  };
  const manage: (Node | string)[] = [h("h3", {}, "Karten verwalten")];
  if (!groups.length) manage.push(h("p", { class: "muted" }, "Noch keine Karten."));
  if (legacy.length) manage.push(h("div", { class: "legacy" }, `${n(legacy.length, "alte Karte", "alte Karten")} ohne Zugfolge und Variante. `,
    h("button", { class: "small", onclick: () => void remove(legacy, n(legacy.length, "alte Karte", "alte Karten")) }, "Alte Karten löschen")));
  for (const g of groups) manage.push(h("div", { class: "active-row" },
    h("div", {}, h("b", {}, g.opening), h("div", { class: "muted" }, `${TYPE_LABEL[g.type] ?? g.type} · ${n(g.ids.length, "Karte", "Karten")}`)),
    h("button", { class: "small", onclick: () => void remove(g.ids, `${n(g.ids.length, "Karte", "Karten")} „${g.opening} · ${TYPE_LABEL[g.type] ?? g.type}“`) }, "Löschen")));
  root.replaceChildren(
    h("h2", {}, "Daten"),
    ok ? "" : h("p", { class: "msg bad" }, "Speichern ist hier nicht möglich (privater Modus?). Fortschritt geht beim Schließen verloren."),
    h("h3", {}, "Aufgabendatei importieren"),
    h("p", { class: "muted" }, "Datei vom Generator (…cards.json) per AirDrop oder aus der Dateien-App wählen."),
    input, status,
    ...manage,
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
