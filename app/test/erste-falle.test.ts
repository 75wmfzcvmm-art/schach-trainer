import { describe, expect, test } from "vitest";
import { DEFAULT_SETTINGS, type Settings } from "../src/core/settings";
import { buildSession } from "../src/core/scheduler";
import type { Card } from "../src/core/types";

const NOW = new Date("2026-12-05T12:00:00");
const S: Settings = { ...DEFAULT_SETTINGS, entries: ["italian-game-white"], strength: 2400, newPerDay: 5 };

let n = 0;
function card(p: Partial<Card> = {}): Card {
  const id = `erste-${(++n).toString(16).padStart(8, "0")}`;
  return { id, type: "line", entry: "italian-game-white", openingName: "Italian Game", variation: "Italian Game",
    fen: "", side: "white", history: [], setupMove: null, solution: ["e2e4", "e7e5"], playable: [], baseId: null, works: true, source: "", ...p };
}

describe("erste Runde eines ganz neuen Nutzers", () => {
  test("eine Falle ersetzt die letzte neue Karte, wenn keine dabei ist", () => {
    const lines = Array.from({ length: 6 }, () => card());
    const trap = card({ id: "erste-trap-5", type: "trap_punish", solution: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"] });
    const picked = buildSession(NOW, [...lines, trap], new Map(), S);
    expect(picked).toHaveLength(5);
    expect(picked.map(c => c.id)).toContain(trap.id);
    expect(picked.filter(c => c.type === "trap_punish")).toHaveLength(1);
  });

  test("eine Falle mit 7 Zügen Lösung wird nicht genommen", () => {
    const lines = Array.from({ length: 6 }, () => card());
    const trap = card({ type: "trap_punish", solution: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "d2d3"] });
    const picked = buildSession(NOW, [...lines, trap], new Map(), S);
    expect(picked).toHaveLength(5);
    expect(picked.map(c => c.id)).not.toContain(trap.id);
  });

  test("eine Falle aus einer gesperrten Station wird nicht gewählt", () => {
    const lines = Array.from({ length: 5 }, () => card({ type: "line", variation: "Italian Game: Classical Variation" }));
    const locked = card({ type: "trap_punish", variation: "Italian Game: Paris Defense", solution: ["e2e4"] });
    const picked = buildSession(NOW, [...lines, locked], new Map(), { ...S, strength: 600, newPerDay: 5 });
    expect(picked).toHaveLength(5);
    expect(picked.map(c => c.id)).not.toContain(locked.id);
  });
});
