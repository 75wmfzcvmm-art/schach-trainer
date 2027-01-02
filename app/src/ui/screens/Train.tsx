/** Training einer Sitzung (Design §9.2, Spielgefühl §9.9). */
import { safeGameUrl } from "../../core/links";
import { Chess } from "chess.js";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ListOrdered, RotateCcw } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { playSound } from "../../core/audio";
import { claimDailyCelebration } from "../../core/celebration";
import { haptic, syncVibrationSetting } from "../../core/haptics";
import { ATTEMPTS, REPLAY_MS, REPLY_DELAY_MS } from "../../core/config";
import { formatMoves, sanOf, toGermanSan } from "../../core/notation";
import { mistakeSummary } from "../../core/mistakes";
import { SessionQueue } from "../../core/scheduler";
import { hintFromStart, showFirst, hintSquares as adaptiveHintSquares } from "../../core/adapt";
import { CardSession, cardLine, type PlayResult } from "../../core/session";
import { motifIntro } from "../../core/motifTheme";
import { hush, say, sayThen, speak, setVoiceAccent, type PhraseCategory } from "../../core/voice";
import { accentOf } from "../../core/accent";
import type { Result } from "../../core/state";
import type { Card } from "../../core/types";
import { buildWalk, lastTick, stepView, type Line, type WalkStep } from "../explainWalk";
import type { BadgeKind } from "../components/Badge";
import { Board as RealBoard, type BoardProps } from "../components/Board";
import { Coach, pickPhrase, type Mood } from "../components/Coach";
import { DailyCelebration } from "../components/DailyCelebration";
import { StorageNotice } from "../components/StorageNotice";
import { ChangeInfo, EngineLines } from "../components/EngineLines";
import { EvalBar } from "../components/EvalBar";
import type { Evaluation } from "../../core/evaluate";
import { noteSentence } from "../../data/notes";
import { LEARNED_IN_ROW, MILESTONE_LABEL, nextReviewText, STAGE_LABEL, type Milestone } from "../../core/stage";
import { VideoPause } from "../components/VideoPause";
import { BlitzPlus, SerieRahmen, zahl } from "../components/Blitz";
import { BlitzFlug } from "../components/BlitzFlug";
import { RichtigRing } from "../components/Effekte";
import { FEIER_PAUSE_MS, SERIE_SCHLAG_MS, SerieFeier } from "../components/SerieFeier";
import { FALLE_MS, FalleMoment } from "../components/FalleMoment";
import { StufenStempel } from "../components/StufenStempel";
import { cell } from "../components/boardModel";
import { after, backFree, freeDests, marksFromText, playFree, replaySteps, sleep, type FreePlay } from "./train/helpers";
import { LastCard } from "./train/LastCard";
import { TrainActions } from "./train/TrainActions";
import { TrainHeader } from "./train/TrainHeader";
import { TrainTop } from "./train/TrainTop";
import { RescueBanner } from "./train/RescueBanner";
import { WhySheet } from "./train/WhySheet";
import { useAlts } from "./train/useAlts";
import { useMittelspiel } from "./train/useMittelspiel";
import { FALLE_GLEIT_MS, istFalleMoment, trapSquare } from "./train/falle";
import { changeOf, useTopLines } from "./train/useTopLines";
import { useWalk } from "./train/useWalk";
import { useBlitzFlug } from "./train/useBlitzFlug";
import { useRescue } from "./train/useRescue";
import { useWackeln } from "./train/useWackeln";
import type { Graded, Phase, TrainDeps } from "./train/types";

export { NO_HELP, challengeResult, shareChallenge } from "./train/types";
export type { TrainSummary, Attempt, TrainDeps } from "./train/types";
export { replayStepMs, replaySteps } from "./train/helpers";

/** Serie und Sterne zugleich: Die Sterne beginnen kurz nach dem Aufschlag der Serienzahl, in der unteren Bretthälfte. */
const DOPPEL_MS = SERIE_SCHLAG_MS + 180;

