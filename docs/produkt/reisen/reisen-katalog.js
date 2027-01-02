/* Daten der übrigen Reisen. Zahlen aus den Paketen (2026-12-13), Karte aus karte.js */
REISEN["alapin-weiss"] = buildJourney({
  title: "Sizilianisch: Alapin",
  side: "mit Weiß",
  from: "Rund um Sizilien",
  terrain: "strand",
  sides: ["r", "l", "r", "r", "l", "r"],
  traveller: "bauerDreirad",
  total: 107,
  places: [
    {"id": "trapani", "name": "Trapani", "at": 9, "learn": ["Alapin-Variante"], "fact": "Hier wird Salz aus dem Meer gewonnen, mit alten Windmühlen."},
    {"id": "agrigent", "name": "Agrigent", "at": 18, "learn": ["Alapin-Variante"], "fact": "Die griechischen Tempel sind über 2400 Jahre alt."},
    {"id": "ragusa", "name": "Ragusa", "at": 39, "learn": ["Alapin-Variante"], "fact": "Die Altstadt liegt auf einem Hügel voller Treppen."},
    {"id": "noto", "name": "Noto", "at": 60, "learn": ["Alapin-Variante"], "fact": "Nach einem Erdbeben wurde die Stadt 1693 neu geplant."},
    {"id": "syrakus", "name": "Syrakus", "at": 81, "learn": ["Alapin-Variante"], "fact": "Hier lebte der Mathematiker Archimedes."},
    {"id": "catania", "name": "Catania", "at": 102, "learn": ["Alapin-Variante"], "fact": "Das Wahrzeichen ist ein Elefant aus Lavastein."},
  ],
});

REISEN["sizilianisch-schwarz"] = buildJourney({
  title: "Sizilianische Verteidigung",
  side: "mit Schwarz",
  from: "Von Palermo zum Ätna",
  terrain: "kueste",
  sides: ["r", "l", "r", "r"],
  traveller: "springerBoot",
  total: 82,
  places: [
    {"id": "palermo", "name": "Palermo", "at": 19, "learn": ["Modern Variations"], "fact": "Palermo ist die Hauptstadt Siziliens."},
    {"id": "cefalu", "name": "Cefalù", "at": 53, "learn": ["Modern Variations"], "fact": "Über dem Strand ragt ein riesiger Felsen auf."},
    {"id": "taormina", "name": "Taormina", "at": 66, "learn": ["Modern Variations", "Bowdler Attack"], "fact": "Vom antiken Theater sieht man Meer und Vulkan."},
    {"id": "aetna", "name": "Ätna", "greet": "am Ätna", "at": 78, "unlock": 1200, "learn": ["Bowdler Attack", "Delayed Alapin-Variante, with d6", "Alapin-Variante", "Smith-Morra Gambit"], "fact": "Der Ätna ist der höchste aktive Vulkan Europas."},
  ],
});

REISEN["franzoesisch-vorstoss-weiss"] = buildJourney({
  title: "Französisch: Vorstoß",
  side: "mit Weiß",
  from: "Die Rhône hinunter ans Meer",
  seaEnd: true,
  decor: ["baeume"],
  terrain: "fluss",
  sides: ["r", "l", "r", "l", "r"],
  traveller: "bauerHausboot",
  total: 88,
  places: [
    {"id": "lyon", "name": "Lyon", "at": 13, "learn": ["Vorstoßvariante"], "fact": "In Lyon fließen Rhône und Saône zusammen."},
    {"id": "avignon", "name": "Avignon", "at": 30, "learn": ["Vorstoßvariante"], "fact": "Die berühmte Brücke endet mitten im Fluss."},
    {"id": "arles", "name": "Arles", "at": 46, "learn": ["Vorstoßvariante"], "fact": "Die römische Arena steht seit fast 2000 Jahren."},
    {"id": "marseille", "name": "Marseille", "at": 65, "learn": ["Vorstoßvariante, Hauptvariante"], "fact": "Der alte Hafen ist das Herz der Stadt."},
    {"id": "nizza", "name": "Nizza", "at": 84, "unlock": 1000, "learn": ["Vorstoßvariante, Hauptvariante", "Vorstoßvariante, Paulsen Attack"], "fact": "Die Promenade führt kilometerlang am Meer entlang."},
  ],
});

