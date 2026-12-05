import { expect, test, vi } from "vitest";
import { playSound, setSoundEnabled, setAudioFactory } from "../src/core/audio";

test("playSound is silent when sound setting off", () => {
  const factory = vi.fn();
  setAudioFactory(factory);
  setSoundEnabled(false);
  playSound("correct");
  expect(factory).not.toHaveBeenCalled();
});

test("playSound creates audio when enabled", () => {
  const osc = { connect: vi.fn(), start: vi.fn(), stop: vi.fn(), frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, type: "" };
  const gain = { connect: vi.fn(), gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() } };
  const ctx = { currentTime: 0, destination: {}, state: "running", resume: vi.fn(), createOscillator: () => osc, createGain: () => gain };
  const factory = vi.fn(() => ctx);
  setAudioFactory(factory as never);
  setSoundEnabled(true);
  playSound("move");
  expect(factory).toHaveBeenCalledOnce();
  expect(osc.start).toHaveBeenCalled();
});
