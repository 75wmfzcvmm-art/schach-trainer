import { h, TYPE_LABEL } from "./dom";
import type { Settings } from "../settings";
import type { CardType } from "../types";

export function renderSettings(root: HTMLElement, s: Settings, save: (s: Settings) => Promise<void>): void {
  const draft: Settings = structuredClone(s);
  const num = (label: string, value: number, min: number, max: number, step: number, set: (v: number) => void, suffix = "") =>
    h("label", {}, h("span", {}, label), h("input", {
      type: "number", value, min, max, step, inputmode: "numeric",
      onchange: (e: Event) => set(Number((e.target as HTMLInputElement).value)),
    }), suffix);
  const types = (Object.keys(TYPE_LABEL) as CardType[]).map(t => h("label", { class: "check" },
    h("input", { type: "checkbox", checked: draft.types.includes(t), onchange: (e: Event) => {
      const on = (e.target as HTMLInputElement).checked;
      draft.types = on ? [...new Set([...draft.types, t])] : draft.types.filter(x => x !== t);
    } }), TYPE_LABEL[t]));
  const saved = h("span", { class: "muted" });
  root.replaceChildren(
    h("h2", {}, "Einstellungen"),
    h("fieldset", {}, h("legend", {}, "Kartentypen"), ...types),
    h("fieldset", {}, h("legend", {}, "Training"),
      num("Neue Karten pro Tag", draft.newPerDay, 0, 100, 1, v => (draft.newPerDay = v)),
      num("Anteil „geht nicht“", Math.round(draft.failRatio * 100), 0, 50, 5, v => (draft.failRatio = v / 100), "%"),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: draft.timeMode,
        onchange: (e: Event) => (draft.timeMode = (e.target as HTMLInputElement).checked) }), "Zeitmodus"),
      num("Zeitlimit", draft.timeLimitSec, 5, 120, 5, v => (draft.timeLimitSec = v), "s")),
    h("fieldset", {}, h("legend", {}, "Gegner"),
      h("label", {}, h("span", {}, "Deine Farbe"), h("select", { onchange: (e: Event) => (draft.side = (e.target as HTMLSelectElement).value as Settings["side"]) },
        h("option", { value: "white", selected: draft.side === "white" }, "Weiß"),
        h("option", { value: "black", selected: draft.side === "black" }, "Schwarz"))),
      num("Rating von", draft.ratingRange[0], 400, 3000, 100, v => (draft.ratingRange = [v, draft.ratingRange[1]])),
      num("Rating bis", draft.ratingRange[1], 400, 3000, 100, v => (draft.ratingRange = [draft.ratingRange[0], v]))),
    h("fieldset", {}, h("legend", {}, "chess.com"),
      h("label", {}, h("span", {}, "Benutzername"), h("input", { type: "text", value: draft.chesscomUser, autocapitalize: "off", autocorrect: "off",
        onchange: (e: Event) => (draft.chesscomUser = (e.target as HTMLInputElement).value.trim().toLowerCase()) })),
      num("Letzte Partien", draft.gameCount, 10, 200, 10, v => (draft.gameCount = Math.min(200, Math.max(10, v)))),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: draft.excludeBullet,
        onchange: (e: Event) => (draft.excludeBullet = (e.target as HTMLInputElement).checked) }), "Bullet ausschließen")),
    h("button", { class: "start", onclick: async () => { await save(draft); saved.textContent = "Gespeichert."; } }, "Speichern"),
    saved,
  );
}
