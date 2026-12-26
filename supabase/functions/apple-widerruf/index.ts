/**
 * Beim Löschen eines Kontos die Verbindung „Mit Apple anmelden“ beenden (Apple verlangt das, TN3194).
 * Die iPhone-App lässt sich dafür frisch bei Apple bestätigen und schickt den einmaligen Code hierher.
 * Gespeichert und protokolliert wird nichts. Schlägt etwas fehl, löscht die App das Konto trotzdem und nennt den Weg von Hand.
 *
 * Einrichten: docs/anmeldung-einrichten.md. Geheimnisse (nur in Supabase, nie in Dateien): APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY.
 */
const APPLE = "https://appleid.apple.com";
const CLIENT_ID = "app.zugzy";
const CORS = {
  "Access-Control-Allow-Origin": "capacitor://localhost",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST",
};

type Env = (name: string) => string | undefined;
type Fetch = (url: string, init?: RequestInit) => Promise<Response>;
interface User { identities?: { provider: string; id?: string; identity_data?: { sub?: string } }[] }

const answer = (status: number, code: string) =>
  new Response(JSON.stringify(status === 200 ? { ok: true } : { code }), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const bytes = (base64: string) => Uint8Array.from(atob(base64), c => c.charCodeAt(0));
const text = (o: unknown) => b64url(new TextEncoder().encode(JSON.stringify(o)));

/** Kurzlebiger Nachweis für Apple, mit dem privaten Schlüssel unterschrieben (ES256). */
async function clientSecret(env: Env): Promise<string | null> {
  const team = env("APPLE_TEAM_ID"), kid = env("APPLE_KEY_ID"), pem = env("APPLE_PRIVATE_KEY");
  if (!team || !kid || !pem) return null;
  const key = await crypto.subtle.importKey("pkcs8", bytes(pem.replace(/-----[^-]+-----|\\n|\s/g, "")), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const body = `${text({ alg: "ES256", kid })}.${text({ iss: team, iat: now, exp: now + 300, aud: APPLE, sub: CLIENT_ID })}`;
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(body));
  return `${body}.${b64url(new Uint8Array(sig))}`;
}

function subjectOf(idToken: unknown): string | null {
  try { return JSON.parse(atob(String(idToken).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub ?? null; } catch { return null; }
}

export async function handle(req: Request, env: Env, http: Fetch): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return answer(405, "method");
  const auth = req.headers.get("authorization"), apikey = req.headers.get("apikey");
  if (!auth || !apikey) return answer(401, "not_signed_in");
  const code = (await req.json().catch(() => null))?.code;
  if (typeof code !== "string" || !code || code.length > 2000) return answer(400, "invalid");

  // Wer fragt? Nur die angemeldete Person selbst, und nur wenn ihr Konto wirklich mit Apple verbunden ist.
  const who = await http(`${env("SUPABASE_URL")}/auth/v1/user`, { headers: { apikey, Authorization: auth } });
  if (!who.ok) return answer(401, "not_signed_in");
  const apple = ((await who.json()) as User).identities?.find(i => i.provider === "apple");
  if (!apple) return answer(403, "no_apple");

  const secret = await clientSecret(env);
  if (!secret) return answer(503, "not_configured");
  const post = (path: string, fields: Record<string, string>) => http(`${APPLE}/auth/${path}`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: secret, ...fields }).toString(),
  });
  const exchange = await post("token", { code, grant_type: "authorization_code" });
  if (!exchange.ok) return answer(502, "apple");
  const tokens = await exchange.json() as { refresh_token?: string; id_token?: string };
  const sub = subjectOf(tokens.id_token);   // kommt direkt von Apple über HTTPS, darum ohne Unterschriftsprüfung
  if (!tokens.refresh_token || !sub || sub !== (apple.identity_data?.sub ?? apple.id)) return answer(403, "other_apple");
  const revoke = await post("revoke", { token: tokens.refresh_token, token_type_hint: "refresh_token" });
  return revoke.ok ? answer(200, "ok") : answer(502, "apple");
}

const deno = (globalThis as { Deno?: { serve(h: (r: Request) => Promise<Response>): void; env: { get: Env } } }).Deno;
deno?.serve(req => handle(req, name => deno.env.get(name), fetch).catch(() => answer(500, "error")));
