import { signal } from "@preact/signals";
import { markTourSeen, needsTour } from "../core/tour";
import { navigate } from "./router";
import type { Mood } from "./components/Gambi";

/** Anleitung durch „Heute“: kommt einmal je Fassung (GUIDE_VERSION in core/tour.ts) von selbst, danach über die Einstellungen. */
export const shouldGuide = (): Promise<boolean> => needsTour("guideSeen");
export const markGuided = () => markTourSeen("guideSeen");

/** In den Einstellungen angefordert: „Heute“ zeigt sie dann noch einmal. */
export const guideRequested = signal(false);
export function openGuide(): void {
  guideRequested.value = true;
  scrollTo(0, 0);
  navigate("home");
}

export interface GuideStep {
  /** Wert von `data-guide` am erklärten Element. Fehlt das Element gerade (z. B. am ersten Tag), fällt der Schritt weg. */
  target?: string;
  title: string;
  text: string;
  mood: Mood;
  /** Kleines Brett dazu. */
  board?: boolean;
}

/** Reihenfolge wie auf dem Bildschirm. Nur beschreiben, was wirklich zu sehen ist (features.ts). */
export const GUIDE_STEPS: GuideStep[] = [
  { title: "Ich zeig dir alles", text: "Ich bin Gambi. In einer Minute weißt du, was wo ist.", mood: "happy" },
  { target: "training", title: "Dein Training", text: "Hier startest du. Jeden Tag warten ein paar Karten: Was du kannst, kommt seltener. Was hakt, kommt öfter.", mood: "neutral" },
  { title: "So läuft eine Karte", text: "Ich spiele dir eine Partie vor, bis du dran bist. Dann ziehst du die Figur. Klappt es nicht, versuchst du es nochmal. „Warum?“ erklärt dir den Zug am Brett.", mood: "think", board: true },
  { target: "folge", title: "Karten in Folge", text: "So viele Karten hattest du hintereinander richtig. Je länger die Reihe, desto mehr Blitze gibt es.", mood: "happy" },
  { target: "fortschritt", title: "Fortschritt & Sammlung", text: "Hier siehst du, was schon sitzt. Im Sammelalbum landen deine Fallen und Errungenschaften.", mood: "neutral" },
  { target: "flamme", title: "Deine Tage", text: "Die Flamme zählt, wie viele Tage in Folge du trainiert hast.", mood: "happy" },
  { target: "blitze", title: "Blitze und Shop", text: "Hier siehst du deine Blitze. Tipp darauf, dann kommst du in den Shop mit neuen Skins für deine Figuren.", mood: "cheer" },
  { target: "grundlagen", title: "Grundlagen", text: "Noch neu beim Schach? Hier lernst du die wichtigsten Ideen in kurzen Lektionen.", mood: "neutral" },
  { target: "reise", title: "Dein Weg", text: "Jede Eröffnung ist eine Reise. Mit jeder gelernten Karte kommst du dem nächsten Ort näher. Tipp darauf, um alle Orte zu sehen.", mood: "neutral" },
  { target: "stationen", title: "Dein Weg", text: "Jede Eröffnung hat Stationen, die sich nach und nach öffnen. Tipp eine an, um mehr zu sehen.", mood: "neutral" },
  { target: "tab-openings", title: "Eröffnungen", text: "Hier wählst du, was du lernst. Du kannst jederzeit etwas dazunehmen oder abwählen.", mood: "neutral" },
  { target: "tab-analyse", title: "Meine Partien", text: "Gib deinen chess.com-Namen ein, und ich suche Fehler, die du öfter machst. Daraus kannst du Karten zum Üben machen.", mood: "think" },
  { target: "tab-ranking", title: "Rangliste", text: "Hier vergleichst du dich mit anderen: Blitze, Karten in Folge und die Wochenliga. Mitmachen ist freiwillig.", mood: "cheer" },
  { target: "einstellungen", title: "Einstellungen", text: "Zeit pro Tag, Klang und Zugtempo stellst du hier ein. Dort findest du auch diese Anleitung wieder. Viel Spaß!", mood: "happy" },
];
