import { afterEach, expect, test } from "vitest";
import { setFetcher } from "../src/data/packs";
import { chipNames } from "../src/ui/components/PlaceVariants";
import { loadVariants, parseVariants, placeVariants, plansFor, variantOf } from "../src/ui/variants";
import fixture from "./fixtures/variants-italian.json";

afterEach(() => setFetcher((u, i) => fetch(u, i)));

test("gültige Datei: Varianten und Landkarte mit Zugnamen", () => {
  const v = parseVariants(fixture)!;
  expect(v.variants.map(x => x.name)).toEqual(["Ruhige Italienische", "Zweispringerspiel"]);
  expect(v.variants[0].verwechslung).toMatch(/Zweispringerspiel/);
  expect(v.variants[1].verwechslung).toBeUndefined();
  expect(v.landkarte[0].zweige.map(z => z.san)).toEqual(["3…Lc5", "3…Sf6"]);
});

test("kaputte Einträge fallen weg, eine kaputte Datei ergibt null", () => {
  expect(parseVariants({ variants: "x" })).toBeNull();
  expect(parseVariants(null)).toBeNull();
  const v = parseVariants({ ...fixture, variants: [...fixture.variants, { id: "x", name: "ohne Texte", match: "e2e4 e7e5" }] })!;
  expect(v.variants).toHaveLength(2);
  const w = parseVariants({ ...fixture, landkarte: [{ nach: "e2e4", zweige: [] }] })!;
  expect(w.landkarte).toEqual([]);
});

test("eine Karte gehört zur Variante, deren Zugfolge ihre Züge beginnt", () => {
  const v = parseVariants(fixture)!;
  expect(variantOf(v, ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "f3g5"])?.id).toBe("zwei-springer");
  expect(variantOf(v, ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"])).toBeUndefined();
  expect(variantOf(v, ["d2d4"])).toBeUndefined();
});

test("fehlende Datei: keine Steckbriefe, kein Fehler", async () => {
  setFetcher(async () => new Response("", { status: 404 }));
  expect(await loadVariants("gibt-es-nicht")).toBeNull();
  setFetcher(async () => Response.json(fixture));
  expect((await loadVariants("italian-game-white"))?.variants).toHaveLength(2);
});

test("Orte zeigen die Varianten ihrer Karten, neue zuerst", () => {
  const v = parseVariants(fixture)!;
  const card = (id: string, history: string[], setupMove: string | null = null) => ({ id, history, setupMove, solution: ["d2d3"] });
  const cards = [
    card("a", ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5"]),
    card("b", ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"], "g8f6"),
    card("c", ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "c2c3"]),
    card("d", ["d2d4"]),
  ];
  const pv = placeVariants(v, cards, ["a", "b", "c", "d"], [{ at: 1 }, { at: 4 }]);
  expect(pv[0].map(x => x.variant.id)).toEqual(["giuoco-piano"]);
  // Zweispringer ist am zweiten Ort neu und steht vorn; Aufbauzug zählt mit
  expect(pv[1].map(x => x.variant.id)).toEqual(["zwei-springer", "giuoco-piano"]);
  expect(pv[1][0].line).toEqual(["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "d2d3"]);
  // Ohne Satz an der Karte steht der Plan der Variante da
  expect(pv[1][0].text).toBe(pv[1][0].variant.ziel);
});

test("Mehrere Linien einer Variante: je Abzweigung eine, mit dem Satz der Karte", () => {
  const v = parseVariants(fixture)!;
  const start = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5"];
  const card = (id: string, rest: string[]) => ({ id, type: "line", history: [], setupMove: null, solution: [...start, ...rest], explain: `Satz ${id}` });
  const cards = [card("a", ["c2c3", "g8f6", "d2d3"]), card("b", ["c2c3", "d7d6", "d2d4"]), card("c", ["d2d3"])];
  const [pv] = placeVariants(v, cards, ["a", "b", "c"], [{ at: 3 }]);
  expect(pv.map(x => x.text)).toEqual(["Satz a", "Satz b", "Satz c"]);
  expect(chipNames(pv)).toEqual(["4…Sf6", "4…d6", "4.d3"]);
});

test("Mittelspiel-Pläne: kaputte fallen weg, zur Karte gehören die ihrer Variante", async () => {
  const { plansFor } = await import("../src/ui/variants");
  const { planWalk } = await import("../src/ui/explainWalk");
  const ok = { id: "a", titel: "A", merksatz: "M.", text: "T.", zuege: ["e2e4"], pfeile: [], ringe: ["e5"], varianten: [] };
  const v = parseVariants({ ...fixture, mittelspiel: [
    ok,
    { ...ok, id: "nur-c5", varianten: [fixture.variants[0].id] },
    { ...ok, id: "kaputt", ringe: ["z9"] },
    { id: "ohne-text", titel: "x", merksatz: "y", zuege: [] },
  ] })!;
  expect(v.mittelspiel.map(p => p.id)).toEqual(["a", "nur-c5"]);
  const first = fixture.variants[0];
  expect(plansFor(v, first.match[0]).map(p => p.id)).toEqual(["a", "nur-c5"]);
  expect(plansFor(v, ["d2d4"]).map(p => p.id)).toEqual(["a", "nur-c5"]);
  const steps = planWalk(plansFor(v, first.match[0]));
  expect(steps[0]).toMatchObject({ title: "A", text: "M. T.", focus: ["e5"], plan: true });
  expect(steps[0].fen.startsWith("rnbqkbnr/pppppppp/8/8/4P3/")).toBe(true);
  expect(parseVariants(fixture)!.mittelspiel).toEqual([]);
});

test("die echte Datei für Italienisch (Weiß) liefert Pläne mit Pfeilen", async () => {
  const { readFileSync } = await import("node:fs");
  const { planWalk } = await import("../src/ui/explainWalk");
  const v = parseVariants(JSON.parse(readFileSync(`${process.cwd()}/public/notes/italian-game-white.variants.json`, "utf8")))!;
  expect(v.mittelspiel.length).toBeGreaterThanOrEqual(4);
  const steps = planWalk(v.mittelspiel);
  expect(steps).toHaveLength(v.mittelspiel.length);
  expect(steps.every(s => s.arrows.length > 0)).toBe(true);
});

test("Zweispringer: scharfe Karten bekommen ihre eigenen Pläne statt der ruhigen", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p: string) => JSON.parse(readFileSync(`${process.cwd()}/public/${p}`, "utf8"));
  const v = parseVariants(read("notes/italian-game-white.variants.json"))!;
  const START = "e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 ";
  const of = (rest: string) => (START + rest).split(" ");
  const quiet = new Set(["hebel-d4", "springerweg", "laeufer-b3"]);
  for (const [id, variant] of [["f3g5 d7d5 e4d5", "springer-g5"], ["d2d4 e5d4 e1g1 f6e4 f1e1", "springer-e4"], ["d2d3 f8e7 e1g1", "springer-f6"]]) {
    expect(variantOf(v, of(id))?.id, id).toBe(variant);
  }
  expect(plansFor(v, of("f3g5 d7d5 e4d5")).some(p => quiet.has(p.id))).toBe(false);
  expect(plansFor(v, of("d2d4 e5d4 e1g1 f6e4 f1e1")).some(p => quiet.has(p.id))).toBe(false);
});
