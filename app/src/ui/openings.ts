import { h } from "./dom";
import type { Side } from "../types";

export interface OpeningEntry { eco: string; name: string; uci: string[]; fen: string }

export function searchOpenings(list: OpeningEntry[], q: string, limit = 40): OpeningEntry[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return list
    .filter(o => words.every(w => o.name.toLowerCase().includes(w) || o.eco.toLowerCase() === w))
    .sort((a, b) => a.name.length - b.name.length || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function generatorCommand(name: string, side: Side, range: [number, number]): string {
  return `python -m generator generate --eroeffnung "${name}" --farbe ${side === "white" ? "weiss" : "schwarz"} --rating ${range[0]}-${range[1]}`;
}

export const familyFile = (name: string) => name.split(":")[0].trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "") + ".json";

export function renderOpenings(root: HTMLElement, list: OpeningEntry[], selected: string[],
                               actions: { toggle: (name: string) => Promise<string> }): void {
  const results = h("ul", { class: "results" });
  const status = h("p", { class: "muted" });
  const chosen = h("div", { class: "chips" });
  const drawChosen = () => {
    chosen.replaceChildren(...(selected.length ? selected.map(n => h("button", {
      class: "chip on", onclick: async () => { status.textContent = await actions.toggle(n); drawChosen(); draw(input.value); },
    }, n + " ✕")) : [h("span", { class: "muted" }, "Noch keine Eröffnung gewählt.")]));
  };
  const draw = (q: string) => {
    results.replaceChildren(...searchOpenings(list, q).map(o => h("li", {},
      h("button", {
        class: selected.includes(o.name) ? "row on" : "row",
        onclick: async () => { status.textContent = "Lade Motiv-Aufgaben …"; status.textContent = await actions.toggle(o.name); drawChosen(); draw(input.value); },
      }, h("span", { class: "eco" }, o.eco), " ", o.name))));
  };
  const input = h("input", { type: "search", placeholder: "Eröffnung suchen, z. B. italian", oninput: (e: Event) => draw((e.target as HTMLInputElement).value) });
  drawChosen();
  root.replaceChildren(h("h2", {}, "Eröffnungen"), chosen, input, status, results);
}
