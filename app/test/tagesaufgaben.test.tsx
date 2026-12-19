import { fireEvent, render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import type { QuestDay } from "../src/core/quests";
import { Tagesaufgaben } from "../src/ui/components/Tagesaufgaben";

const data: QuestDay = {
  day: "2026-12-19",
  quests: [
    { kind: "clean", n: 3, reward: 15, progress: 3, claimed: false },
    { kind: "cards", n: 8, reward: 10, progress: 2, claimed: false },
    { kind: "combo", n: 4, reward: 20, progress: 4, claimed: true },
  ],
};

test("zeigt die drei Aufgaben mit Fortschritt und Belohnung", () => {
  render(<Tagesaufgaben quests={data} />);
  expect(screen.getByRole("heading", { name: "Tagesaufgaben" })).toBeTruthy();
  expect(screen.getByText("Löse 3 Karten ohne Fehler")).toBeTruthy();
  expect(screen.getByText("Löse 8 Karten")).toBeTruthy();
  expect(screen.getByText("Schaffe eine Serie von ×4")).toBeTruthy();
  expect(screen.getByLabelText("Belohnung: 15 Blitze")).toBeTruthy();
  expect(screen.getByLabelText("Belohnung: 10 Blitze")).toBeTruthy();
  expect(screen.getByLabelText("Belohnung: 20 Blitze")).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "Löse 8 Karten: 2 von 8" })).toBeTruthy();
});

test("„Abholen“ nur bei fertigen, noch nicht abgeholten Aufgaben", () => {
  const onClaim = vi.fn();
  render(<Tagesaufgaben quests={data} onClaim={onClaim} />);
  const buttons = screen.getAllByRole("button", { name: "Abholen" });
  expect(buttons).toHaveLength(1);
  expect(screen.getByLabelText("Abgeholt")).toBeTruthy();
  fireEvent.click(buttons[0]);
  expect(onClaim).toHaveBeenCalledWith(0);
  expect(buttons[0].closest(".tagesaufgabe")!.className).toContain("tagesaufgabe--plopp");
});
