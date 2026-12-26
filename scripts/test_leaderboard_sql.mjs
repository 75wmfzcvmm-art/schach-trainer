// Prüft supabase/leaderboard.sql + sicherheit.sql + liga.sql + profil.sql + melden.sql + account.sql mit PGlite (Postgres als WebAssembly) – ohne Supabase-Konto.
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
  create role anon nologin; create role authenticated nologin; create role supabase_auth_admin nologin;
  create schema extensions; create extension pgcrypto schema extensions;
  create schema auth; create table auth.users (id uuid primary key);
  create table auth.sessions (id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade, not_after timestamptz);
  create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
  create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  -- wie bei Supabase: Neues ist erst einmal für alle offen, jede Datei muss selbst sperren
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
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
// Viele gleichzeitige Aufrufe dürfen die Grenze nicht umgehen: zählen und eintragen nur nacheinander (Sperre bis zum Ende des Aufrufs).
await fromIp("2.2.2.3");
await db.exec("begin");
await db.query("select public.lb_rate_check()");
assert.equal((await db.query("select count(*)::int as n from pg_locks where locktype = 'advisory' and granted")).rows[0].n, 1, "Sperre fehlt");
await db.exec("rollback");
// Wer die Grenze schon erreicht hat, hält niemanden auf: Ablehnung schon vor der Sperre (sie bliebe sonst bis zum Ende bestehen).
await fromIp("2.2.2.2");
await db.exec(`do $$ begin
  begin perform public.lb_rate_check(); exception when others then
    if sqlerrm <> 'too_many' then raise; end if;
    if (select count(*) from pg_locks where locktype = 'advisory') > 0 then raise exception 'Sperre trotz Ablehnung'; end if;
  end;
end $$`);
await fails("select public.lb_register($1, true)", ["flut0"], "name_taken");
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
// Erst der Aufbau der ersten Fassung vom 25.12.2026: Ein neuer Lauf muss ihn umstellen
await db.exec(`create table public.lb_name_reports (id bigint generated always as identity primary key,
  player uuid not null references public.lb_players(id) on delete cascade, reporter uuid not null references public.lb_players(id) on delete cascade,
  name text not null, reason text not null, created_at timestamptz not null default now(), done_at timestamptz, unique (player, reporter, name));
  create view public.lb_open_reports as select player, name from public.lb_name_reports;
  create function public.lb_moderate(p_name text, p_hide boolean) returns int language sql as 'select 0'`);
