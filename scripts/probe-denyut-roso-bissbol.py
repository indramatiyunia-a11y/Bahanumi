# probe-denyut-roso-bissbol.py (v2) — uji denyut hidup di tab RADAR ROSO + BISSBOL ARENA
# verifikasi: (1) tab tidak beku di skeleton, (2) harga live berdenyut,
# (3) strip harga hidup + detak hidup pengawas tampil
# tahan-banting: retry goto (dev server kadang reset koneksi), evaluate aman
import re
from playwright.sync_api import sync_playwright

URL = "http://localhost:3000"
HARGA_RX = re.compile(r"harga hidup \$([\d.]+)")
DETAK_RX = re.compile(r"detak hidup \$([\d.]+)")

def teks_aman(pg):
    for _ in range(5):
        try:
            return pg.evaluate("document.body ? document.body.innerText : ''").lower()
        except Exception:
            pg.wait_for_timeout(2000)
    return ""

def masuk(pg):
    terakhir = None
    for coba in range(4):
        try:
            pg.goto(URL, wait_until="domcontentloaded", timeout=180000)
            pg.wait_for_selector("input", timeout=120000, state="visible")
            break
        except Exception as e:
            terakhir = e
            print(f"goto percobaan {coba+1} gagal: {str(e)[:90]} — diulang")
            pg.wait_for_timeout(5000)
    else:
        raise RuntimeError(f"goto gagal 4x: {terakhir}")
    pg.locator("input").first.fill("MICAPROFITA")
    pg.get_by_text("OK", exact=True).first.click(timeout=20000)
    # tahap 2 bisa muncul lambat / halaman reload — diulang tahan-banting
    tahap2 = None
    for coba in range(3):
        try:
            pg.wait_for_selector("input[type='password']", timeout=45000, state="visible")
            tahap2 = True
            break
        except Exception:
            try:
                pg.locator("input").first.fill("MICAPROFITA")
                pg.get_by_text("OK", exact=True).first.click(timeout=10000)
            except Exception:
                pass
    if not tahap2:
        raise RuntimeError("gerbang tahap 2 tidak muncul")
    pg.locator("input[type='password']").fill("20030303")
    pg.get_by_text("MASUK", exact=True).first.click(timeout=20000)
    pg.wait_for_timeout(3000)

with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
    pg = b.new_page(viewport={"width": 1440, "height": 1100})
    masuk(pg)

    # ===== TAB RADAR ROSO =====
    pg.wait_for_selector("button:has-text('RADAR ROSO')", timeout=180000, state="visible")
    pg.get_by_text("RADAR ROSO", exact=True).first.click(timeout=30000)
    for i in range(60):
        pg.wait_for_timeout(1000)
        teks = teks_aman(pg)
        if "mata sedang dibuka" not in teks:
            print(f"roso: skeleton hilang {i+1}s")
            break
    teks = teks_aman(pg)
    m1 = HARGA_RX.search(teks)
    harga_roso_1 = m1.group(1) if m1 else None
    cek_roso = {
        "tesis": "fake liquidation agenda" in teks,
        "harga_hidup_strip": m1 is not None,
        "denyut_badge": "denyut hidup" in teks,
        "harga_kini_kartu": "harga kini" in teks,
    }
    print("CEK ROSO:", cek_roso, "| harga hidup:", harga_roso_1)
    pg.wait_for_timeout(9000)
    teks = teks_aman(pg)
    m2 = HARGA_RX.search(teks)
    harga_roso_2 = m2.group(1) if m2 else None
    print("ROSO denyut:", harga_roso_1, "→", harga_roso_2, "(", "berubah" if harga_roso_1 != harga_roso_2 else "diam (wajar bila pasar diam)", ")")
    pg.screenshot(path="/tmp/render/roso-v6-kepala.png")

    # ===== TAB BISSBOL ARENA =====
    pg.wait_for_selector("button:has-text('BISSBOL ARENA')", timeout=120000, state="visible")
    pg.get_by_text("BISSBOL ARENA", exact=True).first.click(timeout=30000)
    status = "TIMEOUT"
    for i in range(90):
        pg.wait_for_timeout(1000)
        teks = teks_aman(pg)
        if "papan 5 laporan" in teks:
            status = f"PENUH {i+1}s"
            break
        if "sinar belum menangkap" in teks:
            status = f"GAGAL-DIBACA {i+1}s"
            break
    print("bissbol:", status)
    cek_bis = {
        "lemparan_final": "lemparan final" in teks,
        "zona_strike": "zona strike" in teks,
        "detak_hidup": "detak hidup" in teks,
        "pengawas": "pengawas dua sisi" in teks,
        "papan_5": "papan 5 laporan" in teks,
        "denyut_3dtk": "denyut 3 dtk" in teks,
    }
    m = DETAK_RX.search(teks)
    print("CEK BISSBOL:", cek_bis, "| detak hidup:", m.group(1) if m else None)
    pg.screenshot(path="/tmp/render/bissbol-v6-atas.png")
    b.close()
print("OK")
