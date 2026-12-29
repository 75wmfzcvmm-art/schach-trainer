import type { Idea } from "../../../core/ideas";
import type { Card } from "../../../core/types";
import type { WalkStep } from "../../explainWalk";
import type { ComponentChildren } from "preact";
import { Compass, Play } from "lucide-preact";
import { Button } from "../../components/Button";
import { Sheet } from "../../components/Feedback";
import { ExplainParts } from "./ExplainParts";
import { useEffect } from "preact/hooks";
import { hush, speak, voiceTurn } from "../../../core/voice";

/** Zeile zum Aufklappen: Einzelheiten, die man nicht jedes Mal braucht. */
function Mehr({ title, open, onOpen, children }: { title: string; open?: boolean; onOpen?: () => void; children: ComponentChildren }) {
  return (
    <details class="why__mehr" open={open} onToggle={e => { if (e.currentTarget.open) onOpen?.(); }}>
      <summary>{title}</summary>
      <div class="why__mehrtext">{children}</div>
    </details>
  );
}

/** „Warum dieser Zug?“: oben das Wesentliche, darunter das Brett, der Rest zum Aufklappen. Leeres steht nicht da. */
export function WhySheet({ open, onClose, card, why, cardIdea, ideaOpen = false, walkSteps, onWalk, planSteps = [] }: {
  open: boolean;
  onClose: () => void;
  card: Card;
  why: string[] | "loading" | "open" | null;
  cardIdea: Idea | undefined;
  /** Die Idee der Variante ist neu: Ihre Zeile ist gleich offen. */
  ideaOpen?: boolean;
  walkSteps: WalkStep[];
  onWalk: (i: number, steps?: WalkStep[]) => void;
  /** Mittelspiel-Pläne der Variante als Schritte am Brett. */
  planSteps?: WalkStep[];
}) {
  const alts = walkSteps.filter(s => s.alt);
  const canWalk = walkSteps.some(s => s.arrows.length);
  const plan = cardIdea && (cardIdea.variation ?? cardIdea.plan);
  // Gambi liest Merksatz und Erklärteile vor, solange das Blatt offen ist.
  useEffect(() => {
    if (!open) return;
    const p = card.explainParts;
    void speak(card.tip, p?.why, p?.gain, p?.threat, p?.caution);
    const mine = voiceTurn();
    return () => hush(mine);
  }, [open, card.id]);
  return (
    <Sheet open={open} onClose={onClose} title="Warum dieser Zug?">
      <div class="why" key={card.id}>
        {card.tip && <p class="why__tip">{card.tip}</p>}
        {card.explainParts && <ExplainParts parts={card.explainParts} />}
        {(canWalk || planSteps.length > 0) && (
          <div class="why__brett">
            {canWalk && <Button variant="primary" block icon={<Play />} onClick={() => { onClose(); onWalk(0, walkSteps); }}>Am Brett zeigen</Button>}
            {planSteps.length > 0 && <Button block icon={<Compass />} onClick={() => { onClose(); onWalk(0, planSteps); }}>Mittelspiel</Button>}
          </div>
        )}
        <div class="why__liste">
          {plan && <Mehr title="Der Plan" open={ideaOpen || (!card.tip && !card.explainParts)}><p>{plan}</p></Mehr>}
          {alts.length > 0 && <Mehr title="Auch gut">{alts.map(s => <p key={s.text}>{s.text}</p>)}</Mehr>}
          {card.mixup && <Mehr title="Nicht verwechseln" onOpen={() => void speak(card.mixup)}><p>{card.mixup}</p></Mehr>}
          {Array.isArray(why) && why.length > 0 && <Mehr title="In dieser Stellung">{why.map(line => <p key={line}>{line}</p>)}</Mehr>}
        </div>
      </div>
    </Sheet>
  );
}
