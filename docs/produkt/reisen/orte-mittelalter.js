/* Orte der Reise „Mittelalter“ und der Bauer auf dem weißen Pferd als Reisefigur. Bauteile: zeichnungen.js, orte-sueditalien.js */

/** Wellig ansteigender Boden von y bis zum unteren Rand. */
const mittelalterBoden = (y, c = "leaf") => shape(`M0 ${y}q50-5 100-1t100 1V150H0z`, c);

/** Fähnchen mit Schwalbenschwanz. (x, y) = Fuß der Stange. */
const mittelalterFahne = (x, y, h, c = "accent", len = 10) => rect(x - 0.6, y - h, 1.2, h, "dark")
  + shape(`M${n1(x + 0.6)} ${n1(y - h)}h${len}l-3.200 3.200 3.200 3.200h${-len}z`, c);

/** Wappenschild, zweifarbig mit goldenem Kreuz. (cx, top) = Mitte der Oberkante. */
const mittelalterSchild = (cx, top, w, h, c1, c2) => {
  const l = cx - w / 2, r = cx + w / 2, s = top + h * 0.5;
  const outline = `M${n1(l)} ${n1(top)}H${n1(r)}V${n1(s)}Q${n1(r)} ${n1(top + h * 0.88)} ${n1(cx)} ${n1(top + h)}Q${n1(l)} ${n1(top + h * 0.88)} ${n1(l)} ${n1(s)}z`;
  return shape(outline, c1) + shape(`M${n1(cx)} ${n1(top)}H${n1(r)}V${n1(s)}Q${n1(r)} ${n1(top + h * 0.88)} ${n1(cx)} ${n1(top + h)}z`, c2)
    + rect(cx - 0.9, top + 1.5, 1.8, h * 0.62, "gold") + rect(l + 1.5, top + h * 0.2, w - 3, 1.8, "gold");
};

/** Strohdach mit ausgefranstem Rand. (x, top) = linke Wandoberkante. */
function mittelalterStroh(x, top, w, rh, c = "gold", line = "w1") {
  const cx = x + w / 2, l = x - 4, r = x + w + 4, y = top + 2, n = Math.round((r - l) / 5), step = (r - l) / n;
  const edge = range(n).map(() => `q${n1(-step / 2)} 3.200 ${n1(-step)} 0`).join("");
  const rows = [0.3, 0.55, 0.78].map(t => {
    const yy = y - (y - (top - rh)) * t;
    return `<path d="M${n1(l + (cx - l) * t + 1)} ${n1(yy)}H${n1(r - (r - cx) * t - 1)}" fill="none" stroke="var(--${line})" stroke-width="1.100" stroke-dasharray="4 2.500"/>`;
  }).join("");
  return shape(`M${n1(l)} ${n1(y)}L${n1(cx)} ${n1(top - rh)}L${n1(r)} ${n1(y)}${edge}z`, c) + rows
    + shape(`M${n1(cx)} ${n1(top - rh)}L${n1(r)} ${n1(y)}H${n1(cx + w * 0.22)}z`, "shade");
}

/** Fachwerkwand: Putz, Balken, Streben. */
function mittelalterWand(x, top, w, h, wall) {
  const post = (px) => rect(px, top, 1.800, h, "trunk");
  return rect(x, top, w, h, wall) + rect(x + w * 0.78, top, w * 0.22, h, "shade")
    + `<path d="M${n1(x + 1)} ${n1(top + h)}l${n1(w / 2 - 1)}-${n1(h)}M${n1(x + w - 1)} ${n1(top + h)}l${n1(-(w / 2 - 1))}-${n1(h)}" fill="none" stroke="var(--trunk)" stroke-width="1.500"/>`
    + post(x) + post(x + w - 1.8) + post(x + w / 2 - 0.9) + rect(x, top, w, 2, "trunk") + rect(x, top + h - 2, w, 2, "trunk");
}

/** Bauernhaus: Fachwerk, Strohdach, Tür, Fenster. */
function mittelalterHaus(x, base, w, h, wall, rh, straw = "gold", line = "w1", chimney = false) {
  const top = base - h, door = x + w * 0.58, win = x + w * 0.14;
  return (chimney ? rect(x + w * 0.66, top - rh * 0.8, 6, rh * 0.8 + 2, "stoneD") + rect(x + w * 0.66 - 1, top - rh * 0.8 - 2, 8, 3, "stone") : "")
    + mittelalterWand(x, top, w, h, wall) + rect(win - 1, top + 6, w * 0.3 + 2, 9, "trunk") + rect(win, top + 7, w * 0.3, 7, "win")
    + rect(win + w * 0.15 - 0.4, top + 7, 0.8, 7, "trunk")
    + arch(door - 1, base, 9, 15, "trunk") + arch(door, base, 7, 14, "open")
    + mittelalterStroh(x, top, w, rh, straw, line);
}

