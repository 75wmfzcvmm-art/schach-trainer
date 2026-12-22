import { describe, expect, it } from "vitest";
import type { JourneyProgress } from "../src/core/journey";
import type { Card } from "../src/core/types";
import type { JourneyData } from "../src/ui/journeyMap";
import { hasJourney } from "../src/ui/journeys";
import { arrival, worldLine, worldsOf } from "../src/ui/welten";

const journey = { from: "Von Palermo zum Ätna", theme: "", places: [{ name: "Palermo" }, { name: "Cefalù" }, { name: "Ätna" }] } as unknown as JourneyData;
const prog = (reached: number, seen: number, toNext: number): JourneyProgress => ({
  total: 20, seen, reached, toNext, order: [],
  places: [4, 11, 19].map(at => ({ at, status: "later", learn: [], unlockAt: null })),
});

describe("Welten", () => {
  it("nennt Welt, nächsten Ort und Karten bis dahin", () => {
    const w = worldLine("x", journey, prog(1, 7, 4));
    expect(w).toMatchObject({ title: "Von Palermo zum Ätna", next: "Cefalù", toNext: 4, reached: 1, places: 3 });
    expect(w.part).toBeCloseTo(3 / 7);
  });

  it("am Ziel gibt es keinen nächsten Ort", () => {
    expect(worldLine("x", journey, prog(3, 20, 0)).next).toBeNull();
  });

  it("meldet einen neuen Ort nur, wenn die Runde einen gebracht hat", () => {
    expect(arrival(journey, prog(0, 2, 2), prog(1, 5, 6))).toBe("Palermo");
    expect(arrival(journey, prog(1, 5, 6), prog(1, 8, 3))).toBeNull();
  });

  it("listet Welten in der Reihenfolge der Runde, ohne Doppelte und ohne Eröffnungen ohne Reise", () => {
    const withJourney = ["sicilian-defense-black", "london-system-white"].filter(hasJourney);
    expect(withJourney).toHaveLength(2);
    const cards = ["london-system-white", "keine-reise", "sicilian-defense-black", "london-system-white"].map(entry => ({ entry }) as Card);
    expect(worldsOf(cards)).toEqual(["london-system-white", "sicilian-defense-black"]);
  });
});
