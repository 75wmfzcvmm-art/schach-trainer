import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, expect, test, vi } from "vitest";
import phrases from "../src/data/phrases.json";
import guide from "../src/data/guide.json";
import { ACCENTS, accentOf } from "../src/core/accent";
import { playClip, say, setVoiceAccent, setVoiceEnabled, setVoicePlayer } from "../src/core/voice";

const player = { play: vi.fn((_src: string) => Promise.resolve()), stop: vi.fn() };
beforeEach(() => { vi.clearAllMocks(); setVoicePlayer(player); setVoiceEnabled(true, true); setVoiceAccent(null); });

test("every opening has the accent of its country, or none", () => {
  const expected: Record<string, string | null> = {
    "italian-game-white": "it", "italian-game-black": "it", "sicilian-defense-alapin-variation-white": "it",
    "sicilian-defense-black": "it", "french-defense-advance-variation-white": "fr", "french-defense-black": "fr",
    "london-system-white": "gb", "queens-gambit-white": "gb", "scotch-game-white": "scotland", "vienna-game-white": "at",
    "scandinavian-defense-black": "nordic", "kings-indian-defense-black": "in",
    "caro-kann-defense-black": null, "caro-kann-defense-advance-variation-white": null, "slav-defense-black": null,
    "queens-gambit-declined-black": null,
    "english-opening-white": "gb", "vienna-gambit-white": "at", "philidor-defense-black": "fr", "kings-indian-attack-white": "in",
    "ruy-lopez-white": null, "ruy-lopez-black": null, "petrovs-defense-black": null, "kings-gambit-white": null, "catalan-opening-white": null,
    "nimzo-indian-defense-black": null, "grunfeld-defense-black": null, "dutch-defense-black": null, "pirc-defense-black": null, "alekhine-defense-black": null,
  };
  expect(Object.keys(expected).sort()).toEqual(Object.keys(guide).sort());
  for (const [slug, a] of Object.entries(expected)) expect(accentOf(slug), slug).toBe(a);
});

test("with an accent Gambi's phrases come from the accent folder, explanations of openings do not", () => {
  setVoiceAccent("it");
  say("correct");
  expect(player.play.mock.calls[0][0]).toMatch(/voice\/it\/correct-\d+\.mp3$/);
  playClip("guide-italian-game-white-1");
  expect(player.play.mock.calls[1][0]).toMatch(/voice\/guide-italian-game-white-1\.mp3$/);
});

test("a missing accent recording falls back to the normal voice", async () => {
  const fallback = { play: vi.fn((src: string) => (src.includes("/it/") ? Promise.reject(new Error("404")) : Promise.resolve())), stop: vi.fn() };
  setVoicePlayer(fallback);
  setVoiceAccent("it");
  say("correct");
  await vi.waitFor(() => expect(fallback.play).toHaveBeenCalledTimes(2));
  expect(fallback.play.mock.calls[1][0]).toMatch(/voice\/correct-\d+\.mp3$/);
});

test("every phrase is recorded in every accent", () => {
  for (const a of ACCENTS) for (const p of phrases) {
    expect(existsSync(resolve(process.cwd(), "public/voice", a, `${p.id}.mp3`)), `${a}/${p.id}`).toBe(true);
  }
});

test("with an accent the bubble shows the same words Gambi says (native greetings included)", async () => {
  const own = (await import("../src/data/phrases-accent.json")).default as Record<string, Record<string, string>>;
  setVoiceAccent("it");
  for (let i = 0; i < 30; i++) {
    const text = say("correct");
    const id = player.play.mock.calls.at(-1)![0].match(/\/it\/(.+)\.mp3$/)![1];
    expect(text).toBe(own.it[id] ?? phrases.find(p => p.id === id)!.text);
  }
  expect(Object.values(own.it)).toContain("Perfetto! Genau so!");
});
