// Prüft supabase/leaderboard.sql + sicherheit.sql mit PGlite (Postgres als WebAssembly) – ohne Supabase-Konto.
// Aufruf: node scripts/test_leaderboard_sql.mjs <Pfad zu node_modules mit @electric-sql/pglite>
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const require = createRequire(process.argv[2] + "/");
const { PGlite } = require("@electric-sql/pglite");
const { pgcrypto } = require("@electric-sql/pglite/contrib/pgcrypto");
const db = new PGlite({ extensions: { pgcrypto } });
// Supabase nachbilden: Rollen, extensions- und auth-Schema
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema extensions; create extension pgcrypto schema extensions;
  create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
  set search_path = public, extensions;
`);
const load = f => db.exec(readFileSync(new URL(`../supabase/${f}`, import.meta.url), "utf8"));
await load("leaderboard.sql");
await load("sicherheit.sql");
await load("sicherheit.sql"); // mehrfach ausführen darf nicht schaden
// Adresse des Aufrufers, wie Cloudflare sie mitschickt
const fromIp = ip => db.query("select set_config('request.headers', $1, false)", [JSON.stringify({ "cf-connecting-ip": ip })]);
await fromIp("1.1.1.1");

const asAnon = async (sql, params = []) => {
  await db.exec("set role anon");
  try { return (await db.query(sql, params)).rows; } finally { await db.exec("reset role"); }
};
const fails = async (sql, params, msg) => {
  await assert.rejects(asAnon(sql, params), e => String(e.message).includes(msg), `${sql} sollte „${msg}“ melden`);
};
const reg = async name => (await asAnon("select public.lb_register($1, true) as r", [name]))[0].r;

const a = await reg("Tobias");
assert.ok(a.id && a.secret.length >= 32, "Anmeldung liefert Kennung und Geheimnis");
await fails("select public.lb_register($1)", ["Kind"], "age_required");
await fails("select public.lb_register($1, false)", ["Kind"], "age_required");
await fails("select public.lb_register($1, true)", ["tobias"], "name_taken");
await fails("select public.lb_register($1, true)", ["ab"], "name_invalid");
await fails("select public.lb_register($1, true)", ["hitler99"], "name_invalid");
await fails("select public.lb_check_in($1, $2, current_date)", [a.id, "falsch"], "not_allowed");
await fails("select public.lb_check_in($1, $2, current_date - 5)", [a.id, a.secret], "day_out_of_range");
assert.equal((await asAnon("select public.lb_check_in($1, $2, current_date) as s", [a.id, a.secret]))[0].s, 1);
assert.equal((await asAnon("select public.lb_check_in($1, $2, current_date) as s", [a.id, a.secret]))[0].s, 1, "doppelt zählt nicht");
await db.query("insert into public.lb_days values ($1, current_date - 1), ($1, current_date - 2)", [a.id]);
const b = await reg("Mama_K");
await db.query("insert into public.lb_days values ($1, current_date), ($1, current_date - 2), ($1, current_date - 3)", [b.id]);
// Rangliste nach Rekord „Karten in Folge“; nur steigend, unmögliche Werte abgelehnt
assert.equal((await asAnon("select public.lb_report_combo($1, $2, 12) as c", [b.id, b.secret]))[0].c, 12);
assert.equal((await asAnon("select public.lb_report_combo($1, $2, 5) as c", [b.id, b.secret]))[0].c, 12, "Rekord sinkt nicht");
assert.equal((await asAnon("select public.lb_report_combo($1, $2, 7) as c", [a.id, a.secret]))[0].c, 7);
await fails("select public.lb_report_combo($1, $2, 5000)", [a.id, a.secret], "combo_out_of_range");
await fails("select public.lb_report_combo($1, $2, 3)", [a.id, "falsch"], "not_allowed");
let top = await asAnon("select * from public.lb_top(10, $1, $2)", [b.id, b.secret]);
assert.deepEqual(top.map(r => [r.rank, r.name, r.combo, r.streak, r.me]), [[1, "Mama_K", 12, 1, true], [2, "Tobias", 7, 3, false]]);
await fails("select * from public.lb_players", [], "permission denied");
await fails("select * from public.lb_days", [], "permission denied");
await fails("select public.lb_streak($1)", [a.id], "permission denied");
await asAnon("select public.lb_rename($1, $2, $3)", [b.id, b.secret, "Mama"]);
await fails("select public.lb_rename($1, $2, $3)", [b.id, b.secret, "TOBIAS"], "name_taken");
await asAnon("select public.lb_remove($1, $2)", [a.id, a.secret]);
top = await asAnon("select * from public.lb_top(10, null)");
assert.deepEqual(top.map(r => r.name), ["Mama"]);

// Eintrag von vor der Altersgrenze: nur mit eigener Geheimkennung sichtbar, bis das Alter bestätigt ist
const old = (await db.query("insert into public.lb_players (secret_hash, name) values (lb_hash('geheim'), 'Alt') returning id")).rows[0].id;
const names = async (...args) => (await asAnon("select name from public.lb_top(10, $1, $2)", args)).map(r => r.name).sort();
assert.deepEqual(await names(null, null), ["Mama"]);
assert.deepEqual(await names(old, null), ["Mama"], "Kennung allein reicht nicht");
assert.deepEqual(await names(old, "falsch"), ["Mama"]);
assert.deepEqual(await names(old, "geheim"), ["Alt", "Mama"]);
await fails("select public.lb_confirm_age($1, $2)", [old, "falsch"], "not_allowed");
await asAnon("select public.lb_confirm_age($1, $2)", [old, "geheim"]);
assert.deepEqual(await names(null, null), ["Alt", "Mama"]);

// Begrenzung: 5 neue Namen pro Stunde und Anschluss
await fromIp("2.2.2.2");
for (let i = 0; i < 5; i++) await reg(`Flut${i}`);
await fails("select public.lb_register($1, true)", ["Flut5"], "too_many");
await fromIp("3.3.3.3");
const c = await reg("Andere");
await fails("select * from public.lb_secret", [], "permission denied");
await fails("select * from public.lb_signups", [], "permission denied");
await fails("select public.lb_rate_check()", [], "permission denied");

// Zweite Liste: insgesamt gesammelte Blitze; nur steigend, Fantasiewerte abgelehnt
const blitze = async (p, n) => (await asAnon("select public.lb_report_blitze($1, $2, $3) as t", [p.id, p.secret, n]))[0].t;
assert.equal(await blitze(b, 500), 500);
assert.equal(await blitze(b, 200), 500, "Summe sinkt nicht");
assert.equal(await blitze(c, 900), 900);
await fails("select public.lb_report_blitze($1, $2, -1)", [b.id, b.secret], "blitze_out_of_range");
await fails("select public.lb_report_blitze($1, $2, 1000000000)", [b.id, b.secret], "blitze_out_of_range");
await fails("select public.lb_report_blitze($1, $2, null)", [b.id, b.secret], "blitze_out_of_range");
await fails("select public.lb_report_blitze($1, $2, 50)", [b.id, "falsch"], "not_allowed");
const order = async (...args) => (await asAnon(`select name, blitze from public.lb_top(${args.map((_, i) => `$${i + 1}`).join(", ")})`, args)).map(r => [r.name, r.blitze]);
assert.deepEqual((await order(2, null, null, "blitze")), [["Andere", 900], ["Mama", 500]]);
assert.deepEqual((await order(1, null, null, "combo"))[0], ["Mama", 500], "nach Karten in Folge wie bisher");
assert.deepEqual((await order(1, null, null))[0], ["Mama", 500], "ohne Sortierung wie bisher");
assert.deepEqual((await order(1, null, null, "quatsch"))[0], ["Mama", 500], "unbekannte Sortierung = Karten in Folge");
// Alte App: lb_top mit drei benannten Werten muss eindeutig bleiben (nur eine Fassung)
assert.equal((await db.query("select count(*)::int as n from pg_proc where proname = 'lb_top'")).rows[0].n, 1);
assert.equal((await asAnon("select count(*)::int as n from public.lb_top(p_limit => 10, p_id => null, p_secret => null)"))[0].n, 8);
// Unsichtbare Spieler bleiben auch in der Blitze-Liste verborgen
await db.query("update public.lb_players set hidden = true where id = $1", [c.id]);
assert.deepEqual((await order(1, null, null, "blitze")), [["Mama", 500]]);
assert.deepEqual((await order(2, c.id, c.secret, "blitze")), [["Andere", 900], ["Mama", 500]], "eigene Zeile mit Geheimkennung");
console.log("SQL-Test: alles bestanden");
