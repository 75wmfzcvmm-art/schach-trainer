import { h, TYPE_LABEL } from "./dom";
import { generatorCommand, type ActiveEntry } from "./openings";
import type { Settings } from "../settings";
import type { Side } from "../types";

export interface HomeData {
  due: number;
  fresh: number;
  hitRate: number | null;
  ratings: Record<string, number>;
  settings: Settings;
  side: Side;
  active: ActiveEntry[];
}

export function commandBox(cmd: string): HTMLElement {
  const code = h("code", {}, cmd);
  return h("div", { class: "cmd" }, code, h("button", {
    class: "small", onclick: () => navigator.clipboard?.writeText(cmd),
  }, "Kopieren"));
}

export function renderHome(root: HTMLElement, d: HomeData, actions: { start: () => void }): void {
  const total = d.due + d.fresh;
  const parts: (Node | string)[] = [h("h2", {}, "Heute")];
  if (!d.settings.openings.length) {
    parts.push(h("p", {}, "Wähle zuerst unter „Eröffnungen“, was du trainieren willst."));
  } else {
    parts.push(h("div", { class: "active" }, h("h3", {}, "Aktiv"),
      ...d.active.map(a => h("div", { class: "muted" }, `${a.name} · ${a.scope} · ${a.cards} Karten`))));
  }
  parts.push(h("div", { class: "stats" },
    h("div", {}, h("b", {}, String(d.due)), h("span", {}, "fällig")),
    h("div", {}, h("b", {}, String(d.fresh)), h("span", {}, "neu")),
    h("div", {}, h("b", {}, d.hitRate === null ? "–" : `${Math.round(d.hitRate * 100)} %`), h("span", {}, "Treffer 7 Tage")),
  ));
  if (total > 0) {
    parts.push(h("button", { class: "start", onclick: actions.start }, `Training starten (${total})`));
  } else if (d.settings.openings.length) {
    parts.push(h("p", {}, "Für diese Eröffnung gibt es noch keine Karten – Generator starten:"));
    for (const name of d.settings.openings) parts.push(commandBox(generatorCommand(name, d.side, d.settings.ratingRange)));
    parts.push(h("p", { class: "muted" }, "Danach die Datei unter „Daten“ importieren."));
  }
  const rows = Object.entries(d.ratings).sort();
  if (rows.length) {
    parts.push(h("h3", {}, "Dein Rating"), h("table", { class: "ratings" }, ...rows.map(([k, v]) => {
      const [op, type] = k.split("|");
      return h("tr", {}, h("td", {}, op), h("td", {}, TYPE_LABEL[type] ?? type), h("td", { class: "num" }, String(v)));
    })));
  }
  root.replaceChildren(...parts);
}
