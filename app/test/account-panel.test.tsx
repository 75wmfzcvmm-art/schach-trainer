import { fireEvent, render, screen } from "@testing-library/preact";
import { beforeEach, expect, test } from "vitest";
import { setAccountsEnabled } from "../src/core/account";
import { setLeaderboardConfig } from "../src/core/leaderboard";
import { resetDb } from "../src/data/db";
import { AccountPanel } from "../src/ui/components/AccountPanel";

beforeEach(async () => { await resetDb(); setLeaderboardConfig({ url: "https://test.supabase.co", key: "anon" }); });

test("without the accounts switch no sign-in is offered", async () => {
  setAccountsEnabled(false);
  render(<AccountPanel />);
  expect(screen.queryByText(/mindestens 16/)).toBeNull();
});

test("the code can only be requested after confirming the minimum age", async () => {
  setAccountsEnabled(true);
  render(<AccountPanel />);
  const send = await screen.findByRole("button", { name: "Code senden" });
  expect((send as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByText("Unter 16 kannst du die App ohne Konto und ohne Rangliste nutzen.")).toBeTruthy();
  fireEvent.click(screen.getByLabelText(/mindestens 16 Jahre/));
  fireEvent.input(screen.getByLabelText(/E-Mail/), { target: { value: "a@b.de" } });
  expect((screen.getByRole("button", { name: "Code senden" }) as HTMLButtonElement).disabled).toBe(false);
  setAccountsEnabled(false);
});
