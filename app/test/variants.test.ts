import { afterEach, expect, test } from "vitest";
import { setFetcher } from "../src/data/packs";
import { loadVariants, parseVariants, variantOf } from "../src/ui/variants";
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
