// Bildschirmfotos für den App Store aus dem iPhone-Build, mit erfundenen Namen und erfundenem Lernstand.
// 1. VITE_SUPABASE_URL=https://beispiel.supabase.co VITE_SUPABASE_ANON_KEY=beispiel npx vite build --mode ios --outDir <Ordner>
// 2. node scripts/store-bilder.mjs <Ordner> <Ziel>          (schreibt <Ziel>/6.3-zoll und <Ziel>/6.9-zoll)
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { webkit } from "@playwright/test";

const [dist, ziel] = process.argv.slice(2);
if (!dist || !ziel) { console.error("Aufruf: node scripts/store-bilder.mjs <Build-Ordner> <Ziel>"); process.exit(1); }
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".wasm": "application/wasm", ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".txt": "text/plain" };
const server = createServer((req, res) => {
  const file = join(dist, normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^\/$/, "/index.html"));
  if (!existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

// Erfundene Spieler (Apple 2.3.9: keine echten Personen)
const LISTE = [["Rochade_Rita", 18420, 87, 41], ["Turmfalke", 15980, 74, 33], ["Lena-K", 12750, 66, 28], ["Du", 9640, 52, 12], ["Bauernschreck", 8910, 49, 19], ["Springer-7", 7300, 38, 9], ["Mattmatiker", 6120, 31, 14], ["Oma_Inge", 4480, 27, 22]];
const antwort = {
  lb_top: () => LISTE.map(([name, blitze, combo, streak], i) => ({ id: `s-${i}`, rank: i + 1, name, blitze, combo, streak, me: name === "Du" })),
  league_status: () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); return { tier: 2, week: "", week_end: d.toISOString(), joined: true, last_tier: 1, last_result: 1 }; },
  league_standings: () => LISTE.map(([name], i) => ({ id: `s-${i}`, rank: i + 1, name, points: [1240, 1105, 980, 910, 730, 540, 410, 260][i], me: name === "Du", zone: i < 5 ? "up" : null })),
};

