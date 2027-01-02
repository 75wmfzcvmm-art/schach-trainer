import { expect, test } from "@playwright/test";
import { examplePack, onboardWithItalian, servePacks, skipReplay, solveCurrent } from "./helpers";

test("after a round the journey plays in full screen, then the end screen appears", async ({ page }) => {
  await servePacks(page);
  // Mit Stufe gehören die beiden Testkarten zur Reise, sonst zählen sie als seltene Abzweigung
  await page.route("**/packs/italian-game-white.json", r => r.fulfill({ json: { ...examplePack, cards: examplePack.cards.map((c: object) => ({ ...c, level: 1 })) } }));
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  const film = page.locator(".reisefilm"), head = page.locator(".train__head");
  for (let i = 0; i < 12 && !(await film.isVisible()); i++) {
    await skipReplay(page);
    await solveCurrent(page);
    await page.getByRole("button", { name: "Weiter" }).click();
    await expect(film.or(head)).toBeVisible();
    await page.waitForTimeout(400);
  }
  await expect(film).toBeVisible();
  const box = (await film.boundingBox())!, view = page.viewportSize()!;
  expect([box.width, box.height]).toEqual([view.width, view.height]);
  await expect(film.getByText(/Karten? weiter$/)).toBeVisible();
  if (process.env.BILDER) { await page.waitForTimeout(1500); await page.screenshot({ path: `${process.env.BILDER}/film.png` }); }
  await expect(page.getByRole("heading", { name: "Sitzung geschafft!" })).toBeVisible({ timeout: 10000 });
  await expect(film).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Fertig" })).toBeInViewport({ ratio: 1 });
  // Auf dem Endbildschirm steht die Reise schon fertig da: Figur und Weg sind zu sehen
  await expect(page.locator(".done__way [data-boat] *").first()).toBeAttached();
  await expect(page.locator(".done__way [data-done]")).not.toHaveAttribute("stroke-dasharray", /^0 /);
  if (process.env.BILDER) { await page.waitForTimeout(1500); await page.screenshot({ path: `${process.env.BILDER}/film-ende.png` }); }
});
