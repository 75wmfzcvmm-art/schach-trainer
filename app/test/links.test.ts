import { expect, test } from "vitest";
import { safeGameUrl } from "../src/core/links";

test("only https links to chess sites are shown", () => {
  expect(safeGameUrl("https://www.chess.com/game/live/123")).toBe("https://www.chess.com/game/live/123");
  expect(safeGameUrl("https://lichess.org/abcd")).toBe("https://lichess.org/abcd");
  expect(safeGameUrl("javascript:alert(1)")).toBeUndefined();
  expect(safeGameUrl("http://www.chess.com/game/1")).toBeUndefined();
  expect(safeGameUrl("https://chess.com.evil.example/x")).toBeUndefined();
  expect(safeGameUrl("https://evilchess.com/x")).toBeUndefined();
  expect(safeGameUrl("kein link")).toBeUndefined();
  expect(safeGameUrl(null)).toBeUndefined();
});
