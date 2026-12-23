import { expect, test } from "@playwright/test";
import { onboardWithItalian, play, servePacks, skipReplay } from "./helpers";

test.beforeEach(async ({ page }) => servePacks(page));

/** Wie ein Finger: Figur antippen, dann Zielfeld antippen. */
test("tapping a piece and then its target square plays the move", async ({ page, browserName }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await page.getByRole("button", { name: "Überspringen" }).waitFor({ state: "hidden" });
  const line = /linie|eröffnung/i.test(await page.locator(".train__head .train__kind").innerText());
  const [from, to] = line ? ["e2", "e4"] : ["f3", "d4"];
  await page.locator('.board-wrap[data-movable="white"]').waitFor();
  const box = (await page.locator(".board-wrap .board").boundingBox())!;
  const s = box.width / 8;
  const at = (sq: string) => ({ x: box.x + (sq.charCodeAt(0) - 97 + 0.5) * s, y: box.y + (8 - Number(sq[1]) + 0.5) * s });
  const a = at(from), b = at(to);
  await page.touchscreen.tap(a.x, a.y);
  await expect(page.locator("cg-board square.selected")).toHaveCount(1);
  await page.waitForTimeout(400);   // Finger braucht Zeit zum Zielfeld
  await expect(page.locator("cg-board square.selected"), `${browserName}: Auswahl bleibt bis zum zweiten Tipp`).toHaveCount(1);
  await page.touchscreen.tap(b.x, b.y);
  await page.locator('.board-wrap[data-movable="none"]').waitFor({ timeout: 3000 });
});

/** Echter Finger: beim Antippen verrutscht er ein paar Pixel (Android/Chromium, per CDP). */
test("a slightly wobbly tap still keeps the piece selected", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Touch-Bewegung nur über CDP");
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await page.getByRole("button", { name: "Überspringen" }).waitFor({ state: "hidden" });
  const line = /linie|eröffnung/i.test(await page.locator(".train__head .train__kind").innerText());
  const [from, to] = line ? ["e2", "e4"] : ["f3", "d4"];
  await page.locator('.board-wrap[data-movable="white"]').waitFor();
  const box = (await page.locator(".board-wrap .board").boundingBox())!;
  const s = box.width / 8;
  const at = (sq: string) => ({ x: box.x + (sq.charCodeAt(0) - 97 + 0.5) * s, y: box.y + (8 - Number(sq[1]) + 0.5) * s });
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", p?: { x: number; y: number }) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
  const wobbly = async (p: { x: number; y: number }) => {
    await touch("touchStart", p);
    for (const d of [2, 5, 8, 6]) await touch("touchMove", { x: p.x + d, y: p.y + d / 2 });
    await touch("touchEnd");
  };
  await wobbly(at(from));
  await expect(page.locator("cg-board square.selected")).toHaveCount(1);
  await page.waitForTimeout(300);
  await wobbly(at(to));
  await page.locator('.board-wrap[data-movable="none"]').waitFor({ timeout: 3000 });
});

/** Ruhelage: jede Figur genau auf ihrem Feld (Safari rundet sonst Figur und Karomuster verschieden). */
test("pieces rest exactly on their squares after a glide", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await page.getByRole("button", { name: "Überspringen" }).waitFor({ state: "hidden" });
  const line = /linie|eröffnung/i.test(await page.locator(".train__head .train__kind").innerText());
  await play(page, line ? "e2e4" : "f3d4");
  await page.waitForTimeout(1500);
  const off = await page.evaluate(() => {
    const b = document.querySelector("cg-board")!.getBoundingClientRect(), sq = b.width / 8;
    return Math.max(...[...document.querySelectorAll<HTMLElement>("cg-board piece")].map(p => {
      const r = p.getBoundingClientRect(), s = p.dataset.square!;
      return Math.max(Math.abs(r.x - b.x - (s.charCodeAt(0) - 97) * sq), Math.abs(r.y - b.y - (8 - Number(s[1])) * sq));
    }));
  });
  expect(off).toBeLessThan(0.1);
});
