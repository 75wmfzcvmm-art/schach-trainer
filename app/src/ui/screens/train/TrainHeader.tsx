import { Map as MapIcon } from "lucide-preact";
import { TASK_LABEL, taskSentence } from "../../../core/labels";
import { germanName } from "../../../core/names";
import type { Card } from "../../../core/types";
import { OpeningCharacter } from "../../components/OpeningCharacter";
import { useEffect, useState } from "preact/hooks";
import { trainWorlds, type WorldLine } from "../../welten";

const karten = (n: number) => (n === 1 ? "1 Karte" : `${n} Karten`);

/** Wie lange beim Betreten einer Welt ihr Name statt des Ziels steht. */
export const WELT_NAME_MS = 1800;

/** Ziel der Reise neben der Aufgabe; beim Wechsel in eine andere Welt steht kurz ihr Name. */
function WeltChip({ w }: { w: WorldLine }) {
  const [name, setName] = useState(true);
  useEffect(() => { const t = setTimeout(() => setName(false), WELT_NAME_MS); return () => clearTimeout(t); }, []);
  const ziel = w.next ? `noch ${karten(w.toNext)} bis ${w.next}` : "Reise geschafft";
  return <span class="welt-zeile" data-journey={w.theme} role="img"
    aria-label={w.next ? `Reise ${w.title}: noch ${karten(w.toNext)} bis ${w.next}` : `Reise ${w.title} geschafft`}>
    <MapIcon aria-hidden="true" />
    <span class="welt-zeile__rest" key={name ? "n" : "z"}>{name ? w.title : ziel}</span>
  </span>;
}

/** Kopfzeile mit Eröffnungsfigur, Aufgabe und Kartentitel. */
export function TrainHeader({ card, showTask }: { card: Card; showTask: boolean }) {
  const w = trainWorlds.value[card.entry];
  return (
    <>
      <header class="train__head">
        <OpeningCharacter slug={card.entry} color={card.side} name={germanName(card.openingName)} size={40} />
        <div class="train__headtext">
        <div class="train__kopfzeile">
          <span class={`train__kind${w && card.works ? " sr-only" : ""}`}>{TASK_LABEL[card.type]}{!card.works ? ": Geht das hier?" : ""}</span>
          {w && <WeltChip key={card.entry} w={w} />}
        </div>
        <h1 class="title-md">{germanName(card.variation || card.openingName)}</h1>
        {w && <span class="welt-zeile__bar" aria-hidden="true"><i style={{ transform: `scaleX(${w.part})` }} /></span>}
        </div>
      </header>
      {showTask && <p class="train__task" data-testid="task">{taskSentence(card)}</p>}
    </>
  );
}
