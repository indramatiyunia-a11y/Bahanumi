#!/usr/bin/env python3
# PROBE TAB MOSSAD v4 — gerbang sessionStorage, klik tab MOSSAD, innerText + screenshot
import asyncio, json, os, subprocess, time, urllib.request, base64
import websockets

CHROME = "/home/z/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome"
PORT = 9449
OUT = "/tmp/probe-mossad"
os.makedirs(OUT, exist_ok=True)

i = iter(range(1, 10**8))
async def cdp(ws, method, params=None, timeout_s=60):
    msg = {"id": next(i), "method": method, "params": params or {}}
    await ws.send(json.dumps(msg))
    while True:
        raw = await asyncio.wait_for(ws.recv(), timeout=timeout_s)
        r = json.loads(raw)
        if r.get("id") == msg["id"]:
            return r

async def evalx(ws, expr):
    r = await cdp(ws, "Runtime.evaluate", {"expression": expr, "returnByValue": True})
    return r.get("result", {}).get("value")

async def main():
    proc = subprocess.Popen([CHROME, "--headless=new", "--remote-debugging-port=%d" % PORT,
        "--no-sandbox", "--disable-gpu", "--user-data-dir=/tmp/chrome-mossad-v4",
        "--window-size=1400,2400", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(5)
    try:
        req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?about:blank", method="PUT")
        target = json.load(urllib.request.urlopen(req))
        async with websockets.connect(target["webSocketDebuggerUrl"], max_size=30 * 10**6) as ws:
            await cdp(ws, "Page.enable"); await cdp(ws, "Runtime.enable")
            await cdp(ws, "Page.addScriptToEvaluateOnNewDocument", {"source": "try{window.sessionStorage.setItem('micaprofita-gerbang-lolos','1')}catch(e){}"})
            await cdp(ws, "Page.navigate", {"url": "http://127.0.0.1:3000/"})
            await asyncio.sleep(14)
            ok = await evalx(ws, "!!Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('MOSSAD'))")
            print("arena hidup:", ok)
            klik = await evalx(ws, "(()=>{const b=Array.from(document.querySelectorAll('button')).find(x=>x.textContent.trim().includes('MOSSAD'));if(b){b.click();return true}return false})()")
            print("klik mossad:", klik)
            await asyncio.sleep(8)
            print("innerText:", await evalx(ws, "document.body.innerText.length"))
            r3 = await evalx(ws, """
(() => {
  const t = document.body.innerText;
  const cek = {
    v4_header: t.includes('MOSSAD v4 AGENT-SEJAJAR'),
    opres: t.includes('OPRES'),
    lintas_venue: t.includes('MATA LINTAS VENUE'),
    dompet_budak: t.includes('LEDGER DOMPET BUDAK ON-CHAIN'),
    teri: t.includes('TERI = BUDAK'),
    mata_intelijen: t.includes('MATA INTELIJEN'),
    whale_budak: t.includes('LEDGER WHALE'),
    pengendali: t.includes('PENGENDALI VONIS'),
  };
  const err = t.includes('Application error') || t.includes('Unhandled Runtime Error');
  return JSON.stringify({cek, err});
})()""")
            print("MARKER:", r3)
            shot = await cdp(ws, "Page.captureScreenshot", {"format": "jpeg", "quality": 55})
            open(f"{OUT}/mossad-v4.jpg", "wb").write(base64.b64decode(shot["result"]["data"]))
            print("screenshot tersimpan")
    finally:
        proc.kill()

asyncio.run(main())
