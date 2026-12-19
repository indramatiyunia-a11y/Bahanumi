// PROBE WS LIKUIDASI (mandat F2/E11) — Gate + Bybit + Bitget, tanpa kunci
// hasil jujur: pesan yang benar-benar diterima (atau sunyi — likuidasi jarang)
const p = (m) => console.log(new Date().toISOString().slice(11, 19), m);
async function ujiWs(nama, url, sub, detik = 12) {
  return new Promise((resolve) => {
    let status = 'SUNYI', n = 0, sampel = '';
    try {
      const ws = new WebSocket(url);
      const mati = setTimeout(() => { try { ws.close(); } catch {} }, detik * 1000);
      ws.onopen = () => { p(`${nama} OPEN`); try { ws.send(JSON.stringify(sub)); } catch (e) { status = 'SUB-GAGAL'; } };
      ws.onmessage = (ev) => {
        n++;
        const s = String(ev.data ?? '');
        if (n <= 2) sampel = s.slice(0, 220);
        try { const j = JSON.parse(s); if (j?.event === 'error' || j?.retCode > 0) { status = 'ERR ' + s.slice(0, 140); } else if (n >= 1 && !['{"time"'].includes(s.slice(0, 7))) status = 'PESAN'; } catch {}
      };
      ws.onerror = (e) => { p(`${nama} ERR ${e?.message ?? ''}`); status = status === 'SUNYI' ? 'GAGAL-BUKA' : status; };
      ws.onclose = () => { clearTimeout(mati); p(`${nama} CLOSE n=${n} status=${status}`); console.log(JSON.stringify({ nama, status, pesan: n, sampel })); resolve(); };
      // koneksi gagal total: fallback timeout juga resolve
      setTimeout(() => { try { ws.close(); } catch {} }, (detik + 3) * 1000);
    } catch (e) { p(`${nama} THROW ${e.message}`); console.log(JSON.stringify({ nama, status: 'GAGAL-BUKA', pesan: 0 })); resolve(); }
  });
}
await ujiWs('gate-liq', 'wss://api.gateio.ws/ws/v4/', { time: Math.floor(Date.now() / 1000), channel: 'futures.limit_liquidation', event: 'subscribe', payload: ['ELSA_USDT'] }, 12);
await ujiWs('bybit-liq', 'wss://stream.bybit.com/v5/public/linear', { op: 'subscribe', args: ['liquidation.ELSAUSDT'] }, 12);
await ujiWs('bybit-all-liq', 'wss://stream.bybit.com/v5/public/linear', { op: 'subscribe', args: ['allLiquidation.ELSAUSDT'] }, 12);
await ujiWs('bitget-liq', 'wss://ws.bitget.com/v2/ws/public', { op: 'subscribe', args: [{ instType: 'USDT-FUTURES', channel: 'liquidation-orders', instId: 'ELSAUSDT' }] }, 12);
console.log('PROBE-WS-SELESAI');
process.exit(0);
