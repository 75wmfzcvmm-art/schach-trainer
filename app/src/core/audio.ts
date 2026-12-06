/** Kurze, selbst erzeugte Töne per Web Audio (keine Audiodateien). */
export type SoundKind = "move" | "capture" | "correct" | "wrong" | "done";

type Ctx = Pick<AudioContext, "currentTime" | "destination" | "createOscillator" | "createGain" | "resume" | "state"
  | "sampleRate" | "createBuffer" | "createBufferSource" | "createBiquadFilter">;

let enabled = true;
let ctx: Ctx | null = null;
let factory: () => Ctx = () => new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

export const setSoundEnabled = (on: boolean) => { enabled = on; };
export const setAudioFactory = (f: () => Ctx) => { factory = f; ctx = null; noise = null; };

// [Frequenz Hz, Dauer s, Startversatz s, Wellenform]
const NOTES: Record<SoundKind, [number, number, number, OscillatorType][]> = {
  move: [[220, 0.07, 0, "triangle"]],
  capture: [[160, 0.09, 0, "square"], [120, 0.08, 0.03, "triangle"]],
  correct: [[660, 0.12, 0, "sine"], [880, 0.16, 0.09, "sine"]],
  wrong: [[220, 0.18, 0, "sawtooth"], [180, 0.2, 0.08, "sawtooth"]],
  done: [[523, 0.14, 0, "sine"], [659, 0.14, 0.11, "sine"], [784, 0.14, 0.22, "sine"], [1046, 0.3, 0.33, "sine"]],
};

// Figurengeräusch wie Holz auf Holz: [Bandpass Hz, Güte, Lautstärke, Versatz s, tiefer Körper Hz (0 = ohne)]
const KNOCKS: Partial<Record<SoundKind, [number, number, number, number, number][]>> = {
  move: [[1500, 1.6, 0.9, 0, 190]],
  capture: [[1050, 1.2, 1, 0, 150], [1750, 1.8, 0.55, 0.035, 0]],
};

let noise: AudioBuffer | null = null;
function noiseBuffer(c: Ctx): AudioBuffer {
  if (!noise) {
    const n = Math.floor(c.sampleRate * 0.12);
    noise = c.createBuffer(1, n, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4;
  }
  return noise;
}

function knock(c: Ctx, [freq, q, level, offset, body]: [number, number, number, number, number]) {
  const t = c.currentTime + offset;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(freq, t);
  bp.Q.setValueAtTime(q, t);
  const g = c.createGain();
  g.gain.setValueAtTime(0.55 * level, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  src.connect(bp); bp.connect(g); g.connect(c.destination);
  src.start(t); src.stop(t + 0.12);
  if (!body) return;
  const osc = c.createOscillator();
  const bg = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(body, t);
  osc.frequency.exponentialRampToValueAtTime(body * 0.7, t + 0.06);
  bg.gain.setValueAtTime(0.22 * level, t);
  bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  osc.connect(bg); bg.connect(c.destination);
  osc.start(t); osc.stop(t + 0.08);
}

export function playSound(kind: SoundKind): void {
  if (!enabled) return;
  try {
    ctx ??= factory();
    if (ctx.state === "suspended") void ctx.resume();
    const knocks = KNOCKS[kind];
    if (knocks) { for (const k of knocks) knock(ctx, k); return; }
    const t0 = ctx.currentTime;
    for (const [freq, dur, offset, type] of NOTES[kind]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0 + offset);
      gain.gain.setValueAtTime(0.0001, t0 + offset);
      gain.gain.linearRampToValueAtTime(kind === "wrong" ? 0.05 : 0.12, t0 + offset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0 + offset);
      osc.stop(t0 + offset + dur + 0.02);
    }
  } catch {
    /* Ton ist Beiwerk – nie die App stören */
  }
}
