import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { OpeningGuide } from "../src/ui/components/OpeningGuide";
import { setVoiceEnabled, setVoicePlayer } from "../src/core/voice";

// Ansage endet erst, wenn der Test es sagt – wie eine echte Aufnahme von einigen Sekunden.
let finish: (() => void)[] = [];
const player = { play: vi.fn((_src: string) => new Promise<void>(res => { finish.push(res); })), stop: vi.fn() };
const pos = () => screen.getByText(/^\d+\/\d+$/).textContent;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const FAST = { gapMs: 5, minMs: 5 };

beforeEach(() => { finish = []; player.play.mockClear(); setVoicePlayer(player); setVoiceEnabled(true, true); });

test("auto play lets each explanation finish before the next move comes", async () => {
  render(<OpeningGuide slug="italian-game-white" color="white" timing={FAST} />);
  fireEvent.click(screen.getByRole("button", { name: "Abspielen" }));
  expect(player.play.mock.calls.at(-1)![0]).toMatch(/guide-italian-game-white-0\.mp3$/);
  await sleep(60);
  expect(pos()).toMatch(/^0\//);                          // Einleitung läuft noch → kein Weiterschalten
  finish.at(-1)!();
  await waitFor(() => expect(pos()).toMatch(/^1\//));
  expect(player.play.mock.calls.at(-1)![0]).toMatch(/guide-italian-game-white-1\.mp3$/);
  await sleep(60);
  expect(pos()).toMatch(/^1\//);
  finish.at(-1)!();
  await waitFor(() => expect(pos()).toMatch(/^2\//));
});

test("without voice the guide still moves on after a reading pause", async () => {
  setVoiceEnabled(true, false);
  render(<OpeningGuide slug="italian-game-white" color="white" timing={FAST} />);
  fireEvent.click(screen.getByRole("button", { name: "Abspielen" }));
  await waitFor(() => expect(pos()).toMatch(/^2\//));
  expect(player.play).not.toHaveBeenCalled();
});
