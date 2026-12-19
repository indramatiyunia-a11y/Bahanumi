#!/usr/bin/env python3
# ============================================================
# UJI VISUAL TAB GRAVITAS v3 — klik tab, ambil innerText + screenshot,
# pastikan TIGA organ baru benar-benar tampil (traektori · lintas · amunisi)
# dan harga konsensus multi-venue terlihat. Marker organ mati dicari.
# ============================================================
import asyncio, json, subprocess, time, urllib.request, re
import websockets

CHROME = "/home/z/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome"
PORT = 9449
SS = "/tmp/gravitas-v3.png"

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
        "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--no-proxy-server",
        "--renderer-process-limit=1", "--js-flags=--max-old-space-size=256",
        "--user-data-dir=/tmp/chrome-gravitas-v3", "--window-size=1280,1800", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(5)
    try:
        req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?about:blank", method="PUT")
        target = json.load(urllib.request.urlopen(req))
        async with websockets.connect(target["webSocketDebuggerUrl"], max_size=30 * 10**6) as ws:
            await cdp(ws, "Page.enable"); await cdp(ws, "Runtime.enable")
            await cdp(ws, "Page.addScriptToEvaluateOnNewDocument", {"source": "try{window.sessionStorage.setItem('micaprofita-gerbang-lolos','1')}catch(e){}"})
            await cdp(ws, "Page.navigate", {"url": "http://127.0.0.1:3000/"})
            await asyncio.sleep(8)
            ok = await evalx(ws, "!!Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('GRAVITAS'))")
            if not ok:
                print("GAGAL: arena tidak hidup / tombol GRAVITAS tak ada"); proc.kill(); return
            klik = await evalx(ws, "(()=>{const b=Array.from(document.querySelectorAll('button')).find(x=>x.textContent.trim()==='GRAVITAS'||x.textContent.includes('GRAVITAS'));if(b){b.click();return true}return false})()")
            await asyncio.sleep(10)  # organ v3 butuh fetch multi-venue
            teks = await evalx(ws, "document.body.innerText")
            open("/tmp/gravitas-v3.txt", "w").write(teks or "")
            await cdp(ws, "Page.captureScreenshot", {"format": "png"})  # warmup
            shot = await cdp(ws, "Page.captureScreenshot", {"format": "png"})
            import base64
            open(SS, "wb").write(base64.b64decode(shot.get("data", "")))
            print("klik:", bool(klik), "| teks:", len(teks or ""), "char")
            # === ASERTASI ORGAN v3 ===
            cek = {
                "ORGAN-TRAEKTORI judul": "SEJAK KAPAN & MASIH MENAMBAH AMUNISI?" in teks,
                "klasifikasi tampil": bool(re.search(r"MENAMBAH-AMUNISI|DISTRIBUSI-PERLAHAN|PANEN-KELUAR|TAHAN", teks or "")),
                "sejak-kapan (tanggal)": bool(re.search(r"\d{1,2} (Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des) 20\d\d", teks or "")),
                "ORGAN-LINTAS judul": "PERBEDAAN PERLAKUAN ANTAR-EXCHANGE" in teks,
                "konsensus median": "KONSENSUS MEDIAN" in teks,
                "dugaan delist tampil": "DUGAAN DELIST" in (teks or ""),
                "AMUNISI MEDAN": "AMUNISI MEDAN" in teks,
                "landasan USDT/USDC/KRW": bool(re.search(r"USDT|USDC|KRW", teks or "")),
                "harga median multi-venue": "median" in (teks or "") and "venue" in (teks or ""),
                "venue mati jujur": "venue mati" in (teks or ""),
                "jejak abadi disebut": "dompet-jejak.jsonl" in (teks or ""),
            }
            gagal = [k for k, v in cek.items() if not v]
            for k, v in cek.items():
                print(("  OK  " if v else "  GAGAL ") + k)
            mati = re.findall(r"belum terbaca|menyaring futures|membaca tape nyata", teks or "")
            if mati: print("MARKER-MATI:", mati[:3])
            print("GRAVITAS-V3-VISUAL:", "LULUS" if not gagal and not mati else f"GAGAL {gagal} {mati[:2]}")
    finally:
        proc.kill()
asyncio.run(main())
