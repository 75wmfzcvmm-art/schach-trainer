/* Orte der Englischen Reise: Stonehenge, Windsor, Dover. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */
const englandStein = (x, base, w, h, c = "rock") => shape(`M${x} ${base}l${n1(w * .08)}-${n1(h * .96)}q${n1(w * .4)}-3 ${n1(w * .8)} 0l${n1(w * .12)} ${n1(h * .96)}z`, c) + shape(`M${n1(x + w * .66)} ${base}l${n1(w * .02)}-${n1(h * .97)}l${n1(w * .2)} ${n1(h * .01)}l${n1(w * .12)} ${n1(h * .96)}z`, "shade");
const englandSchaf = (x, base) => `<circle cx="${x}" cy="${base - 6}" r="4.500" ${f("white")}/><circle cx="${x + 4}" cy="${base - 7}" r="4.500" ${f("white")}/><circle cx="${x + 7}" cy="${base - 5}" r="4" ${f("white")}/>` + rect(x, base - 3, 1.300, 3, "dark") + rect(x + 6, base - 3, 1.300, 3, "dark") + `<ellipse cx="${x - 4}" cy="${base - 7}" rx="2.600" ry="2.200" ${f("dark")}/>`;
Object.assign(ART, {
  stonehenge: () => `
    ${shape("M0 100Q40 78 92 84T200 78V148H0z", "hill")}${shape("M0 122Q60 102 110 108T200 104V148H0z", "leaf")}
    <circle cx="100" cy="42" r="19" ${f("lamp")}/><circle cx="100" cy="42" r="14" ${f("gold")}/>
    ${[[40, 15, 42], [62, 15, 46], [124, 15, 46], [146, 15, 42]].map(([x, w, h]) => englandStein(x, 116, w, h, "rockD")).join("")}${rect(37, 68, 43, 8, "rockD", 'rx="2"')}${rect(121, 64, 43, 8, "rockD", 'rx="2"')}
    ${[[76, 19, 66], [106, 19, 66]].map(([x, w, h]) => englandStein(x, 124, w, h)).join("")}${rect(71, 49, 59, 11, "rock", 'rx="2"')}${rect(71, 56, 59, 4, "shade")}
    ${[[6, 20, 54], [36, 20, 56], [146, 20, 56], [176, 20, 54]].map(([x, w, h]) => englandStein(x, 136, w, h)).join("")}${rect(2, 73, 58, 10, "rock", 'rx="2"')}${rect(2, 79, 58, 4, "shade")}${rect(142, 73, 58, 10, "rock", 'rx="2"')}${rect(142, 79, 58, 4, "shade")}
    ${shape("M0 134Q50 126 100 132T200 130V148H0z", "green")}${shape("M70 140q2-7 14-7h22q10 0 12 7z", "rock")}${shape("M106 133q10 0 12 7H100z", "rockD")}
    ${englandSchaf(28, 145)}${englandSchaf(44, 147)}${englandSchaf(146, 146)}${[[12, 146], [62, 146], [126, 146], [172, 145], [190, 147]].map(([x, y], i) => `<circle cx="${x}" cy="${y - 3}" r="1.900" ${f(["accent", "w1", "white"][i % 3])}/>`).join("")}`,

  windsor: () => `
    ${shape("M0 122Q40 88 100 86T200 118V148H0z", "hill")}
    ${shape("M62 104Q100 76 138 104z", "leaf")}
    ${neuBlock(74, 92, 52, 58, "stone", .28)}${rect(71, 34, 58, 4, "stoneD")}${crenels(72, 34, 8, 7.400, 4.800, "stone")}${neuFenster(82, 44, 4, 2, 10, 18, 4.500, 10, { round: true, color: "open" })}${rect(99, 8, 2, 24, "dark")}${shape("M101 8h20v11h-20z", "sea")}${shape("M101 12.300h20v2.400h-20zM109.800 8h2.400v11h-2.400z", "white")}${shape("M101 13h20v1h-20zM110.500 8h1v11h-1z", "accent")}
    ${neuBlock(0, 132, 200, 34, "stone", .02)}${crenels(1, 98, 25, 8, 5, "stone")}${rect(0, 104, 200, 2.500, "stoneD")}
    ${[[2, 27, 62], [42, 24, 54], [134, 24, 54], [171, 27, 62]].map(([x, w, h]) => neuBlock(x, 134, w, h, "w3", .3) + rect(x - 1.500, 134 - h, w + 3, 3, "stoneD") + crenels(x - 1, 134 - h, 4, (w - 1) / 3.500, 4.800, "w3") + neuFenster(x + w / 2 - 7, 134 - h + 11, 2, 2, 9, 18, 4, 9, { round: true, color: "win" })).join("")}
    ${[[78, 15, 52], [107, 15, 52]].map(([x, w, h]) => neuBlock(x, 138, w, h, "w3", .3) + rect(x - 1, 138 - h, w + 2, 3, "stoneD") + crenels(x, 138 - h, 3, 5.300, 3.600, "w3") + rect(x + 5.500, 100, 3.500, 11, "open", 'rx="1.700"')).join("")}${neuBlock(93, 138, 14, 42, "stone", 0)}${arch(93.500, 138, 13, 26)}
    ${shape("M0 134Q50 126 94 134H106Q150 126 200 134V148H0z", "green")}${shape("M94 136h12l16 12H78z", "w3")}
    ${[74, 126].map(x => rect(x - 3, 129, 6, 9, "accent") + rect(x - 2.500, 138, 2, 5, "dark") + rect(x + .5, 138, 2, 5, "dark") + `<circle cx="${x}" cy="127" r="2.300" ${f("w3")}/>` + rect(x - 3, 118, 6, 8, "dark", 'rx="2.800"')).join("")}
    ${[14, 34, 166, 186].map(x => neuBaum(x, 146, 9, 11)).join("")}${[52, 148].map(x => bush(x, 146, 8)).join("")}`,

  dover: () => `
    ${shape("M44 36Q90 26 130 32T200 28V136H66z", "white")}${shape("M70 62l16-8 6 78H74zM112 46l14-6 10 90h-18zM160 44l12-6 12 92h-20z", "shade")}${[[58, 74, 40], [84, 92, 44], [120, 70, 50], [150, 100, 44], [66, 112, 50]].map(([x, y, w]) => rect(x, y, w, 1.500, "stoneD", 'opacity=".55"')).join("")}
    ${shape("M40 38Q90 20 130 27T200 22V36Q170 34 130 40T48 46z", "leaf")}${shape("M40 38Q90 20 130 27T200 22V27Q170 26 130 32T44 42z", "green")}
    ${neuBlock(140, 26, 46, 14, "stone", .1)}${crenels(141, 12, 6, 8, 5, "stone")}${neuBlock(150, 24, 20, 20, "stone", .3)}${crenels(150, 4, 3, 7.500, 5, "stone")}${rect(157, 11, 4, 7, "open")}
    ${shape("M0 124Q60 116 120 126T200 122V148H0z", "sea")}${shape("M52 128Q110 116 200 124V130Q120 122 60 134z", "w3")}${shape("M52 131Q110 120 200 128v3Q120 126 58 136z", "foam")}
    ${shape("M6 130q10-12 26-10t22 10l4 6H2z", "rock")}${shape("M34 120q14 0 20 10l4 6H36z", "rockD")}
    ${shape("M20 126l4-76h14l4 76z", "white")}${shape("M21.100 106l1-18h17.800l1 18zM23.100 68l.8-14h14.200l.8 14z", "accent")}${shape("M34 50h4l4 76h-6z", "shade")}${rect(20, 46, 22, 4, "dark", 'rx="1"')}${rect(24, 32, 14, 14, "lamp")}${rect(30.300, 32, 1.400, 14, "dark")}${shape("M22 33a9 9 0 0 1 18 0z", "accent")}${neuKnauf(31, 25, 5)}${arch(28, 126, 7, 12)}
    ${[[10, 142], [44, 144], [92, 138], [150, 142], [176, 136]].map(([x, y]) => rect(x, y, 18, 1.400, "foam", 'rx=".7"')).join("")}
    ${shape("M104 134h62l-6 10h-50z", "sea")}${shape("M102 133h66l-6 11h-52z", "win")}${rect(112, 126, 42, 8, "white")}${rect(118, 120, 28, 6, "white")}${neuFenster(115, 128, 8, 1, 4.700, 1, 2.600, 3)}${shape("M128 120v-9h9v9z", "accent")}${rect(128, 112, 9, 2, "white")}
    ${[[74, 58], [92, 70], [60, 92]].map(([x, y]) => `<path d="M${x} ${y}q3-3.500 5 0q3-3.500 5 0" fill="none" stroke="var(--dark)" stroke-width="1.300" stroke-linecap="round"/>`).join("")}`,
});
Object.assign(TRAVELLERS, {
  /* Weißer Läufer (g2) im schwarzen Londoner Taxi mit offenem Dach */
  laeuferTaxi: neuSchatten() + neuFigur("laeufer", -6, 1) + neuLinie(`<path d="M-31 6q-1-9 7-10l4-9q1-3 4-3h22q3 0 5 3l5 8 11 2q5 1 5 6v6q0 3-3 3h-57q-3 0-3-3z" fill="#4a4152"/><path d="M-17-5l3-7h10v7zM0-5v-7h6l4 7z" fill="#d9eef4"/><path d="M-2-4v16" fill="none" stroke-width="1.300"/><path d="M8-16h-10" fill="none"/><rect x="7" y="-19" width="10" height="4" rx="1.500" fill="#f2b544" stroke-width="1.500"/><circle cx="30" cy="3" r="2.600" fill="#ffe27a" stroke-width="1.500"/>` + neuRad(-18, 13, 7, "#2a2230") + neuRad(18, 13, 7, "#2a2230")),
});
