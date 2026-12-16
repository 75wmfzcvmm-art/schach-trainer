/* Baukasten für die Reise-Karten: kleine Bauteile (Haus, Baum, Bogen …) und daraus die Orte für Italienisch.
   Alle Farben sind CSS-Variablen. Dadurch gibt es Skizze, Tag und Nacht ohne zweite Zeichnung. */
const f = v => `fill="var(--${v})"`;
const n1 = v => Math.round(v * 10) / 10;
const range = n => Array.from({ length: n }, (_, i) => i);

/* ---------- Bauteile ---------- */
const rect = (x, y, w, h, c, extra = "") => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" ${f(c)} ${extra}/>`;
const shape = (d, c, extra = "") => `<path d="${d}" ${f(c)} ${extra}/>`;
const arch = (x, base, w, h, c = "open") => shape(`M${n1(x)} ${n1(base)}v${n1(-(h - w / 2))}a${n1(w / 2)} ${n1(w / 2)} 0 0 1 ${n1(w)} 0v${n1(h - w / 2)}z`, c);
const arches = (x, base, n, step, w, h, c) => range(n).map(i => arch(x + i * step, base, w, h, c)).join("");

/** Haus mit Ziegeldach, Fenstern und Schattenseite. (x, base) = linke untere Ecke. */
function house(x, base, w, h, color, { roof = "gable", cols = 2, rows = Math.floor((h - 8) / 14), door = true } = {}) {
  const top = base - h, gap = w / (cols + 1);
  const windows = range(rows).flatMap(r => range(cols).map(c =>
    rect(x + gap * (c + 1) - 2.2, top + 6 + r * 14, 4.4, 7, "win", 'rx=".8"'))).join("");
  const roofs = {
    gable: shape(`M${x - 2} ${top + 1}L${x + w / 2} ${top - 9}L${x + w + 2} ${top + 1}z`, "roof"),
    flat: rect(x - 1.5, top - 3, w + 3, 4.5, "roof", 'rx="1"'),
  };
  return rect(x, top, w, h, color) + rect(x + w * 0.78, top, w * 0.22, h, "shade") + windows
    + (door ? arch(x + w / 2 - 2.8, base, 5.6, 9, "open") : "") + roofs[roof];
}
const pine = (x, base, h = 46, r = 17) => shape(`M${x - 1.8} ${base}l1-${h * 0.7}h1.6l1 ${h * 0.7}z`, "trunk")
  + `<ellipse cx="${x}" cy="${base - h * 0.78}" rx="${r}" ry="${r * 0.48}" ${f("green")}/><ellipse cx="${x - r * 0.2}" cy="${base - h * 0.88}" rx="${r * 0.66}" ry="${r * 0.36}" ${f("leaf")}/>`;
const cypress = (x, base, h = 34) => shape(`M${x} ${base - h}q${h * 0.2} ${h * 0.55} 0 ${h}q${-h * 0.2} ${-h * 0.45} 0 ${-h}z`, "green");
const bush = (x, base, r = 8) => shape(`M${x - r} ${base}a${r} ${r * 0.9} 0 0 1 ${r * 2} 0z`, "leaf");
const smallBoat = (x, y, c = "w1") => shape(`M${x} ${y}h22q-3 7-7 7h-9q-4 0-6-7z`, c) + shape(`M${x + 11} ${y - 2}v-17l9 17z`, "white");

