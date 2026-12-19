// RETEST WS: Gate limit_liquidation (ack error 2?) + Binance fstream forceOrder
const p = (m) => console.log(new Date().toISOString().slice(11, 19), m);
async function ujiWs(nama, url, sub, detik = 15, onPing = true) {
  return new Promise((resolve) => {
    let n = 0, sampel = '', status = 'SUNYI';
    try {
      const ws = new WebSocket(url);
      const mati = setTimeout(() => { try { ws.close(); } catch {} }, detik * 1000);
      ws.onopen = () => { p(`${nama} OPEN`); try { ws.send(JSON.stringify(sub)); } catch (e) { status = 'SUB-THROW'; } };
      ws.onmessage = (ev) => {
        const s = String(ev.data ?? '');
        if (onPing && s === 'ping') { try { ws.send('pong'); } catch {} return; }
        n++;
        if (n <= 3) sampel = s.slice(0, 260);
        if (s.includes('"event":"error"')) status = 'ACK-ERROR';
        else if (s.includes('"event":"subscribe"')) status = 'ACK-OK';
        else if (n > 0 && !status.startsWith('ACK')) status = 'PESAN';
      };
      ws.onclose = () => { clearTimeout(mati); console.log(JSON.stringify({ nama, status, pesan: n, sampel })); resolve(); };
      ws.onerror = () => {};
      setTimeout(() => { try { ws.close(); } catch {} }, (detik + 4) * 1000);
    } catch (e) { p(`${nama} THROW ${e.message}`); console.log(JSON.stringify({ nama, status: 'GAGAL-BUKA' })); resolve(); }
  });
}
// Gate v4: 11 detik window + laporan ack; ping/pong protocol string
await ujiWs('gate-liq-retest', 'wss://api.gateio.ws/ws/v4/', { time: Math.floor(Date.now() / 1000), channel: 'futures.limit_liquidation', event: 'subscribe', payload: ['ELSA_USDT'] }, 11);
await ujiWs('gate-trade-acar', 'wss://api.gateio.ws/ws/v4/', { time: Math.floor(Date.now() / 1000), channel: 'futures.trades', event: 'subscribe', payload: ['ELSA_USDT'] }, 8);
// Binance combined forceOrder (geo?) 
await ujiWs('binance-forceOrder', 'wss://fstream.binance.com/stream?streams=elsausdt@forceOrder', null, 10, false);
console.log('RETEST-SELESAI');
process.exit(0);
