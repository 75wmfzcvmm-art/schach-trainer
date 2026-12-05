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
    renderHome(el, { due: 0, fresh: 0, hitRate: null, ratings: {}, settings: { ...DEFAULT_SETTINGS, openings: ["Italian Game"] }, side: "white", active: [] }, { start: () => {} });
    expect(el.textContent).toContain("noch keine Karten");
    expect(el.textContent).toContain('--eroeffnung "Italian Game"');
  });

  it("shows counts and start button when cards are available", () => {
    const el = document.createElement("div");
    let started = false;
    renderHome(el, { due: 3, fresh: 5, hitRate: 0.8, ratings: { "Italian Game|trap_punish": 1260 }, settings: { ...DEFAULT_SETTINGS, openings: ["Caro-Kann Defense"] }, side: "white",
      active: [{ name: "Caro-Kann Defense", scope: "alle Varianten", cards: 34 }] }, { start: () => { started = true; } });
    expect(el.textContent).toContain("Aktiv");
    expect(el.textContent).toContain("Caro-Kann Defense · alle Varianten · 34 Karten");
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
  const CK = [{ eco: "B10", name: "Caro-Kann Defense", uci: [], fen: "" }, { eco: "B12", name: "Caro-Kann Defense: Advance Variation", uci: [], fen: "" }];
  it("selects a whole family and shows clearly what is active", async () => {
    const el = document.createElement("div");
    renderOpenings(el, CK, [], [], { toggle: async n => ({ message: `${n} aktiv`, selected: [n], cards: [] }) });
    expect(el.querySelector(".active")!.textContent).toContain("Nichts ausgewählt");
    const input = el.querySelector("input")!;
    input.value = "caro"; input.dispatchEvent(new Event("input"));
    expect(el.textContent).toContain("alle 1 Varianten");
    (el.querySelector("button.row.family") as HTMLButtonElement).click();
    await new Promise(r => setTimeout(r, 0));
    const active = el.querySelector(".active")!.textContent!;
    expect(active).toContain("Caro-Kann Defense");
    expect(active).toContain("alle Varianten");
    expect(el.querySelector("button.row.family")!.classList.contains("on")).toBe(true);
    expect(el.querySelector("button.row.variant")!.textContent).toContain("enthalten");
  });
});

import { renderAnalyse, type AnalyseDeps } from "../src/ui/analyse";
import type { GameRecord } from "../src/chesscom";

function deps(over: Partial<AnalyseDeps> = {}): AnalyseDeps & { saved: string[] } {
  const meta = new Map<string, unknown>();
  const saved: string[] = [];
  return {
    saved,
    settings: async () => ({ ...DEFAULT_SETTINGS }),
    saveUser: async u => { saved.push(u); },
    fetchGames: async () => [],
    getMeta: async <T,>(k: string) => meta.get(k) as T | undefined,
    putMeta: async (k: string, v: unknown) => { meta.set(k, v); },
    putCards: async () => {},
    openings: async () => [],
    engine: { analyse: async () => { throw new Error("x"); }, analyseMulti: async () => [] },
    ...over,
  };
}
const flush = () => new Promise(r => setTimeout(r, 0));

describe("analyse tab", () => {
  it("asks for the chess.com name first and saves it normalised", async () => {
    const el = document.createElement("div");
    const d = deps();
    await renderAnalyse(el, d);
    const input = el.querySelector("input") as HTMLInputElement;
    expect(el.textContent).toContain("chess.com-Name");
    input.value = "  OrganicNapkin ";
    (el.querySelector("button") as HTMLButtonElement).click();
    await flush();
    expect(d.saved).toEqual(["organicnapkin"]);
  });

  it("loads games and lists them", async () => {
    const g: GameRecord = { url: "u1", pgn: "1. e4 e5 *", endTime: 1764900000, timeClass: "blitz", white: "organicnapkin", black: "azriels2160",
      userColor: "white", result: "win", opponent: "azriels2160" };
    const el = document.createElement("div");
    await renderAnalyse(el, deps({ settings: async () => ({ ...DEFAULT_SETTINGS, chesscomUser: "organicnapkin" }), fetchGames: async () => [g] }));
    [...el.querySelectorAll("button")].find(b => b.textContent === "Partien laden")!.click();
    await flush(); await flush();
    expect(el.textContent).toContain("azriels2160");
    expect(el.textContent).toContain("blitz");
  });

  it("shows a German error when loading fails", async () => {
    const el = document.createElement("div");
    await renderAnalyse(el, deps({ settings: async () => ({ ...DEFAULT_SETTINGS, chesscomUser: "x" }),
      fetchGames: async () => { throw new Error("Spieler nicht gefunden – stimmt der chess.com-Name?"); } }));
    [...el.querySelectorAll("button")].find(b => b.textContent === "Partien laden")!.click();
    await flush(); await flush();
    expect(el.textContent).toContain("Spieler nicht gefunden");
  });
});

describe("analyse tab robustness", () => {
  const g: GameRecord = { url: "u1", pgn: "1. e4 e5 *", endTime: 1764900000, timeClass: "blitz", white: "me", black: "op",
    userColor: "white", result: "win", opponent: "op" };

  it("loads only once when the button is tapped twice", async () => {
    let calls = 0;
    const el = document.createElement("div");
    await renderAnalyse(el, deps({ settings: async () => ({ ...DEFAULT_SETTINGS, chesscomUser: "me" }),
      fetchGames: async () => { calls++; await new Promise(r => setTimeout(r, 5)); return [g]; } }));
    const btn = [...el.querySelectorAll("button")].find(b => b.textContent === "Partien laden")!;
    btn.click(); btn.click();
    await new Promise(r => setTimeout(r, 20));
    expect(calls).toBe(1);
  });

  it("shows an error with a way back when the opening list cannot be loaded", async () => {
    const el = document.createElement("div");
    const d = deps({ settings: async () => ({ ...DEFAULT_SETTINGS, chesscomUser: "me" }),
      openings: async () => { throw new Error("offline"); } });
    await d.putMeta("games:me", [g]);
    await renderAnalyse(el, d);
    (el.querySelector("button.game") as HTMLButtonElement).click();
    await flush(); await flush();
    expect(el.textContent).toContain("offline");
    expect([...el.querySelectorAll("button")].some(b => b.textContent === "Zurück")).toBe(true);
  });
});

