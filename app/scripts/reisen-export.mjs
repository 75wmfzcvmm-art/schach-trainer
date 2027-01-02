// Überträgt die Reisen aus dem Entwurf (docs/produkt/reisen) in die App: je Eröffnung eine JSON-Datei mit fertigen SVG-Texten.
// Aufruf aus app/: node scripts/reisen-export.mjs   (Prüfen ohne Schreiben: --check)
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const DRAFT = fileURLToPath(new URL("../../docs/produkt/reisen/", import.meta.url));
const OUT = fileURLToPath(new URL("../src/journeys/", import.meta.url));
/** Reise im Entwurf → Paket-Slug der App. */
export const SLUGS = {
  "italienisch-weiss": "italian-game-white", "italienisch-schwarz": "italian-game-black", "london-weiss": "london-system-white",
  "skandinavisch-schwarz": "scandinavian-defense-black", "alapin-weiss": "sicilian-defense-alapin-variation-white",
  "sizilianisch-schwarz": "sicilian-defense-black", "franzoesisch-vorstoss-weiss": "french-defense-advance-variation-white",
  "franzoesisch-schwarz": "french-defense-black", "carokann-vorstoss-weiss": "caro-kann-defense-advance-variation-white",
  "carokann-schwarz": "caro-kann-defense-black", "damengambit-weiss": "queens-gambit-white",
  "damengambit-abgelehnt-schwarz": "queens-gambit-declined-black", "schottisch-weiss": "scotch-game-white",
  "wiener-weiss": "vienna-game-white", "slawisch-schwarz": "slav-defense-black", "koenigsindisch-schwarz": "kings-indian-defense-black",
  "spanisch-weiss": "ruy-lopez-white", "spanisch-schwarz": "ruy-lopez-black", "koenigsgambit-weiss": "kings-gambit-white",
  "wiener-gambit-weiss": "vienna-gambit-white", "katalanisch-weiss": "catalan-opening-white", "englisch-weiss": "english-opening-white",
  "koenigsindischer-angriff-weiss": "kings-indian-attack-white", "russisch-schwarz": "petrovs-defense-black", "philidor-schwarz": "philidor-defense-black",
  "pirc-schwarz": "pirc-defense-black", "aljechin-schwarz": "alekhine-defense-black", "nimzoindisch-schwarz": "nimzo-indian-defense-black",
  "gruenfeld-schwarz": "grunfeld-defense-black", "hollaendisch-schwarz": "dutch-defense-black",
};
/** Felder, die die App selbst aus den Karten rechnet (Stand des Entwurfs wäre veraltet). */
const LIVE = ["at", "unlock", "learn"];

export function loadDraft() {
  const html = readFileSync(DRAFT + "italienisch.html", "utf8");
  const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => f !== "reise.js");
  const ctx = vm.createContext({});
  vm.runInContext("var REISEN = {};", ctx);
  for (const f of files) vm.runInContext(readFileSync(DRAFT + f, "utf8"), ctx, { filename: f });
  // const-Bindungen liegen nicht auf dem globalen Objekt
  return { REISEN: vm.runInContext("REISEN", ctx), ART: vm.runInContext("ART", ctx), TRAVELLERS: vm.runInContext("TRAVELLERS", ctx) };
}

export function exportJourneys(ctx) {
  const out = {};
  for (const [key, slug] of Object.entries(SLUGS)) {
    const d = ctx.REISEN[key];
    if (!d) throw new Error(`Reise fehlt im Entwurf: ${key}`);
    const places = d.places.map(p => Object.fromEntries(Object.entries(p).filter(([k]) => !LIVE.includes(k))));
    const art = Object.fromEntries(d.places.map(p => [p.id, ctx.ART[p.id]()]));
    const travellers = Object.fromEntries([...new Set(d.legs.map(l => l.traveller))].map(t => [t, ctx.TRAVELLERS[t]]));
    const { total, strength, places: _p, ...map } = d;
    out[slug] = { key, ...map, places, art, travellers, draftTotal: total, draftAt: d.places.map(p => p.at) };
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = exportJourneys(loadDraft());
  if (process.argv.includes("--check")) {
    const stale = Object.entries(all).filter(([slug, j]) => readFileSync(`${OUT}${slug}.json`, "utf8") !== JSON.stringify(j));
    if (stale.length) { console.error("Veraltet:", stale.map(([s]) => s).join(", ")); process.exit(1); }
    console.log("Reisen aktuell");
  } else {
    mkdirSync(OUT, { recursive: true });
    for (const f of readdirSync(OUT)) if (f.endsWith(".json") && !(f.slice(0, -5) in all)) throw new Error(`Unbekannte Datei: ${f}`);
    for (const [slug, j] of Object.entries(all)) writeFileSync(`${OUT}${slug}.json`, JSON.stringify(j));
    console.log(Object.keys(all).length, "Reisen geschrieben");
  }
}
