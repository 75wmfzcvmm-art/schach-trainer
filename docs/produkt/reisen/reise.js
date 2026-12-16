/* Gemeinsame Darstellung und Bedienung aller Reisen. */
const ICON = {
  learned: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', solid: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.500" fill="currentColor"/>',
  mastered: '<path d="M4 18h16M4 14L3 6l5 4 4-6 4 6 5-4-1 8z"/>', next: '<path d="M6 21V4h12l-3 4 3 4H6"/>', later: '<circle cx="12" cy="12" r="7"/>',
  locked: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
const STAGES = { learned: "Erreicht", solid: "Sitzt", mastered: "Gemeistert" };
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const cards = k => `${k} ${k === 1 ? "Karte" : "Karten"}`;
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let key = params.get("reise") || "italienisch-weiss", DATA = REISEN[key] || REISEN["italienisch-weiss"];
let PLACES, TOTAL, MAP_H, STRENGTH, seen = 0, run = 0, arrivedAt = -1, opener = null;
let tmp, fullPath, stops, currentView = "home";
const calm = () => document.documentElement.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const reachedCount = v => PLACES.filter(p => v >= p.at).length;
function stateOf(i, v = seen) {
  if (v >= PLACES[i].at) return v >= TOTAL ? "mastered" : i === 0 && v >= PLACES[2]?.at ? "solid" : "learned";
  if (i === reachedCount(v)) return "next";
  return (PLACES[i].unlock ?? 0) > STRENGTH ? "locked" : "later";
}
function subtitle(i, state) {
  return STAGES[state] || (state === "locked" ? `ab Spielstärke ${PLACES[i].unlock}` : `noch ${cards(PLACES[i].at - seen)}`);
}
function routeDistance(v) {
  const i = Math.min(reachedCount(v), PLACES.length - 1), from = i ? PLACES[i - 1].at : 0;
  const start = i ? stops[i - 1] : 0;
  return start + (stops[i] - start) * Math.min(1, (v - from) / (PLACES[i].at - from));
}
function art(p, cls, extra = "") {
  const [x, y, w] = p.art;
  return `<svg x="${x}" y="${y}" width="${w}" height="${w * .8}" viewBox="0 0 200 160" class="art ${cls}" overflow="visible" ${extra}>${ART[p.id]()}</svg>`;
}
function mapSvg(view, id) {
  const reveals = PLACES.map((p, i) => `<clipPath id="${id}-c${i}"><circle data-reveal="${i}" cx="${p.art[0] + p.art[2] / 2}" cy="${p.art[1] + p.art[2] * .75}" r="0"/></clipPath>`).join("");
  const islands = DATA.islands.map(d => `<path d="${d}" fill="var(--land)" stroke="var(--foam)" stroke-width="7"/>`).join("");
  const hills = DATA.hills.map(([x,y,rx,ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--land-2)"/>`).join("");
  const waves = DATA.waves.map(([x,y]) => `<path d="M${x} ${y}q9-9 18 0t18 0 18 0M${x+26} ${y+15}q9-9 18 0t18 0"/>`).join("");
  const peaks = (DATA.peaks ?? []).map(([cx,base,w,h]) => {
    const pts = [[cx-w/2,base],[cx-w*.3,base-h*.45],[cx-w*.16,base-h*.37],[cx,base-h],[cx+w*.14,base-h*.38],[cx+w*.27,base-h*.46],[cx+w/2,base]].map(p=>p.join(",")).join(" ");
    return `<g class="peak"><polygon points="${pts}" fill="var(--peak)"/><path d="M${cx} ${base-h}L${cx+w/2} ${base}L${cx} ${base}Z" fill="var(--peak-shade)"/><path d="M${cx-w*.2} ${base-h*.5}L${cx} ${base-h}L${cx+w*.2} ${base-h*.5}L${cx+w*.1} ${base-h*.58}L${cx} ${base-h*.47}L${cx-w*.1} ${base-h*.59}Z" fill="var(--snow)"/></g>`;
  }).join("");
  const aurora = (DATA.aurora ?? []).map((y,i) => { const c=i===1?"#8b7bff":"#36d399", gid=`${id}-aurora-${i}`; return `<g class="aurora"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="M0 ${y+16}Q90 ${y-8} 190 ${y+22}T390 ${y+12}V${y+150}Q290 ${y+108} 190 ${y+138}T0 ${y+126}Z" fill="url(#${gid})"/><path d="M0 ${y+4}Q100 ${y+36} 205 ${y+8}T390 ${y+30}V${y+112}Q285 ${y+82} 190 ${y+116}T0 ${y+96}Z" fill="url(#${gid})" opacity=".8"/></g>`; }).join("");
  const sketches = PLACES.map(p => art(p, "sketch")).join(""), colored = PLACES.map((p,i) => `<g clip-path="url(#${id}-c${i})">${art(p, "")}</g>`).join("");
  const traveller = id === "h" ? `<g data-boat>${TRAVELLERS[DATA.legs[0].traveller]}</g>` : "";
  const blocks = (DATA.blocks ?? []).map(([x,y,w,h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="var(--land-2)"/>`).join("");
  const lakes = (DATA.lakes ?? []).map(([x,y,rx,ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--sea)" stroke="var(--foam)" stroke-width="5"/>`).join("");
  const trees = (DATA.trees ?? []).map(([x,y]) => `<path d="M${x-1.5} ${y}v-8h3v8z" fill="var(--tree-2)"/><path d="M${x-10} ${y-6}L${x} ${y-32}L${x+10} ${y-6}z" fill="var(--tree)"/><path d="M${x} ${y-32}L${x+10} ${y-6}H${x}z" fill="var(--tree-2)"/>`).join("");
  const rivers = DATA.rivers ?? [], river = (extra, color) => rivers.map(r => `<path d="${r.d}" fill="none" stroke="var(--${color})" stroke-width="${r.w + extra}"/>`).join("");
  const water = rivers.length ? `${river(12, "foam")}${river(0, "sea")}<g class="waves" fill="none" stroke="var(--sea-2)" stroke-width="5" stroke-linecap="round">${waves}</g>` : "";
  return `<svg viewBox="${view}" aria-hidden="true"><defs>${reveals}</defs><rect width="390" height="${MAP_H}" fill="var(--sea)"/><g class="waves" fill="none" stroke="var(--sea-2)" stroke-width="5" stroke-linecap="round">${waves}</g>${aurora}<path d="${DATA.coast}" fill="var(--land)" stroke="var(--foam)" stroke-width="12" stroke-linejoin="round"/><path d="${DATA.coast}" fill="var(--land)"/>${hills}${blocks}${water}${islands}${lakes}${peaks}${trees}<path d="${fullPath}" fill="none" stroke="var(--route, var(--foam))" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/><path data-done d="${fullPath}" fill="none" stroke="var(--brass)" stroke-width="6" stroke-linecap="round"/>${sketches}${colored}${traveller}</svg>`;
}
function setReveal(i, radius) {
  document.querySelectorAll(`[data-reveal="${i}"]`).forEach(c => c.setAttribute("r", radius));
}
function setBoat(distance) {
  const pt = tmp.getPointAtLength(distance), len = tmp.getTotalLength();
  document.querySelectorAll("[data-boat]").forEach(b => {
    const reached = stops.findIndex(stop => distance <= stop);
    const leg = Math.min(reached < 0 ? DATA.legs.length - 1 : reached, DATA.legs.length - 1), traveller = TRAVELLERS[DATA.legs[leg].traveller];
    if (b.dataset.traveller !== DATA.legs[leg].traveller) { b.innerHTML = traveller; b.dataset.traveller = DATA.legs[leg].traveller; }
    b.setAttribute("transform", `translate(${pt.x} ${pt.y - 8}) scale(.92)`);
  });
  document.querySelectorAll("[data-done]").forEach(p => { p.setAttribute("stroke-dasharray", `${distance} ${len}`); p.style.opacity = distance ? 1 : 0; });
  return pt;
}
function drawPlaces(stamped = -1) {
  document.querySelectorAll(".place").forEach((el, i) => {
    const state = stateOf(i), p = PLACES[i];
    el.className = `place place--${state}${i === stamped ? " stamped" : ""}`;
    el.querySelector(".chip").innerHTML = `<span class="mark mark--${state}">${icon(state)}</span><span><b>${p.name}</b><small>${subtitle(i, state)}</small></span>`;
  });
}
const barHtml = part => `<span class="bar"><i style="transform:scaleX(${part})"></i></span>`;
function legPart() {
  const i = reachedCount(seen); if (i >= PLACES.length) return 1;
  const from = i ? PLACES[i - 1].at : 0; return (seen - from) / (PLACES[i].at - from);
}
function drawNext() {
  const el = $("next"), i = reachedCount(seen), p = PLACES[i]; el.className = "next";
  if (arrivedAt >= 0) {
    el.classList.add("next--arrived"); const here = PLACES[arrivedAt];
    el.innerHTML = `<p class="next__title">Willkommen ${here.greet ?? `in ${here.name}`}!</p><p class="next__note">${p ? `Nächstes Ziel: ${p.name}, noch ${cards(p.at-seen)}.` : "Du hast die ganze Reise geschafft."}</p><button class="cta" ${p ? "data-go" : "data-home"}>${p ? "Weiterreisen" : "Fertig"}</button>`;
  } else if (!p) el.innerHTML = `<p class="next__title">Reise geschafft</p><p class="next__count">Alle Orte sind erreicht. Wiederholen hält sie frisch.</p><br><button class="cta" data-home>Zurück zu Heute</button>`;
  else el.innerHTML = `<div class="next__row"><p class="next__title">Nächstes Ziel: ${p.name}</p><p class="next__count">noch ${cards(p.at-seen)}</p></div>${barHtml(legPart())}<button class="cta" data-learn>Training starten</button>`;
}
function drawHome() {
  const i = reachedCount(seen), p = PLACES[Math.min(i, PLACES.length - 1)];
  const top = Math.min(Math.max(0, p.art[1] - 14), MAP_H - 190);
  $("trip").innerHTML = `${mapSvg(`0 ${top} 390 206`, "h")}<span class="trip__text"><span class="trip__name"><span>${DATA.title} ${DATA.side}</span><span>${i} von ${PLACES.length} Orten</span></span><span class="trip__next">${i < PLACES.length ? `Nächstes Ziel: ${p.name}, noch ${cards(p.at-seen)}` : "Reise geschafft"}</span>${barHtml(legPart())}</span>`;
}
function render(stamped = -1) {
  $("phone").dataset.journey = DATA.theme || "";
  drawHome(); drawPlaces(stamped); drawNext();
  $("journey-title").textContent = DATA.title;
  $("sub").textContent = `${DATA.from}: ${reachedCount(seen)} von ${PLACES.length} Orten`;
  PLACES.forEach((p,i) => setReveal(i, seen >= p.at && i !== stamped ? 260 : 0));
  setBoat(routeDistance(seen));
}
function centre(y, smooth) {
  const s = $("scroller"), scale = s.clientWidth / 390;
  s.scrollTo({ top: y * scale - (s.clientHeight - 176) / 2 - 10, behavior: smooth && !calm() ? "smooth" : "instant" });
}
const boatY = () => tmp.getPointAtLength(routeDistance(seen)).y - 60;
const animate = (ms, step, id) => new Promise(done => {
  const t0 = performance.now();
  (function tick(now) { if (id !== run) return; const t = Math.min(1, Math.max(0, (now-t0)/ms)); step(1-(1-t)**3); t < 1 ? requestAnimationFrame(tick) : done(); })(t0);
});
async function learn(count) {
  const id = ++run, before = seen, from = routeDistance(before), i = reachedCount(before);
  seen = Math.min(TOTAL, seen + count); const arrived = reachedCount(seen) > i;
  if (arrived) seen = Math.max(PLACES[i].at, Math.min(seen, (PLACES[i+1]?.at ?? TOTAL+1)-1));
  arrivedAt = arrived ? i : -1; const to = arrived ? stops[i] : routeDistance(seen);
  render(arrived ? i : -1); centre(arrived ? PLACES[i].pier[1]-70 : boatY(), true);
  $("live").textContent = arrived ? `Willkommen ${PLACES[i].greet ?? `in ${PLACES[i].name}`}!` : `Noch ${cards((PLACES[i]?.at ?? seen)-seen)}`;
  if (calm()) { if (arrived) setReveal(i,260); setBoat(routeDistance(seen)); return; }
  await animate(600, t => setBoat(from+(to-from)*t), id);
  if (arrived) await animate(650, t => setReveal(i,260*t), id);
  if (id === run && routeDistance(seen) !== to) await animate(300, t => setBoat(to+(routeDistance(seen)-to)*t), id);
}
function openSheet(i) {
  const p = PLACES[i], state = stateOf(i), done = Boolean(STAGES[state]);
  const descriptions = { learned:"Erreicht: Alle Karten dieser Etappe kennst du.", solid:"Sitzt: Du kannst die Karten dieser Etappe sicher.", mastered:"Gemeistert: Diese Etappe vergisst du nicht mehr.", next:`Dein nächstes Ziel: noch ${cards(p.at-seen)}.`, later:`Kommt später: noch ${cards(p.at-seen)}.`, locked:`Öffnet sich ab Spielstärke ${p.unlock}, oder wenn du alles andere gelernt hast.` };
  $("sheet").setAttribute("aria-label", p.name);
  $("sheet").innerHTML = `<svg class="sheet__art" viewBox="-60 -8 320 176" aria-hidden="true"><rect x="-60" y="140" width="320" height="30" fill="var(--${p.inland ? "land" : "sea-2"})"/><svg x="0" y="0" width="200" height="160" viewBox="0 0 200 160" overflow="visible" class="art ${done ? "" : "sketch"}">${ART[p.id]()}</svg></svg><button class="icon sheet__close" aria-label="Schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="sheet__body"><h2>${p.name}</h2><p class="state">${descriptions[state]}</p><h3>${done ? "Hier hast du gelernt" : "Auf dem Weg lernst du"}</h3><ul>${p.learn.map(l=>`<li>${l}</li>`).join("")}</ul>${done ? `<p>${p.fact}</p>` : ""}</div>`;
  opener = document.activeElement; $("phone").classList.add("open"); $("sheet").querySelector(".sheet__close").focus({preventScroll:true});
}
function closeSheet() { $("phone").classList.remove("open"); opener?.focus({preventScroll:true}); opener = null; }
function setTheme(theme) { document.documentElement.dataset.theme = theme; $("theme").setAttribute("aria-pressed", theme === "dark"); }
function loadTrip(nextKey, keepView = true) {
  const view = keepView ? currentView : "home";
  key = nextKey; DATA = REISEN[key] || REISEN["italienisch-weiss"]; params.set("reise", key);
  params.set("theme", document.documentElement.dataset.theme || "dark"); params.delete("n");
  params.set("view", view); history.replaceState(null, "", `${location.pathname}?${params}${location.hash}`); initTrip();
}
function initTrip() {
  PLACES = DATA.places; TOTAL = DATA.total; MAP_H = DATA.height; STRENGTH = DATA.strength;
  const start = DATA.start, legs = DATA.legs.map(l => l.d);
  tmp = document.createElementNS("http://www.w3.org/2000/svg", "path");
  fullPath = `M${start.join(" ")}${legs.join("")}`;
  stops = legs.map((_,i) => { tmp.setAttribute("d", `M${start.join(" ")}${legs.slice(0,i+1).join("")}`); return tmp.getTotalLength(); });
  tmp.setAttribute("d", fullPath);
  document.title = `Entwurf: ${DATA.title} ${DATA.side}`;
  $("pick").value = key;
  const boat = `<svg class="boat" viewBox="0 0 390 ${MAP_H}" aria-hidden="true"><g data-boat></g></svg>`;
  $("map").innerHTML = mapSvg(`0 0 390 ${MAP_H}`, "m") + PLACES.map((p,i) => {
    const [x,y,w] = p.art, left=Math.min(x,p.chip[0]), top=y, right=Math.max(x+w,p.chip[0]+150), bottom=p.chip[1]+50, pc=(v,t)=>`${v/t*100}%`;
    return `<button class="place" data-place="${i}" style="left:${pc(left,390)};top:${pc(top,MAP_H)};width:${pc(Math.min(390,right)-left,390)};height:${pc(bottom-top,MAP_H)}"><span class="chip" style="${p.chip[0]>200?"right:0":`left:${p.chip[0]-left}px`};bottom:0"></span></button>`;
  }).join("") + boat;
  seen = Math.min(Number(params.has("n") ? params.get("n") : Math.round((PLACES[Math.floor(PLACES.length / 2) - 1].at + PLACES[Math.floor(PLACES.length / 2)].at) / 2)), TOTAL); arrivedAt=-1; render(); show(params.get("view") || "home");
}
function show(view) {
  currentView = view; params.set("view", view);
  const trip=view === "reise"; $("home").hidden=trip; $("journey").hidden=!trip;
  if (trip) centre(boatY(),false); else { run++; arrivedAt=-1; render(); }
}
document.addEventListener("click", e => {
  const b=e.target.closest("button");
  if (e.target.id === "backdrop" || b?.classList.contains("sheet__close")) return closeSheet();
  if (!b) return;
  if (b.dataset.place !== undefined) return openSheet(Number(b.dataset.place));
  if (b.dataset.set) { run++; seen=b.dataset.set === "start" ? 0 : b.dataset.set === "total" ? TOTAL : Math.round((PLACES[Math.floor(PLACES.length / 2) - 1].at + PLACES[Math.floor(PLACES.length / 2)].at) / 2); arrivedAt=-1; render(); centre(boatY(),false); return; }
  if ("home" in b.dataset || b.id === "back") return show("home");
  if ("go" in b.dataset) { arrivedAt=-1; run++; render(); centre(boatY(),true); return; }
  if (b.id === "trip") return show("reise");
  if (b.id === "learn" || "learn" in b.dataset) { show("reise"); learn(3); return; }
  if (b.id === "jump") { show("reise"); const p=PLACES[reachedCount(seen)]; learn(p ? p.at-seen : 0); return; }
  if (b.id === "theme") return setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  if (b.id === "calm") b.setAttribute("aria-pressed", document.documentElement.classList.toggle("calm"));
});
document.addEventListener("keydown", e => {
  if (!$("phone").classList.contains("open")) return;
  if (e.key === "Escape") closeSheet();
  if (e.key === "Tab") { e.preventDefault(); $("sheet").querySelector(".sheet__close").focus(); }
});
$("pick").innerHTML = Object.entries(REISEN).map(([id, r]) => `<option value="${id}">${r.title} (${r.side})</option>`).join("");
$("pick").addEventListener("change", e => loadTrip(e.target.value));
setTheme(params.get("theme") ?? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
initTrip();
