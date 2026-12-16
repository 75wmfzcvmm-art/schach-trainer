/* Orte der Reise Schottland und die Dampflok als Reisender. Bauteile: zeichnungen.js, orte-sueditalien.js */
const schottlandLine = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const schottlandMix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const schottlandPts = list => list.map(([x, y]) => `${n1(x)} ${n1(y)}`).join("L");

/** Berg als Dreieck: Gipfel p, linker Fuß l, rechter Fuß r. Rechte Hälfte im Schatten, Schneehaube folgt den Flanken. */
function schottlandPeak(p, l, r, color, snow = 0, base = 148) {
  const body = shape(`M${schottlandPts([l, p, r])}V${base}H${l[0]}z`, color) + shape(`M${schottlandPts([p, r])}V${base}H${p[0]}z`, "shade");
  if (!snow) return body;
  const a = schottlandMix(p, l, snow), b = schottlandMix(p, r, snow), d = (a[1] - p[1]) * 0.42 + 1;
  const t = (u, k) => { const q = schottlandMix(a, b, u); return [q[0], q[1] + k * d]; };
  const m = [p[0], schottlandMix(a, b, (p[0] - a[0]) / (b[0] - a[0]))[1] + d * 0.8];
  const left = [a, t(0.12, 0.6), t(0.2, -0.1), t(0.3, 0.9), m];
  const right = [m, t(0.7, 0.9), t(0.8, -0.1), t(0.88, 0.6), b];
  return body + shape(`M${schottlandPts([p, ...left])}z`, "white") + shape(`M${schottlandPts([p, ...right])}z`, "shade") + shape(`M${schottlandPts([p, ...right])}z`, "white", 'opacity=".55"');
}

/** Stufengiebel (Eilean Donan): x, Unterkante, Breite, Stufenzahl, Stufenhöhe. */
function schottlandStep(x, base, w, n, sh, color) {
  const c = x + w / 2, sw = w / 2 / n, up = [[x, base]];
  for (let i = 1; i <= n; i++) up.push([x + (i - 1) * sw, base - i * sh], [x + i * sw, base - i * sh]);
  const down = [...up.slice(0, -1)].reverse().map(([px, py]) => [2 * c - px, py]);
  return shape(`M${schottlandPts([...up, ...down])}z`, color);
}

/** Felsnadel: Mitte cx, Unterkante base, Breite w, Höhe h, Neigung lean. Rechte Seite im Schatten. */
function schottlandSpire(cx, base, w, h, lean = 0) {
  const at = (k, y) => [cx + w * k + lean * y * y, base - h * y];
  const left = [at(-0.5, 0), at(-0.4, 0.3), at(-0.3, 0.55), at(-0.34, 0.74), at(-0.2, 0.92), at(-0.06, 1)];
  const right = [at(0.08, 1), at(0.2, 0.9), at(0.26, 0.7), at(0.2, 0.52), at(0.34, 0.3), at(0.5, 0)];
  const lit = [at(0.08, 1), at(0.2, 0.9), at(0.26, 0.7), at(0.2, 0.52), at(0.34, 0.3), at(0.5, 0), at(0.1, 0)];
  return shape(`M${schottlandPts([...left, ...right])}z`, "rock") + shape(`M${schottlandPts(lit)}z`, "rockD")
    + schottlandLine(`M${schottlandPts([at(-0.18, 0.62), at(-0.05, 0.6)])}M${schottlandPts([at(-0.3, 0.3), at(-0.12, 0.27)])}`, "rockD", 1.2);
}

/** Schlanke Fichte aus drei Stufen. */
const schottlandFir = (x, base, h = 28) => rect(x - 1, base - 4, 2, 4, "trunk")
  + [0, 1, 2].map(i => shape(`M${x - h * (0.3 - i * 0.07)} ${base - 3 - i * h * 0.27}L${x} ${base - h * (0.5 + i * 0.25)}L${x + h * (0.3 - i * 0.07)} ${base - 3 - i * h * 0.27}z`, i % 2 ? "leaf" : "green")).join("");

/** Kleines sauberes Schaf. */
const schottlandSheep = (x, base, s = 1) => `<g transform="translate(${x} ${base}) scale(${s})">${rect(-3.4, -3.4, 1.2, 3.4, "dark")}${rect(2.2, -3.4, 1.2, 3.4, "dark")}`
  + `<ellipse cx="0" cy="-5.6" rx="5.2" ry="3.7" ${f("white")}/><ellipse cx="3" cy="-6.4" rx="2.6" ry="2.2" ${f("white")}/>`
  + `<ellipse cx="6.2" cy="-5.6" rx="1.9" ry="2.2" ${f("dark")}/></g>`;