REISEN["franzoesisch-schwarz"] = buildJourney({
  title: "Französische Verteidigung",
  side: "mit Schwarz",
  from: "Von Paris zum Atlantik",
  seaFrom: 2,
  terrain: "strand",
  sides: ["r", "l", "r", "l", "r"],
  traveller: "bauerRad",
  total: 89,
  places: [
    {"id": "paris", "name": "Paris", "at": 15, "learn": ["Grundstellung"], "fact": "Der Eiffelturm war zuerst nur für eine Ausstellung gedacht."},
    {"id": "rouen", "name": "Rouen", "at": 33, "learn": ["Grundstellung", "Abtauschvariante"], "fact": "Die große Uhr hängt in einem Torbogen über der Straße."},
    {"id": "etretat", "name": "Étretat", "at": 50, "unlock": 1000, "learn": ["Abtauschvariante", "Vorstoßvariante, Euwe-Variante"], "fact": "Der Felsbogen sieht aus wie ein trinkender Elefant."},
    {"id": "montsaintmichel", "name": "Mont-Saint-Michel", "greet": "am Mont-Saint-Michel", "at": 68, "unlock": 1000, "learn": ["Vorstoßvariante, Euwe-Variante", "Knight-Variante"], "fact": "Bei Flut ist der Berg fast eine Insel."},
    {"id": "saintmalo", "name": "Saint-Malo", "at": 85, "unlock": 1200, "learn": ["Knight-Variante", "Vorstoßvariante, Nimzowitsch System", "Steinitz Attack"], "fact": "Auf der Stadtmauer kann man rund um die Altstadt gehen."},
  ],
});

REISEN["carokann-vorstoss-weiss"] = buildJourney({
  title: "Caro-Kann: Vorstoß",
  side: "mit Weiß",
  from: "Vom Dorf zur Königsburg",
  theme: "mittelalter",
  decor: ["baeume"],
  terrain: "land",
  sides: ["r", "l", "r", "l", "r", "l"],
  traveller: "bauerPferd",
  total: 119,
  places: [
    {"id": "dorf", "name": "Bauerndorf", "greet": "im Bauerndorf", "at": 5, "learn": ["Vorstoßvariante, Short-Variante"], "fact": "Jede große Reise beginnt mit einem kleinen Bauern."},
    {"id": "muehle", "name": "Alte Mühle", "greet": "an der alten Mühle", "at": 10, "learn": ["Vorstoßvariante, Short-Variante"], "fact": "Wassermühlen mahlten im Mittelalter das Korn."},
    {"id": "markt", "name": "Marktstadt", "greet": "in der Marktstadt", "at": 34, "learn": ["Vorstoßvariante, Short-Variante"], "fact": "Auf Märkten trafen sich Händler aus vielen Ländern."},
    {"id": "turnier", "name": "Turnierplatz", "greet": "auf dem Turnierplatz", "at": 58, "learn": ["Vorstoßvariante, Short-Variante", "Vorstoßvariante, Botvinnik-Carls Verteidigung"], "fact": "Ritter übten im Turnier mit stumpfen Lanzen."},
    {"id": "kloster", "name": "Klosterbibliothek", "greet": "in der Klosterbibliothek", "at": 86, "learn": ["Vorstoßvariante, Botvinnik-Carls Verteidigung"], "fact": "Bücher wurden früher von Hand abgeschrieben."},
    {"id": "burg", "name": "Königsburg", "greet": "auf der Königsburg", "at": 114, "unlock": 1000, "learn": ["Vorstoßvariante, Botvinnik-Carls Verteidigung", "Vorstoßvariante"], "fact": "Hier wird aus dem Bauern ein Ritter."},
  ],
});

REISEN["carokann-schwarz"] = buildJourney({
  title: "Caro-Kann-Verteidigung",
  side: "mit Schwarz",
  from: "Durch das Drachenland",
  theme: "maerchen",
  decor: ["baeume"],
  terrain: "land",
  sides: ["r", "l", "r", "l"],
  traveller: "laeuferDrache",
  total: 85,
  places: [
    {"id": "pilzdorf", "name": "Pilzdorf", "greet": "im Pilzdorf", "at": 24, "learn": ["Abtauschvariante"], "fact": "Hier wohnen die Wichtel unter roten Hüten."},
    {"id": "zauberwald", "name": "Zauberwald", "greet": "im Zauberwald", "at": 40, "learn": ["Abtauschvariante", "Grundstellung"], "fact": "Nachts leuchten hier die Bäume."},
    {"id": "drachenberg", "name": "Drachenberg", "greet": "am Drachenberg", "at": 61, "unlock": 1000, "learn": ["Grundstellung", "Klassische Variante", "Hillbilly Attack"], "fact": "Der Drache bewacht seinen Schatz, aber er mag Besuch."},
    {"id": "wolkenschloss", "name": "Wolkenschloss", "greet": "im Wolkenschloss", "at": 81, "unlock": 1400, "learn": ["Hillbilly Attack", "Vorstoßvariante", "Two Knights Attack, Mindeno-Variante", "Vorstoßvariante, Short-Variante"], "fact": "Von hier oben sieht man das ganze Drachenland."},
  ],
});

