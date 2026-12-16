/* Wiener Reise-Orte und Raddampfer mit Springer. */
const wienWindows = (xs, y, color = "win") => xs.map(x => rect(x, y, 3.2, 6, color, 'rx=".8"')).join("");
const wienTree = (x, base, h = 28) => rect(x - 1.4, base - h * .38, 2.8, h * .38, "trunk")
  + shape(`M${x} ${base - h}q-10 ${h * .28}-6 ${h * .54}q-5 ${h * .23} 6 ${h * .12}q8 2 8-7q1-9-8-${h * .65}z`, "green")
  + shape(`M${x} ${base - h * .78}q-6 ${h * .15}-2 ${h * .28}q5 1 6-4`, "leaf");
const wienFlag = (x, y, color = "accent") => rect(x, y, 1.2, 10, "trunk") + shape(`M${x + 1} ${y}h9l-3 3 3 3h-9z`, color);

const wienLine = (x1, y1, x2, y2, c, w = 1.4) => `<path d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round"/>`;
/** Schneehaube auf einem Gipfel p zwischen den Tälern a und b (folgt den Hängen, unten gezackt). */
const wienCap = ([ax, ay], [px, py], [bx, by], t = .45) => {
  const L = [px + (ax - px) * t, py + (ay - py) * t], R = [px + (bx - px) * t, py + (by - py) * t];
  const at = u => [L[0] + (R[0] - L[0]) * u, L[1] + (R[1] - L[1]) * u];
  const z = [[.2, 6], [.38, -1], [.55, 7], [.75, 0]].map(([u, d]) => { const q = at(u); return `L${n1(q[0])} ${n1(q[1] + d)}`; }).join("");
  return shape(`M${n1(px)} ${n1(py)}L${n1(R[0])} ${n1(R[1])}${z.split("L").reverse().filter(Boolean).map(q => "L" + q).join("")}L${n1(L[0])} ${n1(L[1])}z`, "white");
};
/** Hallstätter Haus: Wand, steiler Holzgiebel (trunk), Holzbalkon, Fenster. */
function wienHolz(x, base, w, h, color, door = true) {
  const top = base - h, gh = w * .62, by = top + h * .46;
  return rect(x, top, w, h, color) + rect(x + w * .76, top, w * .24, h, "shade")
    + shape(`M${n1(x - 1.6)} ${n1(top)}L${n1(x + w / 2)} ${n1(top - gh)}L${n1(x + w + 1.6)} ${n1(top)}z`, "trunk")
    + shape(`M${n1(x + w / 2)} ${n1(top - gh)}L${n1(x + w + 1.6)} ${n1(top)}h-3z`, "dark", 'opacity=".25"')
    + rect(x + w / 2 - 1.7, top - gh * .52, 3.4, 4, "w1", 'rx=".6"')
    + rect(x + w * .24, top + 3.5, 3.6, 5.5, "win", 'rx=".7"') + rect(x + w * .6, top + 3.5, 3.6, 5.5, "win", 'rx=".7"')
    + rect(x + 1, by, w - 2, 1.8, "trunk") + range(4).map(i => rect(x + 1.4 + i * (w - 3.4) / 3, by - 3.2, .9, 3.2, "trunk")).join("")
    + rect(x + w * .24, by + 4, 3.6, 5, "win", 'rx=".7"') + rect(x + w * .6, by + 4, 3.6, 5, "win", 'rx=".7"')
    + (door ? arch(x + w / 2 - 2.5, base, 5, 8, "open") : "");
}

