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
  "Semi-Slav Defense": "Halbslawische Verteidigung",
  "Tarrasch Defense": "Tarrasch-Verteidigung",
  "Queen's Indian Defense": "Damenindische Verteidigung",
  "Vienna Gambit": "Wiener Gambit",
  "Four Knights Game": "Vierspringerspiel",
  "Queen's Pawn Game": "Damenbauernspiel",
  "Bogo-Indian Defense": "Bogoindische Verteidigung",
  "Zukertort Opening": "Zukertort-Eröffnung",
  "Nimzowitsch Defense": "Nimzowitsch-Verteidigung",
  "Bishop's Opening": "Läufereröffnung",
  "Benoni Defense": "Benoni-Verteidigung",
  "Nimzo-Indian Defense": "Nimzowitsch-Indische Verteidigung",
  "Catalan Opening": "Katalanische Eröffnung",
  "Philidor Defense": "Philidor-Verteidigung",
  "Alekhine Defense": "Aljechin-Verteidigung",
  "King's Indian Attack": "Königsindischer Angriff",
  "Grünfeld Defense": "Grünfeld-Indische Verteidigung",
  "Réti Opening": "Réti-Eröffnung",
};

/** Beschreibende Namen, die keine der Regeln unten richtig trifft. */
const VARIANT_NAMES: Record<string, string> = {
  "Open Defense": "Offene Verteidigung",
  "Sicilian Variation": "Sizilianische Variante",
  "Accelerated Averbakh Variation": "Beschleunigte Averbakh-Variante",
  "Accelerated Dragon": "Beschleunigter Drache",
  "Hyperaccelerated Dragon": "Hyperbeschleunigter Drache",
  "Dragon Variation": "Drachenvariante",
  "Accelerated London System": "Beschleunigtes London-System",
  "Accelerated Move Order": "Beschleunigte Zugfolge",
  "Accelerated Panov Attack": "Beschleunigter Panov-Angriff",
  "Advance System": "Vorstoß-System",
  "Advance Variation": "Vorstoßvariante",
  "Exchange Variation": "Abtauschvariante",
  "Exchange Line": "Abtauschvariante",
  "Delayed Exchange Variation": "Verzögerte Abtauschvariante",
  "Makogonov Exchange Variation": "Abtauschvariante nach Makogonov",
  "Central Exchange": "Abtausch im Zentrum",
  "Classical Variation": "Klassische Variante",
  "Semi-Classical Variation": "Halbklassische Variante",
  "Classical Main Line": "Klassische Hauptvariante",
  "Classical Fianchetto": "Klassisches Fianchetto",
  "Main Line": "Hauptvariante",
  "Delayed Alapin Variation": "Verzögerte Alapin-Variante",
  "Delayed Keres Attack": "Verzögerter Keres-Angriff",
  "Anti-Fried Liver Defense": "Verteidigung gegen den Fegatello-Angriff",
  "Fried Liver Attack": "Fegatello-Angriff",
  "Scotch Invitation Declined": "Schottische Einladung (abgelehnt)",
  "Scotch Gambit": "Schottisches Gambit",
  "Austrian Attack": "Österreichischer Angriff",
  "Austrian Defense": "Österreichische Verteidigung",
  "English Attack": "Englischer Angriff",
  "Yugoslav Attack": "Jugoslawischer Angriff",
  "Yugoslav System": "Jugoslawisches System",
  "Yugoslav Variation": "Jugoslawische Variante",
  "Hungarian Defense": "Ungarische Verteidigung",
  "Hungarian Variation": "Ungarische Variante",
  "French Variation": "Französische Variante",
  "Franco-Sicilian Defense": "Französisch-Sizilianische Verteidigung",
  "Franco-Sicilian Variation": "Französisch-Sizilianische Variante",
  "Italian Variation": "Italienische Variante",
  "Italian Four Knights Variation": "Italienisches Vierspringerspiel",
  "Four Knights Variation": "Vierspringervariante",
  "Three Knights Variation": "Dreispringervariante",
  "Two Knights Defense": "Zweispringerspiel im Nachzug",
  "Two Knights Variation": "Zweispringervariante",
  "Two Knights Attack": "Zweispringerangriff",
  "Knight Attack": "Springerangriff",
  "Knight Defense": "Springerverteidigung",
  "Knight Variation": "Springervariante",
  "Knight Sacrifice Line": "Variante mit Springeropfer",
  "Queen's Knight": "Damenspringer",
  "Queen's Knight Variation": "Damenspringer-Variante",
  "King's Knight Variation": "Königsspringer-Variante",
  "Queen Attack": "Damenangriff",
  "Queen Fianchetto Variation": "Damenfianchetto-Variante",
  "King's Indian Attack": "Königsindischer Angriff",
  "King's Pawn Line": "Königsbauern-Variante",
  "King March Line": "Variante mit Königswanderung",
  "Kingside Variation": "Königsflügel-Variante",
  "Four Pawns Attack": "Vierbauernangriff",
  "Bishop Check Line": "Variante mit Läuferschach",
  "Bishop Sacrifice Line": "Variante mit Läuferopfer",
  "Extended Bishop Swap": "Erweiterter Läufertausch",
  "Modern Bishop's Opening": "Moderne Läufereröffnung",
  "Modern Defense": "Moderne Verteidigung",
  "Modern Line": "Moderne Variante",
  "Modern Variation": "Moderne Variante",
  "Modern Variations": "Moderne Varianten",
  "Normal": "Übliche Fortsetzung",
  "Normal Attack": "Üblicher Angriff",
  "Normal Defense": "Übliche Verteidigung",
  "Normal Line": "Übliche Variante",
  "Normal System": "Übliches System",
  "Normal Variation": "Übliche Variante",
  "Traditional": "Traditionelle Fortsetzung",
  "Traditional Line": "Traditionelle Variante",
  "Traditional System": "Traditionelles System",
  "Traditional Variation": "Traditionelle Variante",
  "Closed": "Geschlossene Variante",
  "Closed Variation": "Geschlossene Variante",
  "Open": "Offene Variante",
  "Open System": "Offenes System",
  "Open Variation": "Offene Variante",
  "Old Sicilian": "Alt-Sizilianisch",
  "Reversed Spanish": "Spanisch mit vertauschten Farben",
  "Pseudo-Scandinavian": "Pseudo-Skandinavisch",
  "Pseudo-Slav": "Pseudo-Slawisch",
  "Scandinavian Variation": "Skandinavische Variante",
  "Semi-Tarrasch Defense": "Semi-Tarrasch-Verteidigung",
  "Rare Defenses": "Seltene Verteidigungen",
  "Symmetrical Line": "Symmetrische Variante",
  "Sharp Line": "Scharfe Variante",
  "Quiet Variation": "Ruhige Variante",
  "Slow Variation": "Langsame Variante",
  "Positional Defense": "Positionelle Verteidigung",
  "Positional Variation": "Positionelle Variante",
  "Primitive Pillsbury Variation": "Einfache Pillsbury-Variante",
  "Dynamic Attack": "Dynamischer Angriff",
  "Center Attack": "Zentrumsangriff",
  "Wing Gambit": "Flügelgambit",
  "Standard Development": "Übliche Entwicklung",
  "Double Fianchetto": "Doppel-Fianchetto",
  "Double Gambit Accepted": "Doppelgambit (angenommen)",
  "Double Pawn Sacrifice": "Doppeltes Bauernopfer",
  "Endgame Variation": "Endspielvariante",
  "Intermezzo Variation": "Variante mit Zwischenzug",
  "Retreat Variation": "Rückzugsvariante",
  "Fingerslip Variation": "Fingerslip-Variante",
  "Pin Defense": "Fesselungsverteidigung",
  "Argentine Variation": "Argentinische Variante",
  "Baltic Defense": "Baltische Verteidigung",
  "Czech Variation": "Tschechische Variante",
  "London Defense": "Londoner Verteidigung",
  "Mediterranean Defense": "Mittelmeer-Verteidigung",
  "Moscow Variation": "Moskauer Variante",
  "Anti-Moscow Gambit": "Anti-Moskauer Gambit",
  "Vienna Gambit": "Wiener Gambit",
  "Vienna Hybrid": "Wiener Mischform",
  "Vienna Variation": "Wiener Variante",
  "Paris Defense": "Pariser Verteidigung",
  "Swiss Variation": "Schweizer Variante",
  "Westphalian Variation": "Westfälische Variante",
  "Valencian Variation": "Valencianische Variante",
  "Orthodox Defense": "Orthodoxe Verteidigung",
  "Orthodox Variation": "Orthodoxe Variante",
  "Cambridge Springs Defense": "Cambridge-Springs-Verteidigung",
  "Lasker Trap": "Lasker-Falle",
  "Maróczy Bind": "Maróczy-Aufbau",
  "Panov Transfer": "Übergang zu Panov",
  "Bg4 Line": "Variante mit Lg4",
  "Bayonet Attack": "Bajonett-Angriff",
  "Endgame Offer": "Endspielangebot",
  "Nc6 Defense": "Verteidigung mit Sc6",
  "Slav Gambit": "Slawisches Gambit",
  "Icelandic-Palme Gambit": "Isländisches Palme-Gambit",
  "Portuguese Gambit": "Portugiesisches Gambit",
  "Chameleon Variation": "Chamäleon-Variante",
  "Nimzo-American Variation": "Nimzo-Amerikanische Variante",
};

