/** Training einer Sitzung (Design §9.2, Spielgefühl §9.9). */
import { safeGameUrl } from "../../core/links";
import { Chess } from "chess.js";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Eye, HelpCircle, Lightbulb, Play, RotateCcw, Share2, Shield, SkipForward, X } from "lucide-preact";
import type { ComponentType } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { playSound } from "../../core/audio";
import { claimDailyCelebration } from "../../core/celebration";
import { haptic, syncVibrationSetting } from "../../core/haptics";
import { ATTEMPTS, MIN_RESCUE_COMBO, REPLAY_MS, REPLAY_TOTAL_MS, REPLY_DELAY_MS } from "../../core/config";
import { TASK_LABEL, taskSentence } from "../../core/labels";
import { formatMoves, sanOf, toGermanSan } from "../../core/notation";
import { mistakeSummary } from "../../core/mistakes";
import { challengeLink, type ChallengeResult } from "../../core/challenge";
import { SessionQueue } from "../../core/scheduler";
import { ADAPT, hintFromStart, hintSquares as adaptiveHintSquares, type Tempo } from "../../core/adapt";
import type { SessionPlan } from "../../core/sessionPlan";
import { CardSession, cardLine } from "../../core/session";
import { motifIntro } from "../../core/motifTheme";
import { OpeningCharacter } from "../components/OpeningCharacter";
import { say, setVoiceAccent, type PhraseCategory } from "../../core/voice";
import { accentOf } from "../../core/accent";
import type { Result } from "../../core/state";
import type { Card } from "../../core/types";
import { buildWalk, type Arrow, type WalkStep } from "../explainWalk";
import { movesInText, squaresInText } from "../../core/explainMoves";
import type { BadgeKind } from "../components/Badge";
import { Board as RealBoard, type BoardProps } from "../components/Board";
import { Button } from "../components/Button";
import { Coach, pickPhrase, type Mood } from "../components/Coach";
import { DailyCelebration } from "../components/DailyCelebration";
import { StorageNotice } from "../components/StorageNotice";
import { EvalBar } from "../components/EvalBar";
import type { Evaluation } from "../../core/evaluate";
import { germanName } from "../../core/names";
import { noteSentence, type MoveNote } from "../../data/notes";
import { nextReviewText, STAGE_LABEL, type Stage } from "../../core/stage";
import type { Idea } from "../../core/ideas";
import { Sheet, toast } from "../components/Feedback";
import { VideoPause } from "../components/VideoPause";
import { BlitzPlus, BlitzZahl, SerieRahmen, zahl } from "../components/Blitz";
import { BlitzFlug, type BlitzPunkt } from "../components/BlitzFlug";
import { RichtigRing, SerieFeier } from "../components/Effekte";
import { cell } from "../components/boardModel";

export interface TrainSummary { total: number; correct: number; ms: number; newlyMastered: number }

/** Was beim ersten Durchgang einer Karte passiert ist. */
export interface Attempt {
  mistakes: number;
  /** Startfeld war schon vor dem ersten Versuch markiert. */
  hinted: boolean;
  /** Irgendwann war ein Feld markiert, auch erst nach einem Fehler. */
  helped: boolean;
  revealed: boolean;
  /** Anfangs-, Schluss- oder Trostkarte. */
  guided: boolean;
}
export const NO_HELP: Attempt = { mistakes: 0, hinted: false, helped: false, revealed: false, guided: false };

/** Ergebnis der Karte für eine Herausforderung: Versuche = Fehler + 1, Sekunden seit Kartenstart (beide 0–999). */
export function challengeResult(mistakes: number, elapsedMs: number): ChallengeResult {
  const clamp = (n: number) => Math.max(0, Math.min(999, Math.round(n)));
  return { tries: clamp(mistakes + 1), seconds: clamp(elapsedMs / 1000) };
}