Object.assign(ART, {
  riesenrad: () => {
    const cx = 100, cy = 62, R = 57, r2 = 48, N = 16;
    const pt = (r, i, off = 0) => { const a = -Math.PI / 2 + (i + off) * 2 * Math.PI / N; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const legX = (side, y, spread) => cx + side * (y - cy) * spread / (144 - cy);
    const frame = [-1, 1].map(s => wienLine(cx, cy, legX(s, 144, 38), 144, "brick", 4.6) + wienLine(cx, cy, legX(s, 144, 20), 144, "brick", 2.8)).join("")
      + [86, 106, 126].map(y => wienLine(legX(-1, y, 38), y, legX(1, y, 38), y, "brick", 1.8)).join("")
      + [[86, 106], [106, 126], [126, 144]].map(([y1, y2]) => [-1, 1].map(s => wienLine(legX(s, y1, 38), y1, legX(s, y2, 20), y2, "brick", 1.3) + wienLine(legX(s, y1, 20), y1, legX(s, y2, 38), y2, "brick", 1.3)).join("")).join("");
    const rings = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--brick)" stroke-width="3.2"/><circle cx="${cx}" cy="${cy}" r="${r2}" fill="none" stroke="var(--brick)" stroke-width="2.4"/>`;
    const lattice = range(N).map(i => { const [a, b] = pt(R, i), [c, d] = pt(r2, i), [e, g] = pt(r2, i, 1); return wienLine(a, b, c, d, "brick", 1.1) + wienLine(a, b, e, g, "brick", 1.1); }).join("");
    const spokes = range(N).map(i => { const [x, y] = pt(r2, i); return wienLine(cx, cy, x, y, "brick", 1.7); }).join("")
      + range(N).map(i => { const [x, y] = pt(r2, i, .5); return wienLine(cx, cy, x, y, "brick", .9); }).join("");
    const cars = range(N).map(i => { const [x, y] = pt(R, i); return rect(x - 4.6, y + 1, 9.2, 8, "accent", 'rx="1.6"') + rect(x - 5.2, y + 1, 10.4, 2, "white", 'rx="1"')
      + rect(x - 3, y + 4.4, 2.6, 2.6, "win") + rect(x + .4, y + 4.4, 2.6, 2.6, "win") + `<circle cx="${n1(x)}" cy="${n1(y)}" r="1.5" ${f("stoneD")}/>`; }).join("");
    return `
    ${shape("M0 148q50-9 100-4t100 0v4H0z", "hill")}
    ${frame}${rect(52, 142, 96, 4, "stoneD", 'rx="1"')}
    ${rings}${lattice}${spokes}
    <circle cx="${cx}" cy="${cy}" r="7.5" ${f("brick")}/><circle cx="${cx}" cy="${cy}" r="3.2" ${f("gold")}/>
    ${cars}
    ${[9, 25, 160, 177].map((x, i) => wienTree(x, 143, i % 2 ? 28 : 34)).join("")}
    ${rect(7, 126, 28, 17, "w2")}${shape("M5 127l16-10 16 10z", "roof")}${rect(13, 133, 5, 10, "open")}${rect(40, 130, 25, 13, "w1")}${shape("M38 131l14-8 15 8z", "roof")}${wienWindows([45, 54], 133)}
    ${rect(129, 128, 28, 15, "w4")}${shape("M126 129l17-11 17 11z", "accent")}${rect(133, 134, 5, 9, "open")}${rect(166, 132, 25, 11, "w5")}${shape("M164 133l14-9 15 9z", "roof")}
    `;
  },

  schoenbrunn: () => `
    ${shape("M0 148V111q31-28 68-15 35-30 70-2 28-23 62 2v52z", "hill")}
    ${rect(62, 37, 76, 29, "stone")}${[0, 1, 2, 3].map(r => range(14).map(i => rect(66 + i * 5, 43 + r * 5.2, 2.4, 3, "win", 'rx=".6"')).join("")).join("")}
    ${rect(58, 64, 84, 5, "stoneD")}${rect(28, 75, 144, 51, "w1")}${rect(28, 75, 144, 3, "gold")}
    ${[31, 169].map(x => rect(x, 61, 10, 65, "gold") + rect(x + 7, 61, 4, 65, "shade") + shape(`M${x - 3} 62l8-8 8 8z`, "roof")).join("")}
    ${range(18).map(i => rect(32 + i * 7.7, 83, 3.8, 9, "win", 'rx="1"') + rect(32 + i * 7.7, 101, 3.8, 10, "win", 'rx="1"')).join("")}
    ${rect(82, 71, 36, 55, "w1")}${rect(78, 71, 44, 5, "gold")}${range(6).map(i => rect(82 + i * 7, 65, 4.5, 6, "w1")).join("")}
    ${range(5).map(i => rect(85 + i * 7, 80, 2.3, 43, "white")).join("")}${shape("M80 80h40v4H80z", "gold")}${range(5).map(i => arch(84 + i * 7, 126, 5, 13, "open")).join("")}
    ${wienFlag(69, 55, "accent")}${wienFlag(131, 55, "accent")}${wienFlag(99, 47, "w2")}
    ${shape("M73 40Q100 30 127 40v3H73z", "w3")}${rect(76, 39, 48, 3, "gold")}${[80, 90, 100, 110, 120].map(x => arch(x, 54, 7, 14, "open")).join("")}${rect(72, 53, 56, 4, "stoneD")}${shape("M71 40Q100 12 129 40z", "roof")}
    ${rect(10, 133, 180, 8, "stoneD", 'rx="2"')}${shape("M6 140h188v5H6z", "leaf")}
    ${[18, 30, 43, 157, 170, 183].map((x, i) => shape(`M${x} 138l6-15 6 15z`, i % 2 ? "w2" : "w4") + `<circle cx="${x + 6}" cy="128" r="2" ${f("gold")}/>`).join("")}
    ${shape("M96 137q-6-12 1-18l3-6 3 6q7 6 1 18z", "stone")}${shape("M95 121h10l4 4h-18z", "stoneD")}<path d="M93 134q7-4 14 0" fill="none" stroke="var(--white)" stroke-width="1.5"/>${[60, 140].map(x => wienTree(x, 140, 27)).join("")}`,

  duernstein: () => {
    const terr = range(5).map(k => {
      const y0 = 46 + 12 * k, y1 = 36 + 12 * k, fill = k % 2 ? "leaf" : "hill", dot = k % 2 ? "green" : "leaf";
      const top = range(26).map(i => { const x = i * 6, u = x / 150; return [x, (1 - u) * (1 - u) * (y0 + 24) + 2 * (1 - u) * u * (y0 - 2) + u * u * y1]; });
      const yAt = x => top[Math.min(25, Math.round(x / 6))][1];
      const line = pts => pts.map(([x, y], i) => `${i ? "L" : "M"}${n1(x)} ${n1(y)}`).join("");
      return shape(`${line(top)}V138H0z`, fill)
        + (k ? shape(`${line(top)}${line([...top].reverse().map(([x, y]) => [x, y + 3.2])).replace("M", "L")}z`, "stone") + shape(`${line(top)}${line([...top].reverse().map(([x, y]) => [x, y + 1])).replace("M", "L")}z`, "stoneD") : "")
        + [6.5, 10.2].map((d, j) => range(16).map(i => { const x = 4 + i * 9 + j * 4.5; return yAt(x) < 100 + 12 * k ? `<circle cx="${n1(x)}" cy="${n1(yAt(x) + d)}" r="1.4" ${f(dot)}/>` : ""; }).join("")).join("");
    }).join("");
    return `
    ${terr}
    ${shape("M142 54V40L147 35L150 40L155 32L160 37L162 44V54z", "stone")}${shape("M155 32L160 37L162 44V54h-6z", "stoneD")}${arch(148.5, 54, 5, 10, "open")}
    ${shape("M162 54V22L168 15L172 21L178 8L185 14L190 10V54z", "stone")}${shape("M178 8L185 14L190 10V54h-10z", "stoneD")}${[24, 31, 38, 45].map(y => rect(162, y, 12, 1.4, "stoneD")).join("")}
    ${arch(168.5, 40, 9, 18, "open")}${rect(164, 22, 3.4, 5, "open")}
    ${shape("M190 54V30L194 25L196 31L199 27L200 34V54z", "stone")}${shape("M196 30L199 27L200 34V54h-4z", "stoneD")}${arch(192.5, 52, 3.4, 8, "open")}
    ${shape("M122 136C124 112 128 98 134 80L142 64L150 52L162 49L200 47V138H122z", "rock")}
    ${shape("M160 138L158 96L168 76L172 52L200 48V138z", "rockD")}${shape("M138 138l2-36 8-18 4 22-4 32z", "rockD", 'opacity=".55"')}${shape("M128 100L140 96L146 80L152 86L142 104L130 108z", "rockD", 'opacity=".5"')}${shape("M172 90L190 82L200 90V104L178 100z", "rock")}${shape("M162 118L184 110L200 118V128L170 126z", "rock")}
    ${shape("M150 52L162 49L200 47v4q-20-2-30 1t-20 0z", "leaf")}${bush(176, 52, 5)}${bush(192, 51, 6)}${bush(158, 51, 4)}
    ${wienTree(184, 138, 24)}${wienTree(194, 138, 20)}${shape("M166 136q8-8 18-5t16-3v8z", "hill")}
    ${rect(134, 98, 36, 38, "w3")}${rect(158, 98, 12, 38, "shade")}${shape("M131 99L138 88H166L173 99z", "roof")}${rect(138, 88, 28, 2.5, "brick")}
    ${[138, 147, 156].map(x => arch(x + 1, 130, 5, 14, "win")).join("")}${arch(150, 136, 8, 14, "open")}
    ${rect(112, 44, 22, 92, "win")}${rect(112, 44, 2.8, 92, "white")}${rect(131.2, 44, 2.8, 92, "white")}${rect(133, 44, 1, 92, "shade")}
    ${rect(110, 64, 26, 2.6, "white")}${rect(110, 92, 26, 2.6, "white")}${rect(110, 120, 26, 2.6, "white")}${rect(109, 44, 28, 3.4, "white")}
    ${arch(115.5, 62, 5, 12, "open")}${arch(124.5, 62, 5, 12, "open")}${arch(120.5, 88, 5, 12, "open")}${arch(120.5, 116, 5, 12, "open")}
    ${shape("M113 44C112 38 117 36 119 31C120 28 118 26 120 24L121 18C122 15 122.6 14 123 12C123.4 14 124 15 125 18L126 24C128 26 126 28 127 31C129 36 134 38 133 44z", "win")}
    ${shape("M123 12C123.4 14 124 15 125 18L126 24C128 26 126 28 127 31C129 36 134 38 133 44H123z", "shade")}${rect(119, 25, 8, 2.4, "white")}${rect(116, 38, 14, 2, "white")}
    ${rect(122.2, 2, 1.6, 10, "gold")}${rect(120, 4.5, 6, 1.6, "gold")}
    ${rect(0, 136, 200, 12, "sea")}
    ${[1, 19, 37, 55, 73, 91].map((x, i) => house(x, 136, 17, [30, 38, 32, 40, 34, 36][i], ["w2", "w1", "w4", "w3", "w5", "w2"][i], { roof: i % 3 === 1 ? "flat" : "gable", cols: 2 })).join("")}
    ${rect(0, 136, 172, 3, "stoneD")}${rect(0, 136, 172, 1, "stone")}
    ${[[6, 142, 30], [50, 145, 34], [96, 142, 30], [136, 144, 28], [168, 146, 26]].map(([x, y, w]) => `<path d="M${x} ${y}h${w}" fill="none" stroke="var(--foam)" stroke-width="2" stroke-linecap="round"/>`).join("")}
    ${[[22, 140.5, 22], [66, 141, 20], [120, 140.5, 26], [150, 141.5, 20]].map(([x, y, w]) => `<path d="M${x} ${y}h${w}" fill="none" stroke="var(--white)" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`).join("")}`;
  },

  hallstatt: () => {
    const P = [[0, 104], [28, 78], [46, 86], [78, 22], [98, 46], [128, 4], [158, 44], [180, 26], [200, 84]];
    const front = [[46, 28, "w2"], [64, 32, "w3"], [82, 26, "w4"], [100, 31, "w1"], [118, 27, "w5"], [136, 33, "w2"], [154, 28, "w3"], [172, 31, "w1"]];
    const back = [[50, 112, 26, "w1"], [68, 108, 28, "w5"], [86, 113, 27, "w2"], [105, 116, 26, "w4"], [124, 114, 28, "w3"], [143, 112, 27, "w1"], [162, 110, 28, "w2"], [181, 112, 26, "w5"]];
    return `
    ${shape(`M${P.map(p => p.join(" ")).join("L")}V148H0z`, "rock")}
    ${shape("M78 22L98 46L88 120L76 100z", "rockD")}${shape("M128 4L158 44L140 118L124 60z", "rockD")}${shape("M180 26L200 84V120L172 100z", "rockD")}${shape("M28 78L46 86L36 110L22 104z", "rockD")}
    ${wienCap(P[2], P[3], P[4], .5)}${wienCap(P[4], P[5], P[6], .36)}${wienCap(P[6], P[7], P[8], .5)}${wienCap([98, 46], [128, 4], [158, 44], .36).slice(0, 0)}
    ${shape("M0 100C26 96 40 108 70 108S150 108 200 110V136H0z", "hill")}
    ${pine(190, 118, 34, 9)}${pine(40, 112, 30, 11)}
    ${back.map(([x, b, h, c]) => wienHolz(x, b, 17, h, c, false)).join("")}
    ${[[96, 106, 36], [150, 106, 30]].map(([x, b, h]) => pine(x, b + 8, h, 9)).join("")}
    ${rect(2, 116, 44, 16, "stoneD")}${rect(2, 116, 44, 2.4, "stone")}${arches(7, 132, 4, 10, 6, 11, "open")}
    ${rect(4, 96, 24, 20, "w3")}${rect(20, 96, 8, 20, "shade")}${shape("M1 97L16 84L31 97z", "roof")}${[8, 17].map(x => arch(x, 114, 4, 10, "win")).join("")}
    ${rect(26, 58, 11, 58, "w3")}${rect(33, 58, 4, 58, "shade")}${rect(24, 58, 15, 2.6, "stoneD")}${arch(29, 88, 5, 12, "win")}${rect(24, 92, 15, 2.2, "stoneD")}
    ${rect(26, 46, 11, 12, "w3")}${rect(33, 46, 4, 12, "shade")}${arch(29, 58, 5, 9, "open")}${rect(24, 44, 15, 2.8, "stoneD")}
    ${shape("M25 44Q29 32 31.5 12Q34 32 38 44z", "dark")}${shape("M31.500 12Q34 32 38 44H31.500z", "rockD", 'opacity=".55"')}
    ${rect(30.900, 3, 1.2, 9, "gold")}${rect(29, 5, 5, 1.2, "gold")}
    ${front.map(([x, h, c]) => wienHolz(x - 2, 131, 18, h, c)).join("")}
    ${rect(0, 130, 200, 3.5, "stoneD")}${rect(0, 130, 200, 1, "stone")}
    ${rect(0, 132, 200, 16, "sea").replace('<rect', '<rect').replace(/y="132"/, 'y="133"')}
    ${[[6, 138, 34], [60, 137, 24], [110, 138, 36], [158, 137, 28], [20, 144, 40], [84, 142, 30], [138, 144, 38]].map(([x, y, w]) => `<path d="M${x} ${y}h${w}" fill="none" stroke="var(--foam)" stroke-width="2.2" stroke-linecap="round"/>`).join("")}
    ${shape("M94 139h32l-5 6h-22z", "trunk")}${rect(94, 139, 32, 1.4, "w1")}${rect(108, 131, 1.2, 8, "trunk")}${shape("M109.200 131h8l-2.500 2.500 2.500 2.500h-8z", "accent")}
    ${shape("M0 147q25-3 50 0t50 0 50 0 50 0", "foam", 'fill="none" stroke="var(--foam)" stroke-width="1.6"')}`;
  },

  salzburg: () => {
    const tw = (x, w, top, apex, c = "white") => rect(x, top, w, 34, c) + rect(x + w * .72, top, w * .28, 34, "shade") + rect(x - 1.5, top - 1.5, w + 3, 3, "stoneD")
      + range(Math.floor(w / 6)).map(i => rect(x + 2.5 + i * 6, top + 6, 2.8, 5, "win", 'rx=".6"')).join("")
      + shape(`M${x - 2.5} ${top - 1}L${x + w / 2} ${apex}L${x + w + 2.5} ${top - 1}z`, "rockD");
    const dTower = x => rect(x, 72, 14, 64, "w3") + rect(x + 10, 72, 4, 64, "shade") + rect(x - 2, 70, 18, 3, "white") + rect(x + 1.5, 62, 11, 9, "w3") + arch(x + 4.5, 71, 5, 8, "open")
      + rect(x, 96, 14, 2, "white") + arch(x + 4.5, 92, 5, 10, "win") + rect(x - 1, 60, 16, 2.4, "white")
      + shape(`M${x - 1} 60C${x - 3} 56 ${x + 4} 56 ${x + 5} 53C${x + 6} 51 ${x + 6.5} 50 ${x + 7} 49C${x + 7.5} 50 ${x + 8} 51 ${x + 9} 53C${x + 10} 56 ${x + 17} 56 ${x + 15} 60z`, "copper")
      + `<circle cx="${x + 7}" cy="48" r="1.7" ${f("gold")}/>` + rect(x + 6.4, 43, 1.2, 5, "gold");
    return `
    ${shape("M0 108Q20 96 40 100T90 90T150 94T200 96V140H0z", "hill")}
    ${tw(42, 16, 32, 18)}${tw(144, 16, 34, 20)}
    ${rect(40, 42, 122, 22, "white")}${rect(148, 42, 14, 22, "shade")}${rect(38, 40, 126, 3.5, "stoneD")}${crenels(38, 40, 16, 8, 4.6, "white")}
    ${[48, 58, 70, 80, 120, 130, 150, 160].map(x => rect(x, 50, 3, 5, "win", 'rx=".6"')).join("")}${[76, 128].map(x => tw(x, 10, 36, 26)).join("")}
    ${tw(88, 26, 24, 10)}${rect(86, 22.500, 30, 3, "stoneD")}${wienFlag(100.500, 0, "accent")}${wienFlag(53, 12, "gold")}${wienFlag(150, 14, "gold")}
    ${arch(97, 64, 8, 14, "open")}
    ${shape("M0 128L12 104L24 84L36 70L52 62L90 59L130 59L160 61L178 70L190 86L200 110V140H0z", "rock")}
    ${shape("M150 140V96L160 78L178 70L190 86L200 110V140z", "rockD")}${shape("M24 140V92L36 72L52 63L44 96L48 140z", "rockD", 'opacity=".6"')}
    ${shape("M36 70L52 62L90 59L130 59L160 61L178 70L174 74L160 66L130 64L90 64L52 68L40 75z", "leaf")}${bush(14, 104, 6)}${bush(190, 98, 6)}${bush(30, 80, 5)}${bush(172, 80, 5)}
    ${[0, 17, 34, 51].map((x, i) => house(x, 136, 16, [34, 42, 36, 44][i], ["w1", "w4", "w5", "w2"][i], { roof: i % 2 ? "gable" : "flat", cols: 2 })).join("")}
    ${[133, 150, 167, 184].map((x, i) => house(x, 136, 16, [44, 36, 42, 34][i], ["w3", "w2", "w4", "w1"][i], { roof: i % 2 ? "flat" : "gable", cols: 2 })).join("")}
    ${rect(80, 62, 40, 12, "w3")}${rect(80, 72, 40, 2, "white")}${[86, 94, 102, 110].map(x => rect(x, 65, 3, 6, "win", 'rx=".7"')).join("")}
    ${shape("M83 62C83 36 117 36 117 62z", "leaf")}${shape("M100 62V40C110 41 116 50 117 62z", "green", 'opacity=".4"')}
    ${rect(98, 31, 4, 8, "white")}${shape("M97 32h6l-3-5z", "copper")}${rect(99.400, 21, 1.2, 6, "gold")}${rect(98, 23, 4, 1.2, "gold")}
    ${rect(72, 80, 56, 56, "w3")}${rect(114, 80, 14, 56, "shade")}
    ${shape("M84 82L100 70L116 82z", "white")}${shape("M89 82L100 74L111 82z", "w3")}<circle cx="100" cy="79" r="2" ${f("gold")}/>
    ${rect(86, 82, 28, 2.4, "white")}${rect(72, 104, 56, 2, "white")}${[86, 114].map(x => rect(x - 1, 84, 2, 52, "white")).join("")}
    ${[90, 97, 104].map(x => arch(x, 102, 4, 10, "win")).join("")}${[91, 98, 105].map(x => rect(x, 111, 3.5, 6, "win", 'rx=".6"')).join("")}${[91, 98, 105].map(x => rect(x, 120, 3.5, 6, "win", 'rx=".6"')).join("")}
    ${arches(87, 136, 3, 9.5, 7, 16, "open")}
    ${dTower(72)}${dTower(114)}
    ${rect(0, 136, 200, 4, "stoneD")}${rect(0, 136, 200, 1.2, "stone")}${rect(0, 140, 200, 8, "sea")}
    ${[[10, 143.500, 30], [60, 146, 26], [100, 143.500, 36], [150, 146, 30]].map(([x, y, w]) => `<path d="M${x} ${y}h${w}" fill="none" stroke="var(--foam)" stroke-width="1.8" stroke-linecap="round"/>`).join("")}`;
  },

});

