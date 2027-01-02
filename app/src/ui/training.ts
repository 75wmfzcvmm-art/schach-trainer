import { milestone, stageOf } from "../core/stage";
/** Verbindet Training mit Speicher, Engine und Fortschritt. */
import { signal } from "@preact/signals";
import type { JourneyProgress } from "../core/journey";
import { hasJourney } from "./journeys";
import { refreshWorlds, trainWorlds, worldLine, worldProgress, worldsOf } from "./welten";
import { EVAL } from "../core/config";
import { engine } from "../core/engine";
import { makeEvaluator } from "../core/evaluate";
import { makeWatchLines } from "../core/topLines";
import { canEarnShieldByVideo, earnShieldByVideo, loadCombo, loadShields, saveCombo, useShield } from "../core/combo";
import { creditCard, loadBlitze } from "../core/blitze";
import { reportCard } from "../core/quests";
import { loadSkins } from "../core/skins";
import { checkIn, flushCheckIns, reportCombo } from "../core/leaderboard";
import { dayKey, dailyProgress } from "../core/progress";
import { withKnownStart } from "../core/levels";
import { loadTempo } from "../core/tempo";
import { planSession, safeCards, type SessionPlan } from "../core/sessionPlan";
import { daysBetween, logCard, logSession } from "../core/practiceLog";
import { loadNotes, noteKey, type MoveNote } from "../data/notes";
import { currentStreak, isMastered, recordSolved, type Progress } from "../core/progress";
import { agreeWithPacks } from "../core/mistakes";
import { buildSession, grade, unseenCount } from "../core/scheduler";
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
/** Reise der letzten Runde: Stand vor und nach der Runde, je Welt (leer ohne Reise). */
export interface WayResult { slug: string; from: JourneyProgress; to: JourneyProgress }
export const lastWays = signal<WayResult[]>([]);
/** Höchstens so viele Welten zeigt das Rundenende. */
export const MAX_WAYS = 3;
/** Stand der Welten, als die Runde gestartet ist; gilt nur für genau diese Kartenliste. */
let wayStart: { cards: Card[]; from: { slug: string; progress: JourneyProgress }[] } | undefined;

async function waysAfter(start: typeof wayStart): Promise<WayResult[]> {
  if (!start?.from.length) return [];
  const now = new Map((await worldProgress(start.from.map(w => w.slug))).map(w => [w.slug, w.progress]));
  return start.from.flatMap(w => { const to = now.get(w.slug); return to ? [{ slug: w.slug, from: w.progress, to }] : []; });
}
/** Gilt nur für genau dieses Karten-Array – „Meine Fehler“ startet mit eigenen Karten und ohne Plan. */
let activePlan: { cards: Card[]; plan: SessionPlan } | undefined;

/** Zusätzliche neue Karten über das Tageslimit hinaus, nur für den heutigen Tag. */
interface ExtraNew { day: string; count: number; before?: number }
/** Rechenzeit je Engine-Blick für „Warum dieser Zug?“ (drei Blicke). */
const WHY_MS = 700;
const today = () => new Date().toDateString();
export const moreCount = (newPerDay: number) => newPerDay || 10;

/** Am ersten Tag höchstens so viele Runden nacheinander anbieten (etwa 15 bis 20 Minuten), danach ist Schluss. */
export const FIRST_DAY_ROUNDS = 3;

/** Nach der Runde gleich noch eine anbieten? Nur am ersten Trainingstag und solange es neue Karten gibt. */
export async function offerMore(): Promise<boolean> {
  const [cards, states, settings, extra, progress] = await Promise.all([getCards(), getStates(), loadSettings(), extraToday(), getMeta<Progress>("progress")]);
  return (progress?.days.length ?? 0) <= 1 && extra < (FIRST_DAY_ROUNDS - 1) * moreCount(settings.newPerDay) && unseenCount(cards, states, settings) > 0;
}

export async function extraToday(): Promise<number> {
  const extra = await getMeta<ExtraNew>("extraNew");
  return extra?.day === today() ? extra.count : 0;
}

/** Alle Karten zum Üben; eigene Fehler widersprechen den Paketen nie. */
export const trainingCards = async (): Promise<Card[]> => agreeWithPacks(await getCards());

