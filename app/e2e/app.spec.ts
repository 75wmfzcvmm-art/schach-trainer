import { expect, test } from "@playwright/test";
import { oldBackup, onboardWithItalian, play, seedOldDatabases, servePacks, skipReplay, solveCurrent } from "./helpers";

test.beforeEach(async ({ page }) => { await servePacks(page); });

test("first start to first solved card", async ({ page }) => {
  await onboardWithItalian(page);
  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await solveCurrent(page);
  await expect(page.getByRole("progressbar", { name: "1 von 2" })).toBeVisible();
  await page.waitForTimeout(1300);
  await skipReplay(page);
  await solveCurrent(page);
  await expect(page.getByRole("heading", { name: "Sitzung geschafft!" })).toBeVisible();
  await expect(page.getByText("2 von 2 richtig")).toBeVisible();
});

test("offline training works", async ({ page, context }) => {
  await onboardWithItalian(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
  await page.getByRole("button", { name: /Training starten/ }).click();
  await expect(page.locator(".board cg-board")).toBeVisible();
  await context.setOffline(false);
});

test("migration from old idb keeps progress and selection", async ({ page }) => {
  await page.goto("./LICENSES.txt");
  await seedOldDatabases(page, oldBackup);
  await page.goto("./");
  await expect(page.getByText("Dein bisheriger Lernstand wurde übernommen.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
  await expect(page.getByText("Aktiv trainiert")).toBeVisible();
  const migrated = await page.evaluate(() => new Promise<number>(ok => {
    const r = indexedDB.open("muster-trainer");
    r.onsuccess = () => { const q = r.result.transaction("states").objectStore("states").count(); q.onsuccess = () => ok(q.result); };
  }));
  expect(migrated).toBe(3);
});

test("startup guard rescue when the app bundle does not load", async ({ page }) => {
  await page.route("**/assets/index-*.js", r => r.abort());
  await page.goto("./");
  await expect(page.getByText("Die App konnte nicht starten")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Sicherung herunterladen" })).toBeVisible();
  await expect(page.getByRole("button", { name: "App reparieren" })).toBeVisible();
});

test("wrong again while practising shows the solution again", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await page.getByRole("button", { name: "Überspringen" }).waitFor({ state: "hidden" });
  const line = /linie/i.test(await page.locator(".train__head .eyebrow").innerText());
  const wrong = line ? "d2d4" : "d2d3";
  await play(page, wrong);
  await page.getByRole("button", { name: "Lösung zeigen" }).click();
  await page.getByRole("button", { name: "Selbst nachspielen" }).click();
  await play(page, wrong);
  await expect(page.getByText("Nicht ganz – ich zeig’s dir nochmal.")).toBeVisible();
  await page.getByRole("button", { name: "Selbst nachspielen" }).click();
  for (const m of line ? ["e2e4", "g1f3", "f1c4"] : ["f3d4", "e1g1"]) await play(page, m);
  await expect(page.getByText("Jetzt sitzt es. Die Karte kommt gleich nochmal.")).toBeVisible();
});

test("very first start shows the intro video once, skippable", async ({ page }) => {
  await page.route("**/intro/vorstellung.mp4", () => undefined); // Video bleibt „am Laden“, Intro sichtbar
  await page.goto("./");
  await expect(page.locator("video.intro__video")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mit Ton ansehen" })).toBeVisible();
  await page.getByRole("button", { name: "Überspringen" }).click();
  await expect(page.getByRole("heading", { name: "Eröffnungen, die sitzen." })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Eröffnungen, die sitzen." })).toBeVisible();
  await expect(page.locator("video.intro__video")).toHaveCount(0);
});

test("intro video with blocked autoplay starts with a tap on the play button", async ({ page }) => {
  await page.route("**/intro/**", r => r.continue()); // echtes Video
  await page.addInitScript(() => {   // Stromsparmodus: erster (automatischer) Start wird verweigert
    const orig = HTMLMediaElement.prototype.play;
    let first = true;
    HTMLMediaElement.prototype.play = function () {
      if (first) { first = false; return Promise.reject(new DOMException("blocked", "NotAllowedError")); }
      return orig.call(this);
    };
  });
  await page.goto("./");
  await page.getByRole("button", { name: "Video abspielen" }).click();
  await expect(page.getByRole("button", { name: "Video abspielen" })).toHaveCount(0);
  await expect.poll(() => page.locator("video.intro__video").evaluate(v => (v as HTMLVideoElement).currentTime), { timeout: 10000 }).toBeGreaterThan(0.5);
  expect(await page.locator("video.intro__video").evaluate(v => (v as HTMLVideoElement).muted)).toBe(false);
});
