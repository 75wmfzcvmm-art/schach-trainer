import { describe, expect, it } from "vitest";
import { parseInfo, describeThreat, formatHistory, progressLabel, isLegacyCard, parseMulti, mistakeNote, introDelay } from "../src/analysis";

describe("parseInfo", () => {
  it("reads score and pv from the deepest info line", () => {
    const lines = [
      "info depth 5 seldepth 6 multipv 1 score cp 30 nodes 100 pv e2e4 e7e5",
      "info depth 12 seldepth 15 multipv 1 score cp -245 nodes 9000 nps 1 pv f3e5 d7d6 e5c6",
      "bestmove f3e5 ponder d7d6",
    ];
    expect(parseInfo(lines)).toEqual({ best: "f3e5", cp: -245, mate: null, pv: ["f3e5", "d7d6", "e5c6"] });
  });
  it("reads mate scores", () => {
    expect(parseInfo(["info depth 8 score mate 2 pv d1h5 g7g6", "bestmove d1h5"]).mate).toBe(2);
  });
});

describe("describeThreat", () => {
  // Weiß hat 4.d3?? gespielt statt Lösung; Schwarz am Zug, Stockfish: ...Lxf2+ gewinnt
  const fen = "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq - 0 4";
  it("names the capturing move in German notation with arrow and evaluation for the user", () => {
    const t = describeThreat(fen, { best: "c5f2", cp: 180, mate: null, pv: ["c5f2", "e1f2"] });
    expect(t.arrow).toEqual(["c5", "f2"]);
    expect(t.text).toContain("Lxf2+");
    expect(t.text).toContain("schlägt den Bauern auf f2");
    expect(t.text).toContain("−1,8");
  });
  it("reports a mate threat", () => {
    const t = describeThreat(fen, { best: "c5f2", cp: null, mate: 3, pv: ["c5f2"] });
    expect(t.text).toContain("Matt in 3");
  });
  it("says there is no real danger when the position stays good for the user", () => {
    const t = describeThreat(fen, { best: "a7a6", cp: -140, mate: null, pv: ["a7a6"] });
    expect(t.text).toContain("Keine direkte Gefahr");
    expect(t.text).toContain("+1,4");
    expect(t.text).not.toContain("Der Gegner antwortet");
  });
});

describe("formatHistory", () => {
  it("writes moves with German piece letters and move numbers", () => {
    expect(formatHistory(["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"])).toBe("1.e4 e5 2.Sf3 Sc6 3.Lc4");
  });
  it("starts with '1…' when black moved first in the shown part", () => {
    expect(formatHistory([])).toBe("Grundstellung");
  });
});

describe("progressLabel", () => {
  it("shows done of total", () => {
    expect(progressLabel(3, 12)).toEqual({ text: "3 / 12", percent: 25 });
    expect(progressLabel(0, 0)).toEqual({ text: "0 / 0", percent: 0 });
  });
});

describe("isLegacyCard", () => {
  it("flags cards from the old generator that have no history field", () => {
    expect(isLegacyCard({ type: "trap_punish" } as any)).toBe(true);
    expect(isLegacyCard({ type: "trap_punish", history: [] } as any)).toBe(false);
    expect(isLegacyCard({ type: "line", history: [] } as any)).toBe(false);
  });
});

describe("parseMulti", () => {
  it("keeps the deepest line per multipv index, ordered", () => {
    const lines = [
      "info depth 10 multipv 1 score cp 40 pv e2e4 e7e5",
      "info depth 10 multipv 2 score cp 30 pv d2d4 d7d5",
      "info depth 12 multipv 2 score cp 20 pv d2d4 g8f6",
      "info depth 12 multipv 1 score mate 3 pv e2e4 e7e5 d1h5",
      "bestmove e2e4 ponder e7e5",
    ];
    const r = parseMulti(lines);
    expect(r).toHaveLength(2);
    expect(r[0]).toEqual({ move: "e2e4", cp: null, mate: 3, pv: ["e2e4", "e7e5", "d1h5"] });
    expect(r[1]).toEqual({ move: "d2d4", cp: 20, mate: null, pv: ["d2d4", "g8f6"] });
  });
  it("treats lines without multipv as index 1", () => {
    expect(parseMulti(["info depth 5 score cp 10 pv a2a3"])[0].move).toBe("a2a3");
  });
});

describe("mistakeNote", () => {
  it("says what you played here and how often", () => {
    const note = mistakeNote({ mistake: { played: [{ uci: "f1c4", san: "Lc4", count: 2 }, { uci: "d2d4", san: "d4", count: 1 }], games: ["a", "b"] } });
    expect(note).toBe("Du hast hier 2× Lc4 und 1× d4 gespielt (2 Partien).");
  });
  it("uses singular for one game", () => {
    expect(mistakeNote({ mistake: { played: [{ uci: "a", san: "Sf6", count: 1 }], games: ["a"] } })).toBe("Du hast hier 1× Sf6 gespielt (1 Partie).");
  });
  it("is empty for other cards", () => {
    expect(mistakeNote({})).toBe("");
  });
});

describe("introDelay", () => {
  it("plays short paths at a readable pace and long paths faster, within about 6 s", () => {
    expect(introDelay(4)).toBe(350);
    expect(introDelay(30)).toBe(200);
    expect(introDelay(100)).toBe(120);
  });
});
