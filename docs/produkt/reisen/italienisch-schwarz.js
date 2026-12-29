/* Reise „Italienisch mit Schwarz“: Daten. Zeichnungen: orte-sueditalien.js, Ablauf: reise.js */
REISEN["italienisch-schwarz"] = {
  title: "Italienische Partie", side: "mit Schwarz", from: "Von Neapel nach Polignano",
  total: 116,          // Grundkarten ohne „Seltene Abzweigungen“
  strength: 1050, height: 1600, start: [60, 50],
  places: [
    { id: "neapel", name: "Neapel", at: 11, art: [176, 40, 208], pier: [120, 222], chip: [12, 236], learn: ["Giuoco Pianissimo, Normal"], fact: "Der Vesuv neben der Stadt ist ein echter Vulkan." },
    { id: "capri", name: "Capri", greet: "auf Capri", at: 21, art: [6, 300, 200], pier: [250, 462], chip: [236, 480], learn: ["Giuoco Pianissimo, Normal"], fact: "Durch das Felsentor der Faraglioni passt ein Boot." },
    { id: "amalfi", name: "Amalfi", at: 35, art: [160, 556, 226], pier: [112, 742], chip: [14, 766], learn: ["Giuoco Piano", "Klassische Variante, Greco Gambit, Traditional Line"], unlock: 1000, fact: "Hier wachsen Zitronen auf Terrassen über dem Meer." },
    { id: "matera", inland: true, name: "Matera", at: 49, art: [170, 806, 214], pier: [120, 985], chip: [14, 1003], learn: ["Klassische Variante, Greco Gambit, Traditional Line", "Klassische Variante, Giuoco Pianissimo"], unlock: 1000, fact: "Viele Häuser sind direkt in den Fels gebaut." },
    { id: "alberobello", inland: true, name: "Alberobello", at: 80, art: [8, 1060, 206], pier: [256, 1216], chip: [222, 1236], learn: ["Klassische Variante, Greco Gambit, Hauptvariante", "Klassische Variante, Greco Gambit, Modern Line", "Klassische Variante, Albin Gambit"], unlock: 1400, fact: "Die runden Steinhäuser heißen Trulli." },
    { id: "polignano", name: "Polignano a Mare", at: 111, art: [140, 1316, 244], pier: [110, 1404], chip: [12, 1524], learn: ["Giuoco Pianissimo, Italian Four Knights-Variante", "Giuoco Piano, Greco's Attack", "Rosentreter Gambit", "Deutz Gambit"], unlock: 1600, fact: "Die Altstadt steht direkt auf den Klippen." },
  ],
  // traveller: welches Fahrzeug auf dieser Etappe fährt
  legs: [
    { traveller: "springerBoot", d: "C30 120 50 200 120 222" },
    { traveller: "springerBoot", d: "C190 226 200 250 240 300C275 350 280 410 250 462" },
    { traveller: "springerBoot", d: "C220 490 190 510 170 540C130 580 60 600 60 660C60 710 80 730 112 742" },
    { traveller: "springerRoller", d: "C150 752 178 770 176 806C174 850 70 860 60 900C52 940 80 970 120 985" },
    { traveller: "springerRoller", d: "C190 1000 190 1040 240 1050C300 1070 300 1160 256 1216" },
    { traveller: "springerRoller", d: "C215 1236 200 1260 150 1270C70 1290 50 1350 110 1404" },
  ],
  coast: "M390 120C340 130 250 150 200 176C176 190 180 202 200 202L340 204C376 206 352 300 340 360C330 430 350 500 300 560C250 620 170 690 164 712C158 734 60 745 20 790C0 810 -10 830 -20 850L-20 1360C60 1366 120 1400 130 1450C138 1490 140 1506 160 1508L400 1508V120z",
  islands: ["M4 452q4-22 40-24h124q38 4 40 24-20 16-104 16T4 452z"],
  hills: [[385, 470, 46, 30], [30, 850, 46, 18], [372, 1030, 60, 26], [20, 1000, 40, 20], [340, 1290, 60, 18], [40, 1300, 50, 20]],
  waves: [[40, 100], [220, 250], [60, 560], [220, 590], [20, 690], [30, 1550], [230, 1560]],
};
