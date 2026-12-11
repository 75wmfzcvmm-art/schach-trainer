import { describe, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import example from "../../schema/fixtures/example-pack.json";
import { mistakeRows, mistakeStats, summaryText } from "../src/core/mistakes";
import type { Card } from "../src/core/types";
import type { CardState } from "../src/core/state";

const base = example.cards[0] as Card;
const card = (id: string, type: Card["type"] = "my_mistake", occurrences: { gameUrl: string; played: string; san: string }[] = [], gameUrl?: string): Card => ({
  ...base, id, type, gameUrl, mistake: { occurrences },
});
const state = (stability: number): CardState => ({ ...createEmptyCard(new Date("2026-12-01")), stability,
  lastResult: "correct", introduced: new Date("2026-12-01") });
const occ = (gameUrl: string) => ({ gameUrl, played: "e2e4", san: "e4" });

describe("mistakeRows", () => {
  test("filtert eigene Fehler und zählt Vorkommen, Partien und letzte Partie", () => {
    const cards = [card("a", "my_mistake", [occ("g1"), occ("g1"), occ("g2")]), card("b", "line", [occ("x")], "fallback")];
    const rows = mistakeRows(cards, new Map());
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ times: 3, games: 2, stage: "new", lastGameUrl: "g2" });
    expect(mistakeRows([card("fallback", "my_mistake", [], "fallback")], new Map())[0].lastGameUrl).toBe("fallback");
  });

  test("sortiert offene zuerst, dann Häufigkeit, Partien und ID; Eingaben bleiben unverändert", () => {
    const cards = [
      card("z", "my_mistake", [occ("1"), occ("2")]),
      card("b", "my_mistake", [occ("1"), occ("2")]),
      card("a", "my_mistake", [occ("1"), occ("2")]),
      card("c", "my_mistake", [occ("1"), occ("1")]),
      card("master", "my_mistake", [occ("1"), occ("2"), occ("3")]),
    ];
    const before = [...cards];
    const states = new Map<string, CardState>([["master", state(21)]]);
    expect(mistakeRows(cards, states).map(row => row.card.id)).toEqual(["a", "b", "z", "c", "master"]);
    expect(cards).toEqual(before);
  });
});

describe("mistakeStats", () => {
  test("zählt Gesamtzahl, offene und gemeisterte Zeilen", () => {
    const rows = mistakeRows([card("a"), card("b"), card("c")], new Map([["b", state(21)]]));
    expect(mistakeStats(rows)).toEqual({ total: 3, open: 2, mastered: 1 });
  });
});

test("repeated mistake count is labelled as patterns, not games", () => {
  expect(summaryText(4, 2)).toBe("4 wiederholte Fehlerstellen in 2 Partien gefunden");
});
