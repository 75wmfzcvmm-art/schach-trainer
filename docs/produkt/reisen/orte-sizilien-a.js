/* Orte der Reise „Sizilien“ und der Bauer auf dem Dreirad als Reisefigur. Bauteile: zeichnungen.js */

/** Windmühle für die Salinen von Trapani: runder weißer Turm, rotes Kegeldach und 6 Lattenflügel. */
function sizilienaWindmill(cx, base, w, wallH, roofH, bladeR, angleOffset = -1.31) {
  const eave = base - wallH, peakY = eave - roofH, hy = eave - roofH * 0.28;
  const bw = w / 2, tw = w * 0.43, oh = tw + 2.5;
  const tower = rect(cx - bw - 1.5, base - 4, w + 3, 4, "stoneD", 'rx=".8"')
    + shape(`M${n1(cx - bw)} ${n1(base - 3)}L${n1(cx - tw)} ${n1(eave)}H${n1(cx + tw)}L${n1(cx + bw)} ${n1(base - 3)}q${n1(-bw)} 2.5 ${n1(-w)} 0z`, "white")
    + shape(`M${n1(cx + tw * 0.45)} ${n1(eave)}H${n1(cx + tw)}L${n1(cx + bw)} ${n1(base - 3)}H${n1(cx + bw * 0.45)}z`, "shade")
    + rect(cx - tw - 1.5, eave - 1.5, tw * 2 + 3, 2.5, "stoneD", 'rx=".8"')
    + arch(cx - w * 0.14, base - 3, w * 0.28, Math.min(13, wallH * 0.3), "open")
    + rect(cx - 2, eave + wallH * 0.24, 4, 5.5, "win", 'rx=".8"');
  const cone = shape(`M${n1(cx - oh)} ${n1(eave - 0.5)}L${n1(cx)} ${n1(peakY)}L${n1(cx + oh)} ${n1(eave - 0.5)}q${n1(-oh)} 3 ${n1(-2 * oh)} 0z`, "roof")
    + shape(`M${n1(cx + oh * 0.2)} ${n1(eave + 0.8)}L${n1(cx)} ${n1(peakY)}L${n1(cx + oh)} ${n1(eave - 0.5)}q${n1(-oh * 0.35)} 1.5 ${n1(-oh * 0.8)} 1.3z`, "shade")
    + `<circle cx="${n1(cx)}" cy="${n1(peakY - 1)}" r="1.8" ${f("gold")}/>`;
  const wLat = bladeR * 0.22;
  const wings = range(6).map(i => {
    const a = angleOffset + (i * Math.PI) / 3;
    const ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
    const pt = (r, s) => `${n1(cx + ux * r + px * s)} ${n1(hy + uy * r + py * s)}`;
    const r0 = bladeR * 0.24, r1 = bladeR * 0.96;
    const slats = [0.24, 0.42, 0.6, 0.78, 0.96].map(t =>
      `<path d="M${pt(bladeR * t, 0)}L${pt(bladeR * t, wLat)}" stroke="var(--stone)" stroke-width="1.2" stroke-linecap="round"/>`
    ).join("");
    return `<path d="M${pt(r0, wLat)}L${pt(r1, wLat)}M${pt(r0, wLat * 0.5)}L${pt(r1, wLat * 0.5)}" stroke="var(--stone)" stroke-width="1.2" stroke-linecap="round"/>`
      + slats
      + `<path d="M${pt(3, 0)}L${pt(bladeR, 0)}" stroke="var(--trunk)" stroke-width="2" stroke-linecap="round"/>`;
  }).join("");
  const hub = `<circle cx="${n1(cx)}" cy="${n1(hy)}" r="3.2" ${f("dark")}/><circle cx="${n1(cx)}" cy="${n1(hy)}" r="1.3" ${f("gold")}/>`;
  return tower + cone + wings + hub;
}

