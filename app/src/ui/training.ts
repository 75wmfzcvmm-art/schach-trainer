import { stageOf } from "../core/stage";
/** Verbindet Training mit Speicher, Engine und Fortschritt. */
import { signal } from "@preact/signals";
import { journeyProgress, loadJourneyMemory, type JourneyProgress } from "../core/journey";
import { hasJourney, loadJourney } from "./journeys";
import { EVAL } from "../core/config";
import { engine } from "../core/engine";
import { makeEvaluator } from "../core/evaluate";
import { canEarnShieldByVideo, earnShieldByVideo, loadCombo, loadShields, saveCombo, useShield } from "../core/combo";
import { creditCard, loadBlitze } from "../core/blitze";
import { reportCard } from "../core/quests";
import { loadSkins } from "../core/skins";
import { checkIn, flushCheckIns, reportCombo } from "../core/leaderboard";
import { dayKey, dailyProgress } from "../core/progress";
import { loadTempo } from "../core/tempo";
import { planSession, safeCards, type SessionPlan } from "../core/sessionPlan";
import { daysBetween, logCard, logSession } from "../core/practiceLog";
import { loadNotes, noteKey, type MoveNote } from "../data/notes";
import { currentStreak, isMastered, recordSolved } from "../core/progress";
import { buildSession, grade } from "../core/scheduler";
import { loadSettings, saveSettings } from "../core/settings";
import { updateStrength } from "../core/strength";
import { moveTimings } from "../core/speed";
import { describeThreat } from "../core/threat";
import { explainWhy, nullMove } from "../core/why";
import { ideaFor } from "../core/ideas";
import { Chess } from "chess.js";
import type { Card } from "../core/types";
import { getCards, getMeta, getState, getStates, putMeta, putState } from "../data/db";
import { toast } from "./components/Feedback";
import { sammlung } from "./features";
import { merkeSerie, pruefeErfolge } from "../core/erfolge";
import { zeigeErfolge } from "./components/ErfolgFeier";
import { navigate } from "./router";
import type { SessionSummary } from "./screens/SessionDone";
import { NO_HELP, type TrainDeps } from "./screens/Train";
import { pushProgress } from "../core/sync";

export const trainCards = signal<Card[] | null>(null);
export const lastSummary = signal<SessionSummary | null>(null);
/** Reise der letzten Runde: Stand vor und nach der Runde (null ohne Reise). */
export interface WayResult { slug: string; from: JourneyProgress; to: JourneyProgress }
export const lastWay = signal<WayResult | null>(null);
/** Stand der Reise, als die Runde gestartet ist; gilt nur für genau diese Kartenliste. */
let wayStart: { cards: Card[]; slug: string; placeCount: number; from: JourneyProgress } | undefined;

/** Erste Reise unter den Karten, mit ihrem Stand jetzt. */
async function wayNow(cards: Card[]): Promise<{ slug: string; placeCount: number; progress: JourneyProgress } | null> {
  const slug = cards.map(c => c.entry).find(hasJourney);
  if (!slug) return null;
  const journey = await loadJourney(slug);
  if (!journey) return null;
  const [all, states, settings, memory] = await Promise.all([getCards(), getStates(), loadSettings(), loadJourneyMemory()]);
  const progress = journeyProgress(all, states, settings, slug, journey.places.length, memory[slug]?.reached ?? 0);
  return { slug, placeCount: journey.places.length, progress };
}

async function wayAfter(start: typeof wayStart): Promise<WayResult | null> {
  if (!start) return null;
  const [all, states, settings, memory] = await Promise.all([getCards(), getStates(), loadSettings(), loadJourneyMemory()]);
  const to = journeyProgress(all, states, settings, start.slug, start.placeCount, memory[start.slug]?.reached ?? 0);
  return { slug: start.slug, from: start.from, to };
}
/** Gilt nur für genau dieses Karten-Array – „Meine Fehler“ startet mit eigenen Karten und ohne Plan. */
let activePlan: { cards: Card[]; plan: SessionPlan } | undefined;

/** Zusätzliche neue Karten über das Tageslimit hinaus, nur für den heutigen Tag. */
interface ExtraNew { day: string; count: number; before?: number }
/** Rechenzeit je Engine-Blick für „Warum dieser Zug?“ (drei Blicke). */
const WHY_MS = 700;
const today = () => new Date().toDateString();
export const moreCount = (newPerDay: number) => newPerDay || 10;

