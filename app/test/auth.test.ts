/** Anmelden: gute Wege und vor allem die Wege, die ein Angreifer oder ein schlechtes Netz nimmt. */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { accountProviders, completeLogin, getValidSession, requestCode, setAccountProviders, startLogin, storedSession, takeLoginReturn, verifyCode, type Session } from "../src/core/auth";
import { setNative, type Native } from "../src/core/native";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { appleAnswer } from "./helpers/fakeAuth";
import { fakeServer, type FakeServer } from "./helpers/fakeServer";

let s: FakeServer;
beforeEach(async () => { await resetDb(); s = fakeServer(); setAccountProviders(["apple", "google", "email"]); history.replaceState(null, "", "/"); });
afterEach(() => { setNative(null); setAccountProviders([]); vi.restoreAllMocks(); });

const byMail = async (email = "a@example.test") => { await requestCode(email); await verifyCode(email, s.auth.mails.at(-1)!.code); };
const expire = async () => putMeta("session", { ...(await getMeta<Session>("session"))!, expiresAt: Date.now() - 1 });
/** Bis zur Anmeldeseite gehen; liefert die Adresse, die der Browser öffnen würde. */
async function leave(provider: "google" | "apple" = "google"): Promise<URL> {
  const assign = vi.spyOn(location, "assign").mockImplementation(() => undefined);
  await startLogin(provider);
  return new URL(String(assign.mock.calls.at(-1)![0]));
}
const comeBack = async (to: URL) => { history.replaceState(null, "", new URL((await s.auth.handle(to, {})).location!).href.replace(location.origin, "")); return takeLoginReturn(); };

test("only configured sign-ins are offered", () => {
  setAccountProviders([]); expect(accountProviders()).toEqual([]);
  setAccountProviders(["email"]); expect(accountProviders()).toEqual(["email"]);
});

test("e-mail: the right code signs in once, wrong or used codes never do", async () => {
  await requestCode(" a@example.test ");
  const { code } = s.auth.mails[0];
  await expect(verifyCode("a@example.test", code === "000000" ? "111111" : "000000")).rejects.toThrow("otp_expired");
  await expect(verifyCode("b@example.test", code)).rejects.toThrow("otp_expired");
  expect(await storedSession()).toBeNull();
  await verifyCode("a@example.test", code);
  expect(await storedSession()).toMatchObject({ email: "a@example.test", providers: ["email"], ready: false });
  await expect(verifyCode("a@example.test", code)).rejects.toThrow("otp_expired");
});

test("google: signs in through PKCE, the address holds no code afterwards", async () => {
  const to = await leave();
  expect(to.searchParams.get("redirect_to")).toBe(`${location.origin}/`);
  expect(to.href).not.toContain((await getMeta<{ verifier: string }>("login"))!.verifier);
  const back = await comeBack(to);
  expect(location.href).not.toContain("code=");
  await completeLogin(back!);
  expect((await storedSession())?.email).toBe("g@example.test");
  expect(await getMeta("login")).toBeNull();
});

test("a code from someone else's sign-in is refused (login CSRF)", async () => {
  const attacker = await comeBack(await leave());
  await leave();   // die Person hier beginnt eine eigene Anmeldung, bekommt aber den Code des Angreifers untergeschoben
  await expect(completeLogin(attacker!)).rejects.toThrow("bad_code_verifier");
  expect(await storedSession()).toBeNull();
});

test("a return without a started sign-in never reaches the server", async () => {
  history.replaceState(null, "", "/?code=untergeschoben");
  await expect(completeLogin(takeLoginReturn()!)).rejects.toThrow("login_expired");
  expect(s.called("grant_type=pkce")).toHaveLength(0);
});

test("a started sign-in expires after ten minutes and a return works only once", async () => {
  const back = await comeBack(await leave());
  await putMeta("login", { ...(await getMeta<object>("login")), at: Date.now() - 11 * 60_000 });
  await expect(completeLogin(back!)).rejects.toThrow("login_expired");
  const again = await comeBack(await leave());
  await completeLogin(again!);
  await expect(completeLogin(again!)).rejects.toThrow("login_expired");
});

