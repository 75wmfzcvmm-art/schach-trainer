import { expect, test } from "@playwright/test";
import { onboardWithItalian, servePacks } from "./helpers";

test.beforeEach(async ({ page }) => { await servePacks(page); });

test("the journey card on Heute opens the journey with its places", async ({ page }) => {
  await onboardWithItalian(page);
  const card = page.getByRole("button", { name: /Italienische Partie 0 von \d+ Orten/ });
  await expect(card).toBeVisible();
  const shots = process.env.JOURNEY_SHOTS;
  if (shots) for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await card.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${shots}/heute-${scheme}-${test.info().project.name}.png` });
  }
  await card.click();
  await expect(page.getByRole("heading", { name: /Italienisch/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Venedig/ })).toBeVisible();
  await page.getByRole("button", { name: /^Venedig/ }).click();
  await expect(page.getByRole("dialog", { name: "Venedig" })).toBeVisible();
  await expect(page.getByText("Auf dem Weg lernst du")).toBeVisible();
  if (shots) {
    await page.screenshot({ path: `${shots}/blatt-${test.info().project.name}.png` });
    await page.keyboard.press("Escape");
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${shots}/reise-${scheme}-${test.info().project.name}.png` });
    }
  } else await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Zurück zu Heute" }).click();
  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
});
