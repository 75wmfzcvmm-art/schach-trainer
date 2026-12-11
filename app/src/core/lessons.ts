/** Grundlagen-Lektionen für Eröffnungs-Anfänger (Design: docs/superpowers/specs/2026-12-11-lernplan-design.md). */
import { getMeta, putMeta } from "../data/db";

export interface Slide { fen: string; title: string; text: string; arrows?: { from: string; to: string }[]; squares?: string[] }
/** Mini-Aufgabe am Ende einer Lektion; Züge als UCI (z. B. "e2e4"), immer zieht Weiß. */
export interface LessonTask {
  fen: string;
  prompt: string;
  accept: string[];
  wrong: Record<string, string>;
  wrongDefault: string;
  solution: string;
  success: string;
}
export type LessonId = "zentrum" | "entwicklung" | "koenig" | "tempo" | "dame";
export interface Lesson { id: LessonId; title: string; slides: Slide[]; task: LessonTask }

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
const E4E5 = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";
const D4E4 = "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3";
const DEV3 = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
const ITAL = "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4";
const ITAL_TASK = "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R w KQkq - 0 6";
const CASTLED = "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 b kq - 1 6";
const TEMPO1 = "r1bqkbnr/pppp1ppp/2n5/4p1N1/4P3/8/PPPP1PPP/RNBQKB1R b KQkq - 3 3";
const TEMPO2 = "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 5 4";
const QH5 = "rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2";
const QCHASE = "r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 2 5";
const SCAND = "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3";

