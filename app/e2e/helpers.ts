import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";

const root = new URL("../../", import.meta.url);
export const examplePack = JSON.parse(readFileSync(new URL("schema/fixtures/example-pack.json", root), "utf8"));
export const exampleNotes = JSON.parse(readFileSync(new URL("app/test/fixtures/notes-italian.json", root), "utf8"));
export const oldBackup = JSON.parse(readFileSync(new URL("app/test/fixtures/old-backup.json", root), "utf8"));
export const fixtureIndex = {
  version: 2,
  entries: [
    { slug: "italian-game-white", name: "Italian Game", color: "white", counts: { trap_punish: 1, line: 1 }, generated: "x", hash: "e2e", notes: "e2e-notes", moves: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"] },
    { slug: "caro-kann-defense-black", name: "Caro-Kann Defense", color: "black", counts: {}, generated: "", hash: "", moves: ["e2e4", "c7c6"] },
  ],
};

/** Kartenpakete aus festen Testdaten statt vom Server. */
export async function servePacks(page: Page) {
  await page.route("**/packs/index.json", r => r.fulfill({ json: fixtureIndex }));
  await page.route("**/motifs/index.json", r => r.fulfill({ json: {} })); // Testkarten ohne echte Motive
  await page.route("**/packs/italian-game-white.json", r => r.fulfill({ json: examplePack }));
  await page.route("**/notes/italian-game-white.json", r => r.fulfill({ json: exampleNotes }));
}

/** Klickt Start- und Zielfeld eines UCI-Zugs auf dem Brett (Weiß unten). */
export async function play(page: Page, uci: string, color: "white" | "black" = "white") {
  await page.locator(`.board-wrap[data-movable="${color}"]`).waitFor();
  const box = (await page.locator(".board-wrap .board").boundingBox())!;
  const s = box.width / 8;
  const at = (sq: string) => ({ x: box.x + (sq.charCodeAt(0) - 97 + 0.5) * s, y: box.y + (8 - Number(sq[1]) + 0.5) * s });
  const a = at(uci.slice(0, 2)), b = at(uci.slice(2, 4));
  await page.mouse.click(a.x, a.y);
  await page.mouse.click(b.x, b.y);
  // Warten, bis die App den Zug angenommen hat (Brett kurz gesperrt), sonst klickt der nächste Zug zu früh.
  await page.locator('.board-wrap[data-movable="none"]').waitFor({ timeout: 3000 }).catch(() => undefined);
}

/** Wartet, bis das Brett wieder Züge annimmt (Gegnerzug fertig). */
export const movable = (page: Page) => page.locator(".board cg-board").waitFor();

/**
 * Die Anleitung verschwindet sofort und wird erst danach als gesehen gespeichert: vor dem Neuladen abwarten.
 * Ist der Speicher gesperrt (eigener Test), gibt es nichts abzuwarten.
 */
export async function guideSaved(page: Page) {
  await page.locator(".anleitung").waitFor({ state: "detached" });
  await expect.poll(() => page.evaluate(() => new Promise<boolean>(ok => {
    try {
      const r = indexedDB.open("muster-trainer");
      r.onerror = () => ok(true);
      r.onsuccess = () => {
        const q = r.result.transaction("meta").objectStore("meta").get("guideSeen");
        q.onsuccess = () => { r.result.close(); ok(q.result > 0); };
      };
    } catch { ok(true); }
  }))).toBe(true);
}

/** Schließt die Klick-Anleitung, die beim ersten „Heute“ einmal erscheint. */
export async function skipGuide(page: Page) {
  await page.getByRole("button", { name: "Anleitung überspringen" }).click();
  await guideSaved(page);
}

/** Einstieg: Aufgabe und Hinweis zum Home-Bildschirm überspringen. */
export async function skipFirstTask(page: Page) {
  await page.getByRole("button", { name: "Überspringen" }).click();
  await page.getByRole("button", { name: "Später" }).click();
}

/** Kapitel beim ersten Besuch einer Seite abschalten, sonst lägen sie in jedem Test über der Seite (eigener Test in guide.spec.ts). */
async function skipPageGuides(page: Page) {
  await page.evaluate(() => new Promise<void>(ok => {
    try {
      const r = indexedDB.open("muster-trainer");
      r.onerror = () => ok();
      r.onsuccess = () => {
        const tx = r.result.transaction("meta", "readwrite");
        tx.objectStore("meta").put(["openings", "analyse", "ranking", "progress", "album", "shop", "journey"], "guidePages");
        tx.oncomplete = () => { r.result.close(); ok(); };
      };
    } catch { ok(); }
  }));
}

export async function onboardWithItalian(page: Page, guide: "skip" | "keep" = "skip") {
  await page.goto("./");
  await skipFirstTask(page);
  await page.getByRole("button", { name: "Ich kenne schon ein paar" }).click();
  await page.getByRole("button", { name: /Italienische Partie.*Weiß/ }).click();
  await page.getByRole("button", { name: /Weiter mit 1 Eröffnung/ }).click();
  await page.getByRole("button", { name: "10 Minuten, normal" }).click();
  // Die erste Runde startet von selbst; die Tests beginnen auf „Heute“
  await page.getByRole("button", { name: "Training beenden" }).click();
  // Erst wenn die Startseite steht, ist der Einstieg gespeichert (sonst landet ein schnelles Neuladen wieder im Einstieg)
  if (guide === "skip") { await skipGuide(page); await skipPageGuides(page); }
  await page.getByRole("heading", { name: "Heute" }).waitFor();
}

export async function seedOldDatabases(page: Page, data: typeof oldBackup) {
  await page.evaluate(async d => {
    const put = (name: string, store: string, rows: [string, unknown][]) => new Promise<void>((ok, fail) => {
      const r = indexedDB.open(name, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(store);
      r.onerror = () => fail(r.error);
      r.onsuccess = () => {
        const tx = r.result.transaction(store, "readwrite");
        for (const [k, v] of rows) tx.objectStore(store).put(v, k);
        tx.oncomplete = () => { r.result.close(); ok(); };
      };
    });
    await put("schach-cards", "cards", d.cards.map((c: { id: string }) => [c.id, c]));
    await put("schach-state", "state", d.state);
    await put("schach-meta", "meta", d.meta);
  }, data);
}

/** Löst die aktuell gezeigte Karte des Test-Pakets (Falle oder Linie). */
export async function solveCurrent(page: Page) {
  await page.getByRole("button", { name: /Überspringen|Kenn ich schon/ }).waitFor({ state: "hidden" });
  await page.waitForTimeout(300);
  const kind = await page.locator(".train__head .train__kind").innerText();
  const moves = /linie|eröffnung/i.test(kind) ? ["e2e4", "g1f3", "f1c4"] : ["f3d4", "e1g1"];
  for (const m of moves) await play(page, m);
  await page.locator(".coach--happy, .coach--cheer").first().waitFor();
}

/** Vorspiel überspringen, falls es noch läuft; neue Linien mit „Kenn ich schon“ gleich abfragen lassen. */
export async function skipReplay(page: Page) {
  await page.getByRole("button", { name: /Überspringen|Kenn ich schon/ }).click({ timeout: 1500 }).catch(() => undefined);
}
