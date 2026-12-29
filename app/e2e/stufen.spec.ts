import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { onboardWithItalian, play, servePacks } from "./helpers";

interface PackCard { id: string; type: string; level: number; baseId: string | null; solution: string[] }
const pack = JSON.parse(readFileSync(new URL("../public/packs/italian-game-white.json", import.meta.url), "utf8")) as { cards: PackCard[] };
const level = (n: number) => pack.cards.filter(c => c.level === n);

// Sonst lädt der Service Worker in WebKit am Test vorbei die echten Motive dazu
test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ page }) => {
  await servePacks(page);
  await page.route("**/packs/italian-game-white.json", r => r.fulfill({ json: pack }));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await onboardWithItalian(page);
});

/** Trägt Karten als geübt ein (nicht fällig), einige davon zuletzt falsch, und lädt „Heute“ neu. */
async function seed(page: Page, ids: string[], wrong: string[] = []) {
  await page.evaluate(async ({ ids, wrong }) => {
    for (const { name } of await indexedDB.databases()) await new Promise<void>((ok, fail) => {
      const r = indexedDB.open(name!);
      r.onerror = () => fail(r.error);
      r.onsuccess = () => {
        if (!r.result.objectStoreNames.contains("states")) { r.result.close(); ok(); return; }
        const tx = r.result.transaction("states", "readwrite"), last = new Date(Date.now() - 2 * 86_400_000), due = new Date(Date.now() + 9 * 86_400_000);
        for (const id of ids) tx.objectStore("states").put({ due, stability: 10, difficulty: 5, elapsed_days: 1, scheduled_days: 10, learning_steps: 0, reps: 2, lapses: 0, state: 2,
          last_review: last, introduced: last, lastResult: wrong.includes(id) ? "wrong" : "correct" }, id);
        tx.oncomplete = () => { r.result.close(); ok(); };
      };
    });
  }, { ids, wrong });
  await page.reload();
  await page.locator(".jcard:not(.jcard--loading)").waitFor();
}

test("Stufe 2 bleibt zu, solange zu viele Karten falsch waren: Heute und Reise sagen dasselbe", async ({ page }) => {
  await seed(page, level(1).map(c => c.id), level(1).filter(c => !c.baseId).slice(0, 6).map(c => c.id));
  // Erst die Ankunft ansehen, danach steht auf „Heute“ der Grund für die Sperre
  await page.locator(".jcard").click();
  await expect(page.getByText("Stufe 1 gesehen. Löse noch 3 Karten richtig, dann öffnet sich Stufe 2.")).toBeVisible();
  await page.getByRole("button", { name: "Weiterreisen" }).click();
  await expect(page.getByText("Löse noch 3 Karten aus Stufe 1 richtig, dann geht es hier weiter.")).toBeVisible();
  await expect(page.locator(".toast")).toHaveCount(0, { timeout: 10_000 }); // halb ausgeblendet stört er die Kontrastmessung
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(", ")}`)).toEqual([]);
  }
  // Nichts fällig: Hinweis statt leerer Runde
  await page.getByRole("button", { name: "Training starten" }).click();
  await expect(page.getByText(/steht gerade nichts an/)).toBeVisible();
  await page.getByRole("button", { name: "Zurück zu Heute" }).click();
  await expect(page.locator(".jcard")).toContainText("Löse noch 3 Karten aus Stufe 1 richtig");
  if (process.env.STUFEN_SHOTS) await page.screenshot({ path: `${process.env.STUFEN_SHOTS}/heute-gesperrt-${test.info().project.name}.png` });
});

test("bekannter Anfang läuft vor, gefragt sind nur die neuen Züge, auch nach einem Fehler", async ({ page }) => {
  const line = level(2).find(c => c.type === "line" && c.solution.length === 13)!;
  const fresh = line.solution.slice(10).filter((_, i) => i % 2 === 0);
  await seed(page, [...level(1), ...level(2)].map(c => c.id).filter(id => id !== line.id));
  await page.getByRole("button", { name: "Training starten" }).click();
  await expect(page.getByText("Den Anfang kennst du schon.")).toBeVisible();
  // Vorspiel ganz laufen lassen, die neuen Züge mitspielen
  await expect(page.getByText("Den Anfang kennst du schon.")).toBeHidden({ timeout: 20_000 });
  for (const m of fresh) await play(page, m);
  await expect(page.getByText(/Gleich frage ich dich das ohne Hilfe/)).toBeVisible();
  // „Warum?“ läuft durch
  await page.getByRole("button", { name: /Warum dieser Zug/ }).click();
  await expect(page.getByRole("button", { name: /Nächster Schritt|Fertig/ })).toBeVisible();
  while (await page.getByRole("button", { name: /Nächster Schritt/ }).isVisible()) await page.getByRole("button", { name: /Nächster Schritt/ }).click();
  await page.getByRole("button", { name: "Fertig" }).click();
  await page.getByRole("button", { name: "Weiter", exact: true }).click();
  // Abfrage ohne Hilfe: erst ein falscher Zug, dann die Lösung
  const skip = page.getByRole("button", { name: /Überspringen|Kenn ich schon/ });
  await skip.click();
  await expect(skip).toBeHidden();
  await play(page, "a2a4");
  await page.getByRole("button", { name: /^Nochmal \(/ }).click();
  for (const m of fresh) await play(page, m);
  await page.getByRole("button", { name: "Weiter", exact: true }).click();
  // Nach dem Fehler kommt sie noch einmal, wieder mit bekanntem Anfang
  await skip.click();
  await expect(skip).toBeHidden();
  for (const m of fresh) await play(page, m);
  await page.getByRole("button", { name: /Warum dieser Zug/ }).waitFor();
});
