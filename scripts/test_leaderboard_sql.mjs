// Prüft supabase/leaderboard.sql + sicherheit.sql + liga.sql + profil.sql + melden.sql mit PGlite (Postgres als WebAssembly) – ohne Supabase-Konto.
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
await load("liga.sql");
await load("liga.sql");
await load("profil.sql");
await load("profil.sql");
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

// Wochenliga: Beitritt mit den ersten Punkten der Woche, Summe steigt nur, nur die laufende Woche
const W = (await db.query("select public.league_week()::text as w")).rows[0].w;
const shift = days => new Date(Date.parse(W + "T00:00:00Z") + days * 864e5).toISOString().slice(0, 10);
const pts = async (p, n, week = W) => (await asAnon("select public.league_report_points($1, $2, $3, $4) as v", [p.id, p.secret, week, n]))[0].v;
assert.equal(await pts(b, 0), null, "ohne Punkte nicht dabei");
assert.equal(await pts(b, 120), 120);
assert.equal(await pts(b, 80), 120, "Wochensumme sinkt nicht");
await fails("select public.league_report_points($1, $2, $3, 50)", [b.id, b.secret, shift(-7)], "week_over");
await fails("select public.league_report_points($1, $2, $3, -1)", [b.id, b.secret, W], "points_out_of_range");
await fails("select public.league_report_points($1, $2, $3, 1000000000)", [b.id, b.secret, W], "points_out_of_range");
await fails("select public.league_report_points($1, $2, $3, 50)", [b.id, "falsch", W], "not_allowed");
assert.equal(await pts(c, 300), null, "ausgeblendete Spieler kommen in keine Gruppe");
const jung = (await db.query("insert into public.lb_players (secret_hash, name) values (lb_hash('j'), 'Jung') returning id")).rows[0].id;
await fails("select public.league_report_points($1, 'j', $2, 10)", [jung, W], "age_required");
const stand = async p => asAnon("select * from public.league_standings($1, $2)", [p.id, p.secret]);
assert.deepEqual((await stand(b)).map(r => [r.rank, r.name, r.points, r.me, r.zone]), [[1, "Mama", 120, true, null]]);
await fails("select * from public.league_standings($1, 'falsch')", [b.id], "not_allowed");
await fails("select * from public.league_members", [], "permission denied");
await fails("select * from public.league_ranked", [], "permission denied");
await fails("select * from public.league_weeks", [], "permission denied");
await fails("select public.league_rollover()", [], "permission denied");

// Wochenwechsel: vergangene Woche nachbilden (Gruppen in Holz, Bronze und Diamant)
const mk = async (name, tier = 0) => {
  const id = (await db.query("insert into public.lb_players (secret_hash, name, age_confirmed_at, league_tier) values (lb_hash($1), $1, now(), $2) returning id", [name, tier])).rows[0].id;
  return { id, secret: name, name };
};
const past = async (p, tier, points, grp = 1) => db.query(
  "insert into public.league_members (week, player_id, tier, grp, points, joined_at) values ($1, $2, $3, $4, $5, now() - interval '8 days')",
  [shift(-7), p.id, tier, grp, points]);
