/* Orte der Philidor-Reise: Dreux, Versailles, Café de la Régence. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */
/** Mansarddach mit Gauben. */
const philidorMansarde = (x, base, w, h, n) => shape(`M${x - 2} ${base}L${x + 3} ${base - h}H${x + w - 3}L${x + w + 2} ${base}z`, "rockD") + rect(x + 3, base - h - 1.500, w - 6, 2, "gold")
  + range(n).map(i => { const c = x + (w / n) * (i + .5); return rect(c - 3, base - h * .72, 6, h * .6, "white") + rect(c - 1.800, base - h * .62, 3.600, h * .46, "win") + shape(`M${n1(c - 4)} ${n1(base - h * .7)}q4-5 8 0z`, "stoneD"); }).join("");
Object.assign(ART, {
  dreux: () => `
    ${shape("M0 104Q40 70 96 76T200 92V140H0z", "hill")}${[[14, 102, 9], [30, 94, 8], [176, 94, 8], [190, 102, 9]].map(([x, b, r]) => neuBaum(x, b, r, 9)).join("")}
    ${houses([[2, 122, 23, 34, "w3"], [25, 120, 22, 40, "w4"], [47, 119, 22, 34, "w5"], [131, 119, 22, 38, "w1"], [153, 120, 22, 34, "w3"], [175, 122, 23, 38, "w2"]], i => ({ roof: "gable", door: false }))}
    ${neuBlock(74, 138, 52, 86, "w3", .2)}${[[68, 14], [118, 14]].map(([x, w]) => neuBlock(x, 138, w, 92, "stone", .34) + rect(x - 1.500, 44, w + 3, 3, "stoneD") + neuHelm(x + w / 2, 44, w + 6, 26, "rockD") + neuKnauf(x + w / 2, 19, 6) + [58, 84, 110].map(y => rect(x + w / 2 - 2, y, 4, 9, "open", 'rx="2"')).join("")).join("")}
    ${rect(82, 52, 36, 2.500, "stoneD")}${shape("M80 52L88 30H112L120 52z", "rockD")}${shape("M112 30L120 52H108L104 30z", "shade")}${neuBlock(93, 31, 14, 12, "w3", .3)}${arch(96.500, 31, 7, 9)}${neuHelm(100, 19, 19, 15, "rockD")}${neuKnauf(100, 5, 4)}${[88, 106].map(x => rect(x, 38, 6, 10, "white") + rect(x + 1.200, 40, 3.600, 7, "win") + neuHelm(x + 3, 38, 9, 6, "stoneD")).join("")}
    ${[62, 84].map(y => [86, 97, 108].map(x => rect(x, y, 7, 13, "white") + rect(x + 1, y + 1, 5, 11, "win") + rect(x + 3.100, y + 1, .8, 11, "white")).join("")).join("")}${rect(82, 79, 36, 2, "stoneD")}${rect(82, 102, 36, 2, "stoneD")}${arch(91, 138, 18, 30, "stoneD")}${arch(93.500, 138, 13, 27, "open")}
    ${houses([[0, 140, 22, 26, "w1"], [22, 140, 22, 31, "w2"], [44, 140, 22, 26, "w3"], [134, 140, 22, 27, "w4"], [156, 140, 22, 31, "w5"], [178, 140, 22, 26, "w1"]], i => ({ roof: "gable", rows: 1 }))}${rect(0, 138, 200, 10, "stoneD")}${rect(0, 138, 200, 2, "w3")}
    ${shape("M60 147v-7h-3q0-3 3-3h7q3 0 3 3h-3v7z", "stone")}${neuBaum(144, 146, 7, 10)}${shape("M108 146h12l-1-5h-10z", "trunk")}${[110, 114, 118].map((x, i) => `<circle cx="${x}" cy="${139.500}" r="2.500" ${f(["accent", "w4", "w1"][i])}/>`).join("")}`,

  versailles: () => `
    ${[[8, 102, 12], [24, 98, 12], [176, 98, 12], [192, 102, 12]].map(([x, b, r]) => neuBaum(x, b, r, 12)).join("")}
    ${neuBlock(14, 106, 172, 38, "w3", .03)}${philidorMansarde(14, 68, 172, 15, 13)}${rect(12, 67, 176, 3, "stoneD")}
    ${range(14).map(i => i > 4 && i < 9 ? "" : arch(18 + i * 12.100, 103, 7, 15, "win") + rect(18 + i * 12.100, 73, 7, 11, "win")).join("")}${rect(14, 86, 172, 2, "stoneD")}
    ${[[10, 26], [164, 26]].map(([x, w]) => neuBlock(x, 110, w, 48, "brick", .2) + philidorMansarde(x, 62, w, 18, 2) + [x + 4, x + 14].map(a => rect(a, 70, 7, 12, "white") + rect(a + 1, 71, 5, 10, "win") + arch(a, 106, 7, 15, "white") + arch(a + 1, 106, 5, 13, "win")).join("")).join("")}
    ${neuBlock(68, 108, 64, 54, "white", .05)}${rect(65, 53, 70, 4, "stoneD")}${shape("M68 54Q100 18 132 54z", "rockD")}${shape("M100 36Q118 38 132 54H112z", "shade")}${neuGiebel(82, 54, 36, 14, "gold", false)}<circle cx="100" cy="49" r="3.800" ${f("white")}/>${rect(97, 28, 6, 9, "white")}${neuKuppel(100, 28, 5, 6, "gold")}
    ${[72, 82, 115, 125].map(x => rect(x, 58, 3, 48, "w3") + rect(x - 1, 57, 5, 2.500, "gold")).join("")}${[76.500, 91, 101, 119.500].map((x, i) => arch(x, 106, i % 3 ? 8 : 5, 20, "win") + rect(x, 62, i % 3 ? 8 : 5, 15, "win")).join("")}${rect(68, 81, 64, 3, "gold")}
    ${shape("M0 108H200V148H0z", "leaf")}${shape("M78 108H122L150 148H50z", "w3")}${shape("M88 112H112L124 142H76z", "sea")}${shape("M88 112H112L114 117H86z", "foam")}${shape("M98.700 104h2.600l1.700 24h-6z", "foam")}<path d="M100 106q-10 2-12 18M100 106q10 2 12 18" fill="none" stroke="var(--foam)" stroke-width="1.700"/>${shape("M92 130h16l-3 5H95z", "gold")}
    ${[[10, 146], [30, 146], [56, 128], [144, 128], [170, 146], [190, 146]].map(([x, b]) => shape(`M${x - 6} ${b}l6-20 6 20z`, "green") + shape(`M${x} ${b - 20}l6 20h-5z`, "shade")).join("")}${[[18, 120], [40, 134], [160, 134], [182, 120]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="4" ${f("green")}/>` + range(5).map(i => `<circle cx="${x - 7 + i * 3.500}" cy="${y - 1 + (i % 2)}" r="1.700" ${f(["accent", "white", "w4"][i % 3])}/>`).join("")).join("")}`,

  cafe: () => `
    ${neuBlock(0, 138, 46, 104, "w3", .1)}${philidorMansarde(0, 34, 46, 20, 3)}${neuBlock(154, 138, 46, 104, "w4", .12)}${philidorMansarde(154, 34, 46, 20, 3)}${neuBlock(46, 138, 108, 112, "white", .06)}${philidorMansarde(46, 26, 108, 22, 6)}
    ${[0, 154].map(x => neuFenster(x + 7, 42, 3, 3, 13, 21, 7, 13)).join("")}${[36, 58].map(y => range(6).map(i => rect(53 + i * 17, y, 9, 15, "stoneD") + rect(54 + i * 17, y + 1, 7, 13, "win") + rect(57 + i * 17, y + 1, 1, 13, "white") + rect(52 + i * 17, y + 13, 11, 3, "dark", 'rx="1"')).join("")).join("")}${rect(44, 78, 112, 3, "stoneD")}
    ${rect(48, 82, 104, 13, "green")}${shape("M64 86h72v5H64z", "gold")}${range(7).map(i => rect(67 + i * 10, 87, 6, 3, "green")).join("")}${rect(48, 95, 104, 43, "trunk")}${[53, 78, 110, 135].map((x, i) => rect(x, 100, i % 3 ? 12 : 12, 28, "lamp") + rect(x + 5.500, 100, 1, 28, "trunk") + rect(x, 111, 12, 1, "trunk")).join("")}${rect(94, 98, 12, 40, "dark")}${rect(95.500, 100, 9, 22, "lamp")}
    ${shape("M46 95H154L160 107H40z", "accent")}${range(7).map(i => shape(`M${n1(53.700 + i * 15.430)} 95h7.700l${n1((i - 3) * .9 + .4)} 12h-8.600z`, "white")).join("")}${range(14).map(i => shape(`M${n1(40 + i * 8.570)} 107h8.570q-4.300 5-8.570 0z`, i % 2 ? "white" : "accent")).join("")}
    ${[12, 166].map(x => neuFenster(x, 108, 2, 1, 14, 1, 9, 15) + rect(x - 2, 104, 27, 3, "stoneD")).join("")}${rect(0, 137, 200, 11, "stoneD")}${rect(0, 137, 200, 2, "w3")}
    ${[68, 130].map(x => `<ellipse cx="${x}" cy="124" rx="14" ry="3.200" ${f("w3")}/>` + rect(x - 1, 125, 2, 18, "dark") + rect(x - 6, 142, 12, 2, "dark") + [-20, 17].map(d => rect(x + d, 116, 2, 28, "dark") + rect(x + d + (d < 0 ? 0 : -6), 130, 9, 2, "accent") + rect(x + d + (d < 0 ? 7 : -6), 131, 1.500, 13, "dark")).join("")).join("")}
    ${shape("M60 123l4-3h9l4 3z", "dark")}${range(4).map(i => rect(62.500 + i * 3.200, 120.800, 1.600, 1.500, "white")).join("")}${[[65, "white"], [72, "dark"]].map(([x, c]) => shape(`M${x - 1.700} 121l1-5h1.400l1 5z`, c) + `<circle cx="${x}" cy="115" r="1.700" ${f(c)}/>`).join("")}${shape("M127 118h7v5h-7z", "white")}${rect(133.500, 119, 2.500, 2.500, "white", 'rx="1"')}<path d="M129 116q-1.500-2.500 0-4M132 116q-1.500-2.500 0-4" stroke="var(--white)" stroke-width="1" fill="none"/>
    ${[28, 172].map(x => rect(x - 1, 92, 2, 50, "dark") + rect(x - 3.500, 82, 7, 9, "lamp") + shape(`M${x - 5} 82h10l-3-5h-4z`, "dark") + rect(x - 4, 141, 8, 3, "dark")).join("")}`,
});
Object.assign(TRAVELLERS, {
  /* Schwarzer Bauer („die Seele des Spiels“) in der Kutsche, blau */
  bauerKutsche: TRAVELLERS.dameKutsche ? (s => { const a = s.indexOf('<path d="M-6 -12Q'), b = s.indexOf('<path d="M-30 -5Q'); return s.slice(0, a) + neuFigur("bauer", 0, 8, { dark: true, s: 1.050 }) + s.slice(b); })(TRAVELLERS.dameKutsche).replaceAll("#d98b9c", "#2f7fd6") : "",
});
