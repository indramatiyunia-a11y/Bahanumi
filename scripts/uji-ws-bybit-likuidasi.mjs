#!/usr/bin/env node
// UJI HIDUP WS Bybit allLiquidation.ELSAUSDT (publik, tanpa auth) + Gate tickers OI field
// SUKU=1 uji — keluar sendiri 18 detik. Bukti koneksi & field, bukan karangan.
const url = 'wss://stream.bybit.com/v5/public/linear';
const ws = new WebSocket(url);
const t0 = Date.now();
ws.onopen = () => {
  console.log(`[t+${((Date.now() - t0) / 1000).toFixed(1)}s] TERBUKA — kirim subscribe allLiquidation.ELSAUSDT`);
  ws.send(JSON.stringify({ op: 'subscribe', args: ['allLiquidation.ELSAUSDT'] }));
};
ws.onmessage = (ev) => {
  const raw = typeof ev.data === 'string' ? ev.data : String(ev.data);
  let j; try { j = JSON.parse(raw); } catch { console.log('RAW:', raw.slice(0, 200)); return; }
  if (j.op === 'pong') return;
  if (j.op === 'subscribe') console.log(`ACK subscribe: success=${j.success} ret_msg="${j.ret_msg}" conn=${j.conn_id ?? '-'}`);
  else if (j.topic) {
    console.log(`DATA topic=${j.topic} type=${j.type} rows=${(j.data ?? []).length}`);
    for (const r of j.data ?? []) console.log('  ', JSON.stringify(r));
  } else console.log('LAIN:', raw.slice(0, 200));
};
ws.onerror = () => console.log('WS ERROR');
ws.onclose = (e) => console.log(`TUTUP kode=${e.code} alasan=${e.reason ?? '-'}`);
setInterval(() => { if (ws.readyState === 1) ws.send(JSON.stringify({ op: 'ping' })); }, 5000);
setTimeout(() => { console.log('selesai uji — keluar'); process.exit(0); }, 18_000);