/** Link teilen (Handy) oder in die Zwischenablage kopieren (Rechner); Abbrechen und Fehler bleiben still. */
export async function shareChallenge(cardId: string, result: ChallengeResult): Promise<void> {
  const url = challengeLink(cardId, result);
  try {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      await navigator.share({ title: "Zugzy-Herausforderung", text: "Schaffst du diese Falle?", url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast("Link kopiert");
  } catch { /* Teilen ist freiwillig: Abbruch oder verweigerte Freigabe nicht melden */ }
}

export interface TrainDeps {
  /** Aktiviert Erklärungen zu Schachbegriffen für Anfänger. */
  beginner?: boolean;
  grade(card: Card, result: Result, elapsedMs: number, attempt?: Attempt): Promise<{ mastered: boolean; due?: Date; stage?: Stage }>;
  /** Lerntempo: steuert die unauffällige Hilfe (Standard: medium). */
  tempo?: Tempo;
  /** Noch nie geübt (Stand zu Beginn der Einheit). */
  isNew?(id: string): boolean;
  /** Leichter Anfang und sicherer Schluss der Einheit. */
  plan?: Pick<SessionPlan, "openingId" | "closing" | "encore">;
  /** Leichte Karte, die nach einem Fehler zuerst kommt. */
  comfort?(rest: Card[]): Card | undefined;
  threat(fen: string): Promise<{ arrow: [string, string]; text: string }>;
  exists(id: string): boolean;
  onFinish(summary: TrainSummary): void;
  onExit?(): void;
  replayMs?: number;
  replyMs?: number;
  /** Obergrenze für das ganze Vorspiel (lange Vorspiele laufen schneller). */
  replayTotalMs?: number;
  /** Gleitdauer der Figuren. */
  animationMs?: number;
  nextMs?: number;
  /** Pause zwischen Lob und Erklärung der Karte. */
  explainMs?: number;
  /** Abstand, in dem bei „Am Brett zeigen“ die Pfeile eines Schritts nacheinander erscheinen. */
  walkStepMs?: number;
  timeLimitMs?: number;
  /** Bewertung der gezeigten Stellung für den Balken neben dem Brett (fehlt: kein Balken). */
  evaluate?(fen: string): Promise<Evaluation>;
  /** Aktuelle Folge richtig gelöster Karten (für die Rangliste). */
  onCombo?(combo: number): void;
  /** Karten in Folge richtig aus früheren Sitzungen – die Kombo zählt dort weiter. */
  initialCombo?: number;
  /** Serienschutz für die Blitz-Serie: Vorrat, Video-Möglichkeit, Verbrauch und Verdienst. */
  shields?: { count: number; canVideo: boolean; use: () => Promise<boolean>; earnByVideo: () => Promise<number> };
  /** Blitze für eine gelöste Karte verbuchen (serie: richtige in Folge einschließlich dieser, 0 = nach Fehler gelöst); liefert die Gutschrift. */
  credit?(serie: number): Promise<number>;
  /** Blitz-Guthaben beim Start der Sitzung (fehlt: keine Anzeige). */
  initialBalance?: number;
  /** Angelegte Skins (Startfeld aus Sicht von Weiß → Skin); gelten für die eigene Seite der Karte. */
  skinsWorn?: Record<string, string>;
  /** Erklärung eines Zugs aus der Erklärungsdatei der Eröffnung (Linien-Karten). */
  note?(fen: string, uci: string): MoveNote | undefined;
  /** true genau einmal am Tag, wenn mit dieser Karte das Tagesziel erreicht ist (Standard: Merker in Meta). */
  claimCelebration?(): Promise<boolean>;
  /** Plan der Eröffnung und Idee der Variante (fehlt: keine Ideen). */
  idea?(card: Card): Idea | undefined;
  /** „Warum dieser Zug?“ aus der Engine: kurze Sätze zum Lösungszug in der Stellung fen. */
  why?(fen: string, uci: string): Promise<string[]>;
  Board?: ComponentType<BoardProps>;
}

type Phase = "replay" | "play" | "busy" | "wrong" | "showing" | "shown" | "practice" | "solved";

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Kurze Wege in lesbarem Tempo, lange schneller – zusammen etwa 6 s. */
export const replayStepMs = (n: number, base = REPLAY_MS, total = REPLAY_TOTAL_MS) => Math.min(base, total / Math.max(1, n));
/** Pausen je Zug beim Vorspielen: die bekannten Anfangszüge zügiger, die letzten zwei (was gerade passiert ist) in Ruhe. */
const CALM_PLIES = 2, EARLY_FACTOR = 0.6;
export function replaySteps(n: number, base = REPLAY_MS, total = REPLAY_TOTAL_MS): number[] {
  const calm = Math.min(n, CALM_PLIES), early = n - calm;
  const fast = Math.min(base * EARLY_FACTOR, Math.max(0, total - calm * base) / Math.max(1, early));
  return Array.from({ length: n }, (_, i) => (i < early ? Math.floor(fast) : base));
}

/** Zugmöglichkeiten der Seite am Zug – für das freie Weiterziehen nach dem Lösen. */
function freeDests(fen: string): { color: "white" | "black"; dests: Map<string, string[]> } | null {
  const g = new Chess(fen);
  if (g.isGameOver()) return null;
  const dests = new Map<string, string[]>();
  for (const m of g.moves({ verbose: true })) dests.set(m.from, [...(dests.get(m.from) ?? []), m.to]);
  return { color: g.turn() === "w" ? "white" : "black", dests };
}

function after(fen: string, uci: string): { fen: string; capture: boolean } {
  const g = new Chess(fen);
  const move = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  const capture = !!move.captured;
  return { fen: g.fen(), capture };
}

/** Bildschirmpunkte für den Blitzflug: Mitte des Zielfelds → Mitte des Guthabens oben; null ohne Layout. */
function blitzPunkte(square: string | undefined, seite: Card["side"]): { from: BlitzPunkt; to: BlitzPunkt } | null {
  if (!square || typeof document === "undefined") return null;
  const brett = document.querySelector<HTMLElement>(".train__brett");
  const konto = document.querySelector<HTMLElement>(".train__konto");
  if (!brett || !konto) return null;
  const b = brett.getBoundingClientRect();
  const k = konto.getBoundingClientRect();
  if (!b.width || !b.height || !k.width || !k.height) return null;
  const { col, row } = cell(square, seite);
  const from = { x: b.left + (col + 0.5) * (b.width / 8), y: b.top + (row + 0.5) * (b.height / 8) };
  const to = { x: k.left + k.width / 2, y: k.top + k.height / 2 };
  if ((from.x === 0 && from.y === 0) || (to.x === 0 && to.y === 0)) return null;
  return { from, to };
}

/** Mitte des Bretts für die Serien-Feier; ohne Layout die Mitte des Fensters. */
function brettMitte(): { x: number; y: number } {
  if (typeof document !== "undefined") {
    const brett = document.querySelector<HTMLElement>(".train__brett");
    const r = brett?.getBoundingClientRect();
    if (r && r.width && r.height) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  const x = (typeof window !== "undefined" ? window.innerWidth : 0) || 195;
  const y = (typeof window !== "undefined" ? window.innerHeight : 0) || 300;
  return { x, y };
}

export function Train({ cards, deps }: { cards: Card[]; deps: TrainDeps }) {
  const Board = deps.Board ?? RealBoard;
  const queue = useRef(new SessionQueue(cards, { ...deps.plan, comfort: deps.comfort }));
  const graded = useRef(new Map<string, Result>());
  const stats = useRef({ correct: 0, mastered: 0, started: Date.now() });
  const token = useRef(0);
  const grading = useRef<Promise<{ mastered: boolean; due?: Date; stage?: Stage }> | null>(null);
  const finished = useRef(false);
  const [card, setCard] = useState<Card | null>(null);
  const [session, setSession] = useState<CardSession | null>(null);
  const [phase, setPhaseState] = useState<Phase>("replay");
  const ideasShown = useRef(new Set<string>());
  /** null: Blatt zu; "loading": Engine rechnet; sonst die Sätze. */
  const [why, setWhy] = useState<string[] | "loading" | "open" | null>(null);
  // Sofort gültige Phase: verhindert, dass ein schneller zweiter Zug während der Gegenantwort durchrutscht.
  const phaseRef = useRef<Phase>("replay");
  const setPhase = (p: Phase) => { phaseRef.current = p; setPhaseState(p); };
  const [fen, setFen] = useState(new Chess().fen());
  const [taskFen, setTaskFen] = useState("");
  const [lastMove, setLastMove] = useState<[string, string] | undefined>();
  /** Letzte Blitz-Gutschrift (key: neu abspielen), Guthaben oben und der gerade angezeigte Zählwert. */
  const [gain, setGain] = useState<{ n: number; key: number; square?: string; from?: BlitzPunkt; to?: BlitzPunkt; base: number } | null>(null);
  const [balance, setBalance] = useState(deps.initialBalance ?? 0);
  const [shown, setShown] = useState(deps.initialBalance ?? 0);
  const balanceRef = useRef(deps.initialBalance ?? 0);
  const [hop, setHop] = useState(0);
  const ownTo = useRef<string | undefined>(undefined);
  const [badge, setBadge] = useState<{ square: string; kind: BadgeKind } | null>(null);
  const [arrows, setArrows] = useState<BoardProps["arrows"]>([]);
  const [ideaNew, setIdeaNew] = useState(false);
  /** Erklärung am Brett: Schritt i, davon schon `shown` Pfeile sichtbar. */
  const [walk, setWalk] = useState<{ steps: WalkStep[]; i: number; shown: number } | null>(null);
  /** Markierungen der kurzen Erklärung nach dem Lösen (Pfeile und genannte Felder). */
  const [explainMarks, setExplainMarks] = useState<{ arrows: Arrow[]; focus: string[] } | null>(null);
  const walkOpen = useRef(false);
  const [coach, setCoach] = useState<{ mood: Mood; text: string }>({ mood: "neutral", text: "" });
  const [review, setReview] = useState<string | null>(null);
  const [combo, setCombo] = useState(deps.initialCombo ?? 0);
  const [shieldCount, setShieldCount] = useState(deps.shields?.count ?? 0);
  const [canShieldVideo, setCanShieldVideo] = useState(deps.shields?.canVideo ?? false);
  const [rescue, setRescue] = useState<{ lost: number; saved?: boolean } | null>(null);
  const [shieldVideo, setShieldVideo] = useState(false);
  const rescueTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rescuing = useRef(false);
  const brettRef = useRef<HTMLDivElement>(null);
  const wackelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const serieVorher = useRef(combo);
  const feierKey = useRef(0);
  const [feier, setFeier] = useState<{ serie: number; key: number; x: number; y: number } | null>(null);
  const ringKey = useRef(0);
  const [ring, setRing] = useState<{ square: string; key: number } | null>(null);
  const [done, setDone] = useState(0);
  const [cardStart, setCardStart] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  const [celebrating, setCelebrating] = useState(false);
  const replayMs = deps.replayMs ?? REPLAY_MS;
  const replyMs = deps.replyMs ?? REPLY_DELAY_MS;

  // Durchblättern nach dem Lösen: null = aktuelle Stellung, sonst Anzahl gezeigter Züge.
  const [nav, setNav] = useState<number | null>(null);
  // Freie Analyse nach dem Lösen: eigene Stellung, zählt nicht für die Wertung.
  const [free, setFree] = useState<{ fen: string; last?: [string, string] } | null>(null);
  // Stellung vor dem letzten Fehlversuch, für „Nochmal versuchen“.
  const retryFrom = useRef<{ fen: string; last?: [string, string] } | null>(null);
  // Letzter Gegnerzug (Stellung davor + Zug) – für „Auf 1…e5 antwortest du mit 2.Sf3 …“.
  const opponentMove = useRef<{ fen: string; uci: string } | null>(null);
  // Letzte Ergebnisse (fehlerfrei ja/nein) – wer gerade Mühe hat, bekommt unmerkliche Hilfe.
  const recent = useRef<boolean[]>([]);
  // Je Karte beim Laden festgelegt, damit Anzeige und Wertung dasselbe meinen.
  const fromStart = useRef(false);
  const helpedThisCard = useRef(false);
  const tempo = deps.tempo ?? "medium";
  const isStruggling = () => recent.current.filter(c => !c).length >= 2;
  const show = (f: string, mv?: string) => { setFen(f); setLastMove(mv ? [mv.slice(0, 2), mv.slice(2, 4)] : undefined); };

  async function runReplay(s: CardSession, t: number) {
    const r = s.start();
    setTaskFen(r.taskFen);
    setPhase("replay");
    setBadge(null); setArrows([]);
    setCoach({ mood: "neutral", text: r.replay.length > 2 ? "So entsteht die Stellung …" : pickPhrase("neutral") });
    let f = r.startFen;
    show(f);
    const steps = replaySteps(r.replay.length, replayMs, deps.replayTotalMs ?? REPLAY_TOTAL_MS);
    for (const [i, m] of r.replay.entries()) {
      await sleep(steps[i]);
      if (t !== token.current) return;
      const a = after(f, m);
      f = a.fen;
      show(f, m);
      playSound(a.capture ? "capture" : "move");
    }
    await sleep(replayMs);
    if (t !== token.current) return;
    startPlay(s, r.taskFen, r.replay.at(-1));
  }

  function startPlay(s: CardSession, task: string, last?: string) {
    show(task, last);
    opponentMove.current = s.card.setupMove ? { fen: s.card.fen, uci: s.card.setupMove } : null;
    setPhase("play");
    setCardStart(Date.now());
    // Gambi kündigt an, worum es geht – ohne die Lösung zu verraten. Die Idee der Variante kommt nach dem Lösen.
    // Bei Motiven (Taktik mitten in der Partie) zählt das Thema, nicht der Eröffnungsplan.
    const intro = s.card.type === "motif" ? motifIntro(s.card.themes) : null;
    if (intro) {
      setCoach({ mood: "neutral", text: intro });
      return;
    }
    setCoach({ mood: "neutral", text: say(`start_${s.card.type}` as PhraseCategory) || pickPhrase("neutral") });
  }

  function clearRescue() {
    if (rescueTimer.current) { clearTimeout(rescueTimer.current); rescueTimer.current = null; }
    setRescue(null);
  }

  /** Serie wiederherstellen: Combo zurück auf den verlorenen Stand und kurz „Serie gerettet!“ zeigen. */
  function completeRescue(lost: number) {
    serieVorher.current = lost;
    setCombo(lost);
    deps.onCombo?.(lost);
    setRescue({ lost, saved: true });
    if (rescueTimer.current) clearTimeout(rescueTimer.current);
    rescueTimer.current = setTimeout(() => {
      rescueTimer.current = null;
      setRescue(r => (r && r.lost === lost ? null : r));
    }, 1200);
  }

  async function useRescueShield() {
    if (!rescue || rescue.saved || rescuing.current || !deps.shields) return;
    rescuing.current = true;
    const t = token.current;
    const lost = rescue.lost;
    try {
      const used = await deps.shields.use().catch(() => false);
      if (!used) { setShieldCount(0); return; }
      setShieldCount(c => Math.max(0, c - 1));
      if (t === token.current) completeRescue(lost);
    } finally {
      rescuing.current = false;
    }
  }

  async function rescueByVideo() {
    if (!deps.shields) return;
    const t = token.current;
    const lost = rescue?.lost;
    const earned = await deps.shields.earnByVideo().catch(() => 0);
    setCanShieldVideo(false);
    const used = await deps.shields.use().catch(() => false);
    setShieldVideo(false);
    if (!used) { setShieldCount(0); return; }
    setShieldCount(Math.max(0, earned - 1));
    if (lost !== undefined && t === token.current) completeRescue(lost);
  }

  async function load() {
    clearRescue();
    setShieldVideo(false);
    setFree(null);
    setWalk(null);
    walkOpen.current = false;
    setExplainMarks(null);
    setIdeaNew(false);
    setWhy(null);
    const c = queue.current.next(deps.exists);
    if (!c) {
      const t = token.current;
      if (grading.current) await grading.current.catch(() => undefined);
      if (t !== token.current || finished.current) return;
      finished.current = true;
      deps.onFinish({ total: graded.current.size, correct: stats.current.correct, ms: Date.now() - stats.current.started, newlyMastered: stats.current.mastered });
      return;
    }
    setVoiceAccent(accentOf(c.entry));
    const s = new CardSession(c);
    setNav(null);
    setCard(c);
    const firstPass = !graded.current.has(c.id);
    fromStart.current = hintFromStart({ card: c, tempo, isNew: deps.isNew?.(c.id) ?? false, firstPass, struggling: isStruggling() });
    helpedThisCard.current = fromStart.current;
    setSession(s);
    const t = ++token.current;
    void runReplay(s, t);
  }

  useEffect(() => { void load(); return () => { token.current++; setVoiceAccent(null); }; }, []);
  useEffect(() => { void syncVibrationSetting().catch(() => undefined); }, []);

  // Serien-Feier bei 5, 10, 15 … – einmal je neuer Serie.
  useEffect(() => {
    const alt = serieVorher.current;
    serieVorher.current = combo;
    if (combo <= alt || combo < 5 || combo % 5 !== 0) return;
    const mitte = brettMitte();
    setFeier({ serie: combo, key: ++feierKey.current, x: mitte.x, y: mitte.y });
  }, [combo]);
  useEffect(() => {
    if (!feier) return;
    const id = setTimeout(() => setFeier(f => (f && f.key === feier.key ? null : f)), 1400);
    return () => clearTimeout(id);
  }, [feier?.key]);
  useEffect(() => {
    if (!ring) return;
    const id = setTimeout(() => setRing(r => (r && r.key === ring.key ? null : r)), 520);
    return () => clearTimeout(id);
  }, [ring?.key]);
  useEffect(() => () => {
    if (wackelTimer.current) clearTimeout(wackelTimer.current);
    if (rescueTimer.current) clearTimeout(rescueTimer.current);
  }, []);

  /** Brett wackelt nach einem Fehlzug und bekommt einen roten Innenschein; per Klasse erneut auslösbar. */
  function wackelnLassen() {
    const el = brettRef.current;
    if (!el) return;
    el.classList.remove("train__brett--falsch");
    void el.offsetWidth;
    el.classList.add("train__brett--falsch");
    if (wackelTimer.current) clearTimeout(wackelTimer.current);
    wackelTimer.current = setTimeout(() => {
      el.classList.remove("train__brett--falsch");
      wackelTimer.current = null;
    }, 420);
  }
  useEffect(() => {
    if (!deps.timeLimitMs || phase !== "play") return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [phase, deps.timeLimitMs]);

  // Bewertungsbalken: gezeigte Stellung (beim Durchblättern die angesehene) bewerten; alte Ergebnisse verwerfen.
  const [evaluation, setEvaluation] = useState<Evaluation | null | "error">(null);
  const shownFen = (() => {
    if (free) return free.fen;
    if (!card || nav === null || (phase !== "solved" && phase !== "shown")) return fen;
    const l = cardLine(card);
    let f = l.startFen;
    for (const m of l.moves.slice(0, nav)) f = after(f, m).fen;
    return f;
  })();
  // Während des Vorspiels nicht rechnen: sonst stauen sich die Aufträge, und die Bedrohung nach einem Fehlzug kommt zu spät.
  // Bewertet wird erst nach dem Lösen: beim Rätseln würde der Balken die Antwort verraten und kostet nur Rechenzeit.
  const rating = phase === "solved" || phase === "shown";
  useEffect(() => {
    if (!deps.evaluate || !rating) { setEvaluation(null); return; }
    let live = true;
    deps.evaluate(shownFen).then(e => { if (live) setEvaluation(e); }, () => { if (live) setEvaluation("error"); });
    return () => { live = false; };
  }, [shownFen, rating]);

  /** „Warum dieser Zug?“: Engine-Erklärung zum ersten eigenen Zug, dazu Plan und Idee. */
  /** Schritt i der Erklärung am Brett zeigen: Gambi liest den Teil vor, die Pfeile kommen nacheinander. */
  function endWalk() {
    walkOpen.current = false;
    setWalk(null);
    setExplainMarks(null);
  }
  function goWalk(i: number, steps = walk?.steps ?? []) {
    const st = steps[i];
    if (!st) { endWalk(); return; }
    walkOpen.current = true;
    setExplainMarks(null);
    setWalk({ steps, i, shown: reducedMotion() ? st.arrows.length : Math.min(1, st.arrows.length) });
    setCoach({ mood: "neutral", text: `${st.title}: ${st.text}` });
  }

  /** Pfeile und Felder aus einem Erklärtext: Züge erst in der aktuellen Stellung, sonst in der Aufgabe. */
  function marksFromText(text: string, currentFen: string): { arrows: Arrow[]; focus: string[] } | null {
    const here = movesInText(currentFen, text);
    const moves = here.length ? here : movesInText(taskFen, text);
    const arrows = moves.map((m, i): Arrow => ({ from: m.slice(0, 2), to: m.slice(2, 4), color: i === 0 ? "green" : "blue" }));
    const last = moves.at(-1);
    const focus = [...new Set([...squaresInText(text), ...(last ? [last.slice(2, 4)] : [])])];
    return arrows.length || focus.length ? { arrows, focus } : null;
  }
  useEffect(() => {
    if (!walk || walk.shown >= walk.steps[walk.i].arrows.length) return;
    const t = setTimeout(() => setWalk(w => w && { ...w, shown: w.shown + 1 }), deps.walkStepMs ?? 900);
    return () => clearTimeout(t);
  }, [walk]);

  function openWhy() {
    if (!card) return;
    setIdeaNew(false);
    if (!deps.why) { setWhy("open"); return; }
    setWhy("loading");
    const t = token.current;
    const task = card.setupMove ? after(card.fen, card.setupMove).fen : card.fen;
    const done = (lines: string[]) => { if (t === token.current) setWhy(w => (w === null ? null : lines)); };
    deps.why(task, card.solution[0]).then(done, () => done([]));
  }

  function skip() {
    if (!session || phase !== "replay") return;
    token.current++;
    const r = session.start();
    startPlay(session, r.taskFen, r.replay.at(-1));
  }

  function replayAgain() {
    if (!session || (phase !== "play" && phase !== "wrong")) return;
    const t = ++token.current;
    void runReplay(session, t);
  }

  async function onMove(from: string, to: string) {
    if (phaseRef.current === "solved" || phaseRef.current === "shown") { freeMove(from, to); return; }
    if (!session || !card || (phaseRef.current !== "play" && phaseRef.current !== "practice")) return;
    const mode = phaseRef.current;
    phaseRef.current = "busy";
    const before = session.fen();
    const expected = session.expected()!;
    const uci = from + to;
    const res = session.play(uci);
    if (res.kind === "illegal") { phaseRef.current = mode; return; }
    if (res.kind === "wrong") {
      setBadge({ square: to, kind: "wrong" });
      playSound("wrong");
      haptic("error");
      wackelnLassen();
      if (session.isPractice) {
        // Nochmal falsch: Lösung erneut vorspielen, dann wieder selbst nachspielen.
        const t = token.current;
        setCoach({ mood: "warn", text: "Nicht ganz – ich zeig’s dir nochmal." });
        setPhase("busy");
        await sleep(700);
        if (t !== token.current) return;
        await playSolution(session, "Schau genau hin:");
        return;
      }
      // Die Zugabe am Schluss zählt nicht, also kostet sie auch keine Serie.
      if (!queue.current.isEncore) {
        const lost = combo;
        setCombo(0);
        deps.onCombo?.(0);
        if (rescueTimer.current) { clearTimeout(rescueTimer.current); rescueTimer.current = null; }
        setRescue(lost >= MIN_RESCUE_COMBO ? { lost } : null);
      }
      retryFrom.current = { fen: before, last: lastMove };
      setPhase("wrong");
      const reaction = say(session.stepMistakes >= ATTEMPTS ? "wrong_last" : session.stepMistakes === 2 ? "wrong_second" : "wrong_first");
      let wrongFen = before;
      try { wrongFen = after(before, uci + (uci.length === 4 && /[18]$/.test(to) && new Chess(before).get(from as never)?.type === "p" ? "q" : "")).fen; } catch { /* illegal: Brett bleibt */ }
      show(wrongFen, uci);
      setCoach({ mood: "warn", text: reaction || pickPhrase("warn") });
      const t = token.current;
      try {
        const threat = await deps.threat(wrongFen);
        if (t !== token.current) return;
        setArrows([{ from: threat.arrow[0], to: threat.arrow[1], color: "red" }]);
        setCoach({ mood: "warn", text: `${reaction} ${threat.text}`.trim() });
      } catch { /* ohne Engine: nur die Lösung zeigen */ }
      return;
    }
    const shown = res.applied ?? expected;
    ownTo.current = shown.slice(2, 4);
    const intended = after(before, shown);
    show(intended.fen, shown);
    setBadge({ square: shown.slice(2, 4), kind: res.kind === "playable" ? "playable" : "correct" });
    if (res.done) setRing({ square: shown.slice(2, 4), key: ++ringKey.current });
    // Der lösende Zug klingt und vibriert einmal als Erfolg (in solved), nicht zusätzlich als Zug.
    if (!res.done) playSound(intended.capture ? "capture" : "move");
    if (!res.done) haptic("move");
    if (res.kind === "playable") setCoach({ mood: "neutral", text: `${say("alternative")} (${sanOf(before, expected)})` });
    // Zwischenzug richtig: kurz loben, damit man weiß, dass es weitergeht (Linien erklären stattdessen den Zug).
    else if (res.kind === "correct" && !res.done && card.type !== "line") setCoach({ mood: "happy", text: say("correct") });
    // Linien: Gambi erklärt den eigenen Zug als Antwort auf den Gegnerzug.
    if (res.kind === "correct" && card.type === "line" && deps.note) {
      const own = deps.note(before, shown);
      const prev = opponentMove.current ? deps.note(opponentMove.current.fen, opponentMove.current.uci) : undefined;
      if (own) setCoach({ mood: "happy", text: noteSentence(own, prev, true) });
    }
    const wasPractice = session.isPractice;
    setPhase("busy");
    if (res.reply) {
      await sleep(replyMs);
      const r = after(intended.fen, res.reply);
      opponentMove.current = { fen: intended.fen, uci: res.reply };
      show(r.fen, res.reply);
      setBadge(null);
      playSound(r.capture ? "capture" : "move");
    }
    if (res.done) await solved(wasPractice);
    else setPhase(wasPractice ? "practice" : "play");
  }

  /** Nach dem Lösen frei weiterziehen – beide Seiten, ab der gerade gezeigten Stellung. */
  function freeMove(from: string, to: string) {
    const g = new Chess(shownFen);
    try {
      const m = g.move({ from, to, promotion: "q" });
      playSound(m.captured ? "capture" : "move");
    } catch { return; }
    setFree({ fen: g.fen(), last: [from, to] });
  }

  async function solved(practice: boolean) {
    if (!card || !session) return;
    const t = token.current;
    const guided = card.id === deps.plan?.openingId || card === deps.plan?.closing || queue.current.isComfort;
    setPhase("solved");
    const first = !graded.current.has(card.id);
    // Im 2. oder 3. Versuch gelöst: „schwer“ (kommt früher wieder), aber nicht sofort nochmal in dieser Sitzung.
    // Zug gezeigt: nicht gelöst (kommt am Ende nochmal). Nur Fehlversuche: „schwer“.
    const result: Result = practice || session.revealed ? "wrong" : session.mistakes > 0 ? "playable" : session.result();
    if (first) {
      graded.current.set(card.id, result);
      if (result !== "wrong") stats.current.correct++;
    }
    // Wie Karteikarten: nach einem Fehler erst fertig, wenn sie mehrmals hintereinander sitzt (REPEATS_AFTER_MISTAKE).
    // Vor jedem Warten verbuchen: „Weiter“ ist schon klickbar, und die nächste Karte muss den Stand kennen.
    const clean = !practice && !session.revealed && session.mistakes === 0;
    queue.current.record(card, clean);
    recent.current = [...recent.current, clean].slice(-3);
    setDone(d => d + 1);
    // Nur neue Lösungen zählen: eine Karte, die nach einem Fehler wiederkommt, verlängert die Serie nicht.
    if (first && result === "correct" && !practice) {
      setCombo(c => c + 1);
      deps.onCombo?.(combo + 1);
    }
    // Blitze nur dort, wo die Serie zählt: erste Wertung, nicht geübt, nicht die Zugabe am Schluss.
    if (first && result !== "wrong" && !practice && !queue.current.isEncore && deps.credit) {
      const serie = result === "correct" ? combo + 1 : session.mistakes > 0 ? 0 : combo;
      const square = ownTo.current;
      const creditToken = token.current;
      void deps.credit(serie).then(n => {
        if (n <= 0) return;
        // Schon zur nächsten Karte gewechselt: nur gutschreiben, kein Flug vom alten Feld.
        const stale = creditToken !== token.current;
        const alt = balanceRef.current;
        const neu = alt + n;
        balanceRef.current = neu;
        setBalance(neu);
        const punkte = reducedMotion() || stale ? null : blitzPunkte(square, card.side);
        setShown(alt);
        setHop(0);
        setGain(g => ({ n, key: (g?.key ?? 0) + 1, square, from: punkte?.from, to: punkte?.to, base: alt }));
        if (!punkte) setShown(neu);
      }, () => undefined);
    }
    // Mit gezeigter Lösung oder nachgespielt zählt die Karte als falsch – dann kein Erfolgston.
    if (!practice && !session.revealed) { playSound("correct"); haptic("success"); }
    // Kein automatischer Wechsel: „Weiter“ führt zur nächsten Karte, vorher kann man die Züge durchblättern.
    if (!card.works && card.pattern) {
      setCoach({ mood: "happy", text: `Richtig! Hier funktioniert ${toGermanSan(card.pattern)} nicht.` });
    } else {
      const streak = first && result === "correct" && !practice ? combo + 1 : 0;
      if (practice || session.revealed) setCoach({ mood: "happy", text: say("solved_after_help") });
      else if (streak >= 3) setCoach({ mood: "cheer", text: say("combo") });
      else setCoach({ mood: result === "correct" ? "cheer" : "happy", text: say("correct") });
      // Beim ersten Mal je Variante: die Idee dahinter steht unter „Warum?“ – ein Punkt am Knopf zeigt es an.
      // (Nicht in Gambis Blase: sonst rutscht „Weiter“ auf kleinen Handys unter den Rand.)
      const idea = card.type === "motif" ? null : deps.idea?.(card);
      const ideaText = idea?.variation ?? idea?.plan;
      if (ideaText && !ideasShown.current.has(ideaText)) {
        ideasShown.current.add(ideaText);
        setIdeaNew(true);
      }
    }
    if (first) {
      const pending = deps.grade(card, result, Date.now() - cardStart, {
        mistakes: session.mistakes,
        hinted: fromStart.current,
        revealed: practice || session.revealed,
        helped: helpedThisCard.current,
        guided,
      });
      grading.current = pending;
      const g = await pending;
      if (g.mastered) stats.current.mastered++;
      if (g.due && g.stage && t === token.current) setReview(`${STAGE_LABEL[g.stage]} · kommt ${nextReviewText(g.due, new Date())} wieder`);
      // Nur gewertete Lösungen zählen fürs Tagesziel (siehe recordSolved); die Prüfung hält nichts auf.
      if (result !== "wrong") void celebrateDailyGoal(t);
      if (grading.current === pending) grading.current = null;
    }
    // Nach dem Lob erklärt Gambi, was hier die Falle bzw. die Idee war.
    const shortExplain = card.explainParts?.why ?? card.explain;
    if (shortExplain && t === token.current) {
      await sleep(deps.explainMs ?? 1600);
      if (t !== token.current) return;
      if (!walkOpen.current) setExplainMarks(marksFromText(shortExplain, session.fen()));
      const intro = say(card.type === "trap_punish" || card.type === "trap_avoid" ? "explain_trap" : "explain");
      setCoach({ mood: "happy", text: `${intro} ${shortExplain}` });
    }
  }

  /** Tagesziel mit dieser Karte erreicht: einmal am Tag kurz feiern (Vibration kam schon mit dem Lösen). */
  async function celebrateDailyGoal(t: number) {
    const claim = deps.claimCelebration ?? claimDailyCelebration;
    if (!(await claim().catch(() => false))) return;
    setCelebrating(true);
    if (t === token.current) setCoach(c => ({ ...c, mood: "cheer" }));
  }

  function retry() {
    if (!session || phaseRef.current !== "wrong" || !retryFrom.current) return;
    token.current++;
    setArrows([]);
    setBadge(null);
    setFen(retryFrom.current.fen);
    setLastMove(retryFrom.current.last);
    setPhase("play");
    setCoach({ mood: "neutral", text: `Versuch ${session.stepMistakes + 1} von ${ATTEMPTS} – schau genau hin.` });
  }

  /** Nach drei Fehlversuchen: richtigen Zug samt Gegenantwort zeigen, dann wieder selbst weiter. */
  async function showMove() {
    if (!session || phaseRef.current !== "wrong" || !retryFrom.current) return;
    const t = ++token.current;
    const before = retryFrom.current.fen;
    setArrows([]);
    setBadge(null);
    setFen(before);
    setLastMove(retryFrom.current.last);
    setPhase("busy");
    setCoach({ mood: "neutral", text: "So geht es weiter:" });
    await sleep(replyMs);
    if (t !== token.current) return;
    const r = session.reveal();
    const a = after(before, r.applied!);
    show(a.fen, r.applied);
    setBadge({ square: r.applied!.slice(2, 4), kind: "strong" });
    playSound(a.capture ? "capture" : "move");
    if (r.reply) {
      await sleep(replyMs * 2);
      if (t !== token.current) return;
      const b = after(a.fen, r.reply);
      show(b.fen, r.reply);
      setBadge(null);
      playSound(b.capture ? "capture" : "move");
    }
    if (r.done) { await solved(false); return; }
    setPhase("play");
    setCoach({ mood: "neutral", text: `${say("move_shown")} Wieder ${ATTEMPTS} Versuche.` });
  }

  async function showSolution() {
    if (!session || phase !== "wrong") return;
    await playSolution(session, say("solution"));
  }

  async function playSolution(s: CardSession, intro: string) {
    const t = ++token.current;
    setPhase("showing");
    setArrows([]);
    setBadge(null);
    let f = taskFen;
    show(f, undefined);
    setCoach({ mood: "neutral", text: intro });
    for (const m of s.solution()) {
      await sleep(Math.max(replyMs * 2, replyMs));
      if (t !== token.current) return;
      const a = after(f, m);
      f = a.fen;
      show(f, m);
      playSound(a.capture ? "capture" : "move");
    }
    solutionShown();
  }

  function solutionShown() {
    setPhase("shown");
    const kurz = card?.explainParts?.why ?? card?.explain;
    if (kurz && session && !walkOpen.current) {
      let f = taskFen;
      try { for (const m of session.solution()) f = after(f, m).fen; } catch { /* unvollständige Lösung: bisherige Stellung */ }
      setExplainMarks(marksFromText(kurz, f));
    }
    setCoach({ mood: "neutral", text: `${kurz ? `${kurz} ` : ""}Jetzt du – spiel es selbst nach.` });
  }

  /** Lösung nicht abwarten: gleich die Endstellung zeigen. */
  function skipSolution() {
    if (!session || phaseRef.current !== "showing") return;
    token.current++;
    let f = taskFen, last: string | undefined;
    for (const m of session.solution()) { f = after(f, m).fen; last = m; }
    show(f, last);
    solutionShown();
  }

  /** Zur nächsten Karte – genau einmal, auch bei schnellem Doppeltipp. */
  function next() {
    const p = phaseRef.current;
    if (p !== "solved" && p !== "shown") return;
    // Lösung gesehen, aber nicht nachgespielt: zählt wie nachgespielt als falsch.
    if (p === "shown") void solved(true);
    setPhase("busy");
    token.current++;
    setReview(null);
    void load();
  }

  function practice() {
    if (!session) return;
    token.current++;
    setNav(null);
    setFree(null);
    const p = session.practice();
    p.start();
    setSession(p);
    show(taskFen);
    setBadge(null);
    setPhase("practice");
    setCoach({ mood: "neutral", text: say("practice") });
  }

  if (!card || !session) return <main class="screen screen--full" />;
  // Fortschritt = Versuche, die bis „jede Karte sitzt“ noch nötig sind (done hält nur die Anzeige frisch).
  void done;
  const progress = queue.current.progress;
  // Unmerkliche Hilfe: das Feld der Figur, die ziehen soll (Regeln in core/adapt.ts)
  const expectedMove = phase === "play" ? session.expected() : null;
  const hintSquares = expectedMove
    ? adaptiveHintSquares(expectedMove, session.stepMistakes, fromStart.current, tempo)
    : [];
  if (hintSquares.length) helpedThisCard.current = true;
  const streakNow = queue.current.streakOf(card.id);
  const streakNeeded = queue.current.needed(card.id);
  const turn = fen.split(" ")[1] === "b" ? "black" : "white";
  const canMove = phase === "play" || phase === "practice";
  const timeFrac = deps.timeLimitMs && phase === "play" ? Math.min(1, (now - cardStart) / deps.timeLimitMs) : 0;
  // Zugfolge einzeilig: bei langen Partien nur das Ende (das Brett zeigt den Rest)
  // Zugliste wächst mit: Vorgeschichte, Gegnerzug und die in der Aufgabe schon gespielten Züge.
  const allMoves = card.type === "line" ? "" : formatMoves([...card.history, ...(card.setupMove ? [card.setupMove] : []), ...session.played()], card.history.length ? undefined : card.fen);
  const tokens = allMoves.split(" ").filter(Boolean);
  const history = tokens.length > 9 ? `… ${tokens.slice(-9).join(" ")}` : allMoves;
  // Nach dem Lösen (oder gezeigter Lösung) lassen sich alle Züge der Karte durchblättern.
  const reviewing = phase === "solved" || phase === "shown";
  const cardIdea = deps.idea?.(card);
  const canExplain = Boolean(deps.why || cardIdea || card.explainParts);
  const walkSteps = card.explainParts && taskFen ? buildWalk(taskFen, card.solution, card.explainParts) : [];
  const step = walk ? walk.steps[walk.i] : null;
  const line = cardLine(card);
  const cur = nav ?? line.moves.length;
  const goNav = (i: number) => { setFree(null); setExplainMarks(null); setNav(Math.max(0, Math.min(line.moves.length, i))); };
  const skins = deps.skinsWorn && Object.keys(deps.skinsWorn).length ? { side: card.side, worn: deps.skinsWorn } : undefined;
  let view = { fen, lastMove, badge, arrows };
  if (step) {
    view = { fen: step.fen, lastMove: undefined, badge: null, arrows: step.arrows.slice(0, walk!.shown) };
  } else if (reviewing && free) {
    view = { fen: free.fen, lastMove: free.last, badge: null, arrows: [] };
  } else if (reviewing && nav !== null) {
    let f = line.startFen;
    for (const m of line.moves.slice(0, nav)) f = after(f, m).fen;
    const lm = line.moves[nav - 1];
    view = { fen: f, lastMove: lm ? [lm.slice(0, 2), lm.slice(2, 4)] : undefined, badge: null, arrows: [] };
  } else if (reviewing && explainMarks) {
    view = { ...view, arrows: explainMarks.arrows };
  }
  const marksFocus = !step && reviewing && !free && nav === null && explainMarks ? explainMarks.focus : [];
  const ringPos = ring ? cell(ring.square, card.side) : null;

  return (
    <main class="screen screen--full train">
      <div class="train__top">
        <button class="icon-btn" aria-label="Training beenden" onClick={() => { token.current++; deps.onExit?.(); }}><X /></button>
        <div class="session-bar" role="progressbar" aria-valuenow={progress.done} aria-valuemax={progress.total} aria-label={`${progress.done} von ${progress.total}`}>
          <div class="session-bar__fill" style={{ transform: `scaleX(${progress.done / Math.max(1, progress.total)})` }} />
        </div>
        {streakNeeded > 1 && (
          <span class="train__streak" role="img" aria-label={`${streakNow} von ${streakNeeded} in Folge richtig`}>
            {Array.from({ length: streakNeeded }, (_, i) => <i key={i} class={i < streakNow ? "on" : ""} />)}
          </span>
        )}
        {combo >= 2 && <span class="combo combo--on" role="img" aria-label={`${combo} in Folge`}>×{combo}</span>}
        {deps.initialBalance !== undefined && <BlitzZahl n={shown} gesprochen={balance} label="Blitze Guthaben" class={`train__konto${hop > 0 ? " train__konto--neu" : ""}`} key={`k${gain?.key ?? 0}-${hop}`} />}
      </div>
      <div class="sr-only" aria-live="polite">{gain ? `${gain.n === 1 ? "1 Blitz" : `${zahl(gain.n)} Blitze`} gutgeschrieben` : ""}</div>
      {gain?.from && gain.to && (
        <BlitzFlug
          key={gain.key}
          n={gain.n}
          from={gain.from}
          to={gain.to}
          onLand={i => {
            const anzahl = Math.min(8, Math.max(3, gain.n));
            setShown(i >= anzahl - 1 ? gain.base + gain.n : gain.base + Math.round((gain.n * (i + 1)) / anzahl));
            setHop(h => h + 1);
          }}
          onDone={() => setShown(gain.base + gain.n)}
        />
      )}
      {feier && <SerieFeier key={feier.key} serie={feier.serie} originX={feier.x} originY={feier.y} />}
      <StorageNotice />
      {celebrating && <DailyCelebration onDone={() => setCelebrating(false)} />}
      {deps.timeLimitMs ? <div class="time-bar"><div style={{ transform: `scaleX(${Math.max(0, 1 - timeFrac)})` }} /></div> : null}
      <header class="train__head">
        <OpeningCharacter slug={card.entry} color={card.side} name={germanName(card.openingName)} size={40} />
        <div class="train__headtext">
        <span class="eyebrow">{TASK_LABEL[card.type]}{!card.works ? " · geht das hier?" : ""}</span>
        <h1 class="title-md">{germanName(card.variation || card.openingName)}</h1>
        </div>
      </header>
      {phase !== "solved" && phase !== "shown" && <p class="train__task" data-testid="task">{taskSentence(card)}</p>}
      <div class="train__board">
        <div class="train__brett" ref={brettRef}>
          <Board fen={view.fen} orientation={card.side} animationMs={deps.animationMs} lastMove={view.lastMove} badge={view.badge} arrows={view.arrows}
            check={new Chess(view.fen).inCheck()}
            movable={canMove ? { color: turn, dests: session.dests() } : reviewing ? freeDests(view.fen) : null}
            onMove={(f, t) => void onMove(f, t)} hint={hintSquares} skins={skins}
            focus={step && walk!.shown >= step.arrows.length ? step.focus : marksFocus} />
          <SerieRahmen serie={combo} />
          {ring && ringPos && <RichtigRing key={ring.key} col={ringPos.col} row={ringPos.row} />}
          {gain?.square && <BlitzPlus key={gain.key} n={gain.n} {...cell(gain.square, card.side)} />}
        </div>
        {rating && evaluation && evaluation !== "error" && (
          <EvalBar horizontal whiteWin={evaluation.whiteWin} text={evaluation.text} label={evaluation.label} orientation={card.side} />
        )}
      </div>
      {reviewing && (
        <div class="train__nav">
          <button class="icon-btn" aria-label="Zum Anfang" disabled={cur === 0} onClick={() => goNav(0)}><ChevronsLeft /></button>
          <button class="icon-btn" aria-label="Zug zurück" disabled={cur === 0} onClick={() => goNav(cur - 1)}><ChevronLeft /></button>
          <span class="train__navpos num" role="img" aria-label={`Zug ${cur} von ${line.moves.length}`}>{cur}/{line.moves.length}</span>
          <button class="icon-btn" aria-label="Zug vor" disabled={cur === line.moves.length} onClick={() => goNav(cur + 1)}><ChevronRight /></button>
          <button class="icon-btn" aria-label="Zum Ende" disabled={cur === line.moves.length} onClick={() => goNav(line.moves.length)}><ChevronsRight /></button>
        </div>
      )}
      {reviewing && free && (
        <button class="train__freeback" onClick={() => setFree(null)}><RotateCcw aria-hidden="true" /> Zurück zur Lösung</button>
      )}
      {history && <p class="train__moves faint" title={allMoves}>{history}</p>}
      {card.type === "my_mistake" && (
        <p class="train__mistake">
          {mistakeSummary(card)}{" "}
          {safeGameUrl(card.gameUrl) && <a href={safeGameUrl(card.gameUrl)} target="_blank" rel="noopener noreferrer">Partie ansehen</a>}
        </p>
      )}
      <div class="train__coach"><Coach mood={coach.mood} text={coach.text || " "} glossary={deps.beginner} /></div>
      {rescue && (
        <div class={`train__rescue${rescue.saved ? " train__rescue--rettung" : ""}`} role="status">
          {rescue.saved ? (
            <>
              <Shield class="train__rescue__schild" aria-hidden="true" />
              <span class="train__rescue__text">Serie gerettet!</span>
            </>
          ) : (
            <>
              <span class="train__rescue__text">×{rescue.lost} Serie gerissen!</span>
              {deps.shields && shieldCount > 0 && (
                <Button variant="secondary" size="sm" onClick={() => void useRescueShield()}>Serienschutz einsetzen ({shieldCount})</Button>
              )}
              {deps.shields && shieldCount <= 0 && canShieldVideo && (
                <Button variant="secondary" size="sm" onClick={() => setShieldVideo(true)}>Video ansehen und retten</Button>
              )}
            </>
          )}
        </div>
      )}
      <div class="train__actions">
        {phase === "replay" && <Button size="lg" block icon={<SkipForward />} onClick={skip}>Überspringen</Button>}
        {phase === "showing" && <Button size="lg" block icon={<SkipForward />} onClick={skipSolution}>Überspringen</Button>}
        {(phase === "play") && card.history.length > 0 && <Button variant="ghost" icon={<RotateCcw />} onClick={replayAgain}>Nochmal ansehen</Button>}
        {phase === "wrong" && (
          <div class="action-row">
            {session.stepMistakes < ATTEMPTS
              ? <Button variant="primary" size="lg" block icon={<RotateCcw />} onClick={retry}>{`Nochmal (${session.stepMistakes + 1}/${ATTEMPTS})`}</Button>
              : <Button variant="primary" size="lg" block icon={<Lightbulb />} onClick={() => void showMove()}>Zug zeigen</Button>}
            <Button size="lg" icon={<Eye />} onClick={() => void showSolution()} aria-label="Lösung zeigen">Lösung</Button>
          </div>
        )}
        {phase === "wrong" && session.stepMistakes >= ADAPT[tempo].revealAfter && session.stepMistakes < ATTEMPTS && (
          <Button variant="secondary" size="lg" block icon={<Lightbulb />} onClick={() => void showMove()}>Zug zeigen</Button>
        )}
        {phase === "solved" && review && <p class="faint next-review" data-testid="next-review">{review}</p>}
        {step && (
          <div class="action-row">
            {walk!.i < walk!.steps.length - 1
              ? <Button variant="primary" size="lg" block onClick={() => goWalk(walk!.i + 1)}>Nächster Schritt ({walk!.i + 2}/{walk!.steps.length})</Button>
              : <Button variant="primary" size="lg" block onClick={endWalk}>Fertig</Button>}
            {walk!.i < walk!.steps.length - 1 && <Button size="lg" onClick={endWalk}>Beenden</Button>}
          </div>
        )}
        {!step && (phase === "shown" || phase === "solved") && (
          <div class="action-row">
            {phase === "shown"
              ? <><Button variant="primary" size="lg" block onClick={practice}>Selbst nachspielen</Button><Button size="lg" onClick={next}>Weiter</Button></>
              : <Button variant="success" size="lg" block onClick={next}>Weiter</Button>}
            {canExplain && <Button size="lg" icon={<HelpCircle />} aria-label={ideaNew ? "Warum dieser Zug? Neu: Idee der Variante" : "Warum dieser Zug?"} class={ideaNew ? "btn--neu" : undefined} onClick={openWhy}>Warum?</Button>}
            {phase === "solved" && (card.type === "trap_punish" || card.type === "trap_avoid") && (
              <Button size="sm" class="train__challenge" icon={<Share2 />}
                onClick={() => void shareChallenge(card.id, challengeResult(session.mistakes, Date.now() - cardStart))}>
                Freund herausfordern
              </Button>
            )}
          </div>
        )}
      </div>
      <Sheet open={why !== null} onClose={() => setWhy(null)} title="Warum dieser Zug?">
        <div class="why stack stack--sm">
          {card.explainParts && <ExplainParts parts={card.explainParts} mixup={card.mixup}
            onWalk={walkSteps.some(s => s.arrows.length) ? () => { setWhy(null); goWalk(0, walkSteps); } : undefined} />}
          {deps.why && (
            <section class="stack stack--sm">
              <h3 class="eyebrow">In dieser Stellung</h3>
              {why === "loading" && <p class="muted">Gambi rechnet nach …</p>}
              {Array.isArray(why) && (why.length
                ? why.map(line => <p key={line}>{line}</p>)
                : <p class="muted">Hier droht nichts Besonderes – der Zug folgt dem Plan der Eröffnung.</p>)}
            </section>
          )}
          {cardIdea && (
            <section class="stack stack--sm">
              <h3 class="eyebrow">Der Plan</h3>
              {cardIdea.variation && <p>{cardIdea.variation}</p>}
              <p class={cardIdea.variation ? "muted" : ""}>{cardIdea.plan}</p>
            </section>
          )}
        </div>
      </Sheet>
      {shieldVideo && <VideoPause onDone={() => void rescueByVideo()} onClose={() => setShieldVideo(false)} />}
    </main>
  );
}

const PART_TITLE = [["why", "Warum"], ["threat", "Was droht"], ["caution", "Vorsicht"], ["gain", "Was du davon hast"]] as const;

/** Erklärung der Karte mit Überschriften; die Verwechslungsgefahr erst auf Knopfdruck. */
function ExplainParts({ parts, mixup, onWalk }: { parts: NonNullable<Card["explainParts"]>; mixup?: string | null; onWalk?: () => void }) {
  const [showMixup, setShowMixup] = useState(false);
  return (
    <section class="stack stack--sm explain-parts">
      {onWalk && <Button variant="primary" block icon={<Play />} onClick={onWalk}>Am Brett zeigen</Button>}
      {PART_TITLE.filter(([k]) => parts[k]).map(([k, title]) => (
        <div key={k}><h3 class="eyebrow">{title}</h3><p>{parts[k]}</p></div>
      ))}
      {mixup && (showMixup
        ? <div><h3 class="eyebrow">Nicht verwechseln</h3><p>{mixup}</p></div>
        : <Button variant="ghost" onClick={() => setShowMixup(true)}>Nicht verwechseln</Button>)}
    </section>
  );
}

const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
