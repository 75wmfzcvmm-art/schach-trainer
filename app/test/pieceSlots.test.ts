import { describe, expect, it } from "vitest";
import { slotsAfter, slotsAfterOnBoard, startSlots } from "../src/core/pieceSlots";

describe("piece slots", () => {
  it("ordnet Weiß und Schwarz je 16 Startplätze zu", () => {
    expect(startSlots("white")).toHaveLength(16);
    expect(startSlots("white").get("e1")).toBe("king");
    expect(startSlots("white").get("a2")).toBe("pawn-a");
    expect(startSlots("black")).toHaveLength(16);
    expect(startSlots("black").get("e8")).toBe("king");
    expect(startSlots("black").get("h7")).toBe("pawn-h");
  });

  it("verfolgt Figuren und die kurze Rochade", () => {
    const slots = slotsAfter(["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "e1g1"], "white");
    expect(slots.get("g1")).toBe("king");
    expect(slots.get("f1")).toBe("rook-h");
    expect(slots.get("e4")).toBe("pawn-e");
  });

  it("verschiebt den Turm bei langer Rochade von Schwarz", () => {
    const slots = slotsAfter(["d2d4", "d7d5", "c1f4", "c8f5", "b1c3", "b8c6", "d1d2", "d8d7", "e1c1", "e8c8"], "black");
    expect(slots.get("c8")).toBe("king");
    expect(slots.get("d8")).toBe("rook-a");
  });

  it("entfernt eine eigene Figur, die vom Gegner geschlagen wird", () => {
    const slots = slotsAfter(["e2e4", "d7d5", "e4d5", "d8d5"], "white");
    expect(slots.has("d5")).toBe(false);
  });

  it("behandelt en passant für und gegen die eigene Seite", () => {
    const forUs = slotsAfter(["e2e4", "a7a6", "e4e5", "d7d5", "e5d6"], "white");
    expect(forUs.get("d6")).toBe("pawn-e");
    expect(forUs.has("d5")).toBe(false);
    const againstUs = slotsAfter(["a2a3", "e7e5", "a3a4", "e5e4", "d2d4", "e4d3"], "white");
    expect(againstUs.has("d2")).toBe(false);
    expect(againstUs.has("d3")).toBe(false);
  });

  it("behält bei Umwandlung den Platz des Bauern", () => {
    const slots = slotsAfterOnBoard(
      ["h2h4", "a7a6", "h4h5", "a6a5", "h5h6", "b7b6", "h6g7", "b6b5", "g7h8q"],
      [],
      "white",
    );
    expect(slots.get("h8")).toBe("pawn-h");
  });

  it("bricht bei einem illegalen Zug ab und gibt den bisherigen Stand zurück", () => {
    const slots = slotsAfter(["e2e4", "e7e5", "e4e6", "d2d4"], "white");
    expect(slots.get("e4")).toBe("pawn-e");
    expect(slots.has("d4")).toBe(false);
  });
});
