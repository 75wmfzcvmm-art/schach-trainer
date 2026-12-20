import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { parseChallenge } from "../src/core/challenge";
import type { Card } from "../src/core/types";
import { putCards, resetDb } from "../src/data/db";
import { ChallengeScreen } from "../src/ui/screens/Challenge";
import { currentChallenge, currentView } from "../src/ui/router";
import { trainCards } from "../src/ui/training";

const trap: Card = {
  id: "14c2afe3a3d0", type: "trap_punish", entry: "italian", openingName: "Italienisch", variation: "Zwei-Springer",
  fen: "", side: "white", history: [], setupMove: null, solution: [], playable: [], baseId: null,
  works: true, source: "test",
};

/** Wie ein geöffneter Link: Hash und Signal zeigen dieselbe Herausforderung. */
function openChallenge(hash: string) {
  location.hash = hash;
  currentChallenge.value = parseChallenge(hash);
}

beforeEach(async () => {
  await resetDb();
  location.hash = "";
  await new Promise(r => setTimeout(r, 0));   // ein noch offenes hashchange aus dem vorigen Test abwarten
  currentChallenge.value = null;
  currentView.value = "home";
  trainCards.value = null;
});

afterEach(() => {
  trainCards.value = null;
  currentChallenge.value = null;
});

describe("ChallengeScreen", () => {
  test("zeigt den Ergebnis-Satz und den Annahme-Knopf", async () => {
    await putCards([trap]);
    openChallenge("#/challenge/14c2afe3a3d0?t=2&s=45");
    render(<ChallengeScreen />);

    await waitFor(() => expect(screen.getByText("Dein Freund hat sie in 2 Versuchen und 45 Sekunden gelöst. Schaffst du das besser?")).toBeTruthy());
    expect(screen.getByText("Du wurdest herausgefordert!")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Herausforderung annehmen" })).toBeTruthy();
  });

  test("schreibt bei einem Versuch „Versuch“", async () => {
    await putCards([trap]);
    openChallenge("#/challenge/14c2afe3a3d0?t=1&s=12");
    render(<ChallengeScreen />);

    await waitFor(() => expect(screen.getByText("Dein Freund hat sie in 1 Versuch und 12 Sekunden gelöst. Schaffst du das besser?")).toBeTruthy());
  });

  test("ohne Ergebnis im Link steht kein Ergebnis-Satz da", async () => {
    await putCards([trap]);
    openChallenge("#/challenge/14c2afe3a3d0");
    render(<ChallengeScreen />);

    await waitFor(() => expect(screen.getByRole("button", { name: "Herausforderung annehmen" })).toBeTruthy());
    expect(screen.queryByTestId("result")).toBeNull();
  });

  test("fehlende Karte zeigt den Hinweis und führt zu den Eröffnungen", async () => {
    openChallenge("#/challenge/fehlt12");
    render(<ChallengeScreen />);

    await waitFor(() => expect(screen.getByText("Diese Falle gehört zu einer Eröffnung, die du noch nicht hast.")).toBeTruthy());
    expect(screen.queryByRole("button", { name: "Herausforderung annehmen" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Zu den Eröffnungen" }));
    expect(currentView.value).toBe("openings");
  });

  test("Annehmen startet das Training mit genau dieser Karte", async () => {
    await putCards([trap, { ...trap, id: "zweite", variation: "Andere" }]);
    openChallenge("#/challenge/14c2afe3a3d0?t=3&s=20");
    render(<ChallengeScreen />);

    const button = await screen.findByRole("button", { name: "Herausforderung annehmen" });
    fireEvent.click(button);
    expect(trainCards.value?.map(c => c.id)).toEqual([trap.id]);
    expect(currentView.value).toBe("train");
  });
});