REISEN["damengambit-weiss"] = buildJourney({
  title: "Damengambit",
  side: "mit Weiß",
  from: "Durch das Reich der Königin",
  theme: "rosen",
  decor: ["baeume", "seen"],
  terrain: "land",
  sides: ["r", "l", "r", "l", "r"],
  traveller: "dameKutsche",
  total: 112,
  places: [
    {"id": "rosentor", "name": "Rosentor", "greet": "am Rosentor", "at": 21, "learn": ["Marshall Verteidigung"], "fact": "Wer hier eintritt, ist Gast der Königin."},
    {"id": "seerosen", "name": "Seerosensee", "greet": "am Seerosensee", "at": 35, "learn": ["Marshall Verteidigung"], "fact": "Die Blätter tragen sogar eine Schachfigur."},
    {"id": "spiegelgarten", "name": "Heckenlabyrinth", "greet": "im Heckenlabyrinth", "at": 49, "learn": ["Marshall Verteidigung", "Normal-Variante"], "fact": "Wer einen Plan hat, findet den Weg."},
    {"id": "kristall", "name": "Kristallgrotte", "greet": "in der Kristallgrotte", "at": 78, "unlock": 1000, "learn": ["Normal-Variante", "Queen's Knight-Variante"], "fact": "Jeder Kristall funkelt in einer anderen Farbe."},
    {"id": "damenschloss", "name": "Damenschloss", "greet": "im Damenschloss", "at": 107, "unlock": 1200, "learn": ["Queen's Knight-Variante", "Abtauschvariante, Positional-Variante", "Modern Line", "Rosenthal-Variante"], "fact": "Die Königin hat dich schon erwartet."},
  ],
});

