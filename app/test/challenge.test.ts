import { describe, expect, test } from "vitest";
import { challengeLink, parseChallenge } from "../src/core/challenge";

const base = `${location.origin}${location.pathname}#/challenge/`;

describe("challengeLink", () => {
  test("baut den Link aus der Adresse der App und der Karten-ID", () => {
    expect(challengeLink("14c2afe3a3d0")).toBe(`${base}14c2afe3a3d0`);
  });

  test("hängt das Ergebnis als Zahlen an", () => {
    expect(challengeLink("karte_01-a", { tries: 3, seconds: 42 })).toBe(`${base}karte_01-a?t=3&s=42`);
  });

  test("kodiert die Karten-ID, damit sie den Hash nicht aufbrechen kann", () => {
    expect(challengeLink("a/b?c")).toBe(`${base}a%2Fb%3Fc`);
  });

  test("enthält nur Karten-ID und Zahlen, keine persönlichen Daten", () => {
    const url = challengeLink("abc", { tries: 1, seconds: 9 });
    expect(new URL(url).hash).toBe("#/challenge/abc?t=1&s=9");
    expect(url.startsWith(`${location.origin}${location.pathname}#/challenge/abc?t=1&s=9`)).toBe(true);
  });
});

describe("parseChallenge", () => {
  test("liest Karten-ID, Versuche und Sekunden", () => {
    expect(parseChallenge("#/challenge/abc123?t=2&s=45")).toEqual({ cardId: "abc123", tries: 2, seconds: 45 });
  });

  test("geht auch ohne Ergebnis", () => {
    const challenge = parseChallenge("#/challenge/abc123");
    expect(challenge).toEqual({ cardId: "abc123" });
    expect(challenge && "tries" in challenge).toBe(false);
    expect(challenge && "seconds" in challenge).toBe(false);
  });

  test("erlaubt Buchstaben, Ziffern, Binde- und Unterstrich", () => {
    expect(parseChallenge("#/challenge/Ab_1-x")).toEqual({ cardId: "Ab_1-x" });
  });

  test("Nulldurchgang: Link ergibt wieder dieselbe Herausforderung", () => {
    const url = challengeLink("14c2afe3a3d0", { tries: 4, seconds: 70 });
    expect(parseChallenge(new URL(url).hash)).toEqual({ cardId: "14c2afe3a3d0", tries: 4, seconds: 70 });
  });

  test("lehnt böswillige Karten-IDs und fremde Adressen ab", () => {
    const bad = [
      "#/challenge/../../etc/passwd?t=1&s=1",
      "#/challenge/..%2F..%2Fetc?t=1&s=1",
      "#/challenge/abc%20def",
      "#/challenge/abc.def",
      "#/challenge/abc<script>",
      "#/challenge/abc/extra",
      "#/challenge/?t=1&s=1",
      "#/challenge/",
      "#/challenge",
      "#/train/abc",
      "",
    ];
    for (const hash of bad) expect(parseChallenge(hash), hash).toBeNull();
  });

  test("verwirft Zahlen außerhalb 0–999 oder ohne ganze Zahl", () => {
    expect(parseChallenge("#/challenge/abc?t=0&s=0")).toEqual({ cardId: "abc", tries: 0, seconds: 0 });
    expect(parseChallenge("#/challenge/abc?t=999&s=999")).toEqual({ cardId: "abc", tries: 999, seconds: 999 });
    expect(parseChallenge("#/challenge/abc?t=1000&s=5")).toEqual({ cardId: "abc", seconds: 5 });
    expect(parseChallenge("#/challenge/abc?t=-1&s=1")).toEqual({ cardId: "abc", seconds: 1 });
    expect(parseChallenge("#/challenge/abc?t=1.5&s=abc")).toEqual({ cardId: "abc" });
    expect(parseChallenge("#/challenge/abc?t=&s=1e2")).toEqual({ cardId: "abc" });
  });
});
