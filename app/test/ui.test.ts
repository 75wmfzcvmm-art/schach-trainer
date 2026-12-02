import { describe, expect, it } from "vitest";
import { generatorCommand, searchOpenings, type OpeningEntry } from "../src/ui/openings";
import { renderHome } from "../src/ui/home";
import { DEFAULT_SETTINGS } from "../src/settings";

const LIST: OpeningEntry[] = [
  { eco: "C50", name: "Italian Game", uci: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"], fen: "" },
  { eco: "C55", name: "Italian Game: Two Knights Defense", uci: [], fen: "" },
  { eco: "B20", name: "Sicilian Defense", uci: ["e2e4", "c7c5"], fen: "" },
];

describe("openings screen helpers", () => {
  it("opening search finds Italian Game, shortest name first", () => {
    expect(searchOpenings(LIST, "italian").map(o => o.name)).toEqual(["Italian Game", "Italian Game: Two Knights Defense"]);
    expect(searchOpenings(LIST, "two knights").map(o => o.name)).toEqual(["Italian Game: Two Knights Defense"]);
  });

  it("copy command contains --eroeffnung and selected name", () => {
    const cmd = generatorCommand("Italian Game", "black", [1400, 1800]);
    expect(cmd).toBe('python -m generator generate --eroeffnung "Italian Game" --farbe schwarz --rating 1400-1800');
  });
});

describe("home", () => {
  it("empty session shows generator hint", () => {
    const el = document.createElement("div");
    renderHome(el, { due: 0, fresh: 0, hitRate: null, ratings: {}, settings: { ...DEFAULT_SETTINGS, openings: ["Italian Game"] }, side: "white" }, { start: () => {} });
    expect(el.textContent).toContain("noch keine Karten");
    expect(el.textContent).toContain('--eroeffnung "Italian Game"');
  });

  it("shows counts and start button when cards are available", () => {
    const el = document.createElement("div");
    let started = false;
    renderHome(el, { due: 3, fresh: 5, hitRate: 0.8, ratings: { "Italian Game|trap_punish": 1260 }, settings: DEFAULT_SETTINGS, side: "white" }, { start: () => { started = true; } });
    expect(el.textContent).toContain("3");
    expect(el.textContent).toContain("80 %");
    (el.querySelector("button.start") as HTMLButtonElement).click();
    expect(started).toBe(true);
  });
});

import { familyFile } from "../src/ui/openings";
describe("motif pack file names follow Lichess tags", () => {
  it("drops apostrophes, dots and accents, keeps hyphens", () => {
    expect(familyFile("King's Gambit Accepted: Bishop's Gambit")).toBe("Kings_Gambit_Accepted.json");
    expect(familyFile("Grünfeld Defense: Exchange Variation")).toBe("Grunfeld_Defense.json");
    expect(familyFile("Caro-Kann Defense")).toBe("Caro-Kann_Defense.json");
    expect(familyFile("St. George Defense")).toBe("St_George_Defense.json");
  });
});

import { renderOpenings } from "../src/ui/openings";
describe("openings screen", () => {
  it("shows the chosen opening as chip after selecting it", async () => {
    const el = document.createElement("div");
    renderOpenings(el, LIST, [], { toggle: async n => `${n} gewählt` });
    const input = el.querySelector("input")!;
    input.value = "italian"; input.dispatchEvent(new Event("input"));
    (el.querySelector("button.row") as HTMLButtonElement).click();
    await new Promise(r => setTimeout(r, 0));
    expect(el.querySelector(".chips")!.textContent).toContain("Italian Game");
    expect(el.querySelector("button.row")!.classList.contains("on")).toBe(true);
  });
});
