import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, expect, test, vi } from "vitest";
import phrases from "../src/data/phrases.json";
import { PHRASE_CATEGORIES, say, setVoiceEnabled, setVoicePlayer } from "../src/core/voice";

const player = { play: vi.fn((_src: string) => Promise.resolve()), stop: vi.fn() };
beforeEach(() => { vi.clearAllMocks(); setVoicePlayer(player); setVoiceEnabled(true, true); });

test("say speaks a phrase of the category and never the same one twice in a row", () => {
  const texts = new Set<string>();
  let prev = "";
  for (let i = 0; i < 20; i++) {
    const t = say("correct", () => 0)!;   // Zufall immer 0 – trotzdem kein direkter Wiederholer
    expect(phrases.some(p => p.category === "correct" && p.text === t)).toBe(true);
    expect(t).not.toBe(prev);
    prev = t; texts.add(t);
  }
  expect(texts.size).toBeGreaterThan(1);
  expect(player.play).toHaveBeenCalledTimes(20);
  expect(player.play.mock.calls[0][0]).toMatch(/voice\/correct-\d+\.mp3$/);
});

test("a new phrase stops the one still playing", () => {
  say("wrong_first");
  say("wrong_second");
  expect(player.stop).toHaveBeenCalledTimes(2);
  expect(player.stop.mock.invocationCallOrder[1]).toBeLessThan(player.play.mock.invocationCallOrder[1]);
});

test("with sound or Gambi's voice off nothing plays, but the text is still there", () => {
  setVoiceEnabled(true, false);
  expect(say("welcome")).toBeTruthy();
  setVoiceEnabled(false, true);
  expect(say("welcome")).toBeTruthy();
  expect(player.play).not.toHaveBeenCalled();
});

test("blocked playback (iPhone before the first tap) never throws", () => {
  setVoicePlayer({ play: () => Promise.reject(new DOMException("blocked", "NotAllowedError")), stop: () => { throw new Error("x"); } });
  expect(() => say("correct")).not.toThrow();
});

test("every category has phrases and every phrase has a recording", () => {
  for (const c of PHRASE_CATEGORIES) expect(phrases.filter(p => p.category === c).length).toBeGreaterThanOrEqual(2);
  for (const p of phrases) expect(existsSync(resolve(process.cwd(), "public/voice", `${p.id}.mp3`)), p.id).toBe(true);
});
