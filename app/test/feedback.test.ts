import { beforeEach, describe, expect, test } from "vitest";
import { afterSession, bugAnswered, nextAsk, type FeedbackState } from "../src/core/feedback";
import { resetDb } from "../src/data/db";

const gut = { total: 5, correct: 5 };
const schlecht = { total: 5, correct: 1 };
const tag = (n: number) => new Date(2027, 0, 1 + n, 12);

/** Je Tag eine Runde; liefert, an welchen Tagen wonach gefragt wird. */
function lauf(tage: number, run = gut, canRate = true) {
  let state: FeedbackState | undefined;
  const out: [number, string][] = [];
  for (let n = 0; n < tage; n++) {
    const r = nextAsk(state, run, tag(n), canRate);
    state = r.state;
    if (r.ask) out.push([n + 1, r.ask]);
  }
  return out;
}

describe("Bewertung und Fehler-Fenster", () => {
  test("Bewertung ab dem 3. Tag mit Erfolg, danach erst nach 120 Tagen", () => {
    const rating = lauf(130).filter(([, a]) => a === "rating").map(([t]) => t);
    expect(rating).toEqual([3, 123]);
  });
  test("mehrere Runden am selben Tag zählen als ein Tag", () => {
    let state: FeedbackState | undefined;
    for (let i = 0; i < 9; i++) {
      const r = nextAsk(state, gut, tag(0), true);
      state = r.state;
      expect(r.ask).toBeNull();
    }
  });
  test("ohne Erfolg keine Bewertung, bei schwacher Runde auch kein Fenster", () => {
    expect(lauf(60, schlecht)).toEqual([]);
  });
  test("im Browser nie eine Bewertung, Fehler-Fenster ab Tag 5 alle 30 Tage", () => {
    expect(lauf(70, gut, false)).toEqual([[5, "bug"], [35, "bug"], [65, "bug"]]);
  });
  test("Fenster nicht in der Woche nach der Bewertungsfrage", () => {
    expect(lauf(12)).toEqual([[3, "rating"], [10, "bug"]]);
  });
  describe("gespeichert", () => {
    beforeEach(resetDb);
    test("nach zweimal „Gerade nicht“ nur noch alle 90 Tage", async () => {
      const tage: number[] = [];
      for (let n = 0; n < 160; n++) {
        if (await afterSession(gut, tag(n), false) === "bug") { tage.push(n + 1); await bugAnswered(false); }
      }
      expect(tage).toEqual([5, 35, 125]);
    });
  });
});
