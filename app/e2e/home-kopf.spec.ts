import { expect, test } from "@playwright/test";
import { onboardWithItalian, servePacks } from "./helpers";

/** Tobias (2026-12-22): Kopf auf „Heute“ in einer Zeile, mit genug Platz dazwischen.
 *  Die Schrift wird etwas breiter gemacht: Linux (GitHub) und andere Geräte zeichnen sie nicht auf den Pixel gleich. */
for (const [breite, tage, blitze, luft] of [[390, "17", "671", 12], [375, "99", "12.450", 12], [375, "128", "2.671", 12], [375, "365", "12.450", 8], [320, "128", "2.671", 8]] as const) {
  test(`the header on Heute stays on one line (${breite} px, ${tage} days, ${blitze} blitze)`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: 800 });
    await servePacks(page);
    await onboardWithItalian(page);
    // Die Flamme gibt es erst ab einem Trainingstag
    await page.evaluate(() => new Promise<void>(ok => {
      const r = indexedDB.open("muster-trainer");
      r.onsuccess = () => {
        const d = new Date(), tag = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
        const tx = r.result.transaction("meta", "readwrite");
        tx.objectStore("meta").put({ days: [tag], freezes: 0 }, "progress");
        tx.oncomplete = () => { r.result.close(); ok(); };
      };
    }));
    await page.reload();
    await page.locator(".home__flamme").waitFor();
    const r = await page.evaluate(([t, b]) => {
      const kopf = document.querySelector(".home > header")!;
      const badges = kopf.querySelector(".home__badges")!;
      const wuchs = badges.querySelector(".streak__flamme") as HTMLElement;
      wuchs.style.setProperty("--wuchs", "1.3");
      badges.querySelector(".streak > .num")!.textContent = t;
      if (Number(t) >= 100) badges.querySelector(".home__serie-text")?.remove();   // wie in Home.tsx
      badges.querySelector(".blitz-btn")?.remove();
      const knopf = document.createElement("button");
      knopf.className = "blitz-btn blitz num";
      knopf.innerHTML = `<svg class="blitz-icon" viewBox="0 0 24 24"></svg>${b}`;
      badges.insertBefore(knopf, badges.lastElementChild);
      (kopf as HTMLElement).style.letterSpacing = "0.25px";
      (kopf.querySelector("h1") as HTMLElement).style.letterSpacing = "0";
      const x = (e: Element) => e.getBoundingClientRect();
      const titel = document.createRange(); titel.selectNodeContents(kopf.querySelector("h1")!);
      const teile = [titel.getBoundingClientRect(), x(badges.querySelector(".home__flamme")!), x(knopf), x(badges.querySelector(".icon-btn svg")!)];
      return {
        mitten: teile.map(e => Math.round(e.top + e.height / 2)),
        luecken: teile.slice(1).map((e, i) => Math.round(e.left - teile[i].right)),
        rechts: teile[3].right, breite: window.innerWidth, scroll: document.documentElement.scrollWidth,
      };
    }, [tage, blitze] as const);
    const info = JSON.stringify(r);
    expect(Math.max(...r.mitten) - Math.min(...r.mitten), info).toBeLessThanOrEqual(6);
    expect(Math.min(...r.luecken), info).toBeGreaterThanOrEqual(luft);
    expect(r.rechts, info).toBeLessThanOrEqual(r.breite - 15);
    expect(r.scroll, info).toBeLessThanOrEqual(r.breite);
  });
}
