import { describe, expect, test } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import { cardId, epdOf, lineId, mistakeId, taskEpd } from "../src/core/ids";
import { mergePack, validatePack } from "../src/core/pack";
import type { Card, Pack } from "../src/core/types";

const EPD = "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq -";

describe("ids", () => {
  test("ids match python", async () => {
    expect(await cardId("trap_punish", EPD, "f3d4")).toBe("9ccf0692ffca");
    expect(await lineId(["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"])).toBe("6a6d43047cac");
    expect(await mistakeId(EPD)).toBe("2643a9f0d0a9");
  });
  test("task epd applies setup move", () => {
    expect(taskEpd(example.cards[0].fen, "c6d4")).toBe(EPD);
  });
  test("epd drops en passant square without capture", () => {
    expect(epdOf("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1"))
      .toBe("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -");
  });
  test("epd keeps en passant square when capture possible", () => {
    expect(epdOf("rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 3"))
      .toBe("rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b KQkq e3");
  });
});

describe("validatePack", () => {
  test("accepts example", () => {
    const pack = validatePack(example);
    expect(pack.cards).toHaveLength(2);
    expect(pack.entry.slug).toBe("italian-game-white");
  });
  test("keeps Lichess ratings on motif cards", () => {
    const motif = { ...example.cards[0], type: "motif", rating: 1375 };
    const pack = validatePack({ ...example, cards: [motif] });
    expect(pack.cards[0].rating).toBe(1375);
  });
  test("reads packs of version 3 (no explanations) and 4 (with explanations)", () => {
    expect(validatePack({ ...example, version: 3 }).cards.length).toBe(example.cards.length);
    const v4 = { ...example, version: 4, cards: example.cards.map(c => ({ ...c, explain: "Die Falle: …" })) };
    expect(validatePack(v4).cards[0].explain).toBe("Die Falle: …");
    expect(() => validatePack({ ...example, version: 5 })).toThrow(/Version/);
    expect(() => validatePack({ ...v4, cards: [{ ...v4.cards[0], explain: 42 }] })).toThrow();
  });

  test("liest Erklärteile mit Überschriften und den Verwechslungs-Hinweis", () => {
    const parts = { why: "4…f6? ist ein Fehler: 5.Sh4!", threat: "Danach drohst du 6.Dh5+." };
    const p = validatePack({ ...example, version: 4, cards: [{ ...example.cards[0], explainParts: parts, mixup: "Nicht mit Sxe5 verwechseln." }] });
    expect(p.cards[0].explainParts).toEqual(parts);
    expect(p.cards[0].mixup).toBe("Nicht mit Sxe5 verwechseln.");
    expect(() => validatePack({ ...example, cards: [{ ...example.cards[0], explainParts: { threat: "ohne why" } }] })).toThrow(/Karte/);
    expect(() => validatePack({ ...example, cards: [{ ...example.cards[0], mixup: 3 }] })).toThrow(/Karte/);
  });

  test("liest den Merksatz, ein falscher Typ macht die Karte ungültig", () => {
    const p = validatePack({ ...example, cards: [{ ...example.cards[0], tip: "Erst die Mitte." }] });
    expect(p.cards[0].tip).toBe("Erst die Mitte.");
    expect(() => validatePack({ ...example, cards: [{ ...example.cards[0], tip: 3 }] })).toThrow(/Merksatz/);
  });

  test("rejects version 1 with German message", () => {
    expect(() => validatePack({ ...example, version: 1 })).toThrow(/Version/);
  });
  test("rejects flat playable lists from format v2", () => {
    const bad = { ...example, cards: [{ ...example.cards[0], playable: ["d2d3"] }] };
    expect(() => validatePack(bad)).toThrow(/Karte/);
  });
  test("rejects card with broken move", () => {
    const bad = { ...example, cards: [{ ...example.cards[0], solution: ["Nf3"] }] };
    expect(() => validatePack(bad)).toThrow(/Karte/);
  });
});

describe("mergePack", () => {
  const pack = validatePack(example) as Pack;
  const [trap, line] = pack.cards;
  test("keeps unchanged, replaces changed, lists removed ids", () => {
    const changedTrap: Card = { ...trap, solution: ["f3d4"] };
    const orphan: Card = { ...line, id: "aaaaaaaaaaaa" };
    const otherEntry: Card = { ...line, id: "bbbbbbbbbbbb", entry: "slav-defense-black" };
    const r = mergePack([changedTrap, line, orphan, otherEntry], pack);
    expect(r.upsert.map(c => c.id)).toEqual([trap.id]);
    expect(r.upsert[0].solution).toEqual(trap.solution);
    expect(r.remove).toEqual(["aaaaaaaaaaaa"]);
  });
  test("new cards are upserted", () => {
    const r = mergePack([], pack);
    expect(r.upsert).toHaveLength(2);
    expect(r.remove).toEqual([]);
  });
});
