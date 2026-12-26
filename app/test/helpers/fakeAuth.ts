/**
 * Strenge Nachbildung von Supabase Auth für Tests (ohne Netz): Codes gelten einmal und kurz, Erneuerungsschlüssel einmal
 * (10 s Nachsicht), PKCE prüft das Geheimnis, Rückkehradressen nur von der Liste. Sie beweist unser Verhalten, nicht das des echten Servers.
 */
import { createHash, randomUUID } from "node:crypto";

export interface FakeUser { id: string; email: string; providers: string[] }
interface FakeSession { id: string; user: FakeUser; refresh: string; old: Map<string, number>; amr: string }
export interface Reply { status: number; json?: unknown; location?: string }

export class FakeAuth {
  users = new Map<string, FakeUser>();
  sessions = new Map<string, FakeSession>();
  /** Zugestellte Codes, neueste zuletzt. */
  mails: { to: string; code: string }[] = [];
  redirects: string[];
  /** Wer sich bei Google/Apple gerade anmeldet; null = Person bricht dort ab. */
  person: { provider: string; email: string } | null = { provider: "google", email: "g@example.test" };
  /** Damit eine echte Datenbank mitgeführt werden kann. */
  onUser: (u: FakeUser) => Promise<void> | void = () => undefined;
  onSession: (id: string, userId: string) => Promise<void> | void = () => undefined;
  onEnd: (id: string) => Promise<void> | void = () => undefined;
  /** Gibt es die Sitzung noch? Eine echte Datenbank kann sie gelöscht haben (Konto gelöscht). */
  alive: (id: string) => Promise<boolean> | boolean = id => this.sessions.has(id);
  /** Gibt es die Person noch? Nach „Konto löschen“ legt eine neue Anmeldung ein neues Konto an. */
  known: (id: string) => Promise<boolean> | boolean = () => true;
  now = () => Date.now();
  codeLength = 6;
  accessSeconds = 3600;

  private codes = new Map<string, { code: string; at: number }>();
  private flows = new Map<string, { challenge: string; user: FakeUser; at: number; amr: string }>();
  private access = new Map<string, { claims: Record<string, unknown>; until: number }>();

  constructor(redirects: string[]) { this.redirects = redirects; }

  /** Inhalt eines gültigen Zugangsschlüssels, sonst null (abgelaufen, erfunden). */
  claims(auth: string | null | undefined): Record<string, unknown> | null {
    const t = this.access.get((auth ?? "").replace(/^Bearer /, ""));
    return t && t.until > this.now() ? t.claims : null;
  }

  /** Als wäre die Wartezeit bis zum nächsten Code (60 s) vorbei. */
  skipWait(email: string): void { this.codes.delete(email); }

  private async user(email: string, provider: string): Promise<FakeUser> {
    let u = this.users.get(email);
    if (!u || !(await this.known(u.id))) { u = { id: randomUUID(), email, providers: [] }; this.users.set(email, u); await this.onUser(u); }
    if (!u.providers.includes(provider)) u.providers.push(provider);
    return u;
  }
  private tokens(s: FakeSession): Reply {
    const access = `h.${Buffer.from(randomUUID()).toString("base64url")}.s`;
    this.access.set(access, {
      until: this.now() + this.accessSeconds * 1000,
      claims: { sub: s.user.id, session_id: s.id, role: "authenticated", is_anonymous: false, amr: [{ method: s.amr, timestamp: 0 }] },
    });
    return { status: 200, json: { access_token: access, refresh_token: s.refresh, expires_in: this.accessSeconds, token_type: "bearer",
      user: { id: s.user.id, email: s.user.email, app_metadata: { providers: [...s.user.providers] } } } };
  }
  private async open(user: FakeUser, amr: string): Promise<Reply> {
    const s: FakeSession = { id: randomUUID(), user, refresh: randomUUID(), old: new Map(), amr };
    this.sessions.set(s.id, s);
    await this.onSession(s.id, user.id);
    return this.tokens(s);
  }
  async end(id: string): Promise<void> { this.sessions.delete(id); await this.onEnd(id); }