/** Rundbau (Kolosseum): Bögen werden zum Rand hin schmaler. height(θ) gibt die Mauerkrone vor. */
function roundWall({ cx, base, radius, depth, rowHeight, height, count }) {
  const pt = (t, h) => [cx + radius * Math.sin(t), base + depth * Math.cos(t) - h];
  const steps = range(41).map(i => -Math.PI / 2 + (i / 40) * Math.PI);
  const line = (points, first) => points.map(([x, y], i) => `${i || !first ? "L" : "M"}${n1(x)} ${n1(y)}`).join("");
  const outline = line(steps.map(t => pt(t, height(t))), true) + line([...steps].reverse().map(t => pt(t, 0)), false) + "z";
  const holes = range(count).flatMap(i => {
    const t = -1.36 + (i / (count - 1)) * 2.72, w = Math.max(2.4, (2.1 * radius / count) * Math.cos(t) * 0.62);
    return range(4).filter(r => height(t) >= (r + 1) * rowHeight - 1).map(r => {
      const [x, y] = pt(t, r * rowHeight + 3);
      return r === 3 ? rect(x - w * 0.22, y - 13, w * 0.44, 7, "open") : arch(x - w / 2, y, w, rowHeight * 0.68);
    });
  }).join("");
  const ledges = [1, 2, 3].map(r => {
    const span = steps.filter(t => height(t) >= r * rowHeight);
    return span.length ? `<path d="${line(span.map(t => pt(t, r * rowHeight)), true)}" fill="none" stroke="var(--stoneD)" stroke-width="2"/>` : "";
  }).join("");
  return shape(outline, "stone") + holes + ledges;
}

