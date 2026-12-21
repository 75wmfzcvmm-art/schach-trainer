import { render, screen } from "@testing-library/preact";
import { expect, test } from "vitest";
import { FallenSiegel, LigaWappen, SeitenSiegel } from "../src/ui/components/Wappen";
import { LEAGUE_TIERS } from "../src/core/league";

test("jede Liga-Stufe hat ein eigenes Wappen mit Namen", () => {
  for (let t = 0; t < LEAGUE_TIERS.length; t++) {
    const { unmount } = render(<LigaWappen tier={t} />);
    expect(screen.getByRole("img", { name: `Wappen ${LEAGUE_TIERS[t]}` })).toBeTruthy();
    unmount();
  }
});

test("Wappen mit ungültiger Stufe fällt auf die nächste gültige zurück", () => {
  render(<LigaWappen tier={99} />);
  expect(screen.getByRole("img", { name: "Wappen Diamant" })).toBeTruthy();
});

test("Siegel sind reine Dekoration", () => {
  const { container } = render(<><FallenSiegel /><SeitenSiegel /></>);
  expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(2);
});
