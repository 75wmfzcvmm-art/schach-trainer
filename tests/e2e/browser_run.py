import asyncio, sys
from playwright.async_api import async_playwright
URL="http://localhost:4173/schach-trainer/"
SHOTS="/tmp/e2e/shots/"

async def click_sq(page, sq):
    box = await page.locator("cg-board").bounding_box()
    s = box["width"]/8
    f = "abcdefgh".index(sq[0]); r = int(sq[1])
    await page.mouse.click(box["x"]+(f+0.5)*s, box["y"]+(8-r+0.5)*s)

async def move(page, uci):
    await click_sq(page, uci[:2]); await page.wait_for_timeout(120); await click_sq(page, uci[2:4])
    await page.wait_for_timeout(700)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        page = await b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
        errors=[]; page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto(URL); await page.wait_for_selector("nav")
        await page.screenshot(path=SHOTS+"1_home_empty.png")
        await page.click("nav button[data-view=data]")
        await page.set_input_files("input[type=file]", "/tmp/e2e/e2e.cards.json")
        await page.wait_for_selector("text=neue Karten")
        print("import:", await page.locator(".msg").first.text_content())
        await page.click("nav button[data-view=home]")
        await page.wait_for_selector("button.start")
        await page.screenshot(path=SHOTS+"2_home.png")
        await page.click("button.start")
        await page.wait_for_timeout(1200)
        await page.screenshot(path=SHOTS+"3_card.png")
        for m in ["f3e5","d1h5","h5e5","e5h8"]:
            await move(page, m)
        print("card1:", await page.locator(".msg").text_content())
        await page.screenshot(path=SHOTS+"4_correct.png")
        await page.click("text=Weiter"); await page.wait_for_timeout(1200)
        await move(page, "f3e5"); await move(page, "b1c3")
        print("card2:", await page.locator(".msg").text_content())
        await page.wait_for_timeout(6000)
        await page.screenshot(path=SHOTS+"5_wrong_replay.png")
        await page.click("text=Sitzung beenden"); await page.wait_for_timeout(500)
        await page.reload(); await page.wait_for_selector(".stats")
        print("stats after reload:", await page.locator(".stats").text_content())
        await page.screenshot(path=SHOTS+"6_home_after.png")
        await page.click("nav button[data-view=openings]"); await page.fill("input[type=search]","italian")
        await page.click("text=Italian Game >> nth=0"); await page.wait_for_timeout(800)
        print("openings:", await page.locator("p.muted").first.text_content())
        await page.screenshot(path=SHOTS+"7_openings.png")
        await page.click("nav button[data-view=settings]"); await page.wait_for_timeout(300)
        await page.screenshot(path=SHOTS+"8_settings.png")
        print("errors:", errors)
        await b.close()
asyncio.run(main())
