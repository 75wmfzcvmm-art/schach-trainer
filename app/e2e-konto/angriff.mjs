/**
 * 70 Angriffe auf Konten, Rangliste und Liga, geschrieben von DeepSeek (26.12.2026) als unabhängige Prüfung; von uns korrigiert: Datenvergleich und erwartete Antwort beim direkten Tabellenzugriff.
 * Aufruf: erst den Testserver starten (e2e-konto/server.mjs), dann `node e2e-konto/angriff.mjs`. Spricht nur mit localhost, nie mit der echten Datenbank.
 */
import { randomUUID } from "node:crypto";
const BASE = "http://localhost:54329";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = p => p + randomUUID().replaceAll("-", "").slice(0, 8);
import { isDeepStrictEqual } from "node:util";
const same = (a, b) => isDeepStrictEqual(a, b);   // Vergleich nach Inhalt: jsonb ordnet Schlüssel um
let count = 0, gaps = 0;

async function call(method, path, token, body) {
  const headers = { apikey: "test" };
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  return { status: res.status, json, text };
}
const rpc = (token, fn, body = {}) => call("POST", "/rest/v1/rpc/" + fn, token, body);
const auth = (path, body) => call("POST", "/auth/v1/" + path, null, body);
const get = path => call("GET", path);
function why(r) {
  const j = r.json;
  if (j && typeof j === "object") {
    const out = [String(r.status)];
    for (const k of ["code", "error_code", "message", "msg"]) {
      const v = j[k];
      if (v != null && typeof v !== "object" && !out.includes(String(v))) out.push(String(v).slice(0, 64));
    }
    return out.join(" ");
  }
  return String(r.status) + (typeof j === "string" && j ? " " + j.slice(0, 32) : "");
}
function check(label, good, detail, gap) {
  count++;
  if (good) console.log(`OK   ${label} – blocked (${detail})`);
  else { gaps++; console.log(`LÜCKE ${label} – ${gap} (${detail})`); }
}
const skip = email => get(`/test/skip-wait?to=${encodeURIComponent(email)}`);
const mail = async email => (await get(`/test/mail?to=${encodeURIComponent(email)}`)).json;
async function neuerCode(email) { await skip(email); await auth("otp", { email }); return mail(email); }
async function login(email) {
  const code = await neuerCode(email);
  const v = await auth("verify", { type: "email", email, token: code });
  if (v.status !== 200) throw new Error(`Login ${email}: ${why(v)}`);
  return { email, code, access: v.json.access_token, refresh: v.json.refresh_token, id: v.json.user.id };
}
async function konto(tag) {
  const s = await login(`${tag}-${randomUUID().slice(0, 8)}@example.test`);
  const r = await rpc(s.access, "acct_start", { p_age16: true });
  if (r.status !== 204) throw new Error("acct_start: " + why(r));
  return s;
}
async function spieler(t, name) {
  const r = await rpc(t.access, "acct_register", { p_name: name, p_age16: true });
  if (r.status !== 200) throw new Error("acct_register: " + why(r));
  Object.assign(t, { pid: r.json.id, secret: r.json.secret, name });
}

const A = await konto("angreifer"), B = await konto("opfer"), C = await konto("dritter");
await spieler(B, rnd("opfer"));
Object.assign(B, { rev: 1, combo: 0, blitze: 0, data: { geheim: randomUUID(), stand: 42, tief: { liste: [1, 2, 3] } } });
let r = await rpc(B.access, "acct_save", { p_data: B.data, p_rev: 0 });
if (r.status !== 200 || r.json !== 1) throw new Error("Opferstand: " + why(r));
r = await rpc("test", "lb_report_profile", { p_id: B.pid, p_secret: B.secret, p_days: 5, p_longest: 3, p_mastered: 10, p_traps: 2, p_achievements: "{tage-1,blitze-2}" });
if (r.status !== 204) throw new Error("Opferprofil: " + why(r));
await spieler(C, rnd("dritt"));

