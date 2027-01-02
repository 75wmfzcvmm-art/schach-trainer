/* Reise „Skandinavische Verteidigung“: Daten. Zeichnungen: orte-skandinavien.js, Ablauf: reise.js */
REISEN["skandinavisch-schwarz"] = {
  title: "Skandinavische Verteidigung", side: "mit Schwarz", from: "Von Stockholm zum Nordkap",
  theme: "schnee",
  total: 85,          // Grundkarten ohne „Seltene Abzweigungen“
  strength: 1050, height: 1400, start: [60, 46],
  places: [
    { id: "stockholm", name: "Stockholm", at: 24, art: [176, 52, 208], pier: [118, 232], chip: [12, 248], learn: ["Hauptvariante"], fact: "Die Stadt verteilt sich auf 14 Inseln." },
    { id: "bergen", name: "Bergen", at: 42, art: [6, 310, 212], pier: [258, 480], chip: [236, 498], learn: ["Hauptvariante"], fact: "Die bunten Holzhäuser am Hafen heißen Bryggen." },
    { id: "geiranger", name: "Geirangerfjord", greet: "im Geirangerfjord", at: 60, art: [168, 556, 216], pier: [116, 738], chip: [12, 756], learn: ["Hauptvariante", "Skandinavische Verteidigung"], fact: "Ein Wasserfall dort heißt „Die sieben Schwestern“." },
    { id: "lofoten", name: "Lofoten", greet: "auf den Lofoten", at: 71, art: [6, 816, 214], pier: [260, 988], chip: [222, 1006], learn: ["Skandinavische Verteidigung", "Tennison Gambit"], unlock: 1000, fact: "Die roten Fischerhütten heißen Rorbuer." },
    { id: "nordkap", name: "Nordkap", greet: "am Nordkap", at: 81, art: [140, 1068, 244], pier: [104, 1262], chip: [12, 1290], learn: ["Tennison Gambit", "Hauptvariante, Mieses-Variante", "Mieses-Kotrč-Variante"], unlock: 1200, fact: "Im Sommer geht die Sonne hier wochenlang nicht unter." },
  ],
  legs: [
    { traveller: "dameLangschiff", d: "C30 110 56 196 118 232" },
    { traveller: "dameLangschiff", d: "C190 236 214 260 240 300C280 360 290 430 258 480" },
    { traveller: "dameLangschiff", d: "C236 520 180 540 140 570C90 610 56 680 116 738" },
    { traveller: "dameLangschiff", d: "C190 744 214 770 240 810C280 870 290 940 260 988" },
    { traveller: "dameLangschiff", d: "C240 1024 170 1040 120 1080C60 1130 50 1210 104 1262" },
  ],
  coast: "M410 130C330 140 240 160 196 178C172 190 176 214 200 214H336C376 216 350 300 346 350C342 440 372 500 330 560C290 620 190 680 172 702C160 722 176 726 200 726H340C378 730 356 800 352 860C346 950 376 1020 330 1080C280 1140 160 1210 146 1236C134 1256 150 1262 176 1262H410z",
  islands: ["M-20 370C60 360 150 400 206 440C226 456 220 474 196 476C130 482 90 500 60 540C40 570 10 590 -20 600z", "M-20 960C0 940 60 930 110 930S214 950 218 972C216 986 160 992 100 992S0 1000 -20 1010z"],
  peaks: [[378, 330, 70, 74], [388, 420, 64, 56], [14, 580, 70, 56], [384, 850, 70, 72], [392, 960, 60, 54]],  // Schneeberge: Mitte x, Boden y, Breite, Höhe
  aurora: [20, 520, 1010],   // Nordlicht nur im dunklen Modus, Oberkante y
  hills: [], waves: [[40, 130], [250, 260], [60, 640], [230, 590], [30, 860], [250, 1050], [30, 1180], [60, 1360], [270, 1330]],
};
