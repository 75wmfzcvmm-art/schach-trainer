import asyncio, json
from playwright.async_api import async_playwright
import importlib.util, sys
spec = importlib.util.spec_from_file_location("run", "tests/e2e/browser_run.py")
src = open("tests/e2e/browser_run.py").read().replace("asyncio.run(main())", "")
ns = {}; exec(src, ns)
cards = json.load(open("/home/claude/schach-trainer/app/public/motifs/Italian_Game.json"))["cards"]
first = sorted([c for c in cards if 1200 <= c["difficulty"] <= 1800], key=lambda c: c["id"])[0]
print("motif", first["id"], first["side"], first["setupMove"], first["solution"])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        page = await b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
        await page.goto(ns["URL"]); await page.wait_for_selector("nav")
        await page.click("nav button[data-view=openings]"); await page.fill("input[type=search]","italian")
        await page.click("text=Italian Game >> nth=0"); await page.wait_for_selector("text=Motiv-Aufgaben bereit")
        await page.click("nav button[data-view=home]"); await page.wait_for_selector("button.start")
        print("home:", await page.locator(".stats").text_content())
        await page.click("button.start"); await page.wait_for_timeout(1300)
        info = await page.locator(".info").text_content(); print("info:", info)
        box = await page.locator("cg-board").bounding_box()
        black = first["side"] == "black"
        async def click(sq):
            s = box["width"]/8; f="abcdefgh".index(sq[0]); r=int(sq[1])
            x = (7-f) if black else f; y = (r-1) if black else (8-r)
            await page.mouse.click(box["x"]+(x+0.5)*s, box["y"]+(y+0.5)*s)
        for m in first["solution"][0::2]:
            await click(m[:2]); await page.wait_for_timeout(120); await click(m[2:4]); await page.wait_for_timeout(800)
        print("result:", await page.locator(".msg").text_content())
        await page.screenshot(path="/tmp/e2e/shots/9_motif.png")
        await b.close()
asyncio.run(main())