const bronze = [];
for (let i = 0; i < 8; i++) { const p = await mk(`Bronze${i}`, 1); bronze.push(p); await past(p, 1, 80 - i * 10); }
const versteckt = await mk("BronzeX", 1); await past(versteckt, 1, 100);   // ausgeblendet: zählt nicht mit
await db.query("update public.lb_players set hidden = true where id = $1", [versteckt.id]);
const diamant = [];
for (let i = 0; i < 4; i++) { const p = await mk(`Diamant${i}`, 4); diamant.push(p); await past(p, 4, 40 - i * 10); }
const holz = [];
for (let i = 0; i < 4; i++) { const p = await mk(`Holz${i}`, 0); holz.push(p); await past(p, 0, 40 - i * 10); }
const status = async p => (await asAnon("select public.league_status($1, $2) as s", [p.id, p.secret]))[0].s;
const s0 = await status(bronze[0]);                       // löst den Wechsel aus
assert.equal(s0.tier, 2); assert.equal(s0.last_result, 1); assert.equal(s0.last_tier, 1); assert.equal(s0.joined, false);
assert.equal(s0.week, W);
const tiers = async list => (await db.query("select league_tier from public.lb_players where id = any($1) order by name", [list.map(p => p.id)])).rows.map(r => r.league_tier);
assert.deepEqual(await tiers(bronze), [2, 2, 1, 1, 1, 1, 0, 0], "8 Spieler: je 2 auf und ab");
assert.deepEqual(await tiers(diamant), [4, 4, 4, 3], "Diamant: kein Aufstieg");
assert.deepEqual(await tiers(holz), [1, 0, 0, 0], "Holz: kein Abstieg");
assert.deepEqual(await tiers([versteckt]), [1], "Ausgeblendete bleiben in ihrer Stufe");
await status(bronze[7]); await status(holz[0]);           // zweiter Aufruf ändert nichts
assert.deepEqual(await tiers(bronze), [2, 2, 1, 1, 1, 1, 0, 0]);
assert.equal((await db.query("select count(*)::int as n from public.league_weeks")).rows[0].n, 1);
// Neue Woche: Beitritt in der neuen Stufe; man sieht nur die eigene Gruppe
await pts(bronze[0], 10); await pts(bronze[1], 20);
assert.deepEqual((await stand(bronze[0])).map(r => r.name), ["Bronze1", "Bronze0"]);
assert.ok(!(await stand(bronze[0])).some(r => r.name === "Mama"));
assert.equal((await status(bronze[0])).joined, true);
// Höchstens 20 je Gruppe
const many = [];
for (let i = 0; i < 21; i++) { const p = await mk(`Viele${i}`, 3); many.push(p); await pts(p, 5 + i); }
assert.deepEqual((await db.query("select grp, count(*)::int as n from public.league_members where week = $1 and tier = 3 group by grp order by grp", [W])).rows.map(r => [r.grp, r.n]), [[1, 20], [2, 1]]);
const g1 = await stand(many[0]);
assert.equal(g1.length, 20);
assert.deepEqual(g1.filter(r => r.zone === "up").length, 5); assert.deepEqual(g1.filter(r => r.zone === "down").length, 5);
// Mitten in der Woche ausgeblendet: für die Gruppe unsichtbar, die Plätze rücken nach
await db.query("update public.lb_players set hidden = true where id = $1", [many[19].id]);
const g2 = await stand(many[0]);
assert.equal(g2.length, 19);
assert.ok(!g2.some(r => r.name === "Viele19"));
assert.deepEqual(g2.slice(0, 2).map(r => [r.rank, r.name]), [[1, "Viele18"], [2, "Viele17"]]);
assert.equal(g2.filter(r => r.zone === "up").length, 4, "Zone aus 19 Spielern");
await db.query("update public.lb_players set age_confirmed_at = null where id = $1", [many[18].id]);
assert.ok(!(await stand(many[0])).some(r => r.name === "Viele18"), "nicht bestätigte ebenso");
// Alte Wochen werden gelöscht; Austragen löscht auch die Liga-Zeilen
await db.query("insert into public.league_members (week, player_id, tier, grp) values ($1, $2, 0, 1)", [shift(-35), holz[1].id]);
await status(holz[1]);
assert.equal((await db.query("select count(*)::int as n from public.league_members where week < $1", [shift(-28)])).rows[0].n, 0);
await asAnon("select public.lb_remove($1, $2)", [bronze[1].id, bronze[1].secret]);
assert.equal((await db.query("select count(*)::int as n from public.league_members where player_id = $1", [bronze[1].id])).rows[0].n, 0);

// Liga-Zeilen tragen die Spieler-Kennung (für das Profil)
assert.ok((await stand(many[0])).every(r => typeof r.id === "string" && r.id.length === 36));
assert.equal((await stand(many[0])).find(r => r.me).id, many[0].id);

