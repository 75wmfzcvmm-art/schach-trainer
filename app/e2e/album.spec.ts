import { expect, test } from "@playwright/test";
import { onboardWithItalian, servePacks } from "./helpers";

/** Handy-Foto von Tobias (2026-12-22): Felder ragten auf dem iPhone rechts hinaus und lagen auf der nächsten Überschrift. */
test("album slots stay square, inside the screen and never cover the next page", async ({ page }) => {
  await servePacks(page);
  await onboardWithItalian(page);
  await page.evaluate(() => { location.hash = "#/album"; });
  await page.locator(".album__raster").first().waitFor();
  const r = await page.evaluate(async () => {
    // Viele Felder wie bei echten Paketen, eines davon gesammelt mit langem Namen
    const page1 = document.querySelector(".album__raster")!.closest("section")!;
    const raster = page1.querySelector(".album__raster")!;
    const leer = '<div class="album__slot album__slot--leer"><span>?</span></div>';
    raster.innerHTML = '<div class="album__slot album__slot--filled album__slot--falle"><svg class="siegel" viewBox="0 0 48 48"></svg><span class="album__slot--name">Italienische Partie: Verteidigung gegen den Fegatello-Angriff</span></div>' + leer.repeat(22);
    const page2 = page1.cloneNode(true) as HTMLElement;
    page1.after(page2);
    await new Promise(ok => setTimeout(ok, 600));
    const boxes = [...raster.children].map(e => e.getBoundingClientRect());
    return {
      breite: window.innerWidth,
      rechts: Math.max(...boxes.map(b => b.right)),
      unten: Math.max(...boxes.map(b => b.bottom)),
      naechste: page2.getBoundingClientRect().top,
      schief: Math.max(...boxes.map(b => Math.abs(b.width - b.height))),
      ueberlappt: boxes.some((a, i) => boxes.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)),
      nameZuGross: (() => { const s = raster.children[0] as HTMLElement; const n = s.querySelector(".album__slot--name")!.getBoundingClientRect(); const b = s.getBoundingClientRect(); return n.right > b.right + 1 || n.bottom > b.bottom + 1; })(),
    };
  });
  expect(r.rechts, JSON.stringify(r)).toBeLessThanOrEqual(r.breite - 15);
  expect(r.unten, JSON.stringify(r)).toBeLessThanOrEqual(r.naechste);
  expect(r.ueberlappt, JSON.stringify(r)).toBe(false);
  expect(r.schief, JSON.stringify(r)).toBeLessThanOrEqual(1);
  expect(r.nameZuGross, JSON.stringify(r)).toBe(false);
});