Object.assign(TRAVELLERS, { springerDampfer: `<ellipse cx="0" cy="21" rx="34" ry="4.5" fill="#2a2230" opacity=".22"/>
  <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round">
    <path d="M-30 6h59q-4 13-14 13h-30q-10 0-15-13z" fill="#d62828"/><path d="M-26 8h51" fill="none" stroke="#fffaf0" stroke-width="2.5"/>
    <circle cx="-19" cy="5" r="9" fill="#d62828"/><circle cx="-19" cy="5" r="5" fill="#fffaf0"/><path d="M-19 -3v16m-8-8h16m-14-6 12 12m0-12-12 12" fill="none" stroke="#d62828" stroke-width="1.5"/>
    <path d="M-21 4h35v-8h-35z" fill="#fffaf0"/><path d="M-21 -1h35" fill="none" stroke="#d62828" stroke-width="2"/>
    <path d="M-13 -4v-9h9v9m7 0v-9h8v9" fill="#fffaf0"/><path d="M-6 -13v9m16-9v9" fill="none" stroke="#2a2230" stroke-width="1.3"/>
    <path d="M-5 -13v-22h8v22z" fill="#2a2230"/><path d="M-7 -29h12" fill="none" stroke="#d62828" stroke-width="4"/>
    <path d="M-4 -39q-4-5 2-8m3 2q-3-5 2-8" fill="none" stroke="#d9eef4" stroke-width="2.5" stroke-linecap="round"/>
  </g><g transform="translate(-9 -3) scale(.95)">${KNIGHT.replace('fill="#3a3350"', 'fill="#fffaf0"').replace('stroke="#fffaf0"', 'stroke="#2a2230"')}</g>` });