await load("melden.sql");
await load("melden.sql");
await fromIp("5.5.5.5");
const m1 = await reg("Melder"), m2 = await reg("Boeser");
const offen = async n => (await db.query("select count(*)::int as n from public.lb_name_reports where done_at is null and name = $1", [n])).rows[0].n;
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
assert.equal((await db.query("select sperren from public.lb_open_reports")).rows[0].sperren, `select public.lb_moderate('Boeser', true, '${m2.id}');`);
// Grenze: 20 Meldungen am Tag
await db.query("insert into public.lb_name_reports (player, reporter, name, reason) select $1, $2, 'x' || i, 'other' from generate_series(1, 19) i", [m2.id, m1.id]);
await assert.rejects(meld(m1, b.id, "other"), /report_limit/);
// Ausblenden: weg aus der Liste, Name gesperrt (auch nach dem Löschen), Meldungen erledigt; danach wieder freigeben
assert.equal((await db.query("select public.lb_moderate('BOESER', true) as n")).rows[0].n, 1);
assert.equal(await prof(m2.id), null);
assert.equal(await offen("Boeser"), 0);
assert.equal(await offen("x1"), 1, "andere gemeldete Namen bleiben offen");
await db.query("delete from public.lb_name_reports where name ~ '^x'");
await asAnon("select public.lb_remove($1, $2)", [m2.id, m2.secret]);
await fails("select public.lb_register($1, true)", ["boeser"], "name_invalid");
await fails("select public.lb_rename($1, $2, 'Boeser')", [m1.id, m1.secret], "name_invalid");
assert.equal((await db.query("select public.lb_moderate('GibtsNicht', true) as n")).rows[0].n, 0);
const m3 = await mk("Unschuldig");
await db.query("select public.lb_moderate('Unschuldig', true)"); await db.query("select public.lb_moderate('Unschuldig', false)");
assert.ok(await prof(m3.id), "freigegeben");
assert.equal((await db.query("select count(*)::int as n from public.lb_blocked_names where name_lower = 'unschuldig'")).rows[0].n, 0);
// Der Sperre entkommen: Umbenennen, Löschen, leicht veränderter Name, alte erledigte Meldung
const befehl = async (name, spalte) => (await db.query(`select ${spalte} as b from public.lb_open_reports where gemeldeter_name = $1`, [name])).rows[0].b;
const m4 = await mk("Schlimm"), m5 = await mk("Fluechtig");
await meld(m1, m4.id, "offensive");
await asAnon("select public.lb_rename($1, $2, 'Harmlos')", [m4.id, m4.secret]);
await db.query(await befehl("Schlimm", "sperren"));
assert.equal(await prof(m4.id), null, "nach dem Umbenennen trotzdem ausgeblendet");
await fails("select public.lb_rename($1, $2, 'Schlimm')", [m4.id, m4.secret], "name_invalid");
for (const n of ["schlimm", "Schl1mm", "S-chlimm_", "5chlimm"]) await fails("select public.lb_rename($1, $2, $3)", [m1.id, m1.secret, n], "name_invalid");
await db.query("select public.lb_moderate('Schl1mm', false, $1)", [m4.id]);
assert.ok(await prof(m4.id), "freigegeben, auch über eine veränderte Schreibweise");
await meld(m1, m5.id, "offensive");
await asAnon("select public.lb_remove($1, $2)", [m5.id, m5.secret]);
assert.equal(await offen("Fluechtig"), 1, "Löschen lässt die Meldung stehen");
const m6 = await mk("Fluechtig");
await db.query(await befehl("Fluechtig", "sperren"));
assert.equal(await prof(m6.id), null, "neu angelegt mit dem gemeldeten Namen: auch ausgeblendet");
assert.equal(await offen("Fluechtig"), 0);
const m7 = await mk("Wieder");
await meld(m1, m7.id, "other"); await db.query(await befehl("Wieder", "unbegruendet"));
assert.equal(await offen("Wieder"), 0); assert.ok(await prof(m7.id));
await meld(m1, m7.id, "offensive");
assert.equal(await offen("Wieder"), 1, "erneut gemeldet: wieder offen");
assert.equal((await db.query("select reason from public.lb_name_reports where name = 'Wieder'")).rows[0].reason, "offensive");
// Eine andere Meldung als unbegründet abschließen hebt die Sperre nicht auf
await asAnon("select public.lb_rename($1, $2, 'Zweiter')", [m7.id, m7.secret]); await meld(m1, m7.id, "offensive");
await db.query(await befehl("Zweiter", "sperren"));
assert.equal(await offen("Wieder"), 1);
await db.query(await befehl("Wieder", "unbegruendet"));
assert.equal(await prof(m7.id), null, "heutiger Name ist gesperrt, bleibt ausgeblendet");
await assert.rejects(db.query("select public.lb_moderate(null, true)"), /moderate_invalid/);
await fails("select public.lb_moderate('Boeser', true, null)", [], "permission denied");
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

// ---------- Konten (account.sql) ----------
await load("account.sql");
await load("account.sql");
await load("sicherheit.sql"); await load("melden.sql"); // spätere Wiederholung älterer Dateien darf Konten nicht aufweichen
await db.query("delete from public.lb_signups");
const uuid = async () => (await db.query("select gen_random_uuid() as u")).rows[0].u;
// Angemeldete Person wie bei Supabase: Eintrag in auth.users und auth.sessions, Angaben im JWT
const person = async (extra = {}, method = "otp") => {
  const sub = await uuid(), session_id = await uuid();
  await db.query("insert into auth.users values ($1)", [sub]);
  await db.query("insert into auth.sessions values ($1, $2)", [session_id, sub]);
  return { sub, session_id, role: "authenticated", is_anonymous: false, amr: [{ method, timestamp: 1 }], ...extra };
};
const als = async (jwt, sql, params = []) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(jwt)]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql, params)).rows[0]?.r; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const alsFails = (jwt, sql, params, msg) => assert.rejects(als(jwt, sql, params), e => String(e.message).includes(msg), `${sql} sollte „${msg}“ melden`);
const warte = () => db.query("update public.acct_progress set updated_at = now() - interval '1 minute'");
const save = (jwt, data, rev) => als(jwt, "select public.acct_save($1, $2) as r", [JSON.stringify(data), rev]);
const ladeStand = (jwt, rev = 0) => als(jwt, "select public.acct_load($1) as r", [rev]);
const ALLE = [["acct_start(true)"], ["acct_me()"], ["acct_register('Neuling', true)"], ["acct_claim(gen_random_uuid(), 'x')"], ["acct_load(0)"], ["acct_save('{}'::jsonb, 0)"], ["acct_logout_all()"], ["acct_delete()"]].flat();

