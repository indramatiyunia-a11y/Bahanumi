# probe-roso-net.py — debug kenapa tab RADAR ROSO macet di skeleton
# catat semua request /api/elsa/radar-roso: status, durasi, ukuran
import time
from playwright.sync_api import sync_playwright

URL = "http://localhost:3000"
LOG = []

with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
    pg = b.new_page(viewport={"width": 1440, "height": 1100})
    pg.on("console", lambda m: LOG.append(f"CONSOLE[{m.type}] {m.text[:200]}"))
    pg.on("response", lambda r: LOG.append(f"RESP {r.status} {r.url[:120]}") if "/api/" in r.url else None)
    pg.on("requestfailed", lambda r: LOG.append(f"FAIL {r.url[:120]} :: {r.failure}") if "/api/" in r.url else None)

    pg.goto(URL, wait_until="domcontentloaded", timeout=180000)
    pg.wait_for_selector("input", timeout=120000, state="visible")
    inp = pg.locator("input").first
    inp.fill("MICAPROFITA")
    pg.get_by_text("OK", exact=True).first.click(timeout=20000)
    pg.wait_for_timeout(2500)
    pg.wait_for_selector("input[type='password']", timeout=30000, state="visible")
    pg.locator("input[type='password']").fill("20030303")
    pg.get_by_text("MASUK", exact=True).first.click(timeout=20000)
    pg.wait_for_timeout(3000)
    pg.wait_for_selector("button:has-text('RADAR ROSO')", timeout=180000, state="visible")
    t0 = time.time()
    pg.get_by_text("RADAR ROSO", exact=True).first.click(timeout=30000)
    # tunggu sampai skeleton hilang, max 90 dtk
    for i in range(90):
        pg.wait_for_timeout(1000)
        teks = pg.evaluate("document.body ? document.body.innerText : ''")
        if "mata sedang dibuka" not in teks:
            print(f"skeleton hilang setelah {i+1}s")
            break
    else:
        print("skeleton MASIH ADA setelah 90s")
    teks = pg.evaluate("document.body ? document.body.innerText : ''")
    cek = {
        "kepala_tesis": "FAKE LIQUIDATION AGENDA" in teks,
        "harga_kini": "harga kini" in teks,
        "indeks_agenda": "INDEKS AGENDA" in teks,
        "panggung": "panggung multi-exchange" in teks,
        "gagal_box": "segarkan gagal" in teks,
        "v3_lapisan": "LAPISAN KOINMU" in teks,
    }
    print("CEK:", cek)
    # harga yang tampil
    import re
    m = re.findall(r"harga kini\s*\n\$?([\d.]+)", teks)
    print("harga tampil:", m[:3])
    for l in LOG[-40:]:
        print(l)
    pg.screenshot(path="/tmp/render/roso-net.png", full_page=False)
    b.close()
print("OK")
