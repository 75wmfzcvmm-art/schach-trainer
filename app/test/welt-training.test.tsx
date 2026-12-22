import { act, render } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Card } from "../src/core/types";
import { TrainHeader, WELT_NAME_MS } from "../src/ui/screens/train/TrainHeader";
import { trainWorlds } from "../src/ui/welten";

const card = { entry: "x", openingName: "Sizilianisch", variation: "", type: "move", side: "white", works: true } as unknown as Card;
const welt = (next: string | null, toNext: number) => ({ x: { slug: "x", title: "Von Palermo zum Ätna", theme: "", next, toNext, part: 0.5, reached: 1, places: 4 } });

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); trainWorlds.value = {}; });

test("beim Betreten der Welt steht ihr Name, danach das nächste Ziel", () => {
  trainWorlds.value = welt("Cefalù", 3);
  const { container } = render(<TrainHeader card={card} showTask={false} />);
  const chip = () => container.querySelector(".welt-zeile")!;
  expect(chip().textContent).toBe("Von Palermo zum Ätna");
  expect(chip().getAttribute("aria-label")).toBe("Reise Von Palermo zum Ätna: noch 3 Karten bis Cefalù");
  act(() => { vi.advanceTimersByTime(WELT_NAME_MS); });
  expect(chip().textContent).toBe("noch 3 Karten bis Cefalù");
  // Die Aufgabe bleibt für Vorleser und Tests da, sichtbar steht die Welt
  expect(container.querySelector(".train__kind.sr-only")).toBeTruthy();
});

test("am Ziel steht „Reise geschafft“", () => {
  trainWorlds.value = welt(null, 0);
  const { container } = render(<TrainHeader card={card} showTask={false} />);
  act(() => { vi.advanceTimersByTime(WELT_NAME_MS); });
  expect(container.querySelector(".welt-zeile")!.textContent).toBe("Reise geschafft");
});

test("ohne Eintrag keine Welt-Zeile", () => {
  const { container } = render(<TrainHeader card={card} showTask={false} />);
  expect(container.querySelector(".welt-zeile")).toBeNull();
});
