import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { guideSaved, onboardWithItalian, servePacks, skipGuide } from "./helpers";

test.beforeEach(async ({ page }) => { await servePacks(page); });
/** Ganzer Rundgang: nur noch über die Einstellungen. */
async function ganzerRundgang(page: Page) {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await page.getByRole("button", { name: "Anleitung ansehen" }).click();
}
const guide = (page: Page) => page.locator(".anleitung__card");

test("the guide walks through every page step by step and stays away afterwards", async ({ page }) => {
  await ganzerRundgang(page);
  await expect(guide(page)).toBeVisible();
  const total = Number((await guide(page).locator(".anleitung__top .num").innerText()).split(" ")[2]);
  expect(total).toBeGreaterThanOrEqual(25);
  const chapters = new Set<string>();
  const view = page.viewportSize()!;
  for (let i = 1; i <= total; i++) {
    await expect(guide(page).locator(".anleitung__top .num")).toHaveText(`${i} von ${total}`);
    chapters.add(await guide(page).locator(".anleitung__chapter").innerText());
    // Jeder Schritt mit Ziel zeigt seine Stelle wirklich (sonst stünde die Karte nur mittig)
    if (await guide(page).getAttribute("data-ziel")) await expect(page.locator(".anleitung__hole"), `Schritt ${i}: Stelle fehlt`).toHaveCount(1);
    // Text immer ganz im Bild und nie über der erklärten Stelle; Überspringen in jedem Schritt da
    const card = (await guide(page).boundingBox())!;
    expect(card.y).toBeGreaterThanOrEqual(0);
    expect(card.y + card.height).toBeLessThanOrEqual(view.height);
    await expect(guide(page).getByRole("button", { name: "Anleitung überspringen" })).toBeVisible();
    const hole = page.locator(".anleitung__hole");
    if (await hole.count()) {
      // Karte und Stelle rücken nacheinander an ihren Platz: gemessen wird, wo sie stehen bleiben
      await expect.poll(async () => {
        const c = (await guide(page).boundingBox())!, h = (await hole.boundingBox())!;
        return h.y + h.height <= c.y + 1 || c.y + c.height <= h.y + 1;
      }, { message: `Schritt ${i} verdeckt`, timeout: 3000 }).toBe(true);
    }
    await guide(page).getByRole("button", { name: i === total ? "Fertig" : "Weiter" }).click();
  }
  expect([...chapters]).toEqual(expect.arrayContaining(["Heute", "Training", "Eröffnungen", "Meine Partien", "Fortschritt", "Grundlagen", "Einstellungen"]));
  await guideSaved(page);
  await expect(page).toHaveURL(/#\/home$/);
  await page.reload();
  await expect(page.getByRole("button", { name: /Training starten/ })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator(".anleitung")).toHaveCount(0);
});

test("people who already use the app see the guide once, can skip it and reopen it in the settings", async ({ page }) => {
  await onboardWithItalian(page);
  // Stand vor der Anleitung: alles eingerichtet, nur die Anleitung noch nie gesehen
  await page.evaluate(() => new Promise<void>(ok => {
    const r = indexedDB.open("muster-trainer");
    r.onsuccess = () => { const tx = r.result.transaction("meta", "readwrite"); tx.objectStore("meta").delete("guideSeen"); tx.oncomplete = () => { r.result.close(); ok(); }; };
  }));
  await page.reload();
  await expect(guide(page)).toBeVisible();
  await skipGuide(page);
  await page.reload();
  await expect(page.getByRole("button", { name: /Training starten/ })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator(".anleitung")).toHaveCount(0);
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await page.getByRole("button", { name: "Anleitung ansehen" }).click();
  await expect(guide(page)).toBeVisible();
});

test("a page explains itself on the first visit and stays open", async ({ page }) => {
  await onboardWithItalian(page, "keep");
  await skipGuide(page);
  await page.getByRole("button", { name: "Eröffnungen" }).last().click();
  await expect(guide(page).locator(".anleitung__chapter")).toHaveText("Eröffnungen");
  await guide(page).getByRole("button", { name: "Anleitung überspringen" }).click();
  await expect(page).toHaveURL(/#\/openings$/);
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Heute" }).click();
  await page.getByRole("button", { name: "Eröffnungen" }).last().click();
  await page.waitForTimeout(500);
  await expect(page.locator(".anleitung")).toHaveCount(0);
});

test("a chapter can be skipped", async ({ page }) => {
  await ganzerRundgang(page);
  await guide(page).getByRole("button", { name: "Kapitel überspringen" }).click();
  await expect(guide(page).locator(".anleitung__chapter")).toHaveText("Training");
});

test("taps never reach the app behind the guide", async ({ page }) => {
  await onboardWithItalian(page, "keep");
  await expect(guide(page).locator(".anleitung__top .num")).toHaveText("1 von 3");
  const start = (await page.getByRole("button", { name: /Training starten/, includeHidden: true }).boundingBox())!;
  await page.mouse.click(start.x + 20, start.y + 20);   // Tipp auf die helle Stelle: nur der nächste Schritt
  await expect(guide(page).locator(".anleitung__top .num")).toHaveText(/^2 von /);
  await expect(page.locator(".train__head")).toHaveCount(0);
});

for (const colorScheme of ["light", "dark"] as const) test(`guide has no WCAG AA violations (${colorScheme})`, async ({ page }) => {
  await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
  await ganzerRundgang(page);
  for (let i = 0; i < 3; i++) {
    const r = await new AxeBuilder({ page }).include(".anleitung__card").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(r.violations).toEqual([]);
    await guide(page).getByRole("button", { name: "Weiter" }).click();
  }
});
