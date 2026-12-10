import { addXp, equippedEmoji, loadWallet } from "../core/wallet";
import { levelFor, levelUps } from "../core/xp";
import { stageOf } from "../core/stage";
/** Verbindet Training mit Speicher, Engine und Fortschritt. */
import { signal } from "@preact/signals";
import { EVAL } from "../core/config";
import { engine } from "../core/engine";
import { makeEvaluator } from "../core/evaluate";
import { loadCombo, saveCombo } from "../core/combo";
import { checkIn, reportCombo } from "../core/leaderboard";
import { dayKey } from "../core/progress";
import { loadNotes, noteKey, type MoveNote } from "../data/notes";
import { currentStreak, isMastered, recordSolved } from "../core/progress";
import { buildSession, grade } from "../core/scheduler";
import { loadSettings } from "../core/settings";
import { moveTimings } from "../core/speed";
import { describeThreat } from "../core/threat";
import type { Card } from "../core/types";
import { getCards, getMeta, getState, getStates, putMeta, putState } from "../data/db";
import { toast } from "./components/Feedback";
import { navigate } from "./router";
import type { SessionSummary } from "./screens/SessionDone";
import type { TrainDeps } from "./screens/Train";

export const trainCards = signal<Card[] | null>(null);
export const lastSummary = signal<SessionSummary | null>(null);

/** Zusätzliche neue Karten über das Tageslimit hinaus, nur für den heutigen Tag. */
interface ExtraNew { day: string; count: number }
const today = () => new Date().toDateString();
export const moreCount = (newPerDay: number) => newPerDay || 10;

export async function extraToday(): Promise<number> {
  const extra = await getMeta<ExtraNew>("extraNew");
  return extra?.day === today() ? extra.count : 0;
}

export async function sessionCards(): Promise<Card[]> {
  const [cards, states, settings, extra] = await Promise.all([getCards(), getStates(), loadSettings(), extraToday()]);
  return buildSession(new Date(), cards, states, settings, extra);
}

/** „Noch N neue Karten lernen“: erhöht das heutige Limit und startet das Training. */
export async function learnMore(): Promise<void> {
  const [settings, extra] = await Promise.all([loadSettings(), extraToday()]);
  await putMeta("extraNew", { day: today(), count: extra + moreCount(settings.newPerDay) } satisfies ExtraNew);
  await startTraining();
}

export async function startTraining(): Promise<void> {
  const cards = await sessionCards();
  if (!cards.length) { toast("Gerade steht nichts an – komm später wieder oder wähle mehr Eröffnungen."); return; }
  trainCards.value = cards;
  navigate("train");
}

export async function trainDeps(): Promise<TrainDeps> {
  const settings = await loadSettings();
  const ids = new Set((await getCards()).map(c => c.id));
  const streakBefore = await currentStreak();
  const initialCombo = await loadCombo();
  // Zug-Erklärungen der gewählten Eröffnungen aus dem Gerät (ohne Abruf – die kommen mit den Paketen)
  const notes = new Map<string, MoveNote>();
  for (const n of await Promise.all(settings.entries.map(slug => loadNotes(slug).catch(() => null)))) {
    if (n) for (const [k, v] of Object.entries(n.notes)) if (!notes.has(k)) notes.set(k, v);
  }
  let xpSaved: Promise<void> = Promise.resolve();
  return {
    exists: id => ids.has(id),
    async grade(card, result, ms) {
      const before = await getState(card.id);
      const next = grade(before, result, ms, settings, new Date());
      await putState(card.id, next);
      if (result !== "wrong") {
        await recordSolved(new Date());
        void checkIn(dayKey(new Date())).catch(() => undefined);   // Rangliste: nie das Training aufhalten
      }
      return { mastered: !isMastered(before) && isMastered(next), due: new Date(next.due), stage: stageOf(next) };
    },
    async threat(fen) {
      return describeThreat(fen, await engine.analyse(fen, { multipv: 1 }));
    },
    async onFinish(s) {
      await xpSaved;
      const wallet = await loadWallet();
      const xp = s.xp ?? 0;
      const level = levelFor(wallet.earned).level;
      lastSummary.value = { ...s, streakBefore, streakAfter: await currentStreak(), xp, level, levelUp: levelUps(wallet.earned - xp, wallet.earned) > 0 };
      trainCards.value = null;
      navigate("done");
    },
    onExit() { trainCards.value = null; navigate("home"); },
    timeLimitMs: settings.timeMode ? settings.timeLimitSec * 1000 : undefined,
    evaluate: settings.evalBar ? evaluatePosition : undefined,
    note: (fen, uci) => notes.get(noteKey(fen, uci)),
    initialCombo,
    skins: equippedEmoji(await loadWallet()),
    // Nacheinander speichern, damit das Sitzungsende den vollständigen Stand sieht.
    onXp: xp => { xpSaved = xpSaved.then(() => addXp(xp)).then(() => undefined, () => undefined); },
    onCombo: combo => {
      void saveCombo(combo).catch(() => undefined);
      if (combo > 0) void reportCombo(combo).catch(() => undefined);
    },
    ...moveTimings(settings.moveSpeed),
  };
}

/** Eine gemeinsame Bewertung für Training und Variantenansicht (Ergebnisse je Stellung gemerkt). */
export const evaluatePosition = makeEvaluator(fen => engine.analyse(fen, { ...EVAL, multipv: 1 }));
