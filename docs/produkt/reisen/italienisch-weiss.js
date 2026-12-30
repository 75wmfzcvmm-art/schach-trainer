/* Reise „Italienisch mit Weiß“: Daten. Zeichnungen: zeichnungen.js, Ablauf: reise.js */
REISEN["italienisch-weiss"] = {
  title: "Italienische Partie", side: "mit Weiß", from: "Von Venedig nach Rom",
  total: 112, strength: 1050, width: 390, height: 1600,
  places: [
  { id: "venedig", name: "Venedig", at: 9, art: [178, 34, 206], pier: [128, 214], chip: [12, 226], learn: ["Anti-Fried Liver Verteidigung"], fact: "Die Stadt steht auf über hundert kleinen Inseln." },
  { id: "portofino", name: "Portofino", at: 18, art: [172, 304, 214], pier: [120, 480], chip: [14, 500], learn: ["Anti-Fried Liver Verteidigung"], fact: "Ein kleiner Fischerhafen mit bunten Häusern." },
  { id: "cinqueterre", name: "Cinque Terre", greet: "in den Cinque Terre", at: 36, art: [158, 552, 232], pier: [112, 746], chip: [14, 764], learn: ["Anti-Fried Liver Verteidigung", "Klassische Variante, Giuoco Pianissimo"], fact: "Der Name bedeutet „fünf Länder“: fünf Dörfer an der Steilküste." },
  { id: "pisa", name: "Pisa", at: 54, art: [168, 818, 218], pier: [120, 998], chip: [14, 1018], learn: ["Klassische Variante, Giuoco Pianissimo", "Zweispringerspiel im Nachzug, Modern Bishop's Opening"], unlock: 1000, fact: "Der Turm neigte sich schon während des Baus." },
  { id: "elba", name: "Elba", greet: "auf Elba", at: 81, art: [8, 1052, 206], pier: [262, 1196], chip: [236, 1226], learn: ["Zweispringerspiel im Nachzug, Modern Bishop's Opening", "Klassische Variante"], unlock: 1000, fact: "Die größte Insel der Toskana." },
  { id: "rom", name: "Rom", at: 107, art: [132, 1298, 252], pier: [106, 1474], chip: [12, 1496], learn: ["Klassische Variante", "Blackburne-Kostić-Gambit", "Paris-Verteidigung"], unlock: 1200, fact: "Das Kolosseum ist fast 2000 Jahre alt." },
],
  legs: [{ traveller: "laeuferBoot", d: "C30 130 60 200 128 214" },
    { traveller: "laeuferBoot", d: "C210 250 250 290 190 340C140 380 60 400 120 480" },
    { traveller: "laeuferBoot", d: "C190 540 190 580 120 610C60 640 50 700 112 746" },
    { traveller: "laeuferBoot", d: "C150 772 206 764 206 806C206 850 150 856 116 890C76 930 80 970 120 998" },
    { traveller: "laeuferBoot", d: "C190 1030 300 1060 290 1110C285 1150 250 1160 262 1196" },
    { traveller: "laeuferBoot", d: "C256 1226 220 1236 190 1262C150 1296 110 1300 80 1340C50 1380 60 1440 106 1474" }],
  coast: "M390 236C340 262 336 300 300 340C250 396 176 440 178 462C182 470 250 464 330 466C376 468 372 520 350 560C330 604 290 620 240 660C190 696 162 706 164 726C168 732 240 728 336 730C378 734 372 790 350 820C330 856 290 890 236 930C190 962 168 966 172 980C180 1004 320 990 346 1040C364 1090 356 1210 318 1270C270 1340 142 1410 134 1452C128 1500 250 1500 252 1548C252 1580 200 1590 190 1600H390z",
  islands: ["M6 1200q4-22 40-24h130q36 4 38 24-20 16-104 16T6 1200z"],
  hills: [[380, 430, 60, 26], [385, 775, 42, 24], [392, 1010, 36, 30], [385, 1270, 42, 32], [330, 1560, 60, 22]],
  waves: [[40, 110], [250, 270], [40, 320], [230, 560], [30, 660], [40, 880], [220, 1040], [300, 1180], [30, 1260], [40, 1400], [30, 1570]],
  start: [52, 70],
};
