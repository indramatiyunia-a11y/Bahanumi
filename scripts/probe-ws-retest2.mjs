// RETEST-2: Gate host baru ws.gateio.ws/v4/ws/usdt + Binance tanpa kirim apa-apa
const p = (m) => console.log(new Date().toISOString().slice(11, 19), m);
async function ujiWs(nama, url, sub, detik = 12) {
  return new Promise((resolve) => {
    let n = 0, sampel = '', status = 'SUNYI';
    try {
      const ws = new WebSocket(url);
      const mati = setTimeout(() => { try { ws.close(); } catch {} }, detik * 1000);
      ws.onopen = () => { p(`${nama} OPEN`); if (sub) { try { ws.send(JSON.stringify(sub)); } catch { status = 'SUB-THROW'; } } };
      ws.onmessage = (ev) => {
        const s = String(ev.data ?? '');
        if (s === 'ping') { try { ws.send('pong'); } catch {} return; }
        n++;
        if (n <= 3) sampel = s.slice(0, 300);
        if (s.includes('"event":"error"')) status = 'ACK-ERROR';
        else if (s.includes('"event":"subscribe"')) status = 'ACK-OK';
        else if (s.includes('"error"')) status = 'ERR';
        else if (n > 0 && !status.startsWith('ACK')) status = 'PESAN';
      };
      ws.onclose = () => { clearTimeout(mati); console.log(JSON.stringify({ nama, status, pesan: n, sampel })); resolve(); };
      ws.onerror = () => {};
      setTimeout(() => { try { ws.close(); } catch {} }, (detik + 4) * 1000);
    } catch (e) { p(`${nama} THROW ${e.message}`); console.log(JSON.stringify({ nama, status: 'GAGAL-BUKA' })); resolve(); }
  });
}
await ujiWs('gate-liq-host-baru', 'wss://ws.gateio.ws/v4/ws/usdt', { time: Math.floor(Date.now() / 1000), channel: 'futures.limit_liquidation', event: 'subscribe', payload: ['ELSA_USDT'] }, 12);
await ujiWs('gate-trade-host-baru', 'wss://ws.gateio.ws/v4/ws/usdt', { time: Math.floor(Date.now() / 1000), channel: 'futures.trades', event: 'subscribe', payload: ['ELSA_USDT'] }, 8);
await ujiWs('binance-forceOrder-diam', 'wss://fstream.binance.com/stream?streams=elsausdt@forceOrder', null, 12);
console.log('RETEST-2-SELESAI');
process.exit(0);
