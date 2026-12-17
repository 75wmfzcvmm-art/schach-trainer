import type { CardType, Side } from "./types";

export const TYPE_LABEL: Record<CardType, string> = {
  trap_punish: "Falle bestrafen",
  trap_avoid: "Falle vermeiden",
  key_move: "Schlüsselzug",
  motif: "Motiv",
  line: "Linie",
  my_mistake: "Meine Fehler",
};

/** Die Aufgabe in Alltagssprache – für die Kopfzeile im Training. */
export const TASK_LABEL: Record<CardType, string> = {
  trap_punish: "Bestrafe den Fehler",
  trap_avoid: "Vorsicht, Falle",
  key_move: "Finde den besten Zug",
  motif: "Finde die Idee",
  line: "Spiel deine Eröffnung",
  my_mistake: "Aus deiner Partie",
};

export const SIDE_LABEL: Record<Side, string> = { white: "Weiß", black: "Schwarz" };

const FARBE: Record<Side, string> = { white: "Weiß", black: "Schwarz" };
const GEGNER: Record<Side, string> = { white: "Schwarz", black: "Weiß" };

/** Ein Satz vor dem Zug: was diese Karte von dir will, in einfachen Worten. */
export function taskSentence(card: { type: CardType; side: Side; works?: boolean }): string {
  // Wo der gewohnte Zug nicht klappt, darf der Satz die Antwort nicht vorwegnehmen.
  if (card.works === false) return "Das sieht bekannt aus. Klappt dein üblicher Zug hier? Schau genau hin.";
  switch (card.type) {
    case "trap_punish": return `${GEGNER[card.side]} hat gerade einen Fehler gemacht. Bestrafe ihn!`;
    case "trap_avoid": return "Hier lauert eine Falle. Finde den sicheren Zug!";
    case "key_move": return `Finde den besten Zug für ${FARBE[card.side]}.`;
    case "line": return "Spiel die nächsten Züge deiner Eröffnung.";
    case "motif": return "Finde den stärksten Zug.";
    case "my_mistake": return "In deiner Partie ist dir hier ein Fehler passiert. Welcher Zug wäre besser?";
  }
}
