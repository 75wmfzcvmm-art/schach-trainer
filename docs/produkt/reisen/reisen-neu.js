/* Die 14 Reisen vom Januar 2027 (je drei Orte, einer je Stufe). Zahlen aus den Paketen, Karte aus karte.js */
REISEN["spanisch-weiss"] = buildJourney({
  title: "Spanische Partie",
  side: "mit Weiß",
  from: "Von Madrid nach Sevilla",
  decor: ["baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "laeuferCabrio",
  total: 53,
  places: [
    {"id": "madrid", "name": "Madrid", "at": 19, "learn": ["Spanische Partie: Morphy-Verteidigung", "Spanische Partie: Morphy-Verteidigung, Caro-Variante", "Spanische Partie: Morphy-Verteidigung, Moderne Steinitz-Verteidigung", "Spanische Partie: Morphy-Verteidigung, Verzögerte klassische Verteidigung", "Spanische Partie: Berlin-Verteidigung, Anti-Berlin-Variante", "Spanische Partie: Steinitz-Verteidigung", "Spanische Partie: Klassische Variante, Central-Variante", "Spanische Partie: Bird-Variante", "Spanische Partie: Schliemann-Verteidigung", "Spanische Partie: Cozio-Verteidigung, Paulsen-Variante", "Spanische Partie: Fianchetto-Verteidigung"], "fact": "Durch das Tor Puerta de Alcalá kam man früher in die Stadt."},
    {"id": "toledo", "name": "Toledo", "at": 36, "learn": ["Spanische Partie: Morphy-Verteidigung, Arkhangelsk-Variante", "Spanische Partie: Morphy-Verteidigung, Møller-Variante", "Spanische Partie: Morphy-Verteidigung, Steinitz Deferred", "Spanische Partie: Morphy-Verteidigung, Caro-Variante", "Spanische Partie: Morphy-Verteidigung, Norwegian-Variante", "Spanische Partie: Berlin-Verteidigung, Anti-Berlin-Variante", "Spanische Partie: Berlin-Verteidigung, Hedgehog-Variante", "Spanische Partie: Steinitz-Verteidigung", "Spanische Partie: Klassische Variante, Central-Variante", "Spanische Partie: Bird-Variante", "Spanische Partie: Fianchetto-Verteidigung", "Spanische Partie: Berlin-Verteidigung, Anti-Berlin-Variante, Mortimer-Variante", "Spanische Partie: Cozio-Verteidigung, Paulsen-Variante"], "fact": "Auf drei Seiten umfließt der Tajo die Altstadt."},
    {"id": "sevilla", "name": "Sevilla", "at": 51, "learn": ["Spanische Partie: Geschlossene Variante, Martinez-Variante", "Spanische Partie: Offene Variante, Riga-Variante", "Spanische Partie: Morphy-Verteidigung, Neo-Arkhangelsk-Variante", "Spanische Partie: Morphy-Verteidigung, Caro-Variante", "Spanische Partie: Steinitz-Verteidigung", "Spanische Partie: Schliemann-Verteidigung", "Spanische Partie: Cozio-Verteidigung, Paulsen-Variante", "Spanische Partie: Geschlossene Variante, Pilnik-Variante", "Spanische Partie: Offene Variante", "Spanische Partie: Morphy-Verteidigung, Moderne Steinitz-Verteidigung", "Spanische Partie: Morphy-Verteidigung, Verzögerte klassische Verteidigung", "Spanische Partie: Berlin-Verteidigung, Anti-Berlin-Variante", "Spanische Partie: Klassische Variante, Central-Variante", "Spanische Partie: Morphy-Verteidigung, Norwegian-Variante"], "fact": "Die Giralda war früher ein Minarett, heute ist sie ein Glockenturm."},
  ],
});

REISEN["spanisch-schwarz"] = buildJourney({
  title: "Spanische Partie",
  side: "mit Schwarz",
  from: "Durch Andalusien",
  decor: ["baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "springerCabrio",
  total: 50,
  places: [
    {"id": "cordoba", "name": "Córdoba", "at": 16, "learn": ["Spanische Partie: Geschlossene Variante", "Spanische Partie: Morphy-Verteidigung, Mackenzie-Variante", "Spanische Partie: Abtauschvariante, Übliche Variante", "Spanische Partie: Morphy-Verteidigung, Anderssen-Variante", "Spanische Partie: Morphy-Verteidigung, Tarrasch-Variante", "Spanische Partie: Morphy-Verteidigung, Wormald-Angriff", "Spanische Partie: Morphy-Verteidigung, Bayreuth-Variante", "Spanische Partie: Morphy-Verteidigung, Jaffe-Gambit", "Spanische Partie: Abtauschvariante", "Spanische Partie: Abtauschvariante, Keres-Variante", "Spanische Partie: Morphy-Verteidigung"], "fact": "In der Mezquita tragen über 850 Säulen die rot-weißen Bögen."},
    {"id": "ronda", "name": "Ronda", "at": 30, "learn": ["Spanische Partie: Geschlossene Variante, Verzögerter Abtausch", "Spanische Partie: Geschlossene Variante, Morphy-Angriff", "Spanische Partie: Morphy-Verteidigung, Mackenzie-Variante", "Spanische Partie: Abtauschvariante, Übliche Variante", "Spanische Partie: Morphy-Verteidigung, Wormald-Angriff", "Spanische Partie: Morphy-Verteidigung, Bayreuth-Variante", "Spanische Partie: Abtauschvariante, Keres-Variante", "Spanische Partie: Abtauschvariante", "Spanische Partie: Morphy-Verteidigung", "Spanische Partie: Geschlossene Variante"], "fact": "Die Neue Brücke ist fast 100 Meter hoch."},
    {"id": "granada", "name": "Granada", "at": 48, "learn": ["Spanische Partie: Geschlossene Variante, Martinez-Variante", "Spanische Partie: Geschlossene Variante, Zentrumsangriff", "Spanische Partie: Geschlossene Variante, Worrall-Angriff, Variante mit später Rochade", "Spanische Partie: Geschlossene Variante", "Spanische Partie: Morphy-Verteidigung, Mackenzie-Variante", "Spanische Partie: Morphy-Verteidigung, Tarrasch-Variante", "Spanische Partie: Morphy-Verteidigung, Jaffe-Gambit", "Spanische Partie: Abtauschvariante", "Spanische Partie: Abtauschvariante, Alekhine-Variante", "Spanische Partie: Morphy-Verteidigung", "Spanische Partie: Geschlossene Variante, Chigorin-Verteidigung", "Spanische Partie: Geschlossene Variante, Pilnik-Variante", "Spanische Partie: Abtauschvariante, Alapin-Gambit", "Spanische Partie: Morphy-Verteidigung, Anderssen-Variante", "Spanische Partie: Geschlossene Variante, Rosen-Angriff"], "fact": "Die Alhambra liegt vor den Bergen der Sierra Nevada."},
  ],
});

REISEN["koenigsgambit-weiss"] = buildJourney({
  title: "Königsgambit",
  side: "mit Weiß",
  from: "Der Weg zum Thron",
  theme: "mittelalter",
  decor: ["baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "koenigPferd",
  total: 63,
  places: [
    {"id": "ritterlager", "name": "Ritterlager", "greet": "im Ritterlager", "at": 25, "learn": ["Königsgambit (angenommen): Königsspringer-Gambit", "Königsgambit (angenommen): Fischer-Verteidigung", "Königsgambit (angenommen): Moderne Verteidigung", "Königsgambit (angenommen): Schallopp-Verteidigung", "Königsgambit (angenommen): MacLeod-Verteidigung", "Königsgambit (angenommen): Cunningham-Verteidigung", "Königsgambit (abgelehnt): Klassische Variante", "Königsgambit (abgelehnt): Russische Verteidigung", "Königsgambit (angenommen): Becker-Verteidigung", "Königsgambit (abgelehnt): Falkbeer-Gegengambit, Charousek-Gambit", "Königsgambit (abgelehnt): Falkbeer-Gegengambit (angenommen)", "Königsgambit (abgelehnt): Damenspringer-Verteidigung", "Königsgambit", "Königsgambit (abgelehnt): Keene-Verteidigung", "Königsgambit (abgelehnt): Norwalde-Variante", "Königsgambit (abgelehnt): Falkbeer-Gegengambit, Staunton-Variante"], "fact": "Hier beginnt der Angriff auf den König."},
    {"id": "zugbruecke", "name": "Zugbrücke", "greet": "an der Zugbrücke", "at": 39, "learn": ["Königsgambit (abgelehnt): Klassische Variante", "Königsgambit (abgelehnt): Damenspringer-Verteidigung", "Königsgambit (angenommen): Königsspringer-Gambit", "Königsgambit (angenommen): MacLeod-Verteidigung", "Königsgambit (abgelehnt): Russische Verteidigung", "Königsgambit (angenommen): Abbazia-Verteidigung", "Königsgambit (abgelehnt): Falkbeer-Gegengambit (angenommen)", "Königsgambit", "Königsgambit (abgelehnt): Keene-Verteidigung", "Königsgambit (abgelehnt): Norwalde-Variante", "Königsgambit (angenommen): Cunningham-Verteidigung", "Königsgambit (angenommen): Fischer-Verteidigung"], "fact": "Wer schnell ist, kommt vor dem Gitter hinein."},
    {"id": "thronsaal", "name": "Thronsaal", "greet": "im Thronsaal", "at": 60, "learn": ["Königsgambit (angenommen): Fischer-Verteidigung", "Königsgambit (angenommen): Schallopp-Verteidigung", "Königsgambit (angenommen): MacLeod-Verteidigung", "Königsgambit (abgelehnt): Klassische Variante", "Königsgambit (abgelehnt): Klassische Variante, Euwe-Angriff", "Königsgambit (abgelehnt): Russische Verteidigung", "Königsgambit (angenommen): Becker-Verteidigung", "Königsgambit (abgelehnt): Falkbeer-Gegengambit, Charousek-Gambit (angenommen)", "Königsgambit (angenommen): Kieseritzky-Gambit, Kolisch-Verteidigung", "Königsgambit (angenommen): Kieseritzky-Gambit, Paulsen-Verteidigung", "Königsgambit (angenommen): Moderne Verteidigung", "Königsgambit (angenommen): Cunningham-Verteidigung", "Königsgambit (angenommen): Cunningham-Verteidigung, McCormick-Verteidigung", "Königsgambit (angenommen): Kieseritzky-Gambit, Berlin-Verteidigung", "Königsgambit (angenommen): Kieseritzky-Gambit, Long Whip"], "fact": "Am Ende gehört der Thron dir."},
  ],
});

REISEN["wiener-gambit-weiss"] = buildJourney({
  title: "Wiener Gambit",
  side: "mit Weiß",
  from: "Von Wien nach Innsbruck",
  decor: ["berge", "baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "bauerCabrio",
  total: 42,
  places: [
    {"id": "stephansdom", "name": "Stephansdom", "greet": "am Stephansdom", "at": 12, "learn": ["Wiener Partie: Wiener Gambit, Hauptvariante", "Wiener Partie: Wiener Gambit"], "fact": "Das bunte Dach hat rund 230.000 Ziegel."},
    {"id": "graz", "name": "Graz", "at": 22, "learn": ["Wiener Partie: Wiener Gambit", "Wiener Partie: Wiener Gambit, Hauptvariante"], "fact": "Am Uhrturm zeigt der große Zeiger die Stunden."},
    {"id": "innsbruck", "name": "Innsbruck", "at": 40, "learn": ["Wiener Partie: Wiener Gambit, Hauptvariante", "Wiener Partie: Wiener Gambit", "Wiener Partie: Wiener Gambit, Kaufmann-Variante"], "fact": "Das Goldene Dachl hat 2.657 vergoldete Schindeln."},
  ],
});

REISEN["katalanisch-weiss"] = buildJourney({
  title: "Katalanische Eröffnung",
  side: "mit Weiß",
  from: "Die Costa Brava entlang",
  terrain: "kueste",
  sides: ["r", "l", "r"],
  traveller: "laeuferBoot",
  total: 50,
  places: [
    {"id": "barcelona", "name": "Barcelona", "at": 16, "learn": ["Katalanische Eröffnung: Geschlossene Variante", "Katalanische Eröffnung: Offene Verteidigung", "Katalanische Eröffnung"], "fact": "An der Sagrada Família wird seit 1882 gebaut."},
    {"id": "tossa", "name": "Tossa de Mar", "at": 22, "learn": ["Katalanische Eröffnung: Offene Verteidigung", "Katalanische Eröffnung: Offene Verteidigung, Klassische Variante", "Katalanische Eröffnung: Geschlossene Variante"], "fact": "Die alte Stadtmauer steht direkt über dem Strand."},
    {"id": "cadaques", "name": "Cadaqués", "at": 48, "learn": ["Katalanische Eröffnung: Offene Verteidigung, Klassische Variante", "Katalanische Eröffnung: Geschlossene Variante, Traditionelle Variante", "Katalanische Eröffnung: Geschlossene Variante", "Katalanische Eröffnung: Offene Verteidigung, Alekhine-Variante", "Katalanische Eröffnung: Offene Verteidigung", "Bogoindische Verteidigung: Rückzugsvariante", "Benoni-Verteidigung: Fianchetto-Variante", "Katalanische Eröffnung", "Katalanische Eröffnung: Offene Verteidigung, Moderne scharfe Variante"], "fact": "Hier verbrachte der Maler Salvador Dalí viele Sommer."},
  ],
});

REISEN["englisch-weiss"] = buildJourney({
  title: "Englische Eröffnung",
  side: "mit Weiß",
  from: "Vom Steinkreis ans Meer",
  decor: ["baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "laeuferTaxi",
  total: 60,
  places: [
    {"id": "stonehenge", "name": "Stonehenge", "at": 25, "learn": ["Englische Eröffnung: Königsenglische Variante, Zweispringervariante, Drache mit vertauschten Farben", "Englische Eröffnung: Carls-Bremen-System", "Englische Eröffnung: Königsenglische Variante, Sizilianisch mit vertauschten Farben", "Englische Eröffnung: Symmetrische Variante, Zweispringerspiel, Fianchetto-Variante", "Englische Eröffnung: Königsenglische Variante, Zweispringervariante, Smyslov-System", "Englische Eröffnung: Königsenglische Variante, Geschlossenes Sizilianisch mit vertauschten Farben", "Englische Eröffnung: Königsenglische Variante, Kramnik-Schirow-Gegenangriff", "Englische Eröffnung: Anglo-Indian-Verteidigung, Hedgehog-System", "Englische Eröffnung: Anglo-Indian-Verteidigung, Damenspringer-Variante", "Englische Eröffnung: Anglo-Grünfeld-Verteidigung", "Englische Eröffnung: Symmetrische Variante, Fianchetto-Variante", "Englische Eröffnung: Agincourt-Verteidigung", "Englische Eröffnung: Caro-Kann-Defensive-System", "Englische Eröffnung: Great-Snake-Variante", "Englische Eröffnung: Anglo-Skandinavische Verteidigung, Malvinas-Variante", "Englische Eröffnung: Anglo-Skandinavische Verteidigung, Schulz-Gambit"], "fact": "Die Steine stehen seit mehr als 4000 Jahren."},
    {"id": "windsor", "name": "Windsor", "at": 36, "learn": ["Englische Eröffnung: Anglo-Skandinavische Verteidigung, Schulz-Gambit", "Englische Eröffnung: Königsenglische Variante, Kramnik-Schirow-Gegenangriff", "Englische Eröffnung: Königsenglische Variante, Sizilianisch mit vertauschten Farben", "Englische Eröffnung: Anglo-Indian-Verteidigung, Hedgehog-System", "Englische Eröffnung: Great-Snake-Variante", "Englische Eröffnung: Anglo-Skandinavische Verteidigung, Malvinas-Variante", "Englische Eröffnung: Königsenglische Variante, Zweispringervariante, Drache mit vertauschten Farben", "Englische Eröffnung: Symmetrische Variante, Zweispringerspiel, Fianchetto-Variante", "Englische Eröffnung: Symmetrische Variante, Fianchetto-Variante", "Englische Eröffnung: Carls-Bremen-System"], "fact": "Das Schloss ist seit über 900 Jahren bewohnt."},
    {"id": "dover", "name": "Dover", "at": 57, "learn": ["Englische Eröffnung: Königsenglische Variante, Zweispringervariante, Drache mit vertauschten Farben", "Englische Eröffnung: Carls-Bremen-System", "Englische Eröffnung: Königsenglische Variante, Sizilianisch mit vertauschten Farben", "Englische Eröffnung: Königsenglische Variante, Zweispringervariante, Smyslov-System", "Englische Eröffnung: Anglo-Indian-Verteidigung, Anglo-Grünfeld-Variante", "Englische Eröffnung: Symmetrische Variante, Zweispringerspiel, Fianchetto-Variante", "Englische Eröffnung: Symmetrische Variante, Mecking-Variante", "Englische Eröffnung: Symmetrische Variante, Dreispringerspiel, Fianchetto-Variante", "Englische Eröffnung: Anglo-Indian-Verteidigung, Hedgehog-System", "Englische Eröffnung: Symmetrische Variante, Rubinstein-Variante", "Englische Eröffnung: Agincourt-Verteidigung", "Tarrasch-Verteidigung: Prague-Variante, Hauptvariante", "Englische Eröffnung: Caro-Kann-Defensive-System", "Englische Eröffnung: Königsenglische Variante, Vierspringervariante, Fianchetto-Variante, mit Sb6", "Englische Eröffnung: Königsenglische Variante, Taimanov-Variante"], "fact": "Die weißen Klippen bestehen aus Kreide."},
  ],
});

REISEN["koenigsindischer-angriff-weiss"] = buildJourney({
  title: "Königsindischer Angriff",
  side: "mit Weiß",
  from: "Durch Indiens Süden",
  theme: "wueste",
  decor: ["baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "koenigElefant",
  total: 54,
  places: [
    {"id": "mumbai", "name": "Mumbai", "at": 25, "learn": ["Zukertort-Eröffnung: Ross-Gambit", "Königsindischer Angriff: Omega-Delta-Gambit", "Zukertort-Eröffnung: Black-Mustang-Verteidigung", "Königsindischer Angriff, mit e6", "Königsindischer Angriff", "Königsindischer Angriff: Jugoslawische Variante", "Königsindischer Angriff, mit Lf5", "Königsindischer Angriff: Französische Variante", "Königsindischer Angriff: Keres-Variante", "Königsindischer Angriff: Symmetrische Verteidigung", "Zukertort-Eröffnung", "Zukertort-Eröffnung: Einladung zu Sizilianisch", "Zukertort-Eröffnung: Kingside Fianchetto", "Zukertort-Eröffnung: Einladung zum Damengambit", "Zukertort-Eröffnung: Einladung zu Pirc"], "fact": "Das „Tor zu Indien“ steht direkt am Meer."},
    {"id": "hampi", "name": "Hampi", "at": 41, "learn": ["Königsindischer Angriff: Keres-Variante", "Zukertort-Eröffnung", "Zukertort-Eröffnung: Einladung zu Sizilianisch", "Zukertort-Eröffnung: Einladung zum Damengambit", "Zukertort-Eröffnung: Einladung zu Pirc", "Zukertort-Eröffnung: Black-Mustang-Verteidigung", "Königsindischer Angriff", "Zukertort-Eröffnung: Kingside Fianchetto", "Königsindischer Angriff, mit e6"], "fact": "Der steinerne Wagen ist in Wirklichkeit ein Tempel."},
    {"id": "kerala", "name": "Kerala", "at": 52, "learn": ["Königsindischer Angriff", "Königsindischer Angriff: Jugoslawische Variante", "Königsindischer Angriff, mit Lf5", "Königsindischer Angriff: Wahls-Verteidigung", "Königsindischer Angriff: Französische Variante", "Königsindischer Angriff: Symmetrische Verteidigung", "Zukertort-Eröffnung: Einladung zu Sizilianisch", "Königsindischer Angriff: Sizilianische Variante", "Königsindischer Angriff, mit e6"], "fact": "Die Hausboote brachten früher Reis in die Dörfer."},
  ],
});

REISEN["russisch-schwarz"] = buildJourney({
  title: "Russische Verteidigung",
  side: "mit Schwarz",
  from: "Von der Newa zum Baikalsee",
  theme: "eis",
  decor: ["berge", "baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "springerSchlitten",
  total: 53,
  places: [
    {"id": "petersburg", "name": "Sankt Petersburg", "at": 18, "learn": ["Russische Verteidigung", "Russische Verteidigung: Cochrane-Gambit", "Russische Verteidigung: Moderner Angriff, Zentrumsvariante", "Russische Verteidigung: Paulsen-Angriff", "Russische Verteidigung: Karklins-Martinovsky-Variante", "Russische Verteidigung: Moderner Angriff", "Russische Verteidigung: Dreispringerspiel", "Russische Verteidigung: Italienische Variante", "Läufereröffnung: Boden-Kieseritzky-Gambit", "Ponziani-Eröffnung: Jaenisch-Gegenangriff"], "fact": "Hier lebte Alexander Petrow, nach dem die Eröffnung auch heißt."},
    {"id": "moskau", "name": "Moskau", "at": 26, "learn": ["Russische Verteidigung", "Russische Verteidigung: Dreispringerspiel", "Russische Verteidigung: Nimzowitsch-Angriff", "Russische Verteidigung: Italienische Variante", "Russische Verteidigung: Cozio-Angriff", "Russische Verteidigung: Cochrane-Gambit, Variante mit Läuferschach"], "fact": "Keine Kuppel der Basilius-Kathedrale gleicht der anderen."},
    {"id": "baikal", "name": "Baikalsee", "greet": "am Baikalsee", "at": 51, "learn": ["Russische Verteidigung: Cochrane-Gambit, Zentrumsvariante", "Russische Verteidigung: Cochrane-Gambit, Variante mit Läuferschach", "Russische Verteidigung: Moderner Angriff", "Russische Verteidigung: Dreispringerspiel", "Läufereröffnung: Boden-Kieseritzky-Gambit", "Russische Verteidigung", "Ponziani-Eröffnung: Jaenisch-Gegenangriff", "Russische Verteidigung: Moderner Angriff, Zentrumsvariante", "Russische Verteidigung: Paulsen-Angriff", "Russische Verteidigung: Karklins-Martinovsky-Variante", "Russische Verteidigung: Italienische Variante", "Russische Verteidigung: Klassischer Angriff, Staunton-Variante", "Russische Verteidigung: Klassischer Angriff, Marshall-Variante", "Russische Verteidigung: Klassischer Angriff", "Russische Verteidigung: Nimzowitsch-Angriff", "Russische Verteidigung: Cozio-Angriff", "Russische Verteidigung: Französischer Angriff"], "fact": "Der Baikalsee ist der tiefste See der Welt."},
  ],
});

REISEN["philidor-schwarz"] = buildJourney({
  title: "Philidor-Verteidigung",
  side: "mit Schwarz",
  from: "Auf den Spuren von Philidor",
  decor: ["baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "bauerKutsche",
  total: 49,
  places: [
    {"id": "dreux", "name": "Dreux", "at": 20, "learn": ["Philidor-Verteidigung: Löwenvariante", "Philidor-Verteidigung: Nimzowitsch-Variante", "Philidor-Verteidigung"], "fact": "Hier wurde Philidor 1726 geboren."},
    {"id": "versailles", "name": "Versailles", "at": 35, "learn": ["Philidor-Verteidigung", "Philidor-Verteidigung: Löwenvariante", "Philidor-Verteidigung: Löwenvariante, Shirov-Gambit", "Philidor-Verteidigung: Nimzowitsch-Variante, Sokolsky-Variante", "Philidor-Verteidigung: Nimzowitsch-Variante"], "fact": "Als Kind sang Philidor hier im Chor des Königs."},
    {"id": "cafe", "name": "Café de la Régence", "greet": "im Café de la Régence", "at": 47, "learn": ["Philidor-Verteidigung: Löwenvariante", "Philidor-Verteidigung: Nimzowitsch-Variante, Rellstab-Variante", "Philidor-Verteidigung: Nimzowitsch-Variante", "Philidor-Verteidigung", "Philidor-Verteidigung: Löwenvariante, Läuferopfer"], "fact": "In diesem Pariser Café spielte Philidor Schach."},
  ],
});

REISEN["pirc-schwarz"] = buildJourney({
  title: "Pirc-Verteidigung",
  side: "mit Schwarz",
  from: "Durch Slowenien ans Meer",
  decor: ["berge", "baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "laeuferMint",
  total: 53,
  places: [
    {"id": "idrija", "name": "Idrija", "at": 21, "learn": ["Pirc-Verteidigung: Klassische Variante", "Pirc-Verteidigung: Österreichischer Angriff", "Pirc-Verteidigung", "Pirc-Verteidigung: Byrne-Variante", "Pirc-Verteidigung: Kholmov-System", "Pirc-Verteidigung: Sveshnikov-System", "Lion-Verteidigung: Lion's Jaw", "Rat-Verteidigung: Harmonist"], "fact": "Hier wurde Vasja Pirc 1907 geboren."},
    {"id": "predjama", "name": "Burg Predjama", "greet": "auf Burg Predjama", "at": 37, "learn": ["Pirc-Verteidigung", "Lion-Verteidigung: Lion's Jaw", "Pirc-Verteidigung: Klassische Variante, Quiet-System", "Pirc-Verteidigung: Österreichischer Angriff", "Rat-Verteidigung: Harmonist", "Pirc-Verteidigung: Österreichischer Angriff, Weiss-Variante", "Pirc-Verteidigung: Österreichischer Angriff, Unzicker-Angriff"], "fact": "Die Burg ist in eine Felshöhle gebaut."},
    {"id": "piran", "name": "Piran", "at": 51, "learn": ["Pirc-Verteidigung: Klassische Variante, Schlechter-Variante", "Pirc-Verteidigung: Klassische Variante", "Pirc-Verteidigung: Österreichischer Angriff, Unzicker-Angriff, Bronstein-Variante", "Pirc-Verteidigung: Österreichischer Angriff, Kurajica-Variante", "Pirc-Verteidigung: 150-Angriff", "Pirc-Verteidigung", "Pirc-Verteidigung: Byrne-Variante", "Pirc-Verteidigung: Sveshnikov-System", "Pirc-Verteidigung: Klassische Variante, Quiet-System, Parma-Verteidigung", "Pirc-Verteidigung: Österreichischer Angriff, Weiss-Variante"], "fact": "Die Stadt liegt auf einer Landzunge in der Adria."},
  ],
});

REISEN["aljechin-schwarz"] = buildJourney({
  title: "Aljechin-Verteidigung",
  side: "mit Schwarz",
  from: "Auf den Spuren von Aljechin",
  terrain: "kueste",
  sides: ["r", "l", "r"],
  traveller: "springerOzean",
  total: 53,
  places: [
    {"id": "budapest", "name": "Budapest", "at": 25, "learn": ["Aljechin-Verteidigung: Krejcik-Variante", "Aljechin-Verteidigung: Moderne Variante, Larsen-Variante", "Aljechin-Verteidigung", "Aljechin-Verteidigung: Balogh-Variante", "Aljechin-Verteidigung: Zweibauernangriff, Lasker-Variante", "Aljechin-Verteidigung: Zweibauernangriff", "Aljechin-Verteidigung: Übliche Variante", "Aljechin-Verteidigung: Sämisch-Angriff", "Aljechin-Verteidigung: Skandinavische Variante", "Aljechin-Verteidigung: Maróczy-Variante", "Aljechin-Verteidigung: Krejcik-Variante, Krejcik-Gambit"], "fact": "Hier spielte Aljechin seine Eröffnung 1921 im Turnier."},
    {"id": "buenosaires", "name": "Buenos Aires", "at": 37, "learn": ["Königsbauernspiel: Tayler-Eröffnung, Hanham mit vertauschten Farben", "Aljechin-Verteidigung", "Aljechin-Verteidigung: Zweibauernangriff, Lasker-Variante", "Aljechin-Verteidigung: Übliche Variante", "Aljechin-Verteidigung: Sämisch-Angriff", "Aljechin-Verteidigung: Skandinavische Variante", "Aljechin-Verteidigung: Krejcik-Variante, Krejcik-Gambit", "Aljechin-Verteidigung: Moderne Variante, Larsen-Variante", "Aljechin-Verteidigung: Vierbauernangriff"], "fact": "Hier wurde Aljechin 1927 Weltmeister."},
    {"id": "lissabon", "name": "Lissabon", "at": 51, "learn": ["Aljechin-Verteidigung: Moderne Variante, Larsen-Variante", "Aljechin-Verteidigung: Balogh-Variante", "Aljechin-Verteidigung", "Aljechin-Verteidigung: Zweibauernangriff", "Aljechin-Verteidigung: Sämisch-Angriff", "Aljechin-Verteidigung: Kmoch-Variante", "Aljechin-Verteidigung: Skandinavische Variante", "Aljechin-Verteidigung: Abtauschvariante", "Aljechin-Verteidigung: Vierbauernangriff"], "fact": "Die alte Straßenbahn fährt noch steile Gassen hinauf."},
  ],
});

REISEN["nimzoindisch-schwarz"] = buildJourney({
  title: "Nimzowitsch-Indisch",
  side: "mit Schwarz",
  from: "Auf den Spuren von Nimzowitsch",
  decor: ["seen", "baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "laeuferLok",
  total: 57,
  places: [
    {"id": "riga", "name": "Riga", "at": 25, "learn": ["Nimzowitsch-Indische Verteidigung: Übliche Variante, Klassische Verteidigung", "Nimzowitsch-Indische Verteidigung: Klassische Variante", "Nimzowitsch-Indische Verteidigung: Sämisch-Variante", "Nimzowitsch-Indische Verteidigung: Übliche Variante, Ragozin-Variante", "Nimzowitsch-Indische Verteidigung: Reshevsky-Variante", "Nimzowitsch-Indische Verteidigung: Übliche Variante", "Nimzowitsch-Indische Verteidigung: Dreispringervariante", "Nimzowitsch-Indische Verteidigung: Leningrad-Variante", "Nimzowitsch-Indische Verteidigung: Kmoch-Variante", "Nimzowitsch-Indische Verteidigung: Spielmann-Variante, Romanovsky-Gambit", "Nimzowitsch-Indische Verteidigung", "Nimzowitsch-Indische Verteidigung: Romanishin-Variante", "Nimzowitsch-Indische Verteidigung: Dilworth-Gambit", "Nimzowitsch-Indische Verteidigung: Rubinstein-System"], "fact": "Hier wurde Aaron Nimzowitsch 1886 geboren."},
    {"id": "karlsbad", "name": "Karlsbad", "at": 40, "learn": ["Nimzowitsch-Indische Verteidigung: Sämisch-Variante", "Nimzowitsch-Indische Verteidigung: Leningrad-Variante", "Nimzowitsch-Indische Verteidigung: Spielmann-Variante", "Nimzowitsch-Indische Verteidigung", "Nimzowitsch-Indische Verteidigung: Klassische Variante", "Nimzowitsch-Indische Verteidigung: Reshevsky-Variante", "Nimzowitsch-Indische Verteidigung: Dreispringervariante", "Nimzowitsch-Indische Verteidigung: Romanishin-Variante", "Nimzowitsch-Indische Verteidigung: Dilworth-Gambit"], "fact": "Hier gewann Nimzowitsch 1929 ein großes Turnier."},
    {"id": "kopenhagen", "name": "Kopenhagen", "at": 55, "learn": ["Nimzowitsch-Indische Verteidigung: Übliche Variante, Klassische Verteidigung", "Nimzowitsch-Indische Verteidigung: Sämisch-Variante, O'Kelly-Variante", "Nimzowitsch-Indische Verteidigung: Sämisch-Variante, Keres-Variante", "Nimzowitsch-Indische Verteidigung: Übliche Variante, Ragozin-Variante", "Nimzowitsch-Indische Verteidigung: Sämisch-Variante", "Nimzowitsch-Indische Verteidigung: Klassische Variante", "Nimzowitsch-Indische Verteidigung: Dreispringervariante", "Nimzowitsch-Indische Verteidigung: Übliche Variante, Gligoric-System, Abtauschvariante", "Nimzowitsch-Indische Verteidigung: Leningrad-Variante, Benoni-Verteidigung", "Nimzowitsch-Indische Verteidigung: Spielmann-Variante, Carlsbad-Variante", "Nimzowitsch-Indische Verteidigung: Übliche Variante, Botvinnik-System"], "fact": "Hier lebte Nimzowitsch bis zu seinem Tod."},
  ],
});

REISEN["gruenfeld-schwarz"] = buildJourney({
  title: "Grünfeld-Indisch",
  side: "mit Schwarz",
  from: "Vom grünen Feld zum Gipfel",
  decor: ["berge", "baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "springerTraktor",
  total: 54,
  places: [
    {"id": "gruenesfeld", "name": "Grünes Feld", "greet": "auf dem grünen Feld", "at": 21, "learn": ["Grünfeld-Indische Verteidigung: Abtauschvariante", "Grünfeld-Indische Verteidigung: Dreispringervariante", "Grünfeld-Indische Verteidigung: Russische Variante", "Grünfeld-Indische Verteidigung: Dreispringervariante, Petrosian-System", "Grünfeld-Indische Verteidigung: Dreispringervariante, Ungarischer Angriff", "Grünfeld-Indische Verteidigung: Dreispringervariante, Burille-Variante", "Grünfeld-Indische Verteidigung: Flohr-Variante", "Grünfeld-Indische Verteidigung: Brinckmann-Angriff, Grünfeld-Gambit", "Grünfeld-Indische Verteidigung: Stockholm-Variante", "Grünfeld-Indische Verteidigung: Russische Variante, Beschleunigte Variante", "Grünfeld-Indische Verteidigung: Lutikov-Variante", "Grünfeld-Indische Verteidigung"], "fact": "Der Wiener Ernst Grünfeld gab der Eröffnung ihren Namen."},
    {"id": "bergsee", "name": "Bergsee", "greet": "am Bergsee", "at": 37, "learn": ["Grünfeld-Indische Verteidigung", "Grünfeld-Indische Verteidigung: Abtauschvariante", "Grünfeld-Indische Verteidigung: Dreispringervariante, Burille-Variante", "Grünfeld-Indische Verteidigung: Stockholm-Variante", "Grünfeld-Indische Verteidigung: Russische Variante, Prins-Variante", "Grünfeld-Indische Verteidigung: Lutikov-Variante", "Grünfeld-Indische Verteidigung: Russische Variante", "Grünfeld-Indische Verteidigung: Dreispringervariante, Petrosian-System", "Grünfeld-Indische Verteidigung: Dreispringervariante, Ungarische Variante", "Grünfeld-Indische Verteidigung: Dreispringervariante, Paris-Variante"], "fact": "Im stillen Wasser spiegeln sich die Gipfel."},
    {"id": "gipfelhuette", "name": "Gipfelhütte", "greet": "auf der Gipfelhütte", "at": 52, "learn": ["Grünfeld-Indische Verteidigung: Dreispringervariante, Petrosian-System", "Grünfeld-Indische Verteidigung: Flohr-Variante", "Grünfeld-Indische Verteidigung: Stockholm-Variante", "Grünfeld-Indische Verteidigung: Dreispringervariante, Paris-Variante", "Grünfeld-Indische Verteidigung: Abtauschvariante, Moderne Abtauschvariante", "Grünfeld-Indische Verteidigung: Abtauschvariante, Spassky-Variante", "Grünfeld-Indische Verteidigung: Abtauschvariante", "Grünfeld-Indische Verteidigung: Russische Variante, Prins-Variante", "Grünfeld-Indische Verteidigung: Dreispringervariante, Ungarische Variante", "Grünfeld-Indische Verteidigung: Brinckmann-Angriff, Grünfeld-Gambit (angenommen)", "Grünfeld-Indische Verteidigung: Abtauschvariante, Klassische Variante"], "fact": "Von hier oben siehst du, wie weit du gekommen bist."},
  ],
});

REISEN["hollaendisch-schwarz"] = buildJourney({
  title: "Holländische Verteidigung",
  side: "mit Schwarz",
  from: "Durch Holland",
  decor: ["seen", "baeume"],
  terrain: "land",
  sides: ["r", "l", "r"],
  traveller: "bauerHollandrad",
  total: 51,
  places: [
    {"id": "amsterdam", "name": "Amsterdam", "at": 23, "learn": ["Holländische Verteidigung: Hopton-Angriff", "Holländische Verteidigung: Leningrad-Variante", "Holländische Verteidigung: Semi-Leningrad-Variante", "Holländische Verteidigung: Staunton-Gambit", "Holländische Verteidigung", "Holländische Verteidigung: Damenspringer-Variante", "Holländische Verteidigung: Raphael-Variante", "Holländische Verteidigung: Blackmar-Second-Gambit", "Holländische Verteidigung: Staunton-Gambit (angenommen)"], "fact": "Viele Häuser stehen auf Pfählen aus Holz."},
    {"id": "tulpenfeld", "name": "Tulpenfelder", "greet": "in den Tulpenfeldern", "at": 34, "learn": ["Holländische Verteidigung: Staunton-Gambit", "Holländische Verteidigung", "Holländische Verteidigung: Raphael-Variante", "Holländische Verteidigung: Hopton-Angriff", "Holländische Verteidigung: Staunton-Gambit (angenommen)", "Holländische Verteidigung: Fianchetto-Variante", "Holländische Verteidigung: Blackmar-Second-Gambit"], "fact": "Im Frühling blühen hier Millionen Tulpen."},
    {"id": "kinderdijk", "name": "Kinderdijk", "at": 49, "learn": ["Holländische Verteidigung: Semi-Leningrad-Variante", "Holländische Verteidigung: Leningrad-Variante", "Holländische Verteidigung: Staunton-Gambit, Lasker-Variante", "Holländische Verteidigung: Raphael-Variante", "Holländische Verteidigung", "Holländische Verteidigung: Damenspringer-Variante", "Holländische Verteidigung: Blackmar-Second-Gambit"], "fact": "19 alte Mühlen hielten hier das Land trocken."},
  ],
});
