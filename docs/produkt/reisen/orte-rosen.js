/* Orte der Rosenreise und die Dame in ihrer Kutsche. */
const rosenRose = (x, y, r = 3.4, c = "accent", m = "w4") =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" ${f(c)}/><circle cx="${n1(x - r * .12)}" cy="${n1(y - r * .1)}" r="${n1(r * .62)}" ${f(m)}/><circle cx="${n1(x - r * .18)}" cy="${n1(y - r * .16)}" r="${n1(r * .28)}" ${f("white")}/>`;
const rosenLaub = (x, y, a, s, c) =>
  `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(s)}" ry="${n1(s * .46)}" transform="rotate(${Math.round(a)} ${n1(x)} ${n1(y)})" ${f(c)}/>`;
/* Kristall als Sechskantprisma: drei Facetten (hell, mittel, dunkel) und Spitze, Fuß bei (x,y), Winkel a */
const rosenKristall = (x, y, a, w, h, c) => {
  const hw = w / 2, t = w / 6, b = h - w * .95;
  const fl = (d, col, o) => `<path d="${d}" ${f(col)} opacity="${o}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${a})">`
    + shape(`M${-hw} 0V${-b}L0 ${-h}L${hw} ${-b}V0z`, c)
    + fl(`M${-hw} 0V${-b}L0 ${-h}L${-t} ${-b}V0z`, "white", .5)
    + fl(`M${-t} 0V${-b}L0 ${-h}L${t} ${-b}V0z`, "white", .16)
    + fl(`M${t} 0V${-b}L0 ${-h}L${hw} ${-b}V0z`, "dark", .3)
    + `<path d="M${-hw + 1.4} ${-2}V${-b + 1}" fill="none" stroke="var(--white)" stroke-width="1.1" stroke-linecap="round" opacity=".8"/></g>`;
};

