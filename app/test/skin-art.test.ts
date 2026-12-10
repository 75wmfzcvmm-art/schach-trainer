import { expect, test } from "vitest";
import { SKINS } from "../src/core/skins";
import { missingCostumes, skinImage } from "../src/ui/skinArt";

const svgOf = (url: string) => decodeURIComponent(url.split(",")[1]);

test("every skin in the shop has a costumed figure", () => {
  expect(missingCostumes()).toEqual([]);
});

test("each costumed figure is a valid picture of the right piece in both colours", () => {
  for (const s of SKINS) for (const color of ["white", "black"] as const) {
    const url = skinImage(s.id, color)!;
    expect(url.startsWith("data:image/svg+xml")).toBe(true);
    const doc = new DOMParser().parseFromString(svgOf(url), "image/svg+xml");
    expect(doc.querySelector("parsererror")).toBeNull();
    expect(doc.documentElement.getAttribute("viewBox")).toBe("0 0 45 45");
  }
  expect(svgOf(skinImage("pawn-h-feuerwehrmann", "black")!)).not.toBe(svgOf(skinImage("pawn-h-feuerwehrmann", "white")!));
});

test("unknown skins give no picture", () => {
  expect(skinImage("gibt-es-nicht", "white")).toBeNull();
});

test("a skin with its own picture is just that picture – no chess piece underneath, the same for both colours", () => {
  const svg = svgOf(skinImage("king-echter-koenig", "white")!);
  expect(svg).toContain("<image");
  expect(svg).not.toContain("<path");
  expect(skinImage("king-echter-koenig", "black")).toBe(skinImage("king-echter-koenig", "white"));
});

test("the Christmas king is Tobias' picture too", () => {
  expect(svgOf(skinImage("king-weihnachtsmann", "white")!)).not.toContain("<path");
});
