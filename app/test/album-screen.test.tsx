import { render, screen, waitFor } from "@testing-library/preact";
import { describe, expect, test, beforeEach } from "vitest";
import { AlbumScreen } from "../src/ui/screens/Album";
import { resetDb, putCards, putMeta } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

describe("AlbumScreen", () => {
  test("zeigt Gesamtfortschritt und leere Plätze mit ?", async () => {
    await putMeta("skins", { owned: [], worn: {} });
    await putCards([
      {
        id: "c1", type: "trap_punish", entry: "e1", openingName: "Eröffnung 1", variation: "Var 1",
        fen: "", side: "white", history: [], setupMove: null, solution: [], playable: [], baseId: null,
        works: true, source: "s",
      },
    ]);
    render(<AlbumScreen />);

    await waitFor(() => expect(screen.getByText(/von .* gesammelt/)).toBeTruthy());
    await waitFor(() => expect(screen.getAllByText("?")).toHaveLength(16));
  });

  test("hat Zurück-Knopf zum Shop", async () => {
    await putMeta("skins", { owned: [], worn: {} });
    render(<AlbumScreen />);
    await waitFor(() => expect(screen.getByLabelText("Zurück zum Shop")).toBeTruthy());
  });
});
