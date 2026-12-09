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
  playSound("correct");
  expect(factory).toHaveBeenCalledOnce();
  expect(osc.start).toHaveBeenCalled();
});

function woodCtx() {
  const param = () => ({ setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), value: 0 });
  const sources: { start: ReturnType<typeof vi.fn> }[] = [];
  const filters: { type: string }[] = [];
  const ctx = {
    currentTime: 0, sampleRate: 48000, destination: {}, state: "running", resume: vi.fn(),
    createOscillator: () => ({ connect: vi.fn(), start: vi.fn(), stop: vi.fn(), frequency: param(), type: "" }),
    createGain: () => ({ connect: vi.fn(), gain: param() }),
    createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
    createBufferSource: () => { const s = { buffer: null, connect: vi.fn(), start: vi.fn(), stop: vi.fn(), playbackRate: param() }; sources.push(s); return s; },
    createBiquadFilter: () => { const f = { type: "", connect: vi.fn(), frequency: param(), Q: param() }; filters.push(f); return f; },
  };
  return { ctx, sources, filters };
}

test("piece moves knock like wood (noise through a band-pass), captures knock twice", () => {
  const { ctx, sources, filters } = woodCtx();
  setAudioFactory((() => ctx) as never);
  setSoundEnabled(true);
  playSound("move");
  expect(sources).toHaveLength(1);
  expect(sources[0].start).toHaveBeenCalled();
  expect(filters[0].type).toBe("highpass");
  expect(filters[1].type).toBe("bandpass");
  expect(filters).toHaveLength(4);
  playSound("capture");
  expect(sources).toHaveLength(3);
});
