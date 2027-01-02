import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { onboardWithItalian, play, servePacks, skipReplay, solveCurrent } from "./helpers";

const shot = (page: Page, name: string) => process.env.BILDER ? page.screenshot({ path: `${process.env.BILDER}/${name}.png` }) : undefined;

for (const { width, height, scheme } of [{ width: 390, height: 844, scheme: "light" }, { width: 320, height: 568, scheme: "dark" }] as const) {
  test(`playing on freely shows the three best lines and how the evaluation changes (${width}, ${scheme})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: scheme });
    await servePacks(page);
    await onboardWithItalian(page);
    await page.getByRole("button", { name: /Training starten/ }).click();
    await skipReplay(page);
    await solveCurrent(page);
    const lines = page.getByRole("region", { name: "Die besten Züge" });
    await expect(lines).toHaveCount(0);
    const side = await page.locator(".board-wrap").getAttribute("data-movable");
    await play(page, side === "black" ? "g8f6" : "b1c3", side as "white" | "black");
    await expect(lines.getByRole("listitem").filter({ hasText: /\d\. |\d… /  })).toHaveCount(3, { timeout: 20000 });
    await expect(page.getByRole("img", { name: /^Bewertung .*\d$/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Weiter" })).toBeInViewport({ ratio: 1 });
    /** Die Linien liegen nicht hinter den Knöpfen. */
    if (height > 800) expect(await page.evaluate(() => document.querySelector(".train__actions")!.getBoundingClientRect().top - document.querySelector(".linien")!.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await shot(page, `linien-${width}-1`);
    // Nächster Zug: Die Linien rechnen neu, die Leiste zeigt vorher und jetzt
    const first = await lines.getByRole("listitem").first().innerText();
    await play(page, side === "black" ? "d2d3" : "a7a6", side === "black" ? "white" : "black");
    await expect(page.getByRole("img", { name: /^Bewertung vorher .+, jetzt/ })).toBeVisible({ timeout: 20000 });
    await expect(lines.getByRole("listitem").first()).not.toHaveText(first);
    await shot(page, `linien-${width}-2`);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(violations.flatMap(v => v.nodes.map(n => `${v.id} ${n.target} ${n.any[0]?.message}`))).toEqual([]);
    // Zug zurück, dann zurück zur Karte: Gambi ist wieder da
    await page.getByRole("button", { name: "Zug zurück" }).click();
    await page.getByRole("button", { name: "Zug zurück" }).click();
    await expect(lines).toHaveCount(0);
    await expect(page.locator(".train__coach")).toBeVisible();
    await page.getByRole("button", { name: "Die besten Züge" }).click();
    await expect(lines.getByRole("listitem").filter({ hasText: /\d\. |\d… /  })).toHaveCount(3, { timeout: 20000 });
    await shot(page, `linien-${width}-3`);
  });
}
