// Zeichnet die Karte einer Reise als SVG-Text (übertragen aus docs/produkt/reisen/reise.js; Daten aus src/journeys/, erzeugt von scripts/reisen-export.mjs).
import type { JourneyProgress } from "../core/journey";

type Pt = [number, number];
export interface JourneyPlaceArt { id: string; name: string; art: [number, number, number]; pier: Pt; chip: Pt; fact: string; greet?: string; inland?: boolean }
export interface JourneyData {
  key: string; title: string; side: string; from: string; height: number; theme?: string;
  start: Pt; legs: { d: string; traveller: string }[]; coast: string; islands: string[];
  blocks?: number[][]; rivers?: { d: string; w: number }[]; hills: number[][]; waves: Pt[];
  peaks?: number[][]; aurora?: number[]; lakes?: number[][]; trees?: Pt[];
  places: JourneyPlaceArt[]; art: Record<string, string>; travellers: Record<string, string>;
}

/** Radius, ab dem eine Zeichnung voll farbig ist. */
export const REVEAL_RADIUS = 260;
export const fullPath = (j: JourneyData) => `M${j.start.join(" ")}${j.legs.map(l => l.d).join("")}`;
export const legPath = (j: JourneyData, upTo: number) => `M${j.start.join(" ")}${j.legs.slice(0, upTo + 1).map(l => l.d).join("")}`;

function art(j: JourneyData, p: JourneyPlaceArt, cls: string): string {
  const [x, y, w] = p.art;
  return `<svg x="${x}" y="${y}" width="${w}" height="${w * 0.8}" viewBox="0 0 200 160" class="art ${cls}" overflow="visible">${j.art[p.id]}</svg>`;
}

/** Eine Zeichnung allein (für das Blatt zum Ort). */
export function placeArt(j: JourneyData, i: number, coloured: boolean): string {
  const p = j.places[i];
  return `<svg class="jsheet__art" viewBox="-60 -8 320 176" aria-hidden="true"><rect x="-460" y="140" width="1120" height="30" fill="var(--${p.inland ? "land" : "sea-2"})"/>${art(j, { ...p, art: [0, 0, 200] }, coloured ? "" : "sketch")}</svg>`;
}

function peaks(j: JourneyData): string {
  return (j.peaks ?? []).map(([cx, base, w, h]) => {
    const pts = [[cx - w / 2, base], [cx - w * .3, base - h * .45], [cx - w * .16, base - h * .37], [cx, base - h], [cx + w * .14, base - h * .38], [cx + w * .27, base - h * .46], [cx + w / 2, base]].map(p => p.join(",")).join(" ");
    return `<g class="peak"><polygon points="${pts}" fill="var(--peak)"/><path d="M${cx} ${base - h}L${cx + w / 2} ${base}L${cx} ${base}Z" fill="var(--peak-shade)"/><path d="M${cx - w * .2} ${base - h * .5}L${cx} ${base - h}L${cx + w * .2} ${base - h * .5}L${cx + w * .1} ${base - h * .58}L${cx} ${base - h * .47}L${cx - w * .1} ${base - h * .59}Z" fill="var(--snow)"/></g>`;
  }).join("");
}

function aurora(j: JourneyData, id: string): string {
  return (j.aurora ?? []).map((y, i) => {
    const gid = `${id}-aurora-${i}`, c = `var(--aurora-${i === 1 ? 2 : 1})`;
    return `<g class="aurora"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="M0 ${y + 16}Q90 ${y - 8} 190 ${y + 22}T390 ${y + 12}V${y + 150}Q290 ${y + 108} 190 ${y + 138}T0 ${y + 126}Z" fill="url(#${gid})"/><path d="M0 ${y + 4}Q100 ${y + 36} 205 ${y + 8}T390 ${y + 30}V${y + 112}Q285 ${y + 82} 190 ${y + 116}T0 ${y + 96}Z" fill="url(#${gid})" opacity=".8"/></g>`;
  }).join("");
}