/* ---------- Orte (jeder in einem Feld von 200 × 160, Boden bei y ≈ 148) ---------- */
const ART = {
  venedig: () => `
    ${rect(6, 138, 190, 10, "stoneD", 'rx="3"')}
    ${rect(141, 34, 20, 106, "brick")}${rect(155, 34, 6, 106, "shade")}${rect(138, 46, 26, 4, "white")}
    ${arches(143.5, 46, 3, 5.4, 3.6, 10)}${rect(139, 28, 24, 7, "white")}${shape("M141 28L151 2L161 28z", "copper")}
    <circle cx="151" cy="2" r="2.4" ${f("gold")}/>
    ${house(166, 138, 26, 56, "w2", { roof: "flat" })}
    ${rect(98, 88, 40, 50, "white")}${[[106, 10], [118, 14], [130, 10]].map(([x, r]) => shape(`M${x - r} 90a${r} ${r * 1.15} 0 0 1 ${2 * r} 0z`, "copper") + rect(x - 0.8, 90 - r * 1.15 - 7, 1.6, 8, "gold")).join("")}
    ${arches(101, 138, 3, 12.5, 9.5, 26)}<circle cx="118" cy="101" r="5" ${f("win")}/>
    ${rect(10, 76, 86, 36, "w4")}${rect(10, 110, 86, 28, "white")}
    ${shape(`M10 76${range(14).map(() => "l3.07-6l3.07 6").join("")}z`, "white")}
    ${range(6).map(i => arch(16 + i * 13.4, 98, 7, 14, "win")).join("")}
    ${arches(13, 138, 8, 10.4, 7.6, 20)}
    ${[26, 44, 170].map(x => rect(x, 130, 3, 26, "white") + range(4).map(i => rect(x, 132 + i * 6, 3, 3, "accent")).join("")).join("")}
    ${shape("M54 150q4 8 22 8t26-12q-3 2-7 2h-32q-5 0-9-6-3 4 0 8z", "dark")}${rect(74, 143, 10, 5, "accent", 'rx="2"')}`,

  portofino: () => `
    ${shape("M0 148C10 96 40 76 76 78S128 40 160 46S200 80 200 148z", "hill")}${shape("M70 148C90 92 130 84 200 92V148z", "leaf")}
    ${rect(150, 24, 24, 26, "w1")}${rect(168, 24, 6, 26, "shade")}${shape("M147 25l15-9 15 9z", "roof")}${rect(176, 8, 11, 42, "w3")}${shape("M174 9l7.5-9 7.500 9z", "roof")}${arch(179, 24, 5, 9, "win")}${arch(158, 50, 8, 13)}
    ${[138, 194, 60, 48].map((x, i) => cypress(x, [56, 70, 92, 98][i], 32)).join("")}
    ${[["w2", 52], ["w1", 64], ["w4", 56], ["w3", 70], ["w2", 60], ["w1", 50], ["w5", 62], ["w4", 54]].map(([c, h], i) => house(4 + i * 24, 140, 23.5, h, c, { roof: i % 3 === 1 ? "flat" : "gable" })).join("")}
    ${[6, 54, 102, 150].map(x => shape(`M${x} 127h20l3 6h-26z`, "accent") + shape(`M${x + 5} 127h5l1 6h-6zM${x + 15} 127h5l3 6h-7z`, "white")).join("")}
    ${rect(0, 139, 200, 8, "stoneD", 'rx="3"')}${smallBoat(34, 150)}${smallBoat(84, 152, "accent")}${smallBoat(134, 150, "w5")}`,

  cinqueterre: () => `
    ${shape("M200 8C176 4 160 26 140 34C112 44 84 58 66 84C48 100 34 118 14 148H200z", "hill")}
    ${shape("M66 90C48 104 30 120 8 150H200V96z", "rock")}${shape("M66 92l-8 24 12 8-6 26H40l8-26zM112 108l-10 20 10 22H88l4-24zM160 112l-8 18 12 20h-26l6-24z", "rockD")}
    ${[[150, 48, 20, 26, "w1"], [172, 52, 22, 30, "w2"], [128, 62, 22, 28, "w4"], [152, 74, 20, 28, "w3"], [174, 82, 22, 32, "w1"], [106, 76, 22, 28, "w2"], [130, 88, 21, 28, "w1"], [84, 92, 21, 28, "w3"], [153, 101, 22, 30, "w5"], [107, 103, 22, 30, "w4"], [177, 110, 21, 30, "w2"], [64, 106, 20, 26, "w1"], [86, 117, 21, 26, "w2"], [130, 117, 22, 30, "w3"]].map(([x, b, w, h, c], i) => house(x, b, w, h, c, { roof: i % 4 === 2 ? "flat" : "gable", door: false })).join("")}
    ${rect(112, 22, 11, 32, "w3")}${shape("M110 23l7.500-9 7.500 9z", "roof")}${arch(115, 36, 5, 9, "win")}
    ${bush(60, 110, 9)}${bush(78, 122, 8)}${bush(118, 121, 8)}${bush(164, 122, 9)}${bush(192, 124, 9)}
    ${shape("M112 148q12-12 34-10l30 10z", "stoneD")}${smallBoat(60, 151, "accent")}${smallBoat(140, 150, "w5")}`,

  pisa: () => {
    const tier = i => rect(-17, -18 - i * 14, 34, 14, "white") + rect(9, -18 - i * 14, 8, 14, "shade")
      + arches(-15, -5 - i * 14, 5, 6.3, 4.4, 9.5) + rect(-19, -18 - i * 14, 38, 2.6, "stoneD", 'rx="1"');
    return `
    ${shape("M0 148C30 118 70 124 110 118S180 112 200 122V148z", "hill")}
    ${cypress(8, 136, 38)}${cypress(196, 132, 30)}
    ${rect(22, 82, 84, 58, "white")}${rect(92, 82, 14, 58, "shade")}${shape("M18 84l12-16h68l12 16z", "roof")}
    ${shape("M46 70a18 21 0 0 1 36 0z", "copper")}${rect(62.500, 41, 3, 10, "gold")}
    ${arches(26, 102, 7, 11, 7, 13)}${arches(26, 140, 3, 11, 8, 26)}${arches(70, 140, 3, 11, 8, 26)}${arch(58, 140, 11, 30, "dark")}
    ${rect(22, 106, 84, 3, "stoneD")}
    ${shape("M0 139q100-9 200 0v10H0z", "leaf")}
    <g transform="translate(150 142) rotate(6.500)">${rect(-19, -5, 38, 6, "stoneD", 'rx="1"')}${range(7).map(tier).join("")}
      ${rect(-12, -116, 24, 14, "white")}${arches(-10, -103, 3, 7.500, 5, 10)}${rect(-14, -118, 28, 3, "stoneD", 'rx="1"')}
      ${rect(-0.7, -133, 1.4, 16, "dark")}${shape("M.7 -133h13l-4 4 4 4h-13z", "accent")}</g>
    ${bush(122, 144, 8)}${bush(184, 145, 9)}`;
  },

  elba: () => `
    ${shape("M4 148C8 112 40 104 62 92S96 46 122 54S150 92 168 104S198 124 198 148z", "hill")}
    ${shape("M4 148C24 118 64 122 92 116S170 108 198 148z", "leaf")}${shape("M2 150q12-14 30-12t40 0 50-2 46 2 30 12z", "rock")}
    ${shape("M78 84h52v-18h-6v5h-6v-5h-7v5h-6v-5h-7v5h-6v-5h-7v5h-7z", "stone")}${rect(78, 84, 52, 14, "stone")}${rect(120, 72, 10, 26, "shade")}${arch(99, 98, 9, 14)}${rect(88, 82, 4, 6, "win")}${rect(112, 82, 4, 6, "win")}
    ${[["w1", 30], ["w4", 38], ["w3", 32], ["w2", 40], ["w1", 34]].map(([c, h], i) => house(56 + i * 21, 138, 20.500, h, c, { roof: i % 2 ? "flat" : "gable" })).join("")}
    ${pine(42, 130, 48, 18)}${pine(174, 136, 42, 15)}${bush(52, 138, 8)}
    ${shape("M13 142l3-62h12l3 62z", "white")}${shape("M13.700 128l.8-16h15l.8 16zM15 100l.6-12h12.800l.6 12z", "accent")}
    ${rect(13, 76, 18, 4, "dark", 'rx="1"')}${rect(16, 64, 12, 12, "lamp")}${shape("M13.500 65l8.500-10 8.500 10z", "accent")}
    ${smallBoat(104, 151, "w5")}`,

  rom: () => `
    ${shape("M0 148C20 112 60 108 100 104S180 104 200 118V148z", "hill")}
    ${pine(14, 140, 72, 20)}
    ${shape("M112 92C130 60 168 58 184 76V120H112z", "stoneD")}${arches(124, 88, 5, 12, 7, 13, "open")}
    ${roundWall({ cx: 104, base: 134, radius: 82, depth: 11, rowHeight: 25, count: 15, height: t => t < 0.22 ? 98 : t < 0.36 ? 88 : t < 0.5 ? 74 : 52 })}
    ${shape("M0 143q100 12 200 0v7H0z", "stoneD")}${bush(26, 146, 10)}${bush(184, 146, 10)}${pine(190, 145, 54, 13)}`,
};

