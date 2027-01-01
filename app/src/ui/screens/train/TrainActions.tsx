import { Compass, Eye, HelpCircle, History, Lightbulb, RotateCcw, Share2, SkipForward } from "lucide-preact";
import { ADAPT, type Tempo } from "../../../core/adapt";
import { ATTEMPTS } from "../../../core/config";
import type { CardSession } from "../../../core/session";
import type { Card } from "../../../core/types";
import type { WalkStep } from "../../explainWalk";
import type { Walk } from "./useWalk";
import { Button } from "../../components/Button";
import { extras } from "../../features";
import { challengeResult, shareChallenge, type Phase } from "./types";

/** Beschriftung von „weiter“ in der Erklärung: sagt, was als Nächstes kommt. */
export function nextLabel({ steps, i }: Pick<Walk, "steps" | "i">): string {
  if (steps[i].plan) return "Nächster Plan";
  if (steps[i + 1]?.alt) return steps[i].alt ? "Noch ein Zug" : "Auch gut";
  return steps[i + 1]?.title === "Und sonst?" ? "Und sonst?" : "Nächster Schritt";
}

/** Aktionsleiste unter dem Brett: Überspringen, Nochmal, Zug zeigen, Weiter und Warum?. */
export function TrainActions({ phase, card, session, tempo, review, walk, step, canExplain, ideaNew, cardStart, teaching = false, tips = 0, onTip, onLast, onSkip, onSkipSolution, onReplayAgain, onRetry, onShowMove, onShowSolution, onGoWalk, onSkipWay, onEndWalk, onPractice, onNext, onOpenWhy, hasPlans = false, onPlans, onReadAll }: {
  phase: Phase;
  card: Card;
  session: CardSession;
  tempo: Tempo;
  review: string | null;
  walk: Walk | null;
  step: WalkStep | null;
  canExplain: boolean;
  ideaNew: boolean;
  cardStart: number;
  /** Neue Linie: wird gerade vorgespielt oder nachgespielt. */
  teaching?: boolean;
  /** Schon gezeigte Tipps beim aktuellen Zug (0–2). */
  tips?: number;
  onTip?: () => void;
  /** Vorige Karte ansehen (fehlt: es gibt keine). */
  onLast?: () => void;
  onSkip: () => void;
  onSkipSolution: () => void;
  onReplayAgain: () => void;
  onRetry: () => void;
  onShowMove: () => void | Promise<void>;
  onShowSolution: () => void | Promise<void>;
  onGoWalk: (i: number) => void;
  /** Den Weg zur Plan-Stellung überspringen. */
  onSkipWay: () => void;
  onEndWalk: () => void;
  onPractice: () => void;
  onNext: () => void;
  onOpenWhy: () => void;
  /** Es gibt Mittelspiel-Pläne zur Variante der Karte. */
  hasPlans?: boolean;
  onPlans?: () => void;
  /** Das ganze Blatt „Warum dieser Zug?“ öffnen. */
  onReadAll?: () => void;
}) {
  return (
    <div class="train__actions">
      {phase === "replay" && (
        <div class={onLast ? "action-row" : undefined}>
          <Button size="lg" block icon={<SkipForward />} onClick={onSkip}>{teaching ? "Kenn ich schon" : "Überspringen"}</Button>
          {onLast && <Button variant="ghost" size="lg" icon={<History />} onClick={onLast}>Letzte Karte</Button>}
        </div>
      )}
      {phase === "showing" && <Button size="lg" block icon={<SkipForward />} onClick={onSkipSolution}>Überspringen</Button>}
      {phase === "play" && (
        <div class={`action-row action-row--leise${onLast ? " action-row--drei" : ""}`}>
          {(card.history.length > 0 || teaching) && <Button variant="ghost" icon={<RotateCcw />} onClick={onReplayAgain} aria-label="Nochmal ansehen">Nochmal</Button>}
          {onTip && <Button variant="ghost" icon={<Lightbulb />} disabled={tips >= 2} onClick={onTip}>{tips ? "Noch ein Tipp" : "Tipp"}</Button>}
          {onLast && <Button variant="ghost" icon={<History />} onClick={onLast}>Letzte Karte</Button>}
        </div>
      )}
      {phase === "wrong" && (
        <div class="action-row">
          {session.stepMistakes < ATTEMPTS
            ? <Button variant="primary" size="lg" block icon={<RotateCcw />} onClick={onRetry}>{`Nochmal (${session.stepMistakes + 1}/${ATTEMPTS})`}</Button>
            : <Button variant="primary" size="lg" block icon={<Lightbulb />} onClick={() => void onShowMove()}>Zug zeigen</Button>}
          <Button size="lg" icon={<Eye />} onClick={() => void onShowSolution()} aria-label="Lösung zeigen">Lösung</Button>
        </div>
      )}
      {phase === "wrong" && session.stepMistakes >= ADAPT[tempo].revealAfter && session.stepMistakes < ATTEMPTS && (
        <Button variant="secondary" size="lg" block icon={<Lightbulb />} onClick={() => void onShowMove()}>Zug zeigen</Button>
      )}
      {phase === "solved" && review && !step && <p class="faint next-review" data-testid="next-review">{review}</p>}
      {step && walk!.way && (
        <div class="action-row">
          <Button variant="primary" size="lg" block icon={<SkipForward />} onClick={onSkipWay}>Überspringen</Button>
          <Button size="lg" onClick={onEndWalk}>Beenden</Button>
        </div>
      )}
      {step && !walk!.way && (
        <div class="action-row">
          {walk!.i < walk!.steps.length - 1
            ? <Button variant="primary" size="lg" block onClick={() => onGoWalk(walk!.i + 1)}>{nextLabel(walk!)} ({walk!.i + 2}/{walk!.steps.length})</Button>
            : <Button variant="primary" size="lg" block onClick={onEndWalk}>Fertig</Button>}
          {walk!.i < walk!.steps.length - 1 && <Button size="lg" onClick={onEndWalk}>Beenden</Button>}
          {walk!.i === walk!.steps.length - 1 && !step.plan && hasPlans && onPlans && <Button size="lg" icon={<Compass />} onClick={onPlans}>Mittelspiel</Button>}
        </div>
      )}
      {step && !walk!.way && walk!.i === walk!.steps.length - 1 && !step.plan && onReadAll && (
        <Button variant="ghost" block class={ideaNew ? "btn--neu" : undefined} onClick={onReadAll}>Alles lesen</Button>
      )}
      {!step && (phase === "shown" || phase === "solved") && (
        <div class="action-row">
          {phase === "shown"
            ? <><Button variant="primary" size="lg" block onClick={onPractice}>Selbst nachspielen</Button><Button size="lg" onClick={onNext}>Weiter</Button></>
            : <Button variant="success" size="lg" block onClick={onNext}>Weiter</Button>}
          {canExplain && <Button size="lg" icon={<HelpCircle />} aria-label={ideaNew ? "Warum dieser Zug? Neu: Idee der Variante" : "Warum dieser Zug?"} class={ideaNew ? "btn--neu" : undefined} onClick={onOpenWhy}>Warum?</Button>}
          {extras.on && phase === "solved" && (card.type === "trap_punish" || card.type === "trap_avoid") && (
            <Button size="sm" class="train__challenge" icon={<Share2 />}
              onClick={() => void shareChallenge(card.id, challengeResult(session.mistakes, Date.now() - cardStart))}>
              Freund herausfordern
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
