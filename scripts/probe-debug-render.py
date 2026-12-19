# probe-debug-render.py — tangkap console error + screenshot awal
import time
from playwright.sync_api import sync_playwright

URL = "http://localhost:3000"
with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
    pg = b.new_page(viewport={"width": 1440, "height": 1000})
    logs = []
    pg.on("console", lambda m: logs.append(f"CON[{m.type}] {m.text[:300]}"))
    pg.on("pageerror", lambda e: logs.append(f"PAGEERROR {str(e)[:400]}"))
    try:
        pg.goto(URL, wait_until="load", timeout=60000)
    except Exception as e:
        print("goto:", str(e)[:120])
    for i in range(40):
        pg.wait_for_timeout(3000)
        try:
            n_btn = pg.locator("button").count()
            has_input = pg.locator("input").count()
            print(f"{i*3}s: buttons={n_btn} inputs={has_input} url={pg.url}")
        except Exception as e:
            print(f"{i*3}s: evaluate gagal {str(e)[:80]}")
        if n_btn > 10 or has_input:
            break
    for l in logs[-25:]:
        print(l)
    try:
        pg.screenshot(path="/tmp/render/debug-render.png")
    except Exception as e:
        print("shot gagal:", str(e)[:80])
    b.close()
print("OK")