  async handle(url: URL, body: Record<string, unknown>, auth?: string | null): Promise<Reply> {
    const fail = (status: number, error_code: string): Reply => ({ status, json: { code: status, error_code, msg: error_code } });
    const path = url.pathname.replace("/auth/v1", "");
    if (path === "/otp") {
      const email = String(body.email).toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) return fail(400, "validation_failed");
      const last = this.codes.get(email);
      if (last && this.now() - last.at < 60_000) return fail(429, "over_email_send_rate_limit");
      const code = String(Math.floor(Math.random() * 10 ** this.codeLength)).padStart(this.codeLength, "0");
      this.codes.set(email, { code, at: this.now() });
      this.mails.push({ to: email, code });
      return { status: 200, json: {} };
    }
    if (path === "/verify") {
      if (body.type !== "email") return fail(400, "validation_failed");
      const email = String(body.email).toLowerCase(), c = this.codes.get(email);
      if (!c?.code || c.code !== body.token || this.now() - c.at > 600_000) return fail(403, "otp_expired");
      c.code = "";
      return this.open(await this.user(email, "email"), "otp");
    }
    if (path === "/authorize") {
      const back = url.searchParams.get("redirect_to") ?? "";
      if (!this.redirects.includes(back)) return { status: 302, location: "https://falsche-adresse.test/" };
      if (url.searchParams.get("code_challenge_method") !== "s256" || !url.searchParams.get("code_challenge")) return fail(400, "validation_failed");
      if (!this.person) return { status: 302, location: `${back}?error=access_denied&error_code=access_denied#error=access_denied` };
      const code = randomUUID();
      this.flows.set(code, { challenge: url.searchParams.get("code_challenge")!, user: await this.user(this.person.email, url.searchParams.get("provider")!), at: this.now(), amr: "oauth" });
      return { status: 302, location: `${back}?code=${code}` };
    }
    if (path === "/token") {
      const grant = url.searchParams.get("grant_type");
      if (grant === "pkce") {
        const f = this.flows.get(String(body.auth_code));
        if (!f || this.now() - f.at > 300_000) return fail(404, "flow_state_not_found");
        if (createHash("sha256").update(String(body.code_verifier)).digest("base64url") !== f.challenge) return fail(400, "bad_code_verifier");
        this.flows.delete(String(body.auth_code));
        return this.open(f.user, f.amr);
      }
      if (grant === "id_token") {
        const t = JSON.parse(Buffer.from(String(body.id_token).split(".")[1], "base64url").toString()) as { email: string; nonce: string };
        if (body.provider !== "apple" || createHash("sha256").update(String(body.nonce)).digest("hex") !== t.nonce) return fail(400, "bad_jwt");
        return this.open(await this.user(t.email, "apple"), "oauth");
      }
      if (grant === "refresh_token") {
        const r = String(body.refresh_token);
        const s = [...this.sessions.values()].find(x => x.refresh === r || x.old.has(r));
        if (!s || !(await this.alive(s.id))) { if (s) this.sessions.delete(s.id); return fail(400, "refresh_token_not_found"); }
        if (s.refresh === r) { s.old.set(r, this.now()); s.refresh = randomUUID(); return this.tokens(s); }
        if (this.now() - s.old.get(r)! <= 10_000) return this.tokens(s);
        await this.end(s.id);   // alter Schlüssel wiederverwendet: gestohlen? Der echte Server beendet die Sitzung.
        return fail(400, "refresh_token_already_used");
      }
      return fail(400, "validation_failed");
    }
    const me = this.claims(auth);
    if (!me) return fail(401, "bad_jwt");
    if (path === "/logout") {
      for (const s of [...this.sessions.values()]) if (s.user.id === me.sub && (url.searchParams.get("scope") === "global" || s.id === me.session_id)) await this.end(s.id);
      return { status: 204 };
    }
    return fail(404, "not_found");
  }
}
/** Antwort des iPhones auf „Mit Apple anmelden“. */
export const appleAnswer = (email: string, nonce: string) => ({
  code: "apple-code",
  idToken: `h.${Buffer.from(JSON.stringify({ email, nonce: createHash("sha256").update(nonce).digest("hex") })).toString("base64url")}.s`,
});
