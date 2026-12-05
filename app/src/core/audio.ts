/** Kurze, selbst erzeugte Töne per Web Audio (keine Audiodateien). */
export type SoundKind = "move" | "capture" | "correct" | "wrong" | "done";

type Ctx = Pick<AudioContext, "currentTime" | "destination" | "createOscillator" | "createGain" | "resume" | "state">;

let enabled = true;
let ctx: Ctx | null = null;
let factory: () => Ctx = () => new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

export const setSoundEnabled = (on: boolean) => { enabled = on; };
export const setAudioFactory = (f: () => Ctx) => { factory = f; ctx = null; };

// [Frequenz Hz, Dauer s, Startversatz s, Wellenform]
const NOTES: Record<SoundKind, [number, number, number, OscillatorType][]> = {
  move: [[220, 0.07, 0, "triangle"]],
  capture: [[160, 0.09, 0, "square"], [120, 0.08, 0.03, "triangle"]],
  correct: [[660, 0.12, 0, "sine"], [880, 0.16, 0.09, "sine"]],
  wrong: [[220, 0.18, 0, "sawtooth"], [180, 0.2, 0.08, "sawtooth"]],
  done: [[523, 0.14, 0, "sine"], [659, 0.14, 0.11, "sine"], [784, 0.14, 0.22, "sine"], [1046, 0.3, 0.33, "sine"]],
};

export function playSound(kind: SoundKind): void {
  if (!enabled) return;
  try {
    ctx ??= factory();
    if (ctx.state === "suspended") void ctx.resume();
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