export async function extraToday(): Promise<number> {
  const extra = await getMeta<ExtraNew>("extraNew");
  return extra?.day === today() ? extra.count : 0;
}

export async function sessionCards(): Promise<Card[]> {
  const now = new Date();
  const [cards, states, settings, extraMeta, tempo] = await Promise.all([getCards(), getStates(), loadSettings(), getMeta<ExtraNew>("extraNew"), loadTempo(now)]);
  const extra = extraMeta?.day === today() ? extraMeta.count : 0;
  const before = extraMeta?.day === today() ? extraMeta.before : undefined;
  return buildSession(now, cards, states, settings, extra, tempo, before);
}

/** „Noch N neue Karten lernen“: erhöht das heutige Limit und startet das Training. */
export async function learnMore(): Promise<void> {
  const [settings, extraMeta, states] = await Promise.all([loadSettings(), getMeta<ExtraNew>("extraNew"), getStates()]);
  const day = today();
  const extra = extraMeta?.day === day ? extraMeta.count : 0;
  const before = extraMeta?.day === day ? extraMeta.before : [...states.values()].filter(st => st.introduced && new Date(st.introduced).toDateString() === day).length;
  await putMeta("extraNew", { day, count: extra + moreCount(settings.newPerDay), before } satisfies ExtraNew);
  await startTraining();
}

export async function startTraining(): Promise<void> {
  const cards = await sessionCards();
  if (!cards.length) { toast("Gerade steht nichts an – komm später wieder oder wähle mehr Eröffnungen."); return; }
  const plan = planSession(cards, await getStates(), new Date());
  activePlan = { cards: plan.cards, plan };
  const way = await wayNow(plan.cards).catch(() => null);
  wayStart = way ? { cards: plan.cards, slug: way.slug, placeCount: way.placeCount, from: way.progress } : undefined;
  trainCards.value = plan.cards;
  navigate("train");
}

