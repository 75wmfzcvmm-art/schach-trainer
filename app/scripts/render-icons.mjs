// Rendert assets/icon.svg in die PNG-Größen für Manifest und iPhone (einmalig, Ergebnis wird committet).
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";

const svg = readFileSync(new URL("../assets/icon.svg", import.meta.url), "utf8");
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [size, name] of [[512, "icon-512.png"], [192, "icon-192.png"], [180, "apple-touch-icon.png"], [32, "favicon-32.png"]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: new URL(`../public/icons/${name}`, import.meta.url).pathname, omitBackground: false });
}
// iPhone-App: Symbol 1024 px ohne Transparenz (Apple rundet selbst ab) und das Bild für den Startbildschirm.
const ASSETS = "../ios/App/App/Assets.xcassets/";
const icon = size => svg.replace("<svg ", `<svg width="${size}" height="${size}" style="display:block" `);
await page.setViewportSize({ width: 1024, height: 1024 });
await page.setContent(`<html><body style="margin:0">${icon(1024)}</body></html>`);
await page.screenshot({ path: new URL(`${ASSETS}AppIcon.appiconset/AppIcon-512@2x.png`, import.meta.url).pathname });
await page.setViewportSize({ width: 420, height: 420 });
await page.setContent(`<html><body style="margin:0;background:transparent"><div style="border-radius:96px;overflow:hidden;width:420px;height:420px">${icon(420)}</div></body></html>`);
await page.screenshot({ path: new URL(`${ASSETS}Splash.imageset/splash@3x.png`, import.meta.url).pathname, omitBackground: true });
await browser.close();
console.log("Symbole geschrieben");
