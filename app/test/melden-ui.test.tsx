import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { setLeaderboardConfig, setLeaderboardFetcher } from "../src/core/leaderboard";
import { blockiere, blockierte } from "../src/core/melden";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { NamePicker } from "../src/ui/components/Leaderboard";
import { LeagueView } from "../src/ui/components/League";
import { ProfilBlatt } from "../src/ui/components/Profil";
import { RankingScreen } from "../src/ui/screens/Ranking";

let calls: { fn: string; body: Record<string, any> }[] = [];
let profileMe = false;
let topRows: Record<string, unknown>[] = [];
let standings: Record<string, unknown>[] = [];
let failReport: string | null = null;
let gate: Promise<void> | null = null;
let release: () => void = () => {};

const ok = (v: unknown) => new Response(JSON.stringify(v), { status: 200 });
const err = (message: string) => new Response(JSON.stringify({ message }), { status: 400 });

beforeEach(async () => {
  await resetDb();
  blockierte.value = [];
  calls = [];
  profileMe = false;
  failReport = null;
  gate = null;
  release = () => {};
  topRows = [
    { id: "g-1", rank: 1, name: "Gegnerin", combo: 42, blitze: 900, streak: 9, me: false },
    { id: "me-1", rank: 2, name: "Tobias", combo: 12, blitze: 150, streak: 3, me: true },
  ];
  standings = [
    { id: "p-1", rank: 1, name: "Lena-K", points: 820, me: false, zone: "up" },
    { id: "me-1", rank: 2, name: "Tobias", points: 640, me: true, zone: null },
    { id: "p-3", rank: 3, name: "Rochade", points: 120, me: false, zone: "down" },
  ];
  setLeaderboardConfig({ url: "https://test.supabase.co", key: "public-key" });
  setLeaderboardFetcher(vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const fn = String(url).split("/rpc/")[1];
    const body = JSON.parse(String(init?.body ?? "{}"));
    calls.push({ fn, body });
    if (fn === "lb_report_name") {
      if (gate) await gate;
      return failReport ? err(failReport) : ok(null);
    }
    if (fn === "lb_profile") {
      return ok({
        name: "Gegnerin", blitze: 900, combo: 42, tier: 2, streak: 9,
        days: 31, longest: 12, mastered: 140, traps: 11, achievements: null, me: profileMe,
      });
    }
    if (fn === "lb_top") return ok(topRows);
    if (fn === "league_status") {
      return ok({ tier: 2, week: "2026-12-14", week_end: "2026-12-21T00:00:00+01:00", joined: true, last_tier: 1, last_result: 1 });
    }
    if (fn === "league_standings") return ok(standings);
    return ok(null);
  }));
});

async function ownPlayer() {
  await putMeta("player", { id: "me-1", secret: "s-1", name: "Tobias" });
  await putMeta("lbAge16", true);
  await putMeta("lbProfilHinweis", "me-1");
}

