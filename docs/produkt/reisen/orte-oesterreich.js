/* Orte der Reise Wiener Gambit: Wien, Graz, Innsbruck. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */
Object.assign(ART, {
  stephansdom: () => `
    ${houses([[0, 138, 22, 56, "w3"], [22, 138, 20, 64, "w1"], [158, 138, 20, 62, "w4"], [178, 138, 22, 54, "w5"]], i => ({ roof: i % 2 ? "gable" : "flat", cols: 2 }))}
    ${shape("M74 84L96 42H172L184 84z", "w5")}${range(4).map(r => range(8).map(i => { const y = 50 + r * 9, x = 92 - r * 4 + i * 9.600; return shape(`M${n1(x)} ${y}l4.800-4.500 4.800 4.500-4.800 4.500z`, ["w1", "copper", "white", "copper"][(i + r) % 4]); }).join("")).join("")}${shape("M172 42l12 42h-12l-8-42z", "shade")}
    ${neuBlock(74, 138, 110, 54, "stone", .06)}${rect(72, 83, 114, 3, "stoneD")}${range(6).map(i => rect(90 + i * 17, 88, 4, 50, "stoneD") + neuHelm(92 + i * 17, 88, 7, 13, "stone")).join("")}${range(5).map(i => shape(`M${96.500 + i * 17} 128v-22q0-6 4.500-9q4.500 3 4.500 9v22z`, "win") + rect(100.500 + i * 17, 100, 1, 28, "stone")).join("")}
    ${neuBlock(52, 138, 27, 82, "stone", .3)}${[70, 92, 114].map(y => rect(50, y, 31, 2.500, "stoneD")).join("")}${[[58, 88, 17], [58, 110, 16]].map(([x, b, h]) => shape(`M${x} ${b}v-${h - 5}q0-4 3.500-6q3.500 2 3.500 6v${h - 5}zM${x + 9} ${b}v-${h - 5}q0-4 3.500-6q3.500 2 3.500 6v${h - 5}z`, "open")).join("")}<circle cx="65.500" cy="126" r="6" ${f("white")}/><circle cx="65.500" cy="126" r="4.700" ${f("win")}/><path d="M65.500 126v-3.500M65.500 126h2.500" stroke="var(--white)" stroke-width="1"/>
    ${[52, 79].map(x => neuHelm(x, 58, 8, 20, "stone")).join("")}${neuHelm(65.500, 57, 25, 52, "stone")}${[44, 34, 25].map((y, i) => rect(65.500 - 5 + i * 1.400, y, 10 - i * 2.800, 2, "stoneD")).join("")}${[49, 39].map(y => rect(64, y, 3, 5, "open", 'rx="1.500"')).join("")}${neuKnauf(65.500, 7, 5)}
    ${rect(0, 137, 200, 11, "stoneD")}${rect(0, 137, 200, 2, "w3")}
    ${shape("M20 133h17l3 8H17z", "dark")}${shape("M21 133v-8q8-4 14 0v8z", "accent")}<circle cx="21" cy="143" r="4.500" fill="none" stroke="var(--dark)" stroke-width="1.700"/><circle cx="37" cy="143" r="4.500" fill="none" stroke="var(--dark)" stroke-width="1.700"/>
    ${shape("M43 143v-8q5-2 11-1l4-7 5 2 4 3-1 2-5 0-3 5 0 7h-2.500v-5h-8v5h-2.500v-3z", "trunk")}${shape("M57 128l2-3 1.500 3z", "trunk")}${[176, 192].map(x => neuBaum(x, 146, 8, 11)).join("")}`,

  graz: () => `
    ${shape("M0 128Q18 104 48 84T108 62T156 74T200 118V140H0z", "hill")}${shape("M62 82Q86 60 112 62T158 78L170 112H50z", "rock")}${shape("M76 76l12-8 4 44H70zM118 64l14 6 6 42h-22z", "rockD")}
    ${[[22, 112, 12], [42, 100, 12], [168, 100, 12], [186, 114, 12], [54, 92, 10], [154, 88, 10]].map(([x, b, r]) => bush(x, b, r)).join("")}
    ${neuBlock(88, 74, 32, 42, "white", .26)}${rect(82, 37, 44, 5, "trunk")}${range(9).map(i => rect(83 + i * 4.900, 32, 1.500, 6, "trunk")).join("")}${rect(82, 31, 44, 1.800, "trunk")}
    ${shape("M85 32L95 13H113L123 32z", "roof")}${shape("M113 13L123 32H112L107 13z", "shade")}${rect(97, 7, 14, 7, "w3")}${neuHelm(104, 8, 18, 7, "roof")}${[91, 104, 117].map(x => shape(`M${x - 4} 32l4-7 4 7z`, "brick")).join("")}
    <circle cx="101" cy="54" r="11" ${f("gold")}/><circle cx="101" cy="54" r="9.300" ${f("white")}/>${range(12).map(i => `<circle cx="${n1(101 + 7.600 * Math.cos(i * .5236))}" cy="${n1(54 + 7.600 * Math.sin(i * .5236))}" r=".8" ${f("dark")}/>`).join("")}<path d="M101 54v-6.500M101 54l4.500 2.500" stroke="var(--dark)" stroke-width="1.700" stroke-linecap="round"/>
    ${arch(97, 74, 7, 7)}
    <path d="M56 116l20-12-14-10 24-10-8-7 12-4" fill="none" stroke="var(--w3)" stroke-width="3" stroke-linejoin="round"/>
    ${houses([[2, 122, 22, 26, "w4"], [24, 120, 21, 30, "w3"], [45, 118, 22, 26, "w1"], [67, 118, 21, 30, "w5"], [88, 118, 22, 25, "w2"], [110, 118, 21, 30, "w3"], [131, 118, 22, 26, "w4"], [153, 120, 22, 30, "w1"], [175, 122, 23, 26, "w5"]], () => ({ door: false, rows: 1 }))}
    ${houses([[0, 139, 25, 32, "w1"], [25, 139, 25, 38, "w2"], [50, 139, 25, 33, "w5"], [75, 139, 25, 39, "w3"], [100, 139, 25, 33, "w4"], [125, 139, 25, 38, "w1"], [150, 139, 25, 33, "w3"], [175, 139, 25, 37, "w2"]], i => ({ cols: 3, roof: i % 3 === 2 ? "flat" : "gable" }))}
    ${rect(0, 138, 200, 3, "stoneD")}${neuWasser(140, 8, 7)}`,

  innsbruck: () => `
    ${neuBerg(0, 40, 24, 100, 96, .36)}${neuBerg(112, 166, 20, 200, 96, .36)}${neuBerg(44, 102, 4, 162, 96, .34)}
    ${shape("M0 94Q50 80 100 88T200 84V140H0z", "green")}
    ${neuBlock(20, 138, 22, 78, "w3", .28)}${rect(18, 60, 26, 3, "stoneD")}${arches(23, 78, 2, 8, 5.500, 12)}${neuKuppel(31, 60, 11, 11, "copper")}${rect(28.500, 42, 5, 8, "w3")}${neuHelm(31, 43, 9, 11, "copper")}${rect(27, 92, 8, 9, "win")}<circle cx="31" cy="112" r="5" ${f("white")}/><path d="M31 112v-3M31 112h2.500" stroke="var(--dark)" stroke-width="1"/>
    ${houses([[0, 138, 20, 56, "w4"], [42, 138, 24, 62, "w1"]], () => ({ roof: "flat" }))}
    ${neuBlock(66, 138, 68, 72, "w3", .1)}${neuGiebel(62, 67, 76, 20, "rockD")}${neuFenster(71, 74, 2, 4, 7, 15, 4.500, 8)}${neuFenster(119, 74, 2, 4, 7, 15, 4.500, 8)}
    ${neuBlock(84, 126, 32, 54, "white", .18)}${shape("M80 76L87 56H113L120 76z", "gold")}${range(4).map(r => range(7).map(i => rect(85.500 + i * 4.400 - r * .7 + (r % 2) * 1.500, 58 + r * 4.500, 3, 2.800, "lamp", 'rx="1.400"')).join("")).join("")}${shape("M113 56l7 20h-7l-4-20z", "shade")}
    ${rect(81, 76, 38, 3, "stoneD")}${arches(87, 92, 3, 9.500, 7, 12)}${rect(82, 92, 36, 8, "w3")}${["accent", "w1", "copper", "accent", "w1"].map((c, i) => shape(`M${84 + i * 6.700} 93h5v3.500l-2.500 2-2.500-2z`, c)).join("")}${rect(81, 100, 38, 2.500, "stoneD")}${neuFenster(87, 105, 3, 1, 9.500, 1, 7, 11)}${rect(82, 118, 36, 6, "w3")}${rect(81, 124, 38, 3, "stoneD")}${arches(87, 138, 2, 14.500, 11, 11)}
    ${houses([[134, 138, 22, 64, "w2"], [156, 138, 22, 56, "w5"], [178, 138, 22, 66, "w1"]], i => ({ roof: i === 1 ? "gable" : "flat" }))}${[134, 42].map(x => arch(x + 3, 138, 7, 12) + arch(x + 13, 138, 7, 12)).join("")}
    ${rect(0, 137, 200, 11, "stoneD")}${rect(0, 137, 200, 2, "w3")}${parasol(54, 146, 8)}${parasol(150, 146, 8)}${parasol(172, 146, 8)}${[16, 188].map(x => neuTanne(x, 147, 26)).join("")}`,
});
Object.assign(TRAVELLERS, {
  /* Der f-Bauer stürmt los: weißer Bauer im grünen Cabrio */
  bauerCabrio: neuCabrio(neuFigur("bauer", -10, 2), "#2f8a5b", "#ffe27a"),
});
