/* Orte der Reisen Spanisch (Weiß und Schwarz) und Katalanisch. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */

/** Hufeisenbogen: unten eingezogen, oben rund, mit rot-hellen Keilsteinen. */
const spanienHufeisen = (cx, spring, r, base) => {
  const ring = range(9).map(i => { const a = Math.PI + (i * Math.PI) / 9, b = a + Math.PI / 9, R = r + 4.5; const p = (q, t) => `${n1(cx + q * Math.cos(t))} ${n1(spring + q * Math.sin(t))}`;
    return shape(`M${p(r, a)}L${p(R, a)}L${p(R, b)}L${p(r, b)}z`, i % 2 ? "w3" : "roof"); }).join("");
  return shape(`M${n1(cx - r * .82)} ${base}V${spring + 2}Q${n1(cx - r)} ${spring + 1} ${n1(cx - r)} ${spring}A${r} ${r} 0 0 1 ${n1(cx + r)} ${spring}Q${n1(cx + r)} ${spring + 1} ${n1(cx + r * .82)} ${spring + 2}V${base}z`, "open") + ring;
};
const spanienOrange = (x, base) => rect(x - 1, base - 8, 2, 8, "trunk") + `<circle cx="${x}" cy="${base - 12}" r="7.5" ${f("green")}/>` + [[-3, -14], [3, -10], [2, -16], [-2, -9]].map(([a, b]) => `<circle cx="${x + a}" cy="${base + b}" r="1.5" ${f("w1")}/>`).join("");

