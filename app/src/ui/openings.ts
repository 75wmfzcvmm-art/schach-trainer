import { h } from "./dom";
import { family, lichessTag, matchesOpening } from "../scheduler";
import type { Card } from "../types";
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

export interface FamilyResult { name: string; eco: string; variations: number }

const isUnder = (name: string, parent: string) => name.startsWith(parent + ":") || name.startsWith(parent + ",");

/** Suchergebnisse: zuerst ganze Eröffnungen (mit allen Varianten), dann einzelne Varianten. */
export function groupResults(list: OpeningEntry[], q: string, limit = 40): { families: FamilyResult[]; variations: OpeningEntry[] } {
  const hits = searchOpenings(list, q, 1000);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const allFams = [...new Set(hits.map(o => family(o.name)))];
  const direct = allFams.filter(f => words.every(w => f.toLowerCase().includes(w)));
  const famNames = direct.length ? direct : allFams;
  const families = famNames.map(f => {
    const members = list.filter(o => family(o.name) === f);
    const own = members.find(o => o.name === f) ?? [...members].sort((a, b) => a.name.length - b.name.length)[0];
    return { name: f, eco: own?.eco ?? "", variations: members.filter(o => o.name !== f).length };
  });
  const inFam = (o: OpeningEntry) => famNames.includes(family(o.name));
  const rest = hits.filter(o => o.name !== family(o.name));
  const variations = [...rest.filter(inFam), ...rest.filter(o => !inFam(o))].slice(0, limit);
  return { families, variations };
}

/** Auswahl umschalten: ganze Eröffnung ersetzt ihre einzeln gewählten Varianten. */
export function selectOpening(selected: string[], name: string): string[] {
  if (selected.includes(name)) return selected.filter(n => n !== name);
  if (selected.some(s => isUnder(name, s))) return selected;
  return [...selected.filter(s => !isUnder(s, name)), name];
}

export interface ActiveEntry { name: string; scope: "alle Varianten" | "nur diese Variante"; cards: number }

/** Was gerade trainiert wird – mit Umfang und Kartenzahl (ohne „Meine Fehler“). */
export function activeSummary(selected: string[], cards: Card[]): ActiveEntry[] {
  return selected.map(name => ({
    name,
    scope: family(name) === name ? "alle Varianten" : "nur diese Variante",
    cards: cards.filter(c => c.type !== "my_mistake" && matchesOpening(c, [name])).length,
  }));
}

export function generatorCommand(name: string, side: Side, range: [number, number]): string {
  return `python -m generator generate --eroeffnung "${name}" --farbe ${side === "white" ? "weiss" : "schwarz"} --rating ${range[0]}-${range[1]}`;
}

export const familyFile = (name: string) => lichessTag(family(name)) + ".json";

export function renderOpenings(root: HTMLElement, list: OpeningEntry[], initial: string[], initialCards: Card[],
                               actions: { toggle: (name: string) => Promise<{ message: string; selected: string[]; cards: Card[] }> }): void {
  let selected = [...initial];
  let cards = initialCards;
  const status = h("p", { class: "muted" });
  const active = h("div", { class: "active" });
  const results = h("div", { class: "results" });

  const flip = async (name: string) => {
    status.textContent = "Einen Moment …";
    const r = await actions.toggle(name);
    selected = r.selected; cards = r.cards;
    status.textContent = r.message;
    drawActive(); draw(input.value);
  };

  const drawActive = () => {
    const rows = activeSummary(selected, cards);
    active.replaceChildren(h("h3", {}, "Aktiv trainiert"),
      ...(rows.length ? rows.map(a => h("div", { class: "active-row" },
        h("div", {}, h("b", {}, a.name), h("div", { class: "muted" }, `${a.scope} · ${a.cards} Karten`)),
        h("button", { class: "small", onclick: () => void flip(a.name) }, "✕")))
        : [h("p", { class: "muted" }, "Nichts ausgewählt – es werden Karten aller Eröffnungen trainiert.")]),
      h("p", { class: "muted hint" }, "„Meine Fehler“ aus chess.com laufen immer mit."));
  };

  const draw = (q: string) => {
    const { families, variations } = groupResults(list, q);
    const items: Node[] = [];
    if (families.length) items.push(h("h4", {}, "Ganze Eröffnung (mit allen Varianten)"));
    for (const f of families) {
      const on = selected.includes(f.name);
      items.push(h("button", { class: `row family${on ? " on" : ""}`, onclick: () => void flip(f.name) },
        h("span", { class: "eco" }, f.eco), " ", h("b", {}, f.name), h("span", { class: "muted" }, ` – alle ${f.variations} Varianten`), on ? " ✓" : ""));
    }
    if (variations.length) items.push(h("h4", {}, "Nur eine Variante"));
    for (const v of variations) {
      const parent = selected.find(s => s !== v.name && (v.name.startsWith(s + ":") || v.name.startsWith(s + ",")));
      const on = selected.includes(v.name);
      items.push(h("button", { class: `row variant${on ? " on" : ""}${parent ? " covered" : ""}`, onclick: () => { if (!parent) void flip(v.name); } },
        h("span", { class: "eco" }, v.eco), " ", v.name, parent ? h("span", { class: "muted" }, " – schon enthalten") : on ? " ✓" : ""));
    }
    results.replaceChildren(...items);
  };

  const input = h("input", { type: "search", placeholder: "Eröffnung suchen, z. B. caro", oninput: (e: Event) => draw((e.target as HTMLInputElement).value) });
  drawActive();
  root.replaceChildren(h("h2", {}, "Eröffnungen"), active, input, status, results);
}
