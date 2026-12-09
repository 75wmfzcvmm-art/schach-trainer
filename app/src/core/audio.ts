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

function knock(c: Ctx, t: number, strength: number, pitch: number) {
  // Ein gemeinsamer Summenregler hält auch die zufälligen Varianten im Pegel.
  const master = c.createGain();
  master.gain.setValueAtTime(0.58, t);
  master.connect(c.destination);
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const clickFilter = c.createBiquadFilter();
  clickFilter.type = "highpass";
  clickFilter.frequency.setValueAtTime(1200 * pitch, t);
  const click = c.createGain();
  click.gain.setValueAtTime(0.0001, t);
  click.gain.linearRampToValueAtTime(0.28 * strength, t + 0.002);
  click.gain.exponentialRampToValueAtTime(0.0001, t + 0.027);
  src.connect(clickFilter); clickFilter.connect(click); click.connect(master);
  // Drei leicht unharmonische Holzmoden teilen sich denselben Rauschimpuls.
  for (const [freq, q, level, decay] of [[620, 12, 0.3, 0.09], [1180, 10, 0.19, 0.06], [2050, 8, 0.12, 0.04]]) {
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(freq * pitch, t);
    bp.Q.setValueAtTime(q, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level * strength, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(bp); bp.connect(g); g.connect(master);
  }
  src.start(t); src.stop(t + 0.12);
  const osc = c.createOscillator();
  const bg = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(120 * pitch, t);
  osc.frequency.exponentialRampToValueAtTime(90 * pitch, t + 0.04);
  bg.gain.setValueAtTime(0.0001, t);
  bg.gain.linearRampToValueAtTime((strength > 1 ? 0.2 : 0.12) * strength, t + 0.002);
  bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  osc.connect(bg); bg.connect(master);
  osc.start(t); osc.stop(t + 0.08);
}

export function playSound(kind: SoundKind): void {
  if (!enabled) return;
  try {
    ctx ??= factory();
    if (ctx.state === "suspended") void ctx.resume();
    if (kind === "move" || kind === "capture") {
      const strikes = kind === "move" ? [0] : [0, 0.025];
      for (let i = 0; i < strikes.length; i++) {
        const variation = 0.96 + Math.random() * 0.08;
        const strength = (0.9 + Math.random() * 0.2) * (kind === "capture" && i === 1 ? 1.15 : 1);
        knock(ctx, ctx.currentTime + strikes[i], strength, variation * (kind === "capture" && i === 1 ? 0.94 : 1));
      }
      return;
    }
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
