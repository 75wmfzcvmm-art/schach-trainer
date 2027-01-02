import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, HelpCircle, ListOrdered, RotateCcw } from "lucide-preact";
import { Chess } from "chess.js";
import type { ComponentType } from "preact";
import { useEffect, useState } from "preact/hooks";
import type { Evaluation } from "../../../core/evaluate";
import type { WatchLines } from "../../../core/topLines";
import type { Idea } from "../../../core/ideas";
import { germanName } from "../../../core/names";
import { toGermanSan } from "../../../core/notation";
import { cardLine } from "../../../core/session";
import type { Card } from "../../../core/types";
import type { BoardProps } from "../../components/Board";
import { Button } from "../../components/Button";
import { Coach } from "../../components/Coach";
import { ChangeInfo, EngineLines } from "../../components/EngineLines";
import { EvalBar } from "../../components/EvalBar";
import { OpeningCharacter } from "../../components/OpeningCharacter";
import { buildWalk, stepView } from "../../explainWalk";
import { after, backFree, freeDests, marksFromText, playFree, type FreePlay } from "./helpers";
import { nextLabel } from "./TrainActions";
import { useAlts } from "./useAlts";
import { changeOf, useTopLines } from "./useTopLines";
import { useWalk } from "./useWalk";
import { WhySheet } from "./WhySheet";

