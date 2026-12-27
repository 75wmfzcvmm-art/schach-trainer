import { render, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setNative, type Native } from "../src/core/native";
import { setVoicePlayer } from "../src/core/voice";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { neueErfolge } from "../src/ui/components/ErfolgFeier";
import { bugAsk } from "../src/ui/components/FehlerFenster";
import { SessionDone } from "../src/ui/screens/SessionDone";

const summary = () => ({ total: 5, correct: 5, ms: 60000, newlyMastered: 0, streakBefore: 1, streakAfter: 1 });

beforeEach(async () => {
  await resetDb();
  setVoicePlayer({ play: vi.fn(() => Promise.resolve()), stop: vi.fn() });
  await putMeta("feedback", { days: 9, successes: 9, bugDeclines: 0 });
});
afterEach(() => { setNative(null); bugAsk.value = false; neueErfolge.value = []; });

test("auf dem iPhone: nach einer guten Runde genau einmal um die Bewertung bitten", async () => {
  const askReview = vi.fn();
  setNative({ askReview } as unknown as Native);
  const s = summary();
  const view = render(<SessionDone summary={s} onClose={() => {}} />);
  view.rerender(<SessionDone summary={s} onClose={() => {}} />);
  await waitFor(() => expect(askReview).toHaveBeenCalledTimes(1), { timeout: 3000 });
  expect(bugAsk.value).toBe(false);
});

test("nicht über einer Errungenschafts-Feier", async () => {
  const askReview = vi.fn();
  setNative({ askReview } as unknown as Native);
  neueErfolge.value = [{ id: "x", familie: "serie", stufe: 0, name: "x", text: "x" } as never];
  render(<SessionDone summary={summary()} onClose={() => {}} />);
  await new Promise(r => setTimeout(r, 1900));
  expect(askReview).not.toHaveBeenCalled();
  expect((await getMeta<{ ratedAt?: number }>("feedback"))?.ratedAt).toBeUndefined();
});

test("im Browser: stattdessen das Fehler-Fenster", async () => {
  render(<SessionDone summary={summary()} onClose={() => {}} />);
  await waitFor(() => expect(bugAsk.value).toBe(true));
});
