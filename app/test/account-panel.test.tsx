import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setAccountProviders } from "../src/core/auth";
import { syncChoice } from "../src/core/sync";
import { putMeta, putState, resetDb } from "../src/data/db";
import { AccountPanel } from "../src/ui/components/AccountPanel";
import { createEmptyCard } from "ts-fsrs";
import { fakeServer, type FakeServer } from "./helpers/fakeServer";

let s: FakeServer;
beforeEach(async () => { await resetDb(); s = fakeServer(); syncChoice.value = false; setAccountProviders(["apple", "google", "email"]); });
afterEach(() => { setAccountProviders([]); vi.restoreAllMocks(); });
const button = (name: string | RegExp) => screen.findByRole("button", { name }) as Promise<HTMLButtonElement>;
const confirmAge = async () => fireEvent.click(await screen.findByLabelText(/mindestens 16 Jahre/));

test("without configured sign-ins no account is offered", async () => {
  setAccountProviders([]);
  render(<AccountPanel />);
  expect(screen.queryByText(/mindestens 16/)).toBeNull();
});

test("every sign-in needs the minimum age first, Apple comes before Google", async () => {
  render(<AccountPanel />);
  const names = ["Mit Apple anmelden", "Mit Google anmelden", "Mit E-Mail anmelden"];
  for (const n of names) expect((await button(n)).disabled).toBe(true);
  expect(screen.getByText("Unter 16 nutzt du Zugzy ohne Konto.")).toBeTruthy();
  await confirmAge();
  for (const n of names) expect((await button(n)).disabled).toBe(false);
  expect(screen.getAllByRole("button").map(b => b.textContent)).toEqual(names);
});

async function mailSignIn() {
  await confirmAge();
  fireEvent.click(await button("Mit E-Mail anmelden"));
  fireEvent.input(await screen.findByLabelText("E-Mail"), { target: { value: "a@example.test" } });
  fireEvent.click(await button("Code senden"));
  return screen.findByLabelText(/Code aus der E-Mail/);
}

test.each([6, 8])("signing in by e-mail with a %i-digit code, then signing out", async n => {
  s.auth.codeLength = n;
  render(<AccountPanel />);
  const field = await mailSignIn();
  fireEvent.input(field, { target: { value: "12" } });
  expect((await button("Anmelden")).disabled).toBe(true);
  fireEvent.input(field, { target: { value: s.auth.mails[0].code } });
  fireEvent.click(await button("Anmelden"));
  expect(await screen.findByText("a@example.test")).toBeTruthy();
  fireEvent.click(await button("Abmelden"));
  expect(await button("Mit Apple anmelden")).toBeTruthy();
});

test("a wrong code and a too early second code are explained in plain words", async () => {
  render(<AccountPanel />);
  const field = await mailSignIn();
  fireEvent.input(field, { target: { value: s.auth.mails[0].code === "000000" ? "111111" : "000000" } });
  fireEvent.click(await button("Anmelden"));
  expect((await screen.findByRole("alert")).textContent).toBe("Der Code stimmt nicht oder ist abgelaufen.");
  fireEvent.click(await button("Neuen Code senden"));
  await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/Warte kurz/));
  fireEvent.click(await button("Andere Adresse"));
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
});

test("own progress on this device: merging is asked for", async () => {
  s.auth.users.set("a@example.test", { id: "u1", email: "a@example.test", providers: ["email"] });
  s.progress.set("u1", { rev: 1, data: { kind: "muster-trainer-backup", version: 2, states: [], cards: [], settings: {}, progress: { days: [] } } });
  await putState("aaaaaaaaaaaa", createEmptyCard(new Date()) as never);
  await putMeta("progress", { days: ["2026-12-12"] });
  render(<AccountPanel />);
  fireEvent.input(await mailSignIn(), { target: { value: s.auth.mails[0].code } });
  fireEvent.click(await button("Anmelden"));
  expect(await button("Zusammenführen")).toBeTruthy();
});

test("deleting the account asks first", async () => {
  render(<AccountPanel />);
  fireEvent.input(await mailSignIn(), { target: { value: s.auth.mails[0].code } });
  fireEvent.click(await button("Anmelden"));
  const ask = vi.fn(() => false); vi.stubGlobal("confirm", ask);
  fireEvent.click(await button("Konto löschen"));
  expect(ask).toHaveBeenCalled(); expect(s.called("acct_delete")).toHaveLength(0);
  ask.mockReturnValue(true);
  fireEvent.click(await button("Konto löschen"));
  expect(await button("Mit Apple anmelden")).toBeTruthy();
  expect(s.called("acct_delete")).toHaveLength(1);
  vi.unstubAllGlobals();
});