/** Endwörter, die hinter einem Personen- oder Ortsnamen stehen. */
const SUFFIXES: Record<string, string> = {
  Variation: "Variante",
  Line: "Variante",
  Defense: "Verteidigung",
  Attack: "Angriff",
  Counterattack: "Gegenangriff",
  Gambit: "Gambit",
  Countergambit: "Gegengambit",
  System: "System",
  Formation: "Aufbau",
};

const PIECES: Record<string, string> = { N: "S", B: "L", R: "T", Q: "D" };

/** Ein Teil zwischen zwei Kommas. Reine Personennamen bleiben, wie sie sind. */
function germanPart(part: string): string {
  const known = VARIANT_NAMES[part] ?? MAIN_NAMES[part];
  if (known) return known;

  if (part.startsWith("with ")) {
    return `mit ${germanPart(part.slice(5)).replace(/^([NBRQ])(?=[a-h])/, p => PIECES[p])}`;
  }
  const answer = / (Accepted|Declined)$/.exec(part);
  if (answer) {
    return `${germanPart(part.slice(0, answer.index))} (${answer[1] === "Accepted" ? "angenommen" : "abgelehnt"})`;
  }
  const words = part.split(" ");
  const suffix = SUFFIXES[words[words.length - 1]];
  if (!suffix || words.length === 1) return part;
  // „Greco's Attack“ → „Greco-Angriff“
  return [...words.slice(0, -1), suffix].join("-").replace(/'s-/g, "-");
}

export function germanName(name: string): string {
  if (name === "") return "";

  const colon = name.indexOf(":");
  if (colon >= 0) {
    const main = name.slice(0, colon);
    return `${MAIN_NAMES[main] ?? germanVariant(main)}: ${germanVariant(name.slice(colon + 1).trim())}`;
  }
  return MAIN_NAMES[name] ?? germanVariant(name);
}

/** Übersetzt nur den Variantenteil („Classical Variation, Giuoco Pianissimo“). */
export function germanVariant(variant: string): string {
  if (variant.includes(":")) return germanName(variant);
  return variant.split(", ").map(germanPart).join(", ");
}
