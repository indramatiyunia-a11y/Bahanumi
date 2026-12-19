# probe-debug-nav.py — lihat keadaan halaman setelah gerbang
from playwright.sync_api import sync_playwright

URL = "http://localhost:3000"
with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
    pg = b.new_page(viewport={"width": 1440, "height": 1000})
    logs = []
    pg.on("console", lambda m: logs.append(f"CON[{m.type}] {m.text[:220]}"))
    pg.on("pageerror", lambda e: logs.append(f"PAGEERROR {str(e)[:300]}"))
    pg.goto(URL, wait_until="domcontentloaded", timeout=180000)
    pg.wait_for_selector("input", timeout=120000, state="visible")
    pg.locator("input").first.fill("MICAPROFITA")
    pg.get_by_text("OK", exact=True).first.click(timeout=20000)
    pg.wait_for_timeout(3000)
    pg.wait_for_selector("input[type='password']", timeout=45000, state="visible")
    pg.locator("input[type='password']").fill("20030303")
    pg.get_by_text("MASUK", exact=True).first.click(timeout=20000)
    for i in range(50):
        pg.wait_for_timeout(3000)
        try:
            n = pg.locator("button:has-text('RADAR ROSO')").count()
        except Exception:
            n = -1
        print(f"{i*3}s: roso_btn={n}")
        if n > 0:
            break
    teks = ""
    try:
        teks = pg.evaluate("document.body ? document.body.innerText.slice(0, 1200) : ''")
    except Exception as e:
        teks = f"evaluate gagal: {e}"
    print("TEKS AWAL:", teks[:800].replace("\n", " | "))
    for l in logs[-20:]:
        print(l)
    pg.screenshot(path="/tmp/render/debug-nav.png")
    b.close()
print("OK")
