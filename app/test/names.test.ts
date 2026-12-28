import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { germanName, germanVariant } from "../src/core/names";

describe("germanName", () => {
  it("translates opening names and variants", () => {
    expect(germanName("Italian Game")).toBe("Italienische Partie");
    expect(germanName("Sicilian Defense: Alapin Variation")).toBe("Sizilianische Verteidigung: Alapin-Variante");
    expect(germanName("Caro-Kann Defense: Advance Variation")).toBe("Caro-Kann-Verteidigung: Vorstoßvariante");
    expect(germanName("Italian Game: Classical Variation, Giuoco Pianissimo"))
      .toBe("Italienische Partie: Klassische Variante, Giuoco Pianissimo");
    expect(germanName("Unknown Opening: Foo")).toBe("Unknown Opening: Foo");
    expect(germanName("")).toBe("");
  });

  it("translates known opening names inside the variation too", () => {
    expect(germanName("Italian Game: Two Knights Defense, Modern Bishop's Opening"))
      .toBe("Italienische Partie: Zweispringerspiel im Nachzug, Moderne Läufereröffnung");
  });

  it("turns descriptive English variant names into German", () => {
    expect(germanVariant("Scotch Invitation Declined")).toBe("Schottische Einladung (abgelehnt)");
    expect(germanVariant("Classical Variation, with d5")).toBe("Klassische Variante, mit d5");
    expect(germanVariant("Anderssen Defense")).toBe("Anderssen-Verteidigung");
    expect(germanVariant("Greco's Attack")).toBe("Greco-Angriff");
    expect(germanVariant("Max Lange Attack")).toBe("Max-Lange-Angriff");
    expect(germanVariant("Smith-Morra Gambit Accepted")).toBe("Smith-Morra-Gambit (angenommen)");
    expect(germanName("Vienna Gambit, with Max Lange Defense")).toBe("Wiener Gambit, mit Max-Lange-Verteidigung");
    expect(germanName("Queen's Indian Defense, with e3")).toBe("Damenindische Verteidigung, mit e3");
  });

  it("leaves no English words in any shipped name", () => {
    const names = new Set<string>();
    for (const dir of ["packs", "motifs", "notes"]) {
      const root = `public/${dir}/`;
      for (const file of readdirSync(root).filter(f => f.endsWith(".json") && !/\.(variants|alts)\.json$/.test(f))) {
        const data = JSON.parse(readFileSync(root + file, "utf8"));
        for (const c of data.cards ?? []) names.add(c.variation).add(c.openingName);
        if (dir === "notes") for (const v of data.variations ?? []) names.add(v.name);
      }
    }
    const english = /\b(Variations?|Defen[cs]es?|Attack|Counterattack|Countergambit|Line|with|Opening|Accepted|Declined|Knights?|Bishop|Bishop's|King's|Queen|Queen's|Pawns?|Closed|Open|Modern|Classical|Normal|Traditional|Accelerated|Delayed|Scotch|Vienna|English|French|Italian|Sicilian|Scandinavian|Hungarian|Yugoslav|Exchange|Advance|Main|Old|Rare|Symmetrical|Double|Sacrifice|Offer|Trap|Formation|Bind|Swap|Transfer|Development|Hybrid|Order|Dragon|Bayonet|Icelandic|Portuguese|American|Chameleon|Endgame|Nc6)\b/;
    const left = [...names].filter(Boolean).map(n => germanName(n)).filter(n => english.test(n));
    expect(names.size).toBeGreaterThan(400);
    expect(left).toEqual([]);
  });
});
