import type { Idea } from "../../../core/ideas";
import type { Card } from "../../../core/types";
import type { WalkStep } from "../../explainWalk";
import { Sheet } from "../../components/Feedback";
import { ExplainParts } from "./ExplainParts";

/** „Warum dieser Zug?“ mit Erklärteilen, Engine-Sätzen und Variantenplan. */
export function WhySheet({ open, onClose, card, why, hasWhy, cardIdea, walkSteps, onWalk }: {
  open: boolean;
  onClose: () => void;
  card: Card;
  why: string[] | "loading" | "open" | null;
  hasWhy: boolean;
  cardIdea: Idea | undefined;
  walkSteps: WalkStep[];
  onWalk: (i: number, steps?: WalkStep[]) => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Warum dieser Zug?">
      <div class="why stack stack--sm">
        {card.explainParts && <ExplainParts parts={card.explainParts} mixup={card.mixup}
          onWalk={walkSteps.some(s => s.arrows.length) ? () => { onClose(); onWalk(0, walkSteps); } : undefined} />}
        {hasWhy && (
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
  );
}