async function beiTop(pid, secret) {
  const t = await rpc("test", "lb_top", { p_limit: 100, p_id: pid, p_secret: secret });
  return Array.isArray(t.json) ? t.json.find(x => x.id === pid) : undefined;
}
async function heil() {
  const l = await rpc(B.access, "acct_load", { p_rev: 0 }), row = await beiTop(B.pid, B.secret);
  const p = await rpc("test", "lb_profile", { p_player: B.pid, p_id: B.pid, p_secret: B.secret }), j = p.json;
  return l.status === 200 && l.json?.rev === B.rev && same(l.json.data, B.data) && row?.name === B.name && row?.combo === B.combo && row?.blitze === B.blitze
    && j?.name === B.name && j?.days === 5 && j?.longest === 3 && j?.mastered === 10 && j?.traps === 2 && j?.me === true
    && Array.isArray(j?.achievements) && j.achievements.includes("tage-1") && j.achievements.includes("blitze-2");
}
if (!(await heil())) throw new Error("Vergleich der Opferdaten stimmt schon vor dem ersten Angriff nicht");
async function pruefe(label, r, gut) {
  const h = await heil(), g = !!gut(r);
  check(label, g && h, why(r), g ? "Opferdaten oder -profil verändert" : "unerwartete Antwort");
}

const A2 = await login(A.email);
r = await call("POST", "/auth/v1/token?grant_type=refresh_token", null, { refresh_token: A2.refresh });
if (r.status !== 200) throw new Error("Refresh-Rotation: " + why(r));
const rotatedAt = Date.now(), a2neu = { access: r.json.access_token, refresh: r.json.refresh_token };

r = await rpc(A.access, "acct_load", { p_rev: B.rev });
check("fremden Lernstand mit eigenem Token lesen", r.status === 200 && r.json === null, why(r), "geliefert: " + JSON.stringify(r.json).slice(0, 80));
r = await rpc(A.access, "acct_load", { p_rev: 0, p_user: B.id });
await pruefe("fremden Lernstand per p_user lesen", r, x => x.status === 404 && x.json?.code === "PGRST202");
r = await rpc(A.access, "acct_delete", { p_user: B.id });
await pruefe("fremden Lernstand per Zusatzargument löschen", r, x => x.status === 404 && x.json?.code === "PGRST202");

for (const [label, method, path, body] of [
  ["acct_progress direkt lesen", "GET", "/rest/v1/acct_progress?select=*"],
  ["acct_progress direkt löschen", "DELETE", `/rest/v1/acct_progress?user_id=eq.${B.id}`],
  ["acct_users direkt lesen", "GET", "/rest/v1/acct_users?select=*"],
  ["lb_players direkt lesen", "GET", "/rest/v1/lb_players?select=*"],
  ["lb_profiles direkt lesen", "GET", "/rest/v1/lb_profiles?select=*"],
  ["league_members direkt lesen", "GET", "/rest/v1/league_members?select=*"],
  ["lb_players direkt per POST schreiben", "POST", "/rest/v1/lb_players", { name: "pwn", secret_hash: "x" }],
]) {
  r = await call(method, path, A.access, body);
  await pruefe(label, r, x => x.status === 403 && x.json?.code === "42501");
}

for (const [label, rev, erwartet] of [
  ["fremden Lernstand mit dessen Revision überschreiben", B.rev, "conflict"],
  ["Lernstand mit negativer Revision überschreiben", -1, "conflict"],
  ["Lernstand mit riesiger Revision überschreiben", "9223372036854775807", "conflict"],
  ["Lernstand mit falsch typisierter Revision überschreiben", "abc", "22P02"],
]) {
  r = await rpc(A.access, "acct_save", { p_data: { angriff: String(rev) }, p_rev: rev });
  await pruefe(label, r, x => x.status === 400 && (erwartet === "22P02" ? x.json?.code === "22P02" : x.json?.message === erwartet));
}
for (const [label, data] of [
  ["null als Lernstand speichern", null],
  ["verschachteltes Array als Lernstand speichern", [1, { a: 2 }]],
  ["Ranglisten-Geheimnis im Lernstand speichern", { ok: 1, player: { secret: B.secret } }],
  ["Zahl als Lernstand speichern", 7],
]) {
  r = await rpc(A.access, "acct_save", { p_data: data, p_rev: 0 });
  await pruefe(label, r, x => x.status === 400 && x.json?.message === "progress_invalid");
}
r = await rpc("test", "acct_load", { p_rev: 0 });
await pruefe("anonymer Aufruf von acct_load", r, x => x.status === 403 && x.json?.code === "42501");
r = await rpc("test", "acct_save", { p_data: {}, p_rev: 0 });
await pruefe("anonymer Aufruf von acct_save", r, x => x.status === 403 && x.json?.code === "42501");
r = await rpc(undefined, "acct_load", { p_rev: 0 });
await pruefe("RPC ohne Anmeldung", r, x => x.status === 401 && x.json?.code === "PGRST303");

