// Prüft supabase/functions/apple-widerruf mit nachgestelltem Supabase und Apple. Aufruf: node scripts/test_apple_widerruf.mjs
import assert from "node:assert/strict";
import { handle } from "../supabase/functions/apple-widerruf/index.ts";

const { subtle } = crypto;
const pair = await subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const pem = `-----BEGIN PRIVATE KEY-----\n${Buffer.from(await subtle.exportKey("pkcs8", pair.privateKey)).toString("base64").replace(/(.{64})/g, "$1\n")}\n-----END PRIVATE KEY-----`;
const ENV = { SUPABASE_URL: "https://sb.test", APPLE_TEAM_ID: "TEAM", APPLE_KEY_ID: "KID", APPLE_PRIVATE_KEY: pem };
const idToken = sub => `x.${Buffer.from(JSON.stringify({ sub })).toString("base64url")}.y`;
const json = (o, status = 200) => new Response(JSON.stringify(o), { status });

let calls, user, tokenAnswer, revokeStatus;
const reset = () => { calls = []; user = { identities: [{ provider: "email" }, { provider: "apple", id: "x", identity_data: { sub: "apple-1" } }] }; tokenAnswer = json({ refresh_token: "rt", id_token: idToken("apple-1") }); revokeStatus = 200; };
const http = async (url, init = {}) => {
  calls.push({ url, body: new URLSearchParams(init.body ?? ""), headers: init.headers });
  if (url === "https://sb.test/auth/v1/user") return init.headers.Authorization === "Bearer gut" ? json(user) : json({}, 401);
  if (url === "https://appleid.apple.com/auth/token") return tokenAnswer;
  if (url === "https://appleid.apple.com/auth/revoke") return new Response("", { status: revokeStatus });
  throw new Error(`unerwartete Adresse ${url}`);
};
const run = async ({ body = { code: "c1" }, auth = "Bearer gut", env = ENV, method = "POST" } = {}) => {
  const headers = { apikey: "k", ...(auth ? { authorization: auth } : {}) };
  const r = await handle(new Request("https://f.test", { method, headers, ...(method === "POST" ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}) }), n => env[n], http);
  return [r.status, r.status === 204 ? null : await r.json(), r];
};

reset();
assert.deepEqual((await run()).slice(0, 2), [200, { ok: true }]);
const [, token, revoke] = calls;
assert.equal(token.body.get("code"), "c1"); assert.equal(token.body.get("client_id"), "app.zugzy");
assert.equal(revoke.body.get("token"), "rt"); assert.equal(revoke.body.get("token_type_hint"), "refresh_token");
const [h, p, s] = token.body.get("client_secret").split(".");
assert.ok(await subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pair.publicKey, Buffer.from(s, "base64url"), Buffer.from(`${h}.${p}`)), "Unterschrift stimmt");
const claims = JSON.parse(Buffer.from(p, "base64url")); assert.equal(claims.iss, "TEAM"); assert.equal(claims.aud, "https://appleid.apple.com"); assert.ok(claims.exp - claims.iat <= 300);

const never = () => assert.ok(!calls.some(c => c.url.includes("appleid")), "Apple wird nicht gefragt");
reset(); assert.equal((await run({ auth: null }))[0], 401); never();
reset(); assert.equal((await run({ auth: "Bearer falsch" }))[0], 401); never();
for (const body of [{}, { code: 5 }, { code: "" }, { code: "x".repeat(2001) }, "kein json"]) { reset(); assert.equal((await run({ body }))[0], 400); never(); }
reset(); user = { identities: [{ provider: "google" }] }; assert.equal((await run())[0], 403); never();
reset(); assert.equal((await run({ env: { ...ENV, APPLE_PRIVATE_KEY: undefined } }))[0], 503); never();
reset(); assert.equal((await run({ method: "GET" }))[0], 405); never();
reset(); tokenAnswer = json({ refresh_token: "rt", id_token: idToken("apple-2") }); assert.equal((await run())[0], 403); assert.ok(!calls.some(c => c.url.endsWith("revoke")), "fremde Apple-ID wird nicht getrennt");
reset(); tokenAnswer = json({ error: "invalid_grant" }, 400); assert.equal((await run())[0], 502);
reset(); revokeStatus = 500; assert.equal((await run())[0], 502);
reset(); const [status, , res] = await run({ method: "OPTIONS" }); assert.equal(status, 204); assert.equal(res.headers.get("access-control-allow-origin"), "capacitor://localhost");
console.log("Apple-Widerruf: alles bestanden");
