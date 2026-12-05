"""E2E: Analyse-Reiter mit nachgebauten chess.com-Antworten und echtem Stockfish (WASM)."""
import asyncio, json, sys
from pathlib import Path
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4173/schach-trainer/"
FIX = Path(__file__).parent / "fixtures"
SHOTS = Path("/tmp/e2e/shots"); SHOTS.mkdir(parents=True, exist_ok=True)

async def route_ok(route):
    u = route.request.url
    body = (FIX / ("archives.json" if u.endswith("/archives") else "month.json")).read_text()
    await route.fulfill(status=200, content_type="application/json", body=body, headers={"Access-Control-Allow-Origin": "*"})

async def route_404(route):
    await route.fulfill(status=404, content_type="application/json", body="{}", headers={"Access-Control-Allow-Origin": "*"})

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        page = await b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        await page.route("https://api.chess.com/**", route_ok)
        await page.goto(URL); await page.wait_for_selector("nav")
        await page.click("nav button[data-view=analyse]")
        await page.fill("input[placeholder='chess.com-Name']", "  OrganicNapkin ")
        await page.click("text=Speichern")
        await page.click("text=Partien laden")
        await page.wait_for_selector("text=3 Partien geladen.")
        await page.click("text=Wiederholte Fehler suchen")
        await page.wait_for_selector("text=Partien gefunden", timeout=120000)
        print("mistakes:", await page.locator(".msg").text_content())
        await page.screenshot(path=str(SHOTS / "cc_1_list.png"))
        await page.click("button.game >> nth=0")
        await page.wait_for_selector("text=Nächster Fehler", timeout=120000)
        print("acc:", await page.locator("p.muted >> nth=0").text_content())
        await page.click("text=Nächster Fehler")
        print("info:", await page.locator(".info").text_content())
        await page.click("text=Bester Zug")
        print("best:", await page.locator(".msg").text_content())
        await page.wait_for_timeout(600)
        print("arrow shown:", await page.locator("cg-container svg g").count() > 0 or await page.locator("svg.cg-shapes g").count() > 0)
        await page.screenshot(path=str(SHOTS / "cc_2_review.png"))
        await page.click("text=Nächster Fehler")
        await page.click("text=Als Karte speichern")
        await page.wait_for_selector("text=gespeichert ✓", timeout=60000)
        await page.click("text=◀ Partien")
        await page.click("nav button[data-view=home]")
        await page.click("button.start"); await page.wait_for_timeout(1500)
        print("train title:", await page.locator(".title").text_content())
        print("train note:", await page.locator(".mistake-note").text_content())
        await page.screenshot(path=str(SHOTS / "cc_3_train.png"))

        page2 = await b.new_page()
        await page2.route("https://api.chess.com/**", route_404)
        await page2.goto(URL); await page2.wait_for_selector("nav")
        await page2.click("nav button[data-view=analyse]")
        await page2.fill("input[placeholder='chess.com-Name']", "gibtsnicht")
        await page2.click("text=Speichern")
        await page2.click("text=Partien laden")
        await page2.wait_for_selector("text=Spieler nicht gefunden")
        print("404: ok")
        print("errors:", errs)
        await b.close()

asyncio.run(main())
