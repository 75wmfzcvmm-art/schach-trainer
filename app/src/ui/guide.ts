import { signal } from "@preact/signals";
import { markTourSeen, needsTour } from "../core/tour";
import { leaderboardEnabled } from "../core/leaderboard";
import { accountsEnabled } from "../core/account";
import { pruefeErfolge } from "../core/erfolge";
import { zeigeErfolge } from "./components/ErfolgFeier";
import { sammlung } from "./features";
import { currentView, navigate, openJourney, type View } from "./router";
import type { Mood } from "./components/Gambi";

/** Anleitung durch die ganze App: kommt einmal je Fassung (GUIDE_VERSION in core/tour.ts) von selbst auf „Heute“, danach über die Einstellungen. */
export const shouldGuide = (): Promise<boolean> => needsTour("guideSeen");
export const markGuided = () => markTourSeen("guideSeen");

/** In den Einstellungen angefordert: „Heute“ öffnet sie dann, sobald die Seite geladen ist. */
export const guideRequested = signal(false);
/** Die Anleitung liegt gerade über der App (in App.tsx gerendert, damit sie die Seite wechseln kann). */
export const guideOpen = signal(false);
/** Eröffnung mit Reise, die das Kapitel „Reise“ zeigt. Setzt „Heute“ beim Laden. */
export const guideJourney = signal<string | undefined>(undefined);

export function openGuide(): void {
  guideRequested.value = true;
  scrollTo(0, 0);
  navigate("home");
}

/** Schließen (auch Überspringen): zurück nach „Heute“, merken, danach erst Errungenschaften feiern. */
export function closeGuide(): void {
  guideRequested.value = false;
  guideOpen.value = false;
  if (currentView.value !== "home") navigate("home");
  scrollTo(0, 0);
  void markGuided().catch(() => undefined).finally(() => {
    if (sammlung.on) void pruefeErfolge().then(zeigeErfolge).catch(() => undefined);
  });
}

export interface GuideStep {
  /** Kapitel (für „Kapitel überspringen“ und die Anzeige oben). */
  chapter: string;
  /** Seite, die für diesen Schritt geöffnet wird; „journey“ öffnet die Reise aus `guideJourney`. Fehlt: „Heute“. */
  view?: View;
  /** Wert von `data-guide` am erklärten Element. */
  target?: string;
  /** Statt `target`: CSS-Auswahl (erstes Element im Dokument). */
  sel?: string;
  title: string;
  text: string;
  mood: Mood;
  /** Kleines Brett dazu. */
  board?: boolean;
  /** Nur zeigen, wenn es die Funktion gerade gibt. */
  when?: () => boolean;
}

/** Selektor des erklärten Elements, oder undefined für eine Karte ohne Ausschnitt. */
export const selectorOf = (s: GuideStep): string | undefined => (s.target ? `[data-guide="${s.target}"]` : s.sel);
/** Seite des Schritts. */
export const viewOf = (s: GuideStep): View => s.view ?? "home";

/** Öffnet die Seite des Schritts, falls sie nicht schon offen ist. true: Seite gewechselt (die alte steht noch einen Moment im Dokument). */
export function goTo(s: GuideStep): boolean {
  const v = viewOf(s);
  if (v === "journey") {
    const slug = guideJourney.value;
    if (!slug || (currentView.value === "journey" && location.hash.endsWith(`/${slug}`))) return false;
    openJourney(slug);
  } else if (currentView.value !== v) navigate(v);
  else return false;
  scrollTo(0, 0);
  return true;
}

const mitSammlung = () => sammlung.on;
const ohneSammlung = () => !sammlung.on;

/**
 * Alles, was man in Zugzy sehen und tun kann, Kapitel für Kapitel, in der Reihenfolge des Menüs.
 * Nur beschreiben, was wirklich da ist (features.ts: „extras“ ist aus, also kein Wort zu Truhe, Geschenk, Tagesaufgaben).
 * Neue Funktion in der App: hier einen Schritt ergänzen.
 */
