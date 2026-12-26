import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { onboardWithItalian, servePacks, skipReplay, solveCurrent } from "../e2e/helpers";

const API = "http://localhost:54329";
let n = 0;
const address = () => `p${process.pid}-${Date.now()}-${n++}@example.test`;
const nick = () => `T${Date.now().toString(36).slice(-6)}${n++}`;
const sql = async <T>(q: string, args: unknown[] = []): Promise<T[]> => (await fetch(`${API}/test/sql`, { method: "POST", body: JSON.stringify({ sql: q, args }) })).json();
const meta = (page: Page, key: string) => page.evaluate(k => new Promise<unknown>(ok => {
  const r = indexedDB.open("muster-trainer");
  r.onsuccess = () => { const q = r.result.transaction("meta").objectStore("meta").get(k); q.onsuccess = () => { r.result.close(); ok(q.result); }; };
}), key);
const uid = async (page: Page) => (await meta(page, "session") as { userId: string }).userId;

async function start(page: Page) { await servePacks(page); await onboardWithItalian(page); }
async function settings(page: Page) { await page.goto("./#/settings"); await expect(page.getByRole("heading", { name: "Konto" })).toBeVisible(); }
/** Zeile „Angemeldet“ mit der Adresse (im Code-Formular steht die Adresse auch). */
const signedIn = (page: Page, email: string) => expect(page.locator(".account-mail")).toHaveText(email);
const age = (page: Page) => page.getByLabel("Ich bin mindestens 16 Jahre alt").check();
async function byMail(page: Page, email: string) {
  await settings(page); await age(page);
  await page.getByRole("button", { name: "Mit E-Mail anmelden" }).click();
  await page.getByLabel("E-Mail", { exact: true }).fill(email);
  await fetch(`${API}/test/skip-wait?to=${email}`);
  await page.getByRole("button", { name: "Code senden", exact: true }).click();
  await page.getByLabel(/Code aus der E-Mail/).waitFor();   // erst dann ist der neue Code verschickt
  await page.getByLabel(/Code aus der E-Mail/).fill(await (await fetch(`${API}/test/mail?to=${email}`)).json());
  await page.getByRole("button", { name: "Anmelden", exact: true }).click();
  await signedIn(page, email);
}
async function byGoogle(page: Page, email: string, button = "Weiter") {
  await settings(page); await age(page);
  await page.getByRole("button", { name: "Mit Google anmelden" }).click();
  await page.locator("input[name=as]").fill(email);
  await page.getByRole("button", { name: button }).click();
}
async function learnOne(page: Page) {
  await page.goto("./#/"); await page.getByRole("button", { name: /Training starten/ }).click();
  await skipReplay(page); await solveCurrent(page);
}
const saved = async (page: Page) => (await sql<{ data: { states: unknown[]; settings: { dailyGoal: number } }; rev: number }>("select data, rev::int from public.acct_progress where user_id = $1", [await uid(page)]))[0];
const second = async (context: BrowserContext) => (await context.browser()!.newContext({ baseURL: "http://localhost:4329/schach-trainer/", locale: "de-DE", viewport: { width: 390, height: 844 } })).newPage();

test("E-Mail: lernen, anmelden, auf dem zweiten Gerät weiterlernen", async ({ page, context }) => {
  const email = address();
  await start(page); await learnOne(page); await byMail(page, email);
  await expect.poll(async () => (await saved(page))?.data.states.length).toBeGreaterThan(0);
  const other = await second(context);
  await start(other); await byMail(other, email);
  await expect.poll(async () => (await meta(other, "progress") as { days?: string[] } | undefined)?.days?.length ?? 0).toBeGreaterThan(0);
  await other.context().close();
});

test("Google: Rückkehr landet in den Einstellungen, die Adresse ist sauber, auch mit Service Worker", async ({ page }) => {
  await start(page);
  await page.evaluate(() => navigator.serviceWorker.ready); await page.reload();
  const email = address();
  await byGoogle(page, email);
  await signedIn(page, email);
  expect(page.url()).toBe("http://localhost:4329/schach-trainer/#/settings");
  await page.goBack(); await page.waitForTimeout(500);
  expect(page.url()).not.toContain("code=");
});

test("Google abgebrochen: niemand ist angemeldet, die App läuft weiter", async ({ page }) => {
  await start(page); await byGoogle(page, address(), "Abbrechen");
  await expect(page.getByText("Abgebrochen.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mit Apple anmelden" })).toBeVisible();
});

test("untergeschobener Anmelde-Link meldet niemanden an", async ({ page }) => {
  await start(page);
  await page.goto("./?code=fremder-code");
  await expect(page.getByText(/zu lange gedauert/)).toBeVisible();
  expect(page.url()).not.toContain("code=");
  expect(await meta(page, "session")).toBeFalsy();
});

