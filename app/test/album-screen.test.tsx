import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { describe, expect, test, beforeEach, vi } from "vitest";
import { AlbumScreen } from "../src/ui/screens/Album";
import { resetDb, putCards, putMeta } from "../src/data/db";
import { navigate } from "../src/ui/router";

vi.mock("../src/ui/router", () => ({ navigate: vi.fn() }));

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

  test("hat Zurück-Knopf zur Fortschrittsseite", async () => {
    await putMeta("skins", { owned: [], worn: {} });
    render(<AlbumScreen />);
    await waitFor(() => expect(screen.getByLabelText("Zurück zu Fortschritt & Sammlung")).toBeTruthy());
  });

  test("Zurück-Knopf ruft navigate mit progress", async () => {
    const nav = navigate as unknown as ReturnType<typeof vi.fn>;
    await putMeta("skins", { owned: [], worn: {} });
    render(<AlbumScreen />);
    await waitFor(() => expect(screen.getByLabelText("Zurück zu Fortschritt & Sammlung")).toBeTruthy());
    fireEvent.click(screen.getByLabelText("Zurück zu Fortschritt & Sammlung"));
    expect(nav).toHaveBeenCalledWith("progress");
  });
});
