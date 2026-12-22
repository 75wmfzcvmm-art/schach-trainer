import { germanName } from "../../core/names";
/** Herausforderung von Freunden: eine Karte aus dem Link, ohne Server (nur Karten-ID und Ergebnis). */
import { Play } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import type { Challenge } from "../../core/challenge";
import type { Card } from "../../core/types";
import { getCards } from "../../data/db";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Feedback";
import { currentChallenge, currentView, navigate } from "../router";
import { trainCards } from "../training";

/** „in 1 Versuch“ / „in 3 Versuchen“ – Ergebnis-Satz aus dem Link. */
export function resultSentence(tries: number, seconds: number): string {
  return `Dein Freund hat sie in ${tries} ${tries === 1 ? "Versuch" : "Versuchen"} und ${seconds}\u00a0Sekunden gelöst. Schaffst du das besser?`;
}

export interface ChallengeViewProps {
  challenge: Challenge;
  /** undefined: wird noch geladen, null: Karte (Eröffnung) nicht vorhanden. */
  card: Card | null | undefined;
  onOpenings(): void;
  onAccept(): void;
}

export function ChallengeView({ challenge, card, onOpenings, onAccept }: ChallengeViewProps) {
  if (card === undefined) {
    return <main class="screen stack" aria-busy="true"><Skeleton h={40} w="70%" /><Skeleton h={120} r={18} /></main>;
  }
  const kopf = (
    <header class="stack stack--sm">
      <span class="section-title">Herausforderung</span>
      <h1 class="title-xl">Du wurdest herausgefordert!</h1>
    </header>
  );
  if (!card) {
    return (
      <main class="screen stack challenge">
        {kopf}
        <p class="challenge__text">Diese Falle gehört zu einer Eröffnung, die du noch nicht hast.</p>
        <Button variant="primary" size="lg" block onClick={onOpenings}>Zu den Eröffnungen</Button>
      </main>
    );
  }
  return (
    <main class="screen stack challenge">
      {kopf}
      <p class="challenge__karte">{germanName(card.variation || card.openingName)}</p>
      {challenge.tries !== undefined && challenge.seconds !== undefined && (
        <p class="challenge__ergebnis" data-testid="result">{resultSentence(challenge.tries, challenge.seconds)}</p>
      )}
      <Button variant="primary" size="lg" block icon={<Play />} onClick={onAccept}>Herausforderung annehmen</Button>
    </main>
  );
}

export function ChallengeScreen() {
  const challenge = currentChallenge.value;
  const cardId = challenge?.cardId;
  const [card, setCard] = useState<Card | null | undefined>(undefined);

  useEffect(() => {
    if (cardId === undefined) {
      // Kaputter Link ohne Herausforderung: zurück nach „Heute“ (aber nicht, wenn schon woanders hin gewechselt wurde).
      if (currentView.value === "challenge") navigate("home");
      return;
    }
    let live = true;
    setCard(undefined);
    getCards().then(
      cards => { if (live) setCard(cards.find(c => c.id === cardId) ?? null); },
      () => { if (live) setCard(null); },
    );
    return () => { live = false; };
  }, [cardId]);

  if (!challenge) return <main class="screen stack" aria-busy="true" />;
  return (
    <ChallengeView
      challenge={challenge}
      card={card}
      onOpenings={() => navigate("openings")}
      onAccept={() => { if (card) { trainCards.value = [card]; navigate("train"); } }}
    />
  );
}
