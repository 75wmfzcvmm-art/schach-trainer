import { beforeEach, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { deleteAccount, readySession, signOut } from "../src/core/account";
import { requestCode, setAccountProviders, verifyCode } from "../src/core/auth";
import { exportBackup } from "../src/core/backup";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../src/core/settings";
import { syncChoice, syncedIn, syncNow } from "../src/core/sync";
import { getMeta, getStates, putMeta, putState, resetDb } from "../src/data/db";
import { fakeServer, type FakeServer } from "./helpers/fakeServer";

let s: FakeServer;
beforeEach(async () => { await resetDb(); s = fakeServer(); setAccountProviders(["email"]); syncChoice.value = false; });
const signIn = async (email = "a@example.test") => {
  s.auth.now = () => Date.now() + 61_000 * s.auth.mails.length;
  await requestCode(email); await verifyCode(email, s.auth.mails.at(-1)!.code); await readySession(); return s.auth.users.get(email)!.id;
};
const learn = (id: string, day = "2026-12-20") => putState(id, { ...createEmptyCard(new Date(day)), last_review: new Date(day), lastResult: "correct", introduced: new Date(day) });
const cloud = (uid: string) => s.progress.get(uid) as { rev: number; data: { states: [string, unknown][]; settings: typeof DEFAULT_SETTINGS } } | undefined;
const ids = async () => [...(await getStates()).keys()].sort();
const A = "aaaaaaaaaaaa", B = "bbbbbbbbbbbb", C = "cccccccccccc";

test("without an account nothing leaves the device", async () => {
  await learn(A); await syncNow({ pull: true });
  expect(s.calls).toEqual([]);
});

test("the first sign-in uploads the progress, without the leaderboard secret or blocked players", async () => {
  await learn(A); await putMeta("player", { id: "x", secret: "geheim", name: "Ich" });
  const uid = await signIn(); await syncNow();
  const text = JSON.stringify(cloud(uid)!.data);
  expect(text).toContain(A);
  for (const no of ["geheim", "player", "blockiert", "refresh", "access"]) expect(text).not.toContain(no);
  expect(await getMeta("lastBackup")).toBeTruthy();
});

test("nothing is uploaded twice", async () => {
  await learn(A); await signIn(); await syncNow(); await syncNow(); await syncNow({ pull: true });
  expect(s.called("acct_save")).toHaveLength(1);
});

test("a new device gets the progress without a question", async () => {
  await learn(A); await signIn(); await syncNow();
  await resetDb(); const before = syncedIn.value;
  await signIn(); await syncNow({ pull: true });
  expect(await ids()).toEqual([A]); expect(syncedIn.value).toBe(before + 1); expect(syncChoice.value).toBe(false);
});

test("a device with its own progress asks before merging", async () => {
  await learn(A); const uid = await signIn(); await syncNow();
  await resetDb(); await learn(B); await signIn(); await syncNow({ pull: true });
  expect(syncChoice.value).toBe(true);
  expect(await ids()).toEqual([B]); expect(cloud(uid)!.rev).toBe(1);
  await syncNow({ merge: true });
  expect(syncChoice.value).toBe(false);
  expect(await ids()).toEqual([A, B]); expect(cloud(uid)!.data.states.map(e => e[0]).sort()).toEqual([A, B]);
});

test("another person signing in on this device never gets the first person's progress unasked", async () => {
  await learn(A); await signIn(); await syncNow(); await signOut();
  const other = await signIn("b@example.test"); await syncNow({ pull: true });
  expect(syncChoice.value).toBe(true); expect(cloud(other)).toBeUndefined();
  await signOut(); await syncNow();
  expect(syncChoice.value).toBe(false);
});

test("two devices learning at the same time lose nothing", async () => {
  await learn(A); const uid = await signIn(); await syncNow();
  const mine = cloud(uid)!;   // das andere Gerät sichert Karte B
  s.progress.set(uid, { rev: mine.rev + 1, data: { ...mine.data, states: [...mine.data.states, [B, mine.data.states[0][1]]] } });
  await learn(C); await syncNow();
  expect(await ids()).toEqual([A, B, C]);
  expect(cloud(uid)!.data.states.map(e => e[0]).sort()).toEqual([A, B, C]);
});

test("settings: a change here wins over an older one from the account, otherwise the account wins", async () => {
  await learn(A); await saveSettings({ ...DEFAULT_SETTINGS, dailyGoal: 20 }); const uid = await signIn(); await syncNow();
  const other = (dailyGoal: number) => { const c = cloud(uid)!; s.progress.set(uid, { rev: c.rev + 1, data: { ...c.data, settings: { ...c.data.settings, dailyGoal } } }); };
  other(40); await syncNow({ pull: true });
  expect((await loadSettings()).dailyGoal).toBe(40);
  await saveSettings({ ...(await loadSettings()), dailyGoal: 15 });
  other(60); await syncNow({ pull: true });
  expect((await loadSettings()).dailyGoal).toBe(15);
  expect(cloud(uid)!.data.settings.dailyGoal).toBe(15);
});

test("a failed upload does not count as a backup and is made up for later", async () => {
  await learn(A); const uid = await signIn(); s.offline = true; await syncNow();
  expect(await getMeta("lastBackup")).toBeFalsy();
  s.offline = false; await syncNow();
  expect(cloud(uid)?.rev).toBe(1);
});

test("after deleting the account nothing is uploaded again", async () => {
  await learn(A); const uid = await signIn(); await syncNow(); await deleteAccount(); await learn(B); await syncNow();
  expect(cloud(uid)).toBeUndefined();
});

test("a backup file holds no keys and, once linked to the account, no leaderboard secret", async () => {
  await putMeta("player", { id: "x", secret: "geheim", name: "Ich" });
  expect(await (await exportBackup()).text()).toContain("geheim");   // ohne Konto der einzige Weg, den Namen mitzunehmen
  await signIn(); s.players.push({ id: "y", secret: "geheim2", name: "Konto", user: [...s.auth.users.values()][0].id });
  const { accountPlayer } = await import("../src/core/account");
  await accountPlayer(); await putMeta("session", { ...(await getMeta<object>("session")), player: "y" });
  const text = await (await exportBackup()).text();
  for (const no of [(await getMeta<{ secret: string }>("player"))!.secret, (await getMeta<{ refresh: string }>("session"))!.refresh]) expect(text).not.toContain(no);
});

test("another person signs in between loading and saving: the first person's progress never reaches their account", async () => {
  await learn(A); await signIn(); await syncNow(); await learn(B);
  let other = "";
  s.next.set("/rpc/acct_load", async () => {
    await signOut(); other = await signIn("b@example.test");
    s.progress.set(other, { rev: 1, data: "gehört b" });   // gleiche Versionsnummer: Das Speichern würde sonst durchgehen
    return new Response(JSON.stringify({ rev: 1 }), { status: 200 });
  });
  await syncNow({ pull: true });
  expect(s.progress.get(other)).toEqual({ rev: 1, data: "gehört b" });
});

test("another person signs in while saving: their progress is not mixed in unasked", async () => {
  await learn(A); const first = await signIn(); await syncNow(); await signOut();
  const other = await signIn("b@example.test");
  s.progress.set(other, { rev: 7, data: { ...cloud(first)!.data, states: [[C, cloud(first)!.data.states[0][1]]] } });
  await signOut(); await signIn(); await learn(B);
  s.next.set("/rpc/acct_save", async () => {
    await signOut(); await signIn("b@example.test");
    return new Response(JSON.stringify({ message: "conflict" }), { status: 400 });
  });
  await syncNow();
  expect(await ids()).toEqual([A, B]);
  expect(cloud(other)!.rev).toBe(7);
});

test("bought figures alone count as progress: signing in asks before they reach someone else's account", async () => {
  await signIn(); await syncNow(); await signOut();
  await putMeta("skins", { owned: ["pawn-knappe"], worn: {} });
  const other = await signIn("b@example.test"); await syncNow({ pull: true });
  expect(syncChoice.value).toBe(true); expect(cloud(other)).toBeUndefined();
});