/** Die ganze Karte; erreichte Orte sind farbig, die anderen Skizze. `id` muss je Karte auf der Seite eindeutig sein. */
export function mapSvg(j: JourneyData, view: string, id: string, reached: number): string {
  const reveals = j.places.map((p, i) => `<clipPath id="${id}-c${i}"><circle data-reveal="${i}" cx="${p.art[0] + p.art[2] / 2}" cy="${p.art[1] + p.art[2] * .75}" r="${i < reached ? REVEAL_RADIUS : 0}"/></clipPath>`).join("");
  const islands = j.islands.map(d => `<path d="${d}" fill="var(--land)" stroke="var(--foam)" stroke-width="7"/>`).join("");
  const hills = j.hills.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--land-2)"/>`).join("");
  const waves = j.waves.map(([x, y]) => `<path d="M${x} ${y}q9-9 18 0t18 0 18 0M${x + 26} ${y + 15}q9-9 18 0t18 0"/>`).join("");
  const waveGroup = `<g class="waves" fill="none" stroke="var(--sea-2)" stroke-width="5" stroke-linecap="round">${waves}</g>`;
  const blocks = (j.blocks ?? []).map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="var(--land-2)"/>`).join("");
  const lakes = (j.lakes ?? []).map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--sea)" stroke="var(--foam)" stroke-width="5"/>`).join("");
  const trees = (j.trees ?? []).map(([x, y]) => `<path d="M${x - 1.5} ${y}v-8h3v8z" fill="var(--tree-2)"/><path d="M${x - 10} ${y - 6}L${x} ${y - 32}L${x + 10} ${y - 6}z" fill="var(--tree)"/><path d="M${x} ${y - 32}L${x + 10} ${y - 6}H${x}z" fill="var(--tree-2)"/>`).join("");
  const rivers = j.rivers ?? [], river = (extra: number, color: string) => rivers.map(r => `<path d="${r.d}" fill="none" stroke="var(--${color})" stroke-width="${r.w + extra}"/>`).join("");
  const water = rivers.length ? `${river(12, "foam")}${river(0, "sea")}${waveGroup}` : "";
  const route = fullPath(j);
  const sketches = j.places.map(p => art(j, p, "sketch")).join("");
  const coloured = j.places.map((p, i) => `<g clip-path="url(#${id}-c${i})">${art(j, p, "")}</g>`).join("");
  return `<svg viewBox="${view}" aria-hidden="true" focusable="false"><defs>${reveals}</defs><rect width="390" height="${j.height}" fill="var(--sea)"/>${waveGroup}${aurora(j, id)}<path d="${j.coast}" fill="var(--land)" stroke="var(--foam)" stroke-width="12" stroke-linejoin="round"/><path d="${j.coast}" fill="var(--land)"/>${hills}${blocks}${water}${islands}${lakes}${peaks(j)}${trees}<path d="${route}" fill="none" stroke="var(--route)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/><path data-done d="${route}" fill="none" stroke="var(--brass)" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 100000"/>${sketches}${coloured}<g data-boat></g></svg>`;
}

/** Nur die farbige Zeichnung eines Orts, passend über `mapSvg` mit demselben Ausschnitt (Reisefilm). */
export const artOverlay = (j: JourneyData, place: number, view: string) => `<svg viewBox="${view}" aria-hidden="true" focusable="false">${art(j, j.places[place], "")}</svg>`;

/** Zurückgelegter Weg und Figur als eigene Ebene: So muss beim Fahren nicht die ganze Karte neu gezeichnet werden (Reisefilm). */
export function routeOverlay(j: JourneyData, view: string): string {
  const line = (width: number, opacity: number) => `<path d="${fullPath(j)}" fill="none" stroke="var(--brass)" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="0 100000"/>`;
  return `<svg viewBox="${view}" aria-hidden="true" focusable="false">${line(18, 0.28)}${line(7, 1)}<g data-boat></g></svg>`;
}

/** Wie weit die Reise auf der Route ist (0 … Länge), aus gesehenen Karten; erreichte Orte zählen mindestens bis zu ihrem Hafen. */
export function routeDistance(stops: number[], p: Pick<JourneyProgress, "places" | "seen" | "reached">): number {
  const n = p.places.length;
  if (p.reached >= n) return stops[n - 1];
  const i = p.reached, from = i ? p.places[i - 1].at : 0, start = i ? stops[i - 1] : 0;
  const part = Math.max(0, Math.min(1, (p.seen - from) / Math.max(1, p.places[i].at - from)));
  return start + (stops[i] - start) * part;
}

/** Anteil der aktuellen Etappe (für den Balken). */
export function legPart(p: Pick<JourneyProgress, "places" | "seen" | "reached">): number {
  const i = p.reached;
  if (i >= p.places.length) return 1;
  const from = i ? p.places[i - 1].at : 0;
  return Math.max(0, Math.min(1, (p.seen - from) / Math.max(1, p.places[i].at - from)));
}

/** Längen bis zu jedem Ort, im Browser gemessen; ohne SVG-Messung (Tests) gleichmäßig verteilt. */
export function measureStops(j: JourneyData): { stops: number[]; total: number; pointAt: (d: number) => { x: number; y: number } } {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path") as SVGPathElement;
  if (typeof path.getTotalLength !== "function") {
    const stops = j.places.map((_, i) => i + 1);
    return { stops, total: stops.length, pointAt: () => ({ x: j.start[0], y: j.start[1] }) };
  }
  const stops = j.legs.map((_, i) => { path.setAttribute("d", legPath(j, i)); return path.getTotalLength(); });
  path.setAttribute("d", fullPath(j));
  const total = path.getTotalLength();
  return { stops, total, pointAt: d => { const pt = path.getPointAtLength(d); return { x: pt.x, y: pt.y }; } };
}

/** Wer auf der aktuellen Etappe reist (Boot, Roller …). */
export function travellerAt(j: JourneyData, reached: number): string {
  const leg = j.legs[Math.min(reached, j.legs.length - 1)];
  return (leg && j.travellers[leg.traveller]) ?? "";
}