/** Runder Turm mit rotem Kegeldach und Fahne. top = Höhe der Mauerkrone, roofH = Dachhöhe. */
function mittelalterRundturm(x, base, w, top, roofH, flag = "accent", slits = 2) {
  const cx = x + w / 2, h = base - top, peak = top - 3 - roofH;
  const rows = range(Math.floor(h / 8)).map(i => rect(x, top + 6 + i * 8, w, 0.9, "shade")).join("");
  const windows = range(slits).map(i => arch(cx - 1.7, top + 22 + i * 24, 3.4, 8, "win")).join("");
  return rect(x, top, w, h, "stone") + rect(x + w * 0.68, top, w * 0.32, h, "shade") + rows + windows
    + rect(x - 2, top - 3, w + 4, 5, "stoneD", 'rx="1"')
    + shape(`M${n1(x - 3.500)} ${n1(top - 3)}L${n1(cx)} ${n1(peak)}L${n1(x + w + 3.500)} ${n1(top - 3)}z`, "roof")
    + shape(`M${n1(cx)} ${n1(peak)}L${n1(x + w + 3.500)} ${n1(top - 3)}H${n1(cx + w * 0.12)}z`, "shade")
    + mittelalterFahne(cx, peak + 1, 11, flag);
}

/** Marktstand mit gestreiftem Dach, Tisch und Obst. */
function mittelalterStand(x, base, w, c1, c2, fruit) {
  const top = base - 28, n = 8, sw = w / n;
  const stripes = range(n).map(i => rect(x + i * sw, top, sw + 0.2, 8, i % 2 ? c2 : c1)
    + shape(`M${n1(x + i * sw)} ${n1(top + 8)}q${n1(sw / 2)} 4.500 ${n1(sw)} 0z`, i % 2 ? c2 : c1)).join("");
  const piles = fruit.map((c, i) => {
    const px = x + 8 + i * ((w - 16) / (fruit.length - 1 || 1)), pc = c;
    return shape(`M${n1(px - 7)} ${n1(base - 10)}q7-9 14 0z`, "w1") + [[-3.500, -12], [0, -14.500], [3.500, -12]].map(([a, b]) => `<circle cx="${n1(px + a)}" cy="${n1(base + b)}" r="3" ${f(pc)}/>`).join("");
  }).join("");
  return rect(x + 2, top, 2, 28, "trunk") + rect(x + w - 4, top, 2, 28, "trunk")
    + rect(x + 1, top + 1, w - 2, 5, "shade") + piles
    + rect(x + 1, base - 10, w - 2, 10, "trunk") + rect(x + 1, base - 11, w - 2, 2.600, "w2") + range(4).map(i => rect(x + 4 + i * (w - 8) / 4, base - 8, 1, 7, "open")).join("")
    + stripes + rect(x - 1, top - 2, w + 2, 3, "dark", 'rx="1"');
}

/** Holzzaun von x bis x+w. */
const mittelalterZaun = (x, base, w, h = 12) => rect(x, base - h * 0.78, w, 2, "trunk") + rect(x, base - h * 0.34, w, 2, "trunk")
  + range(Math.floor(w / 6) + 1).map(i => shape(`M${n1(x + i * 6)} ${n1(base)}v${-h + 2}l1.500-2 1.500 2v${h - 2}z`, "w3")).join("");

/** Mehlsack. */
const mittelalterSack = (cx, base, w, h) => shape(`M${n1(cx - w / 2)} ${n1(base)}Q${n1(cx - w / 2 - 1)} ${n1(base - h * 0.5)} ${n1(cx - w * 0.28)} ${n1(base - h * 0.78)}L${n1(cx - w * 0.2)} ${n1(base - h)}H${n1(cx + w * 0.2)}L${n1(cx + w * 0.28)} ${n1(base - h * 0.78)}Q${n1(cx + w / 2 + 1)} ${n1(base - h * 0.5)} ${n1(cx + w / 2)} ${n1(base)}z`, "white")
  + shape(`M${n1(cx + w * 0.1)} ${n1(base - h * 0.9)}L${n1(cx + w * 0.28)} ${n1(base - h * 0.78)}Q${n1(cx + w / 2 + 1)} ${n1(base - h * 0.5)} ${n1(cx + w / 2)} ${n1(base)}H${n1(cx + w * 0.12)}z`, "shade")
  + rect(cx - w * 0.22, base - h * 0.8, w * 0.44, 1.600, "accent");