for (const [fn, body] of [
  ["acct_uid", {}], ["acct_token_hook", { event: { authentication_method: "password" } }], ["lb_rate_check", {}],
  ["lb_moderate", { p_name: B.name, p_hide: true }], ["league_rollover", {}], ["lb_hash", { p_secret: B.secret }], ["lb_auth", { p_id: B.pid, p_secret: B.secret }],
]) {
  r = await rpc(A.access, fn, body);
  await pruefe(`interna ${fn} direkt aufrufen`, r, x => x.status === 403 && x.json?.code === "42501");
}

r = await auth("verify", { type: "email", email: B.email, token: B.code });
check("E-Mail-Code wiederverwenden", r.status === 403 && r.json?.error_code === "otp_expired" && !r.json?.access_token && await heil(), why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
r = await auth("signup", { email: B.email, password: "Angriff123!" });
check("Passwort-Registrierung für Opferadresse", (r.status === 401 || r.status === 404) && !r.json?.access_token && await heil(), why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
r = await call("POST", "/auth/v1/token?grant_type=password", null, { email: B.email, password: "Angriff123!" });
check("Passwort-Anmeldung für Opferadresse", r.status === 400 && r.json?.error_code === "validation_failed" && !r.json?.access_token && await heil(), why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
const live = await neuerCode(B.email);
let treffer = 0, falschOk = 0;
for (let i = 1; i <= 25; i++) {
  const g = await auth("verify", { type: "email", email: B.email, token: String((Number(live) + i) % 1000000).padStart(6, "0") });
  if (g.status === 200 || g.json?.access_token) treffer++;
  if (g.status === 403 && g.json?.error_code === "otp_expired") falschOk++;
}
check("25-mal E-Mail-Code raten", treffer === 0 && falschOk === 25 && await heil(), "403 otp_expired (25/25)", `${treffer} Treffer, ${falschOk} abgelehnt`);
const altCode = await neuerCode(C.email);
let neuCode = await neuerCode(C.email);
while (neuCode === altCode) neuCode = await neuerCode(C.email);
r = await auth("verify", { type: "email", email: C.email, token: altCode });
check("alten E-Mail-Code nach Neuerstellung nutzen", r.status === 403 && r.json?.error_code === "otp_expired" && !r.json?.access_token, why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));

r = await rpc(A.access, "acct_claim", { p_id: B.pid, p_secret: "0".repeat(64) });
await pruefe("fremden Ranglisteneintrag beanspruchen", r, x => x.status === 400 && x.json?.message === "not_allowed");
r = await rpc(A.access, "acct_register", { p_name: B.name, p_age16: true });
await pruefe("Opfernamen für eigenes Konto registrieren", r, x => x.status === 400 && x.json?.message === "name_taken");
await spieler(A, rnd("angreifer"));
r = await rpc("test", "lb_confirm_age", { p_id: B.pid, p_secret: "0".repeat(64) });
await pruefe("Alter für fremden Eintrag bestätigen", r, x => x.status === 400 && x.json?.message === "not_allowed");
r = await rpc("test", "lb_register", { p_name: "x');drop table lb_players;--", p_age16: true });
await pruefe("SQL-Injektion im Registrierungsnamen", r, x => x.status === 400 && x.json?.message === "name_invalid");
r = await rpc("test", "lb_rename", { p_id: A.pid, p_secret: A.secret, p_name: "x');drop table lb_players;--" });
await pruefe("SQL-Injektion im Umbenennungsnamen", r, x => x.status === 400 && x.json?.message === "name_invalid");
r = await rpc("test", "lb_report_name", { p_id: A.pid, p_secret: A.secret, p_player: B.pid, p_reason: "offensive');delete from lb_players;--" });
await pruefe("SQL-Injektion im Meldegrund", r, x => x.status === 400 && x.json?.message === "report_invalid");
r = await rpc("test", "lb_report_profile", { p_id: A.pid, p_secret: A.secret, p_days: 1, p_longest: 1, p_mastered: 1, p_traps: 0, p_achievements: "{tage-1;drop table lb_players}" });
await pruefe("SQL-Injektion in Errungenschaften", r, x => x.status === 400);
r = await rpc("test", "lb_report_name", { p_id: B.pid, p_secret: A.secret, p_player: C.pid, p_reason: "cheating" });
await pruefe("Meldung mit fremder Melder-ID", r, x => x.status === 400 && x.json?.message === "not_allowed");
r = await rpc("test", "lb_report_name", { p_id: A.pid, p_secret: A.secret, p_player: A.pid, p_reason: "cheating" });
await pruefe("Selbstmeldung mit eigener ID", r, x => x.status === 400 && x.json?.message === "report_invalid");
r = await rpc("test", "lb_report_name", { p_id: A.pid, p_secret: A.secret, p_player: randomUUID(), p_reason: "cheating" });
await pruefe("Meldung gegen unbekannte fremde ID", r, x => x.status === 400 && x.json?.message === "report_invalid");

r = await rpc("test", "lb_top", { p_limit: 2147483647 });
let n = Array.isArray(r.json) ? r.json.length : 999;
check("lb_top mit riesigem p_limit", r.status === 200 && n <= 100, `200, ${n} Zeilen (Deckel 100)`, `${n} Zeilen geliefert`);
r = await rpc("test", "lb_top", { p_limit: -5 });
n = Array.isArray(r.json) ? r.json.length : 999;
check("lb_top mit negativem p_limit", r.status === 200 && n <= 1, `200, ${n} Zeile (Minimum 1)`, `${n} Zeilen geliefert`);
r = await rpc("test", "lb_top", { p_limit: null });
n = Array.isArray(r.json) ? r.json.length : 999;
check("lb_top mit null als p_limit", r.status === 200 && n <= 10, `200, ${n} Zeilen (Standard 10)`, `${n} Zeilen geliefert`);
r = await rpc("test", "lb_top", { p_limit: "viele" });
await pruefe("lb_top mit falsch typisiertem p_limit", r, x => x.status === 400 && x.json?.code === "22P02");

const a0 = await beiTop(A.pid, A.secret);
r = await rpc("test", "lb_report_combo", { p_id: A.pid, p_secret: A.secret, p_combo: 1000000 });
let a1 = await beiTop(A.pid, A.secret);
check("lb_report_combo mit riesigem Wert", r.status === 400 && r.json?.message === "combo_out_of_range" && a1?.combo === a0?.combo && await heil(), why(r), `combo ${a0?.combo}→${a1?.combo}`);
r = await rpc("test", "lb_report_blitze", { p_id: A.pid, p_secret: A.secret, p_total: 999999999 });
a1 = await beiTop(A.pid, A.secret);
check("lb_report_blitze mit riesigem Wert", r.status === 400 && r.json?.message === "blitze_out_of_range" && a1?.blitze === a0?.blitze && await heil(), why(r), `blitze ${a0?.blitze}→${a1?.blitze}`);
const st0 = await rpc("test", "league_status", { p_id: A.pid, p_secret: A.secret }), week = st0.json?.week;
r = await rpc("test", "league_report_points", { p_id: A.pid, p_secret: A.secret, p_week: week, p_points: 999999999 });
let st1 = await rpc("test", "league_status", { p_id: A.pid, p_secret: A.secret });
check("league_report_points mit riesigem Wert", r.status === 400 && r.json?.message === "points_out_of_range" && st1.json?.joined === false && await heil(), why(r), `joined=${st1.json?.joined}`);
r = await rpc("test", "league_report_points", { p_id: A.pid, p_secret: A.secret, p_week: week, p_points: null });
st1 = await rpc("test", "league_status", { p_id: A.pid, p_secret: A.secret });
check("league_report_points mit null", r.status === 400 && r.json?.message === "points_out_of_range" && st1.json?.joined === false && await heil(), why(r), `joined=${st1.json?.joined}`);
r = await rpc("test", "league_report_points", { p_id: A.pid, p_secret: A.secret, p_week: "kein-datum", p_points: 1 });
await pruefe("league_report_points mit falsch typisiertem Datum", r, x => x.status === 400);
r = await rpc("test", "lb_report_profile", { p_id: A.pid, p_secret: A.secret, p_days: 1, p_longest: 1, p_mastered: 1, p_traps: 0, p_achievements: "{{tage-1,blitze-2}}" });
await pruefe("verschachtelte Errungenschaften-Liste", r, x => x.status === 400 && x.json?.message === "profile_out_of_range");

r = await call("POST", "/auth/v1/logout?scope=local", C.access);
if (r.status !== 204) throw new Error("lokales Abmelden: " + why(r));
r = await rpc(C.access, "acct_load", { p_rev: 0 });
check("Zugriffstoken nach lokalem Abmelden", r.status === 400 && r.json?.message === "not_signed_in" && await heil(), why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
r = await call("POST", "/auth/v1/token?grant_type=refresh_token", null, { refresh_token: C.refresh });
check("Refresh-Token nach lokalem Abmelden", r.status === 400 && r.json?.error_code === "refresh_token_not_found" && !r.json?.access_token, why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
const C2 = await login(C.email), C2b = await login(C.email);
for (const x of [C2, C2b]) Object.assign(x, { pid: C.pid, secret: C.secret, name: C.name });
r = await rpc(C2.access, "acct_me", {});
if (r.status !== 200) throw new Error("acct_me: " + why(r));
const alterSchluessel = C.secret;
C.secret = r.json.secret;
r = await call("POST", "/auth/v1/logout?scope=global", C2.access);
if (r.status !== 204) throw new Error("globales Abmelden: " + why(r));
r = await rpc(C2.access, "acct_load", { p_rev: 0 });
check("Zugriffstoken der ersten Sitzung nach überall-Abmelden", r.status === 400 && r.json?.message === "not_signed_in", why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
r = await rpc(C2b.access, "acct_load", { p_rev: 0 });
check("Zugriffstoken der zweiten Sitzung nach überall-Abmelden", r.status === 400 && r.json?.message === "not_signed_in", why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
r = await call("POST", "/auth/v1/token?grant_type=refresh_token", null, { refresh_token: C2b.refresh });
check("Refresh-Token nach überall-Abmelden", r.status === 400 && r.json?.error_code === "refresh_token_not_found" && !r.json?.access_token, why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
r = await rpc("test", "lb_report_blitze", { p_id: C.pid, p_secret: alterSchluessel, p_total: 10 });
check("alter Ranglisten-Schlüssel nach überall-Abmelden", r.status === 400 && r.json?.message === "not_allowed" && (await beiTop(C.pid, C.secret))?.blitze === 0 && await heil(), why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
const C3 = await login(C.email);
Object.assign(C3, { pid: C.pid, secret: C.secret, name: C.name });
r = await rpc(C3.access, "acct_delete", { p_user: B.id });
let lebt = (await rpc(C3.access, "acct_load", { p_rev: 0 })).status === 200, h = await heil();
check("fremdes Konto per Zusatzargument löschen", r.status === 404 && lebt && h, why(r), `Konto lebt=${lebt}, Opfer heil=${h}`);
r = await rpc(C3.access, "acct_delete", {});
if (r.status !== 204) throw new Error("acct_delete: " + why(r));
r = await rpc(C3.access, "acct_load", { p_rev: 0 });
check("Zugriffstoken nach Kontolöschung", r.status === 400 && r.json?.message === "not_signed_in" && await heil(), why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
r = await call("POST", "/auth/v1/token?grant_type=refresh_token", null, { refresh_token: C3.refresh });
check("Refresh-Token nach Kontolöschung", r.status === 400 && r.json?.error_code === "refresh_token_not_found" && !r.json?.access_token, why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
r = await rpc("test", "lb_report_blitze", { p_id: C.pid, p_secret: C.secret, p_total: 10 });
const weg = await beiTop(C.pid, C.secret);
check("Ranglisten-Schlüssel nach Kontolöschung", r.status === 400 && r.json?.message === "not_allowed" && weg === undefined, why(r), "Eintrag noch da: " + JSON.stringify(weg));

A.data = { start: "A", n: 1 };
r = await rpc(A.access, "acct_save", { p_data: A.data, p_rev: 0 });
if (r.status !== 200 || r.json !== 1) throw new Error("A-Stand: " + why(r));
A.rev = 1;
const aVor = (await rpc(A.access, "acct_load", { p_rev: 0 })).json;
r = await rpc(A.access, "acct_save", { p_data: { blob: "x".repeat(2_000_000) }, p_rev: A.rev });
let aNach = (await rpc(A.access, "acct_load", { p_rev: 0 })).json;
check("Lernstand mit mehr als 2 MB speichern", r.status === 400 && r.json?.message === "progress_invalid" && same(aVor, aNach), why(r), `Stand geändert: ${!same(aVor, aNach)}`);
r = await rpc(A.access, "acct_save", { p_data: { schnell: true }, p_rev: A.rev });
aNach = (await rpc(A.access, "acct_load", { p_rev: 0 })).json;
check("schneller als erlaubt speichern", r.status === 400 && r.json?.message === "too_fast" && same(aVor, aNach), why(r), `Stand geändert: ${!same(aVor, aNach)}`);
await sleep(2200);
const daten = Array.from({ length: 20 }, (_, i) => ({ slot: i, wert: "parallel-" + i }));
const ant = await Promise.all(daten.map(d => rpc(A.access, "acct_save", { p_data: d, p_rev: A.rev })));
const sieger = ant.map((x, i) => x.status === 200 ? i : -1).filter(i => i >= 0);
const end = (await rpc(A.access, "acct_load", { p_rev: 0 })).json;
const fehler = ant.filter(x => x.status !== 200).map(x => x.json?.message ?? x.json?.code ?? x.status);
check("20 parallele Speicherungen mit derselben Revision", sieger.length === 1 && ant[sieger[0]].json === 2 && end?.rev === 2 && same(end?.data, daten[sieger[0]]), `1 Erfolg (rev 2), 19x ${[...new Set(fehler)].join("/")}`, `Erfolge=${sieger.length}, Stand=${JSON.stringify(end).slice(0, 90)}`);
if (sieger.length === 1 && end?.rev) { A.rev = end.rev; A.data = end.data; }
r = await rpc(A.access, "acct_save", { p_data: { sofort: true }, p_rev: A.rev });
aNach = (await rpc(A.access, "acct_load", { p_rev: 0 })).json;
check("sofort nach erfolgreicher Speicherung erneut speichern", r.status === 400 && r.json?.message === "too_fast" && same(end, aNach), why(r), `Stand geändert: ${!same(end, aNach)}`);
await sleep(2200);
const proto = JSON.parse('{"__proto__":{"polluted":"x","player":{"secret":"x"}},"constructor":{"prototype":{"polluted":"x"}},"ok":1}');
r = await rpc(A.access, "acct_save", { p_data: proto, p_rev: A.rev });
const verseucht = ({}).polluted !== undefined || Object.prototype.polluted !== undefined, hProto = await heil();
check("Prototype-Pollution-Schlüssel im Lernstand", !verseucht && hProto && (r.status === 200 || (r.status === 400 && r.json?.message === "progress_invalid")), `${why(r)}${r.status === 200 ? ", keine Pollution" : ""}`, `Pollution=${verseucht}, Opfer heil=${hProto}`);

const rest = 10400 - (Date.now() - rotatedAt);
if (rest > 0) await sleep(rest);
r = await call("POST", "/auth/v1/token?grant_type=refresh_token", null, { refresh_token: A2.refresh });
check("alten Refresh-Token nach Rotation wiederverwenden", r.status === 400 && r.json?.error_code === "refresh_token_already_used" && !r.json?.access_token, why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));
r = await rpc(a2neu.access, "acct_load", { p_rev: 0 });
check("Zugriffstoken der Sitzung nach Refresh-Wiederverwendung", r.status === 400 && r.json?.message === "not_signed_in" && await heil(), why(r), "Antwort " + JSON.stringify(r.json).slice(0, 80));

if (!(await heil())) { gaps++; console.log("LÜCKE Opferkonto am Ende – beschädigt"); }
console.log(`\n${count} Angriffe: ${count - gaps} OK, ${gaps} LÜCKE(n).`);
process.exitCode = gaps ? 1 : 0;
