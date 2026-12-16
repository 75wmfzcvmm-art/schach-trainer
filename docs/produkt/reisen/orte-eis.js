/* Verschneite Orte und Schlitten-Dame für die Reise durch Eis und Schnee. */
const eisLinie = (d, farbe, breite) => `<path d="${d}" fill="none" stroke="var(--${farbe})" stroke-width="${breite}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* Fichte mit drei Stufen, Schnee auf jeder Stufe, rechte Hälfte im Schatten. */
const eisTanne = (x, base, h, w, links = "leaf", rechts = "green") => {
  const y0 = base - h;
  const stufen = [[0, .42, .55], [.26, .68, .78], [.5, .93, 1]].map(([a, b, s]) => {
    const ya = y0 + h * a, yb = y0 + h * b, bw = w / 2 * s, d = yb - ya;
    const kappe = `M${x} ${ya}L${x + bw * .62} ${ya + d * .62}Q${x + bw * .38} ${ya + d * .82} ${x} ${ya + d * .58}Q${x - bw * .38} ${ya + d * .82} ${x - bw * .62} ${ya + d * .62}z`;
    const kappeR = `M${x} ${ya}L${x + bw * .62} ${ya + d * .62}Q${x + bw * .38} ${ya + d * .82} ${x} ${ya + d * .58}z`;
    return shape(`M${x} ${ya}L${x + bw} ${yb}Q${x} ${yb - 2.5} ${x - bw} ${yb}z`, links)
      + shape(`M${x} ${ya}L${x + bw} ${yb}Q${x + bw / 2} ${yb - 1.25} ${x} ${yb - 1.25}z`, rechts)
      + shape(kappe, "white") + shape(kappeR, "shade");
  });
  return rect(x - 1.8, y0 + h * .88, 3.6, base - (y0 + h * .88), "trunk") + stufen.reverse().join("");
};

/* Schneehaube, die exakt der Dachschräge folgt. (cx, py) = Dachspitze, hr = halbe Dachbreite, m = Steigung, th = Dicke */
const eisHaube = (cx, py, hr, m, th) => {
  const hx = hr + 1.5, o = py - 1.3, y = d => o + m * d;
  const ds = [hx, hx * .66, hx * .33, 0];
  let p = `M${cx - hx} ${y(hx)}L${cx} ${o}L${cx + hx} ${y(hx)}L${cx + hx} ${y(hx) + th * .55}`;
  for (let i = 1; i < ds.length; i++) { const mid = (ds[i] + ds[i - 1]) / 2; p += `Q${cx + mid} ${y(mid) + th + 2.6} ${cx + ds[i]} ${y(ds[i]) + th}`; }
  for (let i = ds.length - 2; i >= 0; i--) { const mid = (ds[i] + ds[i + 1]) / 2; p += `Q${cx - mid} ${y(mid) + th + 2.6} ${cx - ds[i]} ${y(ds[i]) + th}`; }
  return shape(p + "z", "white");
};

const eisZapfen = (x, y, n, step, len, farbe = "white") => range(n).map(i => {
  const l = len * (i % 2 ? .65 : 1) + (i % 3) * .6;
  return shape(`M${x + i * step} ${y}h${step * .72}l${-step * .36} ${l}z`, farbe);
}).join("");

/* Eiskristall: spitzes Prisma, links hell, rechts dunkel */
const eisKristall = (x, base, h, w, grad) => {
  const t = base - h * .72, hw = w / 2;
  return `<g transform="rotate(${grad} ${x} ${base})">`
    + shape(`M${x - hw} ${base}V${t}L${x} ${base - h}V${base}z`, "foam") + shape(`M${x} ${base - h}L${x + hw} ${t}V${base}H${x}z`, "sea")
    + shape(`M${x - hw * .55} ${base - 2}V${t + 1.5}L${x - hw * .1} ${base - h * .9}L${x - hw * .1} ${base - 2}z`, "white") + `</g>`;
};

Object.assign(ART, {
  eiswald: () => {
    const huette = (cx, base) => {
      const x = cx - 30, w = 60, top = base - 35, py = top - 28, hr = 36, m = 28 / hr;
      const staemme = range(7).map(i => rect(x, top + i * 5, w, 5, "trunk", 'rx="2"') + rect(x, top + i * 5 + 4.2, w, .8, "shade")).join("");
      const enden = range(7).map(i => `<circle cx="${x}" cy="${top + i * 5 + 2.5}" r="2.4" ${f("w1")}/><circle cx="${x + w}" cy="${top + i * 5 + 2.5}" r="2.4" ${f("w1")}/>`).join("");
      return rect(cx + 15, py - 6, 8, 26, "stoneD") + rect(cx + 14, py - 7, 10, 3, "stone")
        + eisLinie(`M${cx + 19} ${py - 10}q-5-5 0-9t0-8`, "white", 2)
        + staemme + rect(x + w * .8, top, w * .2, 35, "shade") + enden
        + rect(cx - 25, top + 9, 16, 15, "trunk", 'rx="1"') + rect(cx - 23.5, top + 10.5, 13, 12, "win") + rect(cx - 17.5, top + 10.5, 1, 12, "trunk") + rect(cx - 23.5, top + 15.8, 13, 1, "trunk")
        + rect(cx - 27, top + 24, 20, 3.500, "white", 'rx="1.7"')
        + rect(cx + 4, top + 7, 19, 28, "trunk", 'rx="1"') + arch(cx + 6, base, 15, 26, "open") + `<circle cx="${cx + 18}" cy="${top + 22}" r="1.1" ${f("gold")}/>`
        + shape(`M${cx - hr} ${top}L${cx} ${py}L${cx + hr} ${top}z`, "roof") + shape(`M${cx} ${py}L${cx + hr} ${top}H${cx}z`, "shade")
        + eisHaube(cx, py, hr, m, 6) + eisZapfen(cx - hr + 3, top + 2, 7, 5, 5)
        + `<circle cx="${cx - 1}" cy="${top - 10}" r="3.800" ${f("trunk")}/><circle cx="${cx - 1}" cy="${top - 10}" r="2.400" ${f("win")}/>`;
    };
    const holz = range(3).map(i => `<circle cx="${153 + i * 5.6}" cy="145" r="2.800" ${f("trunk")}/><circle cx="${153 + i * 5.6}" cy="145" r="1.300" ${f("w1")}/>`).join("")
      + [156, 161.6].map(x => `<circle cx="${x}" cy="139.600" r="2.800" ${f("trunk")}/><circle cx="${x}" cy="139.600" r="1.300" ${f("w1")}/>`).join("")
      + shape("M150 137.200q10-6 20 0q-10-1.600-20 0z", "white");
    const bach = `<g transform="translate(-8 0)">` + shape("M70 131C76 135 62 138 66 143C68 146 64 147 62 148H92C93 146 86 144 85 141C83 137 86 135 77 131z", "sea")
      + shape("M71.500 132C76 135 65 138 68.500 143C70 146 68 147 67 148H84C84 146 80 145 80 142C79 138 80 135 75 132z", "foam")
      + eisLinie("M72 136l3 1M69 141l4-1M75 144l4 1M71 147l3-1", "sea", 1) + `</g>`;
    return `
    ${shape("M0 124Q30 108 62 120T120 112T200 118V148H0z", "hill")}
    ${eisTanne(28, 128, 92, 26, "hill", "green")}${eisTanne(58, 128, 74, 24, "hill", "green")}${eisTanne(118, 122, 88, 26, "hill", "green")}${eisTanne(160, 126, 76, 24, "hill", "green")}${eisTanne(90, 124, 58, 20, "hill", "green")}
    ${shape("M0 142Q0 128 20 128Q60 124 100 129T184 128Q200 128 200 142Q198 148 186 148H14Q2 148 0 142z", "white")}
    ${eisLinie("M12 140q18-5 34-2M110 146q18-3 34 0M152 138q16-1 30 3", "shade", 1.4)}
    ${huette(118, 140)}${shape("M82 140q18-7 36-4t36 4v3H82z", "white")}
    ${bach}
    ${eisTanne(17, 143, 134, 32)}${eisTanne(42, 145, 100, 29)}
    ${eisTanne(170, 144, 100, 26)}${eisTanne(186, 146, 142, 28)}${holz}`;
  },

  frostdorf: () => {
    const haus = (x, w, h, farbe) => {
      const base = 124, top = base - h, cx = x + w / 2, py = top - 10, hr = w / 2 + 2, m = 10 / hr;
      const rx = x + w * .72;
      const schornstein = rect(rx, top - 12, 5, 12, "stoneD") + rect(rx - 1, top - 14, 7, 3, "stone")
        + eisLinie(`M${rx + 2.5} ${top - 17}q-4-4 0-7t0-6`, "white", 1.6) + `<circle cx="${rx + 4}" cy="${top - 31}" r="1.8" ${f("white")}/>`;
      const wand = rect(x, top, w, h, farbe) + rect(x + w * .78, top, w * .22, h, "shade")
        + rect(x + 2, top + 2, w - 4, 1.2, "w3") + rect(x + 2, base - 3, w - 4, 1.5, "trunk")
        + rect(x + 3, top + 3, 1.2, h - 6, "trunk") + rect(x + w - 4.2, top + 3, 1.2, h - 6, "trunk");
      const fenster = [0, 1].map(i => {
        const wx = x + 6 + i * (w - 18), wy = top + 11;
        return rect(wx, wy, 7, 10, "trunk", 'rx="1"') + rect(wx + 1.3, wy + 1.4, 4.4, 7.2, "win", 'rx=".6"')
          + rect(wx + 3.35, wy + 1, .7, 8, "trunk") + rect(wx + 1, wy + 4.8, 5, .7, "trunk")
          + rect(wx - 1, wy + 10, 9, 2.2, "white", 'rx="1"');
      }).join("");
      const tuer = rect(cx - 5.5, base - 20, 11, 20, "trunk") + arch(cx - 4.5, base, 9, 19, "open") + `<circle cx="${cx + 2}" cy="${base - 9}" r=".7" ${f("gold")}/>`;
      const dach = shape(`M${x - 2} ${top}L${cx} ${py}L${x + w + 2} ${top}z`, "roof") + shape(`M${cx} ${py}L${x + w + 2} ${top}H${cx}z`, "shade");
      return schornstein + wand + fenster + tuer + dach + eisHaube(cx, py, hr, m, 4) + eisZapfen(x, top + 1, Math.floor(w / 6), 6, 3.5);
    };
    const kirche = `
      ${rect(72, 64, 56, 62, "w3")}${rect(114, 64, 14, 62, "shade")}
      ${shape("M68 64L100 44L132 64z", "roof")}${shape("M100 44L132 64H100z", "shade")}${eisHaube(100, 44, 32, 20 / 32, 4)}
      ${rect(90, 28, 20, 42, "w3")}${rect(104, 28, 6, 42, "shade")}
      ${shape("M86 29L100 6L114 29z", "roof")}${shape("M100 6L114 29H100z", "shade")}${eisHaube(100, 6, 14, 23 / 14, 4)}
      ${rect(99.2, 0, 1.6, 7, "gold")}${rect(97, 2, 6, 1.4, "gold")}
      ${rect(94, 36, 12, 16, "trunk", 'rx="1"')}${arch(95.500, 51, 9, 13, "win")}${rect(99.600, 38, .8, 12, "trunk")}
      ${rect(78, 76, 7, 13, "trunk", 'rx="1"')}${arch(79.200, 88, 4.6, 10.500, "win")}
      ${rect(115, 76, 7, 13, "trunk", 'rx="1"')}${arch(116.200, 88, 4.6, 10.500, "win")}`;
    const hausListe = [[12, 35, 50, "w2"], [47, 35, 44, "w1"], [82, 36, 38, "w4"], [118, 35, 46, "brick"], [153, 35, 54, "w5"]];
    const spitzen = hausListe.map(([x, w, h]) => [x + w / 2, 124 - h - 10]);
    const lichter = spitzen.slice(0, -1).map(([x1, y1], i) => {
      const [x2, y2] = spitzen[i + 1], mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 12;
      const pt = t => [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * my + t * t * y2];
      return eisLinie(`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`, "dark", 1)
        + [.2, .4, .6, .8].map(t => { const [px, py] = pt(t); return `<circle cx="${n1(px)}" cy="${n1(py + 1)}" r="1.7" ${f("gold")}/>`; }).join("");
    }).join("");
    const schneemann = `<g transform="translate(0 -3)"><circle cx="44" cy="141" r="8" ${f("white")}/><circle cx="44" cy="128" r="6" ${f("white")}/><circle cx="44" cy="118.500" r="4.400" ${f("white")}/>
      ${shape("M44 149a8 8 0 0 0 8-8h-3a5 5 0 0 1-5 5z", "shade")}${shape("M44 134a6 6 0 0 0 6-6h-3a3 3 0 0 1-3 3z", "shade")}
      <circle cx="42.500" cy="118" r=".7" ${f("dark")}/><circle cx="45.500" cy="118" r=".7" ${f("dark")}/>${shape("M45 119l5.500 1.200-5.500 1.800z", "roof")}
      ${shape("M39.500 123.500q4.500 3 9 0v3q-4.500 3-9 0z", "accent")}${eisLinie("M38 130l-7-5M50 130l7-5", "trunk", 1.5)}
      ${rect(39.500, 113.500, 9, 1.800, "dark", 'rx=".5"')}${rect(41, 108.500, 6, 5.500, "dark", 'rx=".5"')}${rect(41, 112, 6, 1.400, "accent")}
      <circle cx="44" cy="141" r="1" ${f("dark")}/><circle cx="44" cy="136" r="1" ${f("dark")}/></g>`;
    return `
      ${shape("M6 134Q10 104 36 108T92 104T160 106T194 112V134z", "hill")}
      ${kirche}
      ${hausListe.map(([x, w, h, c]) => haus(x, w, h, c)).join("")}
      ${lichter}
      ${shape("M0 142Q0 126 14 125Q56 120 100 124T186 125Q200 126 200 142Q198 148 186 148H14Q2 148 0 142z", "white")}
      ${shape("M60 141Q60 134 100 134T146 141Q146 146 100 147T60 141z", "sea")}
      ${shape("M64 141Q66 136 100 136T142 141Q140 144 100 145T64 141z", "foam")}
      ${eisLinie("M72 140q9-2 17 0M97 143q9-2 18 0M118 139q8-2 14 0M82 143q6-1 10 0", "sea", 1)}
      ${schneemann}
      ${eisTanne(14, 143, 56, 28)}${eisTanne(185, 144, 62, 30)}${eisTanne(30, 148, 30, 16)}${eisTanne(168, 148, 32, 17)}
      ${eisLinie("M108 128q6-2 10 0M150 140q6-2 12 0M20 146q4-2 8 0", "shade", 1.2)}`;
  },

  eispalast: () => {
    /* Rund- oder Mittelturm: links weiß, Mitte Eis, rechts dunkel; hohes spitzes Dach */
    const turm = (cx, w, top, base, spitze, fenster) => {
      const x0 = cx - w / 2, hr = w / 2 + 3, rb = top - 3, bl = cx - hr + 2 * hr * .3, bm = cx - hr + 2 * hr * .75;
      return rect(x0, top, w * .3, base - top, "white") + rect(x0 + w * .3, top, w * .45, base - top, "foam") + rect(x0 + w * .75, top, w * .25, base - top, "sea")
        + fenster.map(y => arch(x0 + w * .525 - 1.6, y + 10, 3.2, 10, "gold")).join("")
        + rect(x0 - 2.5, rb, w + 5, 4, "white") + rect(x0 - 2.5 + (w + 5) * .75, rb, (w + 5) * .25, 4, "foam") + rect(x0 - 2.5, rb + 3.2, w + 5, .8, "sea")
        + shape(`M${cx - hr} ${rb}L${cx} ${spitze}L${bl} ${rb}z`, "white") + shape(`M${bl} ${rb}L${cx} ${spitze}L${bm} ${rb}z`, "foam") + shape(`M${bm} ${rb}L${cx} ${spitze}L${cx + hr} ${rb}z`, "sea")
        + rect(cx - .7, spitze - 5, 1.4, 6, "gold") + `<circle cx="${cx}" cy="${spitze - 5}" r="1.6" ${f("gold")}/>`
        + eisZapfen(x0 - 1, rb + 4, Math.floor((w + 2) / 4), 4, 5);
    };
    const kristallPaar = (x, base, h, w, grad) => eisKristall(x, base, h, w, grad) + eisKristall(200 - x, base, h, w, -grad);
    const zinnen = (x, y, n, breite) => range(n).map(i => rect(x + i * ((140 - breite) / (n - 1)), y, breite, 6, "foam") + rect(x + i * ((140 - breite) / (n - 1)), y, breite, 1.6, "white")).join("");
    const fensterSpitz = cx => shape(`M${cx - 6} 120V108Q${cx - 6} 101 ${cx} 96Q${cx + 6} 101 ${cx + 6} 108V120z`, "white")
      + shape(`M${cx - 4} 118V108.500Q${cx - 4} 103.500 ${cx} 100.500Q${cx + 4} 103.500 ${cx + 4} 108.500V118z`, "win") + rect(cx - .4, 101, .8, 17, "white");
    const spitzFeld = (x, y) => `<g transform="translate(${x} ${y})">${shape("M0 0L5-14L10 0z", "white")}${shape("M5-14L10 0H5z", "foam")}</g>`;
    return `
    ${turm(66, 24, 58, 100, 20, [64, 78])}${turm(134, 24, 58, 100, 20, [64, 78])}
    ${rect(78, 72, 8, 24, "foam")}${rect(114, 72, 8, 24, "foam")}${rect(77, 69, 10, 3.500, "white")}${rect(113, 69, 10, 3.500, "white")}
    ${turm(100, 28, 40, 100, 6, [48, 62])}
    ${rect(30, 92, 140, 48, "foam")}${rect(30, 92, 140, 5, "white")}${zinnen(30, 86, 15, 6)}
    ${[104, 112, 120, 128].map(y => rect(30, y, 140, 1, "white")).join("")}${rect(30, 130, 140, 10, "sea")}${rect(30, 130, 140, 1.500, "white")}
    ${eisZapfen(37, 97, 11, 4.200, 5)}${eisZapfen(124, 97, 11, 4.200, 5)}
    ${[52, 68, 132, 148].map(fensterSpitz).join("")}
    ${turm(26, 24, 64, 140, 28, [78, 98, 116])}${turm(174, 24, 64, 140, 28, [78, 98, 116])}
    ${rect(80, 82, 40, 58, "foam")}${rect(80, 82, 40, 4, "white")}${rect(113, 86, 7, 54, "sea")}
    ${range(5).map(i => rect(80 + i * 8.750, 76, 5, 6, "foam") + rect(80 + i * 8.750, 76, 5, 1.500, "white")).join("")}
    ${shape("M88 140V117Q88 106 100 98Q112 106 112 117V140z", "white")}${shape("M91 140V118Q91 108.500 100 102Q109 108.500 109 118V140z", "open")}
    ${rect(91, 126, 18, 1, "gold")}${rect(99.500, 102, 1, 38, "gold")}
    ${shape("M92 95V87L96 91L100 84L104 91L108 87V95z", "gold")}<circle cx="92" cy="86" r="1.300" ${f("gold")}/><circle cx="100" cy="83" r="1.300" ${f("gold")}/><circle cx="108" cy="86" r="1.300" ${f("gold")}/>
    ${shape("M0 142Q0 132 22 133Q60 138 100 142Q140 138 178 133Q200 132 200 142Q198 148 186 148H14Q2 148 0 142z", "white")}
    ${rect(84, 140, 32, 3, "white")}${rect(80, 143, 40, 3, "white")}${rect(76, 146, 48, 2.500, "white")}${rect(84, 142.500, 32, 1, "shade")}${rect(80, 145.500, 40, 1, "shade")}
    ${rect(95.500, 140, 9, 8.500, "accent")}
    ${kristallPaar(14, 148, 38, 11, -8)}${kristallPaar(28, 148, 26, 9, 8)}${kristallPaar(5, 148, 20, 8, -14)}${kristallPaar(40, 148, 16, 7, 12)}
    ${eisLinie("M52 147q10-2 20 0M128 147q10-2 20 0", "shade", 1.2)}`;
  },
});

Object.assign(TRAVELLERS, {
  dameSchlitten: `<ellipse cx="0" cy="24" rx="34" ry="4" fill="var(--foam)" opacity=".7"/>
    <path d="M-29 20H21Q31 20 32 13Q32 8 27 9" fill="none" stroke="#e3a127" stroke-width="2.200" stroke-linecap="round"/>
    <path d="M-17 13V19M13 13V19" stroke="#f2b544" stroke-width="2" stroke-linecap="round"/>
    <path d="M-31 22H18Q31 22 34 14Q35 8 30 8" fill="none" stroke="#f2b544" stroke-width="3" stroke-linecap="round"/>
    <path d="M-19 14V21M14 14V21" stroke="#f2b544" stroke-width="2.400" stroke-linecap="round"/>
    <g transform="translate(0 3)"><g stroke="#fffaf0" stroke-width="2" stroke-linejoin="round" fill="#3a3350">
      <path d="M-11 3q0-5 4-8l2-10h8l2 10q5 3 5 8z"/><path d="M-8 -15q-4-3-4-9q0-7 6-9l2-5 3 5q7 2 7 9 0 6-5 9z"/>
      <path d="M-8 -31l-2-7 5 2 3-8 3 8 5-2-2 7z" fill="#f2b544" stroke="#fffaf0"/>
    </g>
    <circle cx="-4" cy="-25" r="1.200" fill="#fffaf0"/><circle cx="3" cy="-25" r="1.200" fill="#fffaf0"/>
    <circle cx="-2" cy="-44" r="2.200" fill="#f2b544" stroke="#fffaf0" stroke-width="1"/><circle cx="-10" cy="-40" r="2.200" fill="#f2b544" stroke="#fffaf0" stroke-width="1"/><circle cx="6" cy="-40" r="2.200" fill="#f2b544" stroke="#fffaf0" stroke-width="1"/><circle cx="-7" cy="-33" r="2.200" fill="#f2b544" stroke="#fffaf0" stroke-width="1"/><circle cx="3" cy="-33" r="2.200" fill="#f2b544" stroke="#fffaf0" stroke-width="1"/></g>
    <path d="M-33 -18Q-31 -4 -10 -1Q8 0 18 -5Q22 -13 28 -14Q36 -14 34 -5Q33 12 12 14H-12Q-33 14 -33 -18z" fill="#d62828" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-29 -8Q-26 8 -12 9H12Q26 9 30 -4" fill="none" stroke="#f2b544" stroke-width="1.600" stroke-linecap="round"/>
    <circle cx="29" cy="-8" r="2.800" fill="none" stroke="#f2b544" stroke-width="1.400"/>`
});