Object.assign(ART, {
  /* Madrid: Puerta de Alcalá */
  madrid: () => `
    ${houses([[2, 130, 24, 62, "w3"], [26, 130, 20, 74, "w4"], [154, 130, 22, 70, "w1"], [176, 130, 22, 60, "w3"]], i => ({ roof: "flat", cols: 3, door: false }))}
    ${rect(0, 132, 200, 8, "leaf")}${rect(0, 139, 200, 9, "stoneD")}
    ${neuBlock(22, 139, 156, 62, "stone", .07)}${rect(18, 74, 164, 5, "stoneD")}${rect(18, 78, 164, 2, "shade")}
    ${neuBlock(68, 74, 64, 18, "white", .15)}${rect(64, 53, 72, 4, "stoneD")}${shape("M70 53Q100 26 130 53z", "stone")}${shape("M100 39.500Q118 41 130 53H112z", "shade")}
    ${shape("M88 40l12-7 12 7v9H88z", "white")}<circle cx="100" cy="43" r="4.5" ${f("gold")}/>
    ${[72, 128].map(x => rect(x - 3, 44, 6, 9, "white") + `<circle cx="${x}" cy="41" r="3.500" ${f("white")}/>` + shape(`M${x - 5} 53l2-7h6l2 7z`, "white")).join("")}
    ${rect(99, 20, 2, 13, "gold")}${shape("M93 24h14l-2 4H95z", "gold")}
    ${[30, 50, 145, 165].map(x => [0, 76, 86, 96].slice(0, 1).map(() => rect(x - 1, 62, 7, 12, "white") + `<circle cx="${x + 2.5}" cy="59" r="3.500" ${f("white")}/>`).join("")).join("")}
    ${[62, 89, 116].map(x => arch(x, 139, 21, 46, "stoneD") + arch(x + 2, 139, 17, 43, "sea") + rect(x + 8, 92, 5, 6, "white")).join("")}
    ${[30, 151].map(x => arch(x + 3, 139, 13, 33, "stoneD") + rect(x + 5, 112, 9, 27, "open") + rect(x + 3, 88, 13, 8, "white")).join("")}
    ${[56, 84, 111, 138].map(x => rect(x, 84, 4, 53, "white") + rect(x + 2.8, 84, 1.2, 53, "shade") + rect(x - 1.5, 81, 7, 4, "w3") + rect(x - 1.5, 135, 7, 4, "stoneD")).join("")}
    ${[24, 48, 149, 172].map(x => rect(x, 84, 4, 53, "white") + rect(x - 1, 81, 6, 4, "w3") + rect(x - 1, 135, 6, 4, "stoneD")).join("")}
    ${[10, 190].map(x => neuBaum(x, 142, 9, 14)).join("")}
    ${range(13).map(i => `<circle cx="${64 + i * 6}" cy="${145 + (i % 2)}" r="2.2" ${f(["accent", "w1", "w4"][i % 3])}/>`).join("")}${rect(60, 146, 80, 2.500, "green", 'rx="1"')}`,

  /* Toledo: Alcázar über der Altstadt, Fluss Tajo mit Brücke */
  toledo: () => `
    ${shape("M0 112Q40 74 78 66H150Q186 82 200 122V140H0z", "hill")}
    ${neuBlock(66, 72, 84, 34, "stone", .12)}${rect(64, 36, 88, 3, "stoneD")}${neuFenster(76, 43, 8, 2, 8.600, 12, 4, 7)}${arch(103, 72, 10, 13)}
    ${[[56, 52], [144, 52]].map(([x]) => neuBlock(x, 74, 17, 46, "stone", .3) + rect(x - 1.5, 26, 20, 3, "stoneD") + neuHelm(x + 8.5, 26, 19, 16, "rockD") + neuKnauf(x + 8.5, 11, 5) + neuFenster(x + 4, 33, 2, 3, 6, 12, 3.5, 6)).join("")}
    ${shape("M26 104V58h13v46z", "w3")}${rect(35, 58, 4, 46, "shade")}${arches(28, 72, 2, 5, 3.6, 9)}${rect(24, 55, 17, 4, "stoneD")}${neuHelm(32.5, 55, 15, 30, "rockD")}${neuKnauf(32.5, 27, 7)}
    ${houses([[2, 112, 22, 26, "w3"], [40, 100, 21, 26, "stone"], [61, 98, 20, 24, "w1"], [81, 97, 20, 22, "w3"], [101, 97, 20, 24, "stone"], [121, 98, 20, 22, "w2"], [141, 102, 20, 26, "w3"], [161, 108, 20, 28, "stone"]], i => ({ roof: i % 3 === 1 ? "flat" : "gable", door: false, rows: 1 }))}
    ${houses([[14, 122, 21, 24, "w1"], [35, 120, 22, 28, "w3"], [57, 119, 21, 24, "w2"], [78, 118, 22, 27, "stone"], [100, 118, 22, 24, "w3"], [122, 119, 21, 27, "w1"], [143, 121, 22, 24, "w3"], [165, 124, 21, 24, "w2"]], i => ({ roof: i % 3 ? "gable" : "flat", door: false, rows: 1 }))}
    ${shape("M0 110Q14 116 20 124L60 119H150L200 120V140H0z", "rock")}${shape("M30 124l10-4 6 20H26zM92 119h16l4 21H86zM152 120l14 2 4 18h-22z", "rockD")}
    ${neuWasser(134, 14, 8)}
    ${rect(0, 112, 84, 6, "stoneD")}${shape("M0 117H84V148H74V138A14 14 0 0 0 46 138V148H36V138A14 14 0 0 0 8 138V148H0z", "stone")}${shape("M78 117h6v31h-6z", "shade")}
    ${crenels(1, 112, 11, 7.6, 4.5, "stone")}${neuBlock(70, 148, 20, 54, "stone", .3)}${crenels(70, 94, 3, 7.500, 5, "stone")}${arch(75, 148, 10, 22)}${rect(77, 102, 5, 8, "win", 'rx="1"')}
    ${[108, 128, 186].map((x, i) => cypress(x, [132, 134, 130][i], 24)).join("")}${bush(150, 136, 8)}`,

  /* Sevilla: Giralda und Kathedrale */
  sevilla: () => `
    ${neuBlock(64, 140, 130, 52, "stone", .06)}${rect(62, 86, 134, 4, "stoneD")}
    ${range(8).map(i => rect(70 + i * 16, 74, 3, 14, "stoneD") + neuHelm(71.5 + i * 16, 75, 6, 9, "stone")).join("")}
    ${neuBlock(92, 88, 74, 22, "stone", .1)}${rect(90, 64, 78, 3, "stoneD")}${range(6).map(i => neuHelm(95 + i * 13.600, 65, 5, 10, "stone")).join("")}
    <circle cx="129" cy="76" r="7.500" ${f("stoneD")}/><circle cx="129" cy="76" r="5.5" ${f("win")}/>${range(4).map(i => `<path d="M129 76l${[5.500, 0, 4, 4][i]} ${[0, 5.500, 4, -4][i]}M129 76l${[-5.500, 0, -4, -4][i]} ${[0, -5.500, -4, 4][i]}" stroke="var(--stone)" stroke-width="1"/>`).join("")}
    ${[100, 150].map(x => arch(x, 86, 7, 15, "win")).join("")}
    ${range(7).map(i => arch(75 + i * 17, 118, 8, 20, "win") + rect(84.500 + i * 17, 92, 3, 48, "stoneD")).join("")}
    ${shape("M118 140v-20q0-9 11-15q11 6 11 15v20z", "stoneD")}${shape("M121 140v-19q0-7 8-12q8 5 8 12v19z", "open")}
    ${neuBlock(18, 141, 36, 92, "w3", .24)}${rect(15, 47, 42, 4, "stoneD")}
    ${[0, 1, 2].map(r => [22, 39].map(x => rect(x, 56 + r * 26, 11, 21, "stone", 'rx="1"') + range(3).map(k => `<path d="M${x + 1} ${60 + r * 26 + k * 6}l4.500 3.500 4.500-3.500" fill="none" stroke="var(--brick)" stroke-width="1.300"/>`).join("")).join("") + arch(33.300, 77 + r * 26, 5.400, 15, "open")).join("")}
    ${neuBlock(22, 47, 28, 17, "w3", .24)}${arches(25, 46, 4, 6, 4, 12)}${rect(20, 28, 32, 3, "stoneD")}
    ${neuBlock(27, 28, 18, 11, "w3", .24)}${arches(29.500, 28, 3, 5, 3.400, 8)}${rect(25, 15.500, 22, 2.500, "stoneD")}${neuKuppel(36, 16, 7, 7, "stoneD")}${shape("M33 3h6l-2 5h-2z", "gold")}
    ${rect(0, 139, 200, 9, "stoneD")}${rect(0, 139, 200, 2, "w3")}
    ${[70, 92, 166, 188].map(x => spanienOrange(x, 143)).join("")}${neuPalme(8, 142, 40)}
    ${shape("M104 146h-9l-3-7h10z", "dark")}<circle cx="96" cy="145" r="4" fill="none" stroke="var(--dark)" stroke-width="1.400"/><circle cx="106" cy="146" r="2.600" fill="none" stroke="var(--dark)" stroke-width="1.300"/>${shape("M107 141q3-5 9-5l3-5 4 2 5 2-1 3-5 1-2 5v4h-2v-4h-6v4h-2z", "trunk")}`,

  /* Córdoba: Mezquita mit rot-weißen Bögen, Glockenturm */
  cordoba: () => `
    ${neuBlock(146, 138, 34, 88, "w3", .26)}${rect(143, 48, 40, 4, "stoneD")}${rect(143, 78, 40, 3, "stoneD")}${arches(150, 74, 2, 13, 9, 19)}${arch(157, 112, 12, 22, "win")}
    ${neuBlock(151, 48, 24, 20, "w3", .26)}${rect(148, 26, 30, 3, "stoneD")}${arch(157.500, 47, 10, 15)}${neuBlock(155, 26, 16, 10, "w3", .26)}${neuKuppel(163, 16, 8, 8, "stoneD")}
    ${neuBlock(4, 138, 140, 72, "stone", .05)}${crenels(5, 66, 18, 7.900, 5, "stone")}${rect(4, 72, 140, 3, "stoneD")}
    ${[26, 74, 122].map(x => spanienHufeisen(x, 96, 13, 136)).join("")}
    ${[26, 74, 122].map(x => `<g ${f("w3")} opacity=".9">${rect(x - 1, 96, 2, 40, "w3")}</g>`).join("")}
    ${[26, 74, 122].map(x => range(2).map(k => shape(`M${x - 10.500 + k * 11} 112a4.800 4.800 0 0 1 9.600 0v2h-2v-2a2.800 2.800 0 0 0-5.600 0v2h-2z`, "roof")).join("") + rect(x - 11, 114, 2, 22, "stone") + rect(x + 9, 114, 2, 22, "stone")).join("")}
    ${[2, 48, 96, 142].map(x => neuBlock(x, 138, 6, 66, "w3", .3) + rect(x - 1, 72, 8, 3, "stoneD")).join("")}
    ${[26, 74, 122].map(x => rect(x - 15, 78, 30, 2, "gold")).join("")}
    ${rect(0, 137, 200, 11, "stoneD")}${rect(0, 137, 200, 2, "w3")}
    ${[50, 98].map(x => spanienOrange(x + 1, 145)).join("")}${spanienOrange(190, 144)}
    ${shape("M12 146l3-8h8l3 8z", "roof")}<circle cx="16" cy="137" r="2.500" ${f("accent")}/><circle cx="20" cy="135" r="2.500" ${f("w4")}/><circle cx="23" cy="138" r="2.500" ${f("accent")}/>`,

  /* Ronda: Puente Nuevo über der Schlucht */
  ronda: () => `
    ${shape("M0 62Q30 38 66 44L84 50V148H0z", "rock")}${shape("M200 56Q172 38 138 44L116 50V148H200z", "rock")}
    ${shape("M18 66l10 30-6 52H0V72zM52 50l12 40-8 58H38l6-54zM84 60l-8 42 8 46h-8l-8-44z", "rockD")}${shape("M186 62l-8 34 6 52h16V68zM152 48l-10 40 8 60h14l-6-56zM118 58l10 44-6 46h-6z", "rockD")}
    ${shape("M76 148Q92 122 88 96L84 60H116L112 96Q108 122 126 148z", "open")}
    ${houses([[0, 56, 21, 30, "white"], [21, 50, 20, 26, "white"], [41, 46, 22, 32, "w3"], [63, 48, 17, 24, "white"]], i => ({ roof: i % 2 ? "flat" : "gable", door: false }))}
    ${houses([[122, 48, 18, 26, "white"], [140, 46, 22, 32, "white"], [162, 47, 20, 25, "w3"], [182, 52, 18, 28, "white"]], i => ({ roof: i % 2 ? "gable" : "flat", door: false }))}
    ${shape("M72 54H128V62H122V148H78V62H72z", "stone")}${shape("M114 62h8v86h-8z", "shade")}
    ${rect(68, 48, 64, 7, "stoneD")}${crenels(70, 49, 8, 7.900, 4, "stone")}
    ${rect(96, 62, 8, 7, "open")}${rect(92, 60, 16, 2, "stoneD")}
    ${arch(88, 148, 24, 74, "sea")}${shape("M88 148v-62a12 12 0 0 1 4-9v71z", "shade")}
    ${shape("M95 78h10l-1 46 4 24H92l4-24z", "foam")}${rect(97, 82, 1.300, 40, "sea")}${rect(101.500, 92, 1.300, 34, "sea")}
    ${[82, 114].map(x => range(5).map(i => rect(x, 74 + i * 15, 5, 1.500, "stoneD")).join("")).join("")}
    ${shape("M54 148q12-9 34-8h24q20 0 34 8z", "sea")}${rect(74, 143, 20, 1.300, "foam", 'rx=".6"')}${rect(108, 145, 22, 1.300, "foam", 'rx=".6"')}
    ${[[30, 72], [58, 92], [150, 84], [176, 74], [20, 118], [182, 116]].map(([x, y]) => bush(x, y, 7)).join("")}${cypress(8, 148, 26)}${cypress(192, 148, 26)}${bush(44, 148, 9)}${bush(158, 148, 9)}`,

  /* Granada: Alhambra vor der Sierra Nevada */
  granada: () => `
    ${neuBerg(0, 42, 18, 92, 84, .42)}${neuBerg(108, 158, 12, 200, 84, .42)}${neuBerg(44, 102, 6, 160, 84, .42)}
    ${shape("M0 92Q40 74 90 78T200 84V148H0z", "green")}
    ${shape("M0 116Q40 96 100 98T200 108V148H0z", "leaf")}
    ${neuBlock(8, 110, 184, 30, "brick", .03)}${crenels(9, 80, 23, 8, 5, "brick")}
    ${[[18, 26, 56], [78, 36, 70], [150, 24, 52]].map(([x, w, h]) => neuBlock(x, 114, w, h, "w2", .24) + crenels(x, 114 - h, Math.floor(w / 7.2), 7.2, 4.600, "w2") + rect(x, 114 - h, w, 2, "shade")).join("")}
    ${neuFenster(24, 68, 2, 2, 9, 17, 5, 10, { round: true, color: "open" })}${neuFenster(155, 72, 2, 2, 8, 16, 5, 10, { round: true, color: "open" })}
    ${neuFenster(83.500, 54, 3, 1, 9.500, 17, 6, 12, { round: true, color: "open" })}${arch(88, 92, 16, 24, "roof")}${arch(90.500, 92, 11, 20, "open")}
    ${neuBlock(50, 96, 24, 24, "w1", .25)}${neuGiebel(47, 73, 30, 10)}${arches(53, 94, 3, 6.500, 4.600, 13)}${neuBlock(118, 98, 28, 24, "w3", .25)}${neuGiebel(115, 75, 34, 10)}${arches(121, 96, 4, 6, 4.200, 13)}
    ${neuFahne(96, 44, 15)}
    ${[[6, 126, 34], [44, 122, 32], [70, 126, 36], [122, 124, 34], [146, 128, 36], [180, 124, 34], [194, 128, 30]].map(([x, b, h]) => cypress(x, b, h)).join("")}
    ${[[20, 126, 11], [56, 128, 12], [90, 124, 12], [108, 126, 11], [134, 130, 12], [166, 128, 12]].map(([x, b, r]) => bush(x, b, r)).join("")}
    ${shape("M0 124Q60 116 100 122T200 122V148H0z", "green")}
    ${houses([[4, 146, 22, 22, "white"], [26, 146, 20, 26, "white"], [46, 146, 22, 21, "w3"], [68, 146, 21, 25, "white"], [89, 146, 22, 21, "white"], [111, 146, 21, 26, "w3"], [132, 146, 22, 22, "white"], [154, 146, 21, 25, "white"], [175, 146, 21, 22, "w3"]], i => ({ roof: i % 2 ? "flat" : "gable", rows: 1 }))}${rect(0, 145, 200, 3, "stoneD")}`,
});

Object.assign(TRAVELLERS, {
  laeuferCabrio: neuCabrio(neuFigur("laeufer", -10, 2), "#d62828", "#f2b544"),
  springerCabrio: neuCabrio(neuFigur("springer", -12, 2, { dark: true }), "#f2b544", "#d62828"),
});
