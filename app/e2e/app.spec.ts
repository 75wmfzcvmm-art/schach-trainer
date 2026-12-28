import { expect, test } from "@playwright/test";
import { oldBackup, onboardWithItalian, play, seedOldDatabases, servePacks, skipFirstTask, skipGuide, skipReplay, solveCurrent } from "./helpers";

test.beforeEach(async ({ page }) => { await servePacks(page); });

test("first start to first solved card", async ({ page }) => {
  await onboardWithItalian(page);
  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await solveCurrent(page);
  await expect(page.getByRole("progressbar", { name: "1 von 2" })).toBeVisible();
  // Züge der gelösten Karte durchblättern, dann selbst weiter
  const pos = page.locator(".train__navpos");
  const [n] = (await pos.innerText()).split("/").map(Number).slice(1);
  await page.getByRole("button", { name: "Zug zurück" }).click();
  await expect(pos).toHaveText(`${n - 1}/${n}`);
  await page.getByRole("button", { name: "Weiter" }).click();
  // Beide Karten sitzen gleich beim ersten Mal → nur noch die zweite Karte
  await skipReplay(page);
  await solveCurrent(page);
  await page.getByRole("button", { name: "Weiter" }).click();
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
  // Bisherige Nutzer sehen das Tutorial der neuen Fassung (TOUR_VERSION) einmal – die Auswahl bleibt erhalten
  await skipFirstTask(page);
  await page.getByRole("button", { name: "Ich kenne schon ein paar" }).click();
  await page.getByRole("button", { name: /Weiter mit \d+ Eröffnung/ }).click();
  await page.getByRole("button", { name: "10 Minuten, normal" }).click();
  await skipGuide(page);
  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
  await expect(page.getByText("Dein Weg")).toBeVisible();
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
  const line = /linie|eröffnung/i.test(await page.locator(".train__head .train__kind").innerText());
  const wrong = line ? "d2d4" : "d2d3";
  await play(page, wrong);
  await page.getByRole("button", { name: "Lösung zeigen" }).click();
  await page.getByRole("button", { name: "Selbst nachspielen" }).click();
  await play(page, wrong);
  await expect(page.getByText("Nicht ganz. Ich zeig’s dir nochmal.")).toBeVisible();
  await page.getByRole("button", { name: "Selbst nachspielen" }).click();
  for (const m of line ? ["e2e4", "g1f3", "f1c4"] : ["f3d4", "e1g1"]) await play(page, m);
  await expect(page.getByText(/Die Karte kommt gleich nochmal|Wir üben das gleich noch einmal/)).toBeVisible();
});

test("very first start: solve a task, answer three questions, then the first round shows new moves before asking", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("video")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Eröffnungen, die sitzen." })).toBeVisible();
  await play(page, "h5f7");
  await expect(page.getByText(/Schachmatt!/)).toBeVisible();
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.getByRole("button", { name: "Später" }).click();
  await page.getByRole("button", { name: "Ich fange gerade an" }).click();
  await page.getByRole("button", { name: /Weiter mit/ }).click();
  await page.getByRole("button", { name: "10 Minuten, normal" }).click();
  // Runde läuft sofort, ohne „Heute“ und ohne Anleitung
  await expect(page.locator(".train__head")).toBeVisible();
  await expect(page.locator(".anleitung")).toHaveCount(0);
  for (let i = 0; i < 3; i++) {
    const zeigen = page.getByRole("button", { name: "Kenn ich schon" });
    if (await zeigen.isVisible()) {
      await expect(page.getByText("Jetzt du: Spiel es selbst nach.")).toBeVisible({ timeout: 20_000 });
      for (const m of ["e2e4", "g1f3", "f1c4"]) await play(page, m);
      await expect(page.getByText(/Gleich frage ich dich das ohne Hilfe/)).toBeVisible();
    } else {
      await skipReplay(page);
      await solveCurrent(page);
    }
    await page.getByRole("button", { name: "Weiter" }).click();
  }
  await expect(page.getByRole("heading", { name: "Sitzung geschafft!" })).toBeVisible();
  await expect(page.getByText("neu gemeistert")).toHaveCount(0);
  // Die Knöpfe stehen unten fest, auch wenn Reisen und Morgen-Karte darüber lang sind.
  await expect(page.getByRole("button", { name: "Fertig" })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Fertig" }).click();
  await expect(page.locator(".anleitung__card")).toBeVisible();
  await expect(page.locator(".anleitung__top .num")).toHaveText("1 von 3");
});

