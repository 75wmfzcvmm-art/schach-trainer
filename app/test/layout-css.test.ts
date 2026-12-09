import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { greeting } from "../src/ui/screens/Home";

const css = readFileSync(`${process.cwd()}/src/ui/theme/screens.css`, "utf8");
const zOf = (sel: string) => Number(new RegExp(`\\${sel}\\s*\\{[^}]*z-index:\\s*(\\d+)`).exec(css)?.[1] ?? 0);

test("the sticky button in onboarding lies above the pieces of the preview boards", () => {
  // Mini-Bretter: Figuren z-index 2, Häkchen z-index 3
  expect(zOf(".sticky-cta")).toBeGreaterThan(3);
});

test("the greeting fits the time of day – no 'Guten Morgen' after midnight", () => {
  expect(greeting(0)).toBe("Guten Abend");
  expect(greeting(3)).toBe("Guten Abend");
  expect(greeting(7)).toBe("Guten Morgen");
  expect(greeting(14)).toBe("Hallo");
  expect(greeting(20)).toBe("Guten Abend");
});
