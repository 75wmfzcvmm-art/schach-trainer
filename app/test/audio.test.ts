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
  const filters: { type: string; frequency: { setValueAtTime: ReturnType<typeof vi.fn> } }[] = [];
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

test("piece moves and captures knock once like wood (noise through a band-pass)", () => {
  const { ctx, sources, filters } = woodCtx();
  setAudioFactory((() => ctx) as never);
  setSoundEnabled(true);
  playSound("move");
  expect(sources).toHaveLength(1);
  expect(sources[0].start).toHaveBeenCalled();
  expect(filters.some(f => f.type === "bandpass")).toBe(true);
  playSound("capture");
  expect(sources).toHaveLength(2);
});

test("capture knock has a 1.4 times higher filter frequency than move", () => {
  const { ctx, filters } = woodCtx();
  setAudioFactory((() => ctx) as never);
  setSoundEnabled(true);
  const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.5);
  try {
    playSound("move");
    const moveMax = Math.max(...filters.map(f => f.frequency.setValueAtTime.mock.calls[0][0] as number));
    filters.length = 0;
    playSound("capture");
    const captureMax = Math.max(...filters.map(f => f.frequency.setValueAtTime.mock.calls[0][0] as number));
    expect(captureMax / moveMax).toBeCloseTo(1.4, 5);
  } finally {
    randomSpy.mockRestore();
  }
});

test("the knock sounds dull: no bright high-pass click, every filter at or below 1.2 kHz, a low-pass before the output", () => {
  const { ctx, filters } = woodCtx();
  setAudioFactory((() => ctx) as never);
  setSoundEnabled(true);
  playSound("move");
  expect(filters.some(f => f.type === "highpass")).toBe(false);
  expect(filters.some(f => f.type === "lowpass")).toBe(true);
  const freqs = filters.map(f => f.frequency.setValueAtTime.mock.calls[0][0] as number);
  expect(Math.max(...freqs)).toBeLessThanOrEqual(1200 * 1.04);   // ±4 % Zufall
});
