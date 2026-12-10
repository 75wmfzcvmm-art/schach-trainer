/** Training einer Sitzung (Design §9.2, Spielgefühl §9.9). */
import { Chess } from "chess.js";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Eye, Lightbulb, RotateCcw, SkipForward, X } from "lucide-preact";
import type { ComponentType } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { playSound } from "../../core/audio";
import { claimDailyCelebration } from "../../core/celebration";
import { haptic, syncVibrationSetting } from "../../core/haptics";
import { ATTEMPTS, REPLAY_MS, REPLAY_TOTAL_MS, REPLY_DELAY_MS } from "../../core/config";
import { applyUci } from "../../core/ids";
import { TASK_LABEL } from "../../core/labels";
import { formatMoves, sanOf, toGermanSan } from "../../core/notation";
import { mistakeSummary } from "../../core/mistakes";
import { SessionQueue } from "../../core/scheduler";
import { CardSession, cardLine } from "../../core/session";
import { OpeningCharacter } from "../components/OpeningCharacter";
import { say, setVoiceAccent, type PhraseCategory } from "../../core/voice";
import { accentOf } from "../../core/accent";
import type { Result } from "../../core/state";
import type { Card } from "../../core/types";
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
import { xpForCard } from "../../core/xp";
import { skinMarks } from "../../core/skinMarks";
import type { PieceSlot } from "../../core/skins";
import { nextReviewText, STAGE_LABEL, type Stage } from "../../core/stage";

export interface TrainSummary { total: number; correct: number; ms: number; newlyMastered: number; xp?: number }

export interface TrainDeps {
  grade(card: Card, result: Result, elapsedMs: number): Promise<{ mastered: boolean; due?: Date; stage?: Stage }>;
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
  timeLimitMs?: number;
  /** Bewertung der gezeigten Stellung für den Balken neben dem Brett (fehlt: kein Balken). */
  evaluate?(fen: string): Promise<Evaluation>;
  /** Aktuelle Folge richtig gelöster Karten (für die Rangliste). */
  onCombo?(combo: number): void;
  /** Verdiente XP für eine gewertete Karte (nur die erste Wertung je Sitzung). */
  onXp?(xp: number): void;
  /** Angezogene Skins je eigener Figur (Skin-ID); die Figur wird verkleidet gezeichnet. */
  skins?: Partial<Record<PieceSlot, string>>;
  /** Karten in Folge richtig aus früheren Sitzungen – die Kombo zählt dort weiter. */
  initialCombo?: number;
  /** Erklärung eines Zugs aus der Erklärungsdatei der Eröffnung (Linien-Karten). */
  note?(fen: string, uci: string): MoveNote | undefined;
  /** true genau einmal am Tag, wenn mit dieser Karte das Tagesziel erreicht ist (Standard: Merker in Meta). */
  claimCelebration?(): Promise<boolean>;
  Board?: ComponentType<BoardProps>;
}

type Phase = "replay" | "play" | "busy" | "wrong" | "showing" | "shown" | "practice" | "solved";

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Kurze Wege in lesbarem Tempo, lange schneller – zusammen etwa 6 s. */
export const replayStepMs = (n: number, base = REPLAY_MS, total = REPLAY_TOTAL_MS) => Math.min(base, total / Math.max(1, n));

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
  const capture = !!g.get(uci.slice(2, 4) as never);
  applyUci(g, uci);
  return { fen: g.fen(), capture };
}

