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

/** Ein Satz vor dem Zug: was diese Karte von dir will, in einfachen Worten.
 *  Höchstens etwa 34 Zeichen: Der Satz muss bei 390 px in eine Zeile passen, sonst springt das Brett nach dem Lösen. */
export function taskSentence(card: { type: CardType; side: Side; works?: boolean }): string {
  // Wo der gewohnte Zug nicht klappt, darf der Satz die Antwort nicht vorwegnehmen.
  if (card.works === false) return "Klappt dein üblicher Zug hier?";
  switch (card.type) {
    case "trap_punish": return `${GEGNER[card.side]} patzt. Bestrafe den Fehler!`;
    case "trap_avoid": return "Vorsicht, Falle. Zieh sicher!";
    case "key_move": return `Finde den besten Zug für ${FARBE[card.side]}.`;
    case "line": return "Spiel deine nächsten Züge.";
    case "motif": return "Finde den stärksten Zug.";
    case "my_mistake": return "Aus deiner Partie: Was ist besser?";
  }
}