test("another player's profile shows report and block", async () => {
  render(<ProfilBlatt id="g-1" name="Gegnerin" onClose={vi.fn()} />);
  expect(await screen.findByRole("button", { name: "Name melden" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Blockieren" })).toBeTruthy();
});

test("your own profile shows neither report nor block", async () => {
  profileMe = true;
  render(<ProfilBlatt id="me-1" name="Tobias" onClose={vi.fn()} />);
  expect(await screen.findByText("Liga Silber")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Name melden" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Blockieren" })).toBeNull();
});

test("with an own name you choose a reason, send it and see the thank-you text", async () => {
  await ownPlayer();
  render(<ProfilBlatt id="g-1" name="Gegnerin" onClose={vi.fn()} />);
  fireEvent.click(await screen.findByRole("button", { name: "Name melden" }));
  const select = await screen.findByLabelText("Was stimmt nicht?");
  fireEvent.change(select, { target: { value: "cheating" } });
  fireEvent.click(screen.getByRole("button", { name: "Meldung senden" }));

  expect(await screen.findByText("Danke, wir sehen uns das an.")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Danke, wir sehen uns das an.");
  const reports = calls.filter(c => c.fn === "lb_report_name");
  expect(reports).toHaveLength(1);
  expect(reports[0].body).toMatchObject({ p_id: "me-1", p_secret: "s-1", p_player: "g-1", p_reason: "cheating" });
});

test("pressing send twice quickly sends only one report", async () => {
  await ownPlayer();
  gate = new Promise<void>(resolve => { release = resolve; });
  render(<ProfilBlatt id="g-1" name="Gegnerin" onClose={vi.fn()} />);
  fireEvent.click(await screen.findByRole("button", { name: "Name melden" }));
  await screen.findByLabelText("Was stimmt nicht?");
  const send = screen.getByRole("button", { name: "Meldung senden" });
  fireEvent.click(send);
  fireEvent.click(send);
  await waitFor(() => expect(calls.filter(c => c.fn === "lb_report_name")).toHaveLength(1));
  release();
  expect(await screen.findByText("Danke, wir sehen uns das an.")).toBeTruthy();
  expect(calls.filter(c => c.fn === "lb_report_name")).toHaveLength(1);
});

test("a server error while reporting shows an alert with a mail link and retry works", async () => {
  await ownPlayer();
  failReport = "report_limit";
  render(<ProfilBlatt id="g-1" name="Gegnerin" onClose={vi.fn()} />);
  fireEvent.click(await screen.findByRole("button", { name: "Name melden" }));
  await screen.findByLabelText("Was stimmt nicht?");
  fireEvent.click(screen.getByRole("button", { name: "Meldung senden" }));

  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toContain("Das waren viele Meldungen für heute.");
  const link = screen.getByRole("link", { name: "per E-Mail melden" });
  expect(link.getAttribute("href")).toMatch(/^mailto:support@zugzy\.app\?/);

  failReport = null;
  fireEvent.click(screen.getByRole("button", { name: "Meldung senden" }));
  expect(await screen.findByText("Danke, wir sehen uns das an.")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(calls.filter(c => c.fn === "lb_report_name")).toHaveLength(2);
});

test("without an own name there is no send button, only a mail link", async () => {
  render(<ProfilBlatt id="g-1" name="Gegnerin" onClose={vi.fn()} />);
  fireEvent.click(await screen.findByRole("button", { name: "Name melden" }));
  expect(await screen.findByText(/Dafür brauchst du einen Namen in der Rangliste/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Meldung senden" })).toBeNull();
  const link = screen.getByRole("link", { name: "per E-Mail melden" });
  expect(link.getAttribute("href")).toMatch(/^mailto:support@zugzy\.app\?subject=/);
  expect(link.getAttribute("href")).toContain("Gegnerin");
});

test("blocking in the ranking closes the sheet and hides the name but keeps rank and value", async () => {
  await ownPlayer();
  render(<RankingScreen />);
  fireEvent.click(await screen.findByRole("button", { name: /Gegnerin/ }));
  expect(await screen.findByRole("dialog", { name: "Gegnerin" })).toBeTruthy();
  fireEvent.click(await screen.findByRole("button", { name: "Blockieren" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  const blocked = await screen.findByText("Blockiert");
  const row = blocked.closest("li")!;
  expect(row.querySelector("button")).toBeNull();
  expect(row.textContent).not.toContain("Gegnerin");
  expect(row.querySelector(".lb-rank")!.textContent).toBe("1");
  expect(row.querySelector(".lb-value")!.getAttribute("aria-label")).toBe("900 Blitze gesammelt");
  expect(await screen.findByText("Blockierte Spieler (1)")).toBeTruthy();
  expect(await getMeta("lbBlockiert")).toEqual([{ id: "g-1", name: "Gegnerin" }]);
});

test("blocking in the league group hides the name but keeps rank and points", async () => {
  await ownPlayer();
  await blockiere({ id: "p-1", name: "Lena-K" });
  render(<LeagueView onOpen={vi.fn()} />);
  expect(await screen.findByText("Liga Silber")).toBeTruthy();
  const blocked = await screen.findByText("Blockiert");
  const row = blocked.closest("li")!;
  expect(row.querySelector("button")).toBeNull();
  expect(row.textContent).not.toContain("Lena-K");
  expect(row.querySelector(".lb-rank")!.textContent).toBe("1.");
  expect(row.querySelector(".lb-value")!.getAttribute("aria-label")).toBe("820 Blitze diese Woche");
  expect(screen.queryByRole("button", { name: /Lena-K/ })).toBeNull();
});

test("the ranking lists blocked players; unblocking shows the name again and removes the box", async () => {
  await ownPlayer();
  await blockiere({ id: "g-1", name: "Gegnerin" });
  render(<RankingScreen />);
  expect(await screen.findByText("Blockierte Spieler (1)")).toBeTruthy();
  expect(await screen.findByText("Blockiert")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Gegnerin freigeben" }));
  await waitFor(() => expect(screen.queryByText("Blockierte Spieler (1)")).toBeNull());
  expect(await screen.findByRole("button", { name: /Gegnerin/ })).toBeTruthy();
  expect(screen.queryByText("Blockiert")).toBeNull();
  expect(await getMeta("lbBlockiert")).toEqual([]);
});

test("joining the ranking names the rules and links the terms; renaming does not repeat them", async () => {
  const { unmount } = render(<NamePicker action="register" onDone={vi.fn()} />);
  expect(screen.getByText(/Keine beleidigenden Namen/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "Nutzungsbedingungen" }).getAttribute("href")).toBe("https://zugzy.app/nutzungsbedingungen.html");
  unmount();
  render(<NamePicker action="rename" initial="Lena" onDone={vi.fn()} />);
  expect(screen.queryByRole("link", { name: "Nutzungsbedingungen" })).toBeNull();
});
