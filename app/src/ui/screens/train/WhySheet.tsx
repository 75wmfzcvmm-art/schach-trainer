import type { Idea } from "../../../core/ideas";
import type { Card } from "../../../core/types";
import type { WalkStep } from "../../explainWalk";
import { Compass } from "lucide-preact";
import { Button } from "../../components/Button";
import { Sheet } from "../../components/Feedback";
import { ExplainParts } from "./ExplainParts";
import { useEffect } from "preact/hooks";
import { hush, speak, voiceTurn } from "../../../core/voice";

/** „Warum dieser Zug?“ mit Erklärteilen, Engine-Sätzen und Variantenplan. */
export function WhySheet({ open, onClose, card, why, hasWhy, cardIdea, walkSteps, onWalk, planSteps = [] }: {
  open: boolean;
  onClose: () => void;
  card: Card;
  why: string[] | "loading" | "open" | null;
  hasWhy: boolean;
  cardIdea: Idea | undefined;
  walkSteps: WalkStep[];
  onWalk: (i: number, steps?: WalkStep[]) => void;
  /** Mittelspiel-Pläne der Variante als Schritte am Brett. */
  planSteps?: WalkStep[];
}) {
  const alts = walkSteps.filter(s => s.alt);
  // Gambi liest Merksatz und Erklärteile vor, solange das Blatt offen ist.
  useEffect(() => {
    if (!open) return;
    const p = card.explainParts;
    void speak(card.tip, p?.why, p?.threat, p?.caution, p?.gain);
    const mine = voiceTurn();
    return () => hush(mine);
  }, [open, card.id]);
  return (
    <Sheet open={open} onClose={onClose} title="Warum dieser Zug?">
      <div class="why stack stack--sm">
        {card.tip && <p class="why__tip"><span class="section-title">Merksatz</span>{card.tip}</p>}
        {card.explainParts && <ExplainParts parts={card.explainParts} mixup={card.mixup}
          onWalk={walkSteps.some(s => s.arrows.length) ? () => { onClose(); onWalk(0, walkSteps); } : undefined} />}
        {alts.length > 0 && (
          <section class="stack stack--sm">
            <h3 class="section-title">Auch gut</h3>
            {alts.map(s => <p key={s.text}>{s.text}</p>)}
          </section>
        )}
        {hasWhy && (
          <section class="stack stack--sm">
            <h3 class="section-title">In dieser Stellung</h3>
            {why === "loading" && <p class="muted">Gambi rechnet nach …</p>}
            {Array.isArray(why) && (why.length
              ? why.map(line => <p key={line}>{line}</p>)
              : <p class="muted">Hier droht nichts Besonderes. Der Zug folgt dem Plan der Eröffnung.</p>)}
          </section>
        )}
        {planSteps.length > 0 && (
          <section class="stack stack--sm">
            <h3 class="section-title">Nach der Eröffnung</h3>
            <p class="muted">{planSteps.length === 1 ? "Ein Plan" : `${planSteps.length} Pläne`} fürs Mittelspiel, am Brett gezeigt.</p>
            <Button icon={<Compass />} onClick={() => { onClose(); onWalk(0, planSteps); }}>Mittelspiel</Button>
          </section>
        )}
        {cardIdea && (
          <section class="stack stack--sm">
            <h3 class="section-title">Der Plan</h3>
            {cardIdea.variation && <p>{cardIdea.variation}</p>}
            <p class={cardIdea.variation ? "muted" : ""}>{cardIdea.plan}</p>
          </section>
        )}
      </div>
    </Sheet>
  );
}