export const LESSONS: Lesson[] = [
  {
    id: "zentrum",
    title: "Das Zentrum",
    slides: [
      { fen: START, squares: ["d4", "e4", "d5", "e5"], title: "Die Mitte des Bretts",
        text: "Die vier Felder in der Mitte heißen Zentrum. Von hier aus erreichen deine Figuren am meisten Felder." },
      { fen: E4, arrows: [{ from: "e4", to: "d5" }, { from: "e4", to: "f5" }], title: "Ein Bauer in der Mitte",
        text: "Der Bauer auf e4 bewacht d5 und f5. Gleichzeitig hat er Platz gemacht: Läufer und Dame können jetzt raus." },
      { fen: D4E4, squares: ["d4", "e4"], title: "Zwei Bauern sind noch besser",
        text: "Mit Bauern auf d4 und e4 hält Weiß die Mitte fest. Die gegnerischen Figuren finden dort keinen guten Platz." },
    ],
    task: {
      fen: START,
      prompt: "Du bist am Zug. Besetze mit einem Bauern das Zentrum.",
      accept: ["e2e4", "d2d4"],
      wrong: {
        a2a3: "Ein Bauer am Rand tut nichts für die Mitte.",
        h2h3: "Ein Bauer am Rand tut nichts für die Mitte.",
        g1h3: "Ein Springer am Rand erreicht nur wenige Felder. Erst die Mitte!",
        b1a3: "Ein Springer am Rand erreicht nur wenige Felder. Erst die Mitte!",
      },
      wrongDefault: "Das geht, aber gesucht ist ein Bauer, der direkt in die Mitte zieht.",
      solution: "e2e4",
      success: "Genau! Der Bauer steht in der Mitte und macht Läufer und Dame den Weg frei.",
    },
  },
  {
    id: "entwicklung",
    title: "Figuren entwickeln",
    slides: [
      { fen: E4E5, squares: ["b1", "g1", "c1", "f1"], title: "Raus aus der Grundreihe",
        text: "Entwickeln heißt: Springer und Läufer von der hinteren Reihe ins Spiel bringen. Dort hinten helfen sie niemandem." },
      { fen: DEV3, arrows: [{ from: "f3", to: "e5" }, { from: "c4", to: "f7" }], title: "Gute Felder",
        text: "Der Springer auf f3 greift e5 an, der Läufer auf c4 zielt auf f7. Beide zeigen zur Mitte und zum Gegner." },
      { fen: ITAL, title: "Erst entwickeln, dann angreifen",
        text: "Faustregel: In den ersten Zügen jede Figur einmal ziehen. Wer mehr Figuren im Spiel hat, gewinnt meist den Kampf." },
    ],
    task: {
      fen: E4E5,
      prompt: "Beide Seiten haben einen Bauern in der Mitte. Entwickle jetzt eine Figur.",
      accept: ["g1f3", "b1c3", "f1c4", "f1b5"],
      wrong: {
        d1h5: "Die Dame ist keine Figur zum Entwickeln – sie kommt später. Nimm Springer oder Läufer.",
        d1f3: "Die Dame ist keine Figur zum Entwickeln – sie kommt später. Nimm Springer oder Läufer.",
        h2h3: "Ein Bauernzug am Rand bringt keine Figur ins Spiel.",
        a2a3: "Ein Bauernzug am Rand bringt keine Figur ins Spiel.",
        g1h3: "Der Springer am Rand erreicht kaum Felder. Auf f3 steht er viel besser.",
      },
      wrongDefault: "Gesucht ist ein Springer oder Läufer, der Richtung Mitte zieht.",
      solution: "g1f3",
      success: "Stark! Die Figur steht aktiv und hilft im Kampf um die Mitte.",
    },
  },
  {
    id: "koenig",
    title: "König in Sicherheit",
    slides: [
      { fen: ITAL, squares: ["e1"], title: "Gefahr in der Mitte",
        text: "Öffnen sich in der Mitte Linien, steht der König dort frei. Darum bringt man ihn früh zur Seite." },
      { fen: ITAL_TASK, arrows: [{ from: "e1", to: "g1" }, { from: "h1", to: "f1" }], title: "Die Rochade",
        text: "Bei der Rochade zieht der König zwei Felder zur Seite, und der Turm springt über ihn. Das geht nur einmal pro Partie." },
      { fen: CASTLED, squares: ["g1", "f1"], title: "Danach",
        text: "Jetzt steht der König hinter drei Bauern geschützt, und der Turm ist auf dem Weg zur Mitte. Zwei Vorteile in einem Zug." },
      { fen: ITAL_TASK, title: "Wann es nicht geht",
        text: "Nicht rochieren darfst du, wenn König oder Turm schon gezogen haben, wenn du im Schach stehst oder der König über ein angegriffenes Feld müsste." },
    ],
    task: {
      fen: ITAL_TASK,
      prompt: "Springer und Läufer sind draußen. Bring deinen König in Sicherheit.",
      accept: ["e1g1"],
      wrong: {
        e1f1: "Der König geht zur Seite, aber ohne Rochade. Jetzt darfst du nie mehr rochieren, und der Turm steht eingesperrt.",
        e1e2: "Der König läuft nach vorn – genau dahin, wo es gefährlich wird.",
      },
      wrongDefault: "Gesucht ist die Rochade: Zieh den König zwei Felder nach rechts.",
      solution: "e1g1",
      success: "Rochiert! Der König steht sicher, und der Turm kommt ins Spiel.",
    },
  },
  {
    id: "tempo",
    title: "Nicht zweimal dieselbe Figur",
    slides: [
      { fen: TEMPO1, arrows: [{ from: "g5", to: "f7" }], title: "Ein früher Ausflug",
        text: "Der Springer zieht zum zweiten Mal und greift f7 an. Doch f7 deckt der König – Schwarz bringt einfach die nächste Figur ins Spiel." },
      { fen: TEMPO2, title: "Zeit verloren",
        text: "Der Springer musste zurück. Weiß hat zwei Züge gebraucht, um wieder dort zu stehen. Jeder Zug heißt im Schach ein Tempo." },
      { fen: ITAL, title: "Die Regel",
        text: "In der Eröffnung jede Figur einmal ziehen. Zweimal nur, wenn du damit wirklich etwas gewinnst oder angegriffen wirst." },
    ],
    task: {
      fen: ITAL,
      prompt: "Springer und Läufer sind schon gezogen. Was jetzt?",
      accept: ["b1c3", "c2c3", "d2d3", "d2d4", "e1g1"],
      wrong: {
        f3g5: "Der Springer zieht zum zweiten Mal – und die schwarze Dame schlägt ihn auf g5.",
        c4f7: "Der Läufer schlägt f7, aber der König nimmt ihn. Eine Figur für einen Bauern ist schlecht.",
        c4b5: "Der Läufer zieht ein zweites Mal, ohne etwas zu erreichen. Bring lieber eine neue Figur.",
        f3h4: "Der Springer zieht ein zweites Mal, und am Rand steht er schlechter. Bring lieber eine neue Figur.",
      },
      wrongDefault: "Bring eine neue Figur ins Spiel, mach Platz in der Mitte oder rochiere.",
      solution: "b1c3",
      success: "Richtig! Du bringst etwas Neues ins Spiel, statt Zeit zu verlieren.",
    },
  },
  {
    id: "dame",
    title: "Die Dame nicht zu früh",
    slides: [
      { fen: QH5, arrows: [{ from: "h5", to: "f7" }], title: "Die Dame will früh raus",
        text: "Die Dame ist die stärkste Figur. Gerade deshalb muss sie fliehen, sobald eine schwächere Figur sie angreift." },
      { fen: QCHASE, arrows: [{ from: "c6", to: "d4" }], title: "Gejagt",
        text: "Schwarz hat die Dame mit einem Bauern und dem Springer vertrieben und dabei Figuren entwickelt. Jetzt droht der Springer schon wieder." },
      { fen: SCAND, squares: ["d5"], title: "Das gilt auch für den Gegner",
        text: "Holt der Gegner seine Dame früh in die Mitte, greif sie mit einer neuen Figur an. So entwickelst du dich und er verliert Zeit." },
    ],
    task: {
      fen: SCAND,
      prompt: "Schwarz hat die Dame früh geholt. Entwickle eine Figur und greif die Dame dabei an.",
      accept: ["b1c3"],
      wrong: {
        g1f3: "Ein guter Entwicklungszug – aber die Dame wird nicht angegriffen. Welcher Springer trifft d5?",
        d2d4: "Gut für die Mitte, aber keine Figur kommt raus und die Dame bleibt stehen.",
        d1g4: "Jetzt holst du selbst die Dame zu früh raus. Entwickle lieber eine Figur.",
      },
      wrongDefault: "Suche einen Springer- oder Läuferzug, der die Dame auf d5 angreift.",
      solution: "b1c3",
      success: "Perfekt! Der Springer ist entwickelt, und die Dame muss schon wieder fliehen.",
    },
  },
];

const KEY = "lessonsDone";

export async function loadLessonsDone(): Promise<string[]> {
  return [...((await getMeta<string[]>(KEY)) ?? [])];
}

export async function markLessonDone(id: string): Promise<void> {
  const done = await loadLessonsDone();
  if (!done.includes(id)) await putMeta(KEY, [...done, id]);
}

/** Sicherung zusammenführen: erledigte Lektionen beider Seiten bleiben. */
export async function restoreLessonsDone(ids: unknown): Promise<void> {
  if (!Array.isArray(ids)) return;
  const done = await loadLessonsDone();
  const merged = [...new Set([...done, ...ids.filter((x): x is string => typeof x === "string")])];
  if (merged.length !== done.length) await putMeta(KEY, merged);
}