/** Hochlandrind, klein und sauber: Zottelfell, Hörner. Blick nach rechts. */
const schottlandCow = (x, base, s = 1) => `<g transform="translate(${x} ${base}) scale(${s})">${rect(-6, -4, 2.2, 4, "dark")}${rect(3, -4, 2.2, 4, "dark")}`
  + shape("M-9 -7q0-5 5-5h8q4 0 6 3l1 4v3l-2 3-2-2-2 3-2-2-2 3-2-2-2 3-2-3-2 2-2-3z", "roof")
  + shape("M8 -11q5-1 6 3l-1 5-4 1-3-3z", "roof") + shape("M9 -10q2-3 5-2l.5 2-3 1z", "brick") + rect(12, -7, 3, 2.6, "dark", 'rx="1"')
  + schottlandLine("M9.500 -11q-3-3-1-6M14 -10q3-3 2-6", "w3", 1.4) + `<circle cx="11" cy="-8" r=".7" ${f("dark")}/></g>`;

Object.assign(ART, {
  edinburgh: () => {
    const homes = [[0, 19, 34, "w2"], [19, 20, 42, "w1"], [39, 19, 36, "w4"], [58, 21, 44, "w3"], [79, 19, 34, "w2"], [98, 22, 42, "w1"], [120, 19, 36, "w4"], [139, 21, 44, "w3"], [175, 25, 38, "w2"]];
    return `
    ${shape("M0 148V122L5 106L12 94L22 86L34 81H134L146 86L158 98L172 112L200 124V148z", "rock")}
    ${shape("M104 148L110 81H134L146 86L158 98L172 112L200 124V148z", "rockD")}${shape("M0 122L5 106L12 94L22 86L30 81L34 148H0z", "rockD")}
    ${schottlandLine("M52 148V128L58 112L55 94M82 148L86 126L82 106M122 148L124 124", "rockD", 1.8)}${shape("M30 86Q60 80 100 84T146 90L142 86H34z", "green")}
    <g transform="translate(0 10)">
    ${rect(36, 32, 18, 30, "stone")}${rect(48, 32, 6, 30, "shade")}${crenels(36, 32, 3, 7, 4.5)}${arch(42, 50, 5, 11, "win")}
    ${rect(56, 40, 40, 22, "w3")}${rect(86, 40, 10, 22, "shade")}${shape("M54 41L76 27L98 41z", "roof")}${[62, 72, 82].map(x => arch(x, 56, 5, 11, "win")).join("")}
    ${rect(100, 22, 16, 40, "stone")}${rect(110, 22, 6, 40, "shade")}${crenels(100, 22, 3, 6, 4.5)}${arch(105.5, 46, 5, 11, "win")}
    ${rect(107.2, -8, 1.6, 27, "dark")}${rect(108.8, -7, 18, 10, "sea")}${schottlandLine("M109.500 -6.500L126 2.500M126 -6.500L109.500 2.500", "white", 1.8)}
    ${rect(118, 36, 18, 26, "stone")}${rect(130, 36, 6, 26, "shade")}${crenels(118, 36, 3, 7, 4.5)}${arch(124, 56, 5, 10, "win")}
    ${rect(32, 60, 104, 12, "stone")}${rect(124, 60, 12, 12, "shade")}${crenels(32, 60, 13, 8, 5)}${[44, 60, 100, 112].map(x => rect(x, 63, 2, 5, "open")).join("")}${arch(75, 72, 10, 13, "open")}${rect(32, 70, 104, 2, "stoneD")}
    </g>
    ${homes.map(([x, w, h], i) => rect(x + 3 + (i % 2) * (w - 9.5), 148 - h - 11, 3.6, 12, "brick")).join("")}
    ${homes.map(([x, w, h, c], i) => house(x, 148, w, h, c, { roof: i % 4 === 3 ? "flat" : "gable", cols: 2, door: false })).join("")}
    ${rect(160, 120, 15, 28, "stone")}${rect(169, 120, 6, 28, "shade")}${rect(160, 128, 15, 2.5, "stoneD")}${arch(164, 148, 7, 14, "open")}
    <g transform="translate(0 28)">${rect(160, 82, 15, 40, "stone")}${rect(169, 82, 6, 38, "shade")}${rect(158, 80, 19, 3, "stoneD")}${rect(161, 68, 13, 12, "stone")}${arch(165, 80, 5, 9, "open")}
    ${shape("M161 68Q161 52 167.500 50Q174 52 174 68H171Q171 56 167.500 54Q164 56 164 68z", "stone")}${rect(166.800, 38, 1.400, 14, "stoneD")}<circle cx="167.500" cy="37" r="1.800" ${f("gold")}/>
    <circle cx="167.500" cy="96" r="4.500" ${f("white")}/>${schottlandLine("M167.500 96V93M167.500 96L169.500 97", "dark", 1)}</g>`;
  },

  stirling: () => `
    ${shape("M146 126C158 102 170 82 184 79C196 78 200 84 200 92V148H146z", "hill")}${shape("M158 148C168 120 182 104 200 100V148z", "leaf")}
    ${rect(178, 40, 10, 42, "stone")}${rect(184, 40, 4, 42, "shade")}${rect(176, 37, 14, 4, "stoneD")}${shape("M178 37L183 22L188 37z", "roof")}${arch(180.500, 58, 5, 10, "win")}${rect(176, 66, 14, 2, "stoneD")}
    ${rect(182.300, 10, 1.400, 12, "dark")}${shape("M183.700 10h8l-3 2.500 3 2.500h-8z", "accent")}
    ${shape("M0 124C14 112 22 100 26 90C28 76 30 68 36 66H146C152 68 156 80 162 92C172 108 186 116 200 118V148H0z", "hill")}
    ${shape("M0 130C20 120 40 108 52 96C64 86 92 84 120 90C140 94 150 104 162 112C176 120 188 122 200 124V148H0z", "leaf")}
    ${shape("M36 66H146C152 68 156 80 162 92L148 98L134 93L118 101L100 94L80 100L60 94L40 100L26 90C28 76 30 68 36 66z", "rock")}${shape("M104 66H146C152 68 156 80 162 92L148 98L134 93L118 101L104 95z", "rockD")}${schottlandLine("M52 70V92M74 70V96M124 70V92", "rockD", 1.400)}
    <g transform="translate(-30.600 -8.200) scale(1.280)">
    ${rect(54, 28, 12, 30, "stone")}${rect(61, 28, 5, 30, "shade")}${shape("M52 29L60 14L68 29z", "roof")}${arch(57, 46, 5, 10, "win")}
    ${rect(68, 34, 40, 24, "w1")}${rect(100, 34, 8, 24, "shade")}${shape("M65 35L88 20L111 35z", "roof")}${[72, 80, 88, 96].map(x => arch(x, 52, 5, 11, "win")).join("")}
    ${rect(112, 30, 8, 28, "stone")}${rect(126, 30, 8, 28, "stone")}${rect(120, 38, 6, 20, "stone")}${rect(128, 30, 6, 28, "shade")}
    ${shape("M110.500 31L116 18L121.500 31z", "roof")}${shape("M124.500 31L130 18L135.500 31z", "roof")}${arch(120.500, 58, 5, 11, "open")}${rect(113.500, 38, 3, 6, "win")}${rect(127.500, 38, 3, 6, "win")}
    ${rect(54, 50, 80, 10, "stone")}${crenels(54, 50, 10, 8.200, 5)}${rect(54, 57, 80, 3, "stoneD")}
    </g>
    ${bush(20, 112, 8)}${bush(40, 112, 7)}${bush(152, 108, 7)}${bush(170, 120, 8)}
    ${rect(0, 134, 200, 14, "sea")}${schottlandLine("M12 141q10-3 20 0t20 0M110 143q10-3 20 0t20 0M150 138q8-2 16 0", "white", 1.400)}
    ${(() => {
      const holes = [13, 59, 105, 151].map((x, i) => { const top = i % 3 === 0 ? 128 : 120; return `M${x} 146V${top + 18}a18 18 0 0 1 36 0V146z`; }).join("");
      return shape(`M0 128Q100 96 200 128V148H0z${holes}`, "stone", 'fill-rule="evenodd"')
        + shape("M0 128Q100 96 200 128V131Q100 99 0 131z", "stoneD")
        + [13, 59, 105].map(x => rect(x + 42, 120, 4, 26, "shade")).join("") + [49, 95, 141].map(x => shape(`M${x} 146l5-5 5 5z`, "stoneD")).join("")
        + shape("M0 146h200v2H0z", "stoneD");
    })()}`,
});

