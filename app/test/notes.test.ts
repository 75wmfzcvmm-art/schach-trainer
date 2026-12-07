import { beforeEach, expect, test } from "vitest";
import notesFixture from "./fixtures/notes-italian.json";
import { resetDb } from "../src/data/db";
import { loadNotes, noteKey, noteSentence } from "../src/data/notes";
import { setFetcher } from "../src/data/packs";

let calls = 0;
let online = true;
beforeEach(async () => {
  await resetDb();
  calls = 0;
  online = true;
  setFetcher(async (url: RequestInfo | URL) => {
    if (!online) throw new TypeError("Failed to fetch");
    calls++;
    return String(url).endsWith("/notes/italian-game-white.json")
      ? new Response(JSON.stringify(notesFixture), { status: 200 })
      : new Response("nicht da", { status: 404 });
  });
});

test("note key ignores the move counters", () => {
  expect(noteKey("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1", "e7e5"))
    .toBe("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - e7e5");
});

test("sentences say what you answer to which move", () => {
  expect(noteSentence({ san: "4.c3", why: "bereitet d4 vor" }, { san: "3…Lc5" }, true)).toBe("Auf 3…Lc5 antwortest du mit 4.c3: bereitet d4 vor.");
  expect(noteSentence({ san: "4.c3" }, { san: "3…Lc5" }, true)).toBe("Auf 3…Lc5 antwortest du mit 4.c3.");
  expect(noteSentence({ san: "1.e4", why: "besetzt das Zentrum" }, undefined, true)).toBe("1.e4: besetzt das Zentrum.");
  expect(noteSentence({ san: "3…Lc5", why: "entwickelt den Läufer" }, { san: "3.Lc4" }, false)).toBe("3…Lc5: entwickelt den Läufer.");
  expect(noteSentence({ san: "3…Lc5" }, { san: "3.Lc4" }, false)).toBe("3…Lc5.");
});

test("notes are fetched once per check value and kept for offline use", async () => {
  expect((await loadNotes("italian-game-white", "n1"))?.variations).toHaveLength(2);
  expect((await loadNotes("italian-game-white", "n1"))?.variations).toHaveLength(2);
  expect(calls).toBe(1);
  online = false;
  expect((await loadNotes("italian-game-white", "n2"))?.variations).toHaveLength(2);
  expect(await loadNotes("italian-game-white")).not.toBeNull();
  expect(await loadNotes("slav-defense-black")).toBeNull();
});
