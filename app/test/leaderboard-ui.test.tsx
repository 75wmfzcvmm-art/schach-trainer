import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import { exportBackup, importBackup } from "../src/core/backup";
import { dayKey } from "../src/core/progress";
import { getPlayer, registerName, setLeaderboardConfig, setLeaderboardFetcher } from "../src/core/leaderboard";
import type { Card } from "../src/core/types";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { TabBar } from "../src/ui/components/TabBar";
import { RankingScreen } from "../src/ui/screens/Ranking";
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
      if (b.p_age16 !== true) return new Response(JSON.stringify({ message: "age_required" }), { status: 400 });
      if ([...names.values()].includes(b.p_name)) return new Response(JSON.stringify({ message: "name_taken" }), { status: 400 });
      const id = `id-${names.size + 1}`; names.set(id, b.p_name); days.set(id, new Set()); return ok({ id, secret: "s" });
    }
    if (fn === "lb_check_in") { days.get(b.p_id)!.add(b.p_day); return ok(days.get(b.p_id)!.size); }
    if (fn === "lb_remove") { names.delete(b.p_id); return ok(null); }
    if (fn === "lb_top") {
      const blitze = b.p_sort === "blitze";   // nach Blitzen: Tobias vorn, nach Karten in Folge: Gegnerin
      return ok([{ rank: blitze ? 2 : 1, name: "Gegnerin", combo: 42, blitze: 900, streak: 9, me: false },
        ...[...names.entries()].map(([id, n]) => ({ rank: blitze ? 1 : 2, name: n, combo: 12, blitze: 1500, streak: days.get(id)!.size, me: id === b.p_id }))]);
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

test("the Rangliste tab appears only when the leaderboard is set up, between Analyse and Einstellungen", () => {
  const { unmount } = render(<TabBar current="home" onSelect={vi.fn()} />);
  const labels = screen.getAllByRole("button").map(b => b.textContent);
  expect(labels).toEqual(["Heute", "Eröffnungen", "Analyse", "Rangliste", "Einstellungen"]);
  expect(document.querySelector(".tabbar")!.className).toContain("tabbar--5");
  unmount();
  setLeaderboardConfig({ url: undefined, key: undefined });
  render(<TabBar current="home" onSelect={vi.fn()} />);
  expect(screen.queryByRole("button", { name: "Rangliste" })).toBeNull();
  expect(screen.getAllByRole("button")).toHaveLength(4);
});

test("tapping the Rangliste tab opens the ranking", () => {
  const go = vi.fn();
  render(<TabBar current="ranking" onSelect={go} />);
  const tab = screen.getByRole("button", { name: "Rangliste" });
  expect(tab.getAttribute("aria-current")).toBe("page");
  fireEvent.click(screen.getByRole("button", { name: "Heute" }));
  expect(go).toHaveBeenCalledWith("home");
});

test("first you pick a name, then you see the ranking with your own row", async () => {
  render(<RankingScreen />);
  expect(screen.getByRole("heading", { name: "Rangliste" })).toBeTruthy();
  const input = await screen.findByLabelText("Dein Name für die Rangliste");
  const join = screen.getByRole("button", { name: "Mitmachen" }) as HTMLButtonElement;
  expect(join.disabled).toBe(true);   // erst ab 16
  expect(screen.getByText(/Die Rangliste ist erst ab 16/)).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Ich bin mindestens 16 Jahre alt"));
  expect(join.disabled).toBe(false);
  fireEvent.input(input, { target: { value: "ab" } });
  fireEvent.click(join);
  expect(await screen.findByText(/3 bis 20 Zeichen/)).toBeTruthy();
  fireEvent.input(input, { target: { value: "Tobias" } });
  fireEvent.click(join);
  expect(await screen.findByText(/Dein Platz/)).toBeTruthy();
  expect(screen.getByText("Gegnerin")).toBeTruthy();
  expect(screen.getByText("Tobias").closest(".lb-row")!.className).toContain("lb-row--me");
  // Zuerst die Blitze insgesamt
  expect(screen.getByRole("button", { name: "Blitze" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("img", { name: "900 Blitze gesammelt" })).toBeTruthy();
  expect(screen.getByText(/Dein Platz/).textContent).toContain("1");
  // Umschalten: meiste Karten in Folge
  fireEvent.click(screen.getByRole("button", { name: "In Folge" }));
  expect(await screen.findByRole("img", { name: "42 Karten in Folge" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "In Folge" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText(/Dein Platz/).textContent).toContain("2");
  expect(screen.getByText("Meiste Karten in Folge richtig")).toBeTruthy();
});

test("the ranking screen shows the whole list and your own place right away", async () => {
  await registerName("Tobias");
  const fetcher = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const b = JSON.parse(String(init?.body ?? "{}"));
    if (!String(url).endsWith("/lb_top")) return new Response("null", { status: 200 });
    const rows = Array.from({ length: 30 }, (_, i) => ({ rank: i + 1, name: `Spieler${i + 1}`, combo: 100 - i, streak: 1, me: false }));
    return new Response(JSON.stringify([...rows, { rank: 57, name: "Tobias", combo: 12, streak: 3, me: b.p_id === "id-1" }]), { status: 200 });
  });
  setLeaderboardFetcher(fetcher);
  render(<RankingScreen />);
  expect(await screen.findByText("Spieler30")).toBeTruthy();   // nicht nur die ersten 5
  expect(screen.getAllByRole("listitem")).toHaveLength(31);
  expect(screen.getByText("Tobias").closest(".lb-row")!.className).toContain("lb-row--me");
  expect(screen.getByText(/Dein Platz/).textContent).toContain("57");
  const top = fetcher.mock.calls.map(([u, init]) => [String(u), JSON.parse(String(init?.body))]).find(([u]) => u.endsWith("/lb_top"))!;
  expect(top[1].p_limit).toBe(100);
  expect(screen.queryByLabelText("Dein Name für die Rangliste")).toBeNull();
});

test("the ranking screen says so when the list cannot load", async () => {
  await registerName("Tobias");
  setLeaderboardFetcher(vi.fn(async () => { throw new Error("net"); }));
  render(<RankingScreen />);
  expect(await screen.findByText(/Keine Verbindung/)).toBeTruthy();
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

test("a player from before the age limit must confirm 16+ or is removed", async () => {
  await putMeta("player", { id: "old", secret: "s", name: "Alt" });
  names.set("old", "Alt"); days.set("old", new Set());
  render(<RankingScreen />);
  expect(await screen.findByText(/erst ab 16 Jahren/)).toBeTruthy();
  expect(screen.queryByText("Gegnerin")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Ich bin mindestens 16" }));
  expect(await screen.findByText("Gegnerin")).toBeTruthy();
  expect(await getMeta("lbAge16")).toBe(true);
});

test("a younger player can remove the old entry instead", async () => {
  await putMeta("player", { id: "old", secret: "s", name: "Alt" });
  names.set("old", "Alt"); days.set("old", new Set());
  render(<RankingScreen />);
  fireEvent.click(await screen.findByRole("button", { name: /jünger/ }));
  expect(await screen.findByLabelText("Dein Name für die Rangliste")).toBeTruthy();
  expect(await getPlayer()).toBeNull();
  expect(names.has("old")).toBe(false);
});

test("without a name you still see the lists and can open a profile with statistics and achievements", async () => {
  setLeaderboardFetcher(vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const fn = String(url).split("/rpc/")[1];
    const b = JSON.parse(String(init?.body ?? "{}"));
    const ok = (v: unknown) => new Response(JSON.stringify(v), { status: 200 });
    if (fn === "lb_top") return ok([{ id: "g-1", rank: 1, name: "Gegnerin", combo: 42, blitze: 900, streak: 9, me: false }]);
    if (fn === "lb_profile") {
      expect(b).toMatchObject({ p_player: "g-1", p_id: null, p_secret: null });
      return ok({ name: "Gegnerin", blitze: 900, combo: 42, tier: 2, streak: 9, days: 31, longest: 12, mastered: 140, traps: 11,
        achievements: ["tage-3", "tage-7", "fallen-1", "fallen-10", "unbekannt-1"], me: false });
    }
    return ok(null);
  }));
  render(<RankingScreen />);
  expect(await screen.findByLabelText("Dein Name für die Rangliste")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Liga" })).toBeNull();   // Liga nur mit Namen
  const row = await screen.findByRole("button", { name: /Gegnerin/ });
  fireEvent.click(row);
  const sheet = await screen.findByRole("dialog", { name: "Gegnerin" });
  expect(await screen.findByText("Liga Silber")).toBeTruthy();
  expect(sheet.textContent).toContain("Tage trainiert");
  expect(sheet.textContent).toContain("140");
  expect(screen.getByRole("img", { name: /^Drei am Stück, erreicht/ })).toBeTruthy();
  expect(screen.getByRole("img", { name: /^Noch nicht erreicht: Ein Monat am Stück/ })).toBeTruthy();
  expect(sheet.textContent).toContain("6 / ");   // 4 gemeldete und 2 aus der Liga Silber; unbekannte Kennung zählt nicht
});

test("a profile that is gone shows a clear message", async () => {
  setLeaderboardFetcher(vi.fn(async (url: RequestInfo | URL) => {
    const fn = String(url).split("/rpc/")[1];
    if (fn === "lb_top") return new Response(JSON.stringify([{ id: "g-1", rank: 1, name: "Weg", combo: 1, blitze: 1, streak: 0, me: false }]), { status: 200 });
    return new Response("null", { status: 200 });
  }));
  render(<RankingScreen />);
  fireEvent.click(await screen.findByRole("button", { name: /Weg/ }));
  expect(await screen.findByText("Dieses Profil gibt es nicht mehr.")).toBeTruthy();
});

test("someone younger who deletes the name then sees the lists without a name", async () => {
  await putMeta("player", { id: "id-1", secret: "s", name: "Alt" });
  names.set("id-1", "Alt"); days.set("id-1", new Set());
  render(<RankingScreen />);
  fireEvent.click(await screen.findByRole("button", { name: "Ich bin jünger, Namen löschen" }));
  expect(await screen.findByText("Gegnerin")).toBeTruthy();
  expect(screen.getByLabelText("Dein Name für die Rangliste")).toBeTruthy();
});

test("an old entry sees the profile notice once; Verstanden sends the profile and hides it", async () => {
  await putMeta("player", { id: "id-1", secret: "s", name: "Alt" });
  await putMeta("lbAge16", true);
  names.set("id-1", "Alt"); days.set("id-1", new Set());
  const calls: string[] = [];
  const base = vi.fn(async (url: RequestInfo | URL) => {
    const fn = String(url).split("/rpc/")[1]; calls.push(fn);
    return new Response(fn === "lb_top" ? JSON.stringify([{ id: "id-1", rank: 1, name: "Alt", combo: 1, blitze: 1, streak: 0, me: true }]) : "null", { status: 200 });
  });
  setLeaderboardFetcher(base);
  render(<RankingScreen />);
  expect(await screen.findByText("Neu: dein Profil")).toBeTruthy();
  expect(calls).not.toContain("lb_report_profile");
  fireEvent.click(screen.getByRole("button", { name: "Verstanden" }));
  await waitFor(() => expect(screen.queryByText("Neu: dein Profil")).toBeNull());
  expect(calls).toContain("lb_report_profile");
  expect(await getMeta("lbProfilHinweis")).toBe("id-1");
});

test("someone who just picked a name does not get the profile notice", async () => {
  await registerName("Neu1");
  render(<RankingScreen />);
  expect(await screen.findByText(/Dein Platz/)).toBeTruthy();
  expect(screen.queryByText("Neu: dein Profil")).toBeNull();
});
