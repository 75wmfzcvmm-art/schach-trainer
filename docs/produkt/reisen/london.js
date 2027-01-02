/* Reise „London-System“: Daten. Zeichnungen: orte-london.js, Ablauf: reise.js */
REISEN["london-weiss"] = {
  title: "London-System", side: "mit Weiß", from: "Die Themse entlang",
  total: 76, strength: 1050, height: 1090, start: [60, 40],
  places: [
    { id: "greenwich", name: "Greenwich", at: 18, art: [174, 56, 208], pier: [118, 236], chip: [12, 250], learn: ["Accelerated London System"], fact: "Durch die Sternwarte läuft der Nullmeridian." },
    { id: "towerbridge", name: "Tower Bridge", greet: "an der Tower Bridge", at: 39, art: [84, 352, 300], pier: [62, 560], chip: [214, 606], learn: ["Accelerated London System"], fact: "Die Fahrbahn klappt hoch, wenn große Schiffe kommen." },
    { id: "bigben", name: "Big Ben", greet: "am Big Ben", at: 73, art: [104, 740, 282], pier: [96, 880], chip: [112, 970], learn: ["Accelerated London System"], fact: "Big Ben heißt eigentlich die große Glocke im Turm." },
  ],
  legs: [
    { traveller: "laeuferBus", d: "C30 100 50 210 118 236" },
    { traveller: "laeuferBus", d: "C172 240 178 270 160 310C140 370 50 400 44 460C40 510 46 540 62 560" },
    { traveller: "laeuferBus", d: "C84 600 136 640 124 710C112 770 50 780 50 830C50 860 70 880 96 880" },
  ],
  coast: "M-20 -20H410V1110H-20z",
  islands: [],
  // Stadt: Straßenblöcke und der Fluss (Mittellinie, Breite)
  blocks: [[84, 62, 64, 44], [84, 118, 64, 44], [14, 326, 70, 48], [84, 440, 44, 40], [14, 660, 70, 48], [14, 720, 40, 36], [150, 700, 70, 40], [344, 420, 46, 60]],
  rivers: [{ d: "M430 300C330 300 234 330 234 440V590C234 660 330 668 430 668", w: 164 }, { d: "M430 1012H190C110 1012 80 1050 70 1120", w: 112 }],
  hills: [], waves: [[300, 268], [200, 620], [318, 690], [190, 1010], [300, 1030]],
};
