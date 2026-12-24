import { existsSync, readFileSync } from "node:fs";
import { render } from "@testing-library/preact";
import { describe, expect, test } from "vitest";
import { SKINS } from "../src/core/skins";
import type { Side } from "../src/core/types";
import { SKIN_IDS, skinSvg } from "../src/ui/skins/art";
import { SkinArt } from "../src/ui/skins/SkinArt";

const SIDES: Side[] = ["white", "black"];
const FIGUREN = `${process.cwd()}/../docs/produkt/figuren/`;
const clipIds = (svg: string) => [...svg.matchAll(/clipPath id="([^"]+)"/g)].map(m => m[1]);

test("zu jedem Skin im Katalog gibt es eine Zeichnung und umgekehrt", () => {
  expect([...SKIN_IDS].sort()).toEqual(SKINS.map(s => s.id).sort());
  expect(new Set(SKINS.map(s => s.name)).size).toBe(SKINS.length);
});

test("die ersten 15 Skins behalten ihre IDs, Käufe bleiben gültig", () => {
  expect(SKIN_IDS).toEqual(expect.arrayContaining([
    "pawn-knappe", "pawn-koch", "pawn-pirat", "pawn-astronaut", "pawn-feuerwehr", "knight-einhorn", "knight-ritterross", "bishop-zauberer",
    "bishop-biene", "rook-leuchtturm", "rook-burgturm", "queen-zauberin", "queen-meer", "king-krone", "king-winter",
  ]));
});

describe("skinSvg", () => {
  for (const id of SKIN_IDS) {
    for (const side of SIDES) {
      test(`${id} (${side}) ist gültiges SVG`, () => {
        const out = skinSvg(id, side);
        expect(out.startsWith("<svg")).toBe(true);
        expect(out.endsWith("</svg>")).toBe(true);
        expect(out).not.toMatch(/undefined|NaN|null/);
        expect(new DOMParser().parseFromString(out, "image/svg+xml").getElementsByTagName("parsererror")).toHaveLength(0);
        // Jede verwendete Schnittform gibt es in derselben Zeichnung
        for (const [, ref] of out.matchAll(/url\(#([^)]+)\)/g)) expect(clipIds(out)).toContain(ref);
      });
    }
  }

  test("clipPath-IDs sind über alle Aufrufe eindeutig", () => {
    const ids = SKIN_IDS.flatMap(id => [skinSvg(id, "white"), skinSvg(id, "white")]).flatMap(clipIds);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^zs-z\d+$/);
  });
});

test("SkinArt zeichnet beim Neuzeichnen nicht neu, bei anderem Skin schon", () => {
  const { container, rerender } = render(<SkinArt id="king-krone" class="a" />);
  const svg = container.querySelector("svg");
  rerender(<SkinArt id="king-krone" class="b" />);
  expect(container.querySelector("svg")).toBe(svg);
  expect(container.querySelector("span")!.className).toBe("b");
  rerender(<SkinArt id="king-winter" class="b" />);
  expect(container.querySelector("svg")).not.toBe(svg);
});

test.skipIf(!existsSync(`${FIGUREN}skins-2d/baukasten.js`))("Ausgabe und Namen entsprechen dem Entwurf", () => {
  const teams = ["burg", "zauber", "meer", "weltall", "winter", "wiese", "backstube", "stadt"];
  const code = ["eigene-figuren", "skins-2d/baukasten", ...teams.map(t => `skins-2d/${t}`)].map(f => readFileSync(`${FIGUREN}${f}.js`, "utf8")).join("\n");
  const ref = new Function(`${code}\nreturn { SKINS2, zeichne };`)() as {
    SKINS2: { id: string; name: string; role: string }[]; zeichne: (s: unknown, side: string) => string;
  };
  expect(SKINS.map(({ id, name, role }) => ({ id, name, role }))).toEqual(ref.SKINS2.map(({ id, name, role }) => ({ id, name, role })));
  const zahlen = (s: string) => s.replace(/\b(?:zs-)?z\d+\b/g, "ID").replace(/(\.\d*?)0+(?!\d)/g, "$1").replace(/\.(?!\d)/g, "");
  for (const s of ref.SKINS2) for (const side of SIDES) expect(zahlen(skinSvg(s.id as never, side))).toBe(zahlen(ref.zeichne(s, side)));
});
