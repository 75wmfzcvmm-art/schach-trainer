const MAIN_NAMES: Record<string, string> = {
  "Italian Game": "Italienische Partie",
  "Sicilian Defense": "Sizilianische Verteidigung",
  "French Defense": "Französische Verteidigung",
  "Caro-Kann Defense": "Caro-Kann-Verteidigung",
  "London System": "London-System",
  "Queen's Gambit": "Damengambit",
  "Queen's Gambit Declined": "Abgelehntes Damengambit",
  "Queen's Gambit Accepted": "Angenommenes Damengambit",
  "Scotch Game": "Schottische Partie",
  "Vienna Game": "Wiener Partie",
  "Scandinavian Defense": "Skandinavische Verteidigung",
  "Slav Defense": "Slawische Verteidigung",
  "King's Indian Defense": "Königsindische Verteidigung",
  "Ruy Lopez": "Spanische Partie",
  "King's Gambit": "Königsgambit",
  "Two Knights Defense": "Zweispringerspiel im Nachzug",
  "Petrov's Defense": "Russische Verteidigung",
  "Pirc Defense": "Pirc-Verteidigung",
  "English Opening": "Englische Eröffnung",
  "Dutch Defense": "Holländische Verteidigung",
  "Nimzo-Indian Defense": "Nimzowitsch-Indische Verteidigung",
};

const VARIANT_WORDS: Record<string, string> = {
  "Advance Variation": "Vorstoßvariante",
  "Exchange Variation": "Abtauschvariante",
  "Classical Variation": "Klassische Variante",
  "Main Line": "Hauptvariante",
  Variation: "Variante",
  Defense: "Verteidigung",
};

export function germanName(name: string): string {
  if (name === "") return "";

  const colon = name.indexOf(":");
  if (colon < 0) return MAIN_NAMES[name] ?? name;

  return `${MAIN_NAMES[name.slice(0, colon)] ?? name.slice(0, colon)}:${germanVariant(name.slice(colon + 1))}`;
}

/** Übersetzt nur den Variantenteil („Classical Variation, Giuoco Pianissimo“). */
export function germanVariant(variant: string): string {
  // Bekannte Eröffnungsnamen auch im Variantenteil übersetzen (längste zuerst, damit „Queen's Gambit Declined“ vor „Queen's Gambit“ greift)
  let rest = variant;
  for (const en of Object.keys(MAIN_NAMES).sort((a, b) => b.length - a.length)) rest = rest.split(en).join(MAIN_NAMES[en]);
  return rest
    .replace(/\bAdvance Variation\b/g, VARIANT_WORDS["Advance Variation"])
    .replace(/\bExchange Variation\b/g, VARIANT_WORDS["Exchange Variation"])
    .replace(/\bClassical Variation\b/g, VARIANT_WORDS["Classical Variation"])
    .replace(/\bMain Line\b/g, VARIANT_WORDS["Main Line"])
    .replace(/\b([\w'-]+) Variation\b/g, "$1-Variante")
    .replace(/\bVariation\b/g, VARIANT_WORDS.Variation)
    .replace(/\bDefense\b/g, VARIANT_WORDS.Defense);
}