/** Weiße Salzpyramide mit Ziegelreihen zum Schutz gegen Regen. */
function sizilienaPyramid(cx, base, w, h) {
  const peakY = base - h;
  const body = shape(`M${n1(cx - w / 2)} ${n1(base)}L${n1(cx)} ${n1(peakY)}L${n1(cx + w / 2)} ${n1(base)}z`, "white")
    + shape(`M${n1(cx)} ${n1(peakY)}L${n1(cx + w / 2)} ${n1(base)}H${n1(cx + w * 0.06)}z`, "shade");
  const rows = [0.34, 0.58, 0.8].map((t, ri) => {
    const ry = peakY + h * t, rw = w * t * 0.92, count = 3 + ri * 2, step = rw / count;
    return range(count).map(i =>
      rect(cx - rw / 2 + i * step + 0.4, ry - 1.2, step - 0.8, 2.3, (i + ri) % 2 ? "roof" : "brick", 'rx=".5"')
    ).join("");
  }).join("");
  const cap = shape(`M${n1(cx - w * 0.12)} ${n1(peakY + h * 0.14)}L${n1(cx)} ${n1(peakY - 0.5)}L${n1(cx + w * 0.12)} ${n1(peakY + h * 0.14)}z`, "roof");
  return body + rows + cap;
}

/** Knorriger Olivenbaum mit silbergrüner Krone. */
function sizilienaOlive(x, base, h = 40) {
  const trunk = shape(`M${n1(x - 2.2)} ${n1(base)}Q${n1(x - 1)} ${n1(base - h * 0.35)} ${n1(x - 5)} ${n1(base - h * 0.62)}l2.4-1.2Q${n1(x + 0.5)} ${n1(base - h * 0.42)} ${n1(x + 1.2)} ${n1(base - h * 0.32)}Q${n1(x + 4)} ${n1(base - h * 0.48)} ${n1(x + 6)} ${n1(base - h * 0.6)}l2.2 1.2Q${n1(x + 3)} ${n1(base - h * 0.38)} ${n1(x + 2.4)} ${n1(base)}z`, "trunk");
  const cy = base - h * 0.72, rx = h * 0.34, ry = h * 0.22;
  const crown = `<ellipse cx="${n1(x)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" ${f("green")}/>`
    + `<ellipse cx="${n1(x - rx * 0.35)}" cy="${n1(cy - ry * 0.35)}" rx="${n1(rx * 0.65)}" ry="${n1(ry * 0.7)}" ${f("leaf")}/>`
    + `<ellipse cx="${n1(x + rx * 0.32)}" cy="${n1(cy - ry * 0.2)}" rx="${n1(rx * 0.52)}" ry="${n1(ry * 0.62)}" ${f("w5")}/>`
    + `<ellipse cx="${n1(x - rx * 0.1)}" cy="${n1(cy - ry * 0.58)}" rx="${n1(rx * 0.45)}" ry="${n1(ry * 0.5)}" ${f("leaf")}/>`;
  return trunk + crown;
}

/** Sizilianischer Feigenkaktus (Opuntia) mit Früchten. */
function sizilienaCactus(x, base, s = 1) {
  const pad = (dx, dy, rx, ry, rot, c) =>
    `<ellipse cx="${n1(x + dx * s)}" cy="${n1(base + dy * s)}" rx="${n1(rx * s)}" ry="${n1(ry * s)}" transform="rotate(${rot} ${n1(x + dx * s)} ${n1(base + dy * s)})" ${f(c)}/>`;
  return pad(0, -6, 4.2, 6.5, 0, "green")
    + pad(-6.5, -13, 3.6, 5.5, -26, "leaf")
    + pad(6.5, -14, 3.8, 5.8, 24, "green")
    + pad(-1.5, -18, 3.8, 5.8, -8, "leaf")
    + pad(8.5, -22, 3.0, 4.6, 15, "leaf")
    + `<circle cx="${n1(x - 8 * s)}" cy="${n1(base - 18.5 * s)}" r="${n1(1.4 * s)}" ${f("accent")}/>`
    + `<circle cx="${n1(x - 1.5 * s)}" cy="${n1(base - 24 * s)}" r="${n1(1.4 * s)}" ${f("w1")}/>`
    + `<circle cx="${n1(x + 9 * s)}" cy="${n1(base - 26.8 * s)}" r="${n1(1.3 * s)}" ${f("accent")}/>`;
}

