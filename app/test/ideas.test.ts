import { expect, test } from "vitest";
import { ideaFor } from "../src/core/ideas";

const DATA = {
  "italian-game-white": {
    plan: "Plan Italienisch.",
    variations: {
      "Italian Game: Classical Variation": "Idee Klassisch.",
      "Italian Game: Two Knights Defense": "Idee Zweispringer.",
    },
  },
};

test("exact variation text comes with the opening plan", () => {
  expect(ideaFor(DATA, "italian-game-white", "Italian Game: Classical Variation"))
    .toEqual({ plan: "Plan Italienisch.", variation: "Idee Klassisch." });
});

test("a sub-variation falls back to the shorter name", () => {
  expect(ideaFor(DATA, "italian-game-white", "Italian Game: Classical Variation, Giuoco Pianissimo")?.variation).toBe("Idee Klassisch.");
  expect(ideaFor(DATA, "italian-game-white", "Italian Game: Two Knights Defense, Modern Bishop's Opening")?.variation).toBe("Idee Zweispringer.");
});

test("an unknown variation still gets the plan", () => {
  expect(ideaFor(DATA, "italian-game-white", "Italian Game: Paris Defense")).toEqual({ plan: "Plan Italienisch." });
});

test("unknown openings and own mistakes have no idea", () => {
  expect(ideaFor(DATA, "", "Eigene Partie")).toBeUndefined();
  expect(ideaFor(DATA, "nope", "x")).toBeUndefined();
});