Object.assign(ART, {
  glencoe: () => `
    ${schottlandPeak([46, 20], [0, 74], [96, 96], "hill", 0.3)}${schottlandPeak([132, 10], [84, 92], [200, 64], "hill", 0.3)}
    ${schottlandPeak([22, 54], [0, 84], [66, 116], "rockD", 0.18)}${schottlandPeak([184, 46], [130, 112], [200, 70], "rockD", 0.2)}
    ${shape("M0 108C22 92 46 100 66 116C78 128 90 138 100 148H0z", "leaf")}${shape("M200 100C176 90 150 104 132 122C120 134 112 142 106 148H200z", "leaf")}
    ${shape("M10 114Q22 104 38 108Q46 114 42 120Q26 126 10 122zM48 122Q58 116 68 122Q70 128 58 130zM150 104Q168 98 184 104Q192 110 186 114Q168 118 152 112zM136 118Q146 114 156 120Q154 126 142 126z", "w4")}
    ${shape("M0 128C30 122 56 128 82 134S130 134 160 128 190 126 200 130V148H0z", "green")}
        ${shape("M0 134Q40 126 74 134T150 134L200 138V148H0z", "leaf")}
    ${shape("M99 124Q101 123 103 124Q104 134 112 140Q124 145 138 148H94Q102 142 100 136Q97 130 99 124z", "sea")}${schottlandLine("M101 130Q102 138 112 143M98 146Q108 144 120 147", "white", 1.2)}
    ${rect(28, 112, 30, 20, "white")}${rect(50, 112, 8, 20, "shade")}${shape("M25 113L43 99L61 113z", "stoneD")}${rect(48, 98, 4, 8, "stone")}${rect(32, 118, 6, 7, "win")}${rect(44, 118, 6, 7, "win")}${arch(40, 132, 0.1, 0.1, "open")}
    ${schottlandFir(10, 138, 30)}${schottlandFir(72, 136, 22)}${schottlandFir(190, 140, 32)}${schottlandFir(176, 142, 22)}
    ${schottlandCow(128, 142, 0.8)}${schottlandCow(154, 146, 0.8)}
    ${rect(0, 145, 200, 3, "rockD")}`,

  glenfinnan: () => {
    const xs = Array.from({ length: 10 }, (_, i) => 5 + i * 19.5);
    const holes = xs.map(x => `M${x} 140V91a7.250 7.250 0 0 1 14.500 0V140z`).join("");
    const car = x => rect(x, 46, 22, 14, "accent") + rect(x, 56, 22, 1.600, "white") + [0, 1, 2, 3].map(i => rect(x + 2.500 + i * 5, 49, 3.500, 4.500, "win")).join("")
      + rect(x - 0.5, 44, 23, 2.500, "brick") + [4, 17].map(d => `<circle cx="${x + d}" cy="61.200" r="2.800" ${f("dark")}/>`).join("");
    return `
    ${schottlandPeak([40, 14], [0, 66], [90, 100], "hill", 0.3)}${schottlandPeak([150, 8], [96, 92], [200, 70], "hill", 0.3)}
    ${shape("M0 110Q40 84 90 104T200 90V148H0z", "leaf")}${shape("M0 124Q60 104 110 120T200 112V148H0z", "hill")}${shape("M0 134q50-8 100-2t100-2v18H0z", "green")}
    ${shape(`M0 64H200V148H0z${holes}`, "stone", 'fill-rule="evenodd"')}
    ${xs.map(x => rect(x + 17.500, 80, 2, 60, "shade")).join("")}${rect(0, 76, 200, 3, "stoneD")}${rect(0, 64, 200, 3, "stoneD")}${rect(0, 140, 200, 8, "stoneD")}
    ${[0, 1, 2, 3, 4].map(i => car(12 + i * 23.500)).join("")}
    ${rect(131, 47, 15, 10, "dark")}${shape("M132 47q4-5 8-3t6 3z", "rockD")}${[136, 142].map(x => `<circle cx="${x}" cy="60.800" r="3.200" ${f("dark")}/>`).join("")}
    ${rect(147, 56, 43, 4, "dark")}${rect(158, 44, 30, 12, "dark", 'rx="3"')}${rect(147, 38, 13, 18, "dark")}${rect(145.500, 35, 16, 3, "accent")}${rect(149.500, 41, 5.500, 5.500, "lamp")}
    ${rect(160, 46, 26, 1.600, "rockD")}${rect(166, 40.500, 6, 4, "gold", 'rx="1.500"')}${rect(168, 44, 1.500, 12, "gold")}${rect(176, 44, 1.500, 12, "gold")}${rect(181, 36, 4, 9, "dark")}${rect(179.500, 34, 7, 3, "dark")}
    <circle cx="188.500" cy="49" r="1.800" ${f("lamp")}/>${shape("M189 57L194 64H187z", "dark")}${[156, 166, 176].map(x => `<circle cx="${x}" cy="60.500" r="3.600" ${f("dark")}/><circle cx="${x}" cy="60.500" r="1.100" ${f("white")}/>`).join("")}
    <g ${f("white")}><circle cx="179" cy="27" r="3.500"/><circle cx="171" cy="21" r="4.500"/><circle cx="161" cy="17" r="5"/><circle cx="150" cy="16" r="4"/></g>`;
  },

  eileandonan: () => {
    const holes = [4, 22, 40].map(x => `M${x} 132V121a6 6 0 0 1 12 0V132z`).join("");
    return `
    ${schottlandPeak([30, 28], [0, 70], [78, 122], "hill", 0.28, 122)}${schottlandPeak([108, 10], [56, 100], [166, 122], "hill", 0.28, 122)}${schottlandPeak([176, 36], [136, 104], [200, 80], "hill", 0.28, 122)}
    ${schottlandPeak([66, 58], [0, 100], [124, 122], "rockD", 0.2, 122)}${schottlandPeak([154, 62], [104, 122], [200, 100], "rockD", 0.2, 122)}
    ${rect(0, 122, 200, 26, "sea")}${schottlandLine("M6 142q10-3 20 0t20 0M110 144q10-3 20 0t20 0M150 138q10-3 20 0t20 0M70 138q8-2 16 0", "white", 1.400)}
    ${shape("M44 128Q48 114 62 109L84 105H156L172 109Q188 114 192 128Q116 138 44 128z", "rock")}${shape("M60 128Q64 122 74 122L90 124 108 122 130 125 160 122Q176 124 186 128Q116 136 60 128z", "rockD")}
    ${rect(58, 90, 24, 18, "stone")}${crenels(58, 90, 4, 6.500, 4.500)}${rect(74, 90, 8, 18, "shade")}${arch(63, 108, 8, 14, "open")}${rect(70, 94, 2, 5, "open")}
    ${rect(164, 90, 24, 18, "stone")}${crenels(164, 90, 4, 6.500, 4.500)}${rect(180, 90, 8, 18, "shade")}${rect(170, 94, 2, 5, "open")}
    ${rect(106, 76, 36, 32, "stone")}${rect(134, 76, 8, 32, "shade")}${crenels(106, 76, 5, 7.500, 5)}${arch(112, 108, 8, 14, "open")}${[124, 132].map(x => rect(x, 84, 3.500, 7, "win")).join("")}
    ${rect(144, 66, 18, 42, "stone")}${rect(156, 66, 6, 42, "shade")}${crenels(144, 66, 3, 7, 4.500)}${rect(149, 74, 4, 8, "win")}
    ${schottlandStep(78, 58, 28, 3, 4.500, "stone")}${rect(78, 58, 28, 50, "stone")}${rect(98, 58, 8, 50, "shade")}
    ${rect(94, 36, 3.500, 8, "stoneD")}${arch(84, 86, 6, 12, "win")}${arch(94, 86, 6, 12, "win")}${rect(86, 70, 4, 7, "win")}${rect(94, 70, 4, 7, "win")}${arch(87, 108, 10, 18, "open")}${rect(78, 62, 28, 2, "stoneD")}
    ${rect(58, 106, 130, 3, "stoneD")}
    ${shape(`M0 108H56V134H0z${holes}`, "stone", 'fill-rule="evenodd"')}${rect(0, 108, 58, 3, "stoneD")}${[16, 34, 52].map(x => rect(x - 2, 112, 2, 20, "shade")).join("")}
    ${[2, 20, 38, 52].map(x => `<ellipse cx="${x + 4}" cy="134" rx="6" ry="1.600" ${f("white")}/>`).join("")}${schottlandLine("M60 135Q116 141 186 131", "white", 1.800)}`;
  },

  skye: () => `
    ${shape("M0 30L22 22 48 30 74 14 100 24 124 14 150 26 176 18 200 28V148H0z", "hill")}
    ${shape("M0 56Q30 40 62 56T124 66Q160 78 176 100T200 110V148H0z", "leaf")}
    ${shape("M0 80Q28 72 54 90T112 124V148H0z", "hill")}
    ${schottlandSpire(24, 118, 12, 40, -2)}${schottlandSpire(38, 122, 14, 66, -4)}${schottlandSpire(60, 126, 22, 112, 6)}${schottlandSpire(82, 124, 15, 72, 8)}${schottlandSpire(100, 124, 11, 46, 3)}
    ${shape("M0 112Q20 104 40 112T84 122Q104 126 112 140V148H0z", "green")}${shape("M0 128Q24 122 52 130T110 140V148H0z", "leaf")}
    ${rect(104, 124, 96, 24, "sea")}
    ${shape("M122 126L124 98 128 84 128 72H150L152 80H200V126z", "rock")}${shape("M146 126L148 100 152 80H200V126z", "rockD")}${rect(152, 77, 48, 4, "green")}${rect(128, 70, 22, 4, "green")}
    ${rect(128, 70.500, 10, 3.500, "sea")}${shape("M132 74H138L140 126H131z", "white")}
    ${schottlandLine("M133 90V110M136 84V104", "sea", 0.8)}${shape("M126 126Q135 120 144 126Q135 132 126 126z", "white")}${schottlandLine("M118 132q8-3 16 0t16 0M150 138q8-3 16 0t16 0", "white", 1.400)}
    ${rect(154, 66, 22, 12, "white")}${shape("M152 67L165 58L178 67z", "stoneD")}${rect(158, 69, 4, 5, "win")}${rect(168, 69, 4, 5, "win")}
    ${shape("M180 80L182 40H188L190 80z", "white")}${rect(181.500, 52, 7, 6, "accent")}${rect(182, 66, 7, 6, "accent")}${rect(179.500, 36, 11, 4, "dark")}${rect(182, 28, 6, 8, "lamp")}${shape("M181 28L185 20 189 28z", "accent")}
    ${schottlandSheep(16, 138, 1.100)}${schottlandSheep(40, 143, 1)}${schottlandSheep(78, 140, 1)}
    ${rect(0, 145, 200, 3, "rockD")}`,
});

