import { render } from "@testing-library/preact";
import { expect, test } from "vitest";
import index from "../public/packs/index.json";
import { OpeningCharacter, PERSONA_OF, PERSONAS } from "../src/ui/components/OpeningCharacter";

test("every opening has its own colourful person who explains it", () => {
  for (const e of index.entries) {
    const { container, unmount } = render(<OpeningCharacter slug={e.slug} color={e.color as "white" | "black"} name={e.name} />);
    const svg = container.querySelector("svg")!;
    const p = PERSONAS[PERSONA_OF[e.slug]];
    expect(p, e.slug).toBeTruthy();
    expect(svg.getAttribute("role")).toBe("img");
    expect(svg.getAttribute("aria-label")).toBe(`Figur: ${p.name} erklärt ${e.name}`);
    expect(svg.querySelectorAll("path, rect, circle, ellipse").length, e.slug).toBeGreaterThan(10);
    unmount();
  }
  expect(PERSONA_OF["italian-game-white"]).toBe(PERSONA_OF["italian-game-black"]);
  expect(PERSONA_OF["sicilian-defense-black"]).toBe(PERSONA_OF["sicilian-defense-alapin-variation-white"]);
  const names = new Set(Object.values(PERSONAS).map(p => p.name));
  expect(names.size).toBe(12);
});

test("several people on one page do not share clip ids", () => {
  const { container } = render(<div><OpeningCharacter slug="scotch-game-white" color="white" /><OpeningCharacter slug="vienna-game-white" color="white" /></div>);
  const ids = [...container.querySelectorAll("clipPath")].map(c => c.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test("people from a country carry a small flag", () => {
  const flagOf = (slug: string) => {
    const { container, unmount } = render(<OpeningCharacter slug={slug} color="white" />);
    const f = container.querySelector(".opening-character__flag")?.getAttribute("data-flag") ?? null;
    unmount();
    return f;
  };
  expect(flagOf("italian-game-white")).toBe("it");
  expect(flagOf("sicilian-defense-black")).toBe("sicily");
  expect(flagOf("french-defense-black")).toBe("fr");
  expect(flagOf("london-system-white")).toBe("gb");
  expect(flagOf("scotch-game-white")).toBe("scotland");
  expect(flagOf("vienna-game-white")).toBe("at");
  expect(flagOf("slav-defense-black")).toBeNull();   // Weiß-Blau-Rot würde wie eine Staatsflagge wirken
  expect(flagOf("scandinavian-defense-black")).toBe("nordic");
  expect(flagOf("kings-indian-defense-black")).toBe("in");
  expect(flagOf("caro-kann-defense-black")).toBeNull();
  expect(flagOf("queens-gambit-white")).toBeNull();
});
