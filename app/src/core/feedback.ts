/**
 * Wann Zugzy um eine App-Store-Bewertung bittet und wann es nach Fehlern fragt (Meta `feedback`, nur auf dem Gerät).
 * Beides bleibt getrennt: Vor der Bewertung wird nie nach der Zufriedenheit gefragt (Apple verbietet das Vorsortieren).
 */
import { getMeta, putMeta } from "../data/db";

export interface FeedbackState {
  days: number;
  lastDay?: string;
  successes: number;
  ratedAt?: number;
  bugAt?: number;
  bugDeclines: number;
}
export type Ask = "rating" | "bug" | null;
export interface Run { total: number; correct: number }

const META = "feedback";
const DAY = 86_400_000;
/** Kalendertage seit `at`; gerundet, damit die Zeitumstellung nichts verschiebt. */
const since = (now: Date, at?: number) => at === undefined ? Infinity : Math.round((now.getTime() - at) / DAY);

export function nextAsk(old: FeedbackState | undefined, run: Run, now: Date, canRate: boolean): { state: FeedbackState; ask: Ask } {
  const state: FeedbackState = { days: 0, successes: 0, bugDeclines: 0, ...old };
  const today = now.toDateString();
  if (state.lastDay !== today) { state.days++; state.lastDay = today; }
  const rate = run.total ? run.correct / run.total : 0;
  const success = run.total >= 4 && rate >= 0.8;
  if (success) state.successes++;

  if (canRate && success && state.days >= 3 && state.successes >= 3 && since(now, state.ratedAt) >= 120) {
    state.ratedAt = now.getTime();
    return { state, ask: "rating" };
  }
  const pause = state.bugDeclines >= 2 ? 90 : 30;
  if (state.days >= 5 && rate >= 0.5 && since(now, state.bugAt) >= pause && since(now, state.ratedAt) >= 7) {
    state.bugAt = now.getTime();
    return { state, ask: "bug" };
  }
  return { state, ask: null };
}

export async function afterSession(run: Run, now = new Date(), canRate = false): Promise<Ask> {
  const { state, ask } = nextAsk(await getMeta<FeedbackState>(META), run, now, canRate);
  await putMeta(META, state);
  return ask;
}

export async function bugAnswered(reported: boolean): Promise<void> {
  const state = await getMeta<FeedbackState>(META);
  if (state) await putMeta(META, { ...state, bugDeclines: reported ? 0 : state.bugDeclines + 1 });
}