/** Der Reisende: ein weißer Läufer im Segelboot (Bc4 ist der typische Zug der Italienischen Partie). */
const TRAVELLERS = { laeuferBoot: `
  <ellipse cx="0" cy="19" rx="30" ry="5" fill="var(--foam)" opacity=".7"/>
  <path d="M9 4V-44L31 0z" fill="#fffaf0" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/><path d="M14 -10l12.500 0M11.500 -22l9.500 0" stroke="#d62828" stroke-width="3"/>
  <path d="M9 8V-47" stroke="#6b4a35" stroke-width="2.600" stroke-linecap="round"/>
  <g stroke="#2a2230" stroke-width="2" fill="#fffaf0" stroke-linejoin="round">
    <path d="M-20 7q1-7 5-10q2-5 2-9h8q0 4 2 9q4 3 5 10z"/><path d="M-9 -37q-10 9-8 18q1 6 8 6t8-6q2-9-8-18z"/><circle cx="-9" cy="-38.500" r="3"/>
    <path d="M-6.500 -31l-4 8" stroke-linecap="round"/></g>
  <circle cx="-11.500" cy="-20" r="1.300" fill="#2a2230"/><circle cx="-5.500" cy="-20" r="1.300" fill="#2a2230"/>
  <path d="M-30 5h62q-4 14-15 14h-32q-11 0-15-14z" fill="#d62828" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/><path d="M-27 9.500h56" stroke="#fffaf0" stroke-width="2.400"/>` };
