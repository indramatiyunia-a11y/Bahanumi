#!/usr/bin/env python3
# ============================================================
# UJI 25 TAB via CDP sendiri (pengganti sementara uji-25-tab.sh
# yang memakai browser sadap bersama — browser sadap kini punya
# halaman mulai sendiri sehingga klik nyasar). Lolos gerbang via
# sessionStorage; tiap tab diklik, innerText diambil, marker organ
# mati dicari. Marker = protokol yang sama dgn uji-25-tab.sh.
# ============================================================
import asyncio, json, subprocess, time, urllib.request
import websockets

CHROME = "/home/z/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome"
PORT = 9447
BASE = "/tmp/tabs"
NAMA = [
    ("arena", "Arena Hari Ini"), ("wiki", "Wiki"), ("wasiat", "WASIAT"),
    ("automata", "AUTOMATA REPAIR"), ("dompet", "Dompet $1000"),
    ("ignisi", "Radar Anti-Kecolongan"), ("peta", "Peta Waktu"),
    ("praduga", "Peta Parabolik"), ("dompethold", "Dompet Hold Token"),
    ("wallstreet", "WALLSTREET"), ("radarroso", "RADAR ROSO"),
    ("arah", "Kepastian Arah"), ("modal", "Fundamen Modal"),
    ("aliran", "Aliran & Ujian 500"), ("paus", "Radar Paus"),
    ("sumber", "Matriks Sumber"), ("ujian", "Ujian Mandiri"),
    ("ujianelsa", "Ujian ELSA 100"), ("tumbuh", "Pertumbuhan"),
    ("briefing", "Briefing Guru"), ("upgrade", "Ujian & Upgrade"),
    ("otak", "Otak & Ingatan"), ("mozaik", "Arsitektur Kognitif"),
    ("nadi", "Nadi & Gudang"), ("guru", "Ruang Guru"),
]
MARKER = r"belum terbaca|menyaring futures|menyaring derivatif|membaca tape nyata|menyala: membaca candle|menyaring matriks sumber|menunggu orderbook"

import os
os.makedirs(BASE, exist_ok=True)

async def cdp(ws, method, params=None, timeout_s=90):
    msg = {"id": next(cdp.i), "method": method, "params": params or {}}
    await ws.send(json.dumps(msg))
    while True:
        raw = await asyncio.wait_for(ws.recv(), timeout=timeout_s)
        r = json.loads(raw)
        if r.get("id") == msg["id"]:
            return r.get("result", {})
cdp.i = iter(range(1, 10**8))

async def evalx(ws, expr):
    r = await cdp(ws, "Runtime.evaluate", {"expression": expr, "returnByValue": True})
    return r.get("result", {}).get("value")

async def main():
    proc = subprocess.Popen([CHROME, "--headless=new", "--remote-debugging-port=%d" % PORT,
        "--no-sandbox", "--disable-gpu", "--user-data-dir=/tmp/chrome-elsa-v5",
        "--window-size=1400,2000", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(5)
    hasil = []
    try:
        req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?about:blank", method="PUT")
        target = json.load(urllib.request.urlopen(req))
        async with websockets.connect(target["webSocketDebuggerUrl"], max_size=30 * 10**6) as ws:
            await cdp(ws, "Page.enable"); await cdp(ws, "Runtime.enable")
            await cdp(ws, "Page.addScriptToEvaluateOnNewDocument", {"source": "try{window.sessionStorage.setItem('micaprofita-gerbang-lolos','1')}catch(e){}"})
            await cdp(ws, "Page.navigate", {"url": "http://127.0.0.1:3000/"})
            await asyncio.sleep(8)
            ok = await evalx(ws, "!!Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Peta Parabolik'))")
            if not ok:
                print("GAGAL: arena tidak hidup"); proc.kill(); return
            for id_, label in NAMA:
                lbl = label.replace("$", "\\$")
                klik = await evalx(ws, "(()=>{const b=Array.from(document.querySelectorAll('button')).find(x=>x.textContent.trim()==='%s'||x.textContent.includes('%s'));if(b){b.click();return true}return false})()" % (label, lbl))
                await asyncio.sleep(3)
                rr = await cdp(ws, "Runtime.evaluate", {"expression": "document.body.textContent.slice(0, 40000)", "returnByValue": True})
                teks = rr.get("result", {}).get("value") or ""
                ukuran = len(teks or "")
                import re
                mati = re.findall(MARKER, teks or "")
                status = "MARKER-MATI:" + ";".join(mati[:2]) if mati else "AKTIF"
                open(f"{BASE}/{id_}.txt", "w").write(teks or "")
                hasil.append((id_, ukuran, status, bool(klik)))
                print(f"{id_} → {ukuran}b {status}" + ("" if klik else " [KLIK GAGAL]"))
    finally:
        proc.kill()
    gagal = [h for h in hasil if "MARKER-MATI" in h[2] or not h[3]]
    print(f"\nHASIL: {len(hasil) - len(gagal)} LULUS / {len(gagal)} GAGAL dari {len(hasil)} tab")
asyncio.run(main())
