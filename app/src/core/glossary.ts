/** Begriffe, die im Anfänger-Modus in Gambis Erklärungen antippbar sind. `forms`: alle Wortformen (klein), die als ganzes Wort markiert werden. */
export interface GlossaryEntry { term: string; forms: string[]; text: string }

export const GLOSSARY: GlossaryEntry[] = [
  { term: "Zentrum", forms: ["zentrum", "zentrums", "mitte"],
    text: "die vier Felder in der Brettmitte (d4, e4, d5, e5). Wer sie beherrscht, hat mehr Platz für seine Figuren." },
  { term: "Entwickeln", forms: ["entwickeln", "entwickelt", "entwickelst", "entwicklung", "entwicklungszug"],
    text: "Springer und Läufer von der Grundreihe ins Spiel bringen, damit sie mitkämpfen können." },
  { term: "Rochade", forms: ["rochade", "rochiert", "rochieren", "rochierst"],
    text: "König zieht zwei Felder zur Seite, der Turm springt über ihn. Bringt den König in Sicherheit." },
  { term: "Tempo", forms: ["tempo", "tempi", "tempoverlust"],
    text: "ein Zug. Wer in der Eröffnung Tempi verliert, ist mit seiner Entwicklung hinterher." },
  { term: "Fesselung", forms: ["fesselung", "fesselt", "gefesselt", "fesseln"],
    text: "eine Figur darf nicht weg, weil sonst eine wertvollere Figur dahinter geschlagen wird." },
  { term: "Gabel", forms: ["gabel", "gabelt", "doppelangriff"],
    text: "eine Figur greift zwei gegnerische Figuren gleichzeitig an. Nur eine kann gerettet werden." },
  { term: "Abzug", forms: ["abzug", "abzugsschach", "abzugsangriff"],
    text: "eine Figur zieht weg und gibt dadurch die Linie einer anderen eigenen Figur frei, die nun angreift." },
  { term: "Gambit", forms: ["gambit", "gambits"],
    text: "man gibt in der Eröffnung freiwillig einen Bauern her, um schneller zu entwickeln oder anzugreifen." },
  { term: "Bauernstruktur", forms: ["bauernstruktur", "bauernkette"],
    text: "wie die Bauern beider Seiten stehen. Sie bestimmt, wo die Figuren gute Felder finden und welcher Plan passt." },
  { term: "Diagonale", forms: ["diagonale", "diagonalen"],
    text: "eine schräge Linie von Feldern. Läufer und Dame ziehen darauf." },
  { term: "Läuferpaar", forms: ["läuferpaar"],
    text: "beide Läufer noch auf dem Brett. Zusammen decken sie helle und dunkle Felder ab und sind sehr stark." },
  { term: "Opfer", forms: ["opfer", "opfert", "opfern", "geopfert"],
    text: "man gibt absichtlich Material her, um dafür einen Angriff oder einen anderen Vorteil zu bekommen." },
];

export type GlossaryPart = string | { word: string; term: string };

/** Teilt Text an den ersten ganzwortigen Vorkommen der Glossarbegriffe. */
export function splitGlossary(text: string): GlossaryPart[] {
  const found = new Set<string>();
  const parts: GlossaryPart[] = [];
  const word = /[\p{L}]+/gu;
  let cursor = 0;
  for (const match of text.matchAll(word)) {
    const value = match[0];
    const start = match.index;
    const end = start + value.length;
    if (start > 0 && /[\p{L}]/u.test(text[start - 1])) continue;
    if (end < text.length && /[\p{L}]/u.test(text[end])) continue;
    const entry = GLOSSARY.find(item => !found.has(item.term) && item.forms.some(form => form.toLocaleLowerCase("de") === value.toLocaleLowerCase("de")));
    if (!entry) continue;
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push({ word: text.slice(start, end), term: entry.term });
    cursor = end;
    found.add(entry.term);
  }
  if (cursor < text.length || parts.length === 0) parts.push(text.slice(cursor));
  return parts;
}