REISEN["damengambit-abgelehnt-schwarz"] = buildJourney({
  title: "Abgelehntes Damengambit",
  side: "mit Schwarz",
  from: "Durch das Winterreich",
  theme: "eis",
  decor: ["berge", "baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "dameSchlitten",
  total: 69,
  places: [
    {"id": "eiswald", "name": "Eiswald", "greet": "im Eiswald", "at": 16, "learn": ["Grundstellung"], "fact": "Unter dem Schnee schläft der Wald."},
    {"id": "frostdorf", "name": "Frostdorf", "greet": "im Frostdorf", "at": 33, "learn": ["Grundstellung"], "fact": "In jedem Fenster brennt ein warmes Licht."},
    {"id": "eispalast", "name": "Eispalast", "greet": "im Eispalast", "at": 66, "unlock": 1000, "learn": ["Grundstellung", "Three Knights-Variante", "Harrwitz Attack, Zweispringerspiel im Nachzug", "Normal Verteidigung"], "fact": "Die Mauern sind aus klarem Eis und halten jedem Angriff stand."},
  ],
});

REISEN["schottisch-weiss"] = buildJourney({
  title: "Schottische Partie",
  side: "mit Weiß",
  from: "Durch die Highlands",
  theme: "highland",
  decor: ["seen", "baeume"],
  terrain: "land",
  sides: ["r", "l", "r", "l", "r", "l"],
  traveller: "springerLok",
  total: 121,
  places: [
    {"id": "edinburgh", "name": "Edinburgh", "at": 6, "learn": ["Lolli-Variante"], "fact": "Die Burg steht auf einem erloschenen Vulkan."},
    {"id": "stirling", "name": "Stirling", "at": 12, "learn": ["Lolli-Variante"], "fact": "Die Burg bewachte den Weg in die Highlands."},
    {"id": "glencoe", "name": "Glencoe", "greet": "im Tal von Glencoe", "at": 38, "learn": ["Lolli-Variante"], "fact": "Das Tal wurde von Vulkanen und Gletschern geformt."},
    {"id": "glenfinnan", "name": "Glenfinnan", "at": 63, "learn": ["Lolli-Variante", "Steinitz Verteidigung"], "fact": "Über das Viadukt mit 21 Bögen fahren noch Dampfzüge."},
    {"id": "eileandonan", "name": "Eilean Donan", "greet": "auf Eilean Donan", "at": 89, "unlock": 1000, "learn": ["Steinitz Verteidigung", "Klassische Variante"], "fact": "Die Burg steht auf einer kleinen Insel."},
    {"id": "skye", "name": "Isle of Skye", "greet": "auf der Isle of Skye", "at": 115, "unlock": 1000, "learn": ["Klassische Variante", "Grundstellung"], "fact": "Die Felsnadel heißt Old Man of Storr."},
  ],
});

REISEN["wiener-weiss"] = buildJourney({
  title: "Wiener Partie",
  side: "mit Weiß",
  from: "Von Wien nach Salzburg",
  decor: ["baeume"],
  terrain: "fluss",
  sides: ["r", "l", "r", "l", "r"],
  traveller: "springerDampfer",
  total: 92,
  places: [
    {"id": "riesenrad", "name": "Wiener Riesenrad", "greet": "am Riesenrad", "at": 16, "learn": ["Mieses-Variante"], "fact": "Das Riesenrad dreht sich seit 1897."},
    {"id": "schoenbrunn", "name": "Schönbrunn", "at": 41, "learn": ["Mieses-Variante"], "fact": "Im Schlosspark liegt der älteste Zoo der Welt."},
    {"id": "duernstein", "name": "Dürnstein", "at": 65, "learn": ["Mieses-Variante", "Vienna Hybrid"], "fact": "Der blaue Kirchturm ist weithin zu sehen."},
    {"id": "hallstatt", "name": "Hallstatt", "at": 77, "unlock": 1000, "learn": ["Vienna Hybrid", "Anderssen Verteidigung", "Grundstellung"], "fact": "Hier wird seit Tausenden Jahren Salz abgebaut."},
    {"id": "salzburg", "name": "Salzburg", "at": 88, "unlock": 1400, "learn": ["Grundstellung", "Max Lange Verteidigung", "Stanley-Variante, Meitner-Mieses Gambit", "Vienna Hybrid, Hromádka-Variante"], "fact": "Hier wurde Mozart geboren."},
  ],
});

REISEN["slawisch-schwarz"] = buildJourney({
  title: "Slawische Verteidigung",
  side: "mit Schwarz",
  from: "Von Prag nach Bled",
  decor: ["berge", "baeume"],
  terrain: "land",
  sides: ["r", "l", "r", "l", "r"],
  traveller: "bauerBus",
  total: 103,
  places: [
    {"id": "prag", "name": "Prag", "at": 23, "learn": ["Grundstellung"], "fact": "Auf der Karlsbrücke stehen 30 Figuren."},
    {"id": "krakau", "name": "Krakau", "at": 44, "learn": ["Grundstellung"], "fact": "In den Tuchhallen wurde früher mit Stoffen gehandelt."},
    {"id": "tatra", "name": "Hohe Tatra", "greet": "in der Hohen Tatra", "at": 64, "learn": ["Grundstellung"], "fact": "Es ist das höchste Gebirge der Karpaten."},
    {"id": "ljubljana", "name": "Ljubljana", "at": 81, "unlock": 1000, "learn": ["Abtauschvariante", "Grundstellung"], "fact": "Vier grüne Drachen bewachen die Brücke."},
    {"id": "bled", "name": "Bled", "at": 98, "unlock": 1200, "learn": ["Grundstellung", "Anti-Moscow Gambit", "Normal-Variante", "Modern Line"], "fact": "Mitten im See steht eine Kirche auf einer Insel."},
  ],
});

REISEN["koenigsindisch-schwarz"] = buildJourney({
  title: "Königsindische Verteidigung",
  side: "mit Schwarz",
  from: "Durch das Land der Könige",
  theme: "wueste",
  decor: ["baeume"],
  terrain: "land",
  sides: ["r", "l", "r", "l"],
  traveller: "koenigZug",
  total: 84,
  places: [
    {"id": "udaipur", "name": "Udaipur", "at": 17, "learn": ["Grundstellung"], "fact": "Der weiße Palast scheint auf dem See zu schwimmen."},
    {"id": "jodhpur", "name": "Jodhpur", "at": 50, "learn": ["Grundstellung"], "fact": "Viele Häuser der Altstadt sind blau gestrichen."},
    {"id": "jaipur", "name": "Jaipur", "at": 65, "unlock": 1000, "learn": ["Grundstellung", "Normal-Variante, Rare Defenses", "Normal-Variante"], "fact": "Der Palast der Winde hat fast tausend kleine Fenster."},
    {"id": "agra", "name": "Agra", "at": 80, "unlock": 1200, "learn": ["Normal-Variante", "Zinnowitz-Variante", "Four Pawns Attack", "Petrosian-Variante, Stein Verteidigung"], "fact": "Das Taj Mahal ist aus weißem Marmor gebaut."},
  ],
});