test("Name in der Rangliste gehört zum Konto und kommt mit; Löschen entfernt alles", async ({ page, context }) => {
  const email = address(), name = nick();
  await start(page); await byMail(page, email);
  await page.goto("./#/ranking");
  await page.getByRole("textbox").first().fill(name);
  const check = page.getByLabel(/mindestens 16/); if (await check.count()) await check.check();
  await page.getByRole("button", { name: "Mitmachen" }).click();
  await expect.poll(async () => (await sql("select 1 from public.lb_players where name = $1 and user_id = $2", [name, await uid(page)])).length).toBe(1);
  const other = await second(context);
  await start(other); await byMail(other, email); await settings(other);
  await expect(other.locator(".settings").getByText(name)).toBeVisible();
  const id = await uid(page);
  page.on("dialog", d => void d.accept());
  await settings(page);
  await page.getByRole("button", { name: "Konto löschen" }).click();
  await expect(page.getByRole("button", { name: "Mit Apple anmelden" })).toBeVisible();
  for (const [t, c] of [["public.lb_players", "user_id"], ["public.acct_progress", "user_id"], ["public.acct_users", "user_id"], ["auth.users", "id"], ["auth.sessions", "user_id"]]) {
    expect(await sql(`select 1 from ${t} where ${c} = $1`, [id]), t).toEqual([]);
  }
  await other.reload();   // das zweite Gerät merkt es beim nächsten Start
  await expect(other.getByRole("button", { name: "Mit Apple anmelden" })).toBeVisible();
  await other.context().close();
});

test("nach dem Löschen neu anmelden: neues Konto, der Lernstand vom Gerät kommt hinein", async ({ page }) => {
  const email = address();
  page.on("dialog", d => void d.accept());
  await start(page); await learnOne(page); await byMail(page, email);
  await expect.poll(async () => (await saved(page))?.data.states.length).toBeGreaterThan(0);
  const old = await uid(page);
  await page.getByRole("button", { name: "Konto löschen" }).click();
  await expect(page.getByRole("button", { name: "Mit Apple anmelden" })).toBeVisible();
  await byGoogle(page, email); await signedIn(page, email);
  expect(await uid(page)).not.toBe(old);
  await expect.poll(async () => (await saved(page))?.data.states.length).toBeGreaterThan(0);
});

test("auf allen Geräten abmelden wirkt sofort auf dem anderen Gerät", async ({ page, context }) => {
  const email = address();
  await start(page); await byGoogle(page, email); await signedIn(page, email);
  const other = await second(context);
  await start(other); await byGoogle(other, email); await signedIn(other, email);
  page.on("dialog", d => void d.accept());
  await page.getByRole("button", { name: "Auf allen Geräten abmelden" }).click();
  await expect(page.getByRole("button", { name: "Mit Apple anmelden" })).toBeVisible();
  await other.reload();
  await expect(other.getByRole("button", { name: "Mit Apple anmelden" })).toBeVisible();
  await other.context().close();
});

test("anderer Lernstand auf dem Gerät: erst fragen, dann zusammenführen", async ({ page, context }) => {
  const email = address();
  await start(page); await learnOne(page); await byMail(page, email);
  await expect.poll(async () => (await saved(page))?.rev).toBeGreaterThan(0);
  const other = await second(context);
  await start(other); await learnOne(other); await byGoogle(other, email);
  await other.getByRole("button", { name: "Zusammenführen" }).click();
  await expect(other.getByText("Dein Lernstand wird in deinem Konto gesichert.")).toBeVisible();
  await other.context().close();
});

test("ohne Netz: angemeldet bleiben und weiterlernen", async ({ page, context }) => {
  const email = address();
  await start(page); await page.evaluate(() => navigator.serviceWorker.ready); await page.reload();
  await byMail(page, email);
  await context.setOffline(true); await page.reload();
  await signedIn(page, email);
  await learnOne(page);
  await context.setOffline(false);
});

test("alle Daten löschen nimmt das Konto mit", async ({ page }) => {
  await start(page); await byMail(page, address());
  const id = await uid(page);
  await page.getByRole("button", { name: "Alle meine Daten löschen" }).click();
  await page.getByRole("button", { name: "Endgültig löschen" }).click();
  await expect.poll(async () => (await sql("select 1 from auth.users where id = $1", [id])).length).toBe(0);
});

for (const scheme of ["light", "dark"] as const) {
  test(`Anmelden ist barrierefrei nach WCAG AA (${scheme})`, async ({ page }) => {
    const email = address(), found: string[] = [];
    const check = async (step: string) => {
      await page.addStyleTag({ content: "*, *::before, *::after { animation: none !important; transition: none !important; }" });
      await page.waitForTimeout(400);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      found.push(...r.violations.map(v => `${step} ${v.id}: ${v.nodes.map(x => x.target.join(" ")).slice(0, 3).join(" | ")}`));
    };
    await page.emulateMedia({ colorScheme: scheme });
    await start(page); await settings(page);
    await check("ohne Alter"); await age(page); await check("Auswahl");
    await page.getByRole("button", { name: "Mit E-Mail anmelden" }).click();
    await check("E-Mail");
    await page.getByLabel("E-Mail", { exact: true }).fill(email);
    await page.getByRole("button", { name: "Code senden", exact: true }).click();
    await page.getByLabel(/Code aus der E-Mail/).waitFor(); await check("Code");
    await page.getByLabel(/Code aus der E-Mail/).fill(await (await fetch(`${API}/test/mail?to=${email}`)).json());
    await page.getByRole("button", { name: "Anmelden", exact: true }).click();
    await signedIn(page, email); await check("angemeldet");
    await page.getByRole("button", { name: "Konto löschen" }).click(); await check("löschen");
    expect(found).toEqual([]);
  });
}
