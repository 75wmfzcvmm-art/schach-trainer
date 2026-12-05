import { describe, expect, it } from "vitest";
import { fetchRecentGames, normalizeUser } from "../src/chesscom";

const BASE = "https://api.chess.com/pub";
const PGN = '[Event "Live"]\n\n1. e4 e5 2. Nf3 Nc6 1-0';

function game(id: number, end: number, opts: Partial<{ time_class: string; rules: string; pgn: string; white: string; black: string; wres: string; bres: string; acc: boolean }> = {}) {
  return {
    url: `https://www.chess.com/game/live/${id}`,
    pgn: opts.pgn ?? PGN,
    end_time: end,
    time_class: opts.time_class ?? "blitz",
    rules: opts.rules ?? "chess",
    white: { username: opts.white ?? "Tobias", result: opts.wres ?? "win" },
    black: { username: opts.black ?? "gegner", result: opts.bres ?? "checkmated" },
    ...(opts.acc ? { accuracies: { white: 81.2, black: 66.4 } } : {}),
  };
}

const MONTHS: Record<string, unknown[]> = {
  [`${BASE}/player/tobias/games/2026/11`]: [game(1, 100), game(2, 200, { time_class: "bullet" }), game(3, 300)],
  [`${BASE}/player/tobias/games/2026/12`]: [
    game(4, 400, { rules: "chess960" }),
    game(5, 500, { pgn: '[Event "Live"]\n\n 1-0' }),
    game(6, 600, { white: "gegner", black: "TOBIAS", wres: "win", bres: "resigned", acc: true }),
    game(7, 700, { wres: "agreed", bres: "agreed" }),
  ],
};

function fakeFetch(opts: { status404?: boolean; throws?: boolean } = {}) {
  let open = 0;
  const log = { maxOpen: 0, urls: [] as string[] };
  const fn = (async (url: string) => {
    log.urls.push(url);
    if (opts.throws) throw new TypeError("Load failed");
    open++; log.maxOpen = Math.max(log.maxOpen, open);
    await new Promise(r => setTimeout(r, 1));
    open--;
    if (opts.status404) return new Response("{}", { status: 404 });
    if (url.endsWith("/games/archives")) {
      return Response.json({ archives: [`${BASE}/player/tobias/games/2026/11`, `${BASE}/player/tobias/games/2026/12`] });
    }
    return Response.json({ games: MONTHS[url] ?? [] });
  }) as unknown as typeof fetch;
  return { fn, log };
}

describe("normalizeUser", () => {
  it("trims and lowercases", () => expect(normalizeUser("  OrganicNapkin ")).toBe("organicnapkin"));
});

describe("fetchRecentGames", () => {
  it("takes newest games first and only fetches older months when needed", async () => {
    const f = fakeFetch();
    const two = await fetchRecentGames("Tobias", 2, { excludeBullet: false, fetchFn: f.fn });
    expect(two.map(g => g.endTime)).toEqual([700, 600]);
    expect(f.log.urls.some(u => u.endsWith("2026/11"))).toBe(false);
    const four = await fetchRecentGames("Tobias", 4, { excludeBullet: false, fetchFn: fakeFetch().fn });
    expect(four.map(g => g.endTime)).toEqual([700, 600, 300, 200]);
  });

  it("sends requests one after another", async () => {
    const f = fakeFetch();
    await fetchRecentGames("tobias", 10, { excludeBullet: false, fetchFn: f.fn });
    expect(f.log.maxOpen).toBe(1);
  });

  it("skips non-standard rules and games without moves, excludes bullet on request", async () => {
    const g = await fetchRecentGames("tobias", 10, { excludeBullet: true, fetchFn: fakeFetch().fn });
    expect(g.map(x => x.endTime)).toEqual([700, 600, 300, 100]);
  });

  it("finds the user's colour case-insensitively and maps results", async () => {
    const g = await fetchRecentGames(" Tobias ", 10, { excludeBullet: false, fetchFn: fakeFetch().fn });
    const byEnd = new Map(g.map(x => [x.endTime, x]));
    expect(byEnd.get(600)!.userColor).toBe("black");
    expect(byEnd.get(600)!.result).toBe("loss");
    expect(byEnd.get(600)!.opponent).toBe("gegner");
    expect(byEnd.get(600)!.accuracies).toEqual({ white: 81.2, black: 66.4 });
    expect(byEnd.get(700)!.result).toBe("draw");
    expect(byEnd.get(300)!.result).toBe("win");
    expect(byEnd.get(300)!.userColor).toBe("white");
  });

  it("returns fewer games when the player has fewer", async () => {
    const g = await fetchRecentGames("tobias", 50, { excludeBullet: false, fetchFn: fakeFetch().fn });
    expect(g).toHaveLength(5);
  });

  it("reports an unknown player in German", async () => {
    await expect(fetchRecentGames("x", 5, { excludeBullet: false, fetchFn: fakeFetch({ status404: true }).fn }))
      .rejects.toThrow("Spieler nicht gefunden");
  });

  it("reports a network failure in German", async () => {
    await expect(fetchRecentGames("x", 5, { excludeBullet: false, fetchFn: fakeFetch({ throws: true }).fn }))
      .rejects.toThrow("Keine Verbindung zu chess.com");
  });
});