const p1 = await person(), p2 = await person({}, "oauth");
// Ohne Anmeldung geht keine Funktion, auch nicht mit dem öffentlichen Schlüssel
for (const f of ALLE) await fails(`select public.${f}`, [], "permission denied");
// Ungültige Sitzungen: Passwort, anonym, abgemeldet, abgelaufen, fremde Sitzung, ohne Sitzung
const faul = [await person({}, "password"), await person({ is_anonymous: true }, "anonymous"), { ...p1, session_id: p2.session_id }, { ...p1, session_id: undefined }, { ...p1, sub: undefined }];
faul.push(await person({ amr: [{ method: "totp", timestamp: 2 }, { method: "password", timestamp: 1 }] }));
const abgemeldet = await person(); await db.query("delete from auth.sessions where id = $1", [abgemeldet.session_id]); faul.push(abgemeldet);
const abgelaufen = await person(); await db.query("update auth.sessions set not_after = now() - interval '1 second' where id = $1", [abgelaufen.session_id]); faul.push(abgelaufen);
for (const jwt of faul) for (const f of ALLE) await alsFails(jwt, `select public.${f}`, [], "not_signed_in");
// Tabellen und innere Funktionen sind auch angemeldet nicht erreichbar
for (const t of ["acct_users", "acct_progress", "lb_players", "lb_secret", "lb_name_reports", "lb_blocked_names"]) {
  await alsFails(p1, `select * from public.${t}`, [], "permission denied");
  await alsFails(p1, `delete from public.${t}`, [], "permission denied");
}
await alsFails(p1, "select public.acct_uid()", [], "permission denied");
await alsFails(p1, "select public.acct_lock()", [], "permission denied");
await alsFails(p1, "select public.acct_token_hook('{}'::jsonb)", [], "permission denied");
await alsFails(p1, "select public.lb_moderate('Boeser', false, null)", [], "permission denied");
// Erst das Alter bestätigen, dann speichern
await alsFails(p1, "select public.acct_start(false)", [], "age_required");
await alsFails(p1, "select public.acct_start(null)", [], "age_required");
await assert.rejects(save(p1, { a: 1 }, 0), /age_required/);
await als(p1, "select public.acct_start(true)"); await als(p1, "select public.acct_start(true)"); await als(p2, "select public.acct_start(true)");
// Lernstand: nur der eigene, kein Überschreiben eines neueren Stands
assert.equal(await ladeStand(p1), null);
assert.equal(await save(p1, { stand: "eins" }, 0), 1);
await assert.rejects(save(p1, { stand: "schnell" }, 1), /too_fast/);
await warte();
await assert.rejects(save(p1, { stand: "zweites Gerät" }, 0), /conflict/);
assert.equal(await save(p1, { stand: "zwei" }, 1), 2); await warte();
await assert.rejects(save(p1, { stand: "veraltet" }, 1), /conflict/);
assert.deepEqual(await ladeStand(p1), { rev: 2, data: { stand: "zwei" } });
assert.deepEqual(await ladeStand(p1, 2), { rev: 2 }, "nichts Neues: nur die Nummer");
assert.equal(await ladeStand(p2), null, "fremder Stand bleibt unsichtbar");
await assert.rejects(save(p2, { stand: "fremd" }, 2), /conflict/);
await assert.rejects(save(p1, { player: { secret: "geheim" } }, 2), /progress_invalid/);
await assert.rejects(save(p1, [1], 2), /progress_invalid/);
await assert.rejects(save(p1, { x: "y".repeat(2_000_001) }, 2), /progress_invalid/);
await alsFails(p1, "select public.acct_save(null, 2)", [], "progress_invalid");
// Name mit Konto
assert.equal(await als(p1, "select public.acct_me() as r"), null);
await alsFails(p1, "select public.acct_register('Kontoname', false)", [], "age_required");
await alsFails(p1, "select public.acct_register('Boeser', true)", [], "name_invalid");
await alsFails(p1, "select public.acct_register('Unschuldig', true)", [], "name_taken");
const k1 = await als(p1, "select public.acct_register('Kontoname', true) as r");
await alsFails(p1, "select public.acct_register('Zweitname', true)", [], "already_has_player");
await asAnon("select public.lb_rename($1, $2, 'Kontoname2')", [k1.id, k1.secret]);
// Anmelden auf einem neuen Gerät: neue Geheimkennung, die alte gilt nicht mehr
const k1b = await als(p1, "select public.acct_me() as r");
assert.equal(k1b.id, k1.id); assert.equal(k1b.name, "Kontoname2"); assert.notEqual(k1b.secret, k1.secret);
await fails("select public.lb_rename($1, $2, 'Alt')", [k1.id, k1.secret], "not_allowed");
// Vorhandenen Namen verbinden: nur mit Geheimkennung, nur einmal, nie einen fremden
const frei = await mk("Geraetename");
await alsFails(p2, "select public.acct_claim($1, 'falsch')", [frei.id], "not_allowed");
await alsFails(p2, "select public.acct_claim($1, $2)", [k1b.id, k1b.secret], "player_taken");
await alsFails(p1, "select public.acct_claim($1, $2)", [frei.id, frei.secret], "already_has_player");
assert.equal((await als(p2, "select public.acct_claim($1, $2) as r", [frei.id, frei.secret])).name, "Geraetename");
const p3 = await person();
await alsFails(p3, "select public.acct_claim($1, $2)", [frei.id, frei.secret], "age_required");
await als(p3, "select public.acct_start(true)");
await alsFails(p3, "select public.acct_claim($1, $2)", [frei.id, frei.secret], "player_taken");
// Auf allen Geräten abmelden: alle Sitzungen und die Geheimkennung enden zusammen, der Name bleibt, andere merken nichts
const p4 = await person(), p4b = { ...p4, session_id: await uuid() };
await db.query("insert into auth.sessions values ($1, $2)", [p4b.session_id, p4.sub]);
await als(p4, "select public.acct_start(true)");
const k4 = await als(p4b, "select public.acct_register('Verloren', true) as r");
assert.ok(!(await als(p4, "select public.acct_logout_all() as r")), "gibt keine Geheimkennung heraus");
for (const jwt of [p4, p4b]) for (const f of ["acct_me()", "acct_load(0)", "acct_logout_all()"]) await alsFails(jwt, `select public.${f}`, [], "not_signed_in");
await fails("select public.lb_rename($1, $2, 'Diebstahl')", [k4.id, k4.secret], "not_allowed");
assert.equal((await db.query("select name from public.lb_players where id = $1", [k4.id])).rows[0].name, "Verloren");
assert.equal((await als(p2, "select public.acct_me() as r")).name, "Geraetename");
// Was eine Geheimkennung ausgibt oder ändert, wartet je Person aufeinander, und zwar vor der Prüfung der Sitzung.
// Sonst holt sich ein anderes Gerät genau während des Abmeldens noch eine neue.
const person5 = await person();
await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(person5)]);
for (const f of ["acct_me()", "acct_register('Sperrtest', true)", "acct_logout_all()"]) {
  await db.transaction(async tx => {
    await tx.query(`select public.${f}`);
    assert.ok((await tx.query("select 1 from pg_locks where locktype = 'advisory'")).rows.length > 0, `${f} sperrt`);
  });
}
await db.query("select set_config('request.jwt.claims', '', false)");
for (const f of ["acct_me", "acct_register", "acct_claim", "acct_logout_all"]) {
  const src = (await db.query("select prosrc from pg_proc where proname = $1", [f])).rows[0].prosrc;
  assert.ok(src.includes("acct_lock()") && !src.includes("acct_uid()"), `${f} sperrt vor der Prüfung`);
}
// Löschen: alles weg, sofort; andere bleiben
await als(p1, "select public.acct_delete()");
await alsFails(p1, "select public.acct_load(0)", [], "not_signed_in");
const rest = async t => (await db.query(`select count(*)::int as n from ${t} where ${t === "auth.users" ? "id" : "user_id"} = $1`, [p1.sub])).rows[0].n;
for (const t of ["auth.users", "auth.sessions", "public.acct_users", "public.acct_progress", "public.lb_players"]) assert.equal(await rest(t), 0, t);
assert.equal((await als(p2, "select public.acct_me() as r")).name, "Geraetename");
// Hook: Passwort und anonym bekommen keine Sitzung, alles andere bleibt unverändert
const hook = async m => { await db.exec("set role supabase_auth_admin"); try { return (await db.query("select public.acct_token_hook($1) as r", [JSON.stringify({ user_id: p2.sub, claims: { sub: p2.sub }, authentication_method: m })])).rows[0].r; } finally { await db.exec("reset role"); } };
for (const m of ["password", "anonymous"]) assert.equal((await hook(m)).error.http_code, 403);
for (const m of ["otp", "oauth", "token_refresh", "email/signup", "magiclink"]) assert.deepEqual((await hook(m)).claims, { sub: p2.sub }, m);

assert.equal((await db.query("select count(*)::int as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proconfig is null and p.proname ~ '^(lb|league|acct)_'")).rows[0].n, 0, "jede Funktion hat einen festen Suchpfad");
// Jede Tabelle ist geschützt, jede Funktion nur so weit offen wie gedacht
assert.deepEqual((await db.query("select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and relkind = 'r' and not relrowsecurity")).rows, []);
assert.deepEqual((await db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute') order by 1")).rows.map(r => r.proname),
  ["lb_check_in", "lb_confirm_age", "lb_profile", "lb_register", "lb_remove", "lb_rename", "lb_report_blitze", "lb_report_combo", "lb_report_name", "lb_report_profile", "lb_top", "league_report_points", "league_standings", "league_status"]);
console.log("SQL-Test: alles bestanden");