test("dragging a piece lifts it and highlights the target square", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await page.getByRole("button", { name: "Überspringen" }).waitFor({ state: "hidden" });
  const line = /linie|eröffnung/i.test(await page.locator(".train__head .train__kind").innerText());
  const [from, to] = line ? ["e2", "e4"] : ["f3", "d4"];
  await page.locator('.board-wrap[data-movable="white"]').waitFor();
  const box = (await page.locator(".board-wrap .board").boundingBox())!;
  const s = box.width / 8;
  const at = (sq: string) => ({ x: box.x + (sq.charCodeAt(0) - 97 + 0.5) * s, y: box.y + (8 - Number(sq[1]) + 0.5) * s });
  const a = at(from), b = at(to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 });
  await page.mouse.move(b.x, b.y, { steps: 4 });
  const hover = page.locator(".board-hover");
  await expect(hover).toBeVisible();
  const hb = (await hover.boundingBox())!;
  expect(Math.abs(hb.x + hb.width / 2 - b.x)).toBeLessThan(4);
  expect(Math.abs(hb.y + hb.height / 2 - b.y)).toBeLessThan(4);
  // Großer Zielkreis: zwei Felder breit, rund
  expect(Math.abs(hb.width - 2 * s)).toBeLessThan(3);
  expect(await hover.evaluate(h => getComputedStyle(h).borderRadius)).toBe("50%");
  const piece = page.locator("piece.dragging");
  const pb = (await piece.boundingBox())!;   // Figur sitzt unter dem Finger, nicht versetzt
  expect(Math.abs(pb.x + pb.width / 2 - b.x)).toBeLessThan(6);
  expect(Math.abs(pb.y + pb.height / 2 - b.y)).toBeLessThan(6);
  // Angehoben: deutlich größer und über dem Finger, damit er sie nicht verdeckt
  const lifted = await piece.evaluate(p => new DOMMatrix(getComputedStyle(p, "::before").transform));
  expect(lifted.a).toBeGreaterThan(1.6);
  expect(lifted.f).toBeLessThan(-pb.height * 0.4);
  await page.mouse.up();
  await expect(hover).toBeHidden();
  await page.locator('.board-wrap[data-movable="none"]').waitFor({ timeout: 8000 });
});

test("a wrong move can be retried on the real board", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await page.getByRole("button", { name: "Überspringen" }).waitFor({ state: "hidden" });
  const line = /linie|eröffnung/i.test(await page.locator(".train__head .train__kind").innerText());
  await play(page, line ? "d2d4" : "d2d3");
  await page.getByRole("button", { name: "Nochmal (2/3)" }).click();
  await expect(page.getByText("Versuch 2 von 3. Schau genau hin.")).toBeVisible();
  for (const m of line ? ["e2e4", "g1f3", "f1c4"] : ["f3d4", "e1g1"]) await play(page, m);
  await page.locator(".coach--happy, .coach--cheer").first().waitFor();
});

test("after three wrong tries the app shows the move, then you go on", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await page.getByRole("button", { name: "Überspringen" }).waitFor({ state: "hidden" });
  const line = /linie|eröffnung/i.test(await page.locator(".train__head .train__kind").innerText());
  const wrong = line ? "d2d4" : "d2d3";
  await play(page, wrong);
  await page.getByRole("button", { name: "Nochmal (2/3)" }).click();
  await play(page, wrong);
  await page.getByRole("button", { name: "Nochmal (3/3)" }).click();
  await play(page, wrong);
  await page.getByRole("button", { name: "Zug zeigen" }).click();
  await expect(page.getByText(/Wieder 3 Versuche/)).toBeVisible();
  for (const m of line ? ["g1f3", "f1c4"] : ["e1g1"]) await play(page, m);
  await expect(page.getByText(/Die Karte kommt gleich nochmal|Wir üben das gleich noch einmal/)).toBeVisible();
});

test("app keeps working when Safari forbids storage (private tab, cookies blocked)", async ({ page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = function () { throw new DOMException("IDBFactory.open() called in an invalid security context", "SecurityError"); };
  });
  await onboardWithItalian(page);
  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await page.locator('.board-wrap[data-movable="white"]').waitFor();
  await expect(page.getByText(/IDBFactory/)).toHaveCount(0);
});

