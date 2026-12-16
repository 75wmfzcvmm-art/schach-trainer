import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { SKIN_ART, skinSvg, type Side, type SkinId } from "../src/ui/skins/art";

const IDS = Object.keys(SKIN_ART) as SkinId[];
const SIDES: Side[] = ["white", "black"];
const FIGUREN = `${process.cwd()}/../entwurf/figuren/`;

test("es gibt 15 Skins", () => {
  expect(IDS).toHaveLength(15);
});

describe("skinSvg", () => {
  for (const id of IDS) {
    for (const side of SIDES) {
      test(`${id} (${side}) ist gültiges SVG`, () => {
        const out = skinSvg(id, side);
        expect(typeof out).toBe("string");
        expect(out.startsWith("<svg")).toBe(true);
        expect(out.endsWith("</svg>")).toBe(true);
        expect(out).not.toContain("undefined");
        expect(out).not.toContain("NaN");
        const doc = new DOMParser().parseFromString(out, "image/svg+xml");
        expect(doc.getElementsByTagName("parsererror")).toHaveLength(0);
      });
    }
  }

  test("schwarze Dame und schwarzer König bleiben ungedämpft", () => {
    for (const id of IDS.filter((i) => i.startsWith("queen-") || i.startsWith("king-"))) {
      expect(skinSvg(id, "black")).not.toContain("color-mix");
    }
  });

  test("clipPath-IDs sind pro Aufruf eindeutig", () => {
    for (const id of IDS.filter((i) => i.startsWith("queen-") || i.startsWith("king-"))) {
      const ids = [skinSvg(id, "white"), skinSvg(id, "white")].map((s) => /clipPath id="([^"]+)"/.exec(s)?.[1]);
      expect(ids[0]).toMatch(/^zs-m\d+$/);
      expect(ids[0]).not.toBe(ids[1]);
    }
  });
});

test.skipIf(!existsSync(`${FIGUREN}figuren.js`))("Ausgabe entspricht dem Entwurf", () => {
  const code = readFileSync(`${FIGUREN}grundfiguren.js`, "utf8") + readFileSync(`${FIGUREN}figuren.js`, "utf8");
  const ref = new Function(`${code}\nreturn { skinById, familie, mischung };`)() as {
    skinById: (id: string) => unknown;
    familie: (s: unknown, side: string) => string;
    mischung: (s: unknown, side: string) => string;
  };
  const norm = (s: string) =>
    s.replace(/<svg[^>]*>/, "<svg>").replace(/\b(?:zs-)?m\d+\b/g, "ID");
  for (const id of IDS) {
    for (const side of SIDES) {
      const s = ref.skinById(id);
      const erwartet = id.startsWith("queen-") || id.startsWith("king-") ? ref.mischung(s, side) : ref.familie(s, side);
      expect(norm(skinSvg(id, side))).toBe(norm(erwartet));
    }
  }
});
