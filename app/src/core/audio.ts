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

/** Holzklang tief halten: alles darüber wird weich abgeschnitten (Ton soll dumpf „tocken“, nicht klicken). */
const DULL_CUTOFF_HZ = 1100;
// Unharmonische Holzmoden: [Frequenz Hz, Güte, Pegel, Abklingzeit s]
const WOOD_MODES: [number, number, number, number][] = [[340, 5, 1.6, 0.12], [650, 5, 0.9, 0.08], [1000, 4, 0.35, 0.05]];

function knock(c: Ctx, t: number, strength: number, pitch: number) {
  // Gemeinsamer Summenregler hinter einem Tiefpass: hält Pegel und Klangfarbe auch bei den Zufallsvarianten.
  const tone = c.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(DULL_CUTOFF_HZ * pitch, t);
  tone.Q.setValueAtTime(0.7, t);
  const master = c.createGain();
  master.gain.setValueAtTime(0.95, t);
  tone.connect(master);
  master.connect(c.destination);
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  // Weicher Anschlag statt hellem Klick: kurzer Rauschstoß um 800 Hz.
  const contactFilter = c.createBiquadFilter();
  contactFilter.type = "bandpass";
  contactFilter.frequency.setValueAtTime(800 * pitch, t);
  contactFilter.Q.setValueAtTime(1.2, t);
  const contact = c.createGain();
  contact.gain.setValueAtTime(0.0001, t);
  contact.gain.linearRampToValueAtTime(0.16 * strength, t + 0.003);
  contact.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  src.connect(contactFilter); contactFilter.connect(contact); contact.connect(tone);
  for (const [freq, q, level, decay] of WOOD_MODES) {
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(freq * pitch, t);
    bp.Q.setValueAtTime(q, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level * strength, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(bp); bp.connect(g); g.connect(tone);
  }
  src.start(t); src.stop(t + 0.12);
  // Körper: tiefer, kurz absinkender Grundton – das „Tock“ des Bretts.
  const osc = c.createOscillator();
  const body = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(190 * pitch, t);
  osc.frequency.exponentialRampToValueAtTime(140 * pitch, t + 0.05);
  body.gain.setValueAtTime(0.0001, t);
  body.gain.linearRampToValueAtTime((strength > 1 ? 0.14 : 0.1) * strength, t + 0.003);
  body.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  osc.connect(body); body.connect(tone);
  osc.start(t); osc.stop(t + 0.1);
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
