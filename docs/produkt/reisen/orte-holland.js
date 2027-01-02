/* Orte der Holländischen Reise: Amsterdam, Tulpenfelder, Kinderdijk. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */
/** Schmales Grachtenhaus mit Treppen-, Glocken- oder Halsgiebel. */
const hollandHaus = (x, base, w, h, color, top = 0) => {
  const y = base - h, c = x + w / 2;
  const gable = [
    range(4).map(i => rect(x + i * (w / 8), y - 4 - i * 4, w - i * (w / 4), 4.3, color)).join("") + rect(c - 2, y - 20, 4, 4, "white"),
    shape(`M${x} ${y + .3}Q${n1(x + w * .05)} ${y - 9} ${n1(x + w * .28)} ${y - 9}Q${n1(x + w * .3)} ${y - 18} ${c} ${y - 18}Q${n1(x + w * .7)} ${y - 18} ${n1(x + w * .72)} ${y - 9}Q${n1(x + w * .95)} ${y - 9} ${x + w} ${y + .3}z`, color) + shape(`M${n1(c - w * .24)} ${y - 16.500}Q${c} ${y - 22} ${n1(c + w * .24)} ${y - 16.500}z`, "white"),
    shape(`M${x} ${y + .3}L${n1(x + w * .24)} ${y - 7}V${y - 15}H${n1(x + w * .76)}V${y - 7}L${x + w} ${y + .3}z`, color) + shape(`M${n1(x + w * .18)} ${y - 15}h${n1(w * .64)}l${n1(-w * .32)}-6z`, "white") + shape(`M${x} ${y}q${n1(w * .2)}-2 ${n1(w * .24)}-8v8zM${x + w} ${y}q${n1(-w * .2)}-2 ${n1(-w * .24)}-8v8z`, "white"),
  ][top % 3];
  const win = range(3).flatMap(r => range(2).map(i => rect(x + w * .14 + i * w * .42, y + 5 + r * 17, w * .3, 11, "white") + rect(x + w * .14 + i * w * .42 + 1, y + 6 + r * 17, w * .3 - 2, 9, "win"))).join("");
  return gable + rect(x, y, w, h, color) + rect(x + w * .86, y, w * .14, h, "shade") + rect(c - 1.800, y - 10, 3.600, 6, "win") + win + rect(x + w * .36, base - 14, w * .28, 14, "dark") + rect(x + w * .36, base - 14, w * .28, 2.500, "white") + rect(x + w * .1, base - 2.500, w * .8, 2.500, "stoneD");
};
/** Holländische Windmühle; (x, base) = Mitte unten. */
const hollandMuehle = (x, base, s = 1, turn = 22) => {
  const g = (a, b) => `${n1(x + a * s)} ${n1(base + b * s)}`;
  const wing = range(4).map(i => `<g transform="rotate(${turn + i * 90} ${x} ${n1(base - 66 * s)})"><path d="M${g(0, -66)}L${g(0, -112)}" stroke="var(--trunk)" stroke-width="${n1(2.200 * s)}"/>${shape(`M${g(.800, -74)}L${g(.800, -111)}H${n1(x + 9 * s)}L${g(7, -74)}z`, "white")}<path d="M${g(4.500, -75)}V${n1(base - 111 * s)}M${g(1, -83)}h${n1(7 * s)}M${g(1, -92)}h${n1(7.400 * s)}M${g(1, -101)}h${n1(7.600 * s)}" stroke="var(--stoneD)" stroke-width="${n1(.9 * s)}" fill="none"/></g>`).join("");
  return shape(`M${g(-17, 0)}L${g(-9.500, -58)}H${n1(x + 9.500 * s)}L${g(17, 0)}z`, "brick") + shape(`M${g(5, -58)}H${n1(x + 9.500 * s)}L${g(17, 0)}H${n1(x + 8 * s)}z`, "shade")
    + shape(`M${g(-22, -25)}H${n1(x + 22 * s)}v${n1(3.500 * s)}H${n1(x - 22 * s)}z`, "trunk") + range(8).map(i => rect(x + (-21 + i * 5.800) * s, base - 31 * s, 1.300 * s, 7 * s, "trunk")).join("") + rect(x - 21.500 * s, base - 31.500 * s, 43 * s, 1.400 * s, "trunk")
    + shape(`M${g(-11, -57)}Q${g(-11, -74)} ${g(0, -75)}Q${g(11, -74)} ${g(11, -57)}z`, "rockD") + shape(`M${g(2, -75)}Q${g(11, -74)} ${g(11, -57)}H${n1(x + 5 * s)}z`, "shade")
    + arch(x - 4 * s, base, 8 * s, 15 * s, "dark") + [[-3, -40], [-3, -52]].map(([a, b]) => rect(x + a * s, base + b * s, 6 * s, 7 * s, "win")).join("") + wing + `<circle cx="${x}" cy="${n1(base - 66 * s)}" r="${n1(3.400 * s)}" ${f("gold")}/>`;
};
const hollandTulpe = (x, base, c, s = 1) => rect(x - .6 * s, base - 9 * s, 1.200 * s, 9 * s, "green") + shape(`M${n1(x)} ${n1(base)}q${n1(-5 * s)} ${n1(-3 * s)} ${n1(-4.500 * s)} ${n1(-7 * s)}q${n1(3.500 * s)} ${n1(2 * s)} ${n1(4.500 * s)} ${n1(7 * s)}z`, "leaf") + shape(`M${n1(x - 3.400 * s)} ${n1(base - 15 * s)}l${n1(2 * s)} ${n1(2 * s)} ${n1(1.400 * s)}-${n1(3 * s)} ${n1(1.400 * s)} ${n1(3 * s)} ${n1(2 * s)}-${n1(2 * s)}q${n1(1 * s)} ${n1(7 * s)}-${n1(3.400 * s)} ${n1(7.500 * s)}q-${n1(4.400 * s)}-${n1(.5 * s)}-${n1(3.400 * s)}-${n1(7.500 * s)}z`, c);
Object.assign(ART, {
  amsterdam: () => `
    ${neuBlock(150, 112, 22, 62, "w3", .28)}${rect(147, 48, 28, 3, "stoneD")}${arches(153, 66, 2, 9, 6.500, 13)}<circle cx="161" cy="78" r="5.500" ${f("gold")}/><circle cx="161" cy="78" r="4" ${f("white")}/>${neuBlock(154, 48, 14, 15, "white", .28)}${rect(152, 31, 18, 2.500, "stoneD")}${neuKuppel(161, 32, 8, 12, "copper")}${neuKnauf(161, 20, 11)}
    ${[["brick", 74, 0], ["w3", 66, 1], ["rockD", 80, 2], ["w2", 70, 1], ["w1", 76, 0], ["brick", 66, 2], ["w5", 74, 1], ["w4", 68, 0]].map(([c, h, t], i) => hollandHaus(1 + i * 24.800, 128, 24, h, c, t)).join("")}
    ${[14, 88, 172].map(x => neuBaum(x, 130, 8, 15)).join("")}
    ${rect(0, 126, 200, 4, "stoneD")}${shape("M0 129H200V148H0z", "sea")}
    ${shape("M52 148V136Q100 112 148 136V148H134Q130 128 100 128T66 148z", "brick")}<path d="M50 133Q100 108 150 133" fill="none" stroke="var(--dark)" stroke-width="1.800"/>${range(11).map(i => { const t = i / 10, x = 52 + 96 * t, y = 133.500 - 100 * t * (1 - t) * .5 * 1; return rect(x, y - 1, 1.100, 6, "dark"); }).join("")}
    <g fill="none" stroke="var(--accent)" stroke-width="1.700"><circle cx="93" cy="116" r="4.500"/><circle cx="107" cy="116" r="4.500"/><path d="M93 116l4-7h7l3 7M97 109l3.500 7 3.500-7M96 107h3M104 109l-1-3h3"/></g>
    ${shape("M4 138h40l-4 8H10z", "dark")}${rect(10, 131, 27, 7, "accent")}${neuFenster(13, 133, 4, 1, 6, 1, 4, 3.500)}${rect(8, 129, 31, 2.500, "white")}${shape("M160 140h34l-4 7h-25z", "sea")}${shape("M158 139h38l-4 8h-29z", "copper")}${rect(166, 133, 20, 6, "w3")}
    ${[[50, 145], [84, 143], [108, 145], [148, 144]].map(([x, y]) => rect(x, y, 10, 1.300, "foam", 'rx=".6"')).join("")}`,

  tulpenfeld: () => `
    <circle cx="164" cy="28" r="13" ${f("lamp")}/><g ${f("white")} opacity=".9"><ellipse cx="34" cy="26" rx="18" ry="7"/><ellipse cx="46" cy="20" rx="12" ry="8"/><ellipse cx="122" cy="16" rx="14" ry="5.500"/></g>
    ${shape("M0 84Q60 76 120 80T200 78V96H0z", "hill")}${[8, 26, 44, 128, 146, 164, 186].map((x, i) => neuBaum(x, 88, 6 + (i % 2) * 2, 8)).join("")}
    ${neuBlock(150, 92, 26, 16, "w3", .2)}${shape("M146 77L156 62H172L180 77z", "brick")}${rect(154, 81, 5, 7, "win")}${rect(164, 81, 5, 11, "trunk")}
    ${hollandMuehle(82, 92, .82, 18)}
    ${shape("M0 90H200V148H0z", "green")}
    ${["accent", "w1", "w4", "white", "w2", "accent", "w1", "w4", "white", "w2"].map((c, i) => { const a = (i - 5) * 9, b = (i - 5) * 34; return shape(`M${n1(100 + a)} 90L${n1(100 + a + 7)} 90L${n1(Math.min(200, Math.max(0, 100 + b + 27)))} ${100 + b + 27 > 200 || 100 + b < 0 ? 148 : 148}L${n1(Math.min(200, Math.max(0, 100 + b)))} 148z`, c); }).join("")}
    ${shape("M0 90H45L0 112z", "leaf")}${shape("M200 90H157L200 110z", "leaf")}${shape("M0 112L45 90H55L0 128z", "w1")}${shape("M200 110L155 90H146L200 128z", "accent")}
    ${[["accent", 10], ["w1", 27], ["w4", 44], ["white", 61], ["w2", 78], ["accent", 95], ["w1", 112], ["w4", 129], ["white", 146], ["w2", 163], ["accent", 180], ["w4", 193]].map(([c, x], i) => hollandTulpe(x, 149 - (i % 2) * 3, c, 1.250)).join("")}`,

  kinderdijk: () => `
    <g ${f("white")} opacity=".9"><ellipse cx="100" cy="18" rx="20" ry="6"/><ellipse cx="88" cy="13" rx="11" ry="7"/></g>
    ${shape("M0 96Q50 88 100 92T200 90V120H0z", "hill")}
    ${hollandMuehle(100, 100, .5, 40)}${hollandMuehle(144, 112, .74, 12)}${hollandMuehle(44, 128, 1.040, 28)}
    ${shape("M0 124Q40 118 84 122L106 100H112L122 112Q160 106 200 110V148H0z", "leaf")}${shape("M104 100H112L126 120Q150 132 200 136V148H26Q70 136 92 120z", "sea")}
    ${shape("M0 126Q36 120 74 126Q52 138 22 148H0z", "green")}${shape("M200 124Q160 120 136 122Q160 132 200 136z", "green")}
    ${[[74, 140], [110, 132], [140, 143], [104, 145], [168, 141]].map(([x, y]) => rect(x, y, 16, 1.300, "foam", 'rx=".6"')).join("")}
    ${[4, 9, 14, 62, 67, 186, 191, 196].map((x, i) => rect(x, 130 - (i % 3) * 3, 1.300, 18, "green") + rect(x - .7, 126 - (i % 3) * 3, 2.700, 7, "trunk", 'rx="1.300"')).join("")}
    ${shape("M116 136q4-5 9-3l3-5q3 0 4 2l-3 1 0 5q-2 4-7 4-5 0-6-4z", "white")}${shape("M132 130l4 1-4 1z", "gold")}${smallBoat(150, 143, "accent")}`,
});
Object.assign(TRAVELLERS, {
  /* Schwarzer Bauer auf dem Hollandrad mit Tulpen im Korb */
  bauerHollandrad: TRAVELLERS.bauerRad ? TRAVELLERS.bauerRad.replaceAll("#d62828", "#f28c28").replaceAll("#e9b25a", "#2f8a5b") : "",
});