test("cancelling at Google is no error message, and signing in later still works", async () => {
  s.auth.person = null;
  const back = await comeBack(await leave());
  expect(location.href).not.toContain("error");
  await expect(completeLogin(back!)).rejects.toThrow("login_cancelled");
});

test("a normal start is no sign-in return and keeps the address", () => {
  history.replaceState(null, "", "/#/settings");
  expect(takeLoginReturn()).toBeNull();
  expect(location.hash).toBe("#/settings");
});

test("an expiring session renews once, even when many calls need it at the same time", async () => {
  await byMail();
  const before = (await storedSession())!.access;
  await expire();
  const all = await Promise.all(Array.from({ length: 5 }, () => getValidSession()));
  expect(new Set(all.map(x => x!.access)).size).toBe(1);
  expect(all[0]!.access).not.toBe(before);
  expect(s.called("grant_type=refresh_token")).toHaveLength(1);
});

test("no network or a server fault does not sign anyone out", async () => {
  await byMail(); await expire();
  s.offline = true;
  await expect(getValidSession()).rejects.toThrow("offline");
  s.offline = false;
  for (const bad of [() => new Response("<html>", { status: 503 }), () => new Response("{}", { status: 429 }), () => new Response("<html>", { status: 200 })]) {
    s.next.set("grant_type=refresh_token", bad);
    await expect(getValidSession()).rejects.toThrow("offline");
  }
  expect((await getValidSession())?.email).toBe("a@example.test");
});

test("a session ended on the server signs out here", async () => {
  await byMail(); await expire();
  s.auth.sessions.clear();
  expect(await getValidSession()).toBeNull();
  expect(await getMeta("session")).toBeNull();
});

test("another tab renewed first (old browser without locks): this tab stays signed in", async () => {
  await byMail(); await expire();
  const old = (await getMeta<Session>("session"))!;
  s.next.set("grant_type=refresh_token", () => {
    void putMeta("session", { ...old, access: "neu", refresh: "neu", expiresAt: Date.now() + 3_600_000 });   // der andere Tab
    return new Response(JSON.stringify({ error_code: "refresh_token_already_used" }), { status: 400 });
  });
  expect((await getValidSession())?.access).toBe("neu");
  expect(await getMeta("sessionEnded")).toBeFalsy();
});

describe("iPhone", () => {
  let chain: string | null;
  const phone = (over: Partial<Native> = {}): Native => ({
    haptic: vi.fn(), setReminder: vi.fn(async () => true), clearReminder: vi.fn(async () => undefined), askReview: vi.fn(),
    appleLogin: async nonce => appleAnswer("i@example.test", nonce),
    webLogin: async url => (await s.auth.handle(new URL(url), {})).location!,
    vault: { get: async () => chain, set: async v => { chain = v; } },
    ...over,
  });
  beforeEach(() => { chain = null; setNative(phone()); });

  test("keys are kept in the keychain, not in the app database", async () => {
    await startLogin("apple");
    const { access, refresh } = (await storedSession())!;
    expect(chain).toContain(refresh);
    const stored = JSON.stringify(await getMeta("session"));
    expect(stored).not.toContain(access); expect(stored).not.toContain(refresh);
  });

  test("a keychain left over from another person or an earlier install is not used", async () => {
    await startLogin("apple");
    await putMeta("session", { ...(await getMeta<Session>("session"))!, userId: "jemand-anderes" });
    expect(await storedSession()).toBeNull();
    await putMeta("session", null);
    expect(await storedSession()).toBeNull();
  });

  test("an Apple answer for a different sign-in is refused", async () => {
    setNative(phone({ appleLogin: async () => appleAnswer("i@example.test", "fremd") }));
    await expect(startLogin("apple")).rejects.toThrow("bad_jwt");
    expect(await storedSession()).toBeNull();
  });

  test("google returns to the app, cancelling changes nothing", async () => {
    await startLogin("google");
    expect((await storedSession())?.email).toBe("g@example.test");
    setNative(phone({ webLogin: async () => { throw new Error("login_cancelled"); } }));
    await expect(startLogin("google")).rejects.toThrow("login_cancelled");
    expect((await storedSession())?.email).toBe("g@example.test");
  });
});
