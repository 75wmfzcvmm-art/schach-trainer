// Baut die iPhone-App bis zum Xcode-Projekt: Web-Teil (dist-ios), Stimme als AAC, Kopie nach ios/.
// Aufruf in app/:  /usr/local/bin/node scripts/ios-build.mjs            (für den App Store, braucht .env.ios.local)
//                  /usr/local/bin/node scripts/ios-build.mjs --ohne-rangliste   (nur zum Ausprobieren)
import { execFile, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { loadEnv } from "vite";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(APP, "dist-ios");
const CACHE = join(APP, "../.cache/ios-voice");
const run = promisify(execFile);
const stop = text => { console.error(`\nAbbruch: ${text}`); process.exit(1); };
const node = (...args) => execFileSync(process.execPath, args, { cwd: APP, stdio: "inherit" });

if (Number(process.versions.node.split(".")[0]) < 24) stop("Capacitor braucht Node 24 oder neuer. Starte mit /usr/local/bin/node.");

// Ohne diese Werte hätte die App still keine Rangliste.
const env = loadEnv("ios", APP, "VITE_");
if (!process.argv.includes("--ohne-rangliste") && !(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY)) {
  stop("In app/.env.ios.local fehlen VITE_SUPABASE_URL und VITE_SUPABASE_ANON_KEY. Siehe docs/app-store-hochladen.md.");
}
// Apple-Richtlinie 4.8: Wer Google anbietet, muss auch „Mit Apple anmelden“ anbieten.
const accounts = (env.VITE_ACCOUNTS ?? "").split(",").map(s => s.trim()).filter(Boolean);
if (accounts.some(a => !["email", "google", "apple"].includes(a))) stop("VITE_ACCOUNTS darf nur email, google und apple enthalten.");
if (accounts.includes("google") && !accounts.includes("apple")) stop("Google geht auf dem iPhone nur zusammen mit Apple: VITE_ACCOUNTS=email,google,apple");
console.log(`Anmeldungen: ${accounts.join(", ") || "keine"}`);

const { version } = JSON.parse(readFileSync(join(APP, "package.json"), "utf8"));
const xcode = [...readFileSync(join(APP, "ios/App/App.xcodeproj/project.pbxproj"), "utf8").matchAll(/MARKETING_VERSION = ([^;]+);/g)].map(m => m[1]);
if (xcode.some(v => v !== version)) stop(`package.json hat Version ${version}, das Xcode-Projekt ${xcode.join(" und ")}. Beide müssen gleich sein.`);

node("node_modules/typescript/bin/tsc", "--noEmit", "-p", ".");
node("node_modules/vite/bin/vite.js", "build", "--mode", "ios");
rmSync(join(OUT, "sw-cleanup.js"), { force: true });   // gehört zum Service Worker der Web-App

// Stimme: AAC mit 48 kbit/s statt MP3, damit die App deutlich unter 200 MB bleibt (darüber fragt das iPhone unterwegs nach).
const mp3s = readdirSync(join(OUT, "voice"), { recursive: true }).filter(f => f.endsWith(".mp3")).map(f => join(OUT, "voice", f));
mkdirSync(CACHE, { recursive: true });
let next = 0, fresh = 0;
await Promise.all(Array.from({ length: availableParallelism() }, async () => {
  while (next < mp3s.length) {
    const src = mp3s[next++];
    const cached = join(CACHE, `${createHash("sha256").update(readFileSync(src)).digest("hex").slice(0, 32)}-48.m4a`);
    if (!existsSync(cached)) { await run("afconvert", ["-f", "m4af", "-d", "aac", "-b", "48000", src, cached]); fresh++; }
    copyFileSync(cached, src.replace(/\.mp3$/, ".m4a"));
    rmSync(src);
  }
}));
console.log(`Stimme: ${mp3s.length} Aufnahmen, davon ${fresh} neu umgewandelt`);

node("node_modules/@capacitor/cli/bin/capacitor", "sync", "ios");
console.log(`\nFertig: Version ${version}. Weiter in Xcode mit ${relative(process.cwd(), join(APP, "ios/App/App.xcodeproj"))}`);