Object.assign(ART, {
  rosentor: () => {
    const cx = 100, cy = 66;
    const pt = (th, rx, ry) => [cx + rx * Math.cos(th), cy - ry * Math.sin(th)];
    const bogen = range(61).map(i => { const th = Math.PI * i / 60, o = 1 + .09 * Math.sin(i * 1.7); return pt(th, 62 * o, 50 * o); });
    const bogenD = "M" + bogen.map(([x, y]) => `${n1(x)} ${n1(y)}`).join("L");
    const pfeiler = x => "M" + range(40).map(i => `${n1(x + 6 * Math.sin(i * .9))} ${n1(142 - i * 1.9)}`).join("L");
    const laub = [
      ...bogen.filter((_, i) => i % 2 === 0).map(([x, y], i) => rosenLaub(x + (i % 2 ? 3 : -3), y + (i % 3 - 1) * 3, i * 47, 4.6, i % 2 ? "leaf" : "green")),
      ...range(34).flatMap(i => [38, 162].map((x, s) => rosenLaub(x + 8 * Math.sin(i * .9 + s) + (s ? -1 : 1) * 3, 142 - i * 2, i * 61 + s * 40, 4.4, (i + s) % 2 ? "leaf" : "green")))
    ].join("");
    const winkel = range(15).map(i => 5 + i * 12);
    const rosen = [
      ...winkel.map((d, i) => { const th = d * Math.PI / 180, r = i % 2 ? 56 : 68, ry = i % 2 ? 45 : 54; const [x, y] = pt(th, r * .96 + 2, ry * .96 + 1); return rosenRose(x, y, 4.2 + (i % 3) * .3, i % 4 === 1 ? "w4" : "accent", i % 4 === 1 ? "accent" : "w4"); }),
      ...range(6).flatMap(i => [38, 162].map((x0, k) => { const w = (i + k) % 3 === 1; return rosenRose(x0 + (i % 2 ? 7 : -7), 78 + i * 12, 4.2, w ? "w4" : "accent", w ? "accent" : "w4"); }))
    ].join("");
    const wing = (hx, dir) => {
      const fx = hx + dir * 22, yT = t => 70 + 14 * t, yB = t => 146 - 12 * t;
      const stab = range(6).map(i => { const t = (i + 1) / 7; return `<path d="M${n1(hx + dir * 22 * t)} ${n1(yT(t) + 1)}V${n1(yB(t))}" stroke="var(--gold)" stroke-width="1.3" fill="none"/>${shape(`M${n1(hx + dir * 22 * t - 1.3)} ${n1(yT(t) + 1)}l1.3-3.4 1.3 3.4z`, "gold")}`; }).join("");
      return `<path d="M${hx} 146V70L${fx} 84V134z" fill="none" stroke="var(--gold)" stroke-width="2.4" stroke-linejoin="round"/>${stab}`
        + `<path d="M${hx} 108L${fx} 109M${hx} 130L${fx} 123" stroke="var(--gold)" stroke-width="1.6" fill="none"/>`
        + `<circle cx="${n1(hx + dir * 11)}" cy="108" r="5" fill="none" stroke="var(--gold)" stroke-width="1.5"/><circle cx="${n1(hx + dir * 11)}" cy="108" r="1.6" ${f("gold")}/>`;
    };
    const strahl = range(11).map(i => { const th = (15 + i * 15) * Math.PI / 180, [x1, y1] = pt(th, 45, 45), [x2, y2] = pt(th, 80, 56); return `M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}`; }).join("");
    const hecke = (x, s) => shape(`M${x} 148V48Q${x} 38 ${x + 8} 38H${x + 18}Q${x + 26} 38 ${x + 26} 48V148z`, "green")
      + shape(`M${x} 48Q${x} 38 ${x + 8} 38H${x + 18}Q${x + 26} 38 ${x + 26} 48Q${x + 13} 54 ${x} 48z`, "leaf")
      + range(5).map(i => `<path d="M${x} ${64 + i * 17}Q${x + 13} ${60 + i * 17} ${x + 26} ${64 + i * 17}" fill="none" stroke="var(--leaf)" stroke-width="1.2" opacity=".7"/>`).join("")
      + rosenRose(x + 6, 78, 2.6) + rosenRose(x + 18, 96, 2.6, "w4", "accent") + rosenRose(x + 8, 114, 2.6);
    const vase = x => rect(x - 9, 132, 18, 16, "stone") + rect(x - 11, 129, 22, 4, "white") + rect(x - 11, 146, 22, 2, "stoneD")
      + shape(`M${x - 6} 129Q${x - 9} 117 ${x - 3} 113V110H${x + 3}V113Q${x + 9} 117 ${x + 6} 129z`, "w3") + shape(`M${x + 1} 129Q${x + 5} 119 ${x + 3} 113V110H${x + 3}V113Q${x + 9} 117 ${x + 6} 129z`, "w1")
      + rect(x - 5, 108, 10, 3, "gold") + rosenRose(x - 3, 104, 3.6) + rosenRose(x + 4, 103, 3.2, "w4", "accent") + rosenLaub(x - 7, 107, -30, 3.5, "green") + rosenLaub(x + 8, 107, 30, 3.5, "leaf");
    const innen = `M56 148V${cy}A44 44 0 0 1 144 ${cy}V148z`;
    return `
    ${shape("M0 146q50-5 100 0t100 0v14H0z", "hill")}
    ${hecke(0)}${hecke(174)}
    ${shape(innen, "w3")}
    ${shape("M56 108Q76 96 100 100Q124 96 144 108V148H56z", "hill")}
    ${shape("M56 108Q75 100 100 103Q125 100 144 108Q125 106 100 106Q75 106 56 108z", "leaf")}
    <circle cx="70" cy="96" r="9" ${f("w4")}/><circle cx="68" cy="94" r="5" ${f("w1")}/><circle cx="132" cy="95" r="10" ${f("green")}/><circle cx="130" cy="92" r="5.5" ${f("leaf")}/>
    ${rect(91, 88, 18, 14, "white")}${shape("M89 89C90 76 95 72 100 72S110 76 111 89z", "w5")}${rect(99.2, 66, 1.6, 7, "gold")}<circle cx="100" cy="65" r="2" ${f("gold")}/>${arch(96, 102, 8, 10, "win")}
    ${shape("M56 148V74L88 98V104L68 148z", "green")}${shape("M56 76L88 98V102L56 82z", "leaf")}
    ${shape("M144 148V74L112 98V104L132 148z", "green")}${shape("M144 76L112 98V102L144 82z", "leaf")}
    ${shape("M64 148L90 104H110L136 148z", "stone")}${shape("M72 148L92 110H108L128 148z", "white")}
    <path d="M69 138H131M80 124H120M88 114H112" stroke="var(--stoneD)" stroke-width="1" fill="none"/>
    ${rosenRose(64, 112, 3.4)}${rosenRose(74, 124, 3.4, "w4", "accent")}${rosenRose(137, 112, 3.4, "w4", "accent")}${rosenRose(127, 124, 3.4)}${rosenRose(62, 132, 3.6, "gold", "w1")}${rosenRose(138, 132, 3.6, "gold", "w1")}
    ${wing(56, 1)}${wing(144, -1)}
    ${shape(`M18 148V${cy}A82 58 0 0 1 182 ${cy}V148zM56 148V${cy}A44 44 0 0 1 144 ${cy}V148z`, "stoneD", 'fill-rule="evenodd"')}
    ${shape(`M20 148V${cy}A80 56 0 0 1 180 ${cy}V148zM58 148V${cy}A42 42 0 0 1 142 ${cy}V148z`, "stone", 'fill-rule="evenodd"')}
    <path d="${strahl}" stroke="var(--stoneD)" stroke-width="1.2" fill="none"/>
    ${rect(20, 112, 38, 1.2, "stoneD")}${rect(20, 128, 38, 1.2, "stoneD")}${rect(142, 112, 38, 1.2, "stoneD")}${rect(142, 128, 38, 1.2, "stoneD")}${rect(20, 96, 38, 1.2, "stoneD")}${rect(142, 96, 38, 1.2, "stoneD")}
    ${rect(23, 72, 4, 64, "white", 'opacity=".4"')}${rect(146, 72, 4, 64, "white", 'opacity=".4"')}
    ${rect(13, 62, 48, 5, "stoneD")}${rect(15, 63, 44, 2, "white")}${rect(139, 62, 48, 5, "stoneD")}${rect(141, 63, 44, 2, "white")}
    ${rect(13, 138, 50, 10, "stoneD")}${rect(15, 139, 46, 2.5, "stone")}${rect(137, 138, 50, 10, "stoneD")}${rect(139, 139, 46, 2.5, "stone")}
    <path d="${bogenD}" fill="none" stroke="var(--green)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="${bogenD}" fill="none" stroke="var(--leaf)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${pfeiler(38)}" fill="none" stroke="var(--green)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="${pfeiler(162)}" fill="none" stroke="var(--green)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    ${laub}
    ${shape("M91 4H109L105 28H95z", "stoneD")}${shape("M93 6H107L103.600 26H96.400z", "white")}${rosenRose(100, 16, 4.6)}
    ${rosen}
    ${vase(12)}${vase(188)}`;
  },

  kristall: () => {
    const rk = rosenKristall;
    return `
    ${shape("M0 148L2 98Q6 54 34 32L46 18L66 24L82 7L104 15L122 4L146 19L162 15L180 44Q198 70 200 148z", "rock")}
    ${shape("M0 148L2 98L12 88L20 120L10 148zM0 98Q4 60 24 40L34 70L22 96zM34 32L46 18L52 38L40 48zM82 7L104 15L96 30L78 24zM122 4L146 19L138 34L120 22zM162 15L180 44L170 60L158 36zM200 148L198 96L186 110L190 148zM198 90Q196 64 182 46L172 66L184 90z", "rockD")}
    ${shape("M46 18L66 24L60 36L50 30zM104 15L122 4L118 18zM146 19L162 15L156 30z", "stoneD", 'opacity=".5"')}
    ${shape("M26 148L28 98Q32 56 60 42L80 28L108 34L134 24Q166 44 172 98L174 148z", "rockD")}
    ${shape("M30 148V96Q34 58 62 46L82 32L108 38L134 28Q164 46 170 96V148z", "dark")}
    <ellipse cx="100" cy="100" rx="64" ry="50" ${f("w4")} opacity=".14"/><ellipse cx="100" cy="104" rx="40" ry="36" ${f("white")} opacity=".1"/>
    ${[[52, 52, 25], [72, 40, -10], [121, 34, 12], [151, 43, -22], [40, 66, 40]].map(([x, y, a], i) => rk(x, y, 180 + a, 6, 13, i % 2 ? "w4" : "gold")).join("")}
    ${[[36, 70, 5], [162, 60, 5], [138, 50, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * .3}" ${f("gold")}/>`).join("")}
    ${shape("M30 130Q40 118 56 124L70 134L30 138z", "rockD")}${shape("M170 130Q160 118 144 124L130 134L170 138z", "rockD")}
    ${rk(46, 126, -22, 9, 26, "w5")}${rk(55, 128, 12, 7, 18, "w4")}${rk(154, 126, 22, 9, 28, "w4")}${rk(146, 128, -10, 7, 18, "gold")}
    ${shape("M30 148V130Q65 124 100 128Q135 124 170 130V148z", "sea")}
    ${shape("M66 148Q74 130 100 130Q126 130 134 148z", "rockD")}${shape("M72 148Q80 134 100 134Q120 134 128 148z", "rock")}
    ${rk(94, 139, -68, 10, 42, "w5")}${rk(106, 139, 66, 10, 44, "gold")}${rk(96, 139, -50, 14, 68, "w4")}${rk(104, 139, 50, 14, 72, "w5")}
    ${rk(97, 139, -30, 17, 84, "gold")}${rk(103, 139, 30, 17, 86, "w4")}
    ${rk(100, 139, 0, 23, 98, "white")}
    ${rk(98, 139, -15, 15, 64, "w5")}${rk(102, 139, 16, 15, 68, "gold")}${rk(100, 139, -5, 11, 46, "w4")}
    ${[[40, 138, 14], [64, 142, 16], [92, 145, 12], [114, 143, 22], [142, 139, 16], [158, 143, 12]].map(([x, y, l], i) => `<path d="M${x} ${y}h${l}" stroke="var(--${i % 2 ? "w4" : "white"})" stroke-width="1.7" stroke-linecap="round" opacity=".7"/>`).join("")}
    ${shape("M0 150V146Q20 140 40 145Q70 141 100 145Q130 141 160 145Q180 140 200 146V150z", "rock")}${shape("M0 150V147Q20 143 40 147Q70 144 100 147Q130 144 160 147Q180 143 200 147V150z", "rockD")}
    ${rect(8, 143, 16, 5, "stoneD", 'rx="1.500"')}${rect(14.400, 90, 3.200, 54, "trunk")}
    <path d="M16 90Q16 80 26 80" fill="none" stroke="var(--dark)" stroke-width="1.800" stroke-linecap="round"/>
    <circle cx="26" cy="90" r="13" ${f("lamp")} opacity=".28"/><circle cx="26" cy="90" r="8" ${f("lamp")} opacity=".3"/>
    ${rect(23.500, 80, 1.200, 3, "dark")}${shape("M20 84L26 79L32 84z", "copper")}${rect(21, 84, 10, 11, "gold")}${rect(22.500, 85.500, 7, 8, "lamp")}${rect(20, 95, 12, 2.500, "copper")}
    ${shape("M26 87q-2 3 0 5q2-2 0-5z", "w1")}
    ${[[12, 132], [190, 120], [180, 90], [8, 114]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.700" ${f("gold")}/>`).join("")}`;
  },

  seerosen: () => {
    const blatt = (x, y, rx, ry, c, rot) => {
      const ex = x + rx * .92, ey = ry * .4;
      return `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x} ${y}L${n1(ex)} ${n1(y - ey)}A${rx} ${ry} 0 1 0 ${n1(ex)} ${n1(y + ey)}z" ${f(c)}/>`
        + `<path d="M${x} ${y}L${n1(x - rx * .8)} ${n1(y - ry * .3)}M${x} ${y}L${n1(x - rx * .3)} ${n1(y + ry * .8)}M${x} ${y}L${n1(x - rx * .3)} ${n1(y - ry * .85)}" stroke="var(--${c === "green" ? "leaf" : "green"})" stroke-width=".9" fill="none" stroke-linecap="round"/></g>`;
    };
    const lotos = (x, y, s) => [[-62, "w4"], [62, "w4"], [-32, "w4"], [32, "w4"], [0, "white"]].map(([a, c]) =>
      `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q${-s * .34} ${-s * .5} 0 ${-s}Q${s * .34} ${-s * .5} 0 0z" ${f(c)} stroke="var(--w1)" stroke-width=".5"/>`).join("")
      + `<circle cx="${x}" cy="${y - 1}" r="2" ${f("gold")}/>`;
    const baum = (x, base, th, r, c, a) => rect(x - 1.8, base - th, 3.6, th, "trunk")
      + `<circle cx="${x}" cy="${n1(base - th - r * .45)}" r="${r}" ${f(c)}/><circle cx="${n1(x - r * .38)}" cy="${n1(base - th - r * .7)}" r="${n1(r * .62)}" ${f(a)}/><circle cx="${n1(x + r * .45)}" cy="${n1(base - th - r * .25)}" r="${n1(r * .5)}" ${f(c)}/>`;
    const schwan = (x, y, sc, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -sc : sc} ${sc})">
      <path d="M-17 -9Q-12 -3 -4 -3Q6 -3 10 -9Q15 0 7 4Q-6 8 -16 2Q-19 -3 -17 -9z" ${f("white")}/>
      <path d="M-14 -4Q-7 -9 -1 -3Q-8 1 -14 -4z" ${f("shade")}/>
      <path d="M9 -7Q17 -12 12 -19Q7 -25 13 -31" fill="none" stroke="var(--white)" stroke-width="4.200" stroke-linecap="round"/>
      <circle cx="14" cy="-32" r="3.600" ${f("white")}/>${shape("M17 -33l6 1.800-6 1.600z", "accent")}<circle cx="15" cy="-33" r=".9" ${f("dark")}/></g>
      <path d="M${x - 20 * sc} ${y + 5 * sc}q${5 * sc}-2.500 ${10 * sc} 0t${10 * sc} 0 ${10 * sc} 0 ${10 * sc} 0" fill="none" stroke="var(--foam)" stroke-width="1.400" stroke-linecap="round"/>`;
    const px = t => (1 - t) * (1 - t) * 26 + 2 * t * (1 - t) * 44 + t * t * 66, py = t => (1 - t) * (1 - t) * 110 + 2 * t * (1 - t) * 88 + t * t * 112;
    return `
    <ellipse cx="100" cy="127" rx="102" ry="23" ${f("sea")}/>
    <path d="M12 130q9-3 18 0t18 0M156 124q9-3 18 0t12 0M70 140q9-3 18 0M126 146q9-3 18 0" fill="none" stroke="var(--foam)" stroke-width="1.500" stroke-linecap="round"/>
    ${baum(20, 114, 36, 16, "w4", "w1")}${baum(40, 110, 22, 10, "green", "leaf")}${baum(180, 114, 38, 16, "green", "leaf")}${baum(160, 110, 22, 10, "w4", "w1")}
    ${baum(52, 108, 18, 8, "green", "leaf")}${baum(148, 108, 18, 8, "w4", "w1")}
    ${shape("M0 122V108Q12 101 26 104Q38 108 40 118L36 122z", "hill")}${shape("M0 110Q12 102 26 105Q36 108 39 114Q26 108 0 114z", "leaf")}
    ${shape("M200 122V108Q188 101 174 104Q162 108 160 118L164 122z", "hill")}${shape("M200 110Q188 102 174 105Q164 108 161 114Q174 108 200 114z", "leaf")}
    ${shape("M50 113Q58 104 74 106H126Q142 104 150 113Q142 122 126 122H74Q58 122 50 113z", "hill")}${shape("M54 112Q62 106 76 107H124Q138 106 146 112Q130 110 100 110Q70 110 54 112z", "leaf")}
    ${shape("M26 110Q44 88 66 112V118H26z", "stoneD")}${shape("M26 109Q44 87 66 111V117H26z", "white")}${shape("M31 118Q45 97 61 118z", "sea")}${shape("M31 118Q45 97 61 118Q46 104 31 118z", "stoneD", 'opacity=".5"')}
    ${range(8).map(i => { const t = i / 7; return rect(px(t) - .6, py(t) - 7, 1.300, 6, "white"); }).join("")}
    <path d="M26 103Q44 81 66 105" fill="none" stroke="var(--white)" stroke-width="1.800" stroke-linecap="round"/>
    ${rect(24, 100, 3, 10, "white")}${rect(64, 102, 3, 10, "white")}
    ${rect(62, 108, 76, 5, "white")}${rect(62, 112, 76, 1.200, "stoneD")}${rect(68, 103, 64, 5, "stone")}${rect(68, 107, 64, 1.200, "stoneD")}${rect(74, 98, 52, 5, "white")}${rect(74, 102, 52, 1.200, "stoneD")}
    ${rect(76, 58, 48, 40, "open")}
    ${range(6).map(i => { const x = 78 + i * 8.8; return shape(`M${n1(x - 2)} 59L${n1(x - 2.300)} 96H${n1(x + 2.300)}L${n1(x + 2)} 59z`, i > 3 ? "shade" : "white") + rect(x - 3, 96, 6, 2.200, "stoneD") + rect(x - 3, 57.500, 6, 2.200, "stoneD"); }).join("")}
    ${rect(71, 52, 58, 6, "white")}${rect(71, 54.400, 58, 1.600, "gold")}${rect(68, 49, 64, 4, "stoneD")}${rect(66, 47, 68, 3, "gold")}
    ${shape("M66 47C66 28 80 17 100 17C120 17 134 28 134 47z", "w5")}${shape("M100 17C120 17 134 28 134 47H100z", "green")}
    <path d="M100 17Q88 28 86 47M100 17Q112 28 114 47M100 17Q76 30 76 47" fill="none" stroke="var(--white)" stroke-width="1.100" opacity=".65"/>
    ${rect(99, 12, 2, 6, "gold")}<circle cx="100" cy="10.500" r="2.600" ${f("gold")}/>
    ${blatt(20, 136, 15, 6.500, "green", 20)}${blatt(54, 143, 17, 7, "leaf", -160)}${blatt(88, 138, 14, 6, "green", 190)}${blatt(128, 143, 17, 7, "leaf", 10)}${blatt(160, 138, 15, 6.500, "green", -170)}${blatt(182, 133, 13, 5.500, "leaf", 30)}
    ${lotos(36, 139, 12)}${lotos(106, 142, 12.500)}${lotos(167, 137, 11.500)}
    ${schwan(40, 134, .72, false)}${schwan(158, 134, .72, true)}`;
  },

  damenschloss: () => {
    const turm = (x, w, top, peak, fahne, fenster) => {
      const cx = x + w / 2;
      return rect(x, top, w, 148 - top, "w4") + rect(x + w * .72, top, w * .28, 148 - top, "dark", 'opacity=".12"')
        + rect(x - 2, top - 2, w + 4, 4, "gold") + rect(x - 1, top + 22, w + 2, 2, "white") + rect(x - 1, top + 58, w + 2, 2, "white")
        + fenster.map(y => arch(cx - 3, top + y, 6, 12, "win") + rect(cx - 4, top + y, 8, 1.600, "gold")).join("")
        + shape(`M${x - 4} ${top - 2}L${cx} ${peak}L${x + w + 4} ${top - 2}z`, "accent") + shape(`M${cx} ${peak}L${x + w + 4} ${top - 2}H${cx}z`, "brick")
        + rect(cx - .7, peak - fahne, 1.400, fahne, "dark") + shape(`M${cx + .7} ${peak - fahne}l11 3.500-3 3.200 3 3.200-11 2.600z`, "gold") + `<circle cx="${cx}" cy="${peak - fahne}" r="1.500" ${f("gold")}/>`;
    };
    const beet = (x0, x1) => {
      const n = 7, step = (x1 - x0 - 8) / (n - 1);
      return shape(`M${x0} 148Q${x0 - 2} 136 ${x0 + 8} 134H${x1 - 8}Q${x1 + 2} 136 ${x1} 148z`, "green")
        + shape(`M${x0 + 3} 141Q${x0 + 5} 136 ${x0 + 11} 135.500H${x1 - 11}Q${x1 - 5} 136 ${x1 - 3} 141Q${(x0 + x1) / 2} 138 ${x0 + 3} 141z`, "leaf")
        + range(n).map(i => rosenRose(x0 + 4 + i * step, 139 + (i % 2) * 3.500, 3.100, i % 3 === 1 ? "w4" : "accent", i % 3 === 1 ? "accent" : "w4")).join("");
    };
    const wand = (x, w) => rect(x, 100, w, 48, "white") + rect(x, 100, w, 48, "dark", 'opacity=".06"') + range(Math.floor(w / 8)).map(i => rect(x + 1.500 + i * 8, 95, 5, 6, "white")).join("")
      + rect(x, 104, w, 2.500, "gold") + range(2).map(i => arch(x + w / 2 - 9 + i * 10.500, 140, 7.500, 24, "win")).join("");
    return `
    ${wand(26, 28)}${wand(146, 28)}
    ${turm(4, 24, 78, 46, 14, [14, 42])}${turm(172, 24, 78, 46, 14, [14, 42])}
    ${turm(52, 24, 62, 26, 15, [12, 36, 62])}${turm(124, 24, 62, 26, 15, [12, 36, 62])}
    ${rect(78, 66, 44, 82, "white")}${rect(110, 66, 12, 82, "dark", 'opacity=".12"')}${rect(76, 94, 48, 3, "gold")}
    ${shape("M78 60C78 28 88 14 100 14C112 14 122 28 122 60z", "w4")}${shape("M100 14C112 14 122 28 122 60H100z", "w2")}
    <path d="M100 14Q91 30 90 60M100 14Q109 30 110 60" fill="none" stroke="var(--white)" stroke-width="1.100" opacity=".7"/>
    ${rect(99.200, 8, 1.600, 7, "gold")}<circle cx="100" cy="5.200" r="3.200" ${f("gold")}/><circle cx="99" cy="4.200" r="1" ${f("white")}/>
    ${shape("M76 70V44L78 40L83.500 52L89 34L94.500 52L100 26L105.500 52L111 34L116.500 52L122 40L124 44V70z", "gold")}
    ${rect(76, 62, 48, 8, "copper")}${rect(76, 60, 48, 2, "gold")}
    ${[[78, 38], [89, 32], [100, 24], [111, 32], [122, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.200" ${f("gold")}/><circle cx="${x}" cy="${y}" r="2" ${f("accent")}/>`).join("")}
    ${[88, 100, 112].map((x, i) => `<circle cx="${x}" cy="66" r="2.200" ${f(i === 1 ? "w4" : "white")}/>`).join("")}
    ${arch(88, 124, 24, 36, "gold")}${arch(90, 122, 20, 32, "win")}${rect(90, 104, 20, 1.500, "gold")}${rect(99.200, 90, 1.600, 32, "gold")}
    ${rect(84, 118, 32, 3.500, "gold")}${range(9).map(i => rect(85.500 + i * 3.500, 121, 1.200, 5, "gold")).join("")}${rect(84, 126, 32, 2, "gold")}
    ${arch(94, 130, 12, 20, "open")}
    ${[0, 1, 2, 3, 4].map(k => { const w = 40 + k * 10; return rect(100 - w / 2, 130 + k * 3.600, w, 3.600, k % 2 ? "white" : "stone") + rect(100 - w / 2, 133.200 + k * 3.600, w, .8, "stoneD"); }).join("")}
    ${[58, 142].map(x => rect(x - 2, 132, 4, 16, "white") + shape(`M${x - 3} 132h6l-3-5z`, "gold") + `<circle cx="${x}" cy="124" r="3" ${f("lamp")}/>`).join("")}
    ${beet(6, 56)}${beet(144, 194)}
    ${shape("M0 149q45-7 90 0t110 0v11H0z", "leaf")}`;
  },
});

Object.assign(TRAVELLERS, {
  dameKutsche: `<ellipse cx="0" cy="27" rx="35" ry="3.500" fill="#2a2230" opacity=".24"/>
    <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M22 13Q31 16 32 7" fill="none" stroke-width="4.600"/><path d="M22 13Q31 16 32 7" fill="none" stroke="#f2b544" stroke-width="1.600"/><circle cx="32" cy="5" r="2.600" fill="#f2b544" stroke-width="1.500"/>
      <path d="M-27 -3Q-18 -6 -14 -2H-10V3H-27z" fill="#d98b9c"/>
      <path d="M-6 -12Q-4 -5 -5 -1Q-11 3 -13 9H14Q11 3 5 -1Q4 -5 6 -12Q0 -9 -6 -12z" fill="#fffaf0"/><circle cx="0" cy="-10" r="1.900" fill="#d98b9c" stroke-width="1.200"/>
      <path d="M-9 -12Q0 -17 9 -12L7 -9Q0 -13 -7 -9z" fill="#fffaf0"/>
      <circle cx="0" cy="-23" r="8.500" fill="#fffaf0"/>
      <path d="M-8 -28L-9 -41L-4.500 -34L0 -43L4.500 -34L9 -41L8 -28Q0 -31 -8 -28z" fill="#f2b544"/>
      <g fill="#f2b544" stroke-width="1.400"><circle cx="-9" cy="-43" r="2.100"/><circle cx="-4.500" cy="-36" r="2.100"/><circle cx="0" cy="-45" r="2.100"/><circle cx="4.500" cy="-36" r="2.100"/><circle cx="9" cy="-43" r="2.100"/></g>
      <circle cx="-3" cy="-22" r="1.200" fill="#2a2230" stroke="none"/><circle cx="3" cy="-22" r="1.200" fill="#2a2230" stroke="none"/><path d="M-1.500 -18Q0 -17 1.500 -18" fill="none" stroke-width="1.200"/>
      <path d="M-30 -5Q-33 -1 -30 4Q-28 12 -22 16Q-15 21 -6 21H16Q26 21 30 12Q32 6 31 0Q26 5 20 3H-22Q-26 3 -30 -5z" fill="#f2b544"/>
      <path d="M-27 7H29Q28 11 25 12H-25z" fill="#d98b9c" stroke-width="1.400"/>
      <path d="M-20 15H21Q18 18 14 18.500H-16Q-18 17 -20 15z" fill="#d98b9c" stroke-width="1.400"/>
      <circle cx="-14" cy="17" r="10" fill="#8b6a51"/><circle cx="20" cy="17" r="10" fill="#8b6a51"/>
      <path d="M-14 7V27M-24 17H-4M-21 10L-7 24M-21 24L-7 10M20 7V27M10 17H30M13 10L27 24M13 24L27 10" fill="none" stroke-width="1.100"/>
      <circle cx="-14" cy="17" r="3.200" fill="#f2b544"/><circle cx="20" cy="17" r="3.200" fill="#f2b544"/>
    </g>`,
});

Object.assign(ART, {
  spiegelgarten: () => {
    const hecke = (x1, y1, x2, y2, nx, ny, luecke) => {
      const segmente = luecke ? [[0, luecke[0]], [luecke[1], 1]] : [[0, 1]];
      return segmente.map(([a, b]) => {
        const x = t => x1 + (x2 - x1) * t, y = t => y1 + (y2 - y1) * t;
        const ax=x(a), ay=y(a), bx=x(b), by=y(b);
        return shape(`M${ax} ${ay+6}L${bx} ${by+6}L${bx+nx} ${by+ny+6}L${ax+nx} ${ay+ny+6}z`, "green")
          + shape(`M${ax} ${ay}L${bx} ${by}L${bx+nx} ${by+ny}L${ax+nx} ${ay+ny}z`, "leaf")
          + `<path d="M${ax} ${ay+1.2}L${bx} ${by+1.2}" fill="none" stroke="var(--w5)" stroke-width=".7"/>`;
      }).join("");
    };
    const blatt = (x,y,s,c) => shape(`M${x} ${y}q${-s} ${-s} ${-s*1.5} ${-s*.3}q${s*.5} ${s} ${s*1.5} ${s*.3}z`,c);
    return `
    ${shape("M0 148Q50 143 100 148T200 148V160H0z", "hill")}
    ${shape("M4 148L40 52H160L196 148z", "stone")}
    ${shape("M4 148L40 52H44L10 148zM190 148L156 52H160L196 148z", "stoneD")}
    ${shape("M10 135L38 58H43L15 135zM185 135L157 58H162L190 135z", "white")}
    ${shape("M20 141L48 65H152L180 141H185L155 58H45z", "white", 'fill-rule="evenodd"')}
    <path d="M42 59L158 59M37 76L163 76M30 96L170 96M22 118L178 118" fill="none" stroke="var(--stoneD)" stroke-width="1" opacity=".55"/>
    <path d="M19 54Q19 40 27 31Q33 24 39 31Q44 21 50 31Q55 40 52 54zM148 54Q146 40 154 31Q160 24 166 31Q171 21 177 31Q182 40 180 54z" ${f("w4")}/>
    <path d="M24 52Q25 39 32 33Q37 28 41 35Q46 27 51 35Q54 43 50 52zM153 52Q152 39 159 33Q164 28 168 35Q173 27 178 35Q180 43 176 52z" ${f("w1")}/>
    ${shape("M33 53L32 62H36L38 53zM163 53L162 62H166L168 53z", "trunk")}
    ${[[29,34],[38,30],[48,39],[158,35],[167,30],[176,39]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="1.5" ${f(i%2?"w4":"w1")}/>`).join("")}
    ${shape("M77 58V38A23 23 0 0 1 123 38V58h-6V38a17 17 0 0 0-34 0v20z", "stoneD")}
    ${shape("M80 58V38A20 20 0 0 1 120 38V58h-5V38a15 15 0 0 0-30 0v20z", "white")}
    ${shape("M87 58V39a13 13 0 0 1 26 0v19z", "open")}
    ${rect(78,56,44,3,"stoneD")}${rect(82,53,36,2,"white")}${[84,116].map(x=>rect(x,39,2,15,"gold")).join("")}
    ${[86,100,114].map((x,i)=>shape(`M${x} 32l-4-7h8z`,i===1?"gold":"w4")).join("")}
    ${hecke(43,62,157,62,0,3,[.45,.56])}
    ${hecke(43,62,20,124,3,-1,[.65,.78])}${hecke(157,62,180,124,-3,-1,[.28,.4])}
    ${hecke(20,124,76,124,0,-3,[.48,.65])}${hecke(126,124,180,124,0,-3)}
    ${hecke(59,76,141,76,0,3,[.12,.25])}
    ${hecke(59,76,43,111,3,-1)}${hecke(141,76,157,111,-3,-1,[.48,.62])}
    ${hecke(43,111,76,111,0,-3)}${hecke(124,111,157,111,0,-3,[.3,.5])}
    ${hecke(76,88,124,88,0,3,[.42,.59])}
    ${hecke(76,88,67,104,3,-1)}${hecke(124,88,133,104,-3,-1)}
    ${hecke(67,104,89,104,0,-3)}${hecke(111,104,133,104,0,-3)}
    ${range(12).map(i=>{const x=48+(i%6)*19,y=68+Math.floor(i/6)*4;return blatt(x,y,2.4,i%3?"green":"w5")}).join("")}
    ${shape("M89 106Q89 101 94 100H106Q111 101 111 106L108 110H92z", "stoneD")}
    ${shape("M91 102Q91 99 95 98H105Q109 99 109 102L106 104H94z", "gold")}
    <ellipse cx="100" cy="100.6" rx="8" ry="2.3" ${f("w5")}/><ellipse cx="100" cy="100" rx="5.5" ry="1.1" ${f("white")}/>
    ${rect(98.5,91,3,9,"gold")}${rect(97,89,6,2,"copper")}
    <path d="M100 89V83m0 1l-2.8-2.5m2.8 2.5l2.8-2.5" fill="none" stroke="var(--gold)" stroke-width="1.4" stroke-linecap="round"/><circle cx="100" cy="82" r="1.5" ${f("gold")}/>
    ${shape("M18 145L29 128H43L52 145z", "green")}${shape("M21 141L30 130H40L48 141z", "leaf")}
    ${shape("M148 145L158 128H174L185 145z", "green")}${shape("M153 141L160 130H172L180 141z", "leaf")}
    ${rect(33.5,132,3,7,"trunk")}
    ${[ [35,128,8,5,"green"], [35,120,6.6,5,"leaf"], [35,112.5,4.7,5.2,"green"] ].map(([x,y,rx,ry,c])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${f(c)}/>`).join("")}
    <path d="M31 127Q35 123 39 127M32 119Q35 116 38 119M33 112Q35 110 37 112" fill="none" stroke="var(--w5)" stroke-width="1"/>
    ${shape("M161 137Q155 132 158 126L165 120L166 111L171 105L174 108L176 104L179 111L185 114L191 118Q192 121 188 123L181 124L178 132L173 137z", "green", 'stroke="var(--dark)" stroke-width=".8" stroke-linejoin="round"')}
    ${shape("M164 125L171 118L175 121L171 129zM168 112L171 108L173 113z", "leaf")}
    <circle cx="180" cy="117" r="1.1" ${f("dark")}/>
    ${shape("M158 137h25l-2 8h-21z", "copper")}${shape("M157 136h27l-2 3h-23z", "gold")}
    ${[24,29,39,44,163,168,177,181].map((x,i)=>blatt(x,135-(i%2)*3,1.8,i%2?"w5":"w1")).join("")}
    ${shape("M0 146q50-5 100 0t100 0v14H0z", "hill")}`;
  },
});
