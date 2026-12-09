import { describe, it, expect } from "vitest";
import { germanName } from "../src/core/names";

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
      .toBe("Italienische Partie: Zweispringerspiel im Nachzug, Modern Bishop's Opening");
  });
});