export async function trainDeps(): Promise<TrainDeps> {
  const sessionStarted = new Date();
  const [settings, tempo, states] = await Promise.all([loadSettings(), loadTempo(sessionStarted), getStates()]);
  const startPlan = activePlan?.cards === trainCards.value ? activePlan.plan : undefined;
  const progressAtStart = await dailyProgress(sessionStarted).catch(() => ({ solved: 0, goal: settings.dailyGoal }));
  const afterGoal = progressAtStart.solved >= progressAtStart.goal;
  let solved = 0;
  const noteSession = (finished: boolean) => {
    if (solved > 0) void logSession({ at: sessionStarted.toISOString(), ms: Date.now() - sessionStarted.getTime(), solved, finished, afterGoal });
  };
  const ids = new Set((await getCards()).map(c => c.id));
  // Spielstärke zählt nur den ersten Versuch je Puzzle und Sitzung (nicht die Wiederholungen nach einem Fehler).
  const rated = new Set<string>();
  const streakBefore = await currentStreak();
  const initialCombo = await loadCombo();
  let comboNow = initialCombo;
  const [blitze, skins] = await Promise.all([loadBlitze().catch(() => null), loadSkins().catch(() => null)]);
  const [shieldCount, shieldVideo] = await Promise.all([loadShields(), canEarnShieldByVideo(sessionStarted)]);
  // Zug-Erklärungen der gewählten Eröffnungen aus dem Gerät (ohne Abruf – die kommen mit den Paketen)
  const notes = new Map<string, MoveNote>();
  for (const n of await Promise.all(settings.entries.map(slug => loadNotes(slug).catch(() => null)))) {
    if (n) for (const [k, v] of Object.entries(n.notes)) if (!notes.has(k)) notes.set(k, v);
  }
  // Pläne und Ideen erst beim Training laden (eigene Datei im Build)
  const { IDEAS } = await import("../core/ideas-data");
  return {
    beginner: settings.experience === "beginner",
    tempo,
    isNew: id => !states.has(id),
    plan: startPlan,
    comfort: tempo === "calm" ? rest => safeCards(rest, states, sessionStarted)[0] : undefined,
    idea: card => ideaFor(IDEAS, card.entry, card.variation),
    exists: id => ids.has(id),
    async grade(card, result, ms, attempt = NO_HELP) {
      if (card.type === "motif" && card.rating !== undefined && !rated.has(card.id)) {
        rated.add(card.id);
        // Mit Hilfe gelöst sagt nichts über die Spielstärke; falsch trotz Hilfe schon.
        if (!attempt.helped || result === "wrong") {
          const current = await loadSettings();
          await saveSettings({ ...current, strength: updateStrength(current.strength, card.rating, result !== "wrong") });
        }
      }
      const before = await getState(card.id);
      const now = new Date();
      const next = grade(before, result, ms, settings, now, attempt.hinted);
      await putState(card.id, next);
      if (result !== "wrong") solved++;
      const gapDays = before?.last_review ? daysBetween(new Date(before.last_review), now) : 0;
      void logCard({ at: now.toISOString(), id: card.id, type: card.type, trick: !card.works, isNew: !before, gapDays, mistakes: attempt.mistakes, hinted: attempt.hinted, revealed: attempt.revealed, ms, guided: attempt.guided }).catch(() => undefined);
      if (result !== "wrong") {
        await recordSolved(new Date());
        void checkIn(dayKey(new Date())).catch(() => undefined);   // Rangliste: nie das Training aufhalten
        // Tagesaufgaben: Fehler hier nie das Training aufhalten.
        await reportCard(now, { clean: attempt.mistakes === 0 && !attempt.revealed, combo: comboNow, fresh: !before }).catch(() => undefined);
      }
      return { mastered: !isMastered(before) && isMastered(next), due: new Date(next.due), stage: stageOf(next) };
    },
    async threat(fen) {
      return describeThreat(fen, await engine.analyse(fen, { multipv: 1 }));
    },
    async why(fen, uci) {
      const game = new Chess(fen);
      game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      const look = (f: string | null) => (f ? engine.analyse(f, { multipv: 1, movetimeMs: WHY_MS }) : Promise.resolve([]));
      const alternatives = await engine.analyse(fen, { multipv: 2, movetimeMs: WHY_MS });
      const before = await look(nullMove(fen));
      const after = await look(nullMove(game.fen()));
      return explainWhy({ fen, move: uci, before, after, alternatives });
    },
    async onFinish(s) {
      noteSession(true);
      lastSummary.value = { ...s, streakBefore, streakAfter: await currentStreak() };
      lastWay.value = await wayAfter(wayStart?.cards === trainCards.value ? wayStart : undefined).catch(() => null);
      wayStart = undefined;
      trainCards.value = null;
      navigate("done");
      if (sammlung.on) void pruefeErfolge().then(zeigeErfolge).catch(() => undefined);   // Feier über „Sitzung geschafft“
      pushProgress();
      void flushCheckIns().catch(() => undefined);   // Rangliste: gesammelte Blitze nach jeder Runde
    },
    onExit() {
      noteSession(false);
      trainCards.value = null; navigate("home");
    },
    timeLimitMs: settings.timeMode ? settings.timeLimitSec * 1000 : undefined,
    evaluate: settings.evalBar ? evaluatePosition : undefined,
    note: (fen, uci) => notes.get(noteKey(fen, uci)),
    initialCombo,
    shields: {
      count: shieldCount,
      canVideo: shieldVideo,
      use: useShield,
      earnByVideo: () => earnShieldByVideo(new Date()),
    },
    initialBalance: blitze?.guthaben,
    credit: serie => creditCard(serie, new Date()),
    // Skins für die eigenen Figuren: die Seite steht auf der Karte, deshalb hier nur die Auswahl
    skinsWorn: sammlung.on ? skins?.worn : undefined,
    onCombo: combo => {
      void merkeSerie(combo).catch(() => undefined);
      comboNow = combo;
      void saveCombo(combo).catch(() => undefined);
      if (combo > 0) void reportCombo(combo).catch(() => undefined);
    },
    ...moveTimings(settings.moveSpeed),
  };
}

/** Eine gemeinsame Bewertung für Training und Variantenansicht (Ergebnisse je Stellung gemerkt). */
export const evaluatePosition = makeEvaluator(fen => engine.analyse(fen, { ...EVAL, multipv: 1 }));