// Spielerprofile: melden mit Geheimkennung, lesen ohne eigenen Namen
await fromIp("4.4.4.4");
const pa = await reg("ProfilA");
const prof = async (target, id = null, secret = null) => (await asAnon("select public.lb_profile($1, $2, $3) as p", [target, id, secret]))[0].p;
let pr = await prof(pa.id);
assert.equal(pr.name, "ProfilA");
assert.equal(pr.days, null, "ohne Meldung keine Profilwerte");
assert.equal(pr.me, false);
const report = (p, d, l, m, t, ach) => asAnon("select public.lb_report_profile($1, $2, $3, $4, $5, $6, $7)", [p.id, p.secret, d, l, m, t, ach]);
await report(pa, 12, 5, 40, 3, ["tage-3", "serie-10", "tage-3"]);
await asAnon("select public.lb_report_blitze($1, $2, 700)", [pa.id, pa.secret]);
await asAnon("select public.lb_report_combo($1, $2, 14)", [pa.id, pa.secret]);
pr = await prof(pa.id);
assert.deepEqual([pr.days, pr.longest, pr.mastered, pr.traps, pr.blitze, pr.combo, pr.tier], [12, 5, 40, 3, 700, 14, 0]);
assert.deepEqual(pr.achievements, ["serie-10", "tage-3"], "doppelte entfernt");
assert.equal((await prof(pa.id, pa.id, pa.secret)).me, true);
await report(pa, 13, 5, 38, 3, []);                       // Werte werden ersetzt (Karten können verlernt werden)
assert.equal((await prof(pa.id)).mastered, 38);
await fails("select public.lb_report_profile($1, 'falsch', 1, 1, 1, 0, '{}')", [pa.id], "not_allowed");
for (const bad of [[-1, 0, 0, 0, []], [1, 0, 5, 6, []], [1, 0, 0, 0, ["<script>"]], [1, 0, 0, 0, ["tage-3x"]],
  [1, 0, 0, 0, Array.from({ length: 65 }, (_, i) => `tage-${i}`)], [null, 0, 0, 0, []], [1, 0, 0, 0, null]]) {
  await assert.rejects(report(pa, ...bad), e => String(e.message).includes("profile_out_of_range"), `abgelehnt: ${JSON.stringify(bad)}`);
}
// Verschachtelte Liste: 64 × 2 Einträge dürfen die Grenze nicht umgehen
const nested = Array.from({ length: 64 }, (_, i) => [`tage-${i}`, `serie-${i}`]);
await assert.rejects(report(pa, 1, 0, 0, 0, nested), e => String(e.message).includes("profile_out_of_range"), "verschachtelte Liste abgelehnt");
await assert.rejects(db.query("update public.lb_profiles set achievements = $1 where player_id = $2",
  [Array.from({ length: 65 }, (_, i) => `tage-${i}`), pa.id]), /lb_profiles_achievements_max/, "Grenze auch in der Tabelle");