/** Die vorige Karte noch einmal ansehen: durchblättern, weiterziehen, Erklärung lesen. Ändert nichts an Wertung oder Runde. */
export function LastCard({ card, Board, beginner, idea, explain, evaluate, lines, animationMs, walkStepMs, skins, onClose }: {
  card: Card;
  Board: ComponentType<BoardProps>;
  beginner?: boolean;
  idea?: Idea;
  /** Engine-Sätze zum Lösungszug (fehlt: nur die Texte der Karte). */
  explain?: (fen: string, uci: string) => Promise<string[]>;
  evaluate?: (fen: string) => Promise<Evaluation>;
  lines?: WatchLines;
  animationMs?: number;
  walkStepMs?: number;
  skins?: BoardProps["skins"];
  onClose: () => void;
}) {
  const line = cardLine(card);
  const end = line.moves.length;
  const fenAt = (n: number) => line.moves.slice(0, n).reduce((f, m) => after(f, m).fen, line.startFen);
  const taskFen = fenAt(end - card.solution.length);
  const short = card.explainParts?.why ?? card.explain;
  const text = card.tip || short || (!card.works && card.pattern ? `Hier funktioniert ${toGermanSan(card.pattern)} nicht.` : "Blättere die Züge in Ruhe durch.");
  const [at, setAt] = useState(end);
  const [free, setFree] = useState<FreePlay | null>(null);
  const [linesMode, setLinesMode] = useState<"auto" | "on" | "off">("auto");
  const [why, setWhy] = useState<string[] | "loading" | "open" | null>(null);
  const [coach, setCoach] = useState(text);
  const { walk, endWalk, goWalk } = useWalk(walkStepMs, undefined, c => setCoach(c.text));
  const altSteps = useAlts(card);
  const walkSteps = [...(card.explainParts ? buildWalk(taskFen, card.solution, card.explainParts, card.side) : []), ...altSteps];
  const step = walk ? walk.steps[walk.i] : null;
  const shownStep = step && stepView(step, walk!.shown);
  const closeWalk = () => { endWalk(); setCoach(text); };
  useEffect(() => () => endWalk(), []);

  const marks = !step && !free && at === end && short ? marksFromText(short, fenAt(end), taskFen) : null;
  const move = at > 0 ? line.moves[at - 1] : undefined;
  const fen = shownStep?.fen ?? free?.fen ?? fenAt(at);
  const last: [string, string] | undefined = shownStep ? (shownStep.last ? [shownStep.last.slice(0, 2), shownStep.last.slice(2, 4)] : undefined) : free ? free.last : move ? [move.slice(0, 2), move.slice(2, 4)] : undefined;

  const linesOn = Boolean(lines) && !walk && (linesMode === "on" || (linesMode === "auto" && free !== null));
  const { top, of: linesOf } = useTopLines(lines, linesOn ? fen : null);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  useEffect(() => {
    if (!evaluate || linesOn) return;
    let live = true;
    evaluate(fen).then(e => { if (live) setEvaluation(e); }, () => { if (live) setEvaluation(null); });
    return () => { live = false; };
  }, [fen, linesOn]);
  useEffect(() => { if (linesOn && top?.fen === fen && top.lines[0]) setEvaluation(top.lines[0]); }, [top, linesOn]);

  const go = (n: number) => { if (step) closeWalk(); setFree(null); setAt(Math.max(0, Math.min(end, n))); };
  function onMove(from: string, to: string) {
    const moved = playFree(fen, from, to, free);
    if (!moved) return;
    if (step) closeWalk();
    setFree(moved.free);
  }
  function openWhy() {
    if (!explain) { setWhy("open"); return; }
    setWhy("loading");
    const done = (lines: string[]) => setWhy(w => (w === null ? null : lines));
    explain(taskFen, card.solution[0]).then(done, () => done([]));
  }

  /** Wie im Training: erst am Brett erklären, das Blatt am Ende hinter „Alles lesen“. */
  const startWhy = () => {
    if (!walkSteps.some(s => s.arrows.length)) { openWhy(); return; }
    setFree(null); setAt(end); goWalk(0, walkSteps);
  };

  return (
    <main class="screen screen--full train">
      <header class="train__head">
        <OpeningCharacter slug={card.entry} color={card.side} name={germanName(card.openingName)} size={40} />
        <div class="train__headtext">
          <h1 class="title-md">{germanName(card.variation || card.openingName)}</h1>
          <p class="train__task">Letzte Karte</p>
        </div>
      </header>
      <div class="train__board">
        <div class="train__brett">
          <Board fen={fen} orientation={card.side} animationMs={animationMs} lastMove={last} badge={null}
            arrows={shownStep ? shownStep.arrows : marks?.arrows ?? []} focus={shownStep ? shownStep.focus : marks?.focus ?? []}
            check={new Chess(fen).inCheck()} movable={freeDests(fen)} onMove={onMove} skins={skins} />
        </div>
        {evaluation && <EvalBar horizontal whiteWin={evaluation.whiteWin} text={evaluation.text} label={evaluation.label} orientation={card.side} />}
      </div>
      {!step && <div class="train__nav">
        <button class="icon-btn" aria-label="Zum Anfang" disabled={at === 0} onClick={() => go(0)}><ChevronsLeft /></button>
        <button class="icon-btn" aria-label="Zug zurück" disabled={at === 0 && !free} onClick={() => { if (free) setFree(backFree(free)); else go(at - 1); }}><ChevronLeft /></button>
        {free
          ? <ChangeInfo change={changeOf(free, top, linesOf)!} />
          : <>
              <span class="train__navpos num" role="img" aria-label={`Zug ${at} von ${end}`}>{at}/{end}</span>
              <button class="icon-btn" aria-label="Zug vor" disabled={at === end} onClick={() => go(at + 1)}><ChevronRight /></button>
            </>}
        {free
          ? <button class="icon-btn" aria-label="Zurück zur Lösung" onClick={() => setFree(null)}><RotateCcw /></button>
          : <button class="icon-btn" aria-label="Zum Ende" disabled={at === end} onClick={() => go(end)}><ChevronsRight /></button>}
        {lines && <button class="icon-btn train__linienknopf" aria-label="Die besten Züge" aria-pressed={linesOn} onClick={() => setLinesMode(linesOn ? "off" : "on")}><ListOrdered /></button>}
      </div>}
      {linesOn
        ? <EngineLines top={top} fen={fen} />
        : <div class="train__coach"><Coach mood="neutral" text={coach} glossary={beginner} /></div>}
      <div class="train__actions">
        {step && (
          <div class="action-row">
            {walk!.i < walk!.steps.length - 1
              ? <Button size="lg" block onClick={() => goWalk(walk!.i + 1)}>{nextLabel(walk!)} ({walk!.i + 2}/{walk!.steps.length})</Button>
              : <><Button size="lg" block onClick={closeWalk}>Fertig</Button><Button size="lg" variant="ghost" onClick={() => { closeWalk(); openWhy(); }}>Alles lesen</Button></>}
          </div>
        )}
        <div class="action-row">
          <Button variant="primary" size="lg" block onClick={onClose}>Zurück zur Aufgabe</Button>
          {!step && (explain || idea || card.explainParts) && <Button size="lg" icon={<HelpCircle />} aria-label="Warum dieser Zug?" onClick={startWhy}>Warum?</Button>}
        </div>
      </div>
      <WhySheet open={why !== null} onClose={() => setWhy(null)} card={card} why={why} cardIdea={idea}
        walkSteps={walkSteps} onWalk={(i, steps) => { setFree(null); setAt(end); goWalk(i, steps); }} />
    </main>
  );
}
