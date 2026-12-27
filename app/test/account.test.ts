import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { accountRpc, deleteAccount, readySession, registerAccountName, signOut } from "../src/core/account";
import { getValidSession, requestCode, startLogin, storedSession, verifyCode, type Session } from "../src/core/auth";
import { checkIn, getPlayer, oldPlayer, registerName, removeOldPlayer } from "../src/core/leaderboard";
import { setNative } from "../src/core/native";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { appleAnswer } from "./helpers/fakeAuth";
import { fakeServer, type FakeServer } from "./helpers/fakeServer";

let s: FakeServer;
beforeEach(async () => { await resetDb(); s = fakeServer(); });
afterEach(() => { setNative(null); });
const signIn = async (email = "a@example.test") => {
  s.auth.now = () => Date.now() + 61_000 * s.auth.mails.length;   // Wartezeit zwischen zwei Codes überspringen
  await requestCode(email); await verifyCode(email, s.auth.mails.at(-1)!.code); return (await readySession())!;
};
const idOf = (email: string) => s.auth.users.get(email)!.id;

test("signing in brings the account's leaderboard name onto the device", async () => {
  await signIn(); await registerAccountName("Tobias");
  await resetDb();
  await signIn();
  expect((await getPlayer())?.name).toBe("Tobias");
  expect(await getMeta("lbAge16")).toBe(true);
});

test("a name used without an account is taken over once", async () => {
  await registerName("Tobias");
  const p = (await getPlayer())!;
  await signIn();
  expect(s.players[0].user).toBe(idOf("a@example.test"));
  expect((await storedSession())?.player).toBe(p.id);
  expect(await oldPlayer()).toBeFalsy();
});

test("a second name on this device can still be deleted, and comes back after signing out", async () => {
  await signIn(); await registerAccountName("Konto");
  await signOut();
  expect(await getPlayer()).toBeNull();
  await registerName("Lokal");
  await signIn();
  expect((await getPlayer())?.name).toBe("Konto");
  expect((await oldPlayer())?.name).toBe("Lokal");
  await signOut();
  expect((await getPlayer())?.name).toBe("Lokal");
  await signIn();
  await removeOldPlayer();
  expect(s.players.map(p => p.name)).toEqual(["Konto"]);
});

test("deleting a former name that is already gone never touches the account's own entry", async () => {
  await signIn(); await registerAccountName("Konto"); await signOut();
  await registerName("Lokal"); await signIn();
  s.players = s.players.filter(p => p.name !== "Lokal");   // auf einem anderen Weg schon gelöscht
  await removeOldPlayer();
  expect(s.players.map(p => p.name)).toEqual(["Konto"]);
  expect((await getPlayer())?.name).toBe("Konto");
  expect(await oldPlayer()).toBeFalsy();
});

test("signing out everywhere ends sessions and leaderboard key in one step", async () => {
  await signIn(); await registerAccountName("Tobias");
  const key = s.players[0].secret, from = s.calls.length;
  await signOut(true);
  expect(s.calls.slice(from).map(c => c.path)).toEqual(["/rest/v1/rpc/acct_logout_all"]);   // dazwischen kann sich kein anderes Gerät einen neuen Schlüssel holen
  expect(s.players[0].secret).not.toBe(key);
  expect(s.auth.sessions.size).toBe(0);
});

test("a name that belongs to another account stays there and is not handed over", async () => {
  await registerName("Tobias");
  s.players[0].user = "jemand-anderes";
  await signIn();
  expect(s.players[0].user).toBe("jemand-anderes");
  expect((await storedSession())?.player).toBeUndefined();
  await signOut();
  expect((await getPlayer())?.name).toBe("Tobias");   // gehört dem Gerät, nicht dem abgemeldeten Konto
});

test("setting up the account is repeated when the network was gone right after signing in", async () => {
  await requestCode("a@example.test"); await verifyCode("a@example.test", s.auth.mails[0].code);
  s.offline = true;
  await expect(readySession()).rejects.toThrow("offline");
  expect((await storedSession())?.ready).toBe(false);
  s.offline = false;
  expect((await readySession())?.ready).toBe(true);
});

test("a rejected key is renewed once and the call repeated", async () => {
  const before = await signIn();
  s.next.set("/rpc/acct_load", () => new Response(JSON.stringify({ message: "JWT expired" }), { status: 401 }));
  expect(await accountRpc("acct_load", { p_rev: 0 })).toBeNull();
  expect((await storedSession())?.access).not.toBe(before.access);
});

test("signed out elsewhere: this device forgets the account and its name, but keeps the progress", async () => {
  await signIn(); await registerAccountName("Tobias");
  await putMeta("progress", { days: ["2026-12-12"] });
  s.auth.sessions.clear();
  await expect(accountRpc("acct_me")).rejects.toThrow("not_signed_in");
  expect(await storedSession()).toBeNull();
  expect(await getPlayer()).toBeNull();
  expect(await getMeta("progress")).toEqual({ days: ["2026-12-12"] });
});

test("signing out works without a network; signing out everywhere needs one and ends every session", async () => {
  await signIn(); await signIn();
  expect(s.auth.sessions.size).toBe(2);
  s.offline = true;
  await expect(signOut(true)).rejects.toThrow("offline");
  expect(await storedSession()).not.toBeNull();
  s.offline = false;
  await signOut(true);
  expect(s.auth.sessions.size).toBe(0);
  await signIn(); s.offline = true;
  await signOut();
  expect(await storedSession()).toBeNull();
});

