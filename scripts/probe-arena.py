#!/usr/bin/env python3
# PROBE ARena — navigasi halaman depan, dump status nyata (judul, tombol, innerText kepala)
import asyncio, json, subprocess, time, urllib.request, base64, sys
import websockets

CHROME = "/home/z/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome"
PORT = 9453

async def cdp(ws, method, params=None, timeout_s=60):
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
        "--user-data-dir=/tmp/chrome-probe-arena", "--window-size=1280,1600", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(5)
    try:
        req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?about:blank", method="PUT")
        target = json.load(urllib.request.urlopen(req))
        async with websockets.connect(target["webSocketDebuggerUrl"], max_size=30 * 10**6) as ws:
            await cdp(ws, "Page.enable"); await cdp(ws, "Runtime.enable")
            await cdp(ws, "Page.addScriptToEvaluateOnNewDocument", {"source": "try{window.sessionStorage.setItem('micaprofita-gerbang-lolos','1')}catch(e){}"})
            await cdp(ws, "Page.navigate", {"url": "http://127.0.0.1:3000/"})
            await asyncio.sleep(15)
            print("URL:", await evalx(ws, "location.href"))
            print("TITLE:", await evalx(ws, "document.title"))
            print("BODYLEN:", await evalx(ws, "document.body.innerText.length"))
            tombol = await evalx(ws, "JSON.stringify(Array.from(document.querySelectorAll('button')).map(b=>b.textContent.trim()).slice(0,30))")
            print("TOMBOL:", tombol)
            head = await evalx(ws, "document.body.innerText.slice(0,800)")
            print("HEAD:\n", head)
            err = await evalx(ws, "(()=>{try{const a=window.__NEXT_DATA__;return a?'next-data ada':'no next-data'}catch(e){return 'err '+e}})()")
            print("NEXTDATA:", err)
    finally:
        proc.kill()
asyncio.run(main())
