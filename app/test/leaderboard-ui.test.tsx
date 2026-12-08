import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import { exportBackup, importBackup } from "../src/core/backup";
import { dayKey } from "../src/core/progress";
import { getPlayer, registerName, setLeaderboardConfig, setLeaderboardFetcher } from "../src/core/leaderboard";
import type { Card } from "../src/core/types";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { LeaderboardCard } from "../src/ui/components/Leaderboard";
import { SettingsScreen } from "../src/ui/screens/Settings";
import { trainDeps } from "../src/ui/training";

const days = new Map<string, Set<string>>();
const names = new Map<string, string>();
function serve() {
  setLeaderboardFetcher(vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const fn = String(url).split("/rpc/")[1];
    const b = JSON.parse(String(init?.body ?? "{}"));
    const ok = (v: unknown) => new Response(JSON.stringify(v), { status: 200 });
    if (fn === "lb_register") {
      if ([...names.values()].includes(b.p_name)) return new Response(JSON.stringify({ message: "name_taken" }), { status: 400 });
      const id = `id-${names.size + 1}`; names.set(id, b.p_name); days.set(id, new Set()); return ok({ id, secret: "s" });
    }
    if (fn === "lb_check_in") { days.get(b.p_id)!.add(b.p_day); return ok(days.get(b.p_id)!.size); }
    if (fn === "lb_remove") { names.delete(b.p_id); return ok(null); }
    if (fn === "lb_top") {
      return ok([{ rank: 1, name: "Gegnerin", combo: 42, streak: 9, me: false },
        ...[...names.entries()].map(([id, n]) => ({ rank: 2, name: n, combo: 12, streak: days.get(id)!.size, me: id === b.p_id }))]);
    }
    return ok(null);
  }));
}

beforeEach(async () => {
  await resetDb();
  days.clear(); names.clear();
  serve();
  setLeaderboardConfig({ url: "https://test.supabase.co", key: "public-key" });
});

test("without access data the leaderboard card is not shown", () => {
  setLeaderboardConfig({ url: undefined, key: undefined });
  const { container } = render(<LeaderboardCard />);
  expect(container.textContent).toBe("");
});

test("first you pick a name, then you see the ranking with your own row", async () => {
  render(<LeaderboardCard />);
  const input = await screen.findByLabelText("Dein Name für die Rangliste");
  fireEvent.input(input, { target: { value: "ab" } });
  fireEvent.click(screen.getByRole("button", { name: "Mitmachen" }));
  expect(await screen.findByText(/3 bis 20 Zeichen/)).toBeTruthy();
  fireEvent.input(input, { target: { value: "Tobias" } });
  fireEvent.click(screen.getByRole("button", { name: "Mitmachen" }));
  expect(await screen.findByText("Gegnerin")).toBeTruthy();
  expect(screen.getByText("Tobias").closest(".lb-row")!.className).toContain("lb-row--me");
  expect(screen.getByText("Gegnerin").closest(".lb-row")!.textContent).toContain("42");
  expect(screen.getByText(/Karten in Folge/)).toBeTruthy();
});

test("a solved card reports today's training to the leaderboard", async () => {
  await registerName("Tobias");
  const deps = await trainDeps();
  await deps.grade(example.cards[0] as Card, "correct", 1000);
  await waitFor(() => expect(days.get("id-1")).toEqual(new Set([dayKey(new Date())])));
});

test("settings show the name and let you leave the leaderboard", async () => {
  await registerName("Tobias");
  vi.stubGlobal("confirm", () => true);   // Sicherheitsabfrage „Wirklich löschen?“ bestätigen
  render(<SettingsScreen />);
  expect(await screen.findByText("Tobias")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Aus der Rangliste löschen" }));
  await waitFor(async () => expect(await getPlayer()).toBeFalsy());
});

test("the backup keeps your leaderboard identity", async () => {
  const me = await registerName("Tobias");
  const blob = await exportBackup();
  await putMeta("player", null);
  await importBackup(JSON.parse(await blob.text()));
  expect(await getMeta("player")).toEqual(me);
});
