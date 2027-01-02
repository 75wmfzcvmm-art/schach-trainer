/* Orte der Pirc-Reise durch Slowenien: Idrija, Burg Predjama, Piran. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */
Object.assign(ART, {
  idrija: () => `
    ${shape("M0 88Q30 46 66 60T128 40T200 70V140H0z", "hill")}${shape("M0 110Q44 76 92 90T200 84V140H0z", "green")}
    ${[[8, 104, 30], [24, 96, 34], [176, 96, 34], [192, 104, 30], [160, 90, 28], [40, 90, 28]].map(([x, b, h]) => neuTanne(x, b, h)).join("")}
    ${neuBlock(56, 104, 92, 42, "white", .05)}${neuGiebel(52, 63, 100, 14, "roof", false)}${shape("M102 49L152 63H116z", "shade")}
    ${[[46, 24, 56], [88, 26, 70], [132, 24, 56]].map(([x, w, h]) => neuBlock(x, 106, w, h, "w3", .3) + rect(x - 1.500, 105 - h, w + 3, 3, "stoneD") + neuHelm(x + w / 2, 105 - h, w + 4, 22, "roof") + neuKnauf(x + w / 2, 84 - h, 5) + neuFenster(x + w / 2 - 7, 114 - h, 2, 2, 9, 16, 5, 8)).join("")}
    <circle cx="101" cy="74" r="6" ${f("gold")}/><circle cx="101" cy="74" r="4.600" ${f("white")}/><path d="M101 74v-3.500M101 74h2.500" stroke="var(--dark)" stroke-width="1"/>${arch(94, 106, 14, 20, "open")}${neuFenster(73, 74, 1, 2, 9, 14, 5, 8)}${neuFenster(119, 74, 1, 2, 9, 14, 5, 8)}
    ${shape("M0 116Q100 92 200 114V140H0z", "leaf")}${shape("M96 105h10l14 34H82z", "w3")}
    ${houses([[2, 138, 22, 26, "w4"], [24, 138, 23, 32, "w3"], [47, 138, 22, 27, "w1"], [130, 138, 22, 28, "w5"], [152, 138, 23, 33, "w2"], [175, 138, 23, 27, "w3"]], i => ({ roof: "gable" }))}${[74, 124].map(x => neuBaum(x, 139, 8, 11)).join("")}
    ${rect(0, 137, 200, 3, "stoneD")}${neuWasser(139, 9, 7)}`,

  predjama: () => `
    ${shape("M0 148V40Q20 14 58 18Q84 0 120 8Q164 2 184 26Q200 40 200 60V148z", "rock")}${shape("M14 46l16-16 8 40-10 50H8zM44 26l18-6 4 24H46zM150 14l22 8 12 40-12 60h-16l6-66zM96 8l16 0-2 20H92z", "rockD")}
    ${shape("M34 112Q30 54 70 42Q104 30 140 46Q172 60 168 112z", "dark")}
    ${neuBlock(50, 112, 32, 50, "white", .24)}${neuGiebel(46, 63, 40, 15)}${neuFenster(56, 70, 2, 2, 12, 15, 6, 8)}
    ${neuBlock(80, 112, 40, 62, "w3", .2)}${neuGiebel(76, 51, 48, 17)}${neuFenster(86, 58, 3, 2, 10.500, 16, 6, 9)}${rect(78, 92, 44, 3, "stoneD")}${arches(85, 109, 3, 11, 8, 13)}
    ${neuBlock(118, 112, 34, 46, "white", .26)}${neuGiebel(114, 67, 42, 14)}${neuFenster(124, 74, 2, 2, 12, 14, 6, 8)}
    ${neuBlock(104, 50, 14, 24, "w3", .3)}${neuHelm(111, 27, 19, 14, "roof")}${rect(109, 34, 4, 7, "open", 'rx="2"')}${neuFahne(111, 14, 11)}
    ${shape("M30 110H172L166 120H40z", "stoneD")}${arches(46, 146, 7, 16, 11, 24, "rockD")}${shape("M36 118H168V123H36z", "stone")}
    ${shape("M0 134Q40 118 90 126T200 122V148H0z", "leaf")}${shape("M118 148Q112 134 132 128T150 117h8q-4 12-18 18t-6 13z", "w3")}
    ${[[10, 140, 32], [28, 144, 28], [182, 136, 36], [166, 142, 26]].map(([x, b, h]) => neuTanne(x, b, h)).join("")}${[[14, 42, 8], [176, 30, 9], [150, 12, 7], [62, 20, 8]].map(([x, b, r]) => bush(x, b, r)).join("")}${bush(64, 146, 10)}${bush(92, 147, 8)}`,

  piran: () => `
    ${shape("M60 104Q120 60 200 54V130H50z", "hill")}${shape("M78 106Q130 78 200 74V130H70z", "leaf")}
    ${shape("M104 84L150 66 200 58V68L150 77 106 95z", "stone")}${range(8).map(i => rect(110 + i * 11.500, 76 - i * 2.700, 6, 6, "stone")).join("")}
    ${neuBlock(128, 82, 17, 62, "white", .3)}${rect(125, 19, 23, 3, "stoneD")}${arches(131, 40, 2, 6.500, 4.500, 12)}${rect(126, 42, 21, 2, "stoneD")}${neuHelm(136.500, 19, 20, 16, "copper")}${neuKnauf(136.500, 4, 3)}${rect(134, 54, 5, 9, "open", 'rx="2.500"')}
    ${neuBlock(146, 88, 38, 24, "w3", .18)}${neuGiebel(142, 65, 46, 11)}<circle cx="165" cy="74" r="4" ${f("win")}/>
    ${houses([[60, 108, 20, 24, "w1"], [80, 102, 20, 26, "w4"], [100, 98, 21, 24, "w3"], [121, 98, 21, 26, "w2"], [142, 98, 20, 22, "w5"], [162, 99, 20, 26, "w1"], [182, 100, 18, 24, "w4"]], i => ({ roof: "gable", door: false, rows: 1 }))}
    ${houses([[38, 128, 21, 26, "w2"], [59, 126, 22, 32, "w3"], [81, 124, 21, 28, "w5"], [102, 123, 22, 33, "w1"], [124, 123, 21, 28, "w4"], [145, 124, 22, 34, "w3"], [167, 124, 33, 28, "accent"]], i => ({ roof: i % 3 === 2 ? "flat" : "gable", cols: i === 6 ? 3 : 2 }))}
    ${shape("M0 126Q20 120 40 124H200V148H0z", "sea")}${shape("M18 128Q28 118 46 122H200V129H60Q36 130 18 128z", "stoneD")}
    ${neuBlock(20, 126, 11, 26, "white", .3)}${rect(18, 97, 15, 3, "dark")}${rect(21.500, 89, 8, 8, "lamp")}${shape("M19 90a6.500 6.500 0 0 1 13 0z", "accent")}
    ${[[6, 136], [44, 134], [84, 140], [128, 135], [166, 141]].map(([x, y]) => rect(x, y, 18, 1.400, "foam", 'rx=".7"')).join("")}${smallBoat(54, 142, "accent")}${smallBoat(104, 139, "w5")}${smallBoat(150, 143, "w1")}`,
});
Object.assign(TRAVELLERS, {
  /* Schwarzer Läufer (g7) im mintfarbenen Cabrio */
  laeuferMint: neuCabrio(neuFigur("laeufer", -10, 2, { dark: true }), "#3fa98a", "#fffaf0"),
});
