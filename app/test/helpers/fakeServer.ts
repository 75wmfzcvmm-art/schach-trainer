/** Supabase für Tests im Speicher: FakeAuth plus die Funktionen aus supabase/account.sql (das echte SQL prüft scripts/test_leaderboard_sql.mjs). */
import { randomUUID } from "node:crypto";
import { setLeaderboardConfig, setLeaderboardFetcher } from "../../src/core/leaderboard";
import { FakeAuth } from "./fakeAuth";

interface P { id: string; secret: string; name: string; user: string | null }
export function fakeServer() {
  const auth = new FakeAuth([`${location.origin}/`, "app.zugzy://login"]);
  const server = {
    auth, calls: [] as { path: string; body: Record<string, unknown>; auth: string }[],
    players: [] as P[], started: new Set<string>(), progress: new Map<string, { data: unknown; rev: number }>(),
    /** Alles antwortet mit „kein Netz“. */
    offline: false,
    /** Einmaliges Verhalten je Pfad, z. B. Störung. */
    next: new Map<string, () => Response | Promise<Response>>(),
    called: (part: string) => server.calls.filter(c => c.path.includes(part)),
    addPlayer: (name: string, user: string | null = null): P => { const p = { id: randomUUID(), secret: randomUUID(), name, user }; server.players.push(p); return p; },
    rpc(fn: string, b: Record<string, unknown>, claims: Record<string, unknown> | null): unknown {
      const fail = (m: string): never => { throw new Error(m); };
      const byKey = () => server.players.find(p => p.id === b.p_id && p.secret === b.p_secret) ?? fail("not_allowed");
      if (fn.startsWith("acct_")) {
        if (!claims || !auth.sessions.has(String(claims.session_id))) fail("not_signed_in");
        const uid = String(claims!.sub), mine = server.players.find(p => p.user === uid), saved = server.progress.get(uid);
        switch (fn) {
          case "acct_start": server.started.add(uid); return null;
          case "acct_me": if (!mine) return null; mine.secret = randomUUID(); return { id: mine.id, secret: mine.secret, name: mine.name };
          case "acct_register": { if (mine) fail("already_has_player"); if (server.players.some(p => p.name === b.p_name)) fail("name_taken"); const p = server.addPlayer(String(b.p_name), uid); return { id: p.id, secret: p.secret }; }
          case "acct_claim": { if (!server.started.has(uid)) fail("age_required"); if (mine) fail("already_has_player"); const p = server.players.find(x => x.id === b.p_id && x.secret === b.p_secret); if (!p) return fail("not_allowed"); if (p.user) fail("player_taken"); p.user = uid; return { id: p.id, name: p.name }; }
          case "acct_load": return !saved ? null : saved.rev === b.p_rev ? { rev: saved.rev } : { rev: saved.rev, data: structuredClone(saved.data) };
          case "acct_save": if ((saved?.rev ?? 0) !== b.p_rev) fail("conflict"); if ("player" in (b.p_data as object)) fail("progress_invalid"); server.progress.set(uid, { data: structuredClone(b.p_data), rev: Number(b.p_rev) + 1 }); return Number(b.p_rev) + 1;
          case "acct_logout_all": if (mine) mine.secret = randomUUID(); for (const x of [...auth.sessions.values()]) if (x.user.id === uid) auth.sessions.delete(x.id); return null;
          case "acct_delete": server.players = server.players.filter(p => p.user !== uid); server.progress.delete(uid); for (const s of [...auth.sessions.values()]) if (s.user.id === uid) auth.sessions.delete(s.id); return null;
        }
      }
      if (fn === "lb_register") { if (server.players.some(p => p.name === b.p_name)) fail("name_taken"); const p = server.addPlayer(String(b.p_name)); return { id: p.id, secret: p.secret }; }
      if (fn === "lb_remove") { byKey(); server.players = server.players.filter(p => p.id !== b.p_id); return null; }
      if (fn === "lb_check_in") { byKey(); return 1; }
      return null;
    },
  };
  setLeaderboardConfig({ url: "https://test.supabase.co", key: "anon" });
  setLeaderboardFetcher(async (input, init) => {
    const url = new URL(String(input)), body = JSON.parse(String(init?.body ?? "{}")), bearer = new Headers(init?.headers).get("Authorization") ?? "";
    server.calls.push({ path: url.pathname + url.search, body, auth: bearer });
    if (server.offline) throw new TypeError("Failed to fetch");
    const special = [...server.next.keys()].find(k => (url.pathname + url.search).includes(k));
    if (special) { const r = server.next.get(special)!; server.next.delete(special); return r(); }
    const json = (v: unknown, status = 200) => new Response(status === 204 ? null : JSON.stringify(v ?? null), { status });
    if (url.pathname.startsWith("/auth/")) { const r = await auth.handle(url, body, bearer); return json(r.json, r.status); }
    if (url.pathname.startsWith("/functions/")) return json({ ok: true });
    const claims = auth.claims(bearer);
    if (!claims && bearer !== "Bearer anon") return json({ code: "PGRST303", message: "JWT expired" }, 401);
    try { return json(server.rpc(url.pathname.split("/").pop()!, body, claims)); } catch (e) { return json({ code: "P0001", message: (e as Error).message }, 400); }
  });
  return server;
}
export type FakeServer = ReturnType<typeof fakeServer>;