/** Zickzack-Treppenlauf mit Stufen und schattierter Stützmauer. */
function sizilienaStairRun(x1, y1, x2, y2, wallH, wallCol) {
  const steps = 6;
  const wall = shape(`M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}v${n1(wallH)}L${n1(x1)} ${n1(y1 + wallH)}z`, wallCol);
  const treads = range(steps).map(i => {
    const t0 = i / steps, t1 = (i + 1) / steps;
    const sx0 = x1 + (x2 - x1) * t0, sy0 = y1 + (y2 - y1) * t0;
    const sx1 = x1 + (x2 - x1) * t1, sy1 = y1 + (y2 - y1) * t1;
    return shape(`M${n1(sx0)} ${n1(sy0)}H${n1(sx1)}V${n1(sy1)}H${n1(sx0)}z`, "white");
  }).join("");
  return wall + treads;
}

Object.assign(ART, {
  trapani: () => `
    ${shape("M0 118q55-8 105-4t95 2v6H0z", "hill")}
    ${rect(0, 114, 200, 26, "stoneD")}
    ${rect(4, 116, 54, 10, "white")}${rect(62, 116, 74, 10, "stone")}${rect(140, 116, 56, 10, "white")}
    ${rect(6, 118, 50, 2, "stone")}${rect(64, 118, 70, 2, "white")}${rect(142, 118, 52, 2, "stone")}
    ${rect(2, 128, 52, 11, "stone")}${rect(58, 128, 86, 11, "white")}${rect(148, 128, 50, 11, "stone")}
    ${rect(4, 130, 48, 2, "white")}${rect(150, 130, 46, 2, "white")}
    ${rect(52, 133, 98, 6, "stoneD")}
    ${sizilienaWindmill(46, 115, 26, 47, 22, 44, -1.32)}
    ${sizilienaWindmill(162, 116, 22, 40, 18, 33, -1.05)}
    ${sizilienaPyramid(72, 136, 30, 24)}
    ${sizilienaPyramid(104, 137, 38, 32)}
    ${sizilienaPyramid(134, 136, 28, 22)}
    ${rect(0, 138, 200, 10, "stone")}${rect(0, 138, 200, 2.5, "stoneD")}${rect(0, 146.5, 200, 1.5, "stoneD")}
    ${range(10).map(i => rect(8 + i * 20, 141.5, 1.4, 5, "stoneD")).join("")}
    ${range(9).map(i => rect(18 + i * 20, 140.5, 10, 1.2, "stoneD")).join("")}`,

  agrigent: () => {
    const colXs = [35, 61, 87, 113, 139, 165];
    const cols = colXs.map(cx =>
      shape(`M${n1(cx - 6.2)} 97L${n1(cx - 5)} 47H${n1(cx + 5)}L${n1(cx + 6.2)} 97z`, "stone")
      + shape(`M${n1(cx + 1.2)} 47H${n1(cx + 5)}L${n1(cx + 6.2)} 97H${n1(cx + 1.5)}z`, "shade")
      + rect(cx - 2.8, 48, 1.1, 48, "stoneD") + rect(cx - 0.5, 48, 1.1, 48, "stoneD")
      + shape(`M${n1(cx - 5)} 47L${n1(cx - 6.8)} 45H${n1(cx + 6.8)}L${n1(cx + 5)} 47z`, "stone")
      + rect(cx - 7.2, 43, 14.4, 2.2, "stone") + rect(cx + 2, 43, 5.2, 2.2, "shade")
    ).join("");
    const triglyphs = range(11).map(i => {
      const tx = 31 + i * 13.8;
      return rect(tx - 2.6, 31, 5.2, 6, "stone") + rect(tx - 1.3, 31.5, 0.9, 5, "stoneD") + rect(tx + 0.5, 31.5, 0.9, 5, "stoneD");
    }).join("");
    return `
      ${shape("M0 148C10 124 22 112 34 108H166C178 112 190 124 200 148z", "hill")}
      ${shape("M0 148L8 128L24 114L34 108H166L176 114L192 128L200 148z", "rock")}
      ${shape("M24 114l14 14-8 20H8l10-20zM74 113l14 17-6 18H62l6-18zM126 113l16 15-6 20h-22l6-18zM168 114l18 14 8 20h-22l-8-18z", "rockD")}
      ${shape("M0 148q22-14 48-6t44 6z", "leaf")}${shape("M116 148q42-16 84 0z", "hill")}
      ${rect(18, 105, 164, 4, "stone")}${rect(18, 108, 164, 1.2, "stoneD")}${rect(152, 105, 30, 4, "shade")}
      ${rect(22, 101, 156, 4, "stone")}${rect(22, 104, 156, 1.2, "stoneD")}${rect(148, 101, 30, 4, "shade")}
      ${rect(26, 97, 148, 4, "stone")}${rect(26, 100, 148, 1.2, "stoneD")}${rect(144, 97, 30, 4, "shade")}
      ${range(7).map(i => rect(36 + i * 20, 97, 1.2, 4, "stoneD") + rect(30 + i * 22, 101, 1.2, 4, "stoneD") + rect(24 + i * 24, 105, 1.2, 4, "stoneD")).join("")}
      ${rect(32, 43, 136, 54, "rockD")}${rect(48, 46, 104, 51, "stoneD")}${rect(48, 46, 104, 51, "shade")}${rect(86, 57, 28, 40, "open")}${rect(32, 43, 136, 7, "shade")}
      ${cols}
      ${rect(27, 37, 146, 6, "stone")}${rect(27, 41.5, 146, 1.5, "stoneD")}${rect(144, 37, 29, 6, "shade")}
      ${rect(27, 31, 146, 6, "stone")}${rect(27, 31, 146, 6, "shade")}${triglyphs}
      ${rect(23, 28, 154, 3.5, "stone")}${rect(23, 30.5, 154, 1.2, "stoneD")}
      ${shape("M22 28.5L100 5L178 28.5z", "stone")}
      ${shape("M35 26.5L100 9.5L165 26.5z", "stoneD")}
      ${shape("M100 9.5L165 26.5H100z", "shade")}
      ${sizilienaOlive(16, 136, 44)}
      ${sizilienaOlive(184, 136, 40)}
      ${sizilienaCactus(36, 146, 0.95)}
      ${sizilienaCactus(162, 146, 1.1)}
      ${bush(6, 147, 7)}${bush(194, 147, 7)}`;
  },

  ragusa: () => `
    ${shape("M0 148C14 118 32 90 54 66C68 50 82 46 100 46C118 46 132 50 146 66C168 90 186 118 200 148z", "hill")}
    ${shape("M0 148l16-24 14 6 6 18zM168 148l8-20 14 4 10 16z", "rock")}
    ${cypress(54, 66, 24)}${cypress(146, 66, 24)}${cypress(30, 108, 28)}${cypress(172, 108, 28)}
    ${rect(88, 22, 24, 11, "white")}${rect(107, 22, 5, 11, "shade")}${arches(90.5, 31, 3, 7, 4, 6, "win")}${rect(86, 20, 28, 2.5, "stoneD")}
    ${shape("M88 20a12 13 0 0 1 24 0z", "copper")}${shape("M100 7a12 13 0 0 1 12 13h-6a8 13 0 0 0-6-13z", "shade")}
    ${rect(97.5, 4, 5, 4, "white")}${rect(99, 5, 2, 2.5, "win")}${shape("M96.5 4.2L100 1.2L103.5 4.2z", "gold")}
    ${rect(80, 35, 40, 13, "w3")}${rect(113, 35, 7, 13, "shade")}
    ${rect(90, 27, 20, 9, "w3")}${shape("M80 35q6-8 10-7v7zM120 35q-6-8-10-7v7z", "w3")}
    ${shape("M89 28l11-6 11 6z", "roof")}${arch(96.5, 48, 7, 9)}${rect(84, 38, 4, 5, "win")}${rect(112, 38, 4, 5, "win")}${rect(98, 29, 4, 5, "win")}
    ${rect(74, 47, 52, 4, "stoneD")}${rect(74, 46, 52, 1.5, "white")}
    ${houses([
      [56, 70, 17, 16, "w1"], [73, 69, 17, 18, "w4"], [90, 68, 20, 17, "stone"], [110, 69, 17, 18, "w2"], [127, 70, 17, 16, "w5"],
    ], i => ({ roof: "gable", cols: 2, door: false }))}
    ${houses([
      [40, 90, 18, 17, "stone"], [58, 89, 18, 20, "w2"], [76, 88, 17, 18, "w5"], [107, 88, 17, 18, "w1"], [124, 89, 18, 20, "w3"], [142, 90, 18, 17, "w4"],
    ], i => ({ roof: "gable", cols: 2, door: i % 2 === 0 }))}
    ${houses([
      [24, 110, 19, 18, "w4"], [43, 109, 19, 20, "w1"], [62, 108, 18, 18, "stone"], [120, 108, 18, 18, "w2"], [138, 109, 19, 20, "w5"], [157, 110, 19, 18, "stone"],
    ], i => ({ roof: "gable", cols: 2, door: i % 2 === 1 }))}
    ${houses([
      [10, 130, 19, 19, "w3"], [29, 129, 19, 21, "w5"], [48, 128, 19, 18, "w2"], [133, 128, 19, 18, "w1"], [152, 129, 19, 21, "w4"], [171, 130, 19, 19, "w2"],
    ], i => ({ roof: "gable", cols: 2, door: i % 2 === 0 }))}
    ${houses([
      [2, 146, 20, 18, "w2"], [22, 146, 20, 21, "w1"], [42, 146, 20, 18, "stone"],
      [138, 146, 20, 18, "w4"], [158, 146, 20, 21, "stone"], [178, 146, 20, 18, "w3"],
    ], i => ({ roof: "gable", cols: 2, door: true }))}
    ${sizilienaStairRun(108, 68, 86, 50, 9, "stoneD")}
    ${sizilienaStairRun(74, 88, 122, 68, 10, "stone")}
    ${sizilienaStairRun(122, 108, 72, 88, 10, "stoneD")}
    ${sizilienaStairRun(70, 128, 126, 108, 10, "stone")}
    ${sizilienaStairRun(126, 146, 68, 128, 10, "stoneD")}
    ${rect(0, 145, 200, 3.5, "stoneD")}
    ${bush(12, 148, 7)}${bush(188, 148, 7)}`,
});