async function vorbereiten(page) {
  await page.route("https://beispiel.supabase.co/**", r => {
    const f = antwort[r.request().url().split("/rpc/")[1]];
    return r.fulfill({ json: f ? f() : null, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" } });
  });
  await page.goto(base);
  await page.getByRole("button", { name: "Überspringen" }).click();   // Aufgabe am Anfang
  await page.getByRole("button", { name: "Später" }).click({ timeout: 2000 }).catch(() => undefined);   // Home-Bildschirm (nur Web)
  await page.getByRole("button", { name: "Ich kenne schon ein paar" }).click();
  for (const name of [/Italienische Partie.*Weiß/, /Skandinavische Verteidigung/]) await page.getByRole("button", { name }).first().click();
  await page.getByRole("button", { name: /Weiter mit 2 Eröffnungen/ }).click({ timeout: 30000 });
  await page.getByRole("button", { name: "10 Minuten, normal" }).click();
  await page.getByRole("button", { name: "Training beenden" }).click();
  await page.getByRole("button", { name: "Anleitung überspringen" }).click();
  await page.waitForTimeout(600);
  // Erfundener Lernstand: 12 Tage dabei, gut ein Drittel der Italienischen Partie gemeistert
  await page.evaluate(async () => {
    const { cards } = await (await fetch("packs/italian-game-white.json")).json();
    const DAY = 864e5, now = Date.now(), key = t => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const db = await new Promise((ok, no) => { const r = indexedDB.open("muster-trainer"); r.onsuccess = () => ok(r.result); r.onerror = no; });
    const tx = db.transaction(["states", "meta"], "readwrite"), meta = tx.objectStore("meta");
    cards.slice(0, Math.round(cards.length * 0.62)).forEach((c, i, a) => {
      const mastered = i < a.length * 0.62, s = mastered ? 40 : i % 2 ? 9 : 3, last = now - (1 + i % 5) * DAY;
      tx.objectStore("states").put({ due: new Date(i % 9 === 0 ? now - 36e5 : last + s * DAY), stability: s, difficulty: 5, elapsed_days: 2, scheduled_days: s, learning_steps: 0, reps: 5, lapses: i % 4 ? 0 : 1, state: 2, last_review: new Date(last), lastResult: "correct", introduced: new Date(now - 12 * DAY) }, c.id);
    });
    const days = Array.from({ length: 12 }, (_, i) => key(now - (12 - i) * DAY));
    meta.put(["openings", "analyse", "ranking", "progress", "album", "shop", "journey"], "guidePages");
    meta.put(["zentrum", "entwicklung", "koenig", "tempo", "dame"], "lessonsDone"); meta.put(new Date(now).toISOString(), "lastBackup");
    const heute = key(now);
    meta.put({ days: [...days, heute], freezes: 1, today: { day: heute, solved: 12 } }, "progress");
    meta.put({ guthaben: 3140, gesamt: 9640, geschenk: true, tage: Object.fromEntries(days.map(d => [d, { g: 300, b: 320, k: 18 }])), stand: { ziel: 2, rest: 0, heute: 2 } }, "blitze");
    meta.put({ owned: ["pawn-knappe", "pawn-pirat", "pawn-astronaut", "knight-einhorn", "rook-burgturm", "bishop-krake", "queen-rose"], worn: { d2: "pawn-knappe", e2: "pawn-pirat", f2: "pawn-astronaut", b1: "knight-einhorn", a1: "rook-burgturm", c1: "bishop-krake", d1: "queen-rose" } }, "skins");
    meta.put({ id: "s-3", secret: "erfunden", name: "Du" }, "player");
    meta.put(true, "lbAge16"); meta.put("s-3", "lbProfilHinweis"); meta.put(52, "lbBestCombo");
    await new Promise(ok => { tx.oncomplete = ok; }); db.close();
  });
  // Feiern für die neuen Errungenschaften einmal wegtippen
  await page.goto(`${base}?feier#/home`); await page.waitForTimeout(1800);
  for (let i = 0; i < 20; i++) if (!(await page.getByRole("button", { name: /^(Weiter \(\d+ mehr\)|Super|Weiter)$/ }).first().click({ timeout: 700 }).then(() => true, () => false))) break;
}

/** Satz über dem Bild: höchstens zwei kurze Zeilen, sagt den Nutzen und nicht den Namen der Seite. */
const SAETZE = {
  "3-training": "Finde den Zug, der sitzt.",
  "2-reise": "Jede Eröffnung ist eine Reise.",
  "1-heute": "Jeden Tag ein Stück weiter.",
  "4-eroeffnungen": "16 Eröffnungen für Weiß und Schwarz.",
  "5-rangliste": "Miss dich mit anderen.",
  "6-skins": "Deine Figuren, dein Stil.",
};
const schrift = `data:font/woff2;base64,${readFileSync(new URL("../node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2", import.meta.url)).toString("base64")}`;
/** Bildschirmfoto unter den Satz setzen, gleiche Größe wie der Bildschirm (Store-Vorgabe). */
async function mitSatz(ctx, bild, satz, pfad) {
  const p = await ctx.newPage();
  await p.setContent(`<meta name="viewport" content="width=device-width"><style>@font-face{font-family:N;src:url(${schrift});font-weight:200 1000}
    body{margin:0;height:100vh;overflow:hidden;background:#14233f;color:#fff;font:900 34px/1.15 N;text-align:center}
    h1{font:inherit;margin:0;height:138px;padding:34px 28px 0;box-sizing:border-box;display:grid;place-items:center;text-wrap:balance}
    img{display:block;width:86%;margin:22px auto 0;border:6px solid #28406a;border-radius:44px}</style>
    <h1>${satz}</h1><img src="data:image/jpeg;base64,${bild.toString("base64")}">`);
  await p.evaluate(() => Promise.all([document.fonts.load("900 34px N"), document.querySelector("img").decode()]));
  await p.waitForTimeout(600);   // WebKit zeichnet große Bilder erst kurz nach dem Laden
  await p.screenshot({ path: pfad, type: "jpeg", quality: 92 });
  await p.close();
}

const zu = async page => { for (const n of ["Super", "Schließen", "Später", "Nein danke"]) await page.getByRole("button", { name: n, exact: true }).first().click({ timeout: 500 }).catch(() => undefined); };
const schema = process.env.SCHEMA ?? "light";   // ROH=1 legt zusätzlich Bilder ohne Satz ab, SCHEMA=dark dunkle (für die Website)
const browser = await webkit.launch();
await Promise.all([["6.3-zoll", 402, 874], ["6.9-zoll", 440, 956]].map(async ([ordner, width, height]) => {
  const dir = join(ziel, ordner); mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "de-DE", colorScheme: schema });
  const page = await ctx.newPage();
  page.on("pageerror", e => console.log(ordner, "Fehler:", e.message));
  await vorbereiten(page);
  const seite = async (hash, name, vorher) => {
    await page.goto(`${base}?${name}${hash}`); await page.waitForTimeout(1800); await zu(page); await vorher?.(); await page.waitForTimeout(500);
    const bild = await page.screenshot({ type: "jpeg", quality: 95 });   // JPEG hat keine Transparenz, die der Store ablehnt
    if (SAETZE[name]) await mitSatz(ctx, bild, SAETZE[name], join(dir, `${name}.jpg`));
    else writeFileSync(join(dir, `${name}.jpg`), bild);
    if (process.env.ROH) { mkdirSync(join(ziel, "roh"), { recursive: true }); writeFileSync(join(ziel, "roh", `${ordner}-${schema}-${name}.jpg`), bild); }
    if (process.env.TEXTE) console.log(`## ${name}\n${(await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 1600)}`);
  };
  await seite("#/home", "1-heute");
  await seite("#/journey/italian-game-white", "2-reise");
  await seite("#/home", "3-training", async () => { await page.getByRole("button", { name: /Training starten|Weiter trainieren/ }).first().click(); await page.getByRole("button", { name: /Überspringen|Kenn ich schon/ }).click({ timeout: 6000 }).catch(() => undefined); await page.waitForTimeout(1500); });
  await seite("#/openings", "4-eroeffnungen");
  await seite("#/ranking", "5-rangliste");
  await seite("#/shop", "6-skins");
  if (process.env.TEXTE) for (const v of ["settings", "progress", "analyse", "basics", "album"]) await seite(`#/${v}`, `x-${v}`);
  await ctx.close();
}));
await browser.close();
server.close();
console.log("Fertig:", ziel);
