import { getMeta } from "../data/db";
import type { Tempo } from "./adapt";
import { dayKey } from "./progress";
import { clearPracticeLog, readPracticeLog, saveTempo, type PracticeEntry } from "./practiceLog";
import { loadSettings } from "./settings";

export type { Tempo };
export const TEMPO = { window: 80, minCards: 15, reviewWeight: 0.7, newWeight: 0.3, calmBelow: 0.62, calmUntil: 0.70, fastFrom: 0.88, fastUntil: 0.80 } as const;
export function tempoScore(cards: PracticeEntry[]): number | null {
  const eligible = cards.filter(c => !c.guided && !c.hinted && !c.trick && c.type !== "motif" && (c.isNew || c.gapDays >= 1)).slice(-TEMPO.window);
  if (eligible.length < TEMPO.minCards) return null;
  const reviews = eligible.filter(c => !c.isNew);
  const fresh = eligible.filter(c => c.isNew);
  const score = (group: PracticeEntry[]) => group.length ? group.filter(c => c.mistakes === 0 && !c.revealed).length / group.length : null;
  const r = score(reviews), n = score(fresh);
  if (r === null) return n;
  if (n === null) return r;
  return r * TEMPO.reviewWeight + n * TEMPO.newWeight;
}
export function nextTempo(current: Tempo, score: number | null): Tempo {
  if (score === null) return "medium";
  if (current === "medium") return score < TEMPO.calmBelow ? "calm" : score >= TEMPO.fastFrom ? "fast" : current;
  if (current === "calm") return score >= TEMPO.calmUntil ? "medium" : current;
  return score < TEMPO.fastUntil ? "medium" : current;
}
interface TempoState { day: string; level: Tempo }
export async function loadTempo(now = new Date()): Promise<Tempo> {
  if (!(await loadSettings()).adaptive) {
    await clearPracticeLog();
    return "medium";
  }
  let state: TempoState | undefined;
  try { state = await getMeta<TempoState>("tempo"); } catch { return "medium"; }
  const today = dayKey(now);
  if (state && state.day === today && ["calm", "medium", "fast"].includes(state.level)) return state.level;
  let log;
  try { log = await readPracticeLog(now); } catch { return "medium"; }
  const level = nextTempo(state?.level && ["calm", "medium", "fast"].includes(state.level) ? state.level : "medium", tempoScore(log.cards));
  await saveTempo({ day: today, level });
  return level;
}
