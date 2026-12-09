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
