#!/usr/bin/env python3
# ============================================================
# VERIFIKASI VISUAL PETA PARABOLIK — driver CDP minimal (v2 defensif)
# chromium terpisah (bukan browser sadap), lolos gerbang via sessionStorage,
# tiap langkah dibatasi timeout + diagnostik dicetak.
# ============================================================
import asyncio, base64, json, subprocess, time, urllib.request
import websockets

CHROME = "/home/z/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome"
PORT = 9446
OUT = "/tmp/render"

async def cdp(ws, method, params=None):
    msg = {"id": next(cdp.i), "method": method, "params": params or {}}
    await ws.send(json.dumps(msg))
    while True:
        raw = await asyncio.wait_for(ws.recv(), timeout=30)
        r = json.loads(raw)
        if r.get("id") == msg["id"]:
            return r.get("result", {})
        # abaikan event lain
cdp.i = iter(range(1, 10**9))

async def eval_expr(ws, expr):
    r = await cdp(ws, "Runtime.evaluate", {"expression": expr, "returnByValue": True})
    return r.get("result", {}).get("value")

async def wait_eval(ws, expr, timeout_s=45, interval=1.5, tag=""):
    akhir = time.time() + timeout_s
    while time.time() < akhir:
        try:
            if await eval_expr(ws, expr):
                print(f"[oke] {tag}"); return True
        except Exception as e:
            print(f"[tunggu] {tag}: {type(e).__name__}")
        await asyncio.sleep(interval)
    print(f"[gagal] {tag}"); return False

async def shot(ws, nama):
    try:
        r = await asyncio.wait_for(cdp(ws, "Page.captureScreenshot", {"format": "jpeg", "quality": 55}), timeout=25)
        open(f"{OUT}/{nama}.jpg", "wb").write(base64.b64decode(r["data"]))
        print("tangkap:", nama)
    except Exception as e:
        print("tangkap GAGAL:", nama, type(e).__name__)

async def main():
    proc = subprocess.Popen([CHROME, "--headless=new", "--remote-debugging-port=%d" % PORT,
        "--no-sandbox", "--disable-gpu", "--user-data-dir=/tmp/chrome-elsa-v4",
        "--window-size=1400,2200", "--hide-scrollbars", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(5)
    try:
        req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/version")
        print("cdp siap:", json.load(urllib.request.urlopen(req)).get("Browser", "?")[:40])
        req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?about:blank", method="PUT")
        target = json.load(urllib.request.urlopen(req))
        async with websockets.connect(target["webSocketDebuggerUrl"], max_size=30 * 10**6) as ws:
            await cdp(ws, "Page.enable")
            await cdp(ws, "Runtime.enable")
            await cdp(ws, "Emulation.setDeviceMetricsOverride", {"width": 1400, "height": 2200, "deviceScaleFactor": 1, "mobile": False})
            await cdp(ws, "Page.addScriptToEvaluateOnNewDocument", {"source": "try{window.sessionStorage.setItem('micaprofita-gerbang-lolos','1')}catch(e){}"})
            await cdp(ws, "Page.navigate", {"url": "http://127.0.0.1:3000/"})
            await asyncio.sleep(6)
            ok = await wait_eval(ws, "!!Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Peta Parabolik'))", 90, 3, "arena hidup (tombol tab terlihat)")
            if not ok:
                v = await eval_expr(ws, "document.title + ' || ' + document.body.textContent.slice(0, 200)")
                print("judul/isi:", v)
                await shot(ws, "praduga-masalah"); proc.kill(); return
            await eval_expr(ws, "Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Peta Parabolik')).click()")
            print("[oke] tab diklik")
            await wait_eval(ws, "document.body.textContent.includes('NADI HIDUP')", 60, 3, "nadi hidup terbaca")
            await wait_eval(ws, "document.body.textContent.includes('audit formula') && document.body.textContent.includes('peta jalur masuk')", 60, 3, "kartu audit+jalur terbaca")
            await asyncio.sleep(2)
            await shot(ws, "praduga-atas")
            await eval_expr(ws, "(()=>{const el=Array.from(document.querySelectorAll('h4')).find(h=>h.textContent.includes('peta jalur masuk'));if(el)el.scrollIntoView({block:'start'});})()")
            await asyncio.sleep(1.2)
            await shot(ws, "praduga-jalur")
            await eval_expr(ws, "(()=>{const el=Array.from(document.querySelectorAll('h4')).find(h=>h.textContent.includes('audit formula'));if(el)el.scrollIntoView({block:'start'});})()")
            await asyncio.sleep(1.2)
            await shot(ws, "praduga-audit")
            v = await eval_expr(ws, "(()=>{const t=document.body.textContent;const m=t.match(/umur data (\\d+) dtk/);return JSON.stringify({umur:m?m[1]:null,kucoin:t.includes('KuCoin'),upbit:t.includes('Upbit'),usdc:t.includes('ELSA/USDC'),f1:t.includes('F1 · deteksi leg'),f5:t.includes('F5 · vonis skor'),spread:t.includes('spread antar venue')})})()")
            print("konten:", v)
    finally:
        proc.kill()
asyncio.run(main())
