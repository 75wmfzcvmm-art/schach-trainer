import { afterEach, expect, test, vi } from "vitest";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

test("a failed opening book load is not remembered: the next attempt tries again", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response("nicht da", { status: 503 }))
    .mockResolvedValueOnce(new Response(JSON.stringify([{ name: "Italian Game", epd: "x", uci: "e2e4" }]), { status: 200 }));
  vi.stubGlobal("fetch", fetch);
  const { loadBook } = await import("../src/core/book");
  await expect(loadBook()).rejects.toThrow("Das Eröffnungsbuch ist gerade nicht verfügbar.");
  const book = await loadBook();
  expect(book.names.get("x")).toBe("Italian Game");
  expect(fetch).toHaveBeenCalledTimes(2);
});