export const GUIDE_STEPS: GuideStep[] = [
  // Heute
  { chapter: "Heute", title: "Ich zeig dir alles", text: "Ich bin Gambi und führe dich einmal durch die ganze App, Seite für Seite. Mit „Kapitel überspringen“ geht es schneller.", mood: "happy" },
  { chapter: "Heute", target: "training", title: "Dein Training", text: "Hier startest du. Jeden Tag warten ein paar Karten: Was du kannst, kommt seltener. Was hakt, kommt öfter.", mood: "neutral" },
  { chapter: "Heute", target: "folge", title: "Karten in Folge", text: "So viele Karten hattest du hintereinander richtig. Je länger die Reihe, desto mehr Blitze gibt es. Tipp darauf, dann siehst du deinen Serienschutz.", mood: "happy" },
  { chapter: "Heute", target: "fortschritt", title: "Fortschritt & Sammlung", text: "Hier siehst du, was schon sitzt. Gleich zeige ich dir die Seite.", mood: "neutral", when: mitSammlung },
  { chapter: "Heute", target: "fortschritt", title: "Fortschritt", text: "Hier siehst du, was schon sitzt. Gleich zeige ich dir die Seite.", mood: "neutral", when: ohneSammlung },
  { chapter: "Heute", target: "flamme", title: "Deine Tage", text: "Die Flamme zählt, wie viele Tage in Folge du trainiert hast.", mood: "happy" },
  { chapter: "Heute", target: "blitze", title: "Blitze und Shop", text: "Hier siehst du deine Blitze. Du bekommst sie für jede gelöste Karte. Tipp darauf, dann kommst du in den Shop.", mood: "cheer", when: mitSammlung },
  { chapter: "Heute", target: "blitze", title: "Deine Blitze", text: "Hier siehst du deine Blitze. Du bekommst sie für jede gelöste Karte.", mood: "cheer", when: ohneSammlung },
  { chapter: "Heute", target: "grundlagen", title: "Grundlagen", text: "Noch neu beim Schach? Hier lernst du die wichtigsten Ideen in kurzen Lektionen.", mood: "neutral" },
  { chapter: "Heute", target: "reise", title: "Dein Weg", text: "Jede Eröffnung ist eine Reise. Mit jeder gelernten Karte kommst du dem nächsten Ort näher. Tipp darauf, um alle Orte zu sehen.", mood: "neutral" },
  { chapter: "Heute", target: "stationen", title: "Dein Weg", text: "Jede Eröffnung hat Stationen, die sich nach und nach öffnen. Tipp eine an, um mehr zu sehen.", mood: "neutral" },
  { chapter: "Heute", sel: ".tabbar", title: "Das Menü", text: "Unten wechselst du zwischen den Seiten. Ich zeige dir gleich jede davon.", mood: "neutral" },

  // Training (wird nicht gestartet, sonst wären Karten verbraucht)
  { chapter: "Training", title: "So läuft eine Karte", text: "Ich spiele dir eine Partie vor, bis du dran bist. Dann ziehst du die Figur: antippen und Zielfeld antippen oder ziehen. „Nochmal ansehen“ spielt die Partie noch einmal vor.", mood: "think", board: true },
  { chapter: "Training", title: "Wenn es hakt", text: "Falscher Zug? Du hast drei Versuche. Danach zeige ich dir den Zug, und du spielst ihn selbst nach. Mit „Lösung“ siehst du sofort die ganze Antwort.", mood: "think" },
  { chapter: "Training", title: "Warum?", text: "Nach jeder Karte erklärt dir „Warum?“ den Zug Schritt für Schritt am Brett. „Alles lesen“ zeigt den ganzen Text, „Nicht verwechseln“ warnt vor ähnlichen Stellungen, „Mittelspiel“ zeigt die Pläne danach.", mood: "think" },
  { chapter: "Training", title: "Fallen und Trickaufgaben", text: "Manche Karten sind Fallen: Du stellst sie dem Gegner oder weichst ihnen aus. Trickaufgaben sehen bekannt aus, aber der gewohnte Zug klappt dort nicht.", mood: "cheer" },
  { chapter: "Training", title: "Serie gerissen?", text: "Ein Fehler setzt deine Karten in Folge zurück. Hast du einen Serienschutz, kannst du die Serie damit retten.", mood: "neutral" },
  { chapter: "Training", title: "Runde geschafft", text: "Am Ende siehst du, wie viele Karten du gelöst hast, welche Blitze dazukamen und was morgen wartet.", mood: "cheer" },

  // Reise einer Eröffnung
  { chapter: "Reise", view: "journey", sel: ".journey__scroll", title: "Deine Reise", text: "Das ist die Karte deiner Eröffnung. Tipp einen Ort an, dann siehst du, welche Varianten dort warten.", mood: "happy", when: () => !!guideJourney.value },
  { chapter: "Reise", view: "journey", sel: ".journey__next", title: "Nächstes Ziel", text: "Hier steht, wie viele Karten dir bis zum nächsten Ort fehlen. Kommst du an, gibt es einen Stempel.", mood: "neutral", when: () => !!guideJourney.value },

  // Eröffnungen
  { chapter: "Eröffnungen", view: "openings", sel: ".search", title: "Eröffnung suchen", text: "Hier findest du jede Eröffnung schnell, mit Weiß und mit Schwarz.", mood: "neutral" },
  { chapter: "Eröffnungen", view: "openings", sel: ".tile-grid", title: "Lernen oder abwählen", text: "Tipp eine Eröffnung an, um sie zu lernen. Im Steckbrief siehst du ihre Varianten und kannst sie mit „Nicht mehr trainieren“ wieder abwählen.", mood: "neutral" },

  // Meine Partien
  { chapter: "Meine Partien", view: "analyse", sel: ".panel--hero, .game-list, main.screen > header", title: "Meine Partien", text: "Mit deinem chess.com-Namen lade ich deine letzten Partien. Du gehst sie Zug für Zug durch.", mood: "think" },
  { chapter: "Meine Partien", view: "analyse", title: "Aus Fehlern lernen", text: "„Nächster Fehler“ springt zur Stelle, „Bester Zug“ zeigt die Verbesserung, „Als Karte speichern“ macht eine Übungskarte daraus. „Wiederholte Fehler suchen“ findet, was dir öfter passiert, „Meine Fehler“ sammelt alles.", mood: "think" },

  // Rangliste
  { chapter: "Rangliste", view: "ranking", sel: ".ranking__sort", title: "Rangliste", text: "Vergleiche dich nach Blitzen oder Karten in Folge. In der Wochenliga spielst du in einer Gruppe: Die Besten steigen am Montag auf.", mood: "cheer", when: leaderboardEnabled },
  { chapter: "Rangliste", view: "ranking", sel: ".lb-card", title: "Mitmachen", text: "Wähle einen Namen, dann stehst du drin. Tipp auf einen Namen, um das Profil zu sehen, zu melden oder zu blockieren. Mitmachen ist freiwillig.", mood: "happy", when: leaderboardEnabled },

  // Fortschritt & Sammlung
  { chapter: "Fortschritt", view: "progress", sel: ".werte", title: "Deine Zahlen", text: "Wie viele Tage du trainiert hast, wie viele in Folge und wie viele Karten sitzen.", mood: "happy" },
  { chapter: "Fortschritt", view: "progress", sel: ".forecast", title: "Die nächsten 7 Tage", text: "So viele Karten kommen in den nächsten Tagen zur Wiederholung.", mood: "neutral" },
  { chapter: "Fortschritt", view: "progress", sel: ".cal", title: "Letzte 4 Wochen", text: "Jeder helle Tag ist ein Trainingstag.", mood: "neutral" },
  { chapter: "Fortschritt", view: "progress", sel: ".stage-help", title: "Stufen", text: "Jede Eröffnung steigt in Stufen auf, je besser du sie kannst. Hier steht, was die Stufen bedeuten.", mood: "neutral" },
  { chapter: "Sammlung", view: "album", sel: ".album__seite, .album__bar", title: "Sammelalbum", text: "Gelernte Fallen und gekaufte Skins landen als Bilder im Album. Dazu kommen Errungenschaften.", mood: "cheer", when: mitSammlung },
  { chapter: "Sammlung", view: "shop", sel: ".shop__brett", title: "Shop: deine Figuren", text: "Tipp auf eine Figur, um sie zu verkleiden. Du kannst Weiß und Schwarz ansehen.", mood: "cheer", when: mitSammlung },
  { chapter: "Sammlung", view: "shop", sel: ".shop__skins", title: "Skins", text: "Mit Blitzen kaufst du neue Skins und legst sie an oder wieder ab. Was du gekauft hast, gehört dir.", mood: "happy", when: mitSammlung },

  // Grundlagen
  { chapter: "Grundlagen", view: "basics", sel: ".basics-list", title: "Grundlagen", text: "Fünf kurze Lektionen über die wichtigsten Eröffnungsregeln. Erledigte bekommen einen Haken.", mood: "neutral" },

  // Einstellungen
  { chapter: "Einstellungen", view: "settings", title: "Dein Konto", text: "Hier meldest du dich an, damit dein Lernstand auch auf einem anderen Gerät da ist.", mood: "neutral", when: accountsEnabled },
  { chapter: "Einstellungen", view: "settings", target: "set-lernplan", title: "Lernplan", text: "Wie viel Zeit du am Tag hast. Daraus mache ich deinen Plan. Der Anfänger-Modus erklärt Fachbegriffe, und die Grundlagen kannst du jederzeit wieder ansehen.", mood: "neutral" },
  { chapter: "Einstellungen", view: "settings", target: "set-training", title: "Training", text: "Tagesziel, neue Karten pro Tag, ob ich mich an dich anpasse, Trickaufgaben, Zeitmodus, Zugtempo, Klang, meine Stimme, Bewertungsbalken und eine tägliche Erinnerung.", mood: "think" },
  { chapter: "Einstellungen", view: "settings", target: "set-typen", title: "Kartentypen", text: "Wähle, welche Arten von Karten du üben willst.", mood: "neutral" },
  { chapter: "Einstellungen", view: "settings", target: "set-chesscom", title: "chess.com", text: "Dein chess.com-Name für „Meine Partien“.", mood: "neutral" },
  { chapter: "Einstellungen", view: "settings", target: "set-daten", title: "Deine Daten", text: "Lade ab und zu eine Sicherung herunter, dann geht dein Lernstand nie verloren. Hier kannst du auch alles löschen.", mood: "think" },
  { chapter: "Einstellungen", view: "settings", target: "set-hilfe", title: "Hilfe", text: "Hier findest du diese Anleitung wieder, dazu Hilfe, Datenschutz und „Problem melden“. Viel Spaß!", mood: "happy" },
];

/** Schritte, die es gerade gibt. Schritte auf „Heute“ fallen weg, wenn ihr Element fehlt (z. B. am ersten Tag); andere Seiten sind noch nicht offen. */
export function guideSteps(all: GuideStep[] = GUIDE_STEPS, has = (sel: string) => !!document.querySelector(sel)): GuideStep[] {
  return all.filter(s => {
    if (s.when && !s.when()) return false;
    const sel = selectorOf(s);
    return viewOf(s) !== "home" || !sel || has(sel);
  });
}