/** Karten der nächsten Runde; mit `entry` nur aus dieser Eröffnung (Welt). */
export async function sessionCards(entry?: string): Promise<Card[]> {
  const now = new Date();
  const [allCards, states, settings, extraMeta, tempo] = await Promise.all([trainingCards(), getStates(), loadSettings(), getMeta<ExtraNew>("extraNew"), loadTempo(now)]);
  const extra = extraMeta?.day === today() ? extraMeta.count : 0;
  const before = extraMeta?.day === today() ? extraMeta.before : undefined;
  const cards = entry ? allCards.filter(c => c.entry === entry) : allCards;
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

/** Startet eine Runde; mit `entry` nur in dieser Welt (Reiseansicht). */
export async function startTraining(entry?: string): Promise<void> {
  const cards = await sessionCards(entry);
  if (!cards.length) { toast(entry ? "In dieser Reise steht gerade nichts an. Komm später wieder." : "Gerade steht nichts an. Komm später wieder oder wähle mehr Eröffnungen."); return; }
  const plan = planSession(cards, await getStates(), new Date());
  activePlan = { cards: plan.cards, plan };
  const worlds = await worldProgress(worldsOf(plan.cards).slice(0, MAX_WAYS)).catch(() => []);
  wayStart = { cards: plan.cards, from: worlds.map(w => ({ slug: w.slug, progress: w.progress })) };
  trainWorlds.value = Object.fromEntries(worlds.map(w => [w.slug, worldLine(w.slug, w.journey, w.progress)]));
  // Welten über MAX_WAYS hinaus bekommen ihre Zeile im Training trotzdem
  void refreshWorlds(worldsOf(plan.cards).slice(MAX_WAYS)).catch(() => undefined);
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
  const allCards = await getCards();
  const ids = new Set(allCards.map(c => c.id));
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
    knownStart: card => withKnownStart(card, allCards, states),
    plan: startPlan,
    comfort: tempo === "calm" ? rest => safeCards(rest, states, sessionStarted)[0] : undefined,
    idea: card => ideaFor(IDEAS, card.entry, card.variation),
    exists: id => ids.has(id),
    async grade(card, result, ms, attempt = NO_HELP) {
      if (card.type === "motif" && card.rating !== undefined && !rated.has(card.id)) {
        rated.add(card.id);
        // Mit Hilfe gelöst sagt nichts über die Spielstärke; falsch trotz Hilfe schon.
        const assisted = attempt.helped || (tempo !== "fast" && attempt.mistakes > 0);
        if (!assisted || result === "wrong") {
          const current = await loadSettings();
          await saveSettings({ ...current, strength: updateStrength(current.strength, card.rating, result !== "wrong") });
        }
      }
      const before = await getState(card.id);
      const now = new Date();
      const next = grade(before, result, ms, settings, now, attempt.hinted);
      await putState(card.id, next);
      if (!before && hasJourney(card.entry)) void refreshWorlds([card.entry]).catch(() => undefined);   // Welt-Zeile im Training rückt vor
      if (result !== "wrong") solved++;
      const gapDays = before?.last_review ? daysBetween(new Date(before.last_review), now) : 0;
      void logCard({ at: now.toISOString(), id: card.id, type: card.type, trick: !card.works, isNew: !before, gapDays, mistakes: attempt.mistakes, hinted: attempt.hinted, revealed: attempt.revealed, ms, guided: attempt.guided }).catch(() => undefined);
      if (result !== "wrong") {
        await recordSolved(new Date());
        void checkIn(dayKey(new Date())).catch(() => undefined);   // Rangliste: nie das Training aufhalten
        // Tagesaufgaben: Fehler hier nie das Training aufhalten.
        await reportCard(now, { clean: attempt.mistakes === 0 && !attempt.revealed, combo: comboNow, fresh: !before }).catch(() => undefined);
      }
      return { mastered: !isMastered(before) && isMastered(next), due: new Date(next.due), stage: stageOf(next), milestone: milestone(before, next, result) };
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
      // Stand der Welten sofort sichern, bevor etwas wartet (eine neue Runde setzt wayStart neu)
      const start = wayStart?.cards === trainCards.value ? wayStart : undefined;
      wayStart = undefined;
      noteSession(true);
      lastSummary.value = { ...s, streakBefore, streakAfter: await currentStreak(), more: await offerMore().catch(() => false) };
      lastWays.value = await waysAfter(start).catch(() => []);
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
    lines: settings.evalBar ? watchLines : undefined,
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

/** Die drei besten Linien, gemeinsam für Training, letzte Karte und Partieanalyse. */
export const watchLines = makeWatchLines((fen, opts) => engine.analyse(fen, opts));
/** Eine gemeinsame Bewertung für Training und Variantenansicht (Ergebnisse je Stellung gemerkt). */
export const evaluatePosition = makeEvaluator(fen => engine.analyse(fen, { ...EVAL, multipv: 1 }));