export function Train({ cards, deps }: { cards: Card[]; deps: TrainDeps }) {
  const Board = deps.Board ?? RealBoard;
  const queue = useRef(new SessionQueue(cards));
  const graded = useRef(new Map<string, Result>());
  const stats = useRef({ correct: 0, mastered: 0, xp: 0, started: Date.now() });
  const token = useRef(0);
  const [card, setCard] = useState<Card | null>(null);
  const [session, setSession] = useState<CardSession | null>(null);
  const [phase, setPhaseState] = useState<Phase>("replay");
  // Sofort gültige Phase: verhindert, dass ein schneller zweiter Zug während der Gegenantwort durchrutscht.
  const phaseRef = useRef<Phase>("replay");
  const setPhase = (p: Phase) => { phaseRef.current = p; setPhaseState(p); };
  const [fen, setFen] = useState(new Chess().fen());
  const [taskFen, setTaskFen] = useState("");
  const [lastMove, setLastMove] = useState<[string, string] | undefined>();
  const [badge, setBadge] = useState<{ square: string; kind: BadgeKind } | null>(null);
  const [arrows, setArrows] = useState<BoardProps["arrows"]>([]);
  const [coach, setCoach] = useState<{ mood: Mood; text: string }>({ mood: "neutral", text: "" });
  const [review, setReview] = useState<string | null>(null);
  const [combo, setCombo] = useState(deps.initialCombo ?? 0);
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
  const show = (f: string, mv?: string) => { setFen(f); setLastMove(mv ? [mv.slice(0, 2), mv.slice(2, 4)] : undefined); };

  async function runReplay(s: CardSession, t: number) {
    const r = s.start();
    setTaskFen(r.taskFen);
    setPhase("replay");
    setBadge(null); setArrows([]);
    setCoach({ mood: "neutral", text: r.replay.length > 2 ? "So entsteht die Stellung …" : pickPhrase("neutral") });
    let f = r.startFen;
    show(f);
    const step = replayStepMs(r.replay.length, replayMs, deps.replayTotalMs ?? REPLAY_TOTAL_MS);
    for (const m of r.replay) {
      await sleep(step);
      if (t !== token.current) return;
      const a = after(f, m);
      f = a.fen;
      show(f, m);
      playSound(a.capture ? "capture" : "move");
    }
    await sleep(step);
    if (t !== token.current) return;
    startPlay(s, r.taskFen, r.replay.at(-1));
  }

  function startPlay(s: CardSession, task: string, last?: string) {
    show(task, last);
    opponentMove.current = s.card.setupMove ? { fen: s.card.fen, uci: s.card.setupMove } : null;
    setPhase("play");
    setCardStart(Date.now());
    // Gambi kündigt an, worum es geht – ohne die Lösung zu verraten.
    setCoach({ mood: "neutral", text: say(`start_${s.card.type}` as PhraseCategory) || pickPhrase("neutral") });
  }

  function load() {
    setFree(null);
    const c = queue.current.next(deps.exists);
    if (!c) {
      deps.onFinish({ total: graded.current.size, correct: stats.current.correct, ms: Date.now() - stats.current.started, newlyMastered: stats.current.mastered, xp: stats.current.xp });
      return;
    }
    setVoiceAccent(accentOf(c.entry));
    const s = new CardSession(c);
    setNav(null);
    setCard(c);
    setSession(s);
    const t = ++token.current;
    void runReplay(s, t);
  }

  useEffect(() => { load(); return () => { token.current++; setVoiceAccent(null); }; }, []);
  useEffect(() => { void syncVibrationSetting().catch(() => undefined); }, []);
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
      setCombo(0);
      deps.onCombo?.(0);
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
    const intended = after(before, shown);
    show(intended.fen, shown);
    setBadge({ square: shown.slice(2, 4), kind: res.kind === "playable" ? "playable" : "correct" });
    playSound(intended.capture ? "capture" : "move");
    // Der lösende Zug vibriert einmal als Erfolg (in solved), nicht zusätzlich als Zug.
    if (!res.done) haptic("move");
    if (res.kind === "playable") setCoach({ mood: "neutral", text: `${say("alternative")} (${sanOf(before, expected)})` });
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
    setPhase("solved");
    const first = !graded.current.has(card.id);
    // Im 2. oder 3. Versuch gelöst: „schwer“ (kommt früher wieder), aber nicht sofort nochmal in dieser Sitzung.
    // Zug gezeigt: nicht gelöst (kommt am Ende nochmal). Nur Fehlversuche: „schwer“.
    const result: Result = practice || session.revealed ? "wrong" : session.mistakes > 0 ? "playable" : session.result();
    if (first) {
      graded.current.set(card.id, result);
      if (result !== "wrong") stats.current.correct++;
      const g = await deps.grade(card, result, Date.now() - cardStart);
      if (g.mastered) stats.current.mastered++;
      const xp = xpForCard(result, { helped: practice || session.revealed || session.mistakes > 0, newlyMastered: g.mastered });
      if (xp > 0) { stats.current.xp += xp; deps.onXp?.(xp); }
      if (g.due && g.stage) setReview(`${STAGE_LABEL[g.stage]} · kommt ${nextReviewText(g.due, new Date())} wieder`);
      // Nur gewertete Lösungen zählen fürs Tagesziel (siehe recordSolved); die Prüfung hält nichts auf.
      if (result !== "wrong") void celebrateDailyGoal(token.current);
    }
    // Wie Karteikarten: erst nach 3× hintereinander fehlerfrei ist die Karte für heute fertig.
    const clean = !practice && !session.revealed && session.mistakes === 0;
    queue.current.record(card, clean);
    recent.current = [...recent.current, clean].slice(-3);
    setDone(d => d + 1);
    // Nur neue Lösungen zählen: eine Karte, die nach einem Fehler wiederkommt, verlängert die Serie nicht.
    if (first && result === "correct" && !practice) {
      setCombo(c => c + 1);
      deps.onCombo?.(combo + 1);
    }
    playSound("correct");
    haptic("success");
    // Kein automatischer Wechsel mehr: „Weiter“ führt zur nächsten Karte, vorher kann man die Züge durchblättern.
    if (!card.works && card.pattern) {
      setCoach({ mood: "happy", text: `Richtig! Hier funktioniert ${toGermanSan(card.pattern)} nicht.` });
    } else {
      const streak = first && result === "correct" && !practice ? combo + 1 : 0;
      if (practice || session.revealed) setCoach({ mood: "happy", text: say("solved_after_help") });
      else if (streak >= 3) setCoach({ mood: "cheer", text: say("combo") });
      else setCoach({ mood: result === "correct" ? "cheer" : "happy", text: say("correct") });
    }
    // Nach dem Lob erklärt Gambi, was hier die Falle bzw. die Idee war.
    if (card.explain) {
      const t = token.current;
      await sleep(deps.explainMs ?? 1600);
      const intro = say(card.type === "trap_punish" || card.type === "trap_avoid" ? "explain_trap" : "explain");
      if (t === token.current) setCoach({ mood: "happy", text: `${intro} ${card.explain}` });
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
    setBadge({ square: r.applied!.slice(2, 4), kind: "best" });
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
    setPhase("shown");
    setCoach({ mood: "neutral", text: `${card?.explain ? `${card.explain} ` : ""}Jetzt du – spiel es selbst nach.` });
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
  // Unmerkliche Hilfe: das Feld der Figur, die ziehen soll – nach einem Fehlversuch oder bei Mühe (2 von 3 zuletzt nicht fehlerfrei)
  const struggling = recent.current.filter(c => !c).length >= 2;
  const expectedMove = phase === "play" ? session.expected() : null;
  const hintSquares = expectedMove && (session.stepMistakes > 0 || struggling) ? [expectedMove.slice(0, 2)] : [];
  const streakNow = queue.current.streakOf(card.id);
  const streakNeeded = queue.current.needed(card.id);
  const turn = fen.split(" ")[1] === "b" ? "black" : "white";
  const canMove = phase === "play" || phase === "practice";
  const timeFrac = deps.timeLimitMs && phase === "play" ? Math.min(1, (now - cardStart) / deps.timeLimitMs) : 0;
  // Zugfolge einzeilig: bei langen Partien nur das Ende (das Brett zeigt den Rest)
  const allMoves = card.type === "line" ? "" : formatMoves([...card.history, ...(card.setupMove ? [card.setupMove] : [])], card.history.length ? undefined : card.fen);
  const tokens = allMoves.split(" ").filter(Boolean);
  const history = tokens.length > 9 ? `… ${tokens.slice(-9).join(" ")}` : allMoves;
  // Nach dem Lösen (oder gezeigter Lösung) lassen sich alle Züge der Karte durchblättern.
  const reviewing = phase === "solved" || phase === "shown";
  const line = cardLine(card);
  const cur = nav ?? line.moves.length;
  const goNav = (i: number) => { setFree(null); setNav(Math.max(0, Math.min(line.moves.length, i))); };
  let view = { fen, lastMove, badge, arrows };
  if (reviewing && free) {
    view = { fen: free.fen, lastMove: free.last, badge: null, arrows: [] };
  } else if (reviewing && nav !== null) {
    let f = line.startFen;
    for (const m of line.moves.slice(0, nav)) f = after(f, m).fen;
    const lm = line.moves[nav - 1];
    view = { fen: f, lastMove: lm ? [lm.slice(0, 2), lm.slice(2, 4)] : undefined, badge: null, arrows: [] };
  }

  const marks = deps.skins ? skinMarks(line, view.fen, card.side, deps.skins) : [];
  return (
    <main class="screen screen--full train">
      <div class="train__top">
        <button class="icon-btn" aria-label="Training beenden" onClick={() => { token.current++; deps.onExit?.(); }}><X /></button>
        <div class="session-bar" role="progressbar" aria-valuenow={progress.done} aria-valuemax={progress.total} aria-label={`${progress.done} von ${progress.total}`}>
          <div class="session-bar__fill" style={{ transform: `scaleX(${progress.done / Math.max(1, progress.total)})` }} />
        </div>
        {streakNeeded > 1 && (
          <span class="train__streak" aria-label={`${streakNow} von ${streakNeeded} in Folge richtig`}>
            {Array.from({ length: streakNeeded }, (_, i) => <i key={i} class={i < streakNow ? "on" : ""} />)}
          </span>
        )}
        {combo >= 2 && <span class="combo combo--on" aria-label={`${combo} in Folge`}>×{combo}</span>}
      </div>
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
      <div class="train__board">
        <div>
          <Board fen={view.fen} orientation={card.side} marks={marks} animationMs={deps.animationMs} lastMove={view.lastMove} badge={view.badge} arrows={view.arrows}
            check={new Chess(view.fen).inCheck()}
            movable={canMove ? { color: turn, dests: session.dests() } : reviewing ? freeDests(view.fen) : null}
            onMove={(f, t) => void onMove(f, t)} hint={hintSquares} />
        </div>
        {rating && evaluation && evaluation !== "error" && (
          <EvalBar horizontal whiteWin={evaluation.whiteWin} text={evaluation.text} orientation={card.side} />
        )}
      </div>
      {reviewing && (
        <div class="train__nav">
          <button class="icon-btn" aria-label="Zum Anfang" disabled={cur === 0} onClick={() => goNav(0)}><ChevronsLeft /></button>
          <button class="icon-btn" aria-label="Zug zurück" disabled={cur === 0} onClick={() => goNav(cur - 1)}><ChevronLeft /></button>
          <span class="train__navpos num" aria-label={`Zug ${cur} von ${line.moves.length}`}>{cur}/{line.moves.length}</span>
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
          {card.gameUrl && <a href={card.gameUrl} target="_blank" rel="noopener noreferrer">Partie ansehen</a>}
        </p>
      )}
      <div class="train__coach"><Coach mood={coach.mood} text={coach.text || " "} /></div>
      <div class="train__actions">
        {phase === "replay" && <Button size="lg" block icon={<SkipForward />} onClick={skip}>Überspringen</Button>}
        {(phase === "play") && card.history.length > 0 && <Button variant="ghost" icon={<RotateCcw />} onClick={replayAgain}>Nochmal ansehen</Button>}
        {phase === "wrong" && (
          <div class="action-row">
            {session.stepMistakes < ATTEMPTS
              ? <Button variant="primary" size="lg" block icon={<RotateCcw />} onClick={retry}>{`Nochmal (${session.stepMistakes + 1}/${ATTEMPTS})`}</Button>
              : <Button variant="primary" size="lg" block icon={<Lightbulb />} onClick={() => void showMove()}>Zug zeigen</Button>}
            <Button size="lg" icon={<Eye />} onClick={() => void showSolution()} aria-label="Lösung zeigen">Lösung</Button>
          </div>
        )}
        {phase === "shown" && <Button variant="primary" size="lg" block onClick={practice}>Selbst nachspielen</Button>}
        {phase === "solved" && review && <p class="faint next-review" data-testid="next-review">{review}</p>}
        {phase === "solved" && <Button variant="success" size="lg" block onClick={() => { token.current++; setReview(null); load(); }}>Weiter</Button>}
      </div>
    </main>
  );
}
