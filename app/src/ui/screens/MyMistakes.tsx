import { ChevronLeft, Dumbbell, Swords } from "lucide-preact";
import { safeGameUrl } from "../../core/links";
import { germanName } from "../../core/names";
import { useEffect, useState } from "preact/hooks";
import { logView } from "../../core/practiceLog";
import { mistakeRows, mistakeStats, mistakeSummary, type MistakeRow } from "../../core/mistakes";
import { STAGE_LABEL, type Stage } from "../../core/stage";
import type { Card } from "../../core/types";
import { getStates } from "../../data/db";
import { Button } from "../components/Button";
import { EmptyState } from "../components/Feedback";
import { MiniBoard } from "../components/MiniBoard";
import { navigate } from "../router";
import { trainCards, trainingCards } from "../training";

const STAGE_CHIP: Record<Stage, string> = { new: "chip--sky", learning: "chip--coral", solid: "chip--brass", mastered: "chip--mint" };

interface ViewProps { rows: MistakeRow[]; onBack: () => void; onTrain: (cards: Card[]) => void }

/** „Meine Fehler“: alle gespeicherten Stellungen aus eigenen Partien, offene zuerst. */
export function MyMistakesView({ rows, onBack, onTrain }: ViewProps) {
  const { open, mastered } = mistakeStats(rows);
  const openCards = rows.filter(r => r.stage !== "mastered").map(r => r.card);
  return (
    <div class="stack">
      <header class="row">
        <button class="icon-btn" aria-label="Zurück" onClick={onBack}><ChevronLeft /></button>
        <div><h1 class="title-lg">Meine Fehler</h1>{rows.length > 0 && <span class="faint">{open} offen, {mastered} gemeistert</span>}</div>
      </header>
      {rows.length === 0 && (
        <EmptyState icon={<Swords />} title="Noch keine eigenen Fehler"
          text="Öffne eine Partie und speichere eine Stellung, oder lass die App wiederholte Fehler suchen." />
      )}
      {openCards.length > 0 && (
        <Button variant="primary" size="lg" block icon={<Dumbbell />} onClick={() => onTrain(openCards)}>{`Offene Fehler üben (${openCards.length})`}</Button>
      )}
      {rows.length > 0 && (
        <div class="panel mistake-list">
          {rows.map(({ card, stage, lastGameUrl }) => (
            <div class="mistake-row row" key={card.id}>
              <MiniBoard moves={card.history} orientation={card.side} label={`Stellung ${germanName(card.variation || card.openingName)}`} size={72} />
              <div class="grow stack stack--sm">
                <strong>{germanName(card.variation || card.openingName)}</strong>
                <span class="faint">{mistakeSummary(card)}</span>
                <span class="row">
                  <span class={`chip ${STAGE_CHIP[stage]}`}>{STAGE_LABEL[stage]}</span>
                  {safeGameUrl(lastGameUrl) && <a href={safeGameUrl(lastGameUrl)} target="_blank" rel="noopener noreferrer">Partie ansehen</a>}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Lädt die Fehler-Karten und startet auf Wunsch eine Übung nur mit ihnen. */
export function MyMistakes({ onBack }: { onBack: () => void }) {
  useEffect(() => { void logView("mistakes").catch(() => undefined); }, []);
  const [rows, setRows] = useState<MistakeRow[] | null>(null);
  useEffect(() => {
    void Promise.all([trainingCards(), getStates()]).then(([cards, states]) => setRows(mistakeRows(cards, states)));
  }, []);
  if (!rows) return null;
  return <MyMistakesView rows={rows} onBack={onBack} onTrain={cards => { trainCards.value = cards; navigate("train"); }} />;
}
