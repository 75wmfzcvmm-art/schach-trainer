import type { Idea } from "../../../core/ideas";
import type { Card } from "../../../core/types";
import type { WalkStep } from "../../explainWalk";
import type { ComponentChildren } from "preact";
import { Compass, Play } from "lucide-preact";
import { Button } from "../../components/Button";
import { Sheet } from "../../components/Feedback";
import { useEffect } from "preact/hooks";
import { hush, speak, voiceTurn } from "../../../core/voice";

/** Gruppe zum Aufklappen: Einzelheiten, die man nicht jedes Mal braucht. Nur eine ist zugleich offen. */
function Mehr({ title, open, onOpen, children }: { title: string; open?: boolean; onOpen?: () => void; children: ComponentChildren }) {
  return (
    <details class="why__mehr" name="warum" open={open} onToggle={e => { if (e.currentTarget.open) onOpen?.(); }}>
      <summary>{title}</summary>
      <div class="why__mehrtext">{children}</div>
    </details>
  );
}

/** „Warum dieser Zug?“: oben der Zug in einem Satz, darunter das Brett und höchstens zwei Gruppen zum Aufklappen. Leeres steht nicht da. */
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
  // Gambi liest „Warum“ und Merksatz vor; die Gruppen erst beim Aufklappen.
  useEffect(() => {
    if (!open) return;
    const p = card.explainParts;
    void speak(p?.why, card.tip);
    const mine = voiceTurn();
    return () => hush(mine);
  }, [open, card.id]);
  const { why: kern, threat, caution, gain } = card.explainParts ?? {};
  const lines = Array.isArray(why) ? why : [];
  const andere = !!(caution || alts.length || card.mixup);
  const weiter = !!(threat || gain || plan || lines.length || planSteps.length);
  return (
    <Sheet open={open} onClose={onClose} title="Warum dieser Zug?">
      <div class="why" key={card.id}>
        {kern && <p class="why__kern">{kern}</p>}
        {card.tip && <p class={kern ? "why__tip" : "why__kern"}>{card.tip}</p>}
        {canWalk && <Button variant="primary" block icon={<Play />} onClick={() => { onClose(); onWalk(0, walkSteps); }}>Am Brett zeigen</Button>}
        <div class="why__liste">
          {andere && (
            <Mehr title="Andere Züge" onOpen={() => void speak(caution, card.mixup)}>
              {caution && <p>{caution}</p>}
              {alts.map(s => <p key={s.text}><strong>Auch gut:</strong> {s.text}</p>)}
              {card.mixup && <p><strong>Nicht verwechseln:</strong> {card.mixup}</p>}
            </Mehr>
          )}
          {weiter && (
            <Mehr title={ideaOpen ? "So geht’s weiter · neu" : "So geht’s weiter"} open={!kern && !card.tip} onOpen={() => void speak(threat, gain)}>
              {threat && <p>{threat}</p>}
              {gain && <p>{gain}</p>}
              {plan && <p><strong>Plan:</strong> {plan}</p>}
              {lines.map(line => <p key={line}>{line}</p>)}
              {planSteps.length > 0 && <Button block icon={<Compass />} onClick={() => { onClose(); onWalk(0, planSteps); }}>Mittelspiel</Button>}
            </Mehr>
          )}
        </div>
      </div>
    </Sheet>
  );
}
