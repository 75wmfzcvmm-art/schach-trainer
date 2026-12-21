import { expect, test } from "@playwright/test";
import { onboardWithItalian, servePacks, skipReplay, solveCurrent } from "./helpers";

test.skip(true, "Blitze sind ausgeblendet (ui/features.ts)");

test.beforeEach(async ({ page }) => { await servePacks(page); });

test("Blitze: Geschenk angekündigt, im Training verdient, geöffnet, im Shop ausgegeben", async ({ page }) => {
  await onboardWithItalian(page);
  await expect(page.getByText("Dein Startgeschenk wartet")).toBeVisible();
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await solveCurrent(page);
  await expect(page.getByRole("img", { name: /Blitze Guthaben/ })).not.toHaveAccessibleName("0 Blitze Guthaben");
  await page.getByRole("button", { name: "Weiter" }).click();
  await skipReplay(page);
  await solveCurrent(page);
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByRole("heading", { name: "Sitzung geschafft!" })).toBeVisible();
  await page.getByRole("button", { name: "Geschenk öffnen" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Geschenk öffnen" }).click();
  await expect(page.getByRole("heading", { name: "Blitze für dich" })).toBeVisible();
  await page.getByRole("button", { name: "Zum Shop" }).click();
  await expect(page.getByRole("heading", { name: "Shop" })).toBeVisible();
  await page.getByRole("group", { name: "Deine Figuren" }).getByRole("button", { name: "e-Bauer" }).click();
  await page.getByRole("button", { name: /Knappe/ }).click();
  await expect(page.getByText(/fehlen dir noch/)).toBeVisible();
});