test("a device whose secret was replaced by a sign-in elsewhere fetches a fresh one, once for all calls", async () => {
  await signIn(); await registerAccountName("Tobias");
  s.players[0].secret = "von-einem-anderen-geraet";
  const before = s.called("acct_me").length;
  await Promise.all([checkIn("2026-12-12"), checkIn("2026-12-13"), checkIn("2026-12-14")]);
  expect(s.called("acct_me").length).toBe(before + 1);
  expect((await getPlayer())?.secret).toBe(s.players[0].secret);
});

test("deleting the account removes everything on the server and keeps the progress here", async () => {
  await signIn(); await registerAccountName("Tobias"); await putMeta("syncUser", idOf("a@example.test"));
  await putMeta("progress", { days: ["2026-12-12"] });
  expect(await deleteAccount()).toEqual({ apple: false });
  expect(s.players).toEqual([]); expect(s.auth.sessions.size).toBe(0);
  expect(await getMeta("session")).toBeNull(); expect(await getMeta("syncUser")).toBeNull();
  expect(await getMeta("progress")).toEqual({ days: ["2026-12-12"] });
});

test("without a network the account is not deleted and stays signed in", async () => {
  await signIn(); s.offline = true;
  await expect(deleteAccount()).rejects.toThrow("offline");
  expect(await storedSession()).not.toBeNull();
});

const phone = (appleLogin: (nonce: string) => Promise<{ idToken: string; code: string }>) => {
  let chain: string | null = null;
  setNative({ haptic: vi.fn(), setReminder: async () => true, clearReminder: async () => undefined, askReview: () => undefined, webLogin: async () => "", appleLogin,
    vault: { get: async () => chain, set: async v => { chain = v; } } });
};
test("Apple: deleting ends the connection at Apple; if that fails the account is deleted anyway, with a hint", async () => {
  let answer = async (nonce: string) => appleAnswer("i@example.test", nonce);
  phone(n => answer(n));
  const signApple = async () => { await startLogin("apple"); await readySession(); };
  await signApple();
  expect(await deleteAccount()).toEqual({ apple: false });
  expect(s.called("apple-widerruf")[0].body).toEqual({ code: "apple-code" });
  await signApple();
  s.next.set("apple-widerruf", () => new Response("{}", { status: 502 }));
  expect(await deleteAccount()).toEqual({ apple: true });
  await signApple();
  answer = async () => { throw new Error("login_cancelled"); };
  await expect(deleteAccount()).rejects.toThrow("login_cancelled");
  expect(await getMeta<Session>("session")).not.toBeNull();
  expect(s.auth.sessions.size).toBe(1);
});

test("a server fault while linking the name is no final answer: it is linked later", async () => {
  await registerName("Tobias");
  await requestCode("a@example.test"); await verifyCode("a@example.test", s.auth.mails[0].code);
  s.next.set("/rpc/acct_claim", () => new Response("{}", { status: 429 }));
  await expect(readySession()).rejects.toThrow();
  expect((await storedSession())?.ready).toBe(false);
  await readySession();
  expect(s.players[0].user).toBe(idOf("a@example.test"));
});

test("closed right after the session ended: the next person does not get the name of the first", async () => {
  await signIn(); await registerAccountName("Anna");
  s.auth.sessions.clear();
  await putMeta("session", { ...(await storedSession())!, expiresAt: 0 });
  await getValidSession();   // stellt das Ende fest, App wird geschlossen, bevor aufgeräumt ist
  expect((await getPlayer())?.name).toBe("Anna");
  await signIn("b@example.test");
  expect(await getPlayer()).toBeNull();
  expect(s.players[0].user).toBe(idOf("a@example.test"));
  expect((await storedSession())?.player).toBeUndefined();
});

test("a call for one person is never sent for another one", async () => {
  const a = await signIn(); await signOut();
  const b = await signIn("b@example.test");
  const before = s.called("acct_save").length;
  await expect(accountRpc("acct_save", { p_data: {}, p_rev: 0 }, a.userId)).rejects.toThrow("not_signed_in");
  expect(s.called("acct_save")).toHaveLength(before);
  expect((await storedSession())?.userId).toBe(b.userId);
});

test("someone else signs in while a rejected call is being repeated: it is not repeated under their name", async () => {
  const a = await signIn();
  let other: Promise<unknown> | undefined;
  s.next.set("/rpc/acct_save", () => {
    s.auth.sessions.clear();
    other = signIn("b@example.test");
    return new Response(JSON.stringify({ message: "not_signed_in" }), { status: 400 });
  });
  await expect(accountRpc("acct_save", { p_data: { von: "a" }, p_rev: 0 }, a.userId)).rejects.toThrow("not_signed_in");
  await other;
  expect(s.progress.size).toBe(0);
  expect((await storedSession())?.email).toBe("b@example.test");
});

test("signing out never ends the session of someone who signed in meanwhile", async () => {
  await signIn();
  s.next.set("/logout", async () => { await signIn("b@example.test"); return new Response(null, { status: 204 }); });
  await signOut();
  expect((await storedSession())?.email).toBe("b@example.test");
});