export function Train({ cards, deps }: { cards: Card[]; deps: TrainDeps }) {
  const Board = deps.Board ?? RealBoard;
  const queue = useRef(new SessionQueue(cards, { ...deps.plan, comfort: deps.comfort, intro: c => showFirst(c, deps.isNew?.(c.id) ?? false) }));
  const graded = useRef(new Map<string, Result>());
  const stats = useRef({ correct: 0, mastered: 0, started: Date.now() });
  const token = useRef(0);
  const grading = useRef<Promise<Graded> | null>(null);
  const finished = useRef(false);
  const [card, setCard] = useState<Card | null>(null);
  /** Vorige Karte der Runde, zum Nachsehen; `lookingBack`: seit wann sie offen ist. */
  const [lastCard, setLastCard] = useState<Card | null>(null);
  const [lookingBack, setLookingBack] = useState<number | null>(null);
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
  const ownTo = useRef<string | undefined>(undefined);
  const [badge, setBadge] = useState<{ square: string; kind: BadgeKind } | null>(null);
  const [arrows, setArrows] = useState<BoardProps["arrows"]>([]);
  const [ideaNew, setIdeaNew] = useState(false);
  /** Das Blatt wurde mit neuer Idee geöffnet: Ihre Zeile steht offen. */
  const [ideaOpen, setIdeaOpen] = useState(false);
  const [coach, setCoach] = useState<{ mood: Mood; text: string }>({ mood: "neutral", text: "" });
  const [review, setReview] = useState<string | null>(null);
  const [combo, setCombo] = useState(deps.initialCombo ?? 0);
  const brettRef = useRef<HTMLDivElement>(null);
  const serieVorher = useRef(combo);
  const feierKey = useRef(0);
  /** So lange warten alle Feiern dieser Karte: FALLE_MS, wenn gerade eine Falle zuschnappt. */
  const falleMs = useRef(0);
  const [feier, setFeier] = useState<{ serie: number; key: number; delay: number } | null>(null);
  const ringKey = useRef(0);
  const [ring, setRing] = useState<{ square: string; key: number } | null>(null);
  /** Falle schnappt zu: Fangfeld; gleitMs nur für den lösenden Zug. */
  const [falle, setFalle] = useState<{ square: string; key: number } | null>(null);
  /** Karte zweimal hintereinander richtig oder eine Stufe höher: kurzer Stempel über dem Brett. */
  const [stufe, setStufe] = useState<{ art: Milestone; key: number; delay: number; doppelt: boolean } | null>(null);
  const [gleitMs, setGleitMs] = useState<number | undefined>(undefined);
  const [done, setDone] = useState(0);
  const [cardStart, setCardStart] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  const [celebrating, setCelebrating] = useState(false);
  const replayMs = deps.replayMs ?? REPLAY_MS;
  const replyMs = deps.replyMs ?? REPLY_DELAY_MS;

  // Durchblättern nach dem Lösen: null = aktuelle Stellung, sonst Anzahl gezeigter Züge.
  const [nav, setNav] = useState<number | null>(null);
  // Freie Analyse nach dem Lösen: eigene Stellung, zählt nicht für die Wertung.
  const [free, setFree] = useState<FreePlay | null>(null);
  /** Beste Linien: erscheinen von selbst beim freien Ziehen, sonst über den Knopf in der Leiste. */
  const [linesMode, setLinesMode] = useState<"auto" | "on" | "off">("auto");
  // Stellung vor dem letzten Fehlversuch, für „Nochmal versuchen“.
  const retryFrom = useRef<{ fen: string; last?: [string, string] } | null>(null);
  // Letzter Gegnerzug (Stellung davor + Zug) – für „Auf 1…e5 antwortest du mit 2.Sf3 …“.
  const opponentMove = useRef<{ fen: string; uci: string } | null>(null);
  // Letzte Ergebnisse (fehlerfrei ja/nein) – wer gerade Mühe hat, bekommt unmerkliche Hilfe.
  const recent = useRef<boolean[]>([]);
  // Je Karte beim Laden festgelegt, damit Anzeige und Wertung dasselbe meinen.
  const fromStart = useRef(false);
  const helpedThisCard = useRef(false);
  /** Neue Linie: Gambi spielt sie vor, du spielst sie nach. Dieser Durchgang wird nicht gewertet. */
  const teach = useRef(false);
  /** „Tipp“ beim aktuellen Zug: 1 = Figur, 2 = auch das Zielfeld. */
  const [tips, setTips] = useState(0);
  const tipped = useRef(false);
  const tempo = deps.tempo ?? "medium";
  const isStruggling = () => recent.current.filter(c => !c).length >= 2;
  const show = (f: string, mv?: string) => { setFen(f); setLastMove(mv ? [mv.slice(0, 2), mv.slice(2, 4)] : undefined); };

  const { walk, explainMarks, setExplainMarks, walkOpen, endWalk, goWalk, skipWay, resetWalk } = useWalk(deps.walkStepMs, deps.replayMs, setCoach);
  /** Stellung, die gerade auf dem Brett steht (für das freie Weiterziehen). */
  const boardFen = useRef("");
  const planSteps = useMittelspiel(card);
  const altSteps = useAlts(card);
  const blitz = useBlitzFlug(deps.initialBalance, deps.credit, token);
  const { gain, balance, shown, hop, setShown, setHop } = blitz;
  const { rescue, shieldCount, canShieldVideo, shieldVideo, setShieldVideo, clearRescue, breakSeries, useRescueShield, rescueByVideo } =
    useRescue(deps, setCombo, token, serieVorher);
  const wackelnLassen = useWackeln(brettRef);

  async function runReplay(s: CardSession, t: number) {
    const r = s.start();
    setTaskFen(r.taskFen);
    setPhase("replay");
    setBadge(null); setArrows([]);
    // Nur neue Linien mit bekanntem Anfang haben ein Vorspiel
    const vorspiel = s.card.type === "line" && s.card.history.length ? "Den Anfang kennst du schon." : "So entsteht die Stellung …";
    if (r.replay.length > 2) void speak(vorspiel);
    setCoach({ mood: "neutral", text: r.replay.length > 2 ? vorspiel : teach.current ? "Schau genau hin:" : pickPhrase("neutral") });
    let f = r.startFen;
    show(f);
    const steps = replaySteps(r.replay.length, replayMs, deps.replayTotalMs ?? REPLAY_MS);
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
    if (teach.current) {
      void speak("Schau genau hin:");
      setCoach({ mood: "neutral", text: "Schau genau hin:" });
      for (const m of s.solution()) {
        await sleep(replayMs);
        if (t !== token.current) return;
        const a = after(f, m);
        f = a.fen;
        show(f, m);
        playSound(a.capture ? "capture" : "move");
      }
      await sleep(replayMs * 2);
      if (t !== token.current) return;
    }
    startPlay(s, r.taskFen, r.replay.at(-1));
  }

  function startPlay(s: CardSession, task: string, last?: string) {
    show(task, last);
    opponentMove.current = s.card.setupMove ? { fen: s.card.fen, uci: s.card.setupMove } : null;
    setPhase("play");
    setCardStart(Date.now());
    if (teach.current) {
      void speak("Jetzt du: Spiel es selbst nach.");
      setCoach({ mood: "neutral", text: "Jetzt du: Spiel es selbst nach." });
      return;
    }
    // Gambi kündigt an, worum es geht – ohne die Lösung zu verraten. Die Idee der Variante kommt nach dem Lösen.
    // Bei Motiven (Taktik mitten in der Partie) zählt das Thema, nicht der Eröffnungsplan.
    const intro = s.card.type === "motif" ? motifIntro(s.card.themes) : null;
    if (intro) {
      setCoach({ mood: "neutral", text: intro });
      return;
    }
    setCoach({ mood: "neutral", text: say(`start_${s.card.type}` as PhraseCategory) || pickPhrase("neutral") });
  }

  async function load() {
    clearRescue();
    setShieldVideo(false);
    setFree(null);
    setLinesMode("auto");
    resetWalk();
    setIdeaNew(false);
    setWhy(null);
    setFalle(null);
    setGleitMs(undefined);
    const full = queue.current.next(deps.exists);
    if (!full) {
      const t = token.current;
      if (grading.current) await grading.current.catch(() => undefined);
      if (t !== token.current || finished.current) return;
      finished.current = true;
      deps.onFinish({ total: graded.current.size, correct: stats.current.correct, ms: Date.now() - stats.current.started, newlyMastered: stats.current.mastered });
      return;
    }
    const c = deps.knownStart?.(full) ?? full;
    setVoiceAccent(accentOf(c.entry));
    const s = new CardSession(c);
    setNav(null);
    setCard(c);
    const firstPass = !graded.current.has(c.id);
    teach.current = firstPass && queue.current.needsIntro(c);
    tipped.current = false;
    setTips(0);
    setHints(c);
    setSession(s);
    const t = ++token.current;
    void runReplay(s, t);
  }

  function setHints(c: Card) {
    fromStart.current = !teach.current && hintFromStart({ card: c, tempo, struggling: isStruggling() });
    helpedThisCard.current = fromStart.current;
  }

  useEffect(() => { void load(); return () => { token.current++; setVoiceAccent(null); hush(); }; }, []);
  useEffect(() => { void syncVibrationSetting().catch(() => undefined); }, []);

  // Serien-Feier bei 5, 10, 15 … – einmal je neuer Serie.
  useEffect(() => {
    const alt = serieVorher.current;
    serieVorher.current = combo;
    if (combo <= alt || combo < 5 || combo % 5 !== 0) return;
    setFeier({ serie: combo, key: ++feierKey.current, delay: falleMs.current });
  }, [combo]);
  useEffect(() => {
    if (!ring) return;
    const id = setTimeout(() => setRing(r => (r && r.key === ring.key ? null : r)), 520);
    return () => clearTimeout(id);
  }, [ring?.key]);
  useEffect(() => {
    if (!deps.timeLimitMs || phase !== "play") return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [phase, deps.timeLimitMs]);

  // Bewertungsbalken: gezeigte Stellung (beim Durchblättern die angesehene) bewerten; alte Ergebnisse verwerfen.
  const [evaluation, setEvaluation] = useState<Evaluation | null | "error">(null);
  const shownFen = (() => {
    // Beim Plan gilt der Balken der Plan-Stellung, sobald sie auf dem Brett steht.
    // Bei den Erklärschritten gilt die Stellung, wenn alle Züge des Schritts gespielt sind.
    if (walk && !walk.way && (walk.steps[walk.i].plan || walk.steps[walk.i].play)) return stepView(walk.steps[walk.i], lastTick(walk.steps[walk.i])).fen;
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
  // Beste Linien und Balken zeigen dieselbe Rechnung: Sind die Linien an, kommt der Balken aus der besten Linie.
  const linesOn = Boolean(deps.lines) && rating && !walk && (linesMode === "on" || (linesMode === "auto" && free !== null));
  const { top, of: linesOf } = useTopLines(deps.lines, linesOn ? shownFen : null);
  const barOf = useRef(new Map<string, string>());
  useEffect(() => {
    if (!deps.evaluate || !rating) { setEvaluation(null); return; }
    if (linesOn) return;
    let live = true;
    deps.evaluate(shownFen).then(e => { if (live) { barOf.current.set(shownFen, e.text); setEvaluation(e); } }, () => { if (live) setEvaluation("error"); });
    return () => { live = false; };
  }, [shownFen, rating, linesOn]);
  useEffect(() => { if (linesOn && top?.fen === shownFen && top.lines[0]) setEvaluation(top.lines[0]); }, [top, linesOn]);

  /** „Warum dieser Zug?“: Engine-Erklärung zum ersten eigenen Zug, dazu Plan und Idee. */
  function openWhy() {
    if (!card) return;
    setIdeaOpen(ideaNew);
    setIdeaNew(false);
    if (!deps.why) { setWhy("open"); return; }
    setWhy("loading");
    const t = token.current;
    const task = card.setupMove ? after(card.fen, card.setupMove).fen : card.fen;
    const done = (lines: string[]) => { if (t === token.current) setWhy(w => (w === null ? null : lines)); };
    deps.why(task, card.solution[0]).then(done, () => done([]));
  }

  function skip() {
    if (!session || !card || phase !== "replay") return;
    token.current++;
    // „Kenn ich schon“: gleich abfragen und werten
    if (teach.current) { teach.current = false; queue.current.skipIntro(card); setHints(card); }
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
    if (res.kind === "wrong") { await onWrongMove(before, from, to, uci); return; }
    await onCorrectMove(before, expected, res);
  }

  async function onWrongMove(before: string, from: string, to: string, uci: string) {
    if (!session) return;
    setBadge({ square: to, kind: "wrong" });
    playSound("wrong");
    haptic("error");
    wackelnLassen();
    if (session.isPractice) {
      // Nochmal falsch: Lösung erneut vorspielen, dann wieder selbst nachspielen.
      const t = token.current;
      void speak("Nicht ganz. Ich zeig’s dir nochmal.");
      setCoach({ mood: "warn", text: "Nicht ganz. Ich zeig’s dir nochmal." });
      setPhase("busy");
      await sleep(700);
      if (t !== token.current) return;
      void speak("Schau genau hin:");
      await playSolution(session, "Schau genau hin:");
      return;
    }
    // Die Zugabe am Schluss zählt nicht, also kostet sie auch keine Serie.
    if (!queue.current.isEncore && !teach.current) breakSeries(combo);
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
      // Nur die Drohung: „Der Gegner hat eine Antwort. Der Gegner droht …“ sagte dasselbe zweimal.
      setCoach({ mood: "warn", text: threat.text });
    } catch { /* ohne Engine: nur die Lösung zeigen */ }
  }

  async function onCorrectMove(before: string, expected: string, res: PlayResult) {
    if (!session || !card) return;
    const shownMove = res.applied ?? expected;
    ownTo.current = shownMove.slice(2, 4);
    if (res.done && istFalleMoment(card.type, session.isPractice, session.revealed)) {
      setFalle({ square: trapSquare(taskFen, session.solution()), key: ++ringKey.current });
      setGleitMs(FALLE_GLEIT_MS);
    }
    const intended = after(before, shownMove);
    show(intended.fen, shownMove);
    setBadge({ square: shownMove.slice(2, 4), kind: res.kind === "playable" ? "playable" : "correct" });
    if (res.done) setRing({ square: shownMove.slice(2, 4), key: ++ringKey.current });
    // Der lösende Zug klingt und vibriert einmal als Erfolg (in solved), nicht zusätzlich als Zug.
    if (!res.done) playSound(intended.capture ? "capture" : "move");
    if (!res.done) haptic("move");
    if (res.kind === "playable") setCoach({ mood: "neutral", text: `${say("alternative")} (${sanOf(before, expected)})` });
    // Zwischenzug richtig: kurz loben, damit man weiß, dass es weitergeht (Linien erklären stattdessen den Zug).
    else if (res.kind === "correct" && !res.done && card.type !== "line") setCoach({ mood: "happy", text: say("correct") });
    // Linien: Gambi erklärt den eigenen Zug als Antwort auf den Gegnerzug.
    if (res.kind === "correct" && card.type === "line" && deps.note) {
      const own = deps.note(before, shownMove);
      const prev = opponentMove.current ? deps.note(opponentMove.current.fen, opponentMove.current.uci) : undefined;
      if (own) setCoach({ mood: "happy", text: noteSentence(own, prev, true) });
    }
    const wasPractice = session.isPractice;
    setTips(0);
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
    const moved = playFree(boardFen.current, from, to, free);
    if (!moved) return;
    playSound(moved.capture ? "capture" : "move");
    // Mitten in der Erklärung: Ab hier zieht der Spieler selbst.
    if (walkOpen.current) endWalk();
    setFree(moved.free);
  }

  async function solved(practice: boolean) {
    if (!card || !session) return;
    if (teach.current) { introduced(); return; }
    const t = token.current;
    const guided = card.id === deps.plan?.openingId || card === deps.plan?.closing || queue.current.isComfort;
    setPhase("solved");
    const first = !graded.current.has(card.id);
    // Im 2. oder 3. Versuch gelöst: „schwer“ (kommt früher wieder), aber nicht sofort nochmal in dieser Sitzung.
    // Zug gezeigt: nicht gelöst (kommt am Ende nochmal). Nur Fehlversuche: „schwer“.
    const result: Result = practice || session.revealed ? "wrong" : session.mistakes > 0 || tipped.current ? "playable" : session.result();
    if (first) {
      graded.current.set(card.id, result);
      if (result !== "wrong") stats.current.correct++;
    }
    // Wie Karteikarten: nach einem Fehler erst fertig, wenn sie mehrmals hintereinander sitzt (REPEATS_AFTER_MISTAKE).
    // Vor jedem Warten verbuchen: „Weiter“ ist schon klickbar, und die nächste Karte muss den Stand kennen.
    const clean = !practice && !session.revealed && session.mistakes === 0;
    const nochmalRichtig = !first && clean && !tipped.current && !queue.current.isEncore && queue.current.streakOf(card.id) === LEARNED_IN_ROW - 1;
    queue.current.record(card, clean);
    recent.current = [...recent.current, clean].slice(-3);
    setDone(d => d + 1);
    // Nur neue Lösungen zählen: eine Karte, die nach einem Fehler wiederkommt, verlängert die Serie nicht.
    falleMs.current = istFalleMoment(card.type, practice, session.revealed) ? FALLE_MS : 0;
    if (first && result === "correct" && !practice) {
      setCombo(c => c + 1);
      deps.onCombo?.(combo + 1);
    }
    // Blitze nur dort, wo die Serie zählt: erste Wertung, nicht geübt, nicht die Zugabe am Schluss.
    if (first && result !== "wrong" && !practice && !queue.current.isEncore && deps.credit) {
      const serie = result === "correct" ? combo + 1 : session.mistakes > 0 ? 0 : combo;
      blitz.credit(serie, ownTo.current, card.side);
    }
    // Mit gezeigter Lösung oder nachgespielt zählt die Karte als falsch – dann kein Erfolgston.
    if (!practice && !session.revealed) { playSound(istFalleMoment(card.type, practice, session.revealed) ? "trap" : "correct"); haptic("success"); }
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
    // Die Sterne warten auf die Falle; mit der Serien-Feier teilen sie sich das Brett.
    const serienFeier = first && result === "correct" && (combo + 1) % 5 === 0;
    const stempel = (art: Milestone) => setStufe({ art, key: ++ringKey.current, doppelt: serienFeier,
      delay: serienFeier ? falleMs.current + DOPPEL_MS : falleMs.current || FEIER_PAUSE_MS });
    if (nochmalRichtig) stempel("learned");
    if (first) {
      const pending = deps.grade(card, result, Date.now() - cardStart, {
        mistakes: session.mistakes,
        hinted: fromStart.current || tipped.current,
        revealed: practice || session.revealed,
        helped: helpedThisCard.current,
        guided,
      });
      grading.current = pending;
      const g = await pending;
      if (g.mastered) stats.current.mastered++;
      if (g.due && g.stage && t === token.current) setReview(`${g.milestone ? MILESTONE_LABEL[g.milestone] : STAGE_LABEL[g.stage]}, kommt ${nextReviewText(g.due, new Date())} wieder`);
      if (g.milestone && t === token.current) stempel(g.milestone);
      // Nur gewertete Lösungen zählen fürs Tagesziel (siehe recordSolved); die Prüfung hält nichts auf.
      if (result !== "wrong") void celebrateDailyGoal(t);
      if (grading.current === pending) grading.current = null;
    }
    // Nach dem Lob erklärt Gambi, was hier die Falle bzw. die Idee war.
    // Gambi sagt den Merksatz; Pfeile und Ringe kommen aus dem kurzen Teil, der den Zug nennt.
    const shortExplain = card.explainParts?.why ?? card.explain;
    const spoken = card.tip || shortExplain;
    if (spoken && t === token.current) {
      await sleep(deps.explainMs ?? 1600);
      if (t !== token.current) return;
      if (!walkOpen.current && shortExplain) setExplainMarks(marksFromText(shortExplain, session.fen(), taskFen));
      const intro = sayThen(card.type === "trap_punish" || card.type === "trap_avoid" ? "explain_trap" : "explain", [spoken]);
      setCoach({ mood: "happy", text: `${intro} ${spoken}` });
    }
  }

  /** Neue Linie nachgespielt: keine Wertung, sie kommt gleich ohne Hilfe wieder. */
  function introduced() {
    if (!card) return;
    setPhase("solved");
    queue.current.recordIntro(card);
    setDone(d => d + 1);
    playSound("correct");
    haptic("success");
    setCoach({ mood: "happy", text: `${say("correct")} Gleich frage ich dich das ohne Hilfe.` });
  }

  function tip() {
    if (phaseRef.current !== "play") return;
    tipped.current = true;
    setTips(n => Math.min(2, n + 1));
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
    const versuch = `Versuch ${session.stepMistakes + 1} von ${ATTEMPTS}. Schau genau hin.`;
    void speak(versuch);
    setCoach({ mood: "neutral", text: versuch });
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
    void speak("So geht es weiter:");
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
    setCoach({ mood: "neutral", text: `${sayThen("move_shown", [`Wieder ${ATTEMPTS} Versuche.`])} Wieder ${ATTEMPTS} Versuche.` });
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
      setExplainMarks(marksFromText(kurz, f, taskFen));
    }
    void speak(kurz, "Jetzt du: Spiel es selbst nach.");
    setCoach({ mood: "neutral", text: `${kurz ? `${kurz} ` : ""}Jetzt du: Spiel es selbst nach.` });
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
    setStufe(null);
    setFeier(null);
    setLastCard(card);
    void load();
  }

  /** Vorige Karte ansehen. Die laufende Aufgabe wartet solange. */
  function openLast() {
    if (phaseRef.current !== "replay" && phaseRef.current !== "play") return;
    if (phaseRef.current === "replay") token.current++;
    hush();
    blitz.settle();
    setFeier(null);
    setLookingBack(Date.now());
  }

  /** Zurück zur Aufgabe: Vorspiel beginnt neu, sonst geht es dort weiter, wo man war. Die Zeit dazwischen zählt nicht. */
  function closeLast() {
    if (lookingBack === null) return;
    const t = Date.now();
    setCardStart(s => s + t - lookingBack);
    setNow(t);
    setLookingBack(null);
    if (session && phaseRef.current === "replay") void runReplay(session, ++token.current);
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
  // Kommt dieselbe Karte gleich nochmal, verriete der Blick zurück die Lösung.
  const canLookBack = lastCard !== null && lastCard.id !== card.id;
  if (lookingBack !== null && lastCard) {
    return <LastCard card={lastCard} Board={Board} beginner={deps.beginner} idea={deps.idea?.(lastCard)} explain={deps.why} evaluate={deps.evaluate} lines={deps.lines}
      animationMs={deps.animationMs} walkStepMs={deps.walkStepMs} onClose={closeLast}
      skins={deps.skinsWorn && Object.keys(deps.skinsWorn).length ? { side: lastCard.side, worn: deps.skinsWorn } : undefined} />;
  }
  // Fortschritt = Versuche, die bis „jede Karte sitzt“ noch nötig sind (done hält nur die Anzeige frisch).
  void done;
  const progress = queue.current.progress;
  // Unmerkliche Hilfe: das Feld der Figur, die ziehen soll (Regeln in core/adapt.ts)
  const expectedMove = phase === "play" ? session.expected() : null;
  const hintSquares = expectedMove
    ? adaptiveHintSquares(expectedMove, session.stepMistakes, fromStart.current || (teach.current && session.stepMistakes > 0), tempo)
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
  // Nach dem Lösen (oder gezeigter Lösung) lassen sich alle Züge der Karte durchblättern.
  const reviewing = phase === "solved" || phase === "shown";
  const cardIdea = deps.idea?.(card);
  const canExplain = Boolean(deps.why || cardIdea || card.explainParts);
  const walkSteps = card.explainParts && taskFen ? buildWalk(taskFen, card.solution, card.explainParts, card.side) : [];
  const canWalk = walkSteps.some(s => s.arrows.length);
  /** Erst die Erklärung, dann der zweit- und drittbeste Zug. */
  const whySteps = [...walkSteps, ...altSteps];
  /** „Warum?“: gleich am Brett erklären; das Blatt nur ohne Pfeile. Eine neue Variantenidee steht am Ende hinter „Alles lesen“. */
  const startWhy = () => { if (canWalk) goWalk(0, whySteps); else openWhy(); };
  const step = walk ? walk.steps[walk.i] : null;
  const line = cardLine(card);
  const cur = nav ?? line.moves.length;
  const goNav = (i: number) => { if (walkOpen.current) endWalk(); setFree(null); setExplainMarks(null); setNav(Math.max(0, Math.min(line.moves.length, i))); };
  /** Zugfolge, die gerade auf dem Brett steht: Plan, Erklärschritt, angesehener Zug oder das Ende der Karte. */
  const boardLine = (): Line => {
    if (step?.line) return { start: new Chess().fen(), moves: [...step.line, ...(step.play ?? []).slice(0, Math.max(0, walk!.shown - 1))] };
    const done = session.played().length === card.solution.length;
    const moves = done ? [...line.moves.slice(0, line.moves.length - card.solution.length), ...session.played()] : line.moves;
    if (!step) return { start: line.startFen, moves: nav === null || free ? moves : moves.slice(0, nav) };
    let f = line.startFen, n = 0;
    while (n < moves.length && f !== step.fen) f = after(f, moves[n++]).fen;
    return { start: line.startFen, moves: [...moves.slice(0, n), ...(f === step.fen ? (step.play ?? []).slice(0, Math.max(0, walk!.shown - 1)) : [])] };
  };
  const go = (i: number, steps?: WalkStep[]) => goWalk(i, steps, boardLine());
  /** Weg zum Plan: gezeigtes Bild (null, solange noch die alte Stellung steht). */
  const frame = walk?.way ? walk.way.frames[walk.way.at] ?? null : null;
  // Beim Plan zeigt die Zugliste die Züge, die auf dem Brett stehen (Linien haben keine Zugliste).
  const planMoves = walk?.way ? frame?.moves : step?.line && [...step.line, ...(step.play ?? []).slice(0, Math.max(0, walk!.shown - 1))];
  const listed = allMoves && planMoves ? formatMoves(planMoves, new Chess().fen()) : allMoves;
  const tokens = listed.split(" ").filter(Boolean);
  const history = tokens.length > 9 ? `… ${tokens.slice(-9).join(" ")}` : listed;
  const skins = deps.skinsWorn && Object.keys(deps.skinsWorn).length ? { side: card.side, worn: deps.skinsWorn } : undefined;
  let view = { fen, lastMove, badge, arrows };
  if (walk?.way) {
    const f = frame ?? { fen: walk.way.start, last: walk.way.last };
    view = { fen: f.fen, lastMove: f.last ? [f.last.slice(0, 2), f.last.slice(2, 4)] : undefined, badge: null, arrows: [] };
  } else if (step) {
    const v = stepView(step, walk!.shown);
    view = { fen: v.fen, lastMove: v.last ? [v.last.slice(0, 2), v.last.slice(2, 4)] : undefined, badge: null, arrows: v.arrows };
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
  boardFen.current = view.fen;
  // „Tipp“ ist gewollte Hilfe, also deutlich als Ring
  const tipFocus = expectedMove && tips ? [expectedMove.slice(0, 2), ...(tips > 1 ? [expectedMove.slice(2, 4)] : [])] : [];
  const marksFocus = tipFocus.length ? tipFocus : !step && reviewing && !free && nav === null && explainMarks ? explainMarks.focus : [];
  const ringPos = ring ? cell(ring.square, card.side) : null;

  return (
    <main class={`screen screen--full train${step ? " train--erklaert" : ""}`}>
      <TrainTop
        onExit={() => { token.current++; deps.onExit?.(); }}
        progress={progress}
        streakNow={streakNow}
        streakNeeded={streakNeeded}
        combo={combo}
        showBalance={deps.initialBalance !== undefined}
        shown={shown}
        balance={balance}
        hop={hop}
        gainKey={gain?.key ?? 0}
      />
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
      <StorageNotice />
      {celebrating && <DailyCelebration onDone={() => setCelebrating(false)} />}
      {deps.timeLimitMs ? <div class="time-bar"><div style={{ transform: `scaleX(${Math.max(0, 1 - timeFrac)})` }} /></div> : null}
      <TrainHeader card={card} showTask={phase !== "solved" && phase !== "shown"} />
      <div class="train__board">
        <div class="train__brett" ref={brettRef}>
          <Board fen={view.fen} orientation={card.side} animationMs={gleitMs ?? deps.animationMs} lastMove={view.lastMove} badge={view.badge} arrows={view.arrows}
            check={new Chess(view.fen).inCheck()}
            movable={canMove ? { color: turn, dests: session.dests() } : reviewing && !walk?.way ? freeDests(view.fen) : null}
            onMove={(f, t) => void onMove(f, t)} hint={hintSquares} skins={skins}
            focus={step && !walk!.way ? stepView(step, walk!.shown).focus : marksFocus} />
          <SerieRahmen serie={combo} pulsMs={falleMs.current + SERIE_SCHLAG_MS} />
          {ring && ringPos && <RichtigRing key={ring.key} col={ringPos.col} row={ringPos.row} />}
          {falle && <FalleMoment key={falle.key} {...cell(falle.square, card.side)} onDone={() => setFalle(null)} />}
          {feier && <SerieFeier key={feier.key} serie={feier.serie} delay={feier.delay} oben={stufe?.doppelt} onDone={() => setFeier(null)} />}
          {stufe && <StufenStempel key={stufe.key} art={stufe.art} delay={stufe.delay} unten={stufe.doppelt} onDone={() => setStufe(null)} />}
          {gain?.square && <BlitzPlus key={gain.key} n={gain.n} {...cell(gain.square, card.side)} />}
        </div>
        {rating && evaluation && evaluation !== "error" && (
          <EvalBar horizontal whiteWin={evaluation.whiteWin} text={evaluation.text} label={evaluation.label} orientation={card.side} />
        )}
      </div>
      {/* Während der Erklärung gehört der Platz Gambis Text. */}
      {reviewing && !step && (
        <div class="train__nav">
          <button class="icon-btn" aria-label="Zum Anfang" disabled={cur === 0} onClick={() => goNav(0)}><ChevronsLeft /></button>
          <button class="icon-btn" aria-label="Zug zurück" disabled={cur === 0 && !free} onClick={() => { const back = free && backFree(free); if (free) setFree(back); else goNav(cur - 1); }}><ChevronLeft /></button>
          {free
            ? <ChangeInfo change={changeOf(free, top, linesOf, barOf.current.get(free.steps.at(-1)!.fen))!} />
            : <>
                <span class="train__navpos num" role="img" aria-label={`Zug ${cur} von ${line.moves.length}`}>{cur}/{line.moves.length}</span>
                <button class="icon-btn" aria-label="Zug vor" disabled={cur === line.moves.length} onClick={() => goNav(cur + 1)}><ChevronRight /></button>
              </>}
          {free
            ? <button class="icon-btn" aria-label="Zurück zur Lösung" onClick={() => setFree(null)}><RotateCcw /></button>
            : <button class="icon-btn" aria-label="Zum Ende" disabled={cur === line.moves.length} onClick={() => goNav(line.moves.length)}><ChevronsRight /></button>}
          {deps.lines && <button class="icon-btn train__linienknopf" aria-label="Die besten Züge" aria-pressed={linesOn} onClick={() => setLinesMode(linesOn ? "off" : "on")}><ListOrdered /></button>}
        </div>
      )}
      {linesOn && <EngineLines top={top} fen={shownFen} />}
      {history && !linesOn && (!step || step.plan) && <p class="train__moves faint" title={listed}>{history}</p>}
      {card.type === "my_mistake" && (
        <p class="train__mistake">
          {mistakeSummary(card)}{" "}
          {safeGameUrl(card.gameUrl) && <a href={safeGameUrl(card.gameUrl)} target="_blank" rel="noopener noreferrer">Partie ansehen</a>}
        </p>
      )}
      {!linesOn && <div class="train__coach"><Coach mood={coach.mood} text={coach.text || " "} glossary={deps.beginner} /></div>}
      {rescue && (
        <RescueBanner
          rescue={rescue}
          hasShields={Boolean(deps.shields)}
          shieldCount={shieldCount}
          canShieldVideo={canShieldVideo}
          onUseShield={useRescueShield}
          onVideo={() => setShieldVideo(true)}
        />
      )}
      <TrainActions
        phase={phase}
        card={card}
        session={session}
        tempo={tempo}
        review={linesOn ? null : review}
        walk={walk}
        step={step}
        canExplain={canExplain}
        ideaNew={ideaNew}
        cardStart={cardStart}
        teaching={teach.current}
        tips={tips}
        onTip={tip}
        onSkip={skip}
        onLast={canLookBack ? openLast : undefined}
        onSkipSolution={skipSolution}
        onReplayAgain={replayAgain}
        onRetry={retry}
        onShowMove={showMove}
        onShowSolution={showSolution}
        onGoWalk={i => go(i)}
        onSkipWay={skipWay}
        onEndWalk={endWalk}
        onPractice={practice}
        onNext={next}
        onOpenWhy={startWhy}
        hasPlans={planSteps.length > 0}
        onPlans={() => go(0, planSteps)}
        onReadAll={() => { endWalk(); openWhy(); }}
      />
      <WhySheet
        open={why !== null}
        onClose={() => setWhy(null)}
        card={card}
        why={why}
        cardIdea={cardIdea}
        ideaOpen={ideaOpen}
        walkSteps={whySteps}
        onWalk={go}
        planSteps={planSteps}
      />
      {shieldVideo && <VideoPause onDone={() => void rescueByVideo()} onClose={() => setShieldVideo(false)} />}
    </main>
  );
}
