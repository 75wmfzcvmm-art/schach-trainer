/**
 * Anmelden bei Supabase Auth: E-Mail-Code, Google und Apple (OAuth mit PKCE, auf dem iPhone Apple direkt) und die Sitzung.
 * Kein Passwort, kein Fremdpaket. Netzaufrufe laufen über den austauschbaren Fetcher der Rangliste (Tests).
 */
import { getLeaderboardConfig, leaderboardEnabled, leaderboardFetch } from "./leaderboard";
import { getMeta, putMeta } from "../data/db";
import { native } from "./native";

export type Provider = "apple" | "google" | "email";
const KNOWN: Provider[] = ["apple", "google", "email"];
/** Welche Anmeldungen eingerichtet sind: Build mit VITE_ACCOUNTS="email,google,apple". Leer: keine Konten. */
let providers = KNOWN.filter(p => (import.meta.env.VITE_ACCOUNTS ?? "").split(",").map(s => s.trim()).includes(p));
export const setAccountProviders = (p: Provider[]) => { providers = p; };
export const accountProviders = (): Provider[] => (leaderboardEnabled() ? providers : []);
export const accountsEnabled = () => accountProviders().length > 0;

export interface Session {
  access: string;
  refresh: string;
  expiresAt: number;
  email: string;
  userId: string;
  /** Womit das Konto verbunden ist, z. B. ["email", "apple"]. */
  providers: string[];
  /** Kennung des mit dem Konto verbundenen Ranglisten-Eintrags. */
  player?: string;
  /** false: angemeldet, aber das Konto ist noch nicht eingerichtet (z. B. Netz weg). */
  ready?: boolean;
}

export class ApiError extends Error { constructor(code: string, readonly status: number) { super(code); } }

/** Aufruf an Supabase. Fehler haben als Text immer einen kurzen Code (siehe MESSAGES in leaderboard.ts). */
export async function api<T>(path: string, opts: { body?: unknown; auth?: string } = {}): Promise<T> {
  const { url, key } = getLeaderboardConfig();
  if (!url || !key) throw new ApiError("offline", 0);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15_000);
  let res: Response, text: string;
  try {
    res = await leaderboardFetch(url.replace(/\/$/, "") + path, {
      method: "POST", signal: ctrl.signal,
      headers: { apikey: key, Authorization: `Bearer ${opts.auth ?? key}`, "Content-Type": "application/json" },
      ...(opts.body === undefined ? {} : { body: JSON.stringify(opts.body) }),
    });
    text = await res.text();
  } catch { throw new ApiError("offline", 0); } finally { clearTimeout(timer); }
  let data: Record<string, unknown> | null = null;
  try { data = text ? JSON.parse(text) : null; } catch { if (res.ok) throw new ApiError("offline", res.status); }
  if (res.ok) return data as T;
  if (res.status >= 500) throw new ApiError("offline", res.status);
  const code = path.startsWith("/rest/") ? data?.message : [data?.error_code, data?.code, data?.error].find(c => typeof c === "string");
  throw new ApiError(typeof code === "string" ? code : res.status === 429 ? "over_request_rate_limit" : "error", res.status);
}

// ---------- Sitzung speichern ----------

/** Auf dem iPhone liegen die Zugangsschlüssel im Schlüsselbund, sonst in der Datenbank der App. */
async function load(): Promise<Session | null> {
  const s = await getMeta<Session | null>("session");
  if (!s?.userId) return null;
  const vault = native()?.vault;
  if (!vault) return s;
  const t = JSON.parse((await vault.get()) ?? "null") as Pick<Session, "access" | "refresh" | "userId"> | null;
  // Der Schlüsselbund überlebt das Löschen der App: nur gültig, wenn die App dieselbe Person kennt.
  return t?.userId === s.userId ? { ...s, access: t.access, refresh: t.refresh } : null;
}
async function store(s: Session | null): Promise<void> {
  const vault = native()?.vault;
  if (!vault) { await putMeta("session", s); return; }
  await vault.set(s && JSON.stringify({ userId: s.userId, access: s.access, refresh: s.refresh }));
  await putMeta("session", s && { ...s, access: "", refresh: "" });
}

/** Nacheinander, auch über mehrere Tabs: Ein Erneuerungsschlüssel gilt nur einmal, zwei gleichzeitige Aufrufe würden abmelden. */
let queue: Promise<unknown> = Promise.resolve();
function exclusive<T>(job: () => Promise<T>): Promise<T> {
  const locks = typeof navigator === "undefined" ? undefined : navigator.locks;
  const run = () => (locks ? locks.request("zugzy-session", job) as Promise<T> : job());
  const next = queue.then(run, run);
  queue = next.catch(() => undefined);
  return next;
}

export const storedSession = load;
export const patchSession = (user: string, patch: Partial<Pick<Session, "player" | "ready">>): Promise<void> => exclusive(async () => {
  const s = await load();
  if (s?.userId === user) await store({ ...s, ...patch });
});
/** Nur die Sitzung dieser Person: Vielleicht hat sich inzwischen jemand anderes angemeldet. */
export const dropSession = (user: string): Promise<void> => exclusive(async () => {
  const s = await load();
  if (!s || s.userId === user) await store(null);
});