/** Mühlrad: Felge, Speichen, Schaufeln. */
function mittelalterRad(cx, cy, R, paddles = 12) {
  const turn = (a, body) => `<g transform="rotate(${n1(a)} ${cx} ${cy})">${body}</g>`;
  const blades = range(paddles).map(i => turn(i * 360 / paddles + 15, rect(cx - 3.500, cy - R - 2, 7, 7.500, "brick") + rect(cx - 3.500, cy - R - 2, 7, 1.600, "w2"))).join("");
  const spokes = range(8).map(i => turn(i * 45, rect(cx - 1.200, cy - R + 3, 2.400, R - 3, "trunk"))).join("");
  return blades + `<circle cx="${cx}" cy="${cy}" r="${R - 2.500}" fill="none" stroke="var(--trunk)" stroke-width="4.500"/>`
    + `<circle cx="${cx}" cy="${cy}" r="${R * 0.52}" fill="none" stroke="var(--trunk)" stroke-width="2"/>` + spokes
    + `<circle cx="${cx}" cy="${cy}" r="5" ${f("trunk")}/><circle cx="${cx}" cy="${cy}" r="2.200" ${f("gold")}/>`;
}

/** Gestreiftes Zelt mit Wimpel. cx = Mitte, base = Boden, hw = halbe Wandbreite. */
function mittelalterZelt(cx, base, hw, wallH, peakY, c1, c2) {
  const eave = base - wallH, n = 8, l = cx - hw - 4, r = cx + hw + 4, sw = (r - l) / n;
  const roof = range(n).map(i => shape(`M${n1(cx)} ${n1(peakY)}L${n1(l + i * sw)} ${n1(eave)}H${n1(l + (i + 1) * sw)}z`, i % 2 ? c2 : c1)).join("");
  const walls = range(n).map(i => rect(cx - hw + i * (hw * 2 / n), eave, hw * 2 / n + 0.2, wallH, i % 2 ? c2 : c1)).join("");
  const valance = range(n).map(i => shape(`M${n1(l + i * sw)} ${n1(eave)}h${n1(sw)}l${n1(-sw / 2)} 5z`, i % 2 ? c1 : c2)).join("");
  return walls + rect(cx + hw * 0.56, eave, hw * 0.44, wallH, "shade") + roof
    + shape(`M${n1(cx)} ${n1(peakY)}L${n1(r)} ${n1(eave)}H${n1(cx + hw * 0.6)}z`, "shade")
    + arch(cx - 7, base, 14, wallH - 3, "open") + valance
    + shape(`M${n1(cx - 7)} ${n1(base)}L${n1(cx - 11)} ${n1(base)}L${n1(cx - 7)} ${n1(eave + 8)}zM${n1(cx + 7)} ${n1(base)}L${n1(cx + 11)} ${n1(base)}L${n1(cx + 7)} ${n1(eave + 8)}z`, c1)
    + mittelalterFahne(cx, peakY + 1, 13, c1 === "accent" ? "gold" : "accent", 12);
}

/** Lanze: Schaft mit Streifen, Spitze und Wimpel. x = Fußpunkt, top = Spitzenhöhe. */
function mittelalterLanze(x, base, top, c) {
  const sh = base - top;
  return rect(x - 1.300, top + 6, 2.600, sh - 6, "trunk")
    + range(Math.floor((sh - 8) / 10)).map(i => rect(x - 1.300, top + 14 + i * 10, 2.600, 5, c)).join("")
    + shape(`M${n1(x - 2.400)} ${n1(top + 6)}L${n1(x)} ${n1(top - 4)}L${n1(x + 2.400)} ${n1(top + 6)}z`, "stoneD")
    + shape(`M${n1(x + 1.300)} ${n1(top + 8)}h13l-4.500 3.500 4.500 3.500h-13z`, c);
}