test("progress ring of an active opening tile is drawn above the mini board pieces", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: "Eröffnungen" }).last().click();
  const ring = page.locator(".tile--active .tile__ring");
  await ring.waitFor();
  // Figuren sind sonst für elementFromPoint unsichtbar (pointer-events: none).
  await page.addStyleTag({ content: ".mini-board piece { pointer-events: auto !important; }" });
  const onTop = await ring.evaluate(el => {
    const r = el.getBoundingClientRect();
    const pts = [0.3, 0.5, 0.7].flatMap(x => [0.3, 0.5, 0.7].map(y => [r.left + r.width * x, r.top + r.height * y]));
    return pts.every(([x, y]) => { const hit = document.elementFromPoint(x, y); return !!hit && el.contains(hit); });
  });
  expect(onTop).toBe(true);
});

test("an opening's variations can be watched move by move with explanations", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: "Eröffnungen" }).last().click();
  await page.getByRole("button", { name: /Italienische Partie.*Weiß/ }).click();
  await page.getByRole("heading", { name: "Varianten ansehen" }).scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Giuoco Piano" }).click();
  const viewer = page.getByRole("region", { name: "Variante Giuoco Piano" });
  await viewer.getByRole("button", { name: "Nächster Zug" }).click();
  await expect(viewer.getByText("1.e4: besetzt das Zentrum und öffnet dem Läufer f1 den Weg.")).toBeVisible();
  await viewer.getByRole("button", { name: "Zum Ende" }).click();
  await expect(page.getByText(/Nicht 2\.d3/)).toBeVisible();
  await expect(page.getByRole("meter", { name: /Bewertung [+-]/ })).toBeVisible({ timeout: 20000 });
});

test("in a line Gambi explains your move with the opening's explanations", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await page.getByRole("button", { name: "Überspringen" }).waitFor({ state: "hidden" });
  if (!/linie|eröffnung/i.test(await page.locator(".train__head .train__kind").innerText())) {
    await solveCurrent(page);
    await page.getByRole("button", { name: "Weiter" }).click();
  }
  await play(page, "e2e4");
  await expect(page.locator(".train__coach [role=status]")).toContainText("1.e4: besetzt das Zentrum und öffnet dem Läufer f1 den Weg.");
});

test("after solving you can play on freely and go back to the solution", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await solveCurrent(page);
  const side = await page.locator(".board-wrap").getAttribute("data-movable");
  expect(side === "white" || side === "black").toBe(true);
  // ein beliebiger legaler Zug der Seite am Zug: aus der Stellung im DOM nicht ablesbar → bekannte Züge probieren
  await play(page, side === "black" ? "g8f6" : "b1c3", side as "white" | "black");
  await expect(page.getByRole("button", { name: "Zurück zur Lösung" })).toBeVisible();
  await page.getByRole("button", { name: "Zurück zur Lösung" }).click();
  await expect(page.getByRole("button", { name: "Zurück zur Lösung" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Weiter" })).toBeVisible();
});

test("the training board uses the full screen width", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  const { width: vw, height: vh } = page.viewportSize()!;
  const box = (await page.locator(".board-wrap .board").boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(Math.min(vw - 8, vh - 350));   // volle Breite, wenn die Höhe reicht
  expect(box.x).toBeGreaterThanOrEqual(-1);
  // Knöpfe bleiben ohne Scrollen sichtbar
  await solveCurrent(page);
  const weiter = (await page.getByRole("button", { name: "Weiter" }).boundingBox())!;
  expect(weiter.y + weiter.height).toBeLessThanOrEqual(vh);
  // auch wenn Gambi viel zu sagen hat
  await page.locator(".train__coach [role=status]").evaluate(e => { e.textContent = "Der Läufer greift sofort an und die Dame hilft ihm dabei. ".repeat(4); });
  await expect(page.getByRole("button", { name: "Weiter" })).toBeInViewport({ ratio: 1 });
});

test("dragging a piece over the right edge never widens the page", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  const box = (await page.locator(".board-wrap .board").boundingBox())!;
  const sq = box.width / 8;
  await page.mouse.move(box.x + 7.5 * sq, box.y + 6.5 * sq);   // h2
  await page.mouse.down();
  await page.mouse.move(box.x + box.width + 40, box.y + 4.5 * sq, { steps: 8 });
  const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, view: innerWidth }));
  await page.mouse.up();
  expect(widths.doc).toBeLessThanOrEqual(widths.view);
});

