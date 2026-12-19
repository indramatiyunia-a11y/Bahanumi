# uji-tampang-roso.py — cek visual tab RADAR ROSO (isolated chromium, tak ganggu sesi penambang)
# melewati gerbang pengunjung (MICAPROFITA + kode) lalu masuk tab RADAR ROSO
import sys
from playwright.sync_api import sync_playwright

URL = "http://localhost:3000"
OUT = "/tmp/render/roso"

with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
    pg = b.new_page(viewport={"width": 1440, "height": 1100}, device_scale_factor=1)
    pg.goto(URL, wait_until="domcontentloaded", timeout=180000)
    # tahap gerbang 1: ketik MICAPROFITA di search bar → OK
    pg.wait_for_selector("input", timeout=120000, state="visible")
    inp = pg.locator("input").first
    inp.fill("MICAPROFITA")
    pg.get_by_text("OK", exact=True).first.click(timeout=20000)
    pg.wait_for_timeout(2500)
    # tahap gerbang 2: kode masuk (input type=password + tombol MASUK)
    pg.wait_for_selector("input[type='password']", timeout=30000, state="visible")
    pg.locator("input[type='password']").fill("20030303")
    pg.get_by_text("MASUK", exact=True).first.click(timeout=20000)
    pg.wait_for_timeout(4000)
    # tunggu nav arena muncul (data arena dimuat client-side)
    pg.wait_for_selector("button:has-text('RADAR ROSO')", timeout=180000, state="visible")
    pg.get_by_text("RADAR ROSO", exact=True).first.click(timeout=30000)
    pg.wait_for_timeout(20000)  # tunggu fetch API radar-roso + render
    teks = pg.evaluate("document.body ? document.body.innerText : ''")
    cek = {
        "kepala_tesis": "FAKE LIQUIDATION AGENDA" in teks,
        "kartu_arus": "ARUS DOMPET BESAR" in teks,
        "kartu_panggung": "panggung multi-exchange" in teks,
        "sinyal_10": "sepuluh sinyal" in teks,
        "menunggu_menyerap": "MENYERAP LEBIH DAHULU" in teks,
        "garis_waktu": "garis waktu net arus" in teks,
        "venue_bitget": "bitget" in teks,
        "vonis": "vonis radar" in teks,
    }
    print("CEK:", cek)
    try:
        pg.screenshot(path=f"{OUT}-penuh.png", full_page=True)
    except Exception as e:
        print("shot penuh gagal:", str(e)[:80])
    try:
        el = pg.get_by_text("ARUS DOMPET BESAR", exact=False).first
        el.scroll_into_view_if_needed(timeout=10000)
        pg.wait_for_timeout(500)
        pg.screenshot(path=f"{OUT}-arus.png")
    except Exception as e:
        print("shot arus gagal:", str(e)[:80])
    b.close()
print("OK")
