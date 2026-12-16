/* Kartengenerator: baut aus einer kurzen Beschreibung (Gelände, Seiten der Orte) Route, Küste und Schilder.
   Gelände: "kueste" (Meer links, Schiff), "strand" (Land links, Meer rechts), "fluss" (Schiff auf dem Fluss), "land". */
const ROW = 256, FIRST = 52;
const rowTop = i => FIRST + i * ROW;
const isRight = side => side === "r";
const pierOf = (side, i) => [isRight(side) ? 118 : 258, rowTop(i) + 180];

function placeLayout(side, i) {
  const y = rowTop(i);
  return isRight(side) ? { art: [176, y, 208], pier: pierOf(side, i), chip: [12, y + 196] } : { art: [6, y, 208], pier: pierOf(side, i), chip: [228, y + 196] };
}
/** Etappe von Ort i-1 nach Ort i: weicht dem Schild des letzten und dem Bild des nächsten Orts aus. */
function legPath(sides, i) {
  const [x, y] = pierOf(sides[i], i);
  if (!i) return isRight(sides[0]) ? `C30 110 56 196 ${x} ${y}` : `C350 110 330 190 ${x} ${y}`;
  const p = y - ROW, pair = sides[i - 1] + sides[i];
  return {
    rr: `C190 ${p + 4} 206 ${p + 30} 194 ${p + 62}C176 ${p + 108} 60 ${p + 104} 54 ${p + 168}C52 ${p + 216} 84 ${p + 246} ${x} ${y}`,
    rl: `C190 ${p + 4} 214 ${p + 28} 240 ${p + 68}C280 ${p + 128} 290 ${p + 198} ${x} ${y}`,
    lr: `C226 ${p + 30} 190 ${p + 60} 140 ${p + 90}C90 ${p + 130} 56 ${p + 200} ${x} ${y}`,
    ll: `C196 ${p + 6} 190 ${p + 40} 210 ${p + 66}C270 ${p + 110} 310 ${p + 180} ${x} ${y}`,
  }[pair];
}
/** Meer links, Küste rechts; Orte auf der linken Seite stehen auf Halbinseln. */
function coastLeftSea(sides, height) {
  const right = sides.map((s, i) => {
    const y = rowTop(i);
    return isRight(s) ? `C346 ${y + 50} 240 ${y + 98} 196 ${y + 126}C172 ${y + 140} 176 ${y + 162} 200 ${y + 162}H336C376 ${y + 164} 350 ${y + 226} 346 ${y + 272}` : `C342 ${y + 100} 352 ${y + 180} 346 ${y + 272}`;
  }).join("");
  const islands = sides.flatMap((s, i) => { const y = rowTop(i); return isRight(s) ? [] : [`M-20 ${y + 60}C60 ${y + 50} 150 ${y + 90} 206 ${y + 130}C226 ${y + 146} 220 ${y + 164} 196 ${y + 166}C130 ${y + 172} 90 ${y + 184} 60 ${y + 206}C40 ${y + 224} 10 ${y + 236} -20 ${y + 240}z`]; });
  return { coast: `M410 ${FIRST - 20}C380 ${FIRST - 10} 346 ${FIRST} 346 ${FIRST + 16}${right}C342 ${height - 40} 360 ${height} 360 ${height + 20}H410z`, islands };
}
/** Land links, Meer rechts; erst ab Reihe `from` liegt der Weg am Meer. */
function coastRightSea(sides, from, height) {
  const edge = sides.map((s, i) => {
    const y = rowTop(i);
    if (i < from) return `L420 ${y + ROW}`;
    return isRight(s) ? `C360 ${y + 4} 400 ${y + 8} 420 ${y + 20}V${y + 164}C330 ${y + 168} 300 ${y + 200} 330 ${y + ROW}` : `C350 ${y + 70} 372 ${y + 160} 400 ${y + 180}C420 ${y + 210} 400 ${y + 244} 330 ${y + ROW}`;
  }).join("");
  return { coast: `M-20 -20H420V${FIRST}${edge}V${height + 20}H-20z`, islands: [] };
}
function terrain(spec, height, route) {
  if (spec.terrain === "kueste") return coastLeftSea(spec.sides, height);
  if (spec.terrain === "strand") return coastRightSea(spec.sides, spec.seaFrom ?? 0, height);
  const end = rowTop(spec.sides.length - 1) + 170;
  const coast = spec.seaEnd ? `M-20 -20H410V${end}C330 ${end + 4} 250 ${end + 2} 170 ${end + 6}C90 ${end + 10} 40 ${end + 30} -20 ${end + 24}z` : `M-20 -20H410V${height + 20}H-20z`;
  if (spec.terrain !== "fluss") return { coast, islands: [] };
  const [x, y] = pierOf(spec.sides.at(-1), spec.sides.length - 1);
  return { coast, islands: [], rivers: [{ d: `M60 -40L${route}${spec.seaEnd ? `L${x} ${y + 40}` : `C${x + 70} ${y + 10} ${x + 110} ${y + 60} ${x + 120} ${height + 40}`}`, w: 84 }] };
}
const spots = (sides, fn) => sides.flatMap((s, i) => fn(isRight(s), rowTop(i)));
/** Landstücke dürfen nicht im Wasser liegen. */
function onLand(spec, x, y) {
  const row = Math.floor((y - FIRST) / ROW), end = rowTop(spec.sides.length - 1) + 150;
  if (spec.terrain === "kueste") return false;
  if (spec.terrain === "strand") return row < (spec.seaFrom ?? 0) || x < 260;
  if (spec.seaEnd && y > end) return false;
  return spec.terrain !== "fluss" || row > 0 || x > 200;
}
/** Beiwerk in den freien Ecken neben Schild und Bild. */
function scenery(spec) {
  const free = (right, y, dx = 0) => [right ? 338 + dx : 52 - dx, y + 218];
  return {
    hills: spots(spec.sides, (r, y) => [[...free(r, y), 46, 20], [r ? 24 : 366, y + 70, 34, 18]]).filter(([x, y]) => onLand(spec, x, y)),
    blocks: spec.decor?.includes("bloecke") ? spots(spec.sides, (r, y) => [[r ? 10 : 330, y + 20, 34, 50], [r ? 330 : 14, y + 196, 46, 34]]) : [],
    peaks: spec.decor?.includes("berge") ? spots(spec.sides, (r, y) => [[...free(r, y, 18), 68, 62], [...free(r, y + 12, -26), 54, 44]]) : [],
    trees: spec.decor?.includes("baeume") ? spots(spec.sides, (r, y) => [[r ? 300 : 30, y + 226], [r ? 326 : 56, y + 236], [r ? 356 : 84, y + 224], [r ? 20 : 372, y + 96], [r ? 36 : 352, y + 64]]).filter(([x, y]) => onLand(spec, x, y)) : [],
    lakes: spec.decor?.includes("seen") ? spots(spec.sides, (r, y) => [[...free(r, y, 4), 48, 17]]) : [],
    waves: spec.terrain === "land" ? [] : spots(spec.sides, (r, y) => spec.terrain === "strand" ? (r ? [] : [[338, y + 110]]) : spec.terrain === "fluss" ? [] : [[r ? 30 : 226, y + 84], [r ? 250 : 30, y + 244]]),
  };
}
/** Kurze Beschreibung → vollständige Reise für reise.js. */
function buildJourney(spec) {
  const height = rowTop(spec.sides.length - 1) + 330, start = isRight(spec.sides[0]) ? [60, 46] : [330, 40];
  const legs = spec.sides.map((_, i) => ({ traveller: spec.traveller, d: legPath(spec.sides, i) }));
  const inland = i => spec.terrain === "land" || spec.terrain === "fluss" && !(spec.seaEnd && i === spec.sides.length - 1) || i < (spec.seaFrom ?? 0);
  const places = spec.places.map((p, i) => ({ ...p, ...placeLayout(spec.sides[i], i), inland: inland(i) }));
  const land = terrain(spec, height, `${start.join(" ")}${legs.map(l => l.d).join("")}`);
  return { strength: 1050, height, start, ...spec, ...land, ...scenery(spec), legs, places };
}