// Erneutes Ausführen über eine zu lange Zeile aus der ersten Fassung: wird geleert statt abzubrechen
await db.exec("alter table public.lb_profiles drop constraint lb_profiles_achievements_max");
await db.query("update public.lb_profiles set achievements = $1 where player_id = $2", [nested, pa.id]);
await load("profil.sql");
assert.deepEqual((await prof(pa.id)).achievements, [], "zu lange Liste beim Ausführen geleert");
assert.equal((await prof(pa.id)).days, 13, "übrige Werte bleiben");
assert.equal(await prof("00000000-0000-0000-0000-000000000000"), null, "unbekannt → null");
await fails("select * from public.lb_profiles", [], "permission denied");
// Ausgeblendet: nur noch für sich selbst sichtbar
await db.query("update public.lb_players set hidden = true where id = $1", [pa.id]);
assert.equal(await prof(pa.id), null);
assert.equal(await prof(pa.id, pa.id, "falsch"), null);
assert.equal((await prof(pa.id, pa.id, pa.secret)).name, "ProfilA");
// Austragen löscht das Profil
await asAnon("select public.lb_remove($1, $2)", [pa.id, pa.secret]);
assert.equal((await db.query("select count(*)::int as n from public.lb_profiles where player_id = $1", [pa.id])).rows[0].n, 0);
// Melden und Sperren (melden.sql)
await load("melden.sql");
await load("melden.sql");
await fromIp("5.5.5.5");
const m1 = await reg("Melder"), m2 = await reg("Boeser");
const meld = (p, target, reason) => asAnon("select public.lb_report_name($1, $2, $3, $4)", [p.id, p.secret, target, reason]);
await meld(m1, m2.id, "offensive");
await meld(m1, m2.id, "other");                             // gleicher Name, gleicher Melder: zählt einmal
assert.equal((await db.query("select count(*)::int as n from public.lb_name_reports")).rows[0].n, 1);
await fails("select public.lb_report_name($1, 'falsch', $2, 'offensive')", [m1.id, m2.id], "not_allowed");
await assert.rejects(meld(m1, m1.id, "offensive"), /report_invalid/, "sich selbst melden");
await assert.rejects(meld(m1, m2.id, "<b>freier Text</b>"), /report_invalid/, "nur feste Gründe");
await assert.rejects(meld(m1, m2.id, null), /report_invalid/);
await assert.rejects(meld(m1, null, "other"), /report_invalid/);
await assert.rejects(meld(m1, "00000000-0000-0000-0000-000000000000", "other"), /report_invalid/);
await assert.rejects(meld(m1, pa.id, "other"), /report_invalid/);
for (const t of ["lb_name_reports", "lb_blocked_names", "lb_open_reports"]) await fails(`select * from public.${t}`, [], "permission denied");
await fails("select public.lb_moderate('Boeser', true)", [], "permission denied");
await fails("select public.lb_valid_name('Boeser')", [], "permission denied");
assert.ok(await prof(m2.id), "eine Meldung blendet niemanden aus");
assert.deepEqual((await db.query("select gemeldeter_name, meldungen, gruende from public.lb_open_reports")).rows, [{ gemeldeter_name: "Boeser", meldungen: 1, gruende: "offensive" }]);
// Grenze: 20 Meldungen am Tag
await db.query("insert into public.lb_name_reports (player, reporter, name, reason) select $1, $2, 'x' || i, 'other' from generate_series(1, 19) i", [m2.id, m1.id]);
await assert.rejects(meld(m1, b.id, "other"), /report_limit/);
// Ausblenden: weg aus der Liste, Name gesperrt (auch nach dem Löschen), Meldungen erledigt; danach wieder freigeben
assert.equal((await db.query("select public.lb_moderate('BOESER', true) as n")).rows[0].n, 1);
assert.equal(await prof(m2.id), null);
assert.equal((await db.query("select count(*)::int as n from public.lb_open_reports")).rows[0].n, 0);
await asAnon("select public.lb_remove($1, $2)", [m2.id, m2.secret]);
await fails("select public.lb_register($1, true)", ["boeser"], "name_invalid");
await fails("select public.lb_rename($1, $2, 'Boeser')", [m1.id, m1.secret], "name_invalid");
assert.equal((await db.query("select public.lb_moderate('GibtsNicht', true) as n")).rows[0].n, 0);
const m3 = await mk("Unschuldig");
await db.query("select public.lb_moderate('Unschuldig', true)"); await db.query("select public.lb_moderate('Unschuldig', false)");
assert.ok(await prof(m3.id), "freigegeben");
assert.equal((await db.query("select count(*)::int as n from public.lb_blocked_names where name_lower = 'unschuldig'")).rows[0].n, 0);
// Alte Meldungen verschwinden beim nächsten Melden
await db.query("insert into public.lb_name_reports (player, reporter, name, reason, created_at) values ($1, $2, 'alt', 'other', now() - interval '181 days')", [b.id, m3.id]);
await meld(m3, b.id, "impersonation");
assert.equal((await db.query("select count(*)::int as n from public.lb_name_reports where name = 'alt'")).rows[0].n, 0);
// Wortsperre: auch mit Ziffern und Trennstrichen; harmlose Namen bleiben erlaubt
const valid = async n => (await db.query("select public.lb_valid_name($1) as v", [n])).rows[0].v;
for (const n of ["h1tl3r", "N4zi_1", "f-i-c-k", "Zugzy_Support", "Admin1"]) assert.equal(await valid(n), false, n);
for (const n of ["Tobias", "Mama_K-2", "Jürgen", "Magnus2000", "Springer-7"]) assert.equal(await valid(n), true, n);
// Nach dem Festlegen der Suchpfade laufen Liga und Anmeldung weiter
assert.ok((await status(m3)).week); assert.equal(await pts(m3, 5), 5);
assert.equal((await db.query("select count(*)::int as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proconfig is null and p.proname ~ '^(lb|league|acct)_'")).rows[0].n, 0, "jede Funktion hat einen festen Suchpfad");
console.log("SQL-Test: alles bestanden");
