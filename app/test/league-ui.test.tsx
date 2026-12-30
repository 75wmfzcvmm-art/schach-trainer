import { fireEvent, render, screen } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { putMeta, resetDb } from "../src/data/db";
import { setLeaderboardConfig, setLeaderboardFetcher } from "../src/core/leaderboard";
import { lastWeekText, LeagueView, timeLeft } from "../src/ui/components/League";
import { pruefeErfolge } from "../src/core/erfolge";
import { ErfolgFeier, neueErfolge } from "../src/ui/components/ErfolgFeier";
import { RankingScreen } from "../src/ui/screens/Ranking";

const NOW = new Date("2026-12-19T10:00:00+01:00");   // Samstag
const END = "2026-12-21T00:00:00+01:00";              // Montag 0 Uhr

let status: Record<string, unknown>;
let standings: unknown[];
let failing = false;
beforeEach(async () => {
  await pruefeErfolge();   // Prüfung aus dem Test davor zu Ende laufen lassen
  await resetDb();
  failing = false;
  neueErfolge.value = [];
  status = { tier: 2, week: "2026-12-14", week_end: END, joined: true, last_tier: 1, last_result: 1 };
  standings = [
    { rank: 1, name: "Lena-K", points: 820, me: false, zone: "up" },
    { rank: 2, name: "Tobias", points: 640, me: true, zone: null },
    { rank: 3, name: "Rochade", points: 120, me: false, zone: "down" },
  ];
  setLeaderboardConfig({ url: "https://test.supabase.co", key: "public-key" });
  setLeaderboardFetcher(vi.fn(async (url: RequestInfo | URL) => {
    const fn = String(url).split("/rpc/")[1];
    const ok = (v: unknown) => new Response(JSON.stringify(v), { status: 200 });
    if (failing) return new Response(JSON.stringify({ message: "boom" }), { status: 500 });
    if (fn === "league_status") return ok(status);
    if (fn === "league_standings") return ok(standings);
    if (fn === "lb_top") return ok([]);
    return ok(null);
  }));
  await putMeta("player", { id: "id-1", secret: "s", name: "Tobias" });
  await putMeta("lbAge16", true);
});

test("time left counts days to Monday midnight, the last day says so", () => {
  expect(timeLeft(END, NOW)).toBe("Noch 2 Tage");
  expect(timeLeft(END, new Date("2026-12-20T09:00:00+01:00"))).toBe("Endet heute um Mitternacht");
  expect(timeLeft(END, new Date("2026-12-19T23:00:00+01:00"))).toBe("Noch 1 Tag");
  expect(timeLeft(END, new Date("2026-12-21T01:00:00+01:00"))).toBe("Woche ist vorbei");
});

test("last week's result reads as a sentence", () => {
  expect(lastWeekText({ tier: 2, last_result: 1 })).toBe("Aufgestiegen in Silber!");
  expect(lastWeekText({ tier: 0, last_result: -1 })).toBe("Abgestiegen in Holz");
  expect(lastWeekText({ tier: 4, last_result: 0 })).toBe("In Diamant geblieben");
  expect(lastWeekText({ tier: 1, last_result: null })).toBeNull();
});

test("the league shows the tier, last week's promotion and the group with up and down places", async () => {
  render(<LeagueView />);
  expect(await screen.findByText("Liga Silber")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Aufgestiegen in Silber!");
  expect(screen.getByText("Tobias").closest(".lb-row")!.className).toContain("lb-row--me");
  expect(screen.getByRole("img", { name: "Aufstiegsplatz" }).closest(".lb-row")!.textContent).toContain("Lena-K");
  expect(screen.getByRole("img", { name: "Abstiegsplatz" }).closest(".lb-row")!.textContent).toContain("Rochade");
  expect(screen.getByRole("img", { name: "640 Blitze diese Woche" })).toBeTruthy();
  expect(screen.getByText(/Es zählen nur Blitze, die du diese Woche im Training gesammelt hast/)).toBeTruthy();
});

test("before collecting Blitze this week you see how to get into a group", async () => {
  status = { ...status, joined: false, last_result: null };
  render(<LeagueView />);
  expect(await screen.findByText(/Sammle diese Woche Blitze/)).toBeTruthy();
  expect(screen.getByText(/Das Startgeschenk zählt nicht/)).toBeTruthy();
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.queryByRole("list")).toBeNull();
});

test("a server error shows a retry button instead of an endless spinner", async () => {
  failing = true;
  render(<LeagueView />);
  expect(await screen.findByText(/Das hat nicht geklappt/)).toBeTruthy();
  failing = false;
  fireEvent.click(screen.getByRole("button", { name: "Nochmal versuchen" }));
  expect(await screen.findByText("Liga Silber")).toBeTruthy();
});

test("the Rangliste has a Liga tab next to the two lists", async () => {
  render(<RankingScreen />);
  const liga = await screen.findByRole("button", { name: "Liga" });
  fireEvent.click(liga);
  expect(liga.getAttribute("aria-pressed")).toBe("true");
  expect(await screen.findByText("Liga Silber")).toBeTruthy();
  expect(screen.getByText("Wochenliga")).toBeTruthy();
});

test("tapping a league row opens that player's profile; rows without id stay plain", async () => {
  const onOpen = vi.fn();
  standings = [{ id: "p-7", rank: 1, name: "Lena-K", points: 820, me: false, zone: "up" }, { rank: 2, name: "Alt", points: 1, me: false, zone: null }];
  render(<LeagueView onOpen={onOpen} />);
  fireEvent.click(await screen.findByRole("button", { name: /Lena-K/ }));
  expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: "p-7", name: "Lena-K" }));
  expect(screen.queryByRole("button", { name: /Alt/ })).toBeNull();
});

test("opening the league after a promotion celebrates the new badges", async () => {
  await pruefeErfolge();
  render(<ErfolgFeier />);
  render(<LeagueView />);
  expect(await screen.findByRole("dialog", { name: "Bronze-Liga" })).toBeTruthy();
  expect(neueErfolge.value.map(d => d.id)).toEqual(["liga-1", "liga-2"]);
});
