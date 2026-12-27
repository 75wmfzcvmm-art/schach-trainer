import { ERFOLGE } from "../src/core/erfolge";
import { SKINS } from "../src/core/skins";
import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { describe, expect, test, beforeEach, vi } from "vitest";
import { AlbumScreen } from "../src/ui/screens/Album";
import { resetDb, putCards, putMeta } from "../src/data/db";
import { navigate } from "../src/ui/router";

vi.mock("../src/ui/router", () => ({ navigate: vi.fn() }));

beforeEach(async () => { await resetDb(); });

describe("AlbumScreen", () => {
  test("zeigt den Gesamtstand, je Seite nur die nächsten offenen Plätze und den Rest auf Wunsch", async () => {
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
    // eine Falle und die nächsten vier Skins
    await waitFor(() => expect(screen.getAllByText("?")).toHaveLength(5));
    fireEvent.click(screen.getByRole("button", { name: `Skins: noch ${SKINS.length - 4} zeigen` }));
    expect(screen.getAllByText("?")).toHaveLength(SKINS.length + 1);
    // Errungenschaften zählen oben mit
    await waitFor(() => expect(screen.getByText(`0 von ${SKINS.length + 1 + ERFOLGE.length} gesammelt`)).toBeTruthy());
  });

  test("Fallennamen stehen auf Deutsch, auch wenn die Karte den englischen Namen trägt", async () => {
    await putMeta("skins", { owned: [], worn: {} });
    await putCards([
      {
        id: "c1", type: "trap_punish", entry: "e1", openingName: "Italian Game", variation: "Italian Game: Anti-Fried Liver Defense",
        fen: "", side: "white", history: [], setupMove: null, solution: [], playable: [], baseId: null,
        works: true, source: "s",
      },
    ]);
    render(<AlbumScreen />);
    await waitFor(() => expect(screen.getByRole("img", { name: /Nicht gesammelt: Italienische Partie: / })).toBeTruthy());
    expect(document.body.innerHTML).not.toMatch(/Italian Game|Fried Liver/);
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