Object.assign(TRAVELLERS, {
  bauerDreirad: `<ellipse cx="0" cy="19" rx="31" ry="3" fill="#2a2230" opacity=".25"/>
    <circle cx="-22" cy="12" r="5.5" fill="#3a3350" stroke="#2a2230" stroke-width="2"/>
    <path d="M-31 2h25v8h-25z" fill="#b53232" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="-26" cy="-1.5" rx="4.5" ry="3.4" fill="#f6c453" stroke="#2a2230" stroke-width="1.8"/>
    <ellipse cx="-19" cy="-1.5" rx="4.5" ry="3.4" fill="#ffe27a" stroke="#2a2230" stroke-width="1.8"/>
    <ellipse cx="-22.5" cy="-6.5" rx="4.4" ry="3.3" fill="#f6c453" stroke="#2a2230" stroke-width="1.8"/>
    <path d="M-27.5 -7q3-4 6-1q-3 3-6 1z" fill="#3f7f52" stroke="#2a2230" stroke-width="1.4" stroke-linejoin="round"/>
    <g fill="#fffaf0" stroke="#2a2230" stroke-width="2" stroke-linejoin="round">
      <rect x="-17" y="-4" width="22" height="6" rx="2.5"/>
      <path d="M-14 -4L-9.5 -24H-0.5L4 -4z"/>
      <rect x="-11.5" y="-27" width="13" height="3" rx="1.5"/>
      <circle cx="-5" cy="-37.5" r="10.5"/>
    </g>
    <circle cx="-7.2" cy="-38" r="1.5" fill="#2a2230"/>
    <circle cx="-1.5" cy="-38" r="1.5" fill="#2a2230"/>
    <path d="M-31 3h37V-16h15q4 0 6 4l4 10q2 3 2 8v5h-64z" fill="#d62828" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <path d="M10 -13h10q3 0 4.5 3l3 7H10z" fill="#d9eef4" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="31" cy="2" r="2.4" fill="#ffe27a" stroke="#2a2230" stroke-width="1.6"/>
    <path d="M13 11a9 9 0 0 1 18 0z" fill="#b53232" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <g fill="#4a4152" stroke="#2a2230" stroke-width="2">
      <circle cx="-18" cy="13" r="6.5"/>
      <circle cx="22" cy="13" r="6.5"/>
    </g>
    <circle cx="-18" cy="13" r="2.2" fill="#fffaf0"/>
    <circle cx="22" cy="13" r="2.2" fill="#fffaf0"/>`,
});