interface Tokens { access_token: string; refresh_token: string; expires_in: number; user?: { id: string; email?: string; app_metadata?: { providers?: string[] } } }
const fromTokens = (t: Tokens) => ({
  access: t.access_token, refresh: t.refresh_token, expiresAt: Date.now() + t.expires_in * 1000,
  ...(t.user ? { userId: t.user.id, email: t.user.email ?? "", providers: t.user.app_metadata?.providers ?? [] } : {}),
});
/** Nur diese Antworten bedeuten: Die Sitzung gibt es nicht mehr. Alles andere (kein Netz, Störung) meldet niemanden ab. */
const ENDED = new Set(["refresh_token_not_found", "refresh_token_already_used", "session_not_found", "session_expired", "user_not_found", "user_banned", "invalid_grant"]);

/**
 * Gültige Sitzung oder null (nicht angemeldet). Läuft sie bald ab, wird sie erneuert. Wirft „offline“, wenn das gerade nicht geht.
 * `stale`: dieser Zugangsschlüssel wurde vom Server abgelehnt, also auf jeden Fall erneuern.
 */
export async function getValidSession(stale?: string): Promise<Session | null> {
  const fresh = (s: Session | null) => !s || (s.expiresAt > Date.now() + 60_000 && s.access !== stale);
  const now = await load();
  if (fresh(now)) return now;
  return exclusive(async () => {
    const s = await load();   // vielleicht hat ein anderer Tab schon erneuert
    if (!s || fresh(s)) return s;
    try {
      const next: Session = { ...s, ...fromTokens(await api<Tokens>("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: s.refresh } })) };
      await store(next);
      return next;
    } catch (e) {
      if (!(e instanceof ApiError) || !ENDED.has(e.message)) throw new ApiError("offline", 0);
      const now = await load();   // ohne Sperre über Tabs (alte Browser): ein anderer Tab war schneller, seine Sitzung gilt
      if (now?.userId === s.userId && now.refresh !== s.refresh) return now;
      await store(null);
      await putMeta("sessionEnded", s.player ?? true);   // account.ts räumt auf und sagt Bescheid
      return null;
    }
  });
}

async function accept(t: Tokens): Promise<void> {
  if (!t?.access_token || !t.refresh_token || !t.user?.id) throw new ApiError("error", 0);
  await exclusive(() => store({ ...(fromTokens(t) as Session), ready: false }));
}

// ---------- E-Mail ----------

export const requestCode = (email: string): Promise<void> => api("/auth/v1/otp", { body: { email: email.trim(), create_user: true } });
export const verifyCode = async (email: string, code: string): Promise<void> =>
  accept(await api<Tokens>("/auth/v1/verify", { body: { type: "email", email: email.trim(), token: code } }));

// ---------- Google und Apple ----------

const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const randomText = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
const sha256 = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

/** Rückkehradresse; beide Fassungen müssen in Supabase unter „Redirect URLs“ genau so stehen. */
export const APP_RETURN = "app.zugzy://login";
const returnUrl = () => (native() ? APP_RETURN : location.origin + import.meta.env.BASE_URL);

interface Pending { verifier: string; at: number }
const PENDING_MS = 10 * 60_000;

async function authorizeUrl(provider: "google" | "apple"): Promise<string> {
  const verifier = randomText();
  await putMeta("login", { verifier, at: Date.now() } satisfies Pending);
  const q = new URLSearchParams({
    provider, redirect_to: returnUrl(), code_challenge: b64url(await sha256(verifier)), code_challenge_method: "s256",
    ...(provider === "google" ? { prompt: "select_account" } : {}),
  });
  return `${getLeaderboardConfig().url!.replace(/\/$/, "")}/auth/v1/authorize?${q}`;
}

export interface LoginReturn { code: string | null; error: string | null }
function readReturn(url: URL): LoginReturn | null {
  const hash = new URLSearchParams(url.hash.slice(1));
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error") ?? hash.get("error");
  return code || error ? { code, error } : null;
}

/** Zurück von Google oder Apple? Dann den Code sofort aus der Adresse nehmen, damit er nicht im Verlauf oder in Links landet. */
export function takeLoginReturn(): LoginReturn | null {
  const r = readReturn(new URL(location.href));
  if (r) history.replaceState(null, "", location.pathname + (location.hash.startsWith("#/") ? location.hash : ""));
  return r;
}

/** Code gegen eine Sitzung tauschen. Geht nur in dem Browser, der die Anmeldung begonnen hat, einmal und zehn Minuten lang. */
export async function completeLogin(r: LoginReturn): Promise<void> {
  const p = await getMeta<Pending | null>("login");
  await putMeta("login", null);
  if (!p || Date.now() - p.at > PENDING_MS) throw new ApiError("login_expired", 0);
  if (!r.code) throw new ApiError(r.error === "access_denied" ? "login_cancelled" : "error", 0);
  await accept(await api<Tokens>("/auth/v1/token?grant_type=pkce", { body: { auth_code: r.code, code_verifier: p.verifier } }));
}

/** Web: verlässt die Seite (weiter mit takeLoginReturn). iPhone: fertig angemeldet, wenn das Versprechen erfüllt ist. */
export async function startLogin(provider: "google" | "apple"): Promise<void> {
  const app = native();
  if (app && provider === "apple") {
    const nonce = randomText();
    const { idToken } = await app.appleLogin(nonce);
    return accept(await api<Tokens>("/auth/v1/token?grant_type=id_token", { body: { provider: "apple", id_token: idToken, nonce } }));
  }
  const url = await authorizeUrl(provider);
  if (!app) { location.assign(url); return; }
  const back = readReturn(new URL(await app.webLogin(url)));
  await completeLogin(back ?? { code: null, error: "error" });
}
