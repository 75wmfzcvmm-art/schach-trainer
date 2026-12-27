import { render, screen } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import phrases from "../src/data/phrases.json";
import { setVoicePlayer } from "../src/core/voice";
import { resetDb } from "../src/data/db";
import { SessionDone } from "../src/ui/screens/SessionDone";
import { Onboarding } from "../src/ui/screens/Onboarding";

const voice = { play: vi.fn((_s: string) => Promise.resolve()), stop: vi.fn() };
beforeEach(async () => { await resetDb(); voice.play.mockClear(); setVoicePlayer(voice); });
const inCategory = (c: string, text: string) => phrases.some(p => p.category === c && text.includes(p.text));

test("at the end of a session Gambi cheers and says so", () => {
  render(<SessionDone summary={{ total: 4, correct: 3, ms: 60000, newlyMastered: 1, streakBefore: 1, streakAfter: 2 }} onClose={() => {}} />);
  expect(screen.getByRole("img", { name: "Gambi" }).classList.contains("gambi--cheer")).toBe(true);
  expect(inCategory("session_done", screen.getByRole("status").textContent!)).toBe(true);
  expect(voice.play.mock.calls.at(-1)![0]).toMatch(/session_done-\d+\.mp3$/);
});

test("on the first start Gambi opens with a task, not with questions", () => {
  render(<Onboarding onDone={() => {}} />);
  expect(screen.getByRole("status").textContent).toContain("Gleich bist du dran");
  expect(screen.queryByText("Wie gut kennst du Eröffnungen?")).toBeNull();
});
