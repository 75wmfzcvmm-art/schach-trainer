import { beforeEach, expect, test, vi } from "vitest";
import { deleteAccount, getValidSession, reportPlayer, requestCode, signOut, verifyCode } from "../src/core/account";
import { registerName, setLeaderboardConfig, setLeaderboardFetcher } from "../src/core/leaderboard";
import { getMeta, putMeta, resetDb } from "../src/data/db";

let calls: string[];
let me: unknown = null;
beforeEach(async () => {
  await resetDb(); calls = []; me = null;
  setLeaderboardConfig({ url: "https://test.supabase.co", key: "anon" });
  setLeaderboardFetcher(vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const path = String(url); calls.push(path);
    const body = JSON.parse(String(init?.body ?? "{}"));
    const ok = (v: unknown) => new Response(JSON.stringify(v), { status: 200 });
    if (path.endsWith("/auth/v1/otp")) return ok({});
    if (path.endsWith("/auth/v1/verify")) return ok({ access_token: "access", refresh_token: "refresh", expires_in: 3600, user: { id: "uid", email: body.email } });
    if (path.includes("grant_type=refresh_token")) return ok({ access_token: "new-access", refresh_token: "new-refresh", expires_in: 3600 });
    if (path.includes("/rpc/acct_me")) return ok(me);
    if (path.includes("/rpc/acct_claim")) return ok({ id: body.p_id, name: "Tobias" });
    if (path.includes("/rpc/acct_report")) return ok(null);
    if (path.includes("/rpc/acct_delete")) return ok(null);
    if (path.includes("/rpc/lb_register")) return ok({ id: "pid", secret: "secret" });
    return ok(null);
  }));
});

test("requests and verifies a code, then stores the session and account player", async () => {
  me = { id: "p1", secret: "sec", name: "Tobias" };
  await requestCode("t@example.test"); await verifyCode("t@example.test", "123456");
  expect(calls[0]).toContain("/auth/v1/otp");
  expect(await getMeta("session")).toMatchObject({ access: "access", refresh: "refresh", email: "t@example.test", userId: "uid" });
  expect(await getMeta("player")).toEqual(me);
});

test("renews an expiring access token", async () => {
  await putMeta("session", { access: "old", refresh: "refresh", expiresAt: Date.now() + 10_000, email: "t@example.test", userId: "uid" });
  expect((await getValidSession())?.access).toBe("new-access");
  expect(calls.some(c => c.includes("grant_type=refresh_token"))).toBe(true);
});

test("claims a locally stored anonymous player at first sign-in", async () => {
  await registerName("Tobias");
  await verifyCode("t@example.test", "123456");
  expect(calls.some(c => c.includes("/rpc/acct_claim"))).toBe(true);
  expect(await getMeta("player")).toMatchObject({ id: "pid", name: "Tobias" });
});

test("signing out keeps local progress; deletion calls the account RPC and clears player", async () => {
  await verifyCode("t@example.test", "123456");
  await putMeta("progress", { days: ["2026-12-12"] });
  await signOut();
  expect(await getMeta("progress")).toEqual({ days: ["2026-12-12"] });
  await verifyCode("t@example.test", "123456");
  await deleteAccount();
  expect(calls.some(c => c.includes("/rpc/acct_delete"))).toBe(true);
  expect(await getMeta("session")).toBeNull();
});

test("reports a player with the selected reason", async () => {
  await verifyCode("t@example.test", "123456");
  await reportPlayer("other", "offensive");
  expect(calls.some(c => c.includes("/rpc/acct_report"))).toBe(true);
});

test("a device whose secret was replaced by a sign-in elsewhere fetches a fresh one and retries", async () => {
  await verifyCode("a@b.de", "123456");
  await putMeta("player", { id: "pid", secret: "old", name: "Tobias" });
  me = { id: "pid", secret: "fresh", name: "Tobias" };
  const seen: string[] = [];
  setLeaderboardFetcher(vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const path = String(url); const body = JSON.parse(String(init?.body ?? "{}"));
    if (path.includes("/rpc/acct_me")) return new Response(JSON.stringify(me), { status: 200 });
    if (path.includes("/rpc/lb_check_in")) { seen.push(body.p_secret); return body.p_secret === "fresh" ? new Response("1", { status: 200 }) : new Response(JSON.stringify({ message: "not_allowed" }), { status: 400 }); }
    return new Response("null", { status: 200 });
  }));
  const { checkIn } = await import("../src/core/leaderboard");
  await checkIn("2026-12-12");
  expect(seen).toEqual(["old", "fresh"]);
  expect((await getMeta<{ secret: string }>("player"))?.secret).toBe("fresh");
});

test("progress is uploaded only with a session", async () => {
  const { pushNow } = await import("../src/core/sync");
  await pushNow();
  expect(calls.some(c => c.includes("user_progress"))).toBe(false);
  await verifyCode("a@b.de", "123456");
  await pushNow();
  expect(calls.some(c => c.endsWith("/rest/v1/user_progress"))).toBe(true);
});