Object.assign(ART, {
  dorf: () => `
    ${shape("M0 118q50-16 100-8t100-6v44H0z", "hill")}
    ${rect(176.500, 56, 5, 70, "trunk")}<circle cx="179" cy="44" r="21" ${f("green")}/><circle cx="168" cy="52" r="14" ${f("leaf")}/><circle cx="192" cy="50" r="13" ${f("leaf")}/><circle cx="178" cy="34" r="12" ${f("leaf")}/>
    ${mittelalterBoden(139)}
    ${mittelalterHaus(2, 142, 46, 44, "w3", 36, "gold", "w1", true)}
    ${mittelalterHaus(52, 142, 52, 58, "white", 44, "w1", "gold")}
    ${mittelalterHaus(108, 142, 38, 40, "w4", 30, "gold", "w1")}
    ${rect(147, 124, 22, 20, "stoneD", 'rx="2"')}${rect(147, 124, 22, 3.500, "stone")}${range(3).map(i => rect(150 + i * 6.500, 129, 4, 6, "stone")).join("")}
    ${rect(148, 100, 2.600, 26, "trunk")}${rect(166, 100, 2.600, 26, "trunk")}${rect(148, 99, 20, 2.600, "trunk")}
    ${shape("M143 101L158 84L173 101z", "roof")}${shape("M158 84L173 101H164z", "shade")}
    ${rect(157.400, 101, 1.200, 11, "trunk")}${rect(154, 111, 8, 6, "stoneD", 'rx="1"')}
    ${shape("M170 146q-2-20 14-26 16-6 16 26z", "w1")}${shape("M170 146q-2-20 14-26l9 6q4 10 3 20z", "gold")}
    ${range(5).map(i => `<path d="M${174 + i * 6} 144q${2 - i} -14 ${4 - i * 2} -18" fill="none" stroke="var(--gold)" stroke-width="1"/>`).join("")}
    ${mittelalterZaun(52, 150, 60)}
    ${rect(4, 142, 46, 8, "trunk", 'rx="2"')}
    ${range(5).map(i => `<circle cx="${10 + i * 8.500}" cy="141" r="3.800" ${f(i % 2 ? "leaf" : "green")}/>`).join("")}
    ${[[7, "accent"], [24, "gold"], [41, "accent"]].map(([x, c]) => `<circle cx="${x}" cy="139" r="1.300" ${f(c)}/>`).join("")}
    ${[[122, 150, 1], [156, 151, -1], [184, 150, 1]].map(([cx, b, d]) => `<g transform="translate(${cx} ${b}) scale(${d} 1)">
      ${rect(-1.800, -4, 1, 4, "gold")}${rect(0.800, -4, 1, 4, "gold")}
      ${shape("M-6 -8q-4-3-5-8q4 0 7 3z", "white")}${shape("M-6.500 -7.500q0 7 6.500 7.500t6-7.500q-6-5-12.500 0z", "white")}
      ${shape("M0 -6q4 1 6-2q-2 5-6 6z", "shade")}<circle cx="6.500" cy="-10.500" r="3" ${f("white")}/>${shape("M9.200 -11l3.400 1.200-3.400 1.200z", "gold")}${shape("M5 -14q1.500-2.500 3 0z", "accent")}<circle cx="7" cy="-11" r=".6" ${f("dark")}/></g>`).join("")}`,

  muehle: () => `
    ${shape("M0 116q60-12 120-3t80-2v39H0z", "hill")}
    ${pine(186, 126, 74, 17)}${pine(170, 122, 54, 13)}
    ${rect(46, 98, 80, 30, "stone")}${rect(110, 98, 16, 30, "shade")}
    ${range(3).map(i => rect(46, 106 + i * 7, 80, 1, "stoneD")).join("")}${range(5).map(i => rect(56 + i * 15, 98 + (i % 2) * 7, 1, 7, "stoneD")).join("")}
    ${arch(91, 128, 16, 24, "trunk")}${arch(93, 128, 12, 22, "open")}${rect(98.600, 112, 0.8, 16, "trunk")}
    ${arch(70, 118, 8, 13, "win")}${arch(112, 118, 8, 13, "win")}
    ${mittelalterWand(44, 62, 84, 36, "white")}${rect(42, 96, 88, 4, "trunk")}
    ${[54, 82, 112].map(x => rect(x, 72, 9, 12, "trunk") + rect(x + 1, 73, 7, 10, "win")).join("")}
    ${shape("M36 63L60 32H112L136 63z", "roof")}${shape("M112 32L136 63H104z", "shade")}${rect(58, 31, 56, 2.600, "stoneD", 'rx="1"')}
    ${rect(79, 36, 24, 27, "w3")}${rect(79, 36, 24, 2.200, "trunk")}${rect(79, 36, 1.800, 27, "trunk")}${rect(101.200, 36, 1.800, 27, "trunk")}${rect(84, 44, 14, 19, "open")}
    ${shape("M75 37L91 20L107 37z", "roof")}${shape("M91 20L107 37H99z", "shade")}
    ${rect(91, 17, 24, 2.600, "trunk")}${rect(112.400, 17, 2.600, 15, "trunk")}${rect(113.300, 31, 0.8, 12, "dark")}${mittelalterSack(113.700, 54, 9, 11)}
    ${rect(14, 82, 36, 3, "trunk")}
    ${mittelalterRad(30, 105, 29)}
    ${shape("M0 131q12-4 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0V150H0z", "sea")}
    <path d="M6 139q8-3 16 0t16 0 16 0M70 143q8-3 16 0t16 0" fill="none" stroke="var(--foam)" stroke-width="2" stroke-linecap="round"/>
    ${shape("M147 150V132q0-14 17-16t34 6v28z", "stone")}${shape("M147 129q0-13 17-15t34 6v5q-17-5-34-3t-17 8z", "stoneD")}
    ${range(7).map(i => rect(150 + i * 7, 110 + Math.abs(i - 3) * 1, 3.400, 5, i % 2 ? "stone" : "stoneD")).join("")}
    ${arch(158, 150, 30, 26, "sea")}${shape("M156 150q2-24 17-24t17 24h-4q-2-17-13-17t-13 17z", "stoneD")}${range(5).map(i => rect(150 + i * 10, 128 + (i % 2) * 8, 6, 1, "stoneD")).join("")}
    ${mittelalterSack(133, 128, 12, 14)}${mittelalterSack(146, 128, 12, 14)}${mittelalterSack(139.500, 114, 12, 14)}`,

  markt: () => `
    ${shape("M0 130q50-12 100-6t100-4v30H0z", "hill")}
    ${mittelalterBoden(142, "stone")}${range(8).map(i => rect(i * 26 + 4, 144, 12, 1, "stoneD")).join("")}
    ${rect(24, 74, 28, 52, "stone")}${rect(24, 74, 28, 4, "stoneD")}${crenels(24, 78, 5, 6, 3.500, "stone")}${rect(44, 74, 8, 52, "shade")}
    ${arch(30, 126, 16, 26, "open")}${range(4).map(i => rect(32 + i * 4, 104, 0.8, 22, "dark")).join("")}${rect(30, 112, 16, 0.8, "dark")}${rect(30, 120, 16, 0.8, "dark")}
    ${mittelalterSchild(38, 82, 8, 10, "accent", "white")}
    ${mittelalterRundturm(2, 126, 22, 56, 20, "accent", 1)}${mittelalterRundturm(52, 126, 22, 56, 20, "gold", 1)}
    ${mittelalterWand(84, 74, 78, 38, "w3")}${shape("M80 76L94 60H152L166 76z", "roof")}${shape("M152 60L166 76H146z", "shade")}
    ${rect(84, 112, 78, 14, "stoneD")}${rect(84, 110, 78, 3, "stone")}
    ${arches(88, 126, 5, 15, 9, 11, "open")}
    ${[88, 138].map(x => rect(x, 82, 8, 9, "trunk") + rect(x + 1, 83, 6, 7, "win")).join("")}${[88, 138, 100, 126].map((x, i) => i < 2 ? "" : rect(x, 96, 8, 9, "trunk") + rect(x + 1, 97, 6, 7, "win")).join("")}
    ${rect(108, 62, 28, 50, "w3")}${rect(108, 62, 28, 2.500, "trunk")}${rect(108, 62, 2, 50, "trunk")}${rect(134, 62, 2, 50, "trunk")}${rect(129, 62, 7, 50, "shade")}
    ${shape("M104 64L122 36L140 64z", "roof")}${shape("M122 36L140 64H130z", "shade")}${rect(121.200, 22, 1.600, 15, "dark")}<circle cx="122" cy="21" r="2.400" ${f("gold")}/>
    <circle cx="122" cy="79" r="9" ${f("trunk")}/><circle cx="122" cy="79" r="7.500" ${f("white")}/>
    ${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 122 79)">${rect(121.500, 72.500, 1, 2, "dark")}</g>`).join("")}${rect(121.500, 73.500, 1.200, 6, "dark")}${rect(122, 78.500, 4.500, 1.200, "dark")}
    ${arch(114, 112, 16, 20, "open")}${rect(113, 95, 18, 2.500, "stoneD")}
    ${mittelalterHaus(168, 126, 30, 36, "w4", 12, "roof", "brick")}
    ${mittelalterStand(2, 148, 52, "accent", "white", ["accent", "gold", "leaf"])}
    ${mittelalterStand(72, 148, 52, "gold", "white", ["w2", "leaf", "gold"])}
    ${mittelalterStand(144, 148, 52, "accent", "white", ["gold", "accent", "w2"])}`,

  turnier: () => `
    ${shape("M0 124q50-12 100-5t100-2v33H0z", "hill")}
    ${mittelalterBoden(131)}
    ${mittelalterZelt(32, 132, 26, 28, 36, "accent", "white")}${mittelalterZelt(168, 132, 26, 28, 36, "copper", "white")}
    ${rect(73, 92, 3, 40, "trunk")}${rect(124, 92, 3, 40, "trunk")}${rect(76, 94, 48, 38, "open")}
    ${[102, 112, 122].map((y, i) => rect(78 + (i % 2), y, 44 - (i % 2) * 2, 4, "trunk") + rect(78 + (i % 2), y, 44 - (i % 2) * 2, 1.500, "w2")).join("")}
    ${range(6).map(i => rect(80 + i * 7.500, 96, 4, 6, i % 2 ? "gold" : "accent", 'rx="1"')).join("")}
    ${rect(70, 130, 60, 4, "trunk")}
    ${range(8).map(i => shape(`M${64 + i * 9} 76L${64 + (i + 1) * 9} 76L${66 + (i + 1) * 8.500} 92L${65 + i * 8.500} 92z`, i % 2 ? "white" : "accent")).join("")}
    ${range(8).map(i => shape(`M${65 + i * 8.500} 92h8.500l-4.200 5z`, i % 2 ? "accent" : "white")).join("")}
    ${shape("M64 76L100 62L136 76z", "roof")}${mittelalterFahne(100, 63, 12, "gold")}
    ${rect(0, 134, 200, 2.200, "white")}${rect(0, 140, 200, 2.200, "accent")}
    ${range(14).map(i => rect(i * 14.500 + 3, 130, 3, 20, "trunk")).join("")}
    ${mittelalterLanze(66, 149, 12, "accent")}${mittelalterLanze(134, 149, 12, "gold")}
    ${mittelalterSchild(100, 118, 14, 17, "accent", "white")}${mittelalterSchild(30, 124, 12, 15, "gold", "accent")}${mittelalterSchild(170, 124, 12, 15, "copper", "white")}
    ${bush(8, 149, 8)}${bush(192, 149, 8)}`,

  kloster: () => `
    ${shape("M0 116q50-18 100-10t100-8v52H0z", "hill")}
    ${mittelalterBoden(137)}
    ${rect(0, 94, 46, 42, "stone")}${rect(34, 94, 12, 42, "shade")}${crenels(0, 94, 5, 9.500, 6, "stone")}${range(4).map(i => rect(0, 104 + i * 8, 46, 0.9, "shade")).join("")}
    ${rect(60, 56, 40, 76, "white")}${rect(88, 56, 12, 76, "shade")}
    ${rect(46, 92, 16, 40, "w3")}${rect(100, 92, 16, 40, "w3")}${rect(106, 92, 10, 40, "shade")}
    ${shape("M44 94L62 80V94zM118 94L100 80V94z", "roof")}${shape("M118 94L100 80V94z", "shade")}
    ${shape("M54 59L80 30L106 59z", "roof")}${shape("M80 30L106 59H93z", "shade")}${rect(79.200, 18, 1.600, 15, "gold")}${rect(75, 23, 10, 1.600, "gold")}
    ${rect(58, 56, 44, 3, "stoneD")}
    <circle cx="80" cy="73" r="11" ${f("stoneD")}/><circle cx="80" cy="73" r="9" ${f("win")}/>
    ${range(8).map(i => `<g transform="rotate(${i * 22.500} 80 73)">${rect(79.400, 64, 1.200, 18, "stoneD")}</g>`).join("")}<circle cx="80" cy="73" r="3" ${f("stoneD")}/>
    ${arch(71, 132, 18, 28, "stoneD")}${arch(73, 132, 14, 26, "open")}
    ${[50, 106].map(x => arch(x, 122, 6, 12, "win")).join("")}${[52, 108].map(x => arch(x, 106, 4, 8, "win")).join("")}${arch(62, 90, 4, 8, "win")}${arch(94, 90, 4, 8, "win")}
    ${rect(116, 98, 50, 34, "stone")}${rect(116, 96, 50, 3, "stoneD")}${shape("M112 98L120 86H162L170 98z", "roof")}${shape("M170 98L162 86H150z", "shade")}
    ${arches(119, 132, 5, 9.600, 7, 22, "open")}${range(6).map(i => rect(116 + i * 9.600 - 1, 106, 2.600, 26, "white")).join("")}
    ${mittelalterRundturm(164, 132, 32, 48, 32, "gold", 3)}${rect(172, 128, 16, 4, "stoneD")}
    ${[[56, 90, 1], [102, 90, 1]].map(() => "").join("")}
    ${[[52, 112], [100, 112], [148, 112]].map(([x]) => rect(x - 2, 137, 40, 11, "trunk", 'rx="2"') + rect(x, 138, 36, 8, "hill") + range(5).map(i => `<circle cx="${x + 5 + i * 7}" cy="141.500" r="3.200" ${f(i % 2 ? "leaf" : "green")}/>`).join("") + range(3).map(i => `<circle cx="${x + 8 + i * 11}" cy="139.500" r="1.200" ${f(["w4", "gold", "white"][i])}/>`).join("")).join("")}
    <g transform="rotate(-7 24 149)">
      ${rect(2, 105, 46, 44, "brick")}${rect(2, 105, 46, 3, "w2")}
      ${shape("M5 108Q15 104 24 108V147Q15 143 5 147z", "white")}${shape("M43 108Q33 104 24 108V147Q33 143 43 147z", "w3")}
      ${shape("M24 108V147Q28 144 33 144.500Q28 107 24 108z", "shade")}
      ${rect(9, 111, 5, 5, "accent")}${rect(10.200, 112.200, 2.600, 2.600, "gold")}${range(7).map(i => rect(16, 112 + i * 4.600, 6, 1.300, "stoneD") + rect(9, 119 + i * 4, 13, 1.300, "stoneD")).join("")}
      ${range(8).map(i => rect(28 + (i % 2) * 1, 112 + i * 4.400, 12 - (i % 3), 1.300, "stoneD")).join("")}
      ${rect(23, 146, 2.600, 6, "accent")}
    </g>`,

  burg: () => `
    ${shape("M0 108Q30 70 80 84T200 76V120H0z", "hill")}
    ${shape("M0 150V120Q2 108 14 106H186Q198 108 200 120V150z", "rock")}
    ${shape("M10 106l14 22-9 24H0V120zM54 106l10 18-7 14 11 14H36l8-20-6-16zM130 106l12 20-8 12 12 12h-26l8-16-6-14zM172 106l8 14-6 14 12 16h-24l6-18-8-14z", "rockD")}
    ${rect(6, 84, 188, 24, "stone")}${crenels(6, 84, 21, 9, 5, "stone")}${rect(6, 100, 188, 8, "shade")}${rect(6, 90, 188, 1, "stoneD")}
    ${range(16).map(i => arch(14 + i * 11.500, 100, 3.400, 8, "win")).join("")}
    ${rect(86, 24, 28, 84, "stone")}${rect(104, 24, 10, 84, "shade")}${rect(83, 22, 34, 4, "stoneD", 'rx="1"')}${crenels(83, 22, 6, 6.400, 4.600, "stoneD")}
    ${[34, 50, 66].map(y => arch(97, y + 10, 6, 10, "win")).join("")}${range(4).map(i => rect(86, 38 + i * 16, 28, 1, "shade")).join("")}
    ${mittelalterFahne(100, 17, 15, "accent", 12)}
    ${mittelalterRundturm(6, 108, 20, 64, 22, "gold", 1)}
    ${mittelalterRundturm(33, 108, 22, 40, 28, "accent", 2)}
    ${mittelalterRundturm(60, 108, 16, 62, 18, "white", 1)}
    ${mittelalterRundturm(122, 108, 18, 52, 22, "white", 1)}
    ${mittelalterRundturm(166, 108, 24, 44, 28, "gold", 2)}
    ${shape("M66 124Q66 114 78 112H122Q134 114 134 124V150H66z", "rock")}${shape("M66 124Q66 114 78 112L76 124L82 150H66z", "rockD")}
    ${rect(78, 78, 44, 48, "stone")}${rect(112, 78, 10, 48, "shade")}${crenels(78, 78, 6, 8.400, 5, "stone")}${rect(76, 76, 48, 4, "stoneD", 'rx="1"')}
    ${arch(91, 126, 18, 30, "stoneD")}${arch(93, 126, 14, 28, "open")}${range(4).map(i => rect(94 + i * 3.600, 100, 0.9, 26, "dark")).join("")}${rect(93, 108, 14, 1, "dark")}${rect(93, 116, 14, 1, "dark")}
    ${mittelalterSchild(100, 84, 9, 11, "accent", "white")}${[82, 114].map(x => arch(x, 100, 4, 9, "win")).join("")}
    ${shape("M92 126H108L116 148H84z", "trunk")}${range(5).map(i => rect(85 + i * 0.5, 130 + i * 3.800, 30 - i, 0.9, "open")).join("")}
    <path d="M90 100L85 144M110 100L115 144" fill="none" stroke="var(--dark)" stroke-width="1" stroke-dasharray="2 1.500"/>
    ${mittelalterBoden(146)}${bush(6, 150, 8)}${bush(194, 150, 9)}${bush(58, 150, 6)}${bush(144, 150, 7)}`,
});

Object.assign(TRAVELLERS, {
  bauerPferd: `<ellipse cx="0" cy="19" rx="30" ry="5" fill="var(--foam)" opacity=".7"/>
    <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-11 2H-4L-5 11L-4 16H-10L-10.500 11Z" fill="#dccfb4"/><path d="M-10.500 16H-3.500V19H-11Z" fill="#5b4636"/>
      <path d="M4 2H11L11.500 7L19 8L20 13H12L6 9Z" fill="#dccfb4"/><path d="M18.500 8.500L22.500 9.500L23 14L19.500 13.500Z" fill="#5b4636"/>
      <path d="M-25 -6Q-32 -4 -33 4Q-33.500 10 -32 13Q-27 11 -26 5Q-25 1 -23 -2Z" fill="#6b4a35"/>
      <path d="M-25 -3C-25 -9 -17 -9 -8 -9L6 -9C10 -10 12 -18 16 -26L19 -31C24 -31 30 -22 34 -14C36.500 -10 33 -7 29 -8L24 -8C21.500 -7 21 -4 21 0C21 6 14 9 4 9L-14 8C-24 8 -26 3 -25 -3Z" fill="#f3ead8"/>
      <path d="M-23 2H-14L-14.500 8L-20.500 12.500L-19.500 15.500L-26 15.500L-27 12L-22 8Z" fill="#f3ead8"/><path d="M-26 15.500L-27 12L-24 12L-23.500 15.500Z" fill="#5b4636"/>
      <path d="M11 3H19L18.500 11L19 16H13L13.500 11Z" fill="#f3ead8"/><path d="M12.500 16H19.500V19H12Z" fill="#5b4636"/>
      <path d="M-17 -8H2V0Q0 2 -2.500 0Q-5 2 -7.500 0Q-10 2 -12.500 0Q-15 2 -17 0Z" fill="#d62828"/>
      <path d="M17 -32Q10 -28 7 -16Q4 -8 2 -8L5 -9Q11 -12 14 -22Q17 -28 21 -31Z" fill="#6b4a35"/>
      <path d="M16.500 -31L16 -38L22 -32Z" fill="#f3ead8"/><path d="M21 -31L26 -28L24 -25Z" fill="#6b4a35"/>
      <path d="M28 -24L33 -12" fill="none" stroke="#d62828" stroke-width="2.600"/>
    </g>
    <circle cx="24.500" cy="-24.500" r="1.600" fill="#2a2230"/><circle cx="33" cy="-11.500" r=".9" fill="#2a2230"/>
    <path d="M-15 -4H0" stroke="#fffaf0" stroke-width="1.500"/>
    <g transform="translate(-.7 -8.700) scale(.86)">
      <g fill="#fffaf0" stroke="#2a2230" stroke-width="2" stroke-linejoin="round">
        <rect x="-17" y="-4" width="22" height="6" rx="2.500"/>
        <path d="M-14 -4L-9.500 -24H-0.500L4 -4z"/>
        <rect x="-11.500" y="-27" width="13" height="3" rx="1.500"/>
        <circle cx="-5" cy="-37.500" r="10.500"/>
      </g>
      <circle cx="-7.200" cy="-38" r="1.500" fill="#2a2230"/><circle cx="-1.500" cy="-38" r="1.500" fill="#2a2230"/>
    </g>`,
});
