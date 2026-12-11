import { Chess } from "chess.js";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Pause, Play, TriangleAlert, Undo2 } from "lucide-preact";
import type { ComponentType } from "preact";
import { useEffect, useMemo, useState } from "preact/hooks";
import type { Evaluation } from "../../core/evaluate";
import { applyUci } from "../../core/ids";
import { sanOf, toGermanSan } from "../../core/notation";
import type { Side } from "../../core/types";
import { noteKey, noteSentence, type MoveNote, type Notes, type Variation } from "../../data/notes";
import { Board as RealBoard, type BoardProps } from "./Board";
import { Button } from "./Button";
import { germanVariant } from "../../core/names";
import { EvalBar } from "./EvalBar";
import { squaresIn } from "../../core/squares";
import { SquareText } from "./SquareText";

const STEP_MS = 3000;
const START = new Chess().fen();

/** „Italian Game: Giuoco Piano“ → „Giuoco Piano“; die Grundvariante heißt „Hauptlinie“. */
export function shortName(variation: string, opening: string): string {
  const base = opening.split(":")[0];
  const s = variation.replace(`${opening}: `, "").replace(`${base}: `, "");
  return s === opening || s === base ? "Hauptlinie" : germanVariant(s);
}

interface Props {
  notes: Notes;
  color: Side;
  name: string;
  evaluate?(fen: string): Promise<Evaluation>;
  Board?: ComponentType<BoardProps>;
  stepMs?: number;
}

/** „Varianten ansehen“: Liste der Varianten; eine Variante Zug für Zug mit Erklärung, Warnungen und Bewertung. */
export function VariationExplorer(props: Props) {
  const [chosen, setChosen] = useState<Variation | null>(null);
  if (!chosen) {
    return (
      <div class="viewer__list">
        {props.notes.variations.map(v => (
          <button class="viewer__item" onClick={() => setChosen(v)}>{shortName(v.name, props.name)}</button>
        ))}
      </div>
    );
  }
  return <VariationViewer {...props} variation={chosen} onBack={() => setChosen(null)} />;
}

function VariationViewer({ notes, color, name, evaluate, Board = RealBoard, stepMs = STEP_MS, variation, onBack }:
  Props & { variation: Variation; onBack: () => void }) {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null | "error">(null);
  const total = variation.moves.length;
  // Stellungen vor jedem Zug (fens[i] = vor Zug i, fens[total] = Endstellung)
  const fens = useMemo(() => {
    const g = new Chess(START);
    const out = [g.fen()];
    for (const m of variation.moves) { applyUci(g, m); out.push(g.fen()); }
    return out;
  }, [variation]);
  const noteAt = (i: number): MoveNote | undefined => {
    if (i < 0 || i >= total) return undefined;
    const n = notes.notes[noteKey(fens[i], variation.moves[i])];
    return n ?? { san: toGermanSan(sanOf(fens[i], variation.moves[i])) };
  };
  const go = (i: number) => setStep(Math.max(0, Math.min(total, i)));
  useEffect(() => {
    if (!auto) return;
    if (step >= total) { setAuto(false); return; }
    const t = setTimeout(() => go(step + 1), step === 0 ? 300 : stepMs);
    return () => clearTimeout(t);
  }, [auto, step]);
  const fen = fens[step];
  useEffect(() => {
    if (!evaluate) return;
    let live = true;
    evaluate(fen).then(e => { if (live) setEvaluation(e); }, () => { if (live) setEvaluation("error"); });
    return () => { live = false; };
  }, [fen]);

  const i = step - 1;                                   // zuletzt gezeigter Zug
  const cur = noteAt(i);
  const mine = i >= 0 && (fens[i].split(" ")[1] === "w") === (color === "white");
  const last = variation.moves[i];
  // Nur Felder aus der Erklärung selbst – nicht aus den Zugnamen davor („Auf 1…e5 antwortest du …“).
  const focus = cur?.why ? squaresIn(cur.why) : [];
  const sentence = cur ? noteSentence(cur, noteAt(i - 1), mine) : "";
  const whyAt = cur?.why ? sentence.lastIndexOf(cur.why) : -1;
  return (
    <section class="viewer stack stack--sm" aria-label={`Variante ${shortName(variation.name, name)}`}>
      <div class="row row--between">
        <button class="viewer__back" aria-label="Alle Varianten" onClick={onBack}><Undo2 aria-hidden="true" /> Alle Varianten</button>
        <strong class="viewer__title">{shortName(variation.name, name)}</strong>
      </div>
      <div class="board-row">
        {evaluate && evaluation !== "error" && (
          <EvalBar whiteWin={evaluation?.whiteWin ?? 0.5} text={evaluation?.text ?? ""} label={evaluation?.label} orientation={color} />
        )}
        <div class="grow">
          <Board fen={fen} orientation={color} lastMove={last ? [last.slice(0, 2), last.slice(2, 4)] : undefined} movable={null} viewOnly focus={focus} />
        </div>
      </div>
      <div class="guide__bubble viewer__text" aria-live="polite">
        {cur ? (
          <p>{whyAt < 0 ? sentence : <>{sentence.slice(0, whyAt)}<SquareText text={cur.why!} />{sentence.slice(whyAt + cur.why!.length)}</>}</p>
        ) : <p>Tippe auf ▶, um die Variante Zug für Zug zu sehen.</p>}
        {cur && mine && cur.warn?.length ? (
          <div class="viewer__warn">
            <strong><TriangleAlert aria-hidden="true" /> Vorsicht</strong>
            <ul>{cur.warn.map(w => <li>{w}</li>)}</ul>
          </div>
        ) : null}
      </div>
      <div class="guide__nav">
        <button class="icon-btn" aria-label="Zum Anfang" disabled={step === 0} onClick={() => { setAuto(false); go(0); }}><ChevronsLeft /></button>
        <button class="icon-btn" aria-label="Voriger Zug" disabled={step === 0} onClick={() => { setAuto(false); go(step - 1); }}><ChevronLeft /></button>
        <span class="guide__pos num">{step}/{total}</span>
        <button class="icon-btn" aria-label="Nächster Zug" disabled={step === total} onClick={() => { setAuto(false); go(step + 1); }}><ChevronRight /></button>
        <button class="icon-btn" aria-label="Zum Ende" disabled={step === total} onClick={() => { setAuto(false); go(total); }}><ChevronsRight /></button>
        <Button size="sm" icon={auto ? <Pause /> : <Play />} onClick={() => {
          if (auto) { setAuto(false); return; }
          if (step >= total) go(0);
          setAuto(true);
        }}>{auto ? "Pause" : "Abspielen"}</Button>
      </div>
    </section>
  );
}
