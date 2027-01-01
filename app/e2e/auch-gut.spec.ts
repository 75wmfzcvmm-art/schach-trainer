import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { onboardWithItalian, play, servePacks, skipReplay } from "./helpers";

const read = (p: string) => JSON.parse(readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8"));
const pack = read("packs/italian-game-white.json");
const file = read("notes/italian-game-white.alts.json");
const alts = file.cards;
/** Echte Karte mit zwei guten Alternativen gleich beim ersten Zug und den meisten Erklärschritten. */
const card = pack.cards
  .filter((c: { id: string; type: string }) => c.type === "key_move" && alts[c.id]?.length === 2 && alts[c.id][0].step === 0)
  .sort((a: { explainParts: object }, b: { explainParts: object }) => Object.keys(b.explainParts).length - Object.keys(a.explainParts).length)[0];

/** Der letzte Schritt mit dem längsten erlaubten Satz (90 Zeichen): Auch der muss Platz haben. */
alts[card.id][1].text = `${alts[card.id][1].text.split(" ")[0]} deckt deinen Bauern d4 und bringt deinen Springer ins Spiel, danach kommt die Rochade`.slice(0, 89) + ".";

const shot = (page: Page, name: string) => process.env.BILDER ? page.screenshot({ path: `${process.env.BILDER}/${name}.png` }) : undefined;

for (const { width, scheme } of [{ width: 390, scheme: "light" }, { width: 320, scheme: "dark" }] as const) {
  test(`gute Alternativen durchklicken, das Brett zieht mit, nichts rutscht aus dem Bild (${width}, ${scheme})`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
    await page.emulateMedia({ colorScheme: scheme });
    await servePacks(page);
    await page.route("**/packs/italian-game-white.json", r => r.fulfill({ json: { ...pack, cards: [card] } }));
    await page.route("**/notes/italian-game-white.alts.json", r => r.fulfill({ json: file }));
    await onboardWithItalian(page);
    await page.getByRole("button", { name: /Training starten/ }).click();
    await skipReplay(page);
    for (let i = 0; i < card.solution.length; i += 2) await play(page, card.solution[i]);
    await page.getByRole("button", { name: /^Warum dieser Zug/ }).click();
    /** Gambis Text ist ganz zu sehen, nicht hinter den Knöpfen. */
    const readable = () => expect.poll(() => page.evaluate(() =>
      document.querySelector(".train__actions")!.getBoundingClientRect().top - document.querySelector(".train__coach")!.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0);
    const status = page.locator(".train__coach");
    await expect(status).toContainText("Warum:");
    await readable();
    await page.waitForTimeout(2200);
    await shot(page, `${width}-1-warum`);
    for (const [i, a] of alts[card.id].entries()) {
      const next = page.getByRole("button", { name: i ? /Noch ein Zug/ : /Auch gut/ });
      while (!(await next.isVisible())) await page.getByRole("button", { name: /Nächster Schritt/ }).click();
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.click();
      const skip = page.getByRole("button", { name: "Überspringen" });
      if (await skip.isVisible()) { await shot(page, `${width}-${i + 2}-weg`); await skip.click(); }
      await expect(status).toContainText(a.text);
      await readable();
      await expect(page.locator(".board-wrap")).toHaveAttribute("data-movable", "black", { timeout: 5000 });
      await page.waitForTimeout(400);
      await shot(page, `${width}-${i + 2}-auch-gut`);
    }
    await expect(page.getByRole("button", { name: "Fertig" })).toBeInViewport({ ratio: 1 });
    // Das Blatt: das Wesentliche passt ohne Scrollen, Einzelheiten klappen auf.
    await page.getByRole("button", { name: "Alles lesen" }).click();
    const sheet = page.getByRole("dialog");
    await expect(sheet.getByRole("button", { name: "Am Brett zeigen" })).toBeInViewport({ ratio: 1 });
    await page.waitForTimeout(500);
    await shot(page, `${width}-4-blatt`);
    await sheet.getByText("Andere Züge", { exact: true }).click();
    await expect(sheet.getByText(alts[card.id][0].text)).toBeVisible();
    await shot(page, `${width}-5-blatt-auf`);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(violations.flatMap(v => v.nodes.map(n => `${v.id} ${n.target} ${n.any[0]?.message}`))).toEqual([]);
    await sheet.getByRole("button", { name: "Schließen" }).click();
    await expect(page.getByRole("button", { name: "Weiter" })).toBeVisible();
  });
}
