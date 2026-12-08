// Prüft supabase/leaderboard.sql mit PGlite (Postgres als WebAssembly) – ohne Supabase-Konto.
// Aufruf: node scripts/test_leaderboard_sql.mjs <Pfad zu node_modules mit @electric-sql/pglite>
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const require = createRequire(process.argv[2] + "/");
const { PGlite } = require("@electric-sql/pglite");
const db = new PGlite();
await db.exec("create role anon nologin; create role authenticated nologin;");
await db.exec(readFileSync(new URL("../supabase/leaderboard.sql", import.meta.url), "utf8"));

const asAnon = async (sql, params = []) => {
  await db.exec("set role anon");
  try { return (await db.query(sql, params)).rows; } finally { await db.exec("reset role"); }
};
const fails = async (sql, params, msg) => {
  await assert.rejects(asAnon(sql, params), e => String(e.message).includes(msg), `${sql} sollte „${msg}“ melden`);
};
const reg = async name => (await asAnon("select public.lb_register($1) as r", [name]))[0].r;

const a = await reg("Tobias");
assert.ok(a.id && a.secret.length >= 32, "Anmeldung liefert Kennung und Geheimnis");
await fails("select public.lb_register($1)", ["tobias"], "name_taken");
await fails("select public.lb_register($1)", ["ab"], "name_invalid");
await fails("select public.lb_register($1)", ["hitler99"], "name_invalid");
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
let top = await asAnon("select * from public.lb_top(10, $1)", [b.id]);
assert.deepEqual(top.map(r => [r.rank, r.name, r.combo, r.streak, r.me]), [[1, "Mama_K", 12, 1, true], [2, "Tobias", 7, 3, false]]);
await fails("select * from public.lb_players", [], "permission denied");
await fails("select * from public.lb_days", [], "permission denied");
await fails("select public.lb_streak($1)", [a.id], "permission denied");
await asAnon("select public.lb_rename($1, $2, $3)", [b.id, b.secret, "Mama"]);
await fails("select public.lb_rename($1, $2, $3)", [b.id, b.secret, "TOBIAS"], "name_taken");
await asAnon("select public.lb_remove($1, $2)", [a.id, a.secret]);
top = await asAnon("select * from public.lb_top(10, null)");
assert.deepEqual(top.map(r => r.name), ["Mama"]);
console.log("SQL-Test: alles bestanden");