Object.assign(TRAVELLERS, {
  springerLok: `<ellipse cx="0" cy="19" rx="33" ry="5" fill="#2a2230" opacity=".25"/>
    <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-33 3h64v7h-64z" fill="#d62828"/>
      <rect x="-9" y="-20" width="37" height="22" rx="5" fill="#2f7a52"/><path d="M-2-20v22M24-20v22" stroke-width="1.600" stroke="#ffe27a"/>
      <path d="M6-20q0-10 6.500-10t6.500 10z" fill="#ffe27a"/><path d="M26-20l1-12h-3l-1-3h11l-1 3h-3l1 12z" fill="#554a54"/><circle cx="29" cy="-10" r="3" fill="#ffe27a"/><path d="M28 1l6 12h-6z" fill="#554a54"/>
      <circle cx="-14" cy="12" r="7.500" fill="#554a54"/><circle cx="4" cy="12" r="7.500" fill="#554a54"/><circle cx="22" cy="14" r="5" fill="#554a54"/>
      <circle cx="-14" cy="12" r="2.200" fill="#fffaf0"/><circle cx="4" cy="12" r="2.200" fill="#fffaf0"/><path d="M-14 12H4" stroke-width="2.400" stroke="#ffe27a"/>
      <path d="M-33-24v27" stroke-width="3"/>
    </g>
    <g transform="translate(-17 -3) scale(1.120)">${KNIGHT.replace('fill="#3a3350" stroke="#fffaf0"', 'fill="#fffaf0" stroke="#2a2230"').replace('r="2" fill="#fffaf0"', 'r="2" fill="#2a2230"')}</g>
    <path d="M-33-9h24v12h-24z" fill="#2f7a52" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <g fill="#fffaf0" stroke="#2a2230" stroke-width="1.800"><circle cx="26" cy="-39" r="3.200"/><circle cx="18" cy="-44" r="4"/><circle cx="9" cy="-48" r="4.200"/></g>`
});
