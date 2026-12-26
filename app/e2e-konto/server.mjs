/**
 * Nachgestelltes Supabase für die Kontotests: das echte SQL aus ../../supabase in PGlite, die Anmeldung aus test/helpers/fakeAuth.ts.
 * Dazu die gebaute App. Nur für Tests, hört nur auf localhost.
 * Aufruf (Node 24+): PGLITE=<node_modules mit @electric-sql/pglite> DIST=<Ordner> node e2e-konto/server.mjs
 */
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";
import { FakeAuth } from "../test/helpers/fakeAuth.ts";

const API = 54329, WEB = 4329, BASE = "/schach-trainer/";
const require = createRequire(process.env.PGLITE + "/");
const { PGlite } = require("@electric-sql/pglite");
const { pgcrypto } = require("@electric-sql/pglite/contrib/pgcrypto");
const db = new PGlite({ extensions: { pgcrypto } });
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
  set search_path = public, extensions;`);
for (const f of ["leaderboard", "sicherheit", "liga", "profil", "melden", "account"]) await db.exec(readFileSync(new URL(`../../supabase/${f}.sql`, import.meta.url), "utf8"));

const auth = new FakeAuth([`http://localhost:${WEB}${BASE}`, "app.zugzy://login"]);
auth.known = async id => (await db.query("select 1 from auth.users where id = $1", [id])).rows.length > 0;
auth.onUser = u => db.query("insert into auth.users values ($1)", [u.id]);
auth.onSession = (id, user) => db.query("insert into auth.sessions (id, user_id) values ($1, $2)", [id, user]);
auth.onEnd = id => db.query("delete from auth.sessions where id = $1", [id]);
auth.alive = async id => (await db.query("select 1 from auth.sessions where id = $1", [id])).rows.length > 0;

/** Wie PostgREST: Rolle und Anmeldung setzen, Funktion mit benannten Werten aufrufen. */
let ip = 0;
async function rpc(fn, body, claims) {
  const info = (await db.query("select proargnames as names, proargtypes::regtype[]::text[] as types, proretset as many, prorettype::regtype::text as ret from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [fn])).rows;
  const f = info.find(i => Object.keys(body).every(k => (i.names ?? []).includes(k)));
  if (!f) return [404, { code: "PGRST202", message: "function not found" }];
  const keys = Object.keys(body);
  const args = keys.map((k, i) => `${k} => $${i + 1}::${f.types[f.names.indexOf(k)]}`).join(", ");
  const values = keys.map(k => (body[k] !== null && typeof body[k] === "object" ? JSON.stringify(body[k]) : body[k]));
  try {
    return await db.transaction(async tx => {
      await tx.query("select set_config('request.jwt.claims', $1, true), set_config('request.headers', $2, true)", [claims ? JSON.stringify(claims) : "", JSON.stringify({ "cf-connecting-ip": `10.0.${ip >> 8}.${ip++ & 255}` })]);
      await tx.exec(`set local role ${claims ? "authenticated" : "anon"}`);
      const { rows } = await tx.query(f.many ? `select * from public.${fn}(${args})` : `select public.${fn}(${args}) as r`, values);
      return f.ret === "void" ? [204] : [200, f.many ? rows : rows[0].r];
    });
  } catch (e) { return [e.code === "42501" ? 403 : 400, { code: e.code, message: e.message }]; }
}

/** Direkter Tabellenzugriff wie bei PostgREST: echte Rolle, echte Rechte. */
async function table(name, method, body, claims) {
  const known = (await db.query("select 1 from pg_class where relname = $1 and relnamespace = 'public'::regnamespace and relkind in ('r', 'v')", [name])).rows.length;
  if (!known || !/^[a-z_]+$/.test(name)) return [404, { code: "PGRST205", message: "table not found" }];
  const keys = Object.keys(body).filter(k => /^[a-z_]+$/.test(k));
  const sql = {
    GET: `select * from public.${name}`,
    DELETE: `delete from public.${name}`,
    POST: `insert into public.${name} (${keys.join(", ")}) values (${keys.map((_, i) => `$${i + 1}`).join(", ")})`,
  }[method];
  try {
    return await db.transaction(async tx => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [claims ? JSON.stringify(claims) : ""]);
      await tx.exec(`set local role ${claims ? "authenticated" : "anon"}`);
      return [200, (await tx.query(sql, method === "POST" ? keys.map(k => body[k]) : [])).rows];
    });
  } catch (e) { return [e.code === "42501" ? 403 : 400, { code: e.code, message: e.message }]; }
}

const loginPage = url => `<!doctype html><html lang="de"><meta name="viewport" content="width=device-width"><title>Testanmeldung</title>
<h1>Testanmeldung ${url.searchParams.get("provider")}</h1><form action="/auth/v1/authorize">
${[...url.searchParams].map(([k, v]) => `<input type="hidden" name="${k}" value="${v.replace(/[<>&"]/g, "")}">`).join("")}
<label>E-Mail <input name="as" value="iphone@example.test"></label> <button>Weiter</button> <button name="stop" value="1">Abbrechen</button></form></html>`;

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${API}`);
  const cors = { "Access-Control-Allow-Origin": req.headers.origin ?? "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "GET, POST" };
  const send = (status, json, headers = {}) => { res.writeHead(status, { ...cors, "Content-Type": "application/json", ...headers }); res.end(status === 204 || json === undefined ? "" : JSON.stringify(json)); };
  try {
    if (req.method === "OPTIONS") return send(204);
    let raw = ""; for await (const part of req) raw += part;
    const body = raw ? JSON.parse(raw) : {};
    // Fernbedienung für die Tests
    if (url.pathname === "/test/mail") return send(200, auth.mails.filter(m => m.to === url.searchParams.get("to")).at(-1)?.code ?? null);
    if (url.pathname === "/test/skip-wait") { auth.skipWait(url.searchParams.get("to")); return send(200, true); }
    if (url.pathname === "/test/end") { for (const s of [...auth.sessions.values()]) if (s.user.email === url.searchParams.get("email")) await auth.end(s.id); return send(200, true); }
    if (url.pathname === "/test/sql") return send(200, (await db.query(body.sql, body.args ?? [])).rows);
    if (url.pathname === "/auth/v1/authorize") {
      const as = url.searchParams.get("as");
      if (!as) { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(loginPage(url)); }
      auth.person = url.searchParams.has("stop") ? null : { provider: "google", email: as };
    }
    if (url.pathname.startsWith("/auth/")) { const r = await auth.handle(url, body, req.headers.authorization); return send(r.status, r.json, r.location ? { Location: r.location } : {}); }
    if (url.pathname.startsWith("/rest/v1/rpc/")) {
      const claims = auth.claims(req.headers.authorization);
      if (!claims && req.headers.authorization !== "Bearer test") return send(401, { code: "PGRST303", message: "JWT expired" });
      return send(...await rpc(url.pathname.split("/").pop(), body, claims));
    }
    if (url.pathname.startsWith("/rest/v1/")) return send(...await table(url.pathname.split("/").pop(), req.method, body, auth.claims(req.headers.authorization)));
    send(404, { code: "not_found" });
  } catch (e) { console.error(e); send(500, { message: String(e) }); }
}).listen(API, "localhost");

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json", ".mp3": "audio/mpeg" };
createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  try {
    if (!path.startsWith(BASE)) throw new Error("außerhalb");
    const file = path === BASE ? "index.html" : path.slice(BASE.length);
    const data = await readFile(join(process.env.DIST, file));
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }); res.end(data);
  } catch { res.writeHead(404); res.end(); }
}).listen(WEB, "localhost", () => console.log("bereit"));
