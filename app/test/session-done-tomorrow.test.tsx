import { render, screen, act } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setVoicePlayer } from "../src/core/voice";
import { SessionDone } from "../src/ui/screens/SessionDone";

const summary = { total: 4, correct: 3, ms: 60000, newlyMastered: 1, streakBefore: 1, streakAfter: 2 };

beforeEach(() => {
  setVoicePlayer({ play: vi.fn((_s: string) => Promise.resolve()), stop: vi.fn() });
});
afterEach(() => vi.restoreAllMocks());

test("zeigt Morgen-Karte mit Zahlen bei erfolgreicher Injektion", async () => {
  const loadTomorrow = vi.fn().mockResolvedValue({ due: 4, fresh: 2, opening: "Italienische Partie" });
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} loadTomorrow={loadTomorrow} />);
  await act(async () => {});
  expect(loadTomorrow).toHaveBeenCalled();
  expect(container.querySelector(".tomorrow-card")).not.toBeNull();
  expect(screen.getByText(/Morgen: 4/)).not.toBeNull();
  expect(screen.getByText("Komm morgen wieder, sonst reißt deine Serie.")).not.toBeNull();
});

test("zeigt bei 0 und 0 den freien-Morgen-Text ohne Serie-Satz", async () => {
  const loadTomorrow = vi.fn().mockResolvedValue({ due: 0, fresh: 0 });
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} loadTomorrow={loadTomorrow} />);
  await act(async () => {});
  expect(container.querySelector(".tomorrow-card")).not.toBeNull();
  expect(screen.getByText("Morgen steht nichts an. Du kannst neue Karten lernen.")).not.toBeNull();
  expect(screen.queryByText("Komm morgen wieder, sonst reißt deine Serie.")).toBeNull();
});

test("zeigt Karte nicht bei Ladefehler", async () => {
  const loadTomorrow = vi.fn().mockRejectedValue(new Error("offline"));
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} loadTomorrow={loadTomorrow} />);
  await act(async () => {});
  expect(container.querySelector(".tomorrow-card")).toBeNull();
});

test("zeigt Karte nicht ohne injizierte Ladefunktion bei DB-Fehler", async () => {
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} />);
  await act(async () => {});
  expect(container.querySelector(".tomorrow-card")).toBeNull();
});
