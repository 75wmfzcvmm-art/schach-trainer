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

const ohneBereit: QuestDay = {
  day: "2026-12-19",
  quests: [
    { kind: "clean", n: 3, reward: 15, progress: 1, claimed: false },
    { kind: "cards", n: 8, reward: 10, progress: 2, claimed: false },
    { kind: "combo", n: 4, reward: 20, progress: 4, claimed: true },
  ],
};

test("zeigt kompakt „Heute noch“ mit drei Fortschrittskreisen und Zähler", () => {
  const { container } = render(<Tagesaufgaben quests={data} />);
  const kopf = screen.getByRole("button", { name: /Heute noch.*2 von 3/ });
  expect(kopf.getAttribute("aria-expanded")).toBe("true");   // eine Aufgabe ist abholbereit
  expect(screen.getByText("Heute noch")).toBeTruthy();
  expect(screen.getByText("2 von 3")).toBeTruthy();
  expect(container.querySelectorAll(".tageskreis")).toHaveLength(3);
  expect(container.querySelectorAll(".tageskreis--bereit")).toHaveLength(1);
  expect(container.querySelectorAll(".tageskreis--fertig")).toHaveLength(1);
  expect(container.querySelector(".tageskreis__punkt")).toBeTruthy();
  expect(container.querySelector(".tageskreis__haken")).toBeTruthy();

  const ring = container.querySelectorAll(".tageskreis__ring")[1];
  const umfang = Number(ring.getAttribute("stroke-dasharray"));
  const offset = Number(ring.getAttribute("stroke-dashoffset"));
  expect(offset).toBeCloseTo(umfang * (1 - 2 / 8), 3);
});

test("klappt die ausführliche Liste mit Fortschritt und Belohnung auf und zu", () => {
  const { container } = render(<Tagesaufgaben quests={ohneBereit} />);
  const kopf = screen.getByRole("button", { name: /Heute noch.*1 von 3/ });
  expect(kopf.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByText("Löse 3 Karten ohne Fehler")).toBeNull();
  expect(screen.queryByRole("button", { name: "Abholen" })).toBeNull();

  fireEvent.click(kopf);
  expect(kopf.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText("Löse 3 Karten ohne Fehler")).toBeTruthy();
  expect(screen.getByText("Löse 8 Karten")).toBeTruthy();
  expect(screen.getByText("Schaffe eine Serie von ×4")).toBeTruthy();
  expect(screen.getByLabelText("Belohnung: 15 Blitze")).toBeTruthy();
  expect(screen.getByLabelText("Belohnung: 10 Blitze")).toBeTruthy();
  expect(screen.getByLabelText("Belohnung: 20 Blitze")).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "Löse 8 Karten: 2 von 8" })).toBeTruthy();
  expect(container.querySelectorAll(".tageskreis__haken")).toHaveLength(1);

  fireEvent.click(kopf);
  expect(kopf.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByText("Löse 3 Karten ohne Fehler")).toBeNull();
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
