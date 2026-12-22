import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { onboardWithItalian, servePacks } from "./helpers";

/** Barrierefreiheit nach WCAG 2.1 AA (Rechts-Todo 17): jede Hauptseite im hellen und im dunklen Modus. */
const SCREENS = ["", "openings", "analyse", "progress", "settings", "shop", "kit", "journey/italian-game-white"];

async function violations(page: Page) {
  // Ohne Animationen messen: sonst erwischt axe z. B. eine Sprechblase, die gerade erst einblendet (Kontrast 1,06 statt 12)
  await page.addStyleTag({ content: "*, *::before, *::after { animation: none !important; transition: none !important; }" });
  await page.waitForTimeout(600);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  return r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(" ")).slice(0, 3).join(" | ")}`);
}

for (const scheme of ["light", "dark"] as const) {
  test(`no WCAG AA violations on the main screens (${scheme})`, async ({ page }) => {
    await servePacks(page);
    await page.emulateMedia({ colorScheme: scheme });
    await onboardWithItalian(page);
    const found: string[] = [];
    for (const s of SCREENS) {
      await page.evaluate(h => { location.hash = h; }, `#/${s}`);
      found.push(...(await violations(page)).map(v => `#/${s} ${v}`));
    }
    await page.getByRole("button", { name: "Heute" }).click();
    await page.getByRole("button", { name: /Training starten/ }).click();
    await page.locator(".board").waitFor();
    found.push(...(await violations(page)).map(v => `#/train ${v}`));
    expect(found).toEqual([]);
  });
}