test("a beginner can move a piece in the first basics lesson task", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: "Weiter lernen" }).click();
  await page.locator(".basics-row").first().click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Weiter", exact: true }).click();
  await expect(page.getByText("Jetzt du")).toBeVisible();
  await play(page, "e2e4");
  await expect(page.getByRole("button", { name: "Nächste Lektion" })).toBeVisible();
});

test("opening a journey scrolls the next place into view", async ({ page }) => {
  await servePacks(page);
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Italienische Partie \d+ von \d+ Orten/ }).click();
  const next = page.locator(".jplace--next .jchip");
  await next.waitFor();
  const m = await page.evaluate(() => {
    const v = document.querySelector(".journey__scroll")!.getBoundingClientRect();
    const n = document.querySelector(".jplace--next .jchip")!.getBoundingClientRect();
    return { top: n.top >= v.top, bottom: n.bottom <= v.bottom };
  });
  expect(m).toEqual({ top: true, bottom: true });
});

test("deleting all data wipes learning state and starts fresh", async ({ page }) => {
  await onboardWithItalian(page);
  await page.goto("./#/settings");
  await page.getByText("Mehr Einstellungen").click();
  await page.getByRole("button", { name: "Alle meine Daten löschen" }).click();
  await expect(page.getByText(/geht nicht rückgängig/)).toBeVisible();
  await page.locator('.sheet[data-state="open"]').waitFor();
  await page.waitForTimeout(400);   // nur fürs Bildschirmfoto: Einfahren abwarten
  await page.screenshot({ path: "test-results/daten-loeschen-blatt.png" });
  await page.getByRole("button", { name: "Endgültig löschen" }).click();
  // Frischer Start: erste Aufgabe statt Startseite
  await expect(page.getByRole("button", { name: /^(Weiter|Überspringen)$/ }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Heute" })).toHaveCount(0);
  const onboarded = await page.evaluate(() => new Promise(res => {
    const r = indexedDB.open("muster-trainer");
    r.onsuccess = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains("meta")) { db.close(); res(undefined); return; }
      const g = db.transaction("meta").objectStore("meta").get("onboarded");
      g.onsuccess = () => { db.close(); res(g.result); };
    };
  }));
  expect(onboarded).toBeFalsy();
});

test("„Letzte Karte“ zeigt die vorige Karte und führt zurück zur Aufgabe", async ({ page }) => {
  await onboardWithItalian(page);
  await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page);
  await expect(page.getByRole("button", { name: "Letzte Karte" })).toHaveCount(0);
  await solveCurrent(page);
  await page.getByRole("button", { name: "Weiter" }).click();
  await skipReplay(page);
  const knopf = page.getByRole("button", { name: "Letzte Karte" });
  await expect(knopf).toBeInViewport({ ratio: 1 });
  // Alle Knöpfe der Reihe stehen nebeneinander im Bild, auch auf schmalen Handys
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  for (const b of await page.locator(".train__actions .btn").all()) {
    const box = (await b.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  if (process.env.BILDER) for (const w of [320, 390]) { await page.setViewportSize({ width: w, height: w === 320 ? 640 : 844 }); await page.waitForTimeout(300); await page.screenshot({ path: `${process.env.BILDER}/spiel-${w}.png` }); }
  await knopf.click();
  await expect(page.getByText("Letzte Karte", { exact: true })).toBeVisible();
  const zurueck = page.getByRole("button", { name: "Zurück zur Aufgabe" });
  await expect(zurueck).toBeInViewport({ ratio: 1 });
  if (process.env.BILDER) { await page.waitForTimeout(500); await page.screenshot({ path: `${process.env.BILDER}/letzte.png` }); await page.emulateMedia({ colorScheme: "light" }); await page.waitForTimeout(300); await page.screenshot({ path: `${process.env.BILDER}/letzte-hell.png` }); }
  await zurueck.click();
  await solveCurrent(page);
  await expect(page.getByRole("button", { name: "Weiter" })).toBeVisible();
});
