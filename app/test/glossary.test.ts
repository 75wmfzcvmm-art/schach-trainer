import { describe, expect, test } from "vitest";
import { splitGlossary } from "../src/core/glossary";

describe("splitGlossary", () => {
  test("marks matching whole words case-insensitively", () => {
    expect(splitGlossary("besetzt das Zentrum und entwickelt den Springer")).toEqual([
      "besetzt das ", { word: "Zentrum", term: "Zentrum" }, " und ", { word: "entwickelt", term: "Entwickeln" }, " den Springer",
    ]);
  });
  test("does not mark a word inside a larger word", () => {
    expect(splitGlossary("Zentrumsbauer")).toEqual(["Zentrumsbauer"]);
  });
  test("marks each term only once and preserves the source text", () => {
    const text = "Zentrum, Zentrum; entwickelt und entwickelt.";
    const parts = splitGlossary(text);
    expect(parts.filter(part => typeof part !== "string")).toHaveLength(2);
    expect(parts.map(part => typeof part === "string" ? part : part.word).join("")).toBe(text);
  });
});
