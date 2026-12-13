/** Wiedergabe-Geschwindigkeit der Züge (Vorspiel, Gegenantwort, Lösung, Gleiten der Figuren). */
export const MOVE_SPEEDS = [
  { label: "Sehr langsam", factor: 1.8 },
  { label: "Langsam", factor: 1.35 },
  { label: "Normal", factor: 1 },
  { label: "Schnell", factor: 0.7 },
  { label: "Sehr schnell", factor: 0.45 },
] as const;

export const DEFAULT_MOVE_SPEED = 3;

/** Gleitdauer einer Figur bei „Normal“: kurz und knackig; zum Mitdenken dienen die Pausen zwischen den Zügen. */
export const ANIMATION_MS = 150;
const ANIMATION_MIN_MS = 80;

// „Normal“ – Pausen bewusst ruhiger als früher (350 / 300 ms), damit man den Zügen folgen kann.
const BASE = { replayMs: 800, replyMs: 650, replayTotalMs: 12000, animationMs: ANIMATION_MS };

export function moveTimings(level: number) {
  const f = MOVE_SPEEDS[Math.min(MOVE_SPEEDS.length, Math.max(1, Math.round(level))) - 1].factor;
  return {
    replayMs: Math.round(BASE.replayMs * f),
    replyMs: Math.round(BASE.replyMs * f),
    replayTotalMs: Math.round(BASE.replayTotalMs * f),
    animationMs: Math.round(Math.max(ANIMATION_MIN_MS, BASE.animationMs * f)),
  };
}
