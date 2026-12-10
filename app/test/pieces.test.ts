import { describe, expect, test } from "vitest";
import { installPieces, pieceCss, pieceSvg, pieceUrl, ROLES } from "../src/ui/pieces";

const colors = ["white", "black"] as const;

describe("Muster pieces", () => {
  test("exports the six chess roles", () => {
    expect(ROLES).toEqual(["king", "queen", "rook", "bishop", "knight", "pawn"]);
  });

  test("renders valid SVG for every color and role", () => {
    for (const color of colors) {
      for (const role of ROLES) {
        const document = new DOMParser().parseFromString(pieceSvg(color, role), "image/svg+xml");
        expect(document.querySelector("parsererror"), `${color} ${role} should parse`).toBeNull();
        expect(document.documentElement.localName).toBe("svg");
        expect(document.documentElement.getAttribute("viewBox")).toBe("0 0 45 45");
      }
    }
  });

  test("renders different SVG for each color of the same role", () => {
    for (const role of ROLES) {
      expect(pieceSvg("white", role)).not.toBe(pieceSvg("black", role));
    }
  });

  test("creates exactly twelve CSS rules with data SVG backgrounds", () => {
    const css = pieceCss();
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];

    expect(rules).toHaveLength(12);
    for (const color of colors) {
      for (const role of ROLES) {
        const selector = `.cg-wrap piece.${role}.${color}`;
        const matchingRules = rules.filter(([, ruleSelector]) => ruleSelector.trim() === selector);
        expect(matchingRules).toHaveLength(1);
        expect(matchingRules[0]?.[2]).toMatch(/background-image:\s*url\("data:image\/svg\+xml[^\"]*"\)/);
      }
    }
  });

  test("installs one style element even when called twice", () => {
    const document = window.document.implementation.createHTMLDocument("pieces");

    installPieces(document);
    installPieces(document);

    expect(document.head.querySelectorAll("style#muster-pieces")).toHaveLength(1);
    expect(document.head.querySelector("style#muster-pieces")?.textContent).toBe(pieceCss());
  });

  test("creates data SVG URLs", () => {
    for (const color of colors) {
      for (const role of ROLES) {
        expect(pieceUrl(color, role).startsWith("data:image/svg+xml")).toBe(true);
      }
    }
  });
});
