import { speak } from "../../../core/voice";
import { Play } from "lucide-preact";
import { useState } from "preact/hooks";
import type { Card } from "../../../core/types";
import { Button } from "../../components/Button";

const PART_TITLE = [["why", "Warum"], ["threat", "Was droht"], ["caution", "Vorsicht"], ["gain", "Was du davon hast"]] as const;

/** Erklärung der Karte mit Überschriften; die Verwechslungsgefahr erst auf Knopfdruck. */
export function ExplainParts({ parts, mixup, onWalk }: { parts: NonNullable<Card["explainParts"]>; mixup?: string | null; onWalk?: () => void }) {
  const [showMixup, setShowMixup] = useState(false);
  return (
    <section class="stack stack--sm explain-parts">
      {onWalk && <Button variant="primary" block icon={<Play />} onClick={onWalk}>Am Brett zeigen</Button>}
      {PART_TITLE.filter(([k]) => parts[k]).map(([k, title]) => (
        <div key={k}><h3 class="section-title">{title}</h3><p>{parts[k]}</p></div>
      ))}
      {mixup && (showMixup
        ? <div><h3 class="section-title">Nicht verwechseln</h3><p>{mixup}</p></div>
        : <Button variant="ghost" onClick={() => { setShowMixup(true); void speak(mixup); }}>Nicht verwechseln</Button>)}
    </section>
  );
}
