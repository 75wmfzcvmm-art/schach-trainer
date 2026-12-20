import { TASK_LABEL, taskSentence } from "../../../core/labels";
import { germanName } from "../../../core/names";
import type { Card } from "../../../core/types";
import { OpeningCharacter } from "../../components/OpeningCharacter";

/** Kopfzeile mit Eröffnungsfigur, Aufgabe und Kartentitel. */
export function TrainHeader({ card, showTask }: { card: Card; showTask: boolean }) {
  return (
    <>
      <header class="train__head">
        <OpeningCharacter slug={card.entry} color={card.side} name={germanName(card.openingName)} size={40} />
        <div class="train__headtext">
        <span class="eyebrow">{TASK_LABEL[card.type]}{!card.works ? " · geht das hier?" : ""}</span>
        <h1 class="title-md">{germanName(card.variation || card.openingName)}</h1>
        </div>
      </header>
      {showTask && <p class="train__task" data-testid="task">{taskSentence(card)}</p>}
    </>
  );
}
